// Como cada chefe morre e no que se transforma. k: de 0 a 1 ao longo da morte; depois de 1, o que sobra fica no cenário.
// Tudo em coordenadas do sprite grande, com os pés no zero.
import { H } from './pixel.js';

const lim = v => Math.max(0, Math.min(1, v));
const fase = (k, a, b) => lim((k - a) / (b - a));

// --- Sineira: o sino racha e se abre; ela ajoelha e vira bronze.
/** Metade do sino caída de lado. lado: -1 esquerda, 1 direita; a: abertura de 0 a 1. */
export function meioSino(b, lado, a) {
  const g = lado * a * 0.22, px = lado * 44, py = -3, c = Math.cos(g), sn = Math.sin(g), dx = lado * a * 16, cai = a * 12; // tomba para fora, girando pela beira de baixo
  const vira = ([x, y]) => { const u = x - px, v = y - py; return [px + dx + u * c - v * sn, Math.min(0, py + cai + u * sn + v * c)]; };
  const PERFIL = [[-76, 11], [-66, 15], [-40, 22], [-16, 30], [-7, 44], [-3, 44]];
  const perfil = y => { for (let k = 1; k < PERFIL.length; k++) { const [ya, xa] = PERFIL[k - 1], [yb, xb] = PERFIL[k]; if (y <= yb) return xa + (xb - xa) * (y - ya) / (yb - ya); } return 44; }; // raio do sino em cada altura
  const corte = y => 2 + (Math.floor(-y / 6) % 2 ? 3 : 0) + H(Math.floor(-y / 6), lado + 3, 5) * 3; // a beira partida, dentada
  const fora = [], dentro = [];
  for (let y = -76; y <= -3; y += 2) { fora.push([lado * perfil(y), y]); dentro.push([lado * corte(y), y]); }
  fora.push([lado * 44, -3]);
  const casca = [...fora, ...dentro.reverse()].map(vira);
  b.poly(casca, 'bronze', (x, y) => .2 + (Math.abs(x) > 26 ? -.5 : 0) + ((Math.round(y) + 66) % 18 === 0 ? 1 : 0) + (H(x | 0, y >> 2, 3) > .92 ? -.8 : 0));
  // o lado de dentro, escuro, aparece junto à quebra
  const oco = []; for (let y = -74; y <= -5; y += 2) oco.push([lado * corte(y), y]); for (let y = -5; y >= -74; y -= 2) oco.push([lado * (corte(y) + 4 + (-y) * .04), y]);
  b.poly(oco.map(vira), 'bronze', -1.6);
  // aro grosso da boca e dois frisos
  for (const [y0, l] of [[-5, 3], [-48, 1], [-66, 1]]) for (let k = 0; k < l; k++) { const y = y0 - k, xa = corte(y) + 4, xb = perfil(y); const [p0, p1] = [vira([lado * xa, y]), vira([lado * xb, y])]; b.line(p0[0], p0[1], p1[0], p1[1], 1, 'bronze', k === 0 ? 1.3 : .8); }
  // brilho na curva
  for (let y = -70; y < -10; y += 1) { const [x0, y0] = vira([lado * (perfil(y) * .55), y]); if (H(y, lado, 6) > .35) b.p(x0, y0, 'bronze', 1.4 - (y + 70) * .012); }
  const [x0, y0] = vira([lado * corte(-76), -76]), [x1, y1] = vira([lado * corte(-3), -3]); if (a < 0.6) b.line(x0, y0, x1, y1, 1, 'ember', 0); // a racha ainda em brasa
}
/** Ela, ajoelhada. bronze: 0 carne, 1 estátua. */
export function ajoelhada(b, t, bronze) {
  const m = q => bronze >= 1 || H(q, 7) < bronze ? 'bronze' : q % 2 ? 'cloth' : 'flesh', v = bronze >= 1 ? .3 : 0;
  b.poly([[-12, 0], [10, 0], [8, -9], [-9, -12]], m(1), (x) => .2 - x * .05 + v); // pernas dobradas
  b.poly([[-8, -10], [7, -9], [6, -34], [-6, -36]], m(2), x => .1 - x * .07 + v); // tronco curvado
  b.line(-6, -32, 4, -22, 3, m(3), v); b.line(6, -32, 4, -22, 3, m(4), v + .2); b.ell(4, -21, 3, 3, m(5), v + .4); // mãos juntas
  b.ell(3, -41, 6, 7, bronze >= 1 ? 'bronze' : 'bone', bronze >= 1 ? .5 : -.4); b.ell(5, -38, 2, 2, 'ink'); // cabeça baixa
  for (let i = 0; i < 9; i++) { const x = -4 + i * 1.4; b.line(x, -46, x - 3 + (bronze >= 1 ? 0 : Math.sin(t + i)), -30 + H(i, 4) * 12, 1, bronze >= 1 ? 'bronze' : i % 3 ? 'cloth' : 'water', bronze >= 1 ? -.2 : .2); }
}
/** A borda do sino, solta: a coroa dela. */
export const coroa = b => { for (let i = -6; i <= 6; i++) b.p(i, -Math.round(Math.sqrt(36 - i * i) * .3), 'bronze', 1.2); b.rect(-7, -2, 15, 3, 'bronze', .5); for (const x of [-6, -2, 2, 6]) b.poly([[x - 1, -2], [x + 1, -2], [x, -6]], 'bronze', 1.4); b.p(0, -1, 'fire'); };

// --- Naufragador: as tábuas caem; fica a proa, com ele preso como carranca.
/** Tábuas soltas caindo, em coordenadas do sprite. */
export function tabuas(b, k) {
  for (let i = 0; i < 14; i++) {
    const q = fase(k, H(i, 1) * 0.3, 0.55 + H(i, 2) * 0.35), x0 = -32 + H(i, 3) * 60, y0 = -110 + H(i, 4) * 80, lado = x0 < 0 ? -1 : 1;
    const x = x0 + lado * q * (10 + H(i, 5) * 25), y = y0 + (0 - y0) * q * q, a = (H(i, 6) - .5) * 3 * q + (q >= 1 ? 1.5 : 0), L = 6 + H(i, 7) * 8;
    b.line(x - Math.cos(a) * L, Math.min(-1, y - Math.sin(a) * L), x + Math.cos(a) * L, Math.min(-1, y + Math.sin(a) * L), 2, 'wood', .2 + H(i, 8) * .6);
  }
}
/** O que fica: a proa em pé e o afogado preso nela, braços abertos, olhando o mar. */
export function carranca(b, t) {
  b.poly([[-10, 0], [6, 0], [12, -30], [16, -62], [24, -96], [30, -104], [20, -100], [6, -70], [-4, -40]], 'wood', (x, y) => .3 + (x + 10) * .02 + (Math.round(x * 1.3 + y * .5 + 99) % 7 < 1 ? -.9 : 0));
  for (let y = -90; y < -4; y += 11) b.line(-6 + (y + 90) * -.05, y, 14 - (y + 90) * .1, y + 2, 1, 'rust', .5);
  // ele: preso de costas na proa, corpo para a frente
  b.poly([[12, -66], [19, -66], [22, -48], [15, -40]], 'flesh', x => .3 - (x - 12) * .05); b.line(14, -64, 2, -74, 2, 'flesh', .1); b.line(18, -64, 30, -76, 2, 'flesh', .3);
  b.ell(21, -71, 4.5, 5.5, 'bone', .8); b.p(23, -72, 'ink'); b.ell(23, -67, 1.2, 1.6, 'ink');
  for (let i = 0; i < 5; i++) b.line(18 + i, -76, 16 + i + Math.sin(t * 1.3 + i) * .6, -62 + H(i, 9) * 8, 1, i % 2 ? 'water' : 'cloth', .1);
  b.chain([[4, -40], [12, -52], [20, -44]], 'rust');
}
/** A lanterna falsa, apagada, no chão. */
export const lanternaFalsa = b => { b.poly([[-5, -9], [5, -9], [2, -13], [-2, -13]], 'bronze', .8); b.rect(-4, -8, 9, 11, 'ink'); for (const x of [-4, 0, 4]) b.rect(x, -9, 1, 12, 'bronze', .6); b.rect(-5, 3, 11, 2, 'bronze', 1); b.p(0, -3, 'ember'); };

// --- Aguadeiro: o tonel estoura e ele vira a água que carregava.
/** Respingos do tonel estourando, em volta do tronco. */
export function respingos(b, k) {
  const q = fase(k, 0.2, 0.55); if (q <= 0 || q >= 1) return;
  for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.1 + H(i, 1) * 0.8), v = 30 + H(i, 2) * 40, x = Math.cos(a) * v * q, y = -50 + Math.sin(a) * v * q + 70 * q * q; b.rect(x, Math.min(-1, y), 3, 3, i % 3 ? 'water' : 'hot', 1.6); }
}
/** A poça que corre até a borda: comprimento de 0 a 1, em coordenadas do mundo a partir dele. */
export function rio(b, x, y, k, t, fundo = 178) {
  const q = fase(k, 0.35, 0.9), alto = fundo - y;
  if (q <= 0) return;
  for (let j = 0; j <= alto * q; j++) { const w = 14 - j * 0.04 + Math.sin(j * 0.3 + t * 3) * 2, cx = x + Math.sin(j * 0.07) * 10; for (let i = -w; i <= w; i++) b.p(cx + i, y + j, H(i | 0, j + Math.floor(t * 8), 4) > .93 ? 'hot' : 'water', 1.3 - Math.abs(i) / w * .7); }
  b.ell(x, y, 30 * Math.min(1, q * 2), 8 * Math.min(1, q * 2), 'water', 1.4); for (let r = 0; r < 3; r++) { const R = ((t * 14 + r * 12) % 36) + 8; for (let a = 0; a < 6.3; a += 0.12) if (H(a * 10 | 0, r) > .3) b.p(x + Math.cos(a) * R, y + Math.sin(a) * R / 2.6, 'water', 1.8 - R / 30); } for (let i = 0; i < 5; i++) b.line(x - 20 + i * 9, y - 1, x - 16 + i * 9, y - 1, 1, 'water', 1.6 + Math.sin(t * 2 + i));
}
/** A máscara de chafariz, seca, deitada. */
export const mascara = b => { b.ell(0, -5, 7, 6, 'stone', .7); b.ell(-3, -7, 1.5, 1.5, 'ink'); b.ell(3, -7, 1.5, 1.5, 'ink'); b.ell(0, -2, 2.5, 2, 'ink'); b.rect(-1, -2, 3, 4, 'stone', .2); b.line(-7, -5, -9, -9, 1, 'rust', .4); };

// --- Viúva: o vento leva o vestido; fica um pilar de sal com a forma dela, olhando o mar.
/** Grãos levados pelo vento. vento: ângulo, como em salina.ts. */
export function graosSal(b, k, vento) {
  const q = fase(k, 0, 0.8); if (q <= 0 || q >= 1) return;
  for (let i = 0; i < 60; i++) { const s = (q * 1.6 + H(i, 1)) % 1, x0 = -30 + H(i, 2) * 60, y0 = -110 + H(i, 3) * 100, d = s * 90; b.p(x0 + Math.cos(vento) * d, y0 + Math.sin(vento) * d / 1.8 - s * 10, 'sal', 1 - s); }
}
/** O pilar: um bloco de sal que ainda tem o véu, os ombros e a cabeça virada para o mar. h: de 0 a 1 enquanto se forma. */
export function pilarSal(b, h = 1) {
  const y = v => v * h;
  b.poly([[-12, 0], [-10, y(-30)], [-8, y(-56)], [-5, y(-62)], [6, y(-62)], [9, y(-54)], [11, y(-28)], [13, 0]], 'sal', (x, v) => .4 - x * .06 + (Math.round(x * 1.2 + v * .6 + 90) % 7 === 0 ? -.8 : 0));
  b.ell(0, y(-68), 5, 6 * h, 'sal', .7); b.poly([[-6, y(-72)], [4, y(-74)], [10, y(-60)], [14, y(-34)], [8, y(-40)], [5, y(-62)]], 'sal', 1.1); // véu duro de sal
  for (const [x, l] of [[-9, 9], [10, 7], [-3, 5]]) b.line(x, 0, x + (x < 0 ? -1 : 1), -l * h, 1, 'sal', 1.4);
}
/** A aliança salgada. */
export const alianca = b => { for (let a = 0; a < 6.3; a += 0.3) b.p(Math.cos(a) * 4, -4 + Math.sin(a) * 2.5, 'bronze', 1.3); for (let i = 0; i < 4; i++) b.p(-3 + i * 2, -6 + H(i, 3) * 2, 'sal', 1.6); };

// --- Cthulhu: a lasca da concha.
export const lasca = b => { b.poly([[-6, 2], [6, 0], [3, -8], [-2, -9]], 'nacar', (x, y) => .6 + (Math.round(x + y) % 3 ? 0 : .8)); for (let a = 0; a < 7; a += .4) b.p(Math.cos(a) * a * .55, -4 + Math.sin(a) * a * .4, 'contra', .8); };

/** A peça no chão, esperando ser pega. */
export function brilhoPeca(b, x, y, t) { for (let i = 0; i < 6; i++) { const a = t * 1.5 + i * 1.05, r = 8 + Math.sin(t * 3 + i) * 2; b.p(x + Math.cos(a) * r, y - 5 + Math.sin(a) * r / 1.8, 'fire', .6); } }
