import { describe, expect, it } from 'vitest';
import { colhe } from './colhe';
import { CemiterioDeNavios } from './naufragador';
import { NAUFRAGADOR as R } from './regras';
import type { Entrada } from './mundo';
import { novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: CemiterioDeNavios, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const aperta = (m: CemiterioDeNavios, e: Partial<Entrada>) => m.passo({ ...N, ...e }, DT);
function cena(dx = 90) { const m = new CemiterioDeNavios(); Object.assign(m.n, { x: 180, y: 130, pausa: 99, mira: Math.PI }); Object.assign(m.f, { x: 180 - dx, y: 130 }); m.visto = { x: m.f.x, y: 130 }; return m; }

describe('Naufragador', () => {
  it('vê a lanterna acesa no facho, não a abafada', () => {
    const a = cena(); roda(a, 0.3); expect(a.n.foco).toBeGreaterThan(0.2);
    const b = cena(); roda(b, 0.3, { ...N, devagar: true }); expect(b.n.foco).toBe(0);
  });
  it('a lanterna cega só aparece no facho de perto', () => {
    const luz = (lanterna: 'latao' | 'cega') => { const m = cena(150); m.equipa([], { ...novaMochila(), lanterna }); return m.iluminado; };
    expect(luz('latao')).toBe(true); expect(luz('cega')).toBe(false);
  });
  it('atacar descobre a lanterna', () => { const m = cena(); m.passo({ ...N, devagar: true, atacar: true }, DT); aperta(m, { devagar: true }); expect(m.abafada).toBe(false); });
  it('clarão queima quem fica e erra quem esquiva para o lado', () => {
    const prep = () => { const m = cena(); Object.assign(m.n, { estado: 'preparaClarao', t: R.clarao.prepara - 0.05 }); return m; };
    const a = prep(); roda(a, 0.4); expect(a.f.chama).toBe(100 - R.clarao.dano);
    const b = prep(); aperta(b, { esquivar: true, y: 1 }); roda(b, 0.7); expect(b.f.chama).toBe(100);
  });
  it('lente descoberta devolve o clarão e cega', () => {
    const m = cena(); Object.assign(m.lentes[0], { x: 60, y: 130, aberta: 5 }); Object.assign(m.n, { estado: 'clarao', t: 0 }); roda(m, 0.1); expect(m.n.estado).toBe('cego');
  });
  it('lente coberta não faz nada', () => {
    const m = cena(); Object.assign(m.lentes[0], { x: 60, y: 130 }); Object.assign(m.n, { estado: 'clarao', t: 0 }); roda(m, 0.1); expect(m.n.estado).toBe('clarao');
  });
  it('golpear a lente a descobre', () => { const m = cena(); Object.assign(m.f, { x: 70, y: 114, lado: -1 }); aperta(m, { atacar: true }); roda(m, 0.3); expect(m.lentes[0].aberta).toBeGreaterThan(0); });
  it('fogo segue a luz e perde quem a abafa', () => {
    const fogo = (e: Entrada) => { const m = cena(); m.n.estado = 'cego'; m.n.t = -9; m.fogos = [{ x: 150, y: 112, vx: 0, vy: 0, vida: 6 }]; roda(m, 2.5, e); return m.f.chama; };
    expect(fogo(N)).toBe(100 - R.fogos.dano); expect(fogo({ ...N, devagar: true })).toBe(100);
  });
  it('garra pega quem fica perto e erra quem esquiva para longe', () => {
    const prep = () => { const m = cena(36); Object.assign(m.n, { estado: 'preparaGarra', t: R.garra.prepara - 0.06, lado: -1 }); return m; };
    const a = prep(); roda(a, 0.3); expect(a.f.chama).toBe(100 - R.garra.dano);
    const b = prep(); aperta(b, { esquivar: true, x: -1 }); roda(b, 0.5); expect(b.f.chama).toBe(100);
  });
  it('na metade da vida a luz falsa quebra, uma vez só', () => {
    const m = cena(40); m.f.lado = 1; m.n.vida = R.vida / 2 + 1; aperta(m, { atacar: true }); roda(m, 0.4); expect(m.n.estado).toBe('quebra'); roda(m, R.quebra); expect(m.fase2).toBe(true); expect(m.n.estado).not.toBe('quebra');
  });
  it('no escuro segue a lanterna acesa e perde a abafada', () => {
    const foco = (devagar: boolean) => { const m = cena(120); m.fase2 = true; m.n.mira = 0; roda(m, 0.3, { ...N, devagar }); return m.n.foco; };
    expect(foco(false)).toBeGreaterThan(0.2); expect(foco(true)).toBe(0);
  });
  it('no escuro a lente descoberta atrai e cega', () => {
    const m = cena(120); m.fase2 = true; Object.assign(m.lentes[1], { x: 250, y: 130, aberta: 7 }); roda(m, 2, { ...N, devagar: true }); expect(m.n.estado).toBe('cego');
  });
  it('dá para vencer, e parado se perde', () => {
    const joga = (m: CemiterioDeNavios) => {
      let s = 0;
      for (; s < 300 && !m.chefeCaiu && m.f.estado !== 'morto'; s += DT) {
        const { f, n } = m, dx = n.x - f.x, e: Entrada = { x: 0, y: 0 };
        const estaca = m.estacas.some(q => !q.caiu && q.t > R.estaca.cai - 0.12 && Math.hypot(q.x - f.x, (q.y - f.y) * 1.8) < 22);
        const raio = n.estado === 'preparaClarao' && n.t > R.clarao.prepara - 0.08 && m.iluminado;
        const fogo = m.fogos.find(q => Math.abs(q.x - f.x) < 40 && Math.abs(q.y - f.y) < 14);
        const garra = n.estado === 'preparaGarra' && n.t > R.garra.prepara * (m.fase2 ? 0.82 : 1) - 0.1 && Math.abs(dx) < 70, bote = n.estado === 'preparaBote' && n.t > R.bote.prepara - 0.02;
        if (garra) { e.esquivar = true; e.x = -Math.sign(dx); }
        else if (bote) { e.esquivar = true; e.y = f.y > 130 ? -1 : 1; }
        else if (n.estado === 'quebra') e.x = -Math.sign(dx);
        else if (estaca || raio) { e.esquivar = true; e.y = f.y > 130 ? -1 : 1; e.x = estaca ? Math.sign(dx) : 0; }
        else if (fogo && f.folego > 10) { e.atacar = true; e.x = Math.sign(fogo.x - f.x); }
        else if (f.chama < 45 && f.frascos && n.estado === 'volta') e.querosene = true;
        else if (Math.abs(dx) > 48 || Math.abs(n.y - f.y) > 10) { e.x = Math.abs(dx) > 44 ? Math.sign(dx) : 0; e.y = Math.sign(n.y - f.y); }
        else if (f.folego > 45 && n.estado !== 'preparaClarao' && n.estado !== 'preparaGarra') { e.atacar = true; e.x = Math.sign(dx); }
        m.passo(e, DT);
      }
      return s;
    };
    const m = new CemiterioDeNavios(), s = joga(m);
    console.log(`robô: ${m.venceu ? 'venceu' : 'perdeu'} em ${s.toFixed(0)}s, chama ${m.f.chama.toFixed(0)}, frascos ${m.f.frascos}, Naufragador ${m.n.vida.toFixed(0)}`);
    colhe(m); expect(m.venceu).toBe(true); expect(s).toBeGreaterThan(40);
    const p = new CemiterioDeNavios(); roda(p, 90); expect(p.f.estado).toBe('morto');
  });
});
