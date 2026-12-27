import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [reactRouter()],
  // The same "~" as in tsconfig.json. The dev server needs it spelled out.
  resolve: { alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) } },
});
