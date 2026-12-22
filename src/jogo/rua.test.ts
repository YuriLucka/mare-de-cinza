import { describe, expect, it } from 'vitest';
import { RuaDoPorto } from './rua';
import type { Entrada } from './mundo';
import { RUA } from './regras';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: RuaDoPorto, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const vazia = () => { const m = new RuaDoPorto(); m.redeiros = []; return m; };

describe('rua larga', () => {
  it('a câmera segue, sem passar das pontas nem perder o faroleiro', () => {
    const m = vazia(); expect(m.cam).toBe(0);
    for (let i = 0; i < 21 / DT; i++) { m.f.chama = 100; m.moreias = []; m.passo({ x: 1, y: 0 }, DT); const t = m.f.x - m.cam; expect(m.cam).toBeGreaterThanOrEqual(0); expect(m.cam).toBeLessThanOrEqual(960); expect(t).toBeGreaterThan(10); expect(t).toBeLessThan(310); }
    expect(m.f.x).toBe(RUA.sala.x1); expect(m.cam).toBeCloseTo(960, 0);
  });
  it('quem está longe continua parado', () => {
    const m = new RuaDoPorto(); roda(m, 3); expect(m.redeiros.every(r => r.estado === 'parado')).toBe(true);
  });
  it('as moreias sobem uma vez só, ao passar da mureta', () => {
    const m = vazia(); roda(m, 1); expect(m.moreias.length).toBe(0);
    m.f.x = RUA.moreias + 5; roda(m, 0.1); expect(m.moreias.length).toBe(2);
    for (const q of m.moreias) { q.vida = 0; q.estado = 'morto'; } m.f.x = 400; roda(m, 0.2); m.f.x = 800; roda(m, 0.2); expect(m.moreiasVivas.length).toBe(0);
  });
  it('a porta fica trancada até o adro esvaziar', () => {
    const m = new RuaDoPorto(), vai = () => { m.f.x = RUA.porta; m.f.y = 99; m.f.chama = 100; m.moreias = []; m.passo(N, DT); };
    m.moreias = []; vai(); expect(m.venceu).toBe(false);
    for (const r of m.redeiros) if (r.x > RUA.adro) { r.vida = 0; r.estado = 'morto'; }
    vai(); expect(m.venceu).toBe(true); expect(m.redeiros.some(r => r.estado !== 'morto')).toBe(true);
  });
  it('farolete reacende a chama e vira ponto de retorno', () => {
    const m = vazia(); m.f.x = RUA.farolete.x - 20; m.f.y = 124; m.f.chama = 30; m.passo({ ...N, abrir: true }, DT); expect(m.aceso).toBe(true); expect(m.f.chama).toBe(100);
    const n = new RuaDoPorto(true); expect(n.f.x).toBeGreaterThan(600); expect(n.cam).toBeGreaterThan(400); expect(n.redeiros.length).toBe(2);
  });
  it('um jogador cuidadoso atravessa a rua inteira', () => {
    const m = new RuaDoPorto(); let t = 0;
    for (; t < 240 && !m.venceu && m.f.estado !== 'morto'; t += DT) {
      const f = m.f, alvo = [...m.vivos.filter(r => r.estado !== 'parado' || r.x - f.x < 130), ...m.moreiasVivas, ...m.bichosVivos.filter(q => q.estado !== 'parado' || Math.abs(q.x - f.x) < 130)].sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0], e: Entrada = { x: 0, y: 0 };
      if (alvo) {
        const dx = alvo.x - f.x, dy = alvo.y - f.y, perigo = (alvo as { estado: string }).estado, perto = Math.abs(dx) < 62;
        if ((perigo === 'golpe' || perigo === 'bote') && perto && Math.abs(dy) < 18) { e.esquivar = true; e.x = Math.sign(dx) || 1; e.y = dy > 0 ? -1 : 1; }
        else { if (Math.abs(dy) > 5) e.y = Math.sign(dy); if (Math.abs(dx) > 40) e.x = Math.sign(dx); else if (Math.abs(dy) < 12) { e.atacar = f.folego > 40; e.x = Math.sign(dx); } }
        if (f.chama < 45 && f.frascos && !perto) e.querosene = true;
      } else if (m.pertoDoFarolete) e.abrir = true;
      else if (!m.aceso && f.x > 560 && f.x < 700) { e.x = Math.sign(RUA.farolete.x - 18 - f.x); e.y = Math.sign(124 - f.y); }
      else { const d = RUA.porta - f.x; e.x = Math.abs(d) > 3 ? Math.sign(d) : 0; e.y = Math.abs(d) < 60 ? -1 : Math.sign(130 - f.y) * Number(Math.abs(130 - f.y) > 2); }
      m.passo(e, DT);
    }
    console.log('rua:', Math.round(t), 's, chama', Math.round(m.f.chama)); expect(m.venceu).toBe(true);
  });
});
