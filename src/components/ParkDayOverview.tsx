// src/components/ParkDayOverview.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  Clock, Activity, Layers, Users, Info, X,
  ChevronDown, ChevronUp, Sparkles, RefreshCw, UserCheck, CalendarClock,
} from 'lucide-react';
import type {
  HeatmapInterval,
  ShowSession,
  EntertainmentType,
  MeetAndGreetSession,
  ParkHourSlot,
} from '@/types';
import { clsx } from 'clsx';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { Skeleton, ErrorMessage } from '@/components/ui';
import { waitTimeColor, minutesFromTimeLabel } from '@/utils';
import {
  isParkOpenNow,
  isOpenAccordingToHours,
  buildOperatingWindows,
  isClockInsideWindows,
} from '@/utils/parkSchedule';
import { computeTrend, type TrendPoint } from '@/utils/trend';
import { trimToOperatingHours, toOperatingMinutes } from '@/utils/operatingHours';
import { formatShowName, formatMeetAndGreetName } from '@/utils/formatTitle';
import { TrendIndicator } from '@/components/TrendIndicator';
import { RideDetailModal } from '@/components/RideDetailModal';
import { PORTAL_DA_ESCURIDAO } from '@/config/showVenues';

interface Props {
  parkId: number;
  timezone: string;
  date: string;
  isToday: boolean;
}

const TREND_INTERVAL: HeatmapInterval = 15;
const REFRESH_MIN_DIFF_MINUTES = 10;

interface DailySeriesItem {
  data_local: string;
  wait_time: number;
  is_forecast?: boolean;
}

interface HistoricalCrowdStats {
  label: string;
  percentile: number;
  factor: number;
  rank: number;
  totalDays: number;
}

interface RideRowItem {
  name: string;
  value: number;
  operating: boolean;
}

interface GroupedShowItem {
  nome: string;
  sessions: ShowSession[];
  entertainmentType: EntertainmentType;
}

type MetricInfoType = 'current' | 'accumulated' | null;

function getCrowdLabel(factor: number): string {
  if (factor <= 2) return 'Bem tranquilo';
  if (factor <= 4) return 'Tranquilo';
  if (factor <= 6) return 'Moderado';
  if (factor <= 8) return 'Cheio';
  return 'Lotado';
}

function computeHistoricalCrowd(
  accumulatedAvg: number | null,
  dailySeries: DailySeriesItem[] | null | undefined,
  selectedDate: string
): HistoricalCrowdStats | null {
  if (accumulatedAvg == null || accumulatedAvg <= 0 || !dailySeries?.length) {
    return null;
  }

  // Apenas dias históricos reais em que o parque abriu (wait_time > 0)
  const historicalOpenValues = dailySeries
    .filter(d => !d.is_forecast && d.wait_time > 0 && d.data_local !== selectedDate)
    .map(d => d.wait_time);

  const allOpenDays = [...historicalOpenValues, accumulatedAvg];
  const totalDays = allOpenDays.length;
  if (totalDays === 0) return null;

  const descSorted = [...allOpenDays].sort((a, b) => b - a);
  const rank = descSorted.findIndex(v => v <= accumulatedAvg) + 1;

  const lessOrEqualCount = allOpenDays.filter(v => v <= accumulatedAvg).length;
  const percentile = Math.round((lessOrEqualCount / totalDays) * 100);
  const factor = Math.max(1, Math.min(10, Math.ceil((lessOrEqualCount / totalDays) * 10)));

  return {
    label: getCrowdLabel(factor),
    percentile,
    factor,
    rank,
    totalDays,
  };
}

function getMinutesInTimezone(dateObj: Date, timezone: string): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(dateObj);
    const hour = Number(parts.find(p => p.type === 'hour')?.value ?? 0);
    const minute = Number(parts.find(p => p.type === 'minute')?.value ?? 0);
    return hour * 60 + minute;
  } catch {
    return dateObj.getHours() * 60 + dateObj.getMinutes();
  }
}

/** Sempre em formato 24h (HH:MM) no fuso do parque */
function formatTime24hInTimezone(dateObj: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(dateObj);
  } catch {
    return dateObj.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }
}

function formatShowTime(t: string): string {
  return t.slice(0, 5);
}

function parseMinutesFromTimeStr(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(timeStr.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function formatScheduleTypeLabel(scheduleType: string): string {
  switch (scheduleType) {
    case 'Operating':
      return 'Funcionamento';
    case 'Early Entry':
      return 'Entrada Antecipada';
    case 'Special Ticketed Event':
      return 'Evento Especial';
    case 'Private Event':
      return 'Evento Privado';
    default:
      return scheduleType;
  }
}

function resolveShowEntertainmentType(sessions: ShowSession[]): EntertainmentType {
  if (sessions.some(s => s.entertainment_type === 'parade')) return 'parade';
  if (sessions.some(s => s.entertainment_type === 'nighttime_spectacular')) {
    return 'nighttime_spectacular';
  }
  if (sessions.some(s => s.entertainment_type === 'keeper_talk')) return 'keeper_talk';
  if (sessions.some(s => s.entertainment_type === 'activity')) return 'activity';
  return 'spot_show';
}

/** Dia anterior (YYYY-MM-DD), sem depender do fuso do navegador. */
function previousDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

export function ParkDayOverview({ parkId, timezone, date, isToday }: Props) {
  const [nowDate, setNowDate] = useState<Date>(() => new Date());
  const [lastDataAt, setLastDataAt] = useState<Date | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedRide, setSelectedRide] = useState<string | null>(null);
  const [metricInfo, setMetricInfo] = useState<MetricInfoType>(null);

  useEffect(() => {
    setNowDate(new Date());
    const timer = window.setInterval(() => {
      setNowDate(new Date());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [timezone, isToday]);

  const localTimeLabel = useMemo(
    () => formatTime24hInTimezone(nowDate, timezone),
    [nowDate, timezone]
  );

  const currentParkMinutes = useMemo(
    () => getMinutesInTimezone(nowDate, timezone),
    [nowDate, timezone]
  );

  // Risco apenas quando estamos no dia de hoje e o horário de início já passou no fuso do parque
  const isSessionStarted = (periodoDe: string): boolean => {
    if (!isToday) return false;
    const startMins = parseMinutesFromTimeStr(periodoDe);
    if (startMins == null) return false;
    return currentParkMinutes >= startMins;
  };

  const {
    data: liveRides,
    loading: loadingLive,
    error: errorLive,
    refetch: refetchLive,
  } = useQuery(() => api.getLive(parkId), [parkId, refreshNonce], { enabled: isToday });

  const {
    data: evolution,
    loading: loadingEvolution,
    error: errorEvolution,
    refetch: refetchEvolution,
  } = useQuery(() => api.getEvolution(parkId, date), [parkId, date, refreshNonce]);

  const {
    data: heatmap,
    loading: loadingHeatmap,
    refetch: refetchHeatmap,
  } = useQuery(() => api.getHeatmap(parkId, date, TREND_INTERVAL), [parkId, date, refreshNonce]);

  const {
    data: calendarData,
    loading: loadingDaily,
  } = useQuery(() => api.getCalendar(parkId), [parkId]);

  const {
    data: shows,
    loading: loadingShows,
    refetch: refetchShows,
  } = useQuery(() => api.getShows(parkId, date), [parkId, date, refreshNonce]);

  const {
    data: meetAndGreet,
    loading: loadingMeetGreet,
    refetch: refetchMeetGreet,
  } = useQuery(() => api.getMeetAndGreet(parkId, date), [parkId, date, refreshNonce]);

  const {
    data: parkHours,
    loading: loadingParkHours,
    refetch: refetchParkHours,
  } = useQuery(() => api.getParkHours(parkId, date), [parkId, date, refreshNonce]);

  // Horários do dia anterior só de madrugada: um fechamento à 01h pertence ao
  // dia operacional que começou na véspera.
  const { data: prevParkHours } = useQuery(
    () => api.getParkHours(parkId, previousDate(date)),
    [parkId, date],
    { enabled: isToday && currentParkMinutes < 6 * 60 }
  );

  // O que cada parque suporta (seções de shows, meet & greet, horários) vem da API.
  const { data: features, loading: loadingFeatures } = useQuery(
    () => api.getParkFeatures(parkId),
    [parkId]
  );

  const operatingWindows = useMemo(
    () => buildOperatingWindows(parkHours),
    [parkHours]
  );

  useEffect(() => {
    if (isToday && liveRides) {
      setLastDataAt(new Date());
    } else if (!isToday && evolution) {
      setLastDataAt(new Date());
    }
  }, [isToday, liveRides, evolution]);

  const diffMinutes = useMemo<number | null>(() => {
    if (!lastDataAt) return null;
    const localMins = getMinutesInTimezone(nowDate, timezone);
    const lastMins = getMinutesInTimezone(lastDataAt, timezone);
    const rawDiff = localMins - lastMins;
    return rawDiff < 0 ? rawDiff + 1440 : rawDiff;
  }, [nowDate, lastDataAt, timezone]);

  const canRefresh = isToday && diffMinutes != null && diffMinutes >= REFRESH_MIN_DIFF_MINUTES;

  const handleRefresh = () => {
    if (!canRefresh) return;
    setRefreshNonce(n => n + 1);
    refetchLive?.();
    refetchEvolution?.();
    refetchHeatmap?.();
    refetchShows?.();
    refetchMeetGreet?.();
    refetchParkHours?.();
    setLastDataAt(new Date());
  };

  const groupedParkHours = useMemo(() => {
    if (!parkHours?.length) return [];
    const byType = new Map<string, ParkHourSlot[]>();
    for (const slot of parkHours) {
      const list = byType.get(slot.schedule_type) ?? [];
      list.push(slot);
      byType.set(slot.schedule_type, list);
    }
    return [...byType.entries()].map(([scheduleType, slots]) => ({
      scheduleType,
      label: formatScheduleTypeLabel(scheduleType),
      slots: [...slots].sort((a, b) => a.start_local.localeCompare(b.start_local)),
    }));
  }, [parkHours]);

  // Com horários oficiais, vale o horário; sem eles, cai na regra de reserva.
  const openByHours = useMemo(
    () => isOpenAccordingToHours([...(parkHours ?? []), ...(prevParkHours ?? [])], nowDate),
    [parkHours, prevParkHours, nowDate]
  );
  const parkClosedNow = isToday && (openByHours === null ? !isParkOpenNow(parkId) : !openByHours);

  // 1. Média geral no momento (apenas atrações abertas agora)
  const currentAvg = useMemo<number | null>(() => {
    if (!isToday || parkClosedNow || !liveRides?.length) return null;
    const active = liveRides.filter(r => r.is_open && r.wait_time > 0);
    if (!active.length) return null;
    return active.reduce((sum, r) => sum + r.wait_time, 0) / active.length;
  }, [isToday, parkClosedNow, liveRides]);

  // 2. Média acumulada do dia (apenas pontos dentro do horário oficial de operação)
  const accumulatedAvg = useMemo<number | null>(() => {
    if (!evolution?.length) return null;
    const validPoints = evolution.filter(
      p => p.wait_time > 0 && isClockInsideWindows(p.horario, operatingWindows)
    );
    if (!validPoints.length) return null;
    return validPoints.reduce((sum, p) => sum + p.wait_time, 0) / validPoints.length;
  }, [evolution, operatingWindows]);

  // 3. Status do parque
  const parkStatus = useMemo<{ label: string; isOpen: boolean }>(() => {
    if (!isToday) {
      return { label: 'Dia encerrado', isOpen: false };
    }
    const hasOpenRides = !parkClosedNow && Boolean(liveRides?.some(r => r.is_open && r.wait_time > 0));
    return hasOpenRides
      ? { label: 'Aberto', isOpen: true }
      : { label: 'Fechado', isOpen: false };
  }, [isToday, parkClosedNow, liveRides]);

  // 4. Nível de lotação comparado com toda a série histórica de dias abertos (> 0)
  const dailySeries = useMemo(() => {
    const raw = calendarData as { days?: DailySeriesItem[]; data?: DailySeriesItem[] } | null | undefined;
    return raw?.days ?? raw?.data;
  }, [calendarData]);

  const crowdStats = useMemo(
    () => computeHistoricalCrowd(accumulatedAvg, dailySeries, date),
    [accumulatedAvg, dailySeries, date]
  );

  // 5. Série por atração para cálculo de tendência (respeitando janela operacional)
  const seriesByRide = useMemo(() => {
    const raw = new Map<string, TrendPoint[]>();
    if (!heatmap) return raw;
    for (const point of heatmap) {
      if (point.wait_time_medio <= 0) continue;
      if (!isClockInsideWindows(point.label_tempo, operatingWindows)) continue;
      const list = raw.get(point.name) ?? [];
      list.push({
        minutesFromMidnight: toOperatingMinutes(minutesFromTimeLabel(point.label_tempo)),
        waitTime: point.wait_time_medio,
      });
      raw.set(point.name, list);
    }
    const map = new Map<string, TrendPoint[]>();
    for (const [name, series] of raw) {
      map.set(name, trimToOperatingHours(series, p => p.waitTime));
    }
    return map;
  }, [heatmap, operatingWindows]);

  // 6. Lista unificada de atrações (momento se hoje; acumulado se dia passado)
  const ridesList = useMemo<RideRowItem[]>(() => {
    if (isToday) {
      if (!liveRides) return [];
      return liveRides.map(r => ({
        name: r.name,
        value: parkClosedNow ? 0 : r.wait_time,
        operating: !parkClosedNow && r.is_open && r.wait_time > 0,
      }));
    }

    if (!heatmap) return [];
    const byName = new Map<string, { soma: number; blocos: number }>();
    for (const point of heatmap) {
      if (!isClockInsideWindows(point.label_tempo, operatingWindows)) continue;
      const acc = byName.get(point.name) ?? { soma: 0, blocos: 0 };
      if (point.wait_time_medio > 0) {
        acc.soma += point.wait_time_medio;
        acc.blocos += 1;
      }
      byName.set(point.name, acc);
    }
    return [...byName.entries()].map(([name, { soma, blocos }]) => ({
      name,
      value: blocos > 0 ? soma / blocos : 0,
      operating: blocos > 0,
    }));
  }, [isToday, parkClosedNow, liveRides, heatmap, operatingWindows]);

  const rideCounts = useMemo(() => {
    const open = ridesList.filter(r => r.operating).length;
    return { open, closed: ridesList.length - open };
  }, [ridesList]);

  const visibleRides = useMemo(() => {
    if (!ridesList.length) return [];
    if (!isExpanded) {
      return [...ridesList]
        .filter(r => r.operating)
        .sort((a, b) => b.value - a.value)
        .slice(0, 3);
    }
    return [...ridesList].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [ridesList, isExpanded]);

  // 7. Shows agrupados por nome normalizado e segmentados por tipo nos parques com seções
  const groupedShows = useMemo<GroupedShowItem[]>(() => {
    if (!shows?.length) return [];
    const byName = new Map<string, ShowSession[]>();
    for (const s of shows) {
      if (s.nome === PORTAL_DA_ESCURIDAO) continue;
      const displayName = formatShowName(s.nome);
      const list = byName.get(displayName) ?? [];
      list.push(s);
      byName.set(displayName, list);
    }
    return [...byName.entries()]
      .map(([nome, sessions]) => {
        const sorted = [...sessions].sort((a, b) => a.periodo_de.localeCompare(b.periodo_de));
        return {
          nome,
          sessions: sorted,
          entertainmentType: resolveShowEntertainmentType(sorted),
        };
      })
      .sort((a, b) => a.sessions[0].periodo_de.localeCompare(b.sessions[0].periodo_de));
  }, [shows]);

  const hasShowSections = features?.show_sections ?? false;

  const showSections = useMemo(() => {
    const nighttime: GroupedShowItem[] = [];
    const parades: GroupedShowItem[] = [];
    const spotShows: GroupedShowItem[] = [];
    const keeperTalks: GroupedShowItem[] = [];
    const activities: GroupedShowItem[] = [];

    for (const item of groupedShows) {
      if (item.entertainmentType === 'nighttime_spectacular') nighttime.push(item);
      else if (item.entertainmentType === 'parade') parades.push(item);
      else if (item.entertainmentType === 'keeper_talk') keeperTalks.push(item);
      else if (item.entertainmentType === 'activity') activities.push(item);
      else spotShows.push(item);
    }

    return [
      { key: 'nighttime', title: 'Espetáculos Noturnos', items: nighttime },
      { key: 'parades', title: 'Desfiles', items: parades },
      { key: 'spot', title: 'Shows Pontuais', items: spotShows },
      { key: 'keeper', title: 'Keeper Talks', items: keeperTalks },
      { key: 'activities', title: 'Atividades', items: activities },
    ].filter(sec => sec.items.length > 0);
  }, [groupedShows]);

  const totalShowSessions = useMemo(
    () => groupedShows.reduce((acc, g) => acc + g.sessions.length, 0),
    [groupedShows]
  );

  // 8. Encontro com Personagens agrupado por nome normalizado
  const groupedMeetGreet = useMemo(() => {
    if (!meetAndGreet?.length) return [];
    const byName = new Map<string, MeetAndGreetSession[]>();
    for (const m of meetAndGreet) {
      const displayName = formatMeetAndGreetName(m.nome);
      const list = byName.get(displayName) ?? [];
      list.push(m);
      byName.set(displayName, list);
    }
    return [...byName.entries()]
      .map(([nome, sessions]) => ({
        nome,
        sessions: [...sessions].sort((a, b) =>
          (a.periodo_de ?? '').localeCompare(b.periodo_de ?? '')
        ),
      }))
      .sort((a, b) => {
        const aTime = a.sessions[0]?.periodo_de ?? '';
        const bTime = b.sessions[0]?.periodo_de ?? '';
        if (aTime && bTime) return aTime.localeCompare(bTime);
        return a.nome.localeCompare(b.nome, 'pt-BR');
      });
  }, [meetAndGreet]);

  const hasWaitTimeMeetGreet = useMemo(
    () => groupedMeetGreet.some(g => g.sessions.some(s => typeof s.wait_time === 'number')),
    [groupedMeetGreet]
  );

  const totalMeetGreetCount = useMemo(() => {
    if (!groupedMeetGreet.length) return 0;
    if (hasWaitTimeMeetGreet) {
      return groupedMeetGreet.filter(g =>
        g.sessions.some(s => Boolean(s.is_open && (s.wait_time ?? 0) > 0))
      ).length;
    }
    return groupedMeetGreet.reduce((acc, g) => acc + g.sessions.length, 0);
  }, [groupedMeetGreet, hasWaitTimeMeetGreet]);

  const renderShowRow = (g: GroupedShowItem) => {
    const allStarted = isToday && g.sessions.every(s => isSessionStarted(s.periodo_de));
    return (
      <div
        key={g.nome}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-brand-card/60 border border-brand-border/70 rounded-lg px-3 py-2"
      >
        <span
          className={clsx(
            'font-body text-xs sm:text-sm font-medium transition-colors',
            allStarted ? 'line-through text-brand-muted/70' : 'text-brand-text'
          )}
        >
          {g.nome}
        </span>
        <div className="flex gap-1.5 flex-wrap">
          {g.sessions.map((s, i) => {
            const started = isSessionStarted(s.periodo_de);
            return (
              <span
                key={i}
                title={`${formatShowTime(s.periodo_de)}–${formatShowTime(s.periodo_ate)}`}
                className={clsx(
                  'w-13 text-center font-mono text-xs tabular-nums py-0.5 rounded-md transition-colors',
                  started
                    ? 'line-through text-brand-muted/60 bg-brand-bg/80 border border-brand-border/50'
                    : 'text-brand-primary bg-brand-primary/10'
                )}
              >
                {formatShowTime(s.periodo_de)}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const loading = (isToday && loadingLive) || loadingEvolution;
  const error = (isToday && errorLive) || errorEvolution;

  if (loading) {
    return <Skeleton className="h-56 w-full rounded-2xl" />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  const barWidthPercent = crowdStats ? Math.max(4, crowdStats.percentile) : 0;
  const lastUpdatedLabel = lastDataAt ? formatTime24hInTimezone(lastDataAt, timezone) : '—';

  return (
    <section
      aria-label="Resumo geral do parque"
      className="bg-brand-card border border-brand-border rounded-2xl p-5 space-y-5 animate-fade-up"
      style={{ animationDelay: '0.15s', opacity: 0 }}
    >
      {/* Linha superior: Status + Hora local 24h (somente hoje) + Última leitura & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-border/60">
        {(loadingParkHours || groupedParkHours.length > 0) && (
          <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-display uppercase tracking-wider text-brand-muted mb-2">
              <CalendarClock size={14} className="text-brand-primary shrink-0" />
              <span>Horários do Parque</span>
            </div>

            {loadingParkHours ? (
              <Skeleton className="h-8 w-full rounded-lg" />
            ) : (
              <div className="flex flex-wrap gap-2">
                {groupedParkHours.map(group => (
                  <div
                    key={group.scheduleType}
                    className="inline-flex flex-wrap items-center gap-2 bg-brand-card/70 border border-brand-border/70 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <span className="font-display uppercase tracking-wider text-[11px] text-brand-muted">
                      {group.label}:
                    </span>
                    {group.slots.map((slot, idx) => (
                      <span
                        key={`${slot.start_local}-${slot.end_local}-${idx}`}
                        className="font-mono font-semibold text-brand-text tabular-nums bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded"
                      >
                        {formatShowTime(slot.start_local)}–{formatShowTime(slot.end_local)}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={clsx(
              'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-display uppercase tracking-wider border',
              parkStatus.isOpen
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-brand-bg text-brand-muted border-brand-border'
            )}
          >
            <span
              className={clsx(
                'w-2 h-2 rounded-full',
                parkStatus.isOpen ? 'bg-emerald-400' : 'bg-brand-muted'
              )}
            />
            {parkStatus.label}
          </span>

          {isToday && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-brand-muted">
              <Clock size={14} className="text-brand-primary" />
              Hora local: <strong className="text-brand-text">{localTimeLabel}</strong>
            </span>
          )}
        </div>

        {/* Última leitura (24h) vs Hora local + Botão Refresh (>= 10 min) */}
        {isToday && (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-mono text-brand-muted bg-brand-bg/70 border border-brand-border/60 px-2.5 py-1 rounded-lg">
              Última leitura: <strong className="text-brand-text">{lastUpdatedLabel}</strong>
              {diffMinutes != null && (
                <span className="ml-1.5 text-[11px] text-brand-muted">
                  ({diffMinutes} min atrás)
                </span>
              )}
            </span>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={!canRefresh}
              title={
                canRefresh
                  ? 'Atualizar dados do parque'
                  : `Disponível após ${REFRESH_MIN_DIFF_MINUTES} min de defasagem em relação à hora local`
              }
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-display uppercase tracking-wider border transition-colors',
                canRefresh
                  ? 'bg-brand-primary/15 text-brand-primary border-brand-primary/40 hover:bg-brand-primary/25 cursor-pointer'
                  : 'bg-brand-bg/40 text-brand-muted/50 border-brand-border/50 cursor-not-allowed'
              )}
            >
              <RefreshCw size={13} />
              Atualizar
            </button>
          </div>
        )}
      </div>

      {/* Grid Principal:
          Desktop (lg): 2 colunas (50% / 50%) alinhadas na base.
          Mobile (< lg): Nível de Lotação -> Médias -> Atrações -> Shows -> Encontro com Personagens. */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-stretch">
        {/* Coluna Esquerda no Desktop: Nível de Lotação (mobile 1) + Shows (mobile 4) + Encontro com Personagens (mobile 5) */}
        <div className="contents lg:flex lg:flex-col lg:col-span-6 lg:justify-between gap-4">
          <div className="order-1 lg:order-none bg-brand-bg/60 border border-brand-border/70 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-display uppercase tracking-wider text-brand-muted">
              <Users size={15} className="text-brand-primary" />
              <span>Nível de Lotação</span>
            </div>

            {loadingDaily ? (
              <Skeleton className="h-24 w-full" />
            ) : crowdStats ? (
              <>
                <div className="font-display text-3xl font-bold text-brand-text">
                  {crowdStats.label}
                </div>

                {/* Barra de progresso com gradiente fixo (0% verde -> 50% amarelo -> 100% vermelho) */}
                <div className="space-y-1.5">
                  <div className="w-full h-3 rounded-full bg-brand-border/60 overflow-hidden">
                    <div
                      className="h-full rounded-full overflow-hidden transition-all duration-500"
                      style={{ width: `${barWidthPercent}%` }}
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${(100 / barWidthPercent) * 100}%`,
                          background: 'linear-gradient(90deg, #22c55e 0%, #eab308 50%, #ef4444 100%)',
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-brand-muted">
                    <span>Vazio</span>
                    <span>Cheio</span>
                  </div>
                </div>

                <p className="text-xs font-mono text-brand-muted">
                  Índice {crowdStats.factor}/10 · #{crowdStats.rank} de {crowdStats.totalDays} dias abertos
                </p>
              </>
            ) : (
              <p className="text-sm font-body text-brand-muted">
                Sem dados históricos suficientes para comparar.
              </p>
            )}
          </div>

          {/* Shows e Apresentações (mobile 4 / desktop esquerda meio) */}
          <div className="order-4 lg:order-none bg-brand-bg/60 border border-brand-border/70 rounded-xl px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-display uppercase tracking-wider text-brand-muted">
                <Sparkles size={14} className="text-brand-primary shrink-0" />
                <span>SHOWS E APRESENTAÇÕES</span>
              </div>
              <div className="flex items-baseline gap-1.5 shrink-0">
                <span className="font-mono text-lg font-bold text-brand-text">
                  {totalShowSessions > 0 ? totalShowSessions : '—'}
                </span>
                {totalShowSessions > 0 && (
                  <span className="text-[11px] font-display uppercase tracking-wider text-brand-muted">
                    SESSÕES
                  </span>
                )}
              </div>
            </div>

            <div
              className={clsx(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                isExpanded ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
              )}
            >
              <div className="overflow-hidden">
                <div className="pt-2 border-t border-brand-border/50 space-y-3">
                  {loadingShows || loadingFeatures ? (
                    <Skeleton className="h-16 w-full rounded-lg" />
                  ) : groupedShows.length > 0 ? (
                    hasShowSections ? (
                      showSections.map(sec => (
                        <div key={sec.key} className="space-y-1.5">
                          <div className="font-display text-[11px] uppercase tracking-wider text-brand-muted px-1">
                            {sec.title}
                          </div>
                          <div className="space-y-2">
                            {sec.items.map(renderShowRow)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="space-y-2">
                        {groupedShows.map(renderShowRow)}
                      </div>
                    )
                  ) : (
                    <p className="text-xs font-body text-brand-muted">
                      Nenhum horário de show registrado para esta data.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Encontro com Personagens (mobile 5 / desktop esquerda base) */}
          <div
            data-slot="meet-and-greet"
            className="order-5 lg:order-none bg-brand-bg/60 border border-brand-border/70 rounded-xl px-4 py-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-display uppercase tracking-wider text-brand-muted">
                <UserCheck size={14} className="text-brand-primary shrink-0" />
                <span>ENCONTRO COM PERSONAGENS</span>
              </div>
              <div className="flex items-baseline gap-1.5 shrink-0">
                <span className="font-mono text-lg font-bold text-brand-text">
                  {totalMeetGreetCount > 0 ? totalMeetGreetCount : '—'}
                </span>
                {totalMeetGreetCount > 0 && (
                  <span className="text-[11px] font-display uppercase tracking-wider text-brand-muted">
                    {hasWaitTimeMeetGreet ? 'ATIVOS' : 'SESSÕES'}
                  </span>
                )}
              </div>
            </div>

            <div
              className={clsx(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                isExpanded ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
              )}
            >
              <div className="overflow-hidden">
                <div className="pt-2 border-t border-brand-border/50 space-y-2">
                  {loadingMeetGreet ? (
                    <Skeleton className="h-16 w-full rounded-lg" />
                  ) : groupedMeetGreet.length > 0 ? (
                    groupedMeetGreet.map(g => {
                      const allStarted =
                        isToday &&
                        !hasWaitTimeMeetGreet &&
                        g.sessions.every(s => isSessionStarted(s.periodo_de ?? ''));
                      return (
                        <div
                          key={g.nome}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-brand-card/60 border border-brand-border/70 rounded-lg px-3 py-2"
                        >
                          <span
                            className={clsx(
                              'font-body text-xs sm:text-sm font-medium transition-colors',
                              allStarted ? 'line-through text-brand-muted/70' : 'text-brand-text'
                            )}
                          >
                            {g.nome}
                          </span>
                          <div className="flex gap-1.5 flex-wrap items-center">
                            {g.sessions.map((s, i) => {
                              if (typeof s.wait_time === 'number') {
                                const active = Boolean(s.is_open && s.wait_time > 0);
                                return (
                                  <span
                                    key={i}
                                    className={clsx(
                                      'inline-flex items-center gap-1.5 font-mono text-xs tabular-nums px-2 py-0.5 rounded-md',
                                      active
                                        ? 'text-brand-text bg-brand-bg/90 border border-brand-border/70 font-bold'
                                        : 'text-brand-muted/60 bg-brand-bg/70 border border-brand-border/50'
                                    )}
                                  >
                                    {active ? (
                                      <>
                                        {Math.round(s.wait_time)} min
                                        <span
                                          className="w-2 h-2 rounded-full"
                                          style={{ backgroundColor: waitTimeColor(s.wait_time) }}
                                        />
                                      </>
                                    ) : (
                                      'Fechado'
                                    )}
                                  </span>
                                );
                              }

                              const started = isSessionStarted(s.periodo_de ?? '');
                              return (
                                <span
                                  key={i}
                                  title={`${formatShowTime(s.periodo_de ?? '')}–${formatShowTime(s.periodo_ate ?? '')}`}
                                  className={clsx(
                                    'w-13 text-center font-mono text-xs tabular-nums py-0.5 rounded-md transition-colors',
                                    started
                                      ? 'line-through text-brand-muted/60 bg-brand-bg/80 border border-brand-border/50'
                                      : 'text-brand-primary bg-brand-primary/10'
                                  )}
                                >
                                  {formatShowTime(s.periodo_de ?? '')}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs font-body text-brand-muted">
                      Nenhum encontro com personagens registrado para esta data.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Direita no Desktop: Médias (mobile 2) + Atrações (mobile 3) */}
        <div className="contents lg:flex lg:flex-col lg:col-span-6 gap-4">
          {/* Médias compactas (mobile 2 / desktop direita topo) */}
          <div className={clsx('order-2 lg:order-none grid gap-3', isToday ? 'grid-cols-2' : 'grid-cols-1')}>
            {isToday && (
              <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-display uppercase tracking-wider text-brand-muted">
                    <span>Média no momento</span>
                    <button
                      type="button"
                      onClick={() => setMetricInfo('current')}
                      aria-label="O que é Média no momento?"
                      className="text-brand-muted hover:text-brand-primary transition-colors"
                    >
                      <Info size={13} />
                    </button>
                  </div>
                  <div className="font-mono text-xl font-bold text-brand-text mt-0.5">
                    {currentAvg != null ? Math.round(currentAvg) : '—'}
                    <span className="text-xs font-body text-brand-muted font-normal ml-1">min</span>
                  </div>
                </div>
                {currentAvg != null && (
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: waitTimeColor(currentAvg) }}
                  />
                )}
              </div>
            )}

            <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-display uppercase tracking-wider text-brand-muted">
                  <span>Média acumulada</span>
                  <button
                    type="button"
                    onClick={() => setMetricInfo('accumulated')}
                    aria-label="O que é Média acumulada?"
                    className="text-brand-muted hover:text-brand-primary transition-colors"
                  >
                    <Info size={13} />
                  </button>
                </div>
                <div className="font-mono text-xl font-bold text-brand-text mt-0.5">
                  {accumulatedAvg != null ? Math.round(accumulatedAvg) : '—'}
                  <span className="text-xs font-body text-brand-muted font-normal ml-1">min</span>
                </div>
              </div>
              {accumulatedAvg != null && (
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: waitTimeColor(accumulatedAvg) }}
                />
              )}
            </div>
          </div>

          {/* Atrações (mobile 3 / desktop direita preenchendo até alinhar com a coluna esquerda) */}
          <div className="order-3 lg:order-none lg:flex-1 bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs uppercase tracking-wider text-brand-muted flex items-center gap-1.5">
                  {isExpanded ? (
                    <>
                      <Layers size={13} className="text-brand-primary" />
                      Todas as Atrações
                    </>
                  ) : (
                    <>
                      <Activity size={13} className="text-brand-primary" />
                      {isToday ? 'Top 3 Filas no Momento' : 'Top 3 Filas do Dia'}
                    </>
                  )}
                </span>
              </div>

              {loadingHeatmap && !isToday ? (
                <Skeleton className="h-24 w-full" />
              ) : visibleRides.length > 0 ? (
                <div className="divide-y divide-brand-border/50">
                  {visibleRides.map(ride => {
                    const series = seriesByRide.get(ride.name) ?? [];
                    const trend = ride.operating && series.length >= 2 ? computeTrend(series) : null;

                    return (
                      <button
                        key={ride.name}
                        type="button"
                        onClick={() => setSelectedRide(ride.name)}
                        className={clsx(
                          'w-full flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-lg text-left transition-colors',
                          'hover:bg-brand-card/80',
                          !ride.operating && 'opacity-50'
                        )}
                      >
                        <span className="font-body text-sm text-brand-text truncate">
                          {ride.name}
                        </span>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {ride.operating ? (
                            <>
                              {trend && <TrendIndicator trend={trend} />}
                              <span className="font-mono text-sm font-bold text-brand-text">
                                {Math.round(ride.value)} min
                              </span>
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: waitTimeColor(ride.value) }}
                              />
                            </>
                          ) : (
                            <span className="font-display text-[10px] uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/20">
                              Fechado
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-body text-brand-muted">
                  Nenhuma atração com fila ativa registrada.
                </p>
              )}
            </div>

            {/* Badges X Abertas | Y Fechadas */}
            {ridesList.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-brand-border/50">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-wider text-status-ok bg-status-ok/10 px-2.5 py-1 rounded-lg border border-status-ok/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-ok" />
                  {rideCounts.open} {isToday ? 'Abertas' : 'Operaram'}
                </span>
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-wider text-brand-primary bg-brand-primary/10 px-2.5 py-1 rounded-lg border border-brand-primary/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-highlight" />
                  {rideCounts.closed} {isToday ? 'Fechadas' : 'Sem registro'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rodapé geral do blocão: botão Exibir tudo / Recolher */}
      {ridesList.length > 0 && (
        <div className="pt-3 border-t border-brand-border/60 flex justify-end">
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="inline-flex items-center gap-1.5 font-display text-xs tracking-widest uppercase text-brand-muted hover:text-brand-text transition-colors cursor-pointer"
          >
            {isExpanded ? (
              <>
                Recolher
                <ChevronUp size={14} />
              </>
            ) : (
              <>
                Exibir tudo ({ridesList.length})
                <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>
      )}

      {/* Modal explicativo das métricas ((i)) */}
      {metricInfo && (
        <div
          onClick={() => setMetricInfo(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-brand-card border border-brand-border rounded-2xl max-w-md w-full p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm uppercase tracking-wider text-brand-text font-bold">
                {metricInfo === 'current' ? 'Média no momento' : 'Média acumulada'}
              </h3>
              <button
                type="button"
                onClick={() => setMetricInfo(null)}
                aria-label="Fechar"
                className="p-1 rounded-lg text-brand-muted hover:text-brand-text"
              >
                <X size={16} />
              </button>
            </div>
            <p className="font-body text-sm text-brand-muted leading-relaxed">
              {metricInfo === 'current'
                ? 'Calcula a média de tempo de espera considerando exclusivamente as atrações que estão abertas e com fila ativa neste exato momento, ignorando o histórico anterior do dia.'
                : 'Calcula a média de todas as medições de fila registradas dentro do horário de operação do dia selecionado, refletindo o comportamento geral do parque na data.'}
            </p>
          </div>
        </div>
      )}

      {/* Modal de detalhes da atração */}
      {selectedRide && (
        <RideDetailModal
          parkId={parkId}
          date={date}
          rideName={selectedRide}
          onClose={() => setSelectedRide(null)}
        />
      )}
    </section>
  );
}