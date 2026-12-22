import { describe, expect, it } from 'vitest';
import { Bairro, type Bicho } from './bairro';
import { BAIRROS, MINI, MORTE_MINI, type Mini, type Tipo } from './bairros';
import type { Entrada } from './mundo';
import { efeitos, novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Bairro, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const so = (tipo: Tipo, dist = 60, id: 'doca' | 'aqueduto' = 'doca') => { const m = new Bairro(id); m.bichos = [m.novo(tipo, 300 + dist, 140)]; m.f.x = 300; m.f.y = 140; return { m, q: m.bichos[0] as Bicho }; };
const mata = (m: Bairro, q: Bicho) => { q.vida = 0; (m as any).reage(q, 0); };

describe('mini-chefes', () => {
  it('cada bairro tem um só, no meio do caminho, antes do farolete', () => {
    for (const D of Object.values(BAIRROS)) {
      const minis = D.bichos.filter(([t]) => t in MINI); expect(minis.length, D.id).toBe(1);
      expect(minis[0][1]).toBeLessThan(D.farolete.x);
    }
  });
  it('a morte própria corre inteira e só então a peça cai no chão', () => {
    const { m, q } = so('contramestre', 200); mata(m, q);
    roda(m, MORTE_MINI * 0.9); expect(m.premios).toEqual([]);
    roda(m, MORTE_MINI * 0.2); expect(m.premios.map(p => p.item)).toEqual(['apito']);
  });
  it('pegar a peça a põe na bolsa; matar de novo não dá outra', () => {
    const { m, q } = so('contramestre', 30); mata(m, q); roda(m, MORTE_MINI + 0.1);
    m.f.x = m.premios[0].x; m.f.y = m.premios[0].y; roda(m, 0.1, { ...N, abrir: true });
    expect(m.mochila.tem).toContain('apito'); expect(m.mochila.pegou).toContain('doca-mini');
    const b = new Bairro('doca'); b.equipa([], m.mochila); const r = b.bichos.find(o => o.tipo === 'contramestre')!; mata(b, r); roda(b, MORTE_MINI + 0.1);
    expect(b.premios.some(p => p.de === 'doca-mini')).toBe(false);
  });
  it('o golpe pesado dá tempo de sair', () => {
    const { m, q } = so('peixeiro', 30); q.estado = 'prepara'; q.t = 99; const antes = m.f.chama;
    roda(m, 0.05); expect(q.estado).toBe('golpe'); expect(m.f.chama).toBe(antes);
    roda(m, 0.2); expect(m.f.chama).toBeLessThan(antes);
  });
  it('as peças dos mini-chefes mudam os efeitos', () => {
    const p = novaMochila(), sem = efeitos(p, 'arpao', []);
    const com = (a: Mini) => efeitos(p, 'arpao', [MINI[a].deixa]);
    expect(com('peixeiro').dano).toBeGreaterThan(sem.dano); expect(com('contramestre').visto).toBeLessThan(sem.visto);
    expect(com('lavadeira').sofre).toBeLessThan(sem.sofre); expect(com('moleiro').dor).toBeLessThan(sem.dor); expect(com('maeCoral').luz).toBeGreaterThan(sem.luz);
  });
});

describe('inimigos novos', () => {
  it('o arpão acerta em linha e puxa o faroleiro', () => {
    const { m, q } = so('arpoador', 90); q.estado = 'prepara'; q.t = 99; const antes = m.f.chama;
    roda(m, 0.4); expect(m.f.chama).toBeLessThan(antes); expect(m.f.x).toBeGreaterThan(330);
  });
  it('a enguia não sai do ralo nem pode ser atingida escondida', () => {
    const { m, q } = so('enguia', 50, 'aqueduto'); expect((m as any).alvos).not.toContain(q);
    m.f.x = q.x - 20; roda(m, 2); expect(q.x).toBe(350);
  });
  it('o calafate joga piche onde você está', () => {
    const { m, q } = so('calafate', 80); q.estado = 'prepara'; q.t = 99; roda(m, 0.05);
    expect(m.marcas.map(k => k.tipo)).toEqual(['piche']);
  });
});
