// Transforma o estado do mundo em pixels.
import { desenhaPerigos } from './desenhoPerigos';
import { desenhaPassagens } from './desenhoPassagens';
import { Buf, paint, H, BAY } from './arte/pixel.js';
import { armaNova, tela as telaDoItem, ITENS } from './arte/itens.js';
import { G, keeper, redeiro, moreia, arma, arca, frasco, colete } from './arte/figuras.js';
import { rua, LUZES } from './arte/cenario.js';
import { rain, poeira, hud, text } from './arte/hud.js';
import { CHUVA_DE_SANGUE, peliculaAfogada, peliculaDeFebre, peliculaDeSal, peliculaDoAbismo } from './desenhoMacabro';
import { Arena } from './jogo/arena';
import { desenhaArena, fundoArena, fundoProfano, peliculaDeSangue, vidaChefe } from './desenhoArena';
import { CemiterioDeNavios } from './jogo/naufragador';
import { desenhaNaufragador, fundoCemiterio } from './desenhoNaufragador';
import { TOQUE } from './toque';
import { vista } from './vista';
import { opcoes } from './opcoes';
import { desenhaPremio, avisoNoPainel } from './desenhoAchado';
import { Bairro, PEGA, AVISO } from './jogo/bairro';
import type { Mochila } from './jogo/itens';
import { desenhaBairro, frenteDoBairro, arDoBairro } from './desenhoBairro';
import { neblina, desenhaRaio, relampago } from './clima';
import { Cisterna } from './jogo/aguadeiro';
import { desenhaAguadeiro, fundoCisterna } from './desenhoAguadeiro';
import { Salina } from './jogo/salina';
import { desenhaSalina, fundoSalina, arDaSalina } from './desenhoSalina';
import { FimDoMundo } from './jogo/cthulhu';
import type { Pavor } from './jogo/pavor';
import { apagaoNaTela, coracaoNaTela, gritoNaTela, rosto } from './desenhoPavor';
import { desenhaCthulhu, fundoCthulhu, enlouquece } from './desenhoCthulhu';
import type { Mundo, Evento } from './jogo/mundo';
import { FAROLEIRO, REDEIRO, MOREIA, SINEIRA, NAUFRAGADOR, AGUADEIRO, VIUVA, CTHULHU } from './jogo/regras';

const fundo: any = rua(), estreito: any = new Buf(320, 180);
// a tela larga do celular: bairros desenham direto nela; arenas desenham em 320 e são coladas no meio
let largo: any = new Buf(320, 180), b: any = estreito;
/** A cena do chefe antes dos bonecos: as margens da tela larga espelham só ela, sem refletir ninguém. */
const semGente: any = new Buf(320, 180);
/** Preenche as margens com o fundo espelhado a partir das bordas, escurecendo para fora. */
function margens(L: any, s: any, m: number) {
  const W = L.w;
  for (let y = 0; y < 180; y++) {
    const r = y * W, o = y * 320;
    for (let k = 0; k < m; k++) {
      const q = (k + 1) / m * 1.6, e = r + m - 1 - k, d = r + W - m + k, a = o + k, z = o + 319 - k;
      L.m[e] = s.m[a]; L.b[e] = s.b[a] - q; L.m[d] = s.m[z]; L.b[d] = s.b[z] - q;
    }
  }
}
/** chao: onde o pedaço para e fica (os restos); sem chao, a faísca some no ar. */
let faiscas: { x: number; y: number; vx: number; vy: number; t: number; m: string; chao?: number; b?: number; g?: number }[] = [];
/** Manchas no chão onde alguém caiu: somem devagar. */
let manchas: { x: number; y: number; t: number; m: string; r: number }[] = [];
let cortes: { x: number; y: number; t: number; a: number }[] = [], entrePo = 0, emEsquiva = false;
let rastro: { x: number; y: number; lado: number }[] = [], achou = 0, ultimo: unknown;
const FAISCAS: Partial<Record<Evento['som'], [number, string]>> = { acerto: [12, 'bone'], dor: [14, 'ember'], revide: [12, 'fire'], querosene: [12, 'fire'], caiu: [22, 'flesh'] };

export function efeitos(evs: Evento[]) {
  for (const e of evs) {
    if (e.som === 'acerto') cortes.push({ x: e.x, y: e.y - 16, t: 0, a: (Math.random() - 0.5) * 1.2 });
    if (e.som === 'acerto' && e.mat) { // o golpe espirra para o lado em que empurra: luz do corte e um pouco do que o inimigo é feito
      const lado = e.lado ?? 1, n = e.forte ? 16 : 9;
      for (let i = 0; i < n; i++) {
        const a = (lado > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.5, v = 50 + Math.random() * (e.forte ? 110 : 70), luz = i % 3 === 0;
        faiscas.push({ x: e.x, y: e.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 25, t: luz ? 0.18 : 0.6 + Math.random() * 0.3, m: luz ? 'hot' : e.mat, chao: luz ? undefined : e.y + (Math.random() - 0.5) * 8, b: luz ? 3 : 1.6, g: luz ? 60 : 260 });
      }
      continue;
    }
    if (e.som === 'caiu' && e.mat) { // quem cai se desfaz em pedaços que ficam um tempo no chão
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI * Math.random(), v = 30 + Math.random() * 80;
        faiscas.push({ x: e.x + (Math.random() - 0.5) * 10, y: e.y - 6 - Math.random() * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 2.4 + Math.random(), m: e.mat, chao: e.y + (Math.random() - 0.5) * 10, b: 1 + Math.random(), g: 280 });
      }
      manchas.push({ x: e.x, y: e.y, t: 0, m: e.mat, r: 9 + Math.random() * 4 });
      continue;
    }
    const [n, m] = FAISCAS[e.som] ?? [0, ''];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 20 + Math.random() * 60;
      faiscas.push({ x: e.x, y: e.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, t: 0.25 + Math.random() * 0.25, m });
    }
  }
}

/** Ajustes para usar a cena do jogo dentro da introdução. oculto: 0 a 1, quanto do faroleiro não aparece. */
export interface Cinema { semPainel?: boolean; oculto?: number; extra?: (b: any, coisas: [number, () => void][], luzes: number[][]) => void }
/** Passa o que está vestido para o desenho do faroleiro. */
function trajes(M: Mochila, casaco: Mochila['casaco']) {
  const pano = { oleado: 'oil', rede: 'cloth', cracas: 'stone' }[casaco];
  Object.assign(G, { coat: pano, hat: 'sueste', boot: { couro: 'wood', feltro: 'cloth', chumbo: 'stone' }[M.botas], lamp: { latao: 'bronze', lente: 'rust', cega: 'wood' }[M.lanterna] });
  return pano;
}
/** O faroleiro parado com o equipamento da bolsa, para o retrato. */
export function faroleiroVestido(M: Mochila, quadro: (w: number, h: number, x: number, y: number, f: (b: any) => void) => HTMLCanvasElement) {
  const pano = trajes(M, M.casaco), f = { arma: M.armas[0], forma: 0, estado: 'livre', t: 0 }; Object.assign(G, { passo: 0 });
  return quadro(76, 60, 32, 54, (q: any) => { keeper(q, 'bare', 1, 0); if (f.arma === 'arpao' || f.arma === 'gancho') arma(q, f); else armaNova(q, f, pano, 0); });
}

let penumbra = 0; // 0 a 1: lanterna coberta junto de um nicho
export function desenha(g: CanvasRenderingContext2D, w: Mundo, t: number, dt: number, cinema: Cinema = {}) {
  const bairro = w instanceof Bairro ? w : null, cam = bairro ? Math.round(bairro.cam) : 0; // tudo é desenhado em posição de mundo; a câmera desloca
  const f = w.f, A = w.arca, vida = f.chama / FAROLEIRO.chama;
  const treme = (ls: number[][]) => ls.map(([x, y, r, k], i) => [x, y, r + Math.sin(t * 6 + i * 2) * 1.5, k]); // velas e lampiões tremulam
  const luzes: number[][] = treme(LUZES.rua);
  const coisas: [number, () => void][] = []; // [profundidade, desenho]
  if (largo.w !== vista.w) largo = new Buf(vista.w, 180);
  const MG = vista.m; b = bairro ? largo : estreito; const T0 = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); // quem chama pode estar deslocado (introdução); volta a ele no fim
  b.ox = (bairro ? MG : 0) - cam;
  const clima = bairro && desenhaBairro(bairro, b, coisas, luzes, t);
  if (!bairro) b.copy(w instanceof Arena ? (w.fase2 || w.s.estado === 'morta' ? fundoProfano : fundoArena) : w instanceof CemiterioDeNavios ? fundoCemiterio : w instanceof Cisterna ? fundoCisterna : w instanceof Salina ? fundoSalina : w instanceof FimDoMundo ? fundoCthulhu : fundo);
  if (w instanceof Arena) { luzes.length = 0; luzes.push(...treme(LUZES.nave)); desenhaArena(w, b, coisas, luzes, t); }
  let feixe: object | undefined, escuro = 1, brilho = 1; if (clima) { escuro = clima.escuro; brilho = clima.brilho; penumbra += ((w.coberta ? 1 : 0) - penumbra) * Math.min(1, dt * 7); brilho *= 1 - penumbra * 0.65; escuro *= 1 - penumbra * 0.45; } // brilho da lanterna: cai quando ela é abafada
  if (bairro) escuro *= 1 + relampago(bairro.def.id, t) * 3; // o relâmpago acende a rua inteira por um instante
  if (w instanceof CemiterioDeNavios) { luzes.length = 0; luzes.push(...LUZES.lama); feixe = desenhaNaufragador(w, b, coisas, luzes, t); if (w.abafada) brilho = 0.4; escuro = w.fase2 ? 0.35 : 1; }
  if (w instanceof Cisterna) { luzes.length = 0; luzes.push(...LUZES.cisterna); desenhaAguadeiro(w, b, coisas, luzes, t); if (w.apagada > 0) brilho = 1 - Math.min(1, w.apagada) * 0.6; }

  if (w instanceof Salina) { luzes.length = 0; desenhaSalina(w, b, coisas, luzes, t); brilho = 0.5; escuro = w.fase2 ? 2 : 2.4; } // já amanheceu: a lanterna pesa menos

  if (w instanceof FimDoMundo) { luzes.length = 0; const q = desenhaCthulhu(w, b, coisas, luzes, t); escuro = q.ambiente; brilho = q.brilho; feixe = q.feixe; }

  desenhaPerigos(w, b, coisas, luzes, t);
  desenhaPassagens(w, b, coisas, luzes, t);
  if (!bairro) coisas.push([A.y, () => { b.shade(A.x + 2, A.y, 25, 5); b.spr(A.x, A.y, arca(A.aberta)); }]);
  const novo = bairro?.pontos.filter(p => p.nova).at(-1); if (novo !== ultimo) { ultimo = novo; achou = 0; }
  if (novo) { if (achou < 2.5) { achou += dt; luzes.push([novo.x, novo.y - 40, 46, 0.6]); coisas.push([200, () => b.spr(novo.x, novo.y - 42 - Math.min(6, achou * 12), (ITENS as Record<string, (b: any) => void>)[novo.item])]); } }
  else if (!A.aberta || bairro) achou = 0;
  else if (achou < 2.5) {
    achou += dt; luzes.push([A.x, A.y - 40, 46, 0.6]);
    coisas.push([200, () => b.spr(A.x, A.y - 40 - Math.min(6, achou * 12), colete)]);
  }
  for (const q of w.frascos) {
    luzes.push([q.x, q.y - 5, 24, 0.5]);
    coisas.push([q.y, () => { b.shade(q.x, q.y, 6, 2); b.spr(q.x, q.y + Math.round(Math.sin(t * 4)), frasco); }]);
  }
  for (const r of w.redeiros) {
    const morto = r.estado === 'morto'; if (morto && r.t > 1.2) continue;
    const k = r.estado === 'prepara' ? r.t / REDEIRO[r.ataque].prepara : 0, treme = r.estado === 'atordoado' ? Math.round(Math.sin(t * 40)) : 0;
    const agacha = r.estado === 'prepara' && r.ataque === 'bote' ? 0.86 : 1;
    coisas.push([r.y, () => {
      b.shade(r.x, r.y + 1, 17, 4);
      b.spr(r.x + treme, r.y, (q: any) => redeiro(q, t * (r.estado === 'persegue' ? 4 : 1) + r.x, r.estado, k),
        { flip: r.lado === 1, claro: r.flash > 0 ? 3 : 0, sy: morto ? Math.max(0.12, 1 - r.t) : agacha, falha: morto ? r.t * 0.8 : 0 });
    }]);
    if (k > 0.6) luzes.push([r.x + r.lado * 12, r.y - 24, 26, 0.45]); // clarão avisa o golpe
    else if (!morto) luzes.push([r.x, r.y - 16, 30, 0.12]);
  }

  for (const q of w.moreias) {
    const morta = q.estado === 'morto'; if (morta && q.t > 1) continue;
    const k = q.estado === 'prepara' ? q.t / MOREIA.prepara : 0, bote = q.estado === 'bote', s = q.estado === 'atordoado' ? Math.round(Math.sin(t * 40)) : 0;
    coisas.push([q.y, () => {
      b.shade(q.x, q.y + 1, 20, 3);
      b.spr(q.x + s - k * 5 * q.lado, q.y - (bote ? 4 : 0), (z: any) => moreia(z, t * (q.estado === 'ronda' ? 7 : 3) + q.angulo, bote ? 1 : k, bote ? 1 : 0),
        { flip: q.lado === 1, claro: q.flash > 0 ? 3 : 0, sy: morta ? Math.max(0.2, 1 - q.t) : 1 - k * 0.2, falha: morta ? q.t * 0.9 : 0 });
    }]);
    if (k > 0.45) luzes.push([q.x + q.lado * 16, q.y - 11, 26, 0.5]); else if (!morta) luzes.push([q.x, q.y - 10, 30, 0.14]);
  }

  const M = w.mochila, pano = trajes(M, f.casaco); Object.assign(G, { passo: f.andando ? t * 12 : 0 });
  const esq = f.estado === 'esquiva';
  const salto = f.salto && f.golpe ? Math.sin(Math.max(0, Math.min(1, (f.t - f.golpe.prepara) / f.golpe.ativo)) * Math.PI) * 34 : 0;
  const semArma = esq || f.estado === 'morto' || f.estado === 'bebendo' || f.estado === 'abrindo';
  // ganchos ocupam as duas mãos: a lanterna vai presa ao cinto
  const cinto = f.arma === 'gancho'; Object.assign(G, { solto: semArma });
  const corpo = (q: any) => { keeper(q, cinto ? 'cinto' : 'bare', vida, t); if (!semArma) { if (f.arma === 'arpao' || cinto) arma(q, f); else armaNova(q, f, pano, t); } };
  const altura = esq ? 0.7 : f.estado === 'morto' ? Math.max(0.3, 1 - f.t * 1.5) : f.estado === 'abrindo' ? 0.88 + Math.sin(t * 18) * 0.03 : 1;
  rastro = esq ? [...rastro, { x: f.x, y: f.y, lado: f.lado }].slice(-9) : [];
  coisas.push([f.y + (salto ? 20 : 0), () => {
    b.shade(f.x, f.y + 1, 13, 4);
    for (let i = 0; i < rastro.length - 2; i += 4) b.spr(rastro[i].x, rastro[i].y, corpo, { flip: rastro[i].lado === -1, sy: 0.7, falha: 0.7 });
    b.spr(f.x, f.y - salto, corpo, { falha: cinema.oculto ?? 0, flip: f.lado === -1, claro: f.estado === 'dor' && f.t < 0.1 ? 3 : 0, sy: altura });
  }]);
  // poeira, respingo ou sal nos pés, conforme o chão
  const chao = clima ? clima.chao : w instanceof Cisterna ? 'water' : w instanceof Salina ? 'sal' : w instanceof CemiterioDeNavios ? 'mud' : 'cobble';
  const solta = (n: number, v: number) => { for (let i = 0; i < n; i++) faiscas.push({ x: f.x - f.lado * 4 + Math.random() * 6 - 3, y: f.y, vx: (Math.random() - 0.5) * v, vy: -10 - Math.random() * v * 0.6, t: 0.18 + Math.random() * 0.16, m: chao }); };
  if (esq && !emEsquiva) solta(9, 46); emEsquiva = esq;
  if (f.andando && (entrePo -= dt) <= 0) { entrePo = 0.24; solta(2, 18); }
  cinema.extra?.(b, coisas, luzes);
  if (!bairro && MG) semGente.copy(b);
  coisas.sort((p, q) => p[0] - q[0]).forEach(c => c[1]());

  manchas = manchas.filter(m => { m.t += dt; const k = Math.min(1, m.t * 4), some = Math.max(0, (m.t - 3) / 2); for (let y = -3; y <= 3; y++) for (let x = -m.r; x <= m.r; x++) { if ((x / m.r) ** 2 + (y / 3) ** 2 > k || H(x + 40, y + 9, Math.floor(m.x)) < some) continue; b.p(m.x + x, m.y + y, m.m, -0.4); } return m.t < 5; });
  faiscas = faiscas.filter(p => {
    p.t -= dt;
    if (p.chao !== undefined && p.y >= p.chao && p.vy > 0) { p.y = p.chao; p.vx *= 0.6; p.vy = p.vy > 40 ? -p.vy * 0.25 : 0; } // quica e assenta
    if (p.vy !== 0 || p.chao === undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 120) * dt; }
    if (p.t > 0.5 || H(Math.floor(p.x), Math.floor(p.t * 20)) < p.t * 2) b.p(p.x, p.y, p.m, p.b ?? 2); // some aos poucos
    return p.t > 0;
  });

  cortes = cortes.filter(c => { // risco de luz no ponto do golpe
    c.t += dt; const k = c.t / 0.13, r = 6 + k * 11, dx = Math.cos(c.a) * r, dy = Math.sin(c.a) * r;
    b.line(c.x - dx, c.y - dy, c.x + dx, c.y + dy, k < 0.5 ? 2 : 1, k < 0.6 ? 'hot' : 'fire'); luzes.push([c.x, c.y, 40, 0.5 * (1 - k)]);
    return c.t < 0.13;
  });

  const pv = w.chefeCaiu || f.estado === 'morto' ? undefined : (w as { pavor?: Pavor }).pavor, // com o chefe caído ou o faroleiro morto, o medo sai da tela
    ap = pv?.apagao ?? 0; // no apagão a luz do lugar morre; fica só a lanterna, menor
  if (ap) { luzes.splice(0, luzes.length, ...luzes.map(([x, y, r, k]) => [x, y, r, k * (1 - ap * 0.97)])); escuro *= 1 - ap * 0.96; } // cópias: algumas luzes são do cenário
  // a chama é a vida e a luz: quanto menor, mais escura a rua
  luzes.push([f.x - f.lado * (cinto ? 8 : 12), f.y - (cinto ? 5 : 9) - salto, (42 + vida * 108) * brilho * w.ef.luz + Math.sin(t * 7) * 2, f.estado === 'morto' ? 0.12 : (0.42 + vida * 0.55) * (brilho + 1) / 2 * (1 - (cinema.oculto ?? 0))]);
  if (M.lanterna === 'lente' && f.estado !== 'morto') for (let i = 1; i < 6; i++) luzes.push([f.x + f.lado * i * 24, f.y - 8, 24 + i * 3, 0.26 * brilho * (1 - i / 8) * (0.4 + vida * 0.6)]);
  if (ap) luzes.splice(0, luzes.length, ...luzes.map(([x, y, r, k]) => [x, y, r * (1 - ap * 0.4), k]));
  if (w.sinal > 0) escuro += 3.2 * Math.min(1, w.sinal);
  if (pv?.congelado) { const r = rosto(w); if (r) luzes.push([r[0] + MG - cam, r[1] + 30, 70, 0.45], [r[0] + MG - cam, r[1] + 4, 34, 0.25]); } // no grito, uma luz de baixo acende o rosto
  b.ox = bairro ? MG : 0; for (const l of luzes) l[0] += MG - cam;
  if (bairro) frenteDoBairro(b, bairro, t);
  else { largo.cola(b, MG); if (MG) margens(largo, semGente, MG); }
  paint(g, largo, (0.1 + vida * 0.12 * brilho) * escuro, luzes, feixe && MG ? { ...feixe, x: (feixe as { x: number }).x + MG } : feixe);
  const s = opcoes.tremor ? Math.round(w.tremor) : 0; // há quem enjoe: as opções desligam o tremor
  if (s) g.drawImage(g.canvas, Math.round((H(t * 60, 1) - 0.5) * s), Math.round((H(t * 60, 2) - 0.5) * s));
  g.setTransform(vista.w / 320, 0, 0, 1, 0, 0); // chuva, poeira e películas cobrem a tela toda
  if (bairro) { neblina(g, bairro.def.id, t, cam); arDoBairro(g, bairro, t); desenhaRaio(g, bairro.def.id, t); }
  else if (w instanceof Salina) arDaSalina(g, w, t);
  else if (w instanceof Arena && w.fase2) peliculaDeSangue(g, w, t);
  else if (w instanceof Arena) poeira(g, t);
  else if (w instanceof CemiterioDeNavios && w.fase2) { peliculaAfogada(g, w, t); rain(g, t, 110, 320, 180, CHUVA_DE_SANGUE); } // chove sangue sobre o cemitério
  else rain(g, t, w instanceof Cisterna ? 12 : w instanceof FimDoMundo ? (w.venceu ? 0 : 110) : 60, 320, 180); // na cisterna só goteja
  if (w instanceof Cisterna && w.fase2) peliculaDeFebre(g, w, t);
  else if (w instanceof Salina && w.fase2 && w.v.estado !== 'morto') peliculaDeSal(g, w, t);
  else if (w instanceof FimDoMundo && w.fase >= 2 && w.c.estado !== 'morto') peliculaDoAbismo(g, w, t);

  if (ap) apagaoNaTela(g, w, ap, t, MG - cam, f.x - f.lado * 10 + MG - cam, f.y - 8); // por cima do ar e da chuva
  if (pv && f.estado !== 'morto') coracaoNaTela(g, pv.medo, pv.batida);
  if (vida < 0.3 && f.estado !== 'morto') { // chama quase no fim: a borda da tela arde
    const a = (0.3 - vida) / 0.3 * 0.5 + 0.2 + Math.sin(t * 6) * 0.08; g.fillStyle = '#7c321d';
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const d = Math.min(x, y, 319 - x, 179 - y); if (d > 13) { if (y > 13 && y < 166) x = Math.max(x, 305); continue; } if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < a * (1 - d / 14)) g.fillRect(x, y, 1, 1); }
  }

  g.setTransform(1, 0, 0, 1, MG, 0); // daqui em diante, em posição da cena do meio: painel, barras, setas
  if (f.estado === 'abrindo') {
    g.fillStyle = '#060a0f'; g.fillRect(f.x - cam - 13, f.y - 42, 26, 4);
    g.fillStyle = '#f2c94c'; g.fillRect(f.x - cam - 12, f.y - 41, 24 * Math.min(1, f.t / FAROLEIRO.abrirArca), 2);
  }
  const letraE = (x: number, y: number) => {
    if (TOQUE) { // no celular o botão Abrir aparece sozinho; aqui basta uma seta
      const s = Math.round(Math.sin(t * 5));
      for (const [c, o] of [['#060a0f', 1], ['#ffc64a', 0]] as const) { g.fillStyle = c; for (let i = 0; i < 5; i++) g.fillRect(x - cam - 4 + i - o, y - 42 + i + s - o, 9 - i * 2 + o * 2, 1 + o * 2); }
      return;
    }
    // sobre o que dá para abrir ou acender
    g.fillStyle = '#060a0f'; g.fillRect(x - cam - 5, y - 42, 11, 11);
    g.fillStyle = '#efe4bf'; g.fillRect(x - cam - 2, y - 40, 1, 7);
    for (const q of [40, 37, 34]) g.fillRect(x - cam - 2, y - q, 5, 1);
  };
  if (bairro) { // prêmios no chão, e o que acabou de ser pego subindo sobre a cabeça
    for (const p of bairro.premios) if (Math.abs(p.x - cam - 160) < 180 + MG) desenhaPremio(g, cam, p.x, p.y, p.item, t);
    if (bairro.pegando) desenhaPremio(g, cam, f.x, f.y, bairro.pegando.item, t, bairro.pegando.t / PEGA);
  }
  if (f.estado === 'livre') {
    const p = bairro?.ponto, pr = bairro?.premioPerto;
    if (pr) letraE(pr.x, pr.y - 4);
    else if (p) letraE(p.x, p.y - (p.tipo === 'nicho' ? 22 : p.tipo === 'emPe' || p.tipo === 'cofre' ? 6 : 0)); else if (w.pertoDaArca) letraE(A.x, A.y);
    else if (bairro?.sopro) letraE(bairro.sopro.x, bairro.sopro.y - 22);
    else if (bairro && (bairro.pertoDoFarolete || bairro.noDescanso)) letraE(bairro.def.farolete.x, bairro.def.farolete.y - 38);
    else if (bairro?.pertoDaPagina) letraE(bairro.def.pagina.x, bairro.def.pagina.y + 14);
  }
  if (!w.chefeCaiu && w instanceof Arena) vidaChefe(g, 'A SINEIRA', w.s.vida / SINEIRA.vida);
  if (!w.chefeCaiu && w instanceof CemiterioDeNavios) vidaChefe(g, 'O NAUFRAGADOR', w.n.vida / NAUFRAGADOR.vida);
  if (!w.chefeCaiu && w instanceof Cisterna) vidaChefe(g, 'O ENCHARCADO', w.a.vida / AGUADEIRO.vida);
  if (!w.chefeCaiu && w instanceof Salina) vidaChefe(g, 'A VIUVA DO SAL', w.v.vida / VIUVA.vida);
  const louco = w instanceof FimDoMundo ? w.loucura : 0; enlouquece(g, louco, t);
  if (w instanceof FimDoMundo && !w.venceu) vidaChefe(g, 'CTHULHU', w.c.vida / CTHULHU.vida, 3);
  if (pv?.congelado) { gritoNaTela(g, w, pv.grito, MG); return g.setTransform(T0); } // no grito não há painel: só o rosto
  if (!cinema.semPainel) hud(g, louco > 0.45 ? Math.abs(Math.sin(t * 1.7)) : vida, t, f.folego / FAROLEIRO.folego, f.recuperavel / FAROLEIRO.chama, f);
  if (cinema.semPainel) return g.setTransform(T0);
  if (bairro?.aviso) avisoNoPainel(g, bairro.aviso.item, bairro.aviso.qtd, bairro.aviso.t / AVISO);
  // arma nova e item do cinto no painel; material recém-achado sobe do lado
  if (f.arma !== 'arpao' && f.arma !== 'gancho') { g.fillStyle = '#060a0f'; g.fillRect(30, 20, 20, 14); g.fillStyle = '#1d343c'; g.fillRect(31, 21, 16, 12); g.drawImage(telaDoItem(f.arma), 3, 4, 16, 14, 31, 20, 16, 14); }
  const n = M.cinto[M.usa], x0 = 52 + Math.min(6, f.frascos) * 7; g.fillStyle = '#060a0f'; g.fillRect(x0, 20, 23, 14); g.fillStyle = '#1d343c'; g.fillRect(x0 + 1, 21, 15, 12); g.globalAlpha = n ? 1 : 0.35; g.drawImage(telaDoItem(M.usa), 3, 5, 16, 12, x0 + 1, 21, 15, 12); g.globalAlpha = 1;
  text(g, String(Math.min(9, n)), x0 + 18, 25, n ? '#efe4bf' : '#4f5f56');
  if (w.caiu && (w.caiu.t += dt) < 1.4) g.drawImage(telaDoItem(w.caiu.q), Math.round(f.x - cam - 11), Math.round(f.y - 66 - w.caiu.t * 8));
  if (bairro?.temChave) { g.fillStyle = '#060a0f'; g.fillRect(x0 + 25, 20, 11, 14); g.fillStyle = '#e0803a'; g.fillRect(x0 + 28, 22, 5, 4); g.fillRect(x0 + 30, 26, 1, 6); g.fillRect(x0 + 31, 29, 2, 1); g.fillRect(x0 + 31, 31, 2, 1); g.fillStyle = '#060a0f'; g.fillRect(x0 + 30, 23, 1, 2); }
  g.setTransform(T0);
}
