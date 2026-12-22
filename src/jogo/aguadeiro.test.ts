import { describe, expect, it } from 'vitest';
import { colhe } from './colhe';
import { Cisterna } from './aguadeiro';
import { AGUADEIRO as R } from './regras';
import type { Entrada } from './mundo';
import { novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Cisterna, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const aperta = (m: Cisterna, e: Partial<Entrada>) => m.passo({ ...N, ...e }, DT);
// água aberta, com o chefe parado a 100 de distância
function cena(x = 110, y = 138) { const m = new Cisterna(); Object.assign(m.a, { x: 210, y: 138, pausa: 99 }); Object.assign(m.f, { x, y }); return m; }

describe('Aguadeiro', () => {
  it('botas de chumbo não fazem a água tremer longe', () => {
    const pe = (botas: 'couro' | 'chumbo') => { const m = cena(80); m.equipa([], { ...novaMochila(), botas }); roda(m, 0.3, { ...N, x: 1 }); return m.sentido.idade; };
    expect(pe('couro')).toBeLessThan(0.4); expect(pe('chumbo')).toBeGreaterThan(5);
  });
  it('sente passos na água, não em pedra seca nem quem está parado', () => {
    const a = cena(); roda(a, 0.3, { ...N, x: -1 }); expect(a.sentido.idade).toBeLessThan(0.4);
    const b = cena(64, 146); roda(b, 0.3, { ...N, x: -1 }); expect(b.sentido.idade).toBeGreaterThan(5);
    const c = cena(); roda(c, 0.3); expect(c.sentido.idade).toBeGreaterThan(5);
  });
  it('passo leve só é sentido de perto', () => { const m = cena(); roda(m, 0.3, { ...N, x: -1, devagar: true }); expect(m.sentido.idade).toBeGreaterThan(5); });
  it('corrente que erra vira isca longe de você', () => {
    const m = cena(40, 120); m.f.forma = 1; aperta(m, { atacar: true, x: 1 }); roda(m, 0.5);
    expect(m.sentido.x).toBeGreaterThan(m.f.x + 60); expect(m.sentido.trava).toBeGreaterThan(0);
  });
  it('ralo aberto atrai e prende', () => {
    const m = cena(70, 116); m.a.pausa = 0; m.f.lado = 1; aperta(m, { atacar: true }); roda(m, 0.3); expect(m.ralos[0].aberto).toBeGreaterThan(0);
    let preso = false; for (let i = 0; i < 6 / DT && !preso; i++) { m.passo(N, DT); preso = m.a.estado === 'preso'; } expect(preso).toBe(true);
  });
  it('a onda só machuca quem está molhado', () => {
    const onda = (x: number, y: number) => { const m = cena(x, y); m.ondasAgua = [{ x: x + 40, y, r: 12, max: 80, dano: 12, acertou: false }]; roda(m, 0.8); return m.f.chama; };
    expect(onda(110, 138)).toBe(88); expect(onda(64, 146)).toBe(100);
  });
  it('esquivar da pancada na hora certa também livra da onda', () => {
    const m = cena(110, 138); Object.assign(m.a, { x: 150, estado: 'preparaCanga', t: R.canga.prepara - 0.08 }); m.impacto = { x: 110, y: 138 };
    aperta(m, { esquivar: true, x: -1 }); roda(m, 1.2); expect(m.f.chama).toBe(100);
  });
  it('furar barris encolhe as pedras, e na metade da vida tudo alaga', () => {
    const m = cena(), r = m.raioDa(m.ilhas[0]);
    const fere = (vida: number) => { Object.assign(m.f, { x: m.a.x - 34, y: m.a.y, lado: 1, estado: 'livre', folego: 100 }); m.a.vida = vida; aperta(m, { atacar: true }); roda(m, 0.5); };
    fere(R.vida * 0.8); expect(m.raioDa(m.ilhas[0])).toBeLessThan(r); expect(m.fase2).toBe(false);
    fere(R.vida * 0.5); roda(m, R.estoura + 0.3); expect(m.fase2).toBe(true); expect(m.raioDa(m.ilhas[0])).toBe(0); expect(m.ilhas.filter(i => i.destroco)).toHaveLength(3);
  });
  it('barril golpeado volta nele; o que passa machuca', () => {
    const rola = (bate: boolean) => { const m = cena(); m.f.lado = 1; m.barris = [{ x: 160, y: 138, vx: -R.barril.vel, vy: 0, devolvido: false, vida: 4 }]; if (bate) aperta(m, { atacar: true }); roda(m, 1.2); return m; };
    expect(rola(true).a.vida).toBe(R.vida - R.barril.danoNele); expect(rola(false).f.chama).toBe(100 - R.barril.dano);
  });
  it('jato abafa a lanterna', () => { const m = cena(); Object.assign(m.a, { estado: 'jato', t: 0, mira: Math.PI }); roda(m, 0.2); expect(m.apagada).toBeGreaterThan(0); expect(m.f.chama).toBe(100 - R.jato.dano); });
  it('esperar na pedra não é saída: ele a alaga', () => { const m = new Cisterna(); let alagou = false; for (let i = 0; i < 12 / DT && !alagou; i++) { m.passo(N, DT); alagou = m.ilhas[0].alagada > 0; } expect(alagou).toBe(true); });
  it('dá para vencer, e parado se perde', () => {
    const joga = (m: Cisterna) => {
      let s = 0;
      for (; s < 300 && !m.chefeCaiu && m.f.estado !== 'morto'; s += DT) {
        const { f, a } = m, dx = a.x - f.x, e: Entrada = { x: 0, y: 0 }, d = (x: number, y: number) => Math.hypot(f.x - x, (f.y - y) * 1.8), raiva = m.fase2 ? 0.8 : 1;
        const canga = a.estado === 'preparaCanga' && a.t > R.canga.prepara * raiva - 0.1 && d(m.impacto.x, m.impacto.y) < R.canga.raio + 4;
        const onda = m.molhado(f.x, f.y) && m.ondasAgua.some(q => !q.acertou && d(q.x, q.y) - q.r > 0 && d(q.x, q.y) - q.r < 14);
        const reto = (a.estado === 'preparaJato' && a.t > R.jato.prepara - 0.06) || (a.estado === 'preparaInvestida' && a.t > R.investida.prepara - 0.02);
        const barril = m.barris.find(q => !q.devolvido && Math.abs(q.x - f.x) < 48 && Math.abs(q.y - f.y) < 14);
        if (canga || onda || reto) { e.esquivar = true; e.y = f.y > 128 ? -1 : 1; e.x = canga ? -Math.sign(dx) : 0; }
        else if (barril) { e.atacar = true; e.x = Math.sign(barril.x - f.x); }
        else if (f.chama < 45 && f.frascos && a.estado === 'volta') e.querosene = true;
        else if (a.estado === 'estoura') e.x = -Math.sign(dx);
        else if (Math.abs(dx) > 48 || Math.abs(a.y - f.y) > 10) { e.x = Math.abs(dx) > 44 ? Math.sign(dx) : 0; e.y = Math.sign(a.y - f.y); }
        else if (f.folego > 45 && a.estado !== 'preparaCanga') { e.atacar = true; e.x = Math.sign(dx); }
        m.passo(e, DT);
      }
      return s;
    };
    const m = new Cisterna(), s = joga(m);
    console.log(`robô: ${m.venceu ? 'venceu' : 'perdeu'} em ${s.toFixed(0)}s, chama ${m.f.chama.toFixed(0)}, frascos ${m.f.frascos}, Aguadeiro ${m.a.vida.toFixed(0)}`);
    colhe(m); expect(m.venceu).toBe(true); expect(s).toBeGreaterThan(40);
    const p = new Cisterna(); roda(p, 120); expect(p.f.estado).toBe('morto');
  });
});
