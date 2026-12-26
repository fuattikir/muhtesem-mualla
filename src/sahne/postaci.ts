import type * as Phaser from 'phaser';
import { Parcaciklar, PX } from './ortak';

/** Kamera uçuşta uzaklaşır; harf öteki harflerle ekranda aynı boyda kalsın diye o kadar büyütülür. */
const BUYUT = 430 / 380;
const KUS = 0.52;

/** Uçuştaki harfi gagasında, kurdeleyle taşıyan küçük güvercin. Harf alınınca bırakıp kaçar. */
export class Postaci {
  private g: Phaser.GameObjects.Image;
  private vx = 0;
  private vy = 0;
  private kacti = -1;
  constructor(s: Phaser.Scene, private p: Parcaciklar, private harf: Phaser.GameObjects.Image, private x: number, private y: number, private faz: number) {
    harf.setOrigin(0.5, 4 / 64).setScale(PX * BUYUT).setDepth(5.2);
    this.g = s.add.image(x, y, 'dekor', 'guv2').setScale(PX * KUS).setDepth(5.25);
  }
  /** Harf önceki denemede alındıysa kuş da yoktur. */
  gizle() { this.g.setVisible(false); }
  birak() {
    this.kacti = 0; this.vx = 150; this.vy = -40; this.g.setFlipX(true);
    for (let i = 0; i < 3; i++) this.p.at('tuy', this.g.x + i * 6, this.g.y, { vx: 40 + i * 30, vy: -30 - i * 14, ag: 70, omur: 1, don: 160, olcek: 0.6, derinlik: 5.1 });
  }
  ciz(t: number, dt: number) {
    if (!this.g.visible) return;
    const cirp = Math.sin(t * (this.kacti < 0 ? 19 : 32) + this.faz); this.g.setFrame(cirp > 0 ? 'guv2' : 'guv3');
    if (this.kacti >= 0) {
      this.kacti += dt; this.vx += 190 * dt; this.vy -= 330 * dt; this.g.x += this.vx * dt; this.g.y += this.vy * dt; this.g.setAngle(-14);
      if (this.kacti > 1.8) this.gizle(); return;
    }
    // Kuş havada asılı süzülür, harf gagasının altında sarkaç gibi salınır.
    const kx = this.x + Math.sin(t * 1.3 + this.faz) * 4, ky = this.y - 41 + Math.sin(t * 2.4 + this.faz) * 3.5 - cirp * 1.4;
    this.g.setPosition(kx + 39 * KUS, ky + 3 * KUS).setAngle(Math.sin(t * 1.3 + this.faz) * 4);
    this.harf.setPosition(kx, ky).setAngle(Math.sin(t * 2.1 + this.faz) * 9);
  }
}
