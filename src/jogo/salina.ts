// Luta contra a Viúva do Sal. Ela fareja a fumaça da lanterna: o vento decide quem acha quem.
import { Mundo, limita, type Alvo, type Entrada, type Lado } from './mundo';
import { dist } from './arena';
import { VIUVA as R, ARENA, BRASEIRO, BARULHO, FURIA, HABILIDADE as HAB } from './regras';

export type EstadoV = 'procura' | 'preparaCauda' | 'cauda' | 'preparaCristais' | 'preparaAbraco' | 'abraco' | 'preparaPranto' | 'preparaSome' | 'some' | 'volta' | 'rachada' | 'desmorona' | 'morto';
export interface CorpoV extends Alvo { estado: EstadoV; t: number; seq: number; pausa: number; mira: number; acertou: boolean; calado: number }
/** Baforada de fumaça. Lembra de onde saiu: é para lá que ela vai. */
export interface Fumo { x: number; y: number; t: number; dura: number; de: { x: number; y: number }; braseiro: boolean; desvio: number }
export interface Braseiro { x: number; y: number; aceso: number; recarga: number }
export interface Estatua { x: number; y: number; t: number }
/** Ponta de sal que vai brotar. t negativo: ainda é só aviso. */
export interface Cristal { x: number; y: number; t: number; raio: number; dano: number; brotou: boolean; estatua: boolean }

const VENTOS = [Math.PI, 0.45, Math.PI - 0.5, 0, Math.PI + 0.45, -0.5];
const gira = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Salina extends Mundo {
  v: CorpoV;
  fase2 = false;
  vento = Math.PI; ventoAlvo = Math.PI; trocaVento = 9;
  fumaca: Fumo[] = [];
  braseiros: Braseiro[] = [{ x: 62, y: 112, aceso: 0, recarga: 0 }, { x: 258, y: 112, aceso: 0, recarga: 0 }, { x: 160, y: 159, aceso: 0, recarga: 0 }];
  estatuas: Estatua[] = [{ x: 116, y: 134, t: 9 }, { x: 206, y: 152, t: 9 }, { x: 160, y: 104, t: 9 }];
  cristais: Cristal[] = [];
  sentido = { x: 72, y: 146, idade: 9, trava: 0 };
  salgado = 0;
  /** Estátua de onde ela vai sair, na segunda fase. */
  saida: Estatua | null = null;
  private entreFumos = 0; private qualVento = 0; private seqCoisa = -1; private seqAcerto = -1; private feriu = 0;

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 72, y: 146, temRede: true, frascos: 4 });
    this.v = { x: 226, y: 126, lado: -1, vida: R.vida, impacto: 0, flash: 0, raio: R.raio, pesado: true, estado: 'procura', t: 0, seq: 0, pausa: 1.5, mira: Math.PI, acertou: false, calado: 0 };
    this.msg = 'A Viúva fareja a sua fumaça. Olhe o vento, esconda-se atrás do sal e golpeie um braseiro para atraí-la.';
  }

  protected get alvos(): Alvo[] { return this.v.estado === 'morto' || this.v.estado === 'some' ? [] : [this.v]; }
  protected ondas() { /* luta única */ }
  protected multiplica() { return this.v.estado === 'rachada' ? R.danoRachada : this.v.estado === 'desmorona' ? 0.25 : 1; }

  private fuma(x: number, y: number, dura: number, braseiro = false, desvio = 0) { this.fumaca.push({ x, y, t: 0, dura, de: { x, y }, braseiro, desvio }); }
  private fareja(x: number, y: number, trava = 0) {
    if (this.sentido.trava > 0 && !trava) return;
    this.sentido = { x, y, idade: 0, trava };
  }
  protected barulho(forca: number) {
    const f = this.f;
    if (forca === BARULHO.acerto) this.seqAcerto = f.seq;
    if (forca === BARULHO.querosene) { // cheiro forte, para todo lado
      for (let i = 0; i < 10; i++) this.fuma(f.x, f.y, 4.5, false, (i - 4.5) * 0.3);
      if (dist(f.x, f.y, this.v.x, this.v.y) < 170) this.fareja(f.x, f.y);
    }
  }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0, f = this.f, x0 = f.x, y0 = f.y;
    super.passo(e, dt);
    if (parado) return;
    if (this.fase2 && this.v.vida > 0 && !this.chefeCaiu && this.v.estado !== 'preparaSome' && this.v.estado !== 'some') for (const q of this.estatuas) { // quem fica às suas costas anda
      const dx = f.x - q.x, dy = f.y - q.y, d = Math.hypot(dx, dy);
      if (Math.sign(q.x - f.x) === -f.lado && d > 1) { q.x += dx / d * HAB.estatuas.vel * dt; q.y += dy / d * HAB.estatuas.vel * 0.6 * dt; if (Math.random() < dt * 0.6) this.som('arrasta', q.x, q.y); }
      if (dist(f.x, f.y, q.x, q.y) < HAB.estatuas.toque && !this.lento) { this.lento = HAB.estatuas.lento; this.msg = 'Uma mão de sal segura o seu tornozelo.'; this.som('agarra', f.x, f.y); }
    }
    if (this.salgado > 0) { this.salgado -= dt; if (f.andando) { f.x = x0 + (f.x - x0) * R.lento; f.y = y0 + (f.y - y0) * R.lento; } }
    this.sentido.idade += dt; this.sentido.trava -= dt;
    this.venta(dt); this.sobe(dt); this.golpeiaCoisas();
    for (const q of this.braseiros) { q.aceso -= dt; q.recarga -= dt; }
    for (const q of this.estatuas) q.t += dt;
    this.corpo(dt); this.brotam(dt);
    this.prende(f);
  }

  private venta(dt: number) {
    if ((this.trocaVento -= dt) <= 0) {
      this.trocaVento = this.fase2 ? 5 : 9; this.qualVento = (this.qualVento + 1) % VENTOS.length; this.ventoAlvo = VENTOS[this.qualVento]; this.som('vento');
    }
    this.vento = gira(this.vento + limita(gira(this.ventoAlvo - this.vento), -2.4 * dt, 2.4 * dt));
  }

  private sobe(dt: number) {
    const f = this.f, v = this.v;
    if ((this.entreFumos -= dt) <= 0) {
      this.entreFumos = 0.16;
      if (f.estado !== 'morto' && !this.chefeCaiu) this.fuma(f.x, f.y, R.fumo.dura * this.ef.cheiro); // sem ninguém farejando, a lanterna não deixa rastro
      for (const q of this.braseiros) if (q.aceso > 0) {
        for (const k of [-0.9, 0, 0.9]) this.fuma(q.x, q.y, 4, true, k);
        if (dist(q.x, q.y, v.x, v.y) < BRASEIRO.alcance) this.fareja(q.x, q.y, 1);
      }
    }
    this.fumaca = this.fumaca.filter(q => {
      q.t += dt;
      const a = this.vento + q.desvio; q.x += Math.cos(a) * R.fumo.vel * dt; q.y += Math.sin(a) / 1.8 * R.fumo.vel * dt;
      if (this.estatuas.some(s => dist(q.x, q.y, s.x, s.y) < 14 && dist(q.de.x, q.de.y, s.x, s.y) > 14)) return false; // o sal segura a fumaça
      if (v.estado !== 'morto' && dist(q.x, q.y, v.x, v.y) < 24) { this.fareja(q.de.x, q.de.y, q.braseiro ? 1 : 0); return false; }
      return q.t < q.dura;
    });
  }

  private quebra(s: Estatua) { this.estatuas = this.estatuas.filter(q => q !== s); this.som('cristal', s.x, s.y); if (this.saida === s) this.saida = null; }

  private golpeiaCoisas() {
    const f = this.f;
    if (f.estado !== 'ataque' || !f.golpe || f.t < f.golpe.prepara || this.seqCoisa === f.seq || this.seqAcerto === f.seq) return;
    const alcance = Math.min(50, f.golpe.alcance + 8), pega = (q: { x: number; y: number }) => Math.abs(q.y - f.y) < 17 && (q.x - f.x) * f.lado > -12 && (q.x - f.x) * f.lado < alcance;
    const b = this.braseiros.find(q => q.recarga <= 0 && pega(q));
    if (b) {
      this.seqCoisa = f.seq; b.aceso = BRASEIRO.aceso; b.recarga = BRASEIRO.recarga; this.som('querosene', b.x, b.y);
      this.msg = 'O braseiro solta fumaça. Se ela chegar perto demais, o calor racha o sal.'; return;
    }
    const s = this.estatuas.find(pega);
    if (s) { this.seqCoisa = f.seq; this.quebra(s); }
  }

  private vai(estado: EstadoV) { this.v.estado = estado; this.v.t = 0; this.v.acertou = false; }
  private descansa(pausa: number) { this.v.pausa = pausa; this.vai('volta'); }
  private rumo(x: number, y: number) { return Math.atan2((y - this.v.y) * 1.8, x - this.v.x); }
  private bate(dano: number, deX: number) { this.apanha(dano, (this.f.x > deX ? 1 : -1) as Lado); }
  private racha(b: Braseiro) {
    const v = this.v; b.aceso = 0; v.impacto = 0; this.sentido.trava = 0; this.tremor = 6; this.som('cristal', v.x, v.y); this.som('pancada', v.x, v.y); this.vai('rachada'); this.msg = 'O calor rachou o sal. Ataque!';
  }

  private corpo(dt: number) {
    const v = this.v, f = this.f, s = this.sentido, raiva = this.fase2 ? FURIA.salina.aviso : 1, folga = this.fase2 ? FURIA.salina.pausa : 1;
    v.t += dt; v.flash -= dt; v.impacto = Math.max(0, v.impacto - 5 * dt);
    if (v.estado === 'morto') return;
    if (f.estado === 'morto') { if (v.estado !== 'procura') this.vai('procura'); return; }
    if (v.estado !== 'some' && dist(f.x, f.y, v.x, v.y) < R.perto) this.fareja(f.x, f.y);
    v.calado = s.idade > 0.5 ? v.calado + dt : 0;
    const rumo = this.rumo(s.x, s.y), longe = dist(s.x, s.y, v.x, v.y);
    if (v.estado === 'procura') v.lado = s.x >= v.x ? 1 : -1;
    if (['procura', 'volta', 'abraco', 'preparaCauda'].includes(v.estado)) {
      const b = this.braseiros.find(q => q.aceso > 0 && dist(q.x, q.y, v.x, v.y) < BRASEIRO.racha);
      if (b) return this.racha(b);
    }

    switch (v.estado) {
      case 'procura': {
        const isca = s.trava > 0, vel = R.passo * (this.fase2 ? 1.9 : 1) * (isca ? 2 : 1);
        if (s.idade < 6 && longe > (isca ? 4 : 42)) { v.x += Math.cos(rumo) * vel * dt; v.y += Math.sin(rumo) / 1.8 * vel * dt; }
        if (isca) break;
        if (v.calado > R.paciencia && Math.abs(gira(this.ventoAlvo - this.rumo(f.x, f.y) - Math.PI)) > 0.3) { // chama o vento a seu favor
          this.ventoAlvo = gira(this.rumo(f.x, f.y) + Math.PI); this.trocaVento = 6; this.som('vento'); this.msg = 'Ela chamou o vento: a sua fumaça vai até ela.';
        }
        if (v.calado > R.paciencia * 2) this.fareja(f.x, f.y);
        if (s.idade > 1.4 || v.t < v.pausa * folga) break;
        v.seq++; v.mira = rumo; this.som('aviso', v.x, v.y);
        if (longe < 60) this.vai('preparaCauda');
        else if (this.estatuas.length < (this.fase2 ? 2 : 1) || v.seq % 4 === 0) this.vai('preparaPranto');
        else if (this.fase2 && v.seq % 3 === 0) this.vai('preparaSome');
        else this.vai(v.seq % 2 ? 'preparaCristais' : 'preparaAbraco');
        break;
      }
      case 'preparaCauda':
        if (v.t < R.cauda.prepara * raiva) break;
        this.som('varre', v.x, v.y); this.tremor = 4; this.vai('cauda');
        for (const q of this.estatuas) if (dist(q.x, q.y, v.x, v.y) < this.alcanceCauda) this.quebra(q);
        if (!this.invencivel && dist(f.x, f.y, v.x, v.y) < this.alcanceCauda) this.bate(R.cauda.dano, v.x);
        break;
      case 'cauda': if (v.t >= 0.35) this.descansa(R.cauda.volta * folga); break;
      case 'preparaCristais':
        if (v.t < R.cristais.trava) { v.mira = rumo; v.lado = Math.cos(rumo) >= 0 ? 1 : -1; }
        if (v.t < R.cristais.prepara) break;
        for (let i = 0; i < R.cristais.quantos; i++) {
          const d = 30 + i * 17, x = v.x + Math.cos(v.mira) * d, y = v.y + Math.sin(v.mira) / 1.8 * d;
          if (x < ARENA.x0 - 6 || x > ARENA.x1 + 6 || y < ARENA.y0 - 4 || y > ARENA.y1 + 8) break;
          this.cristais.push({ x, y, t: -i * R.cristais.passo, raio: R.cristais.raio, dano: R.cristais.dano, brotou: false, estatua: false });
          const q = this.estatuas.find(q => dist(q.x, q.y, x, y) < 15);
          if (q) break; // a estátua segura a fileira
        }
        this.descansa(R.cristais.volta);
        break;
      case 'preparaAbraco':
        if (v.t < R.abraco.trava) { v.mira = rumo; v.lado = Math.cos(rumo) >= 0 ? 1 : -1; }
        if (v.t >= R.abraco.prepara) { this.som('varre', v.x, v.y); this.vai('abraco'); }
        break;
      case 'abraco':
        v.x += Math.cos(v.mira) * R.abraco.vel * dt; v.y += Math.sin(v.mira) / 1.8 * R.abraco.vel * dt;
        for (const q of this.estatuas) if (dist(q.x, q.y, v.x, v.y) < 20) this.quebra(q);
        if (!v.acertou && !this.invencivel && dist(f.x, f.y, v.x, v.y) < v.raio + 8) { v.acertou = true; this.salgado = R.salgado; this.bate(R.abraco.dano, v.x); if (f.chama > 0) this.msg = 'O sal grudou nas suas botas. Você está lento.'; }
        if (v.t >= R.abraco.ativo) this.descansa(R.abraco.volta);
        break;
      case 'preparaPranto': {
        if (v.t < R.pranto.prepara) break;
        const vagas = Math.min(3, R.pranto.maximo - this.estatuas.length);
        for (let i = 0; i < vagas; i++) {
          const a = v.seq * 1.7 + i * 2.1, d = i ? 46 : 0, x = limita(s.x + Math.cos(a) * d, ARENA.x0 + 12, ARENA.x1 - 12), y = limita(s.y + Math.sin(a) / 1.8 * d, ARENA.y0 + 8, ARENA.y1 - 4);
          if (this.braseiros.some(q => dist(q.x, q.y, x, y) < 24)) continue;
          this.cristais.push({ x, y, t: -0.65, raio: 14, dano: R.pranto.dano, brotou: false, estatua: true });
        }
        this.som('pranto', v.x, v.y); this.descansa(R.pranto.volta);
        break;
      }
      case 'preparaSome':
        if (v.t < 0.5) break;
        this.saida = [...this.estatuas].sort((p, q) => dist(p.x, p.y, s.x, s.y) - dist(q.x, q.y, s.x, s.y))[0] ?? null; this.som('vento', v.x, v.y); this.vai('some');
        break;
      case 'some': {
        if (v.t < R.some.dura) break;
        const q = this.saida;
        if (q) {
          v.x = q.x; v.y = q.y; this.quebra(q); this.tremor = 5;
          if (!this.invencivel && dist(f.x, f.y, v.x, v.y) < R.some.raio) this.bate(R.some.dano, v.x);
          this.descansa(0.9);
        } else { this.msg = 'Sem estátua para se esconder, ela caiu desnorteada. Ataque!'; this.vai('rachada'); }
        this.saida = null;
        break;
      }
      case 'desmorona':
        if (v.t < R.desmorona) break;
        this.fase2 = true; v.raio = R.raioMagra; v.pausa = 0.7; v.impacto = 0; this.trocaVento = 0; this.tremor = 8; this.som('cristal', v.x, v.y); this.som('caiu', v.x, v.y);
        for (const [x, y] of [[100, 112], [220, 112], [104, 154], [216, 154]]) if (this.estatuas.length < R.pranto.maximo && dist(x, y, f.x, f.y) > 22 && !this.estatuas.some(q => dist(q.x, q.y, x, y) < 24)) this.estatuas.push({ x, y, t: 0 });
        this.msg = 'O vestido caiu. Ela sai de dentro das estátuas: quebre a que tremer.'; this.vai('procura');
        break;
      case 'volta': if (v.t >= v.pausa) { v.pausa = R.pausa; this.vai('procura'); } break;
      case 'rachada': if (v.t >= R.rachada) { v.pausa = 0.5; this.vai('procura'); }
    }
    v.x = limita(v.x, ARENA.x0 + 26, ARENA.x1 - 26); v.y = limita(v.y, 106, 152);
  }
  get alcanceCauda() { return this.fase2 ? R.cauda.raioMagra : R.cauda.raio; }

  private brotam(dt: number) {
    const f = this.f; this.feriu -= dt;
    for (const q of this.cristais) {
      q.t += dt;
      if (q.brotou || q.t < 0) continue;
      q.brotou = true; this.som('cristal', q.x, q.y);
      if (this.feriu <= 0 && !this.invencivel && f.estado !== 'morto' && dist(f.x, f.y, q.x, q.y) < q.raio) { this.feriu = 0.5; this.bate(q.dano, q.x); } // a fileira fere uma vez só
      const s = this.estatuas.find(s => dist(s.x, s.y, q.x, q.y) < 15);
      if (q.estatua) { if (!s) this.estatuas.push({ x: q.x, y: q.y, t: 0 }); } else if (s) this.quebra(s);
    }
    this.cristais = this.cristais.filter(q => q.t < (q.estatua ? 0.01 : 0.5));
  }

  protected reage(_r: Alvo, impacto: number) {
    const v = this.v;
    if (v.estado === 'morto') return;
    this.fareja(this.f.x, this.f.y);
    if (v.vida <= 0) {
      v.vida = 0; this.vai('morto'); this.cristais = []; this.cai(v.x - v.lado * 20, v.y + 6, 'alianca'); this.tremor = 8; this.som('caiu', v.x, v.y); this.som('cristal', v.x, v.y);
      this.msg = 'O vento parou. O mar chama do fim do cais.'; return;
    }
    if (v.vida <= R.vida / 2 && !this.fase2) { if (v.estado !== 'desmorona') { this.cristais = []; this.vai('desmorona'); this.som('pranto', v.x, v.y); this.msg = 'O vestido de sal está ruindo. Afaste-se!'; } return; }
    if (v.impacto >= R.equilibrio && v.impacto - impacto < R.equilibrio && v.estado !== 'rachada') { v.impacto = 0; this.vai('rachada'); this.msg = 'O sal cedeu. Ataque!'; }
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0, ARENA.y1);
    const v = this.v; // super() chama antes de ele existir
    if (!v || o !== this.f || this.f.salto) return;
    const solidos = this.estatuas.map(q => ({ x: q.x, y: q.y, raio: 11 }));
    if (!['morto', 'abraco', 'some'].includes(v.estado)) solidos.push(v);
    for (const q of solidos) {
      const d = dist(o.x, o.y, q.x, q.y) || 1;
      if (d < q.raio) { o.x = limita(q.x + ((o.x - q.x) || 1) / d * q.raio, ARENA.x0, ARENA.x1); o.y = limita(q.y + (o.y - q.y) / d * q.raio, ARENA.y0, ARENA.y1); }
    }
  }
}
