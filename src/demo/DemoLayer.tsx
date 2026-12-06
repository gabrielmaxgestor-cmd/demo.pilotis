import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Compass, Play, RotateCcw, X } from 'lucide-react';
import { updateViewUrl } from '../hooks/useViewUrl';
import { MAXTRIX_CONTACT_URL } from './config';
import { resetDemoData } from './firestore';
import symbol from './maxtrix-symbol.png';
import logo from './maxtrix-logo.png';
import { TOUR_STEPS, type TourStep } from './tourSteps';

const GREEN = '#00FF66';
const GRAPHITE = '#0D1117';
const BAR_HEIGHT = 48;
const display: CSSProperties = { fontFamily: "'Space Grotesk', Inter, system-ui, sans-serif" };
const cta: CSSProperties = { background: GREEN, color: GRAPHITE };

function goTo(step: Pick<TourStep, 'path' | 'params'>) {
  const keys = ['financial.aba', 'clients.aba', 'planning.obra', 'team.aba', 'compliance.aba', 'registro'];
  const values: Record<string, string | undefined> = Object.fromEntries(keys.map((key) => [key, undefined]));
  Object.assign(values, step.params ?? {});
  updateViewUrl(values, { path: step.path, push: true });
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function ContactLink({ className, children }: { className: string; children: ReactNode }) {
  return <a href={MAXTRIX_CONTACT_URL} target="_blank" rel="noreferrer" style={cta} className={className}>{children}</a>;
}

function TopBar({ onTour, onReset }: { onTour: () => void; onReset: () => void }) {
  const ghost = 'items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#00FF66]';
  return (
    <div role="region" aria-label="Demonstração Maxtrix" style={{ height: BAR_HEIGHT, background: GRAPHITE, borderBottom: '1px solid #00FF6633' }}
      className="no-print fixed inset-x-0 top-0 z-[60] flex items-center justify-between gap-3 px-3 text-white sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <img src={symbol} alt="" className="h-5 w-auto shrink-0" />
        <span style={display} className="hidden text-[13px] font-bold tracking-[0.22em] sm:inline">MAXTRIX</span>
        <span className="hidden h-4 w-px bg-white/20 sm:block" />
        <span className="truncate text-xs text-white/75">
          <strong className="font-semibold" style={{ color: GREEN }}>Demonstração interativa</strong>
          <span className="hidden md:inline"> · dados fictícios, nada é salvo</span>
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" onClick={onTour} className={ghost + ' inline-flex'}>
          <Compass className="h-3.5 w-3.5" aria-hidden="true" /><span className="hidden sm:inline">Tour guiado</span><span className="sm:hidden">Tour</span>
        </button>
        <button type="button" onClick={onReset} className={ghost + ' hidden md:inline-flex'}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Restaurar dados
        </button>
        <ContactLink className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold focus-visible:ring-2 focus-visible:ring-white">
          <span className="hidden sm:inline">Quero um sistema assim</span><span className="sm:hidden">Contato</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </ContactLink>
      </div>
    </div>
  );
}

function Welcome({ onStart, onExplore }: { onStart: () => void; onExplore: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="demo-welcome-title">
      <div className="relative w-full max-w-[520px] overflow-hidden rounded-2xl border text-white shadow-2xl" style={{ background: GRAPHITE, borderColor: '#00FF6644' }}>
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rotate-45 opacity-25" style={{ background: 'linear-gradient(135deg, #00FF66, transparent 70%)' }} />
        <div className="relative p-6 sm:p-8">
          <img src={logo} alt="Maxtrix · Soluções digitais para negócios" className="mb-6 h-14 w-auto" />
          <h2 id="demo-welcome-title" style={display} className="text-[26px] font-bold leading-tight sm:text-3xl">
            Veja como um sistema <span style={{ color: GREEN }}>sob medida</span> resolve problemas reais de negócio.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/75">
            Esta é uma demonstração de um sistema de gestão que a Maxtrix constrói para empresas. Os dados são fictícios e você pode mexer à vontade: nada é salvo.
          </p>
          <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={onStart} style={cta} className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold focus-visible:ring-2 focus-visible:ring-white">
              <Play className="h-4 w-4" aria-hidden="true" />Começar o tour guiado
            </button>
            <button type="button" onClick={onExplore} className="rounded-lg border border-white/25 px-4 py-3 text-sm font-semibold hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#00FF66]">
              Prefiro explorar sozinho
            </button>
          </div>
          <p className="mt-4 text-xs text-white/50">O tour leva cerca de 3 minutos e passa por todos os módulos.</p>
        </div>
      </div>
    </div>
  );
}

function Tag({ children, color }: { children: ReactNode; color: string }) {
  return <span style={{ color, borderColor: color + '55' }} className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]">{children}</span>;
}

function TourCard({ index, onIndex, onClose }: { index: number; onIndex: (next: number) => void; onClose: () => void }) {
  const [minimized, setMinimized] = useState(false);
  const total = TOUR_STEPS.length;
  const step = TOUR_STEPS[Math.min(index, total - 1)];

  useEffect(() => { setMinimized(false); }, [index]);

  const shell = 'no-print fixed z-[65] overflow-hidden rounded-2xl border text-white shadow-2xl bottom-[76px] left-3 right-3 md:bottom-5 md:left-auto md:right-5 md:w-[400px]';
  const style: CSSProperties = { background: GRAPHITE, borderColor: '#00FF6644' };

  if (minimized) {
    return (
      <button type="button" onClick={() => setMinimized(false)} style={{ ...style, ...display }}
        className="no-print fixed bottom-[76px] right-3 z-[65] inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold text-white shadow-2xl md:bottom-5 md:right-5">
        <Compass className="h-4 w-4" style={{ color: GREEN }} aria-hidden="true" />Tour · {Math.min(index + 1, total)}/{total}
      </button>
    );
  }

  if (index >= total) {
    return (
      <aside className={shell} style={style} aria-label="Fim do tour">
        <div className="p-5">
          <img src={logo} alt="Maxtrix" className="mb-4 h-10 w-auto" />
          <h3 style={display} className="text-xl font-bold leading-snug">Tudo conectado, <span style={{ color: GREEN }}>sob medida</span> para o negócio.</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/75">
            O orçamento vira obra, a obra gera parcelas, a equipe vira custo e o custo aparece no resultado. Este sistema é um exemplo: o seu é desenhado a partir do problema da sua empresa.
          </p>
          <div className="mt-5 grid gap-2">
            <ContactLink className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold focus-visible:ring-2 focus-visible:ring-white">
              Quero um sistema assim<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ContactLink>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => onIndex(0)} className="rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold hover:bg-white/10">Rever o tour</button>
              <button type="button" onClick={onClose} className="rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold hover:bg-white/10">Explorar sozinho</button>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className={shell} style={style} aria-label={'Tour guiado, passo ' + (index + 1) + ' de ' + total}>
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5" style={{ borderColor: '#ffffff1a' }}>
        <div className="flex items-center gap-2 text-xs text-white/70">
          <Compass className="h-3.5 w-3.5" style={{ color: GREEN }} aria-hidden="true" />
          <span style={display} className="font-bold tracking-wide text-white">{step.module}</span>
          <span>· {index + 1} de {total}</span>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMinimized(true)} className="rounded-md px-2 py-1 text-xs font-semibold text-white/70 hover:bg-white/10" aria-label="Minimizar o tour para explorar a tela">Explorar</button>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-white/70 hover:bg-white/10" aria-label="Encerrar o tour"><X className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="max-h-[56vh] overflow-y-auto p-4 md:max-h-[62vh]">
        <h3 style={display} className="text-lg font-bold leading-snug">{step.title}</h3>
        <section className="mt-3">
          <Tag color="#FF8A5B">A dor</Tag>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">{step.pain}</p>
        </section>
        <section className="mt-3">
          <Tag color={GREEN}>Como o sistema resolve</Tag>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">{step.solution}</p>
        </section>
        <p className="mt-3 rounded-lg px-3 py-2 text-[12.5px] leading-snug" style={{ background: '#E0FAFA14', color: '#E0FAFA' }}>
          <strong>Experimente:</strong> {step.tryIt}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t px-4 py-3" style={{ borderColor: '#ffffff1a' }}>
        <div className="flex gap-1" aria-hidden="true">
          {TOUR_STEPS.map((item, dot) => <span key={item.id} className="h-1.5 rounded-full transition-all" style={{ width: dot === index ? 18 : 6, background: dot <= index ? GREEN : '#ffffff33' }} />)}
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={index === 0} onClick={() => onIndex(index - 1)} className="inline-flex items-center gap-1 rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />Voltar
          </button>
          <button type="button" onClick={() => onIndex(index + 1)} style={cta} className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-white">
            {index === total - 1 ? 'Concluir' : 'Próximo'}<ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export function DemoLayer() {
  const [welcome, setWelcome] = useState(() => {
    try { return !sessionStorage.getItem('maxtrix-demo-welcomed'); } catch { return true; }
  });
  const [tourIndex, setTourIndex] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.paddingTop = BAR_HEIGHT + 'px';
    return () => { document.body.style.paddingTop = ''; };
  }, []);

  const dismissWelcome = useCallback(() => {
    setWelcome(false);
    try { sessionStorage.setItem('maxtrix-demo-welcomed', '1'); } catch { /* sem armazenamento: tudo bem */ }
  }, []);

  const openStep = useCallback((index: number) => {
    setTourIndex(index);
    if (index >= 0 && index < TOUR_STEPS.length) goTo(TOUR_STEPS[index]);
  }, []);

  const startTour = useCallback(() => { dismissWelcome(); openStep(0); }, [dismissWelcome, openStep]);

  const reset = useCallback(() => {
    resetDemoData();
    setTourIndex(null);
    goTo({ path: '/hoje' });
  }, []);

  return (
    <>
      <TopBar onTour={() => (tourIndex === null || tourIndex >= TOUR_STEPS.length ? startTour() : openStep(tourIndex))} onReset={reset} />
      {welcome && <Welcome onStart={startTour} onExplore={dismissWelcome} />}
      {tourIndex !== null && <TourCard index={tourIndex} onIndex={openStep} onClose={() => setTourIndex(null)} />}
    </>
  );
}
