import { describe, expect, it, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('NotificationsService', () => {
  const makeService = () => {
    const prisma = {
      notification: {
        create: vi.fn(),
        findMany: vi.fn(),
        count: vi.fn(),
        findFirst: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
    };
    return {
      service: new NotificationsService(prisma as unknown as PrismaService),
      prisma,
    };
  };

  it('returns notifications scoped to the authenticated user', async () => {
    const { service, prisma } = makeService();
    prisma.notification.findMany.mockResolvedValue([{ id: 'n1' }]);
    await expect(service.findMine('user-1')).resolves.toEqual([{ id: 'n1' }]);
    expect(prisma.notification.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  });

  it('does not allow a user to mark another user notification as read', async () => {
    const { service, prisma } = makeService();
    prisma.notification.findFirst.mockResolvedValue(null);
    await expect(service.markAsRead('user-1', 'private-id')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.notification.update).not.toHaveBeenCalled();
  });

  it('counts unread notifications for the authenticated user', async () => {
    const { service, prisma } = makeService();
    prisma.notification.count.mockResolvedValue(3);
    await expect(service.unreadCount('user-1')).resolves.toBe(3);
    expect(prisma.notification.count).toHaveBeenCalledWith({
      where: { userId: 'user-1', readAt: null },
    });
  });
});
