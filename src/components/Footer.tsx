// src/components/Footer.tsx
export function Footer() {
  return (
    <footer className="border-t border-brand-border/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 text-xs font-mono text-brand-muted">
        {/* Esquerda: Autor e links */}
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-brand-text font-semibold">
            Luis Fernando Melnek Tacla
          </p>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <a
              href="https://www.linkedin.com/in/luis-fernando-melnek-tacla/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-primary transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/LuisFTacla"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-primary transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>

        {/* Direita: Créditos obrigatórios das fontes + Stack */}
        <div className="space-y-1 text-center sm:text-right">
          <p className="text-brand-text/90">
            Powered by{' '}
            <a
              href="https://queue-times.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-brand-primary/50 hover:text-brand-primary transition-colors"
            >
              Queue-Times.com
            </a>{' '}
            ·{' '}
            <a
              href="https://themeparks.wiki/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-brand-primary/50 hover:text-brand-primary transition-colors"
            >
              ThemeParks.wiki
            </a>
          </p>
          <p className="text-[11px] opacity-80">
            Google BigQuery · AWS Lambda · Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}