import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localEnvPath = path.resolve(__dirname, '.env');
const rootEnvPath = path.resolve(__dirname, '../.env');

let viteApiUrl = process.env.VITE_API_URL || '';
for (const envPath of [localEnvPath, rootEnvPath]) {
  if (fs.existsSync(envPath)) {
    const match = fs.readFileSync(envPath, 'utf8').match(/^VITE_API_URL=(.+)$/m);
    if (match) {
      viteApiUrl = match[1].trim().replace(/^['"]|['"]$/g, '');
      break;
    }
  }
}

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(viteApiUrl),
  },
});