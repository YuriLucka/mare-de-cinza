import { describe, expect, it } from 'vitest';
import { Mundo, type Entrada } from './mundo';
import { MORTE } from './regras';
import { AMULETOS } from './amuletos';

class Teste extends Mundo { derruba() { this.cai(160, 130, 'badalo'); } bate() { this.apanha(50, 1); } }
const N: Entrada = { x: 0, y: 0 };
const roda = (m: Mundo, s: number, e: Entrada = N) => { for (let i = 0; i < s * 60; i++) m.passo(e, 1 / 60); };
const cena = () => { const m = new Teste(); m.f.x = 150; m.f.y = 130; m.derruba(); return m; };

describe('relíquia do chefe', () => {
  it('a luta só termina quando o faroleiro pega a peça', () => {
    const m = cena(); expect(m.chefeCaiu).toBe(true); expect(m.venceu).toBe(false); expect(m.reliquiaPronta).toBe(false);
    roda(m, MORTE.dura + 0.1); expect(m.reliquiaPronta).toBe(true); expect(m.venceu).toBe(false);
    roda(m, 3); expect(m.venceu).toBe(false);
  });
  it('abrir perto pega a peça e diz o que ela faz', () => {
    const m = cena(); roda(m, MORTE.dura + 0.1); expect(m.pertoDaReliquia).toBe(true);
    roda(m, 0.05, { ...N, abrir: true }); expect(m.venceu).toBe(true); expect(m.pegou).toBe(true); expect(m.msg).toContain(AMULETOS.badalo.nome);
  });
  it('quando a peça cai, avisa uma vez para pegar', () => {
    const m = cena(); m.f.x = 60; roda(m, MORTE.dura + 0.1); expect(m.msg).toBe('Pegue o que ele deixou (E).');
    m.msg = ''; roda(m, 1); expect(m.msg).toBe('');
  });
  it('abrir longe não faz nada', () => {
    const m = cena(); m.f.x = 110; roda(m, MORTE.dura + 0.1); expect(m.pertoDaReliquia).toBe(false);
    roda(m, 0.05, { ...N, abrir: true }); expect(m.venceu).toBe(false);
  });
  it('não pega antes de a peça cair', () => {
    const m = cena(); roda(m, 0.5, { ...N, abrir: true }); expect(m.venceu).toBe(false);
  });
  it('depois da queda nada mais fere o faroleiro', () => {
    const m = cena(); const antes = m.f.chama; m.bate(); expect(m.f.chama).toBe(antes);
  });
});
