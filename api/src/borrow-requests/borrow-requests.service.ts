import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';
@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(userId: string, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');
    return this.prisma.borrowRequest.create({ data: { userId, bookId: book.id, bookTitle: book.title, bookAuthor: book.author }, include: { book: true } });
  }
  findMine(userId: string) { return this.prisma.borrowRequest.findMany({ where: { userId }, orderBy: { requestDate: 'desc' }, include: { book: true } }); }
  findAll() { return this.prisma.borrowRequest.findMany({ orderBy: { requestDate: 'desc' }, include: { book: true, user: { select: { id: true, name: true, email: true } } } }); }
  async cancelMine(userId: string, id: string) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found');
    if (request.userId !== userId) throw new ForbiddenException('You can only cancel your own requests');
    if (request.status !== BorrowStatus.REQUESTED) throw new BadRequestException('Only pending requests can be cancelled by patrons');
    return this.prisma.borrowRequest.update({ where: { id }, data: { status: BorrowStatus.CANCELLED } });
  }
  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    const old = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!old) throw new NotFoundException('Borrow request not found');
    if (new Set<BorrowStatus>([BorrowStatus.RETURNED, BorrowStatus.CANCELLED]).has(old.status)) throw new BadRequestException('Returned or cancelled requests are final');
    const data: { status: BorrowStatus; dueDate?: Date; returnDate?: Date; fineAmount?: number } = { status: dto.status };
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);
    if (new Set<BorrowStatus>([BorrowStatus.APPROVED, BorrowStatus.BORROWED]).has(dto.status) && !(dto.dueDate || old.dueDate)) throw new BadRequestException('A dueDate is required to approve or borrow a book');
    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = new Date(); const due = old.dueDate;
      if (!due) throw new BadRequestException('Set a due date before marking the book returned');
      data.dueDate = due; data.returnDate = returnedAt; data.fineAmount = calculateFine(due, returnedAt);
    }
    return this.prisma.borrowRequest.update({ where: { id }, data, include: { book: true, user: { select: { id: true, name: true, email: true } } } });
  }
}