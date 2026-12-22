import { describe, expect, it } from 'vitest';
import { Mundo, type Entrada } from './mundo';
import { Arena } from './arena';
import { Bairro } from './bairro';
import { custo, leMochila, melhora, novaMochila, poe, type Item, type Mochila } from './itens';
import type { Arma } from './regras';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Mundo, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const com = (muda: Partial<Mochila>): Mochila => ({ ...novaMochila(), ...muda });
/** Bonecos imóveis: medem o golpe sem revidar. */
function cena(arma: Arma, forma: 0 | 1, xs = [30], mochila = novaMochila()) {
  const m = new Mundo(); m.equipa([], mochila); m.f.x = 150; m.f.y = 140; m.f.arma = arma; m.f.forma = forma;
  m.redeiros = xs.map(x => Object.assign(m.novoRedeiro(150 + x, 140), { vida: 500, espera: 99, estado: 'persegue' as const, lado: -1 as const })); for (const r of m.redeiros) r.lado = r.x > 150 ? -1 : 1;
  return m;
}
const perdeu = (m: Mundo, i = 0) => 500 - m.redeiros[i].vida;

describe('armas', () => {
  it('âncora cravada acerta também atrás', () => {
    const m = cena('ancora', 1, [30, -30]); m.passo({ ...N, atacar: true }, DT); roda(m, 1.3); expect(perdeu(m, 0)).toBeGreaterThan(20); expect(perdeu(m, 1)).toBeGreaterThan(20);
  });
  it('matraca aberta atordoa quem está longe à frente', () => {
    const m = cena('matraca', 1, [70]); m.passo({ ...N, atacar: true }, DT); roda(m, 0.5); expect(m.redeiros[0].estado).toBe('atordoado');
  });
  it('trocar alterna entre as duas armas escolhidas', () => {
    const m = cena('matraca', 0, [200], com({ tem: ['matraca', 'ancora'], armas: ['matraca', 'ancora'] })); m.passo({ ...N, trocarArma: true }, DT); expect(m.f.arma).toBe('ancora'); m.passo({ ...N, trocarArma: true }, DT); expect(m.f.arma).toBe('matraca');
  });
});

describe('vestir e melhorar', () => {
  it('só veste o que tem, e a mesma arma não fica nas duas mãos', () => {
    const m = novaMochila(); expect(poe(m, 'chumbo')).toBe(false); m.tem.push('chumbo'); expect(poe(m, 'chumbo')).toBe(true); expect(m.botas).toBe('chumbo');
    poe(m, 'gancho', 0); expect(m.armas).toEqual(['gancho', 'arpao']);
  });
  it('trocar no meio do golpe espera o golpe acabar', () => {
    const m = cena('arpao', 0); m.passo({ ...N, atacar: true }, DT); m.mochila.tem.push('cracas'); poe(m.mochila, 'cracas'); m.veste(); expect(m.f.casaco).toBe('oleado'); roda(m, 1); expect(m.f.casaco).toBe('cracas');
  });
  it('proteção, barulho e revide mudam com a peça', () => {
    const tira = (q: Partial<Mochila>) => { const m = new Mundo(); m.equipa([], com(q)); (m as any).apanha(20, 1); return 100 - m.f.chama; };
    expect(tira({ botas: 'chumbo' })).toBeLessThan(tira({})); expect(tira({ casaco: 'cracas' })).toBeLessThan(tira({})); expect(tira({ nivel: { armas: 0, casaco: 3, cinto: 0 } })).toBeLessThan(tira({}));
    const a = new Mundo(); a.equipa([], com({ botas: 'feltro' })); expect(a.ef.barulho).toBe(0.35);
  });
  it('a oficina cobra e para no nível 3', () => {
    const m = novaMochila(); expect(melhora(m, 'armas')).toBe(false); m.mat.ferro = 99; for (let i = 0; i < 5; i++) melhora(m, 'armas'); expect(m.nivel.armas).toBe(3); expect(m.mat.ferro).toBe(99 - custo(0) - custo(1) - custo(2));
  });
  it('mochila salva volta igual; dado estranho não passa', () => {
    const m = com({ tem: ['matraca', 'chumbo', 'dente'] as Item[], armas: ['matraca', 'arpao'], botas: 'chumbo', farois: ['rua'] }); m.mat.corda = 4; expect(leMochila(JSON.parse(JSON.stringify(m)))).toEqual(m);
    const r = leMochila({ tem: ['toString', 7], armas: ['ancora', 'arpao'], botas: 'chumbo', casaco: 'rede', cinto: { sino: -3, grosso: 'x' }, nivel: { armas: 50 } }); expect(r.tem).toEqual([]); expect(r.armas).toEqual(['gancho', 'arpao']); expect(r.botas).toBe('couro'); expect(r.casaco).toBe('oleado'); expect(r.cinto.sino).toBe(1); expect(r.nivel.armas).toBe(3);
  });
});

describe('cinto', () => {
  const usa = (m: Mundo, q: Mochila['usa']) => { m.mochila.usa = q; m.mochila.cinto[q] = 2; m.passo({ ...N, usar: true }, DT); };
  it('atadura devolve o recuperável; com a chama cheia não gasta', () => {
    const m = new Mundo(); usa(m, 'atadura'); expect(m.mochila.cinto.atadura).toBe(2); m.f.chama = 40; m.f.recuperavel = 20; m.f.janela = 9; usa(m, 'atadura'); expect(m.f.chama).toBeCloseTo(72, 0); expect(m.mochila.cinto.atadura).toBe(1);
  });
  it('sal atordoa à frente, não atrás', () => { const m = cena('arpao', 0, [50, -50]); usa(m, 'grosso'); expect(m.redeiros.map(r => r.estado)).toEqual(['atordoado', 'persegue']); });
  it('sino engana bichos e a Sineira', () => {
    const b = new Bairro('fundo'); b.bichos = [b.novo('cria', 420, 140)]; b.bichos[0].estado = 'persegue'; b.f.x = 350; b.f.y = 140; usa(b, 'sino'); roda(b, 2.5); expect(Math.abs(b.bichos[0].x - 455)).toBeLessThan(30); expect(b.f.chama).toBe(100);
    const a = new Arena(); a.f.x = 100; usa(a, 'sino'); expect(a.ouvido.x).toBe(205); expect(a.ouvido.isca).toBeGreaterThan(2);
  });
  it('trocar item pula o que acabou', () => { const m = new Mundo(); m.mochila.cinto = { sino: 0, grosso: 1, atadura: 1 }; m.mochila.usa = 'grosso'; m.passo({ ...N, trocarItem: true }, DT); expect(m.mochila.usa).toBe('atadura'); });
});
