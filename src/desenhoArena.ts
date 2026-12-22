// Desenho da arena e da Sineira.
import { meioSino, ajoelhada, coroa } from './arte/mortes.js';
import { TOQUE } from './toque';
import { desenhaPeca, fase, kMorte } from './desenhoMorte';
import { Buf, H } from './arte/pixel.js';
import { sineira, badalo, cavalete } from './arte/figuras.js';
import { nave } from './arte/cenario.js';
import { text } from './arte/hud.js';
import type { Arena } from './jogo/arena';
import { SINEIRA as R } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoArena: any = nave();
export const fundoProfano: any = nave(true);

// Segunda metade da luta: o sangue escorre do alto das paredes e pinga do teto, e as poças crescem.
const desde = new WeakMap<Arena, number>();
function sangra(w: Arena, b: any, t: number) {
  if (!desde.has(w)) desde.set(w, t);
  const d = t - desde.get(w)!;
  for (let i = 0; i < 26; i++) { // filetes pela parede
    const x = Math.round(6 + H(i, 71) * 308), max = 24 + H(i, 73) * 50, ate = Math.min(max, (d - H(i, 74) * 4) * (5 + H(i, 72) * 9));
    if (ate <= 0) continue;
    for (let y = 0; y < ate; y++) { const g = Math.round(Math.sin(y * 0.21 + i) * 0.6); b.p(x + g, y, 'sangue', 1.6 - y / 110); if (y < ate * 0.8 && H(i, y >> 2) > 0.35) b.p(x + g + 1, y, 'sangue', 0.8); }
    b.rect(x - 1 + Math.round(Math.sin(ate * 0.21 + i) * 0.6), ate - 1, 2, 2 + Math.round(Math.sin(t * 3 + i) + 1) / 2, 'sangue', 1.8); // a gota que engorda na ponta
    if (ate >= max) { // pinga da ponta até o pé da parede
      const chao = 76 + H(i, 75) * 6, p = (d * (0.7 + H(i, 76) * 0.5) + H(i, 77)) % 1, y = ate + (chao - ate) * p * p;
      if (p < 0.92) b.rect(x, y, 1, 2, 'sangue', 1.6); else for (const k of [-2, -1, 1, 2]) b.p(x + k, chao - (2 - Math.abs(k)), 'sangue', 1.4);
      b.ell(x, chao, Math.min(6, 1 + d * 0.25 * (0.5 + H(i, 78))), Math.min(2, 0.6 + d * 0.06), 'sangue', 0.9);
    }
  }
  for (let i = 0; i < 9; i++) { // gotas que caem do teto no meio da nave
    const x = 30 + H(i, 81) * 260, chao = 96 + H(i, 82) * 74, ciclo = 1.4 + H(i, 83) * 1.6, p = ((d + H(i, 84) * ciclo) % ciclo) / ciclo;
    if (d < H(i, 85) * 6) continue;
    b.ell(x, chao, Math.min(9, 1.5 + d * 0.22 * (0.4 + H(i, 86))), Math.min(3.2, 0.8 + d * 0.08), 'sangue', 0.7 + Math.sin(t * 1.3 + i) * 0.15);
    if (p < 0.8) { const y = chao * (p / 0.8) ** 2; b.rect(x, y - 3, 1, 3, 'sangue', 1.5); b.p(x, y, 'sangue', 2.2); }
    else if (p < 0.92) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, r = (p - 0.8) * 60; b.p(x + Math.cos(a) * r, chao + Math.sin(a) * r * 0.35 - Math.sin((p - 0.8) * 26) * 3, 'sangue', 1.8); }
  }
}

export const anel = (b: any, x: number, y: number, r: number, m: string, falha: number, t = 0) => {
  for (let a = 0, n = Math.ceil(r * 5); a < n; a++) { const z = a / n * 6.283; if (H(a, Math.floor(t * 8)) > falha) b.p(x + Math.cos(z) * r, y + Math.sin(z) * r / 1.8, m); }
};

/** Película vermelha e escura sobre a nave enquanto o sino sangra; entra devagar e pulsa como um coração. */
export function peliculaDeSangue(g: CanvasRenderingContext2D, w: Arena, t: number) {
  const k = Math.min(1, (t - (desde.get(w) ?? t)) / 2.5) * (0.92 + Math.sin(t * 2.4) * 0.08);
  if (k <= 0) return;
  g.save(); g.globalAlpha = k;
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(206,118,118)'; g.fillRect(0, 0, 320, 180);
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(160, 100, 60, 160, 100, 210); v.addColorStop(0, 'rgba(40,0,4,0)'); v.addColorStop(1, 'rgba(30,0,4,0.55)');
  g.fillStyle = v; g.fillRect(0, 0, 320, 180); g.restore();
}

export function desenhaArena(w: Arena, b: InstanceType<typeof Buf> & any, coisas: Coisa[], luzes: number[][], t: number) {
  const s = w.s, e = s.estado, morta = e === 'morta', k = e === 'preparaVarrida' ? Math.min(1, s.t / (R.varrida.prepara * 0.6)) : 0;
  for (const q of w.sinos) {
    const toca = q.tocando > 0;
    coisas.push([q.y, () => { b.shade(q.x, q.y, 17, 4); b.spr(q.x, q.y, cavalete(toca ? Math.sin(t * 16) * 4 : 0)); }]);
    luzes.push([q.x, q.y - 22, toca ? 60 : 40, toca ? 0.8 : q.recarga > 0 ? 0.1 : 0.4]); // sino apagado está recarregando
  }
  // onde ela acha que você está
  const o = w.ouvido;
  if (!morta && o.idade < 2.2) coisas.push([-1, () => anel(b, o.x, o.y, 9 + Math.sin(t * 8) * 2, 'eye', 0.25 + o.idade * 0.3, t)]);
  if (e === 'salto' || e === 'preparaSalto') coisas.push([-1, () => { b.shade(s.para.x, s.para.y, 32, 13, -1.4); anel(b, s.para.x, s.para.y, R.salto.alcance, 'ember', 0.35, t); }]);
  for (const q of w.ondasSom) coisas.push([-1, () => { anel(b, q.x, q.y, q.r, q.dano ? 'fire' : 'eye', q.dano ? 0.15 : 0.55, t); if (q.dano) anel(b, q.x, q.y, q.r - 3, 'ember', 0.4, t); }]);

  if (w.fase2 || morta) sangra(w, b, t);
  if (morta) { morte(w, b, coisas, luzes, t); return; }
  const treme = e === 'atordoada' ? Math.round(Math.sin(t * 30) * 1.5) : e === 'dobre' ? Math.round(Math.sin(t * 50)) : 0;
  const X = s.x + treme, Y = s.y - s.altura, L = s.lado;
  // mão e badalo acompanham o golpe
  let mao = [43, -84], bola = { x: X + L * 66, y: s.y + 4, z: s.altura };
  if (e === 'preparaVarrida') { mao = [43 - 11 * k, -84 - 32 * k]; bola = { x: X + L * (66 - 96 * k), y: s.y - 4, z: 70 * k }; }
  else if (e === 'varrida') { const q = w.badalo; bola = { x: q.x, y: q.y, z: 3 }; mao = [Math.max(14, Math.cos(q.a) * 46), -80 + Math.sin(q.a) * 14]; }
  else if (e === 'volta' || e === 'atordoada') mao = [40, -66];
  coisas.push([s.y, () => {
    b.shade(s.x, s.y + 1, 42 - s.altura * 0.4, 9, -1.3);
    b.spr(X, Y, (q: any) => sineira(q, e === 'atordoada' ? t * 5 : t, mao, w.fase2, e === 'dobre' || e === 'preparaDobre'), {
      grande: true, flip: L === -1, claro: s.flash > 0 ? 2 : 0, falha: morta ? s.t / 2.6 : 0,
      sy: morta ? Math.max(0.3, 1 - s.t * 0.25) : e === 'preparaSalto' ? 0.9 : e === 'atordoada' ? 0.93 : 1,
    });
  }]);
  if (!morta) coisas.push([bola.y + 0.1, () => {
    b.shade(bola.x, bola.y + 1, 9, 3);
    const hx = X + L * mao[0], hy = Y + mao[1], by = bola.y - bola.z;
    b.chain([[hx, hy], [(hx + bola.x) / 2, (hy + by - 16) / 2 + 9], [bola.x, by - 17]], 'bone');
    b.spr(bola.x, by, badalo, { claro: e === 'preparaVarrida' && k >= 1 ? 1.5 : 0 });
  }]);
  luzes.push([s.x, s.y - 60, 100, 0.34]);
  if (k >= 1) luzes.push([bola.x, bola.y - bola.z, 40, 0.5]); // clarão avisa a varrida
  if (w.fase2 && !morta) luzes.push([s.x + L * 6, Y - 22, 50, e === 'dobre' || e === 'preparaDobre' ? 0.9 : 0.35]);
}

/** O sino racha, toca uma última vez e se abre; ela ajoelha e vira bronze; a borda rola até o chão. */
function morte(w: Arena, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const s = w.s, k = kMorte(s.t), L = s.lado;
  if (k < 0.5) {
    const treme = Math.round(Math.sin(t * 50) * (1 + k * 2));
    coisas.push([s.y, () => { b.shade(s.x, s.y + 1, 42, 9, -1.3); b.spr(s.x + treme, s.y, (q: any) => sineira(q, t, [40, -66], true, k > 0.25), { grande: true, flip: L === -1, claro: k > 0.24 && k < 0.3 ? 2 : 0 }); }]);
    if (k > 0.25) coisas.push([300, () => { for (const d of [0, 7]) anel(b, s.x, s.y - 40, (k - 0.25) * 420 - d, 'bronze', 0.2 + (k - 0.25) * 2.5, t); }]);
  } else {
    const a = fase(k, 0.5, 0.75), br = fase(k, 0.62, 0.92);
    coisas.push([s.y, () => { b.shade(s.x, s.y + 1, 48, 9, -1.3); b.spr(s.x, s.y, (q: any) => { meioSino(q, -1, a); meioSino(q, 1, a); ajoelhada(q, t, br); }, { grande: true, flip: L === -1, claro: k < 0.55 ? 1.5 : 0 }); }]);
  }
  const px = w.reliquia?.x ?? s.x + L * 30, py = w.reliquia?.y ?? s.y + 8;
  if (k >= 0.6 && k < 1) { const r = fase(k, 0.6, 1), x = s.x + L * (4 + 26 * r), y = s.y - 20 * (1 - r) * (1 - r) + 8 * r; coisas.push([y, () => b.spr(x, y, coroa)]); }
  else if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, px, py, 'badalo', t);
  luzes.push([s.x, s.y - 40, 70 + (k > 0.25 && k < 0.5 ? 60 : 0), 0.3]);
}

let tarde = { nome: '', k: 1, desde: 0 };
export function vidaChefe(g: CanvasRenderingContext2D, nome: string, k: number, partes = 2) {
  const r = (x: number, y: number, l: number, a: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, l, a); };
  const fim = TOQUE ? 226 : 260, x = 64 + nome.length * 4 + 2, l = fim - 3 - x; // no celular, os botões ocupam o canto direito
  r(60, 169, fim - 60, 9, '#060a0f'); text(g, nome, 63, 171, '#efe4bf');
  r(x, 171, l, 5, '#2b1515');
  // o que acabou de sair da barra fica claro por um instante
  const agora = performance.now() / 1000; if (tarde.nome !== nome || k > tarde.k) tarde = { nome, k, desde: agora };
  tarde.k = Math.max(k, tarde.k - Math.min(0.1, agora - tarde.desde) * Math.max(0.06, (tarde.k - k) * 2.2)); tarde.desde = agora;
  r(x, 171, Math.ceil(l * tarde.k), 5, '#efe4bf'); r(x, 171, Math.ceil(l * k), 5, '#b34f26'); r(x, 171, Math.ceil(l * k), 1, '#e0803a'); for (let i = 1; i < partes; i++) r(x + Math.round(l * i / partes), 171, 1, 5, '#060a0f');
}
