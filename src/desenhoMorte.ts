// O que todas as mortes de chefe dividem: o tempo da morte e a peça que fica no chão.
import { coroa, lanternaFalsa, mascara, alianca, lasca, brilhoPeca } from './arte/mortes.js';
import { MORTE } from './jogo/regras';

type Coisa = [number, () => void];
export const PECA: Record<string, (b: any) => void> = { badalo: coroa, lanterna: lanternaFalsa, odre: mascara, alianca, concha: lasca };
/** De 0 a 1 ao longo da morte. */
export const kMorte = (t: number) => t / MORTE.dura;
export const fase = (k: number, a: number, b: number) => Math.max(0, Math.min(1, (k - a) / (b - a)));
/** A peça esperando no chão, brilhando. */
export function desenhaPeca(b: any, coisas: Coisa[], luzes: number[][], x: number, y: number, amuleto: string, t: number) {
  coisas.push([y, () => { b.shade(x, y + 1, 7, 2); b.spr(x, y + Math.round(Math.sin(t * 2.5)), PECA[amuleto]); brilhoPeca(b, x, y, t); }]);
  luzes.push([x, y - 6, 30 + Math.sin(t * 4) * 3, 0.6]);
}
