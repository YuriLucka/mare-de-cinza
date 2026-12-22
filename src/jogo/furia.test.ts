import { describe, expect, it } from 'vitest';
import { FURIA, SINEIRA } from './regras';
import { Arena } from './arena';

describe('fúria da segunda metade', () => {
  it('descansam bem menos, mas o aviso antes do golpe encolhe pouco', () => {
    for (const q of [FURIA.sineira, FURIA.naufragador, FURIA.aguadeiro, FURIA.salina]) {
      expect(q.pausa).toBeLessThanOrEqual(0.65); expect(q.aviso).toBeGreaterThanOrEqual(0.78); expect(q.pausa).toBeLessThan(q.aviso);
    }
    expect(FURIA.cthulhu[2]).toBeLessThan(FURIA.cthulhu[1]); expect(FURIA.cthulhu[1]).toBeLessThan(FURIA.cthulhu[0]);
  });
  it('a Sineira ferida volta a atacar mais cedo', () => {
    const quando = (ferida: boolean) => {
      const m = new Arena(); m.s.x = 160; m.s.y = 120; m.f.x = 100; m.f.y = 130; m.s.pausa = 1; m.s.t = 0; if (ferida) m.s.vida = SINEIRA.vida / 2 - 1;
      let t = 0; while (t < 5 && m.s.estado === 'escuta') { Object.assign(m.ouvido, { x: 100, y: 130, idade: 0 }); m.passo({ x: 0, y: 0 }, 1 / 60); t += 1 / 60; }
      return t;
    };
    expect(quando(true)).toBeLessThan(quando(false) * 0.75);
  });
});
