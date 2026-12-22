import { describe, it, expect } from 'vitest';
import { Pavor } from './pavor';
import { PAVOR } from './regras';

const calmo = { fase2: false, dist: 400, vida: 1 };
const roda = (p: Pavor, s: typeof calmo, seg: number) => { const sons: string[] = []; for (let i = 0; i < seg * 60; i++) sons.push(...p.passo(1 / 60, s)); return sons; };

describe('Pavor', () => {
  it('o coração bate mais rápido com o chefe perto e a chama baixa', () => {
    const longe = roda(new Pavor(), calmo, 10).filter(s => s === 'coracao').length;
    const perto = roda(new Pavor(), { fase2: false, dist: 20, vida: 0.15 }, 10).filter(s => s === 'coracao').length;
    expect(longe).toBeGreaterThanOrEqual(8); expect(longe).toBeLessThanOrEqual(11);
    expect(perto).toBeGreaterThan(longe * 2);
  });
  it('a virada grita uma vez e congela a luta pelo tempo do grito', () => {
    const p = new Pavor(); roda(p, calmo, 1);
    const sons = p.passo(1 / 60, { ...calmo, fase2: true });
    expect(sons).toContain('grito'); expect(p.congelado).toBe(true);
    const depois = roda(p, { ...calmo, fase2: true }, PAVOR.grito + 0.1);
    expect(p.congelado).toBe(false); expect(depois).not.toContain('grito');
  });
  it('o apagão só vem na segunda metade, depois da espera, e volta a clarear', () => {
    const p = new Pavor(); roda(p, calmo, 30); expect(p.apagao).toBe(0);
    const s = { ...calmo, fase2: true }; roda(p, s, PAVOR.grito + PAVOR.apagao.primeiro - 0.5); expect(p.apagao).toBe(0);
    roda(p, s, 0.5 + PAVOR.apagao.entra + 0.2); expect(p.apagao).toBe(1);
    roda(p, s, PAVOR.apagao.dura + PAVOR.apagao.entra); expect(p.apagao).toBe(0);
    roda(p, s, PAVOR.apagao.cada - PAVOR.apagao.dura - PAVOR.apagao.entra); expect(p.apagao).toBe(1);
  });
  it('um chefe que já entra na segunda metade não grita', () => {
    const p = new Pavor(); const sons = roda(p, { ...calmo, fase2: true }, 1);
    expect(sons).not.toContain('grito'); expect(p.congelado).toBe(false);
  });
  it('o apagão avisa uma vez quando a luz começa a morrer', () => {
    const p = new Pavor(); const s = { ...calmo, fase2: true };
    const sons = roda(p, s, PAVOR.apagao.primeiro + PAVOR.apagao.cada + 1);
    expect(sons.filter(x => x === 'apagao').length).toBe(2);
  });
});
