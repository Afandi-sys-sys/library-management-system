import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { BorrowRequestsService } from './borrow-requests.service.js';
interface AuthRequest { user: { sub: string } }
@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}
  @Post() create(@Req() req: AuthRequest, @Body() dto: CreateBorrowRequestDto) { return this.service.create(req.user.sub, dto); }
  @Get('mine') mine(@Req() req: AuthRequest) { return this.service.findMine(req.user.sub); }
  @Patch(':id/cancel') cancel(@Req() req: AuthRequest, @Param('id') id: string) { return this.service.cancelMine(req.user.sub, id); }
}
@Controller('admin/borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminBorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}
  @Get() all() { return this.service.findAll(); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateBorrowRequestDto) { return this.service.updateStatus(id, dto); }
}