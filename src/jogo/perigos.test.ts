import { describe, expect, it } from 'vitest';
import { Mundo, type Entrada, type Perigo } from './mundo';
import { HABILIDADE as H } from './regras';

class Teste extends Mundo {
  poe(tipo: Perigo['tipo'], x: number, y: number, r: number, prepara: number, dano = 0) { this.perigo(tipo, x, y, r, prepara, dano); }
  derruba() { this.cai(160, 130, 'badalo'); }
}
const N: Entrada = { x: 0, y: 0 };
const roda = (m: Mundo, s: number, e: Entrada = N) => { for (let i = 0; i < Math.round(s * 60); i++) m.passo(e, 1 / 60); };
const cena = () => { const m = new Teste(); m.redeiros = []; m.moreias = []; m.f.x = 160; m.f.y = 130; return m; };

describe('marcas no chão: aviso, depois efeito', () => {
  it('a faixa só fere quem ficou na linha depois do aviso', () => {
    const m = cena(); m.poe('faixa', 0, 132, 7, 1, 18); roda(m, 0.9); expect(m.f.chama).toBe(100); roda(m, 0.2); expect(m.f.chama).toBeLessThan(100);
    const p = cena(); p.poe('faixa', 0, 132, 7, 1, 18); roda(p, 0.8, { x: 0, y: -1 }); roda(p, 0.4); expect(p.f.chama).toBe(100);
  });
  it('a mão agarra: o faroleiro não anda nem esquiva até soltar', () => {
    const m = cena(); m.poe('agarra', 160, 130, 12, 0.5); roda(m, 0.55);
    const x = m.f.x; roda(m, 0.5, { x: 1, y: 0 }); expect(m.f.x).toBe(x);
    m.passo({ ...N, esquivar: true }, 1 / 60); expect(m.f.estado).not.toBe('esquiva');
    roda(m, H.maos.agarra, { x: 1, y: 0 }); expect(m.f.x).toBeGreaterThan(x + 5);
  });
  it('o ralo puxa para o centro e fere', () => {
    const m = cena(); m.poe('puxa', 180, 130, 34, 0.5, 10); roda(m, 1.2);
    expect(Math.abs(m.f.x - 180)).toBeLessThan(8); expect(m.f.chama).toBeLessThan(100);
  });
  it('lento: anda pela metade', () => {
    const a = cena(), b = cena(); b.lento = 2; roda(a, 0.5, { x: 1, y: 0 }); roda(b, 0.5, { x: 1, y: 0 });
    expect(b.f.x - 160).toBeCloseTo((a.f.x - 160) * H.estatuas.fator, 0);
  });
  it('quando o chefe cai, as marcas somem', () => {
    const m = cena(); m.poe('fere', 160, 130, 14, 0.5, 16); m.derruba(); expect(m.perigos).toHaveLength(0); roda(m, 1); expect(m.f.chama).toBe(100);
  });
});
