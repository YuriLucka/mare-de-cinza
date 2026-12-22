// Ajudante de teste: o faroleiro anda até a peça que o chefe deixou e pega com E.
import type { Mundo } from './mundo';
import { MORTE } from './regras';

export function colhe(m: Mundo, dt = 1 / 60) {
  for (let s = 0; s < MORTE.dura + 12 && !m.venceu; s += dt) {
    const q = m.reliquia; if (!q || m.f.estado === 'morto') return;
    const dx = q.x - m.f.x, dy = q.y - m.f.y, d = Math.hypot(dx, dy);
    m.passo(m.pertoDaReliquia ? { x: 0, y: 0, abrir: true } : d > 4 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 }, dt);
  }
}
