import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}
  findActive() { return this.prisma.space.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }); }
}
