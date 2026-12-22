// O medo nas lutas contra os chefes: o coração do faroleiro, o grito da virada e o apagão da segunda metade.
import { PAVOR as P } from './regras';

export interface Estado { /** o chefe já está na segunda metade */ fase2: boolean; /** distância do chefe ao faroleiro */ dist: number; /** chama de 0 a 1 */ vida: number }
export type Susto = 'coracao' | 'grito' | 'apagao';
const lim = (v: number) => Math.max(0, Math.min(1, v));

export class Pavor {
  /** 0 a 1: quanto o faroleiro está com medo agora (chefe perto ou chama baixa). */
  medo = 0;
  /** 1 no instante da batida, cai até 0 antes da próxima. */
  batida = 0;
  /** segundos desde o grito da virada; negativo se ainda não gritou. */
  grito = -1;
  private ate = 0.4; private viuCalmo = false; private escuro = -1;

  get congelado() { return this.grito >= 0 && this.grito < P.grito; }
  /** 0 a 1: quanto a luz já morreu. */
  get apagao() {
    const a = P.apagao; if (this.escuro < a.primeiro) return 0;
    const u = (this.escuro - a.primeiro) % a.cada;
    return u < a.entra ? u / a.entra : u < a.entra + a.dura ? 1 : lim(1 - (u - a.entra - a.dura) / a.entra);
  }

  passo(dt: number, s: Estado): Susto[] {
    const sons: Susto[] = [], antes = this.apagao;
    if (!s.fase2) this.viuCalmo = true;
    else if (this.grito < 0 && this.viuCalmo) { this.grito = 0; sons.push('grito'); }
    if (this.grito >= 0) this.grito += dt;
    if (s.fase2 && !this.congelado) this.escuro = Math.max(0, this.escuro) + dt;
    if (antes === 0 && this.apagao > 0) sons.push('apagao');
    const alvo = Math.max(lim(1 - s.dist / P.coracao.perto), lim((0.6 - s.vida) / 0.5), this.apagao * 0.7);
    this.medo += (alvo - this.medo) * Math.min(1, dt * 3);
    this.batida = Math.max(0, this.batida - dt * 3);
    if ((this.ate -= dt) <= 0) { this.ate += P.coracao.calmo + (P.coracao.nervoso - P.coracao.calmo) * this.medo; this.batida = 1; sons.push('coracao'); }
    return sons;
  }
}
