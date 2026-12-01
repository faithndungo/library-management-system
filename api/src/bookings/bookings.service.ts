import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllSpaces() {
    return this.prisma.space.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async create(userId: string, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be later than startTime.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID "${dto.spaceId}" not found`);
    }

    const normalizedDate = new Date(
      `${dto.date.split('T')[0]}T00:00:00.000Z`,
    );

    // Server-side overlap conflict check using Prisma findFirst
    const overlappingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: normalizedDate,
        status: BookingStatus.CONFIRMED,
        AND: [
          { startTime: { lt: dto.endTime } },
          { endTime: { gt: dto.startTime } },
        ],
      },
    });

    if (overlappingBooking) {
      throw new ConflictException(
        `Space "${space.name}" is already booked from ${overlappingBooking.startTime} to ${overlappingBooking.endTime} on ${dto.date.split('T')[0]}.`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: normalizedDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: BookingStatus.CONFIRMED,
        notes: dto.notes,
      },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findAll(status?: BookingStatus) {
    return this.prisma.booking.findMany({
      where: status ? { status } : undefined,
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async findByUser(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async updateStatus(
    id: string,
    user: { id: string; role: Role },
    dto: UpdateBookingStatusDto,
  ) {
    const existing = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Booking with ID "${id}" not found`);
    }

    const isLibrarian = user.role === Role.LIBRARIAN;
    const isOwner = existing.userId === user.id;

    if (!isLibrarian && !isOwner) {
      throw new ForbiddenException(
        'You do not have permission to update this booking.',
      );
    }

    if (!isLibrarian && dto.status !== BookingStatus.CANCELLED) {
      throw new ForbiddenException(
        'Patrons may only cancel their own bookings.',
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
