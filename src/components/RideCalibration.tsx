import { useCallback, useMemo, useState } from 'react';
import L from 'leaflet';
import { Marker, Tooltip } from 'react-leaflet';
import { RIDE_COORDINATES_BY_PARK } from '@/config/rideCoordinates';
import type { LatLng } from '@/config/rideCoordinates';

// Modo de calibração do mapa de filas: mostra um ponto arrastável por atração
// cadastrada em `rideCoordinates.ts`. Arraste cada ponto para cima da atração
// no satélite e copie o código pronto para colar de volta no arquivo.
//
// Ativação: abra qualquer página de parque com `?calibrar=1` (fica ligado
// durante a sessão do navegador; `?calibrar=0` desliga). Os ajustes ficam salvos
// no localStorage até você limpar, então dá pra calibrar em várias vezes.

const FLAG_KEY = 'parkometrics:calibrar';

export function isCalibrationEnabled(): boolean {
  let fromQuery: string | null = null;
  try {
    fromQuery = new URLSearchParams(window.location.search).get('calibrar');
  } catch {
    return false;
  }
  try {
    if (fromQuery === '1') sessionStorage.setItem(FLAG_KEY, '1');
    if (fromQuery === '0') sessionStorage.removeItem(FLAG_KEY);
    return sessionStorage.getItem(FLAG_KEY) === '1';
  } catch {
    return fromQuery === '1';
  }
}

interface CalibrationGroup {
  id: string;
  /** Nomes que dividem o mesmo ponto (variações sazonais, hífen/travessão etc.). */
  names: string[];
  coord: LatLng;
}

function buildGroups(parkId: number): CalibrationGroup[] {
  const table = RIDE_COORDINATES_BY_PARK[parkId] ?? {};
  const byCoord = new Map<string, CalibrationGroup>();
  for (const [name, coord] of Object.entries(table)) {
    const id = `${coord.lat},${coord.lng}`;
    const group = byCoord.get(id);
    if (group) group.names.push(name);
    else byCoord.set(id, { id, names: [name], coord });
  }
  return [...byCoord.values()];
}

function loadOverrides(key: string): Record<string, LatLng> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, LatLng>) : {};
  } catch {
    return {};
  }
}

function saveOverrides(key: string, value: Record<string, LatLng>) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem storage: os ajustes valem só até recarregar */
  }
}

const escapeTsString = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/[^\x20-\x7e]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

export function useRideCalibration(parkId: number) {
  const enabled = useMemo(() => isCalibrationEnabled(), []);
  const storageKey = `${FLAG_KEY}:${parkId}`;
  const groups = useMemo(() => (enabled ? buildGroups(parkId) : []), [enabled, parkId]);
  const [overrides, setOverrides] = useState<Record<string, LatLng>>(() =>
    enabled ? loadOverrides(storageKey) : {}
  );

  const groupIdByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of groups) for (const n of g.names) map.set(n, g.id);
    return map;
  }, [groups]);

  /** Coordenada ajustada de uma atração (ou `null` se não houver ajuste/modo desligado). */
  const override = useCallback(
    (name: string): LatLng | null => {
      if (!enabled) return null;
      const id = groupIdByName.get(name);
      return id ? overrides[id] ?? null : null;
    },
    [enabled, groupIdByName, overrides]
  );

  const move = useCallback(
    (id: string, coord: LatLng) => {
      setOverrides(prev => {
        const next = { ...prev, [id]: coord };
        saveOverrides(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  const reset = useCallback(() => {
    setOverrides({});
    saveOverrides(storageKey, {});
  }, [storageKey]);

  const exportCode = useCallback(() => {
    const lines: string[] = [];
    for (const g of groups) {
      const c = overrides[g.id] ?? g.coord;
      for (const name of g.names) {
        lines.push(`  '${escapeTsString(name)}': { lat: ${c.lat.toFixed(7)}, lng: ${c.lng.toFixed(7)} },`);
      }
    }
    return lines.join('\n');
  }, [groups, overrides]);

  return { enabled, groups, overrides, override, move, reset, exportCode };
}

export type RideCalibration = ReturnType<typeof useRideCalibration>;

const dotIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;border-radius:999px;background:#ff2d95;border:2px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,0.55);cursor:grab;"></div>',
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

/** Pontos arrastáveis — renderizar dentro do `MapContainer`. */
export function CalibrationMarkers({ calibration }: { calibration: RideCalibration }) {
  if (!calibration.enabled) return null;
  return (
    <>
      {calibration.groups.map(g => {
        const c = calibration.overrides[g.id] ?? g.coord;
        return (
          <Marker
            key={g.id}
            position={[c.lat, c.lng]}
            icon={dotIcon}
            draggable
            zIndexOffset={1000}
            eventHandlers={{
              dragend: e => {
                const p = (e.target as L.Marker).getLatLng();
                calibration.move(g.id, { lat: p.lat, lng: p.lng });
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <span className="font-body text-xs">
                <strong>{g.names[0]}</strong>
                {g.names.length > 1 && <> (+{g.names.length - 1} variações)</>}
              </span>
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}

/** Painel com instruções e botões — renderizar abaixo do mapa. */
export function CalibrationPanel({ calibration }: { calibration: RideCalibration }) {
  const [copied, setCopied] = useState(false);
  if (!calibration.enabled) return null;

  const adjusted = Object.keys(calibration.overrides).length;
  const code = calibration.exportCode();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sem permissão de clipboard: use o campo de texto abaixo */
    }
  };

  const buttonClass =
    'px-3 py-1.5 rounded-lg text-xs font-mono border transition-all bg-brand-card border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-muted';

  return (
    <div className="space-y-3 rounded-xl border border-brand-border p-4">
      <p className="font-body text-sm text-brand-text">
        <strong>Modo calibração.</strong> Arraste cada ponto rosa para cima da atração correspondente
        (passe o mouse para ver o nome). {adjusted} de {calibration.groups.length} pontos ajustados.
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={copy} className={`${buttonClass} !bg-brand-button !border-brand-button !text-white`}>
          {copied ? 'Copiado!' : 'Copiar coordenadas'}
        </button>
        <button
          onClick={() => {
            if (window.confirm('Descartar todos os ajustes deste parque?')) calibration.reset();
          }}
          className={buttonClass}
        >
          Limpar ajustes
        </button>
      </div>
      <details>
        <summary className="font-body text-xs text-brand-muted cursor-pointer">Ver código gerado</summary>
        <textarea
          readOnly
          value={code}
          onFocus={e => e.currentTarget.select()}
          className="mt-2 w-full h-48 rounded-lg bg-brand-card border border-brand-border p-2 font-mono text-xs text-brand-text"
        />
      </details>
    </div>
  );
}