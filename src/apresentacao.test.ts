import { describe, expect, it } from 'vitest';
import { Apresentacao, CHEFES, type FaseChefe } from './apresentacao';

const roda = (a: Apresentacao, s: number) => { const sons = []; for (let i = 0; i < s * 60; i++) sons.push(...a.passo(1 / 60)); return sons; };

describe('Apresentação', () => {
  it('o coração bate nos closes, cada vez mais rápido, e para quando o nome aparece com o sino desafinado', () => {
    for (const f of [2, 3, 4, 5, 6] as FaseChefe[]) {
      const a = new Apresentacao(f), batidas: number[] = []; let nome = -1;
      for (let i = 0; i < 20 * 60; i++) for (const s of a.passo(1 / 60)) { if (s === 'coracao') batidas.push(a.t); if (s === 'profana') nome = a.t; }
      expect(batidas.length).toBeGreaterThanOrEqual(CHEFES[f].closes.length * 2); expect(nome).toBeGreaterThan(0);
      expect(batidas.every(b => b < nome)).toBe(true);
      const d = batidas.slice(1).map((b, i) => b - batidas[i]); expect(d.at(-1)!).toBeLessThan(d[0]);
    }
  });
  it('passa por todos os planos, toca um som em cada e espera o jogador', () => {
    for (const f of [2, 3, 4, 5, 6] as FaseChefe[]) { const a = new Apresentacao(f); expect(roda(a, 20).filter(s => s !== 'coracao' && s !== 'profana')).toEqual(CHEFES[f].sons); expect(a.plano).toBe(CHEFES[f].closes.length); expect(a.mostraTexto).toBe(true); expect(a.fim).toBe(false); }
  });
  it('um toque pula para o nome, outro começa a luta', () => {
    const a = new Apresentacao(3); roda(a, 0.8); a.avanca(); expect(a.plano).toBe(2); expect(a.fim).toBe(false);
    a.avanca(); roda(a, 0.6); expect(a.fim).toBe(false); // toque duplo sem querer não pula o nome
    a.avanca(); roda(a, 0.6); expect(a.fim).toBe(true);
  });
  it('movimento reduzido vai direto ao nome', () => { const a = new Apresentacao(2, true); expect(a.plano).toBe(2); expect(roda(a, 0.1)).toEqual(['profana', 'sino']); });
});
