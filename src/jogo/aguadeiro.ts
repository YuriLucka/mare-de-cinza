// Luta contra o Aguadeiro. Ele sente as ondulações da água: em pedra seca, ou parado, você some.
import { Mundo, limita, type Alvo, type Entrada, type Lado } from './mundo';
import { dist } from './arena';
import { AGUADEIRO as R, ARENA, RALO, BARULHO, FURIA, HABILIDADE as HAB } from './regras';

export type EstadoA = 'procura' | 'preparaCanga' | 'preparaJato' | 'jato' | 'preparaBarril' | 'preparaInunda' | 'preparaInvestida' | 'investida' | 'volta' | 'preso' | 'estoura' | 'morto';
export interface CorpoA extends Alvo { estado: EstadoA; t: number; seq: number; pausa: number; mira: number; acertou: boolean; calado: number; golpes: number }
export interface Ilha { x: number; y: number; r: number; alagada: number; destroco?: boolean }
export interface Ralo { x: number; y: number; aberto: number; recarga: number }
export interface Barril { x: number; y: number; vx: number; vy: number; devolvido: boolean; vida: number }
/** Onda que corre pela água e só machuca quem está molhado. */
export interface OndaAgua { x: number; y: number; r: number; max: number; dano: number; acertou: boolean }

export class Cisterna extends Mundo {
  a: CorpoA;
  fase2 = false;
  furos = 0;
  ilhas: Ilha[] = [{ x: 64, y: 146, r: 32, alagada: 0 }, { x: 160, y: 103, r: 28, alagada: 0 }, { x: 256, y: 146, r: 32, alagada: 0 }, { x: 160, y: 159, r: 22, alagada: 0 }];
  ralos: Ralo[] = [{ x: 100, y: 116, aberto: 0, recarga: 0 }, { x: 220, y: 116, aberto: 0, recarga: 0 }, { x: 160, y: 133, aberto: 0, recarga: 0 }];
  barris: Barril[] = [];
  ondasAgua: OndaAgua[] = [];
  aros: { x: number; y: number; t: number; forte: boolean }[] = [];
  /** Onde ele acha que você está. trava: segundos em que uma isca vale mais que os seus passos. */
  sentido = { x: 64, y: 146, idade: 9, trava: 0, ralo: false };
  impacto = { x: 0, y: 0 };
  apagada = 0;
  private entrePassos = 0; private seqRalo = -1; private seqIsca = -1; private seqAcerto = -1;

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 64, y: 146, temRede: true, frascos: 4 });
    this.a = { x: 224, y: 128, lado: -1, vida: R.vida, impacto: 0, flash: 0, raio: R.raio, pesado: true, estado: 'procura', t: 0, seq: 0, pausa: 1.4, mira: Math.PI, acertou: false, calado: 0, golpes: 0 };
    this.msg = 'O Aguadeiro sente a água mexer. Pedra seca esconde seus passos. Golpeie a tampa de um ralo para atraí-lo.';
  }

  protected get alvos(): Alvo[] { return this.a.estado === 'morto' ? [] : [this.a]; }
  protected ondas() { /* luta única */ }
  protected multiplica() { return this.a.estado === 'preso' ? R.danoPreso : this.a.estado === 'estoura' ? 0.25 : 1; }

  raioDa(i: Ilha) { return i.alagada > 0 ? 0 : i.destroco ? i.r : this.fase2 ? 0 : i.r * (1 - 0.13 * this.furos); }
  molhado(x: number, y: number) {
    return !this.ilhas.some(i => dist(x, y, i.x, i.y) < this.raioDa(i)) && !this.ralos.some(q => q.aberto > 0 && dist(x, y, q.x, q.y) < RALO.seca);
  }

  private sente(x: number, y: number, alcance: number, trava = 0, ralo = false) {
    this.aros.push({ x, y, t: 0, forte: alcance > 200 });
    if (dist(x, y, this.a.x, this.a.y) > alcance || (this.sentido.trava > 0 && !trava)) return;
    this.sentido = { x, y, idade: 0, trava, ralo };
  }
  protected barulho(forca: number) {
    const f = this.f;
    if (forca === BARULHO.acerto) this.seqAcerto = f.seq;
    if (!this.molhado(f.x, f.y)) return;
    if (forca === BARULHO.esquiva) this.sente(f.x, f.y, R.sente.esquiva);
    else if (forca === BARULHO.ataque) this.sente(f.x, f.y, R.sente.ataque);
  }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0, f = this.f;
    super.passo(e, dt);
    if (parado) return;
    if (this.cadencia(this.fase2 && this.a.vida > 0, HAB.ralo.cada, dt)) { // as mãos do ralo mais perto puxam
      const q = this.ralos.reduce((a, b) => dist(f.x, f.y, a.x, a.y) < dist(f.x, f.y, b.x, b.y) ? a : b);
      this.perigo('puxa', q.x, q.y, HAB.ralo.raio, HAB.ralo.prepara, HAB.ralo.dano); this.som('engole', q.x, q.y);
    }
    this.apagada = Math.max(0, this.apagada - dt);
    this.sentido.idade += dt; this.sentido.trava -= dt; if (this.sentido.trava <= 0) this.sentido.ralo = false;
    this.entrePassos -= dt;
    if (f.andando && this.entrePassos <= 0 && this.molhado(f.x, f.y)) { this.entrePassos = 0.32; this.sente(f.x, f.y, (e.devagar ? R.sente.leve : R.sente.passo) * this.ef.pisada); }
    this.golpeiaRalo(); this.jogaIsca();
    for (const q of this.ralos) { q.aberto -= dt; q.recarga -= dt; }
    for (const i of this.ilhas) i.alagada -= dt;
    this.aros = this.aros.filter(q => (q.t += dt) < 0.9);
    this.corpo(dt); this.rolam(dt); this.correm(dt);
    this.prende(f);
  }

  private golpeiaRalo() {
    const f = this.f;
    if (f.estado !== 'ataque' || !f.golpe || f.t < f.golpe.prepara || this.seqRalo === f.seq) return;
    const alcance = Math.min(50, f.golpe.alcance + 8), q = this.ralos.find(q => q.recarga <= 0 && Math.abs(q.y - f.y) < 17 && (q.x - f.x) * f.lado > -12 && (q.x - f.x) * f.lado < alcance);
    if (!q) return;
    this.seqRalo = f.seq; q.aberto = RALO.aberto; q.recarga = RALO.recarga; this.som('ralo', q.x, q.y);
    this.sente(q.x, q.y, 999, RALO.isca, true);
    this.msg = 'A água desce pelo ralo e ele vem ver. Saia do caminho.';
  }
  /** A corrente que erra o alvo cai na água, longe de você. */
  private jogaIsca() {
    const f = this.f, g = f.golpe;
    if (f.estado !== 'ataque' || !g || f.arma !== 'arpao' || f.forma !== 1 || f.t < g.prepara + g.ativo || this.seqIsca === f.seq || this.seqAcerto === f.seq || this.seqRalo === f.seq) return;
    this.seqIsca = f.seq;
    const x = limita(f.x + f.lado * R.isca.longe, ARENA.x0, ARENA.x1);
    if (this.molhado(x, f.y)) { this.som('agua', x, f.y); this.sente(x, f.y, 999, R.isca.dura); }
  }

  private vai(estado: EstadoA) { this.a.estado = estado; this.a.t = 0; this.a.acertou = false; }
  private descansa(pausa: number) { this.a.pausa = pausa; this.vai('volta'); }
  private rumo(x: number, y: number) { return Math.atan2((y - this.a.y) * 1.8, x - this.a.x); }
  private bate(dano: number, deX: number) { this.apanha(dano, (this.f.x > deX ? 1 : -1) as Lado); }

  private corpo(dt: number) {
    const a = this.a, f = this.f, s = this.sentido, raiva = this.fase2 ? FURIA.aguadeiro.aviso : 1, folga = this.fase2 ? FURIA.aguadeiro.pausa : 1;
    a.t += dt; a.flash -= dt; a.impacto = Math.max(0, a.impacto - 5 * dt);
    if (a.estado === 'morto') return;
    if (f.estado === 'morto') { if (a.estado !== 'procura') this.vai('procura'); return; }
    if (dist(f.x, f.y, a.x, a.y) < R.perto && s.trava <= 0) Object.assign(s, { x: f.x, y: f.y, idade: 0 });
    a.calado = s.idade > 0.5 ? a.calado + dt : 0;
    const rumo = this.rumo(s.x, s.y), longe = dist(s.x, s.y, a.x, a.y);
    if (a.estado === 'procura' || a.estado === 'preparaCanga') a.lado = s.x >= a.x ? 1 : -1;

    if (['procura', 'volta', 'investida', 'preparaCanga'].includes(a.estado)) {
      const q = this.ralos.find(q => q.aberto > 0 && dist(q.x, q.y, a.x, a.y) < RALO.prende);
      if (q) {
        q.aberto = Math.min(q.aberto, R.preso); a.impacto = 0; s.trava = 0; s.ralo = false; this.tremor = 6;
        this.som('pancada', a.x, a.y); this.som('agua', q.x, q.y); this.vai('preso'); this.msg = 'A sucção prendeu a perna dele. Ataque!'; return;
      }
    }

    switch (a.estado) {
      case 'procura': {
        const v = R.passo * (this.fase2 ? 1.75 : 1) * (s.trava > 0 ? 1.8 : 1);
        if (s.idade < 7 && longe > (s.ralo ? 4 : 40)) { a.x += Math.cos(rumo) * v * dt; a.y += Math.sin(rumo) / 1.8 * v * dt; }
        if (s.ralo) break; // só quer saber da água que está sumindo
        if (a.calado > R.paciencia) {
          a.calado = 0; this.som('ouviu', a.x, a.y);
          const i = this.ilhas.findIndex(i => !i.destroco && dist(f.x, f.y, i.x, i.y) < this.raioDa(i));
          Object.assign(s, { x: f.x, y: f.y, idade: 0 });
          if (i >= 0) { this.msg = 'Cansou de esperar: vai alagar a sua pedra.'; this.vai('preparaInunda'); break; }
        }
        if (s.idade > 1.6 || a.t < a.pausa * folga) break;
        a.seq++; a.mira = rumo; this.som('aviso', a.x, a.y);
        if (longe < 66) { a.golpes = 0; this.vai('preparaCanga'); }
        else if (a.seq % 2) this.vai('preparaJato');
        else this.vai(this.fase2 ? 'preparaInvestida' : 'preparaBarril');
        break;
      }
      case 'preparaCanga': {
        const C = R.canga, d = Math.min(longe, 52);
        if (a.t < C.trava * raiva) this.impacto = { x: a.x + Math.cos(rumo) * d, y: a.y + Math.sin(rumo) / 1.8 * d }; // depois disso o alvo não muda
        if (a.t < C.prepara * raiva) break;
        const p = this.impacto; this.tremor = 6; this.som('pancada', p.x, p.y);
        this.ondasAgua.push({ ...p, r: 12, max: C.onda, dano: C.danoOnda, acertou: false });
        if (!this.invencivel && dist(f.x, f.y, p.x, p.y) < C.raio) this.bate(C.dano, a.x);
        if (this.fase2 && ++a.golpes < 2) this.vai('preparaCanga'); else this.descansa(C.volta * folga);
        break;
      }
      case 'preparaJato':
        if (a.t < R.jato.trava) { a.mira = rumo; a.lado = Math.cos(rumo) >= 0 ? 1 : -1; }
        if (a.t >= R.jato.prepara) { this.som('jato', a.x, a.y); this.vai('jato'); }
        break;
      case 'jato': {
        const dx = f.x - a.x, dy = (f.y - a.y) * 1.8, c = Math.cos(a.mira), n = Math.sin(a.mira);
        if (!a.acertou && !this.invencivel && dx * c + dy * n > 0 && Math.abs(dy * c - dx * n) < R.jato.largura) {
          a.acertou = true; this.apagada = R.jato.apaga; this.bate(R.jato.dano, a.x);
          if (f.chama > 0) this.msg = 'O jato encharcou a lanterna. Ela volta a firmar em instantes.';
        }
        if (a.t >= R.jato.ativo) this.descansa(R.jato.volta);
        break;
      }
      case 'preparaBarril':
        if (a.t < R.barril.prepara) break;
        this.barris.push({ x: a.x + Math.cos(rumo) * 26, y: a.y + Math.sin(rumo) / 1.8 * 26, vx: Math.cos(rumo) * R.barril.vel, vy: Math.sin(rumo) / 1.8 * R.barril.vel, devolvido: false, vida: 4 });
        this.som('barril', a.x, a.y); this.descansa(R.barril.volta);
        break;
      case 'preparaInunda': {
        if (a.t < R.inunda.prepara) break;
        const i = this.ilhas.filter(i => !i.destroco).sort((p, q) => dist(s.x, s.y, p.x, p.y) - dist(s.x, s.y, q.x, q.y))[0];
        i.alagada = R.inunda.dura; this.som('agua', i.x, i.y); this.aros.push({ x: i.x, y: i.y, t: 0, forte: true }); this.descansa(0.5);
        break;
      }
      case 'preparaInvestida':
        if (a.t < R.investida.trava) { a.mira = rumo; a.lado = Math.cos(rumo) >= 0 ? 1 : -1; }
        if (a.t >= R.investida.prepara) { this.som('varre', a.x, a.y); this.vai('investida'); }
        break;
      case 'investida':
        a.x += Math.cos(a.mira) * R.investida.vel * dt; a.y += Math.sin(a.mira) / 1.8 * R.investida.vel * dt;
        if (!a.acertou && !this.invencivel && dist(f.x, f.y, a.x, a.y) < R.raio + 8) { a.acertou = true; this.bate(R.investida.dano, a.x); }
        if (a.t >= R.investida.ativo) this.descansa(R.investida.volta);
        break;
      case 'estoura': if (a.t >= R.estoura) this.transborda(); break;
      case 'volta': if (a.t >= a.pausa) { a.pausa = R.pausa; this.vai('procura'); } break;
      case 'preso': if (a.t >= R.preso) { a.pausa = 0.5; this.vai('procura'); }
    }
    a.x = limita(a.x, ARENA.x0 + 30, ARENA.x1 - 30); a.y = limita(a.y, 108, 148);
  }

  /** O tonel cede: a cisterna alaga e sobram só os destroços. */
  private transborda() {
    const a = this.a;
    this.fase2 = true; this.barris = []; a.pausa = 0.8; a.impacto = 0; this.tremor = 8; this.som('agua', a.x, a.y); this.som('pancada', a.x, a.y);
    for (const [x, y] of [[92, 152], [228, 152], [160, 101]]) this.ilhas.push({ x, y, r: 17, alagada: 0, destroco: true });
    this.ondasAgua.push({ x: a.x, y: a.y, r: 14, max: 190, dano: R.canga.danoOnda, acertou: false });
    this.msg = 'Sem o peso, ele ficou rápido. Só os destroços estão secos.'; this.vai('procura');
  }

  private rolam(dt: number) {
    const f = this.f, a = this.a, g = f.golpe, bate = (f.estado === 'ataque' && g && f.t >= g.prepara && f.t <= g.prepara + g.ativo + 0.05) || (f.estado === 'troca' && !!g);
    this.barris = this.barris.filter(q => {
      q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const dx = (q.x - f.x) * f.lado;
      if (!q.devolvido && bate && dx > -8 && dx < Math.min(50, g!.alcance + 6) && Math.abs(q.y - f.y) < 16) {
        const r = Math.atan2(a.y - q.y, a.x - q.x); q.devolvido = true; q.vx = Math.cos(r) * R.barril.devolve; q.vy = Math.sin(r) * R.barril.devolve;
        this.som('acerto', q.x, q.y); this.congela = 0.05; return true;
      }
      if (q.devolvido && a.estado !== 'morto' && dist(q.x, q.y, a.x, a.y) < R.raio + 6) {
        a.vida -= R.barril.danoNele; a.flash = 0.15; a.impacto += R.barril.impacto; this.tremor = 5; this.som('pancada', a.x, a.y); this.som('agua', q.x, q.y); this.reage(a, R.barril.impacto); return false;
      }
      if (!q.devolvido && !this.invencivel && f.estado !== 'morto' && dist(f.x, f.y, q.x, q.y) < 15) { this.som('agua', q.x, q.y); this.bate(R.barril.dano, q.x - q.vx); return false; }
      return q.vida > 0 && q.x > -20 && q.x < 340 && q.y > 70 && q.y < 200;
    });
  }

  private correm(dt: number) {
    const f = this.f;
    this.ondasAgua = this.ondasAgua.filter(q => {
      q.r += R.canga.velOnda * dt;
      const perto = Math.abs(dist(f.x, f.y, q.x, q.y) - q.r);
      // esquivar através da onda vale por ela inteira, mesmo rolando na mesma direção
      if (!q.acertou && this.invencivel && perto < 12) q.acertou = true;
      if (!q.acertou && f.estado !== 'morto' && perto < 6 && this.molhado(f.x, f.y)) { q.acertou = true; this.bate(q.dano, q.x); }
      return q.r < q.max;
    });
  }

  protected reage(_r: Alvo, impacto: number) {
    const a = this.a;
    if (a.estado === 'morto') return;
    Object.assign(this.sentido, { x: this.f.x, y: this.f.y, idade: 0 });
    if (a.vida <= 0) {
      a.vida = 0; this.vai('morto'); this.barris = []; this.ondasAgua = []; this.cai(a.x + a.lado * 16, a.y + 4, 'odre'); this.tremor = 8; this.som('caiu', a.x, a.y); this.som('agua', a.x, a.y);
      this.msg = 'A máscara secou. A cisterna está em silêncio.'; return;
    }
    const furos = Math.min(4, Math.floor((1 - a.vida / R.vida) * 8));
    if (furos > this.furos) { this.furos = furos; this.som('agua', a.x, a.y); if (furos < 4) this.msg = 'O tonel rachou. Ele enfraquece, mas a água sobe.'; }
    if (furos === 4 && !this.fase2) { if (a.estado !== 'estoura') { this.vai('estoura'); this.som('barril', a.x, a.y); this.msg = 'O tonel vai estourar. Afaste-se!'; } return; }
    if (a.impacto >= R.equilibrio && a.impacto - impacto < R.equilibrio && a.estado !== 'preso') { a.impacto = 0; this.vai('preso'); this.msg = 'O joelho dele cedeu. Ataque!'; }
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0, ARENA.y1);
    const a = this.a; // super() chama antes de ele existir
    if (!a || o !== this.f || this.f.salto || a.estado === 'morto' || a.estado === 'investida') return;
    const d = dist(o.x, o.y, a.x, a.y) || 1;
    if (d < a.raio) { o.x = limita(a.x + ((o.x - a.x) || 1) / d * a.raio, ARENA.x0, ARENA.x1); o.y = limita(a.y + (o.y - a.y) / d * a.raio, ARENA.y0, ARENA.y1); }
  }
}
