import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Matches } from 'class-validator';
import { MONTH_REGEX } from './month-query.dto';

export class AgendaQueryDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'Médico inválido' })
  doctorId!: number;

  @ApiProperty({ example: '2026-12', description: 'Mês no formato YYYY-MM' })
  @Matches(MONTH_REGEX, { message: 'Mês deve estar no formato YYYY-MM' })
  month!: string;
}
