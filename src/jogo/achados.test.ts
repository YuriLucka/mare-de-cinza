import { describe, expect, it } from 'vitest';
import { Bairro } from './bairro';
import { BAIRROS } from './bairros';
import { leMochila, novaMochila, MATERIAIS, type Material, type Mochila } from './itens';
import type { Entrada } from './mundo';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Bairro, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
/** Abre a primeira trava do bairro direto, como se o golpe certo tivesse chegado. */
const abreTrava = (id: 'rua' | 'doca', m: Mochila = novaMochila()) => {
  const b = new Bairro(id); b.equipa([], m); b.bichos = []; const t = b.travas[0];
  Object.assign(b.f, { x: t.x, y: t.y + 14, arma: t.arma, forma: t.arma === 'arpao' ? 1 : 0, lado: 1 }); b.passo({ ...N, atacar: true }, DT); roda(b, 0.7);
  return { b, t };
};
const pega = (b: Bairro) => { const p = b.premios[0]; b.f.x = p.x; b.f.y = p.y + 8; b.passo({ ...N, abrir: true }, DT); roda(b, 0.1); };

describe('achados', () => {
  it('a trava aberta deixa o prêmio no chão; a bolsa só recebe quando pega', () => {
    const { b, t } = abreTrava('doca'); expect(t.aberta).toBe(true);
    expect(b.premios.map(p => p.item)).toEqual([t.premio]); expect(b.mochila.tem).not.toContain(t.premio);
    pega(b); expect(b.premios).toEqual([]); expect(b.mochila.tem).toContain(t.premio);
    expect(b.mochila.pegou).toContain(t.id); expect(b.mochila.novos).toContain(t.premio); expect(b.pegando?.item).toBe(t.premio);
  });
  it('material vem em três peças, ao pegar', () => {
    const d = BAIRROS.doca, i = d.travas.findIndex(q => q.premio in MATERIAIS), t = d.travas[i], mat = t.premio as Material;
    const b = new Bairro('doca'); b.equipa([], { ...novaMochila(), tem: ['ancora', 'matraca'] }); b.bichos = [];
    b.travas[i].aberta = true; b.mochila.travas.push(t.id); b.equipa([], b.mochila);
    expect(b.premios.map(p => p.item)).toEqual([mat]); pega(b); expect(b.mochila.mat[mat]).toBe(3);
  });
  it('quem sai sem pegar acha o prêmio lá na volta', () => {
    const { b, t } = abreTrava('rua'); const de = new Bairro('rua'); de.equipa([], b.mochila);
    expect(de.travas[0].aberta).toBe(true); expect(de.premios.map(p => p.item)).toEqual([t.premio]);
  });
  it('jogo salvo de antes: as travas abertas já tinham dado o prêmio', () => {
    const m = leMochila({ travas: ['rua-ponte-1'] }); expect(m.pegou).toEqual(['rua-ponte-1']); expect(m.novos).toEqual([]);
    const b = new Bairro('rua'); b.equipa([], m); expect(b.premios).toEqual([]);
  });
  it('o farolete da passagem não deixa nada no chão', () => {
    const b = new Bairro('aqueduto'), i = b.travas.findIndex(q => q.premio === 'atalho'); b.mochila.travas.push(b.travas[i].id); b.equipa([], b.mochila);
    expect(b.premios).toEqual([]);
  });
  it('o esconderijo aberto deixa a peça na frente dele', () => {
    const b = new Bairro('estrada'); b.bichos = []; const p = b.pontos[2]; b.f.x = p.x; b.f.y = 116; b.passo({ ...N, abrir: true }, DT); roda(b, 1.6);
    expect(p.aberta).toBe(true); expect(b.mochila.tem).toEqual([]); expect(b.premios.map(q => q.item)).toEqual(['cracas']);
    pega(b); expect(b.mochila.tem).toEqual(['cracas']); expect(b.mochila.novos).toEqual(['cracas']);
  });
});
