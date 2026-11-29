import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'ID do horário da agenda' })
  @Type(() => Number)
  @IsInt({ message: 'Horário inválido' })
  slotId!: number;
}
