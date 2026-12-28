import type { Dunya } from './dunya';
import { PUL } from './olcu';

/** Yolu gösteren küçük parçalar: Mualla'nın, ayrılmış yarısının ve atılan şapkanın değdiği toplanır; bir dizinin sonuncusu ödül getirir. */
export class Pullar {
  /** Artık görünmeyenler; gerçekten toplananlar ayrıca sayılır. */
  readonly alindi: boolean[]; readonly toplanan: boolean[]; private dizi: number[] = []; private ilk = true;
  constructor(private d: Dunya, readonly yerler: [number, number, number?][]) {
    this.alindi = yerler.map(() => false); this.toplanan = yerler.map(() => false); let n = 0;
    yerler.forEach(([x, y, f], i) => { const o = yerler[i - 1]; if (o && (f === undefined ? Math.hypot(x - o[0], y - o[1]) > PUL.dizi : o[2] === undefined)) n++; this.dizi.push(n); });
  }
  get sayi() { return this.toplanan.filter(Boolean).length; }
  /** Lambadan geride kalanlar yeniden çıkmaz; kayıttan sürdürende toplanmış sayılır. */
  sifirla() { const x = this.d.b.bayraklar[this.d.bayrak].x; this.yerler.forEach(([a], i) => { this.alindi[i] = a < x; if (a >= x) this.toplanan[i] = false; else if (this.ilk) this.toplanan[i] = true; }); this.ilk = false; }
  /** Sandıktaki düğmeler ancak figürleri gelince belirir. */
  cikti(i: number) { const f = this.yerler[i][2], K = this.d.kilic; return f === undefined || (!!K && this.d.durum !== 'bitti' && (K.sandik.hal === 'bitti' || (K.sandik.hal === 'dans' && K.sandik.adim >= f))); }
  ilerle() {
    const { m, s, ikiye } = this.d, orta = this.d.boy / 2, ucar = s.durum === 'ucuyor', u = ikiye?.ayri ? ikiye.u : undefined;
    this.yerler.forEach(([x, y], i) => {
      if (this.alindi[i] || !this.cikti(i)) return;
      if (Math.hypot(m.x - x, m.y - orta - y) < PUL.govde || (ucar && Math.hypot(s.x - x, s.y - 9 - y) < PUL.sapka) || (u && Math.hypot(u.x - x, u.y - 20 - y) < PUL.govde)) { this.alindi[i] = this.toplanan[i] = true; this.d.duyur('pul'); if (this.dizi.every((n, j) => n !== this.dizi[i] || this.toplanan[j]) && this.dizi.filter((n) => n === this.dizi[i]).length > 2) this.d.duyur('pulDizisi'); }
    });
  }
}
