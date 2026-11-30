import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'ID do horário da agenda' })
  @Type(() => Number)
  @IsInt({ message: 'Horário inválido' })
  slotId!: number;

  @ApiPropertyOptional({
    example: 1,
    description:
      'ID da especialidade escolhida (deve ser atendida pelo médico)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Especialidade inválida' })
  specialtyId?: number;
}
