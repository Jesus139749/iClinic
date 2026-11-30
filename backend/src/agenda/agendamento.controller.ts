import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AgendaService } from './agenda.service';
import { AppointmentResponse } from './dto/agenda-response.interface';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@ApiTags('Agendamento')
@Controller('paciente/agendamentos')
export class AgendamentoController {
  constructor(private readonly agendaService: AgendaService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PACIENTE')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Reservar um horário da agenda de um médico' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiCreatedResponse({ description: 'Consulta agendada.' })
  @ApiBadRequestResponse({ description: 'O horário já passou.' })
  @ApiConflictResponse({ description: 'O horário já foi reservado.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para pacientes.',
  })
  @ApiNotFoundResponse({ description: 'Horário não encontrado.' })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() createAppointmentDto: CreateAppointmentDto,
  ): Promise<AppointmentResponse> {
    return this.agendaService.book(
      request.user,
      createAppointmentDto.slotId,
      createAppointmentDto.specialtyId,
    );
  }
}
