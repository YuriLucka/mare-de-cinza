// O que piora na segunda metade de cada luta: o lugar mostra o que o chefe esconde.
import { H, M as MAT } from './arte/pixel.js';
const M = MAT as Record<string, number>;

const comeco = new WeakMap<object, number>();
/** Segundos desde que a segunda metade começou a ser desenhada. */
export function desde(w: object, t: number) { if (!comeco.has(w)) comeco.set(w, t); return t - comeco.get(w)!; }
const sobe = (v: number) => Math.max(0, Math.min(1, v));

// Naufragador: os afogados do cemitério se levantam da lama; rostos pálidos aparecem nas poças.
const AFOGADOS = [[38, 152], [118, 122], [236, 168], [292, 130], [186, 106], [70, 112]];
export function afogados(w: object, b: any, coisas: [number, () => void][], t: number) {
  const d = desde(w, t);
  for (const [i, [x, y]] of [[200, 142], [96, 160], [262, 112]].entries()) { // rostos debaixo da água rasa
    const a = sobe(Math.sin(t * 0.6 + i * 2.1) * 1.6 + 0.4) * sobe(d / 3);
    if (a > 0.05) { b.ell(x, y, 5, 2.4, 'bone', -0.6 + a * 1.2); b.p(x - 2, y - 0.5, 'ink'); b.p(x + 2, y - 0.5, 'ink'); b.rect(x - 1, y + 1, 2, 1, 'ink'); }
  }
  for (const [i, [x, y]] of AFOGADOS.entries()) {
    const k = sobe((d - i * 0.9) / 2.6); if (k <= 0) continue;
    coisas.push([y, () => {
      const P = (px: number, py: number, m: string, v = 0) => { if (py <= y) b.p(px, py, m, v); };
      const topo = y - 26 * k, gx = x + Math.sin(t * 1.4 + i) * 1.5, lado = x < 160 ? 1 : -1;
      for (let j = 0; j < 18; j++) { const l = j < 3 ? 2 + j : 4.5 - j * 0.06; for (let q = -l; q <= l; q++) P(gx + q, topo + 8 + j, 'cloth', 0.2 - q * 0.12 + (H(q | 0, j, i) > 0.8 ? -0.8 : 0)); } // camisa encharcada
      for (let q = -4; q <= 4; q++) P(gx + q, topo + 26, 'cloth', -0.6 - (H(q | 0, i) > 0.5 ? 0.5 : 0)); // barra rasgada
      for (let a = 0; a < 6.3; a += 0.2) for (let r = 0; r < 4; r += 0.5) P(gx + Math.cos(a) * r, topo + 4 + Math.sin(a) * r * 1.15, 'bone', 0.9 - Math.cos(a) * r * 0.12 - Math.sin(a) * r * 0.08);
      for (const e of [-1.5, 1.5]) { P(gx + e, topo + 3.5, 'ink'); P(gx + e, topo + 4.5, 'ink'); }
      P(gx - 0.5, topo + 7, 'ink'); P(gx + 0.5, topo + 7, 'ink');
      for (let j = 0; j < 9; j++) { P(gx - 3.5 - (j > 5 ? 0.5 : 0), topo + 1 + j, 'cloth', -0.9); P(gx + 3.5 + (j > 6 ? 0.5 : 0), topo + 1 + j, 'cloth', -0.9); } // cabelo de alga
      for (let q = -3; q <= 3; q++) P(gx + q, topo, 'cloth', -0.9);
      for (const sd of [-1, 1]) { // braços pedindo, os dois para o faroleiro
        const ax = gx + sd * 4, ay = topo + 10, mx = gx + lado * (8 + (sd === lado ? 5 : 1)), my = topo + 2 - 6 * k + Math.sin(t * 3 + i + sd) * 2;
        for (let q = 0; q <= 1; q += 0.08) P(ax + (mx - ax) * q, ay + (my - ay) * q, 'bone', 0.3 - q * 0.3);
        for (const dd of [-1, 0, 1]) P(mx + lado * 1.5, my + dd, 'bone', 0.6);
      }
      for (let q = 0; q < 2; q++) P(gx - 2 + q * 4, topo + 12 + ((t * 6 + q * 5 + i) % 14), 'water', 0.8); // água escorrendo
      b.ell(x, y, 8 * k, 2.2 * k, 'mud', -0.7);
    }]);
  }
}

// Aguadeiro: a água da cisterna fica vermelha a partir dos ralos; mãos saem deles tentando agarrar.
export function aguaDeSangue(w: object, b: any, t: number, ralos: { x: number; y: number }[]) {
  const d = desde(w, t), k = sobe(d / 7);
  for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
    const i = y * 320 + x;
    if (b.m[i] !== M.water && b.m[i] !== M.mar) { if (y < 96) b.b[i] -= k * (1.1 - y / 120); continue; } // as paredes escurecem, mais no alto
    const perto = Math.min(...ralos.map(r => Math.hypot(x - r.x, (y - r.y) * 2))) / 200;
    if (perto + H(x >> 3, y >> 2, 5) * 0.25 + H(x, y, 6) * 0.08 < k * 1.15) b.m[i] = M.sangue;
  }
}
export function maosDosRalos(w: object, b: any, coisas: [number, () => void][], t: number, ralos: { x: number; y: number }[]) {
  const d = desde(w, t);
  for (const [i, r] of ralos.entries()) for (const s of [-1, 1]) {
    const k = sobe((d - 1 - i * 0.7 - (s + 1) * 0.4) / 1.8); if (k <= 0) continue;
    coisas.push([r.y + 0.2, () => {
      const agarra = sobe(Math.sin(t * 2.2 + i * 2 + s) * 2), x = r.x + s * 5, alto = (12 + H(i, s + 2) * 6) * k, tx = x + s * 3 + Math.sin(t * 1.7 + i) * 2, ty = r.y - alto;
      b.line(x, r.y, tx, ty + 3, 3, 'flesh', -0.5); b.line(x - 1, r.y, tx - 1, ty + 3, 1, 'flesh', -1.1);
      b.ell(tx, ty + 1, 3, 2.4, 'flesh', -0.1);
      for (let f = 0; f < 4; f++) { const a = -2.2 + f * 0.45 + (s < 0 ? 0.3 : 0), c = 4 + (f === 1 || f === 2 ? 1 : 0) - agarra * 2.5; b.line(tx + Math.cos(a) * 2, ty + Math.sin(a) * 2, tx + Math.cos(a - agarra * 0.6 * s) * c, ty + Math.sin(a - agarra * 0.6) * c, 1, 'flesh', 0.3); }
      b.line(tx + s * 2, ty + 2, tx + s * 5 - agarra * s * 2, ty, 1, 'flesh', 0.2);
      for (let q = 0; q < 3; q++) b.p(tx + q - 1, ty + 4 + ((t * 8 + q * 3) % 8), 'sangue', 1.5); // escorre
    }]);
  }
}

// Viúva: as estátuas de sal viram o rosto para você e choram.
export function rostoDeSal(b: any, sx: number, sy: number, nova: number, fx: number, t: number, i: number, d: number) {
  const h = Math.min(1, nova * 4), olha = fx > sx ? 1 : -1, k = sobe((d - i * 0.6) / 1.5);
  if (k <= 0) return;
  const cx = sx + 1 + olha * 2 * k, cy = sy - 28 * h;
  b.ell(cx, cy, 5.2, 6.2 * h, 'sal', 0.7);
  for (const e of [-2.5, 1.5]) b.rect(cx + e + olha * 0.5, cy - 2, 2, 2, 'ink');
  b.rect(cx - 1 + olha * 0.5, cy + 2, 3, 3 + Math.round(Math.sin(t * 2 + i) + 1), 'ink'); b.p(cx + olha * 0.5, cy + 2, 'sangue', 0.6);
  const choro = 3 + ((t * 5 + i * 4) % 12) * k; // lágrimas escuras que descem pelo sal
  for (const e of [-2, 2]) for (let q = 1; q < choro + 4; q++) b.p(cx + e + olha * 0.5 + (q > 7 ? olha * 0.6 : 0), cy + q, 'sangue', 1.6 - q * 0.05);
}

// Cthulhu: o céu abre olhos que seguem você.
const OLHOS = [[10, 54, 9, 1.1], [306, 50, 9, 1.1], [312, 14, 6, 1.1], [200, 122, 13, 0.7], [58, 166, 11, 0.7], [276, 154, 12, 0.7], [132, 144, 9, 0.7], [236, 172, 8, 0.7]]; // os últimos abrem nas poças do cais
export function ceuDeOlhos(w: object, b: any, t: number, fx: number, fy: number) {
  const d = desde(w, t);
  for (const [i, [x, y, r, ch]] of OLHOS.entries()) {
    const abre = sobe((d - i * 0.5) / 1.2) * sobe(Math.sin(t * 0.5 + i * 1.9) * 3 + 2); if (abre <= 0.05) continue;
    const ry = r * 0.55 * abre * ch, mx = Math.max(-1, Math.min(1, (fx - x) / 120)) * r * 0.45, my = Math.max(-1, Math.min(1, (fy - y) / 160)) * ry * 0.4;
    b.ell(x, y, r + 1.5, ry + 1.5, 'kraken', -0.8);
    b.ell(x, y, r, ry, 'bone', 0.8);
    b.ell(x + mx, y + my, r * 0.45, Math.min(ry, r * 0.45), 'sangue', 1.3);
    b.rect(x + mx - 0.5, y + my - Math.min(ry, r * 0.4), 1, Math.min(ry, r * 0.4) * 2, 'ink');
    for (let q = -r; q <= r; q += 2) b.p(x + q, y + ry * 0.95 * Math.sqrt(1 - (q / r) ** 2) + 1, 'sangue', 0.4); // borda em carne viva
  }
}

// Películas: cada chefe pinta a tela de um jeito na segunda metade. Entram devagar, a partir da virada.
const entra = (w: object, t: number, s = 2.5) => sobe(desde(w, t) / s);
const borda = (g: CanvasRenderingContext2D, cor: string, a: number) => {
  const v = g.createRadialGradient(160, 100, 55, 160, 100, 210); v.addColorStop(0, cor + '0'); v.addColorStop(1, `${cor}${a})`);
  g.fillStyle = v; g.fillRect(0, 0, 320, 180);
};
export const CHUVA_DE_SANGUE = ['#6e0e18b0', '#c22a2ac0'];
/** Naufragador: verde de afogado, com faixas escuras que ondulam como se a tela estivesse debaixo da água. */
export function peliculaAfogada(g: CanvasRenderingContext2D, w: object, t: number) {
  const k = entra(w, t); if (!k) return;
  g.save(); g.globalAlpha = k; g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(128,160,138)'; g.fillRect(0, 0, 320, 180);
  g.globalCompositeOperation = 'source-over';
  for (let y = 0; y < 180; y += 3) { const a = (Math.sin(y * 0.09 + t * 1.6) + Math.sin(y * 0.031 - t * 0.7)) * 0.05 + 0.04; if (a > 0) { g.fillStyle = `rgba(4,22,18,${a})`; g.fillRect(0, y, 320, 3); } }
  borda(g, 'rgba(2,16,12,', 0.6); g.restore();
}
/** Aguadeiro: a luz falha como lamparina no fim, e o escuro aperta pelas bordas. */
export function peliculaDeFebre(g: CanvasRenderingContext2D, w: object, t: number) {
  const k = entra(w, t); if (!k) return;
  const falha = H(Math.floor(t * 12), 3) > 0.93 ? 0.35 : H(Math.floor(t * 5), 4) > 0.8 ? 0.15 : 0;
  g.save(); g.globalAlpha = k; if (falha) { g.fillStyle = `rgba(14,6,2,${falha})`; g.fillRect(0, 0, 320, 180); }
  borda(g, 'rgba(12,2,4,', 0.7); g.restore();
}
/** Viúva: o escuro do eclipse fecha as bordas da tela. */
export function peliculaDeSal(g: CanvasRenderingContext2D, w: object, t: number) {
  const k = entra(w, t, 3); if (!k) return;
  g.save(); g.globalAlpha = k; borda(g, 'rgba(40,2,6,', 0.6); g.restore();
}
/** Cthulhu: roxo de abismo que respira, e a imagem às vezes se desdobra em duas. */
export function peliculaDoAbismo(g: CanvasRenderingContext2D, w: object, t: number) {
  const k = entra(w, t); if (!k) return;
  const r = 0.5 + Math.sin(t * 0.9) * 0.5;
  g.save(); g.globalAlpha = k; g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${150 + r * 20},${118 - r * 10},${196})`; g.fillRect(0, 0, 320, 180);
  if (H(Math.floor(t * 3), 9) > 0.72) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 * k; const d = 2 + Math.round(Math.sin(t * 7) * 2); g.drawImage(g.canvas, d, 0); g.drawImage(g.canvas, -d, 1); }
  g.globalAlpha = k; g.globalCompositeOperation = 'source-over'; borda(g, 'rgba(14,4,26,', 0.55 + r * 0.15); g.restore();
}

// Viúva: o céu do fim de tarde vira sangue e o sol vira um eclipse que olha para você.
export function ceuMorto(w: object, b: any, t: number, fx: number) {
  const k = sobe(desde(w, t) / 3);
  for (let y = 0; y < 85; y++) for (let x = 0; x < 320; x++) {
    const i = y * 320 + x; if (b.m[i] !== M.aurora && b.m[i] !== M.hot) continue;
    if (H(x >> 2, y >> 2, 11) * 0.3 + (84 - y) / 84 * 0.7 < k * 1.2) { b.m[i] = M.sangue; b.b[i] = -1.6 + y / 84 * 2.4 + Math.sin(x * 0.03 + Math.sin(y * 0.15) * 1.6 + t * 0.25) * Math.sin(y * 0.22) * 0.5; } // céu cor de sangue, mais claro no horizonte
  }
  if (k < 0.3) return;
  const a = sobe((k - 0.3) / 0.7), sx = 96, sy = 72;
  for (let r = 19; r < 26; r++) for (let q = 0; q < 6.28; q += 0.05) if (H(q * 40 | 0, r, Math.floor(t * 6)) < a * (1 - (r - 19) / 8)) b.p(sx + Math.cos(q) * r, sy + Math.sin(q) * r, 'sangue', 2.2 - (r - 19) * 0.25); // coroa que treme
  b.ell(sx, sy, 18, 18, 'ink'); for (let q = 0; q < 6.28; q += 0.04) b.p(sx + Math.cos(q) * 18, sy + Math.sin(q) * 18, 'sal', 1.4);
  const abre = sobe(Math.sin(t * 0.7) * 3 + 2) * a, olha = Math.max(-1, Math.min(1, (fx - sx) / 120)) * 5;
  if (abre > 0.1) { b.ell(sx + olha * 0.3, sy, 10, 4 * abre, 'sal', 0.9); b.rect(sx + olha - 0.5, sy - 4 * abre, 2, 8 * abre, 'ink'); b.p(sx + olha + 1, sy - 1, 'sangue', 2); }
}
