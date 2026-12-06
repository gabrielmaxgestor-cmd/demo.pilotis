import { buildDemoSeed } from '../src/demo/seed';
import { seedDemoData, listDemoDocuments, resetDemoData } from '../src/demo/firestore';
import { confirmQuoteAndGenerateProject, markInstallmentReceived, recordFinancialTransaction, createRecord, deleteRecord, closeProject } from '../src/services/pilotisService';
import { planningTodayISO } from '../src/domain';

const count = (c: string) => listDemoDocuments(c).length;
async function main() {
  seedDemoData(buildDemoSeed());
  console.log('seed ok:', ['clients','quotes','projects','stages','parcelas','transactions','employees','pops','complianceItems'].map((c) => c + '=' + count(c)).join(' '));
  const before = { projects: count('projects'), parcelas: count('parcelas'), compliance: count('complianceItems') };
  const result = await confirmQuoteAndGenerateProject({ uid: 'demo', actor: 'Sócio', quoteId: 'quo_nogueira', totalValue: 72000, downPaymentPct: 30, installmentsCount: 5, startDate: '2027-02-01' });
  console.log('confirm ->', result, 'projects', before.projects, '→', count('projects'), 'parcelas', before.parcelas, '→', count('parcelas'), 'compliance', before.compliance, '→', count('complianceItems'));
  const quote = listDemoDocuments('quotes').find((q) => q.id === 'quo_nogueira')!.data()!;
  console.log('quote status:', quote.status, 'projectId set:', Boolean(quote.projectId));
  const open = listDemoDocuments('parcelas').find((p) => p.data()!.projectId === result.projectId && p.data()!.status === 'A vencer')!;
  await markInstallmentReceived('demo', 'Sócio', { id: open.id, ...open.data() } as never, planningTodayISO(), 'Pix' as never);
  console.log('received ->', listDemoDocuments('parcelas').find((p) => p.id === open.id)!.data()!.status, 'transactions', count('transactions'));
  const id = await createRecord('clients', 'demo', 'Sócio', { name: 'Novo Cliente', status: 'Potencial', origin: 'Teste', referralsCount: 0, city: '', phone: '', email: '', notes: '', testimonialStatus: '' }, 'Cliente teste');
  await deleteRecord('clients', id, 'demo', 'Sócio', 'Cliente teste');
  console.log('create/delete ok; clients =', count('clients'));
  resetDemoData();
  console.log('reset ok; projects =', count('projects'));
}
main().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
