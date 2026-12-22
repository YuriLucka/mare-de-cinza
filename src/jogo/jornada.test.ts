import { describe, expect, it } from 'vitest';
import { Mundo, type Entrada } from './mundo';
import { Arena } from './arena';
import { alterna, AMULETOS, EFEITO, type Amuleto } from './amuletos';
import { caminhoDepois, guarda, le, liberada, ondeParou, proxima, relogio, vence, type Jornada } from './jornada';
import { ORDEM, type Fase } from './bairros';
import { novaMochila } from './itens';
import { MOREIA } from './regras';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Mundo, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
function golpeado(uso: Amuleto[], chama = 100) {
  const m = new Mundo(), r = m.redeiros[0]; m.amuletos = uso; m.f.chama = chama; m.f.x = 120; m.f.y = r.y = 140; r.x = 142;
  Object.assign(r, { estado: 'golpe', ataque: 'garra', t: 0, acertou: false }); roda(m, 0.1); r.vida = 0; r.estado = 'morto'; return m;
}

describe('amuletos', () => {
  it('as peças dos chefes têm o nome do pedaço que cada um deixa', () => {
    expect(AMULETOS.concha).toMatchObject({ nome: 'Lasca da concha', fase: 6 });
    const j = le(); expect(vence(j, 6, 300).amuleto).toBe('concha');
    expect([AMULETOS.badalo.nome, AMULETOS.lanterna.nome, AMULETOS.odre.nome, AMULETOS.alianca.nome]).toEqual(['Coroa do sino', 'Lanterna falsa', 'Máscara de chafariz', 'Aliança salgada']);
  });
  it('cabem dois, e o mais antigo sai', () => {
    expect(alterna(['badalo', 'odre'], 'alianca')).toEqual(['odre', 'alianca']);
    expect(alterna(['badalo'], 'badalo')).toEqual([]);
  });
  it('Aliança devolve a chama uma vez só', () => {
    const m = golpeado(['alianca'], 5); expect(m.f.chama).toBe(EFEITO.volta); expect(m.f.estado).toBe('dor');
    const r = m.redeiros[0]; m.f.chama = 5; r.vida = 50; r.x = m.f.x + 20; r.y = m.f.y; r.lado = -1; roda(m, 0.4); r.x = m.f.x + 20; Object.assign(r, { estado: 'golpe', t: 0, acertou: false }); roda(m, 0.15);
    expect(m.f.estado).toBe('morto');
  });
  it('sem Aliança, apaga', () => { expect(golpeado([], 5).f.estado).toBe('morto'); });
  it('Lanterna alonga o tempo de revide', () => { expect(golpeado(['lanterna']).f.janela).toBeGreaterThan(golpeado([]).f.janela + 1); });
  it('Odre reacende mais', () => {
    const bebe = (u: Amuleto[]) => { const m = new Mundo(); m.amuletos = u; m.f.chama = 20; roda(m, 1, { ...N, querosene: true }); return m.f.chama; };
    expect(bebe(['odre']) - bebe([])).toBeCloseTo(EFEITO.querosene);
  });
  it('Badalo desequilibra mais a Sineira', () => {
    const bate = (u: Amuleto[]) => { const m = new Arena(); m.amuletos = u; m.f.x = m.s.x - 40; m.f.y = m.s.y; m.f.lado = 1; m.passo({ ...N, atacar: true }, DT); roda(m, 0.22); return m.s.impacto; };
    expect(bate(['badalo'])).toBeGreaterThan(bate([]) * 1.15);
  });
});

describe('moreias', () => {
  function cena(chama: number) { const m = new Mundo(); m.redeiros = []; m.moreias = [m.novaMoreia(230, 140, 0, 99)]; m.f.x = 150; m.f.y = 140; m.f.chama = chama; return { m, q: m.moreias[0] }; }
  it('a luz forte a mantém longe; a fraca a atrai', () => {
    const a = cena(100), b = cena(30); roda(a.m, 3); roda(b.m, 3);
    const d = (c: ReturnType<typeof cena>) => Math.hypot(c.q.x - 150, (c.q.y - 140) * 2);
    expect(d(a)).toBeGreaterThan(d(b) + 15);
  });
  it('dá o bote em quem fica parado, e a esquiva escapa', () => {
    const { m, q } = cena(100); q.espera = 0; roda(m, 2.2); expect(m.f.chama).toBeCloseTo(100 - MOREIA.dano);
  });
  it('a rua só acaba depois delas', () => {
    const m = new Mundo(); m.redeiros = []; m.onda = 2; roda(m, 2.5); expect(m.moreias.length).toBe(2); expect(m.venceu).toBe(false);
    for (const q of m.moreias) { q.vida = 0; q.estado = 'morto'; } roda(m, 0.1); expect(m.venceu).toBe(true);
  });
});

describe('jornada', () => {
  const cofre = (v: string | null = null) => ({ v, getItem() { return this.v; }, setItem(_: string, x: string) { this.v = x; } });
  it('guarda recorde e amuleto, e lê de volta', () => {
    const c = cofre(), j = le(c); expect(vence(j, 2, 80).amuleto).toBe('badalo'); expect(vence(j, 2, 95).recorde).toBe(false); guarda(j, c);
    expect(le(c)).toMatchObject({ recordes: { 2: 80 }, uso: ['badalo'] });
  });
  it('dado estragado ou amuleto não conquistado vira jornada limpa', () => {
    const limpa = { recordes: {}, uso: [], mochila: novaMochila(), ate: {} }; expect(le(cofre('{oi'))).toEqual(limpa);
    expect(le(cofre('{"recordes":{"2":"x"},"uso":["odre","toString"]}'))).toEqual(limpa);
  });
  it('relógio', () => expect(relogio(75.9)).toBe('1:15'));
});

describe('ordem livre', () => {
  const j = (...venceu: number[]): Jornada => ({ recordes: Object.fromEntries(venceu.map(f => [f, 60])), uso: [], mochila: novaMochila(), ate: {} });
  const abertas = (x: Jornada) => ORDEM.filter(f => liberada(x, f));
  it('jornada nova: só a rua', () => { expect(abertas(j())).toEqual([1]); });
  it('depois da Sineira, os três bairros do meio abrem juntos', () => { expect(abertas(j(1, 2))).toEqual([1, 2, 7, 8, 9]); });
  it('cada chefe do meio abre quando o bairro dele cai', () => { expect(abertas(j(1, 2, 8))).toEqual([1, 2, 7, 8, 4, 9]); });
  it('o fundo do mar pede os três chefes do meio', () => {
    expect(liberada(j(1, 2, 7, 3, 8, 4, 9), 10)).toBe(false); expect(liberada(j(1, 2, 7, 3, 8, 4, 9, 5), 10)).toBe(true);
  });
  it('progresso antigo continua valendo', () => { expect(abertas(j(1, 2, 7, 3))).toEqual([1, 2, 7, 3, 8, 9]); });
  it('quem já passou por um lugar continua podendo voltar', () => { expect(liberada(j(6), 3)).toBe(true); });
  it('depois de vencer, segue para o próximo aberto e ainda não vencido', () => {
    expect(proxima(j(1, 2, 9, 5), 5 as Fase)).toBe(7); expect(proxima(j(1, 2, 7), 7 as Fase)).toBe(3); expect(ondeParou(j(1, 2))).toBe(7);
  });
  it('a frase depois do chefe conta os caminhos que sobram', () => {
    expect(caminhoDepois(j(1, 2), 2 as Fase)).toContain('três caminhos');
    expect(caminhoDepois(j(1, 2, 7, 3), 3 as Fase)).toContain('carta náutica');
    expect(caminhoDepois(j(1, 2, 7, 3, 8, 4, 9, 5), 5 as Fase)).toContain('onde o mar dormia');
    expect(caminhoDepois(j(1), 1 as Fase)).toBe('');
  });
});
