// O sentido de cada chefe e o que o engana. A peça certa não é obrigatória: ela muda a luta.
import type { NomeBairro } from './bairros';
import type { Mochila, Peca } from './itens';

export type Chefe = 2 | 3 | 4 | 5 | 6;
export const CONTRA: Record<Chefe, { nome: string; pecas: Peca[]; pista: string }> = {
  2: { nome: 'a Sineira', pecas: ['feltro', 'capuz'], pista: 'Ela não enxerga. Ouve cada passo.' },
  3: { nome: 'o Naufragador', pecas: ['cega', 'capuz'], pista: 'Ele caça pela luz. Esconda a chama.' },
  4: { nome: 'o Aguadeiro', pecas: ['chumbo'], pista: 'Ele sente a água tremer sob os pés.' },
  5: { nome: 'a Viúva', pecas: ['ambar'], pista: 'Ela fareja. O óleo de peixe vai entregar você.' },
  6: { nome: 'Cthulhu', pecas: ['lente'], pista: 'Não encare. Os olhos dele enlouquecem.' },
};
export const CHEFE_DE: Record<NomeBairro, Chefe> = { rua: 2, doca: 3, aqueduto: 4, estrada: 5, fundo: 6 };
/** Os chefes que uma peça ajuda a enganar. */
export const contraDe = (p: Peca) => (Object.keys(CONTRA).map(Number) as Chefe[]).filter(c => CONTRA[c].pecas.includes(p));
const DE_BAIRRO: Partial<Record<number, Chefe>> = { 1: 2, 7: 3, 8: 4, 9: 5, 10: 6 };
/** O chefe da luta, ou o que espera no fim do bairro. */
export const chefeDaFase = (f: number): Chefe | undefined => f >= 2 && f <= 6 ? f as Chefe : DE_BAIRRO[f];
const vestidas = (m: Mochila): Peca[] => [m.lanterna, m.oleo, m.chapeu, m.casaco, m.botas, ...m.armas];
/** Morreu para um chefe sem nada que o engane: devolve a pista dele. */
export function dicaMorte(fase: number, m: Mochila) {
  if (fase < 2 || fase > 6) return undefined;
  const c = CONTRA[fase as Chefe]; return c.pecas.some(p => vestidas(m).includes(p)) ? undefined : c.pista;
}
