import type { DansAdimi, Kilic, KilicSahnesi, Yama, Yer } from './bolum';
import type { Dunya, Olay, YolDurum } from './dunya';
import { ADIM, BOY, EN, KILIC as K } from './olcu';

const YARI = EN / 2, UZAK = -1e6, yaklas = (v: number, h: number, a: number) => (v < h ? Math.min(h, v + a) : Math.max(h, v - a)), sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mod = (v: number, n: number) => ((v % n) + n) % n;
/** e: 0 geride, 1 saplı ya da ileri atılmış. haber: vuruştan önceki hazırlık (0-1). */
export interface KilicDurum { k: Kilic; yer: Yer; e: number; haber: number; dx: number; /** Yatay kılıcın atılacağı, kapanın ineceği vuruş; dans etmiyorsa boş. */ bas?: number; t0: number }
export interface YamaDurum { y: Yama; hal: 'sarkik' | 'bekler' | 'dikili'; t: number; yer: Yer }
/** Sandığın içinde o an sahnede olan kılıç. */
export interface SandikKilic { yon: 1 | -1 | 0; x: number; y: number; en: number; kalir: boolean; e: number; haber: number; yer: Yer; adim: number; /** Göründüğü ve saplandığı vuruş. */ dogus: number; vurus: number }

/** Müzikle inen kılıcın verilen vuruşta ne kadar uzandığı. */
export function uzanis(k: Kilic, vurus: number) { return acilim(k, mod(vurus - k.vur + (k.tur === 'dik' ? K.batma / K.vurus : 0), k.dongu)); }
/** p: hareketin başından beri geçen vuruş. */
function acilim(k: Kilic, p: number) {
  const kal = k.kal + (k.tur === 'dik' ? K.batma / K.vurus : 0), sn = p * K.vurus; if (p < 0) return 0;
  if (k.tur === 'dik') return p < kal ? Math.min(1, sn / K.batma) : Math.max(0, 1 - ((p - kal) * K.vurus) / K.cikis);
  const u = p < kal ? Math.min(1, sn / K.hamle) : Math.max(0, 1 - ((p - kal) * K.vurus) / K.donus); return p < kal ? 1 - (1 - u) ** 3 : u * u * (3 - 2 * u);
}

/**
 * Kılıç Sandığı. Kılıçlar müziğin vuruşunda saplanır; Eldiven iğnesiyle şapkanın durduğu yeri diker,
 * astar arkadan sökülür, sonunda sandığın içinde kılıçların dansından kaçılır.
 */
export class Kiliclar {
  /** Saniye; sahne bunu müziğin vuruşuna yaslar. */
  saat = 0; egim = 0;
  /** Kılıç değince kısa sersemlik; son değişinden beri geçen süre. */
  sersem = 0; battiT = 9;
  readonly liste: KilicDurum[]; readonly yamalar: YamaDurum[];
  /** Şapkanın durduğu ve gittiği yama. */
  sapkaYama = -1; private sapkaHedef = -1; private ister = false; private delik = false;
  igne = { hal: 'bekler' as 'bekler' | 'gider' | 'bitti', x: 0, v: 0, binili: false, takildi: false }; readonly igneYol: YolDurum;
  /** Yeni dikiş söküğü bu kadar saniye daha tutar. */
  tutar = 0;
  sokuk = { hal: 'yok' as 'yok' | 'bekler' | 'gelir' | 'bitti', x: 0, t: 0, v: 0 };
  sandik = { hal: 'acik' as 'acik' | 'dans' | 'bitti', adim: 0, bas: 0, t: 0, vurulan: 0, kiliclar: [] as SandikKilic[] }; private kapi: Yer; private sandikVurdu = false; private kilPayi = false;

  constructor(private d: Dunya, readonly s: KilicSahnesi) {
    const yol = (): YolDurum => ({ x: UZAK, y: 0, x2: UZAK + 1, y2: 0, tur: 'kopru', sark: 0, z: 0, vz: 0, u: 0.5 }), yer = (tur: Yer['tur'], en: number, boy: number): Yer => { const y: Yer = { x: UZAK, y: 0, en, boy, tur }; d.yerler.push(y); return y; };
    this.liste = s.kiliclar.map((k) => ({ k, yer: k.tur === 'dik' ? yer('duvar', K.en, K.boy) : yer('kart', K.kos + K.kosPay + 6, 12), e: 0, haber: 0, dx: 0, t0: 0 }));
    this.yamalar = s.yamalar.map((y) => ({ y, hal: 'sarkik' as const, t: 0, yer: yer('kart', y.en, 12) }));
    this.igneYol = yol(); d.yollar.push(this.igneYol); this.kapi = yer('duvar', 14, s.sandik.kapiAlt - s.sandik.ust);
    for (const k of this.liste) this.kur(k);
  }
  sifirla() {
    const x = this.d.b.bayraklar[this.d.bayrak].x, S = this.s; this.sersem = this.tutar = 0; this.battiT = 9; this.sapkaYama = this.sapkaHedef = -1; this.ister = this.delik = false; for (const q of this.liste) q.bas = undefined;
    for (const q of this.yamalar) { q.hal = q.y.x < x ? 'dikili' : 'sarkik'; q.t = 9; this.yamaKur(q); }
    this.igne = { hal: x > S.igne.parcalar.at(-1)![1] ? 'bitti' : 'bekler', x: S.igne.parcalar[0][0] + 160, v: 0, binili: false, takildi: false }; this.igneKur();
    this.sokuk = x > S.sokulme ? { hal: x >= S.sandik.x - 160 ? 'bitti' : 'bekler', x: x - K.sokukGeri, t: 0, v: 0 } : { hal: 'yok', x: S.sokukX, t: 0, v: 0 };
    for (const q of this.sandik.kiliclar) this.kaldir(q); this.sandik = { hal: 'acik', adim: 0, bas: 0, t: 0, vurulan: 0, kiliclar: [] }; this.kapi.x = UZAK;
  }
  get vurus() { return this.saat / K.vurus; }
  get kaciyor() { return this.sokuk.hal === 'bekler' || this.sokuk.hal === 'gelir'; }
  get dansta() { return this.sandik.hal === 'dans'; }
  /** Mualla iğnenin üstünde mi? */
  get ignede() { return this.d.yol === this.igneYol; }
  private duyur(o: Olay, x: number) { if (Math.abs(x - this.d.m.x) < 430 && !this.sokuldu(x)) this.d.duyur(o); }
  /** Burası söküldü mü? Artık yalnızca karanlık var. */
  sokuldu(x: number) { return this.sandik.hal !== 'acik' ? x < this.s.sandik.x : this.sokuk.hal !== 'yok' && this.sokuk.hal !== 'bitti' && x < this.sokuk.x; }

  /** Hareketten önce. */
  ilerle() {
    const { d } = this, { m, s } = d; if (s.durum === 'basta') { this.sapkaYama = -1; this.ister = false; } this.saat += ADIM * (1 + this.egim); this.sersem -= ADIM; this.battiT += ADIM;
    for (const q of this.liste) {
      const once = q.yer.x, e0 = q.e; this.uyan(q); this.kur(q); q.dx = q.yer.x - once;
      if (q.k.tur === 'kos') { if (d.tasiyan === q.yer && m.yerde) m.x += q.dx; if (d.sapkaTasiyan === q.yer && s.durum === 'yerde') s.x += q.dx; if (e0 < 0.02 && q.e >= 0.02) this.duyur('kilicHamle', q.k.x); }
      else if (e0 < 1 && q.e >= 1) { this.duyur('kilicSaplandi', q.k.x); if (this.degiyor(q.k.x, q.k.y - K.boy, q.k.y)) this.batir(q.k.x); } else if (e0 >= 1 && q.e < 1) this.duyur('kilicCikti', q.k.x);
    }
    for (const q of this.yamalar) { q.t += ADIM; if (q.hal === 'bekler') { if (this.sapkaYama < 0) q.hal = 'sarkik'; else if (q.t >= (this.kaciyor ? K.dikisHizli : K.dikis)) { q.hal = 'dikili'; q.t = 0; this.yamaKur(q); this.tutar = K.dikisTutar; d.duyur('dikildi'); } } else if (this.ister && q.hal === 'dikili' && q.t > 0.12 && q.t < 0.3) { this.ister = false; d.sapkadanCik(); } }
    // Dikilen yamanın üstünden geçerken şapkasını alır
    if (s.durum === 'yerde' && this.sapkaYama < 0 && this.sandik.hal === 'acik' && m.yerde && Math.abs(m.x - s.x) < 30 && Math.abs(m.y - s.y) < 14 && this.yamalar.some((q) => q.hal === 'dikili' && Math.abs(q.y.x - s.x) < q.y.en / 2)) d.sapkaDon();
    this.igneIlerle(); this.sokukIlerle(); if (d.durum === 'oyun') this.sandikIlerle();
  }
  /** Hareketten sonra: ipin ve iğnenin üstündeyken de saplı kılıçtan geçilmez. */
  sonra() {
    const { m, yol } = this.d; if (!yol) return;
    if (yol === this.igneYol && m.x > this.igne.x - 12 && this.igneYol.x2 >= this.igne.x) { m.x = this.igne.x - 12; m.vx = Math.min(0, m.vx); } // iğnenin ucunda dengede durur
    if (yol === this.igneYol && m.x < this.igneYol.x + 12 && !this.s.igne.parcalar.some(([a]) => Math.abs(this.igneYol.x - a) < 6)) { m.x = this.igneYol.x + 12; m.vx = Math.max(0, m.vx); } // kuyruğundaki göz geriye düşürmez
    for (const q of this.liste) if (q.k.tur === 'dik' && q.e >= 1 && Math.abs(m.x - q.k.x) < K.en / 2 + YARI && m.y > q.k.y - K.boy && m.y - BOY < q.k.y + 6) { m.x = q.k.x + (m.x < q.k.x ? -1 : 1) * (K.en / 2 + YARI + 0.01); m.vx = 0; }
  }

  // --- Kılıçlar ---

  /** Sırtına binilen kılıç yarım vuruş içinde atılır; kapan, altından geçilince kurulur. */
  private uyan(q: KilicDurum) {
    const { k } = q, { m, s, tasiyan, sapkaTasiyan } = this.d, v = this.vurus; if (k.tur === 'dik' && !k.kapan) return;
    if (q.bas !== undefined) { if (v - q.bas > k.kal + (k.kapan ? 1 : 1.1) && (!k.kapan || Math.abs(m.x - k.x) > 120)) q.bas = undefined; return; }
    if (k.kapan ? m.x > k.x - K.kapanUzak && m.x < k.x + 20 && m.y > k.y - 150 && m.y < k.y + 4 : (tasiyan === q.yer && m.yerde) || (sapkaTasiyan === q.yer && s.durum === 'yerde')) { q.t0 = v; q.bas = k.kapan ? v + K.kapanVurus : Math.ceil((v + 0.24) * 2) / 2; }
  }
  /** Yatay kılıç, üstünde kimse yokken sn saniye sonra ne kadar ileride olur? */
  ileride(q: KilicDurum, sn: number) { return q.bas === undefined ? 0 : acilim(q.k, this.vurus + sn / K.vurus - q.bas); }
  /** Gerilmiş yama davul gibidir: üstündeki şapkadan çıkanı daha yükseğe fırlatır. */
  gergin(x: number, y: number) { return this.yamalar.some((q) => q.hal === 'dikili' && Math.abs(q.y.x - x) < q.y.en / 2 && Math.abs(q.y.y - y) < 14) ? K.yay : 1; }

  private kur(q: KilicDurum) {
    const { k, yer } = q, once = K.batma / K.vurus;
    if (q.bas !== undefined || k.kapan || k.tur === 'kos') {
      const p = q.bas === undefined ? -1 : this.vurus - q.bas, dik = k.tur === 'dik'; q.e = q.bas === undefined ? 0 : acilim(k, p + (dik ? once : 0)); q.haber = q.bas === undefined || p >= 0 ? 0 : sinirla((this.vurus - q.t0) / (q.bas - q.t0), 0, 1);
      if (dik) { yer.x = q.e >= 1 ? k.x - K.en / 2 : UZAK; yer.y = k.y - K.boy; } else { yer.x = k.x - K.kosPay + k.hamle * q.e; yer.y = k.y; } return;
    }
    const p = mod(this.vurus - k.vur + once, k.dongu); q.e = uzanis(k, this.vurus); q.haber = sinirla((p - (k.dongu - 1.1)) / 1.1, 0, 1); yer.x = q.e >= 1 ? k.x - K.en / 2 : UZAK; yer.y = k.y - K.boy;
  }
  private degiyor(x: number, ust: number, alt: number) { const { m } = this.d; return Math.abs(m.x - x) < K.en / 2 + YARI - 2 && m.y > ust && m.y - BOY < alt; }
  /** Uç değince incitmez, geri sıçratır. */
  private batir(x: number, yon = this.d.m.x < x + 7 ? -1 : 1) {
    const { d } = this, { m } = d; this.sersem = K.sersem; this.battiT = 0; if (Number.isFinite(x)) m.x = x + yon * (K.en / 2 + YARI + 1); d.havalandir(); m.vx = yon * 250; m.vy = -270; m.yon = -yon; d.duyur('batti');
  }

  // --- Yamalar: şapka nereye konarsa Eldiven orayı diker ---

  private yamaKur(q: YamaDurum) {
    const a = q.hal === 'dikili', { y } = q; q.yer.x = a ? y.x - y.en / 2 : UZAK; q.yer.y = y.y;
  }
  /** Atılan şapka öndeki sarkık yamaya, sandıkta da kapaktaki deliğe nişan alır. */
  nisan() {
    const { m } = this.d, D = this.s.sandik; this.sapkaYama = this.sapkaHedef = -1; this.delik = false;
    if (this.sandik.hal !== 'acik') { this.delik = Math.abs(m.x - D.delik) < 90 && m.y < D.ust + 150 && m.y > D.ust + 20; return; }
    let en = 1e9; this.yamalar.forEach((q, i) => { const dx = (q.y.x - m.x) * m.yon; if (dx > (q.hal === 'dikili' ? 70 : 40) && dx < K.nisan && Math.abs(q.y.y - m.y) < 240 && dx < en) { en = dx; this.sapkaHedef = i; } });
  }
  sapkaIlerle(): boolean {
    const { d } = this, { s } = d;
    if (this.sapkaYama >= 0) { const q = this.yamalar[this.sapkaYama]; s.x = q.y.x; s.y = q.y.y; s.vx = s.vy = 0; if (q.hal === 'dikili' && !(this.ister && q.t < 0.12)) { this.sapkaYama = -1; d.sapkaTasiyan = q.yer; } return true; }
    if (s.durum !== 'ucuyor') return false; const D = this.s.sandik, H = this.sapkaHedef >= 0 ? this.yamalar[this.sapkaHedef].y : undefined; if (!H && !this.delik) return false;
    const [hx, hy] = H ? [H.x, H.y] : [D.delik, D.ust - 34], dx = hx - s.x, dy = hy - s.y, l = Math.hypot(dx, dy);
    if (!H) { s.vx = yaklas(s.vx, sinirla(dx * 14, -420, 420), 9000 * ADIM); s.vy = Math.abs(dx) > 14 && s.y < D.ust + 60 ? 0 : -430; s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.y < D.ust - 24) { this.delik = false; s.vx = -120; s.vy = -130; } return true; }
    if (l < 14) { Object.assign(s, { durum: 'yerde', x: hx, y: hy, vx: 0, vy: 0, sure: 0 }); const q = this.yamalar[this.sapkaHedef]; this.sapkaYama = this.sapkaHedef; this.sapkaHedef = -1; if (q.hal === 'dikili') { this.sapkaYama = -1; d.sapkaTasiyan = q.yer; d.duyur('sapkaKondu'); return true; } q.hal = 'bekler'; q.t = 0; this.tutar = K.dikisTutar; d.duyur('yamayaKondu'); // Eldiven uzanır uzanmaz sökük duraklar
      return true; }
    if (this.kaciyor) this.tutar = K.dikisTutar; const v = K.atis; s.vx = (dx / l) * v; s.vy = (dy / l) * v - 0.4 * v * Math.min(1, l / 260); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 1.6) d.sapkaDon(); return true;
  }
  /** Dikiş bitmeden basılırsa bekler; biter bitmez şapkadan çıkar. */
  bekle() { const q = this.yamalar[this.sapkaYama]; if (!q || (q.hal === 'dikili' && (q.t > 0.12 || !this.ister))) return false; this.ister = true; return true; }
  birak() { this.sapkaYama = this.sapkaHedef = -1; this.ister = this.delik = false; }

  // --- İğne ---

  /** İğnenin x'teki yüksekliği: kumaşların arasında yay çizer, kumaşta altta kalır. */
  igneY(x: number) {
    const { parcalar, y, tepe } = this.s.igne, p = parcalar.find(([a, b]) => x >= a && x <= b); if (!p) return y + 46; const u = (x - p[0]) / (p[1] - p[0]); return y + 6 * (1 - u) - 2 * u - tepe * Math.sin(Math.PI * u);
  }
  private igneKur() {
    const I = this.igne, k = this.igneYol, p = this.s.igne.parcalar.map(([a, b]) => [Math.max(a, I.x - K.igneBoy), Math.min(b, I.x)]).filter(([a, b]) => b - a > 26);
    // İki kumaşın arasında aynı anda iki ucu görünüyorsa, Mualla'nın üstünde ya da önünde olanı basılır
    const m = this.d.m, q = p.length > 1 ? p.sort((r, t) => uzak(r, m.x) - uzak(t, m.x))[0] : p[0]; Object.assign(k, q && I.hal !== 'bitti' ? { x: q[0], y: this.igneY(q[0]), x2: q[1], y2: this.igneY(q[1]) } : { x: UZAK, x2: UZAK + 1 });
  }
  private igneIlerle() {
    const I = this.igne, { parcalar } = this.s.igne, { d } = this, { m } = d; if (I.hal === 'bitti') return; const ustunde = this.ignede;
    if (I.hal === 'bekler') { if (ustunde && m.x > parcalar[0][0] + 24) { I.hal = 'gider'; d.duyur('igneyeBindi'); } this.igneKur(); return; }
    // Mualla kumaşta geride kaldıysa ucu görünür halde onu bekler, uzaklaştıysa geri gelir
    const sonraki = parcalar.find(([a]) => m.x < a + 12), kuyrukta = ustunde && m.x - (I.x - K.igneBoy) < 84, dur = !ustunde && sonraki && I.x > sonraki[0] + 165; if (ustunde) I.v = Math.max(0, I.v); I.v = yaklas(I.v, dur ? (I.x > sonraki[0] + 185 ? -190 : 0) : kuyrukta ? K.igneYavas : K.igneHiz, 1400 * ADIM); // kuyruğa kadar gerileyeni düşürmemek için yavaşlar
    // Önündeki yama sarkıyorsa ucu kumaşın kenarında durur, Eldiven dikene kadar titrer
    const sark = this.yamalar.find((q) => q.y.igne && q.hal !== 'dikili' && I.x < q.y.x); I.takildi = false; let dx = I.v * ADIM; if (sark) { const son = sark.y.x - sark.y.en / 2 - 4; if (I.x + dx >= son) { dx = Math.max(0, son - I.x); I.v = 0; I.takildi = true; } }
    I.x += dx; if (ustunde) m.x += dx;
    if (ustunde !== I.binili) { I.binili = ustunde; if (ustunde) d.duyur('igneyeBindi'); }
    if (I.x - K.igneBoy > parcalar.at(-1)![1]) I.hal = 'bitti'; this.igneKur();
  }

  // --- Sökülme ---

  private sokukIlerle() {
    const S = this.sokuk, { d } = this, { m } = d; this.tutar -= ADIM; if (S.hal === 'bitti') return;
    if (S.hal === 'yok') { if (m.x > this.s.sokulme && m.yerde) { S.hal = 'bekler'; S.t = 0; S.x = this.s.sokukX; d.duyur('sokulme'); } return; }
    S.t += ADIM; if (S.hal === 'bekler') { if (S.t > K.sokukBekle) { S.hal = 'gelir'; S.t = 0; } return; }
    const fark = m.x - S.x; S.v = yaklas(S.v, this.tutar > 0 ? 24 : fark > K.sokukUzak ? K.sokukYetis : K.sokukHiz, (this.tutar > 0 ? 1600 : 700) * ADIM); S.x = Math.min(this.s.sandik.x - 135, S.x + S.v * ADIM); if (S.x > m.x - 8) { d.duyur('sokukAldi'); d.ikizDustu(); }
  }

  // --- Sandık ---

  private sandikIlerle() {
    const B = this.sandik, D = this.s.sandik, { d } = this, { m } = d;
    if (B.hal === 'acik') { if (m.x > D.x + 26 && m.x < D.x + D.en && m.y > D.kapiAlt + 30) { B.hal = 'dans'; B.adim = 0; this.sokuk.hal = 'bitti'; this.kapi.x = D.x; this.kapi.y = D.ust; d.sapkaDon(false); this.adimaGec(Math.ceil(this.vurus + 1.5)); d.duyur('sandikKapandi'); } return; }
    if (B.hal === 'bitti') { if (m.yerde && m.y < D.ust + 2) d.bitir(); return; }
    const A = D.dans[B.adim], v = this.vurus - B.bas; B.t = v;
    for (const q of B.kiliclar) if (q.adim >= B.adim) { const w = this.vurus - q.vurus; q.haber = sinirla((this.vurus - q.dogus) / (q.vurus - q.dogus), 0, 1); const e = Math.max(0, Math.min(1, w * (K.vurus / K.batma) + 1)); if (e >= 1 && q.e < 1) { q.e = 1; this.sandikVur(q); if (this.sandikVurdu) break; } q.e = e; } else if (q.kalir) q.e = 1; else { q.e = Math.max(0, q.e - ADIM / K.cikis); if (q.e < 1) q.yer.x = UZAK; }
    if (this.sandikVurdu) { this.sandikVurdu = false; B.vurulan++; this.geriAl(); return; }
    B.kiliclar = B.kiliclar.filter((q) => { if (q.adim < B.adim && !q.kalir && q.e <= 0) { this.kaldir(q); return false; } return true; });
    if (v >= A.n - 0.35) for (const q of B.kiliclar) if (q.adim === B.adim && !q.kalir) q.yer.x = UZAK;
    if (v >= A.n) { if (B.adim + 1 >= D.dans.length) { B.hal = 'bitti'; for (const q of B.kiliclar) if (!q.kalir) this.kaldir(q); B.kiliclar = B.kiliclar.filter((q) => q.kalir); d.duyur('sandikBitti'); } else { B.adim++; this.adimaGec(B.bas + A.n); } }
  }
  /** Adımı başlatır. Kısa adımların kılıçları bir adım önceden sahneye çıkar. */
  private adimaGec(bas: number) {
    const B = this.sandik, D = this.s.sandik, n = B.adim; this.kilPayi = false; B.bas = bas; B.t = this.vurus - bas; this.d.duyur('dansAdimi'); if (!B.kiliclar.some((q) => q.adim === n)) this.cagir(n, bas); if (D.dans[n + 1]?.n === 2) this.cagir(n + 1, bas + D.dans[n].n);
  }
  private cagir(adim: number, bas: number) {
    const B = this.sandik, D = this.s.sandik, A: DansAdimi = D.dans[adim], vurus = bas + A.n - 1, dogus = this.vurus;
    const ekle = (yon: 1 | -1 | 0, x: number, y: number, en: number, kalir: boolean, gec = 0) => { const yer: Yer = { x: UZAK, y: 0, en, boy: yon ? 12 : D.alt - D.ust, tur: yon ? 'kart' : 'duvar' }; this.d.yerler.push(yer); B.kiliclar.push({ yon, x, y, en, kalir, e: 0, haber: 0, yer, adim, dogus, vurus: vurus + gec }); };
    for (const q of A.dik ?? []) { const [x, gec] = typeof q === 'number' ? [q, 0] : q; ekle(0, D.x + x, D.alt, K.en, false, gec); } for (const [yon, y, en, kalir] of A.yan ?? []) ekle(yon, yon > 0 ? D.x : D.x + D.en - en, D.alt - y, en, !!kalir);
  }
  private sandikVur(q: SandikKilic) {
    const { d } = this, { m } = d; this.d.duyur('kilicSaplandi');
    if (q.yon === 0) { if (this.degiyor(q.x, this.s.sandik.ust, q.y)) { this.batir(q.x); this.sandikVurdu = true; } else if (Math.abs(m.x - q.x) < 42 && Math.abs(m.vx) > 60 && !this.kilPayi) { this.kilPayi = true; d.duyur('kilPayi'); } q.yer.x = q.x - K.en / 2; q.yer.y = this.s.sandik.ust; return; }
    if (m.x + YARI > q.x && m.x - YARI < q.x + q.en && q.y > m.y - BOY + 3 && q.y < m.y - 5) { this.batir(NaN, q.yon); this.sandikVurdu = true; } q.yer.x = q.x; q.yer.y = q.y;
  }
  private kaldir(q: SandikKilic) { q.yer.x = UZAK; const i = this.d.yerler.indexOf(q.yer); if (i >= 0) this.d.yerler.splice(i, 1); }
  /** Kılıç değince o adım yeniden oynanır; saplı kalan basamaklar yerinde durur. */
  private geriAl() {
    const B = this.sandik, D = this.s.sandik; for (const q of B.kiliclar) if (q.adim >= B.adim) this.kaldir(q); B.kiliclar = B.kiliclar.filter((q) => q.adim < B.adim); this.adimaGec(Math.ceil(this.vurus + (D.dans[B.adim].n === 2 ? 1.6 : 1)));
  }
}
const uzak = ([a, b]: number[], x: number) => (x < a ? a - x : x > b ? x - b : 0);
