// Mock da Fase 4a: os bairros com vida. Cada cena é o jogo de verdade, animado; o faroleiro anda sozinho
// de um lado para o outro para espantar as aves. Gera mock/vida.js: ENTRADA=mock/vida.ts npx rolldown -c mock/semcss.mjs
import { Bairro } from '../src/jogo/bairro';
import { RuaDoPorto } from '../src/jogo/rua';
import { desenha } from '../src/desenho';
import { FAROLEIRO } from '../src/jogo/regras';

const q = new URLSearchParams(location.search), so = q.get('so');
// id, cam, de onde a onde o faroleiro anda, chama (1 = cheia)
const CENAS: [string, string, number, number, number, number][] = [
  ['rua', 'rua', 560, 600, 800, 1], ['doca', 'doca', 0, 60, 250, 1], ['aqueduto', 'aqueduto', 300, 340, 560, 1],
  ['estrada', 'estrada', 300, 330, 600, 1], ['fundo', 'fundo', 560, 600, 820, 1], ['faroleiro', 'rua', 0, 150, 150, 0.18],
];
const quadros: ((t: number) => void)[] = [];
for (const [chave, id, cam, a, b, chama] of CENAS) {
  if (so && so !== chave) continue;
  const cv = document.getElementById('c-' + chave) as HTMLCanvasElement | null; if (!cv) continue; cv.width = 320; cv.height = 180;
  const w: any = id === 'rua' ? new RuaDoPorto() : new Bairro(id as any); Object.defineProperty(w, 'invencivel', { get: () => true });
  w.bichos = []; w.redeiros = []; w.msg = ''; w.cam = cam; w.f.y = 140; w.f.chama = FAROLEIRO.chama * chama;
  quadros.push(t => {
    if (a !== b) { const u = (Math.sin(t * 0.35) + 1) / 2, x = a + (b - a) * u, antes = w.f.x; w.f.x = x; w.f.lado = x >= antes ? 1 : -1; w.f.andando = Math.abs(x - antes) > 0.05; G(w, t); }
    else { w.f.x = a; w.f.andando = false; w.f.lado = 1; }
    desenha(cv.getContext('2d')!, w, t, 1 / 60, { semPainel: chave !== 'faroleiro' });
  });
}
function G(w: any, t: number) { w.f.passo = t * 9; }
const roda = () => { const t = q.has('t') ? Number(q.get('t')) : performance.now() / 1000; for (const f of quadros) f(t); if (!q.has('t')) requestAnimationFrame(roda); };
roda();
