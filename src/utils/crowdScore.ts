// src/utils/crowdScore.ts
import { clamp } from '@/utils';
import { interpolateWaitTimeColor } from '@/utils/waitTimeColorScale';

export interface CrowdScore {
  score: number; // 1..10
  label: string;
  color: string;
}

/**
 * Converte a média de espera (em minutos) em uma nota de 1 a 10,
 * rótulo descritivo e cor da escala contínua do Parkometrics.
 */
export function computeCrowdScore(waitMinutes: number): CrowdScore {
  // 0..75+ min mapeados suavemente de 1 a 10
  const rawScore = Math.round(clamp((waitMinutes / 72) * 9 + 1, 1, 10));

  let label = 'Tranquilo';
  if (rawScore <= 2) label = 'Vazio';
  else if (rawScore <= 4) label = 'Tranquilo';
  else if (rawScore <= 6) label = 'Moderado';
  else if (rawScore <= 8) label = 'Cheio';
  else label = 'Lotado';

  return {
    score: rawScore,
    label,
    color: interpolateWaitTimeColor(waitMinutes),
  };
}