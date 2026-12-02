import { defineConfig } from 'vite';

const FAVICON = 'favicon.png';

export default defineConfig({
  base: '/warsaw-sunset/',
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        assetFileNames: ({ names }) => names.includes(FAVICON)
          ? `assets/${FAVICON}` : 'assets/[name]-[hash][extname]'
      }
    }
  }
});
