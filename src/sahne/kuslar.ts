import * as Phaser from 'phaser';
import type { Dunya } from '../oyun/dunya';
import { DIP } from '../oyun/kamera';
import type { KusDurum } from '../oyun/kus';
import { Parcaciklar, PX, sinirla } from './ortak';

const OLCEK = 0.62;
interface Kus { k: KusDurum; g: Phaser.GameObjects.Image; noktalar: Phaser.GameObjects.Image[]; yon: number; faz: number }

/** Şapka taşıyan güvercinler, uçacakları yolun noktaları, Paşa ve simitleri. */
export class KusCizim {
  private kuslar: Kus[] = [];
  private pasa?: Phaser.GameObjects.Image;
  private simitler: { g: Phaser.GameObjects.Image; ip: Phaser.GameObjects.Rectangle; cengel: Phaser.GameObjects.Image; yol: Phaser.GameObjects.Image[] }[] = [];
  private dusunce?: Phaser.GameObjects.Image;
  private pasaYon = 1;
  /** Paşa ürkünce: ezilir, yay gibi uzar, donakalır. Geçen süre; 9 olağan hal. */
  private sok = 9;
  private binekK = 1;
  /** Bitiş sahnesinde Paşa'yı sahne yönetir. */
  pasaElle?: { x: number; y: number; ucar: boolean; yon: number; k?: number };

  constructor(s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const im = (ad: string, derinlik: number, k = 1) => s.add.image(0, 0, 'dekor', ad).setScale(PX * k).setDepth(derinlik), B = d.b;
    d.kus.liste.forEach((k, i) => {
      const b = k.yol.at(0), alt = Math.min(DIP + 30, ...B.yerler.filter((y) => y.tur === 'zemin' && b.x > y.x && b.x < y.x + y.en && y.y > b.y).map((y) => y.y));
      im('tunek', 4.4).setOrigin(0.5, 6 / 46).setPosition(b.x, b.y + 22); for (let y = b.y + 52, n = 0; y < alt; y += 95, n++) { const v = Math.round(255 * Math.max(0.4, 1 - n * 0.16)), g = im('tunekGovde', 1.7).setOrigin(0.5, 0).setPosition(b.x, y).setTint((v << 16) | (v << 8) | v); if (y + 96 > alt) g.setCrop(0, 0, 36, (alt - y) * 3); }
      const n = Math.floor(k.yol.boy / 26); this.kuslar.push({ k, yon: 1, faz: i * 1.7, noktalar: Array.from({ length: n }, (_, j) => { const q = k.yol.at((j + 1) * 26); return im('nokta', 4.3).setPosition(q.x, q.y + 4); }), g: im('guv0', 7.4, OLCEK) });
    });
    for (const q of d.kus.simitler) this.simitler.push({ ip: s.add.rectangle(q.x, q.y, 1.4, 10, 0xf6e3bd, 0.8).setOrigin(0.5, 1).setDepth(4.6), cengel: im('tunek', 4.4).setPosition(q.hedef.x, q.hedef.y + 34).setVisible(false), g: im('simitK', 5.2, 0.72), yol: Array.from({ length: 21 }, (_, i) => { const u = (i + 1.6) / 22.6; return im('nokta', 4.3).setPosition(q.x + (q.hedef.x - q.x) * u, q.y + (q.hedef.y - q.y) * u - 42 * 4 * u * (1 - u)); }) });
    this.dusunce = im('dusunce', 7.7).setOrigin(0.12, 0.95).setVisible(false);
    if (d.kus.pasa) this.pasa = im('pasa0', 7.5, OLCEK * 1.14);
  }

  urktu(pasa: boolean, x: number, y: number) { if (pasa) this.sok = 0; for (let i = 0; i < (pasa ? 9 : 6); i++) { const a = pasa ? (i / 9) * Math.PI * 2 + Math.random() * 0.5 : Math.random() * Math.PI * 2, r = pasa ? 24 : 0; this.p.at('tuy', x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, { vx: Math.cos(a) * (pasa ? 170 : 90), vy: Math.sin(a) * (pasa ? 110 : 70) - 50, ag: 130, omur: 0.9 + Math.random() * 0.5, don: Math.random() * 400 - 200, olcek: 0.7, derinlik: pasa ? 7.2 : 8 }); } } // tüyler Paşa'nın arkasından saçılır, yüzünü örtmez

  ciz(t: number, dt: number, kx: number, ky: number, en: number) {
    const { d } = this, mx = d.m.x;
    for (const { k, g, noktalar, faz } of this.kuslar) {
      const ku = this.kuslar.find((q) => q.k === k)!, gor = k.x > kx - 120 && k.x < kx + en + 120, ucar = k.durum === 'tasir' || k.durum === 'doner' || k.durum === 'atilir'; g.setVisible(gor);
      if (Math.abs(k.vx) > 20) ku.yon = Math.sign(k.vx); else if (k.durum === 'bekler') ku.yon = mx < k.x ? -1 : 1;
      const cirp = Math.sin(t * (k.durum === 'doner' ? 34 : 25) + faz);
      if (gor) g.setFrame(ucar ? (cirp > 0 ? 'guv2' : 'guv3') : Math.sin(t * 2 + faz) > 0.5 ? 'guv1' : 'guv0').setFlipX(ku.yon > 0).setPosition(k.x, k.y - (ucar ? cirp * 2.5 : 0) + (k.durum === 'konar' ? Math.sin(t * 9) * 2 : 0)).setAngle(ucar ? sinirla(k.vy * 0.05, -16, 16) * ku.yon : 0);
      // Yol: beklerken yakındaysa görünür, taşırken önündeki noktalar parlar.
      const yakin = k.yol.at(0).x - mx > -70 && k.yol.at(0).x - mx < 520, tasir = d.kus.tasiyan === k, a0 = tasir ? 1 : k.durum === 'bekler' && yakin ? 0.85 : 0, kos = (t * 300) % (k.yol.boy + 200);
      noktalar.forEach((n, i) => { const u = (i + 1) * 26, a = tasir ? (u > k.u ? 0.95 : 0) : a0 * (1 - 0.45 * sinirla(Math.abs(u - kos) / 90, 0, 1)); n.setVisible(a > 0.02); if (a > 0.02) n.setAlpha(n.alpha + (a - n.alpha) * Math.min(1, dt * 9)).setScale(PX * (0.9 + 0.55 * (1 - sinirla(Math.abs(u - (tasir ? k.u + 40 : kos)) / 70, 0, 1)))); else n.setAlpha(0); });
    }
    d.kus.simitler.forEach((q, i) => {
      const c = this.simitler[i], sal = q.durum === 'asili' ? Math.sin(t * 2.1) * 5 : 0, r = Phaser.Math.DegToRad(sal), asili = q.durum === 'asili';
      c.cengel.setVisible(true).setAlpha(asili ? 0.75 : 1); c.ip.setVisible(asili).setPosition(q.x + Math.sin(r) * 60, q.y - 18).setDisplaySize(1.4, Math.max(10, q.y - 18 - ky + 10)).setAngle(-sal * 0.3);
      const yolda = asili && Math.abs(mx - q.x) < 460, ks = (t * 0.55) % 1.25; c.yol.forEach((n, j) => n.setVisible(yolda).setScale(PX * (0.85 + 0.6 * (1 - sinirla(Math.abs(j / 21 - ks) / 0.13, 0, 1)))));
      c.g.setPosition(q.x, q.y + (q.durum === 'kondu' ? 8 : 0)).setAngle(q.durum === 'ucuyor' ? t * 700 : sal).setScale(PX * 0.72 * (asili ? 1 + 0.07 * Math.sin(t * 5) : 1));
    });
    const p = d.kus.pasa, g = this.pasa; if (!p || !g) return;
    // Paşa'nın aklı simitte.
    const istiyor = this.sok > 1.2 && Math.abs(p.x - mx) < 560 && !this.pasaElle && p.durum !== 'gelir' && d.kus.simitler.some((q) => q.durum === 'asili' && Math.abs(q.x - p.x) < 420); this.dusunce!.setVisible(istiyor).setPosition(p.x + 14, p.y - 44).setScale(PX * (1 + 0.05 * Math.sin(t * 4)));
    const e = this.pasaElle, x = e?.x ?? p.x, y = e?.y ?? p.y, ucar = e ? e.ucar : p.durum === 'gelir' || p.durum === 'tasir' || p.durum === 'doner' || p.durum === 'binek' || (p.durum === 'tutar' && d.b.pasa?.[p.sahne].ucus !== undefined), binek = !e && p.durum === 'binek';
    this.pasaYon = e ? e.yon : this.sok < 0.4 && !binek ? this.pasaYon : Math.abs(p.vx) > 20 ? Math.sign(p.vx) : mx < x ? -1 : 1; this.sok = Math.min(9, this.sok + dt); this.binekK += ((binek ? 1.42 : 1) - this.binekK) * (1 - Math.exp(-dt * 9)); const c = Math.sin(t * (binek && d.m.vy < 0 ? 40 : 27)); g.setDepth(binek ? 9.4 : 7.5);
    // Mualla başından fırlarken ezilir (ilk 0,1 sn), geri uzar, sönerek titrer.
    const q = this.sok, ez = q < 0.09 ? q / 0.09 : q < 0.24 ? 1 - ((q - 0.09) / 0.15) * 1.6 : -0.6 * Math.exp(-(q - 0.24) * 9) * Math.cos((q - 0.24) * 26), sx = q < 1.2 ? 1 + 0.34 * ez : 1, sy = q < 1.2 ? 1 - 0.4 * ez : 1, k = PX * OLCEK * 1.14 * (e?.k ?? this.binekK), sok = q < 0.62 && !e;
    g.setFrame(sok ? 'pasaSok' : ucar ? (c > 0 ? 'pasa2' : 'pasa3') : Math.sin(t * 2.1) > 0.4 ? 'pasa1' : 'pasa0').setFlipX(this.pasaYon > 0).setPosition(x, y - (ucar && !sok ? c * 2.5 : 0) + (1 - sy) * 25).setScale(k * sx, k * sy).setAngle(sok ? Math.sin(q * 34) * 7 * Math.exp(-q * 4) : binek ? sinirla(d.m.vy * 0.07, -18, 16) + (d.ucus.sersem > 0.5 && d.ucus.carpma ? Math.sin(t * 40) * 14 : 0) : 0);
  }
  /** Şapkanın kuştaki yeri: Paşa konunca başına geçirir, uçarken ayaklarında taşır. */
  sapkaYeri(t: number) {
    const { tasiyan: k, pasa: p } = this.d.kus; if (!k) return undefined;
    if (k === p) return p.durum === 'tutar' && this.d.b.pasa?.[p.sahne].ucus === undefined ? { x: p.x + this.pasaYon * 13, y: p.y - 30, a: this.pasaYon * -9, k: 0.5 } : { x: p.x + this.pasaYon * 4, y: p.y + 24, a: Math.sin(t * 10) * 8, k: 0.62 };
    return { x: k.x, y: k.y + 25, a: Math.sin(t * 9) * 9, k: 0.7 };
  }
  /** Bu yükseklikten bakınca Mualla'nın omzuna konmuş Paşa için ölçek. */
  derinlik(z: number) { this.pasa?.setDepth(z); }
}
