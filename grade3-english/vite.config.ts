import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { localStoreVitePlugin } from './server/storePlugin';

export default defineConfig({
  plugins: [react(), tailwindcss(), localStoreVitePlugin()],
  server: {
    host: true,
    port: 5174,
    strictPort: false,
    watch: {
      ignored: ['**/data/**'],
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
