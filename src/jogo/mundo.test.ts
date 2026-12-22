import { describe, expect, it } from 'vitest';
import { Mundo, type Entrada, type Redeiro } from './mundo';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Mundo, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const aperta = (m: Mundo, e: Partial<Entrada>) => m.passo({ ...N, ...e }, DT);
function cena(dist: number) { const m = new Mundo(), r = m.redeiros[0]; m.f.x = 120; m.f.y = r.y = 140; r.x = 120 + dist; return { m, f: m.f, r }; }
const garra = (r: Redeiro) => Object.assign(r, { estado: 'golpe', ataque: 'garra', t: 0, acertou: false });
const boneco = (r: Redeiro) => Object.assign(r, { estado: 'atordoado', t: -9 });

describe('combate', () => {
  it('garra fere e deixa chama recuperável', () => {
    const { m, f, r } = cena(22); garra(r); roda(m, 0.1);
    expect(f.chama).toBe(76); expect(f.recuperavel).toBe(18);
  });
  it('esquiva atravessa o golpe', () => {
    const { m, f, r } = cena(22); aperta(m, { esquivar: true, x: 1 }); garra(r); roda(m, 0.16);
    expect(r.estado).toBe('volta'); expect(f.chama).toBe(100);
  });
  it('revidar devolve chama, nunca além do recuperável', () => {
    const { m, f, r } = cena(22); garra(r); roda(m, 0.5); boneco(r); r.x = f.x + 25;
    aperta(m, { atacar: true }); roda(m, 0.4);
    expect(f.chama).toBeGreaterThan(76); expect(f.chama).toBeLessThanOrEqual(94);
  });
  it('sem revide, a chama recuperável some', () => {
    const { m, f, r } = cena(22); garra(r); roda(m, 0.1); r.estado = 'morto'; roda(m, 3.2);
    expect(f.recuperavel).toBe(0); expect(f.chama).toBe(76);
  });
  it('corrente puxa o Redeiro', () => {
    const { m, f, r } = cena(68); f.forma = 1; aperta(m, { atacar: true }); roda(m, 0.75);
    expect(r.vida).toBeLessThan(78); expect(r.x - f.x).toBeLessThan(34);
  });
  it('hélice cai nas costas, virada para ele', () => {
    const { m, f, r } = cena(30); f.arma = 'gancho'; f.forma = 1; boneco(r); aperta(m, { atacar: true }); roda(m, 0.75);
    expect(f.x).toBeGreaterThan(r.x); expect(f.lado).toBe(-1);
  });
  it('transformar parado só troca a forma', () => {
    const { m, f, r } = cena(30); boneco(r); aperta(m, { transformar: true }); roda(m, 0.3);
    expect(f.forma).toBe(1); expect(r.vida).toBe(78);
  });
  it('transformar no combo também golpeia', () => {
    const { m, f, r } = cena(30); boneco(r); aperta(m, { atacar: true }); roda(m, 0.38); const v = r.vida;
    aperta(m, { transformar: true }); roda(m, 0.3);
    expect(f.forma).toBe(1); expect(r.vida).toBeLessThan(v);
  });
  it('sem fôlego não ataca', () => {
    const { m, f } = cena(90); f.folego = 0; f.cansaco = 1; aperta(m, { atacar: true });
    expect(f.estado).toBe('livre');
  });
});

describe('achados', () => {
  it('inimigo deixa querosene, nunca equipamento', () => {
    const { m, f, r } = cena(40); r.vida = 1; aperta(m, { atacar: true }); roda(m, 0.5);
    expect(r.estado).toBe('morto'); expect(m.frascos.length).toBe(1); expect(f.temRede).toBe(false);
  });
  it('arca acorda a rua, dá o colete uma vez e chama a segunda onda', () => {
    const m = new Mundo(), f = m.f, r = m.redeiros[0]; f.x = 268; f.y = 116; r.x = 100;
    aperta(m, { abrir: true }); expect(r.estado).toBe('persegue');
    r.estado = 'morto'; roda(m, 1.5); expect(f.casaco).toBe('rede'); expect(m.pertoDaArca).toBe(false);
    roda(m, 3.2); expect(m.vivos.length).toBe(2);
  });
});
