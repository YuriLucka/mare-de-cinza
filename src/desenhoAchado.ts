// Achados: o prêmio que espera na boca da passagem, a subida quando o faroleiro pega
// e o aviso curto no painel. Posições em coordenada de mundo; cam desloca.
import { H } from './arte/pixel.js';
import { tela as telaDoItem } from './arte/itens.js';

type Coisa = [number, () => void];

/** Antes de pegar: luz no chão, poeira dourada subindo. Desenho no quadro (antes da luz). */
export function brilhoDoPremio(b: any, coisas: Coisa[], luzes: number[][], x: number, y: number, t: number) {
  luzes.push([x, y - 10, 34 + Math.sin(t * 3) * 4, 0.55]);
  coisas.push([y - 1, () => {
    b.shade(x, y, 9, 2, -0.8);
    for (let i = 0; i < 7; i++) { const k = (t * 0.7 + H(i, 3)) % 1; b.p(x + (H(i, 5) - 0.5) * 16 + Math.sin(t * 2 + i) * 2, y - 4 - k * 22, k < 0.6 ? 'fire' : 'ember', 1 - k * 2); }
  }]);
}

/** O item, por cima de tudo: flutua no chão (k = 0) ou sobe girando sobre a cabeça (k de 0 a 1). */
export function desenhaPremio(g: CanvasRenderingContext2D, cam: number, x: number, y: number, item: string, t: number, k = 0) {
  const c = telaDoItem(item), X = x - cam, sobe = k > 0;
  const Y = sobe ? y - 46 - Math.min(1, k * 2.2) * 12 : y - 18 + Math.round(Math.sin(t * 2.6) * 2);
  if (sobe) { // raios atrás, girando devagar
    g.save(); g.translate(X, Y); g.rotate(t * 0.9); const a = Math.min(1, k * 3) * (1 - Math.max(0, k - 0.75) * 4);
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = `rgba(255,214,120,${0.22 * a})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3, -22); g.lineTo(3, -22); g.fill(); }
    g.restore();
  }
  const giro = sobe ? Math.cos(k * Math.PI * 4) : 1, l = Math.max(2, Math.round(22 * Math.abs(giro))); // de frente, de lado, de frente
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = sobe ? 1 - Math.max(0, k - 0.85) / 0.15 : 1;
  g.drawImage(c, Math.round(X - l / 2), Math.round(Y - 11), l, 22); g.restore();
}

/** Aviso que desce do painel: o ícone do que entrou e, em pontos, quantos. k: 0 a 1 do tempo dele. */
export function avisoNoPainel(g: CanvasRenderingContext2D, item: string, qtd: number, k: number) {
  const desce = Math.min(1, k * 6), some = Math.max(0, (k - 0.8) / 0.2), y = Math.round(34 + desce * 6), x = 6;
  g.save(); g.globalAlpha = 1 - some;
  g.fillStyle = '#060a0f'; g.fillRect(x, y, 28, qtd > 1 ? 30 : 26); g.fillStyle = '#f2c94c'; g.fillRect(x, y, 2, qtd > 1 ? 30 : 26);
  g.imageSmoothingEnabled = false; g.drawImage(telaDoItem(item), x + 4, y + 2);
  // a quantidade em pontinhos, não em letra: a frase legível fica na mensagem em HTML
  for (let i = 0; i < Math.min(qtd, 5); i++) g.fillRect(x + 15 - Math.min(qtd, 5) * 2 + i * 4, y + 25, 3, 2);
  g.restore();
}
