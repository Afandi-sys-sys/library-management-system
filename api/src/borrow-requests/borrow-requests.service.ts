import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  private readonly logger = new Logger(BorrowRequestsService.name);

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

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');
    const created = await this.prisma.borrowRequest.create({
      data: { userId, bookId: book.id, bookTitle: book.title, bookAuthor: book.author },
      include: { book: true },
    });
    await this.notify(userId, 'BORROW_REQUEST', `Your request for "${book.title}" has been submitted for librarian review.`);
    return created;
  }

  findMine(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
      include: { book: true },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async cancelMine(userId: string, id: string) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found');
    if (request.userId !== userId) throw new ForbiddenException('You can only cancel your own requests');
    if (request.status !== BorrowStatus.REQUESTED) {
      throw new BadRequestException('Only pending requests can be cancelled by patrons');
    }
    const cancelled = await this.prisma.borrowRequest.update({
      where: { id },
      data: { status: BorrowStatus.CANCELLED },
    });
    await this.notify(userId, 'BORROW_CANCELLED', `Your request for "${request.bookTitle}" was cancelled.`);
    return cancelled;
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    const old = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!old) throw new NotFoundException('Borrow request not found');
    if (new Set<BorrowStatus>([BorrowStatus.RETURNED, BorrowStatus.CANCELLED]).has(old.status)) {
      throw new BadRequestException('Returned or cancelled requests are final');
    }

    const data: { status: BorrowStatus; dueDate?: Date; returnDate?: Date; fineAmount?: number } = {
      status: dto.status,
    };
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);
    if (new Set<BorrowStatus>([BorrowStatus.APPROVED, BorrowStatus.BORROWED]).has(dto.status) && !(dto.dueDate || old.dueDate)) {
      throw new BadRequestException('A dueDate is required to approve or borrow a book');
    }
    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = new Date();
      const due = old.dueDate;
      if (!due) throw new BadRequestException('Set a due date before marking the book returned');
      data.dueDate = due;
      data.returnDate = returnedAt;
      data.fineAmount = calculateFine(due, returnedAt);
    }

    const updated = await this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
    const statusMessages: Record<BorrowStatus, string> = {
      REQUESTED: 'Your borrowing request is awaiting review.',
      APPROVED: `Your request for "${old.bookTitle}" has been approved.`,
      BORROWED: `"${old.bookTitle}" has been issued. Please return it by the assigned due date.`,
      RETURNED: `"${old.bookTitle}" has been returned. Your calculated fine is KSh ${Number(updated.fineAmount).toFixed(2)}.`,
      OVERDUE: `"${old.bookTitle}" is marked overdue. Please contact the library.`,
      CANCELLED: `Your request for "${old.bookTitle}" has been cancelled.`,
    };
    await this.notify(old.userId, 'BORROW_STATUS', statusMessages[dto.status]);
    return updated;
  }
}
