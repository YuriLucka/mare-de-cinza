import { describe, expect, it } from 'vitest';
import { alavanca, paraToque } from './toque';

// lidos como texto, para pegar qualquer aviso novo que cite tecla
const fontes = import.meta.glob('./jogo/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('controles de toque', () => {
  it('nasce parado sob o polegar e ignora tremor', () => {
    expect(alavanca(100, 100, 100, 100, 50)).toMatchObject({ x: 0, y: 0, devagar: false });
    expect(alavanca(100, 100, 105, 100, 50)).toMatchObject({ x: 0, y: 0 });
  });
  it('empurrar de leve anda devagar; empurrar tudo, corre', () => {
    expect(alavanca(100, 100, 118, 100, 50)).toMatchObject({ x: 1, y: 0, devagar: true });
    expect(alavanca(100, 100, 100, 60, 50)).toMatchObject({ x: 0, y: -1, devagar: false });
  });
  it('a base acompanha o polegar, e inverter o lado responde logo', () => {
    const a = alavanca(100, 100, 220, 100, 50);
    expect(a.ox).toBe(170); expect(alavanca(a.ox, a.oy, 140, 100, 50).x).toBe(-1);
  });
  it('nenhum aviso do jogo cita tecla no celular', () => {
    const textos = Object.entries(fontes).filter(([f]) => !f.includes('.test.')).flatMap(([, s]) => [...s.matchAll(/'([^'\n]{12,})'/g)].map(m => m[1]));
    expect(textos.filter(s => /Shift|[Aa]perte/.test(s)).length).toBeGreaterThan(2);
    for (const s of textos) expect(paraToque(s)).not.toMatch(/\bShift\b|[Aa]perte|(^|\. )[CFJKQ] \w/);
  });
});
