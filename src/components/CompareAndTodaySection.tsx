// src/components/CompareAndTodaySection.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { computeCrowdScore } from '@/utils/crowdScore';
import type {
  RegionKey,
  RegionParkComparison,
  TopWaitRideItem,
  TodayEntertainmentSummary,
} from '@/types';

type RegionFilter = 'todos' | RegionKey;

const REGION_TABS: { key: RegionFilter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'florida', label: 'Flórida' },
  { key: 'california', label: 'Califórnia' },
  { key: 'eua-leste', label: 'EUA Leste' },
  { key: 'franca', label: 'França' },
  { key: 'reino-unido', label: 'Reino Unido' },
  { key: 'america-latina', label: 'América Latina' },
];

interface Props {
  regionComparison: RegionParkComparison[];
  topRides: TopWaitRideItem[];
  todayEntertainment: TodayEntertainmentSummary[];
  loading: boolean;
}

export function CompareAndTodaySection({
  regionComparison,
  topRides,
  todayEntertainment,
  loading,
}: Props) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('florida');
  const [entSeed, setEntSeed] = useState(0);

  const regionParks = useMemo(() => {
    const filtered =
      selectedRegion === 'todos'
        ? regionComparison
        : regionComparison.filter((p) => p.region === selectedRegion);

    // Ordena do mais cheio para o mais vazio (fechados ficam por último)
    return [...filtered].sort((a, b) => {
      if (a.isOpen && !b.isOpen) return -1;
      if (!a.isOpen && b.isOpen) return 1;
      if (a.avgWait != null && b.avgWait != null) return b.avgWait - a.avgWait;
      return a.parkName.localeCompare(b.parkName);
    });
  }, [regionComparison, selectedRegion]);

  // Sorteia 4 parques com programação hoje (estável até o usuário clicar em embaralhar)
  const featuredEntertainment = useMemo(() => {
    if (todayEntertainment.length <= 4) return todayEntertainment;
    const copy = [...todayEntertainment];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayEntertainment, entSeed]);

  return (
    <div className="space-y-12">
      {/* Bloco 1: RADAR DE LOTAÇÃO (Regiões + Top Maiores Filas) */}
      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-widest text-brand-muted font-semibold">
          Radar de lotação
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card Esquerdo: Comparativo por Região */}
          <div className="lg:col-span-6 bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Pills de Região */}
              <div className="flex flex-wrap items-center gap-2">
                {REGION_TABS.map((tab) => {
                  const active = selectedRegion === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setSelectedRegion(tab.key)}
                      className={clsx(
                        'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all',
                        active
                          ? 'bg-emerald-400 text-slate-950 font-semibold shadow-sm'
                          : 'bg-brand-bg/70 text-brand-muted border border-brand-border hover:text-brand-text'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Lista de Parques da Região Selecionada */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-7 rounded-lg bg-brand-bg/60 animate-pulse"
                    />
                  ))}
                </div>
              ) : regionParks.length === 0 ? (
                <p className="text-sm text-brand-muted py-4">
                  Nenhum parque monitorado nesta região no momento.
                </p>
              ) : (
                <div
                  className={clsx(
                    'space-y-3.5',
                    selectedRegion === 'todos' && 'max-h-96 overflow-y-auto pr-1.5'
                  )}
                >
                  {regionParks.map((park) => {
                    const crowd =
                      park.avgWait != null
                        ? computeCrowdScore(park.avgWait)
                        : null;
                    const barWidthPercent = crowd ? crowd.score * 10 : 0;

                    return (
                      <Link
                        key={park.parkId}
                        to={`/park/${park.parkId}`}
                        state={{ parkName: park.parkName }}
                        className="group grid grid-cols-12 items-center gap-3 py-1"
                      >
                        <span className="col-span-5 sm:col-span-4 text-sm font-medium text-brand-text group-hover:text-brand-primary transition-colors truncate">
                          {park.parkName}
                        </span>

                        <div className="col-span-5 sm:col-span-6">
                          {crowd ? (
                            <div className="w-full h-2.5 rounded-full bg-brand-bg overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${barWidthPercent}%`,
                                  backgroundColor: crowd.color,
                                }}
                              />
                            </div>
                          ) : (
                            <span className="text-xs text-brand-muted">
                              Fechado agora
                            </span>
                          )}
                        </div>

                        <div className="col-span-2 text-right font-mono text-xs sm:text-sm font-semibold">
                          {park.avgWait != null ? (
                            <span className="text-brand-text">
                              {Math.round(park.avgWait)}{' '}
                              <span className="text-[11px] font-normal text-brand-muted">min</span>
                            </span>
                          ) : (
                            <span className="text-brand-muted">—</span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Card Direito: Maiores Filas Agora */}
          <div className="lg:col-span-6 bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-widest text-brand-muted font-semibold">
                Maiores filas agora
              </h3>
              <span className="text-[11px] font-mono text-brand-muted">
                Top 10
              </span>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <div
                    key={n}
                    className="h-10 rounded-lg bg-brand-bg/60 animate-pulse"
                  />
                ))}
              </div>
            ) : topRides.length === 0 ? (
              <p className="text-sm text-brand-muted py-6">
                Nenhuma fila ativa registrada no momento.
              </p>
            ) : (
              <div className="divide-y divide-brand-border/50">
                {topRides.slice(0, 10).map((ride, idx) => (
                  <Link
                    key={`${ride.parkId}-${ride.rideName}-${idx}`}
                    to={`/park/${ride.parkId}`}
                    state={{ parkName: ride.parkName }}
                    className="group flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs font-mono text-brand-muted shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-text group-hover:text-brand-primary transition-colors truncate">
                          {ride.rideName}
                        </p>
                        <p className="text-xs text-brand-muted truncate">
                          {ride.parkName}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 font-mono text-sm sm:text-base font-bold text-brand-text">
                      {ride.waitTime}{' '}
                      <span className="text-xs font-normal text-brand-muted">
                        min
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bloco 2: HOJE NOS PARQUES (Resumo aleatório de shows e meet & greet) */}
      {(loading || featuredEntertainment.length > 0) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-widest text-brand-muted font-semibold">
              Hoje nos parques
            </h2>

            {todayEntertainment.length > 4 && (
              <button
                type="button"
                onClick={() => setEntSeed((s) => s + 1)}
                className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-text transition-colors"
                title="Mostrar outros parques"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Outros parques
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? [1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-brand-card border border-brand-border animate-pulse"
                />
              ))
              : featuredEntertainment.map((item) => {
                const summaryParts: string[] = [];
                if (item.showSessionsCount > 0) {
                  summaryParts.push(
                    `${item.showSessionsCount} ${item.showSessionsCount === 1
                      ? 'sessão de show'
                      : 'sessões de shows'
                    }`
                  );
                }
                if (item.meetGreetCount > 0) {
                  summaryParts.push(
                    `${item.meetGreetCount} ${item.meetGreetCount === 1
                      ? 'encontro com personagem'
                      : 'encontros com personagens'
                    }`
                  );
                }

                return (
                  <Link
                    key={item.parkId}
                    to={`/park/${item.parkId}`}
                    state={{ parkName: item.parkName }}
                    className="group bg-brand-card border border-brand-border hover:border-brand-muted/40 rounded-2xl p-5 flex flex-col justify-between gap-2 transition-all"
                  >
                    <h3 className="font-display text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors truncate">
                      {item.parkName}
                    </h3>

                    {item.nighttimeHighlight ? (
                      <p className="text-xs sm:text-sm font-medium text-emerald-400 truncate">
                        {item.nighttimeHighlight}
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-brand-muted truncate">
                        Sem espetáculo noturno
                      </p>
                    )}

                    <p className="text-xs text-brand-muted">
                      {summaryParts.join(' · ')}
                    </p>
                  </Link>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}