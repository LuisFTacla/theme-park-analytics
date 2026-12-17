// src/components/TrackedParksMap.tsx
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { Maximize2 } from 'lucide-react';
import type { ParkMeta } from '@/config/parksCatalog';
import { computeCrowdScore } from '@/utils/crowdScore';

interface LiveStatus {
  isOpen: boolean;
  avgWait: number | null;
}

interface Props {
  parks: ParkMeta[];
  liveStatusByParkId: Map<number, LiveStatus>;
}

const DEFAULT_CENTER: [number, number] = [20, -18];
const DEFAULT_ZOOM = 2;

function createPinIcon(fillColor: string, isOpen: boolean): L.DivIcon {
  const ring = isOpen ? '#ffffff' : 'rgba(255,255,255,0.65)';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 38" width="26" height="36" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.45));">
      <path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 22.5 13 22.5S27 23.75 27 14C27 6.82 21.18 1 14 1z"
            fill="${fillColor}" stroke="${ring}" stroke-width="1.6"/>
      <circle cx="14" cy="14" r="4.8" fill="#ffffff"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'parkometrics-map-pin',
    iconSize: [26, 36],
    iconAnchor: [13, 35],
    popupAnchor: [0, -32],
  });
}

function ResetViewControl() {
  const map = useMap();

  return (
    <div className="leaflet-top leaflet-left" style={{ marginTop: '74px' }}>
      <div className="leaflet-control leaflet-bar">
        <button
          type="button"
          onClick={() => map.setView(DEFAULT_CENTER, DEFAULT_ZOOM)}
          title="Visão global"
          aria-label="Visão global"
          className="w-[30px] h-[30px] bg-white text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function TrackedParksMap({ parks, liveStatusByParkId }: Props) {
  const navigate = useNavigate();

  const markers = useMemo(() => {
    return parks.map((park) => {
      const status = liveStatusByParkId.get(park.parkId);
      const isOpen = Boolean(status?.isOpen);
      const crowd =
        status?.avgWait != null ? computeCrowdScore(status.avgWait) : null;
      const pinColor = isOpen && crowd ? crowd.color : '#2b7de9';

      return {
        park,
        status,
        isOpen,
        icon: createPinIcon(pinColor, isOpen),
      };
    });
  }, [parks, liveStatusByParkId]);

  return (
    <section className="space-y-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-brand-text">
            Mapa global dos parques
          </h2>
          <p className="text-xs sm:text-sm text-brand-muted">
            Clique em qualquer marcador para ver a fila atual e acessar o painel do parque.
          </p>
        </div>

        {/* Legenda discreta dos pins */}
        <div className="flex items-center gap-4 text-xs text-brand-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Aberto
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2b7de9]" />
            Fechado
          </span>
        </div>
      </div>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-sm">
        <div className="h-[380px] sm:h-[460px] w-full relative z-0">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            minZoom={2}
            maxZoom={15}
            worldCopyJump
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              className="h-full w-full [&_.leaflet-tile-pane]:invert [&_.leaflet-tile-pane]:hue-rotate-180 [&_.leaflet-tile-pane]:brightness-90 [&_.leaflet-tile-pane]:contrast-90"
            />

            <ResetViewControl />

            {markers.map(({ park, status, isOpen, icon }) => (
              <Marker
                key={park.parkId}
                position={[park.lat, park.lng]}
                icon={icon}
              >
                <Popup>
                  <div className="min-w-[170px] space-y-1.5 text-slate-900">
                    <p className="font-bold text-sm leading-snug m-0">
                      {park.flag} {park.name}
                    </p>
                    <p className="text-xs text-slate-600 m-0">
                      {park.city} · {park.country}
                    </p>
                    <p className="text-xs font-semibold m-0 pt-0.5">
                      {isOpen && status?.avgWait != null ? (
                        <span className="text-emerald-700">
                          ● Aberto · média de {Math.round(status.avgWait)} min
                        </span>
                      ) : (
                        <span className="text-slate-500">○ Fechado agora</span>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/park/${park.parkId}`, {
                          state: { parkName: park.name },
                        })
                      }
                      className="mt-1.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Abrir painel →
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </section>
  );
}