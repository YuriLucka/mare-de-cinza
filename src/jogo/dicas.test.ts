import { describe, expect, it } from 'vitest';
import { Professor, NADA, TODAS, type Situacao } from './dicas';

const s = (o: Partial<Situacao> = {}): Situacao => ({ ...NADA, ...o });
describe('dicas', () => {
  it('começa ensinando a andar, e a dica some quando anda', () => {
    const p = new Professor([]); expect(p.passo(s(), 0.1)).toBe('andar'); expect(p.atual).toBe('andar');
    p.usou('andar'); expect(p.atual).toBeNull();
  });
  it('cada dica aparece uma vez só, e espera a anterior acabar', () => {
    const p = new Professor(['andar']); expect(p.passo(s({ acordado: true, prepara: true }), 0.1)).toBe('atacar');
    expect(p.passo(s({ acordado: true, prepara: true }), 0.1)).toBeNull(); // a de atacar ainda está na tela
    p.usou('atacar'); p.passo(s(), 2); expect(p.passo(s({ prepara: true }), 0.1)).toBe('esquivar');
    p.usou('esquivar'); p.passo(s(), 2); expect(p.passo(s({ acordado: true, prepara: true }), 0.1)).toBeNull();
  });
  it('a forma só vem depois de saber atacar: na ponte, primeiro o ataque', () => {
    const p = new Professor(['andar']); expect(p.passo(s({ ponte: true }), 0.1)).toBe('atacar');
    p.usou('atacar'); p.passo(s(), 2); expect(p.passo(s({ ponte: true }), 0.1)).toBe('transformar');
  });
  it('usar antes da dica conta como aprendido', () => {
    const p = new Professor(['andar']); p.usou('querosene'); expect(p.passo(s({ chamaBaixa: true }), 0.1)).toBeNull(); expect(p.sabe.has('querosene')).toBe(true);
  });
  it('a dica some sozinha depois de um tempo, e o botão para de piscar quando usado', () => {
    const p = new Professor(['andar']); p.passo(s({ pegou: true }), 0.1); expect(p.nasce.has('bolsa')).toBe(true);
    p.passo(s(), 30); expect(p.atual).toBeNull(); expect(p.nasce.has('bolsa')).toBe(true); p.usou('bolsa'); expect(p.nasce.has('bolsa')).toBe(false);
  });
  it('quem já sabe tudo não vê dica', () => {
    const p = new Professor(TODAS); expect(p.passo(s({ acordado: true, chamaBaixa: true, pegou: true }), 0.1)).toBeNull();
  });
});
