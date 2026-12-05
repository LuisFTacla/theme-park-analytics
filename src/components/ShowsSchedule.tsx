import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { Skeleton } from '@/components/ui';
import { formatDateBR } from '@/utils';
import { formatShowName } from '@/utils/formatTitle';
import { PORTAL_DA_ESCURIDAO } from '@/config/showVenues';
import type { EntertainmentType, ShowSession } from '@/types';

interface Props {
  parkId: number;
  date: string;
}

interface GroupedShow {
  nome: string;
  sessions: ShowSession[];
  entertainmentType: EntertainmentType;
}

const DISNEY_PARK_IDS = new Set([5, 6, 7, 8, 16, 17]);
const SPOT_SHOW_PREVIEW_LIMIT = 6;

/** "12:00:00" -> "12:00" */
function formatShowTime(t: string): string {
  return t.slice(0, 5);
}

function resolveEntertainmentType(sessions: ShowSession[]): EntertainmentType {
  if (sessions.some(s => s.entertainment_type === 'parade')) return 'parade';
  if (sessions.some(s => s.entertainment_type === 'nighttime_spectacular')) {
    return 'nighttime_spectacular';
  }
  return 'spot_show';
}

function ShowGroupRows({ items }: { items: GroupedShow[] }) {
  return (
    <div className="space-y-2">
      {items.map(g => (
        // Coluna do nome com largura fixa (cabe o nome mais longo) pra os
        // horários de todas as linhas começarem no mesmo ponto; no celular
        // o nome vai pra cima dos horários.
        <div
          key={g.nome}
          className="grid gap-2 sm:grid-cols-[16rem_1fr] sm:items-center bg-brand-bg/40 border border-brand-border rounded-xl px-4 py-2.5"
        >
          <span className="font-body text-sm text-brand-text font-medium">
            {g.nome}
          </span>
          <div className="flex gap-2 flex-wrap">
            {g.sessions.map((s, i) => (
              <span
                key={`${s.atracao_id}-${s.periodo_de}-${i}`}
                title={`${formatShowTime(s.periodo_de)}–${formatShowTime(s.periodo_ate)}`}
                className="w-14 text-center font-mono text-xs tabular-nums text-brand-primary bg-brand-primary/10 py-1 rounded-md"
              >
                {formatShowTime(s.periodo_de)}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShowsSchedule({ parkId, date }: Props) {
  const [showAllSpotShows, setShowAllSpotShows] = useState(false);

  useEffect(() => {
    setShowAllSpotShows(false);
  }, [parkId, date]);

  const { data: shows, loading } = useQuery(
    () => api.getShows(parkId, date),
    [parkId, date]
  );

  // Uma linha por show (não por sessão), ordenada pelo horário da primeira
  // sessão do dia. Portal da Escuridão é um labirinto de terror, não um show
  // com sessões -- fica de fora dessa lista (ver 5d no mapa pro destaque dele).
  const grouped = useMemo<GroupedShow[]>(() => {
    if (!shows) return [];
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
          entertainmentType: resolveEntertainmentType(sorted),
        };
      })
      .sort((a, b) => a.sessions[0].periodo_de.localeCompare(b.sessions[0].periodo_de));
  }, [shows]);

  const isDisney = DISNEY_PARK_IDS.has(parkId) || parkId > 10000;

  const { nighttime, parades, spotShows } = useMemo(() => {
    const nt: GroupedShow[] = [];
    const pr: GroupedShow[] = [];
    const sp: GroupedShow[] = [];

    for (const item of grouped) {
      if (item.entertainmentType === 'nighttime_spectacular') nt.push(item);
      else if (item.entertainmentType === 'parade') pr.push(item);
      else sp.push(item);
    }

    return { nighttime: nt, parades: pr, spotShows: sp };
  }, [grouped]);

  // Sem dado (ou erro) pra esse dia/parque -- shows são um complemento, não
  // vale poluir a tela com aviso de erro por causa disso.
  if (loading) return <Skeleton className="h-20 w-full rounded-2xl" />;
  if (!grouped.length) return null;

  const visibleSpotShows =
    isDisney && !showAllSpotShows
      ? spotShows.slice(0, SPOT_SHOW_PREVIEW_LIMIT)
      : spotShows;
  const hasHiddenSpotShows = isDisney && spotShows.length > SPOT_SHOW_PREVIEW_LIMIT;

  return (
    <section className="animate-fade-up" style={{ opacity: 0 }}>
      <h2 className="font-display text-sm tracking-widest text-brand-muted uppercase mb-4">
        🎭 Horários de Shows — {formatDateBR(date)}
      </h2>

      {!isDisney ? (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
          <ShowGroupRows items={grouped} />
        </div>
      ) : (
        <div className="space-y-4">
          {nighttime.length > 0 && (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
              <h3 className="font-display text-xs tracking-wider text-brand-muted uppercase mb-3">
                ✨ Espetáculos Noturnos
              </h3>
              <ShowGroupRows items={nighttime} />
            </div>
          )}

          {parades.length > 0 && (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
              <h3 className="font-display text-xs tracking-wider text-brand-muted uppercase mb-3">
                🎺 Desfiles
              </h3>
              <ShowGroupRows items={parades} />
            </div>
          )}

          {spotShows.length > 0 && (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-xs tracking-wider text-brand-muted uppercase">
                  🎶 Shows Pontuais ({spotShows.length})
                </h3>
                {hasHiddenSpotShows && (
                  <button
                    type="button"
                    onClick={() => setShowAllSpotShows(prev => !prev)}
                    className="font-mono text-xs text-brand-primary hover:underline cursor-pointer"
                  >
                    {showAllSpotShows ? 'Mostrar menos' : `Ver todos (${spotShows.length})`}
                  </button>
                )}
              </div>
              <ShowGroupRows items={visibleSpotShows} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}