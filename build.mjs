// Build script: bundles the app with esbuild and writes a static site to ./dist
//   node build.mjs            production build
//   node build.mjs --watch    rebuild on change and serve ./dist on http://localhost:3000
import { build, context } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const watch = process.argv.includes('--watch');
const out = 'dist';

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
  define: { 'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production') },
};

function writeHtml(metafile) {
  const files = Object.keys(metafile.outputs);
  const js = files.find((f) => f.endsWith('.js'));
  const css = files.find((f) => f.endsWith('.css'));
  const rel = (p) => '/' + p.replace(/^dist\//, '');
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

function serve() {
  createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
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
  serve();
} else {
  const result = await build(options);
  writeHtml(result.metafile);
  console.log('Built to ./dist');
}
