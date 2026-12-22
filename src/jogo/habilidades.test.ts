import { describe, expect, it } from 'vitest';
import { Arena } from './arena';
import { CemiterioDeNavios } from './naufragador';
import { Cisterna } from './aguadeiro';
import { Salina } from './salina';
import { FimDoMundo } from './cthulhu';
import { HABILIDADE as H, SINEIRA } from './regras';
import type { Mundo } from './mundo';

const roda = (m: Mundo, s: number) => { for (let i = 0; i < Math.round(s * 60); i++) m.passo({ x: 0, y: 0 }, 1 / 60); };
const tipos = (m: Mundo) => m.perigos.map(q => q.tipo);

describe('habilidades novas da segunda fase', () => {
  it('Sineira: o olhar do vitral risca a linha onde o faroleiro está', () => {
    const a = new Arena(); roda(a, H.olhar.cada + 0.1); expect(tipos(a)).not.toContain('faixa');
    const m = new Arena(); m.s.vida = SINEIRA.vida / 2 - 1; m.f.y = 140; roda(m, H.olhar.cada + 0.1);
    const q = m.perigos.find(p => p.tipo === 'faixa'); expect(q).toBeTruthy(); expect(Math.abs(q!.y - 140)).toBeLessThan(4);
  });
  it('Naufragador: os afogados marcam os pés do faroleiro', () => {
    const a = new CemiterioDeNavios(); roda(a, H.maos.cada + 0.1); expect(tipos(a)).not.toContain('agarra');
    const m = new CemiterioDeNavios(); m.fase2 = true; roda(m, H.maos.cada + 0.1); expect(tipos(m)).toContain('agarra');
  });
  it('Aguadeiro: o ralo mais perto puxa', () => {
    const m = new Cisterna(); m.fase2 = true; m.a.x = 60; m.a.y = 150; m.f.x = 205; m.f.y = 120; roda(m, H.ralo.cada + 0.5);
    const q = m.perigos.find(p => p.tipo === 'puxa'); expect(q).toMatchObject({ x: 220, y: 116 });
  });
  it('Viúva: as estátuas andam quando você dá as costas, e o toque deixa lento', () => {
    const m = new Salina(); m.fase2 = true; m.v.pausa = 99; Object.assign(m.f, { x: 160, y: 140, lado: 1 }); m.estatuas = [{ x: 100, y: 140, t: 9 }, { x: 230, y: 140, t: 9 }];
    m.passo({ x: 0, y: 0 }, 1 / 60); m.f.lado = 1; for (let i = 0; i < 60; i++) { m.f.lado = 1; m.passo({ x: 0, y: 0 }, 1 / 60); }
    expect(m.estatuas[0].x).toBeGreaterThan(105); expect(m.estatuas[1].x).toBe(230);
    m.estatuas[0].x = m.f.x - H.estatuas.toque + 2; m.passo({ x: 0, y: 0 }, 1 / 60); expect(m.lento).toBeGreaterThan(0);
  });
  it('Cthulhu: o olho na poça marca onde o tentáculo vai sair', () => {
    const m = new FimDoMundo(); m.fase = 2; roda(m, H.olho.cada + 0.1); expect(tipos(m)).toContain('fere');
  });
});
