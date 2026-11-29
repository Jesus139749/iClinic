import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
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
import { AgendaQueryDto } from './dto/agenda-query.dto';
import {
  AvailabilityDayResponse,
  DoctorAvailabilityResponse,
} from './dto/agenda-response.interface';
import { ClearShiftQueryDto } from './dto/clear-shift-query.dto';
import { CreateSlotsDto } from './dto/create-slots.dto';

@ApiTags('Agenda')
@Controller('clinica/agenda')
export class AgendaController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Consultar a agenda de um médico no mês' })
  @ApiOkResponse({
    description:
      'Dias do mês com horários cadastrados (available = livre, unavailable = reservado).',
  })
  @ApiBadRequestResponse({ description: 'Médico ou mês inválido.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou médico não encontrado.' })
  get(
    @Req() request: AuthenticatedRequest,
    @Query() query: AgendaQueryDto,
  ): Promise<DoctorAvailabilityResponse> {
    return this.agendaService.getClinicAgenda(request.user, query);
  }

  @Post('horarios')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({
    summary: 'Cadastrar horários de 30 minutos para um médico em uma data',
    description:
      'Turnos: manhã 08:00–12:00, tarde 13:00–18:00, noite 18:00–21:00. Horários já cadastrados são ignorados.',
  })
  @ApiBody({ type: CreateSlotsDto })
  @ApiCreatedResponse({ description: 'Horários do dia após o cadastro.' })
  @ApiBadRequestResponse({
    description: 'Horário fora dos turnos, no passado ou médico inativo.',
  })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou médico não encontrado.' })
  createSlots(
    @Req() request: AuthenticatedRequest,
    @Body() createSlotsDto: CreateSlotsDto,
  ): Promise<AvailabilityDayResponse> {
    return this.agendaService.createSlots(request.user, createSlotsDto);
  }

  @Delete('horarios/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Remover um horário livre da agenda' })
  @ApiOkResponse({ description: 'Horários do dia após a remoção.' })
  @ApiConflictResponse({ description: 'Horário já reservado por um paciente.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou horário não encontrado.' })
  removeSlot(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AvailabilityDayResponse> {
    return this.agendaService.removeSlot(request.user, id);
  }

  @Delete('turno')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({
    summary: 'Remover os horários livres de um turno em uma data',
    description: 'Horários reservados por pacientes são mantidos.',
  })
  @ApiOkResponse({ description: 'Horários do dia após a remoção.' })
  @ApiBadRequestResponse({ description: 'Médico, data ou turno inválido.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou médico não encontrado.' })
  clearShift(
    @Req() request: AuthenticatedRequest,
    @Query() query: ClearShiftQueryDto,
  ): Promise<AvailabilityDayResponse> {
    return this.agendaService.clearShift(request.user, query);
  }
}
