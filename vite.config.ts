import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

/**
 * GitHub Pages などのサブパス公開時にもアセットパスが正しく解決されるよう
 * 環境変数 VITE_BASE_PATH を安全な形式（先頭・末尾スラッシュ付き）に正規化します。
 */
function resolveBasePath(rawBase?: string): string {
  try {
    if (!rawBase || !rawBase.trim()) {
      return '/';
    }
    const trimmed = rawBase
      .trim()
      .replace(/^['"`]+|['"`]+$/g, '')
      .trim();
    if (!trimmed || trimmed === '/') {
      return '/';
    }
    if (trimmed === './') {
      return './';
    }
    const stripped = trimmed.replace(/^\/+|\/+$/g, '');
    return stripped ? `/${stripped}/` : '/';
  } catch (error) {
    console.error('[vite.config] ベースパスの解決に失敗したためデフォルト値を使用します:', error);
    return '/';
  }
}

export default defineConfig(() => {
  const base = resolveBasePath(process.env.VITE_BASE_PATH);

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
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
