import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { BookingsService } from './bookings.service.js';
interface AuthRequest { user: { sub: string } }
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}
  @Post() create(@Req() req: AuthRequest, @Body() dto: CreateBookingDto) { return this.service.create(req.user.sub, dto); }
  @Get('mine') mine(@Req() req: AuthRequest) { return this.service.mine(req.user.sub); }
  @Patch(':id/cancel') cancel(@Req() req: AuthRequest, @Param('id') id: string) { return this.service.cancelMine(req.user.sub, id); }
}
@Controller('admin/bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminBookingsController {
  constructor(private readonly service: BookingsService) {}
  @Get() all() { return this.service.all(); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateBookingDto) { return this.service.updateStatus(id, dto); }
}