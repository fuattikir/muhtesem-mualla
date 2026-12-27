import * as Phaser from 'phaser';
import { eldivenCiz } from '../cizim/eldiven';
import type { Nokta } from '../cizim/firca';
import { KARE, kareCiz, sapkaYeri, type Poz } from '../cizim/mualla';
import { karistir } from '../cizim/pozlar';
import { ekranKarti, ucgenFirca } from './ekrankarti';
import { PX, sinirla } from './ortak';

/** Mualla'nın dokusunda birim başına nokta sayısı. Ekrandakinin yaklaşık iki katıdır; küçülürken kenarlar yumuşar. */
const CP = 5.4;
const FILL = Phaser.TintModes.FILL;
/** Beyaz kâğıt kenarının kalınlığı, oyun birimiyle. */
const KENAR = 1.5;

/** Kuklanın ekran kartındaki dokusu: her karede yeniden boyanır. */
function kuklaDokusu(s: Phaser.Scene, ad: string, en: number, boy: number) { if (s.textures.exists(ad)) s.textures.remove(ad); return s.textures.addDynamicTexture(ad, Math.ceil(en), Math.ceil(boy))!; }

/** Sönümlü yay: hedefe giderken biraz geçer, sallanarak durur. */
class Yay {
  v = 0;
  constructor(public x: number, private w: number, private z: number) {}
  ilerle(hedef: number, dt: number) { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (this.w * this.w * (hedef - this.x) - 2 * this.z * this.w * this.v) * h; this.x += this.v * h; } return this.x; }
}

/** Her karede yeniden çizilen Mualla. Pozlar birbirine akar, gevşek parçalar yayla savrulur. */
export class Kukla {
  readonly resim: Phaser.GameObjects.Image;
  private golge: Phaser.GameObjects.Image;
  private doku: Phaser.Textures.DynamicTexture;
  private f = ucgenFirca();
  private durum = '';
  private eski?: Poz;
  private son?: Poz;
  private w = 1;
  private gecis = 0.1;
  private yon = 1;
  private kirp = 2;
  /** Durumun başından beri geçen süre. */
  t = 0;
  sapka = { x: 0, y: 0, r: 0 };
  private y = { k: new Yay(-46, 17, 0.32), k2: new Yay(-26, 15, 0.3), bag: new Yay(-84, 11, 0.24), kuyruk: new Yay(0, 13, 0.3), pon: new Yay(0, 24, 0.16), bas: new Yay(0, 20, 0.5), govde: new Yay(0, 22, 0.6), cok: new Yay(0, 17, 0.4), bx: new Yay(0, 26, 0.9), by: new Yay(0, 26, 0.9) };

  constructor(private s: Phaser.Scene, ad: string, derinlik: number) {
    this.doku = kuklaDokusu(s, ad, KARE.en * CP, KARE.boy * CP);
    const im = () => s.add.image(0, 0, ad).setOrigin(KARE.x / KARE.en, KARE.y / KARE.boy);
    this.golge = im().setTint(0x06201f).setTintMode(FILL).setDepth(derinlik - 0.05); this.resim = im().setDepth(derinlik);
  }

  /** Yere inince: hız ne kadar yüksekse o kadar çömelir; ponpon ve kulaklar sarsılır. */
  inis(hiz: number) { this.y.cok.v += Math.min(760, hiz) * 3.5; this.y.pon.v -= hiz * 0.5; this.y.k.v -= hiz * 0.7; this.y.k2.v -= hiz * 0.6; this.y.bag.v -= hiz * 0.5; }
  sars(v: number) { this.y.pon.v += v; this.y.k.v += v * 1.4; this.y.k2.v += v * 1.2; this.y.bag.v += v; }

  guncelle(dt: number, durum: string, uret: (t: number) => Poz, o: { gecis?: number; yon?: number; bak?: Nokta; cokebilir?: boolean; uzat?: number; uzatPay?: number; parca?: 'ust' | 'alt' } = {}) {
    dt = Math.min(dt, 0.05);
    if (durum !== this.durum) { this.eski = this.son; this.durum = durum; this.t = 0; this.w = this.eski ? 0 : 1; this.gecis = o.gecis ?? 0.1; } else this.t += dt;
    let p = uret(this.t);
    if (this.w < 1 && this.eski) { this.w = Math.min(1, this.w + dt / this.gecis); const e = 1 - (1 - this.w) ** 2.2; p = karistir(this.eski, p, e); }
    this.son = p;
    const y = this.y, hedefYon = o.yon ?? 1; this.yon += sinirla(hedefYon - this.yon, -dt / 0.05, dt / 0.05);
    const k = y.k.ilerle(p.k[0], dt), k2 = y.k2.ilerle(p.k2[0], dt), bag = y.bag.ilerle(p.bag[0], dt), kuy = y.kuyruk.ilerle(p.kuyruk, dt);
    // Göz kırpma, bakış
    this.kirp -= dt; if (this.kirp < -0.13) this.kirp = 1.6 + Math.random() * 3.2; const kapali = this.kirp < 0 && p.yuz.sasi < 0.3 ? 1 - Math.sin((-this.kirp / 0.13) * Math.PI) : 1;
    const bx = y.bx.ilerle(o.bak ? sinirla(o.bak[0] * Math.sign(this.yon || 1), -1, 1) * 4.5 : p.bak[0], dt), by = y.by.ilerle(o.bak ? sinirla(o.bak[1], -1, 1) * 4 : p.bak[1], dt);
    const cok = sinirla(y.cok.ilerle(p.cok, dt), -16, 86) * (o.cokebilir === false ? 0 : 1); if (o.cokebilir === false) { y.cok.x = 0; y.cok.v = 0; }
    const q: Poz = { ...p, cok, govde: y.govde.ilerle(p.govde, dt), bas: y.bas.ilerle(p.bas, dt) + cok * 0.12, k: [k, sinirla(p.k[1] - y.k.v * 0.075, -110, 110)], k2: [k2, sinirla(p.k2[1] - y.k2.v * 0.08, -110, 110)], bag: [bag, sinirla(p.bag[1] - y.bag.v * 0.1, -130, 130)], kuyruk: kuy, kb: sinirla(p.kb - y.kuyruk.v * 0.1, -80, 80), pon: sinirla(p.pon + y.pon.ilerle(0, dt), -14, 14), bak: [bx, by], yuz: { ...p.yuz, ac: p.yuz.ac * kapali } };
    // Lastik bacak: gövde yükselirken ayaklar bir an yerde kalır, sonra peşinden fırlar.
    if (o.uzatPay) { const u = o.uzatPay, y0 = 138 + (o.uzat ?? 0); q.lB = karistir(q.lB, { k: [-30, 40], a: [-30, y0], r: 6 }, u); q.lF = karistir(q.lF, { k: [30, 40], a: [30, y0], r: 6 }, u); }
    // Çömelince kollar ağırlıkla aşağı savrulur.
    if (cok > 4) { q.aB = { ...q.aB, h: [q.aB.h[0] - cok * 0.25, q.aB.h[1] + cok * 0.5] }; q.aF = { ...q.aF, h: [q.aF.h[0] + cok * 0.25, q.aF.h[1] + cok * 0.5] }; }
    q.parca = o.parca; this.sapka = sapkaYeri(q);
    if (!this.resim.visible) return;
    this.f.basla(CP); kareCiz(this.f, q); ekranKarti(this.s).ciz(this.doku, this.f, KENAR * CP);
  }

  /** Kâğıt kukla gibi çevrilir: dönüşte bir an incelir. */
  get enOrani() { return Math.sign(this.yon || 1) * Math.max(0.3, Math.abs(this.yon)); }
  yerlestir(x: number, y: number, ex = 1, ey = 1, aci = 0) {
    const sx = (ex * this.enOrani) / CP, sy = ey / CP, r = this.resim, g = r.visible;
    r.setPosition(x, y).setScale(sx, sy).setAngle(aci); this.golge.setPosition(x + 0.7, y + 1.7).setScale(sx, sy).setAngle(aci).setVisible(g).setAlpha(0.42 * r.alpha).setDepth(r.depth - 0.05);
  }
  /** Işık rengi: gölgede hafif kısılır, kenarı da birlikte. */
  isik(renk: number) { this.resim.setTint(renk); }
  yok() { this.s.textures.remove(this.doku.key); }
}

const EL = { en: 244, boy: 214, px: 4.6, x: 122, uc: 203 };
/** Parmakları tek tek oynayan eldiven. Konteynerin merkezi parmak uçlarıdır. */
export class ElKukla extends Phaser.GameObjects.Container {
  private doku: Phaser.Textures.DynamicTexture;
  private f = ucgenFirca();
  private p = [0, 0, 0, 0, 0].map((_, i) => new Yay(0, 26 - i * 1.6, 0.5));
  private cizilen = '';
  private kollar: Phaser.GameObjects.Image[];
  /** Aynadaki sahnede kol yoktur: eldivenin ağzı boştur. */
  kolsuz() { this.kollar.forEach((k) => k.setVisible(false)); const o = this.scene.add.ellipse(0, -188, 82, 17, 0x0a0d1c).setStrokeStyle(3, 0x151d38).setVisible(false); this.add(o); return o; }
  constructor(s: Phaser.Scene, ad: string) {
    super(s, 0, 0);
    this.doku = kuklaDokusu(s, ad, EL.en * EL.px, EL.boy * EL.px);
    const kol = s.add.image(0, 12 - EL.uc + 24, 'dekor', 'kol').setOrigin(0.5, 1).setScale(PX), im = () => s.add.image(0, 0, ad).setOrigin(EL.x / EL.en, EL.uc / EL.boy).setScale(1 / EL.px);
    const kol2 = s.add.image(0, kol.y - kol.displayHeight + 2, 'dekor', 'kol').setOrigin(0.5, 1).setScale(PX); // alçalınca kol havada bitmesin
    this.kollar = [kol, kol2]; this.add([kol2, im().setPosition(0.7, 1.9).setTint(0x06201f).setTintMode(FILL).setAlpha(0.42), kol, im()]); s.add.existing(this);
  }
  /** kapa: her parmağın hedefi (0 açık, 1 yumruk) ya da hepsi için tek sayı. */
  guncelle(dt: number, kapa: number | ((i: number) => number)) {
    const v = this.p.map((y, i) => y.ilerle(typeof kapa === 'number' ? kapa : kapa(i), Math.min(dt, 0.05))); if (!this.visible) return;
    const iz = v.map((q) => q.toFixed(2)).join(); if (iz === this.cizilen) return; this.cizilen = iz;
    const k = 0.51 * EL.px; this.f.basla(k, EL.x * EL.px - 600 * k, EL.uc * EL.px - 412 * k); eldivenCiz(this.f, v); ekranKarti(this.scene).ciz(this.doku, this.f, 1.6 * EL.px);
  }
}
