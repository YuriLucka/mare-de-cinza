import { H } from './pixel.js';
// Viúva do Sal: um vestido de noiva que virou montanha, um corpo seco no topo e um véu que mostra o vento.
// p: {vento: -1 a 1, para trás ou para a frente dela; bracos: 0 juntos, 1 abertos, 2 erguidos; magra: segunda fase; calor: rachada; gira: cauda; anda}
const veu = (b, x, y, t, v, L, frente) => { // tecido ralo: só metade dos pontos
  const dx = v * .85, dy = 1 - Math.abs(v) * .62, n = Math.hypot(dx, dy), px = -dy / n, py = dx / n;
  for (let q = 0; q < L; q += .7) {
    const o = Math.sin(q * .11 - t * 4.2) * q * .1, cx = x + dx * q + px * o, cy = y + dy * q + py * o, w = 5 + q * .17 + Math.sin(q * .2 + 1) * 1.2;
    if (cy > 0) continue;
    for (let s = -w; s <= w; s += .7) { const X = Math.round(cx + px * s), Y = Math.round(cy + py * s), borda = Math.abs(s) > w - 1 || q > L - 2 - H(s | 0, 4) * 7; if ((X + Y & 1) && !borda || borda && H(X, Y, 3) > .72) continue; b.p(X, Y, 'sal', (frente ? .2 : -.5) + Math.sin(s * 1.1 + q * .06) * .6 + (borda ? .9 : 0)); }
  }
};
const braco = (b, x, y, cx, cy, mx, my, c) => {
  b.line(x, y, cx, cy, 3, 'flesh', c + .3); b.line(cx, cy, mx, my, 2, 'flesh', c + .6); b.ell(cx, cy, 2, 2, 'sal', c - .4);
  const a = Math.atan2(my - cy, mx - cx); for (const k of [-.5, -.15, .2, .55]) { const l = 7 - Math.abs(k) * 4; b.line(mx, my, mx + Math.cos(a + k) * l, my + Math.sin(a + k) * l, 1, 'sal', c); }
};
const ponta = (b, x, y, h, w, a, c) => { const X = x + a * h; b.poly([[x - w, y], [X, y - h], [x, y]], 'sal', c + .9); b.poly([[x, y], [X, y - h], [x + w, y]], 'sal', c - .7); };
const cabeca = (b, x, y, t, calor) => { // rosto afundado, flores secas na testa
  b.ell(x, y, 5, 6.5, 'sal', .1); b.rect(x + 1, y - 2, 3, 3, 'ink'); b.rect(x - 3, y - 2, 2, 3, 'ink'); b.line(x + 2, y + 1, x + 2, y + 6, 1, 'cloth', .6); b.line(x - 2, y + 1, x - 2, y + 5, 1, 'cloth', .6); b.ell(x + 1, y + 4, 1.4, 1.8, 'ink'); if (calor) { b.p(x + 2, y - 1, 'ember'); b.p(x - 2, y - 1, 'ember'); }
  for (let i = 0; i < 5; i++) b.ell(x - 5 + i * 2.6, y - 5 - Math.sin(i * .8) * 1.6, 1.5, 1.5, i % 2 ? 'rust' : 'bronze', .8);
};

export function viuva(b, t, p) {
  const s = Math.sin(t * 1.3) * 1.1, v = p.vento, g = p.bracos || 0, d = p.calor ? 5 : 0, Y = y => y + s + d;
  if (p.magra) {
    const a = p.anda || 0, w = a ? Math.cos(a) * 8 : 0;
    veu(b, -1, Y(-92), t, v || .1, 88, false);
    for (const [x, k, c] of [[3, w, -.5], [-3, -w, .2]]) { b.line(x, Y(-42), x + k * .5 + 3, -21, 3, 'flesh', c); b.line(x + k * .5 + 3, -21, x + k, -2, 2, 'flesh', c + .3); b.rect(x + k - 2, -2, 7, 2, 'sal', c); b.ell(x + k * .5 + 3, -21, 2, 2, 'sal', c); }
    b.poly([[-6, Y(-80)], [6, Y(-81)], [3, Y(-60)], [7, Y(-42)], [-7, Y(-42)], [-4, Y(-60)]], 'cloth', (x, y) => .7 - x * .09 + (Math.round(y) % 5 === 0 ? -.7 : 0));
    for (let i = 0; i < 11; i++) { const x = -7 + i * 1.4, l = 14 + H(i, 6) * 18, o = v * l * .5 + Math.sin(t * 3 + i) * 2; b.line(x, Y(-43), x + o, Y(-43 + l), i % 3 ? 1 : 2, i % 2 ? 'sal' : 'cloth', i % 2 ? -.3 : .4); }
    for (const [x, y, h, q] of [[-7, -78, 10, -.5], [-4, -80, 13, -.25], [7, -79, 9, .5], [4, -44, 7, .4], [-6, -46, 8, -.4]]) ponta(b, x, Y(y), h, 2.5, q, 0);
    braco(b, -5, Y(-77), ...(g === 1 ? [-22, Y(-86), -34, Y(-74)] : g === 2 ? [-15, Y(-94), -12, Y(-112)] : [-13, Y(-62), -8, Y(-46)]), -.5);
    b.line(0, Y(-80), 2, Y(-88), 3, 'flesh', .2); cabeca(b, 3, Y(-94), t, p.calor); braco(b, 5, Y(-77), ...(g === 1 ? [22, Y(-84), 38, Y(-70)] : g === 2 ? [17, Y(-93), 19, Y(-112)] : [15, Y(-63), 12, Y(-47)]), .3); return;
  }
  veu(b, -3, Y(-100), t, v || -.1, 62, false);
  // vestido: camadas de sal, com a cauda longa atrás
  const gira = p.gira || 0, E = y => 8 + Math.pow((y + 68) / 68, 1.5) * (46 + gira * 22), D = y => 8 + Math.pow((y + 68) / 68, 1.7) * (31 + gira * 26);
  for (let y = -68; y <= 0; y++) { const l = E(y), r = D(y), k = (y + 68) / 68, camada = (y + 68) % 17, o = Math.sin(y * .1 + t) * .5; for (let x = -Math.round(l); x <= r; x++) {
    const n = x < 0 ? x / l : x / r, dobra = Math.sin(n * 9 + Math.floor((y + 68) / 17) * 1.9 + gira * 5); if (y > -3 && H(x >> 1, 3) > .6 + (y + 3) * -.2) continue;
    b.p(x + o, y + (y < -60 ? s + d : 0), 'sal', .35 - Math.abs(n + .28) * 1.25 + dobra * .45 + (camada < 2 ? .9 : camada > 14 ? -1.1 : 0) + (H(x >> 1, y >> 1, 4) > .93 ? .8 : 0) - k * .15);
  } }
  for (let c = 1; c < 4; c++) { const y = -68 + c * 17, l = E(y), r = D(y); for (let i = 0; i < 5 + c * 3; i++) { const x = -l + (l + r) * (i + H(i, c) * .8) / (5 + c * 3); if (H(i, c, 2) > .45) ponta(b, x, y + 1, 4 + H(i, c, 5) * 6, 2, x * .012, x > r * .4 ? -.9 : -.1); } }
  for (const [x, h, q] of [[-50, 10, -.5], [-43, 16, -.35], [-34, 9, -.2], [33, 9, .4], [27, 14, .25]]) ponta(b, x * (1 + gira * .3), 0, h, 3.5, q, x > 0 ? -.7 : 0);
  if (p.calor) for (const a of [[[-4, -60], [2, -46], [-6, -34], [3, -20], [-3, -4]], [[2, -46], [13, -36], [17, -22]], [[-6, -34], [-19, -24], [-25, -8]]]) for (let i = 0; i + 1 < a.length; i++) { b.line(...a[i], ...a[i + 1], 2, 'ember'); b.line(...a[i], ...a[i + 1], 1, 'fire'); }
  // corpo seco, escuro contra o sal
  b.poly([[-7, Y(-88)], [7, Y(-89)], [4, Y(-74)], [8, Y(-63)], [-8, Y(-63)], [-4, Y(-74)]], 'cloth', (x, y) => .6 - x * .08 + (Math.round(y) % 4 === 0 ? -.7 : 0)); for (const x of [-7, 7]) { ponta(b, x, Y(-86), 8, 2.5, x * .06, 0); ponta(b, x * .6, Y(-87), 5, 2, x * .05, 0); }
  braco(b, -6, Y(-85), ...(g === 1 ? [-24, Y(-94), -38, Y(-80)] : g === 2 ? [-18, Y(-102), -14, Y(-119)] : [-14, Y(-73), 1, Y(-71)]), -.4);
  b.line(0, Y(-88), 3, Y(-96), 3, 'flesh', .2); cabeca(b, 4, Y(-101) + (g === 2 ? -2 : 1), t, p.calor);
  braco(b, 6, Y(-85), ...(g === 1 ? [24, Y(-92), 42, Y(-77)] : g === 2 ? [19, Y(-101), 22, Y(-118)] : [16, Y(-74), 5, Y(-69)]), .3); if (!g) { b.rect(8, Y(-69), 2, 2, 'fire'); b.p(9, Y(-70), 'hot'); } // a aliança
}
export const estatua = (treme, nova) => b => { // alguém que ficou: vulto ajoelhado, coberto de sal
  const h = Math.min(1, nova * 4), y = v => v * h; b.poly([[-10, 0], [-8, y(-14)], [-5, y(-23)], [5, y(-24)], [9, y(-12)], [11, 0]], 'sal', (x, v) => .5 - x * .09 + (Math.round(x * 1.3 + v * .5 + 90) % 6 === 0 ? -.9 : 0));
  b.ell(1, y(-28), 5, 6 * h, 'sal', .3); b.rect(2, y(-29), 3, 2, 'stone', .2); b.line(-5, y(-19), 6, y(-12), 3, 'sal', .9); b.line(6, y(-12), 8, y(-20), 2, 'sal', .6); for (const [x, q] of [[-9, -.4], [9, .4], [4, .1]]) ponta(b, x, 1, 7 * h, 2.5, q, 0); if (treme) { b.line(-2, y(-24), 2, y(-12), 1, 'ember'); b.line(2, y(-12), -3, y(-3), 1, 'ember'); }
};
export const cristal = (k, i) => b => { const h = 24 * Math.min(1, k * 14) * Math.min(1, (0.5 - k) * 6); for (const [x, m, q] of [[-6, .6, -.35], [5, .7, .3], [0, 1, i % 2 ? .1 : -.1]]) ponta(b, x, 0, h * m, 4, q, .3); };
export const braseiro = (aceso, pronto, t) => b => {
  for (const x of [-7, 7]) b.line(x * .5, -14, x, 0, 2, 'stone', -.6); b.line(0, -14, 0, 0, 2, 'stone', -.9); b.poly([[-10, -20], [10, -20], [6, -13], [-6, -13]], 'rust', -.2); b.rect(-11, -21, 23, 2, 'bronze', .7);
  if (aceso) { const s = Math.sin(t * 9) * 2; b.poly([[-8, -21], [8, -21], [3 + s, -34], [-1 + s, -40], [-4, -31]], 'ember'); b.poly([[-5, -21], [5, -21], [1 + s, -32]], 'fire'); b.ell(0, -23, 3, 3, 'hot'); } else if (pronto) for (const x of [-6, -2, 2, 6]) b.ell(x, -21, 1.6, 1.4, x % 4 ? 'ember' : 'rust', 1);
};
/** Salina ao amanhecer: tanques rasos, montes de sal e um moinho parado. */
export function salina(b) {
  for (let y = 0; y < 88; y++) for (let x = 0; x < 320; x++) { const n = Math.sin(x * .02 + Math.sin(y * .12) * 1.8) * Math.sin(y * .2 + x * .008), q = Math.hypot(x - 96, (y - 84) * 1.2); b.p(x, y, 'aurora', -1.1 + y / 88 * 2.3 - Math.min(1.2, q / 190) + (n > .4 ? .7 : 0)); }
  b.ell(96, 82, 17, 17, 'hot'); for (let y = 66; y < 84; y += 4) b.rect(78, y, 37, 1, 'aurora', 1.8);
  for (const [x, h, w] of [[20, 20, 34], [58, 12, 24], [150, 16, 32], [196, 25, 42], [248, 15, 30], [300, 24, 40]]) for (let y = 0; y < h; y++) { const l = w * y / h; for (let i = -l; i <= l; i++) b.p(x + i, 86 - h + y, 'sal', -.9 - i / w * 1.1 + (H((x + i) >> 1, y, 5) > .85 ? .6 : 0)); }
  b.poly([[268, 86], [272, 44], [286, 44], [291, 86]], 'wood', (x, y) => -.2 + (y % 5 === 0 ? -.8 : 0) - (x - 278) * .06); b.poly([[269, 45], [289, 45], [279, 34]], 'rust', -.4); for (let i = 0; i < 4; i++) { const a = .5 + i * 1.571, c = Math.cos(a), s = Math.sin(a); b.line(279, 46, 279 + c * 31, 46 + s * 31, 2, 'wood', -.5); for (let q = 9; q < 30; q += 4) b.line(279 + c * q, 46 + s * q, 279 + c * q - s * 7, 46 + s * q + c * 7, 1, 'cloth', .3); b.line(279 + c * 9 - s * 7, 46 + s * 9 + c * 7, 279 + c * 29 - s * 7, 46 + s * 29 + c * 7, 1, 'wood', -.5); }
  // chão em placas, com rachaduras irregulares
  for (let y = 85; y < 180; y++) for (let x = 0; x < 320; x++) {
    let a = 99, z = 99, m = 0; const gx = Math.floor(x / 24), gy = Math.floor(y / 13); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = gx + i, r = gy + j, d = Math.hypot((q + .2 + H(q, r, 1) * .6) * 24 - x, ((r + .2 + H(q, r, 2) * .6) * 13 - y) * 1.8); if (d < a) { z = a; a = d; m = H(q, r, 3); } else if (d < z) z = d; }
    const raso = m > .84; b.p(x, y, raso ? 'aurora' : 'sal', z - a < 1.5 ? (raso ? 1.2 : -1.5) : raso ? .2 + ((x * .3 + y * 2 | 0) % 7 === 0 ? 1 : 0) : -.75 + m * .5 + (z - a < 3.2 ? .5 : 0));
  }
  for (let y = 86; y < 128; y++) for (let i = -9 - (y - 86) * .35; i < 9 + (y - 86) * .35; i++) if (H(Math.round(i) >> 1, y, 9) > .25) b.tint(96 + i, y, .9 * (1 - (y - 86) / 44)); // rasto do sol
  for (let x = 8; x < 312; x++) { const k = (x - 8) % 61 / 61; b.p(x, 84 + Math.sin(k * 3.14) * 5, 'wood', .6); }
  b.spr(214, 94, q => { q.poly([[-15, -13], [13, -13], [9, -4], [-11, -4]], 'wood', (x, y) => .3 + (Math.round(y) % 4 === 0 ? -.9 : 0)); q.poly([[-13, -13], [11, -13], [2, -22], [-5, -21]], 'sal', x => .3 - x * .08); q.ell(-6, -3, 4, 4, 'rust', .4); q.ell(-6, -3, 1.5, 1.5, 'ink'); q.line(10, -11, 24, -16, 2, 'wood', .6); });
  b.line(34, 97, 42, 66, 1, 'wood', .8); b.rect(37, 64, 11, 2, 'wood', .4); for (const [x, y] of [[24, 98], [140, 93], [296, 99]]) b.spr(x, y, q => { for (let j = 0; j < 10; j++) for (let i = -j; i <= j; i++) q.p(i * 1.1, j - 10, 'sal', .6 - i * .13); });
  b.shade(160, 87, 170, 4, -.5); for (const [x, h] of [[8, 20], [312, 24], [130, 12]]) b.spr(x, 98, q => { q.line(0, 0, 1, -h, 3, 'wood', .2); q.ell(0, 0, 6, 2.5, 'sal', .4); });
  return b;
}
