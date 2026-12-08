import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, CircleMarker, Marker, Tooltip } from 'react-leaflet';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { Skeleton, ErrorMessage, EmptyState } from '@/components/ui';
import { waitTimeColor, waitTimeRadius, minutesFromTimeLabel } from '@/utils';
import { getRideCoordinate, getParkViewConfig } from '@/config/rideCoordinates';
import { SHOW_VENUES, PORTAL_DA_ESCURIDAO } from '@/config/showVenues';
import { Play, Pause, Maximize2, X } from 'lucide-react';
import type { HeatmapInterval } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { CalibrationMarkers, CalibrationPanel, useRideCalibration } from '@/components/RideCalibration';

interface Props {
  parkId: number;
  date: string;
  interval: HeatmapInterval;
  /** seletor de granularidade exibido também na tela cheia (o estado fica com quem renderiza) */
  intervalControl?: ReactNode;
}

const BASE_PLAYBACK_MS = 1200;
const SPEEDS = [1, 2, 4, 8] as const;

// Janela de destaque antes/depois de uma sessão de show ("prestes a
// começar" / "saída do público"), em minutos.
const SHOW_HALO_MINUTES = 30;

type ShowPhase = 'upcoming' | 'ongoing' | 'dispersing' | 'open' | 'closed';

const PHASE_LABEL: Record<ShowPhase, string> = {
  upcoming: 'Prestes a começar',
  ongoing: 'Em exibição',
  dispersing: 'Saída do público',
  open: 'Aberto',
  closed: 'Fechado',
};

function buildShowIcon(icon: string, color: string | undefined, phase: ShowPhase) {
  const ringColor = color ?? 'rgb(var(--c-muted))';
  const active = phase === 'ongoing' || phase === 'open';
  const upcoming = phase === 'upcoming';
  const faded = phase === 'dispersing' || phase === 'closed';

  // Fundo sólido na mesma cor do card do app -- contra a foto
  // de satélite, um fundo semitransparente sumia de vista. A cor do show fica
  // só na borda/brilho, que já diferencia os 3 estados.
  const border = upcoming ? `border: 2.5px dashed ${ringColor};` : `border: 2.5px solid ${ringColor};`;
  const glow = active
    ? `box-shadow: 0 0 14px 2px ${ringColor}, 0 2px 6px rgba(0,0,0,0.7);`
    : `box-shadow: 0 2px 6px rgba(0,0,0,0.7);`;
  const opacity = faded ? 0.8 : 1;

  const html = `<div style="width:36px;height:36px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:18px;background:rgb(var(--c-card) / 0.9);${border}${glow}opacity:${opacity};">${icon}</div>`;

  return L.divIcon({ html, className: '', iconSize: [36, 36], iconAnchor: [18, 18] });
}

export function ParkMapAnimation({ parkId, date, interval, intervalControl }: Props) {
  const { colors } = useTheme();
  const { data, loading, error } = useQuery(
    () => api.getHeatmap(parkId, date, interval),
    [parkId, date, interval]
  );

  const parkView = getParkViewConfig(parkId);
  const calibration = useRideCalibration(parkId); // só ativo com ?calibrar=1

  // Sem show pra esse parque/dia, `shows` fica vazio e nenhum marcador extra
  // é desenhado -- não precisa de tratamento especial pros demais parques.
  const { data: shows } = useQuery(() => api.getShows(parkId, date), [parkId, date]);

  const { times, byTime } = useMemo(() => {
    if (!data?.length) return { times: [] as string[], byTime: {} as Record<string, typeof data> };

    const timeSet = new Set<string>();
    const grouped: Record<string, typeof data> = {};
    for (const point of data) {
      timeSet.add(point.label_tempo);
      (grouped[point.label_tempo] ??= []).push(point);
    }

    const startMinutes = 4 * 60;
    const minutesPerDay = 24 * 60;
    let sortedTimes = [...timeSet].sort((a, b) => {
      const minA = (minutesFromTimeLabel(a) - startMinutes + minutesPerDay) % minutesPerDay;
      const minB = (minutesFromTimeLabel(b) - startMinutes + minutesPerDay) % minutesPerDay;
      return minA - minB;
    });

    const firstOpenIdx = sortedTimes.findIndex(t => grouped[t]?.some(p => p.wait_time_medio > 0));
    if (firstOpenIdx !== -1) {
      const startIdx = Math.max(0, firstOpenIdx - 1);
      let lastOpenIdx = sortedTimes.length - 1;
      for (let i = sortedTimes.length - 1; i >= 0; i--) {
        if (grouped[sortedTimes[i]]?.some(p => p.wait_time_medio > 0)) {
          lastOpenIdx = Math.min(sortedTimes.length - 1, i + 1);
          break;
        }
      }
      sortedTimes = sortedTimes.slice(startIdx, lastOpenIdx + 1);
    }

    return { times: sortedTimes, byTime: grouped };
  }, [data]);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<typeof SPEEDS[number]>(1);
  const [expanded, setExpanded] = useState(false);
  // Ordem da lista na tela cheia: por fila (muda a cada passo) ou alfabética (posição fixa).
  const [sortMode, setSortMode] = useState<'wait' | 'alpha'>('wait');

  // Tela cheia: Esc fecha e a página por trás não rola.
  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  // Reseta a posição sempre que a data/intervalo muda (novo conjunto de horários)
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [date, interval]);

  useEffect(() => {
    if (!playing || times.length === 0) return;
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % times.length);
    }, BASE_PLAYBACK_MS / speed);
    return () => clearInterval(timer);
  }, [playing, speed, times.length]);

  const currentTime = times[index] ?? '';
  // const parkCenter = getParkCenter(parkId);

  // Marcadores de show pro instante selecionado no scrubber (não a hora real
  // do relógio) -- assim eles aparecem/somem junto com a animação do dia.
  const showMarkers = useMemo(() => {
    if (!shows?.length || !currentTime) return [];
    const nowMin = minutesFromTimeLabel(currentTime);

    const sessionsByName = new Map<string, { inicio: number; fim: number }[]>();
    for (const s of shows) {
      const list = sessionsByName.get(s.nome) ?? [];
      list.push({ inicio: minutesFromTimeLabel(s.periodo_de), fim: minutesFromTimeLabel(s.periodo_ate) });
      sessionsByName.set(s.nome, list);
    }

    const markers: { nome: string; phase: ShowPhase }[] = [];

    for (const [nome, sessions] of sessionsByName) {
      // Portal da Escuridão não é um show com sessões -- é um labirinto que
      // fica simplesmente aberto ou fechado durante a janela informada.
      if (nome === PORTAL_DA_ESCURIDAO) {
        const isOpen = sessions.some(s => nowMin >= s.inicio && nowMin < s.fim);
        markers.push({ nome, phase: isOpen ? 'open' : 'closed' });
        continue;
      }

      const venue = SHOW_VENUES[nome];
      if (!venue) continue;

      for (const s of sessions) {
        // No Ritmo de Trolls: público já se desloca bem antes da janela
        // padrão de 30min -- ver `highlightFromHour` em showVenues.ts.
        const preStart = venue.highlightFromHour != null ? venue.highlightFromHour * 60 : s.inicio - SHOW_HALO_MINUTES;
        if (nowMin >= preStart && nowMin < s.inicio) { markers.push({ nome, phase: 'upcoming' }); break; }
        if (nowMin >= s.inicio && nowMin < s.fim) { markers.push({ nome, phase: 'ongoing' }); break; }
        if (nowMin >= s.fim && nowMin < s.fim + SHOW_HALO_MINUTES) { markers.push({ nome, phase: 'dispersing' }); break; }
      }
    }

    return markers;
  }, [shows, currentTime]);

  if (loading) return <Skeleton className="h-[480px] w-full rounded-xl" />;
  if (error) return <ErrorMessage message={error} />;
  if (!times.length) return <EmptyState message="Sem dados de atrações para este dia." />;

  const currentPoints = byTime[currentTime] ?? [];
  const transitionMs = Math.min(400, Math.max(120, (BASE_PLAYBACK_MS / speed) * 0.7));
  const dateBR = date.split('-').reverse().join('/');

  // Lista do painel de tela cheia. Alfabética: ordem fixa. Por fila: abertas da maior
  // para a menor, fechadas ao final.
  const rides = [...currentPoints].sort((a, b) => {
    if (sortMode === 'alpha') return a.name.localeCompare(b.name);
    const aClosed = a.wait_time_medio <= 0;
    const bClosed = b.wait_time_medio <= 0;
    if (aClosed !== bClosed) return aClosed ? 1 : -1;
    if (!aClosed && a.wait_time_medio !== b.wait_time_medio) return b.wait_time_medio - a.wait_time_medio;
    return a.name.localeCompare(b.name);
  });

  const controls = (showTime: boolean) => (
    <div className="flex items-center gap-4">
      <button
        onClick={() => setPlaying(p => !p)}
        className="
          flex items-center justify-center w-10 h-10 rounded-full
          bg-brand-button text-white shrink-0
          hover:opacity-90 transition-opacity
        "
        aria-label={playing ? 'Pausar' : 'Reproduzir'}
      >
        {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
      </button>

      <input
        type="range"
        min={0}
        max={times.length - 1}
        value={index}
        onChange={e => {
          setPlaying(false);
          setIndex(Number(e.target.value));
        }}
        className="flex-1 accent-brand-primary"
      />

      {showTime && (
        <span className="font-mono text-sm text-brand-text w-14 text-right shrink-0">
          {currentTime}
        </span>
      )}
    </div>
  );

  const speedControls = (trailing?: ReactNode) => (
    <div className="flex items-center gap-2">
      <span className="font-body text-xs text-brand-muted uppercase tracking-wider">Velocidade:</span>
      <div className="flex gap-1">
        {SPEEDS.map(s => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all ${
              speed === s
                ? 'bg-brand-button border-brand-button text-white'
                : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-muted'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>
      {trailing}
    </div>
  );

  // O mesmo mapa é usado inline e em tela cheia (só um é montado por vez).
  const mapBlock = (height: number | string, className = '') => (
    <div
      className={`park-map rounded-xl overflow-hidden border border-brand-border ${className}`}
      style={{ ['--park-map-transition' as string]: `${transitionMs}ms` }}
    >
      <MapContainer
        key={`${parkId}-${expanded ? 'full' : 'inline'}`}
        center={[parkView.center.lat, parkView.center.lng]}
        zoom={parkView.zoom}
        maxZoom={19}
        scrollWheelZoom={expanded}
        style={{ height, width: '100%', background: colors.bg }}
      >
        <TileLayer
          attribution="Tiles &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />

        {currentPoints.map(point => {
          const coord = calibration.override(point.name) ?? getRideCoordinate(parkId, point.name, date);
          if (!coord) return null;

          const wait = point.wait_time_medio;
          const isClosed = wait <= 0;

          return (
            <CircleMarker
              key={point.name}
              center={[coord.lat, coord.lng]}
              radius={waitTimeRadius(wait)}
              pathOptions={{
                color: '#ffffff',
                weight: 1,
                fillColor: isClosed ? colors.subtle : waitTimeColor(wait),
                fillOpacity: isClosed ? 0.3 : 0.75,
              }}
            >
              <Tooltip direction="top" offset={[0, -4]}>
                <span className="font-body text-xs">
                  <strong>{point.name}</strong>
                  <br />
                  {isClosed ? 'Fechada' : `${Math.round(wait)} min`}
                </span>
              </Tooltip>
            </CircleMarker>
          );
        })}

        {showMarkers.map(({ nome, phase }) => {
          const venue = SHOW_VENUES[nome];
          if (!venue) return null;

          return (
            <Marker
              key={nome}
              position={[venue.coord.lat, venue.coord.lng]}
              icon={buildShowIcon(venue.icon, venue.color, phase)}
            >
              <Tooltip direction="top" offset={[0, -18]}>
                <span className="font-body text-xs">
                  <strong>{nome}</strong>
                  <br />
                  {PHASE_LABEL[phase]}
                </span>
              </Tooltip>
            </Marker>
          );
        })}

        <CalibrationMarkers calibration={calibration} />
      </MapContainer>
    </div>
  );

  const expandButton = (
    <button
      type="button"
      onClick={() => setExpanded(true)}
      aria-label="Expandir mapa para tela cheia"
      className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border transition-all bg-brand-card border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-muted"
    >
      <Maximize2 size={12} />
      <span className="hidden sm:inline">Tela cheia</span>
    </button>
  );

  return (
    <div className="space-y-4">
      {controls(true)}
      {speedControls(expandButton)}

      {expanded ? (
        <div className="flex items-center justify-center rounded-xl border border-brand-border text-sm font-body text-brand-muted" style={{ height: 120 }}>
          Mapa aberto em tela cheia.
        </div>
      ) : (
        mapBlock(480)
      )}

      <CalibrationPanel calibration={calibration} />

      {expanded && createPortal(
        <div
          className="fixed inset-0 z-[9998] flex flex-col bg-brand-bg"
          role="dialog"
          aria-modal="true"
          aria-label="Mapa de filas em tela cheia"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-brand-border bg-brand-card">
            <div className="min-w-0">
              <p className="font-display text-xs tracking-widest text-brand-muted uppercase truncate">
                🗺️ Mapa de Filas — {dateBR}
              </p>
              <p className="font-mono text-3xl text-brand-text leading-tight" aria-live="off">
                {currentTime}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Fechar tela cheia"
              className="p-2 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-border transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-4 py-3 space-y-3 border-b border-brand-border bg-brand-card">
            {controls(false)}
            {speedControls()}
            {intervalControl && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs text-brand-muted uppercase tracking-wider">Granularidade:</span>
                {intervalControl}
              </div>
            )}
          </div>

          <div className="flex flex-col lg:flex-row flex-1 min-h-0">
            <div className="flex-1 min-h-0 p-3">
              {mapBlock('100%', 'h-full')}
            </div>

            <aside className="h-2/5 lg:h-auto lg:w-80 shrink-0 overflow-y-auto border-t lg:border-t-0 lg:border-l border-brand-border bg-brand-card">
              <div className="sticky top-0 z-10 px-4 py-2.5 bg-brand-card border-b border-brand-border space-y-2">
                <p className="font-display text-[10px] tracking-widest uppercase text-brand-muted">
                  Filas às {currentTime}
                </p>
                <div className="flex gap-1" role="group" aria-label="Ordem da lista">
                  {([
                    { id: 'wait', label: 'Maior fila' },
                    { id: 'alpha', label: 'A–Z' },
                  ] as const).map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortMode(opt.id)}
                      aria-pressed={sortMode === opt.id}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all ${
                        sortMode === opt.id
                          ? 'bg-brand-button border-brand-button text-white'
                          : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-muted'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <ul className="divide-y divide-brand-border">
                {rides.map(p => {
                  const wait = p.wait_time_medio;
                  const closed = wait <= 0;
                  return (
                    <li key={p.name} className="flex items-center gap-3 px-4 py-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ background: closed ? colors.subtle : waitTimeColor(wait), opacity: closed ? 0.4 : 1 }}
                      />
                      <span
                        className={`flex-1 min-w-0 truncate font-body text-sm ${closed ? 'text-brand-muted' : 'text-brand-text'}`}
                        title={p.name}
                      >
                        {p.name}
                      </span>
                      <span className={`font-mono text-sm shrink-0 ${closed ? 'text-brand-muted' : 'text-brand-text'}`}>
                        {closed ? 'Fechada' : `${Math.round(wait)} min`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}