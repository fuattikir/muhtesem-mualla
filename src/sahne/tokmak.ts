import * as Phaser from 'phaser';
import { PX, sinirla } from './ortak';

type Resim = Phaser.GameObjects.Image;
export type TokmakHal = 'uyku' | 'bakar' | 'sas' | 'sik' | 'mutlu' | 'esner';
/** Ağızdan tutulan yere uzaklık ve ağızdan başın tepesine uzaklık. */
export const AGIZ = 60, BAS = 50;

/** Ay yüzlü kapı tokmağı: halkayı dişleriyle tutar. Uyur, bakar, tutulunca gözleri açılır, güzel bırakılınca sırıtır. */
export class Tokmak {
  readonly bas: Phaser.GameObjects.Container;
  readonly cember: Resim;
  readonly agiz: Resim;
  readonly ip: Phaser.GameObjects.Rectangle;
  readonly yildiz: Resim;
  private goz: Resim;
  private bebek: Resim[];
  private kirp = Math.random() * 3;
  private bx = 0;
  private by = 0;
  /** Halkanın ağızda sallanması. */
  private c = 0;
  private cv = 0;
  constructor(s: Phaser.Scene, readonly yuz: number, z = 4, atlas = 'halka') {
    const im = (ad: string) => s.add.image(0, 0, atlas, ad).setScale(PX);
    this.ip = s.add.rectangle(0, 0, 1.7, 10, 0xd9d2f4, 0.9).setOrigin(0.5, 0).setDepth(z - 0.3); this.yildiz = im('asma').setDepth(z - 0.1);
    this.goz = im('tgoz_ac').setOrigin(0.5, 25 / 36).setPosition(0, -22); this.bebek = [0, 1].map(() => im('tbebek').setPosition(0, -21));
    this.bas = s.add.container(0, 0, [im(`tokmak${yuz}`).setOrigin(38 / 84, 66 / 72), im(`burun${yuz}`).setOrigin(12 / 16, 23 / 14), this.goz, ...this.bebek]).setDepth(z);
    this.cember = im('cember').setOrigin(0.5, 8 / 76).setDepth(z + 0.1); this.agiz = im(`agiz${yuz}_tut`).setOrigin(40 / 72, 20 / 32).setDepth(z + 0.2);
  }
  gor(v: boolean) { for (const g of [this.bas, this.cember, this.agiz, this.ip, this.yildiz]) g.setVisible(v); }
  /** (x, y): asılı olduğu yıldız; ip: tutulan yere uzunluk; a: açı (radyan, sağa artı). bak: dünyada baktığı yer. cember: halka başka yerdeyse. */
  ciz(o: { x: number; y: number; ip: number; a: number; w?: number; hal: TokmakHal; tutulu?: boolean; bak?: { x: number; y: number }; titre?: number; egik?: number; cember?: { x: number; y: number; a: number }; t: number; dt: number }) {
    const { a, t, dt } = o, sx = Math.sin(a), cx = Math.cos(a), boy = o.ip - AGIZ, titre = (o.titre ?? 0) * Math.sin(t * 46), mx = o.x + sx * boy + titre, my = o.y + cx * boy, aci = -Phaser.Math.RadToDeg(a) + (o.egik ?? 0);
    this.yildiz.setPosition(o.x, o.y).setAngle(Math.sin(t * 1.3 + o.x) * 9).setScale(PX * (1 + (o.tutulu ? 0.12 : 0.04) * Math.sin(t * (o.tutulu ? 9 : 3) + o.x)));
    this.ip.setPosition(o.x, o.y).setSize(1.7, Math.max(1, boy - BAS + 2)).setDisplaySize(1.7, Math.max(1, boy - BAS + 2)).setAngle(-Phaser.Math.RadToDeg(a));
    this.bas.setPosition(mx, my).setAngle(aci); this.agiz.setPosition(mx, my).setAngle(aci);
    // Halka elde değilken ağızda kendi başına çınlar.
    this.cv += ((o.tutulu ? 0 : (o.w ?? 0) * 5) - this.c * 60 - this.cv * 5) * Math.min(dt, 0.04); this.c = o.tutulu ? 0 : sinirla(this.c + this.cv * Math.min(dt, 0.04), -0.5, 0.5);
    if (o.cember) this.cember.setPosition(o.cember.x, o.cember.y).setAngle(o.cember.a); else this.cember.setPosition(mx, my - (o.hal === 'mutlu' || o.hal === 'esner' ? -1.5 : 0)).setAngle(aci - Phaser.Math.RadToDeg(this.c));
    this.kirp -= dt; if (this.kirp < -0.12) this.kirp = 1.4 + Math.random() * 3.6; const acik = o.hal === 'bakar' || o.hal === 'sas' || o.hal === 'esner', kapali = !acik || this.kirp < 0;
    this.goz.setFrame(o.hal === 'uyku' ? 'tgoz_yum' : o.hal === 'sik' ? 'tgoz_sik' : o.hal === 'mutlu' ? 'tgoz_mutlu' : kapali ? 'tgoz_yum' : o.hal === 'sas' ? 'tgoz_sas' : o.hal === 'esner' ? 'tgoz_yari' : 'tgoz_ac');
    const u = o.bak ? [o.bak.x - mx, o.bak.y - my + 20] : [0, 1], l = Math.max(1, Math.hypot(u[0], u[1])), hx = (u[0] * cx - u[1] * sx) / l, hy = (u[0] * sx + u[1] * cx) / l, k = 1 - Math.exp(-dt * 12); this.bx += (hx * 2.8 - this.bx) * k; this.by += (hy * 3.2 - this.by) * k;
    this.bebek.forEach((b, i) => b.setVisible(!kapali).setPosition((i ? 8.8 : -8.8) + this.bx, -22 + (o.hal === 'esner' ? Math.max(1.5, this.by) : this.by)));
    this.agiz.setFrame(`agiz${this.yuz}_${o.hal === 'mutlu' || o.hal === 'esner' ? 'gul' : o.hal === 'sik' || (o.tutulu && Math.abs(o.w ?? 0) > 1.5) ? 'sik' : 'tut'}`);
  }
}
