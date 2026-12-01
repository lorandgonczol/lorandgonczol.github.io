import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function buildImageManifest(publicImagesDir: string): {
  files: string[];
  logoFile: string | null;
  projectLogos: Record<string, string>;
} {
  if (!fs.existsSync(publicImagesDir)) {
    return { files: [], logoFile: null, projectLogos: {} };
  }
  const entries = fs.readdirSync(publicImagesDir, { withFileTypes: true });
  const allNames = entries
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  const files = allNames.filter((name) => {
    if (!/\.(jpe?g|png|webp|gif|avif)$/i.test(name)) return false;
    const base = name.replace(/\.[^.]+$/, '');
    if (/logo|favicon|icon|monogram|brand|avatar|emblem|watermark|wordmark|signet/i.test(base)) {
      return false;
    }
    if (/^(?:g[_-]?l|l[_-]?g)(?:[_-][a-z]+)*$/i.test(base)) {
      return false;
    }
    return /^[A-Za-z]/.test(base);
  });

  const projectLogos: Record<string, string> = {};
  let logoFile: string | null = null;

  for (const name of allNames) {
    const lower = name.toLowerCase();
    if (lower === 'logo_gl.svg') {
      logoFile = name;
    } else if (/^(?:p[_-]?logo|union.*logo|europe.*logo)\.svg$/i.test(name) || lower === 'p.svg') {
      projectLogos.p = name;
    } else if (/^(?:t[_-]?logo|transylvania.*logo)\.svg$/i.test(name) || lower === 't.svg') {
      projectLogos.t = name;
    } else if (/^(?:[fb][_-]?logo|bristol.*logo)\.svg$/i.test(name) || lower === 'f.svg' || lower === 'b.svg') {
      projectLogos.f = name;
    }
  }

  if (!logoFile) {
    for (const name of allNames) {
      if (/^[a-z]_logo\b/i.test(name)) continue;
      if (/logo|monogram|emblem|wordmark/i.test(name) || /\.svg$/i.test(name)) {
        logoFile = name;
        break;
      }
    }
  }

  return { files, logoFile, projectLogos };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Serves /images/manifest.json in dev and writes dist/images/manifest.json on build
      {
        name: 'portfolio-image-manifest',
        configureServer(server) {
          server.middlewares.use('/images/manifest.json', (_req, res) => {
            const manifest = buildImageManifest(path.resolve(__dirname, 'public/images'));
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(manifest));
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const publicImagesDir = path.resolve(__dirname, 'public/images');
          if (!fs.existsSync(distDir)) return;
          const manifest = buildImageManifest(publicImagesDir);
          const distImagesDir = path.resolve(distDir, 'images');
          fs.mkdirSync(distImagesDir, { recursive: true });
          fs.writeFileSync(
            path.resolve(distImagesDir, 'manifest.json'),
            JSON.stringify(manifest, null, 2)
          );
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
