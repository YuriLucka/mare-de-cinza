import { describe, expect, it } from 'vitest';
import { colhe } from './colhe';
import { Salina } from './salina';
import { VIUVA as R } from './regras';
import type { Entrada } from './mundo';
import { novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Salina, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const aperta = (m: Salina, e: Partial<Entrada>) => m.passo({ ...N, ...e }, DT);
// vento: 0 sopra para a direita, do faroleiro para ela
function cena(vento: number, dx = 90) {
  const m = new Salina(); m.estatuas = []; Object.assign(m, { vento, ventoAlvo: vento, trocaVento: 99 });
  Object.assign(m.v, { x: 210, y: 130, pausa: 99 }); Object.assign(m.f, { x: 210 - dx, y: 130, lado: 1 }); return m;
}

describe('Viúva do Sal', () => {
  it('fareja o óleo de peixe de longe; o de âmbar, não', () => {
    const oleo = (o: 'peixe' | 'ambar') => { const m = cena(0, 200); m.equipa([], { ...novaMochila(), oleo: o }); roda(m, 5); return m.sentido.idade; };
    expect(oleo('peixe')).toBeLessThan(1); expect(oleo('ambar')).toBeGreaterThan(5);
  });
  it('só sente a fumaça que o vento leva até ela', () => {
    const a = cena(0); roda(a, 2.5); expect(a.sentido.idade).toBeLessThan(0.5);
    const b = cena(Math.PI); roda(b, 2.5); expect(b.sentido.idade).toBeGreaterThan(5);
  });
  it('estátua no caminho segura a fumaça', () => { const m = cena(0); m.estatuas = [{ x: 150, y: 130, t: 9 }]; roda(m, 2.5); expect(m.sentido.idade).toBeGreaterThan(5); });
  it('querosene denuncia mesmo contra o vento', () => { const m = cena(Math.PI); m.f.chama = 40; aperta(m, { querosene: true }); roda(m, 1); expect(m.sentido.idade).toBeLessThan(1); });
  it('braseiro aceso atrai e racha o sal', () => {
    const m = cena(Math.PI); m.braseiros = [{ x: 130, y: 112, aceso: 0, recarga: 0 }]; Object.assign(m.f, { x: 95, y: 112 }); aperta(m, { atacar: true }); roda(m, 0.3); expect(m.braseiros[0].aceso).toBeGreaterThan(0);
    let rachou = false; for (let i = 0; i < 6 / DT && !rachou; i++) { m.passo(N, DT); rachou = m.v.estado === 'rachada'; } expect(rachou).toBe(true);
  });
  it('cristais ferem em linha, e a estátua protege', () => {
    const tiro = (abrigo: boolean) => { const m = cena(Math.PI); if (abrigo) m.estatuas = [{ x: 150, y: 130, t: 9 }]; Object.assign(m.sentido, { x: 120, y: 130, idade: 0 }); Object.assign(m.v, { estado: 'preparaCristais', t: R.cristais.prepara - 0.05 }); roda(m, 1.1); return m; };
    expect(tiro(false).f.chama).toBe(100 - R.cristais.dano); const m = tiro(true); expect(m.f.chama).toBe(100); expect(m.estatuas).toHaveLength(0);
  });
  it('abraço deixa lento por um tempo', () => {
    const anda = (salgado: number) => { const m = cena(Math.PI); m.salgado = salgado; roda(m, 0.5, { x: -1, y: 0 }); return 120 - m.f.x; };
    expect(anda(3)).toBeLessThan(anda(0) * 0.7);
    const m = cena(Math.PI, 60); Object.assign(m.sentido, { x: 150, y: 130, idade: 0 }); Object.assign(m.v, { estado: 'abraco', t: 0 }); roda(m, 0.4); expect(m.salgado).toBeGreaterThan(0);
  });
  it('na metade da vida o vestido cai, e ela sai de uma estátua', () => {
    const m = cena(Math.PI, 36); m.v.vida = R.vida / 2 + 1; aperta(m, { atacar: true }); roda(m, 0.4); expect(m.v.estado).toBe('desmorona'); roda(m, R.desmorona); expect(m.fase2).toBe(true);
    m.estatuas = [{ x: 60, y: 110, t: 9 }]; Object.assign(m.v, { estado: 'preparaSome', t: 0.49 }); roda(m, R.some.dura + 0.1); expect(m.v.x).toBeCloseTo(60, 0); expect(m.estatuas).toHaveLength(0);
  });
  it('sem estátua ela cai desnorteada', () => { const m = cena(Math.PI); m.fase2 = true; Object.assign(m.v, { estado: 'some', t: R.some.dura - 0.02 }); roda(m, 0.1); expect(m.v.estado).toBe('rachada'); });
  it('quem se esconde demais perde o vento', () => { const m = cena(Math.PI); roda(m, R.paciencia + 1.5); expect(Math.cos(m.vento)).toBeGreaterThan(0.5); });
  it('dá para vencer, e parado se perde', () => {
    const joga = (m: Salina) => {
      let s = 0;
      for (; s < 300 && !m.chefeCaiu && m.f.estado !== 'morto'; s += DT) {
        const { f, v } = m, dx = v.x - f.x, e: Entrada = { x: 0, y: 0 }, d = (x: number, y: number) => Math.hypot(f.x - x, (f.y - y) * 1.8), raiva = m.fase2 ? 0.82 : 1;
        const cauda = v.estado === 'preparaCauda' && v.t > R.cauda.prepara * raiva - 0.1 && d(v.x, v.y) < m.alcanceCauda + 6;
        const ponta = m.cristais.some(q => !q.brotou && q.t > -0.1 && d(q.x, q.y) < q.raio + 4), abraco = v.estado === 'preparaAbraco' && v.t > R.abraco.prepara - 0.02;
        const sai = v.estado === 'some' && m.saida && v.t > R.some.dura - 0.1 && d(m.saida.x, m.saida.y) < R.some.raio + 4;
        if (cauda || ponta || abraco || sai) { e.esquivar = true; e.y = f.y > 128 ? -1 : 1; e.x = cauda ? -Math.sign(dx) : 0; }
        else if (f.chama < 45 && f.frascos && v.estado === 'volta') e.querosene = true;
        else if (v.estado === 'desmorona' || v.estado === 'some') e.x = -Math.sign(dx);
        else if (Math.abs(dx) > 48 || Math.abs(v.y - f.y) > 10) { e.x = Math.abs(dx) > 44 ? Math.sign(dx) : 0; e.y = Math.sign(v.y - f.y); }
        else if (f.folego > 45 && v.estado !== 'preparaCauda') { e.atacar = true; e.x = Math.sign(dx); }
        m.passo(e, DT);
      }
      return s;
    };
    const m = new Salina(), s = joga(m);
    console.log(`robô: ${m.venceu ? 'venceu' : 'perdeu'} em ${s.toFixed(0)}s, chama ${m.f.chama.toFixed(0)}, frascos ${m.f.frascos}, Viúva ${m.v.vida.toFixed(0)}`);
    colhe(m); expect(m.venceu).toBe(true); expect(s).toBeGreaterThan(40);
    const p = new Salina(); roda(p, 120); expect(p.f.estado).toBe('morto');
  });
});
