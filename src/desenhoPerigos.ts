// Habilidades novas da segunda fase: o aviso no chão e o golpe de cada perigo, mais quem agarra e quem segura o faroleiro.
import { H } from './arte/pixel.js';
import type { Mundo } from './jogo/mundo';
import { anel } from './desenhoArena';

type Coisa = [number, () => void];

/** Mão pálida saindo do chão: base em (x, y), altura h, dedos para cima. */
function mao(b: any, x: number, y: number, h: number, lado: number, mat = 'bone') {
  if (h < 1) return;
  b.line(x, y, x + lado, y - h, 2, mat, -0.2);
  for (let d = -1; d <= 2; d++) b.line(x + lado + d, y - h, x + lado + d * 1.6, y - h - 3, 1, mat, 0.3);
  b.p(x, y, 'mud', -0.8);
}

export function desenhaPerigos(w: Mundo, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const f = w.f;
  for (const q of w.perigos) {
    const k = Math.min(1, q.t / q.prepara), u = Math.max(0, (q.t - q.prepara) / 0.5), antes = q.t < q.prepara;
    if (q.tipo === 'faixa') { // o olhar do vitral: uma linha vermelha atravessa a nave
      if (antes) coisas.push([-1, () => {
        for (let x = 0; x < 320; x++) { if (((x + Math.floor(t * 60)) & 7) < 4) b.p(x, q.y, 'sangue', -0.6 + k * 1.6); if (x % 6 === 0) { b.p(x, q.y - q.r, 'sangue', -1.2 + k); b.p(x, q.y + q.r, 'sangue', -1.2 + k); } }
      }]);
      else { coisas.push([400, () => { for (let y = -q.r; y <= q.r; y++) for (let x = 0; x < 320; x++) if (H(x >> 1, y + 50, Math.floor(t * 20)) > u * 0.9 + Math.abs(y) / q.r * 0.5) b.p(x, q.y + y, Math.abs(y) < 2 ? 'hot' : 'sangue', 1.3 - u); }]); luzes.push([160, q.y, 170, 0.6 * (1 - u)]); }
    }
    if (q.tipo === 'agarra') { // a lama borbulha: os afogados vão subir
      luzes.push([q.x, q.y - 4, 30, 0.25 + 0.35 * k]);
      if (antes) coisas.push([-1, () => anel(b, q.x, q.y, q.r + 4, 'ember', 0.5 - k * 0.45, t)]);
      coisas.push([-1, () => { b.ell(q.x, q.y, q.r * 0.8, q.r * 0.4, 'mud', -1.2 + k * 0.4); const r = q.r * (1.5 - k * 0.4); for (let a = 0; a < 6.28; a += 0.35) { const x = q.x + Math.cos(a + t * 2) * r, y = q.y + Math.sin(a + t * 2) * r * 0.55; if (H(Math.round(a * 9), Math.floor(t * 8), 3) > 0.3) b.ell(x, y, 2.2, 1.4, 'bone', 0.2 + k * 1.2); } }]);
      if (!antes) coisas.push([q.y + 2, () => { for (let i = 0; i < 5; i++) { const a = i * 1.26, x = q.x + Math.cos(a) * 7, y = q.y + Math.sin(a) * 3; mao(b, x, y, 9 * Math.min(1, u * 3) * (1 - Math.max(0, u - 0.7) * 3), Math.cos(a) > 0 ? -1 : 1, 'afogado'); } }]);
    }
    if (q.tipo === 'puxa') { // o ralo gira e as mãos esperam
      coisas.push([-1, () => { for (let s = 0; s < 3; s++) for (let a = 0; a < 6.28; a += 0.12) { const r = q.r * (1 - ((a / 6.28 + t * 0.8 + s / 3) % 1)), x = q.x + Math.cos(a * 2 + t * 4) * r, y = q.y + Math.sin(a * 2 + t * 4) * r * 0.5; b.ell(x, y, 1, 0.6, 'water', 0.3 + k * 1.1); } }]);
      if (antes) coisas.push([-1, () => anel(b, q.x, q.y, q.r, 'ember', 0.5 - k * 0.45, t)]);
      if (!antes) coisas.push([q.y + 1, () => { for (let i = 0; i < 4; i++) mao(b, q.x - 9 + i * 6, q.y + 2, 12 * Math.sin(Math.min(1, u) * Math.PI), i < 2 ? 1 : -1); }]);
    }
    if (q.tipo === 'fere') { // um olho abre na poça; dele sai o tentáculo
      coisas.push([-1, () => {
        b.ell(q.x, q.y, q.r, q.r * 0.45, 'abismo', -1.2);
        if (antes) { const ab = q.r * 0.38 * Math.sin(k * Math.PI / 2); b.ell(q.x, q.y, q.r * 0.7, ab, 'bone', 0.4); if (ab > 1) { const px = q.x + Math.max(-3, Math.min(3, (f.x - q.x) * 0.2)); b.ell(px, q.y, 2, Math.min(ab, 2.5), 'sangue', 0.8); b.p(px, q.y, 'ink'); } }
      }]);
      if (!antes) coisas.push([q.y + 1, () => { const h = 46 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 - Math.max(0, u - 0.6) * 2.5); for (let s = 0; s < h; s += 2) b.ell(q.x + Math.sin(s * 0.15 + t * 6) * 4 * (s / 46), q.y - s, 5 - s * 0.07, 2.4, 'afogado', 0.2 - (s % 6 === 0 ? 0.6 : 0)); }]);
    }
  }
  if (w.agarrado > 0) coisas.push([f.y + 1, () => { for (const d of [-5, -2, 3, 6]) mao(b, f.x + d, f.y + 1, 6, d < 0 ? 1 : -1, 'afogado'); }]); // presos pelos pés
  if (w.lento > 0) coisas.push([f.y + 1, () => { for (let i = 0; i < 9; i++) b.p(f.x - 5 + i * 1.3, f.y - (i % 3), 'sal', 1.2); }]); // crosta de sal nas botas
  if (w.puxao) { const p = w.puxao; coisas.push([f.y - 1, () => { for (let i = 0; i < 8; i++) { const s = (i / 8 + t * 3) % 1; b.p(f.x + (p.x - f.x) * s, f.y + (p.y - f.y) * s, 'water', 1); } }]); }
}
