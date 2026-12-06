/**
 * "Servidor" simulado da demonstração. Intercepta as chamadas /api/* do navegador e responde
 * com dados calculados a partir dos registros fictícios em memória. Nada sai da aba.
 */
import { classifyAiQuestionTopics, readAiFacts, renderAiAnswer, suggestedActions, WEEKLY_QUESTION, type AiMode, type AiTurn } from '../domain/aiContext';
import { planningTodayISO } from '../domain';
import { weekStartingOn } from '../domain/teamPlanning';
import type { PilotisDataState } from '../types/pilotis';
import { deleteDemoDocument, listDemoDocuments, onDemoReset } from './firestore';

const COLLECTIONS: Array<[string, keyof Omit<PilotisDataState, 'settings'>]> = [
  ['clients', 'clients'], ['quotes', 'quotes'], ['projects', 'projects'], ['parcelas', 'installments'], ['stages', 'stages'],
  ['customerMaterials', 'customerMaterials'], ['projectRisks', 'projectRisks'], ['baselines', 'baselines'], ['scheduleProgress', 'scheduleProgress'],
  ['dailyLogs', 'dailyLogs'], ['transactions', 'transactions'], ['debts', 'debts'], ['employees', 'employees'], ['allocations', 'allocations'],
  ['pops', 'pops'], ['popVersions', 'popVersions'], ['complianceItems', 'complianceItems'], ['tenders', 'tenders'], ['warrantyCalls', 'warrantyCalls'],
  ['projectClosures', 'projectClosures'], ['projectFollowUps', 'projectFollowUps'], ['auditLogs', 'auditLogs'],
];

function readState(): PilotisDataState {
  const state: Record<string, unknown> = { settings: null };
  for (const [collection, key] of COLLECTIONS) {
    state[key] = listDemoDocuments(collection).map((row) => ({ id: row.id, ...row.data() }));
  }
  const settings = listDemoDocuments('companySettings')[0];
  state.settings = settings ? { id: settings.id, ...settings.data() } : null;
  return state as unknown as PilotisDataState;
}

let turns: AiTurn[] = [];
onDemoReset(() => { turns = []; });

function answer(question: string, mode: AiMode, weekly: boolean, previous: AiTurn | undefined, requestId: string, actor: AiTurn['createdBy']): AiTurn {
  const today = planningTodayISO();
  const previousQuestion = previous && !previous.weekly ? previous.question : '';
  const topics = classifyAiQuestionTopics(question, weekly, previousQuestion);
  const facts = readAiFacts(readState(), question, today, topics, previousQuestion, mode);
  const selection = { factIds: facts.map((fact) => fact.id), suggestionIds: mode === 'Consultor' ? suggestedActions(facts) : [] };
  return {
    id: requestId,
    conversationId: previous && !previous.weekly ? previous.conversationId : requestId,
    mode, question, weekly, week: weekStartingOn(today),
    answer: renderAiAnswer(selection, facts, mode, question, weekly, topics),
    createdAt: new Date().toISOString(), createdBy: actor,
  };
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const unavailable = (what: string) => json({ error: what + ' não está ativo na demonstração. Na versão real do sistema, esta função funciona normalmente.' }, 503);

async function handle(path: string, method: string, body: Record<string, unknown>): Promise<Response> {
  if (path === '/api/incidents') return new Response(null, { status: 204 });
  if (path === '/api/ai/chat') {
    if (method === 'GET') {
      if (!turns.length) turns = [answer(WEEKLY_QUESTION, 'Analista', true, undefined, crypto.randomUUID(), 'Sistema')];
      return json({ turns });
    }
    const previous = turns.find((turn) => turn.id === body.previousTurnId);
    const turn = answer(String(body.question ?? ''), (body.mode as AiMode) ?? 'Analista', Boolean(body.isWeeklySummary), previous,
      String(body.requestId || crypto.randomUUID()), (body.registeredBy as AiTurn['createdBy']) ?? 'Sócio');
    turns = [...turns.filter((row) => row.id !== turn.id), turn];
    return json({ turn });
  }
  if (path === '/api/records/delete') {
    deleteDemoDocument(String(body.entity) + '/' + String(body.id));
    return json({ ok: true });
  }
  if (path.startsWith('/api/pncp')) return unavailable('A busca de licitações no PNCP');
  if (path.startsWith('/api/work-reports')) return unavailable('O relatório de acompanhamento em PDF para o cliente');
  if (path.startsWith('/api/compliance-attachments')) return unavailable('O armazenamento de documentos anexados');
  if (path.startsWith('/api/notifications')) return unavailable('O aviso no celular');
  return json({ error: 'Recurso indisponível na demonstração.' }, 404);
}

export function installDemoApi() {
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')) return original(input, init);
    let body: Record<string, unknown> = {};
    try { body = init?.body ? JSON.parse(String(init.body)) : {}; } catch { body = {}; }
    await new Promise((resolve) => setTimeout(resolve, 350));
    return handle(url.pathname, (init?.method ?? 'GET').toUpperCase(), body);
  };
}
