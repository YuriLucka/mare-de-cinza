// O mouse não joga: no computador tudo vai pelo teclado; no celular, pelo toque.
// Os eventos do mouse são barrados na captura, antes de chegar a qualquer botão ou ao Phaser.
const PONTEIRO = ['pointerdown', 'pointerup', 'pointerover', 'pointerout', 'pointerenter', 'pointerleave', 'pointermove'];
const COMPAT = ['mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu'];

export function soTeclas(alvo: EventTarget = window) {
  let mouse = true; // o último dedo ou mouse que apertou; o clique de compatibilidade herda dele
  const barra = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
  for (const n of PONTEIRO) alvo.addEventListener(n, e => {
    const tipo = (e as PointerEvent).pointerType; if (n === 'pointerdown') mouse = tipo === 'mouse';
    if (tipo === 'mouse') barra(e);
  }, { capture: true });
  for (const n of COMPAT) alvo.addEventListener(n, e => {
    if (n === 'click' && (e as MouseEvent).detail === 0) return; // Enter ou espaço num botão, ou leitor de tela
    if (mouse) barra(e);
  }, { capture: true });
}
