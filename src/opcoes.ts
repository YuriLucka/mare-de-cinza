// Preferências do jogador, guardadas no navegador à parte do progresso.
import { volumes } from './sons';

export interface Opcoes { musica: number; efeitos: number; tremor: boolean; texto: boolean; vibra: boolean }
const CHAVE = 'mare-de-cinza-opcoes';
const PADRAO: Opcoes = { musica: 7, efeitos: 8, tremor: true, texto: false, vibra: true };
type Cofre = Pick<Storage, 'getItem' | 'setItem'>;
const cofre = (): Cofre | undefined => { try { return localStorage; } catch { return undefined; } };

/** Lê as opções; valor estranho volta ao padrão, nunca vira erro. */
export function leOpcoes(c: Cofre | undefined = cofre()): Opcoes {
  const o = { ...PADRAO };
  try {
    const d = JSON.parse(c?.getItem(CHAVE) ?? 'null');
    for (const k of ['musica', 'efeitos'] as const) { const n = d?.[k]; if (typeof n === 'number' && n >= 0 && n <= 10) o[k] = Math.round(n); }
    for (const k of ['tremor', 'texto', 'vibra'] as const) if (typeof d?.[k] === 'boolean') o[k] = d[k];
  } catch { /* fica o padrão */ }
  return o;
}
export const opcoes: Opcoes = leOpcoes();

/** Aplica no som e na página, e guarda. */
export function aplica(c: Cofre | undefined = cofre()) {
  volumes(opcoes.musica / 10, opcoes.efeitos / 10);
  if (typeof document !== 'undefined') document.body.classList.toggle('grande', opcoes.texto);
  try { c?.setItem(CHAVE, JSON.stringify(opcoes)); } catch { /* sem espaço: vale só nesta visita */ }
}

/** O painel de Opções, aberto do título ou da pausa. fecha: devolve o controle a quem abriu. */
export class PainelOpcoes {
  private raiz = document.getElementById('opcoes')!;
  private volta: (() => void) | null = null;
  constructor() {
    const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
    const faixa = (id: string, k: 'musica' | 'efeitos') => { const i = $<HTMLInputElement>(id); i.value = String(opcoes[k]); i.addEventListener('input', () => { opcoes[k] = Number(i.value); aplica(); }); };
    const marca = (id: string, k: 'tremor' | 'texto' | 'vibra') => { const i = $<HTMLInputElement>(id); i.checked = opcoes[k]; i.addEventListener('change', () => { opcoes[k] = i.checked; aplica(); }); };
    faixa('op-musica', 'musica'); faixa('op-efeitos', 'efeitos'); marca('op-tremor', 'tremor'); marca('op-texto', 'texto'); marca('op-vibra', 'vibra');
    this.raiz.querySelector('button')!.addEventListener('click', () => this.fecha());
    addEventListener('keydown', e => { if (!this.raiz.hidden && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.fecha(); } }, true);
  }
  get aberto() { return !this.raiz.hidden; }
  abre(volta: () => void) { this.volta = volta; this.raiz.hidden = false; this.raiz.querySelector<HTMLInputElement>('input')!.focus(); }
  fecha() { if (this.raiz.hidden) return; this.raiz.hidden = true; const v = this.volta; this.volta = null; v?.(); }
}
