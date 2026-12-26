import type { Bolum, Oda, Yer } from './bolum';
import { Dunya, type Girdi, type Olay } from './dunya';
import { ADIM, AYNA } from './olcu';

/** Bölümün, odanın eksenine göre aynadaki hâli. İkiz bu dünyada aynı tuşlarla oynar; ekranda ters yöne gider. */
export function yansit(b: Bolum, o: Oda): Bolum {
  const e = 2 * o.eksen, icte = (q: { x: number; en?: number }) => q.x + (q.en ?? 0) > o.x0 - 60 && q.x < o.x1 + 60;
  return { en: b.en, yerler: b.yerler.filter(icte).map((q): Yer => ({ ...q, x: e - q.x - q.en })), havuzlar: [], bayraklar: [{ x: o.eksen, y: 0 }], harfler: b.harfler.map((h) => ({ ...h, x: e - h.x })), kacis: 1e9, bitis: 1e9, dusme: b.dusme, gecisler: [] };
}

/** Aynalı dolap odaları: Mualla ile yansıması aynı anda oynar; biri bir kapıya, öteki öbür kapıya dayanınca dolap ikisini de yutar. */
export class Aynalar {
  /** İçinde bulunulan oda; yoksa -1. */
  no = -1;
  /** Yansıma: kendi aynalı dünyasında yaşayan ikinci Mualla. */
  ikiz?: Dunya;
  /** Dolabın içindeyken geçen süre; dışarıdayken eksi. */
  dolapta = -1;
  /** Kapısına dayanan var mı? Sol kapı, sağ kapı. */
  kapida = [false, false];
  private olaylar: Olay[] = [];
  private gec = 0;
  private yanlis = false;
  /** Dolabın içinde geçen süre: ilkinde uzun, tanıdık olunca kısa. */
  get sure() { return AYNA.dolap * (this.no > 0 ? 0.54 : 1); }
  constructor(private d: Dunya, readonly odalar: Oda[]) {}
  get oda(): Oda | undefined { return this.odalar[this.no]; }
  get kilitli() { return this.dolapta >= 0; }
  /** İkizin olayları; ses ve toz için sahne okur. */
  al() { const o = this.olaylar; this.olaylar = []; return o; }
  /** Aynalı dünyadaki x'in ekrandaki yeri. */
  gercek(x: number) { return 2 * this.oda!.eksen - x; }

  sifirla() { this.dolapta = -1; this.kapida = [false, false]; this.gec = 0; this.no = -1; this.ikiz = undefined; this.odayaBak(); }
  /** Odaya girilince yansıma, Mualla'nın tam karşısında belirir. */
  private odayaBak() {
    const m = this.d.m, n = this.odalar.findIndex((o) => m.x > o.x0 && m.x < o.x1); if (n === this.no) return;
    this.no = n; this.ikiz = undefined; const o = this.odalar[n]; if (!o) return;
    const z = (this.ikiz = new Dunya(yansit(this.d.b, o))); Object.assign(z.m, { x: m.x, y: m.y, vx: m.vx, vy: m.vy, yon: m.yon, yerde: m.yerde });
  }

  ilerle(g: Girdi) {
    const { d } = this;
    if (this.dolapta >= 0) { this.dolapta += ADIM; if (this.dolapta >= this.sure) this.cik(); return; }
    this.odayaBak(); const o = this.oda, z = this.ikiz; if (!o || !z) return;
    z.adim(g);
    for (const q of z.al()) { this.olaylar.push(q); if (q === 'dustu') return d.ikizDustu(); }
    z.harfler.forEach((v, i) => { if (v && !d.harfler[i]) { d.harfler[i] = true; d.duyur('harf'); } });
    const [a, b] = o.kapilar, dayandi = (x: number, y: number, yerde: boolean, k: { x: number; y: number }) => yerde && Math.abs(y - k.y) < 3 && Math.abs(x - k.x) < AYNA.pay, zx = this.gercek(z.m.x);
    const ma = dayandi(d.m.x, d.m.y, d.m.yerde, a), mb = dayandi(d.m.x, d.m.y, d.m.yerde, b), za = dayandi(zx, z.m.y, z.m.yerde, a), zb = dayandi(zx, z.m.y, z.m.yerde, b), once = this.kapida;
    this.kapida = [ma || za, mb || zb]; if ((this.kapida[0] && !once[0]) || (this.kapida[1] && !once[1])) d.duyur('kapida');
    if (o.uclarda && ma && !this.yanlis) d.duyur('yanlisKapi'); this.yanlis = !!o.uclarda && ma;
    this.gec = (ma && zb && !o.uclarda) || (mb && za) ? this.gec + ADIM : 0;
    if (this.gec > AYNA.kavusma) { this.dolapta = 0; d.sapkaDon(false); z.sapkaDon(false); d.m.vx = d.m.vy = 0; d.duyur('dolapKapandi'); }
  }
  /** Dolap döner, Mualla sıradaki yerden çıkar. */
  private cik() {
    const { x, y } = this.oda!.cikis; this.dolapta = -1; this.kapida = [false, false]; this.gec = 0; this.no = -1; this.ikiz = undefined;
    Object.assign(this.d.m, { x, y, vx: 0, vy: 0, yon: 1, yerde: true, cikis: 9, atis: 9 }); this.odayaBak(); this.d.duyur('dolapAcildi');
  }
}
