// src/pages/ParksPage.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2, Globe, ArrowDownAZ, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import {
  PARKS_CATALOG,
  OWNER_ORDER,
  type ParkMeta,
  type ParkOwner,
} from '@/config/parksCatalog';
import { computeCrowdScore } from '@/utils/crowdScore';
import { TrackedParksMap } from '@/components/TrackedParksMap';

type ViewMode = 'country' | 'alphabetical' | 'owner';

const VIEW_TABS: { key: ViewMode; label: string; icon: typeof Globe }[] = [
  { key: 'country', label: 'Por país', icon: Globe },
  { key: 'alphabetical', label: 'Ordem alfabética', icon: ArrowDownAZ },
  { key: 'owner', label: 'Por proprietário', icon: Building2 },
];

export function ParksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('country');
  const [search, setSearch] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);

  // Reaproveita o resumo em cache para exibir status aberto/fechado e fila média atual
  const { data: summary } = useQuery(() => api.getHomeSummary(), []);

  const liveStatusByParkId = useMemo(() => {
    const map = new Map<number, { isOpen: boolean; avgWait: number | null }>();
    for (const item of summary?.regionComparison ?? []) {
      map.set(item.parkId, { isOpen: item.isOpen, avgWait: item.avgWait });
    }
    return map;
  }, [summary?.regionComparison]);

  function CountryFlag({ code, label }: { code: string; label: string }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt={label}
      className="w-5 h-3.5 object-cover rounded-[2px] inline-block shrink-0 shadow-xs"
      loading="lazy"
    />
  );
}

  const openCount = useMemo(() => {
    let count = 0;
    for (const park of PARKS_CATALOG) {
      if (liveStatusByParkId.get(park.parkId)?.isOpen) count++;
    }
    return count;
  }, [liveStatusByParkId]);

  const filteredParks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PARKS_CATALOG.filter((p) => {
      if (onlyOpen && !liveStatusByParkId.get(p.parkId)?.isOpen) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q)
      );
    });
  }, [search, onlyOpen, liveStatusByParkId]);

  // 1. Agrupado por País (ordenado pela quantidade de parques e depois alfabeticamente)
  const groupedByCountry = useMemo(() => {
    const map = new Map<string, { country: string; flag: string; parks: ParkMeta[] }>();
    for (const park of filteredParks) {
      const existing = map.get(park.country) ?? {
        country: park.country,
        flag: park.flag,
        parks: [],
      };
      existing.parks.push(park);
      map.set(park.country, existing);
    }
    return [...map.values()]
      .map((group) => ({
        ...group,
        parks: [...group.parks].sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort((a, b) => b.parks.length - a.parks.length || a.country.localeCompare(b.country));
  }, [filteredParks]);

  // 2. Ordem Alfabética (A–Z)
  const alphabeticalParks = useMemo(
    () => [...filteredParks].sort((a, b) => a.name.localeCompare(b.name)),
    [filteredParks]
  );

  // 3. Agrupado por Proprietário
  const groupedByOwner = useMemo(() => {
    const map = new Map<ParkOwner, ParkMeta[]>();
    for (const park of filteredParks) {
      const arr = map.get(park.owner) ?? [];
      arr.push(park);
      map.set(park.owner, arr);
    }
    return OWNER_ORDER.filter((owner) => map.has(owner)).map((owner) => ({
      owner,
      parks: [...map.get(owner)!].sort((a, b) => a.name.localeCompare(b.name)),
    }));
  }, [filteredParks]);

  function renderParkRow(park: ParkMeta, subtitle: string) {
    const status = liveStatusByParkId.get(park.parkId);
    const crowd =
      status?.avgWait != null ? computeCrowdScore(status.avgWait) : null;

    return (
      <Link
        key={park.parkId}
        to={`/park/${park.parkId}`}
        state={{ parkName: park.name }}
        className="group flex items-center justify-between gap-3 py-3 px-3 -mx-3 rounded-xl hover:bg-brand-bg/70 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={clsx(
              'w-2 h-2 rounded-full shrink-0',
              status?.isOpen
                ? 'bg-emerald-400'
                : 'border border-brand-muted/60 bg-transparent'
            )}
            title={status?.isOpen ? 'Aberto agora' : 'Fechado agora'}
          />
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-semibold text-brand-text group-hover:text-brand-primary transition-colors truncate">
              {park.name}
            </p>
            <p className="text-xs text-brand-muted truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {status?.avgWait != null && crowd ? (
            <span
              className="px-2.5 py-0.5 rounded-lg font-mono text-xs font-bold text-slate-950"
              style={{ backgroundColor: crowd.color }}
            >
              {Math.round(status.avgWait)} min
            </span>
          ) : (
            <span className="text-xs text-brand-muted font-mono">Fechado</span>
          )}
          <ChevronRight className="w-4 h-4 text-brand-muted group-hover:text-brand-text group-hover:translate-x-0.5 transition-all" />
        </div>
      </Link>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-text">
            Parques monitorados
          </h1>
          <p className="text-sm sm:text-base text-brand-muted">
            {PARKS_CATALOG.length} parques acompanhados em tempo real e com histórico completo.
          </p>
        </div>

        {/* Busca rápida */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar parque, cidade ou grupo..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-brand-card border border-brand-border text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
          />
        </div>
      </div>

      {/* Controles de Segmentação + Filtro "Apenas abertos" */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {VIEW_TABS.map(({ key, label, icon: Icon }) => {
            const active = viewMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setViewMode(key)}
                className={clsx(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all',
                  active
                    ? 'bg-emerald-400 text-slate-950 font-semibold shadow-sm'
                    : 'bg-brand-card text-brand-muted border border-brand-border hover:text-brand-text'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOnlyOpen((prev) => !prev)}
          aria-pressed={onlyOpen}
          className={clsx(
            'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all border',
            onlyOpen
              ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 font-semibold'
              : 'bg-brand-card border-brand-border text-brand-muted hover:text-brand-text'
          )}
        >
          <span
            className={clsx(
              'w-2 h-2 rounded-full transition-colors',
              onlyOpen ? 'bg-emerald-400' : 'bg-brand-muted/50'
            )}
          />
          <span>ABERTOS</span>
          {openCount > 0 && (
            <span className="font-mono text-xs opacity-80">({openCount})</span>
          )}
        </button>
      </div>

      {/* Estado vazio da busca ou filtro */}
      {filteredParks.length === 0 ? (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-8 text-center space-y-2">
          <p className="text-base font-semibold text-brand-text">
            {onlyOpen && !search.trim()
              ? 'Nenhum parque aberto no momento'
              : `Nenhum parque encontrado${search.trim() ? ` para "${search}"` : ''}`}
          </p>
          <p className="text-sm text-brand-muted">
            {onlyOpen
              ? 'Desative o filtro "Apenas abertos" para visualizar todos os parques.'
              : 'Tente buscar pelo nome do parque, cidade ou país.'}
          </p>
        </div>
      ) : viewMode === 'country' ? (
        /* ── VISÃO 1: POR PAÍS ──────────────────────────────────────────────── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {groupedByCountry.map((group) => (
            <section
              key={group.country}
              className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-brand-border/50">
                <h2 className="font-display text-lg sm:text-xl font-bold text-brand-text flex items-center gap-2.5">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    <CountryFlag code="{group.countryCode}" label="{group.country}"/>
                  </span>
                  <span>{group.country}</span>
                </h2>
                <span className="text-xs font-mono text-brand-muted px-2.5 py-1 rounded-full bg-brand-bg border border-brand-border">
                  {group.parks.length}{' '}
                  {group.parks.length === 1 ? 'parque' : 'parques'}
                </span>
              </div>

              <div className="divide-y divide-brand-border/40">
                {group.parks.map((park) =>
                  renderParkRow(park, `${park.city} · ${park.owner}`)
                )}
              </div>
            </section>
          ))}
        </div>
      ) : viewMode === 'alphabetical' ? (
        /* ── VISÃO 2: ORDEM ALFABÉTICA ──────────────────────────────────────── */
        <section className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6">
          <div className="divide-y divide-brand-border/40">
            {alphabeticalParks.map((park) =>
              renderParkRow(
                park,
                `${park.flag} ${park.city} (${park.country}) · ${park.owner}`
              )
            )}
          </div>
        </section>
      ) : (
        /* ── VISÃO 3: POR PROPRIETÁRIO ──────────────────────────────────────── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {groupedByOwner.map((group) => (
            <section
              key={group.owner}
              className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-brand-border/50">
                <h2 className="font-display text-base sm:text-lg font-bold text-brand-text">
                  {group.owner}
                </h2>
                <span className="text-xs font-mono text-brand-muted px-2.5 py-1 rounded-full bg-brand-bg border border-brand-border shrink-0">
                  {group.parks.length}{' '}
                  {group.parks.length === 1 ? 'parque' : 'parques'}
                </span>
              </div>

              <div className="divide-y divide-brand-border/40">
                {group.parks.map((park) =>
                  renderParkRow(park, `${park.flag} ${park.city} · ${park.country}`)
                )}
              </div>
            </section>
          ))}
        </div>

      )}
      <TrackedParksMap
        parks={filteredParks}
        liveStatusByParkId={liveStatusByParkId}
      />
    </main>
  );
}