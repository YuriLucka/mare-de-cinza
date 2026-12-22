// Mock da Fase 4b: inimigos novos e mini-chefes, no cenário de verdade. Gera mock/inimigos.js: ENTRADA=mock/inimigos.ts npx rolldown -c mock/semcss.mjs
import { Bairro } from '../src/jogo/bairro';
import { RuaDoPorto } from '../src/jogo/rua';
import { BICHOS } from '../src/jogo/bairros';
import { desenha } from '../src/desenho';
import { bicho } from '../src/arte/bichos.js';
import { bicho2, miniChefe, morteMini } from '../src/arte/bichos2.js';

const B = bicho as any, F = BICHOS as any;
for (const [n, f] of Object.entries({ ...bicho2, ...miniChefe })) { B[n] = f; F[n] = { ...F.afogado, prepara: 1 }; }
for (const [n, f] of Object.entries(morteMini)) { B[n + '-morre'] = (z: any, t: number, _e: string, k: number) => (f as any)(z, t, k); F[n + '-morre'] = { ...F.afogado, prepara: 1 }; }

const q = new URLSearchParams(location.search), fixo = q.has('t') ? Number(q.get('t')) : null;
// id do bairro, cam, inimigo, mini-chefe
const CENAS: [string, number, string, string][] = [['rua', 560, 'arpoador', 'peixeiro'], ['doca', 20, 'calafate', 'contramestre'], ['aqueduto', 320, 'enguia', 'lavadeira'], ['estrada', 320, 'espantalho', 'moleiro'], ['fundo', 560, 'abissal', 'maeCoral']];
const CICLO: [string, number, string][] = [['parado', 1.2, 'parado'], ['persegue', 1.4, 'vem atrás'], ['prepara', 1.1, 'prepara o golpe'], ['golpe', 0.6, 'golpe'], ['volta', 0.6, 'recupera'], ['atordoado', 1.1, 'atordoado'], ['parado', 0.6, 'parado']];
const DURA = CICLO.reduce((s, c) => s + c[1], 0);
const estadoEm = (u: number) => { u %= DURA; for (const [e, d, nome] of CICLO) { if (u < d) return { e, k: u / d, nome }; u -= d; } return { e: 'parado', k: 0, nome: 'parado' }; };
const bichoNovo = (tipo: string, x: number, y: number) => ({ tipo, estado: 'parado', t: 0, x, y, lado: -1, alto: 0, volteio: 0, flash: 0, queima: 0, vida: 1 });

const quadros: ((t: number) => void)[] = [];
for (const [id, cam, ini, chefe] of CENAS) {
  if (q.get('so') && q.get('so') !== id) continue;
  const mundo = () => { const w: any = id === 'rua' ? new RuaDoPorto() : new Bairro(id as any); Object.defineProperty(w, 'invencivel', { get: () => true }); w.redeiros = []; w.msg = ''; w.cam = cam; w.premios = []; w.travas = []; w.pontos = []; return w; };
  const luta = mundo(), morte = mundo();
  Object.assign(luta.f, { x: cam + 60, y: 140, lado: 1 }); Object.assign(morte.f, { x: cam + 60, y: 140, lado: 1 });
  const a = bichoNovo(ini, cam + 150, 128), c = bichoNovo(chefe, cam + 250, 150), m = bichoNovo(chefe + '-morre', cam + 200, 148);
  luta.bichos = [a, c]; morte.bichos = [m];
  const cv1 = document.getElementById('l-' + id) as HTMLCanvasElement, cv2 = document.getElementById('m-' + id) as HTMLCanvasElement, rot = document.getElementById('e-' + id)!, rot2 = document.getElementById('k-' + id)!;
  for (const cv of [cv1, cv2]) { cv.width = 320; cv.height = 180; }
  quadros.push(t => {
    const s1 = estadoEm(t), s2 = estadoEm(t + 0.3);
    for (const [b, s] of [[a, s1], [c, s2]] as const) { b.estado = s.e; b.t = s.e === 'prepara' ? s.k : 0; }
    rot.textContent = s1.nome;
    desenha(cv1.getContext('2d')!, luta, t, 1 / 60, { semPainel: true });
    const P = 6.5, u = (t % P) / 4.5; m.estado = 'prepara'; m.t = Math.min(1, u);
    rot2.textContent = u < 1 ? 'morrendo' : 'fica a peça';
    desenha(cv2.getContext('2d')!, morte, t, 1 / 60, { semPainel: true });
  });
}
const roda = () => { const t = fixo ?? performance.now() / 1000; for (const f of quadros) f(t); if (fixo === null) requestAnimationFrame(roda); };
roda();
