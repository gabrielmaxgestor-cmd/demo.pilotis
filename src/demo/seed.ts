/**
 * Dados 100% fictícios da demonstração Maxtrix.
 * Empresa, pessoas, valores e documentos são inventados e não representam nenhum cliente real.
 * Todas as datas são relativas ao dia em que a demonstração é aberta.
 */
import { addDaysISO, addMonthsISO, planningTodayISO } from '../domain';
import { gerarParcelas } from '../domain/orcamentos';
import { weekStartingOn } from '../domain/teamPlanning';
import { getStageTemplatesForType } from '../services/pilotisService';
import { serverTimestamp, seedDemoData, type SeedEntry } from './firestore';
import type { ProjectType } from '../types/pilotis';

const UID = 'demo';
const T = planningTodayISO();
const d = (days: number) => addDaysISO(T, days);
const monthDay = (offset: number, day: number) => {
  const base = addMonthsISO(T.slice(0, 8) + '01', offset);
  return base.slice(0, 8) + String(day).padStart(2, '0');
};
const audit = (actor: 'Sócio' | 'Responsável administrativo' = 'Sócio') => ({
  ownerUid: UID, createdBy: actor, updatedBy: actor, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
});

export function buildDemoSeed(): SeedEntry[] {
  const out: SeedEntry[] = [];
  const add = (collection: string, id: string, data: Record<string, unknown>) => out.push([collection + '/' + id, { ...audit(), ...data }]);

  /* ------------------------------------------------------------ empresa */
  out.push(['companySettings/' + UID, {
    ...audit(), id: UID,
    companyName: 'Construtora Alvorada', cnpj: '00.000.000/0001-00',
    fiscalAddress: 'Rua das Palmeiras, 100 · Centro', city: 'Serra Azul · RJ',
    email: 'contato@construtora-exemplo.com.br', phone: '(24) 90000-0000',
    accentColor: '#9A6212', pdfShowLogo: false,
    inssRate: 20, fgtsRate: 8, vacationRate: 11.11, thirteenthRate: 8.33,
    targetMarginPct: 18, cashMinimum: 15000, cashWarningMonths: 2,
    taxParamsEffectiveDate: monthDay(-6, 1), taxParamsSource: 'Parâmetros fictícios da demonstração',
    gettingStarted: { completed: ['company', 'access', 'charges', 'goals', 'import', 'team'], skipped: [], current: 'team', finished: true },
  }]);

  /* ------------------------------------------------------------ clientes */
  const clients: Array<[string, string, string, string, string, number]> = [
    ['cli_helena', 'Helena Carvalho', 'Ativo', 'Indicação', 'Paulo Mendes', 1],
    ['cli_rodrigo', 'Rodrigo Mendes', 'Ativo', 'Indicação', 'Helena Carvalho', 0],
    ['cli_marta', 'Marta Lima', 'Ativo', 'Instagram', '', 0],
    ['cli_pereira', 'Família Pereira', 'Ativo', 'Indicação', 'Rodrigo Mendes', 0],
    ['cli_beatriz', 'Beatriz Nogueira', 'Potencial', 'Google', '', 0],
    ['cli_eduardo', 'Eduardo Tavares', 'Potencial', 'Indicação', 'Marta Lima', 0],
    ['cli_clinica', 'Clínica Vida Plena', 'Potencial', 'Instagram', '', 0],
    ['cli_rafael', 'Rafael Souza', 'Inativo', 'Google', '', 0],
  ];
  clients.forEach(([id, name, status, origin, referredBy, referralsCount], index) => add('clients', id, {
    id, name, status, origin, referredBy, referralsCount, city: 'Serra Azul · RJ',
    phone: '(24) 9' + String(8000 + index * 137).padStart(4, '0') + '-' + String(1000 + index * 211).padStart(4, '0'),
    email: name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '@exemplo.com',
    notes: index === 0 ? 'Prefere contato por WhatsApp no fim da tarde.' : '',
    testimonialStatus: index === 0 ? 'Solicitado' : 'Não solicitado',
  }));

  /* ---------------------------------------------------------- orçamentos */
  interface QuoteSeed {
    id: string; code: string; clientId: string; title: string; type: ProjectType; area: number; months: number;
    total: number; status: string; probability: number; down: number; installments: number; projectId?: string; sign?: string;
    loss?: string; discard?: string; description: string; start?: string;
  }
  const quotes: QuoteSeed[] = [
    { id: 'quo_carvalho', code: 'ORC-001', clientId: 'cli_helena', title: 'Residência Carvalho', type: 'Casa residencial', area: 180, months: 7, total: 520000, status: 'Ganho', probability: 100, down: 15, installments: 18, projectId: 'proj_carvalho', sign: 'Assinado pelas partes', description: 'Construção de casa térrea com 3 suítes, área gourmet e cobertura em telha termoacústica.' },
    { id: 'quo_mendes', code: 'ORC-002', clientId: 'cli_rodrigo', title: 'Reforma Apartamento Mendes', type: 'Reforma', area: 96, months: 3, total: 96000, status: 'Ganho', probability: 100, down: 30, installments: 6, projectId: 'proj_mendes', sign: 'Assinado pelas partes', description: 'Reforma completa: demolição de paredes, instalações novas, revestimentos e pintura.' },
    { id: 'quo_lima', code: 'ORC-003', clientId: 'cli_marta', title: 'Gazebo e Churrasqueira Lima', type: 'Obra satélite', area: 24, months: 1, total: 18500, status: 'Ganho', probability: 100, down: 50, installments: 2, projectId: 'proj_lima', sign: 'Assinado pelo cliente', description: 'Gazebo em alvenaria com churrasqueira e bancada.' },
    { id: 'quo_pereira', code: 'ORC-004', clientId: 'cli_pereira', title: 'Casa Pereira', type: 'Casa residencial', area: 210, months: 8, total: 610000, status: 'Ganho', probability: 100, down: 20, installments: 20, projectId: 'proj_pereira', sign: 'Aguardando assinatura', description: 'Casa de dois pavimentos, 4 quartos, piscina e garagem para 3 carros.', start: d(21) },
    { id: 'quo_nogueira', code: 'ORC-005', clientId: 'cli_beatriz', title: 'Reforma Cozinha e Sala Nogueira', type: 'Reforma', area: 60, months: 2, total: 72000, status: 'Enviado', probability: 50, down: 30, installments: 5, description: 'Integração de cozinha e sala, novo piso e iluminação embutida.' },
    { id: 'quo_tavares', code: 'ORC-006', clientId: 'cli_eduardo', title: 'Casa de Campo Tavares', type: 'Casa residencial', area: 240, months: 9, total: 780000, status: 'Em negociação', probability: 70, down: 20, installments: 24, description: 'Casa de campo com varanda ampla, lareira e edícula.' },
    { id: 'quo_clinica', code: 'ORC-007', clientId: 'cli_clinica', title: 'Reforma Clínica Vida Plena', type: 'Reforma', area: 140, months: 4, total: 245000, status: 'Rascunho', probability: 30, down: 25, installments: 8, description: 'Adequação de consultórios e recepção.' },
    { id: 'quo_souza', code: 'ORC-008', clientId: 'cli_rafael', title: 'Varanda Souza', type: 'Obra satélite', area: 30, months: 1, total: 31000, status: 'Perdido', probability: 0, down: 40, installments: 3, loss: 'Preço', description: 'Ampliação de varanda com cobertura.' },
  ];
  const clientName = (id: string) => clients.find((c) => c[0] === id)![1];
  quotes.forEach((q, index) => {
    const margin = 0.18;
    const cost = Math.round(q.total * (1 - margin));
    const labor = Math.round(cost * 0.58), sub = Math.round(cost * 0.14), equip = Math.round(cost * 0.06);
    const tax = Math.round(q.total * 0.07), bdi = cost - labor - sub - equip;
    add('quotes', q.id, {
      id: q.id, code: q.code, clientId: q.clientId, clientName: clientName(q.clientId), title: q.title, type: q.type,
      city: 'Serra Azul · RJ', areaM2: q.area, estimatedMonths: q.months, validityDays: 30, description: q.description,
      origin: clients.find((c) => c[0] === q.clientId)![3],
      laborCost: labor, subcontractCost: sub, equipmentCost: equip, bdiCost: bdi, taxCost: tax,
      pricingMarginPct: 18, totalValue: q.total, downPaymentPct: q.down, installmentsCount: q.installments,
      promisedStartDate: q.start ?? '', probabilityPct: q.probability, status: q.status,
      closedOn: ['Ganho', 'Perdido'].includes(q.status) ? d(-30 - index * 9) : '',
      discardReason: q.discard ?? '', lossReason: q.loss ?? '', version: 'v1', versionHistory: [],
      contractSignStatus: q.sign ?? 'Não gerado', contractSignedAt: q.sign?.startsWith('Assinado') ? d(-60) : '',
      contractAddenda: [], addendaTotalValue: 0, projectId: q.projectId ?? '',
    });
  });

  /* --------------------------------------------------------------- obras */
  interface ProjectSeed { id: string; quote: QuoteSeed; start: string; stageWeeks: number; status: 'Contratada' | 'Em execução'; delayStage?: string }
  const projects: ProjectSeed[] = [
    // A Residência Carvalho está atrasada: a etapa 3.1 espera o porcelanato que o cliente comprou.
    { id: 'proj_carvalho', quote: quotes[0], start: monthDay(-4, 3), stageWeeks: 14, status: 'Em execução', delayStage: '3.1' },
    { id: 'proj_mendes', quote: quotes[1], start: monthDay(-1, 3), stageWeeks: 4, status: 'Em execução' },
    { id: 'proj_lima', quote: quotes[2], start: d(-7), stageWeeks: 1, status: 'Em execução' },
    { id: 'proj_pereira', quote: quotes[3], start: d(21), stageWeeks: 0, status: 'Contratada' },
  ];
  const popByPhase: Record<string, string> = { '1': 'pop_estrutura', '2': 'pop_eletrica', '3': 'pop_revestimento', '4': 'pop_pintura' };
  const employeesByProject: Record<string, string[]> = {};

  projects.forEach(({ id, quote: q, start: startDate, stageWeeks: elapsedWeeks, status, delayStage }) => {
    const cost = Math.round(q.total * 0.82);
    const labor = Math.round(cost * 0.58), sub = Math.round(cost * 0.14), equip = Math.round(cost * 0.06);
    const planned = status === 'Em execução';
    const template = getStageTemplatesForType(q.type);
    const lastWeek = Math.max(...template.map((s) => s.startWeek + s.durationWeeks));
    const stageIds = template.map((s) => id + '_s' + s.wbsCode.replace('.', '_'));
    const endBaseline = addDaysISO(startDate, lastWeek * 7);
    const realWeeks = Math.max(0, Math.floor((Date.parse(T) - Date.parse(startDate)) / 604800000));
    const delayWeeks = Math.max(0, realWeeks - elapsedWeeks);

    add('projects', id, {
      id, name: q.title, quoteId: q.id, clientId: q.clientId, clientName: clientName(q.clientId), type: q.type,
      contractKind: q.type === 'Obra satélite' ? 'Satélite' : 'Principal',
      planningStatus: planned ? 'Cronograma criado' : 'Aguardando modelo de cronograma',
      ...(planned ? { scheduleRevision: 1, scheduleBaselineVersion: 1, scheduleStageIds: stageIds, workInProgressLimit: 3 } : {}),
      contractValue: q.total, downPaymentPct: q.down, installmentsCount: q.installments, addendaTotalValue: 0,
      budgetedLabor: labor, budgetedSubcontract: sub, budgetedEquipment: equip, budgetedBdi: cost - labor - sub - equip, budgetedTax: Math.round(q.total * 0.07),
      startDate, baselineEndDate: endBaseline, forecastEndDate: addDaysISO(endBaseline, delayWeeks * 7),
      status, contractSigned: Boolean(q.sign?.startsWith('Assinado')), warrantyStartDate: '',
    });

    if (planned) {
      const budget = cost;
      template.forEach((s, index) => {
        const stageId = stageIds[index];
        const progressWeeks = elapsedWeeks - s.startWeek;
        const waiting = s.wbsCode === delayStage;
        const done = !waiting && (s.durationWeeks === 0 ? elapsedWeeks >= s.startWeek : progressWeeks >= s.durationWeeks);
        const running = !done && progressWeeks > 0;
        const progressPct = done ? 100 : running ? Math.min(95, Math.round((progressWeeks / s.durationWeeks) * 100)) : 0;
        const stageStatus = done ? 'Concluída' : waiting ? 'Aguardando material' : running ? 'Em andamento' : 'A fazer';
        add('stages', stageId, {
          id: stageId, projectId: id, wbsCode: s.wbsCode, phase: s.phase, deliverable: s.deliverable ?? '', name: s.name,
          responsible: s.responsible, durationWeeks: s.durationWeeks, startWeek: s.startWeek,
          baselineStartWeek: s.startWeek, baselineDurationWeeks: s.durationWeeks,
          baselineBudgetedCost: Math.round(budget * s.budgetPct), budgetedCost: Math.round(budget * s.budgetPct),
          progressPct: waiting ? Math.max(15, progressPct) : progressPct,
          ...(done ? { completedDate: addDaysISO(startDate, (s.startWeek + s.durationWeeks) * 7) } : {}),
          popId: q.type === 'Casa residencial' ? popByPhase[s.wbsCode[0]] ?? '' : '',
          dependsOn: s.depWbs.map((wbs) => id + '_s' + wbs.replace('.', '_')), isMilestone: Boolean(s.isMilestone), status: stageStatus,
          materialExpectedDate: waiting ? d(6) : '', delayCategory: waiting ? 'Material do cliente' : '',
          delayJustification: waiting ? 'Porcelanato do cliente ainda em transporte.' : '',
          checklistCompleted: done ? ['Conferido pelo sócio'] : [],
        });
      });
      add('baselines', id + '_v1', {
        id: id + '_v1', projectId: id, version: 1, recordedDate: startDate, endDate: endBaseline, justification: 'Linha de base inicial do cronograma.',
        stages: template.map((s, index) => ({ stageId: stageIds[index], startWeek: s.startWeek, durationWeeks: s.durationWeeks, budgetedCost: Math.round(budget * s.budgetPct) })),
      });
      for (let week = 1; week <= elapsedWeeks; week += Math.max(1, Math.floor(elapsedWeeks / 6))) {
        add('scheduleProgress', id + '_r1_' + week, {
          id: id + '_r1_' + week, projectId: id, scheduleRevision: 1, date: addDaysISO(startDate, week * 7),
          progressPct: Math.min(100, Math.round((week / (lastWeek + delayWeeks)) * 100)),
        });
      }
    }

    /* parcelas e recebimentos */
    const parcelas = gerarParcelas(q.total, q.down, q.installments, startDate).filter((p) => p.valor > 0);
    parcelas.forEach((p, index) => {
      const instId = id + '_par_' + p.numero;
      const received = p.vencimento <= d(-1) && status === 'Em execução' && !(id === 'proj_mendes' && p.numero === 1);
      const transactionId = received ? 'trx_' + instId : '';
      const invoiceStatus = received ? 'Emitida' : p.notaFiscal;
      add('parcelas', instId, {
        id: instId, projectId: id, projectName: q.title, quoteId: q.id, clientId: q.clientId, clientName: clientName(q.clientId),
        number: p.numero, label: p.rotulo, dueDate: p.vencimento, amount: p.valor,
        status: received ? 'Recebida' : 'A vencer', invoiceStatus,
        ...(received ? { invoiceDetails: { number: String(1000 + index), issuedDate: p.vencimento, url: '' } } : {}),
        receivedDate: received ? p.vencimento : '', transactionId,
      });
      if (received) {
        add('transactions', transactionId, {
          id: transactionId, date: p.vencimento, dueDate: p.vencimento, description: p.rotulo + ' · ' + q.title,
          entryKind: 'income', category: 'Recebimento de obra', projectId: id, projectName: q.title, amount: p.valor,
          isForecast: false, status: 'Recebido', invoiceStatus: 'Emitida',
          invoiceDetails: { number: String(1000 + index), issuedDate: p.vencimento, url: '' },
          paymentMethod: 'Pix', installmentLabel: p.rotulo, installmentId: instId, quoteId: q.id, debtId: '', source: 'orcamento',
        });
      }
    });

    /* documentos obrigatórios da obra */
    ['Contrato assinado', 'ART/RRT', 'Matrícula CNO'].forEach((title, index) => {
      const ok = planned && index === 0;
      add('complianceItems', id + '_doc_' + index, {
        id: id + '_doc_' + index, kind: 'Documento de obra', title, category: 'Obra', projectId: id, projectName: q.title,
        competence: '', dueDate: '', issuedDate: ok ? startDate : '', fileName: '', mandatory: true,
        status: ok ? 'Válida' : 'Pendente', notes: 'Checklist obrigatório gerado na confirmação do orçamento ' + q.code + '.',
      });
    });
    employeesByProject[id] = [];
  });

  /* ---------------------------------------------------------- financeiro */
  const expenses: Array<[string, string, number, number]> = [
    ['Folha CLT e encargos', 'Mão de obra CLT', 21400, 5],
    ['Autônomos e empreiteiros', 'Autônomos', 9800, 10],
    ['Pró-labore dos sócios', 'Pró-labore', 9000, 5],
    ['Simples Nacional', 'Impostos', 6200, 20],
    ['Aluguel de equipamentos', 'Equipamentos', 3400, 12],
    ['Combustível e transporte', 'Combustível', 1800, 15],
    ['Contabilidade', 'Contabilidade', 750, 8],
    ['Parcela do capital de giro', 'Juros e tarifas', 3650, 9],
  ];
  for (let offset = -5; offset <= 2; offset += 1) {
    expenses.forEach(([description, category, base, day], index) => {
      const date = monthDay(offset, day);
      const future = date > T;
      const wobble = 1 + (((offset + 7) * (index + 3)) % 7 - 3) / 100;
      const id = 'exp_' + (offset + 5) + '_' + index;
      add('transactions', id, {
        id, date, dueDate: date, description, entryKind: 'expense', category, projectId: '', projectName: '', amount: Math.round(base * wobble),
        isForecast: future, status: future ? 'A vencer' : 'Pago', invoiceStatus: 'Não se aplica',
        paymentMethod: category === 'Mão de obra CLT' ? 'Transferência' : 'Pix', installmentLabel: '', quoteId: '', debtId: index === 7 ? 'debt_giro' : '',
        source: 'manual',
      });
    });
  }

  const debts: Array<[string, string, string, number, number, number, number, string, string]> = [
    ['debt_giro', 'Banco Horizonte · capital de giro', 'Empréstimo bancário', 38000, 3650, 12, 9, 'Em dia', 'Contratado para equilibrar o intervalo entre parcelas e folha.'],
    ['debt_cheque', 'Banco Horizonte · conta garantida', 'Conta garantida', 9500, 380, 0, 4, 'Em uso', 'Limite usado nos meses de folha mais alta.'],
    ['debt_inss', 'Parcelamento de encargos', 'Encargos trabalhistas', 14200, 1420, 10, 16, 'Em dia', 'Parcelamento regular, certidão positiva com efeitos de negativa.'],
  ];
  debts.forEach(([id, creditor, debtType, principalBalance, monthlyCost, remainingInstallments, due, status, notes]) => add('debts', id, {
    id, creditor, debtType, principalBalance, monthlyCost, remainingInstallments, nextDueDate: d(due), status, notes,
  }));

  /* -------------------------------------------------------------- equipe */
  const people: Array<[string, string, string, string, number, string, number, number, number]> = [
    ['emp_01', 'Marcos Andrade', 'Sócio · engenharia e obra', 'Sócio', 0, 'proj_carvalho', 120, 90, 150],
    ['emp_02', 'Sérgio Batista', 'Sócio · administração e obra', 'Sócio', 0, 'proj_carvalho', 200, 110, 70],
    ['emp_03', 'Antônio Ribeiro', 'Mestre de obras', 'CLT', 5200, 'proj_carvalho', 140, 12, 95],
    ['emp_04', 'José Ferreira', 'Pedreiro', 'CLT', 3400, 'proj_carvalho', 80, 140, 130],
    ['emp_05', 'Carlos Moreira', 'Pedreiro', 'CLT', 3400, 'proj_carvalho', 8, 60, 45],
    ['emp_06', 'Paulo Henrique', 'Ajudante', 'CLT', 2300, 'proj_carvalho', 160, 100, 100],
    ['emp_07', 'Diego Santana', 'Ajudante', 'CLT', 2300, 'proj_mendes', 55, 75, 190],
    ['emp_08', 'Luís Cardoso', 'Ladrilheiro', 'CLT', 3900, 'proj_mendes', 90, 120, 120],
    ['emp_09', 'Rogério Pinto', 'Eletricista', 'Autônomo', 4200, 'proj_mendes', 180, 40, 90],
    ['emp_10', 'Fábio Teixeira', 'Pintor', 'Autônomo', 3600, 'proj_mendes', 100, 170, 170],
    ['emp_11', 'Wesley Costa', 'Pedreiro', 'Diarista', 2800, 'proj_lima', 130, 85, 85],
    ['emp_12', 'André Gomes', 'Ajudante', 'Diarista', 2000, 'proj_lima', 150, 150, 60],
  ];
  const projectName = (id: string) => projects.find((p) => p.id === id)!.quote.title;
  people.forEach(([id, name, role, employmentType, baseSalary, projectId, aso, nr18, nr35], index) => {
    employeesByProject[projectId]?.push(id);
    add('employees', id, {
      id, name, role, employmentType, baseSalary, paymentFrequency: 'monthly', paymentMethod: employmentType === 'CLT' ? 'Transferência' : 'Pix',
      startDate: d(-(300 + index * 70)), currentProjectId: projectId, currentProjectName: projectName(projectId),
      asoExpiry: id === 'emp_07' ? d(-5) : d(aso), nr18Expiry: d(nr18), nr35Expiry: d(nr35),
      epiStatus: index === 4 ? 'A repor' : 'Em dia', onboardingStatus: 'Concluída', onboardingStart: d(-(300 + index * 70)),
      vacationPeriod: '', vacationScheduled: '', occurrencesNote: '',
    });
  });
  const thisWeek = weekStartingOn(T);
  for (let week = 0; week < 4; week += 1) {
    const weekStart = addDaysISO(thisWeek, week * 7);
    people.forEach(([id, name, , , , projectId]) => {
      const vacation = id === 'emp_06' && week === 2;
      add('allocations', 'alloc-' + id + '-' + weekStart, {
        id: 'alloc-' + id + '-' + weekStart, employeeId: id, employeeName: name,
        projectId: vacation ? '' : projectId, projectName: vacation ? '' : projectName(projectId), weekStart, status: vacation ? 'Férias' : 'Obra',
      });
    });
  }

  /* ---------------------------------------------------------------- POPs */
  const pops: Array<[string, string, string, string, string[], string[]]> = [
    ['pop_estrutura', 'Concretagem de laje', 'Estrutura', '1 · Fundação, estrutura e cobertura',
      ['Conferir forma, armação e escoramento antes de liberar', 'Molhar as formas e posicionar espaçadores', 'Receber o concreto e conferir o slump', 'Lançar, adensar com vibrador e nivelar', 'Fazer a cura úmida por 7 dias'],
      ['Superfície nivelada e sem falhas', 'Cobrimento da armação respeitado', 'Cura registrada no diário de obra']],
    ['pop_eletrica', 'Instalação elétrica residencial', 'Instalações elétricas', '2 · Instalações',
      ['Marcar pontos conforme projeto', 'Passar eletrodutos e caixas', 'Enfiar fios por circuito', 'Testar continuidade e isolamento', 'Identificar o quadro de distribuição'],
      ['Circuitos identificados no quadro', 'Teste de isolamento aprovado', 'Pontos conforme projeto']],
    ['pop_revestimento', 'Assentamento de revestimento cerâmico', 'Revestimentos', '3 · Revestimentos',
      ['Conferir nível e limpeza do contrapiso', 'Preparar argamassa conforme fabricante', 'Aplicar com desempenadeira dentada e assentar', 'Respeitar juntas e alinhamento', 'Rejuntar após o tempo de cura'],
      ['Peças sem ocos (teste de percussão)', 'Juntas uniformes', 'Caimento correto em áreas molhadas']],
    ['pop_pintura', 'Pintura interna', 'Pintura', '4 · Pintura e acabamentos',
      ['Proteger pisos e esquadrias', 'Lixar e aplicar massa corrida', 'Aplicar selador', 'Aplicar duas demãos de tinta', 'Retirar proteções e limpar'],
      ['Cor e acabamento uniformes', 'Sem respingos em esquadrias', 'Vistoria com o cliente concluída']],
  ];
  pops.forEach(([id, title, serviceType, linkedStagePhase, steps, acceptanceCriteria]) => {
    const content = {
      title, serviceType, linkedStagePhase, objective: 'Padronizar a execução de ' + title.toLowerCase() + ' para manter a qualidade em todas as obras.',
      materialsAndEpi: 'Materiais conforme projeto · capacete, luvas, óculos e botina.', steps, acceptanceCriteria, usedInOnboarding: true,
      tools: 'Ferramentas manuais e elétricas do serviço', protectiveEquipment: 'Capacete, luvas, óculos e botina',
    };
    add('pops', id, { id, ...content, version: '1.0', status: 'Vigente', revision: 1, publicationNumber: 1, approvedBy: 'Sócio', publishedOn: d(-120), changeSummary: 'Publicação inicial.', draft: null });
    add('popVersions', id + '_v1', { id: id + '_v1', popId: id, ...content, version: '1.0', publicationNumber: 1, approvedBy: 'Sócio', publishedOn: d(-120), changeSummary: 'Publicação inicial.' });
  });

  /* --------------------------------------------------------- conformidade */
  const compliance: Array<[string, string, string, string, string, string, string]> = [
    ['cmp_cnd', 'Certidão', 'Certidão negativa federal (CND)', 'Regularidade fiscal', d(48), 'Válida', ''],
    ['cmp_fgts', 'Certidão', 'Certificado de regularidade do FGTS', 'Regularidade trabalhista', d(11), 'Vence em breve', ''],
    ['cmp_cndt', 'Certidão', 'Certidão negativa trabalhista (CNDT)', 'Regularidade trabalhista', d(-4), 'Em atraso', ''],
    ['cmp_simples', 'Obrigação', 'Simples Nacional · DAS do mês', 'Fiscal', d(15), 'Pendente', monthDay(0, 1).slice(0, 7)],
    ['cmp_fgts_guia', 'Obrigação', 'FGTS · guia mensal', 'Trabalhista', d(6), 'Pendente', monthDay(0, 1).slice(0, 7)],
    ['cmp_esocial', 'Obrigação', 'eSocial · folha do mês', 'Trabalhista', d(-20), 'Em dia', monthDay(-1, 1).slice(0, 7)],
    ['cmp_dctf', 'Obrigação', 'DCTFWeb', 'Fiscal', d(-18), 'Em dia', monthDay(-1, 1).slice(0, 7)],
    ['cmp_crea', 'Certidão', 'Registro da empresa no CREA', 'Qualificação técnica', d(140), 'Válida', ''],
  ];
  compliance.forEach(([id, kind, title, category, dueDate, status, competence]) => add('complianceItems', id, {
    id, kind, title, category, projectId: '', projectName: '', competence, dueDate, issuedDate: status === 'Em dia' ? d(-22) : '', fileName: '', mandatory: true, status, notes: '',
  }));
  add('tenders', 'tender_escola', {
    id: 'tender_escola', agency: 'Prefeitura de Serra Azul', objectTitle: 'Reforma da Escola Municipal Santos Dumont', openingDate: d(25), openingTime: '10:00',
    estimatedValue: 480000, status: 'Em preparo', notes: 'Reunir certidões e atestado de capacidade técnica.',
  });
  add('tenders', 'tender_camara', {
    id: 'tender_camara', agency: 'Câmara Municipal', objectTitle: 'Reforma da fachada do prédio administrativo', openingDate: d(52),
    estimatedValue: 210000, status: 'Acompanhando', notes: '',
  });

  /* ------------------------------------------------- diário, riscos e materiais */
  const logs: Array<[number, string, number, string, string]> = [
    [-1, 'Sol', 9, 'Reboco externo da fachada leste; assentamento de revestimento no banho da suíte 1.', ''],
    [-2, 'Chuva fraca', 8, 'Preparação de contrapiso da área gourmet; limpeza geral.', 'Chuva fraca às 15h, serviço externo pausado por 1 hora.'],
    [-3, 'Sol', 9, 'Assentamento de revestimento interno na sala e corredor.', ''],
  ];
  logs.forEach(([offset, weather, present, activities, occurrences], index) => add('dailyLogs', 'log_' + index, {
    id: 'log_' + index, projectId: 'proj_carvalho', date: d(offset), presentCount: present, weather, activities, occurrences, photoNotes: [],
    presentTeam: 'Equipe de obra',
  }));
  add('projectRisks', 'risk_chuva', { id: 'risk_chuva', projectId: 'proj_carvalho', stageId: 'proj_carvalho_s3_2', category: 'Chuva', description: 'Previsão de chuvas fortes na próxima semana pode atrasar o revestimento externo.', impact: 'Médio', status: 'Monitorado' });
  add('projectRisks', 'risk_material', { id: 'risk_material', projectId: 'proj_carvalho', stageId: 'proj_carvalho_s3_1', category: 'Material do cliente', description: 'Porcelanato do cliente ainda em transporte.', impact: 'Alto', status: 'Aberto' });
  add('customerMaterials', 'mat_porcelanato', {
    id: 'mat_porcelanato', projectId: 'proj_carvalho', auditId: '', stageId: 'proj_carvalho_s3_1', description: 'Porcelanato 80x80 · áreas internas', quantity: 160, unit: 'm²',
    leadDays: 20, promisedDate: d(6), deliveredDate: '', status: 'Em transporte', clientContact: 'Helena Carvalho', notes: 'Entrega prometida pelo fornecedor.',
  });
  add('customerMaterials', 'mat_argamassa', {
    id: 'mat_argamassa', projectId: 'proj_carvalho', auditId: '', stageId: 'proj_carvalho_s3_1', description: 'Argamassa AC-III', quantity: 90, unit: 'sacos',
    leadDays: 5, promisedDate: d(4), deliveredDate: '', status: 'A comprar', clientContact: 'Helena Carvalho', notes: '',
  });

  /* ---------------------------------------------------------- auditoria */
  ['Orçamento ORC-004 confirmado: obra Casa Pereira contratada', 'Recebimento registrado · Residência Carvalho', 'POP "Pintura interna" publicado na versão 1.0'].forEach((summary, index) => {
    add('auditLogs', 'aud_' + index, { id: 'aud_' + index, registeredBy: 'Sócio', action: index === 2 ? 'Criação' : 'Atualização', entityType: 'demo', summary, beforeValue: '', afterValue: summary });
  });

  return out;
}

export function loadDemoSeed() {
  seedDemoData(buildDemoSeed());
}
