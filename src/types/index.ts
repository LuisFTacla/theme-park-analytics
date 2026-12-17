// src/types/index.ts

export interface Park {
  park_id: number;
  park_name: string;
}

export interface HourlyAverage {
  name: string;
  hora_cheia: number;
  wait_time: number;
}

export interface DailyAverage {
  data_local: string;
  ano_registro: number;
  wait_time: number;
  year: number;
  month: number;
  day: number;
  day_of_week: string;
  week_of_year: number;
  is_forecast?: boolean; // true quando o dia vem do modelo de previsão, não do histórico real
  show_sessions?: number; // total de sessões de show nesse dia -- só existe a partir de 2026-09-24 (início da coleta)
}

export interface HeatmapDataPoint {
  name: string;
  hora: number;
  minuto_bloco: number;
  wait_time_medio: number;
  label_tempo: string;
}



export interface ShowSession {
  atracao_id: number;
  nome: string;
  periodo_de: string;
  periodo_ate: string;
  entertainment_type?: EntertainmentType;
}

// ─── Horários oficiais do parque (disney_park_hours) ────────────────────────

export interface ParkHourSlot {
  schedule_type: string;
  schedule_date: string;
  timezone: string;
  resort_id?: string | null;
  start_local: string; // "HH:MM:SS"
  end_local: string;   // "HH:MM:SS"
  start_utc: string;
  end_utc: string;
}

// ─── Capacidades do parque (GET /parks/:id/features) ────────────────────────

export interface ParkFeatures {
  source: 'bcw' | 'disney' | 'wiki' | 'none';
  /** 'sessions' = horários de sessão; 'queue' = fila (Disney US); 'none' = sem meet & greet. */
  meet_and_greet: 'sessions' | 'queue' | 'none';
  /** Shows em seções (noturnos, desfiles, pontuais, ...) em vez de lista única. */
  show_sections: boolean;
  /** Há horários oficiais de funcionamento em /hours. */
  has_hours: boolean;
}

// ─── Detalhe de uma atração (modal) ─────────────────────────────────────────

export interface RideStats {
  historicalAvg: number | null;
  historicalMax: number | null;
  dailyAvg: number | null;
  dailyMax: number | null;
}

export interface RideHeatmapHistoryPoint {
  data_local: string;
  hora: number;
  minuto_bloco: number;
  wait_time_medio: number;
  label_tempo: string;
}

export interface RideHistoricalProfilePoint {
  hora: number;
  minuto_bloco: number;
  wait_time_medio: number;
  label_tempo: string;
}

// ─── Horários de shows (BCW e WDW) ──────────────────────────────────────────

export interface ShowSession {
  atracao_id: number;
  nome: string;
  periodo_de: string;  // "HH:MM:SS"
  periodo_ate: string; // "HH:MM:SS"
}

// ─── Encontro com personagens (BCW com horários; WDW com fila) ──────────────

export interface MeetAndGreetSession {
  personagem_id: number;
  nome: string;
  area?: string;
  periodo_de?: string;  // "HH:MM:SS"
  periodo_ate?: string; // "HH:MM:SS"
  wait_time?: number;   // minutos de fila (WDW)
  is_open?: boolean;    // status ao vivo/dia (WDW)
}

export const EPCOT_MEET_GREET_IDS = [6701, 13627];

export const MAGIC_KINGDOM_MEET_GREET_IDS = [
  128, 147, 6699, 144, 145, 146, 15395, 6700,
];

export const HOLLYWOOD_STUDIOS_MEET_GREET_IDS = [
  6704, 12425, 6703, 15402,
];

export const ANIMAL_KINGDOM_MEET_GREET_IDS = [
  17661, 116,
];

export const MEET_GREET_IDS_BY_PARK: Record<number, number[]> = {
  5: EPCOT_MEET_GREET_IDS,
  6: MAGIC_KINGDOM_MEET_GREET_IDS,
  7: HOLLYWOOD_STUDIOS_MEET_GREET_IDS,
  8: ANIMAL_KINGDOM_MEET_GREET_IDS,
};

export interface LiveRide {
  id: number;
  name: string;
  is_open: boolean;
  wait_time: number;
}

export interface DailyEvolutionPoint {
  horario: string;
  wait_time: number;
}

export interface CalendarData {
  data: DailyAverage[];
  years: number[];
}

// ─── Previsão (forecast) ────────────────────────────────────────────────────

export interface ForecastPoint {
  name: string;
  data_local: string; // YYYY-MM-DD
  pred_wait_time: number;
}

export interface ForecastData {
  previsoes: ForecastPoint[];
  horizonte_minimo_dias: number;
  mae_esperado_val: number;
}

// ─── Validação / Backtest ───────────────────────────────────────────────────

export interface BacktestPoint {
  data_local: string; // YYYY-MM-DD
  name: string;
  wait_time_real: number;
  wait_time_previsto: number;
  mes_referencia: string; // YYYY-MM
  abs_erro: number;
}

export interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

export interface ParkInsightItem {
  parkId: string;
  parkName: string;
  category: 'busiest_month' | 'quietest_month' | 'busiest_weekday' | 'quietest_weekday';
  tag: string;
  headline: string;
  detail: string;
}

export interface HomeSummaryResponse {
  busiest: {
    parkId: string;
    parkName: string;
    avgWait: number;
    openAttractions: number;
  } | null;
  quietest: {
    parkId: string;
    parkName: string;
    avgWait: number;
    openAttractions: number;
  } | null;
  insights: ParkInsightItem[];
  updatedAt: string;
}

// Intervalo para o heatmap
export type HeatmapInterval = 5 | 10 | 15 | 30 | 60;

export type TabId = 'live' | 'calendar' | 'validation';

export type EntertainmentType =
  | 'nighttime_spectacular'
  | 'parade'
  | 'spot_show'
  | 'keeper_talk' // bloco "Keeper Talks"
  | 'activity';   // bloco "Atividades"

export type RegionKey =
  | 'florida'
  | 'california'
  | 'eua-leste'
  | 'franca'
  | 'reino-unido'
  | 'america-latina';

export interface RegionParkComparison {
  parkId: number;
  parkName: string;
  region: RegionKey;
  avgWait: number | null;       // null se fechado agora
  diffPercent: number | null;   // vs. média histórica na hora atual (ex: -41, +12)
  isOpen: boolean;
}

export interface TopWaitRideItem {
  parkId: number;
  parkName: string;
  rideName: string;
  waitTime: number;
}

export interface TodayEntertainmentSummary {
  parkId: number;
  parkName: string;
  nighttimeHighlight: string | null; // ex: "Disney Tales of Magic às 22:00"
  showSessionsCount: number;
  meetGreetCount: number;
}

export interface HomeSummaryResponse {
  busiest: {
    parkId: string;
    parkName: string;
    avgWait: number;
    openAttractions: number;
  } | null;
  quietest: {
    parkId: string;
    parkName: string;
    avgWait: number;
    openAttractions: number;
  } | null;
  insights: ParkInsightItem[];
  regionComparison: RegionParkComparison[];
  topRides: TopWaitRideItem[];
  todayEntertainment: TodayEntertainmentSummary[];
  updatedAt: string;
}

// src/types/index.ts

export interface ResortParkItem {
  parkId: number;
  label: string;
  fullName: string;
}

export interface ResortConfig {
  id: string;
  name: string;
  parks: ResortParkItem[];
}

export const RESORTS: ResortConfig[] = [
  {
    id: 'wdw',
    name: 'Walt Disney World',
    parks: [
      { parkId: 6, label: 'Magic Kingdom', fullName: 'Magic Kingdom' },
      { parkId: 5, label: 'Epcot', fullName: 'Epcot' },
      { parkId: 7, label: 'Hollywood Studios', fullName: 'Hollywood Studios' },
      { parkId: 8, label: 'Animal Kingdom', fullName: 'Animal Kingdom' },
    ],
  },
  {
    id: 'uor',
    name: 'Universal Orlando Resort',
    parks: [
      { parkId: 65, label: 'Universal Studios', fullName: 'Universal Studios Orlando' },
      { parkId: 64, label: 'Islands of Adventure', fullName: 'Islands Of Adventure' },
      { parkId: 334, label: 'Epic Universe', fullName: 'Epic Universe' },
    ],
  },
  {
    id: 'dlr',
    name: 'Disneyland Resort',
    parks: [
      { parkId: 16, label: 'Disneyland', fullName: 'Disneyland' },
      { parkId: 17, label: 'California Adventure', fullName: 'California Adventure' },
    ],
  },
  {
    id: 'dlp',
    name: 'Disneyland Paris',
    parks: [
      { parkId: 4, label: 'Disneyland Park', fullName: 'Disneyland Paris' },
      { parkId: 28, label: 'Adventure World', fullName: 'Disney Adventure World' },
    ],
  },
];

export function findResortByParkId(parkId: number): ResortConfig | null {
  return RESORTS.find(r => r.parks.some(p => p.parkId === parkId)) ?? null;
}