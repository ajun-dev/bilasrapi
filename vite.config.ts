import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Dev-only CSP relaxation to support Vite HMR WebSocket and React Fast Refresh
 * while keeping production builds (`vite build`) strictly locked.
 */
function devCspPlugin(): Plugin {
  return {
    name: 'bilasrapi-dev-csp',
    apply: 'serve',
    transformIndexHtml(html: string): string {
      return html.replace(
        "script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self';",
        "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws://localhost:5173 http://localhost:5173;",
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devCspPlugin()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: 'localhost',
    port: 4173,
    strictPort: true,
  },
});
