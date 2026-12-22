import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TEMP_OUT_DIR = path.join(ROOT_DIR, '.standalone-build');
const OUTPUT_HTML_PATH = path.join(ROOT_DIR, 'cronium.html');

const PUBLIC_ASSETS_TO_INLINE = [
  { urlPath: '/cronium-logo.svg', filePath: 'public/cronium-logo.svg', mime: 'image/svg+xml' },
  {
    urlPath: '/assets/aistudio/Cronium_brand_new_logo_18b0ec17.jpeg',
    filePath: 'public/assets/aistudio/Cronium_brand_new_logo_18b0ec17.jpeg',
    mime: 'image/jpeg',
  },
  {
    urlPath: '/assets/aistudio/event_pytorch_cover.png',
    filePath: 'public/assets/aistudio/event_pytorch_cover.png',
    mime: 'image/png',
  },
  {
    urlPath: '/assets/aistudio/image_d67077f5.png',
    filePath: 'public/assets/aistudio/image_d67077f5.png',
    mime: 'image/png',
  },
];

async function loadDataUriMap() {
  const entries = [];
  for (const item of PUBLIC_ASSETS_TO_INLINE) {
    const absPath = path.join(ROOT_DIR, item.filePath);
    try {
      const buf = await fs.readFile(absPath);
      const dataUri = `data:${item.mime};base64,${buf.toString('base64')}`;
      entries.push([item.urlPath, dataUri]);
    } catch {
      console.warn(`Skipping missing asset: ${item.filePath}`);
    }
  }
  return entries;
}

function inlinePublicUrls(text, dataUriEntries) {
  let result = text;
  for (const [urlPath, dataUri] of dataUriEntries) {
    result = result.split(urlPath).join(dataUri);
  }
  return result;
}

async function run() {
  process.env.NODE_ENV = 'production';
  const dataUriEntries = await loadDataUriMap();

  await fs.rm(TEMP_OUT_DIR, { recursive: true, force: true });

  await build({
    root: ROOT_DIR,
    mode: 'production',
    configFile: false,
    publicDir: false,
    base: './',
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': ROOT_DIR,
      },
    },
    build: {
      outDir: TEMP_OUT_DIR,
      emptyOutDir: true,
      target: ['es2020', 'safari14', 'chrome87', 'firefox78'],
      cssTarget: ['chrome87', 'safari14', 'firefox78'],
      assetsInlineLimit: 100 * 1024 * 1024,
      cssCodeSplit: false,
      sourcemap: false,
      minify: 'esbuild',
      rollupOptions: {
        input: path.join(ROOT_DIR, 'src/main.tsx'),
        output: {
          format: 'iife',
          name: 'CroniumApp',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  });

  const builtFiles = await fs.readdir(TEMP_OUT_DIR);
  const jsFile = builtFiles.find((f) => f.endsWith('.js'));
  const cssFile = builtFiles.find((f) => f.endsWith('.css'));

  if (!jsFile) {
    throw new Error('Standalone build did not emit a JS bundle.');
  }

  const [rawHtml, rawJs, rawCss] = await Promise.all([
    fs.readFile(path.join(ROOT_DIR, 'index.html'), 'utf8'),
    fs.readFile(path.join(TEMP_OUT_DIR, jsFile), 'utf8'),
    cssFile ? fs.readFile(path.join(TEMP_OUT_DIR, cssFile), 'utf8') : Promise.resolve(''),
  ]);

  const inlinedHtml = inlinePublicUrls(rawHtml, dataUriEntries);
  const inlinedJs = inlinePublicUrls(rawJs, dataUriEntries).replace(/<\/(script)/gi, '<\\/$1');
  const inlinedCss = inlinePublicUrls(rawCss, dataUriEntries).replace(/<\/(style)/gi, '<\\/$1');

  let finalHtml = inlinedHtml.replace(
    '</head>',
    () => `    <style>\n${inlinedCss}\n    </style>\n  </head>`
  );

  finalHtml = finalHtml.replace(
    /<script\s+type="module"\s+src="\/src\/main\.tsx"\s*><\/script>/i,
    () => `<script>\n${inlinedJs}\n    </script>`
  );

  await fs.writeFile(OUTPUT_HTML_PATH, finalHtml, 'utf8');
  await fs.rm(TEMP_OUT_DIR, { recursive: true, force: true });

  const stat = await fs.stat(OUTPUT_HTML_PATH);
  const sizeMb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log(`Generated standalone HTML: ${OUTPUT_HTML_PATH} (${sizeMb} MB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
