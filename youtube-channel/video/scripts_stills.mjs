import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'fs';
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [,, outDir, ...specs] = process.argv; // specs: name:frame
const serveUrl = await bundle({ entryPoint: './src/index.jsx' });
const comp = await selectComposition({ serveUrl, id: 'Main', browserExecutable: BX });
fs.mkdirSync(outDir, { recursive: true });
for (const s of specs) {
  const [name, frame] = s.split(':');
  await renderStill({ serveUrl, composition: comp, frame: Number(frame), output: `${outDir}/${name}.png`, browserExecutable: BX, scale: 0.5 });
  console.log('ok', name);
}
