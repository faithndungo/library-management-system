import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_LOAN_DAYS = 14;
const DEFAULT_FINE_RATE_PER_DAY = 1.0;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const requestedIds = Array.from(
      new Set([
        ...(dto.bookIds || []),
        ...(dto.bookId ? [dto.bookId] : []),
      ]),
    );

    if (requestedIds.length === 0) {
      throw new BadRequestException(
        'Provide at least one bookId or bookIds array from your reading list.',
      );
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: requestedIds } },
    });

    if (books.length !== requestedIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missing = requestedIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(
        `Book(s) not found: ${missing.join(', ')}`,
      );
    }

    const unavailable = books.filter((b) => b.availableCopies < 1);
    if (unavailable.length > 0) {
      throw new ConflictException(
        `No available copies remaining for: ${unavailable.map((b) => b.title).join(', ')}`,
      );
    }

    const loanDays = dto.loanDays ?? DEFAULT_LOAN_DAYS;
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + loanDays * 24 * 60 * 60 * 1000);

    const createdRequests = await this.prisma.$transaction(
      requestedIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate,
            status: BorrowStatus.PENDING,
            notes: dto.notes,
          },
          include: {
            book: {
              include: { genre: true },
            },
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        }),
      ),
    );

    return {
      message: `Created ${createdRequests.length} borrow request(s)`,
      data: createdRequests,
    };
  }

  async findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      include: {
        book: {
          include: { genre: true },
        },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: {
          include: { genre: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request with ID "${id}" not found`);
    }

    const updateData: {
      status: BorrowStatus;
      returnDate?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      const rate = dto.ratePerDay ?? DEFAULT_FINE_RATE_PER_DAY;
      updateData.returnDate = returnDate;
      updateData.fineAmount = calculateFine(existing.dueDate, returnDate, rate);
    }

    return this.prisma.$transaction(async (tx) => {
      // Decrement availableCopies when approving a pending request
      if (
        dto.status === BorrowStatus.APPROVED &&
        existing.status === BorrowStatus.PENDING
      ) {
        if (existing.book.availableCopies < 1) {
          throw new ConflictException(
            `Book "${existing.book.title}" has no available copies to approve`,
          );
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      // Restore availableCopies when returning an approved/overdue book
      if (
        dto.status === BorrowStatus.RETURNED &&
        (existing.status === BorrowStatus.APPROVED ||
          existing.status === BorrowStatus.OVERDUE)
      ) {
        const nextCopies = Math.min(
          existing.book.totalCopies,
          existing.book.availableCopies + 1,
        );
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: nextCopies },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: updateData,
        include: {
          book: {
            include: { genre: true },
          },
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });
    });
  }
}
