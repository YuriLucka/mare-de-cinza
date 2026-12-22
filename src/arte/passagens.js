// Passagens entre os lugares: a saída que se abre quando o chefe cai, a outra ponta dela no começo
// do bairro seguinte, e o destino visto de longe no horizonte. Origem no chão, y negativo para cima.
import { H } from './pixel.js';

/** Sineira: a laje do altar desliza e mostra a escada que desce até a doca. k: 0 fechada, 1 aberta. */
export const alcapao = k => b => {
  const a = Math.min(1, k), W = 64, D = 22;
  b.poly([[-W / 2 - 4, -D / 2 - 3], [W / 2 + 4, -D / 2 - 3], [W / 2 + 10, D / 2 + 3], [-W / 2 - 10, D / 2 + 3]], 'stone', -.9);
  // o buraco: degraus que descem e a luz da doca lá embaixo
  b.poly([[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2 + 6, D / 2], [-W / 2 - 6, D / 2]], 'ink');
  for (let i = 0; i < 6; i++) { const y = -D / 2 + 2 + i * 3.4, x0 = -W / 2 + 3 + i * 2, x1 = W / 2 - 3 - i * 2; b.rect(x0, y, x1 - x0, 1, 'stone', .4 - i * .32); b.rect(x0, y + 1, x1 - x0, 2, 'stone', -1 - i * .2); }
  for (let y = 2; y < D / 2; y++) for (let x = -14; x < 14; x++) if (H(x, y, 7) < .5) b.p(x, y, 'fire', -1.6 + (y / D) * 2 - Math.abs(x) * .05);
  // a laje do altar, que desliza para o lado
  const s = a * (W + 14);
  b.poly([[-W / 2 - 2 + s, -D / 2 - 2], [W / 2 + 2 + s, -D / 2 - 2], [W / 2 + 8 + s, D / 2 + 2], [-W / 2 - 8 + s, D / 2 + 2]], 'stone', (x, y) => .4 + (y < -D / 2 + 1 ? .6 : 0) + (H(x >> 2, y >> 2, 3) - .5) * .4);
  for (const c of [-1, 1]) b.line(c * 10 + s - 4, -6, c * 10 + s + 4, 6, 1, 'sangue', .2);
  b.line(s - 8, 0, s + 8, 0, 1, 'sangue', .2);
};

/** Naufragador: o rombo no casco, com a água do aqueduto brilhando lá dentro. */
export const romboAgua = t => b => {
  b.poly([[-16, 0], [-18, -16], [-11, -27], [-13, -36], [-2, -33], [5, -40], [11, -31], [17, -25], [14, -12], [18, 0]], 'ink');
  for (let y = -34; y < 0; y++) for (let x = -14; x < 15; x++) { const d = Math.hypot(x / 15, (y + 16) / 19); if (d < 1) b.p(x, y, 'water', .9 - d * 1.6 + (Math.sin(x * .7 + y * .4 + t * 3) > .7 ? .7 : 0)); }
  for (const [x0, y0, x1, y1] of [[-18, -16, -24, -21], [17, -25, 25, -30], [-13, -36, -17, -44], [14, -12, 21, -10]]) b.line(x0, y0, x1, y1, 3, 'wood', .3);
  for (let i = 0; i < 4; i++) b.line(-12 + i * 8, 0, -14 + i * 8 + Math.sin(t * 2 + i) * 2, 6, 1, 'water', .6);
};

/** Aguadeiro: a boca do cano seco, que sobe até um clarão branco. */
export const bocaDoCano = t => b => {
  for (let y = -44; y <= 0; y++) for (let x = -26; x <= 26; x++) {
    const d = Math.hypot(x / 26, (y + 22) / 22); if (d > 1) continue;
    if (d > .8) b.p(x, y, 'rust', .4 - (d - .8) * 4 + (x < 0 ? .3 : -.2) + (H(x, y) - .5) * .4);
    else { const fundo = Math.hypot((x - 2) / 9, (y + 24) / 8); b.p(x, y, fundo < 1 ? 'bone' : 'stone', fundo < 1 ? 2.2 - fundo + Math.sin(t * 2.4) * .1 : -1.8 + Math.max(0, 1.2 - fundo * .35) + (Math.round(fundo * 3) % 2 ? -.3 : 0)); }
  }
  for (const a of [.4, 1.3, 2.2, 3.1, 4, 4.9, 5.8]) b.rect(Math.cos(a) * 24, -22 + Math.sin(a) * 20, 2, 2, 'bronze', .8);
  b.line(-20, 2, 20, 2, 2, 'rust', -.6);
};

/** Viúva: a areia de sal desce em degraus até onde não há mais praia. */
export const trilhaDeSal = t => b => {
  // a beira da salina: degraus de sal descendo até a escuridão onde era mar
  for (let y = -60; y < 44; y++) for (let x = -40; x < 60; x++) {
    const borda = 2 + (y + 60) * .32 + Math.sin(y * .35) * 2; if (x < borda) continue;
    const d = x - borda, degrau = Math.floor(d / 7);
    if (degrau < 4) b.p(x, y, 'sal', .2 - degrau * .55 + (d % 7 < 1 ? -1 : 0) + (H(x >> 1, y >> 1) - .5) * .3);
    else b.p(x, y, 'abismo', -1.2 + Math.sin(x * .2 + y * .15 - t * 1.5) * .25);
  }
  for (let i = 0; i < 7; i++) b.ell(-6 + i * 6, -40 + i * 12, 2, 1, 'sal', -1.6); // pegadas descendo
};

/** Começo da Doca: a escada que desce da cripta da igreja, com a porta ainda acesa lá em cima. */
export const escadaDaCripta = b => {
  // mais baixa que a parede: a porta da cripta fica à vista, fora do painel
  b.poly([[-40, -70], [-16, -70], [34, 0], [8, 0]], 'stone', .1);
  for (let i = 0; i < 12; i++) { const y = -68 + i * 5.7, x = -38 + i * 4; b.rect(x, y, 24, 2, 'stone', .7 - i * .03); b.rect(x, y + 2, 24, 3, 'stone', -.5); }
  b.line(-16, -70, 34, 0, 2, 'stone', -1.2);
  b.poly([[-46, -70], [-46, -94], [-36, -102], [-26, -94], [-26, -70]], 'ink'); b.poly([[-43, -72], [-43, -92], [-36, -98], [-29, -92], [-29, -72]], 'fire', -.9);
  for (const [x, y] of [[-32, -78], [-39, -80]]) { b.rect(x, y, 2, 5, 'bone', .6); b.p(x, y - 1, 'fire', 1); }
};

/** Começo do Aqueduto: o casco do galeão atravessou a parede e a água corre por baixo dele. */
export const cascoNaParede = t => b => {
  // a proa do galeão furou a parede do aqueduto; a água entra por baixo dela
  b.poly([[-40, -4], [-36, -26], [-10, -50], [34, -56], [40, -40], [18, -14], [-2, -4]], 'wood', (x, y) => -.1 + ((y + 60) % 6 < 1 ? -1 : 0) + x * .008);
  for (let k = 0; k < 4; k++) b.line(-34 + k * 4, -24 - k * 6, 34 - k * 2, -54 + k * 9, 1, 'wood', -1);
  for (const [x0, y0, x1, y1] of [[-36, -26, -48, -30], [34, -56, 46, -66], [-10, -50, -14, -64]]) b.line(x0, y0, x1, y1, 3, 'wood', .3);
  b.poly([[30, -58], [46, -70], [44, -58]], 'stone', -.4); // pedra da parede que caiu
  for (let i = 0; i < 40; i++) { const x = -30 + H(i, 1) * 50, y = -4 + ((i * 2.3 + t * 30) % 10); b.p(x, y, 'water', .5 + H(i, 2) * .8); }
  for (let x = -44; x < 40; x++) b.p(x, 2, 'water', .7 + Math.sin(x * .5 + t * 5) * .4);
};

/** Começo da Estrada: a outra boca do cano, saindo de uma duna, ainda pingando. */
export const canoNaDuna = t => b => {
  b.poly([[-40, 0], [-34, -22], [-10, -34], [20, -26], [36, 0]], 'sal', (x, y) => .5 + y * .03 - Math.abs(x + 10) * .008 + (H(x >> 2, y >> 2) - .5) * .5 + (H(x, y >> 1, 4) > .93 ? -.9 : 0));
  b.ell(-2, 1, 36, 3, 'sal', -1.4); // sombra da duna
  for (let y = -30; y <= -6; y++) for (let x = -2; x <= 26; x++) { const d = Math.hypot((x - 12) / 14, (y + 18) / 12); if (d < 1) b.p(x, y, d > .7 ? 'rust' : 'ink', d > .7 ? .4 - (d - .7) * 3 : 0); }
  b.ell(12, -18, 6, 6, 'abismo', -.6);
  for (let y = -6; y < 0; y++) b.p(12 + (y & 1), y, 'water', .4);
  const g = (t * 1.4) % 1; b.p(12, -6 + g * 6, 'water', 1.2);
  b.ell(14, 1, 10, 2, 'rust', -.8);
};

/** Começo do Fundo: a encosta de sal por onde se desce, com a corda que alguém deixou. */
export const encosta = b => {
  for (let y = -110; y <= 0; y++) { const borda = 18 + Math.sin(y * .09) * 6 + y * -.12; for (let x = -40; x < borda; x++) b.p(x, y, 'sal', -.4 + (borda - x < 3 ? .8 : 0) + (H(x >> 1, y >> 2) - .5) * .5 - (y % 14 === 0 ? .5 : 0)); }
  let x = 16; for (let y = -104; y < 0; y++) { x += Math.sin(y * .2) * .25; b.p(x, y, 'cloth', .3); if (y % 9 === 0) b.rect(x - 1, y, 3, 1, 'cloth', .6); }
  b.ell(18, 0, 7, 2, 'cloth', -.4);
};

/** Destinos vistos de longe, desenhados na camada do horizonte. */
export const MARCOS = {
  // Doca: o galeão do Naufragador encalhado no fim do estaleiro, com a lanterna acesa
  galeao: (q, x, y) => {
    q.poly([[x - 56, y], [x - 46, y - 18], [x + 40, y - 22], [x + 60, y - 6], [x + 52, y]], 'ink', -.4);
    for (const [m, h] of [[-26, 30], [4, 38], [30, 24]]) { q.line(x + m, y - 18, x + m + 3, y - 18 - h, 2, 'ink', -.2); q.line(x + m - 10, y - 18 - h * .7, x + m + 12, y - 18 - h * .75, 1, 'ink'); }
    q.poly([[x + 6, y - 52], [x + 6, y - 34], [x + 22, y - 38]], 'cloth', -1.2); q.rect(x + 40, y - 30, 3, 4, 'fire');
  },
  // Estrada: a casa da Viúva no alto da salina, com a janela vermelha
  casa: (q, x, y) => {
    q.poly([[x - 96, y + 44], [x - 70, y + 6], [x - 30, y - 22], [x + 20, y - 26], [x + 70, y + 6], [x + 96, y + 44]], 'sal', (i, j) => -1 - (j - y + 26) * .012);
    q.rect(x - 12, y - 44, 26, 20, 'ink', -.2); q.poly([[x - 16, y - 44], [x + 1, y - 58], [x + 18, y - 44]], 'ink', -.4); q.rect(x - 4, y - 38, 5, 6, 'sangue', .6);
    q.line(x + 30, y - 22, x + 30, y - 52, 2, 'ink'); for (const [dx, dy] of [[-14, -10], [14, -10], [-14, 10], [14, 10]]) q.line(x + 30, y - 52, x + 30 + dx, y - 52 + dy, 1, 'ink');
  },
  // Fundo: a sombra dele no horizonte, maior que tudo, com os olhos abertos
  sombra: (q, x, y) => {
    // nada de contorno duro: a borda se desfaz no escuro do fundo
    for (let j = -150; j < 0; j++) for (let i = -96; i < 96; i++) {
      const cab = Math.hypot(i / 54, (j + 118) / 34), omb = j > -84 ? Math.hypot(i / 92, (j + 40) / 72) : 9, d = Math.min(cab, omb);
      const tent = j > -96 && j < -40 && Math.abs(i) < 44 && Math.abs((i + Math.sin(j * .12 + i * .3) * 5) % 22) < 3.5;
      if (d < 1 && (d < .8 || H(i, j, 5) > (d - .8) / .2)) q.p(x + i, y + j, 'abismo', -1.7 + d * .5);
      else if (tent && d < 1.25) q.p(x + i, y + j, 'abismo', -1.4);
    }
    for (const s of [-1, 1]) { q.ell(x + s * 18, y - 120, 5, 3, 'eye'); q.p(x + s * 18, y - 120, 'hot'); }
  },
};

/** Desligado, o horizonte dos bairros fica como era (útil para comparar). */
export const conexao = { ligada: true };
const ONDE = { doca: ['galeao', 282, 60, 'longe'], estrada: ['casa', 282, 58, 'longe'], fundo: ['sombra', 600, 150, 'meio'] };
/** Põe o destino no horizonte do bairro (camada de longe, que anda devagar). */
export function poeMarco(id, cs) { const o = ONDE[id]; if (conexao.ligada && o) MARCOS[o[0]](cs[o[3]], o[1], o[2]); return cs; }
