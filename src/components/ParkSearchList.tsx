import { useState } from 'react';
import { clsx } from 'clsx';
import { Spinner, ErrorMessage } from '@/components/ui';
import { PARK_GROUPS } from '@/config/parkGroups';
import type { Park } from '@/types';

// Resorts com mapa de filas já calibrado vêm primeiro no menu; os demais
// seguem a ordem de PARK_GROUPS.
const MENU_PRIORITY_GROUP_IDS = ['bcw', 'wdw', 'disneyland-resort'];

interface ParkSection {
  id: string;
  label: string;
  parks: Park[];
}

/** Agrupa os parques por resort na ordem do menu; parques fora de qualquer grupo vão para "Outros". */
function buildSections(parks: Park[]): ParkSection[] {
  const byId = new Map(parks.map(p => [p.park_id, p]));
  const used = new Set<number>();

  const orderedGroups = [
    ...MENU_PRIORITY_GROUP_IDS.flatMap(id => PARK_GROUPS.filter(g => g.id === id)),
    ...PARK_GROUPS.filter(g => !MENU_PRIORITY_GROUP_IDS.includes(g.id)),
  ];

  const sections: ParkSection[] = [];
  for (const group of orderedGroups) {
    const groupParks = group.parkIds.flatMap(id => {
      const park = byId.get(id);
      if (!park) return [];
      used.add(id);
      return [park];
    });
    if (groupParks.length) sections.push({ id: group.id, label: group.label, parks: groupParks });
  }

  const others = parks
    .filter(p => !used.has(p.park_id))
    .sort((a, b) => a.park_name.localeCompare(b.park_name));
  if (others.length) sections.push({ id: 'others', label: 'Outros parques', parks: others });

  return sections;
}

interface Props {
  parks: Park[];
  loading: boolean;
  error: string | null;
  onSelect: (park: Park) => void;
  /** parque aberto no momento — fica destacado na lista */
  currentParkId?: number;
  listClassName?: string;
  /** agrupa por resort, com cabeçalho e separador entre os grupos (usado no menu lateral) */
  grouped?: boolean;
}

/** Campo de busca + lista de parques. Usado no dropdown da Home e no menu do Dashboard. */
export function ParkSearchList({ parks, loading, error, onSelect, currentParkId, listClassName, grouped }: Props) {
  const [search, setSearch] = useState('');

  const filtered = parks.filter(p =>
    p.park_name.toLowerCase().includes(search.toLowerCase())
  );

  const sections = grouped ? buildSections(filtered) : [];

  const renderPark = (park: Park) => {
    const isCurrent = park.park_id === currentParkId;
    return (
      <li key={park.park_id}>
        <button
          onClick={() => onSelect(park)}
          aria-current={isCurrent ? 'page' : undefined}
          className={clsx(
            'w-full text-left px-5 py-3 text-sm font-body transition-all flex items-center justify-between group',
            isCurrent
              ? 'text-brand-primary bg-brand-primary/10'
              : 'text-brand-text/80 hover:text-brand-text hover:bg-brand-primary/10'
          )}
        >
          <span>{park.park_name}</span>
          <span className="text-brand-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity font-display tracking-widest">
            {isCurrent ? 'ATUAL' : 'VER →'}
          </span>
        </button>
      </li>
    );
  };

  return (
    <>
      <div className="p-2 border-b border-brand-border">
        <input
          autoFocus
          type="text"
          placeholder="Buscar parque..."
          aria-label="Buscar parque"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="
            w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border
            text-brand-text placeholder-brand-muted font-body text-sm
            focus:outline-none focus:border-brand-primary/60
            transition-all
          "
        />
      </div>

      <ul className={clsx('overflow-y-auto', listClassName)}>
        {loading && (
          <li className="flex justify-center py-6"><Spinner size={20} /></li>
        )}
        {error && (
          <li className="px-4 py-3"><ErrorMessage message={error} /></li>
        )}
        {!loading && !error && filtered.length === 0 && (
          <li className="px-4 py-6 text-center text-brand-muted text-sm">
            Nenhum parque encontrado para "{search}".
          </li>
        )}
        {!loading && (grouped
          ? sections.map((section, i) => (
              <li
                key={section.id}
                className={clsx(i > 0 && 'mt-2 pt-1 border-t border-brand-border')}
              >
                {section.parks.length > 1 && (
                  <p className="px-5 pt-3 pb-1 font-display text-[10px] tracking-widest uppercase text-brand-muted">
                    {section.label}
                  </p>
                )}
                <ul>{section.parks.map(renderPark)}</ul>
              </li>
            ))
          : filtered.map(renderPark))}
      </ul>
    </>
  );
}