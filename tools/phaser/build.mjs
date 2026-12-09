// Custom, slimmer Phaser build (only the modules this game uses: no physics, tilemaps,
// Phaser sound, 3D camera...). ~30% smaller than the stock phaser.min.js and faster to parse.
//   npm run build:phaser   -> lib/phaser.min.js
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// Phaser's own build replaces these "typeof FLAG" checks at compile time.
const FLAGS = { CANVAS_RENDERER: true, WEBGL_RENDERER: true, WEBGL_DEBUG: false, EXPERIMENTAL: false,
  PLUGIN_3D: false, PLUGIN_CAMERA3D: false, PLUGIN_FBINSTANT: false, FEATURE_SOUND: false };
const flags = { name: 'phaser-flags', setup(b) {
  b.onLoad({ filter: /phaser[\\/]src[\\/].*\.js$/ }, a => {
    let s = fs.readFileSync(a.path, 'utf8');
    for (const [k, v] of Object.entries(FLAGS)) s = s.replace(new RegExp('typeof ' + k + '\\b', 'g'), String(v));
    return { contents: s, loader: 'js' };
  });
} };

await esbuild.build({
  entryPoints: [path.join(HERE, 'entry.js')], bundle: true, minify: true, format: 'iife', target: 'es2017',
  outfile: path.join(HERE, '..', '..', 'lib', 'phaser.min.js'), plugins: [flags], define: { global: 'window' },
  loader: { '.frag': 'text', '.vert': 'text' }, legalComments: 'none', logLevel: 'warning',
  banner: { js: '/* Phaser v3.90.0 (custom build: tools/phaser) | MIT License | phaser.io */' }
});
console.log('lib/phaser.min.js', (fs.statSync(path.join(HERE, '..', '..', 'lib', 'phaser.min.js')).size / 1024).toFixed(0), 'KB');
