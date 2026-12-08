import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
  },
  build: {
    // Não embute SVGs/imagens como data URI no HTML: arquivos separados evitam
    // problemas de escape (ex.: "&" dentro do SVG) e deixam o cache melhor.
    assetsInlineLimit: 0,
  },
});
