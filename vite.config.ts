import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // A relative base works for GitHub Pages project sites regardless of repo name.
  base: './',
});
