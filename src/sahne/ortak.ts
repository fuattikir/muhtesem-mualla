import * as Phaser from 'phaser';
import { GORUS } from '../oyun/kamera';
import { calar } from '../ses/calar';

export const PX = 1 / 3; // atlas resimleri üç kat büyük üretilir
export const RENK = { koyu: 0x151d38, sut: 0xfbf7ec, safran: 0xf4b52f, ip: 0xc47d1a };
export const sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const karis = (a: number, b: number, u: number) => [16, 8, 0].reduce((r, k) => r | (Math.round(((a >> k) & 255) + (((b >> k) & 255) - ((a >> k) & 255)) * u) << k), 0);
/** İki rengi en kısa ton yolundan karıştırır: arada çamurlaşmaz. */
const tonla = (a: number, b: number, u: number) => { const P = Phaser.Display.Color, p = P.IntegerToColor(a), q = P.IntegerToColor(b); let f = q.h - p.h; if (f > 0.5) f -= 1; if (f < -0.5) f += 1; return P.HSVToRGB((p.h + f * u + 1) % 1, p.s + (q.s - p.s) * u, p.v + (q.v - p.v) * u).color; };
/** x'teki renk: her bölge [başladığı x, renkler...]; sınıra yaklaşınca sıradakine karışır. */
export const bolgeRengi = (liste: number[][], x: number, i: number, gecis = 260) => { const n = liste.filter(([q]) => x >= q).length - 1, s = liste[n + 1], v = liste[n][i]; return s && s[0] - x < gecis ? tonla(v, s[i], 1 - (s[0] - x) / gecis) : v; };

/** Kamerayı verilen yüksekliğe ayarlar, görünen genişliği verir. */
export function kur(s: Phaser.Scene, gorus = GORUS) {
  const c = s.cameras.main, k = s.scale.height / gorus;
  c.setOrigin(0, 0).setZoom(k);
  return s.scale.width / k;
}

/** Arka plan katmanları: sabit ışınlar, İstanbul panosu, ipek tepeler. Kamera uzaklaşınca bunlar büyüklüğünü korur (oran). */
export class Arka {
  private isin: Phaser.GameObjects.Image;
  readonly sehir: Phaser.GameObjects.TileSprite;
  readonly tepe: Phaser.GameObjects.TileSprite;
  constructor(s: Phaser.Scene) {
    this.isin = s.add.image(0, 0, 'arkaplan').setOrigin(0.5, 0).setScrollFactor(0).setDepth(-30);
    const kat = (ad: string, d: number) => s.add.tileSprite(0, 0, 10, 10, ad).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setTileScale(0.5);
    this.sehir = kat('istanbul', -29); this.tepe = kat('tepeler', -27);
    this.sehir.tilePositionY = this.tepe.tilePositionY = 1; // döşemenin alt sırası üst kenara sızıp ince bir çizgi çekmesin
  }
  private en = 900;
  yerlestir(en: number) {
    this.en = en;
    this.sehir.setSize(en + 2, 230); this.tepe.setSize(en + 2, 200);
  }
  kaydir(x: number, y: number, oran = 1) {
    this.isin.setPosition((this.en / 2) * oran, 0).setDisplaySize(Math.max(this.en, 900) * oran, GORUS * oran);
    this.sehir.setScale(oran).setPosition(-oran, (52 - y * 0.08) * oran); this.sehir.tilePositionX = x * 0.12 * 2;
    this.tepe.setScale(oran).setPosition(-oran, (176 - y * 0.22) * oran); this.tepe.tilePositionX = x * 0.3 * 2;
  }
}

interface Parca { g: Phaser.GameObjects.Image; vx: number; vy: number; ag: number; t: number; omur: number; don: number; buyu: number; olcek: number }
/** Kâğıt kesiği parçacıklar: duman, konfeti, yıldız. */
export class Parcaciklar {
  private liste: Parca[] = [];
  constructor(private s: Phaser.Scene) {}
  at(kare: string, x: number, y: number, o: Partial<Omit<Parca, 'g' | 't'>> & { derinlik?: number; /** Düz renk. */ renk?: number; /** Üstüne düşen ışık. */ isik?: number } = {}) {
    const g = this.s.add.image(x, y, 'dekor', kare).setDepth(o.derinlik ?? 12), olcek = (o.olcek ?? 1) * PX;
    g.setScale(olcek).setAngle(Math.random() * 60 - 30); if (o.renk !== undefined) g.setTint(o.renk).setTintMode(Phaser.TintModes.FILL); else if (o.isik !== undefined) g.setTint(o.isik);
    this.liste.push({ g, vx: 0, vy: 0, ag: 0, omur: 0.5, don: 0, buyu: 0, ...o, olcek, t: 0 });
  }
  duman(x: number, y: number, n = 5, olcek = 0.6, derinlik = 12, isik?: number) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.at('duman1', x + Math.cos(a) * 9, y + Math.sin(a) * 6, { vx: Math.cos(a) * 60, vy: Math.sin(a) * 34 - 18, olcek: olcek * (0.6 + Math.random() * 0.5), omur: 0.32 + Math.random() * 0.16, buyu: -1.2, derinlik, isik }); } }
  konfeti(x: number, y: number, n = 9, guc = 1) { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * Math.random()), h = (120 + Math.random() * 150) * guc; this.at(['karo', 'kupa', 'yildiz'][i % 3], x, y, { vx: Math.cos(a) * h, vy: Math.sin(a) * h, ag: 460, omur: 0.75 + Math.random() * 0.35, don: Math.random() * 500 - 250, olcek: 0.6, derinlik: 7 }); } }
  toz(x: number, y: number, yon = 0) { this.at('duman1', x, y - 3, { vx: -yon * 40 + Math.random() * 20 - 10, vy: -18, olcek: 0.2 + Math.random() * 0.1, omur: 0.26, buyu: 0.6, derinlik: 8 }); }
  ilerle(dt: number) {
    this.liste = this.liste.filter((p) => {
      p.t += dt; const k = p.t / p.omur; if (k >= 1) { p.g.destroy(); return false; }
      p.vy += p.ag * dt; p.g.x += p.vx * dt; p.g.y += p.vy * dt; p.g.angle += p.don * dt;
      p.g.setScale(Math.max(0.01, p.olcek * (1 + p.buyu * k) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1))); return true;
    });
  }
}

export const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export { calar, GORUS };
