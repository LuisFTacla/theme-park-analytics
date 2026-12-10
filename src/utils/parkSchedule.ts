// src/utils/parkSchedule.ts

import type { ParkHourSlot } from '@/types';

export const BETO_CARRERO_PARK_ID = 319;

const BCW_TZ = 'America/Sao_Paulo';
const BCW_OPEN_HOUR = 10;  // inclusive
const BCW_CLOSE_HOUR = 19; // exclusive

function localHour(tz: string, date: Date): number {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(date)
  );
  return hour === 24 ? 0 : hour;
}

/**
 * Regra de reserva, sem horários oficiais: só vale para o Beto Carrero World;
 * os demais seguem "abertos". Parques com /hours usam `isOpenAccordingToHours`.
 */
export function isParkOpenNow(parkId: number, now: Date = new Date()): boolean {
  if (parkId !== BETO_CARRERO_PARK_ID) return true;

  const hour = localHour(BCW_TZ, now);
  return hour >= BCW_OPEN_HOUR && hour < BCW_CLOSE_HOUR;
}

// Tipos de horário em que o parque (ou parte dele) está recebendo visitantes.
const OPEN_SCHEDULE_TYPES = new Set(['Operating', 'Early Entry', 'Special Ticketed Event']);
// Folga em volta do horário oficial: atrações costumam ligar um pouco antes da
// abertura e a fila só zera depois do fechamento.
const HOURS_GRACE_MINUTES = 15;
const HOURS_GRACE_MS = HOURS_GRACE_MINUTES * 60 * 1000;

/**
 * Decide se o parque está aberto agora a partir dos horários oficiais (/hours).
 * Devolve `null` quando não há horário utilizável (parque sem dados de horário,
 * dia sem registro ou ainda carregando) — nesse caso quem chama usa o `isParkOpenNow`.
 *
 * Passe os horários do dia atual e, de madrugada, também os do dia anterior:
 * um fechamento à 01h pertence ao dia que começou na véspera.
 */
export function isOpenAccordingToHours(
  slots: ParkHourSlot[] | null | undefined,
  now: Date = new Date()
): boolean | null {
  const windows = (slots ?? [])
    .filter(s => OPEN_SCHEDULE_TYPES.has(s.schedule_type))
    .map(s => ({ start: Date.parse(s.start_utc), end: Date.parse(s.end_utc) }))
    .filter(w => !Number.isNaN(w.start) && !Number.isNaN(w.end));

  if (!windows.length) return null;

  const t = now.getTime();
  return windows.some(w => t >= w.start - HOURS_GRACE_MS && t < w.end + HOURS_GRACE_MS);
}

// ─── Janelas operacionais do dia (para filtrar leituras fora do horário) ────

export interface OperatingWindowMinutes {
  /** Minutos relativos ao início do dia operacional (0 = 04:00, 1439 = 03:59 do dia seguinte) */
  startOpMin: number;
  endOpMin: number;
}

function parseClockToMinutes(timeStr: string): number | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(timeStr.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (Number.isNaN(h) || Number.isNaN(min)) return null;
  return h * 60 + min;
}

/**
 * Converte os slots oficiais (/hours) de um dia operacional em janelas [start, end]
 * em minutos operacionais (0 = 04:00), aplicando folga em minutos.
 * Retorna `null` se não houver slots válidos para o dia.
 */
export function buildOperatingWindows(
  slots: ParkHourSlot[] | null | undefined,
  dayStartHour = 4,
  graceMinutes = HOURS_GRACE_MINUTES
): OperatingWindowMinutes[] | null {
  const valid = (slots ?? []).filter(s => OPEN_SCHEDULE_TYPES.has(s.schedule_type));
  if (!valid.length) return null;

  const dayStartMin = dayStartHour * 60;
  const windows: OperatingWindowMinutes[] = [];

  for (const slot of valid) {
    const startClock = parseClockToMinutes(slot.start_local);
    const endClock = parseClockToMinutes(slot.end_local);
    if (startClock == null || endClock == null) continue;

    const startOp = (startClock - dayStartMin + 1440) % 1440;
    let endOp = (endClock - dayStartMin + 1440) % 1440;

    if (endOp <= startOp) {
      endOp += 1440;
    }

    windows.push({
      startOpMin: Math.max(0, startOp - graceMinutes),
      endOpMin: endOp + graceMinutes,
    });
  }

  return windows.length ? windows : null;
}

/**
 * Verifica se um horário ("HH:MM" ou "HH:MM:SS") cai dentro das janelas
 * operacionais do dia. Sem janelas cadastradas (`null`), retorna `true`.
 */
export function isClockInsideWindows(
  timeStr: string,
  windows: OperatingWindowMinutes[] | null,
  dayStartHour = 4
): boolean {
  if (!windows || !windows.length) return true;

  const clockMin = parseClockToMinutes(timeStr);
  if (clockMin == null) return true;

  const dayStartMin = dayStartHour * 60;
  const opMin = (clockMin - dayStartMin + 1440) % 1440;

  return windows.some(w => {
    if (opMin >= w.startOpMin && opMin <= w.endOpMin) return true;
    if (w.endOpMin > 1440 && opMin + 1440 >= w.startOpMin && opMin + 1440 <= w.endOpMin) {
      return true;
    }
    return false;
  });
}