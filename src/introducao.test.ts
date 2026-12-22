import { describe, expect, it } from 'vitest';
import { FRASES, Introducao } from './introducao';
import { RuaDoPorto } from './jogo/rua';

const DT = 1 / 60;
describe('introdução', () => {
  it('mostra as cinco frases em ordem, depois o título, e acaba sozinha', () => {
    const i = new Introducao(), vistas: string[] = []; let t = 0, titulo = false;
    while (!i.fim && t < 90) { i.passo(DT); t += DT; if (i.texto && vistas.at(-1) !== i.texto) vistas.push(i.texto); if (i.titulo) titulo = true; }
    expect(vistas).toEqual(FRASES); expect(titulo).toBe(true); expect(t).toBeGreaterThan(35); expect(t).toBeLessThan(50);
  });
  it('termina exatamente onde o jogo começa', () => {
    const i = new Introducao(), r = new RuaDoPorto(); while (!i.fim) i.passo(DT);
    expect(i.mundo.f.x).toBeCloseTo(r.f.x); expect(i.mundo.f.y).toBeCloseTo(r.f.y); expect(i.mundo.cam).toBeCloseTo(r.cam);
  });
  it('a câmera nunca dá um salto na chegada', () => {
    const i = new Introducao(); while (i.quadro < FRASES.length) i.passo(DT);
    let antes = i.mundo.cam; while (!i.fim) { i.passo(DT); expect(Math.abs(i.mundo.cam - antes)).toBeLessThan(3); antes = i.mundo.cam; }
  });
  it('avançar passa quadro a quadro', () => {
    const i = new Introducao(); let n = 0; while (!i.fim && n < 20) { for (let j = 0; j < 20; j++) i.passo(DT); i.avanca(); n++; } expect(n).toBe(FRASES.length + 1);
  });
});
