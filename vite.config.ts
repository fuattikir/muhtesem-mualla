import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { defineConfig } from 'vite';
/** Her resim ve sesin içeriğinden kısa bir damga: adresin sonuna eklenir, dosya değişince telefon yenisini indirir. sw.js de saklarken bunu denetler. */
const damga = Object.fromEntries(['resim', 'ses'].flatMap((k) => { const yer = new URL(`./public/${k}/`, import.meta.url); return fs.readdirSync(yer).filter((d) => /\.(webp|json)$/.test(d)).map((d) => [`${k}/${d}`, createHash('sha1').update(fs.readFileSync(new URL(d, yer))).digest('hex').slice(0, 8)]); }));
/** Sayfadaki resimlerin adresine de damga ekler. */
const damgala = { name: 'damgala', transformIndexHtml: { order: 'post' as const, handler: (h: string) => h.replace(/(src="(?:\.\/)?)(resim\/[^"?]+)"/g, (_, bas: string, yol: string) => `${bas}${yol}?${damga[yol]}"`) } };
// base './' : oyun hem GitHub Pages alt klasöründe hem de başka bir adreste çalışsın.
export default defineConfig({ base: './', define: { __DAMGA__: JSON.stringify(damga) }, plugins: [damgala], build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
