import { describe, expect, it } from 'vitest';
import { BAIRROS } from './bairros';
import { novaMochila } from './itens';
import { falta } from './falta';
import { PECAS } from './itens';
import { AMULETOS } from './amuletos';

describe('o que falta num bairro (Lasca da concha)', () => {
  it('lista pelo nome cada esconderijo e cada passagem que ainda falta', () => {
    const D = BAIRROS.rua, m = novaMochila(), t = falta(D, m);
    for (const [, , i] of D.esconde) if (!(m.tem as string[]).includes(i)) expect(t).toContain(((PECAS as any)[i] ?? (AMULETOS as any)[i]).nome);
    expect(t).toMatch(/ponte/i);
  });
  it('bairro completo não lista nada', () => {
    const D = BAIRROS.rua, m = novaMochila();
    m.tem = [...m.tem, ...D.esconde.map(([, , i]) => i)] as any; m.travas = D.travas.map(q => q.id);
    expect(falta(D, m)).toBe('');
  });
});
