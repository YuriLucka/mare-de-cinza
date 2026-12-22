// Entrega os cenários do jogo ao script da página, que tem o próprio motor. Gera mock/fundos.js: npm run mock
import { R, M } from '../src/arte/pixel.js';
import { rua, nave, cemiterio, LUZES } from '../src/arte/cenario.js';
const nomes: string[] = []; for (const [n, i] of Object.entries(M as Record<string, number>)) nomes[i] = n;
Object.assign(window, { mare: { R, nomes, LUZES, fundos: { rua: rua(), nave: nave(), cemiterio: cemiterio() } } });
