import { describe, expect, it } from 'vitest';
import { CONTRA, CHEFE_DE, contraDe, chefeDaFase, dicaMorte } from './preparo';
import { Bairro } from './bairro';
import { efeitos, novaMochila, PECAS, type Mochila } from './itens';
import { BAIRROS } from './bairros';

const ef = (muda: Partial<Mochila> = {}) => efeitos({ ...novaMochila(), ...muda }, 'arpao', []);
const escondidas = () => Object.values(BAIRROS).flatMap(b => [...b.esconde.map(q => q[2] as string), ...((b as { travas?: { premio: string }[] }).travas ?? []).map(t => t.premio)]);

describe('preparo', () => {
  it('toda peça que engana um chefe existe e está escondida em algum bairro', () => {
    for (const c of Object.values(CONTRA)) for (const p of c.pecas) { expect(PECAS[p]).toBeDefined(); expect(escondidas()).toContain(p); }
  });
  it('cada bairro aponta para o chefe que guarda', () => { expect(CHEFE_DE).toEqual({ rua: 2, doca: 3, aqueduto: 4, estrada: 5, fundo: 6 }); });
  it('equipamento do começo: o óleo de peixe fede, o resto é neutro', () => { const e = ef(); expect(e.cheiro).toBe(1.6); expect(e.pisada).toBe(1); expect(e.olhar).toBe(1); });
  it('a peça certa muda muito o sentido do chefe', () => {
    expect(ef({ oleo: 'ambar' }).cheiro).toBe(0.4); expect(ef({ botas: 'chumbo' }).pisada).toBe(0.3); expect(ef({ lanterna: 'lente' }).olhar).toBe(0.55);
    expect(ef({ botas: 'feltro' }).barulho).toBeLessThanOrEqual(0.35); expect(ef({ lanterna: 'cega' }).visto).toBeLessThanOrEqual(0.45);
  });
  it('sabe contra quem cada peça serve', () => { expect(contraDe('cega')).toEqual([3]); expect(contraDe('arpao')).toEqual([]); });
  it('cada fase sabe de qual chefe é', () => { expect(chefeDaFase(3)).toBe(3); expect(chefeDaFase(7)).toBe(3); expect(chefeDaFase(1)).toBe(2); expect(chefeDaFase(10)).toBe(6); });
  it('quem morre para o chefe sem a peça certa ganha a pista', () => {
    expect(dicaMorte(3, novaMochila())).toBe(CONTRA[3].pista);
    expect(dicaMorte(3, { ...novaMochila(), lanterna: 'cega' })).toBeUndefined();
    expect(dicaMorte(7, novaMochila())).toBeUndefined();
  });
  it('a porta do chefe, ao abrir, diz como ele caça', () => {
    const m = new Bairro('doca'); m.bichos = []; m.redeiros = []; Object.assign(m.f, { x: m.def.porta, y: m.def.sala.y0 }); m.passo({ x: 0, y: 0 }, 1 / 60);
    expect(m.entrou).toBe(true); expect(m.msg).toContain(CONTRA[3].pista);
  });
});
