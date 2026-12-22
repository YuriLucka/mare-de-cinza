// Desenho da luta final.
import { desenhaPeca, fase } from './desenhoMorte';
import { MORTE } from './jogo/regras';
import { Buf, H, BAY } from './arte/pixel.js';
import { cabeca, tronco, asas, tentaculo, garra, farolSolto, membro } from './arte/cthulhu.js';
import { caisFinal } from './arte/cenario.js';
import { sineira } from './arte/figuras.js';
import { naufragador } from './arte/naufragador.js';
import { aguadeiro } from './arte/aguadeiro.js';
import { viuva } from './arte/viuva.js';
import { anel } from './desenhoArena';
import { ceuDeOlhos } from './desenhoMacabro';
import { FACE, OLHOS, type FimDoMundo } from './jogo/cthulhu';
import { CTHULHU as R } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoCthulhu: any = caisFinal(new Buf(320, 180), 0);
const semFarol: any = caisFinal(new Buf(320, 180), 0, true), amanhecer: any = caisFinal(new Buf(320, 180), 1, true);
export const ALTO = { x: 160, y: 52 };
const LEMBRANCAS: ((q: any, t: number) => void)[] = [(q, t) => sineira(q, t), (q, t) => naufragador(q, t, { cab: [45, -86], anda: t * 12, luz: 'eye' }), (q, t) => aguadeiro(q, t, { viga: -1.45, furos: 1, anda: t * 12 }), (q, t) => viuva(q, t, { vento: -0.8, bracos: 1 })];
let baixa = 0, olhos = 1, abre = 0.4;

export const braco = (b: any, casa: number, x: number, y: number) => membro(b, [[160 + casa * 66, 98], [x + casa * 14 + (160 + casa * 66 - x) * 0.45, Math.min(56, y - 32)], [x, y]], 11, 8);

/** Devolve a luz ambiente, o brilho da lanterna e o facho do olhar. */
export function desenhaCthulhu(w: FimDoMundo, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const c = w.c, e = c.estado, morto = e === 'morto', caido = e === 'tomba' || e === 'agonia', arrancou = w.fase === 3 || (w.fase === 2 && e === 'ruge' && c.t > 1);
  if (arrancou) b.copy(semFarol);
  if (w.fase >= 2 && !morto) ceuDeOlhos(w, b, t, w.f.x, w.f.y);
  baixa += ((caido ? 1 : 0) - baixa) * (caido ? 0.14 : 0.06);
  olhos += ((e === 'agonia' && w.lance > R.lance * 0.8 ? 0 : e === 'tomba' ? 0.45 : 1) - olhos) * 0.08; abre += ((e === 'ruge' || e === 'olhar' || w.ondasMar.length ? 1 : 0.45) - abre) * 0.05;
  const treme = e === 'ruge' ? Math.round(Math.sin(t * 50)) : 0, afunda = morto ? c.t * c.t * 7 : 0, X = ALTO.x + treme, Y = ALTO.y + Math.sin(t * 0.8) * 1.5 * (1 - baixa) + baixa * 30 + afunda;
  if (morto) for (let y = 0, k = Math.max(0, c.t - 0.8) / 4; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < k * 1.6 - Math.abs(x - 96) / 320 * 0.6) { const i = y * 320 + x; b.m[i] = amanhecer.m[i]; b.b[i] = amanhecer.b[i]; }

  const visivel = !morto || c.t < 3.6, mira = Math.max(-1, Math.min(1, (w.f.x - 160) / 90)), p = { fase: w.fase, olhos: morto ? 0 : olhos, mira, claro: (c.flash > 0 ? 1.2 : 0) - baixa * 0.3, falha: morto ? c.t / 3.6 : 0, espalha: baixa };
  if (visivel) {
    asas(b, 160 + treme, 44 + afunda, t, abre); tronco(b, 160, afunda);
    if (baixa > 0.15 && !morto) coisas.push([FACE.y - 2, () => { b.shade(FACE.x, 114, 62, 13, -1.2 * baixa); cabeca(b, X, Y, t, { ...p, soltos: true }); }]); else cabeca(b, X, Y, t, { ...p, corte: 87, soltos: !morto });
    luzes.push([X, Math.max(0, Y - 12), 118, (w.fase === 3 ? 0.42 : 0.5) - baixa * 0.2], [X, Y + 10, 44, 0.12 + olhos * 0.2], [70, 26, 90, 0.2], [250, 26, 90, 0.2]);
  }

  // tentáculos que rompem o cais
  for (const q of w.tentaculos) {
    const s = q.estado, T = R.tentaculo, C = Math.cos(q.mira), S = Math.sin(q.mira) / 1.8;
    if (s === 'avisa') { const k = q.t / T.avisa; coisas.push([-1, () => { b.shade(q.x, q.y, 10 + Math.round(k * 5), 6, -1.2); anel(b, q.x, q.y, T.raio, 'ember', 0.5 - k * 0.45, t); for (let i = 0; i < 9; i++) b.p(q.x + (H(i, 1) - 0.5) * 26, q.y - H(i, Math.floor(t * 12)) * 10 * k, 'stone', 2); }]); continue; }
    if (s === 'prepara') { const trava = q.t > T.prepara - T.trava; coisas.push([-1, () => { for (let d = 10; d < T.alcance; d += trava ? 2 : 4) for (const l of [-T.largura, T.largura]) { const y = q.y + S * d + C * l / 1.8; if (y > 88) b.p(q.x + C * d - Math.sin(q.mira) * l, y, trava ? 'fire' : 'ember'); } }]); }
    const alto = s === 'ergue' ? Math.min(1, q.t / 0.35) : s === 'some' ? Math.max(0, 1 - q.t / 0.5) : 1, bate = s === 'bate' ? Math.min(1, q.t / 0.12) : s === 'preso' ? Math.max(0, 1 - Math.max(0, q.t - T.preso + 0.25) * 4) : 0, recua = s === 'prepara' ? Math.min(1, q.t / 0.4) : 0, toco = s === 'cortado';
    const pts = (u: number) => { const h = toco ? 14 : 64 * alto, ex = q.x + Math.sin(u * 4 + t * 2.2 + q.fase) * 9 * u - C * recua * 34 * u * u, ey = q.y - h * u + Math.max(0, u - 0.8) * 34 * alto, gx = q.x + C * T.alcance * u, gy = q.y + S * T.alcance * u - Math.sin(u * 3.14) * 7; return [ex + (gx - ex) * bate, ey + (gy - ey) * bate]; };
    coisas.push([q.y, () => {
      if (toco && q.t > 0.5) return;
      b.shade(q.x, q.y + 1, 14, 5); for (let i = 0; i < 11; i++) { const a = i * 0.571; b.ell(q.x + Math.cos(a) * 12, q.y + Math.sin(a) * 5, 2 + H(i, 8), 1.6, 'stone', 0.6); }
      tentaculo(b, pts, 8, toco ? 7 : 1.6, { claro: q.flash > 0 ? 2 : 0, lado: C < 0 ? 1 : -1 });
      if (toco) { b.ell(pts(1)[0], pts(1)[1], 6, 3, 'rust', 1); tentaculo(b, (u: number) => [q.x + C * (14 + u * 44), q.y + S * (14 + u * 44) - 4 + Math.sin(u * 9 + t * 30) * 5 * (1 - q.t * 2)], 6, 1.2, {}); }
    }]);
    luzes.push([q.x, q.y - 26, 46, 0.24]);
  }

  for (const o of w.ondasMar) {
    if (o.t < 0 && o.t > -R.mar.aviso) coisas.push([-1, () => { for (let x = 4; x < 316; x += 3) for (const s of [-1, 1]) b.p((x + t * 40 * o.rumo + 320) % 320, o.vao + s * (R.mar.vao + 3), 'eye'); for (let y = 92; y < 170; y += 2) if (Math.abs(y - o.vao) > R.mar.vao) b.rect(o.rumo === 1 ? 1 : 313, y, 5 + Math.sin(t * 9 + y) * 2, 1, 'ember'); }]);
    else if (o.t >= 0) { luzes.push([o.x, 130, 60, 0.3]);
      // uma faixa por profundidade, para passar na frente e atrás das figuras
      for (let y = 90; y < 178; y += 3) if (Math.abs(y - o.vao) > R.mar.vao) coisas.push([y, () => { const h = 24 + Math.sin(y * 0.3 + t * 8) * 4; for (let j = 0; j < h; j++) { const k = j / h, x = o.x + o.rumo * (k * k * 11) + Math.sin(y * 0.2 + t * 6) * 2, l = 10 * (1 - k * 0.7); for (let i = -l; i <= l; i++) { const f = i * o.rumo / l; b.p(x + i - o.rumo * (1 - k) * 4, y - j, k > 0.86 || f > 0.8 ? 'hot' : f > 0.45 ? 'eye' : 'mar', 1.1 + f - k * 0.3 + ((i + j * 2 + y) % 7 === 0 ? 0.8 : 0)); } } }]); }
  }
  // ecos: só o verdadeiro projeta sombra
  for (const q of w.ecos) {
    const chega = Math.min(1, (q.t + R.eco.aviso) / 0.5), x = q.x + (q.t < 0 ? Math.sin(t * 30) * Math.max(0, q.t + 0.4) * 4 : 0);
    if (q.real) coisas.push([-1, () => { b.shade(x, q.y + 1, 36, 8, -2.4 * chega); if (q.t < 0) for (let i = 4; i < 316; i += 4) for (const l of [-1, 1]) b.p(i, q.y + l * R.eco.faixa, 'ember'); }]);
    coisas.push([q.y, () => b.spr(x, q.y, (s: any) => LEMBRANCAS[q.qual](s, t), { grande: true, flip: q.rumo === -1, falha: (q.real ? 0.25 : 0.5) + (1 - chega) * 0.5, sy: 0.72 })]); luzes.push([x, q.y - 34, 54, q.real ? 0.4 : 0.26]);
  }

  // farol arrancado: na garra direita, ou varrendo a faixa
  const K = w.clava, F = R.clava, golpe = K ? Math.max(0, (K.t - F.avisa) / F.dura) : 0;
  if (K) {
    const x = K.rumo === 1 ? -30 + golpe * 380 : 350 - golpe * 380, k = Math.min(1, K.t / F.avisa);
    if (K.t < F.avisa) coisas.push([-1, () => { for (let i = 3; i < 317; i += 2) for (const l of [-1, 1]) b.p(i, K.y + l * F.faixa, k > 0.6 ? 'fire' : 'ember'); }]);
    coisas.push([K.y + F.faixa, () => { const a = K.rumo === 1 ? Math.PI : 0, px = K.t < F.avisa ? (K.rumo === 1 ? 4 - 40 * (1 - k) : 316 + 40 * (1 - k)) : x; b.shade(px + (K.rumo === 1 ? -20 : 20), K.y, 50, F.faixa - 4, -1.2); farolSolto(b, px + K.rumo * 14, K.y - 10, a, true); for (let i = 0; i < 24; i++) if (golpe) b.p(px + K.rumo * (16 + H(i, Math.floor(t * 20)) * 16), K.y + (H(i, 3) - 0.5) * 34, i % 2 ? 'stone' : 'hot', 2); }]);
    luzes.push([x, K.y - 10, 70, 0.6]);
  }
  if (visivel) for (const m of w.garras) {
    const s = m.estado, chao = s === 'pousada', porta = arrancou && m.casa === 1 && !K && !caido && !morto && s === 'longe', x = m.x + (K && m.casa === 1 ? 60 : 0), y = m.y - m.altura + (s === 'longe' ? Math.sin(t * 1.1 + m.casa) * 4 : 0) + afunda;
    if (s === 'mira' || s === 'cai') { const k = s === 'cai' ? 1 : m.t / R.garra.mira; coisas.push([-1, () => { b.shade(x, m.y, 14 + Math.round(k * 12), 7 + Math.round(k * 7), -1.1); anel(b, x, m.y, R.garra.raio, 'ember', 0.55 - k * 0.5, t); }]); }
    coisas.push([chao || s === 'mira' || s === 'cai' ? m.y : 89, () => {
      if (chao) b.shade(x, m.y + 1, 32, 9);
      if (porta) farolSolto(b, x + 4, y + 26, -1.35, Math.sin(t * 13) > -0.6);
      braco(b, m.casa, x, y - (chao ? 17 : porta ? 16 : 30)); b.spr(x, y + 2, garra(chao ? 1 : porta ? 2 : 0), { flip: m.casa === 1, claro: c.flash > 0 && chao ? 1.5 : s === 'cai' ? 0.6 : 0 });
    }]);
    luzes.push([x, y - 14, 50, chao ? 0.42 : 0.28]);
  }

  // a chama lançada: arco da lanterna até os olhos
  if (e === 'agonia') coisas.push([-1, () => anel(b, w.f.x, w.f.y, 16 + Math.sin(t * 6) * 2, 'fire', 0.2, t)]);
  if (w.lance >= 0 && e === 'agonia') {
    const k = Math.min(1, w.lance / R.lance), em = (k: number) => [w.lanceDe.x + (X - w.lanceDe.x) * k, w.lanceDe.y + (Y + 8 - w.lanceDe.y) * k - Math.sin(k * 3.14) * 34], [fx, fy] = em(k);
    luzes.push([fx, fy, 70 + k * 90, 0.9]); coisas.push([300, () => { for (let i = 0; i < 40; i++) { const [x, y] = em(Math.max(0, k - i * 0.009)); b.ell(x + (H(i, Math.floor(t * 20)) - 0.5) * i * 0.3, y, Math.max(0.5, 5 - i * 0.12), Math.max(0.5, 5 - i * 0.12), i < 8 ? 'hot' : i < 22 ? 'fire' : 'ember'); } }]);
  }
  if (morto && c.t < 1.6) { luzes.push([160, 90, 260, 1.2 - c.t * 0.7]); coisas.push([300, () => { for (const k of [0, 5, 11]) anel(b, 160, 88, 20 + c.t * 190 - k, k ? 'fire' : 'hot', 0.1 + c.t * 0.5, t); }]); }

  const O = R.olhar, feixe = e === 'olhar' ? { x: OLHOS.x, y: OLHOS.y, a: w.olhar, w: O.abre, f: c.t < O.prepara ? 0.25 : 0.75 } : undefined;
  if (e === 'olhar') coisas.push([-1, () => { for (const l of [-O.abre, O.abre]) for (let d = 40; d < 330; d += 3) { const y = OLHOS.y + Math.sin(w.olhar + l) * d / 1.8; if (y > 90) b.p(OLHOS.x + Math.cos(w.olhar + l) * d, y, 'ember'); } }]);
  if (morto && c.t > 1.4) { // o mar volta e cobre o cais de baixo; na beira fica a lasca da concha
    const sobe = fase(c.t / 4.5, 0.3, 1);
    coisas.push([-1, () => { const topo = 180 - sobe * 26; for (let y = Math.floor(topo); y < 180; y++) for (let x = 0; x < 320; x++) { const onda = Math.sin(x * 0.09 + t * 2 + y * 0.3) * 1.5; if (y > topo + onda) b.p(x, y, 'mar', 0.2 + (y - topo) * -0.03 + (H(x, y, Math.floor(t * 3)) > 0.97 ? 1.4 : 0)); } }]);
  }
  if (morto && c.t >= MORTE.dura && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? 160, w.reliquia?.y ?? 148, 'concha', t);
  const raio = !morto && H(Math.floor(t * 9), 77) > 0.975 ? 0.35 : 0; // relâmpago curto
  return { ambiente: morto ? 1 + Math.min(1, c.t / 4) * 1.3 : [1.15, 0.9, 0.35][w.fase - 1] + raio, brilho: w.fase === 3 && !morto ? 0.85 : 1, feixe };
}

let quadro: HTMLCanvasElement | null = null;
const calma = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A loucura entorta a tela em faixas e deixa um fantasma da imagem. */
export function enlouquece(g: CanvasRenderingContext2D, k: number, t: number) {
  if (k < 0.12 || calma) return;
  const W = g.canvas.width; if (!quadro || quadro.width !== W) { quadro = document.createElement('canvas'); quadro.width = W; quadro.height = 180; }
  const q = quadro.getContext('2d')!; q.drawImage(g.canvas, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); // a tela inteira entorta, margens incluídas
  for (let y = 0; y < 180; y += 2) { const d = Math.round(Math.sin(y * 0.07 + t * 3) * k * 6 + Math.sin(y * 0.31 - t * 5) * k * 2); if (d) g.drawImage(quadro, 0, y, W, 2, d, y, W, 2); }
  g.globalAlpha = k * 0.3; g.drawImage(quadro, Math.round(Math.sin(t * 2) * k * 9), 0); g.restore();
}
