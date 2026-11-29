import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, Matches } from 'class-validator';
import { SHIFT_PERIODS } from '../shifts';
import type { ShiftPeriod } from '../shifts';
import { DATE_REGEX } from './month-query.dto';

export class ClearShiftQueryDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'Médico inválido' })
  doctorId!: number;

  @ApiProperty({
    example: '2026-12-10',
    description: 'Data no formato YYYY-MM-DD',
  })
  @Matches(DATE_REGEX, { message: 'Data deve estar no formato YYYY-MM-DD' })
  date!: string;

  @ApiProperty({ enum: SHIFT_PERIODS, example: 'morning' })
  @IsIn(SHIFT_PERIODS, { message: 'Turno inválido' })
  shift!: ShiftPeriod;
}
