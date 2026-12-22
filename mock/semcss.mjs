// O CSS da bolsa vai por <link> na página do mock; aqui ele é ignorado.
export default { input: process.env.ENTRADA, output: { file: process.env.ENTRADA.replace(/\.ts$/, '.js'), format: 'iife' }, plugins: [{ name: 'sem-css', resolveId: id => (id.endsWith('.css') ? '\0vazio' : null), load: id => (id === '\0vazio' ? 'export {}' : null) }] };
