import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  private async notify(userId: string, type: string, message: string) {
    try {
      await this.notifications.createForUser(userId, type, message);
    } catch (error) {
      this.logger.error('Could not create workflow notification', error);
    }
  }

  async create(userId: string, dto: CreateBookingDto) {
    const space = await this.prisma.space.findFirst({ where: { id: dto.spaceId, isActive: true } });
    if (!space) throw new NotFoundException('Study space not found or inactive');

    const date = new Date(dto.date + 'T00:00:00.000Z');
    const startTime = new Date(dto.date + 'T' + dto.startTime + ':00.000Z');
    const endTime = new Date(dto.date + 'T' + dto.endTime + ':00.000Z');
    if ([date, startTime, endTime].some(value => Number.isNaN(value.getTime())) || date.toISOString().slice(0, 10) !== dto.date) {
      throw new BadRequestException('Invalid date or time');
    }
    if (endTime <= startTime) throw new BadRequestException('End time must be later than start time');

    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z');
    if (date < today) throw new BadRequestException('Booking date cannot be in the past');

    try {
      const booking = await this.prisma.$transaction(async tx => {
        const conflict = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            date,
            status: BookingStatus.CONFIRMED,
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        });
        if (conflict) throw new ConflictException('This space is already booked for that time');
        return tx.booking.create({
          data: { userId, spaceId: dto.spaceId, date, startTime, endTime, status: BookingStatus.CONFIRMED },
          include: { space: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

      await this.notify(userId, 'BOOKING_CONFIRMED', `Your booking for ${space.name} on ${dto.date} from ${dto.startTime} to ${dto.endTime} is confirmed.`);
      return booking;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('This space was booked concurrently; select another time');
      }
      throw error;
    }
  }

  mine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: { space: true },
    });
  }

  all() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: { space: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async cancelMine(userId: string, id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id }, include: { space: true } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenException('You can only cancel your own bookings');
    if (booking.status !== BookingStatus.CONFIRMED) throw new BadRequestException('Only confirmed bookings can be cancelled');
    const cancelled = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { space: true },
    });
    await this.notify(userId, 'BOOKING_CANCELLED', `Your booking for ${booking.space.name} on ${booking.date.toISOString().slice(0, 10)} was cancelled.`);
    return cancelled;
  }

  async updateStatus(id: string, dto: UpdateBookingDto) {
    const old = await this.prisma.booking.findUnique({ where: { id }, include: { space: true } });
    if (!old) throw new NotFoundException('Booking not found');
    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
      include: { space: true },
    });
    if (old.status !== dto.status) {
      await this.notify(
        old.userId,
        'BOOKING_STATUS',
        `Your booking for ${old.space.name} on ${old.date.toISOString().slice(0, 10)} is now ${dto.status.toLowerCase()}.`,
      );
    }
    return updated;
  }
}
