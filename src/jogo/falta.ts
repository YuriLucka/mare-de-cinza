// O que a Lasca da concha mostra na carta: o que ainda falta achar em cada bairro.
import type { Bairro0, Trava } from './bairros';
import { PECAS, type Mochila } from './itens';
import { AMULETOS } from './amuletos';

const TRAVA: Record<Trava['tipo'], string> = { ponte: 'uma ponte erguida', parede: 'uma parede rachada', farolete: 'um atalho fechado' };
const nome = (i: string) => ((PECAS as Record<string, { nome: string }>)[i] ?? (AMULETOS as Record<string, { nome: string }>)[i])?.nome ?? i;

/** Frase com o que falta, ou '' quando o bairro está completo. */
export function falta(D: Bairro0, m: Mochila) {
  const itens = D.esconde.filter(([, , i]) => !(m.tem as string[]).includes(i)).map(([, , i]) => nome(i));
  const travas = D.travas.filter(t => !m.travas.includes(t.id)).map(t => TRAVA[t.tipo]);
  const partes = [itens.length ? `ainda escondido: ${itens.join(', ')}` : '', travas.length ? `ainda fechado: ${travas.join(', ')}` : ''].filter(Boolean);
  return partes.length ? `A concha sussurra: ${partes.join('; ')}.` : '';
}
