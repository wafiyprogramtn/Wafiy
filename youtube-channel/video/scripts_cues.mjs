import fs from 'fs';
import { plan } from './src/timing.mjs';
const [,, tlPath, outPath] = process.argv;
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const cues = [];
for (const sc of tl.scenes) for (const c of plan(sc).cues) cues.push({ t: (sc.start + c.f) / tl.fps, s: c.s, g: c.g, scene: sc.id, type: sc.type });
cues.sort((a, b) => a.t - b.t);
fs.writeFileSync(outPath, JSON.stringify({ total: tl.total / tl.fps, scenes: tl.scenes.map(s => ({ id: s.id, type: s.type, t: s.start / tl.fps, d: s.dur / tl.fps })), cues }, null, 1));
console.log(cues.length, 'cues');
