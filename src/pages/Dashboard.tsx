// src/pages/Dashboard.tsx
import { useParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useMemo, useEffect } from 'react';
import { Radio, CalendarDays } from 'lucide-react';
import { clsx } from 'clsx';
import { EvolutionChart } from '@/components/EvolutionChart';
import { HeatmapGrid } from '@/components/HeatmapGrid';
import { CalendarGrid } from '@/components/CalendarGrid';
import { ParkDayOverview } from '@/components/ParkDayOverview';
import { ResortDayOverview } from '@/components/ResortDayOverview';
import { ParkMapAnimation } from '@/components/ParkMapAnimation';
import { Skeleton } from '@/components/ui';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { hasParkCoordinates } from '@/config/rideCoordinates';
import { TZ_MAP, localDateStr } from '@/config/timezone';
import {
  findResortByParkId,
  type TabId,
  type HeatmapInterval
} from '@/types';
import { trackEvent } from '@/services/analytics';

const TABS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'live', label: 'Hoje no Parque', shortLabel: 'Hoje', icon: <Radio size={14} /> },
  { id: 'calendar', label: 'Calendário de Lotação', shortLabel: 'Calendário', icon: <CalendarDays size={14} /> },
];

/** Título definido no index.html — restaurado ao sair da página do parque. */
const DEFAULT_TITLE = document.title;

const INTERVALS: { label: string; shortLabel: string; value: HeatmapInterval }[] = [
  { label: '1 Hora', shortLabel: '1h', value: 60 },
  { label: '30 Minutos', shortLabel: '30m', value: 30 },
  { label: '15 Minutos', shortLabel: '15m', value: 15 },
  { label: '10 Minutos', shortLabel: '10m', value: 10 },
  { label: '5 Minutos', shortLabel: '5m', value: 5 },
];

const DEFAULT_TAB: TabId = 'live';
const DEFAULT_INTERVAL: HeatmapInterval = 60;
const DEFAULT_MAP_INTERVAL: HeatmapInterval = 60;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Botões de granularidade (1h, 30m, ...) — usados no heatmap e no mapa de filas, cada um com o seu valor. */
function IntervalSelector({ value, onChange, label }: {
  value: HeatmapInterval;
  onChange: (value: HeatmapInterval) => void;
  label: string;
}) {
  return (
    <div className="flex gap-1" role="group" aria-label={label}>
      {INTERVALS.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          aria-pressed={value === opt.value}
          className={clsx(
            'px-3 py-1.5 rounded-lg text-xs font-mono border transition-all',
            value === opt.value
              ? 'bg-brand-button border-brand-button text-white'
              : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text'
          )}
        >
          <span className="sm:hidden">{opt.shortLabel}</span>
          <span className="hidden sm:inline">{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { parkId: parkIdStr } = useParams<{ parkId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const parkId = Number(parkIdStr);

  // Vindo da Home o nome chega no state; por link compartilhado ou F5 não,
  // então busca na lista de parques (rota estática, não consulta o BigQuery).
  const stateName: string | undefined = location.state?.parkName;
  const { data: parks, error: parksError } = useQuery(() => api.getParks(), [], { enabled: !stateName });
  const parkName = stateName
    ?? parks?.find(p => p.park_id === parkId)?.park_name
    ?? (parks || parksError ? `Parque #${parkId}` : null);

  const resort = useMemo(() => findResortByParkId(parkId), [parkId]);

  const [searchParams, setSearchParams] = useSearchParams();
  const isResortOverview = Boolean(resort) && searchParams.get('scope') === 'resort';

  useEffect(() => {
    const titleTarget = isResortOverview && resort ? resort.name : parkName;
    if (!titleTarget) return;
    document.title = `${titleTarget} · Parkometrics`;
    return () => { document.title = DEFAULT_TITLE; };
  }, [parkName, resort, isResortOverview]);

  const tz = TZ_MAP[parkId] ?? 'UTC';
  const today = useMemo(() => localDateStr(tz), [tz]);

  // Aba, data e intervalo vivem na URL (?tab=calendar&date=2026-11-01&interval=15):
  // F5, links compartilhados e o botão voltar preservam o que está na tela.
  // Valores padrão ficam fora da URL pra ela continuar curta.
  const tabParam = searchParams.get('tab');
  const tab = TABS.find(t => t.id === tabParam)?.id ?? DEFAULT_TAB;

  const dateParam = searchParams.get('date');
  const date = dateParam && DATE_PATTERN.test(dateParam) && dateParam <= today ? dateParam : today;

  const intervalParam = Number(searchParams.get('interval'));
  const interval = INTERVALS.find(o => o.value === intervalParam)?.value ?? DEFAULT_INTERVAL;

  // O mapa de filas tem a própria granularidade, independente do heatmap (?mapInterval=15).
  const mapIntervalParam = Number(searchParams.get('mapInterval'));
  const mapInterval = INTERVALS.find(o => o.value === mapIntervalParam)?.value ?? DEFAULT_MAP_INTERVAL;

  // ── Rastreamento de Analytics (Observabilidade) ──
  useEffect(() => {
    if (!parkId) return;
    trackEvent('park_view', parkId, parkName || `Parque #${parkId}`, tab);
  }, [parkId, parkName, tab]);

  const updateParams = (changes: Record<string, string | null>, replace: boolean) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value === null) next.delete(key);
        else next.set(key, value);
      }
      return next;
    }, { replace, state: location.state });
  };

  // Trocar de aba entra no histórico (o "voltar" desfaz); data e intervalo não,
  // senão cada clique no seletor viraria um passo a mais no "voltar".
  const selectTab = (id: TabId) => updateParams({ tab: id === DEFAULT_TAB ? null : id }, false);
  const selectDate = (value: string) => updateParams({ date: value && value !== today ? value : null }, true);
  const selectInterval = (value: HeatmapInterval) =>
    updateParams({ interval: value === DEFAULT_INTERVAL ? null : String(value) }, true);
  const selectMapInterval = (value: HeatmapInterval) =>
    updateParams({ mapInterval: value === DEFAULT_MAP_INTERVAL ? null : String(value) }, true);

  // Navega para um parque específico (preservando aba e intervalos, mas limpando scope=resort)
  const selectResortPark = (targetParkId: number, targetParkName: string) => {
    const params = new URLSearchParams();
    if (tab !== DEFAULT_TAB) params.set('tab', tab);
    if (interval !== DEFAULT_INTERVAL) params.set('interval', String(interval));
    if (mapInterval !== DEFAULT_MAP_INTERVAL) params.set('mapInterval', String(mapInterval));
    const query = params.toString() ? `?${params.toString()}` : '';
    navigate(`/park/${targetParkId}${query}`, { state: { parkName: targetParkName } });
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-body">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgb(var(--c-primary) / 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgb(var(--c-primary) / 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-8 pb-16">
        {/* ── Header ── */}
        <header className="mb-8 space-y-4 animate-fade-up" style={{ opacity: 0 }}>
          <div>
            <p className="font-display text-[10px] tracking-widest text-brand-primary uppercase mb-1">
              {resort ? 'Resort' : 'Parque'}
            </p>
            {parkName ? (
              <h1 className="font-display text-2xl md:text-3xl font-bold">
                {resort ? resort.name : parkName}
              </h1>
            ) : (
              <Skeleton className="h-8 md:h-9 w-64" />
            )}
          </div>

          {/* Pílulas de contexto do Resort (Visão Geral + Parques do complexo) */}
          {resort && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => updateParams({ scope: 'resort' }, false)}
                className={clsx(
                  'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all border',
                  isResortOverview
                    ? 'bg-emerald-400 border-emerald-400 text-slate-950 font-semibold shadow-sm'
                    : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text'
                )}
              >
                Visão Geral
              </button>

              {resort.parks.map((p) => {
                const active = !isResortOverview && p.parkId === parkId;
                return (
                  <button
                    key={p.parkId}
                    type="button"
                    onClick={() => selectResortPark(p.parkId, p.fullName)}
                    className={clsx(
                      'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all border',
                      active
                        ? 'bg-brand-text border-brand-text text-brand-bg font-semibold'
                        : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text'
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* ── Tabs ── */}
        <div
          className="flex gap-1 bg-brand-card border border-brand-border rounded-xl p-1 mb-8 animate-fade-up"
          style={{ animationDelay: '0.1s', opacity: 0 }}
        >
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => selectTab(t.id)}
              aria-pressed={tab === t.id}
              className={clsx(
                'flex items-center gap-2 flex-1 justify-center px-3 py-2.5 rounded-lg text-sm font-body transition-all',
                tab === t.id
                  ? 'bg-brand-button text-white shadow-lg shadow-brand-primary/20'
                  : 'text-brand-muted hover:text-brand-text'
              )}
            >
              {t.icon}
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* ── Tab: Hoje no Parque ── */}
        {tab === 'live' && (
          <div className="space-y-8">
            {/* Seletor de data */}
            <div
              className="flex items-center gap-4 animate-fade-up"
              style={{ animationDelay: '0.15s', opacity: 0 }}
            >
              <label htmlFor="dashboard-date" className="font-display text-xs tracking-widest text-brand-muted uppercase whitespace-nowrap">
                Data:
              </label>
              <input
                id="dashboard-date"
                type="date"
                lang={navigator.language || 'pt-BR'}
                value={date}
                max={today}
                onChange={e => selectDate(e.target.value)}
                className="
                  px-3 py-2 rounded-lg bg-brand-card border border-brand-border
                  text-brand-text text-sm font-mono focus:outline-none focus:border-brand-primary/60
                  transition-all
                "
              />
            </div>

            {isResortOverview && resort ? (
              <ResortDayOverview
                key={`resort-overview-${resort.id}-${date}`}
                resort={resort}
                timezone={tz}
                date={date}
                isToday={date === today}
                onSelectPark={selectResortPark}
              />
            ) : (
              <>
                {/* Painel unificado */}
                <ParkDayOverview
                  key={`overview-${parkId}-${date}`}
                  parkId={parkId}
                  timezone={tz}
                  date={date}
                  isToday={date === today}
                />

                {/* Gráfico de evolução do dia */}
                <section className="animate-fade-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
                  <h2 className="font-display text-sm tracking-widest text-brand-muted uppercase mb-4">
                    📈 Evolução Geral das Filas — {date.split('-').reverse().join('/')}
                  </h2>
                  <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
                    <EvolutionChart parkId={parkId} date={date} />
                  </div>
                </section>

                {/* Heatmap de atrações */}
                <section className="animate-fade-up" style={{ animationDelay: '0.25s', opacity: 0 }}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 className="font-display text-sm tracking-widest text-brand-muted uppercase">
                      🌡️ Heatmap de Lotação por Atração
                    </h2>
                    <IntervalSelector value={interval} onChange={selectInterval} label="Granularidade do heatmap" />
                  </div>
                  <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
                    <HeatmapGrid parkId={parkId} date={date} interval={interval} />
                  </div>
                </section>

                {/* Mapa animado de filas — renderizado dinamicamente para parques com coordenadas cadastradas */}
                {hasParkCoordinates(parkId) && (
                  <section className="animate-fade-up" style={{ animationDelay: '0.3s', opacity: 0 }}>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <h2 className="font-display text-sm tracking-widest text-brand-muted uppercase">
                        🗺️ Mapa de Filas — {date.split('-').reverse().join('/')}
                      </h2>
                      <IntervalSelector value={mapInterval} onChange={selectMapInterval} label="Granularidade do mapa" />
                    </div>
                    <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
                      <ParkMapAnimation
                        key={parkId}
                        parkId={parkId}
                        date={date}
                        interval={mapInterval}
                        intervalControl={<IntervalSelector value={mapInterval} onChange={selectMapInterval} label="Granularidade do mapa" />}
                      />
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Tab: Calendário ── */}
        {tab === 'calendar' && (
          <div
            className="animate-fade-up"
            style={{ opacity: 0 }}
          >
            <h2 className="font-display text-sm tracking-widest text-brand-muted uppercase mb-6">
              📅 Calendário de Lotação Histórica
            </h2>
            <CalendarGrid key={parkId} parkId={parkId} />
          </div>
        )}
      </div>
    </div>
  );
}