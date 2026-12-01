import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function readImageDimensions(filePath: string): { w: number | null; h: number | null } {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(65536);
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const data = buf.subarray(0, bytesRead);

    // PNG
    if (data.length >= 24 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) {
      return { w: data.readUInt32BE(16), h: data.readUInt32BE(20) };
    }

    // GIF
    if (data.length >= 10 && data.toString('ascii', 0, 3) === 'GIF') {
      return { w: data.readUInt16LE(6), h: data.readUInt16LE(8) };
    }

    // WebP
    if (data.length >= 30 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = data.toString('ascii', 12, 16);
      if (chunk === 'VP8X') {
        const w = 1 + (data[24] | (data[25] << 8) | (data[26] << 16));
        const h = 1 + (data[27] | (data[28] << 8) | (data[29] << 16));
        return { w, h };
      }
      if (chunk === 'VP8 ' && data.length >= 30) {
        return { w: data.readUInt16LE(26) & 0x3fff, h: data.readUInt16LE(28) & 0x3fff };
      }
      if (chunk === 'VP8L' && data.length >= 25) {
        const b0 = data[21];
        const b1 = data[22];
        const b2 = data[23];
        const b3 = data[24];
        const w = 1 + (((b1 & 0x3f) << 8) | b0);
        const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        return { w, h };
      }
    }

    // JPEG
    if (data.length >= 4 && data[0] === 0xff && data[1] === 0xd8) {
      let pos = 2;
      while (pos + 4 < data.length) {
        if (data[pos] !== 0xff) {
          pos++;
          continue;
        }
        while (pos < data.length && data[pos] === 0xff) pos++;
        if (pos >= data.length) break;
        const marker = data[pos++];
        if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
        if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
        if (pos + 2 > data.length) break;
        const segLen = data.readUInt16BE(pos);
        const isSof =
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc;
        if (isSof && pos + 7 <= data.length) {
          const h = data.readUInt16BE(pos + 3);
          const w = data.readUInt16BE(pos + 5);
          if (w > 0 && h > 0) return { w, h };
        }
        if (segLen < 2) break;
        pos += segLen;
      }
    }
  } catch {
    // Fall back cleanly
  }
  return { w: null, h: null };
}

interface BuildManifestEntry {
  src: string;
  thumbSrc?: string;
  filename: string;
  w: number | null;
  h: number | null;
}

function buildImageManifest(publicImagesDir: string): {
  files: BuildManifestEntry[];
  logoFile: string | null;
  projectLogos: Record<string, string>;
} {
  if (!fs.existsSync(publicImagesDir)) {
    return { files: [], logoFile: null, projectLogos: {} };
  }
  const thumbsDir = path.resolve(publicImagesDir, 'thumbs');
  const entries = fs.readdirSync(publicImagesDir, { withFileTypes: true });
  const allNames = entries
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  const tileNames = allNames.filter((name) => {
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

  const files: BuildManifestEntry[] = tileNames.map((name) => {
    const dims = readImageDimensions(path.resolve(publicImagesDir, name));
    const hasThumb = fs.existsSync(path.resolve(thumbsDir, name));
    return {
      src: `images/${encodeURIComponent(name)}`,
      thumbSrc: hasThumb ? `images/thumbs/${encodeURIComponent(name)}` : undefined,
      filename: name,
      w: dims.w,
      h: dims.h,
    };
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

const VIRTUAL_MANIFEST_ID = 'virtual:public-images-manifest';
const RESOLVED_VIRTUAL_MANIFEST_ID = '\0' + VIRTUAL_MANIFEST_ID;

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Provides synchronous build-time image dimensions + /images/manifest.json fallback
      {
        name: 'portfolio-image-manifest',
        resolveId(id) {
          if (id === VIRTUAL_MANIFEST_ID) return RESOLVED_VIRTUAL_MANIFEST_ID;
          return null;
        },
        load(id) {
          if (id === RESOLVED_VIRTUAL_MANIFEST_ID) {
            const manifest = buildImageManifest(path.resolve(__dirname, 'public/images'));
            return `export default ${JSON.stringify(manifest)};`;
          }
          return null;
        },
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
