import type { Asma, Bant, Kapi, KutuSahnesi, Testere, Yer } from './bolum';
import type { Dunya } from './dunya';
import { ADIM, BOY, EN, G, IKIYE, SAPKA } from './olcu';

const YARI = EN / 2, yaklas = (v: number, hedef: number, adim: number) => (v < hedef ? Math.min(hedef, v + adim) : Math.max(hedef, v - adim));
export interface KapiDurum { k: Kapi; y: Yer; /** 0 kapalı, 1 açık. */ acik: number; bekle: number }
export interface BantDurum { b: Bant; bitti: boolean }

/**
 * İkiye bölünen Mualla. Oyuncu bacakları yönetir (Dunya.m); üst yarısı şapkanın olduğu yerde kalır.
 * Bacaklar tek başına kısa ve hafiftir: alçaktan geçer, çok yükseğe zıplar. Şapka düğmesi üst yarıyı geri çağırır, değince de birleşirler.
 */
export class Ikiye {
  ayri = false;
  /** Kutudan geçti mi? Geçene kadar şapkadan bütün çıkar. */
  kesik = false;
  /** Yıldızlı kutunun içinde geçen süre; dışarıdayken eksi. */
  kutuT = -1; private kutuGordu = false;
  u = { x: 0, y: 0, vx: 0, vy: 0, yon: 1, yerde: false, hal: 'serbest' as 'serbest' | 'asili' | 'bant', t: 0, asma: -1, bant: -1, bx: 0, by: 0 };
  readonly kapilar: KapiDurum[]; readonly bantlar: BantDurum[];
  /** egim: -1 sol uç aşağıda, 1 sağ uç aşağıda. */
  readonly tahtalar: { x: number; y: number; yer: Yer; egim: number }[];
  /** Şapkanın takıldığı ip. */
  sapkaAsma = -1;
  /** Bölünmeden ve birleşmeden beri geçen süre. */
  ayriT = 9; birT = 9;
  /** Son fırlatan yaylı kasa ve o andan beri geçen süre. */
  yayT = 9; yayX = 0;
  private tampon = 0; private oto = -1; private temas = 0;

  constructor(private d: Dunya, readonly s: KutuSahnesi) {
    this.kapilar = s.kapilar.map((k) => { const y: Yer = { x: k.x, y: k.ust, en: k.en, boy: k.alt - k.ust, tur: 'duvar' }; d.yerler.push(y); return { k, y, acik: 0, bekle: 0 }; });
    this.bantlar = s.bantlar.map((b) => ({ b, bitti: false }));
    this.tahtalar = s.tahtalar.map(({ x, y }) => { const yer: Yer = { x: x - IKIYE.tahta, y, en: 2 * IKIYE.tahta, boy: 10, tur: 'kart' }; d.yerler.push(yer); return { x, y, yer, egim: 0 }; });
  }
  sifirla() {
    const x = this.d.b.bayraklar[this.d.bayrak].x; this.ayri = false; this.kesik = this.d.bayrak > 0; this.kutuT = -1; this.sapkaAsma = -1; this.ayriT = this.birT = 9; this.tampon = 0; this.oto = -1;
    for (const q of this.kapilar) { q.acik = q.bekle = 0; q.y.y = q.k.ust; } for (const q of this.bantlar) q.bitti = q.b.buton.x < x;
  }
  get kilitli() { return this.kutuT >= 0; }
  get boy() { return this.ayri ? IKIYE.bacak : BOY; }
  /** Kutudaki sahne ilk seferinde uzun, sonrasında kısadır. */
  get kutuSure() { return this.kutuGordu ? IKIYE.kutuKisa : IKIYE.kutu; }
  /** Testerenin şu anki yeri. */
  testereX(q: Testere) { return q.x + (q.gezer ?? 0) * Math.sin(this.d.t * (q.hiz ?? 2)); }

  private dolu(x: number, y: number, boy: number) { return this.d.yerler.some((k) => (k.tur === 'zemin' || k.tur === 'sandik' || k.tur === 'yumusak' || k.tur === 'duvar') && x + YARI > k.x + 0.01 && x - YARI < k.x + k.en - 0.01 && y > k.y + 0.01 && y - boy < k.y + k.boy - 0.01); }
  /** Bütün Mualla bacakların olduğu yere sığar mı? */
  private sigar() { const { m } = this.d; return !this.dolu(m.x, m.y, BOY) && !this.s.testereler.some((q) => this.keser(q, BOY, 6)); }
  private keser(q: Testere, boy: number, pay = 0) { const { m } = this.d; return Math.abs(m.x - this.testereX(q)) < q.yari + 8 + pay && m.y - boy < q.y + 12 && m.y > q.y - 12; }

  /** Üst yarı (x, y)'de belirir; bacaklar yerinde kalır. */
  private bol(x: number, y: number) { Object.assign(this.u, { x, y, vx: 0, vy: 0, yon: this.d.m.yon, yerde: false, hal: 'serbest', t: 0, asma: -1, bant: -1 }); this.ayri = true; this.ayriT = 0; this.oto = -1; this.tampon = 0; }
  /** Şapkadan yalnızca üst yarısı çıkar. */
  sapkadan(x: number, y: number) {
    const a = this.sapkaAsma; this.sapkaAsma = -1;
    if (a >= 0) { const q = this.s.asmalar[a]; this.bol(q.x, q.y + IKIYE.aski); this.u.hal = 'asili'; this.u.asma = a; this.d.duyur('bolundu'); this.d.duyur('asildi'); return; }
    let yer = { x, y }; ara: for (let r = 0; r <= 64; r += 4) for (const [p, q] of [[0, 0], [0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1]]) if (!this.dolu(x + p * r, y + q * r, IKIYE.ust)) { yer = { x: x + p * r, y: y + q * r }; break ara; }
    this.bol(yer.x, yer.y); this.u.vy = -260; this.d.duyur('bolundu');
  }
  /** Şapka düğmesi, bölünmüşken üst yarıyı çağırır. */
  cagir() {
    if (this.u.hal === 'bant') return this.d.duyur('yapisik');
    if (!this.sigar()) { if (this.tampon <= 0) this.d.duyur('sigmadi'); this.tampon = IKIYE.tampon; return; }
    this.birles();
  }
  private birles() { const { e } = this.d; if (e.durum === 'kovala' && this.u.x - e.x < 150) this.d.duyur('kilPayi'); this.ayri = false; this.birT = 0; this.oto = -1; this.tampon = 0; const a = this.u.asma; this.u.asma = -1; this.u.hal = 'serbest'; if (a >= 0) this.kapilar[this.s.asmalar[a].kapi].bekle = IKIYE.kapiBekle; this.d.duyur('birlesti'); }

  /** Atılan şapka yakındaki ipe nişan alır. */
  nisan() {
    const { m, s } = this.d; if (!this.kesik) return;
    // Tahterevallinin sol ucunda duran, şapkayı sağ uca atar.
    const w = this.tahtalar.find((q) => m.yerde && this.d.tasiyan === q.yer && m.x < q.x); if (w) { m.yon = 1; s.x = m.x + 8; s.vy = -470; s.vx = (w.x + IKIYE.tahta * 0.66 - s.x) / ((470 + Math.sqrt(470 ** 2 + 2 * SAPKA.g * (w.y - s.y))) / SAPKA.g); return; }
    const a = this.s.asmalar.filter((q) => (q.x - m.x) * m.yon > 10 && Math.abs(q.x - m.x) < 330 && q.y < m.y - 20 && q.y > m.y - 250).sort((p, q) => Math.abs(p.x - m.x) - Math.abs(q.x - m.x))[0]; if (!a) return;
    const T = 0.3 + Math.abs(a.x - s.x) / 900; s.vx = (a.x - s.x) / T; s.vy = (a.y + 6 - s.y) / T - (SAPKA.g * T) / 2;
  }
  sapka() {
    const { s } = this.d; if (s.durum === 'basta') { this.sapkaAsma = -1; return; } if (s.durum !== 'ucuyor' || !this.kesik) return;
    this.s.asmalar.forEach((q, i) => { if (Math.hypot(s.x - q.x, s.y - 8 - q.y) < 32) { Object.assign(s, { durum: 'yerde', x: q.x, y: q.y + 14, vx: 0, vy: 0, sure: 0 }); this.sapkaAsma = i; this.d.duyur('sapkaTakildi'); } });
  }

  /** Hareketten önce: kutu, kapılar, bantlar, üst yarı. */
  ilerle() {
    const { d, u } = this, { m } = d; this.ayriT += ADIM; this.birT += ADIM; this.tampon -= ADIM; this.yayT += ADIM; u.t += ADIM;
    if (this.kutuT >= 0) { this.kutuT += ADIM; m.vx = m.vy = 0; if (this.kutuT >= this.kutuSure) this.kutudanCik(); return; }
    if (!this.kesik && m.x > this.s.kutu.x - IKIYE.kutuYari) { this.kutuT = 0; d.sapkaDon(false); m.x = this.s.kutu.x; m.y = this.s.kutu.y; m.vx = m.vy = 0; m.yerde = true; d.duyur('kutuyaGirdi'); return; }
    for (const [i, q] of this.kapilar.entries()) {
      const tutan = this.ayri && u.hal === 'asili' && this.s.asmalar[u.asma]?.kapi === i, altinda = Math.abs(m.x - q.k.x - q.k.en / 2) < q.k.en / 2 + YARI + 2 && m.y > q.k.ust && m.y <= q.k.alt + 1; q.bekle = tutan ? IKIYE.kapiBekle : q.bekle - ADIM;
      const once = q.acik; q.acik = q.bekle > 0 || (altinda && q.acik > 0.4) ? Math.min(1, q.acik + 4.4 * ADIM) : Math.max(0, q.acik - 5 * ADIM); q.y.y = q.k.ust - q.acik * (q.k.alt - q.k.ust - 4);
      if (once === 0 && q.acik > 0) d.duyur('kapiAcildi'); if (once > 0 && q.acik === 0) d.duyur('kapiKapandi');
    }
    for (const w of this.tahtalar) { const sol = d.tasiyan === w.yer && m.yerde && m.x < w.x ? 1 : 0, sag = (d.tasiyan === w.yer && m.yerde && m.x >= w.x) || (this.ayri && u.yerde && Math.abs(u.y - w.y) < 2 && u.x > w.x && u.x < w.x + IKIYE.tahta + YARI) ? 1 : 0; if (sag !== sol) w.egim = yaklas(w.egim, sag - sol, 7 * ADIM); }
    if (this.ayri) this.ustIlerle();
  }
  private kutudanCik() { const { m } = this.d, { x, y } = this.s.kutu; this.kutuT = -1; this.kutuGordu = this.kesik = true; Object.assign(m, { x: x - IKIYE.kutuAra, y, vx: 0, vy: 0, yerde: true, yon: 1 }); this.bol(x + IKIYE.kutuAra, y - 30); this.u.vy = -200; this.d.duyur('kutudanCikti'); }

  private ustIlerle() {
    const { d, u } = this;
    if (u.hal === 'asili') return;
    if (u.hal === 'bant') {
      const q = this.bantlar[u.bant], { b } = q, f = Math.min(1, u.t / IKIYE.savrulma); if (f < 1) { u.x = u.bx + (b.x - u.bx) * f; u.y = u.by + (b.y - u.by) * f - 90 * Math.sin(Math.PI * f); return; }
      if (q.bitti) { if (this.oto >= 0 && (this.oto -= ADIM) <= 0 && this.sigar()) this.birles(); else if (this.oto < 0) this.oto = 0; return; }
      u.y = b.y; const fark = u.x - d.m.x; u.x += (fark > 250 ? b.hiz * 0.68 : fark < 130 ? b.hiz * 1.32 : b.hiz) * ADIM; if (u.x >= b.x2) d.ikizDustu(); return;
    }
    u.vy = Math.min(700, u.vy + G * (u.vy < 0 ? 1 : 1.5) * ADIM); u.vx = yaklas(u.vx, 0, (u.yerde ? 900 : 160) * ADIM);
    const x = u.x + u.vx * ADIM; if (this.dolu(x, u.y - 1, IKIYE.ust)) u.vx *= -0.3; else u.x = x;
    const once = u.y; u.y += u.vy * ADIM; const havada = !u.yerde; u.yerde = false;
    if (u.vy >= 0) { let ust: Yer | undefined; for (const y of d.yerler) if (u.x + YARI > y.x && u.x - YARI < y.x + y.en && once <= y.y + 0.01 && u.y >= y.y && (!ust || y.y < ust.y)) ust = y; if (ust) { u.y = ust.y; u.yerde = true; u.vy = 0; if (havada) { d.duyur('ustIndi'); this.firlat(ust); } } }
    else if (this.dolu(u.x, u.y, IKIYE.ust)) { u.y = once; u.vy = 0; }
    this.s.asmalar.forEach((q, i) => { if (!u.yerde && Math.abs(q.x - u.x) < 24 && Math.abs(q.y + IKIYE.aski - u.y) < 26) { u.hal = 'asili'; u.asma = i; u.x = q.x; u.y = q.y + IKIYE.aski; u.vx = u.vy = 0; d.duyur('asildi'); } });
    if (u.y > (d.b.dusme ?? 720)) { if (this.sigar()) this.birles(); else u.vy = 0; }
  }

  private firlat(yer: Yer) {
    const { d, u } = this, { m } = d, w = this.tahtalar.find((q) => q.yer === yer); if (!w || u.x < w.x || !m.yerde || d.tasiyan !== yer || m.x > w.x - 4) return;
    d.havalandir(); m.vy = -IKIYE.firlatY; m.vx = IKIYE.firlatX; m.yon = 1; w.egim = 1; d.duyur('firladi');
  }
  /** Hareketten sonra: testere böler, değince birleşirler, düğme bandı durdurur. */
  sonra() {
    const { d, u } = this, { m } = d; if (d.durum !== 'oyun' || this.kutuT >= 0) return;
    if (m.yerde && d.tasiyan?.tur === 'sandik' && this.s.yaylilar.includes(d.tasiyan.x)) { this.yayT = 0; this.yayX = d.tasiyan.x; d.havalandir(); m.vy = -IKIYE.yayY; m.vx = m.yon * IKIYE.yayX; d.duyur('kasaFirlatti'); }
    if (this.ayri) {
      if (this.tampon > 0 && this.sigar()) return this.birles();
      const q = u.hal === 'bant' ? this.bantlar[u.bant] : undefined;
      if (q && !q.bitti && Math.abs(m.x - q.b.buton.x) < 34 && m.y > q.b.buton.y - 46 && m.y < q.b.buton.y + 6) { q.bitti = true; this.oto = IKIYE.kurtulus; d.duyur('bantDurdu'); }
      // Yanından koşup geçmek birleştirmez; altında durmak birleştirir.
      this.temas = u.hal === 'serbest' && Math.abs(m.x - u.x) < 22 && Math.abs(m.y - u.y) < 40 ? this.temas + ADIM : 0; if (this.temas > IKIYE.temas && this.sigar()) this.birles();
      return;
    }
    if (this.kesik && m.x > this.s.son && m.yerde) return d.bitir();
    if (!this.kesik || this.birT < 0.12) return;
    for (const q of this.s.testereler) if (this.keser(q, BOY)) {
      const yon = m.vx < -20 ? -1 : 1; if (d.s.durum !== 'basta') d.sapkaDon(false); this.bol(m.x - 6 * yon, m.y - IKIYE.bacak); u.vx = -110 * yon; u.vy = -230; m.vx = yon * IKIYE.atilis; d.duyur('kesildi');
      if (q.bant !== undefined) Object.assign(u, { hal: 'bant', bant: q.bant, bx: u.x, by: u.y }); return;
    }
  }
}
export type { Asma };
