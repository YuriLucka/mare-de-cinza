import { describe, expect, it } from 'vitest';
import { Bairro, type Bicho } from './bairro';
import { BAIRROS, BICHOS, ORDEM, type NomeBairro, type Tipo } from './bairros';
import type { Entrada } from './mundo';
import { DE_INICIO, PECAS, type Peca } from './itens';

const DT = 1 / 60, N: Entrada = { x: 0, y: 0 };
const roda = (m: Bairro, s: number, e: Entrada = N) => { for (let i = 0; i < s / DT; i++) m.passo(e, DT); };
const so = (tipo: Tipo, dist = 60, y = 140) => { const m = new Bairro('doca'); m.bichos = [m.novo(tipo, 300 + dist, y)]; m.f.x = 300; m.f.y = 140; return { m, q: m.bichos[0] as Bicho }; };
const novos: NomeBairro[] = ['doca', 'aqueduto', 'estrada', 'fundo'];

describe('bairros', () => {
  it('cada bairro tem inimigos só seus, cabe no mapa e guarda a porta', () => {
    const donos = new Map<string, string>();
    for (const id of novos) {
      const D = BAIRROS[id]; expect(D.bichos.length).toBeGreaterThan(8);
      for (const [tipo, x, y] of D.bichos) { expect(donos.get(tipo) ?? id).toBe(id); donos.set(tipo, id); expect(x > D.sala.x0 && x < D.sala.x1 && y > D.sala.y0 && y < D.sala.y1).toBe(true); }
      expect(D.bichos.some(([, x]) => x > D.adro)).toBe(true); expect(D.bichos.every(([, x]) => x > 200)).toBe(true);
    }
    expect(donos.size + new Set(BAIRROS.rua.bichos.map(([t]) => t)).size).toBe(Object.keys(BICHOS).length); expect(new Set(ORDEM).size).toBe(10);
  });
  it('atrair a guarda para longe não abre a porta', () => {
    const m = new Bairro('doca'); for (const q of m.bichos) if (q.guarda) q.x = 300;
    expect(m.portaAberta).toBe(false);
  });
  it('a página do diário é lida uma vez', () => {
    const m = new Bairro('fundo'); m.bichos = []; m.f.x = m.def.pagina.x; m.f.y = 110; m.passo({ ...N, abrir: true }, DT);
    expect(m.lida).toBe(true); expect(m.msg).toContain('noite 10');
  });
  const abre = (m: Bairro, i: number) => { const p = m.pontos[i]; m.f.x = p.x; m.f.y = 116; m.passo({ ...N, abrir: true }, DT); roda(m, 1.6); return p; };
  it('a arca guarda a peça na mochila, e não volta a se encher', () => {
    const m = new Bairro('estrada'); m.bichos = []; expect(abre(m, 2).aberta).toBe(true);
    const p = m.premios[0]; m.f.x = p.x; m.f.y = p.y + 8; m.passo({ ...N, abrir: true }, DT); expect(m.mochila.tem).toEqual(['cracas']); // a peça sai do esconderijo e se pega com E
    const n = new Bairro('estrada'); n.equipa([], m.mochila); expect(n.pontos[2].aberta).toBe(true);
  });
  it('o cofre pede a chave; o nicho pede chama baixa; o afogado em pé reage', () => {
    const m = new Bairro('doca'), dono = m.bichos.find(q => q.chave)!; expect(dono.x).toBeGreaterThan(m.def.farolete.x); expect(abre(m, 2).aberta).toBe(false);
    (m as any).fere(dono, 999, 0); m.bichos = []; m.marcas = []; m.frascos = []; roda(m, 1); expect(m.temChave).toBe(true); expect(abre(m, 2).aberta).toBe(true);
    const n = new Bairro('doca'); n.bichos = []; expect(abre(n, 1).aberta).toBe(false); n.f.chama = 30; expect(abre(n, 1).aberta).toBe(true);
    const a = new Bairro('aqueduto'); a.bichos = []; abre(a, 0); expect(a.bichos.length).toBe(1);
  });
  it('com a chama cheia, o nicho avisa, e cobrir a lanterna o revela', () => {
    for (const id of ['doca', 'estrada', 'fundo'] as NomeBairro[]) {
      const m = new Bairro(id), p = m.pontos.find(q => q.tipo === 'nicho')!; m.bichos = []; m.f.x = p.x; m.f.y = 116; m.passo(N, DT);
      expect(m.msg).toContain('sopra frio'); expect(m.ponto).toBeUndefined(); expect(m.sopro).toBe(p);
      m.passo({ ...N, abrir: true }, DT); expect(m.coberta).toBe(true); expect(m.ponto).toBe(p); expect(m.f.chama).toBe(100);
      m.passo({ ...N, abrir: true }, DT); roda(m, 1.6); expect(p.aberta).toBe(true); expect(m.coberta).toBe(false);
    }
  });
  it('afastar-se do nicho descobre a lanterna', () => {
    const m = new Bairro('doca'), p = m.pontos[1]; m.bichos = []; m.f.x = p.x; m.f.y = 116; m.passo({ ...N, abrir: true }, DT); expect(m.coberta).toBe(true);
    m.f.x = p.x - 70; m.passo(N, DT); expect(m.coberta).toBe(false); expect(m.visivel(p)).toBe(false);
  });
  it('toda peça do jogo está em algum esconderijo, uma única vez', () => {
    const achados = Object.values(BAIRROS).flatMap(b => [...b.esconde.map(e => e[2] as string), ...b.travas.map(t => t.premio as string)].filter(p => p in PECAS || ['dente', 'no', 'mudo', 'vidro'].includes(p))), pecas = (Object.keys(PECAS) as Peca[]).filter(p => !DE_INICIO.includes(p));
    expect(new Set(achados).size).toBe(achados.length); for (const p of [...pecas, 'dente', 'no', 'mudo', 'vidro']) expect(achados).toContain(p);
  });
});

describe('inimigos dos bairros', () => {
  it('caranguejo: de frente o casco segura, pelas costas não', () => {
    const bate = (lado: 1 | -1) => { const { m, q } = so('caranguejo', 30); q.lado = lado; q.estado = 'persegue'; q.espera = 9; (m as any).fere(q, 20, 0); return BICHOS.caranguejo.vida - q.vida; };
    expect(bate(-1)).toBeCloseTo(5); expect(bate(1)).toBeCloseTo(30);
  });
  it('lampadeiro mira onde você está; sair do lugar evita o fogo', () => {
    const a = so('lampadeiro', 110); roda(a.m, 4); expect(a.m.f.chama).toBeLessThan(100);
    const b = so('lampadeiro', 110); for (let i = 0; i < 6 / DT; i++) { b.m.passo(b.m.marcas.some(k => !k.caiu) ? { x: 0, y: i % 120 < 60 ? -1 : 1 } : N, DT); if (b.m.marcas.length && b.m.marcas[0].caiu) break; } expect(b.m.f.chama).toBe(100);
  });
  it('afogado não sente quem anda devagar, mas sente a corrida', () => {
    const a = so('afogado', 70, 165); roda(a.m, 1.2, { x: 1, y: 0, devagar: true }); expect(a.q.estado).toBe('parado');
    const b = so('afogado', 70, 165); roda(b.m, 0.5, { x: 1, y: 0 }); expect(b.q.estado).not.toBe('parado');
  });
  it('sanguessuga gruda, suga e a esquiva a arranca', () => {
    const { m, q } = so('sanguessuga', 40); for (let i = 0; i < 400 && q.estado !== 'presa'; i++) m.passo(N, DT);
    expect(q.estado).toBe('presa'); const c = m.f.chama; roda(m, 1); expect(m.f.chama).toBeLessThan(c - 4);
    m.passo({ x: 1, y: 0, esquivar: true }, DT); roda(m, 0.1); expect(q.estado).toBe('volta');
  });
  it('salgado explode depois de cair, e dá tempo de sair', () => {
    const { m, q } = so('salgado', 20); q.estado = 'persegue'; (m as any).fere(q, 200, 0); expect(q.estado).toBe('morto'); expect(m.marcas[0].tipo).toBe('sal');
    const c = m.f.chama; roda(m, 1.3); expect(m.f.chama).toBeLessThan(c);
    const b = so('salgado', 20); b.q.estado = 'persegue'; (b.m as any).fere(b.q, 200, 0); roda(b.m, 1.3, { x: -1, y: 0 }); expect(b.m.f.chama).toBe(100);
  });
  it('ave só pode ser golpeada perto do chão', () => {
    const { m, q } = so('ave', 60), alvos = () => (m as any).alvos.includes(q); expect(alvos()).toBe(false);
    let baixa = false; for (let i = 0; i < 900 && !baixa; i++) { m.f.chama = 100; m.passo(N, DT); baixa = alvos(); } expect(baixa).toBe(true);
  });
  it('devoto chama três vezes, e um golpe o interrompe', () => {
    const { m, q } = so('devoto', 120); let n = 0; for (let i = 0; i < 300 && q.estado !== 'volta'; i++) { const k = m.marcas.length; m.passo({ x: 0, y: i % 60 < 30 ? 1 : -1 }, DT); if (m.marcas.length > k) n++; } expect(n).toBe(3);
    const b = so('devoto', 30); b.q.estado = 'prepara'; b.q.t = 0; (b.m as any).fere(b.q, 5, 20); expect(b.q.estado).toBe('atordoado');
  });
  it('cria emenda um segundo bote quando erra', () => {
    const { m, q } = so('cria', 60); let botes = 0, antes = ''; for (let i = 0; i < 400 && q.estado !== 'volta'; i++) { m.f.estado = 'esquiva'; m.f.t = 0.05; m.f.dx = m.f.dy = 0; m.passo(N, DT); if (q.estado === 'golpe' && antes !== 'golpe') botes++; antes = q.estado; } expect(botes).toBe(2);
  });
});

/** Jogador simples, mas cuidadoso: sai de marcas, esquiva de golpes e ataca quem está mais perto. */
function atravessa(m: Bairro) {
  let t = 0; const P = m.def;
  for (; t < 200 && !m.venceu && m.f.estado !== 'morto'; t += DT) {
    const f = m.f, e: Entrada = { x: 0, y: 0 }, M = m.marcas.find(k => !k.caiu && Math.hypot(k.x - f.x, (k.y - f.y) * 1.8) < 36);
    const perto = m.bichosVivos.filter(q => q.estado !== 'parado' || Math.abs(q.x - f.x) < 110).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y));
    const ameaca = perto.find(q => q.estado === 'golpe' && BICHOS[q.tipo].modo !== 'longe' && Math.abs(q.x - f.x) < 55 && Math.abs(q.y - f.y) < 18), q = perto.find(o => o.alto < 22) ?? perto[0];
    if (m.bichos.some(o => o.estado === 'presa')) { e.esquivar = true; e.x = 1; }
    else if (M) { e.y = f.y > 135 ? -1 : 1; e.x = f.x > M.x ? 1 : -1; if (M.t > 0.45) e.esquivar = true; }
    else if (ameaca) { e.esquivar = true; e.x = Math.sign(ameaca.x - f.x) || 1; e.y = f.y > 135 ? -1 : 1; }
    else if (f.chama < 45 && f.frascos && !perto.some(o => Math.abs(o.x - f.x) < 60)) e.querosene = true;
    else if (q) {
      const dx = q.x - f.x, dy = q.y - f.y;
      if (q.tipo === 'caranguejo' && q.estado === 'prepara') { e.y = f.y > 135 ? -1 : 1; }
      else { if (Math.abs(dy) > 5) e.y = Math.sign(dy); if (Math.abs(dx) > 38) e.x = Math.sign(dx); else if (Math.abs(dy) < 13 && q.alto < 22) { e.x = Math.sign(dx); e.atacar = f.folego > 38; } }
    } else if (m.pertoDoFarolete) e.abrir = true;
    else if (!m.aceso && f.x > P.farolete.x - 90 && f.x < P.farolete.x + 60) { e.x = Math.sign(P.farolete.x - 18 - f.x); e.y = Math.sign(124 - f.y); }
    else { const d = P.porta - f.x; e.x = Math.abs(d) > 3 ? Math.sign(d) : 0; e.y = Math.abs(d) < 60 ? -1 : Math.abs(130 - f.y) > 2 ? Math.sign(130 - f.y) : 0; }
    m.passo(e, DT);
  }
  return Math.round(t);
}
describe('um jogador cuidadoso atravessa', () => {
  for (const id of novos) it(id, () => {
    let m = new Bairro(id), t = atravessa(m), mortes = 0;
    while (!m.venceu && mortes < 3) { mortes++; m = new Bairro(id, m.aceso); t += atravessa(m); }
    console.log(`${id}: ${t} s, ${mortes} mortes, chama ${Math.round(m.f.chama)}, restam ${m.bichosVivos.length}, x ${Math.round(m.f.x)}`);
    expect(m.venceu).toBe(true);
  });
});
