import type { Dunya } from './dunya';
import { PUL } from './olcu';

/** Yolu gösteren küçük parçalar: Mualla'nın, ayrılmış yarısının ve atılan şapkanın değdiği toplanır. */
export class Pullar {
  readonly alindi: boolean[];
  constructor(private d: Dunya, readonly yerler: [number, number][]) { this.alindi = yerler.map(() => false); }
  sifirla() { const x = this.d.b.bayraklar[this.d.bayrak].x; this.yerler.forEach(([a], i) => { this.alindi[i] = a < x; }); }
  ilerle() {
    const { m, s, ikiye } = this.d, orta = this.d.boy / 2, ucar = s.durum === 'ucuyor', u = ikiye?.ayri ? ikiye.u : undefined;
    this.yerler.forEach(([x, y], i) => {
      if (this.alindi[i]) return;
      if (Math.hypot(m.x - x, m.y - orta - y) < PUL.govde || (ucar && Math.hypot(s.x - x, s.y - 9 - y) < PUL.sapka) || (u && Math.hypot(u.x - x, u.y - 20 - y) < PUL.govde)) { this.alindi[i] = true; this.d.duyur('pul'); }
    });
  }
}
