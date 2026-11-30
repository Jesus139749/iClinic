import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/guards/jwt-auth.guard';
import { Prisma } from '../generated/prisma/client';
import { ConsultaResponse } from './dto/consulta-response.interface';
import { addThirtyMinutes, fromDbDate, toDbDate } from './shifts';

const consultaInclude = {
  slot: {
    include: {
      doctor: {
        select: {
          id: true,
          name: true,
          crm: true,
          clinicId: true,
          specialties: { select: { name: true }, orderBy: { name: 'asc' } },
        },
      },
    },
  },
  patient: { select: { id: true, name: true, email: true, phone: true } },
  specialty: { select: { name: true } },
} satisfies Prisma.AppointmentInclude;

type ConsultaWithRelations = Prisma.AppointmentGetPayload<{
  include: typeof consultaInclude;
}>;

@Injectable()
export class ConsultaService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    user: AuthenticatedUser,
    date: string,
  ): Promise<ConsultaResponse[]> {
    const clinic = await this.resolveClinic(user);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        slot: { date: toDbDate(date), doctor: { clinicId: clinic.id } },
      },
      include: consultaInclude,
      orderBy: [{ slot: { startTime: 'asc' } }, { id: 'asc' }],
    });

    return appointments.map(toConsultaResponse);
  }

  async findOne(
    user: AuthenticatedUser,
    id: number,
  ): Promise<ConsultaResponse> {
    const clinic = await this.resolveClinic(user);
    return toConsultaResponse(await this.findOwned(clinic.id, id));
  }

  async confirm(
    user: AuthenticatedUser,
    id: number,
  ): Promise<ConsultaResponse> {
    const clinic = await this.resolveClinic(user);
    const appointment = await this.findOwned(clinic.id, id);

    if (appointment.status === 'CONFIRMED') {
      return toConsultaResponse(appointment);
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: 'CONFIRMED' },
      include: consultaInclude,
    });

    return toConsultaResponse(updated);
  }

  async cancel(user: AuthenticatedUser, id: number): Promise<void> {
    const clinic = await this.resolveClinic(user);
    await this.findOwned(clinic.id, id);

    // Regra: só consultas pendentes podem ser canceladas; o horário volta a ficar livre.
    const { count } = await this.prisma.appointment.deleteMany({
      where: { id, status: 'PENDING' },
    });

    if (count === 0) {
      throw new ConflictException(
        'Consultas confirmadas não podem ser canceladas',
      );
    }
  }

  private async resolveClinic(user: AuthenticatedUser) {
    const clinic = await this.prisma.clinic.findUnique({
      where: { userId: user.sub },
    });

    if (!clinic) {
      throw new NotFoundException('Clínica não encontrada');
    }

    return clinic;
  }

  private async findOwned(clinicId: number, id: number) {
    const appointment = await this.prisma.appointment.findFirst({
      where: { id, slot: { doctor: { clinicId } } },
      include: consultaInclude,
    });

    if (!appointment) {
      throw new NotFoundException('Consulta não encontrada');
    }

    return appointment;
  }
}

function toConsultaResponse(
  appointment: ConsultaWithRelations,
): ConsultaResponse {
  const { slot, patient } = appointment;

  return {
    id: appointment.id,
    date: fromDbDate(slot.date),
    startsAt: slot.startTime,
    endsAt: addThirtyMinutes(slot.startTime),
    status: appointment.status === 'CONFIRMED' ? 'confirmed' : 'pending',
    patient: {
      id: patient.id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
    },
    doctor: {
      id: slot.doctor.id,
      name: slot.doctor.name,
      crm: slot.doctor.crm,
    },
    // Consultas antigas não guardam a especialidade: usa a primeira do médico.
    specialty:
      appointment.specialty?.name ?? slot.doctor.specialties[0]?.name ?? null,
  };
}
