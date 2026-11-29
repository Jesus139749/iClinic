import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';

export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class MonthQueryDto {
  @ApiProperty({ example: '2026-12', description: 'Mês no formato YYYY-MM' })
  @Matches(MONTH_REGEX, { message: 'Mês deve estar no formato YYYY-MM' })
  month!: string;
}
