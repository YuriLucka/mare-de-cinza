import { describe, expect, it } from 'vitest';
import { colhe } from './colhe';
import { FimDoMundo, FACE, OLHOS, type Tentaculo } from './cthulhu';
import { CTHULHU as R } from './regras';
import type { Entrada, Lado } from './mundo';
import { novaMochila } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: FimDoMundo, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const quieto = () => { const m = new FimDoMundo(); m.c.pausa = 999; return m; };
const tent = (x: number, y: number, o: Partial<Tentaculo> = {}): Tentaculo => ({ x, y, lado: 0 as Lado, vida: R.tentaculo.vida, impacto: 0, flash: 0, raio: 9, pesado: true, estado: 'preso', t: 0, mira: 0, golpes: 0, fase: 0, ...o });

describe('Cthulhu', () => {
  it('a lente de farol devolve parte do olhar', () => {
    const olha = (lanterna: 'latao' | 'lente') => { const m = quieto(); m.equipa([], { ...novaMochila(), lanterna }); m.c.estado = 'olhar'; m.c.t = R.olhar.prepara; m.rumoOlhar = 1; Object.assign(m.f, { x: OLHOS.x, y: 140 }); roda(m, R.olhar.dura); return m.loucura; };
    const a = olha('latao'), b = olha('lente'); expect(a).toBeGreaterThan(0.2); expect(b).toBeLessThanOrEqual(a * 0.6);
  });
  it('o tentáculo bate na linha marcada, e só nela', () => {
    const cena = (dy: number) => { const m = quieto(); Object.assign(m.f, { x: 150, y: 130 + dy }); m.tentaculos = [tent(100, 130, { estado: 'prepara', t: R.tentaculo.prepara - 0.02 })]; roda(m, 0.1); return m.f.chama; };
    expect(cena(0)).toBe(100 - R.tentaculo.dano); expect(cena(14)).toBe(100);
  });
  it('três tentáculos cortados derrubam a cabeça', () => {
    const m = quieto();
    for (let i = 0; i < 3; i++) { Object.assign(m.f, { x: 100, y: 140, lado: 1, estado: 'livre' }); m.tentaculos = [tent(135, 140, { vida: 1 })]; m.passo({ ...N, atacar: true }, DT); roda(m, 0.7); }
    expect(m.c.estado).toBe('tomba'); const antes = m.c.vida; Object.assign(m.f, { x: FACE.x - 42, y: FACE.y, lado: 1, estado: 'livre' }); m.passo({ ...N, atacar: true }, DT); roda(m, 0.3); expect(m.c.vida).toBeLessThan(antes);
  });
  it('só o eco verdadeiro fere', () => {
    const cena = (real: boolean) => { const m = quieto(); m.f.y = 130; m.ecos = [{ x: 22, y: 130, rumo: 1, t: -0.1, real, qual: 0, passou: false }]; roda(m, 2.5); expect(m.ecos).toHaveLength(0); return m.f.chama; };
    expect(cena(true)).toBe(100 - R.eco.dano); expect(cena(false)).toBe(100);
  });
  it('ficar sob o olhar enlouquece, fora dele passa', () => {
    const m = quieto(); m.c.estado = 'olhar'; m.c.t = R.olhar.prepara; m.rumoOlhar = 1; Object.assign(m.f, { x: OLHOS.x, y: 140 }); roda(m, R.olhar.dura); expect(m.loucura).toBeGreaterThan(0.2); roda(m, 12); expect(m.loucura).toBe(0);
  });
  it('a maré poupa a passagem, e o farol varre uma faixa', () => {
    const mar = (y: number) => { const m = quieto(); m.f.y = y; m.ondasMar = [{ x: -8, vao: 120, rumo: 1, t: -0.1, passou: false }]; roda(m, 3.2); return m.f.chama; };
    expect(mar(120)).toBe(100); expect(mar(150)).toBe(100 - R.mar.dano);
    const clava = (y: number) => { const m = quieto(); m.f.y = y; m.clava = { y: 125, rumo: 1, t: 0, acertou: false }; roda(m, 2.5); expect(m.clava).toBeNull(); return m.f.chama; };
    expect(clava(125)).toBe(100 - R.clava.dano); expect(clava(125 + R.clava.faixa + 2)).toBe(100);
  });
  it('só a chama lançada acaba com ele', () => {
    const m = quieto(); m.fase = 3; m.c.vida = 1; m.c.estado = 'tomba'; Object.assign(m.f, { x: FACE.x - 42, y: FACE.y, lado: 1 }); m.passo({ ...N, atacar: true }, DT); roda(m, 0.4);
    expect(m.c.estado).toBe('agonia'); roda(m, 10); expect(m.venceu).toBe(false);
    m.passo({ ...N, querosene: true }, DT); roda(m, R.lance + 0.1); expect(m.chefeCaiu).toBe(true); colhe(m); expect(m.venceu).toBe(true); expect(m.f.estado).not.toBe('morto'); expect(m.f.frascos).toBe(5);
  });
  it('dá para vencer, e parado se perde', () => {
    const m = new FimDoMundo(); let s = 0;
    for (; s < 400 && !m.chefeCaiu && m.f.estado !== 'morto'; s += DT) {
      const { f, c } = m, e: Entrada = { x: 0, y: 0 }, d = (x: number, y: number) => Math.hypot(f.x - x, (f.y - y) * 1.8);
      const ataca = (x: number, y: number, longe: number) => { const dx = x - f.x; if (Math.abs(dx) > longe || Math.abs(y - f.y) > 8) { e.x = Math.abs(dx) > longe - 4 ? Math.sign(dx) : 0; e.y = Math.abs(y - f.y) > 4 ? Math.sign(y - f.y) : 0; } else if (Math.abs(dx) < 12) e.x = x < 160 ? 1 : -1; else if (f.folego > 40) { e.atacar = true; e.x = Math.sign(dx); } };
      const linha = m.tentaculos.find(q => { if (q.estado !== 'prepara' || q.t < R.tentaculo.prepara - 0.07) return false; const C = Math.cos(q.mira), S = Math.sin(q.mira), X = f.x - q.x, Y = (f.y - q.y) * 1.8; return X * C + Y * S < R.tentaculo.alcance + 4 && Math.abs(Y * C - X * S) < R.tentaculo.largura + 3; });
      const brota = m.tentaculos.find(q => q.estado === 'avisa' && d(q.x, q.y) < R.tentaculo.raio + 5), garra = m.garras.find(q => q.estado === 'cai' && d(q.x, q.y) < R.garra.raio + 8), onda = m.ondasMar.filter(q => !q.passou && q.t > -R.mar.aviso).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
      const eco = m.ecos.find(q => q.real && !q.passou), k = m.clava && !m.clava.acertou && m.clava, olho = c.estado === 'olhar', angulo = Math.atan2((f.y - OLHOS.y) * 1.8, f.x - OLHOS.x);
      const vivo = m.tentaculos.filter(q => !['avisa', 'some', 'cortado'].includes(q.estado)).sort((a, b) => d(a.x, a.y) - d(b.x, b.y))[0], pousada = m.garras.find(q => q.estado === 'pousada');
      const passa = (onda && Math.abs(onda.x - f.x) < 14 && Math.abs(f.y - onda.vao) > R.mar.vao) || (eco && Math.abs(eco.x - f.x) < 22 && Math.abs(eco.y - f.y) < R.eco.faixa) || (olho && c.t > R.olhar.prepara && Math.abs(angulo - m.olhar) < R.olhar.abre + 0.03);
      if (c.estado === 'agonia') e.querosene = true;
      else if (linha || garra || passa) { e.esquivar = true; e.y = f.y > 128 ? -1 : 1; e.x = garra ? (f.x < garra.x ? -1 : 1) : olho ? (m.rumoOlhar === 1 ? -1 : 1) : 0; }
      else if (onda) e.y = Math.sign(onda.vao - f.y);
      else if (k && Math.abs(k.y - f.y) < R.clava.faixa + 4) e.y = k.y > 128 ? -1 : 1;
      else if (eco && Math.abs(eco.y - f.y) < R.eco.faixa + 4) e.y = eco.y > 128 ? -1 : 1;
      else if (brota) { e.x = f.x < brota.x ? -1 : 1; if (f.x < 40) e.x = 1; if (f.x > 280) e.x = -1; }
      else if (f.chama < 50 && f.frascos && c.estado !== 'tomba') e.querosene = true;
      else if (c.estado === 'tomba') ataca(FACE.x, FACE.y + 3, 60);
      else if (vivo) ataca(vivo.x, vivo.y, 46);
      else if (pousada) ataca(pousada.x, pousada.y, 46);
      m.passo(e, DT);
    }
    console.log(`robô: ${m.venceu ? 'venceu' : 'perdeu'} em ${s.toFixed(0)}s, chama ${m.f.chama.toFixed(0)}, frascos ${m.f.frascos}, fase ${m.fase}, Cthulhu ${m.c.vida.toFixed(0)}`);
    colhe(m); expect(m.venceu).toBe(true); expect(s).toBeGreaterThan(70);
    const p = new FimDoMundo(); roda(p, 120); expect(p.f.estado).toBe('morto');
  });
});
