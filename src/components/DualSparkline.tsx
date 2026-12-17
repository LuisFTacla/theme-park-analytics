// src/components/DualSparkline.tsx
import { useId } from 'react';
import { toOperatingMinutes } from '@/utils/operatingHours';
import { buildWaitTimeGradientStops } from '@/utils/waitTimeColorScale';

export interface SparkPoint {
  minutesFromMidnight: number;
  waitTime: number;
}

interface Props {
  todayPoints: SparkPoint[];
  historicalPoints?: SparkPoint[];
}

export function DualSparkline({ todayPoints, historicalPoints = [] }: Props) {
  const gradientId = useId();

  const todayValid = todayPoints
    .filter((p) => p.waitTime > 0)
    .map((p) => ({
      opMin: toOperatingMinutes(p.minutesFromMidnight),
      waitTime: p.waitTime,
    }))
    .sort((a, b) => a.opMin - b.opMin);

  const histValid = historicalPoints
    .filter((p) => p.waitTime > 0)
    .map((p) => ({
      opMin: toOperatingMinutes(p.minutesFromMidnight),
      waitTime: p.waitTime,
    }))
    .sort((a, b) => a.opMin - b.opMin);

  const allTimes = [
    ...todayValid.map((p) => p.opMin),
    ...histValid.map((p) => p.opMin),
  ];

  if (allTimes.length < 2) return null;

  const allValues = [
    ...todayValid.map((p) => p.waitTime),
    ...histValid.map((p) => p.waitTime),
  ];

  const minTime = Math.min(...allTimes);
  const maxTime = Math.max(...allTimes);
  const timeSpan = maxTime - minTime || 1;

  const minVal = Math.min(...allValues, 0);
  const maxVal = Math.max(...allValues, 10);
  const valSpan = maxVal - minVal || 1;

  const width = 180;
  const height = 36;
  const padX = 4;
  const padY = 5;

  const toCoords = (pts: { opMin: number; waitTime: number }[]) =>
    pts
      .map((p) => {
        const x = padX + ((p.opMin - minTime) / timeSpan) * (width - padX * 2);
        const y =
          height - padY - ((p.waitTime - minVal) / valSpan) * (height - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const todayMin = todayValid.length
    ? Math.min(...todayValid.map((p) => p.waitTime))
    : minVal;
  const todayMax = todayValid.length
    ? Math.max(...todayValid.map((p) => p.waitTime))
    : maxVal;
  const stops = buildWaitTimeGradientStops(todayMin, todayMax);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-9 overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          {stops.map((s) => (
            <stop
              key={s.offset}
              offset={`${(s.offset * 100).toFixed(0)}%`}
              stopColor={s.color}
            />
          ))}
        </linearGradient>
      </defs>

      {/* Linha pontilhada: perfil histórico */}
      {histValid.length >= 2 && (
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="3 3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-brand-muted/50"
          points={toCoords(histValid)}
        />
      )}

      {/* Linha sólida: evolução de hoje */}
      {todayValid.length >= 2 && (
        <polyline
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={toCoords(todayValid)}
        />
      )}
    </svg>
  );
}