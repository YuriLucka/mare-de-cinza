import { describe, expect, it } from 'vitest';
import { Bairro } from './bairro';
import { IMPACTO } from './regras';
import { relampago, trovoou, RAIO, proximoRaio } from '../clima';

const DT = 1 / 60;
/** Um calafate parado ao lado do faroleiro, para apanhar. */
function luta(arma: 'arpao' | 'ancora', vida = 500) {
  const m = new Bairro('doca'); m.redeiros = []; const q = m.novo('calafate', 322, 140); q.vida = vida; q.estado = 'atordoado'; m.bichos = [q];
  Object.assign(m.f, { x: 300, y: 140, lado: 1, arma, folego: 100 }); return { m, q };
}
const acerta = (m: Bairro) => { m.passo({ x: 0, y: 0, atacar: true }, DT); for (let i = 0; i < 60 && !m.eventos.some(e => e.som === 'acerto'); i++) m.passo({ x: 0, y: 0 }, DT); return m.eventos.find(e => e.som === 'acerto'); };

describe('o golpe tem peso', () => {
  it('o golpe leve para a tela pouco; o pesado, mais', () => {
    const a = luta('arpao'); expect(acerta(a.m)).toBeTruthy(); expect((a.m as any).congela).toBeCloseTo(IMPACTO.leve, 2);
    const b = luta('ancora'); expect(acerta(b.m)).toBeTruthy(); expect((b.m as any).congela).toBeCloseTo(IMPACTO.pesado, 2);
  });
  it('o golpe que mata para mais que todos', () => {
    const { m } = luta('arpao', 1); acerta(m); expect((m as any).congela).toBeCloseTo(IMPACTO.morte, 2);
  });
  it('o acerto diz para onde empurra e do que o inimigo é feito; a queda também', () => {
    const { m } = luta('arpao', 1), e = acerta(m)!;
    expect(e.lado).toBe(1); expect(e.mat).toBe('oil'); expect(e.forte).toBe(true);
    expect(m.eventos.find(k => k.som === 'caiu')?.mat).toBe('oil');
  });
});

describe('relâmpagos', () => {
  it('só caem onde há tempestade', () => {
    const t = proximoRaio(0) + 0.02; expect(relampago('rua', t)).toBe(1); expect(relampago('aqueduto', t)).toBe(0); expect(relampago('fundo', t)).toBe(0);
  });
  it('o trovão chega depois do clarão, uma vez só', () => {
    const s = proximoRaio(0); let vezes = 0;
    for (let t = s - 1; t < s + 3; t += DT) if (trovoou('rua', t, t + DT)) { vezes++; expect(t + DT).toBeGreaterThanOrEqual(s + RAIO.trovao); }
    expect(vezes).toBe(1); expect(trovoou('aqueduto', s, s + 5)).toBe(false);
  });
});
