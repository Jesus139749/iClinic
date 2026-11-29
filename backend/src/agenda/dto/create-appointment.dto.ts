import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'ID do horário da agenda' })
  @Type(() => Number)
  @IsInt({ message: 'Horário inválido' })
  slotId!: number;

  @ApiPropertyOptional({
    example: 'Cardiologia',
    description: 'Especialidade escolhida (deve ser atendida pelo médico)',
  })
  @IsOptional()
  @IsString({ message: 'Especialidade inválida' })
  @MaxLength(100, { message: 'Especialidade muito longa' })
  specialty?: string;
}
