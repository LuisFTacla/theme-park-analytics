import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-brand-primary font-semibold'
        : 'text-brand-text-muted hover:text-brand-text'
    }`;

  return (
    <header className="sticky top-0 z-50 w-full bg-brand-card/85 backdrop-blur-md border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Esquerda: Logo (desktop) + Título + Subtítulo */}
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <img
            src="/parkometrics-marca.svg"
            alt="Parkometrics"
            className="hidden md:block h-9 w-9 shrink-0"
          />
          <div className="flex items-baseline gap-2.5 truncate">
            <span className="font-mono text-xl font-bold tracking-tight text-brand-text">
              Parko<span className="text-brand-primary">metrics</span>
            </span>
            <span className="hidden sm:inline text-xs text-brand-text-muted border-l border-brand-border pl-2.5 truncate">
              Buscando padrões na diversão
            </span>
          </div>
        </Link>

        {/* Direita Desktop: Navegação + Tema */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Início
          </NavLink>
          <NavLink to="/parques" className={navLinkClass}>
            Parques
          </NavLink>
          <NavLink to="/sobre" className={navLinkClass}>
            Sobre
          </NavLink>
          <div className="pl-2 border-l border-brand-border">
            <ThemeToggle />
          </div>
        </nav>

        {/* Direita Mobile: Botão Hambúrguer */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Abrir menu"
          className="md:hidden p-2 rounded-lg text-brand-text-muted hover:text-brand-text hover:bg-brand-bg/60 transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Menu Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-brand-card border-b border-brand-border px-4 pt-2 pb-4 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block py-2 px-3 rounded-lg text-sm font-medium ${
                isActive
                  ? 'bg-brand-primary/15 text-brand-primary'
                  : 'text-brand-text-muted hover:text-brand-text'
              }`
            }
          >
            Início
          </NavLink>
          <NavLink
            to="/parques"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block py-2 px-3 rounded-lg text-sm font-medium ${
                isActive
                  ? 'bg-brand-primary/15 text-brand-primary'
                  : 'text-brand-text-muted hover:text-brand-text'
              }`
            }
          >
            Parques
          </NavLink>
          <NavLink
            to="/sobre"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block py-2 px-3 rounded-lg text-sm font-medium ${
                isActive
                  ? 'bg-brand-primary/15 text-brand-primary'
                  : 'text-brand-text-muted hover:text-brand-text'
              }`
            }
          >
            Sobre
          </NavLink>
          <div className="pt-2 mt-2 border-t border-brand-border flex items-center justify-between px-3">
            <span className="text-xs text-brand-text-muted">Aparência</span>
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}