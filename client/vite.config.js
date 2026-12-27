import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const clientDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(clientDir, '..');

export default defineConfig(({ mode }) => {
  // Support both client/.env and the repository-root .env. Values already set
  // in the shell remain highest priority; client-local values take precedence
  // over root-file values when both files define the same VITE_* variable.
  const rootEnv = loadEnv(mode, projectDir, 'VITE_');
  const clientEnv = loadEnv(mode, clientDir, 'VITE_');
  for (const [name, value] of Object.entries({ ...rootEnv, ...clientEnv })) {
    if (process.env[name] === undefined) process.env[name] = value;
  }

  return {
    envDir: clientDir,
    plugins: [react()],
    server: { port: 5173 },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('@supabase')) return 'supabase';
            if (id.includes('react-router')) return 'router';
            if (id.includes('react-dom') || id.includes('/react/')) return 'react';
          },
        },
      },
    },
  };
});
