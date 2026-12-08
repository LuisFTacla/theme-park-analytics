import { useNavigate } from 'react-router-dom';
import { useQuery } from '@/hooks/useQuery';
import { api } from '@/services/api';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PARK_GROUPS } from '@/config/parkGroups';
import { ParkGroupCard } from '@/components/ParkGroupCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ParkSearchList } from '@/components/ParkSearchList';
import type { Park } from '@/types';

// ── Dropdown via Portal (evita ser cortado por overflow/z-index de ancestrais) ──
function ParkDropdown({
  parks,
  loading,
  error,
  anchorRef,
  onSelect,
  onClose,
}: {
  parks: Park[];
  loading: boolean;
  error: string | null;
  anchorRef: React.RefObject<HTMLButtonElement>;
  onSelect: (park: Park) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  // Posiciona o painel exatamente abaixo do botão
  useEffect(() => {
    if (anchorRef.current) {
      setRect(anchorRef.current.getBoundingClientRect());
    }
  }, [anchorRef]);

  // Fecha ao clicar fora
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        anchorRef.current && !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose, anchorRef]);

  if (!rect) return null;

  return createPortal(
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
      }}
      className="bg-brand-card border border-brand-border rounded-xl shadow-2xl shadow-black/60 overflow-hidden"
    >
      <ParkSearchList
        parks={parks}
        loading={loading}
        error={error}
        onSelect={onSelect}
        listClassName="max-h-64"
      />
    </div>,
    document.body
  );
}

// ── Componente Principal ──
export function Home() {
  const navigate = useNavigate();
  const { data: parks, loading, error } = useQuery(() => api.getParks());
  const [isOpen, setIsOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [showAllGroups, setShowAllGroups] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const featuredGroups = PARK_GROUPS.filter(g => g.featured);
  const otherGroups = PARK_GROUPS.filter(g => !g.featured);

  const handleSelect = (park: Park) => {
    navigate(`/park/${park.park_id}`, { state: { parkName: park.park_name } });
    setIsOpen(false);
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-body">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgb(var(--c-primary) / 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgb(var(--c-primary) / 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-4 pt-20 pb-16">
        <div className="absolute top-6 right-4">
          <ThemeToggle />
        </div>

        {/* ── Header ── */}
        <div className="mb-14 animate-fade-up" style={{ animationDelay: '0s', opacity: 0 }}>
          <h1 className="flex items-center gap-2 sm:gap-3 md:gap-4 font-display text-[clamp(1.75rem,9.5vw,2.25rem)] sm:text-5xl md:text-6xl font-bold leading-tight mb-3">
            <img src="/parkometrics-marca.svg" alt="" className="h-10 sm:h-12 md:h-14 w-auto shrink-0" />
            <span>Parko<span className="text-brand-primary">metrics</span></span>
          </h1>
          <p className="font-display text-lg md:text-xl text-brand-text/80 mb-4">
            Buscando padrões na diversão
          </p>
          <p className="text-brand-muted text-lg max-w-md leading-relaxed">
            Toda fila conta uma história. Histórico de espera, calendários
            de lotação e status ao vivo de parques temáticos do mundo todo.
          </p>
        </div>

        {/* ── Atalhos de parques/grupos ── */}
        <div className="mb-8 animate-fade-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {featuredGroups.map(group => (
              <ParkGroupCard
                key={group.id}
                group={group}
                parks={parks ?? []}
                primary={group.id === 'bcw'}
              />
            ))}
          </div>

          <button
            onClick={() => setShowAllGroups(prev => !prev)}
            className="flex items-center gap-1.5 mt-4 font-display text-xs tracking-widest text-brand-muted hover:text-brand-text uppercase transition-all"
          >
            {showAllGroups ? 'Recolher' : 'Ver outros parques e resorts'}
            {showAllGroups ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showAllGroups && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
              {otherGroups.map(group => (
                <ParkGroupCard key={group.id} group={group} parks={parks ?? []} />
              ))}
            </div>
          )}
        </div>

        {/* ── Dropdown ── */}
        <div className="animate-fade-up" style={{ animationDelay: '0.15s', opacity: 0 }}>
          <button
            ref={anchorRef}
            onClick={() => setIsOpen(prev => !prev)}
            className="
              w-full flex items-center justify-between
              px-5 py-4 rounded-xl bg-brand-card border border-brand-border
              text-brand-text font-body text-sm
              hover:border-brand-muted/40 focus:outline-none focus:border-brand-primary/60 focus:ring-1 focus:ring-brand-primary/30
              transition-all
            "
          >
            <span className="text-brand-muted">Ou busque um parque específico...</span>
            {isOpen
              ? <ChevronUp size={16} className="text-brand-muted shrink-0" />
              : <ChevronDown size={16} className="text-brand-muted shrink-0" />
            }
          </button>

          {isOpen && (
            <ParkDropdown
              parks={parks ?? []}
              loading={loading}
              error={error}
              anchorRef={anchorRef}
              onSelect={handleSelect}
              onClose={() => setIsOpen(false)}
            />
          )}
        </div>

        {/* ── Documentação Estática ── */}
        <div
          className="mt-20 space-y-12 animate-fade-up"
          style={{ animationDelay: '0.3s', opacity: 0 }}
        >
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-brand-border" />
            <span className="font-display text-xs tracking-[0.3em] text-brand-muted uppercase">
              Sobre o Projeto
            </span>
            <div className="h-px flex-1 bg-brand-border" />
          </div>

          {/* 1. Introdução */}
          <section className="space-y-3">
            <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
              01 — Introdução e Contexto Histórico
            </h2>
            <p className="text-brand-muted text-sm leading-relaxed">
              Este projeto nasceu em 2023 da necessidade de entender o comportamento das filas e a
              lotação do <span className="text-brand-text">Beto Carrero World (BCW)</span>. Inicialmente,
              a abordagem era manual e reativa: os dados eram extraídos do site <em>Thrill-Data</em> por
              meio de downloads mensais e individuais por atração, analisados em notebooks Jupyter com
              relatórios estáticos e sem interatividade.
            </p>
            <p className="text-brand-muted text-sm leading-relaxed">
              Em meados de 2025, o projeto foi completamente reestruturado para um{' '}
              <span className="text-brand-text">pipeline de dados automatizado, escalável e dinâmico</span>,
              utilizando infraestrutura em nuvem e ferramentas modernas de Data Engineering. Em 2026,
              evoluiu para uma <span className="text-brand-text">aplicação web completa</span> com
              separação de responsabilidades entre front-end e back-end.
            </p>
            <p className="text-brand-muted text-sm leading-relaxed">
              Ao longo de 2026, o escopo deixou de ser exclusivo do BCW: a plataforma passou a
              acompanhar <span className="text-brand-text">outros parques e resorts ao redor do mundo</span>{' '}
              (Disney, Universal, Six Flags, entre outros), com uma home que combina a fila de vários
              parques do mesmo grupo em um único cartão, e um nível de detalhe por atração — histórico,
              tendência e comparação com a média — que antes só existia para o parque piloto.
            </p>
          </section>

          {/* 2. Arquitetura */}
          <section className="space-y-4">
            <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
              02 — Arquitetura Técnica e Pipeline
            </h2>
            <ul className="space-y-3">
              {[
                { label: 'Fonte de Dados', desc: 'Integração direta com a API do Queue-Times.com, que fornece dados em tempo real baseados nos aplicativos oficiais dos parques.' },
                { label: 'Processamento (ETL)', desc: 'Funções AWS Lambda com rotinas periódicas que consomem a API, normalizam os dados para um esquema padrão e os organizam automaticamente.' },
                { label: 'Armazenamento', desc: 'GitHub como repositório de backup em .csv e Google BigQuery como warehouse analítico para consultas rápidas sobre grandes volumes históricos.' },
                { label: 'Back-end', desc: 'API REST dedicada em Node.js, desacoplada da camada de visualização, com endpoints otimizados por parque, por atração (histórico, estatísticas e comparação) e por grupo de parques.' },
                { label: 'Front-end', desc: 'Aplicação React com TypeScript, roteamento client-side, componentes reutilizáveis e design system próprio — substituindo o Streamlit monolítico.' },
              ].map(item => (
                <li key={item.label} className="flex gap-3 text-sm">
                  <span className="text-brand-primary font-mono shrink-0 mt-0.5">→</span>
                  <span>
                    <span className="text-brand-text font-medium">{item.label}:</span>{' '}
                    <span className="text-brand-muted">{item.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Funcionalidades */}
          <section className="space-y-4">
            <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
              03 — Funcionalidades
            </h2>
            <div className="overflow-x-auto rounded-xl border border-brand-border">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="text-left px-4 py-3 text-brand-muted font-normal tracking-wider">Funcionalidade</th>
                    <th className="text-left px-4 py-3 text-brand-muted font-normal tracking-wider">Descrição</th>
                    <th className="text-left px-4 py-3 text-brand-muted font-normal tracking-wider">Lógica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/40">
                  {[
                    {
                      name: '⚡ Tempo Real',
                      desc: 'Status atual, sparkline e tendência por atração, com destaque para as maiores filas.',
                      logic: 'Série do dia comparada ao histórico recente para calcular a direção da tendência (alta/baixa/estável).',
                    },
                    {
                      name: '🔍 Detalhe por Atração',
                      desc: 'Clique em qualquer atração: evolução do dia vs. média histórica, quadro de fatos e heatmap dos últimos 14 dias.',
                      logic: 'Cruza a série do dia com o perfil histórico por horário da mesma atração.',
                    },
                    {
                      name: '🗺️ Mapa de Filas Animado',
                      desc: 'Mapa de satélite com um círculo por atração que cresce/encolhe ao longo do dia (Beto Carrero World, Walt Disney World e Disneyland Resort).',
                      logic: 'Coordenadas reais das atrações combinadas ao heatmap por bloco de tempo (5 a 60 min).',
                    },
                    {
                      name: '📅 Calendário',
                      desc: 'Heatmap anual de lotação diária.',
                      logic: 'Média das atrações mecânicas com escala calibrada por quartis.',
                    },
                    {
                      name: '🌎 Grupos de Parques',
                      desc: 'Cartões na Home combinam a fila de vários parques do mesmo resort (ex: os parques da Disney).',
                      logic: 'Agrega as séries de cada parque do grupo por bloco de tempo, respeitando o fuso horário local.',
                    },
                  ].map(row => (
                    <tr key={row.name} className="hover:bg-brand-text/[0.03] transition-colors">
                      <td className="px-4 py-3 text-brand-text">{row.name}</td>
                      <td className="px-4 py-3 text-brand-muted">{row.desc}</td>
                      <td className="px-4 py-3 text-brand-muted">{row.logic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Qualidade BCW */}
          <section className="space-y-3">
            <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
              04 — Tratamentos de Qualidade (BCW)
            </h2>
            <ul className="space-y-2">
              {[
                'Normalização de nomes: ajuste de caixa alta e unificação de marcas (ex: Big Tower → Big Drop).',
                'Limpeza de outliers: filtros para ignorar erros de digitação de operadores (ex: 990 min).',
                'Filtro de operação: remoção de períodos com parque fechado para preservar médias reais.',
                'Seleção de IDs: apenas atrações mecânicas, excluindo shows e zoológico dos cálculos de lotação.',
                'Horário de operação: funcionamento (10h–19h) aplicado em "Hoje no Parque", ignorando filas de painéis de atração esquecidos ligados fora do expediente.',
              ].map(item => (
                <li key={item} className="flex gap-3 text-sm">
                  <span className="text-brand-primary font-mono shrink-0 mt-0.5">→</span>
                  <span className="text-brand-muted">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. Próximos Passos */}
          <section className="space-y-3">
            <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
              05 — Próximos Passos
            </h2>
            <ul className="space-y-2">
              {[
                'Publicar o microsserviço de previsão (modelo já treinado e validado via backtest) para reativar a previsão de filas futuras.',
                'Expandir o mapa de filas animado para outros parques, à medida que as coordenadas de cada atração forem mapeadas.',
                'Autenticação de usuários com histórico de parques favoritos.',
                'PWA com notificações push para alertas de pico em tempo real.',
              ].map(item => (
                <li key={item} className="flex gap-3 text-sm">
                  <span className="text-brand-primary font-mono shrink-0 mt-0.5">→</span>
                  <span className="text-brand-muted">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 6. Changelog */}
          <section className="space-y-4">
            <button
              onClick={() => setChangelogOpen(!changelogOpen)}
              className="w-full flex items-center justify-between group"
            >
              <h2 className="font-display text-xs tracking-[0.2em] text-brand-primary uppercase">
                06 — Histórico de Versões
              </h2>
              {changelogOpen
                ? <ChevronUp size={14} className="text-brand-muted" />
                : <ChevronDown size={14} className="text-brand-muted" />
              }
            </button>

            {changelogOpen && (
              <div className="space-y-8 pt-2">
                {[
                  {
                    version: 'v5.2', label: 'Atual',
                    items: [
                      '🗺️ Mapa de Filas na Disneyland Resort: o mapa animado de satélite agora também está disponível para a Disneyland e a Disney California Adventure.',
                      '🗂️ Menu de Parques por Resort: o menu lateral agora agrupa os parques por resort, com o Beto Carrero World no topo, seguido da Walt Disney World e da Disneyland Resort, cada um em sua própria seção com separador visual.',
                      '⛶ Mapa em Tela Cheia: novo botão para expandir o mapa de filas ocupando todo o navegador, com o horário da animação em destaque e a lista de atrações com as filas atualizando conforme a animação avança — ordenada da maior para a menor fila ou em ordem alfabética (posição fixa), como preferir.',
                      '⏱️ Granularidade Independente: o mapa de filas agora tem o seu próprio seletor de intervalo (1h, 30m, 15m, 10m, 5m), separado do heatmap — cada um mantém a sua escolha, inclusive no link compartilhado.',
                    ],
                  },
                  {
                    version: 'v5.1', label: null,
                    items: [
                      '📐 Reorganização da Dashboard: layout em duas colunas no desktop com nível de lotação, shows e personagens agrupados à esquerda, e médias, atrações e contadores alinhados à direita (com ordem adaptada no mobile).',
                      '🎭 Shows na Walt Disney World: grade de horários de shows agora disponível para os parques da Disney no painel do dia.',
                      '🧚 Encontro com Personagens na WDW: exibição de filas e status de disponibilidade em tempo real e no histórico do dia para os encontros com personagens da Disney.',
                      '✂️ Nomes Padronizados e Sessões Concluídas: títulos de shows mais limpos na grade e marcação visual em sessões cujo horário já passou no dia atual.',
                      '📅 Calendário Atualizado: escala de cores para sessões de show ajustada para comportar volumes maiores por dia.',
                      '🔗 Navegação Entre Parques: troca de parque mantém aba e intervalo escolhidos sem carregar parâmetros antigos indevidos.',
                    ],
                  },
                  {
                    version: 'v5.0', label: null,
                    items: [
                      '🎡 Nova Identidade — Parkometrics: o site ganhou nome, marca (com um trenzinho de montanha-russa subindo a curva), ícones e uma paleta de cores inspirada no uniforme do Beto Carrero.',
                      '🌗 Modo Claro e Escuro: alterne o tema pelo botão no topo; o site segue a preferência do seu sistema e lembra a sua escolha.',
                      '🍔 Menu na Página do Parque: troque de parque com busca, volte ao início e mude o tema sem sair da página.',
                      '🔗 Links Compartilháveis: aba, data e intervalo ficam no endereço da página — dá pra mandar o link de um dia específico e usar o botão voltar do navegador.',
                      '📐 Heatmap que Cabe na Tela: o dia inteiro aparece sem rolagem lateral, até em intervalos de 5 minutos; os números somem quando as células ficam estreitas e a cor continua contando a história.',
                      '🎪 Calendário de Shows: o calendário alterna entre tempo de fila e número de sessões de shows por dia, cada um com sua legenda.',
                      '🎨 Faixas de Lotação: cores padronizadas em cinco níveis (Vazio, Tranquilo, Médio, Movimentado e Lotado) em todo o site.',
                      '🕘 Horários de Shows Mais Limpos: a grade mostra só o início de cada sessão, com os horários alinhados.',
                      '⚡ Mais Rápido: médias históricas, detalhe das atrações e calendário passaram a ler dados pré-calculados, e as respostas ficam em cache — menos espera, principalmente quando o servidor está acordando.',
                      '🔋 Ao Vivo Econômico: a atualização automática pausa quando a aba está em segundo plano e retoma assim que você volta.',
                    ],
                  },
                  {
                    version: 'v4.0', label: null,
                    items: [
                      '🎭 Horários de Shows: nova fonte de dados oficial do parque — grade de shows do dia abaixo da evolução geral, destaque das sessões no heatmap (uma cor por show) e marcadores animados no mapa (prestes a começar, em exibição, saída do público).',
                      '🚗 Turbo Drive rastreado: coleta de filas do BCW passou a usar a API oficial do parque como fonte principal (Queue-Times vira reserva), cobrindo atrações que a fonte antiga não via.',
                      '🕐 "Maiores Filas" em Dias Passados: o card de destaque agora funciona pra qualquer data, mostrando a média do dia e a curva de fila em vez de só o tempo real de hoje.',
                      '📊 Movimento por Horário: de volta o gráfico de barras com as médias históricas por hora dentro do detalhe de cada atração.',
                      '🎪 Sessões no Calendário: o calendário de lotação agora mostra quantas sessões de show aconteceram em cada dia.',
                      '⚖️ Círculos do Mapa Recalibrados: o tamanho dos círculos de fila no mapa animado passou a escalar pela área (não pelo raio), corrigindo dias de fila muito cheia que ficavam do mesmo tamanho.',
                      '📅 Dias Fechados ao Vivo: os dias sem operação passam a vir do calendário oficial do parque, e não mais de uma lista fixa no site, que tinha ficado desatualizada e marcava atrações abertas como fechadas.',
                    ],
                  },
                  {
                    version: 'v3.0', label: null,
                    items: [
                      '🌎 Múltiplos Parques e Resorts: cartões na Home combinam a fila de vários parques do mesmo grupo (Disney, Universal, Six Flags e outros), com tendência e sparkline por grupo.',
                      '🔍 Detalhe por Atração: clique em qualquer atração abre um painel com evolução do dia vs. média histórica, quadro de fatos (médias e máximas) e heatmap dos últimos 14 dias.',
                      '📈 Indicador de Tendência: seta de alta/baixa/estável (com variação em min/h) por atração e por grupo de parques.',
                      '🕒 Recorte por Horário de Funcionamento: séries diárias cortam automaticamente a cauda da madrugada (ex: Extra Magic Hours), refletindo o horário real de operação de cada parque.',
                      '🧹 Simplificação: removida a aba "Movimento por Atração", substituída pelo detalhe por atração — mais completo e acessível direto do card.',
                    ],
                  },
                  {
                    version: 'v2.1', label: null,
                    items: [
                      '⏳ Aviso de Servidor Acordando: indicador visual enquanto o back-end (free tier) "acorda" de uma hibernação, para o usuário não achar que a aplicação travou.',
                      '📅 Calendário de Operação do Parque: dias fechados e horário de funcionamento (10h–19h) passam a valer em "Hoje no Parque", ignorando painéis de atração esquecidos ligados fora desses períodos.',
                      '🗺️ Mapa de Filas Animado: visualização geoespacial (satélite) com um círculo por atração que cresce ou encolhe ao longo do dia, com play/pause, controle de velocidade (1x–8x) e navegação manual por horário.',
                      '🔬 Granularidade Refinada: heatmap e mapa animado passam a suportar blocos de 5 e 10 minutos, além de 15/30/60.',
                    ],
                  },
                  {
                    version: 'v2.0', label: null,
                    items: [
                      '🏗️ Mudança de Stack: migração completa do Streamlit monolítico para uma arquitetura desacoplada com React + TypeScript no front-end e API REST em Node.js no back-end.',
                      '🎨 Design System próprio: tipografia, paleta de cores, componentes e tokens visuais consistentes — impossível de atingir no Streamlit.',
                      '⚡ Performance de SPA: navegação instantânea entre páginas sem recarregamento, com roteamento client-side via React Router.',
                      '📦 Componentes reutilizáveis: arquitetura baseada em componentes isolados, hooks customizados e separação clara de responsabilidades.',
                      '🔌 API REST dedicada: back-end independente com endpoints otimizados, cache de respostas e estrutura preparada para escalar.',
                      '📱 Responsividade real: layout adaptado nativamente via Tailwind, sem os workarounds de CSS do Streamlit.',
                    ],
                  },
                  {
                    version: 'v1.1', label: null,
                    items: [
                      '⚡ Otimização de Performance: migração de agregações para o servidor. Redução de 95% no tráfego de dados.',
                      '🌡️ Análise Diária e Heatmap Dinâmico: consulta de datas passadas com intervalo configurável (15m, 30m, 1h).',
                      '🚫 Detecção de Paradas Técnicas: transparência em blocos com fila = 0 para evitar distorções.',
                      '📱 UX Responsiva: transposição automática de matriz para mobile com nomes no topo do gráfico.',
                      '📜 Notas de Versão: inclusão do painel de changelog.',
                    ],
                  },
                  {
                    version: 'v1.0', label: null,
                    items: [
                      '🌍 Expansão Global: suporte a parques internacionais com mapeamento de fusos horários.',
                      '🔴 Hoje no Parque: aba de tempo real via API com alertas de maiores filas.',
                      '📖 Documentação Integrada: tela inicial com contexto histórico e arquitetura técnica.',
                    ],
                  },
                  {
                    version: 'v0.1', label: 'MVP',
                    items: [
                      '🎡 Projeto Piloto exclusivo para o Beto Carrero World.',
                      '📊 Gráficos de médias horárias históricas por atração.',
                      '📅 Heatmap anual baseado em matrizes estatísticas de espera.',
                    ],
                  },
                ].map(({ version, label, items }) => (
                  <div key={version}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-mono text-brand-text font-bold">{version}</span>
                      {label && (
                        <span className="font-display text-[10px] tracking-widest text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-2 py-0.5 rounded-md uppercase">
                          {label}
                        </span>
                      )}
                    </div>
                    <ul className="space-y-1.5">
                      {items.map(item => (
                        <li key={item} className="flex gap-3 text-sm">
                          <span className="text-brand-border font-mono shrink-0 mt-0.5">–</span>
                          <span className="text-brand-muted">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ── Footer ── */}
        <footer className="mt-20 pt-8 border-t border-brand-border animate-fade-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-brand-muted text-xs font-mono">
            <div>
              <p className="text-brand-text/60 mb-1">Luis Fernando Melnek Tacla</p>
              <div className="flex gap-4">
                <a href="https://www.linkedin.com/in/luis-fernando-melnek-tacla/" target="_blank" rel="noreferrer"
                  className="hover:text-brand-primary transition-colors">LinkedIn</a>
                <a href="https://github.com/LuisFTacla" target="_blank" rel="noreferrer"
                  className="hover:text-brand-primary transition-colors">GitHub</a>
              </div>
            </div>
            <div className="text-right">
              <p>Powered by Queue-Times.com</p>
              <p>Google BigQuery · AWS Lambda · Vercel</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}