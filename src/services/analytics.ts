// Exemplo de função de tracking no front-end
export function trackEvent(eventType: string, parkId?: number, parkName?: string, tabName?: string) {
  // Pega ou cria um ID de sessão único salvo no navegador do usuário
  let sessionId = localStorage.getItem('parkometrics_session');
  if (!sessionId) {
    sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('parkometrics_session', sessionId);
  }

  // Envia para a sua API em segundo plano (sem travar a interface)
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType,
      parkId,
      parkName,
      tabName,
      sessionId
    })
  }).catch(err => {
    console.warn('Erro ao enviar analytics:', err);
  });
}