// Desenho dos bairros: camadas, inimigos, marcas no chão, esconderijos e porta.
import { H } from './arte/pixel.js';
import { vista } from './vista';
import { docaSeca, aqueduto, estradaDoSal, fundoDoMar, rombo, comporta, veu, limiar } from './arte/bairros.js';
import { bicho as bicho1, submerso, marca } from './arte/bichos.js';
import { bicho2, miniChefe, morteMini } from './arte/bichos2.js';
const bicho: Record<string, (b: any, t: number, e: string, k: number) => void> = { ...bicho1, ...bicho2, ...miniChefe };
import { ITENS, esconderijo, fresta, trava } from './arte/itens.js';
import { farolete } from './arte/figuras.js';
import { poeMarco } from './arte/passagens.js';
import { compoe, desenhaRua, estacas } from './desenhoRua';
import { graos } from './desenhoSalina';
import { brilhoDoPremio } from './desenhoAchado';
import { vidaDoBairro } from './desenhoVida';
import { poeira, rain } from './arte/hud.js';
import { MORTE_MINI, ehMini, BICHOS, MARCAS, type Mini, type NomeBairro } from './jogo/bairros';
import { RuaDoPorto } from './jogo/rua';
import type { Bairro } from './jogo/bairro';

interface Tema { faz: () => any; porta: (aberta: boolean) => (b: any) => void; luzPorta: number; escuro: number; brilho: number; chao: string; ar: (g: CanvasRenderingContext2D, t: number) => void }
const TEMAS: Record<Exclude<NomeBairro, 'rua'>, Tema> = {
  doca: { faz: docaSeca, porta: rombo, luzPorta: 0.6, escuro: 1, brilho: 1, chao: 'mud', ar: (g, t) => rain(g, t, 55, 320, 180) },
  aqueduto: { faz: aqueduto, porta: comporta, luzPorta: 0.4, escuro: 1, brilho: 1, chao: 'water', ar: (g, t) => rain(g, t, 12, 320, 180) },
  estrada: { faz: estradaDoSal, porta: veu, luzPorta: 0.3, escuro: 2.3, brilho: 0.5, chao: 'sal', ar: (g, t) => graos(g, t * 70, t * 8, 0.1, 60) },
  fundo: { faz: fundoDoMar, porta: limiar, luzPorta: 0.8, escuro: 1.15, brilho: 1, chao: 'afogado', ar: (g, t) => poeira(g, -t) },
};
const prontos: Partial<Record<NomeBairro, any>> = {};
/** Monta o cenário antes de entrar, para a primeira imagem não engasgar. */
export const prepara = (id: NomeBairro) => { if (id !== 'rua') prontos[id] ??= poeMarco(id, TEMAS[id].faz()); };
type Coisa = [number, () => void];

export function desenhaBairro(w: Bairro, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const D = w.def, perto = (x: number, m = 60) => x - w.cam > -m - vista.m && x - w.cam < 320 + vista.m + m; luzes.length = 0;
  let clima = { escuro: 1, brilho: 1, chao: 'cobble' };
  if (w instanceof RuaDoPorto) { compoe(b, w.cam); desenhaRua(w, b, coisas, luzes, t); }
  else {
    const T = TEMAS[D.id as Exclude<NomeBairro, 'rua'>]; prepara(D.id); const cs = prontos[D.id]; clima = T; compoe(b, w.cam, cs);
    for (const [x, y, r, f] of cs.luzes) if (perto(x, r)) luzes.push([x, y, r + Math.sin(t * 6 + x) * 1.5, f]);
    if (perto(D.porta)) { coisas.push([0, () => b.spr(D.porta, 88, T.porta(w.portaAberta), { grande: true })]); if (w.portaAberta) luzes.push([D.porta, 66, 50 + Math.sin(t * 4) * 3, T.luzPorta]); }
    const q = D.farolete; if (perto(q.x, 120)) { coisas.push([q.y, () => { b.shade(q.x + 3, q.y + 1, 22, 5); b.spr(q.x, q.y, (z: any) => farolete(z, w.aceso, t)); }]); if (w.aceso) luzes.push([q.x, q.y - 48, 110 + Math.sin(t * 6) * 3, 0.7]); }
  }
  const vidro = w.amuletos.includes('vidro');
  if (!w.lida && perto(D.pagina.x)) { const { x, y } = D.pagina; luzes.push([x, y - 6, vidro ? 60 : 26, vidro ? 0.7 : 0.4]); coisas.push([y, () => { b.shade(x, y, 8, 2); b.spr(x, y - 8 + Math.round(Math.sin(t * 2.5)), ITENS.pagina); }]); }
  for (const p of w.premios) if (perto(p.x)) brilhoDoPremio(b, coisas, luzes, p.x, p.y, t); // prêmio no chão: luz e poeira dourada
  for (const p of w.pontos) {
    if (!perto(p.x)) continue;
    if (!w.visivel(p)) { coisas.push([1, () => b.spr(p.x, 86, fresta(t))]); luzes.push([p.x, 72, 26, 0.34 + Math.sin(t * 3) * 0.1]); continue; }
    const y = p.tipo === 'nicho' ? 86 : p.y;
    coisas.push([p.tipo === 'nicho' ? 1 : y, () => { if (p.tipo !== 'nicho') b.shade(p.x + 2, y, 24, 5); b.spr(p.x, y, esconderijo[p.tipo](p.aberta)); }]);
    if (!p.aberta) luzes.push([p.x, y - 12, vidro ? 60 : p.tipo === 'nicho' ? 40 : 30, vidro ? 0.6 : p.tipo === 'nicho' ? 0.7 : 0.22]);
  }
  for (const q of w.travas) {
    if (!perto(q.x)) continue;
    if (q.tipo === 'farolete') { coisas.push([q.y + 6, () => { b.shade(q.x + 3, q.y + 7, 22, 5); b.spr(q.x, q.y + 6, (z: any) => farolete(z, q.aberta, t)); }]); if (q.aberta) luzes.push([q.x, q.y - 42, 90 + Math.sin(t * 6) * 3, 0.6]); continue; }
    const d = trava[q.tipo](q.aberta); coisas.push([q.y, () => b.spr(q.x, q.y, d)]);
  }
  if (w.chamariz) { const c = w.chamariz, s = Math.round(Math.sin(t * 30)); luzes.push([c.x, c.y - 8, 40, 0.5]); coisas.push([c.y, () => { b.spr(c.x + s, c.y - 8, ITENS.sino); for (let a = 0; a < 6.28; a += 0.1) { const r = (t * 60) % 44; b.p(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.5, 'bone', 1); } }]); }
  for (const m of w.marcas) if (perto(m.x)) coisas.push([m.caiu ? m.y : 2, () => { const l = marca(b, m, MARCAS[m.tipo], t); if (l) luzes.push(l); }]);
  for (const q of w.bichos) {
    if (!perto(q.x)) continue; const morto = q.estado === 'morto', mini = ehMini(q.tipo);
    if (mini && morto) { // a morte própria de cada mini-chefe; a peça que fica vira prêmio no chão
      if (q.t >= MORTE_MINI) continue; const k = q.t / MORTE_MINI, m = q.tipo as Mini;
      coisas.push([q.y, () => { b.shade(q.x, q.y + 1, 18, 3, -1); b.spr(q.x, q.y, (z: any) => morteMini[m](z, t, k), { flip: q.lado === 1 }); }]); continue;
    }
    if (morto && q.t > 1.1) continue;
    if (q.tipo === 'afogado' && q.estado === 'parado') { coisas.push([3, () => submerso(b, q.x, q.y, t + q.volteio)]); luzes.push([q.x, q.y, 22, 0.16]); continue; }
    const k = q.estado === 'prepara' ? Math.min(1, q.t / BICHOS[q.tipo].prepara) : 0, s = q.estado === 'atordoado' ? Math.round(Math.sin(t * 40)) : 0, sobe = q.tipo === 'afogado' && q.estado === 'prepara' ? 0.4 + k * 0.6 : 1;
    coisas.push([q.estado === 'presa' ? q.y + 3 : q.y, () => {
      const r = mini ? 18 : { caranguejo: 22, sanguessuga: 9, ave: 10, enguia: 9, abissal: 15 }[q.tipo as string] ?? 13; b.shade(q.x, q.y + 1, r, 3, q.alto > 12 ? -0.7 : -1.3);
      b.spr(q.x + s, q.y - (q.estado === 'presa' ? 16 : q.alto), (z: any) => bicho[q.tipo](z, t + q.volteio, morto ? 'atordoado' : q.estado, k), { flip: q.lado === 1, claro: q.flash > 0 ? 3 : q.queima && q.queima > 0 ? 0.6 : 0, sy: morto ? Math.max(0.15, 1 - q.t) : sobe, falha: morto ? q.t * 0.85 : 0 });
      if (q.queima && q.queima > 0) for (let i = 0; i < 5; i++) b.p(q.x + (H(i, t * 12 | 0) - 0.5) * 18, q.y - 8 - H(i, t * 14 | 0, 2) * 22, i % 2 ? 'fire' : 'ember');
    }]);
    if (k > 0.55) luzes.push([q.x + q.lado * 12, q.y - 20 - q.alto, 28, 0.45]); else if (q.tipo === 'abissal' && !morto) luzes.push([q.x + q.lado * 15, q.y - 36, 34, 0.5]); // a isca
    else if (!morto) luzes.push([q.x, q.y - 16 - q.alto, q.tipo === 'lampadeiro' ? 46 : 28, q.tipo === 'lampadeiro' ? 0.4 : 0.14]);
  }
  vidaDoBairro(w, b, coisas, luzes, t); // aves, ratos, fumaça, sombras nas janelas, o ar do faroleiro
  return clima;
}

/** O que fica entre a cena e o jogador: estacas, correntes, cristais ou algas. Posição de tela. */
export function frenteDoBairro(b: any, w: Bairro, t: number) {
  const id = w.def.id; if (id === 'rua' || id === 'doca') return estacas(b, w.cam);
  for (let i = 0; i < 10; i++) {
    const x = 130 + i * 205 - Math.round(w.cam) * 1.35; if (x < -20 - vista.m || x > 340 + vista.m) continue;
    if (id === 'aqueduto') for (let y = 0; y < 26 + H(i, 7) * 22; y++) { if (y % 5 < 3) b.rect(x - 1, y, 3, 1, 'ink'); else b.p(x, y, 'ink'); }
    else if (id === 'estrada') for (const [d, h] of [[-5, 12], [0, 20], [6, 9]]) b.poly([[x + d - 3, 180], [x + d, 180 - h - H(i, d + 9) * 6], [x + d + 4, 180]], 'sal', -1.6);
    else for (let k = -1; k < 2; k++) { let q = x + k * 6; for (let y = 180; y > 154 - H(i, k + 3) * 16; y--) { q += Math.sin(y * 0.2 + t + k) * 0.5; b.rect(q, y, 3, 1, 'ink'); } }
  }
}
export const arDoBairro = (g: CanvasRenderingContext2D, w: Bairro, t: number) => w.def.id === 'rua' ? rain(g, t, 60, 320, 180) : TEMAS[w.def.id as Exclude<NomeBairro, 'rua'>].ar(g, t);
