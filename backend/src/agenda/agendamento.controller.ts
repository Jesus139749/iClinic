import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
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
import { PatientAppointmentResponse } from './dto/patient-appointment-response.interface';

@ApiTags('Agendamento')
@Controller('paciente/agendamentos')
export class AgendamentoController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PACIENTE')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({
    summary: 'Listar os agendamentos do paciente autenticado',
  })
  @ApiOkResponse({ description: 'Lista de consultas do paciente.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para pacientes.',
  })
  listMine(
    @Req() request: AuthenticatedRequest,
  ): Promise<PatientAppointmentResponse[]> {
    return this.agendaService.listPatientAppointments(request.user);
  }

  @Patch(':id/remarcar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PACIENTE')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Remarcar uma consulta do paciente autenticado' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiOkResponse({ description: 'Consulta remarcada.' })
  @ApiBadRequestResponse({
    description: 'Horário inválido, passado ou de outro médico.',
  })
  @ApiConflictResponse({ description: 'O horário já foi reservado.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para pacientes.',
  })
  @ApiNotFoundResponse({ description: 'Consulta ou horário não encontrado.' })
  reschedule(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateAppointmentDto,
  ): Promise<PatientAppointmentResponse> {
    return this.agendaService.reschedulePatientAppointment(
      request.user,
      id,
      dto.slotId,
      dto.specialtyId,
    );
  }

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
