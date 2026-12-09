// Build the game for GitHub Pages.
//   npm run build        -> js/game.min.js, index.html, sw.js, dev.html (+ atlas if Python is available)
//
// src/ is plain browser JS split into files that share one scope; the build concatenates them
// in the order below, wraps them in an IIFE and minifies. Order matters only for constants that
// are used while the file is being evaluated (data before the code that reads it).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = p => path.join(ROOT, p);

export const SOURCES = [
  'core/config.js', 'core/font.js', 'data/sprites.js', 'data/gameplay.js', 'data/stages.js',
  'core/audio.js', 'core/textures.js', 'core/stageTextures.js', 'core/progress.js',
  'ui/widgets.js', 'ui/pixelArt.js', 'ui/effects.js', 'ui/village.js', 'ui/dialogue.js',
  'scenes/Boot.js', 'scenes/Menu.js', 'scenes/Story.js', 'scenes/Lobby.js', 'scenes/Game.js', 'scenes/GameFx.js', 'scenes/GameWorld.js',
  'scenes/Pause.js', 'scenes/Over.js', 'scenes/EndOver.js', 'scenes/Win.js', 'scenes/Secret.js',
  'main.js'
];

// 1. sprite atlas (art/ -> assets/atlas.png + .json)
if (!process.argv.includes('--no-atlas')) {
  try { execSync('python3 tools/pack_atlas.py', { cwd: ROOT, stdio: 'inherit' }); }
  catch (e) { console.warn('atlas not rebuilt (needs python3 + Pillow); using the existing one'); }
}

// 2. game code
const code = "'use strict';\n(() => {\n" +
  SOURCES.map(f => `// ---- src/${f}\n` + fs.readFileSync(r('src/' + f), 'utf8')).join('\n') + '\n})();\n';
const out = await esbuild.transform(code, { minify: true, target: 'es2018', legalComments: 'none', charset: 'utf8' });
fs.mkdirSync(r('js'), { recursive: true });
fs.writeFileSync(r('js/game.min.js'), '/* Christmas Joker: Snowboard Mayhem — built from src/, do not edit */\n' + out.code);

// 3. version tag = hash of everything the page loads (busts browser + service-worker caches)
const hash = crypto.createHash('sha1');
['js/game.min.js', 'lib/phaser.min.js', 'assets/atlas.png', 'assets/atlas.json', 'assets/menu.png', 'assets/menu.json', 'assets/menu_bg.jpg', 'assets/reveal.jpg', 'src/web/style.css',
  ...fs.readdirSync(r('assets/fonts')).filter(f => f.endsWith('.woff2')).map(f => 'assets/fonts/' + f)]
  .forEach(f => fs.existsSync(r(f)) && hash.update(fs.readFileSync(r(f))));
const V = hash.digest('hex').slice(0, 10);

fs.mkdirSync(r('css'), { recursive: true });
fs.writeFileSync(r('css/style.css'), fs.readFileSync(r('src/web/style.css'), 'utf8').replaceAll('__V__', V));
const stamp = s => s.replaceAll('__V__', V);
fs.writeFileSync(r('index.html'), stamp(fs.readFileSync(r('src/web/index.html'), 'utf8')));
fs.writeFileSync(r('sw.js'), stamp(fs.readFileSync(r('src/web/sw.js'), 'utf8')));

// 4. dev.html: same page but loads every source file separately (readable stack traces, no build needed
//    after editing src/ — just refresh). No service worker, no minification.
const dev = fs.readFileSync(r('src/web/index.html'), 'utf8')
  .replace(/<script defer src="js\/game\.min\.js[^"]*"><\/script>/,
    SOURCES.map(f => `<script defer src="src/${f}"></script>`).join('\n'))
  .replace(/<script>\s*\/\/ Offline cache[\s\S]*?<\/script>/, '')
  .replaceAll('?v=__V__', '').replace("window.CJ_VERSION = '__V__';", 'window.CJ_VERSION = String(Date.now());');
fs.writeFileSync(r('dev.html'), dev);

const kb = f => (fs.statSync(r(f)).size / 1024).toFixed(0) + ' KB';
console.log(`built v${V}: game.min.js ${kb('js/game.min.js')}, phaser ${kb('lib/phaser.min.js')}, atlas ${kb('assets/atlas.png')}`);
