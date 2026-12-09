import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hasLocalEnv = fs.existsSync(path.join(__dirname, '.env'));

export default defineConfig({
  plugins: [react()],
  envDir: hasLocalEnv ? '.' : '..',
});