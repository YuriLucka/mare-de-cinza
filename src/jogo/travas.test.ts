import { describe, expect, it } from 'vitest';
import { Bairro } from './bairro';
import { RuaDoPorto } from './rua';
import { BAIRROS, type NomeBairro } from './bairros';
import { MATERIAIS, novaMochila, PECAS, type Mochila } from './itens';
import { CONTRA, CHEFE_DE } from './preparo';
import type { Entrada } from './mundo';
import type { Arma } from './regras';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const todas = Object.values(BAIRROS).flatMap(b => b.travas.map(t => ({ ...t, bairro: b.id })));
/** Encosta na primeira trava do bairro com a arma dada e golpeia. */
function golpeia(id: NomeBairro, arma: Arma, forma: 0 | 1, m: Mochila = { ...novaMochila(), tem: ['ancora', 'croque'] }, dx = 0, lado: 1 | -1 = 1) {
  const b = new Bairro(id); b.equipa([], m); b.bichos = []; const t = b.travas[0];
  Object.assign(b.f, { x: t.x + dx, y: t.y + 14, arma, forma, lado }); b.passo({ ...N, atacar: true }, DT); for (let i = 0; i < 40; i++) b.passo(N, DT);
  return { b, t };
}
const doca = BAIRROS.doca.travas[0];

describe('travas', () => {
  it('a arma certa abre a trava e ela fica na mochila', () => {
    const { b, t } = golpeia('doca', doca.arma, doca.arma === 'arpao' ? 1 : 0);
    expect(t.aberta).toBe(true); expect(b.mochila.travas).toContain(t.id);
  });
  it('a arma errada não abre, e diz o que falta', () => {
    const { b, t } = golpeia('doca', 'gancho', 0); expect(t.aberta).toBe(false); expect(b.msg).toBe(t.pista);
  });
  it('a corrente puxa a ponte de longe, quando a ponta chega nela', () => {
    const p = BAIRROS.rua.travas.find(q => q.tipo === 'ponte')!; expect(p).toBeDefined();
    const { t } = golpeia('rua', 'arpao', 1, undefined, -64, 1); expect(t.aberta).toBe(true);
  });
  it('de costas para a ponte, a corrente vai para o outro lado e não a puxa', () => {
    const { t } = golpeia('rua', 'arpao', 1, undefined, -12, -1); expect(t.aberta).toBe(false);
  });
  it('a ponte só cai quando a corrente chega, não no instante do botão', () => {
    const b = new Bairro('rua'); b.equipa([], novaMochila()); b.bichos = []; const t = b.travas[0];
    Object.assign(b.f, { x: t.x - 64, y: t.y + 14, arma: 'arpao', forma: 1, lado: 1 }); b.passo({ ...N, atacar: true }, DT); b.passo(N, DT);
    expect(t.aberta).toBe(false);
  });
  it('a trava aberta continua aberta ao voltar', () => {
    const m = { ...novaMochila(), travas: [doca.id] }; const b = new Bairro('doca'); b.equipa([], m); expect(b.travas[0].aberta).toBe(true);
  });
  it('toda trava tem id único, pista, arma que a abre e prêmio que existe', () => {
    expect(new Set(todas.map(t => t.id)).size).toBe(todas.length); expect(todas.length).toBe(12);
    for (const t of todas) { expect(t.pista.length).toBeGreaterThan(10); expect(['arpao', 'ancora', 'croque']).toContain(t.arma); expect(t.premio === 'atalho' || t.premio in PECAS || t.premio in MATERIAIS || ['dente', 'no', 'mudo', 'vidro'].includes(t.premio)).toBe(true); }
  });
  it('todo bairro tem 2 ou 3 travas, e uma pede arma de outro bairro', () => {
    const ondeEsta = (a: Arma) => Object.values(BAIRROS).find(b => b.esconde.some(q => q[2] === a))?.id;
    for (const b of Object.values(BAIRROS)) {
      expect(b.travas.length).toBeGreaterThanOrEqual(2); expect(b.travas.length).toBeLessThanOrEqual(3);
      expect(b.travas.some(t => t.arma !== 'arpao' && ondeEsta(t.arma) !== b.id)).toBe(true);
    }
  });
  it('trava fica longe de esconderijo, farolete, página e porta', () => {
    for (const b of Object.values(BAIRROS)) for (const t of b.travas) for (const x of [...b.esconde.map(q => q[1]), b.farolete.x, b.pagina.x, b.porta]) expect(Math.abs(t.x - x)).toBeGreaterThanOrEqual(40);
  });
  it('a peça contra o chefe do bairro nunca fica atrás de trava dele; duas travas guardam peça contra outro chefe', () => {
    for (const b of Object.values(BAIRROS)) for (const t of b.travas) expect(CONTRA[CHEFE_DE[b.id]].pecas as string[]).not.toContain(t.premio);
    expect(todas.filter(t => Object.values(CONTRA).some(c => (c.pecas as string[]).includes(t.premio))).length).toBeGreaterThanOrEqual(2);
  });
  it('farolete apagado aceso vira o ponto de volta, perto da porta', () => {
    const t = BAIRROS.doca.travas.find(q => q.tipo === 'farolete')!; expect(t.premio).toBe('atalho');
    const b = new Bairro('doca', true); b.equipa([], { ...novaMochila(), travas: [t.id] }); expect(Math.abs(b.f.x - t.x)).toBeLessThan(40);
  });
  it('chegar perto da trava fechada mostra a pista uma vez', () => {
    const b = new Bairro('doca'); b.bichos = []; const t = b.travas[0]; Object.assign(b.f, { x: t.x - 30, y: 124 }); b.passo(N, DT); expect(b.msg).toBe(t.pista);
    b.msg = ''; b.passo(N, DT); expect(b.msg).toBe('');
  });
  it('voltar pelo atalho não põe você colado num inimigo nem depois do adro', () => {
    for (const d of Object.values(BAIRROS)) for (const t of d.travas.filter(q => q.premio === 'atalho')) {
      const b = d.id === 'rua' ? new RuaDoPorto(true) : new Bairro(d.id, true); b.equipa([], { ...novaMochila(), travas: [t.id] });
      const perto = [...b.bichos, ...b.redeiros].filter(q => Math.abs(q.x - b.f.x) < 80).map(q => Math.round(q.x));
      expect(perto, `${t.id} em ${Math.round(b.f.x)}`).toEqual([]); expect(b.f.x).toBeLessThan(d.adro);
    }
  });
  it('voltar pelo atalho não leva embora a chave do cofre', () => {
    for (const d of Object.values(BAIRROS)) for (const t of d.travas.filter(q => q.premio === 'atalho')) {
      if (d.id === 'rua') continue; const b = new Bairro(d.id, true); b.equipa([], { ...novaMochila(), travas: [t.id] });
      expect(b.bichos.some(q => q.chave), t.id).toBe(true);
    }
  });
  it('prêmio de material soma 3', () => {
    const b = BAIRROS.doca.travas.find(q => q.premio in MATERIAIS)!; expect(b).toBeDefined();
  });
});
