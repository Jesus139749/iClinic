import { Module } from '@nestjs/common';
import { PrismaModule } from 'prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { AgendaController } from './agenda.controller';
import { AgendaService } from './agenda.service';
import { AgendamentoController } from './agendamento.controller';
import { ConsultaController } from './consulta.controller';
import { ConsultaService } from './consulta.service';
import { DisponibilidadeController } from './disponibilidade.controller';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [
    AgendaController,
    ConsultaController,
    DisponibilidadeController,
    AgendamentoController,
  ],
  providers: [AgendaService, ConsultaService],
})
export class AgendaModule {}
