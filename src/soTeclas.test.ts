import { describe, expect, it } from 'vitest';
import { soTeclas } from './soTeclas';

// evento falso com o que o filtro lê
const ev = (tipo: string, extra: Record<string, unknown> = {}) => Object.assign(new Event(tipo, { cancelable: true }), extra);
function alvo() {
  const t = new EventTarget(), viu: string[] = []; soTeclas(t);
  for (const n of ['pointerdown', 'pointerover', 'mousedown', 'click', 'contextmenu']) t.addEventListener(n, () => viu.push(n));
  return { t, viu };
}

describe('só teclado e toque', () => {
  it('clique e passagem do mouse não chegam ao jogo', () => {
    const { t, viu } = alvo();
    t.dispatchEvent(ev('pointerover', { pointerType: 'mouse' })); t.dispatchEvent(ev('pointerdown', { pointerType: 'mouse' }));
    t.dispatchEvent(ev('mousedown')); t.dispatchEvent(ev('click', { detail: 1 })); t.dispatchEvent(ev('contextmenu'));
    expect(viu).toEqual([]);
  });
  it('toque no celular passa inteiro', () => {
    const { t, viu } = alvo();
    t.dispatchEvent(ev('pointerdown', { pointerType: 'touch' })); t.dispatchEvent(ev('mousedown')); t.dispatchEvent(ev('click', { detail: 1 }));
    expect(viu).toEqual(['pointerdown', 'mousedown', 'click']);
  });
  it('Enter num botão continua valendo depois de mexer no mouse', () => {
    const { t, viu } = alvo();
    t.dispatchEvent(ev('pointerdown', { pointerType: 'mouse' })); t.dispatchEvent(ev('click', { detail: 0 }));
    expect(viu).toEqual(['click']);
  });
});
