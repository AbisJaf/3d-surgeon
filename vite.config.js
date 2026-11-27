import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getAvailablePublicModels() {
  const modelsDir = path.resolve(__dirname, 'public', 'models');
  if (!fs.existsSync(modelsDir)) return [];
  return fs
    .readdirSync(modelsDir)
    .filter((file) => file.toLowerCase().endsWith('.glb'));
}

export default defineConfig(() => {
  const availableModels = getAvailablePublicModels();

  return {
    plugins: [react()],
    define: {
      __AVAILABLE_MODELS__: JSON.stringify(availableModels),
    },
    build: {
      chunkSizeWarningLimit: 1200,
    },
  };
});
