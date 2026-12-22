// Galeria dos inimigos comuns: antes e depois, em quatro poses, com a luz do jogo. Gera mock/galeria.js: ENTRADA=mock/galeria.ts npx rolldown -c mock/semcss.mjs
import { Buf, paint } from '../src/arte/pixel.js';
import { bicho } from '../src/arte/bichos.js';
import { bicho2 } from '../src/arte/bichos2.js';
import { redeiro, moreia } from '../src/arte/figuras.js';
import { bicho as velho } from './antigo/bichos.js';
import { bicho2 as velho2 } from './antigo/bichos2.js';
import { redeiro as velhoRedeiro, moreia as velhaMoreia } from './antigo/figuras.js';

type Arte = (b: any, t: number, e: string, k: number) => void;
const ad = (r: any, _m: any): Arte => (b, t, e, k) => r(b, t, e === 'golpe' || e === 'prepara' ? e : '', k);
const am = (f: any): Arte => (b, t, e, k) => f(b, t, e === 'golpe' ? 1 : e === 'prepara' ? k * 0.6 : 0, e === 'golpe' ? 1 : 0);
const NOMES: [string, string, Arte, Arte][] = [
  ['redeiro', 'Redeiro (Rua)', ad(velhoRedeiro, 0), ad(redeiro, 0)], ['moreia', 'Moreia (Rua)', am(velhaMoreia), am(moreia)],
  ...(['lampadeiro', 'caranguejo', 'afogado', 'sanguessuga', 'salgado', 'ave', 'devoto', 'cria'] as const).map(n => [n, n, (velho as any)[n], (bicho as any)[n]] as [string, string, Arte, Arte]),
  ...(['arpoador', 'calafate', 'enguia', 'espantalho', 'abissal'] as const).map(n => [n, n, (velho2 as any)[n], (bicho2 as any)[n]] as [string, string, Arte, Arte]),
];
const POSES: [string, number, string][] = [['parado', 0, 'parado'], ['persegue', 0, 'andando'], ['prepara', 0.8, 'preparando o golpe'], ['golpe', 0, 'golpe']];
const q = new URLSearchParams(location.search), Z = Number(q.get("z") ?? 2);
function quadro(f: Arte, e: string, k: number, t: number) {
  const b = new Buf(96, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 96; x++) b.p(x, y, y < 48 ? 'stone' : 'cobble', y < 48 ? -1.4 + y / 60 : -0.3 + ((x + y) % 7 === 0 ? -0.5 : 0));
  b.shade(52, 53, 12, 3); b.spr(52, 52, (z: any) => f(z, t, e, k));
  const c = Object.assign(document.createElement('canvas'), { width: 96, height: 64 }); paint(c.getContext('2d')!, b, 0.34, [[30, 20, 90, 0.5], [70, 40, 60, 0.25]]); return c;
}
const raiz = document.getElementById('lista')!, so = q.get('so');
for (const [id, nome, antes, depois] of NOMES) {
  if (so && !so.split(',').includes(id)) continue;
  const s = document.createElement('section'); s.innerHTML = `<h2>${nome}</h2><div class="linha"><b>Antes</b></div><div class="linha"><b>Depois</b></div>`; raiz.append(s);
  const [l1, l2] = s.querySelectorAll('.linha');
  for (const [e, k, rot] of POSES) for (const [l, f] of [[l1, antes], [l2, depois]] as const) {
    const fig = document.createElement('figure'), c = quadro(f, e, k, 1.3); c.style.width = 96 * Z + 'px'; fig.append(c); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); l.append(fig);
  }
}
