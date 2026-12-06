export interface TourStep {
  id: string;
  module: string;
  path: string;
  params?: Record<string, string>;
  title: string;
  pain: string;
  solution: string;
  tryIt: string;
}

/** Roteiro do tour guiado: cada módulo explica a dor que resolve e como resolve. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: 'hoje', module: 'Hoje', path: '/hoje',
    title: 'Comece o dia sabendo o que importa',
    pain: 'O dono abre o dia sem saber o que venceu, o que atrasou e o que precisa de atenção. Tudo está na cabeça, em papéis ou perdido em conversas de WhatsApp.',
    solution: 'Uma lista única, ordenada por urgência: parcelas em atraso, capacitações vencidas, documentos e obrigações, cada uma com o botão que leva direto à solução.',
    tryIt: 'Clique em “Abrir recebimento” em uma parcela em atraso.',
  },
  {
    id: 'dashboard', module: 'Dashboard', path: '/dashboard',
    title: 'Enxergue o negócio inteiro numa tela',
    pain: 'Sem números confiáveis, ninguém sabe se o mês fechou no lucro ou no prejuízo, nem quanto vai entrar nos próximos meses.',
    solution: 'Indicadores de caixa, receita, despesas, margem e carteira de obras, calculados automaticamente a partir dos registros do próprio sistema.',
    tryIt: 'Passe pelos cartões e abra qualquer obra pelo painel.',
  },
  {
    id: 'financeiro', module: 'Financeiro', path: '/financeiro', params: { 'financial.aba': 'A receber' },
    title: 'Caixa previsível, sem surpresa',
    pain: 'Planilhas parciais, empréstimo lançado como faturamento, receita sem nota fiscal e falta de caixa descoberta só quando o dinheiro já acabou.',
    solution: 'Contas a receber por obra, lançamentos, dívidas, previsão de caixa, conciliação de extrato e resultado (DRE) por obra, tudo conectado.',
    tryIt: 'Explore as abas e registre um novo lançamento para ver os totais mudarem.',
  },
  {
    id: 'clientes', module: 'Clientes e Orçamentos', path: '/clientes', params: { 'clients.aba': 'Funil' },
    title: 'Da proposta ao contrato, sem retrabalho',
    pain: 'Propostas se perdem em conversas, ninguém sabe a margem de cada orçamento e o contrato é refeito à mão a cada obra.',
    solution: 'Funil de propostas, orçamento com custo e margem, contrato em PDF. Ao confirmar um orçamento, o sistema cria a obra, as parcelas e o checklist de documentos sozinho.',
    tryIt: 'Abra um orçamento “Em negociação” e veja o funil ponderado.',
  },
  {
    id: 'obras', module: 'Planejamento de Obras', path: '/obras', params: { 'planning.obra': 'proj_carvalho' },
    title: 'A obra planejada, não improvisada',
    pain: 'O cronograma mora na cabeça do mestre de obras. Os atrasos aparecem tarde e ninguém registra o motivo.',
    solution: 'Cronograma por etapas em quadro Kanban e linha do tempo, previsão de término, materiais do cliente, diário de obra e riscos. Cada atraso tem causa registrada.',
    tryIt: 'Procure a etapa “Aguardando material” e veja o risco ligado a ela.',
  },
  {
    id: 'equipe', module: 'Equipe', path: '/equipe',
    title: 'Custo real e segurança da equipe',
    pain: 'A folha pesa mais da metade das despesas, mas ninguém sabe o custo real por obra, quem está onde nem quais certificados vencem.',
    solution: 'Cadastro com encargos, alocação semanal por obra, validade de ASO e NRs com alerta antecipado e folha enviada ao Financeiro automaticamente.',
    tryIt: 'Veja a alocação das próximas semanas e as validades próximas do vencimento.',
  },
  {
    id: 'pops', module: 'POPs', path: '/pops',
    title: 'O jeito certo de fazer, registrado',
    pain: 'O padrão de execução vive na cabeça de poucas pessoas. O novo colaborador aprende de ouvido e a qualidade muda de obra para obra.',
    solution: 'Procedimentos operacionais versionados, ligados às etapas das obras e à integração de novos colaboradores, com exportação em PDF personalizado.',
    tryIt: 'Abra um POP e veja os critérios de aceite de cada serviço.',
  },
  {
    id: 'conformidade', module: 'Conformidade', path: '/conformidade',
    title: 'Em dia com o que a lei exige',
    pain: 'Certidões e obrigações vencem sem aviso. O risco é multa, passivo e perder a chance de participar de licitações.',
    solution: 'Calendário de obrigações e certidões com alerta de vencimento, documentos por obra e acompanhamento de licitações.',
    tryIt: 'Observe as certidões vencendo e o acompanhamento de licitações.',
  },
  {
    id: 'ia', module: 'IA Operacional', path: '/ia-operacional',
    title: 'Pergunte em português, com fontes',
    pain: 'Para responder “quanto entra e sai nos próximos meses?”, alguém precisa abrir várias planilhas e conferir tudo à mão.',
    solution: 'Você pergunta em linguagem natural e a IA responde só com dados do sistema, mostrando as fontes de cada número. Sem inventar nada.',
    tryIt: 'Clique em uma pergunta sugerida e abra as fontes consultadas.',
  },
];
