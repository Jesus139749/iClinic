import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  Matches,
} from 'class-validator';
import { DATE_REGEX, TIME_REGEX } from './month-query.dto';

export class CreateSlotsDto {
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

  @ApiProperty({
    example: ['08:00', '08:30'],
    description: 'Horários de início (cada horário dura 30 minutos)',
  })
  @IsArray({ message: 'Horários devem ser uma lista' })
  @ArrayMinSize(1, { message: 'Informe ao menos um horário' })
  @ArrayMaxSize(48, { message: 'Horários demais em uma requisição' })
  @Matches(TIME_REGEX, {
    each: true,
    message: 'Horário deve estar no formato HH:mm',
  })
  startTimes!: string[];
}
