import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AgendaService } from './agenda.service';
import { DoctorAvailabilityResponse } from './dto/agenda-response.interface';
import { MonthQueryDto } from './dto/month-query.dto';

@ApiTags('Agenda')
@Controller('clinica/:clinicId/medicos/:doctorId/disponibilidade')
export class DisponibilidadeController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PACIENTE')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({
    summary: 'Consultar os horários futuros de um médico no mês',
  })
  @ApiOkResponse({
    description:
      'Dias com horários futuros (available = livre, unavailable = reservado).',
  })
  @ApiBadRequestResponse({ description: 'Mês inválido.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para pacientes.',
  })
  @ApiNotFoundResponse({ description: 'Médico não encontrado ou inativo.' })
  get(
    @Param('clinicId', ParseIntPipe) clinicId: number,
    @Param('doctorId', ParseIntPipe) doctorId: number,
    @Query() query: MonthQueryDto,
  ): Promise<DoctorAvailabilityResponse> {
    return this.agendaService.getPatientAvailability(
      clinicId,
      doctorId,
      query.month,
    );
  }
}
