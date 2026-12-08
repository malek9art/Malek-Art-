import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, type Plugin} from 'vite';

/**
 * Static hosts (GitHub Pages) have no SPA fallback, so <site>/admin would 404.
 * Emit dist/admin/index.html: the same app shell with asset paths moved one
 * level up. The app opens the CMS when the path ends with /admin.
 */
function adminEntry(): Plugin {
  return {
    name: 'admin-entry',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
        .replace(/(src|href)="\.\//g, '$1="../')
        .replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow" />');
      fs.mkdirSync(path.join(dist, 'admin'), {recursive: true});
      fs.writeFileSync(path.join(dist, 'admin', 'index.html'), html);
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), adminEntry()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
