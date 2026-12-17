// src/pages/Home.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Sparkles, CalendarRange, ArrowRight, RefreshCw } from 'lucide-react';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { PARK_GROUPS, type ParkGroup } from '@/config/parkGroups';
import { ParkGroupCard } from '@/components/ParkGroupCard';
import { useFavorites } from '@/hooks/useFavorites';
import { CompareAndTodaySection } from '@/components/CompareAndTodaySection';

const DEFAULT_PINNED_IDS = ['bcw', 'wdw', 'universal-orlando'];

export function Home() {
  const { favorites } = useFavorites();
  const [insightSeed, setInsightSeed] = useState(0);

  const { data: summary, loading: loadingSummary } = useQuery(
    () => api.getHomeSummary(),
    []
  );

  const { data: parks = [] } = useQuery(() => api.getParks(), []);

  const randomInsight = useMemo(() => {
    const list = summary?.insights ?? [];
    if (list.length === 0) return null;
    const idx = Math.floor(Math.random() * list.length);
    return list[idx];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary?.insights, insightSeed]);

  // Sorteia 1 grupo aleatório fora dos 3 fixos e fora dos favoritos (mantido estável na sessão)
  const randomExtraGroup = useMemo(() => {
    const candidates = PARK_GROUPS.filter(
      (g) => !DEFAULT_PINNED_IDS.includes(g.id) && !favorites.includes(g.id)
    );
    if (candidates.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * candidates.length);
    return candidates[randomIndex];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sempre preenche 4 cards: favoritos primeiro, completados pelos destaques padrão sem duplicar
  const featuredGroups = useMemo(() => {
    const favoriteGroups = favorites
      .map((id) => PARK_GROUPS.find((g) => g.id === id))
      .filter((g): g is ParkGroup => Boolean(g));

    const fallbackIds = [
      ...DEFAULT_PINNED_IDS,
      ...(randomExtraGroup ? [randomExtraGroup.id] : []),
    ];

    const fallbackGroups = fallbackIds
      .filter((id) => !favorites.includes(id))
      .map((id) => PARK_GROUPS.find((g) => g.id === id))
      .filter((g): g is ParkGroup => Boolean(g));

    return [...favoriteGroups, ...fallbackGroups].slice(0, 4);
  }, [favorites, randomExtraGroup]);

  const sectionTitle =
    favorites.length >= 4
      ? 'Seus parques favoritos'
      : favorites.length > 0
      ? 'Favoritos e destaques'
      : 'Parques em destaque';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Cabeçalho da Seção Principal + Termômetro Parqueiro */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-brand-text">
            Termômetro dos parques agora
          </h1>
          <p className="text-base sm:text-lg text-brand-text-muted">
            Monitore as filas ao vivo, descubra os melhores horários e planeje seu dia no parque.
          </p>
        </div>

        {/* 3 Cards de Destaque */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* Card 1: Mais Cheio Agora */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-rose-400 font-semibold">
                Mais cheio agora
              </span>
              <Flame className="w-5 h-5 text-rose-400" />
            </div>

            {loadingSummary ? (
              <div className="h-14 animate-pulse bg-brand-bg/60 rounded-lg" />
            ) : summary?.busiest ? (
              <Link
                to={`/park/${summary.busiest.parkId}`}
                state={{ parkName: summary.busiest.parkName }}
                className="group space-y-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    title={summary.busiest.parkName}
                    className="text-base sm:text-lg font-bold text-brand-text group-hover:text-brand-primary transition-colors truncate"
                  >
                    {summary.busiest.parkName}
                  </p>
                  <span className="font-mono text-xl sm:text-2xl font-bold text-rose-400 shrink-0">
                    {summary.busiest.avgWait} min
                  </span>
                </div>
                <p className="text-xs text-brand-text-muted">
                  Média atual em {summary.busiest.openAttractions} atrações abertas
                </p>
              </Link>
            ) : (
              <p className="text-sm text-brand-text-muted">
                Nenhum parque aberto com filas no momento.
              </p>
            )}
          </div>

          {/* Card 2: Mais Vazio Agora */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                Mais vazio agora
              </span>
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>

            {loadingSummary ? (
              <div className="h-14 animate-pulse bg-brand-bg/60 rounded-lg" />
            ) : summary?.quietest ? (
              <Link
                to={`/park/${summary.quietest.parkId}`}
                state={{ parkName: summary.quietest.parkName }}
                className="group space-y-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    title={summary.quietest.parkName}
                    className="text-base sm:text-lg font-bold text-brand-text group-hover:text-brand-primary transition-colors truncate"
                  >
                    {summary.quietest.parkName}
                  </p>
                  <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 shrink-0">
                    {summary.quietest.avgWait} min
                  </span>
                </div>
                <p className="text-xs text-brand-text-muted">
                  Média atual em {summary.quietest.openAttractions} atrações abertas
                </p>
              </Link>
            ) : (
              <p className="text-sm text-brand-text-muted">
                Aguardando abertura dos parques para leitura.
              </p>
            )}
          </div>

          {/* Card 3: Insight Histórico Aleatório por Parque */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-primary font-semibold truncate">
                {randomInsight ? randomInsight.tag : 'Curiosidade histórica'}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {(summary?.insights?.length ?? 0) > 1 && (
                  <button
                    type="button"
                    onClick={() => setInsightSeed((s) => s + 1)}
                    title="Ver outro insight"
                    aria-label="Ver outro insight"
                    className="p-1 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-bg/60 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <CalendarRange className="w-5 h-5 text-brand-primary" />
              </div>
            </div>

            {loadingSummary ? (
              <div className="h-14 animate-pulse bg-brand-bg/60 rounded-lg" />
            ) : randomInsight ? (
              <Link
                to={`/park/${randomInsight.parkId}`}
                state={{ parkName: randomInsight.parkName }}
                className="group space-y-1"
              >
                <p className="text-sm sm:text-base font-semibold text-brand-text group-hover:text-brand-primary transition-colors leading-snug">
                  {randomInsight.headline}
                </p>
                <p className="text-xs text-brand-text-muted font-mono">
                  {randomInsight.detail}
                </p>
              </Link>
            ) : (
              <p className="text-sm text-brand-text-muted">
                Dados históricos em consolidação.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Quadro Resumo de Parques (Favoritos + Destaques Padrão) */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-brand-text">
              {sectionTitle}
            </h2>
          </div>

          <Link
            to="/parques"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline shrink-0"
          >
            Ver todos
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredGroups.map((group) => (
            <ParkGroupCard key={group.id} group={group} parks={parks ?? []} />
          ))}
        </div>
      </section>

      <CompareAndTodaySection
        regionComparison={summary?.regionComparison ?? []}
        topRides={summary?.topRides ?? []}
        todayEntertainment={summary?.todayEntertainment ?? []}
        loading={loadingSummary}
      />
    </main>
  );
}