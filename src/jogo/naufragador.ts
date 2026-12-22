// Luta contra o Naufragador. Ele caça pela luz: varre a lama com um facho e ataca quem fica iluminado.
// Na segunda fase a luz falsa quebra: no escuro, quem brilha é a presa, e uma lente descoberta vira isca.
import { Mundo, limita, type Alvo, type Entrada } from './mundo';
import { dist } from './arena';
import { NAUFRAGADOR as R, ARENA, LENTE, FURIA, HABILIDADE as HAB } from './regras';

export type EstadoN = 'procura' | 'bicada' | 'preparaClarao' | 'clarao' | 'preparaFogos' | 'preparaGarra' | 'garra' | 'preparaBote' | 'bote' | 'quebra' | 'volta' | 'cego' | 'morto';
export interface Corpo extends Alvo { estado: EstadoN; t: number; seq: number; pausa: number; mira: number; foco: number; perdido: number; acertou: boolean; estacas: number }
/** Perna-mastro caindo do alto. t conta até o impacto. */
export interface Estaca { x: number; y: number; t: number; caiu: boolean }
export interface Fogo { x: number; y: number; vx: number; vy: number; vida: number }
export interface Lente { x: number; y: number; aberta: number; recarga: number }

const volta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class CemiterioDeNavios extends Mundo {
  n: Corpo;
  estacas: Estaca[] = [];
  fogos: Fogo[] = [];
  lentes: Lente[] = [{ x: 46, y: 112, aberta: 0, recarga: 0 }, { x: 274, y: 112, aberta: 0, recarga: 0 }, { x: 160, y: 160, aberta: 0, recarga: 0 }];
  visto = { x: 90, y: 140 };
  abafada = false;
  fase2 = false;
  private seqLente = -1;

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 72, y: 146, temRede: true, frascos: 4 });
    this.n = { x: 204, y: 122, lado: -1, vida: R.vida, impacto: 0, flash: 0, raio: R.raio, pesado: true, estado: 'procura', t: 0, seq: 0, pausa: 1.6, mira: Math.PI, foco: 0, perdido: 0, acertou: false, estacas: 0 };
    this.msg = 'O Naufragador caça pela luz. Shift abafa a lanterna. Golpeie uma lente e faça o clarão passar por ela.';
  }

  protected get alvos(): Alvo[] { return this.n.estado === 'morto' ? [] : [this.n]; }
  protected ondas() { /* luta única */ }
  protected multiplica() { return this.n.estado === 'cego' ? R.danoCego : this.n.estado === 'quebra' ? 0.25 : 1; }

  /** Distância ao longo do facho e de lado, a partir do chefe. */
  private noFacho(x: number, y: number) {
    const dx = x - this.n.x, dy = (y - this.n.y) * 1.8, c = Math.cos(this.n.mira), s = Math.sin(this.n.mira);
    return { frente: dx * c + dy * s, lado: Math.abs(dy * c - dx * s) };
  }
  private direcao(x: number, y: number) { return Math.atan2((y - this.n.y) * 1.8, x - this.n.x); }
  get iluminado() { const q = this.noFacho(this.f.x, this.f.y); return q.frente > 0 && q.frente < R.facho * this.ef.visto && Math.atan2(q.lado, q.frente) < R.abertura; }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0;
    // atacar ou beber descobre a lanterna
    this.abafada = !!e.devagar && (this.f.estado === 'livre' || this.f.estado === 'esquiva');
    super.passo(e, dt);
    if (parado) return;
    if (this.cadencia(this.fase2 && this.n.vida > 0, HAB.maos.cada, dt)) { this.perigo('agarra', this.f.x, this.f.y, HAB.maos.raio, HAB.maos.prepara); this.som('gota'); } // a lama borbulha onde você pisa
    this.lenteGolpeada();
    for (const q of this.lentes) { q.aberta -= dt; q.recarga -= dt; }
    this.corpo(dt); this.caem(dt); this.flutuam(dt);
    this.prende(this.f);
  }

  private lenteGolpeada() {
    const f = this.f;
    if (f.estado !== 'ataque' || !f.golpe || f.t < f.golpe.prepara || this.seqLente === f.seq) return;
    const q = this.lentes.find(q => q.recarga <= 0 && Math.abs(q.y - f.y) < 20 && (q.x - f.x) * f.lado > -14 && (q.x - f.x) * f.lado < Math.min(50, f.golpe!.alcance + 10));
    if (!q) return;
    this.seqLente = f.seq; q.aberta = LENTE.aberta; q.recarga = LENTE.recarga; this.som('lente', q.x, q.y);
    this.msg = this.fase2 ? 'A lente brilha no escuro. Abafe a lanterna e deixe que ele a siga.' : 'Lente descoberta. Fique na frente dela e saia quando ele soltar o clarão.';
  }

  private vai(estado: EstadoN) { this.n.estado = estado; this.n.t = 0; this.n.acertou = false; }
  private descansa(pausa: number) { this.n.pausa = pausa; this.n.foco = 0; this.vai('volta'); }

  private cega(l: Lente, msg: string) {
    const n = this.n; l.aberta = 0; n.impacto = 0; n.foco = 0; this.tremor = 6; this.som('lente', l.x, l.y); this.som('pancada', n.x, n.y); this.vai('cego'); this.msg = msg;
  }
  /** Lente que brilha mais que você aos olhos dele: a única, ou a mais perto. */
  private isca(d: number) {
    if (!this.fase2) return undefined;
    return this.lentes.filter(l => l.aberta > 0 && (this.abafada || dist(l.x, l.y, this.n.x, this.n.y) < d)).sort((p, q) => dist(p.x, p.y, this.n.x, this.n.y) - dist(q.x, q.y, this.n.x, this.n.y))[0];
  }

  private corpo(dt: number) {
    const n = this.n, f = this.f, raiva = this.fase2 ? FURIA.naufragador.aviso : 1, folga = this.fase2 ? FURIA.naufragador.pausa : 1;
    n.t += dt; n.flash -= dt; n.impacto = Math.max(0, n.impacto - 5 * dt);
    if (n.estado === 'morto') return;
    if (f.estado === 'morto') { if (n.estado !== 'procura') this.vai('procura'); n.foco = 0; return; }
    const d = dist(f.x, f.y, n.x, n.y), ve = d < R.perto || (!this.abafada && (this.fase2 ? d < R.faro : this.iluminado));
    if (ve) { this.visto = { x: f.x, y: f.y }; n.perdido = 0; } else n.perdido += dt;
    const rumo = this.direcao(this.visto.x, this.visto.y), vira = (a: number, v: number) => { n.mira += limita(volta(a - n.mira), -v * dt, v * dt); };
    if (n.estado !== 'clarao' && n.estado !== 'cego') n.lado = Math.cos(n.mira) >= 0 ? 1 : -1;

    switch (n.estado) {
      case 'procura': {
        const l = this.isca(d);
        if (l) { // corre para a luz falsa e morde o vidro
          const a = this.direcao(l.x, l.y); n.mira = a; n.x += Math.cos(a) * R.passo * 3 * dt; n.y += Math.sin(a) / 1.8 * R.passo * 3 * dt; n.foco = 0; n.perdido = 0;
          if (dist(l.x, l.y, n.x, n.y) < 30) this.cega(l, 'Ele mordeu a luz errada. Ataque!');
          break;
        }
        if (ve) { n.foco = Math.min(1, n.foco + dt / R.foco); vira(rumo, 2.6); }
        else { n.foco = Math.max(0, n.foco - dt * 0.8); vira(rumo + Math.sin(n.t * 1.1) * Math.min(1.5, 0.3 + n.perdido * 0.5), 1.7); }
        const longe = dist(this.visto.x, this.visto.y, n.x, n.y);
        if (longe > 72) { const v = R.passo * (this.fase2 ? 1.7 : 1) * dt; n.x += Math.cos(rumo) * v; n.y += Math.sin(rumo) * 0.5 * v; }
        if (n.perdido > R.paciencia) { this.visto = { x: f.x, y: f.y }; n.perdido = 0; n.foco = 0.6; this.som('ouviu', n.x, n.y); } // ergue a cabeça e acha você
        if (n.foco < 1 || n.t < n.pausa * folga) break;
        n.seq++; this.som('aviso', n.x, n.y);
        if (longe < 62 && (this.fase2 || n.seq % 2)) this.vai('preparaGarra');
        else if (this.fase2 && n.seq % 3 === 0) this.vai('preparaFogos');
        else if (this.fase2 && n.seq % 3 === 1) this.vai('preparaBote');
        else if (this.fase2) { n.estacas = 0; this.vai('bicada'); }
        else if (n.seq % (longe < 80 ? 3 : 2) === 0) this.vai('preparaClarao');
        else { n.estacas = 0; this.vai('bicada'); }
        break;
      }
      case 'bicada': { // crava as pernas-mastro onde viu você
        const vezes = this.fase2 ? 4 : 3;
        vira(rumo, 2);
        if (n.estacas < vezes && n.t >= n.estacas * R.estaca.intervalo * folga) { n.estacas++; this.estacas.push({ ...this.visto, t: 0, caiu: false }); }
        if (n.t >= vezes * R.estaca.intervalo + R.estaca.cai) this.descansa(R.estaca.volta);
        break;
      }
      case 'preparaClarao':
        if (n.t < R.clarao.trava) vira(rumo, 3); // depois disso a direção não muda mais
        if (n.t >= R.clarao.prepara) { this.som('clarao', n.x, n.y); this.tremor = 4; this.vai('clarao'); }
        break;
      case 'clarao': {
        const q = this.noFacho(f.x, f.y);
        if (!n.acertou && !this.invencivel && q.frente > 0 && q.lado < R.clarao.largura) { n.acertou = true; this.apanha(R.clarao.dano, f.x > n.x ? 1 : -1); }
        const l = this.lentes.find(l => { const p = this.noFacho(l.x, l.y); return l.aberta > 0 && p.frente > 0 && p.lado < R.clarao.largura + 8; });
        if (l) this.cega(l, 'O clarão voltou nele. Está cego: ataque!');
        else if (n.t >= R.clarao.ativo) this.descansa(R.clarao.volta);
        break;
      }
      case 'preparaGarra':
        if (n.t < R.garra.prepara * 0.6) n.mira = rumo;
        if (n.t < R.garra.prepara * raiva) break;
        this.som('varre', n.x, n.y); this.tremor = 4; this.vai('garra');
        if (!this.invencivel && dist(f.x, f.y, n.x + n.lado * R.garra.frente, n.y) < R.garra.raio) this.apanha(R.garra.dano, n.lado);
        break;
      case 'garra': if (n.t >= 0.22) this.descansa(R.garra.volta * folga); break;
      case 'preparaBote':
        if (n.t < R.bote.trava) n.mira = rumo;
        if (n.t >= R.bote.prepara) { this.som('varre', n.x, n.y); this.vai('bote'); }
        break;
      case 'bote': {
        n.x += Math.cos(n.mira) * R.bote.vel * dt; n.y += Math.sin(n.mira) / 1.8 * R.bote.vel * dt;
        if (!n.acertou && !this.invencivel && dist(f.x, f.y, n.x, n.y) < n.raio + 8) { n.acertou = true; this.apanha(R.bote.dano, f.x > n.x ? 1 : -1); }
        const l = this.lentes.find(l => l.aberta > 0 && dist(l.x, l.y, n.x, n.y) < 30);
        if (l) this.cega(l, 'O bote acertou a lente. Ataque!'); else if (n.t >= R.bote.ativo) this.descansa(R.bote.volta);
        break;
      }
      case 'quebra':
        if (n.t < R.quebra) break;
        this.fase2 = true; n.foco = 0; n.pausa = 0.8; this.tremor = 8; this.som('lente', n.x, n.y); this.som('caiu', n.x, n.y); for (const l of this.lentes) l.recarga = 0;
        this.msg = 'A luz falsa quebrou. Agora ele segue a sua. Uma lente descoberta serve de isca.'; this.vai('procura');
        break;
      case 'preparaFogos':
        if (n.t < R.fogos.prepara) break;
        for (let i = -1; i < 2; i++) this.fogos.push({ x: n.x + n.lado * 20, y: n.y + i * 12, vx: n.lado * 30, vy: i * 26, vida: R.fogos.vida });
        this.msg = 'Os fogos seguem a sua luz. Abafe a lanterna ou golpeie-os.'; this.descansa(R.fogos.volta);
        break;
      case 'volta': if (n.t >= n.pausa) { n.pausa = R.pausa; this.vai('procura'); } break;
      case 'cego': if (n.t >= R.cego) { n.pausa = 0.6; this.vai('procura'); }
    }
    n.x = limita(n.x, ARENA.x0 + 34, ARENA.x1 - 34); n.y = limita(n.y, 112, 146);
  }

  private caem(dt: number) {
    const f = this.f;
    for (const q of this.estacas) {
      q.t += dt;
      if (q.caiu || q.t < R.estaca.cai) continue;
      q.caiu = true; this.tremor = Math.max(this.tremor, 3); this.som('estaca', q.x, q.y);
      if (!this.invencivel && dist(f.x, f.y, q.x, q.y) < R.estaca.raio) this.apanha(R.estaca.dano, f.x > q.x ? 1 : -1);
    }
    this.estacas = this.estacas.filter(q => q.t < R.estaca.cai + 0.35);
  }

  private flutuam(dt: number) {
    const f = this.f, bate = f.estado === 'ataque' && f.golpe && f.t >= f.golpe.prepara && f.t <= f.golpe.prepara + f.golpe.ativo + 0.05 || f.estado === 'troca' && !!f.golpe;
    this.fogos = this.fogos.filter(q => {
      q.vida -= dt;
      if (!this.abafada && f.estado !== 'morto') { const a = Math.atan2(f.y - q.y, f.x - q.x); q.vx += Math.cos(a) * 95 * dt; q.vy += Math.sin(a) * 80 * dt; }
      const v = Math.hypot(q.vx, q.vy) || 1, m = Math.min(v, R.fogos.vel); q.vx *= m / v; q.vy *= m / v;
      q.x += q.vx * dt; q.y += q.vy * dt;
      const dx = (q.x - f.x) * f.lado;
      if (bate && dx > -8 && dx < Math.min(52, f.golpe!.alcance + 6) && Math.abs(q.y - f.y) < 16) { this.som('acerto', q.x, q.y + 6); return false; }
      if (!this.invencivel && dist(f.x, f.y, q.x, q.y) < 10) { this.apanha(R.fogos.dano, q.vx > 0 ? 1 : -1); return false; }
      return q.vida > 0;
    });
  }

  protected reage(_r: Alvo, impacto: number) {
    const n = this.n; this.visto = { x: this.f.x, y: this.f.y };
    if (n.vida <= 0) {
      n.vida = 0; this.vai('morto'); this.estacas = []; this.fogos = []; this.cai(n.x + n.lado * 28, n.y + 6, 'lanterna'); this.tremor = 8; this.som('caiu', n.x, n.y); this.som('lente', n.x, n.y);
      this.msg = 'A luz falsa apagou. Agora só a sua está acesa.';
    } else if (n.vida <= R.vida / 2 && !this.fase2) {
      if (n.estado !== 'quebra') { n.impacto = 0; this.estacas = []; this.vai('quebra'); this.som('aviso', n.x, n.y); this.msg = 'O casco está cedendo. Afaste-se!'; }
    } else if (n.impacto >= R.equilibrio && n.impacto - impacto < R.equilibrio && n.estado !== 'cego') { n.impacto = 0; n.foco = 0; this.vai('cego'); this.msg = 'As pernas cederam. Ataque!'; }
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0, ARENA.y1);
    const n = this.n; // super() chama antes de ele existir
    if (!n || o !== this.f || this.f.salto || n.estado === 'morto' || n.estado === 'bote') return;
    const d = dist(o.x, o.y, n.x, n.y) || 1;
    if (d < n.raio) { o.x = limita(n.x + ((o.x - n.x) || 1) / d * n.raio, ARENA.x0, ARENA.x1); o.y = limita(n.y + (o.y - n.y) / d * n.raio, ARENA.y0, ARENA.y1); }
  }
}
