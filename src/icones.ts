// Ícones e molduras dos botões de toque, desenhados pixel a pixel.
type Cor = string;
type Ponto = (x: number, y: number, c: Cor, w?: number, h?: number) => void;
type Linha = (x0: number, y0: number, x1: number, y1: number, c: Cor, w?: number) => void;
type Elipse = (x: number, y: number, rx: number, ry: number, c: Cor) => void;
type Desenho = (p: Ponto, l: Linha, e: Elipse) => void;

const TINTA = '#060a0f', OSSO = '#efe4bf', CINZA = '#8a9384', FERRO = '#b9c2ac', LATAO = '#dcb95a', LATAO2 = '#8d8f52';
const MADEIRA = '#a3753f', MADEIRA1 = '#c9975a', MADEIRA2 = '#7d5429', FOGO = '#ffc64a', BRASA = '#f0802a', QUENTE = '#fff3c0';
const OCRE = '#e0a52e', OCRE2 = '#a86f1f', MAR = '#4f9a96', FUNDO = '#102a33', FUNDO2 = '#0b1d26';

/** Desenha numa grade n por n e devolve a imagem; o contorno escuro entra sozinho. */
function pinta(n: number, f: Desenho, contorno = true) {
  const m: (Cor | undefined)[] = Array(n * n), dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n;
  const p: Ponto = (x, y, c, w = 1, h = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (dentro(X, Y)) m[Y * n + X] = c; }
  };
  const l: Linha = (x0, y0, x1, y1, c, w = 1) => { const q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= q; i++) p(x0 + (x1 - x0) * i / q, y0 + (y1 - y0) * i / q, c, w, w); };
  const e: Elipse = (x, y, rx, ry, c) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / (rx + 0.4)) ** 2 + (j / (ry + 0.4)) ** 2 <= 1) p(x + i, y + j, c); };
  f(p, l, e);
  const tela = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = tela.getContext('2d')!;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const borda = contorno && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => dentro(x + i, y + j) && m[(y + j) * n + x + i]);
    const c = m[y * n + x] ?? (borda ? TINTA : undefined);
    if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
  }
  return tela.toDataURL();
}

const DESENHO = {
  arpao: (p, l) => { l(2, 17, 13, 6, MADEIRA, 2); l(2, 17, 12, 7, MADEIRA1); l(12, 7, 17, 2, OSSO, 2); p(17, 2, QUENTE); p(10, 5, FERRO, 3, 1); p(14, 9, FERRO, 1, 3); p(5, 13, LATAO, 2, 2); },
  ganchos: (p, l) => { for (const x of [4, 12]) { l(x, 18, x, 10, MADEIRA, 2); p(x, 10, LATAO, 2, 1); l(x, 9, x, 4, OSSO); l(x + 1, 3, x + 3, 3, OSSO); p(x + 4, 4, OSSO, 1, 3); p(x + 3, 7, CINZA); } },
  frasco: (p, _l, e) => { p(8, 1, MADEIRA, 4, 3); p(8, 4, FERRO, 4, 2); e(10, 12, 6, 6, '#2d5f63'); e(10, 14, 5, 4, BRASA); e(10, 14, 3, 2, FOGO); p(6, 9, '#a8f0d8', 1, 4); p(10, 13, QUENTE, 1, 2); },
  esquiva: (p, l, e) => { // bota em disparada
    p(9, 2, OCRE, 6, 8); p(13, 2, OCRE2, 2, 8); p(8, 2, OSSO, 8, 2); e(13, 12, 4, 2, OCRE); p(9, 9, OCRE, 6, 5); p(8, 15, OCRE2, 11, 2); l(1, 5, 5, 5, MAR); l(0, 9, 6, 9, OSSO); l(2, 13, 5, 13, MAR);
  },
  forma: (p, l) => { // a arma que se abre: duas setas em giro
    l(5, 4, 13, 4, LATAO, 2); p(13, 1, LATAO, 1, 8); p(14, 2, LATAO, 1, 6); p(15, 3, LATAO, 1, 4); p(16, 4, LATAO, 1, 2); p(3, 4, LATAO, 2, 2);
    l(6, 14, 14, 14, OSSO, 2); p(6, 11, OSSO, 1, 8); p(5, 12, OSSO, 1, 6); p(4, 13, OSSO, 1, 4); p(3, 14, OSSO, 1, 2); p(16, 14, OSSO, 2, 2);
  },
  trocar: (p, l) => { l(3, 16, 14, 5, MADEIRA, 2); l(14, 4, 17, 1, OSSO, 2); l(16, 17, 6, 7, MADEIRA, 2); l(5, 6, 3, 3, OSSO); l(4, 2, 7, 2, OSSO); p(8, 3, OSSO, 1, 3); p(9, 10, LATAO, 3, 3); },
  abrir: p => { p(2, 5, MADEIRA, 16, 5); p(3, 3, MADEIRA, 14, 2); p(2, 11, MADEIRA2, 16, 6); p(4, 3, LATAO, 2, 14); p(14, 3, LATAO, 2, 14); p(2, 10, TINTA, 16, 1); p(8, 8, LATAO, 4, 5); p(9, 10, TINTA, 2, 2); },
  acender: (p, l, e) => { l(3, 18, 9, 11, MADEIRA, 2); e(12, 8, 4, 5, BRASA); e(12, 9, 3, 3, FOGO); p(12, 1, BRASA, 1, 3); p(14, 2, FOGO, 1, 2); p(11, 8, QUENTE, 2, 3); },
  bolsa: (p, l, e) => { l(5, 7, 7, 2, LATAO2); l(7, 2, 12, 2, LATAO2); l(12, 2, 14, 7, LATAO2); e(10, 12, 7, 6, MADEIRA); p(3, 8, MADEIRA1, 14, 4); p(4, 12, MADEIRA2, 12, 1); p(8, 10, LATAO, 4, 4); p(9, 11, TINTA, 2, 2); },
  pausa: p => { p(5, 4, OSSO, 4, 12); p(12, 4, OSSO, 4, 12); p(8, 4, CINZA, 1, 12); p(15, 4, CINZA, 1, 12); },
} satisfies Record<string, Desenho>;
export type Icone = keyof typeof DESENHO;

const guardados = new Map<string, string>();
const uma = (chave: string, f: () => string) => { let v = guardados.get(chave); if (!v) guardados.set(chave, v = f()); return v; };
export const icone = (nome: Icone) => uma(nome, () => pinta(20, DESENHO[nome]));

/** Moldura redonda de latão, como uma vigia de navio. n: lado em pixels de arte. */
export const moldura = (n: number, apertado: boolean) => uma(`moldura${n}${apertado}`, () => pinta(n, p => {
  const c = (n - 1) / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x - c, dy = y - c, r = Math.hypot(dx, dy), luz = (-dx - dy) / n, xadrez = (x + y) % 2;
    if (r > c + 0.2) continue;
    if (r > c - 1) p(x, y, TINTA);
    else if (r > c - 3) p(x, y, apertado ? (luz > 0 ? QUENTE : FOGO) : luz > 0.25 || (luz > 0.05 && xadrez) ? LATAO : luz > -0.3 ? LATAO2 : '#4a7462');
    else if (r > c - 4) p(x, y, TINTA);
    else p(x, y, apertado ? (r < c * 0.45 || xadrez ? '#7a4a1c' : '#4d2f18') : dy < -c * 0.25 && xadrez ? '#1d4850' : r > c * 0.65 ? FUNDO2 : FUNDO);
  }
  for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) p(c + i * (c - 2), c + j * (c - 2), TINTA); // rebites
}, false));

/** Base do analógico: o anel de dentro marca até onde se anda devagar. */
export const base = () => uma('base', () => pinta(64, p => {
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const dx = x - 31.5, dy = y - 31.5, r = Math.hypot(dx, dy), xadrez = (x + y) % 2;
    if (r > 31.5) continue;
    if (r > 30) p(x, y, TINTA);
    else if (r > 28) p(x, y, dx + dy < 0 ? LATAO : LATAO2);
    else if (r > 27) p(x, y, TINTA);
    else if (r > 11 && r < 12.1 && xadrez) p(x, y, CINZA);
    else if (xadrez) p(x, y, FUNDO2);
  }
  for (let i = 0; i < 4; i++) for (let j = -i; j <= i; j++) { p(31.5 + j, 5 + i, OSSO); p(31.5 + j, 58 - i, OSSO); p(5 + i, 31.5 + j, OSSO); p(58 - i, 31.5 + j, OSSO); } // setas
}, false));
