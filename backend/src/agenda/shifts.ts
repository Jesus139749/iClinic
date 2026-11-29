export const SHIFT_PERIODS = ['morning', 'afternoon', 'evening'] as const;

export type ShiftPeriod = (typeof SHIFT_PERIODS)[number];

export interface Shift {
  period: ShiftPeriod;
  start: string;
  end: string;
}

// Regra: cada turno tem horários de 30 minutos, do início até meia hora antes do fim.
export const SHIFTS: Shift[] = [
  { period: 'morning', start: '08:00', end: '12:00' },
  { period: 'afternoon', start: '13:00', end: '18:00' },
  { period: 'evening', start: '18:00', end: '21:00' },
];

export const SLOT_MINUTES = 30;

const CLINIC_TIME_ZONE = 'America/Sao_Paulo';

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function fromMinutes(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function addThirtyMinutes(time: string): string {
  return fromMinutes(toMinutes(time) + SLOT_MINUTES);
}

export function shiftSlotTimes(period: ShiftPeriod): string[] {
  const shift = SHIFTS.find((item) => item.period === period);
  if (!shift) return [];

  const times: string[] = [];
  for (
    let minutes = toMinutes(shift.start);
    minutes + SLOT_MINUTES <= toMinutes(shift.end);
    minutes += SLOT_MINUTES
  ) {
    times.push(fromMinutes(minutes));
  }
  return times;
}

export function periodOf(startTime: string): ShiftPeriod | null {
  const minutes = toMinutes(startTime);
  const shift = SHIFTS.find(
    (item) =>
      minutes >= toMinutes(item.start) &&
      minutes + SLOT_MINUTES <= toMinutes(item.end),
  );
  return shift?.period ?? null;
}

export function isValidSlotTime(startTime: string): boolean {
  const period = periodOf(startTime);
  return period !== null && shiftSlotTimes(period).includes(startTime);
}

/** Data ("YYYY-MM-DD") e hora ("HH:mm") atuais no fuso da clínica. */
export function nowInClinicTimeZone(now = new Date()): {
  date: string;
  time: string;
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '00';

  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

/** Um horário já passou quando seu início é anterior ou igual ao momento atual. */
export function isPast(
  date: string,
  startTime: string,
  now = new Date(),
): boolean {
  const current = nowInClinicTimeZone(now);
  if (date !== current.date) return date < current.date;
  return startTime <= current.time;
}

export function isValidDateKey(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return toDbDate(date).toISOString().slice(0, 10) === date;
}

/** Colunas `@db.Date` são lidas e gravadas como meia-noite UTC. */
export function toDbDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function monthRange(month: string): { gte: Date; lt: Date } {
  const [year, monthNumber] = month.split('-').map(Number);
  return {
    gte: new Date(Date.UTC(year, monthNumber - 1, 1)),
    lt: new Date(Date.UTC(year, monthNumber, 1)),
  };
}
