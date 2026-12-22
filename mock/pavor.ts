// Mock do medo nas lutas contra os chefes, feito com o código do jogo. Gera mock/pavor.js: ENTRADA=mock/pavor.ts npx rolldown -c mock/semcss.mjs
import { Arena } from '../src/jogo/arena';
import { CemiterioDeNavios } from '../src/jogo/naufragador';
import { Cisterna } from '../src/jogo/aguadeiro';
import { Salina } from '../src/jogo/salina';
import { FimDoMundo } from '../src/jogo/cthulhu';
import { Pavor } from '../src/jogo/pavor';
import { PAVOR, SINEIRA, NAUFRAGADOR, AGUADEIRO, VIUVA, CTHULHU } from '../src/jogo/regras';
import { desenha } from '../src/desenho';
import { liga, toca } from '../src/sons';
import { gritoDoChefe, somDoApagao } from '../src/sustos';

const q = new URLSearchParams(location.search), fixo = q.has('t') ? Number(q.get('t')) : null;
const $ = (id: string) => document.getElementById(id)!;
type Id = 'sineira' | 'naufragador' | 'aguadeiro' | 'viuva' | 'cthulhu';
let chefe: Id = (q.get('chefe') as Id) ?? 'sineira', comSom = false;

function mundo(id: Id, fase2: boolean) {
  const w: any = id === 'sineira' ? new Arena() : id === 'naufragador' ? new CemiterioDeNavios() : id === 'aguadeiro' ? new Cisterna() : id === 'viuva' ? new Salina() : new FimDoMundo();
  Object.assign(w.f, { x: 70, y: 150, lado: 1 }); if (id === 'cthulhu') Object.assign(w.f, { x: 84, y: 140 });
  vira(w, id, fase2); return w;
}
function vira(w: any, id: Id, fase2: boolean) {
  if (!fase2) return;
  if (id === 'sineira') w.s.vida = SINEIRA.vida / 2 - 1; else if (id === 'cthulhu') { w.fase = 2; w.c.vida = CTHULHU.vida * 0.6; } else { w.fase2 = true; const c = w.n ?? w.a ?? w.v; c.vida = (id === 'naufragador' ? NAUFRAGADOR : id === 'aguadeiro' ? AGUADEIRO : VIUVA).vida / 2 - 1; }
}
const corpo = (w: any) => w.s ?? w.n ?? w.a ?? w.v;
const tela = (id: string) => { const c = $(id) as HTMLCanvasElement; c.width = 320; c.height = 180; return c.getContext('2d')!; };
const gG = tela('c-grito'), gA = tela('c-apagao'), gC = tela('c-coracao'), gS1 = tela('c-sol1'), gS2 = tela('c-sol2');
// 4. O sol da Viúva: igual nas duas metades, só muda de cor
const sol1 = mundo('viuva', false), sol2 = mundo('viuva', true); sol1.v.pausa = sol2.v.pausa = 99;
const som = (s: string[]) => { if (comSom) for (const x of s) x === 'grito' ? gritoDoChefe(chefe) : x === 'apagao' ? somDoApagao() : toca('coracao'); };

// 1. A virada: 1,2 s de luta, o grito, e a segunda metade
const VOLTA_G = 1.2 + PAVOR.grito + 2.2;
let G: { w: any; p: Pavor; t: number } = { w: null, p: new Pavor(), t: VOLTA_G };
// 2. O apagão: já na segunda metade, um ciclo inteiro de escuro
const VOLTA_A = 1.5 + PAVOR.apagao.entra * 2 + PAVOR.apagao.dura + 1.2;
let A: { w: any; p: Pavor; t: number } = { w: null, p: new Pavor(), t: VOLTA_A };
// 3. O coração: o chefe se aproxima e se afasta; a chama cai e sobe
let C: { w: any; p: Pavor; t: number; x0: number } = { w: null, p: new Pavor(), t: 0, x0: 0 };
function troca() { G.t = VOLTA_G; A.t = VOLTA_A; C = { w: mundo(chefe, false), p: new Pavor(), t: 0, x0: 0 }; if (chefe !== 'cthulhu') C.x0 = corpo(C.w).x; }

function passo(dt: number) {
  if ((G.t += dt) >= VOLTA_G) G = { w: mundo(chefe, false), p: new Pavor(), t: 0 };
  const virou = G.t >= 1.2; if (virou && !G.w._virou) { G.w._virou = true; vira(G.w, chefe, true); }
  som(G.p.passo(dt, { fase2: virou, dist: 90, vida: 0.8 }).filter(s => s === 'grito'));
  if ((A.t += dt) >= VOLTA_A) { A = { w: mundo(chefe, true), p: new Pavor(), t: 0 }; (A.p as any).escuro = PAVOR.apagao.primeiro - 1.5; }
  som(A.p.passo(dt, { fase2: true, dist: 140, vida: 0.8 }).filter(s => s === 'apagao'));
  C.t += dt; const perto = (1 - Math.cos(C.t * 0.7)) / 2, vida = 0.85 - 0.7 * ((1 - Math.cos(C.t * 0.35)) / 2);
  if (chefe !== 'cthulhu') corpo(C.w).x = C.x0 + (C.w.f.x + 40 - C.x0) * perto;
  C.w.f.chama = vida * 100;
  const dist = chefe === 'cthulhu' ? 200 - perto * 190 : Math.abs(corpo(C.w).x - C.w.f.x);
  som(C.p.passo(dt, { fase2: false, dist, vida }));
  $('medo').textContent = `medo ${Math.round(C.p.medo * 100)}%, chama ${Math.round(vida * 100)}%`;
}
let ultimo = performance.now() / 1000;
function roda() {
  const agora = performance.now() / 1000, dt = Math.min(0.05, agora - ultimo); ultimo = agora;
  if (fixo !== null) { troca(); for (let i = 0; i < fixo * 60; i++) passo(1 / 60); } else passo(dt);
  const t = fixo ?? agora;
  desenha(gS1, sol1, t, 0); if (fixo !== null) desenha(gS2, sol2, t - 4, 0); desenha(gS2, sol2, t, 0);
  G.w.pavor = G.p; desenha(gG, G.w, t, dt); A.w.pavor = A.p; desenha(gA, A.w, t, dt); C.w.pavor = C.p; desenha(gC, C.w, t, dt);
  if (fixo === null) requestAnimationFrame(roda);
}
troca(); roda();

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-chefe]')) {
  b.setAttribute('aria-pressed', String(b.dataset.chefe === chefe));
  b.addEventListener('click', () => { chefe = b.dataset.chefe as Id; for (const o of document.querySelectorAll('[data-chefe]')) o.setAttribute('aria-pressed', String(o === b)); troca(); });
}
$('som').addEventListener('click', e => { liga(); comSom = !comSom; (e.target as HTMLElement).setAttribute('aria-pressed', String(comSom)); });
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-ouve]')) b.addEventListener('click', () => { liga(); const o = b.dataset.ouve!; if (o === 'apagao') somDoApagao(); else gritoDoChefe(o as Id); });
