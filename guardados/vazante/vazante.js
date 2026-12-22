import { Buf, H, BAY } from './pixel.js';
// A Vazante: uma concha em espiral do tamanho de uma catedral, com o mar e um afogado dentro da boca.
const LB = 340, AB = 190, CX = 170, CY = 78, RAIO = 72, PASSO = Math.log(2.5) / 6.283, FIM = 2.25;
export const BOCA_REL = [-25, 46]; // boca em relação ao centro da espiral

// volta da espiral em que cai o ponto: fração da volta (0 dentro, 1 fora) e ângulo total
function espiral(dx, dy) {
  const r = Math.hypot(dx, dy), th = Math.atan2(dy, dx); let fora = th; while (fora <= FIM - 6.283) fora += 6.283; while (fora > FIM) fora -= 6.283;
  const R = RAIO * Math.exp(PASSO * (fora - FIM)); if (r > R) return null;
  const n = Math.log(R / Math.max(r, 1.2)) / Math.log(2.5), v = Math.floor(n); return { k: 1 - (n - v), a: fora - v * 6.283, v, r };
}
const concha = racha => {
  const b = new Buf(LB, AB);
  for (let y = 0; y < AB; y++) for (let x = 0; x < LB; x++) {
    const e = espiral(x - CX, y - CY); if (!e) continue;
    const nervura = Math.sin(e.a * 17), luz = -((x - CX) * .5 + (y - CY) * .9) / RAIO; // luz do alto, à esquerda
    let c = .15 + Math.sin(e.k * 3.14) * 1.5 + luz * .95 + (nervura > .72 ? .6 : nervura < -.8 ? -.9 : 0) - e.v * .2; if (e.k < .09) c = -2; if (e.k > .9) c -= .7; if (H(x >> 1, y >> 1, 8) > .94) c -= .7;
    b.p(x, y, 'nacar', c);
  }
  for (let i = 0; i < 70; i++) { const a = H(i, 1) * 6.283, r = RAIO * (.5 + H(i, 2) * .42), x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r, s = 1 + H(i, 3) * 2; if (y > CY - 10 && espiral(x - CX, y - CY)) { b.ell(x, y, s, s, 'bone', -.6); b.p(x, y, 'ink'); } } // cracas embaixo
  for (let i = 0; i < 26; i++) { const x = CX - 62 + i * 5, h = 5 + H(i, 5) * 16; for (let y = 0; y < AB; y++) if (espiral(x - CX, y - CY) && !espiral(x - CX, y - 1 - CY)) { for (let q = 0; q < h; q++) if (espiral(x - CX, y + q - CY)) b.p(x + Math.sin(q * .4 + i) * 1.4, y + q, 'mar', .1 - q * .05); break; } } // limo escorrido do topo
  const corta = (ps, t) => { const antes = b.m.slice();  for (let i = 0; i + 1 < ps.length; i++) { b.line(CX + ps[i][0], CY + ps[i][1], CX + ps[i + 1][0], CY + ps[i + 1][1], t + 1, 'ink'); b.line(CX + ps[i][0], CY + ps[i][1], CX + ps[i + 1][0], CY + ps[i + 1][1], t, t > 1 ? 'hot' : 'eye'); } for (let i = 0; i < antes.length; i++) if (!antes[i]) b.m[i] = 0; };
  if (racha) { corta([[12, -61], [6, -47], [17, -35], [10, -22], [20, -10]], 1); corta([[17, -35], [32, -30], [41, -17]], 1); }
  if (racha > 1) { corta([[-33, -42], [-24, -28], [-31, -14], [-20, -3]], 2); corta([[41, -17], [49, 2], [40, 17], [47, 31]], 2); corta([[-24, -28], [-10, -30], [6, -47]], 1); }
  return b;
};
let CONCHAS;
// cola um desenho grande com contorno; corte: não desenha abaixo desta linha
function cola(b, o, X, Y, corte, claro = 0, falha = 0) {
  for (let y = 1; y < o.h - 1; y++) { const y2 = y + Y; if (y2 < 0 || y2 >= Math.min(b.h, corte)) continue; for (let x = 1; x < o.w - 1; x++) {
    const x2 = x + X; if (x2 < 0 || x2 >= b.w) continue; const i = y * o.w + x, z = y2 * b.w + x2, m = o.m[i]; if (falha && BAY[(y2 & 3) * 4 + (x2 & 3)] + .5 < falha) continue;
    if (m) { b.m[z] = m; b.b[z] = o.b[i] + claro; } else if (o.m[i + 1] || o.m[i - 1] || o.m[i + o.w] || o.m[i - o.w]) b.p(x2, y2, 'ink');
  } }
}
/** p: {racha: 0 a 2, abre: 0 a 1, acesas: 0 a 1, corte, claro, falha, morre} X, Y: centro da espiral */
export function cabeca(b, X, Y, t, p) {
  CONCHAS ??= [concha(0), concha(1), concha(2)]; const corte = p.corte ?? 999, P = (x, y, m, c) => { if (Y + y < corte) b.p(X + x, Y + y, m, c); };
  cola(b, CONCHAS[p.racha || 0], Math.round(X) - CX, Math.round(Y) - CY, corte, p.claro || 0, p.falha || 0); if (p.falha > .6) return;
  // janelas: uma luz por afogado, acesas do centro para fora
  for (let i = 0; i < 26; i++) { const a = FIM - .9 - i * .42, r = RAIO * Math.exp(PASSO * (a - FIM)) * .68, x = Math.cos(a) * r, y = Math.sin(a) * r, s = r > 26 ? 2 : r > 12 ? 1 : 0, on = (26 - i) / 26 <= (p.acesas ?? 1) * 1.04 && Math.sin(t * 1.7 + i * 2.4) > -.93; for (let j = -s - 1; j <= s + 1; j++) for (let k = -s; k <= s; k++) P(x + k, y + j, Math.abs(j) === s + 1 && Math.abs(k) === s && s ? 'nacar' : on ? (j || k ? 'eye' : 'hot') : 'ink', -1); }
  const [bx, by] = BOCA_REL, A = p.abre ?? .6, rx = 25 + A * 3, ry = 14 + A * 9; // boca: um poço com água dentro
  for (let j = -ry - 3; j <= ry + 3; j++) for (let i = -rx - 3; i <= rx + 3; i++) {
    const q = (i / rx) ** 2 + (j / ry) ** 2; if (q > 1.28) continue;
    if (q > 1) P(bx + i, by + j, 'nacar', 1.5 - j * .05 + (H(i + 60, j + 60) > .8 ? -1 : 0)); else { const n = j + Math.sin(i * .25 + t * 2) * 1.5; n > ry * .35 ? P(bx + i, by + j, 'mar', n < ry * .35 + 1.5 ? 2.4 : -.2 - q * .7 + Math.sin(i * .4 + j + t * 3) * .4) : P(bx + i, by + j, 'abismo', -1.2 + (1 - q) * 1.1); }
  }
  for (let i = -5; i <= 5; i++) { const x = i * 4.6, e = Math.sqrt(1 - (x / rx) ** 2) * ry, l = 5 + H(i + 9, 4) * 6; for (let q = 0; q < l; q++) for (let k = -1; k <= 1; k++) if (Math.abs(k) < 1.6 - q / l * 1.6) P(bx + x + k, by - e + q, 'bone', .6 - k * .6); }
  // o primeiro faroleiro, preso pela cintura na água, ainda segura a lanterna apagada
  const s = Math.sin(t * 1.1) * 1.3, L = (x0, y0, x1, y1, w, m, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) P(bx + x0 + (x1 - x0) * i / n + k, by + y0 + (y1 - y0) * i / n, m, c - k * .4); };
  L(-2 + s, -5, -3, 7, 5, 'flesh', 1.1); for (const y of [-2, 1, 4]) L(-2 + s * .6, y, 2 + s * .6, y, 1, 'flesh', -.8); L(-2 + s, -5, -11 + s, -10 - A * 2, 2, 'flesh', 1.1); L(-11 + s, -10 - A * 2, -14 + s, -2, 2, 'flesh', .9); L(3 + s, -5, 11 + s, -2, 2, 'flesh', .5); L(11 + s, -2, 13 + s, 5, 2, 'flesh', .4);
  for (let j = -4; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j * .8 < 11) P(bx + s * 1.4 + i, by - 10 + j, 'bone', .9 - i * .25); P(bx + s * 1.4 - 2, by - 10, 'ink'); P(bx + s * 1.4 + 1, by - 10, 'ink'); P(bx + s * 1.4, by - 8, 'ink'); for (let i = -4; i < 5; i++) L(i + s * 1.4, -14 + Math.abs(i) * .4, i * 1.5 + s, -6 + H(i + 5) * 7, 1, 'cloth', .5);
  for (let j = 0; j < 6; j++) for (let i = -2; i < 3; i++) P(bx - 14 + s + i, by - 1 + j, j % 5 === 0 || Math.abs(i) === 2 ? 'bronze' : p.morre ? 'hot' : 'ink', 1);
  if (A > .3) for (const [x, l] of [[-18, 13], [-7, 22], [9, 17], [19, 10]]) for (let q = 0; q < l * A * 1.5; q++) if ((q * 2 + (t * 22 | 0) + x) % 5) { P(bx + x, by + ry * .86 + q, 'eye'); P(bx + x + 1, by + ry * .86 + q, 'mar', 2); } // o mar escorre
}
// membro roliço com contorno, tendões e cracas
export function membro(b, pts, r0, r1, corte = 999) {
  const n = 60, at = k => { const u = k * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), f = u - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
  for (const c of [1, 0]) for (let i = 0; i <= n; i++) { const [x, y] = at(i / n), r = r0 + (r1 - r0) * i / n + c; for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) if (k * k + j * j <= r * r && y + j < (i < n * .45 ? 87 : corte)) c ? b.p(x + k, y + j, 'ink') : b.p(x + k, y + j, 'afogado', .75 - k / r * .9 - j / r * .5 + (Math.abs(k - r * .2) < .7 ? -.7 : 0) + (H((x + k) >> 1, (y + j) >> 1, 2) > .9 ? -.8 : 0)); }
  for (let i = 6; i < n; i += 7) { const [x, y] = at(i / n); if (y < corte - 8) for (let q = 0; q < 5 + H(i, 7) * 9; q++) b.p(x + r0 * .5 + Math.sin(q * .5 + i) * 1.3, y + q, i % 2 ? 'mar' : 'cloth', .3); }
}
/** pose: 0 pendente no ar, 1 espalmada no cais, 2 de lado, varrendo */
export const mao = (pose, t, claro = 0) => b => {
  const D = (x, y, a, l, w, c) => { const jx = x + Math.cos(a) * l * .55, jy = y + Math.sin(a) * l * .55, a2 = a + (pose === 1 ? .1 : pose === 2 ? .25 : .35) * Math.sign(Math.cos(a) || 1), ex = jx + Math.cos(a2) * l * .5, ey = jy + Math.sin(a2) * l * .5; b.line(x, y, jx, jy, w, 'afogado', c); b.line(jx, jy, ex, ey, w - 1, 'afogado', c + .15); b.ell(jx, jy, w * .55, w * .5, 'afogado', c + .7); b.line(ex, ey, ex + Math.cos(a2) * 4, ey + Math.sin(a2) * 4, 2, 'bone', .3); };
  const s = Math.sin(t * 2) * .05, C = claro;
  if (pose === 1) { for (const [x, a, l] of [[-13, 2.75, 22], [-9, 2.3, 24], [0, 1.65, 17], [9, .95, 22], [13, .35, 22]]) D(x, -7, a, l, 5, .3 + C); b.ell(0, -11, 17, 9, 'afogado', .5 + C); for (const x of [-8, -2, 5]) b.line(x, -18, x * 1.5, -6, 1, 'afogado', -.9); }
  else if (pose === 2) { for (const [y, l] of [[-28, 20], [-20, 25], [-12, 25], [-5, 20]]) D(8, y, -.06 + s, l, 5, .3 + C); b.ell(0, -17, 13, 16, 'afogado', .4 + C); D(-2, -32, -.9, 17, 5, .4); for (const y of [-24, -16, -8]) b.line(-6, y, 8, y, 1, 'afogado', -.8); }
  else { for (const [x, a, l] of [[-12, 2.25, 22], [-7, 1.85, 27], [0, 1.6, 29], [7, 1.3, 26], [12, .75, 20]]) D(x, -18, a + s, l, 5, .3 + C); b.ell(0, -22, 15, 11, 'afogado', .5 + C); for (const x of [-7, 0, 6]) b.line(x * .6, -31, x, -15, 1, 'afogado', -.9); }
  b.ell(5, pose === 2 ? -8 : pose ? -14 : -25, 2, 2, 'bone', -.2); b.ell(-6, pose === 2 ? -22 : pose ? -9 : -20, 1.5, 1.5, 'bone', -.2);
};
export const afogado = k => b => { const h = Math.sin(Math.min(1, k / .7) * 3.14); for (const [x, l, a] of [[-9, 20, -.2], [0, 28, 0], [8, 22, .2]]) { const y = -l * h; b.line(x, 2, x + a * l, y, 3, 'afogado', .4); for (const q of [-.9, -.35, .2, .75]) b.line(x + a * l, y, x + a * l + Math.sin(q) * 7, y - Math.cos(q) * 7 * h, 1, 'afogado', 1.2); } };
export const manivela = (pronta, t) => b => { b.rect(-7, -5, 15, 5, 'stone', .7); b.rect(-2, -24, 5, 19, 'bronze', .2); const a = pronta ? t * 1.2 : .7; for (let i = 0; i < 24; i++) b.p(Math.cos(i * .262) * 9, -25 + Math.sin(i * .262) * 9, pronta ? 'fire' : 'bronze', .9); for (let i = 0; i < 3; i++) b.line(-Math.cos(a + i * 1.047) * 10, -25 - Math.sin(a + i * 1.047) * 10, Math.cos(a + i * 1.047) * 10, -25 + Math.sin(a + i * 1.047) * 10, 1, pronta ? 'fire' : 'bronze', 1); b.ell(0, -25, 2.5, 2.5, pronta ? 'hot' : 'rust', 1); };

/** Cais final. volta: 0 é a noite com o mar seco; 1 é o amanhecer com o mar de volta. */
export function caisFinal(b, volta) {
  const ceu = volta ? 'aurora' : 'abismo';
  for (let y = 0; y < 72; y++) for (let x = 0; x < 320; x++) { // nuvens em redemoinho em volta dela
    const dx = x - 175, dy = (y - 34) * 1.9, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = volta ? Math.sin(x * .025 + Math.sin(y * .15) * 1.5) * Math.sin(y * .23) : Math.sin(a * 3 + r * .055) + Math.sin(a * 7 - r * .09) * .35;
    b.p(x, y, ceu, (volta ? -.2 + y / 72 * 2.6 : .7 - r / 260 + y / 72 * .5) + (n > .55 ? .8 : n < -.6 ? -.7 : 0));
  }
  if (volta) { b.ell(96, 70, 17, 17, 'hot'); for (let y = 56; y < 70; y += 4) b.rect(79, y, 35, 1, 'aurora', 2); }
  for (let y = 68; y < 92; y++) for (let x = 0; x < 320; x++) { const s = Math.sin(x * .07 + y * 1.1) + Math.sin(x * .03 - y * .7), sol = volta && Math.abs(x - 96) < 8 + (y - 68) * .7 && (x + y * 3) % 5 < 3; b.p(x, y, sol ? 'hot' : volta ? 'water' : s > 1.4 ? 'water' : 'mud', volta ? .8 + (s > 1 ? 1.4 : 0) - (y - 68) * .03 : s > 1.4 ? .7 : -.4 + (y - 68) * .03 + (H(x >> 1, y, 3) - .5)); }
  if (!volta) for (const [x, s, q] of [[42, 9, 1], [112, 6, -1], [226, 7, 1], [262, 11, -1]]) { for (let i = -s; i <= s; i++) b.line(x + i, 79 - s * .3 + Math.abs(i) * .1, x + i * .7, 80, 1, 'wood', -.4); b.line(x, 79, x + q * 4, 79 - s * 1.7, 1, 'wood', -.2); for (let i = -2; i < 3; i++) b.line(x + i * 3, 78, x + i * 3.6, 73, 1, 'wood', -.3); } // frota no fundo seco
  // farol à direita, com a casa ao pé
  b.poly([[283, 90], [287, 27], [301, 27], [306, 90]], 'stone', (x, y) => 1.2 - (x - 284) * .12 + (y % 6 === 0 ? -.7 : 0)); for (const y of [38, 64]) for (let q = 0; q < 8; q++) for (let x = 284 - (y - 27) * .03; x < 304; x++) b.p(x, y + q, 'rust', 1.1 - (x - 284) * .12); b.rect(283, 25, 23, 3, 'bronze', .8); b.rect(288, 13, 13, 12, 'ink'); for (const x of [287, 294, 301]) b.rect(x, 12, 1, 13, 'bronze', 1); b.poly([[285, 13], [304, 13], [295, 4]], 'rust', .6); b.line(295, 4, 295, 0, 1, 'bronze', 1); b.rect(293, 52, 4, 6, 'ink'); b.rect(291, 78, 7, 12, 'wood', -.4);
  // cais de pedra lavrada, com a beirada gasta
  for (let y = 88; y < 180; y++) for (let x = 0; x < 320; x++) { const d = (y - 88) / 92, h = y < 97 ? 9 : y < 109 ? 12 : y < 124 ? 15 : y < 142 ? 18 : y < 163 ? 21 : 24, y0 = y < 97 ? 88 : y < 109 ? 97 : y < 124 ? 109 : y < 142 ? 124 : y < 163 ? 142 : 163, l = h * 2.1, q = Math.floor((x + y0 * 7) / l), i = (x + y0 * 7) % l, j = y - y0, junta = j === 0 || i < 1, m = H(q, y0), lasca = H(x >> 1, y >> 1, 6) > .965, poca = Math.sin(x * .045 + y0) + Math.sin(x * .019 + y * .2) > 1.55; b.p(x, y, poca ? 'water' : 'cobble', junta ? -1.4 : poca ? .5 + (y % 3 === 0 ? .7 : 0) : (m - .5) * .9 + (j === 1 || i < 2 ? .6 : 0) - (lasca ? 1.1 : 0) + d * .1); }
  for (let x = 0; x < 320; x++) { const f = H(x >> 3, 2) * 3; b.rect(x, 86 + f * .5, 1, 4, 'stone', 1.2 - (x % 23 === 0 ? 1.6 : 0)); if (H(x, 9) > .6) b.rect(x, 90, 1, H(x, 4) * 5, 'water', .1); }
  for (const x of [20, 98, 208]) b.spr(x, 97, q => { q.rect(-4, -10, 9, 10, 'rust', .2); q.ell(0, -11, 6, 2.5, 'rust', .9); q.chain([[4, -5], [16, -1], [27, -3]], 'stone'); });
  b.shade(294, 91, 20, 4, -1); return b;
}
