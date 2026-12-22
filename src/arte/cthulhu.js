import { Buf, H, BAY } from './pixel.js';
// Cthulhu do porto, com desenho próprio: pele de mar fundo, seis olhos de brasa, asas rasgadas e um galeão cravado na cabeça.
// O corpo é esculpido: cada forma soma altura, e a luz sai da inclinação.

/** massas: [x, y, rx, ry, altura] ou cápsulas [x0, y0, x1, y1, r0, r1, 'c']; cortes: [x, y, rx, ry, fundo]. */
function relevo(w, h, cx, cy, massas, cortes, o = {}) {
  const b = new Buf(w, h), A = new Float32Array(w * h), z = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : A[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x - cx, Y = y - cy; let v = 0;
    for (const m of massas) {
      let q = 0;
      if (m[6]) { const [a, c, d, e, r0, r1] = m, l = (d - a) ** 2 + (e - c) ** 2 || 1, u = Math.max(0, Math.min(1, ((X - a) * (d - a) + (Y - c) * (e - c)) / l)), r = r0 + (r1 - r0) * u, f = r * r - (X - a - (d - a) * u) ** 2 - (Y - c - (e - c) * u) ** 2; if (f > 0) q = Math.sqrt(f); }
      else { const f = 1 - ((X - m[0]) / m[2]) ** 2 - ((Y - m[1]) / m[3]) ** 2; if (f > 0) q = m[4] * Math.sqrt(f); }
      v += q ** 5;
    }
    v = v ** .2; if (v <= 0) continue;
    for (const [a, c, rx, ry, f] of cortes) { const d = 1 - ((X - a) / rx) ** 2 - ((Y - c) / ry) ** 2; if (d > 0) v -= f * d * d; }
    A[y * w + x] = Math.max(.05, v + (o.ruga ? o.ruga(X, Y) : 0));
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!A[y * w + x]) continue;
    const dx = (z(x + 1, y) - z(x - 1, y)) / 2, dy = (z(x, y + 1) - z(x, y - 1)) / 2, n = 1 / Math.hypot(dx, dy, 1), luz = (dx * .5 + dy * .62 + .62) * n; // luz do alto, à esquerda
    const brilho = luz > .93 && H(x >> 1, y, 2) > .45 ? 1 : 0, poro = H(x >> 1, y >> 1, 5) > .94 ? -.6 : 0;
    const contra = -dx * n > .6 && dy * n < .45 && (!z(x + 1, y) || !z(x + 2, y) || !z(x + 3, y)); // contraluz roxo da tempestade
    if (contra) b.p(x, y, 'contra', .9 - dx * n); else b.p(x, y, 'kraken', -2.1 + luz * 2.9 + brilho + poro + (o.cor ? o.cor(x - cx, y - cy) : 0));
  }
  return b;
}
/** Copia um relevo para dentro de um sprite. */
const carimba = (b, o, cx, cy) => { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const m = o.m[y * o.w + x]; if (!m) continue; const X = x - cx + b.ox, Y = y - cy + b.oy; if (X >= 0 && Y >= 0 && X < b.w && Y < b.h) { b.m[Y * b.w + X] = m; b.b[Y * b.w + X] = o.b[y * o.w + x]; } } };
/** Cola um desenho grande com contorno. corte: não desenha abaixo desta linha. */
function cola(b, o, X, Y, corte = 999, claro = 0, falha = 0) {
  for (let y = 0; y < o.h; y++) { const y2 = y + Y; if (y2 < 0 || y2 >= Math.min(b.h, corte)) continue; for (let x = 0; x < o.w; x++) {
    const x2 = x + X; if (x2 < 0 || x2 >= b.w || (falha && BAY[(y2 & 3) * 4 + (x2 & 3)] + .5 < falha)) continue; const i = y * o.w + x, m = o.m[i];
    if (m) { b.m[y2 * b.w + x2] = m; b.b[y2 * b.w + x2] = o.b[i] + claro; } else if ((x < o.w - 1 && o.m[i + 1]) || (x && o.m[i - 1]) || o.m[i + o.w] || o.m[i - o.w]) b.p(x2, y2, 'ink');
  } }
}
const craca = (b, x, y, r) => { b.ell(x, y, r, r * .85, 'bone', -.5); b.p(x, y, 'ink'); if (r > 1.6) b.p(x - 1, y - 1, 'bone', 1); };

const LB = 210, AB = 140, CX = 100, CY = 68, OLHO = [[13, 11, 7, 5], [25, 4, 4.5, 3.4], [31, -6, 3, 2.2]]; // três de cada lado
function cranio(fase) {
  const par = (x, y, ...r) => [[x, y, ...r], [-x, y, ...r]];
  const b = relevo(LB, AB, CX, CY, [
    [0, -22, 37, 36, 34], [13, -33, 27, 25, 34], [-17, -28, 24, 25, 31], [2, -4, 38, 22, 29], // lobos do crânio, tortos
    ...par(16, 2, 21, 8, 37), ...par(30, -3, 11, 9, 29), // sobrancelhas
    ...par(22, 20, 14, 15, 27), [0, 19, 13, 18, 37], ...par(33, 12, 8, 13, 19), [0, 30, 24, 13, 26], // faces, focinho, guelras
  ], [...par(13, 12, 10, 7, 15), ...par(25, 5, 7, 5, 11), ...par(31, -5, 5, 4, 8), [1, -30, 4, 26, 6], [-25, -22, 3, 17, 4], [27, -25, 3, 16, 4], ...par(5, 20, 2, 3.5, 7)], {
    ruga: (x, y) => Math.sin(x * .23 + Math.sin(y * .15) * 2.6) * Math.sin(y * .21 + x * .05) * 1.7 * (y < -2 ? 1 : .45) + (Math.abs(x) > 28 && y > 4 ? Math.sin(y * 1.35 - Math.abs(x) * .3) * 1.5 : 0) + (Math.abs(x) < 11 && y > -9 && y < 4 ? Math.sin(y * 1.5 + Math.abs(x) * .5) * 1 : 0),
    cor: (x, y) => (y > 14 ? .25 : 0) - (Math.sin(x * .13 + 2) * Math.sin(y * .16) > .55 ? .55 : 0),
  });
  const P = (x, y, m, c) => { const i = Math.round(CY + y) * LB + Math.round(CX + x); if (b.m[i]) b.p(CX + x, CY + y, m, c); };
  for (let i = 0; i < 13; i++) { const x = (H(i, 1) - .5) * 58, y = -48 + H(i, 2) * 36, r = 2 + H(i, 4) * 3.5; for (let q = 0; q < 6.28; q += .2) { P(x + Math.cos(q) * r, y + Math.sin(q) * r * .75, 'kraken', .5); if (r > 3.5) P(x + Math.cos(q) * r * .4, y + Math.sin(q) * r * .3, 'mar', .1); } } // manchas em anel
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, g = i % 3; const x = s * (g === 0 ? 30 + H(i, 6) * 8 : g === 1 ? 20 + H(i, 6) * 14 : 4 + H(i, 6) * 30), y = g === 0 ? -14 + H(i, 7) * 14 : g === 1 ? -4 + H(i, 7) * 4 : -50 + H(i, 7) * 14; if (b.m[Math.round(CY + y) * LB + Math.round(CX + x)]) craca(b, CX + x, CY + y, 1 + H(i, 8) * 1.4); }
  for (let i = 0; i < 24; i++) { const x = -32 + i * 2.8, y0 = -52 + Math.abs(x + 4) * .45, l = 5 + H(i, 9) * 17; for (let q = 0; q < l; q++) P(x + Math.sin(q * .35 + i) * 1.5, y0 + q, i % 3 ? 'mar' : 'cloth', -.7 + (q < 2 ? .6 : 0)); } // algas escorridas
  // arpões antigos, com a corda partida
  for (const [x, y, X, Y] of [[-24, -34, -45, -51], [-31, -17, -53, -24]]) { b.line(CX + x, CY + y, CX + X, CY + Y, 2, 'wood', .3); b.line(CX + x, CY + y, CX + x + (X - x) * .3, CY + y + (Y - y) * .3, 2, 'bone', -.2); b.ell(CX + x, CY + y, 2.5, 2, 'rust', -.6); for (let q = 0; q < 13; q++) b.p(CX + X + 2 + Math.sin(q * .5) * 1.5, CY + Y + q, 'oil', -.4); }
  // coroa: proa de galeão quebrada, com costelas, vela e lampião
  b.poly([[CX + 4, CY - 44], [CX + 13, CY - 35], [CX + 38, CY - 28], [CX + 56, CY - 42], [CX + 60, CY - 53], [CX + 12, CY - 57]], 'wood', (x, y) => .4 + (Math.round(y - x * .28 + 99) % 4 === 0 ? -1.3 : 0) - (y - CY + 50) * .05 + (H(x >> 2, y, 6) > .85 ? -.5 : 0)); b.line(CX + 12, CY - 57, CX + 61, CY - 53, 2, 'wood', 1.2); b.line(CX + 56, CY - 46, CX + 80, CY - 61, 3, 'wood', .5);
  for (let i = 0; i < 5; i++) b.line(CX + 14 + i * 5, CY - 35 + i * 1.4, CX + 11 + i * 5, CY - 27 + i * 2 + H(i, 3) * 5, 2, 'wood', -.3); for (let i = 0; i < 3; i++) { b.rect(CX + 24 + i * 10, CY - 47 + i, 5, 4, 'ink'); b.rect(CX + 24 + i * 10, CY - 47 + i, 5, 1, 'wood', 1.2); }
  b.line(CX + 22, CY - 56, CX + 15, CY - 68, 3, 'wood', .4); b.poly([[CX + 62, CY - 51], [CX + 76, CY - 59], [CX + 73, CY - 42], [CX + 69, CY - 47], [CX + 65, CY - 35], [CX + 62, CY - 42]], 'cloth', x => .6 + (Math.round(x) % 4 === 0 ? -.8 : 0)); b.line(CX + 50, CY - 37, CX + 50, CY - 29, 1, 'bronze', .5); b.rect(CX + 48, CY - 29, 5, 7, 'bronze', .4); b.rect(CX + 49, CY - 28, 3, 5, 'ember');
  for (let i = 0; i < 8; i++) b.line(CX + 12 + i * 4, CY - 37 + i * .9, CX + 12 + i * 4, CY - 33 + i * .9 + H(i, 7) * 8, 1, 'mar', -.3);
  if (fase > 1) { const corta = ps => { for (const g of [1, 0]) for (let i = 0; i + 1 < ps.length; i++) b.line(CX + ps[i][0], CY + ps[i][1], CX + ps[i + 1][0], CY + ps[i + 1][1], g ? 4 : 2, g ? 'rust' : 'ember', g ? -1 : 0); }; corta([[-30, -31], [-21, -24], [-24, -14], [-13, -6]]); if (fase > 2) { corta([[4, -33], [12, -22], [8, -13], [19, -7]]); corta([[-12, -50], [-7, -40], [-12, -31]]); } }
  return b;
}
function busto() { // peito, ombros e costelas; só aparece acima do cais
  const par = (x, y, ...r) => [[x, y, ...r], [-x, y, ...r]], b = relevo(212, 62, 106, 50, [
    ...par(24, 20, 34, 31, 23), ...par(62, 10, 33, 30, 28), ...par(84, 16, 20, 30, 24), [0, 6, 30, 42, 25], ...par(34, -10, 38, 9, 17), // peitorais, ombros, pescoço, clavículas
  ], [[0, 14, 5, 34, 9], ...par(44, 4, 5, 22, 8), ...par(20, -2, 14, 3, 5)], { ruga: (x, y) => (Math.abs(x) < 40 && y > -8 ? Math.sin(y * .8 + Math.abs(x) * .16) * 1.1 : Math.sin(x * .5) * Math.sin(y * .7 + (Math.round(x / 6) % 2) * 2) * .7), cor: (x) => -.5 + (Math.abs(x) < 26 ? .25 : 0) });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.poly([[106 + s * (56 + i * 10), 31 + i * 4], [106 + s * (62 + i * 10), 33 + i * 4], [106 + s * (63 + i * 11), 18 + i * 5]], 'bone', -.5 - i * .1); // espinhos nos ombros
  for (let i = 0; i < 22; i++) { const x = 106 + (H(i, 31) - .5) * 170, y = 30 + H(i, 32) * 24; if (b.m[Math.round(y) * 212 + Math.round(x)]) craca(b, x, y, 1 + H(i, 33)); }
  return b;
}
const par4 = p => p.flatMap(([x, y, a, l, w]) => { const jx = x + Math.cos(a) * l * .5, jy = y + Math.sin(a) * l * .5, c = a + .3 * Math.sign(Math.cos(a) || 1), ex = jx + Math.cos(c) * l * .5, ey = jy + Math.sin(c) * l * .5; return [[x, y, jx, jy, w, w * .78, 'c'], [jx, jy, ex, ey, w * .8, w * .55, 'c'], [jx, jy, w * 1.05, w * .95, w * 1.15]]; });
const PALMAS = [[[-11, -19, 2.15, 25, 4.2], [-4, -15, 1.72, 31, 4.2], [4, -15, 1.4, 31, 4.2], [11, -18, 1.0, 26, 4], [15, -25, .35, 15, 4]], [[-12, -9, 2.85, 25, 4.4], [-7, -7, 2.2, 24, 4.4], [3, -6, 1.3, 22, 4.4], [12, -8, .55, 24, 4.3], [14, -14, -.15, 16, 4]]];
function mao(pose) { // 0 pendente, 1 cravada, 2 punho
  if (pose === 2) { const b = relevo(80, 70, 40, 46, [[0, -16, 17, 14, 15], ...[-11, -4, 4, 11].map(x => [x, -9, 5.5, 8, 17]), [-13, -18, 2, -13, 5, 4, 'c']], [], { ruga: (x, y) => Math.sin(x * .7) * Math.sin(y * .6) * .5 }); for (const x of [-10, -3, 5, 12]) b.poly([[38 + x, 43], [42 + x, 43], [39 + x, 52]], 'bone', .4); return b; }
  const D = PALMAS[pose], y0 = pose ? -14 : -24, b = relevo(100, 84, 50, 46, [[0, y0, 17, 11, 13], [-5, y0 - 2, 11, 9, 14], [6, y0 + 1, 10, 8, 13], [0, y0 - 14, 0, y0 - 6, 9, 10, 'c'], ...par4(D)], [[-7, y0 + 2, 2, 8, 3], [0, y0 + 2, 2, 8, 3], [7, y0 + 2, 2, 8, 3]], { ruga: (x, y) => Math.sin(x * .6 + y * .2) * Math.sin(y * .7) * .5 });
  const pts = D.map(([x, y, a, l]) => { const c = a + .3 * Math.sign(Math.cos(a) || 1); return [x + Math.cos(a) * l * .5 + Math.cos(c) * l * .5, y + Math.sin(a) * l * .5 + Math.sin(c) * l * .5, c, x + Math.cos(a) * l * .45, y + Math.sin(a) * l * .45]; });
  for (let i = 0; i < 3; i++) { const a = pts[i], c = pts[i + 1], t = new Buf(100, 84); t.poly([[50 + D[i][0], 46 + D[i][1]], [50 + a[3], 46 + a[4]], [50 + (a[3] + c[3]) / 2, 43 + (a[4] + c[4]) / 2], [50 + c[3], 46 + c[4]], [50 + D[i + 1][0], 46 + D[i + 1][1]]], 'contra', (x, y) => ((x + y) % 5 === 0 ? -.8 : 0)); for (let k = 0; k < t.m.length; k++) if (t.m[k] && !b.m[k]) { b.m[k] = t.m[k]; b.b[k] = t.b[k]; } } // membranas, atrás dos dedos
  for (const [x, y, c] of pts) { const X = 50 + x, Y = 46 + y, q = c + .28, g = (d, o) => [X + Math.cos(c) * d - Math.sin(c) * o, Y + Math.sin(c) * d + Math.cos(c) * o]; b.poly([g(-2, -3), [X + Math.cos(q) * 13, Y + Math.sin(q) * 13], g(-2, 3)], 'bone', (x, y) => .5 - ((x - X) * -Math.sin(c) + (y - Y) * Math.cos(c)) * .3); b.p(...g(0, -1), 'bone', 2); }
  for (const [x, y] of [[-9, -4], [4, -6], [9, 1]]) craca(b, 50 + x, 46 + y0 + y, 1.8); return b;
}
let PRONTO; const pronto = () => PRONTO ??= { cranio: [cranio(1), cranio(2), cranio(3)], busto: busto(), maos: [mao(0), mao(1), mao(2)] };

/** Tentáculo roliço, com ventosas do lado de dentro. pts(u) devolve a posição, u de 0 a 1. */
export function tentaculo(b, pts, r0, r1, p = {}) {
  const n = p.n || 52, corte = p.corte ?? 999, m = p.m || 'kraken', raio = i => r0 + (r1 - r0) * Math.pow(i / n, .85);
  for (const c of [1, 0]) for (let i = 0; i <= n; i++) { const [x, y] = pts(i / n), r = raio(i) + c, R = r * r + .3; for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) { const d = k * k + j * j; if (d > R || y + j >= corte) continue; if (c) { b.p(x + k, y + j, 'ink'); continue; } const nx = k / (r + .5), ny = j / (r + .5), luz = -nx * .5 - ny * .62 + .62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); nx > .72 && r > 3 ? b.p(x + k, y + j, m === 'kraken' ? 'contra' : m, .9) : b.p(x + k, y + j, m, -1.7 + luz * 2.7 + (i % 5 === 0 ? -.55 : i % 5 === 1 ? .25 : 0) + (p.claro || 0)); } }
  const s = p.lado || 1; for (let i = 3; i < n - 2; i += r0 > 6 ? 4 : 3) { const [x, y] = pts(i / n), [X, Y] = pts((i + 1) / n), r = raio(i), d = Math.hypot(X - x, Y - y) || 1, vx = x - (Y - y) / d * r * .6 * s, vy = y + (X - x) / d * r * .6 * s; if (vy >= corte - 1 || r < 1.5) continue; if (r > 4.5) { for (const [k, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) b.p(vx + k, vy + j, 'bone', j < 0 || k < 0 ? .1 : -.7); b.p(vx, vy, 'rust', -.4); } else b.p(vx, vy, 'bone', -.1); }
}
/** Asas de osso e membrana, com veias, rasgos e ganchos. abre: 0 a 1 */
export function asas(b, X, Y, t, abre, corte = 87) {
  const bate = Math.sin(t * .9) * 3;
  for (const s of [-1, 1]) {
    const raiz = [X + s * 34, Y + 34], cot = [X + s * (58 + abre * 34), Y - 6 - abre * 26 + bate], pontas = [[98 + abre * 78, -24 - abre * 6], [96 + abre * 74, 10], [84 + abre * 60, 34], [64 + abre * 36, 54]].map(([x, y], i) => [X + s * x, Y + y + bate * (1 - i * .2)]), meio = (a, c, f) => [(a[0] + c[0]) / 2 - s * f, (a[1] + c[1]) / 2 - f * .4];
    const dentro = (x, y) => Math.atan2(y - cot[1], (x - cot[0]) * s);
    b.poly([raiz, cot, pontas[0], meio(pontas[0], pontas[1], 13), pontas[1], meio(pontas[1], pontas[2], 12), pontas[2], meio(pontas[2], pontas[3], 10), pontas[3]].map(([x, y]) => [x, Math.min(corte, y)]), 'rust', (x, y) => { const a = dentro(x, y), d = Math.hypot(x - cot[0], y - cot[1]); return -.75 + d * .014 - (Math.abs(Math.sin(a * 13 + Math.sin(d * .12) * .5)) < .16 ? .9 : 0) - (Math.abs(Math.sin(d * .17 + a * 3)) < .09 ? .6 : 0) + (H(x >> 2, y >> 2, 3) > .88 ? -.4 : 0); });
    for (let i = 0; i < 7; i++) { const a = .1 + H(i, 51) * 1.5, d = 26 + H(i, 52) * 36, x = cot[0] + s * Math.cos(a) * d, y = cot[1] + Math.sin(a) * d; if (y < corte - 6 && y > 2) b.poly([[x - 2, y - 4], [x + 2, y - 1], [x + 1, y + 6], [x - 3, y + 2]], 'abismo', 1.2); } // rasgos: o céu aparece
    for (const q of pontas) { tentaculo(b, u => [cot[0] + (q[0] - cot[0]) * u, cot[1] + (q[1] - cot[1]) * u - Math.sin(u * 3.14) * 4], 2.6, 1, { corte, n: 44 }); if (q[1] < corte - 4) b.line(q[0], q[1], q[0] + s * 3, q[1] + 5, 2, 'bone', .2); }
    tentaculo(b, u => [raiz[0] + (cot[0] - raiz[0]) * u, raiz[1] + (cot[1] - raiz[1]) * u], 7, 4, { corte, n: 40 }); b.poly([[cot[0] - 3, cot[1]], [cot[0] + 3, cot[1]], [cot[0] + s * 6, cot[1] - 13]], 'bone', .3);
  }
}
/** Peito e ombros, com correntes de navio e uma âncora. */
export function tronco(b, X, dy, corte = 88) {
  cola(b, pronto().busto, Math.round(X) - 106, Math.round(39 + dy), corte);
  for (const [a, c, h, f] of [[-74, 2, 72, 13], [-4, 80, 70, 14], [-60, 52, 66, 20]]) for (let i = 0; i <= 64; i++) { const x = X + a + (c - a) * i / 64, y = h + dy + Math.sin(i / 64 * 3.14) * f; if (y < corte - 2) { const elo = i % 4; b.p(x, y - (elo === 1 ? 1 : 0), 'rust', elo === 3 ? -1 : .9); b.p(x, y + 1, elo === 3 ? 'ink' : 'rust', -.5); } }
}
/** Cabeça. X, Y: centro do crânio. p: {fase, olhos: 0 a 1, claro, falha, corte, mira, espalha, soltos} */
export function cabeca(b, X, Y, t, p) {
  const corte = p.corte ?? 999, E = p.espalha || 0, claro = p.claro || 0, sopro = Math.sin(t * 1.4) * .15;
  cola(b, pronto().cranio[(p.fase || 1) - 1], Math.round(X) - CX, Math.round(Y) - CY, corte, sopro + claro, p.falha || 0); if (p.falha > .6) return;
  // olhos: fendas inclinadas para dentro, no fundo das órbitas
  const A = p.olhos ?? 1; for (const s of [-1, 1]) OLHO.forEach(([x, y, rx, ry], i) => {
    const a = Math.max(0, Math.min(1, A * 3 - i * .7)) * (Math.sin(t * .8 + i * 2 + s) > .985 ? .15 : 1), mira = (p.mira || 0) * rx * .28;
    for (let k = -Math.round(rx); k <= rx; k++) { const u = -k * s / rx, topo = -ry * (.95 - .75 * (u + 1) / 2), baixo = ry * Math.sqrt(Math.max(0, 1 - u * u)) * .9, meio = (topo + baixo) / 2; for (let j = Math.floor(topo) - 1; j <= Math.ceil(baixo) + 1; j++) {
      const aberto = j >= meio + (topo - meio) * a && j <= meio + (baixo - meio) * a && a > .12, d = Math.abs(k - mira); if (!aberto) { b.p(X + s * x + k, Y + y + j, 'ink'); continue; }
      b.p(X + s * x + k, Y + y + j, d < (i ? .6 : 1) ? 'ink' : d < rx * .34 ? 'hot' : d < rx * .62 ? 'fire' : 'ember'); } }
    if (a > .3) for (let k = -Math.round(rx) + 1; k < rx; k++) b.p(X + s * x + k, Y + y + Math.ceil(ry * Math.sqrt(1 - (k / rx) ** 2) * .9) + 2, 'kraken', 1.1); // pálpebra inchada
  });
  // bico no fundo da barba
  const ab = .35 + E * .65 + Math.max(0, Math.sin(t * .6)) * .2; for (let j = -6; j <= 8; j++) for (let k = -10; k <= 10; k++) if ((k / 10) ** 2 + (j / 8) ** 2 < 1 && Y + 33 + j < corte + 20) b.p(X + k, Y + 33 + j, j > 1 && Math.abs(k) < 5 ? 'ember' : 'ink'); b.poly([[X - 6, Y + 27], [X + 6, Y + 27], [X, Y + 36 - ab * 2]], 'bone', x => -.2 - (x - X) * .12); b.poly([[X - 5, Y + 42 + ab * 3], [X + 5, Y + 42 + ab * 3], [X, Y + 36 + ab * 4]], 'bone', -.9);
  // barba em três camadas: fios finos atrás, depois os médios, e os grossos na frente
  const fio = (k, L, r, f, c, y1) => { const x0 = X + k * 25, y0 = Y + 25 + y1 - k * k * 5, s = k < 0 ? -1 : 1; tentaculo(b, u => { const c2 = Math.max(0, u - .72) * 3.6; return [x0 + k * (15 + E * 52) * u + Math.sin(u * 4.6 - t * 1.6 + f) * 6.5 * u + s * Math.sin(c2 * 2.2) * 5, y0 + L * u * (1 - E * .4) - (1 - Math.cos(c2 * 1.9)) * 5]; }, r, .9, { n: 40, corte: p.soltos ? 999 : corte, lado: s, claro: c + claro }); };
  const T = 1 + E * .25; for (let i = 0; i < 7; i++) fio((i - 3) / 2.9, (40 - Math.abs(i - 3) * 2) * T, 1.8, i * 2.3, -.8, 3); for (const i of [0, 5, 1, 4, 2, 3]) fio((i - 2.5) / 2.6, (42 - Math.abs(i - 2.5) * 4) * T, 3.6, i * 1.9 + 1, -.35, 1); for (const i of [0, 4, 1, 3]) fio((i - 2) / 2.2, (37 - Math.abs(i - 2) * 3) * T, 5.2, i * 1.3, .1, 0);
}
/** pose: 0 pendente, 1 cravada no cais, 2 fechada em punho */
export const garra = pose => b => carimba(b, pronto().maos[pose], pose === 2 ? 40 : 50, 46);
/** Farol arrancado, desenhado em qualquer ângulo: base em (x, y), topo na direção a. */
export function farolSolto(b, x, y, a, aceso, k = 1) {
  const c = Math.cos(a), s = Math.sin(a), L = 88 * k; for (let u = -3; u < L; u += .6) for (let v = -13; v <= 13; v += .6) { const f = u / L, w = u < 0 ? 12 - H(Math.round(v), 3) * 5 : f < .74 ? 11 - f * 5 : f < .78 ? 10 : f < .9 ? 6 : 8 * (1 - f) * 10; if (Math.abs(v) > w + 1) continue; const X = x + c * u - s * v, Y = y + s * u + c * v; if (Math.abs(v) > w) b.p(X, Y, 'ink'); else b.p(X, Y, f < .74 ? Math.floor(f * 7) % 3 === 1 ? 'rust' : 'stone' : f < .78 ? 'bronze' : f < .9 ? (Math.abs(v) > 5 ? 'bronze' : aceso ? 'fire' : 'ink') : 'rust', 1.1 - v / 11 * (c >= 0 ? -.8 : .8)); }
}
/** Braço de dois trechos, com músculo, tendões e espinhos. */
export function membro(b, pts, r0, r1, corte = 999) {
  const at = k => { const u = k * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), f = u - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }, N = 80, raio = i => (r0 + (r1 - r0) * i / N) * (1 + .16 * Math.sin(i / N * 12.56 - .6)); // barriga do músculo em cada trecho
  for (const c of [1, 0]) for (let i = 0; i <= N; i++) { const [x, y] = at(i / N), r = raio(i) + c, lim = i < N * .45 ? 87 : corte; for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) { if (k * k + j * j > r * r || y + j >= lim) continue; if (c) { b.p(x + k, y + j, 'ink'); continue; } const nx = k / (r + .5), ny = j / (r + .5), luz = -nx * .62 - ny * .4 + .6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), X = Math.round(x + k), Y = Math.round(y + j); nx > .78 ? b.p(X, Y, 'contra', 1) : b.p(X, Y, 'kraken', -2 + luz * 2.8 - (Math.abs(Math.sin(nx * 4.5 + i * .05)) < .14 ? .6 : 0) + (H(X >> 1, Y >> 1, 2) > .93 ? .6 : 0)); } }
  const [cx, cy] = pts[1]; if (cy < 80) { b.ell(cx, cy, r1 * .8, r1 * .7, 'kraken', .2); for (const d of [-5, 0, 5]) b.poly([[cx + d - 2, cy - r0 + 3], [cx + d + 2, cy - r0 + 3], [cx + d * 1.5, cy - r0 - 7]], 'bone', -.1); }
  for (let i = 12; i < N; i += 11) { const [x, y] = at(i / N), r = raio(i); if (y < 76) craca(b, x - r * .3, y, 1.5); for (let q = 0; q < 4 + H(i, 7) * 8 && y + q < 84; q++) b.p(x + r * .4 + Math.sin(q * .5 + i), y + q, 'mar', -.5); }
}
