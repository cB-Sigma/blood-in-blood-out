// Compiles the Blood engine to WebAssembly and packs everything into one index.html.
import { execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => readFileSync(join(root, f), 'utf8');
mkdirSync(join(root, 'build'), { recursive: true });
execFileSync('blood', ['build', 'bibo.api', '--target', 'wasm32-unknown-unknown', '--emit', 'cdylib', '-o', 'build/game.wasm'], { cwd: root, stdio: 'inherit' });
const wasm = readFileSync(join(root, 'build/game.wasm'));
const js = [`const WASM = '${wasm.toString('base64')}';`, read('scripts/engine.mjs').replaceAll('export ', ''), read('web/art.js'), read('web/story.js'), read('web/app.js')].join('\n');
writeFileSync(join(root, 'index.html'), read('web/page.html').replace('/*STYLE*/', () => read('web/style.css')).replace('/*SCRIPT*/', () => js));
console.log(`index.html written, engine is ${(wasm.length / 1024).toFixed(0)} KB of WebAssembly`);
