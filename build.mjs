// Build script: bundles the app with esbuild and writes a static site to ./dist
//   node build.mjs            production build
//   node build.mjs --watch    rebuild on change and serve ./dist + /api/* on http://localhost:3000
import { build, context } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

/** Load .env and .env.local into process.env without overriding existing env vars (e.g. Vercel). */
function loadEnvFiles() {
  for (const file of ['.env', '.env.local']) {
    if (!existsSync(file)) continue;
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  }
}

loadEnvFiles();

const watch = process.argv.includes('--watch');
const out = 'dist';

const PUBLIC_ENV_KEYS = [
  'PUBLIC_FIREBASE_API_KEY',
  'PUBLIC_FIREBASE_AUTH_DOMAIN',
  'PUBLIC_FIREBASE_PROJECT_ID',
  'PUBLIC_FIREBASE_STORAGE_BUCKET',
  'PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'PUBLIC_FIREBASE_APP_ID',
  'PUBLIC_FIREBASE_MEASUREMENT_ID',
  'PUBLIC_CLOUDINARY_CLOUD_NAME',
];

const define = {
  'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production'),
};
for (const key of PUBLIC_ENV_KEYS) {
  define[`process.env.${key}`] = JSON.stringify(process.env[key] ?? '');
}

const options = {
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outdir: join(out, 'assets'),
  entryNames: '[name]-[hash]',
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  minify: !watch,
  sourcemap: watch,
  metafile: true,
  logLevel: 'info',
  define,
};

function writeHtml(metafile) {
  const files = Object.keys(metafile.outputs);
  const js = files.find((f) => f.endsWith('.js'));
  const css = files.find((f) => f.endsWith('.css'));
  const rel = (p) => '/' + p.replace(/\\/g, '/').replace(/^dist\//, '');
  const html = readFileSync('index.html', 'utf8')
    .replace('<!--CSS-->', css ? `<link rel="stylesheet" href="${rel(css)}" />` : '')
    .replace('<!--JS-->', js ? `<script type="module" src="${rel(js)}"></script>` : '');
  writeFileSync(join(out, 'index.html'), html);
}

function prepare() {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  if (existsSync('public')) cpSync('public', out, { recursive: true });
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.map': 'application/json',
};

async function serve() {
  const { default: signHandler } = await import('./api/cloudinary/sign.mjs');
  const { default: deleteHandler } = await import('./api/cloudinary/delete.mjs');
  const { default: verifyHandler } = await import('./api/auth/verify.mjs');

  createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/api/auth/verify') {
      await verifyHandler(req, res);
      return;
    }
    if (url.pathname === '/api/cloudinary/sign') {
      await signHandler(req, res);
      return;
    }
    if (url.pathname === '/api/cloudinary/delete') {
      await deleteHandler(req, res);
      return;
    }

    let file = normalize(join(out, decodeURIComponent(url.pathname)));
    if (!file.startsWith(out) || !existsSync(file) || extname(file) === '') file = join(out, 'index.html');
    res.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream');
    res.end(readFileSync(file));
  }).listen(3000, () => console.log('Dev server: http://localhost:3000'));
}

prepare();
if (watch) {
  const ctx = await context({
    ...options,
    plugins: [
      {
        name: 'write-html',
        setup(b) {
          b.onEnd((r) => r.metafile && writeHtml(r.metafile));
        },
      },
    ],
  });
  await ctx.watch();
  await serve();
} else {
  const result = await build(options);
  writeHtml(result.metafile);
  console.log('Built to ./dist');
}
