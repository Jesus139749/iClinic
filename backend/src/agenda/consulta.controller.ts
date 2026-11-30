import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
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
import { ConsultaService } from './consulta.service';
import { ConsultaResponse } from './dto/consulta-response.interface';
import { DateQueryDto } from './dto/date-query.dto';

@ApiTags('Consultas')
@Controller('clinica/consultas')
export class ConsultaController {
  constructor(private readonly consultaService: ConsultaService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Listar as consultas da clínica em uma data' })
  @ApiOkResponse({
    description:
      'Consultas ordenadas por horário (status pending ou confirmed).',
  })
  @ApiBadRequestResponse({ description: 'Data inválida.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica não encontrada.' })
  list(
    @Req() request: AuthenticatedRequest,
    @Query() query: DateQueryDto,
  ): Promise<ConsultaResponse[]> {
    return this.consultaService.list(request.user, query.date);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Detalhar uma consulta da clínica' })
  @ApiOkResponse({ description: 'Dados da consulta.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou consulta não encontrada.' })
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ConsultaResponse> {
    return this.consultaService.findOne(request.user, id);
  }

  @Patch(':id/confirmar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({ summary: 'Confirmar uma consulta pendente' })
  @ApiOkResponse({ description: 'Consulta confirmada.' })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou consulta não encontrada.' })
  confirm(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ConsultaResponse> {
    return this.consultaService.confirm(request.user, id);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLINICA')
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Token JWT ausente ou inválido.' })
  @ApiOperation({
    summary: 'Cancelar uma consulta pendente',
    description: 'O horário volta a ficar disponível na agenda.',
  })
  @ApiNoContentResponse({ description: 'Consulta cancelada.' })
  @ApiConflictResponse({
    description: 'Consultas confirmadas não podem ser canceladas.',
  })
  @ApiForbiddenResponse({
    description: 'Acesso permitido somente para clínicas.',
  })
  @ApiNotFoundResponse({ description: 'Clínica ou consulta não encontrada.' })
  cancel(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.consultaService.cancel(request.user, id);
  }
}
