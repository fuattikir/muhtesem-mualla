import * as Phaser from 'phaser';
import { PX, RENK, sinirla } from './ortak';

type Yer2 = { x: number; y: number; /** Künye hedefin altında durur, ucu yukarı bakar. */ alt?: boolean };
export type Simge = 'sapka' | 'zipla' | 'sag' | 'sol' | 'dokun';

/** Şapkanın havada bıraktığı teyel izi: nereden nereye gittiği bir bakışta okunur. */
export class Teyel {
  private g: Phaser.GameObjects.Graphics; private iz: { x: number; y: number; t: number; yeni: boolean }[] = []; private ucuyordu = false;
  constructor(s: Phaser.Scene) { this.g = s.add.graphics().setDepth(6.9); }
  ciz(dt: number, ucuyor: boolean, x: number, y: number) {
    for (const p of this.iz) p.t += dt; this.iz = this.iz.filter((p) => p.t < 0.62);
    if (ucuyor) { const son = this.iz.at(-1); if (!this.ucuyordu || !son || Math.hypot(x - son.x, y - son.y) > 9) this.iz.push({ x, y, t: 0, yeni: !this.ucuyordu }); }
    this.ucuyordu = ucuyor; const g = this.g.clear(); let yol = 0;
    for (let i = 1; i < this.iz.length; i++) {
      const a = this.iz[i - 1], b = this.iz[i]; if (b.yeni) { yol = 0; continue; }
      const l = Math.hypot(b.x - a.x, b.y - a.y), dolu = yol % 24 < 14; yol += l; if (!dolu) continue;
      const v = 1 - b.t / 0.62; g.lineStyle(4.6, RENK.koyu, 0.5 * v).lineBetween(a.x, a.y, b.x, b.y).lineStyle(2.6, RENK.sut, v).lineBetween(a.x, a.y, b.x, b.y);
    }
  }
}

/** Mualla şapkadan fırlarken arkasında açılan kâğıt yıldız. */
export class Patlak {
  private g: Phaser.GameObjects.Graphics; private liste: { x: number; y: number; t: number; boy: number; aci: number }[] = [];
  constructor(s: Phaser.Scene) { this.g = s.add.graphics().setDepth(6.8); }
  ac(x: number, y: number, boy = 1) { this.liste.push({ x, y, t: 0, boy, aci: Math.random() * 0.5 }); }
  ciz(dt: number) {
    const g = this.g.clear(); this.liste = this.liste.filter((p) => (p.t += dt) < 0.3);
    for (const p of this.liste) {
      const u = p.t / 0.3, r = (26 + 46 * (1 - (1 - u) ** 3)) * p.boy, ic = r * (0.52 + 0.42 * u), yildiz = (d: number, i: number) => Array.from({ length: 22 }, (_, n) => { const a = p.aci + (n / 22) * Math.PI * 2, q = n % 2 ? i : d * (n % 4 ? 0.86 : 1); return new Phaser.Math.Vector2(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q * 0.92); });
      const a = 1 - u ** 3; g.fillStyle(RENK.sut, a).fillPoints(yildiz(r, ic), true).fillStyle(RENK.safran, a * (1 - u)).fillPoints(yildiz(r * 0.74, ic * 0.7), true);
    }
  }
}

/** Yapılacak işi yerinde söyleyen küçük kâğıt künye; ucu işaret ettiği şeye değer. */
export class Kunye {
  private kutu: Phaser.GameObjects.Container; private zemin: Phaser.GameObjects.Graphics; private yazi: Phaser.GameObjects.Text; private simge: Phaser.GameObjects.Graphics; private sapka: Phaser.GameObjects.Image;
  private metin = ''; private hedef: Yer2 = { x: 0, y: 0 }; private yer: Yer2 = { x: 0, y: 0 }; private acik = 0; private en = 0; private ters = false;
  constructor(s: Phaser.Scene, derinlik = 13.5) {
    this.zemin = s.add.graphics(); this.simge = s.add.graphics(); this.sapka = s.add.image(0, 0, 'dekor', 'sapka').setScale(PX * 0.54);
    this.yazi = s.add.text(0, 0, '', { fontFamily: "'Jost', sans-serif", fontStyle: '700', fontSize: '17px', color: '#151D38', resolution: 4 }).setOrigin(0, 0.5);
    this.kutu = s.add.container(0, 0, [this.zemin, this.simge, this.sapka, this.yazi]).setDepth(derinlik).setVisible(false);
  }
  goster(metin: string, simge: Simge, hedef?: Yer2) {
    if (!metin || !hedef) { this.metin = ''; return; }
    const yeni = metin !== this.metin || this.acik <= 0; this.metin = metin; this.hedef = hedef; if (!yeni) return;
    this.yer = { ...hedef }; this.acik = Math.max(0.01, this.acik * 0.4); this.yazi.setText(metin); this.en = this.yazi.width + 54; this.boya(simge);
  }
  /** Solmadan, hemen kapanır: iş yapıldı, yazı kahramanı örtmesin. */
  kapat() { this.metin = ''; this.acik = 0; this.kutu.setVisible(false); }
  /** Ucu hangi yana bakıyor: hedef ekranın tepesine yakınsa künye altına asılır. */
  private boya(simge: Simge) {
    const e = this.en, x = -e / 2, b = 30, y = this.ters ? 11 : -11 - b, sol = x + 21, orta = y + b / 2, govde = (g: Phaser.GameObjects.Graphics, p: number) => { g.fillRoundedRect(x - p, y - p, e + 2 * p, b + 2 * p, 7 + p); const u = this.ters ? -1 : 1, t = this.ters ? y : y + b; g.fillTriangle(-9 - p, t - u, 9 + p, t - u, 0, t + u * (11 + p * 1.5)); };
    this.zemin.clear().fillStyle(0x090a1a, 0.34); this.zemin.fillRoundedRect(x + 1, y + 2, e + 4, b + 5, 9); this.zemin.fillStyle(RENK.koyu, 1); govde(this.zemin, 2.4); this.zemin.fillStyle(RENK.safran, 1); govde(this.zemin, 0);
    this.simge.clear().lineStyle(3.6, RENK.koyu, 1); this.sapka.setVisible(simge === 'sapka').setPosition(sol + 1, orta); this.yazi.setPosition(x + 42, orta + 2);
    if (simge === 'dokun') this.simge.strokeCircle(sol, orta, 8.4).fillStyle(RENK.koyu, 1).fillCircle(sol, orta, 3.6); else if (simge !== 'sapka') { const n = simge === 'zipla' ? [[-7, 4], [0, -4], [7, 4]] : simge === 'sol' ? [[4, -7], [-4, 0], [4, 7]] : [[-4, -7], [4, 0], [-4, 7]]; this.simge.beginPath().moveTo(sol + n[0][0], orta + n[0][1]).lineTo(sol + n[1][0], orta + n[1][1]).lineTo(sol + n[2][0], orta + n[2][1]).strokePath(); }
  }
  private sonSimge: Simge = 'sapka';
  ciz(dt: number, t: number, kx: number, ky: number, en: number, gorus: number, oran: number, simge: Simge) {
    this.acik = sinirla(this.acik + (this.metin ? dt / 0.16 : -dt / 0.14), 0, 1); this.kutu.setVisible(this.acik > 0); if (this.acik <= 0) return;
    const ters = !!this.hedef.alt || this.hedef.y - ky < 62 * oran; if (ters !== this.ters || simge !== this.sonSimge) { this.ters = ters; this.sonSimge = simge; this.boya(simge); }
    const k = 1 - Math.exp(-dt * 16), pay = (this.en / 2 + 10) * oran; this.yer.x += (this.hedef.x - this.yer.x) * k; this.yer.y += (this.hedef.y - this.yer.y) * k;
    const a = this.acik, q = 1 + 0.16 * Math.sin(a * Math.PI), z = oran * (0.6 + 0.4 * a) * q; // ekrandan taşmaz, düğmelerin arkasına inmez
    this.kutu.setPosition(sinirla(this.yer.x, kx + pay, kx + en - pay), sinirla(this.yer.y + Math.sin(t * 4.2) * 2.2, ky + 14 * oran, ky + gorus - 104 * oran)).setScale(z).setAlpha(Math.min(1, a * 1.6)).setAngle(Math.sin(t * 2.1) * 1.4);
  }
}
