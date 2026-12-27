import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { defineConfig } from 'vite';
/** Her resmin içeriğinden kısa bir damga: adresin sonuna eklenir, resim değişince telefon yenisini indirir. */
const resimler = new URL('./public/resim/', import.meta.url);
const damga = Object.fromEntries(fs.readdirSync(resimler).filter((d) => /\.(webp|json)$/.test(d)).map((d) => [d, createHash('sha1').update(fs.readFileSync(new URL(d, resimler))).digest('hex').slice(0, 8)]));
// base './' : oyun hem GitHub Pages alt klasöründe hem de başka bir adreste çalışsın.
export default defineConfig({ base: './', define: { __RESIM__: JSON.stringify(damga) }, build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
