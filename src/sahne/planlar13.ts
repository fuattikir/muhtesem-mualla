import * as Phaser from 'phaser';
import { calar, Parcaciklar, PX, sinirla } from './ortak';
import { ara, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image; const { sin, cos, abs, max, min, PI } = Math, u01 = (q: number, a: number, b: number) => sinirla((q - a) / (b - a), 0, 1);
const kur = (s: Phaser.Scene, hepsi: { setVisible(v: boolean): unknown }[]) => ({
  im: (ad: string, z: number, at = 'cikis') => { const g = s.add.image(0, 0, at, ad).setScale(PX).setDepth(z).setVisible(false); hepsi.push(g); return g; },
  tam: (ad: string, z: number) => { const g = s.add.image(0, 0, ad).setDepth(z).setVisible(false); hepsi.push(g); return g; },
  isik: (z: number, r: number) => { const g = s.add.image(0, 0, 'isikDip').setDepth(z).setBlendMode(Phaser.BlendModes.ADD).setTint(r).setVisible(false); hepsi.push(g); return g; },
  kutu: (x: number, y: number, w: number, h: number, r: number, z: number) => { const g = s.add.rectangle(x, y, w, h, r).setDepth(z).setVisible(false); hepsi.push(g); return g; },
});

/** Şapkanın içinden yukarı bakış: karanlık, ortada yuvarlak ışık. Mualla ışığın kenarından eğilir, elini uzatır; aşağıdan bir el çekine çekine yükselir. */
export class IctenPlan {
  static readonly X = 34000; private h: { setVisible(v: boolean): unknown }[] = []; private tavan: Resim; private ipek: Resim; private kol: Resim; private el: Resim; private hanim: Resim; private pasa: Resim; private isin: Resim; private hale: Resim; private tozT = 0;
  constructor(s: Phaser.Scene, private p: Parcaciklar) {
    const { im, tam, isik, kutu } = kur(s, this.h), X = IctenPlan.X; kutu(X, 20, 900, 700, 0x0b0818, 9.1); this.tavan = tam('tavan13', 9.3).setPosition(X, 0); this.hanim = im('hanim_dur0', 9.5, 'ekip').setOrigin(66 / 136, 166 / 172); this.pasa = im('pasa0', 9.66, 'dekor');
    this.ipek = tam('icten13', 10.6).setOrigin(0.5, 236 / 620).setPosition(X, 0); this.isin = im('isik', 10.7, 'dekor').setOrigin(0.5, 0).setPosition(X, 6).setAlpha(0.2); this.hale = isik(10.65, 0xffd9a0).setPosition(X, 0).setAlpha(0.22); this.kol = im('kolM13', 10.85).setOrigin(108 / 220, 34 / 284); this.el = im('elS13', 10.9).setOrigin(88 / 190, 124 / 282);
  }
  gor(v: boolean) { for (const g of this.h) g.setVisible(v); }
  /** uz: Mualla'nın eli ne kadar uzandı; dost: ötekiler de eğildi; yuk: aşağıdaki el ne kadar yükseldi (0-1); cek: duraksaması. */
  ciz(t: number, dt: number, uz: number, dost: number, yuk: number, cek: number) {
    const X = IctenPlan.X; this.gor(true); this.tavan.setScale(0.32 / 1.2 * 1.05).setAngle(t * 1.5); this.ipek.setScale(0.3 / 1.3).setAngle(1.2 * sin(t * 0.7)); this.isin.setDisplaySize(96, 110).setAlpha(0.14 + 0.04 * sin(t * 1.3)); this.hale.setScale(0.62).setAlpha(0.16 + 0.05 * sin(t * 1.7));
    this.hanim.setPosition(X - 23, 88 - 28 * yum(dost)).setScale(PX * 0.42).setFrame(yuk > 0.2 ? 'hanim_gul' : 'hanim_dur0').setAngle(9); this.pasa.setPosition(X + 31, 50 - 27 * yum(dost) + 1.5 * sin(t * 5)).setScale(PX * 0.5).setFrame(sin(t * 4) > 0 ? 'pasa0' : 'pasa1');
    const b = 0.07 + 0.155 * yum(uz); this.kol.setVisible(uz > 0.02).setPosition(X + 5 + 0.8 * sin(t * 1.9), 35 - 66 * b).setScale(PX * b * (0.86 + 0.14 * uz), PX * b).setAngle(2 * sin(t * 1.4)).setCrop(0, 100 * 3, 660, 852);
    this.el.setVisible(yuk > 0).setPosition(X - 25 + 1.4 * sin(t * 2.3) + 9 * yum(yuk), ara(128, 80, yum(yuk)) + 6 * cek + 0.5 * sin(t * 30) * cek).setScale(PX * 0.3).setAngle(4 + 3 * sin(t * 1.7) - 6 * cek);
    if ((this.tozT -= dt) < 0) { this.tozT = 0.12; this.p.at('toz', X + (Math.random() - 0.5) * 60, 70, { vy: -16 - Math.random() * 14, vx: (Math.random() - 0.5) * 8, omur: 3, olcek: 0.3, derinlik: 10.75 }); }
  }
}

const EGIM = 22, EGIM_C = Math.cos(-EGIM * Math.PI / 180), EGIM_S = Math.sin(-EGIM * Math.PI / 180);
/** Ellerin yakın çekimi: karanlıkta iki el yaklaşır, durur, değer, tutuşur. */
export class ElPlan {
  static readonly X = 36000; private h: { setVisible(v: boolean): unknown }[] = []; private a: Resim; private b: Resim; private c: Resim; private hale: Resim; private bokeh: { g: Resim; x: number; y: number; r: number; f: number }[];
  constructor(s: Phaser.Scene, private p: Parcaciklar) {
    const { tam, isik, kutu } = kur(s, this.h), X = ElPlan.X; kutu(X, 0, 1200, 800, 0x070818, 9.1); this.hale = isik(9.2, 0xffc27a).setPosition(X, 0); this.bokeh = Array.from({ length: 18 }, (_, i) => ({ g: isik(9.25, [0xffc46a, 0xff8f7a, 0x7fd6d8, 0xb39aff][i % 4]), x: ((i * 71) % 330) - 165, y: ((i * 47) % 130) - 66, r: 0.1 + ((i * 13) % 7) * 0.022, f: i * 1.7 }));
    this.a = tam('elB13', 9.6).setOrigin(200 / 360, 100 / 190); this.b = tam('elM13', 9.62).setOrigin(160 / 360, 100 / 190).setFlipX(true); this.c = tam('tutus13', 9.65).setOrigin(0.5, 66 / 130);
  }
  gor(v: boolean) { for (const g of this.h) g.setVisible(v); }
  /** q: plan başından beri; deg: değdiği, tut: tutuştuğu an; kalk: yukarı çekilme (0-1). */
  ciz(t: number, dt: number, q: number, deg: number, tut: number, kalk: number) {
    const X = ElPlan.X, tuttu = q >= tut, w = yum(u01(q, tut, tut + 0.7)), gel = yum(u01(q, 0, deg * 0.62)), son = yum(u01(q, deg * 0.86, deg)), ara2 = 74 * (1 - gel) + 11 * (1 - son), tit = q < deg ? 0.5 * sin(t * 27) * gel : 0, L = 86, don = (x: number, y: number): [number, number] => [X + x * EGIM_C - y * EGIM_S, x * EGIM_S + y * EGIM_C]; this.gor(true); // Mualla'nın eli yukarıdan, sihirbazınki aşağıdan gelir: şapkanın içindeki yönle aynı
    this.a.setVisible(!tuttu).setPosition(...don(-L - ara2 * 0.8 - (q > deg * 0.5 && q < deg * 0.86 ? 5 : 0), 9 + tit)).setScale(0.62 / 4, (0.62 / 4) * (q > deg * 0.5 && q < deg * 0.86 ? 0.9 : 1)).setAngle(-6 - EGIM); this.b.setVisible(!tuttu).setPosition(...don(L + ara2 * (q < deg * 0.7 ? 0.5 : 0.7), -7 + 0.8 * sin(t * 2.1))).setScale(0.62 / 4).setAngle(-6 - EGIM + 1.2 * sin(t * 1.6));
    const vur = tuttu ? Math.exp(-(q - tut) * 7) : 0; this.c.setVisible(tuttu).setPosition(X + 14 * kalk, 0 - 40 * kalk + (tuttu ? 1.2 * sin(t * 2.4) : 0)).setScale((0.7 / 4.6) * (1 + 0.1 * vur)).setAngle(-6 - EGIM - 10 * kalk);
    this.hale.setScale(0.9 + 2.2 * w).setAlpha(0.16 + 0.34 * w + 0.03 * sin(t * 2)); for (const k of this.bokeh) k.g.setPosition(X + k.x + 8 * sin(t * 0.5 + k.f), k.y - 10 * w * u01(q, tut, tut + 4) + 6 * cos(t * 0.6 + k.f)).setScale(k.r * (0.6 + 0.6 * w)).setAlpha(w * (0.34 + 0.16 * sin(t * 1.3 + k.f)));
    if (tuttu && q - dt < tut) for (let i = 0; i < 16; i++) this.p.at(i % 3 ? 'yildiz' : 'kupa', X, -6, { vx: cos(i * 0.4) * 120, vy: sin(i * 0.4) * 90 - 30, ag: 40, omur: 1.6, don: 160, olcek: 0.7, derinlik: 9.9 });
  }
}

/** Sahneden salona bakış: karanlıkta ön sıradaki çocuk tek başına alkışlar, sonra bütün salon ayağa kalkar. */
export class SalonPlan {
  static readonly X = 38000; private h: { setVisible(v: boolean): unknown }[] = []; private sira: { g: [Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite]; y: number; k: number; kay: number }[]; private karart: Phaser.GameObjects.Rectangle; private cocuk: Resim; private isik: Resim; private esya: { g: Resim; x: number }[]; private sakT = 9; private kolluk: Resim; private avize: Resim; private gulT = 0;
  constructor(private s: Phaser.Scene, private p: Parcaciklar, esyalar: string[]) {
    const { im, tam, isik, kutu } = kur(s, this.h), X = SalonPlan.X; kutu(X, 0, 1600, 900, 0x14060f, 9.05); tam('salon13', 9.1).setPosition(X, -40).setScale(0.86 / 1.3); this.avize = isik(9.15, 0xffdf9a).setPosition(X, -186);
    this.sira = [[-34, 0.46, 150], [6, 0.6, 300], [62, 0.8, 40]].map(([y, k, kay], i) => ({ y, k, kay, g: ['siraA13', 'siraB13', 'siraC13'].map((ad) => { const g = s.add.tileSprite(X, y, 1100 / k, 186, ad).setOrigin(0.5, 0).setTileScale(1 / 1.45).setScale(k).setDepth(9.2 + i * 0.1).setVisible(false); g.tilePositionX = kay; this.h.push(g); return g; }) as [Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite] }));
    this.karart = kutu(X, 0, 1600, 900, 0x06040e, 9.6); this.isik = isik(9.65, 0xffe2b0); this.cocuk = im('cocuk0', 9.75).setOrigin(0.5, 132 / 140); this.esya = esyalar.map((ad, i) => ({ g: im(`${ad}1`, 9.72).setOrigin(0.5, 1), x: [-78, 78, -156, 156][i] })); this.kolluk = tam('koltukO13', 9.8).setOrigin(0.5, 0).setPosition(X, 122).setScale(1 / 1.6);
  }
  gor(v: boolean) { for (const g of this.h) g.setVisible(v); }
  /** q: plan başından beri; alk: çocuğun ve ona katılanların alkışları, hepsi: salonun kalktığı an. */
  ciz(t: number, dt: number, q: number, alk: number[], hepsi: number) {
    const X = SalonPlan.X, w = yum(u01(q, hepsi, hepsi + 0.8)), c = q - alk[0], iki = q > (alk[2] ?? 0); if (alk.some((a) => q >= a && q - dt < a)) this.sakT = 0; this.sakT += dt; this.gor(true); this.kolluk.setTint(w > 0.3 ? 0xffffff : 0x6a5470); this.karart.setAlpha(ara(ara(0.84, 0.6, u01(q, alk[2] ?? 0, hepsi)), 0, w)); this.avize.setScale(1.3).setAlpha(0.5 * w + 0.03 * sin(t * 5));
    this.sira.forEach((r, i) => { const a = hepsi + 0.12 * (2 - i), v = q >= a, z = v ? abs(sin(t * (8.4 + i) + i)) * 5 : 0, kav = v && sin(t * 19 + i * 2) > 0; r.g[0].setVisible(!v); r.g[1].setVisible(v && !kav); r.g[2].setVisible(kav); for (const g of r.g) g.setY(r.y - z); });
    // Çocuk: önce tek tek, sonra coşkuyla
    const vurus = q > hepsi ? sin(t * 22) > 0 : this.sakT < 0.16, basladi = c > -0.3; this.cocuk.setPosition(X, 150 - (q < hepsi ? 5 * Math.exp(-this.sakT * 9) : 4 * abs(sin(t * 9))) - 8 * w).setScale(PX * 0.84).setFrame(!basladi ? 'cocuk0' : vurus ? 'cocuk2' : 'cocuk1'); this.isik.setPosition(X, 100).setScale(0.62).setAlpha(0.42 * (1 - w) * (0.6 + 0.4 * u01(q, 0, 0.8)));
    for (const [i, e] of this.esya.entries()) e.g.setPosition(X + e.x, 146 - (w > 0.2 ? 10 * abs(sin(t * 8 + i)) : iki ? 3 * abs(sin(t * 6 + i)) : 0)).setScale(PX * 0.62).setAngle(w > 0.2 ? 6 * sin(t * 9 + i) : 0).setTint(w > 0.1 ? 0xffffff : iki ? 0x9a90b8 : 0x5a5278);
    if (w > 0.3 && (this.gulT -= dt) < 0) { this.gulT = 0.09; const x = X + (Math.random() - 0.5) * 560; if (Math.random() < 0.45) { const r = this.s.add.image(x, 60 + Math.random() * 60, 'cikis', 'gul13').setScale(PX * 0.7).setDepth(9.8); this.h.push(r); this.s.tweens.add({ targets: r, y: -210, x: x * 0.5 + X * 0.5, angle: 400 * (Math.random() - 0.5), scale: PX * 1.7, duration: 900, ease: 'Sine.easeOut', onComplete: () => r.setVisible(false).destroy() }); this.h.splice(this.h.indexOf(r), 1); } else this.p.konfeti(x, -120, 3, 1.1); } void max; void min; void PI; void calar;
  }
}
