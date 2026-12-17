// src/components/ParkGroupCard.tsx
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { Skeleton, ErrorMessage } from '@/components/ui';
import { minutesFromTimeLabel, waitTimeColor } from '@/utils';
import { todayForPark } from '@/config/timezone';
import { trimToOperatingHours, toOperatingMinutes } from '@/utils/operatingHours';
import {
  isOpenAccordingToHours,
  isParkOpenNow,
  buildOperatingWindows,
  isClockInsideWindows,
  BETO_CARRERO_PARK_ID,
} from '@/utils/parkSchedule';
import { computeCrowdScore } from '@/utils/crowdScore';
import { DualSparkline, type SparkPoint } from '@/components/DualSparkline';
import type { ParkGroup } from '@/config/parkGroups';
import type { Park, ParkHourSlot } from '@/types';
import { clsx } from 'clsx';
import { Star } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';

interface Props {
  group: ParkGroup;
  parks: Park[];
  primary?: boolean;
}

const GROUP_BLOCK_MINUTES = 15;

function getClosingTimeLabel(
  parkId: number,
  slots: ParkHourSlot[] | undefined
): string | null {
  const operating = (slots ?? []).find((s) => s.schedule_type === 'Operating');
  if (operating?.end_local) {
    return operating.end_local.slice(0, 5);
  }
  if (parkId === BETO_CARRERO_PARK_ID) {
    return '19:00';
  }
  return null;
}

export function ParkGroupCard({ group, parks, primary = false }: Props) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(group.id);
  const navigate = useNavigate();

  const today = todayForPark(group.parkIds[0]);

  const {
    data: seriesPerPark,
    loading: loadingEvolution,
    error: errorEvolution,
  } = useQuery(
    () => Promise.all(group.parkIds.map((id) => api.getEvolution(id, today))),
    [group.id, today]
  );

  const {
    data: livePerPark,
    loading: loadingLive,
    error: errorLive,
  } = useQuery(
    () => Promise.all(group.parkIds.map((id) => api.getLive(id))),
    [group.id]
  );

  const { data: hoursPerPark } = useQuery(
    () =>
      Promise.all(
        group.parkIds.map((id) =>
          api.getParkHours(id, today).catch(() => [] as ParkHourSlot[])
        )
      ),
    [group.id, today]
  );

  const { data: historicalPerPark } = useQuery(
    () =>
      Promise.all(
        group.parkIds.map((id) =>
          api.getParkHistoricalProfile(id, GROUP_BLOCK_MINUTES).catch(() => [])
        )
      ),
    [group.id]
  );

  // Histórico diário (calendário) para calcular o ranking (#X de N dias abertos)
  const { data: calendarPerPark } = useQuery(
    () =>
      Promise.all(
        group.parkIds.map((id) =>
          api.getCalendar(id).catch(() => ({ data: [], years: [] }))
        )
      ),
    [group.id]
  );

  // Série agregada de hoje (filtrando leituras fora do horário oficial de cada parque)
  const todayProfile = useMemo<SparkPoint[]>(() => {
    if (!seriesPerPark?.length) return [];
    const byBlock = new Map<number, number[]>();

    seriesPerPark.forEach((series, parkIdx) => {
      const windows = buildOperatingWindows(hoursPerPark?.[parkIdx]);
      for (const p of series) {
        if (!isClockInsideWindows(p.horario, windows)) continue;
        const block =
          Math.floor(
            toOperatingMinutes(minutesFromTimeLabel(p.horario)) /
            GROUP_BLOCK_MINUTES
          ) * GROUP_BLOCK_MINUTES;
        const arr = byBlock.get(block) ?? [];
        arr.push(p.wait_time);
        byBlock.set(block, arr);
      }
    });

    const merged = [...byBlock.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([opMin, vals]) => ({
        minutesFromMidnight: (opMin + 4 * 60) % 1440,
        waitTime: vals.reduce((a, b) => a + b, 0) / vals.length,
      }));

    return trimToOperatingHours(merged, (p) => p.waitTime);
  }, [seriesPerPark, hoursPerPark]);

  // Série histórica agregada (respeitando as janelas operacionais do dia)
  const historicalProfile = useMemo<SparkPoint[]>(() => {
    if (!historicalPerPark?.length) return [];
    const byBlock = new Map<number, number[]>();

    historicalPerPark.forEach((series, parkIdx) => {
      const windows = buildOperatingWindows(hoursPerPark?.[parkIdx]);
      for (const p of series) {
        if (p.wait_time_medio <= 0) continue;
        if (windows && !isClockInsideWindows(p.label_tempo, windows)) continue;
        const clockMin = p.hora * 60 + p.minuto_bloco;
        const opMin =
          Math.floor(toOperatingMinutes(clockMin) / GROUP_BLOCK_MINUTES) *
          GROUP_BLOCK_MINUTES;
        const arr = byBlock.get(opMin) ?? [];
        arr.push(p.wait_time_medio);
        byBlock.set(opMin, arr);
      }
    });

    const merged = [...byBlock.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([opMin, vals]) => ({
        minutesFromMidnight: (opMin + 4 * 60) % 1440,
        waitTime: vals.reduce((a, b) => a + b, 0) / vals.length,
      }));

    return trimToOperatingHours(merged, (p) => p.waitTime);
  }, [historicalPerPark, hoursPerPark]);

  // Média acumulada de hoje do grupo inteiro
  const accumulatedToday = useMemo(() => {
    const valid = todayProfile.filter((p) => p.waitTime > 0);
    if (!valid.length) return null;
    return valid.reduce((acc, p) => acc + p.waitTime, 0) / valid.length;
  }, [todayProfile]);

  // Comparação percentual da média acumulada de hoje vs. média acumulada histórica até o horário atual
  const vsNormalPercent = useMemo(() => {
    if (accumulatedToday == null || historicalProfile.length === 0) return null;

    const validToday = todayProfile.filter((p) => p.waitTime > 0);
    const lastTodayOpMin = toOperatingMinutes(
      validToday[validToday.length - 1].minutesFromMidnight
    );

    const historicalSoFar = historicalProfile.filter(
      (p) =>
        p.waitTime > 0 &&
        toOperatingMinutes(p.minutesFromMidnight) <= lastTodayOpMin
    );

    const baselineSlice =
      historicalSoFar.length > 0 ? historicalSoFar : historicalProfile;
    const historicalAccumulated =
      baselineSlice.reduce((acc, p) => acc + p.waitTime, 0) /
      baselineSlice.length;

    if (!historicalAccumulated || historicalAccumulated <= 0) return null;
    return Math.round(
      ((accumulatedToday - historicalAccumulated) / historicalAccumulated) * 100
    );
  }, [accumulatedToday, todayProfile, historicalProfile]);

  // Ranking histórico e índice relativo (mesma fórmula da tela do parque)
  const historicalMetrics = useMemo(() => {
    if (accumulatedToday == null || !calendarPerPark?.length) return null;

    const byDate = new Map<string, number[]>();
    for (const cal of calendarPerPark) {
      for (const day of cal.data ?? []) {
        if (day.is_forecast || day.wait_time <= 0 || day.data_local === today) {
          continue;
        }
        const arr = byDate.get(day.data_local) ?? [];
        arr.push(day.wait_time);
        byDate.set(day.data_local, arr);
      }
    }

    const dailyAverages = [...byDate.values()]
      .map((vals) => vals.reduce((a, b) => a + b, 0) / vals.length)
      .sort((a, b) => b - a);

    const total = dailyAverages.length;
    if (total < 10) return null;

    const rank = dailyAverages.filter((v) => v > accumulatedToday).length + 1;
    const percentile = (total - rank) / Math.max(total - 1, 1);
    const score = Math.max(1, Math.min(10, Math.round(percentile * 9) + 1));

    const label =
      score <= 2
        ? 'Muito vazio'
        : score <= 4
          ? 'Tranquilo'
          : score <= 6
            ? 'Moderado'
            : score <= 8
              ? 'Cheio'
              : 'Lotado';

    return {
      rank,
      total,
      score,
      label,
      color: waitTimeColor(accumulatedToday),
    };
  }, [accumulatedToday, calendarPerPark, today]);

  const crowd = useMemo(() => {
    if (accumulatedToday == null) return null;
    if (historicalMetrics) {
      return {
        score: historicalMetrics.score,
        label: historicalMetrics.label,
        color: historicalMetrics.color,
      };
    }
    return computeCrowdScore(accumulatedToday);
  }, [accumulatedToday, historicalMetrics]);

  // Status aberto/fechado por parque
  const openStatusPerPark = useMemo(() => {
    return group.parkIds.map((id, idx) => {
      const slots = hoursPerPark?.[idx];
      const byHours = isOpenAccordingToHours(slots);
      const hasLive = (livePerPark?.[idx] ?? []).some(
        (r) => r.is_open && r.wait_time > 0
      );

      let isOpen: boolean;
      if (byHours !== null) {
        isOpen = byHours;
      } else if (id === BETO_CARRERO_PARK_ID) {
        isOpen = isParkOpenNow(id);
      } else {
        isOpen = hasLive && isParkOpenNow(id);
      }

      return { id, isOpen, slots };
    });
  }, [group.parkIds, hoursPerPark, livePerPark]);

  const openParksCount = openStatusPerPark.filter((p) => p.isOpen).length;
  const isGroupOpen = openParksCount > 0;

  const loading = loadingEvolution || loadingLive;
  const error = errorEvolution || errorLive;

  function handleClick() {
    const firstParkId = group.parkIds[0];
    const parkName =
      parks.find((p) => p.park_id === firstParkId)?.park_name ?? group.label;

    if (group.parkIds.length > 1) {
      navigate(`/park/${firstParkId}?scope=resort`, { state: { parkName } });
    } else {
      navigate(`/park/${firstParkId}`, { state: { parkName } });
    }
  }

  function handleToggleFavorite(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    e.preventDefault();
    toggleFavorite(group.id);
  }

  const statusLine = useMemo(() => {
    if (!isGroupOpen) {
      return { open: false, text: 'Fechado' };
    }
    if (group.parkIds.length > 1) {
      return {
        open: true,
        text: `${openParksCount} de ${group.parkIds.length} parques abertos`,
      };
    }
    const closesAt = getClosingTimeLabel(
      group.parkIds[0],
      openStatusPerPark[0]?.slots
    );
    return {
      open: true,
      text: closesAt ? `Aberto · fecha às ${closesAt}` : 'Aberto agora',
    };
  }, [isGroupOpen, group.parkIds, openParksCount, openStatusPerPark]);

  return (
    <div
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      role="button"
      tabIndex={0}
      className={clsx(
        'bg-brand-card border rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-4',
        'hover:border-brand-muted/40 hover:scale-[1.01] hover:shadow-md',
        primary
          ? 'border-brand-primary/40 bg-brand-primary/5'
          : 'border-brand-border',
        !isGroupOpen && accumulatedToday == null && 'opacity-80'
      )}
    >
      {/* Topo: Nome + Estrela + Status */}
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-brand-text leading-snug line-clamp-2">
            {group.label}
          </h3>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={
              favorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'
            }
            title={favorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className="p-1 -mr-1 -mt-0.5 rounded-lg hover:bg-brand-bg/70 transition-colors shrink-0"
          >
            <Star
              className={clsx(
                'w-4 h-4 transition-colors',
                favorited
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-brand-muted hover:text-amber-400'
              )}
            />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-brand-muted">
          <span
            className={clsx(
              'w-2 h-2 rounded-full shrink-0',
              statusLine.open
                ? 'bg-emerald-400'
                : 'border border-brand-muted/70 bg-transparent'
            )}
          />
          <span className="truncate">{statusLine.text}</span>
        </div>
      </div>

      {/* Corpo: Média Acumulada + Sparkline Dupla */}
      {loading ? (
        <Skeleton className="h-28 w-full" />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <div className="space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-brand-text">
                {accumulatedToday != null ? Math.round(accumulatedToday) : '—'}
              </span>
              {accumulatedToday != null && (
                <span className="text-sm font-body text-brand-muted">
                  min <span className="text-xs opacity-75">acum.</span>
                </span>
              )}
            </div>

            {accumulatedToday != null && vsNormalPercent != null ? (
              <p
                className={clsx(
                  'text-xs font-medium flex items-center gap-1',
                  vsNormalPercent > 3
                    ? 'text-amber-400'
                    : vsNormalPercent < -3
                      ? 'text-sky-400'
                      : 'text-brand-muted'
                )}
              >
                <span>
                  {vsNormalPercent > 0
                    ? `↑ +${vsNormalPercent}%`
                    : vsNormalPercent < 0
                      ? `↓ ${vsNormalPercent}%`
                      : '→ 0%'}
                </span>
                <span>vs. o normal</span>
              </p>
            ) : accumulatedToday == null ? (
              <p className="text-xs text-brand-muted">Sem leituras hoje</p>
            ) : (
              <p className="text-xs text-brand-muted">Média acumulada do dia</p>
            )}
          </div>

          {/* Sparkline dupla (hoje vs histórico) */}
          <div className="min-h-[2.25rem] flex items-center">
            {todayProfile.length >= 2 || historicalProfile.length >= 2 ? (
              <DualSparkline
                todayPoints={todayProfile}
                historicalPoints={historicalProfile}
              />
            ) : (
              <div className="w-full border-b border-dashed border-brand-border/60" />
            )}
          </div>

          {/* Rodapé: Badge de lotação + Índice e Ranking histórico */}
          <div className="pt-1 flex items-center justify-between gap-2.5">
            {crowd != null ? (
              <>
                <span
                  className="px-3 py-1 rounded-xl text-xs font-bold text-slate-950 leading-tight text-center shrink-0 shadow-sm"
                  style={{ backgroundColor: crowd.color }}
                >
                  <span className="block font-mono">{crowd.score}/10</span>
                  <span className="block">{crowd.label}</span>
                </span>

                <div className="text-right text-xs text-brand-muted leading-snug font-mono">
                  <span className="text-brand-text font-semibold">
                    Índice {crowd.score}/10
                  </span>
                  {historicalMetrics && (
                    <span className="block text-[11px] text-brand-muted">
                      #{historicalMetrics.rank} de {historicalMetrics.total} dias
                    </span>
                  )}
                </div>
              </>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium text-brand-muted border border-brand-border bg-brand-bg/50">
                Fora de operação
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}