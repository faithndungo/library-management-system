import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestStatusDto {
  @IsEnum(BorrowStatus, {
    message:
      'Status must be PENDING, APPROVED, RETURNED, OVERDUE, or REJECTED',
  })
  status: BorrowStatus;

  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
}
