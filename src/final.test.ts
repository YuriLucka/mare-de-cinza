import { describe, expect, it } from 'vitest';
import { Final, CENAS, CREDITOS, EXTRA } from './final';

const DT = 1 / 30;
const ate = (f: Final, n: number) => { const sons: string[] = []; for (let i = 0; i < n && !f.fim; i++) sons.push(...f.passo(DT)); return sons; };

describe('o final', () => {
  it('passa por todas as cenas, na ordem, e acaba', () => {
    const f = new Final(), vistas = new Set<number>(); let i = 0;
    while (!f.fim && i++ < 10000) { f.passo(DT); vistas.add(f.cena); }
    expect([...vistas]).toEqual(CENAS.map((_, k) => k)); expect(f.acabou).toBe(true);
    const total = CENAS.reduce((a, c) => a + c.dura, 0); expect(i * DT).toBeGreaterThan(total - 1); expect(total).toBeLessThan(130);
  });
  it('cada frase aparece no seu tempo e some antes da cena acabar', () => {
    for (const [k, c] of CENAS.entries()) for (const [de, fim, txt] of c.frases) {
      const f = new Final(); f.irPara(k); f.s = (de + fim) / 2; expect(f.texto).toBe(txt);
      f.s = c.dura - 0.01; expect(f.texto).toBe(''); expect(fim).toBeLessThan(c.dura);
    }
  });
  it('os créditos sobem de 0 a 1, e só nos créditos', () => {
    const f = new Final(); expect(f.rolagem).toBe(-1); f.irPara(CREDITOS); expect(f.rolagem).toBe(0);
    f.s = CENAS[CREDITOS].dura - 1; expect(f.rolagem).toBe(1); f.irPara(EXTRA); expect(f.rolagem).toBe(-1);
  });
  it('tocar passa a cena; na última, acaba', () => {
    const f = new Final(); ate(f, 10); f.avanca(); expect(f.cena).toBe(1);
    f.irPara(EXTRA); ate(f, 10); f.avanca(); expect(f.fim).toBe(true);
  });
  it('cada som toca uma vez', () => {
    const f = new Final(); expect(ate(f, Math.ceil(CENAS[0].dura / DT) - 1)).toEqual(CENAS[0].sons.map(s => s[1]));
  });
});
