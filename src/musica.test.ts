import { describe, expect, it } from 'vitest';
import { FAIXAS } from './musica';

describe('trilhas', () => {
  it('cada lugar, a abertura, os créditos e o que vem depois deles têm a sua faixa, todas diferentes', () => {
    for (let f = 0; f <= 12; f++) expect(FAIXAS[f], `fase ${f}`).toBeTruthy();
    const nomes = new Set(Object.values(FAIXAS).map(q => q.nome)); expect(nomes.size).toBe(13);
  });
  it('as partituras só usam graus, pausa e segura; os ritmos, x e pausa', () => {
    for (const [id, f] of Object.entries(FAIXAS)) for (const c of f.camadas) {
      if (c.ritmo) expect(c.ritmo.trim().split(/\s+/).every(x => /^[xX.]$/.test(x)), `${id} ${c.inst}`).toBe(true);
      else { const p = c.notas!.trim().split(/\s+/); expect(p.every(x => /^(-?\d+|[._])$/.test(x)), `${id} ${c.inst}`).toBe(true); expect(p[0], `${id} ${c.inst} começa segurando`).not.toBe('_'); }
    }
  });
  it('toda luta de chefe muda quando fica tensa', () => {
    for (const f of [2, 3, 4, 5, 6]) expect(FAIXAS[f].camadas.some(c => (c.nivel ?? 0) >= 1)).toBe(true);
  });
});
