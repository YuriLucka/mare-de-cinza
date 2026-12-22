// Mock das mortes dos chefes, feito com o código do jogo. Gera mock/mortes.js: npx rolldown mock/mortes.ts --file mock/mortes.js --format iife
import { Arena } from '../src/jogo/arena';
import { CemiterioDeNavios } from '../src/jogo/naufragador';
import { Cisterna } from '../src/jogo/aguadeiro';
import { Salina } from '../src/jogo/salina';
import { FimDoMundo } from '../src/jogo/cthulhu';
import { MORTE } from '../src/jogo/regras';
import { desenha } from '../src/desenho';
import { imagem } from '../src/arte/itens.js';

type Chefe = { nome: string; cria: () => any; corpo: (m: any) => any; morto: string; texto: string[] };
const CHEFES: Chefe[] = [
  { nome: 'A Sineira', cria: () => new Arena(), corpo: m => m.s, morto: 'morta', texto: ['O sino racha', 'Um último toque', 'O sino se abre', 'Ela vira bronze', 'A Coroa do sino'] },
  { nome: 'O Naufragador', cria: () => new CemiterioDeNavios(), corpo: m => m.n, morto: 'morto', texto: ['A luz falsa pisca', 'Apaga', 'O casco cai', 'Fica a carranca', 'A Lanterna falsa'] },
  { nome: 'O Aguadeiro', cria: () => new Cisterna(), corpo: m => m.a, morto: 'morto', texto: ['O tonel incha', 'Estoura', 'Ele vira água', 'Corre para o mar', 'A Máscara de chafariz'] },
  { nome: 'A Viúva do Sal', cria: () => new Salina(), corpo: m => m.v, morto: 'morto', texto: ['O vento sopra', 'Leva o vestido', 'O sal endurece', 'Olha o mar', 'A Aliança salgada'] },
  { nome: 'Cthulhu', cria: () => new FimDoMundo(), corpo: m => m.c, morto: 'morto', texto: ['Os olhos fecham', 'Ele afunda', 'Amanhece', 'O mar volta', 'A Lasca da concha'] },
];
export const KS = [0.12, 0.35, 0.6, 0.85, 1.25];

/** Uma luta parada no instante k da morte do chefe. */
function quadro(c: Chefe, k: number) {
  const m = c.cria(), b = c.corpo(m);
  Object.assign(b, { estado: c.morto, t: k * MORTE.dura, vida: 0, flash: 0 });
  for (const q of ['estacas', 'fogos', 'barris', 'ondasAgua', 'cristais', 'tentaculos', 'ondasMar', 'ecos', 'ondasSom']) if (Array.isArray(m[q])) m[q] = [];
  Object.assign(m.f, { x: 70, y: 150, lado: 1 });
  return m;
}
function pinta(cv: HTMLCanvasElement, c: Chefe, k: number, agora: number) { const m = quadro(c, k); desenha(cv.getContext('2d')!, m, agora, 1 / 60); }

const raiz = document.getElementById('mortes')!;
const PECAS: [string, string, string, string][] = [
  ['badalo', 'Coroa do sino', 'A borda do sino da Sineira.', 'Seus golpes desequilibram mais.'],
  ['lanterna', 'Lanterna falsa', 'A luz que atraía os navios, apagada.', 'Mais tempo para revidar.'],
  ['odre', 'Máscara de chafariz', 'O rosto de pedra do Aguadeiro, seco.', 'O querosene reacende mais.'],
  ['alianca', 'Aliança salgada', 'O que sobrou da noiva da salina.', 'Você volta uma vez por luta.'],
  ['concha', 'Lasca da concha', 'Um pedaço do que sonhava no fundo.', 'A carta mostra o que falta achar.'],
];
const pecas = document.getElementById('pecas')!;
for (const [id, nome, de, faz] of PECAS) { const d = document.createElement('div'); d.className = 'peca'; d.innerHTML = `<img alt="" src="${imagem(id)}"><b>${nome}</b><span>${de}</span><em>${faz}</em>`; pecas.append(d); }
for (const c of CHEFES) {
  const sec = document.createElement('section'); sec.innerHTML = `<h2>${c.nome}</h2><div class="faixa"></div><div class="vivo"><canvas width="320" height="180"></canvas><p>Em movimento</p></div>`;
  raiz.append(sec);
  const faixa = sec.querySelector('.faixa')!;
  KS.forEach((k, i) => { const f = document.createElement('figure'); f.innerHTML = `<canvas width="320" height="180"></canvas><figcaption>${c.texto[i]}</figcaption>`; faixa.append(f); pinta(f.querySelector('canvas')!, c, k, 3 + i); });
  const vivo = sec.querySelector('.vivo canvas') as HTMLCanvasElement; let t0 = performance.now();
  const anda = (agora: number) => { const s = (agora - t0) / 1000, k = (s % 6) / MORTE.dura; pinta(vivo, c, Math.min(k, 1.6), s); requestAnimationFrame(anda); };
  requestAnimationFrame(anda);
}
