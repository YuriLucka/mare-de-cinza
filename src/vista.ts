// Largura da imagem do jogo. No computador, 320 (16:9). No celular comprido, até 400:
// a cena de 320 fica no meio e as margens mostram mais cenário, sem faixa preta.
export const vista = { w: 320, m: 0 };
export const LARGURA_MAX = 400;

/** Escolhe a largura para a proporção da tela (largura / altura); devolve true se mudou. */
export function ajustaVista(proporcao: number) {
  const w = Math.max(320, Math.min(LARGURA_MAX, Math.round(180 * proporcao / 2) * 2));
  if (w === vista.w) return false;
  vista.w = w; vista.m = (w - 320) / 2; return true;
}
