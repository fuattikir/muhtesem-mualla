import type * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import { yolY, type Dunya, type YolDurum } from '../oyun/dunya';
import { DIP } from '../oyun/kamera';
import { PX } from './ortak';

const ARA = 56; // iki düğüm arası
interface Serit { k: YolDurum; n: number; parca: Phaser.GameObjects.Image[]; dugum: Phaser.GameObjects.Image[]; sarkan: Phaser.GameObjects.Image[]; yaylar: Phaser.GameObjects.Image[]; oklar: Phaser.GameObjects.Image[]; faz: number }

/** Düğüm düğüm mendilden yollar. Her karede kuralların verdiği eğriye oturur; hafif rüzgârla dalgalanır. */
export class Mendiller {
  private seritler: Serit[] = [];
  constructor(s: Phaser.Scene, d: Dunya) {
    const im = (ad: string, ox: number, oy: number, derinlik: number) => s.add.image(0, 0, 'dekor', ad).setOrigin(ox, oy).setScale(PX).setDepth(derinlik);
    const zeminUstu = (x: number, y: number) => Math.min(DIP + 30, ...d.b.yerler.filter((q: Yer) => q.tur === 'zemin' && x > q.x - 4 && x < q.x + q.en + 4 && q.y >= y - 2).map((q) => q.y));
    d.yollar.forEach((k, sira) => {
      const n = Math.max(2, Math.round((k.x2 - k.x) / ARA)), renk = (i: number) => (k.tur === 'yay' ? 0 : 1 + ((i + sira * 2) % 5)); // zıplatan mendil hep safrandır, uzaktan tanınır
      const yaylar: Phaser.GameObjects.Image[] = [], oklar = k.tur === 'yay' ? [0, 1].map(() => im('yukariOk', 0.5, 0.5, 5)) : [];
      this.seritler.push({
        yaylar, oklar,
        k, n, faz: sira * 1.9,
        parca: Array.from({ length: n }, (_, i) => im(`mdl_${renk(i)}`, 0.5, 12.5 / 40, 3)), dugum: Array.from({ length: n + 1 }, (_, i) => im(`dugum_${k.tur === 'yay' ? 1 : renk(i + 3)}`, 0.5, 0.52, 3.1)),
        sarkan: k.tur === 'kayak' ? Array.from({ length: n * 3 }, (_, i) => im(`sarkma_${renk(Math.floor(i / 3))}`, 0, 0, 1 + (i % 3) * 0.01)) : [],
      });
      // Gergin mendil iki direğin arasındadır; uçurumda direkler dibe kadar iner.
      if (k.tur === 'yay') for (const [x, y] of [[k.x, k.y], [k.x2, k.y2]]) {
        const alt = zeminUstu(x, y); yaylar.push(im('yayDirek', 0.5, 70 / 76, 1.8).setPosition(x, y + 32));
        for (let q = y + 31; q < alt; q += 95) { const v = Math.round(255 * Math.max(0.35, 1 - (q - y) / 420)); im('direkGovde', 0.5, 0, 1.7).setPosition(x, q).setTint((v << 16) | (v << 8) | v); }
      }
    });
  }
  /** ogrendi: oyuncu basılı tutarak yükseğe sekmeyi biliyorsa oklar silikleşir. */
  ciz(t: number, kx: number, en: number, ogrendi: boolean) {
    for (const { k, n, parca, dugum, sarkan, yaylar, oklar, faz } of this.seritler) {
      const gor = k.x2 > kx - 80 && k.x < kx + en + 80; if (parca[0].visible !== gor) for (const g of [...parca, ...dugum, ...sarkan, ...yaylar, ...oklar]) g.setVisible(gor); if (!gor) continue;
      const w = (k.x2 - k.x) / n, ruzgar = k.tur === 'kayak' ? 1 : 1.5;
      // Zıplatan mendil boşken de ara sıra yukarı zıplar: "bana bas".
      const y = k.tur === 'yay' ? (x: number) => yolY(k, x) - (Math.abs(k.z) < 1 ? 7 : 0) * Math.max(0, Math.sin(t * 3.4 + faz)) ** 8 * Math.sin((Math.PI * (x - k.x)) / (k.x2 - k.x)) : (x: number) => yolY(k, x) + Math.sin(t * 2.3 + x * 0.021 + faz) * ruzgar;
      for (const g of yaylar) g.setScale(PX, (PX * 32 * (1 - Math.max(-0.3, Math.min(0.45, k.z / 60)))) / 62); // yaylar mendille birlikte ezilir
      oklar.forEach((g, i) => { const v = (t * 0.75 + i * 0.5) % 1; g.setPosition((k.x + k.x2) / 2, k.y - 24 - v * 46).setAlpha(Math.sin(Math.PI * v) * (ogrendi ? 0.4 : 1)).setScale(PX * (0.85 + 0.2 * v)); });
      let xa = k.x, ya = y(xa);
      for (let i = 0; i <= n; i++) {
        dugum[i].setPosition(xa, ya + 5).setAngle(Math.sin(t * 1.9 + i * 1.3 + faz) * 5); if (i === n) break;
        const xb = k.x + (i + 1) * w, yb = y(xb), xo = (xa + xb) / 2, yo = Math.max((ya + yb) / 2, y(xo) - 1);
        parca[i].setPosition(xo, yo + 3).setRotation(Math.atan2(yb - ya, xb - xa)).setScale((PX * (Math.hypot(xb - xa, yb - ya) + 4)) / 62, PX);
        for (let j = 0; j < 3 && sarkan.length; j++) { const p = w / 3, x = xa + j * p; sarkan[i * 3 + j].setPosition(x, y(x + p) + 3 + Math.sin(t * 2.1 + x * 0.03) * 1.5).setDisplaySize(p + 0.8 + Math.sin(t * 1.6 + x * 0.05) * 0.5, 380); }
        xa = xb; ya = yb;
      }
    }
  }
}
