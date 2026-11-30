import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/guards/jwt-auth.guard';
import { Prisma } from '../generated/prisma/client';
import {
  AppointmentResponse,
  AvailabilityDayResponse,
  AvailabilitySlotResponse,
  DoctorAvailabilityResponse,
} from './dto/agenda-response.interface';
import { PatientAppointmentResponse } from './dto/patient-appointment-response.interface';
import { AgendaQueryDto } from './dto/agenda-query.dto';
import { ClearShiftQueryDto } from './dto/clear-shift-query.dto';
import { CreateSlotsDto } from './dto/create-slots.dto';
import {
  addThirtyMinutes,
  fromDbDate,
  isPast,
  isValidDateKey,
  isValidSlotTime,
  monthRange,
  periodOf,
  shiftSlotTimes,
  toDbDate,
} from './shifts';

const slotInclude = {
  appointment: { select: { id: true } },
} satisfies Prisma.ScheduleSlotInclude;

type SlotWithAppointment = Prisma.ScheduleSlotGetPayload<{
  include: typeof slotInclude;
}>;

const slotOrder: Prisma.ScheduleSlotOrderByWithRelationInput[] = [
  { date: 'asc' },
  { startTime: 'asc' },
];

const patientAppointmentInclude = {
  slot: {
    include: {
      doctor: {
        include: {
          clinic: { include: { user: { select: { name: true } } } },
          specialties: {
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          },
        },
      },
    },
  },
  specialty: { select: { name: true } },
} satisfies Prisma.AppointmentInclude;

type PatientAppointmentWithRelations = Prisma.AppointmentGetPayload<{
  include: typeof patientAppointmentInclude;
}>;

@Injectable()
export class AgendaService {
  constructor(private readonly prisma: PrismaService) {}

  async getClinicAgenda(
    user: AuthenticatedUser,
    query: AgendaQueryDto,
  ): Promise<DoctorAvailabilityResponse> {
    const clinic = await this.resolveClinic(user);
    await this.findOwnedDoctor(clinic.id, query.doctorId);

    const slots = await this.prisma.scheduleSlot.findMany({
      where: { doctorId: query.doctorId, date: monthRange(query.month) },
      include: slotInclude,
      orderBy: slotOrder,
    });

    return {
      clinicId: clinic.id,
      doctorId: query.doctorId,
      month: query.month,
      days: groupByDay(slots),
    };
  }

  async createSlots(
    user: AuthenticatedUser,
    dto: CreateSlotsDto,
  ): Promise<AvailabilityDayResponse> {
    const clinic = await this.resolveClinic(user);
    const doctor = await this.findOwnedDoctor(clinic.id, dto.doctorId);

    if (!doctor.active) {
      throw new BadRequestException(
        'Reative o médico antes de cadastrar horários',
      );
    }

    if (!isValidDateKey(dto.date)) {
      throw new BadRequestException('Data inválida');
    }

    const startTimes = [...new Set(dto.startTimes)];
    const invalidTime = startTimes.find((time) => !isValidSlotTime(time));
    if (invalidTime) {
      throw new BadRequestException(
        `O horário ${invalidTime} não pertence a nenhum turno`,
      );
    }

    if (startTimes.some((time) => isPast(dto.date, time))) {
      throw new BadRequestException(
        'Não é possível cadastrar horários no passado',
      );
    }

    await this.prisma.scheduleSlot.createMany({
      data: startTimes.map((startTime) => ({
        doctorId: doctor.id,
        date: toDbDate(dto.date),
        startTime,
      })),
      skipDuplicates: true,
    });

    return this.getDay(doctor.id, dto.date);
  }

  async removeSlot(
    user: AuthenticatedUser,
    slotId: number,
  ): Promise<AvailabilityDayResponse> {
    const clinic = await this.resolveClinic(user);

    const slot = await this.prisma.scheduleSlot.findFirst({
      where: { id: slotId, doctor: { clinicId: clinic.id } },
      include: slotInclude,
    });

    if (!slot) {
      throw new NotFoundException('Horário não encontrado');
    }

    // Regra: horário reservado por um paciente não pode ser removido.
    const { count } = await this.prisma.scheduleSlot.deleteMany({
      where: { id: slot.id, appointment: { is: null } },
    });

    if (count === 0) {
      throw new ConflictException('Horário já reservado por um paciente');
    }

    return this.getDay(slot.doctorId, fromDbDate(slot.date));
  }

  async clearShift(
    user: AuthenticatedUser,
    query: ClearShiftQueryDto,
  ): Promise<AvailabilityDayResponse> {
    const clinic = await this.resolveClinic(user);
    await this.findOwnedDoctor(clinic.id, query.doctorId);

    if (!isValidDateKey(query.date)) {
      throw new BadRequestException('Data inválida');
    }

    await this.prisma.scheduleSlot.deleteMany({
      where: {
        doctorId: query.doctorId,
        date: toDbDate(query.date),
        startTime: { in: shiftSlotTimes(query.shift) },
        appointment: { is: null },
      },
    });

    return this.getDay(query.doctorId, query.date);
  }

  async getPatientAvailability(
    clinicId: number,
    doctorId: number,
    month: string,
  ): Promise<DoctorAvailabilityResponse> {
    const doctor = await this.prisma.doctor.findFirst({
      where: { id: doctorId, clinicId, active: true },
    });

    if (!doctor) {
      throw new NotFoundException('Médico não encontrado');
    }

    const slots = await this.prisma.scheduleSlot.findMany({
      where: { doctorId, date: monthRange(month) },
      include: slotInclude,
      orderBy: slotOrder,
    });

    return {
      clinicId,
      doctorId,
      month,
      days: groupByDay(
        slots.filter((slot) => !isPast(fromDbDate(slot.date), slot.startTime)),
      ),
    };
  }

  async book(
    user: AuthenticatedUser,
    slotId: number,
    specialtyId?: number,
  ): Promise<AppointmentResponse> {
    const slot = await this.prisma.scheduleSlot.findUnique({
      where: { id: slotId },
      include: { ...slotInclude, doctor: { include: { specialties: true } } },
    });

    if (!slot || !slot.doctor.active) {
      throw new NotFoundException('Horário não encontrado');
    }

    if (
      specialtyId !== undefined &&
      !slot.doctor.specialties.some((item) => item.id === specialtyId)
    ) {
      throw new BadRequestException(
        'Especialidade não atendida por este médico',
      );
    }

    const date = fromDbDate(slot.date);
    if (isPast(date, slot.startTime)) {
      throw new BadRequestException('Este horário já passou');
    }

    if (slot.appointment) {
      throw new ConflictException('Este horário já foi reservado');
    }

    try {
      const appointment = await this.prisma.appointment.create({
        data: {
          slotId: slot.id,
          patientId: user.sub,
          specialtyId: specialtyId ?? null,
        },
      });

      return {
        id: appointment.id,
        slotId: slot.id,
        status: appointment.status === 'CONFIRMED' ? 'confirmed' : 'pending',
        date,
        startsAt: slot.startTime,
        endsAt: addThirtyMinutes(slot.startTime),
        doctorId: slot.doctor.id,
        doctorName: slot.doctor.name,
        clinicId: slot.doctor.clinicId,
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Este horário já foi reservado');
        }
        if (error.code === 'P2003') {
          throw new NotFoundException('Horário não encontrado');
        }
      }
      throw error;
    }
  }

  async listPatientAppointments(
    user: AuthenticatedUser,
  ): Promise<PatientAppointmentResponse[]> {
    const appointments = await this.prisma.appointment.findMany({
      where: { patientId: user.sub },
      include: patientAppointmentInclude,
      orderBy: [
        { slot: { date: 'asc' } },
        { slot: { startTime: 'asc' } },
        { id: 'asc' },
      ],
    });

    return appointments.map(toPatientAppointmentResponse);
  }

  async reschedulePatientAppointment(
    user: AuthenticatedUser,
    appointmentId: number,
    slotId: number,
    specialtyId?: number,
  ): Promise<PatientAppointmentResponse> {
    const appointment = await this.prisma.appointment.findFirst({
      where: { id: appointmentId, patientId: user.sub },
      include: patientAppointmentInclude,
    });

    if (!appointment) {
      throw new NotFoundException('Consulta não encontrada');
    }

    if (isPast(fromDbDate(appointment.slot.date), appointment.slot.startTime)) {
      throw new BadRequestException(
        'Não é possível remarcar uma consulta que já passou',
      );
    }

    const slot = await this.prisma.scheduleSlot.findUnique({
      where: { id: slotId },
      include: {
        appointment: { select: { id: true } },
        doctor: { include: { specialties: true } },
      },
    });

    if (!slot || !slot.doctor.active) {
      throw new NotFoundException('Horário não encontrado');
    }

    if (slot.id === appointment.slotId) {
      return toPatientAppointmentResponse(appointment);
    }

    if (slot.doctorId !== appointment.slot.doctor.id) {
      throw new BadRequestException(
        'A remarcação deve manter o mesmo médico',
      );
    }

    if (
      specialtyId === undefined ||
      !slot.doctor.specialties.some((specialty) => specialty.id === specialtyId)
    ) {
      throw new BadRequestException(
        'Especialidade não atendida por este médico',
      );
    }

    if (isPast(fromDbDate(slot.date), slot.startTime)) {
      throw new BadRequestException('Este horário já passou');
    }

    if (slot.appointment) {
      throw new ConflictException('Este horário já foi reservado');
    }

    try {
      const updated = await this.prisma.appointment.update({
        where: { id: appointment.id },
        data: { slotId: slot.id, specialtyId },
        include: patientAppointmentInclude,
      });

      return toPatientAppointmentResponse(updated);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Este horário já foi reservado');
        }
        if (error.code === 'P2025') {
          throw new NotFoundException('Consulta não encontrada');
        }
      }
      throw error;
    }
  }

  private async getDay(
    doctorId: number,
    date: string,
  ): Promise<AvailabilityDayResponse> {
    const slots = await this.prisma.scheduleSlot.findMany({
      where: { doctorId, date: toDbDate(date) },
      include: slotInclude,
      orderBy: slotOrder,
    });

    return groupByDay(slots)[0] ?? { date, status: 'unavailable', slots: [] };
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

  private async findOwnedDoctor(clinicId: number, id: number) {
    const doctor = await this.prisma.doctor.findFirst({
      where: { id, clinicId },
    });

    if (!doctor) {
      throw new NotFoundException('Médico não encontrado');
    }

    return doctor;
  }
}

function toPatientAppointmentResponse(
  appointment: PatientAppointmentWithRelations,
): PatientAppointmentResponse {
  const { slot } = appointment;

  return {
    id: appointment.id,
    status: appointment.status === 'CONFIRMED' ? 'confirmed' : 'pending',
    clinicId: slot.doctor.clinicId,
    specialtyId:
      appointment.specialtyId ?? slot.doctor.specialties[0]?.id ?? null,
    clinic: { name: slot.doctor.clinic.user.name },
    specialty:
      appointment.specialty?.name ?? slot.doctor.specialties[0]?.name ?? null,
    doctor: { id: slot.doctor.id, name: slot.doctor.name },
    date: fromDbDate(slot.date),
    startsAt: slot.startTime,
    endsAt: addThirtyMinutes(slot.startTime),
  };
}

function toSlotResponse(slot: SlotWithAppointment): AvailabilitySlotResponse {
  return {
    id: slot.id,
    startsAt: slot.startTime,
    endsAt: addThirtyMinutes(slot.startTime),
    period: periodOf(slot.startTime) ?? 'morning',
    status: slot.appointment ? 'unavailable' : 'available',
  };
}

/** Agrupa horários (já ordenados) por dia; o dia é Disponível se tiver ao menos um horário livre. */
export function groupByDay(
  slots: SlotWithAppointment[],
): AvailabilityDayResponse[] {
  const days = new Map<string, AvailabilitySlotResponse[]>();

  for (const slot of slots) {
    const date = fromDbDate(slot.date);
    days.set(date, [...(days.get(date) ?? []), toSlotResponse(slot)]);
  }

  return [...days].map(([date, daySlots]) => ({
    date,
    status: daySlots.some((slot) => slot.status === 'available')
      ? 'available'
      : 'unavailable',
    slots: daySlots,
  }));
}
