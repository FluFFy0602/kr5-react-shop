import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — relative asset paths, so the build works from any folder
// (GitHub Pages subpath, local file server). Routing uses HashRouter.
export default defineConfig({
  base: './',
  plugins: [react()],
});
