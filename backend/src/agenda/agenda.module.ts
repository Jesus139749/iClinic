import { Module } from '@nestjs/common';
import { PrismaModule } from 'prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { AgendaController } from './agenda.controller';
import { AgendaService } from './agenda.service';
import { AgendamentoController } from './agendamento.controller';
import { DisponibilidadeController } from './disponibilidade.controller';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [
    AgendaController,
    DisponibilidadeController,
    AgendamentoController,
  ],
  providers: [AgendaService],
})
export class AgendaModule {}
