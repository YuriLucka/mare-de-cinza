// Teste do mapa: uma rua larga, com a câmera que segue o faroleiro.
import { Buf, paint } from '../src/arte/pixel.js';
import { G, keeper, arma, redeiro, moreia, sineira } from '../src/arte/figuras.js';
import { nave, portaIgreja, LARGA, PORTA, LUZES } from '../src/arte/cenario.js';
import { compoe, luzesDaRua, estacas } from '../src/desenhoRua';
import { rain, poeira } from '../src/arte/hud.js';

const LUGARES: [number, string][] = [[0, 'Casario'], [390, 'Mercado de peixe'], [620, 'Mureta da doca'], [950, 'Adro da igreja']];
const PASSO = 62, TROCA = 0.5;
let dentro: any;

export class Passeio {
  x = 60; y = 132; lado = 1; cam = 0; igreja = false; andando = false; espera = 0;
  sozinho = true; dir = { x: 0, y: 0 };
  private troca = 0; private aoMeio: (() => void) | null = null;
  private b: any = new Buf(320, 180);
  constructor() { dentro ??= nave(); }

  get lugar() { return this.igreja ? 'Igreja dos sinos: câmera travada, porta fechada' : [...LUGARES].reverse().find(l => this.x >= l[0])![1]; }
  recomeca() { this.x = 60; this.y = 132; this.lado = 1; this.cam = 0; this.igreja = false; this.espera = 0; this.troca = 0; this.aoMeio = null; }
  private apaga(f: () => void) { this.troca = TROCA; this.aoMeio = f; }

  passo(dt: number) {
    if (this.troca > 0) { // a tela escurece, o lugar muda, a tela volta
      this.troca -= dt; if (this.troca <= TROCA / 2 && this.aoMeio) { this.aoMeio(); this.aoMeio = null; }
      this.andando = false; return;
    }
    let { x, y } = this.dir;
    if (this.sozinho) {
      if (this.igreja) { this.espera += dt; x = this.x < 70 ? 1 : 0; y = 0; if (this.espera > 4.5) return this.apaga(() => this.recomeca()); }
      else { x = Math.abs(PORTA - this.x) < 2 ? 0 : 1; y = this.x > PORTA - 70 ? -0.7 : Math.sin(this.x * 0.012) * 0.3; }
    }
    this.andando = !!(x || y); if (x) this.lado = x > 0 ? 1 : -1;
    const n = Math.hypot(x, y) || 1;
    this.x = Math.max(14, Math.min((this.igreja ? 320 : LARGA) - 14, this.x + x / n * PASSO * dt));
    this.y = Math.max(this.igreja ? 92 : 98, Math.min(170, this.y + y / n * PASSO * 0.8 * dt));
    if (!this.igreja && this.y < 102 && Math.abs(this.x - PORTA) < 16) return this.apaga(() => { this.igreja = true; this.x = 34; this.y = 140; this.lado = 1; this.cam = 0; this.espera = 0; });
    if (this.igreja) { this.cam = 0; return; }
    // olha um pouco à frente e chega com suavidade
    const alvo = Math.max(0, Math.min(LARGA - 320, this.x - 160 + this.lado * 30));
    this.cam += (alvo - this.cam) * (1 - Math.exp(-3.2 * dt));
  }

  desenha(g: CanvasRenderingContext2D, t: number) {
    const b = this.b, c = Math.round(this.cam), coisas: [number, () => void][] = [], luzes: number[][] = [];
    if (this.igreja) {
      b.copy(dentro); luzes.push(...LUZES.nave, [222, 70, 100, 0.34]);
      coisas.push([132, () => { b.shade(222, 133, 42, 9, -1.3); b.spr(222, 132, (q: any) => sineira(q, t), { grande: true, flip: true }); }]);
      coisas.push([0, () => { for (let i = 0; i < 4; i++) b.rect(1 + i * 4, 84, 2, 60, 'rust', 0.6); for (const y of [90, 112, 134]) b.rect(0, y, 16, 2, 'rust', 1); }]);
    } else {
      compoe(b, this.cam); luzes.push(...luzesDaRua(this.cam, t).map(([x, ...r]) => [x - c, ...r]));
      b.spr(PORTA - c, 88, portaIgreja(true)); luzes.push([PORTA - c, 70, 46, 0.8]);
      const bicho = (x: number, y: number, vaivem: number, f: (q: any) => void) => {
        const X = x + Math.sin(t * 0.35 + x) * vaivem - c; if (X < -50 || X > 370) return;
        coisas.push([y, () => { b.shade(X, y + 1, 17, 4); b.spr(X, y, f, { flip: Math.cos(t * 0.35 + x) > 0 }); }]); luzes.push([X, y - 14, 32, 0.16]);
      };
      bicho(480, 116, 26, q => redeiro(q, t * 3)); bicho(800, 158, 40, q => moreia(q, t * 6)); bicho(1040, 114, 22, q => redeiro(q, t * 3 + 2));
    }
    const X = Math.round(this.x) - c, Y = this.y;
    coisas.push([Y, () => {
      Object.assign(G, { coat: 'oil', passo: this.andando ? t * 12 : 0, solto: false });
      b.shade(X, Y + 1, 13, 4);
      b.spr(X, Y, (q: any) => { keeper(q, 'bare', 1, t); arma(q, { arma: 'arpao', forma: 0, golpe: null, estado: 'livre', t: 0, seq: 0, corrente: 0 }); }, { flip: this.lado === -1 });
    }]);
    coisas.sort((p, q) => p[0] - q[0]).forEach(q => q[1]());
    if (!this.igreja) estacas(b, this.cam);
    luzes.push([X - this.lado * 12, Y - 9, 138 + Math.sin(t * 7) * 2, 0.9]);
    paint(g, b, 0.2, luzes); this.igreja ? poeira(g, t) : rain(g, t, 60, 320, 180);
    if (this.troca > 0) { g.fillStyle = `rgba(6,10,15,${Math.min(1, (1 - Math.abs(this.troca / TROCA * 2 - 1)) * 1.6)})`; g.fillRect(0, 0, 320, 180); }
  }
}
