// Tela de título: o farol no penhasco, a cidade afogada do outro lado e o mar entre os dois.
import { Buf, H } from './pixel.js';
import { ceu } from './cenario.js';

export const FAROL = { x: 258, y: 30 }; // centro da lâmpada, de onde sai o facho

/** Fundo parado, montado uma vez. luaX: onde a lua fica no céu. */
export function titulo(luaX = 184) {
  const b = new Buf(320, 180);
  ceu(b, 0, 320, 112, luaX, 28, 'sky');
  // a cidade afogada, à esquerda: telhados tortos, só metade acima da água
  for (let i = 0, x = -6; x < 168; i++) {
    const w = 11 + H(i, 8) * 13, h = 10 + H(i, 9) * 22, torto = (H(i, 4) - 0.5) * 8, base = 112;
    b.poly([[x, base], [x + torto * 0.3, base - h], [x + w / 2 + torto, base - h - 9], [x + w + torto * 0.3, base - h], [x + w, base]], 'cloth', (X, Y) => -0.9 + (X < x + w / 2 ? 0.25 : -0.35) - (Y < base - h ? 0.25 : 0));
    if (H(i, 3) > 0.72) b.rect(x + w / 2 - 1, base - h + 4, 2, 3, 'win');
    x += w - 2;
  }
  // o campanário da Sineira, mais alto, ainda de pé
  b.poly([[96, 112], [98, 52], [104, 40], [110, 52], [112, 112]], 'cloth', X => -1 + (X < 104 ? 0.3 : -0.3));
  b.rect(101, 58, 6, 7, 'ink'); b.rect(103, 61, 2, 3, 'win', -0.4);
  // o mar, da linha do horizonte até a beira
  for (let y = 110; y < 180; y++) for (let x = 0; x < 320; x++) {
    const fundo = (y - 110) / 70, faixa = Math.sin(x * 0.06 + y * 0.9) * 0.4 + Math.sin(x * 0.013 - y * 0.31) * 0.5;
    const lua = Math.abs(x - luaX + Math.sin(y * 1.3) * (y - 110) * 0.12) < 4 + (y - 110) * 0.25 && H(x >> 1, y, 8) > 0.35 ? 1.6 - fundo : 0; // o reflexo da lua
    b.p(x, y, 'mar', -1.1 + fundo * 0.5 + (faixa > 0.62 ? 0.7 : 0) + (H(x >> 2, y, 3) > 0.97 ? 0.8 : 0) + lua);
  }
  // mastros de navios afundados no meio do caminho
  for (const [x, h, a] of [[146, 34, -0.18], [176, 22, 0.25], [196, 28, -0.08]]) {
    b.line(x, 122, x + Math.sin(a) * h, 122 - h, 1, 'wood', -0.8); b.line(x - 6 + Math.sin(a) * h * 0.7, 122 - h * 0.7, x + 6 + Math.sin(a) * h * 0.7, 122 - h * 0.7, 1, 'wood', -1);
    b.poly([[x + Math.sin(a) * h * 0.65, 122 - h * 0.66], [x + 7 + Math.sin(a) * h * 0.4, 122 - h * 0.35], [x + Math.sin(a) * h * 0.3, 122 - h * 0.3]], 'cloth', -0.6);
  }
  // o penhasco do farol, à direita
  b.poly([[204, 180], [214, 132], [226, 116], [240, 104], [262, 98], [290, 102], [320, 96], [320, 180]], 'stone', (x, y) => (H(x / 5 | 0, y / 4 | 0) - 0.5) * 1.4 - (x - 250) * 0.012 - (y - 100) * 0.008);
  for (let i = 0; i < 26; i++) { const x = 210 + H(i, 2) * 110, y = 110 + H(i, 5) * 66; b.line(x, y, x + 6 + H(i, 7) * 8, y + 3, 1, 'stone', -1.4); }
  // a torre, listrada, mais estreita em cima
  const x = FAROL.x, base = 100, h = 58, w = 12;
  b.poly([[x - w, base], [x - w * 0.6, base - h], [x + w * 0.6, base - h], [x + w, base]], 'bone', (X, Y) => -0.1 - (X - x) / w * 0.9 + (Math.floor((Y - base + 300) / 12) % 2 ? -1.25 : 0));
  b.rect(x - 3, 86, 6, 14, 'ink'); for (const y of [56, 70]) b.rect(x - 1, y, 3, 5, 'ink');
  b.rect(x - 10, base - h - 3, 21, 3, 'stone', 1); // varanda
  for (let i = -9; i < 11; i += 3) b.rect(x + i, base - h - 7, 1, 4, 'stone', 0.4);
  b.rect(x - 7, 22, 15, 15, 'ink'); for (const k of [-7, -2, 3, 7]) b.rect(x + k, 22, 1, 15, 'bronze', 0.8); // a lanterna
  b.poly([[x - 10, 22], [x + 11, 22], [x, 10]], 'rust', X => 0.5 - (X - x) * 0.1); b.rect(x, 6, 1, 4, 'rust', 0.6);
  // espuma na base do penhasco
  for (let i = 0; i < 40; i++) { const px = 206 + H(i, 11) * 20 + i * 0.4, py = 134 + i * 1.1; b.p(px, py, 'mar', 1.6); }
  return b;
}

/** Copia o fundo e põe o que mexe: brilho da água, a lâmpada e a espuma. Devolve as luzes. */
export function quadroDoTitulo(b, fundo, t, facho, lua = 184) {
  b.copy(fundo);
  for (let i = 0; i < 70; i++) { // reflexos que correm no mar
    const y = 114 + H(i, 1) * 64, x = (H(i, 2) * 360 + t * (6 + H(i, 3) * 10)) % 360 - 20, l = 3 + H(i, 4) * 6;
    if (Math.sin(t * 2 + i) > 0.2) b.rect(x, y, l, 1, 'mar', 1.2);
  }
  const lampada = 0.6 + Math.sin(t * 9) * 0.15 + facho * 1.2;
  b.rect(FAROL.x - 6, 24, 13, 12, 'fire', 0); b.rect(FAROL.x - 3, 27, 7, 6, 'hot');
  for (let i = 0; i < 18; i++) { const k = (t * 0.6 + H(i, 7)) % 1, x = 206 + H(i, 8) * 30 - k * 10, y = 128 + H(i, 9) * 40; if (k < 0.5) b.p(x, y, 'mar', 1.8 - k * 3); }
  return [[FAROL.x, FAROL.y, 40 + facho * 70, lampada], [lua, 28, 110, 0.42], [lua, 150, 60, 0.18], [104, 62, 18, 0.25]];
}
