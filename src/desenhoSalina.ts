// Desenho da salina e da Viúva do Sal.
import { pilarSal, graosSal } from './arte/mortes.js';
import { desenhaPeca, fase, kMorte } from './desenhoMorte';
import { Buf, H } from './arte/pixel.js';
import { viuva, estatua, cristal, braseiro, salina } from './arte/viuva.js';
import { anel } from './desenhoArena';
import type { Salina } from './jogo/salina';
import { VIUVA as R } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoSalina: any = salina(new Buf(320, 180));

/** Grãos de sal no ar: mostram a direção do vento. ox, oy: quanto o vento já andou. */
export function graos(g: CanvasRenderingContext2D, ox: number, oy: number, a: number, n: number) {
  const c = Math.cos(a), s = Math.sin(a) / 1.8, m = (v: number, t: number) => ((v % t) + t) % t;
  for (let i = 0; i < n; i++) {
    const v = 0.7 + H(i, 3) * 0.8, x = m(H(i, 1) * 340 + ox * v, 340) - 10, y = m(H(i, 2) * 180 + oy * v, 180);
    g.fillStyle = i % 4 ? '#fff8e6cc' : '#39475a99'; for (let k = 0; k < (i % 3 ? 4 : 7); k++) g.fillRect(Math.round(x - c * k), Math.round(y - s * k), 1, 1);
  }
}
let ox = 0, oy = 0, antes = 0, giro = 0;
export function arDaSalina(g: CanvasRenderingContext2D, w: Salina, t: number) {
  const dt = Math.min(0.1, Math.max(0, t - antes)); antes = t;
  const v = w.fase2 ? 170 : 95; ox += Math.cos(w.vento) * v * dt; oy += Math.sin(w.vento) / 1.8 * v * dt;
  if (w.fase2) { g.fillStyle = `rgba(220,217,200,${0.1 + Math.sin(t * 0.9) * 0.04})`; g.fillRect(0, 0, 320, 180); }
  graos(g, ox, oy, w.vento, w.fase2 ? 130 : 46);
}

import { ceuMorto, desde, rostoDeSal } from './desenhoMacabro';

export function desenhaSalina(w: Salina, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const v = w.v, e = v.estado, morta = e === 'morto', s = w.sentido, raiva = w.fase2 ? 0.82 : 1;
  if (w.fase2 && !morta) ceuMorto(w, b, t, w.f.x);
  for (const q of w.braseiros) {
    const aceso = q.aceso > 0; coisas.push([q.y, () => { b.shade(q.x, q.y + 1, 11, 4); b.spr(q.x, q.y, braseiro(aceso, q.recarga <= 0, t)); }]);
    if (aceso) luzes.push([q.x, q.y - 20, 62 + Math.sin(t * 11) * 3, 0.55]); else if (q.recarga <= 0) luzes.push([q.x, q.y - 20, 22, 0.2]);
  }
  for (const q of w.estatuas) {
    const treme = w.saida === q;
    coisas.push([q.y, () => { b.shade(q.x, q.y + 1, 13, 4); b.spr(q.x + (treme ? Math.round(Math.sin(t * 55) * 1.5) : 0), q.y, estatua(treme, q.t)); if (w.fase2 && !morta) rostoDeSal(b, q.x, q.y, q.t, w.f.x, t, w.estatuas.indexOf(q), desde(w, t)); }]);
    if (treme) coisas.push([-1, () => anel(b, q.x, q.y, R.some.raio, 'ember', 0.15, t)]);
  }
  // a fumaça é a pista: escura, para ler bem sobre o sal
  for (const q of w.fumaca) coisas.push([q.y - 2, () => {
    const r = 3.4 + q.t * (q.braseiro ? 2.4 : 1.8), some = 0.12 + q.t / q.dura * 0.62, ry = r * 0.7;
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = (i / r) ** 2 + (j / ry) ** 2; if (d <= 1 && H(i + 40, j + 40, Math.round(q.x) & 255) * 0.5 + d * 0.5 > some) b.p(q.x + i + Math.sin(t * 1.5 + j * 0.4) * 0.8, q.y - 12 - q.t * 5 + j, q.braseiro ? 'rust' : 'abismo', 0.2 - d * 0.9); } // baforada redonda que sobe; o miolo some primeiro
  }]);
  for (const [i, q] of w.cristais.entries()) {
    if (q.t < 0) coisas.push([-1, () => anel(b, q.x, q.y, q.raio, 'ember', q.estatua ? 0.2 : 0.35, t)]);
    else if (!q.estatua) coisas.push([q.y, () => b.spr(q.x, q.y, cristal(q.t, i))]);
  }
  if (!morta && s.idade < 2) coisas.push([-1, () => anel(b, s.x, s.y, 9 + Math.sin(t * 8) * 2, s.trava > 0 ? 'ember' : 'rust', 0.25 + s.idade * 0.35, t)]); // onde ela acha que você está

  const k = e === 'preparaCauda' ? v.t / (R.cauda.prepara * raiva) : 0;
  if (k) coisas.push([-1, () => anel(b, v.x, v.y, w.alcanceCauda, 'ember', 0.5 - k * 0.45, t)]);
  if (e === 'preparaCristais' || e === 'preparaAbraco') coisas.push([-1, () => {
    const c = Math.cos(v.mira), n = Math.sin(v.mira), largo = e === 'preparaCristais' ? R.cristais.raio : v.raio, ate = e === 'preparaCristais' ? 30 + R.cristais.quantos * 17 : R.abraco.vel * R.abraco.ativo + 20;
    for (let d = 24; d < ate; d += 3) for (const l of [-largo, largo]) { const y = v.y + (n * d + c * l) / 1.8; if (y > 88) b.p(v.x + c * d - n * l, y, 'ember'); }
  }]);
  if (morta) { // o vento leva o vestido; fica um pilar de sal com a forma dela, olhando o mar
    const k = kMorte(v.t);
    coisas.push([v.y, () => {
      b.shade(v.x, v.y + 1, 20, 5, -1.2);
      if (k >= 0.35) b.spr(v.x, v.y, (q: any) => pilarSal(q, fase(k, 0.35, 0.8)), { grande: true, flip: v.lado === -1 });
      if (k < 0.75) b.spr(v.x, v.y, (q: any) => viuva(q, t, { vento: Math.cos(w.vento) * v.lado, bracos: 0, magra: w.fase2, calor: false, gira: 0, anda: 0 }), { grande: true, flip: v.lado === -1, claro: 0.7, falha: fase(k, 0.1, 0.75), sy: 1 - fase(k, 0.2, 0.75) * 0.35 });
      b.spr(v.x, v.y, (q: any) => graosSal(q, k, w.vento), { grande: true });
    }]);
    if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? v.x - v.lado * 20, w.reliquia?.y ?? v.y + 6, 'alianca', t);
    return;
  }
  if (e === 'some') return;
  giro = e === 'cauda' ? 1 - v.t / 0.35 * 0.5 : giro * 0.85;
  const bracos = e === 'preparaAbraco' || e === 'abraco' || e === 'preparaCauda' || e === 'cauda' ? 1 : e === 'preparaPranto' || e === 'preparaCristais' ? 2 : 0;
  const treme = e === 'rachada' ? Math.round(Math.sin(t * 28)) : e === 'desmorona' ? Math.round(Math.sin(t * 60) * 1.5) : 0;
  coisas.push([v.y, () => {
    b.shade(v.x, v.y + 1, w.fase2 ? 18 : 44, w.fase2 ? 5 : 9, -1.2);
    b.spr(v.x + treme, v.y, (q: any) => viuva(q, t, { vento: Math.cos(w.vento) * v.lado, bracos, magra: w.fase2, calor: e === 'rachada' || (e === 'desmorona' && Math.sin(t * 26) > 0), gira: giro, anda: e === 'procura' ? t * 8 : e === 'abraco' ? t * 20 : 0 }), {
      grande: true, flip: v.lado === -1, claro: v.flash > 0 ? 2 : 0.7, falha: morta ? v.t / 2.6 : e === 'preparaSome' ? v.t * 1.8 : 0, sy: morta ? Math.max(0.2, 1 - v.t * 0.35) : e === 'preparaAbraco' ? 0.93 : 1,
    });
  }]);
  luzes.push([v.x, v.y - 60, 92, 0.24]);
  if (e === 'rachada') luzes.push([v.x, v.y - 30, 48, 0.35]);
}
