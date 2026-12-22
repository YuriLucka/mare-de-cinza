// Carta náutica em pergaminho: a rota da jornada, com borrão de tinta no que ainda não se conhece.
import { H } from './pixel.js';
import { quadro } from './itens.js';

export const PONTOS = [[46, 66], [104, 40], [160, 70], [220, 34], [276, 64]];
const DESENHOS = [
  b => { for (const [x, h] of [[-13, 8], [-5, 12], [4, 7]]) { b.rect(x, -h, 8, h, 'bone', -1.2); b.poly([[x - 1, -h], [x + 9, -h], [x + 4, -h - 5]], 'rust', .2); } b.line(14, 0, 14, -16, 1, 'wood', .4); b.poly([[12, -16], [17, -16], [14, -21]], 'rust', .3); },
  b => { b.poly([[-15, -7], [14, -8], [9, 0], [-10, 0]], 'wood', .6); for (let i = -9; i < 10; i += 5) b.line(i, -7, i - 2, -16, 1, 'wood', .2); b.line(2, -8, 2, -22, 1, 'wood', .6); b.poly([[3, -21], [3, -11], [11, -12]], 'bone', -.9); },
  b => { for (const x of [-16, -5, 6, 17]) b.rect(x - 1, -13, 3, 13, 'stone', .8); b.rect(-17, -17, 36, 4, 'stone', 1.1); for (const x of [-10, 1, 12]) b.ell(x, -11, 4, 3, 'water', .8); b.rect(-17, 0, 36, 2, 'water', .6); },
  b => { b.poly([[-18, 0], [-8, -7], [2, 0]], 'sal', -.2); b.poly([[-2, 0], [10, -9], [20, 0]], 'sal', -.5); b.rect(-2, -14, 4, 13, 'sal', -.8); for (const [x, y] of [[-8, -8], [8, -8], [-8, -20], [8, -20]]) b.line(0, -14, x, y, 1, 'wood', .4); },
  b => { for (let a = 0; a < 13; a += .12) b.p(Math.cos(a) * a * .9, -8 + Math.sin(a) * a * .6, 'contra', .4); for (const s of [-1, 1]) { let x = s * 12; for (let y = 0; y < 14; y++) { x += Math.sin(y * .5) * s * .7; b.rect(x, -y, 2, 1, 'kraken', .2); } } },
];
/** @param {{visto: boolean, aceso: boolean, chefe: boolean, travas?: boolean[]}[]} paradas @param {number} aqui índice do bairro atual */
export function carta(paradas, aqui) {
  return quadro(322, 104, 1, 1, () => {}, b => {
    for (let y = 0; y < 104; y++) for (let x = 0; x < 322; x++) {
      const beira = Math.min(x, 321 - x, y, 103 - y), rasgo = 1 + H(x >> 2, y >> 2) * 2.4; if (beira < rasgo) continue;
      const mar = y > 78 + Math.sin(x * .05) * 7 + Math.sin(x * .13) * 2; b.p(x, y, 'bone', (beira < 6 ? -1.6 : .1) + (H(x >> 1, y >> 1, 3) - .5) * .5 - (mar ? .7 : 0) + (mar && Math.sin(x * .2 + y * 1.3) > .85 ? -.8 : 0));
    }
    for (let i = 0; i < 4; i++) { // rota pontilhada
      const [x0, y0] = PONTOS[i], [x1, y1] = PONTOS[i + 1], claro = paradas[i + 1].visto; for (let k = 0; k <= 60; k++) { const t = k / 60; if (k % 6 < 3 && claro && t > .18 && t < .82) b.rect(x0 + (x1 - x0) * t, y0 + 5 + (y1 - y0) * t + Math.sin(t * 3.14) * 9, 2, 1, 'rust', -.4); }
    }
    PONTOS.forEach(([x, y], i) => {
      const p = paradas[i];
      if (!p.visto) { for (let Y = -26; Y < 14; Y++) for (let X = -32; X < 33; X++) { const d = Math.hypot(X / 32, (Y + 6) / 19) + Math.sin(X * .3 + i) * .07 + Math.sin(Y * .5 + X * .12) * .07; if (d < 1) b.p(x + X, y + Y, 'bone', -.5 - (1 - d) * 1.5 + (H(x + X, Y) - .5) * .6); } return; }
      b.spr(x, y, DESENHOS[i]); b.rect(x - 2, y + 4, 5, 5, 'ink'); b.rect(x - 1, y + 5, 3, 3, p.aceso ? 'fire' : 'stone');
      (p.travas || []).forEach((aberta, k) => { const tx = x - 4 * (p.travas.length - 1) + k * 8, ty = y + 12; if (aberta) { for (let a = 0; a < 6.3; a += .5) b.p(tx + Math.cos(a) * 2.5, ty + Math.sin(a) * 2.5, 'rust', .2); } else { b.line(tx - 2, ty - 2, tx + 2, ty + 2, 1, 'ink'); b.line(tx + 2, ty - 2, tx - 2, ty + 2, 1, 'ink'); } }); // passagens: x fechada, círculo aberta
      if (p.chefe) { b.line(x + 22, y - 4, x + 28, y + 2, 2, 'rust', .2); b.line(x + 28, y - 4, x + 22, y + 2, 2, 'rust', .2); } // chefe riscado
      if (i === aqui) { b.poly([[x - 4, y + 18], [x + 4, y + 18], [x, y + 12]], 'rust', 1); b.rect(x - 1, y + 18, 3, 4, 'rust', .8); }
    });
    b.ell(296, 20, 10, 10, 'rust', -.6); b.ell(296, 20, 8, 8, 'bone', .6); b.poly([[296, 9], [299, 20], [293, 20]], 'rust', .6); b.poly([[296, 31], [299, 20], [293, 20]], 'ink'); b.line(287, 20, 305, 20, 1, 'rust', -.4); // rosa dos ventos
  });
}
