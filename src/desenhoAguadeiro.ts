// Desenho da cisterna e do Aguadeiro.
import { rio, respingos, mascara } from './arte/mortes.js';
import { desenhaPeca, fase, kMorte } from './desenhoMorte';
import { Buf } from './arte/pixel.js';
import { aguadeiro, barrilSolto, pedra, ralo, cisterna } from './arte/aguadeiro.js';
import { anel } from './desenhoArena';
import type { Cisterna } from './jogo/aguadeiro';
import { AGUADEIRO as R, RALO } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoCisterna: any = cisterna(new Buf(320, 180));
const REPOUSO = -1.45, ERGUE = -2.5, DESCE = 0.8;
let viga = REPOUSO;

import { aguaDeSangue, maosDosRalos } from './desenhoMacabro';

export function desenhaAguadeiro(w: Cisterna, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const a = w.a, e = a.estado, morto = e === 'morto', s = w.sentido, raiva = w.fase2 ? 0.8 : 1;
  if (w.fase2) aguaDeSangue(w, b, t, w.ralos);
  // chão: ralos, pedras que encolhem e ondulações, sempre embaixo de tudo
  for (const q of w.ralos) { ralo(b, q.x, q.y, q.aberto > 0, q.recarga <= 0, RALO.seca, t); luzes.push([q.x, q.y, q.aberto > 0 ? 46 : 26, q.aberto > 0 ? 0.5 : q.recarga > 0 ? 0.08 : 0.35]); }
  if (w.fase2 && !morto) maosDosRalos(w, b, coisas, t, w.ralos);
  for (const i of w.ilhas) pedra(b, i.x, i.y, w.raioDa(i), i.destroco);
  for (const q of w.aros) { anel(b, q.x, q.y, 4 + q.t * (q.forte ? 44 : 20), 'eye', 0.2 + q.t * 0.8, t); if (q.forte) anel(b, q.x, q.y, 1 + q.t * 30, 'mar', 0.3 + q.t * 0.7, t); }
  for (const q of w.ondasAgua) for (const k of [0, 2, 5]) anel(b, q.x, q.y, Math.max(1, q.r - k), k ? 'eye' : 'hot', 0.1 + k * 0.1, t);
  if (!morto && s.idade < 2.2) anel(b, s.x, s.y, 9 + Math.sin(t * 8) * 2, s.trava > 0 ? 'fire' : 'eye', 0.25 + s.idade * 0.3, t); // onde ele acha que você está

  const k = e === 'preparaCanga' ? Math.min(1, a.t / (R.canga.prepara * raiva)) : 0;
  if (e === 'preparaCanga') anel(b, w.impacto.x, w.impacto.y, R.canga.raio, 'ember', 0.5 - k * 0.45, t);
  if (e === 'preparaInunda') for (const i of w.ilhas) if (!i.destroco && Math.hypot(i.x - s.x, (i.y - s.y) * 1.8) < i.r) anel(b, i.x, i.y, i.r * (1 - a.t / R.inunda.prepara * 0.3), 'ember', 0.25, t);
  for (const q of w.barris) {
    coisas.push([q.y, () => { b.shade(q.x, q.y + 1, 11, 4); b.spr(q.x, q.y, barrilSolto(q.x * 0.11), { claro: q.devolvido ? 1 : 0 }); }]);
    luzes.push([q.x, q.y - 8, 28, 0.4]);
  }
  if (morto) { // o tonel estoura; ele vira a água que carregava e corre para o mar
    const k = kMorte(a.t), treme = k < 0.3 ? Math.round(Math.sin(t * 60) * (1 + k * 4)) : 0;
    coisas.push([-1, () => rio(b, a.x, a.y, k, t)]);
    if (k < 0.6) coisas.push([a.y, () => {
      b.spr(a.x + treme, a.y, (q: any) => aguadeiro(q, t, { viga: REPOUSO, furos: w.furos, anda: 0, jato: 0, magro: w.fase2, preso: true }), { grande: true, flip: a.lado === -1, claro: k < 0.3 && Math.sin(t * 24) > 0 ? 1.4 : 0, falha: fase(k, 0.28, 0.6), sy: 1 + fase(k, 0, 0.28) * 0.06 });
    }]);
    coisas.push([a.y + 1, () => b.spr(a.x, a.y, (q: any) => respingos(q, k), { grande: true })]);
    if (k >= 0.55 && k < 1) coisas.push([a.y + 4, () => b.spr(a.x + a.lado * 16, a.y + 4, mascara)]);
    if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? a.x + a.lado * 16, w.reliquia?.y ?? a.y + 4, 'odre', t);
    luzes.push([a.x, a.y - 30, 60, 0.3]);
    return;
  }

  const meta = e === 'preparaCanga' ? (k < 0.9 ? ERGUE : DESCE) : e === 'volta' && a.t < 0.45 && w.ondasAgua.length ? DESCE : e === 'preparaInvestida' || e === 'investida' ? 0.05 : e === 'preso' ? -1 : REPOUSO;
  viga += (meta - viga) * (meta === DESCE ? 0.55 : 0.13);
  const jato = e === 'preparaJato' ? Math.min(1, a.t / R.jato.prepara) : e === 'jato' ? 1 : 0, anda = e === 'procura' || e === 'investida' ? t * (w.fase2 ? (e === 'investida' ? 22 : 9) : 5) : 0;
  const treme = e === 'preso' ? Math.round(Math.sin(t * 28)) : e === 'estoura' || e === 'preparaInvestida' ? Math.round(Math.sin(t * 60) * 1.5) : 0;
  coisas.push([a.y, () => {
    b.shade(a.x, a.y + 1, w.fase2 ? 24 : 36, 7, -1.1);
    b.spr(a.x + treme, a.y, (q: any) => aguadeiro(q, t, { viga, furos: w.furos, anda, jato, magro: w.fase2, preso: e === 'preso' }), {
      grande: true, flip: a.lado === -1, claro: a.flash > 0 ? 2 : e === 'estoura' && Math.sin(t * 24) > 0 ? 1.2 : 0, falha: morto ? a.t / 2.6 : 0, sy: morto ? Math.max(0.25, 1 - a.t * 0.3) : e === 'preparaInvestida' ? 0.86 : 1,
    });
  }]);
  const bx = a.x + a.lado * (w.fase2 ? 16 : 45), by = a.y - (w.fase2 ? 92 : 56);
  luzes.push([a.x, a.y - (w.fase2 ? 70 : 54), w.fase2 ? 104 : 92, w.fase2 ? 0.56 : 0.36], [bx, by, 30 + jato * 30, 0.35 + jato * 0.4]);
  if (e === 'preparaCanga' && k > 0.6) luzes.push([w.impacto.x, w.impacto.y, 40, 0.45]);

  const c = Math.cos(a.mira), n = Math.sin(a.mira) / 1.8;
  if (e === 'preparaJato' || e === 'preparaInvestida') {
    const largo = e === 'preparaJato' ? R.jato.largura : R.raio, ate = e === 'preparaJato' ? 330 : R.investida.vel * R.investida.ativo + 20;
    for (let d = 22; d < ate; d += 3) for (const l of [-largo, largo]) { const y = a.y + n * d + c * l / 1.8; if (y > 88) b.p(a.x + c * d - Math.sin(a.mira) * l, y, 'ember'); }
  } else if (e === 'jato') coisas.push([300, () => {
    const gx = a.x + c * 60, gy = a.y + n * 60; // o arco sai do bico e corre pelo chão
    for (let i = 0; i < 1; i += 0.02) for (let l = -3; l < 4; l++) b.p(bx + (gx - bx) * i + l * 0.6, by + (gy - by) * i * i + l, Math.abs(l) < 2 ? 'hot' : 'eye');
    for (let d = 56; d < 340; d += 0.8) for (let l = -R.jato.largura; l <= R.jato.largura; l++) { const q = Math.abs(l) / R.jato.largura, y = a.y + n * d + c * l * 0.55; if (y > 88 && Math.random() > q) b.p(a.x + c * d - Math.sin(a.mira) * l, y, 'mar', q < 0.4 ? 3 : 1.6); }
  }]);
}
