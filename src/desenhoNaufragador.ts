// Desenho do cemitério de navios e do Naufragador.
import { carranca, tabuas } from './arte/mortes.js';
import { desenhaPeca, fase, kMorte } from './desenhoMorte';
import { naufragador, lente, estaca, fogo } from './arte/naufragador.js';
import { cemiterio } from './arte/cenario.js';
import { anel } from './desenhoArena';
import type { CemiterioDeNavios } from './jogo/naufragador';
import { NAUFRAGADOR as R } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoCemiterio: any = cemiterio();
const ALTA = [45, -86], BAIXA = [44, -34], RECUA = [32, -94], ESTICA = [54, -72], QUEBRADA = [44, -92];
let cab = [...ALTA];

/** Devolve o facho para a luz: o cone que procura, ou o clarão. */
import { afogados } from './desenhoMacabro';

export function desenhaNaufragador(w: CemiterioDeNavios, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const n = w.n, e = n.estado, morto = e === 'morto', carga = e === 'preparaClarao' ? Math.min(1, n.t / R.clarao.prepara) : 0;
  if (w.fase2 && !morto) afogados(w, b, coisas, t);
  for (const q of w.lentes) {
    const aberta = q.aberta > 0;
    coisas.push([q.y, () => { b.shade(q.x, q.y, 10, 3); b.spr(q.x, q.y, lente(aberta)); }]);
    luzes.push([q.x, q.y - 26, aberta ? 46 : 26, aberta ? 0.8 : q.recarga > 0 ? 0.08 : 0.3]);
  }
  for (const q of w.estacas) {
    const k = Math.min(1, q.t / R.estaca.cai);
    if (!q.caiu) coisas.push([-1, () => { b.shade(q.x, q.y, Math.round(6 + k * 9), Math.round(3 + k * 5), -1); anel(b, q.x, q.y, R.estaca.raio, 'ember', 0.5 - k * 0.45, t); }]);
    if (k > 0.72) coisas.push([q.y, () => b.spr(q.x, q.y - (q.caiu ? 0 : (1 - (k - 0.72) / 0.28) * 90), estaca)]);
    if (q.caiu) luzes.push([q.x, q.y, 24, 0.3]);
  }
  for (const q of w.fogos) { coisas.push([q.y, () => b.spr(q.x, q.y + Math.sin(t * 5 + q.x) * 2, fogo(t + q.x))]); luzes.push([q.x, q.y - 8, 30, 0.6]); }

  if (morto) { // a luz falsa apaga, o casco cai em tábuas e ele fica preso na proa
    const k = kMorte(n.t), luz = k < 0.3 ? (Math.sin(t * (20 + k * 60)) > 0 ? 'eye' : 'ink') : 'ink';
    coisas.push([n.y, () => {
      b.shade(n.x, n.y + 1, 30, 7, -1.1);
      if (k >= 0.3) b.spr(n.x, n.y, (q: any) => carranca(q, t), { flip: n.lado === -1, grande: true, falha: 1 - fase(k, 0.3, 0.7) });
      if (k < 0.75) b.spr(n.x, n.y, (q: any) => naufragador(q, t, { cab, anda: 0, luz, racha: w.fase2, garra: 0, cai: true }), { grande: true, flip: n.lado === -1, falha: fase(k, 0.3, 0.75) });
      b.spr(n.x, n.y, (q: any) => tabuas(q, fase(k, 0.3, 1)), { grande: true, flip: n.lado === -1 });
    }]);
    if (k < 0.3) luzes.push([n.x + n.lado * cab[0], n.y + cab[1], luz === 'eye' ? 50 : 12, 0.6]);
    if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? n.x + n.lado * 28, w.reliquia?.y ?? n.y + 6, 'lanterna', t);
    return undefined;
  }
  const meta = w.fase2 ? QUEBRADA : e === 'cego' || morto ? BAIXA : e === 'preparaClarao' ? RECUA : e === 'clarao' ? ESTICA : ALTA;
  cab = cab.map((v, i) => v + (meta[i] - v) * 0.16);
  const garra = e === 'preparaGarra' || e === 'preparaBote' ? -1 : e === 'garra' || e === 'bote' || e === 'volta' && n.t < 0.15 ? 1 : 0;
  if (e === 'preparaGarra') coisas.push([-1, () => anel(b, n.x + n.lado * R.garra.frente, n.y, R.garra.raio, 'ember', 0.5 - n.t / R.garra.prepara * 0.45, t)]);
  if (e === 'preparaBote') coisas.push([-1, () => { const c = Math.cos(n.mira), s = Math.sin(n.mira); for (let d = 22; d < R.bote.vel * R.bote.ativo + 20; d += 3) for (const l of [-R.raio, R.raio]) { const y = n.y + (s * d + c * l) / 1.8; if (y > 86) b.p(n.x + c * d - s * l, y, 'ember'); } }]);
  const treme = e === 'quebra' || e === 'preparaBote' ? Math.round(Math.sin(t * 60) * 1.5) : e === 'cego' ? Math.round(Math.sin(t * 28)) : carga > 0.6 ? Math.round(Math.sin(t * 60)) : 0;
  const luz = morto ? 'ink' : e === 'cego' ? 'ember' : carga > 0.5 || e === 'clarao' || e === 'preparaFogos' ? 'hot' : 'eye';
  coisas.push([n.y, () => {
    b.shade(n.x, n.y + 1, 36, 8, -1.1);
    b.spr(n.x + treme, n.y, (q: any) => naufragador(q, t, { cab, anda: e === 'procura' ? t * (w.fase2 ? 7 : 4) : e === 'bote' ? t * 20 : 0, luz: e === 'quebra' && Math.sin(t * 40) > 0 ? 'ember' : luz, racha: w.fase2, garra, cai: e === 'cego' || morto }), {
      grande: true, flip: n.lado === -1, claro: n.flash > 0 ? 2 : 0, falha: morto ? n.t / 2.6 : 0, sy: morto ? Math.max(0.3, 1 - n.t * 0.3) : e === 'preparaBote' ? 0.9 : 1,
    });
  }]);
  const hx = n.x + n.lado * cab[0], hy = n.y + cab[1];
  luzes.push([n.x, n.y - 60, 90, w.fase2 ? 0.2 : 0.3]);
  if (w.fase2) { if (!morto) luzes.push([n.x + n.lado * 8, n.y - 58, 46, e === 'preparaGarra' || e === 'preparaBote' ? 0.75 : 0.42]); return undefined; } // sem facho: só a brasa dentro do casco
  if (!morto) luzes.push([hx, hy, e === 'cego' ? 24 : 44 + carga * 26, 0.5 + carga * 0.4]);
  if (morto || e === 'cego') return undefined;

  const c = Math.cos(n.mira), s = Math.sin(n.mira) / 1.8;
  if (e === 'clarao') coisas.push([300, () => { // raio rente ao chão, com as bordas falhadas
    for (let d = 8; d < 340; d += 0.8) for (let l = -11; l <= 11; l += 1) {
      const x = n.x + c * d - s * l, y = n.y + s * d + c * l * 0.55, q = Math.abs(l) / 11;
      if (y > 84 && Math.random() > q * 1.1) b.p(x, y, q < 0.35 ? 'hot' : 'eye');
    }
  }]);
  else if (carga > R.clarao.trava / R.clarao.prepara) coisas.push([-1, () => { for (let d = 20; d < 330; d += 3) for (const l of [-R.clarao.largura, R.clarao.largura]) { const y = n.y + s * d + c * l / 1.8; if (y > 86) b.p(n.x + c * d - Math.sin(n.mira) * l, y, 'ember'); } }]);
  return { x: n.x, y: n.y, a: n.mira, w: e === 'clarao' ? 0.2 : R.abertura * (1 - carga * 0.55), f: e === 'clarao' ? 0.9 : 0.42 + n.foco * 0.2 + carga * 0.2 };
}
