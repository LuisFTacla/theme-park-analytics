// src/pages/AboutPage.tsx

interface ChangelogEntry {
  version: string;
  badge?: string;
  items: string[];
}

const FEATURES = [
  {
    name: '🌡️ Termômetro & Radar',
    description:
      'Destaques em tempo real na Home (parque mais cheio, mais vazio e insight histórico), além de comparação por região e top 10 maiores filas ao vivo.',
    logic:
      'Consolida as leituras ativas por parque e região, calculando médias e tendências respeitando o fuso horário local.',
  },
  {
    name: '⚡ Tempo Real',
    description:
      'Status atual, sparkline dupla (hoje vs. histórico) e tendência por atração, com destaque para as maiores filas.',
    logic:
      'Série do dia comparada ao perfil histórico recente para calcular a variação percentual e a direção da tendência.',
  },
  {
    name: '🔍 Detalhe por Atração',
    description:
      'Clique em qualquer atração: evolução do dia vs. média histórica, quadro de fatos e heatmap dos últimos 14 dias.',
    logic:
      'Cruza a série do dia com o perfil histórico por horário da mesma atração.',
  },
  {
    name: '🏰 Visão Geral de Resorts',
    description:
      'Cartões na Home e página unificada para complexos multi-parque (Disney, Universal, etc.), com pílulas para alternar entre o resort inteiro e cada parque.',
    logic:
      'Agrega as séries e rankings de todos os parques do grupo em tempo real e no acumulado do dia.',
  },
  {
    name: '🎭 Shows & Personagens',
    description:
      'Grade de horários de shows e disponibilidade de encontros com personagens integrada ao painel do dia.',
    logic:
      'Combina programações oficiais com marcação visual de sessões concluídas no horário local do parque.',
  },
  {
    name: '🗺️ Mapa de Filas Animado',
    description:
      'Mapa de satélite com um círculo por atração que cresce/encolhe ao longo do dia e modo tela cheia (BCW, Walt Disney World e Disneyland Resort).',
    logic:
      'Coordenadas reais das atrações combinadas ao heatmap por bloco de tempo (5 a 60 min).',
  },
  {
    name: '📅 Calendário',
    description: 'Heatmap anual de lotação diária e sessões de shows.',
    logic:
      'Média das atrações mecânicas com escala calibrada por quartis; sessões de show calibradas relativamente ao histórico do próprio parque.',
  },
];

const ARCHITECTURE_ITEMS = [
  {
    label: 'Fonte de Dados',
    text: 'Integração direta com as APIs do Queue-Times.com e ThemeParks.wiki (além da biblioteca mousetools para dados da Disney), fornecendo tempos em tempo real e programação baseada nos aplicativos oficiais dos parques.',
  },
  {
    label: 'Processamento (ETL)',
    text: 'Funções AWS Lambda com rotinas periódicas que consomem as APIs, normalizam os dados para um esquema padrão e os organizam automaticamente.',
  },
  {
    label: 'Armazenamento',
    text: 'GitHub como repositório de backup em .csv e Google BigQuery como warehouse analítico para consultas rápidas sobre grandes volumes históricos.',
  },
  {
    label: 'Back-end',
    text: 'API REST dedicada em Node.js, desacoplada da camada de visualização, com endpoints otimizados por parque, por atração (histórico, estatísticas e comparação) e por grupo de parques.',
  },
  {
    label: 'Front-end',
    text: 'Aplicação React com TypeScript, roteamento client-side, componentes reutilizáveis e design system próprio — substituindo o Streamlit monolítico.',
  },
];

const QUALITY_ITEMS = [
  {
    label: 'Normalização de nomes',
    text: 'padronização de caixa, remoção de ruídos em títulos de shows e unificação de marcas quando atrações mudam de nome (ex: Big Tower → Big Drop no BCW).',
  },
  {
    label: 'Limpeza de outliers',
    text: 'filtros automáticos para ignorar erros de digitação ou picos irreais vindos dos painéis operacionais (ex: 990 min).',
  },
  {
    label: 'Janelas de operação e fusos horários',
    text: 'recorte respeitando o horário oficial e o fuso local de cada parque (e a janela 10h–19h no BCW), descartando leituras fora do expediente para preservar as médias reais.',
  },
  {
    label: 'Separação por tipo de atração',
    text: 'cálculos de lotação consideram apenas atrações mecânicas, isolando shows, zoológico e encontros com personagens em visualizações próprias.',
  },
  {
    label: 'Detecção de dias fechados e paradas',
    text: 'uso do calendário oficial de operação para não distorcer rankings e gráficos com dias sem funcionamento ou paradas técnicas.',
  },
];

const NEXT_STEPS = [
  'Publicar o microsserviço de previsão (modelo já treinado e validado via backtest) para reativar a previsão de filas futuras.',
  'Rastrear mais parques.',
  'Autenticação de usuários com histórico de parques favoritos.',
  'PWA com notificações push para alertas de pico em tempo real.',
];

const CHANGELOG: ChangelogEntry[] = [
  {
    version: 'v6.0',
    badge: 'Atual',
    items: [
      '🏠 Nova Home — Termômetro dos Parques: página inicial reformulada com destaques em tempo real (mais cheio agora, mais vazio agora e insight histórico aleatório com botão de sorteio), além do Radar de Lotação por região e ranking das maiores filas ao vivo.',
      '⭐ Parques Favoritos e Grade Inteligente: marque qualquer parque ou resort como favorito; os favoritos aparecem primeiro na Home e os espaços restantes são completados automaticamente pelos destaques padrão, mantendo sempre a grade completa de 4 cartões.',
      '🏰 Página Unificada de Resorts: resorts multi-parque (Walt Disney World, Universal Orlando, Disneyland Resort e Disneyland Paris) agora contam com uma Visão Geral consolidada e pílulas compactas no cabeçalho para alternar rapidamente entre o complexo inteiro e cada parque individual.',
      '📈 Sparklines Duplas e Ranking Histórico nos Cartões: cada cartão na Home exibe a curva acumulada do dia comparada ao perfil histórico, variação percentual vs. o normal, índice de lotação (1–10) e posição histórica (#X de N dias abertos).',
      '📅 Escala Relativa de Shows no Calendário: a visualização de sessões de show passou a calibrar a escala de cores e a legenda dinamicamente com base no histórico do próprio parque, destacando melhor a variação em parques com menor volume diário (como o Beto Carrero World).',
      '🧹 Cabeçalho Mais Limpo: remoção da barra duplicada de marca e do menu suspenso redundante de parques dentro do Dashboard, priorizando a navegação global superior.',
      '⏱️ Status de Operação Refinado: correção na exibição de status aberto/fechado para o Beto Carrero World fora da janela operacional (10h–19h), evitando que o parque ficasse preso na última leitura ao vivo do fim do dia.',
      '🦶 Rodapé Global e Créditos de Dados: inclusão de rodapé fixo em todas as páginas com atribuição direta às fontes de dados (Queue-Times.com e ThemeParks.wiki).',
    ],
  },
  {
    version: 'v5.2',
    items: [
      '🗺️ Mapa de Filas na Disneyland Resort: o mapa animado de satélite agora também está disponível para a Disneyland e a Disney California Adventure.',
      '🗂️ Menu de Parques por Resort: o menu lateral agora agrupa os parques por resort, com o Beto Carrero World no topo, seguido da Walt Disney World e da Disneyland Resort, cada um em sua própria seção com separador visual.',
      '⛶ Mapa em Tela Cheia: novo botão para expandir o mapa de filas ocupando todo o navegador, com o horário da animação em destaque e a lista de atrações com as filas atualizando conforme a animação avança — ordenada da maior para a menor fila ou em ordem alfabética (posição fixa), como preferir.',
      '⏱️ Granularidade Independente: o mapa de filas agora tem o seu próprio seletor de intervalo (1h, 30m, 15m, 10m, 5m), separado do heatmap — cada um mantém a sua escolha, inclusive no link compartilhado.',
    ],
  },
  {
    version: 'v5.1',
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
    version: 'v5.0',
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
    version: 'v4.0',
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
    version: 'v3.0',
    items: [
      '🌎 Múltiplos Parques e Resorts: cartões na Home combinam a fila de vários parques do mesmo grupo (Disney, Universal, Six Flags e outros), com tendência e sparkline por grupo.',
      '🔍 Detalhe por Atração: clique em qualquer atração abre um painel com evolução do dia vs. média histórica, quadro de fatos (médias e máximas) e heatmap dos últimos 14 dias.',
      '📈 Indicador de Tendência: seta de alta/baixa/estável (com variação em min/h) por atração e por grupo de parques.',
      '🕒 Recorte por Horário de Funcionamento: séries diárias cortam automaticamente a cauda da madrugada (ex: Extra Magic Hours), refletindo o horário real de operação de cada parque.',
      '🧹 Simplificação: removida a aba "Movimento por Atração", substituída pelo detalhe por atração — mais completo e acessível direto do card.',
    ],
  },
  {
    version: 'v2.1',
    items: [
      '⏳ Aviso de Servidor Acordando: indicador visual enquanto o back-end (free tier) "acorda" de uma hibernação, para o usuário não achar que a aplicação travou.',
      '📅 Calendário de Operação do Parque: dias fechados e horário de funcionamento (10h–19h) passam a valer em "Hoje no Parque", ignorando painéis de atração esquecidos ligados fora desses períodos.',
      '🗺️ Mapa de Filas Animado: visualização geoespacial (satélite) com um círculo por atração que cresce ou encolhe ao longo do dia, com play/pause, controle de velocidade (1x–8x) e navegação manual por horário.',
      '🔬 Granularidade Refinada: heatmap e mapa animado passam a suportar blocos de 5 e 10 minutos, além de 15/30/60.',
    ],
  },
  {
    version: 'v2.0',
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
    version: 'v1.1',
    items: [
      '⚡ Otimização de Performance: migração de agregações para o servidor. Redução de 95% no tráfego de dados.',
      '🌡️ Análise Diária e Heatmap Dinâmico: consulta de datas passadas com intervalo configurável (15m, 30m, 1h).',
      '🚫 Detecção de Paradas Técnicas: transparência em blocos com fila = 0 para evitar distorções.',
      '📱 UX Responsiva: transposição automática de matriz para mobile com nomes no topo do gráfico.',
      '📜 Notas de Versão: inclusão do painel de changelog.',
    ],
  },
  {
    version: 'v1.0',
    items: [
      '🌍 Expansão Global: suporte a parques internacionais com mapeamento de fusos horários.',
      '🔴 Hoje no Parque: aba de tempo real via API com alertas de maiores filas.',
      '📖 Documentação Integrada: tela inicial com contexto histórico e arquitetura técnica.',
    ],
  },
  {
    version: 'v0.1',
    badge: 'MVP',
    items: [
      '🎡 Projeto Piloto exclusivo para o Beto Carrero World.',
      '📊 Gráficos de médias horárias históricas por atração.',
      '📅 Heatmap anual baseado em matrizes estatísticas de espera.',
    ],
  },
];

export function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Cabeçalho */}
      <div className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-wider text-brand-primary font-semibold">
          Sobre o projeto
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-brand-text">
          Buscando padrões na diversão
        </h1>
        <p className="text-base sm:text-lg text-brand-text-muted leading-relaxed">
          O Parkometrics coleta, armazena e analisa continuamente os tempos de fila de parques temáticos ao redor do mundo para transformar dados brutos em planejamento prático de viagem.
        </p>
      </div>

      {/* 3 Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5 space-y-2">
          <h2 className="font-mono font-bold text-brand-text">Coleta Contínua</h2>
          <p className="text-sm text-brand-text-muted">
            Monitoramento automatizado a cada 15 minutos durante toda a janela de operação dos parques.
          </p>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5 space-y-2">
          <h2 className="font-mono font-bold text-brand-text">Histórico &amp; Sazonalidade</h2>
          <p className="text-sm text-brand-text-muted">
            Consolidação diária e horária para identificar os dias da semana e meses mais tranquilos.
          </p>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5 space-y-2">
          <h2 className="font-mono font-bold text-brand-text">Roteiro Inteligente</h2>
          <p className="text-sm text-brand-text-muted">
            Compare atrações lado a lado e saiba em qual horário cada fila costuma cair.
          </p>
        </div>
      </div>

      {/* 01 — Introdução e Contexto Histórico */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          01 — Introdução e Contexto Histórico
        </h2>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4 text-sm sm:text-base text-brand-text-muted leading-relaxed">
          <p>
            Este projeto nasceu em 2023 da necessidade de entender o comportamento das filas e a lotação do Beto Carrero World (BCW). Inicialmente, a abordagem era manual e reativa: os dados eram extraídos do site Thrill-Data por meio de downloads mensais e individuais por atração, analisados em notebooks Jupyter com relatórios estáticos e sem interatividade.
          </p>
          <p>
            Em meados de 2025, o projeto foi completamente reestruturado para um pipeline de dados automatizado, escalável e dinâmico, utilizando infraestrutura em nuvem e ferramentas modernas de Data Engineering. Em 2026, evoluiu para uma aplicação web completa com separação de responsabilidades entre front-end e back-end.
          </p>
          <p>
            Ao longo de 2026, o escopo deixou de ser exclusivo do BCW: a plataforma passou a acompanhar outros parques e resorts ao redor do mundo (Disney, Universal, Six Flags, entre outros), com uma home que combina a fila de vários parques do mesmo grupo em um único cartão, e um nível de detalhe por atração — histórico, tendência e comparação com a média — que antes só existia para o parque piloto.
          </p>
        </div>
      </section>

      {/* 02 — Arquitetura Técnica e Pipeline */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          02 — Arquitetura Técnica e Pipeline
        </h2>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
          <ul className="space-y-3 text-sm sm:text-base text-brand-text-muted leading-relaxed">
            {ARCHITECTURE_ITEMS.map((item) => (
              <li key={item.label} className="flex gap-3">
                <span className="text-brand-primary font-mono shrink-0">→</span>
                <span>
                  <strong className="text-brand-text">{item.label}:</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 — Funcionalidades */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          03 — Funcionalidades
        </h2>
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/50 font-mono text-xs uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="py-3 px-5">Funcionalidade</th>
                  <th className="py-3 px-5">Descrição</th>
                  <th className="py-3 px-5">Lógica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-brand-text-muted">
                {FEATURES.map((f) => (
                  <tr key={f.name} className="align-top">
                    <td className="py-3.5 px-5 font-semibold text-brand-text whitespace-nowrap">
                      {f.name}
                    </td>
                    <td className="py-3.5 px-5">{f.description}</td>
                    <td className="py-3.5 px-5">{f.logic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 04 — Tratamentos de Qualidade */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          04 — Tratamentos de Qualidade dos Dados
        </h2>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
          <ul className="space-y-3 text-sm sm:text-base text-brand-text-muted leading-relaxed">
            {QUALITY_ITEMS.map((item) => (
              <li key={item.label} className="flex gap-3">
                <span className="text-brand-primary font-mono shrink-0">→</span>
                <span>
                  <strong className="text-brand-text">{item.label}:</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 05 — Próximos Passos */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          05 — Ideias no Radar
        </h2>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
          <ul className="space-y-3 text-sm sm:text-base text-brand-text-muted leading-relaxed">
            {NEXT_STEPS.map((step) => (
              <li key={step} className="flex gap-3">
                <span className="text-brand-primary font-mono shrink-0">→</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 06 — Histórico de Versões */}
      <section className="space-y-4">
        <h2 className="font-display text-sm tracking-widest text-brand-primary uppercase">
          06 — Histórico de Versões
        </h2>
        <div className="space-y-4">
          {CHANGELOG.map((entry) => (
            <article
              key={entry.version}
              className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <h3 className="font-mono text-base font-bold text-brand-text">
                  {entry.version}
                </h3>
                {entry.badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider border ${entry.badge === 'Atual'
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                        : 'bg-brand-bg border-brand-border text-brand-muted'
                      }`}
                  >
                    {entry.badge}
                  </span>
                )}
              </div>
              <ul className="space-y-2 text-sm text-brand-text-muted leading-relaxed">
                {entry.items.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="text-brand-muted font-mono shrink-0">–</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}