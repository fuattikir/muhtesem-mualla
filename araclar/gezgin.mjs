// Bütün bölümlerde takılınan yer arar: node araclar/gezgin.mjs [1,2,13] [sn=24] [tohum=1]
import { execFile } from 'node:child_process'; import { cpus } from 'node:os'; import { build } from 'vite';
const [liste = '1,2,3,4,5,6,7,8,9,10,11,12,13', sn = '24', tohum = '1'] = process.argv.slice(2), dis = '.gecici/gezgin';
await build({ logLevel: 'error', publicDir: false, build: { ssr: 'araclar/gezgin/gezgin.ts', outDir: dis, emptyOutDir: true } });
const L = liste.split(','), isci = async () => { while (L.length) { const n = L.shift(); console.log(await new Promise((r) => execFile(process.execPath, ['--max-old-space-size=3000', `${dis}/gezgin.js`, n, sn, tohum], { maxBuffer: 1e7 }, (h, o) => r((o + (h ? `KALDI ${n}: ${h.message.slice(0, 200)}` : '')).trim())))); } };
await Promise.all(Array.from({ length: Math.max(1, Math.min(6, cpus().length >> 1)) }, isci));
