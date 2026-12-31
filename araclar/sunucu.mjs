// dist klasörünü yayındaki gibi sunar; internet kesilmesi, yavaşlık ve yeni sürüm taklit edilebilir.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export async function sunucuAc(kok) {
  const h = { kapali: false, /** (yol) => bekletilecek ms */ bekle: () => 0, /** (yol, içerik) => değişmiş içerik; null: 404 */ degistir: (_, b) => b, istek: [] };
  const s = http.createServer(async (q, y) => {
    if (h.kapali) return q.socket.destroy(); const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/oyun\//, '') || 'index.html'; h.istek.push(yol + (q.url.includes('?') ? '?' + q.url.split('?')[1] : '')); const ms = h.bekle(yol); if (ms) await new Promise((r) => setTimeout(r, ms)); if (h.kapali) return q.socket.destroy();
    let b = null; try { b = fs.readFileSync(path.join(kok, yol)); } catch { /* yok */ } b = h.degistir(yol, b); if (!b) { y.writeHead(404, { 'content-type': 'text/html' }); return y.end('<h1>404</h1>'); }
    y.writeHead(200, { 'content-type': TUR[path.extname(yol)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); y.end(b);
  });
  await new Promise((r) => s.listen(0, r)); h.adres = `http://localhost:${s.address().port}/oyun/`; h.kapat = () => { s.closeAllConnections(); s.close(); }; return h;
}
