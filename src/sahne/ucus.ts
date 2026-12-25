import type * as Phaser from 'phaser';
import type { Engel } from '../oyun/bolum';
import type { Dunya } from '../oyun/dunya';
import { DIP } from '../oyun/kamera';
import { Parcaciklar, PX } from './ortak';

/** Uçuşun engelleri ve susam izi. Engellerin beyaz kenarı vardır: dokunulur demektir. */
export class UcusCizim {
  private kafesler: { e: Engel; g: Phaser.GameObjects.Image; ip: Phaser.GameObjects.Rectangle; faz: number }[] = [];
  private bacalar: { e: Engel; g: Phaser.GameObjects.Image[] }[] = [];
  private susam: { g: Phaser.GameObjects.Image; i: number; n: number; x: number; y: number }[] = [];
  constructor(s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const im = (ad: string, z: number) => s.add.image(0, 0, 'dekor', ad).setScale(PX).setDepth(z);
    d.ucus.sahneler.forEach((u, i) => {
      for (const e of u.engeller) {
        const x = e.x + e.en / 2;
        if (e.tur === 'baca') { const g = [im('bacaUst', 3.4).setOrigin(0.5, 4 / 60).setPosition(x, e.y - 2)]; for (let y = e.y + 50, k = 0; y < DIP + 40; y += 94, k++) { const v = Math.round(255 * Math.max(0.45, 1 - k * 0.14)); g.push(im('bacaGovde', 3.3).setOrigin(0.5, 0).setPosition(x, y).setTint((v << 16) | (v << 8) | v)); } this.bacalar.push({ e, g }); }
        else this.kafesler.push({ e, faz: e.x * 0.01, ip: s.add.rectangle(x, e.y - 86, 2, 400, 0xf6e3bd).setOrigin(0.5, 1).setDepth(3.3), g: im('kafesEngel', 3.4).setOrigin(0.5, 97 / 104) });
      }
      u.susam.forEach(([x, y], n) => this.susam.push({ i, n, x, y, g: im('susam', 5.1).setPosition(x, y) }));
    });
  }
  carpti() { const m = this.d.m; for (let i = 0; i < 9; i++) { const a = Math.random() * Math.PI * 2; this.p.at(i % 3 ? 'tuy' : 'yildiz', m.x + 16, m.y - 14, { vx: Math.cos(a) * 130, vy: Math.sin(a) * 110 - 30, ag: 160, omur: 0.8, don: 300, olcek: 0.8, derinlik: 12 }); } }
  topla() { const m = this.d.m; this.p.at('yildiz', m.x + 22, m.y - 24, { vx: 30, vy: -60, omur: 0.35, olcek: 0.45, don: 200, derinlik: 12 }); }
  ciz(t: number, kx: number, en: number) {
    const gor = (x: number) => x > kx - 90 && x < kx + en + 90;
    for (const b of this.bacalar) { const v = gor(b.e.x); if (b.g[0].visible !== v) for (const g of b.g) g.setVisible(v); if (v && Math.random() < 0.02) this.p.at('duman1', b.e.x + 24 + Math.random() * 16, b.e.y - 8, { vy: -34, vx: 8, olcek: 0.32, omur: 1.3, buyu: 0.9, derinlik: 3.2 }); }
    for (const k of this.kafesler) { const v = gor(k.e.x); k.g.setVisible(v); k.ip.setVisible(v); if (v) { const a = Math.sin(t * 1.3 + k.faz) * 2.2; k.g.setPosition(k.e.x + k.e.en / 2, k.e.y).setAngle(a); } }
    for (const q of this.susam) { const v = gor(q.x) && !this.d.ucus.susam[q.i][q.n]; q.g.setVisible(v); if (v) q.g.setY(q.y + Math.sin(t * 4 + q.x * 0.03) * 2.5).setAngle(20 + Math.sin(t * 3 + q.n) * 16); }
  }
}
