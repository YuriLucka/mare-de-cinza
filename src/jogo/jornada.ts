// Progresso guardado no navegador. Dado estranho ou bloqueado vira jornada nova, nunca erro.
import { leMochila, novaMochila, type Mochila } from './itens';
import { CAMINHO, ORDEM, type Fase } from './bairros';
import { AMULETOS, CABEM, type Amuleto } from './amuletos';

export interface Jornada { recordes: Partial<Record<number, number>>; uso: Amuleto[]; mochila: Mochila; /** segundos até acender o farolete de cada bairro */ ate: Partial<Record<number, number>> }
const CHAVE = 'mare-de-cinza';
type Cofre = Pick<Storage, 'getItem' | 'setItem'>;

export function le(cofre?: Cofre): Jornada {
  const j: Jornada = { recordes: {}, uso: [], mochila: novaMochila(), ate: {} };
  try {
    const d = JSON.parse(cofre?.getItem(CHAVE) ?? 'null');
    for (const f of ORDEM) { const t = d?.recordes?.[f]; const vale = (n: unknown): n is number => typeof n === 'number' && n > 0 && Number.isFinite(n); if (vale(t)) j.recordes[f] = t; const a = d?.ate?.[f]; if (vale(a)) j.ate[f] = a; }
    j.mochila = leMochila(d?.mochila);
    if (Array.isArray(d?.uso)) j.uso = [...new Set(d.uso as Amuleto[])].filter(a => tem(j, a)).slice(-CABEM);
  } catch { /* começa do zero */ }
  return j;
}
export function guarda(j: Jornada, cofre?: Cofre) { try { cofre?.setItem(CHAVE, JSON.stringify(j)); } catch { /* navegador sem espaço ou bloqueado */ } }
export const tem = (j: Jornada, a: Amuleto) => Object.hasOwn(AMULETOS, a) && (AMULETOS[a].fase ? j.recordes[AMULETOS[a].fase] !== undefined : (j.mochila.tem as string[]).includes(a));

/** O que cada lugar pede vencido antes. Depois da Sineira, os três bairros do meio ficam em ordem livre. */
export const PRECISA: Record<Fase, Fase[]> = { 1: [], 2: [1], 7: [2], 8: [2], 9: [2], 3: [7], 4: [8], 5: [9], 10: [3, 4, 5], 6: [10] };
const venceu = (j: Jornada, f: Fase) => j.recordes[f] !== undefined;
/** Quem já passou por um lugar, ou por algo que dependia dele, continua podendo voltar. */
const alem = (j: Jornada, f: Fase): boolean => ORDEM.some(q => PRECISA[q].includes(f) && (venceu(j, q) || alem(j, q)));
export const liberada = (j: Jornada, f: Fase) => venceu(j, f) || PRECISA[f].every(q => venceu(j, q)) || alem(j, f);
/** Onde a jornada parou: o primeiro lugar aberto e ainda não vencido. */
export const ondeParou = (j: Jornada): Fase => ORDEM.find(f => j.recordes[f] === undefined && liberada(j, f)) ?? 1;
/** Depois de vencer: o próximo da fila se estiver aberto e por vencer; senão, onde a jornada parou. */
export const proxima = (j: Jornada, f: Fase): Fase => { const n = ORDEM[ORDEM.indexOf(f) + 1]; return n !== undefined && !venceu(j, n) && liberada(j, n) ? n : ondeParou(j); };

/** Anota a vitória. Na primeira, o amuleto do chefe já vai para uma vaga livre. */
export function vence(j: Jornada, fase: number, tempo: number) {
  const antes = j.recordes[fase], primeira = antes === undefined, recorde = primeira || tempo < antes;
  if (recorde) j.recordes[fase] = tempo;
  const a = (Object.keys(AMULETOS) as Amuleto[]).find(q => AMULETOS[q].fase === fase);
  if (primeira && a && j.uso.length < CABEM) j.uso.push(a);
  return { recorde, primeira, amuleto: primeira ? a : undefined };
}
export const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** O que se diz quando um chefe cai: para onde a jornada pode seguir agora. */
export function caminhoDepois(j: Jornada, f: Fase) {
  if (f === 2) return 'Atrás do altar, três caminhos descem: o Estaleiro dos Ossos, os Arcos que Choram e a Estrada do sal. Escolha por onde começar.';
  if (f !== 3 && f !== 4 && f !== 5) return CAMINHO[f] ?? '';
  return liberada(j, 10) ? 'Os três caíram. Depois do sal não há mais praia: o lugar onde o mar dormia se abriu.' : 'Restam outros caminhos. A carta náutica mostra quais.';
}
