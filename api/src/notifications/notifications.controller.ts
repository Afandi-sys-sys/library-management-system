import { Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { NotificationsService } from './notifications.service.js';

interface AuthenticatedRequest extends Request {
  user: { sub: string };
}

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.notifications.findMine(request.user.sub);
  }

  @Get('unread-count')
  unreadCount(@Req() request: AuthenticatedRequest) {
    return this.notifications.unreadCount(request.user.sub);
  }

  @Patch(':id/read')
  markAsRead(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.notifications.markAsRead(request.user.sub, id);
  }

  @Patch('read-all')
  markAllAsRead(@Req() request: AuthenticatedRequest) {
    return this.notifications.markAllAsRead(request.user.sub);
  }
}
