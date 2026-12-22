// As passagens entre os lugares, desenhadas no próprio cenário: a saída que se abre quando o chefe cai
// e a outra ponta dela no começo de cada bairro.
import { alcapao, romboAgua, bocaDoCano, trilhaDeSal, escadaDaCripta, cascoNaParede, canoNaDuna, encosta } from './arte/passagens.js';
import { Arena } from './jogo/arena';
import { CemiterioDeNavios } from './jogo/naufragador';
import { Cisterna } from './jogo/aguadeiro';
import { Salina } from './jogo/salina';
import { Bairro } from './jogo/bairro';
import { RuaDoPorto } from './jogo/rua';
import type { Mundo } from './jogo/mundo';
import type { NomeBairro } from './jogo/bairros';

type Coisa = [number, () => void];
type Sprite = (t: number, k: number) => (b: any) => void;
interface Passagem { x: number; y: number; d: number; f: Sprite; luz?: [number, number, number, number] }
/** Onde o faroleiro sai de cada chefe, e o ponto até onde ele anda. */
export const SAIDAS: { tipo: new () => Mundo; p: Passagem; alvo: { x: number; y: number } }[] = [
  { tipo: Arena, p: { x: 250, y: 132, d: 1, f: (_t, k) => alcapao(k), luz: [250, 132, 56, 0.6] }, alvo: { x: 246, y: 130 } },
  { tipo: CemiterioDeNavios, p: { x: 244, y: 100, d: 90, f: t => romboAgua(t), luz: [244, 80, 46, 0.5] }, alvo: { x: 244, y: 96 } },
  { tipo: Cisterna, p: { x: 160, y: 98, d: 90, f: t => bocaDoCano(t), luz: [160, 76, 60, 0.7] }, alvo: { x: 160, y: 96 } },
  { tipo: Salina, p: { x: 278, y: 130, d: 2, f: t => trilhaDeSal(t) }, alvo: { x: 300, y: 140 } },
];
/** A outra ponta, no começo de cada bairro, e onde o faroleiro aparece. */
export const ENTRADAS: Partial<Record<NomeBairro, Passagem & { chega: number }>> = {
  doca: { x: 170, y: 100, d: 1, f: () => escadaDaCripta, luz: [134, 40, 40, 0.6], chega: 190 },
  aqueduto: { x: 150, y: 98, d: 1, f: t => cascoNaParede(t), luz: [150, 70, 40, 0.4], chega: 150 },
  estrada: { x: 40, y: 100, d: 1, f: t => canoNaDuna(t), chega: 46 },
  fundo: { x: 20, y: 100, d: 1, f: () => encosta, chega: 36 },
};

const abriu = new WeakMap<Mundo, number>();
export function saidaDe(w: Mundo) { return SAIDAS.find(s => w instanceof s.tipo); }

export function desenhaPassagens(w: Mundo, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const poe = (p: Passagem, k: number) => { coisas.push([p.d, () => b.spr(p.x, p.y, p.f(t, k), { grande: true })]); if (p.luz) luzes.push(p.luz); };
  if (w instanceof Bairro && !(w instanceof RuaDoPorto)) { const e = ENTRADAS[w.def.id]; if (e && w.cam < e.x + 80) poe(e, 1); return; }
  const s = saidaDe(w); if (!s || !w.pegou) return;
  if (!abriu.has(w)) abriu.set(w, t);
  poe(s.p, Math.min(1, (t - abriu.get(w)!) / 1.6));
}
