import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El resultado compilado se guarda en ../public, que es la carpeta que sirve Express/Vercel
export default defineConfig({
  plugins: [react()],
  build: { outDir: '../public', emptyOutDir: true },
  server: { proxy: { '/api': 'http://localhost:3000' } }
});
