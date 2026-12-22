import { describe, expect, it } from 'vitest';
import { colhe } from './colhe';
import { Arena } from './arena';
import { SINEIRA, FAROLEIRO } from './regras';
import type { Entrada } from './mundo';
import { novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Arena, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const aperta = (m: Arena, e: Partial<Entrada>) => m.passo({ ...N, ...e }, DT);
function cena(dx = 60) { const m = new Arena(); m.s.x = 160; m.s.y = 130; m.s.pausa = 99; m.f.x = 160 - dx; m.f.y = 130; return m; }

describe('Sineira', () => {
  it('na metade da vida o sino sangra: avisa uma vez, com som e mensagem', () => {
    const m = cena(150); roda(m, 0.1); expect(m.eventos.some(q => q.som === 'profana')).toBe(false);
    m.s.vida = SINEIRA.vida / 2 - 1; m.eventos.length = 0; roda(m, 0.1);
    expect(m.eventos.filter(q => q.som === 'profana')).toHaveLength(1); expect(m.msg).toMatch(/sangra/);
    m.eventos.length = 0; roda(m, 0.5); expect(m.eventos.some(q => q.som === 'profana')).toBe(false);
  });
  it('ouve passos, mas não o passo leve', () => {
    const a = cena(); roda(a, 0.2, { x: 0, y: 1, devagar: true }); expect(a.ouvido.idade).toBeGreaterThan(50);
    const b = cena(); roda(b, 0.2, { x: 0, y: 1 }); expect(b.ouvido.idade).toBeLessThan(0.1);
  });
  it('sem feltro ouve o passo de longe; com feltro, não', () => {
    const passo = (botas: 'couro' | 'feltro') => { const m = cena(150); m.equipa([], { ...novaMochila(), botas }); roda(m, 0.3, { x: 0, y: 1 }); return m.ouvido.idade; };
    expect(passo('couro')).toBeLessThan(0.3); expect(passo('feltro')).toBeGreaterThan(50);
  });
  it('sino a atrai e a deixa tonta', () => {
    const m = new Arena(); m.s.x = 180; m.s.pausa = 0; m.f.x = 70; m.f.y = 126; m.f.lado = -1;
    aperta(m, { atacar: true }); roda(m, 0.35); expect(m.ouvido.isca).toBeGreaterThan(0);
    for (let i = 0; i < 60 / DT && m.s.estado !== 'atordoada' && i < 240; i++) m.passo({ x: 1, y: 1 }, DT);
    expect(m.s.estado).toBe('atordoada'); expect(Math.abs(m.s.x - 42)).toBeLessThan(34);
  });
  it('varrida acerta quem fica e erra quem esquiva', () => {
    const prep = () => { const m = cena(60); Object.assign(m.s, { estado: 'varrida', t: 0, lado: -1, raioVarrida: 60 }); return m; };
    const a = prep(); roda(a, 0.6); expect(a.f.chama).toBeLessThan(100);
    const b = prep(); roda(b, SINEIRA.varrida.ativo / 2 - 0.14); aperta(b, { esquivar: true, y: 1 }); roda(b, 0.4); expect(b.f.chama).toBe(100);
  });
  it('eco revela quem está em silêncio sem ferir', () => {
    const m = cena(80); m.ondasSom.push({ x: 160, y: 130, r: 26, vel: 150, dano: 0, max: 330, passou: false }); roda(m, 0.6);
    expect(m.f.chama).toBe(100); expect(m.ouvido.x).toBeCloseTo(80, 0);
  });
  it('corrente puxa você até ela, porque ela é pesada', () => {
    const m = cena(84); Object.assign(m.s, { estado: 'atordoada', t: -9 }); m.f.forma = 1; aperta(m, { atacar: true }); roda(m, 0.75);
    expect(m.s.x).toBe(160); expect(m.s.vida).toBeLessThan(SINEIRA.vida); expect(160 - m.f.x).toBeLessThan(50);
  });
  it('hélice atravessa para o outro lado', () => {
    const m = cena(40); m.f.arma = 'gancho'; m.f.forma = 1; aperta(m, { atacar: true }); roda(m, 0.75);
    expect(m.f.x).toBeGreaterThan(160); expect(m.f.lado).toBe(-1);
  });
  it('morre, e a luta acaba', () => {
    const m = cena(40); m.s.vida = 1; aperta(m, { atacar: true }); roda(m, 0.4); expect(m.s.estado).toBe('morta'); expect(m.chefeCaiu).toBe(true); expect(m.venceu).toBe(false); colhe(m); expect(m.venceu).toBe(true);
  });
  it('um jogador razoável vence, e um parado perde', () => {
    // robô: anda até ela, bate com fôlego, esquiva quando o golpe chega
    const joga = (m: Arena) => {
      let s = 0;
      for (; s < 300 && !m.chefeCaiu && m.f.estado !== 'morto'; s += DT) {
        const { f } = m, q = m.s, dx = q.x - f.x, e: Entrada = { x: 0, y: 0 };
        const b = m.badalo, perigo = (q.estado === 'varrida' && Math.hypot(f.x - b.x, (f.y - b.y) * 1.8) < 34)
          || (q.estado === 'salto' && q.t > SINEIRA.salto.ar - 0.12) || m.ondasSom.some(o => o.dano && !o.passou && Math.abs(Math.hypot(f.x - o.x, (f.y - o.y) * 1.8) - o.r - 10) < 8);
        if (perigo && f.estado !== 'esquiva') { e.esquivar = true; e.x = -Math.sign(dx); }
        else if (f.chama < 45 && f.frascos && q.estado === 'volta') e.querosene = true;
        else if (Math.abs(dx) > 52 || Math.abs(q.y - f.y) > 10) { e.x = Math.abs(dx) > 48 ? Math.sign(dx) : 0; e.y = Math.sign(q.y - f.y); }
        else if (f.folego > 45 && !q.estado.startsWith('prepara')) { e.atacar = true; e.x = Math.sign(dx); }
        m.passo(e, DT);
      }
      return s;
    };
    const m = new Arena(), s = joga(m);
    console.log(`robô: ${m.venceu ? 'venceu' : 'perdeu'} em ${s.toFixed(0)}s, chama ${m.f.chama.toFixed(0)}/${FAROLEIRO.chama}, frascos ${m.f.frascos}, Sineira ${m.s.vida.toFixed(0)}`);
    colhe(m); expect(m.venceu).toBe(true); expect(s).toBeGreaterThan(40);
    const p = new Arena(); roda(p, 90); expect(p.f.estado).toBe('morto');
  });
});
