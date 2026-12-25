import * as Phaser from 'phaser';
import { eldivenCiz } from '../cizim/eldiven';
import type { Firca, Nokta } from '../cizim/firca';
import { KARE, kareCiz, sapkaYeri, type Poz } from '../cizim/mualla';
import { karistir } from '../cizim/pozlar';
import { PX, sinirla } from './ortak';

/** Mualla'nın tuvalinde birim başına nokta sayısı. */
const CP = 2.4;
const FILL = Phaser.TintModes.FILL;
/** Beyaz kâğıt kenarı: resmin sekiz yöne kaydırılmış beyaz kopyaları. Tuvale ikinci kez çizmekten çok daha ucuzdur. */
const YONLER = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)] as const);
const KENAR = 1.5;

/** Phaser kendi tuvalini işlemcide çizdirir ve her karede yüklemek pahalıya gelir; bağlamı önce biz açınca çizim ekran kartında kalır. */
function tuvalDokusu(s: Phaser.Scene, ad: string, en: number, boy: number) {
  if (s.textures.exists(ad)) s.textures.remove(ad);
  const c = document.createElement('canvas'); c.width = Math.round(en); c.height = Math.round(boy); c.getContext('2d');
  return s.textures.addCanvas(ad, c)!;
}

/** Çizimi tuvale yapar. */
class TuvalFirca implements Firca {
  private yollar = new Map<string, Path2D>();
  private taramalar = new Map<string, CanvasPattern>();
  constructor(private c: CanvasRenderingContext2D) { c.lineCap = c.lineJoin = 'round'; }
  grup(x: number, y: number, o: number, d: number, ic: () => void) { const c = this.c; c.save(); c.translate(x, y); if (d) c.rotate((d * Math.PI) / 180); if (o !== 1) c.scale(o, o); ic(); c.restore(); }
  private boya(y: Path2D, dolgu: string | null, cizgi?: string | null, k = 5) {
    const c = this.c;
    if (dolgu) { c.fillStyle = dolgu; c.fill(y); } if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = k; c.stroke(y); }
  }
  yol(d: string, dolgu: string | null, cizgi?: string | null, k?: number) {
    let y = this.yollar.get(d); if (!y) { y = new Path2D(d); if (this.yollar.size < 160) this.yollar.set(d, y); }
    this.boya(y, dolgu, cizgi, k);
  }
  private poligon(n: Nokta[], kapali: boolean) { const y = new Path2D(); y.moveTo(n[0][0], n[0][1]); for (let i = 1; i < n.length; i++) y.lineTo(n[i][0], n[i][1]); if (kapali) y.closePath(); return y; }
  cokgen(n: Nokta[], dolgu: string | null, cizgi?: string | null, k?: number) { this.boya(this.poligon(n, !!dolgu), dolgu, cizgi, k); }
  tara(d: string | Nokta[], renk: string) {
    const c = this.c; let p = this.taramalar.get(renk);
    if (!p) { const t = document.createElement('canvas'); t.width = t.height = 160; const g = t.getContext('2d')!; g.fillStyle = renk; let r = 7; for (let i = 0; i < 9000; i++) { r = (r * 16807) % 2147483647; const x = r % 160; r = (r * 16807) % 2147483647; g.fillRect(x, r % 160, 1.7, 1.7); } p = c.createPattern(t, 'repeat')!; this.taramalar.set(renk, p); }
    c.fillStyle = p; if (typeof d === 'string') { let y = this.yollar.get(d); if (!y) { y = new Path2D(d); this.yollar.set(d, y); } c.fill(y); } else c.fill(this.poligon(d, true));
  }
  elips(x: number, y: number, rx: number, ry: number, dolgu: string | null, cizgi?: string | null, k?: number) { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, 7); this.boya(p, dolgu, cizgi, k); }
}

/** Telefon yetişemezse kuklalar kare atlayarak çizilir; oyunun hızı değişmez. */
export const tempo = {
  seyrek: false, sayac: 0, ort: 1 / 60, sure: 0,
  olc(dt: number) { this.sayac++; this.ort += (Math.min(dt, 0.1) - this.ort) * 0.03; this.sure += dt; if (this.sure > 3 && !this.seyrek && this.ort > 1 / 46) this.seyrek = true; },
};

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
  private kenar: Phaser.GameObjects.Image[];
  private doku: Phaser.Textures.CanvasTexture;
  private f: TuvalFirca;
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
    this.doku = tuvalDokusu(s, ad, KARE.en * CP, KARE.boy * CP); this.f = new TuvalFirca(this.doku.context);
    const im = () => s.add.image(0, 0, ad).setOrigin(KARE.x / KARE.en, KARE.y / KARE.boy);
    this.golge = im().setTint(0x06201f).setTintMode(FILL).setDepth(derinlik - 0.05); this.kenar = YONLER.map(() => im().setTint(0xfbf7ec).setTintMode(FILL).setDepth(derinlik - 0.02)); this.resim = im().setDepth(derinlik);
  }

  /** Yere inince: hız ne kadar yüksekse o kadar çömelir; ponpon ve kulaklar sarsılır. */
  inis(hiz: number) { this.y.cok.v += Math.min(760, hiz) * 3.5; this.y.pon.v -= hiz * 0.5; this.y.k.v -= hiz * 0.7; this.y.k2.v -= hiz * 0.6; this.y.bag.v -= hiz * 0.5; }
  sars(v: number) { this.y.pon.v += v; this.y.k.v += v * 1.4; this.y.k2.v += v * 1.2; this.y.bag.v += v; }

  guncelle(dt: number, durum: string, uret: (t: number) => Poz, o: { gecis?: number; yon?: number; bak?: Nokta; cokebilir?: boolean; uzat?: number; uzatPay?: number } = {}) {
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
    this.sapka = sapkaYeri(q);
    if (!this.resim.visible || (tempo.seyrek && tempo.sayac % 2 && this.t > 0.05)) return;
    const c = this.doku.context; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, KARE.en * CP, KARE.boy * CP); c.setTransform(CP, 0, 0, CP, 0, 0);
    kareCiz(this.f, q); this.doku.refresh();
  }

  /** Kâğıt kukla gibi çevrilir: dönüşte bir an incelir. */
  get enOrani() { return Math.sign(this.yon || 1) * Math.max(0.3, Math.abs(this.yon)); }
  yerlestir(x: number, y: number, ex = 1, ey = 1, aci = 0) {
    const sx = (ex * this.enOrani) / CP, sy = ey / CP, r = this.resim, g = r.visible;
    r.setPosition(x, y).setScale(sx, sy).setAngle(aci); this.golge.setPosition(x + 1.8, y + 3).setScale(sx, sy).setAngle(aci).setVisible(g).setAlpha(0.42 * r.alpha).setDepth(r.depth - 0.05);
    this.kenar.forEach((k, i) => k.setPosition(x + YONLER[i][0] * KENAR, y + YONLER[i][1] * KENAR).setScale(sx, sy).setAngle(aci).setVisible(g).setAlpha(r.alpha).setDepth(r.depth - 0.02));
  }
  /** Işık rengi: gölgede hafif kısılır, kenarı da birlikte. */
  isik(renk: number) { this.resim.setTint(renk); const c = Phaser.Display.Color.ValueToColor(renk); this.kenar.forEach((k) => k.setTint(Phaser.Display.Color.GetColor((0xfb * c.red) / 255, (0xf7 * c.green) / 255, (0xec * c.blue) / 255)).setTintMode(FILL)); }
  yok() { this.s.textures.remove(this.doku.key); }
}

const EL = { en: 244, boy: 214, px: 2, x: 122, uc: 203 };
/** Parmakları tek tek oynayan eldiven. Konteynerin merkezi parmak uçlarıdır. */
export class ElKukla extends Phaser.GameObjects.Container {
  private doku: Phaser.Textures.CanvasTexture;
  private f: TuvalFirca;
  private p = [0, 0, 0, 0, 0].map((_, i) => new Yay(0, 26 - i * 1.6, 0.5));
  private cizilen = '';
  constructor(s: Phaser.Scene, ad: string) {
    super(s, 0, 0);
    this.doku = tuvalDokusu(s, ad, EL.en * EL.px, EL.boy * EL.px); this.f = new TuvalFirca(this.doku.context);
    const kol = s.add.image(0, 12 - EL.uc + 24, 'dekor', 'kol').setOrigin(0.5, 1).setScale(PX), im = () => s.add.image(0, 0, ad).setOrigin(EL.x / EL.en, EL.uc / EL.boy).setScale(1 / EL.px);
    this.add([im().setPosition(2, 3.4).setTint(0x06201f).setTintMode(FILL).setAlpha(0.42), kol, ...YONLER.map(([a, b]) => im().setPosition(a * 1.6, b * 1.6).setTint(0xfbf7ec).setTintMode(FILL)), im()]); s.add.existing(this);
  }
  /** kapa: her parmağın hedefi (0 açık, 1 yumruk) ya da hepsi için tek sayı. */
  guncelle(dt: number, kapa: number | ((i: number) => number)) {
    const v = this.p.map((y, i) => y.ilerle(typeof kapa === 'number' ? kapa : kapa(i), Math.min(dt, 0.05))); if (!this.visible) return;
    const iz = v.map((q) => q.toFixed(2)).join(); if (iz === this.cizilen || (this.cizilen && (tempo.sayac + 1) % 2)) return; this.cizilen = iz; // el iki karede bir çizilir
    const c = this.doku.context, w = this.doku.width, h = this.doku.height, k = 0.51 * EL.px; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, EL.x * EL.px - 600 * k, EL.uc * EL.px - 412 * k);
    eldivenCiz(this.f, v); this.doku.refresh();
  }
}
