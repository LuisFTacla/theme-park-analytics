import { useState } from 'react';
import { X } from 'lucide-react';

export type ConsentStatus = 'granted' | 'denied' | null;

const CONSENT_KEY = 'parkometrics_analytics_consent';
const SESSION_KEY = 'parkometrics_session';

export function getAnalyticsConsent(): ConsentStatus {
  if (typeof window === 'undefined') return null;
  return (localStorage.getItem(CONSENT_KEY) as ConsentStatus) || null;
}

export function useAnalyticsConsent() {
  const [consent, setConsent] = useState<ConsentStatus>(() => getAnalyticsConsent());

  const updateConsent = (value: 'granted' | 'denied') => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
      if (value === 'denied') {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // storage bloqueado (aba anônima etc.)
    }
    setConsent(value);
  };

  const resetConsent = () => {
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch {
      // ignora erro de storage
    }
    setConsent(null);
  };

  return { consent, updateConsent, resetConsent };
}

export function PrivacyBanner({
  consent,
  onAccept,
  onDecline,
}: {
  consent: ConsentStatus;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  if (consent !== null) return null;

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-xl border border-brand-border bg-brand-card/95 p-4 text-sm text-brand-text shadow-xl backdrop-blur">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed text-brand-muted">
            Usamos estatísticas anônimas de acesso para entender como o Parkometrics é
            utilizado e melhorar a plataforma.{' '}
            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="font-medium text-brand-accent underline hover:opacity-80 transition-opacity"
            >
              Saiba mais
            </button>
          </p>

          <div className="flex shrink-0 justify-end gap-2">
            <button
              type="button"
              onClick={onDecline}
              className="rounded-lg border border-brand-border bg-brand-subtle px-3 py-1.5 text-xs font-medium text-brand-muted hover:text-brand-text hover:border-brand-muted transition-all"
            >
              Recusar
            </button>
            <button
              type="button"
              onClick={onAccept}
              className="rounded-lg bg-brand-button px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition-opacity"
            >
              Aceitar
            </button>
          </div>
        </div>
      </div>

      {showDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-brand-border bg-brand-card p-6 text-sm text-brand-text shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-brand-text">
                Privacidade e Uso de Dados
              </h3>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                aria-label="Fechar"
                className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-subtle hover:text-brand-text transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 space-y-2.5 leading-relaxed text-brand-muted">
              <p>
                O <strong className="text-brand-text">Parkometrics</strong> coleta apenas
                métricas básicas de navegação (páginas e parques visualizados) e{' '}
                <strong className="text-brand-text">localização aproximada</strong> (cidade e
                país) para fins exclusivamente estatísticos.
              </p>
              <p>
                <strong className="text-brand-text">O que não coletamos:</strong> não
                armazenamos seu endereço IP, nome, e-mail, localização exata (GPS) nem
                utilizamos cookies de publicidade ou rastreamento entre sites.
              </p>
              <p>
                <strong className="text-brand-text">Seu controle:</strong> o compartilhamento
                é totalmente opcional. Se você recusar, nenhum dado de navegação ou
                localização será enviado.
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDetails(false);
                  onDecline();
                }}
                className="rounded-lg border border-brand-border bg-brand-subtle px-3 py-1.5 text-xs font-medium text-brand-muted hover:text-brand-text hover:border-brand-muted transition-all"
              >
                Recusar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDetails(false);
                  onAccept();
                }}
                className="rounded-lg bg-brand-button px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition-opacity"
              >
                Aceitar e fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}