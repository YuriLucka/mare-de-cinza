import { describe, expect, it } from 'vitest';
import { Cinematica } from './cinematica';

const roda = (c: Cinematica, s: number) => { const sons: string[] = []; for (let i = 0; i < Math.round(s * 60); i++) sons.push(...c.passo(1 / 60)); return sons; };

describe('introdução cinematográfica dos chefes', () => {
  it('o primeiro toque pula para o nome; o segundo começa a luta', () => {
    const c = new Cinematica(2); roda(c, 0.5); c.avanca(); expect(c.t).toBeGreaterThanOrEqual(c.revela);
    roda(c, 0.4); c.avanca(); roda(c, 1); expect(c.fim).toBe(true);
  });
  it('sozinha, termina depois de mostrar o nome e a história', () => {
    const c = new Cinematica(3); roda(c, c.revela + 1); expect(c.mostraTexto).toBe(false); roda(c, 1); expect(c.mostraTexto).toBe(true);
    roda(c, 30); expect(c.fim).toBe(false); c.avanca(); roda(c, 1); expect(c.fim).toBe(true);
  });
  it('na revelação toca o som profano, e o coração bate antes', () => {
    const c = new Cinematica(4), sons = roda(c, c.revela + 0.2);
    expect(sons).toContain('profana'); expect(sons.filter(s => s === 'coracao').length).toBeGreaterThan(3);
  });
  it('sem animação, começa no nome', () => { const c = new Cinematica(5, true); expect(c.t).toBeGreaterThanOrEqual(c.revela); });
});
