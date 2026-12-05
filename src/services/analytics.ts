// src/services/analytics.ts

import { getAnalyticsConsent } from '../components/PrivacyBanner';

const SESSION_KEY = 'parkometrics_session';

export function clearAnalyticsSession() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function trackEvent(
  eventType: string,
  parkId?: number,
  parkName?: string,
  tabName?: string
) {
  const consent = getAnalyticsConsent();

  // Só cria sessão e envia evento (com geolocalização aproximada no back) se o usuário consentiu
  if (consent !== 'granted') {
    return;
  }

  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem(SESSION_KEY, sessionId);
  }

  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType,
      parkId,
      parkName,
      tabName,
      sessionId,
      consent,
    }),
  }).catch((err) => {
    console.warn('Erro ao enviar analytics:', err);
  });
}