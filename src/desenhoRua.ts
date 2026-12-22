// Desenho da rua larga: camadas com velocidades diferentes, farolete e porta da igreja.
import { H } from './arte/pixel.js';
import { ruaLarga, portaIgreja, LUZ_LARGA } from './arte/cenario.js';
import { peDoFarol } from './arte/historia.js';
import { farolete } from './arte/figuras.js';
import type { RuaDoPorto } from './jogo/rua';
import { RUA as R } from './jogo/regras';

let camadas: any, antes: any;
/** Monta o fundo de 320 colunas visto pela câmera. */
export function compoe(b: any, cam: number, outras?: any) {
  if (!outras) camadas ??= ruaLarga(); if (cam < 0) antes ??= peDoFarol(); // à esquerda da rua fica o pé do farol, visto só na introdução
  const { longe, meio, frente } = outras ?? camadas, L = frente.w, ML = meio.w, LL = longe.w, c = Math.round(cam), cl = Math.round(cam * 0.12), cm = Math.round(cam * 0.45);
  for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
    if (x + c < 0) {
      const i = y * 320 + x, a = y * 320 + x + c + 320, l = y * LL + Math.abs(x + cl);
      if (antes.m[a]) { b.m[i] = antes.m[a]; b.b[i] = antes.b[a]; } else { b.m[i] = longe.m[l]; b.b[i] = longe.b[l]; }
      continue;
    }
    const i = y * 320 + x, f = y * L + x + c, m = y * ML + x + cm;
    if (frente.m[f]) { b.m[i] = frente.m[f]; b.b[i] = frente.b[f]; }
    else if (x + cm >= 0 && meio.m[m]) { b.m[i] = meio.m[m]; b.b[i] = meio.b[m]; }
    else { const l = y * LL + Math.abs(x + cl); b.m[i] = longe.m[l]; b.b[i] = longe.b[l]; }
  }
}
/** Luzes fixas da rua, em posição de mundo. */
export const luzesDaRua = (cam: number, t: number): number[][] => [
  ...LUZ_LARGA.filter(([x, , r]: number[]) => x - cam > -r && x - cam < 320 + r).map(([x, y, r, f]: number[]) => [x, y, r + Math.sin(t * 6 + x) * 1.5, f]),
  [236 + cam * 0.88, 20, 60, 0.4],
];
/** Estacas bem na frente passam mais rápido que a rua. Desenhadas em posição de tela. */
export function estacas(b: any, cam: number) {
  for (let i = 0; i < 9; i++) {
    const x = 130 + i * 210 - Math.round(cam) * 1.35, h = 15 + H(i, 7) * 9;
    if (x > -8 && x < 328) { b.rect(x - 3, 180 - h, 7, h, 'ink'); b.rect(x - 4, 178 - h, 9, 3, 'ink'); }
  }
}
export function desenhaRua(w: RuaDoPorto, b: any, coisas: [number, () => void][], luzes: number[][], t: number) {
  luzes.push(...luzesDaRua(w.cam, t));
  const q = R.farolete;
  if (Math.abs(q.x - w.cam - 160) < 200) {
    coisas.push([q.y, () => { b.shade(q.x + 3, q.y + 1, 22, 5); b.spr(q.x, q.y, (z: any) => farolete(z, w.aceso, t)); }]);
    if (w.aceso) luzes.push([q.x, q.y - 48, 110 + Math.sin(t * 6) * 3, 0.7]);
  }
  if (R.porta - w.cam < 360) {
    if (w.portaAberta) luzes.push([R.porta, 70, 46 + Math.sin(t * 5) * 2, 0.8]);
    coisas.push([0, () => b.spr(R.porta, 88, portaIgreja(w.portaAberta))]);
  }
}
