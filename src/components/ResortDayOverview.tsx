// src/components/ResortDayOverview.tsx
import { useMemo, useState } from 'react';
import { RefreshCw, Clock, Users, Sparkles, Activity, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { Skeleton, ErrorMessage } from '@/components/ui';
import { waitTimeColor } from '@/utils';
import { computeCrowdScore } from '@/utils/crowdScore';
import {
  isOpenAccordingToHours,
  isParkOpenNow,
  buildOperatingWindows,
  isClockInsideWindows,
} from '@/utils/parkSchedule';
import type { ResortConfig, ParkHourSlot } from '@/types';

interface Props {
  resort: ResortConfig;
  timezone: string;
  date: string;
  isToday: boolean;
  onSelectPark: (parkId: number, parkName: string) => void;
}

export function ResortDayOverview({
  resort,
  timezone,
  date,
  isToday,
  onSelectPark,
}: Props) {
  const [refreshTick, setRefreshTick] = useState(0);

  const parkIds = useMemo(() => resort.parks.map((p) => p.parkId), [resort]);

  const {
    data: livePerPark,
    loading: loadingLive,
    error: errorLive,
  } = useQuery(
    () =>
      isToday
        ? Promise.all(parkIds.map((id) => api.getLive(id).catch(() => [])))
        : Promise.resolve(parkIds.map(() => [])),
    [resort.id, isToday, refreshTick]
  );

  const { data: evolutionPerPark, loading: loadingEvolution } = useQuery(
    () =>
      Promise.all(
        parkIds.map((id) => api.getEvolution(id, date).catch(() => []))
      ),
    [resort.id, date, refreshTick]
  );

  const { data: hoursPerPark } = useQuery(
    () =>
      Promise.all(
        parkIds.map((id) =>
          api.getParkHours(id, date).catch(() => [] as ParkHourSlot[])
        )
      ),
    [resort.id, date]
  );

  const { data: historicalPerPark } = useQuery(
    () =>
      Promise.all(
        parkIds.map((id) =>
          api.getParkHistoricalProfile(id, 15).catch(() => [])
        )
      ),
    [resort.id]
  );

  const { data: entertainmentCounts } = useQuery(
    () =>
      Promise.all(
        parkIds.map(async (id) => {
          const [shows, meets] = await Promise.all([
            api.getShows(id, date).catch(() => []),
            api.getMeetAndGreet(id, date).catch(() => []),
          ]);
          return {
            shows: shows.length,
            meets: meets.length,
          };
        })
      ),
    [resort.id, date]
  );

  const localTimeLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return '--:--';
    }
  }, [timezone, refreshTick]);

  // Métricas consolidadas por parque dentro do resort
  const perParkMetrics = useMemo(() => {
    return resort.parks.map((park, idx) => {
      const slots = hoursPerPark?.[idx] ?? [];
      const operatingSlot = slots.find((s) => s.schedule_type === 'Operating');
      const hoursLabel =
        operatingSlot?.start_local && operatingSlot?.end_local
          ? `${operatingSlot.start_local.slice(0, 5)} – ${operatingSlot.end_local.slice(0, 5)}`
          : null;

      const liveRides = (livePerPark?.[idx] ?? []).filter(
        (r) => r.is_open && r.wait_time > 0
      );
      const byHours = isToday ? isOpenAccordingToHours(slots) : null;
      const isOpen = isToday
        ? byHours !== null
          ? byHours
          : liveRides.length > 0 && isParkOpenNow(park.parkId)
        : false;

      const liveAvg =
        isOpen && liveRides.length > 0
          ? liveRides.reduce((acc, r) => acc + r.wait_time, 0) / liveRides.length
          : null;

      const windows = buildOperatingWindows(slots);
      const evoSeries = (evolutionPerPark?.[idx] ?? []).filter(
        (p) => p.wait_time > 0 && isClockInsideWindows(p.horario, windows)
      );
      const accumulatedAvg =
        evoSeries.length > 0
          ? evoSeries.reduce((acc, p) => acc + p.wait_time, 0) / evoSeries.length
          : null;

      return {
        ...park,
        isOpen,
        hoursLabel,
        liveAvg,
        accumulatedAvg,
        openAttractions: liveRides.length,
        liveRides,
      };
    });
  }, [resort.parks, hoursPerPark, livePerPark, evolutionPerPark, isToday]);

  // Agregação do Resort inteiro
  const summary = useMemo(() => {
    const openParks = perParkMetrics.filter((p) => p.isOpen);
    const parksWithLive = openParks.filter((p) => p.liveAvg != null);
    const resortLiveAvg =
      parksWithLive.length > 0
        ? parksWithLive.reduce((acc, p) => acc + p.liveAvg!, 0) /
          parksWithLive.length
        : null;

    const parksWithAcc = perParkMetrics.filter((p) => p.accumulatedAvg != null);
    const resortAccAvg =
      parksWithAcc.length > 0
        ? parksWithAcc.reduce((acc, p) => acc + p.accumulatedAvg!, 0) /
          parksWithAcc.length
        : null;

    // Variação % vs histórico até o horário atual
    let vsNormalPercent: number | null = null;
    if (resortAccAvg != null && historicalPerPark?.length) {
      const allHist = historicalPerPark.flat().filter((p) => p.wait_time_medio > 0);
      if (allHist.length > 0) {
        const histAvg =
          allHist.reduce((acc, p) => acc + p.wait_time_medio, 0) / allHist.length;
        if (histAvg > 0) {
          vsNormalPercent = Math.round(((resortAccAvg - histAvg) / histAvg) * 100);
        }
      }
    }

    const totalShows = (entertainmentCounts ?? []).reduce(
      (acc, c) => acc + c.shows,
      0
    );
    const totalMeets = (entertainmentCounts ?? []).reduce(
      (acc, c) => acc + c.meets,
      0
    );

    const topRides = perParkMetrics
      .flatMap((p) =>
        p.isOpen
          ? p.liveRides.map((r) => ({
              parkId: p.parkId,
              parkLabel: p.label,
              rideName: r.name,
              waitTime: r.wait_time,
            }))
          : []
      )
      .sort((a, b) => b.waitTime - a.waitTime)
      .slice(0, 5);

    const referenceWait = resortLiveAvg ?? resortAccAvg;
    const crowd =
      referenceWait != null ? computeCrowdScore(referenceWait) : null;

    return {
      openParksCount: openParks.length,
      totalParksCount: perParkMetrics.length,
      resortLiveAvg,
      resortAccAvg,
      vsNormalPercent,
      totalShows,
      totalMeets,
      topRides,
      crowd,
    };
  }, [perParkMetrics, historicalPerPark, entertainmentCounts]);

  const loading = loadingLive || loadingEvolution;

  if (errorLive) {
    return <ErrorMessage message={errorLive} />;
  }

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 space-y-6">
      {/* Barra de status superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span
            className={clsx(
              'inline-flex items-center gap-2 px-3 py-1 rounded-full border font-semibold',
              summary.openParksCount > 0
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                : 'bg-brand-bg border-brand-border text-brand-muted'
            )}
          >
            <span
              className={clsx(
                'w-2 h-2 rounded-full',
                summary.openParksCount > 0 ? 'bg-emerald-400' : 'bg-brand-muted'
              )}
            />
            {isToday
              ? `${summary.openParksCount} DE ${summary.totalParksCount} PARQUES ABERTOS`
              : `RESUMO DO DIA (${summary.totalParksCount} PARQUES)`}
          </span>

          {isToday && (
            <span className="inline-flex items-center gap-1.5 text-brand-muted">
              <Clock className="w-3.5 h-3.5 text-brand-primary" />
              Hora local: <strong className="text-brand-text">{localTimeLabel}</strong>
            </span>
          )}
        </div>

        {isToday && (
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-brand-bg border border-brand-border text-brand-muted hover:text-brand-text transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            ATUALIZAR
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Skeleton className="lg:col-span-6 h-56 rounded-xl" />
          <Skeleton className="lg:col-span-6 h-56 rounded-xl" />
        </div>
      ) : (
        <>
          {/* Grid Principal: Nível do Resort + Métricas + Top 5 Filas do Resort */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Coluna Esquerda: Nível de Lotação + Entretenimento */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-5 space-y-4">
                <p className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-brand-muted">
                  <Users className="w-3.5 h-3.5 text-brand-primary" />
                  Nível de lotação do resort
                </p>

                {summary.crowd ? (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-2xl sm:text-3xl font-bold text-brand-text">
                        {summary.crowd.label}
                      </p>
                      <span className="font-mono text-xs text-brand-muted">
                        Índice {summary.crowd.score}/10
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="w-full h-2.5 rounded-full bg-brand-card overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${summary.crowd.score * 10}%`,
                            backgroundColor: summary.crowd.color,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-brand-muted uppercase">
                        <span>Vazio</span>
                        <span>Cheio</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-brand-muted py-2">
                    Sem dados ativos registrados para esta data.
                  </p>
                )}
              </div>

              {/* Resumo de entretenimento do resort */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-mono uppercase text-brand-muted">
                    <Sparkles className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                    Shows hoje
                  </span>
                  <span className="font-mono text-base font-bold text-brand-text">
                    {summary.totalShows}
                  </span>
                </div>

                <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-mono uppercase text-brand-muted">
                    <Users className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                    Personagens
                  </span>
                  <span className="font-mono text-base font-bold text-brand-text">
                    {summary.totalMeets}
                  </span>
                </div>
              </div>
            </div>

            {/* Coluna Direita: Médias + Top 5 Filas do Complexo */}
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 space-y-1">
                  <p className="text-[11px] font-mono uppercase text-brand-muted">
                    Média no momento
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-2xl font-bold text-brand-text">
                      {summary.resortLiveAvg != null
                        ? Math.round(summary.resortLiveAvg)
                        : '—'}{' '}
                      <span className="text-xs font-normal text-brand-muted">
                        min
                      </span>
                    </p>
                    {summary.resortLiveAvg != null && (
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: waitTimeColor(summary.resortLiveAvg),
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 space-y-1">
                  <p className="text-[11px] font-mono uppercase text-brand-muted">
                    Média acumulada
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-2xl font-bold text-brand-text">
                      {summary.resortAccAvg != null
                        ? Math.round(summary.resortAccAvg)
                        : '—'}{' '}
                      <span className="text-xs font-normal text-brand-muted">
                        min
                      </span>
                    </p>
                    {summary.resortAccAvg != null && (
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: waitTimeColor(summary.resortAccAvg),
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Top 5 filas de todo o resort */}
              <div className="bg-brand-bg/60 border border-brand-border/70 rounded-xl p-4 space-y-3">
                <p className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-brand-muted">
                  <Activity className="w-3.5 h-3.5 text-brand-primary" />
                  Top 5 filas no resort
                </p>

                {summary.topRides.length === 0 ? (
                  <p className="text-xs text-brand-muted py-3">
                    Nenhuma atração com fila ativa registrada no momento.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-border/40">
                    {summary.topRides.map((ride, i) => (
                      <button
                        key={`${ride.parkId}-${ride.rideName}-${i}`}
                        type="button"
                        onClick={() => onSelectPark(ride.parkId, ride.parkLabel)}
                        className="w-full flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0 text-left group"
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-brand-text group-hover:text-brand-primary transition-colors truncate">
                            {ride.rideName}
                          </p>
                          <p className="text-[11px] text-brand-muted truncate">
                            {ride.parkLabel}
                          </p>
                        </div>
                        <span
                          className="font-mono text-xs font-bold px-2 py-0.5 rounded-md text-slate-950 shrink-0"
                          style={{ backgroundColor: waitTimeColor(ride.waitTime) }}
                        >
                          {ride.waitTime} min
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Comparativo entre os parques do Resort */}
          <div className="pt-2 border-t border-brand-border/50 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-brand-muted">
              Comparativo entre os parques do complexo
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {perParkMetrics.map((park) => {
                const refVal = park.liveAvg ?? park.accumulatedAvg;
                const parkCrowd =
                  refVal != null ? computeCrowdScore(refVal) : null;

                return (
                  <button
                    key={park.parkId}
                    type="button"
                    onClick={() => onSelectPark(park.parkId, park.fullName)}
                    className="group bg-brand-bg/60 hover:bg-brand-bg border border-brand-border/70 hover:border-brand-muted/50 rounded-xl p-4 text-left transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={clsx(
                              'w-2 h-2 rounded-full shrink-0',
                              park.isOpen
                                ? 'bg-emerald-400'
                                : 'border border-brand-muted/60'
                            )}
                          />
                          <p className="font-display text-sm sm:text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors truncate">
                            {park.label}
                          </p>
                        </div>
                        <p className="text-[11px] font-mono text-brand-muted mt-0.5 pl-4">
                          {park.hoursLabel
                            ? `Horário: ${park.hoursLabel}`
                            : park.isOpen
                            ? 'Aberto agora'
                            : 'Fechado'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {refVal != null && (
                          <span className="font-mono text-sm font-bold text-brand-text">
                            {Math.round(refVal)}{' '}
                            <span className="text-[11px] font-normal text-brand-muted">
                              min
                            </span>
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-brand-muted group-hover:text-brand-text group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>

                    {parkCrowd ? (
                      <div className="space-y-1">
                        <div className="w-full h-2 rounded-full bg-brand-card overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${parkCrowd.score * 10}%`,
                              backgroundColor: parkCrowd.color,
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-brand-muted">
                          <span>{parkCrowd.label}</span>
                          {park.accumulatedAvg != null && (
                            <span className="font-mono">
                              Acum. {Math.round(park.accumulatedAvg)} min
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-brand-muted">
                        Sem leituras registradas neste dia
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}