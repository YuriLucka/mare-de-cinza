// Mantém a tela do aparelho acesa enquanto o jogo está aberto e à vista.
type Trava = { released: boolean; addEventListener(t: 'release', f: () => void): void };
type ComTrava = Navigator & { wakeLock?: { request(t: 'screen'): Promise<Trava> } };

export function mantemAcesa() {
  const n = navigator as ComTrava; if (!n.wakeLock) return; // navegador sem suporte: nada a fazer
  let trava: Trava | null = null, pedindo = false;
  const pede = async () => {
    if (document.visibilityState !== 'visible' || (trava && !trava.released) || pedindo) return;
    pedindo = true;
    try { trava = await n.wakeLock!.request('screen'); trava.addEventListener('release', () => { trava = null; }); }
    catch { /* recusado (sem toque ainda, ou economia de bateria): tenta de novo no próximo toque */ }
    finally { pedindo = false; }
  };
  // o sistema solta a trava quando a aba some; volta a pedir ao voltar e a cada toque ou tecla
  document.addEventListener('visibilitychange', () => void pede());
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => void pede(), { passive: true });
  void pede();
}
