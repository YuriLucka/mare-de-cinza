import { defineConfig } from 'vite';

// caminho relativo: o mesmo build serve na raiz (preview local) e em /mare-de-cinza/ (GitHub Pages)
export default defineConfig({ base: './' });
