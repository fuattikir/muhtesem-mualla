import type { Aski, IsikSahnesi, Kayip, Nobetci, Sarkac, Yer } from './bolum';
import type { Dunya, Olay } from './dunya';
import { ADIM, BOY, EN, ISIK as K } from './olcu';

const UZAK = -1e6, YARI = EN / 2, yaklas = (v: number, h: number, a: number) => (v < h ? Math.min(h, v + a) : Math.max(h, v - a)), sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), yum = (u: number) => u * u * (3 - 2 * u);
/** x, y, yarıçap: bir ışık yuvarlağı. */
export type Isinti = readonly [number, number, number];
/** var: şu an basılabilir mi. kalan: ışık çekildikten sonra ne kadar daha durur. t: son belirişinden ya da kayboluşundan beri. */
export interface KayipDurum { k: Kayip; yer: Yer; var: boolean; kalan: number; t: number }
/** aydin: ışığın onu ne kadar uyandırdığı (0-1). */
export interface NobetciDurum { n: Nobetci; yer: Yer; uyanik: boolean; aydin: number; t: number; /** Son "dur" deyişinden beri. */ dur: number }

/** Sallanan lambanın t anındaki yeri. */
export function sarkacYeri(q: Sarkac, t: number) { const a = q.aci * Math.sin((t / q.sure) * Math.PI * 2); return { x: q.x + Math.sin(a) * q.ip, y: q.y + Math.cos(a) * q.ip, a }; }
/** Pervanelerin yolunun x'teki yüksekliği; noktaların arası yumuşaktır. */
export function yolda(yol: [number, number][], x: number) { const i = yol.findIndex(([a]) => a > x); if (i < 0) return yol.at(-1)![1]; if (!i) return yol[0][1]; const [a, b] = yol[i - 1], [c, d] = yol[i]; return b + (d - b) * yum((x - a) / (c - a)); }
const uzaklik = (k: Kayip, x: number, y: number) => Math.hypot(Math.max(k.x - x, 0, x - k.x - k.en), Math.max(k.y - y, 0, y - k.y - 24));

/**
 * Büyük Kayboluş. Tek kural: ışık nereye değerse, kaybolan oraya geri gelir. Işık şapkadadır; şapka nereye giderse
 * ışık da oraya gider. Basamak da ışıkla gelir, yolu kesen nöbetçi de ışıkla uyanır.
 */
export class Isik {
  readonly kayiplar: KayipDurum[]; readonly nobetciler: NobetciDurum[];
  /** Şapkanın ışığı: yarıçapı usulca açılıp kısılır. */
  sapka = { x: 0, y: 0, r: K.basta as number }; kaynaklar: Isinti[] = [];
  /** Şapkanın asılı durduğu ve gittiği askı. */
  askida = -1; private hedefAski = -1;
  /** Nöbetçinin öbür yanında kalan şapkayı Paşa getirir. */
  getiren?: { t: number; x: number; y: number };
  pervane = { hal: 'bekler' as 'bekler' | 'kapar' | 'tasir' | 'dagildi' | 'bitti', t: 0, x: 0, x0: 0, y0: 0 };
  /** geri: Karo Kızı, Paşa; kaldirma: Paşa'nın şapkayı büyük lambaya götürüşü (0-1). */
  son = { evre: 'bekler' as 'bekler' | 'tanisma' | 'karanlik' | 'aydinlik', t: 0, geri: [false, false], kaldirma: -1, x: 0, y: 0 }; private gorustu = false; private ister = false;
  /** Karanlıkta şapkasını atmadan geçen süre: ışık bununla kapanır. */
  daral = 0;
  get kapanan() { return this.karanlik ? sinirla((this.daral - K.daralBekle) / K.daralSure, 0, 1) : 0; }
  /** Son belirip kaybolan eşya: sesi ve pırıltısı orada çıkar. */
  sonuncu = 0;

  constructor(private d: Dunya, readonly s: IsikSahnesi) {
    const yer = (tur: Yer['tur'], en: number, boy: number): Yer => { const y: Yer = { x: UZAK, y: 0, en, boy, tur }; d.yerler.push(y); return y; };
    this.kayiplar = s.kayiplar.map((k) => { const y = yer('kart', k.en, 12); y.y = k.y; return { k, yer: y, var: false, kalan: 0, t: 9 }; });
    this.nobetciler = s.nobetciler.map((n) => { const y = yer('duvar', K.nobetYari * 2, K.nobetBoy); y.y = n.y - K.nobetBoy; return { n, yer: y, uyanik: false, aydin: 0, t: 9, dur: 9 }; });
  }
  sifirla() {
    this.daral = 0; const { d, s } = this, x = d.b.bayraklar[d.bayrak].x, dipte = x > s.dip.x - 120; this.birak(); this.sapka.r = K.basta; for (const q of this.nobetciler) { q.uyanik = false; q.aydin = 0; q.t = q.dur = 9; q.yer.x = UZAK; }
    this.pervane = { hal: x > s.pervane.yol.at(-1)![0] - 200 ? 'bitti' : 'bekler', t: 0, x: 0, x0: 0, y0: 0 }; this.son = { ...this.son, evre: dipte && this.gorustu ? 'karanlik' : 'bekler', t: 9, kaldirma: -1 }; if (!this.gorustu) this.son.geri = [false, false];
    this.isikla(); for (const q of this.kayiplar) { q.var = this.aydinlik(q); q.kalan = q.var ? K.kal : 0; q.t = 9; q.yer.x = q.var ? q.k.x : UZAK; }
  }
  /** Bitişe giderken ve şapka taşınırken düğmeye basılmaz. */
  get mesgul() { return !!this.getiren || this.kilitli; }
  get kilitli() { return this.son.evre === 'tanisma'; }
  /** Karşılaşma daha önce görüldü: kısa geçer. */
  get kisa() { return this.gorustu; }
  get karanlik() { return this.son.evre === 'karanlik'; }
  get kosuda() { return this.pervane.hal === 'tasir' || this.pervane.hal === 'dagildi' || this.pervane.hal === 'kapar'; }
  private duyur(o: Olay, x: number) { if (Math.abs(x - this.d.m.x) < 460) this.d.duyur(o); }

  /** Hareketten önce. */
  ilerle() {
    const { d } = this, { m, s } = d; if (s.durum === 'basta') { this.askida = this.hedefAski = -1; this.getiren = undefined; }
    this.pervaneIlerle(); this.isikla();
    this.kayiplar.forEach((q, i) => {
      q.t += ADIM; if (this.aydinlik(q)) { q.kalan = K.kal; if (!q.var) { q.var = true; q.t = 0; q.yer.x = q.k.x; this.sonuncu = i; if (q.k.ad !== 'dip') this.duyur('esyaGeldi', q.k.x + q.k.en / 2); } }
      else if (q.var && (q.kalan -= ADIM) <= 0) { q.var = false; q.t = 0; q.yer.x = UZAK; this.sonuncu = i; if (q.k.ad !== 'dip') this.duyur('esyaGitti', q.k.x + q.k.en / 2); }
    });
    for (const q of this.nobetciler) {
      q.t += ADIM; q.dur += ADIM; if (q.uyanik && q.dur > 0.8 && m.yerde && Math.abs(m.y - q.n.y) < 8 && Math.abs(Math.abs(m.x - q.n.x) - K.nobetYari - YARI) < 0.8) { const yon = m.x < q.n.x ? -1 : 1; if (m.yon === -yon) { q.dur = 0; m.x += yon; m.vx = yon * 210; this.duyur('nobetciDur', q.n.x); } }
      const isik = this.kaynaklar.some(([x, y, r]) => Math.hypot(x - q.n.x, y - q.n.y + 62) < r + K.nobetPay); q.aydin = isik ? Math.min(1, q.aydin + ADIM / K.uyanma) : Math.max(0, q.aydin - ADIM / K.dalma);
      if (!q.uyanik && q.aydin >= 1) { q.uyanik = true; q.t = 0; q.yer.x = q.n.x - K.nobetYari; this.duyur('nobetciUyandi', q.n.x); if (Math.abs(m.x - q.n.x) < K.nobetYari + YARI && m.y > q.n.y - K.nobetBoy && m.y - BOY < q.n.y) this.it(q.n.x); }
      else if (q.uyanik && q.aydin <= 0) { q.uyanik = false; q.t = 0; q.yer.x = UZAK; this.duyur('nobetciUyudu', q.n.x); }
    }
    // Mualla nöbetçiyi geçti, şapkası öbür yanda kaldı
    if (s.durum === 'yerde' && m.yerde && this.nobetciler.some(({ n }) => s.x < n.x - 20 && m.x > n.x + K.nobetYari + 30 && Math.abs(m.y - n.y) < 90)) { this.getiren = { t: 0, x: s.x, y: s.y }; this.askida = -1; s.durum = 'ucuyor'; d.duyur('pasaAldi'); }
    this.sonIlerle();
  }
  /** Uyanan nöbetçi, altındakini geldiği yana nazikçe iter. */
  private it(x: number) { const { d } = this, { m } = d, yon = m.x < x ? -1 : 1; m.x = x + yon * (K.nobetYari + YARI + 1); d.havalandir(); m.vx = yon * 230; m.vy = -220; d.duyur('nobetciItti'); }

  // --- Işık ---

  private isikla() {
    const { m, s, b, bayrak, t } = this.d, S = this.sapka, D = this.s.dip, yerde = s.durum === 'yerde'; const hedef = s.durum === 'basta' ? K.basta + (K.daralEn - K.basta) * this.kapanan : yerde ? K.yerde : s.durum === 'pervanede' ? K.pervane : K.ucan;
    S.r = yaklas(S.r, hedef, 460 * ADIM); if (s.durum === 'basta') { S.x = m.x; S.y = m.y - 46; } else { S.x = s.x; S.y = s.y - 14; }
    this.kaynaklar = [[S.x, S.y, S.r], ...b.bayraklar.slice(1, bayrak + 1).map((q): Isinti => [q.x, q.y - 44, K.lamba]), ...this.s.sarkaclar.map((q): Isinti => { const y = sarkacYeri(q, t); return [y.x, y.y, q.r]; })];
    if (this.karanlik) this.son.geri.forEach((g, i) => { if (g) this.kaynaklar.push([D.hedefler[i].x, D.hedefler[i].y - 40, K.es]); });
  }
  private aydinlik(q: KayipDurum) { if (q.k.sahne && !this.karanlik) return true; if (q.k.kopuk) return false; const pay = q.var ? K.pay : 0; return this.kaynaklar.some(([x, y, r]) => uzaklik(q.k, x, y) < r + pay); }

  // --- Şapka ---

  /** Atılan şapka öndeki askıya nişan alır. */
  nisan() {
    const { m } = this.d; this.askida = this.hedefAski = -1; let en = 1e9;
    this.s.askilar.forEach((a: Aski, i) => { const dx = (a.x - m.x) * m.yon; if (dx > 24 && dx < K.menzil && Math.abs(a.y + 80 - m.y) < 150 && dx < en) { en = dx; this.hedefAski = i; } });
  }
  sapkaIlerle(): boolean {
    const { d } = this, { m, s } = d; if (s.durum === 'pervanede') return true;
    if (this.getiren) { const G = this.getiren; G.t += ADIM / K.getir; const u = yum(sinirla(G.t, 0, 1)); s.x = G.x + (m.x - G.x) * u; s.y = G.y + (m.y - 58 - G.y) * u - 74 * Math.sin(Math.PI * u); if (G.t >= 1) { this.getiren = undefined; d.sapkaDon(); } return true; }
    if (this.askida >= 0) { const a = this.s.askilar[this.askida]; s.x = a.x; s.y = a.y; s.vx = s.vy = 0; return true; }
    if (s.durum !== 'ucuyor' || this.hedefAski < 0) return false;
    const a = this.s.askilar[this.hedefAski], dx = a.x - s.x, dy = a.y - s.y, l = Math.hypot(dx, dy); if (l < 13) { Object.assign(s, { durum: 'yerde', x: a.x, y: a.y, vx: 0, vy: 0, sure: 0 }); this.askida = this.hedefAski; this.hedefAski = -1; d.duyur('askiyaTakildi'); return true; }
    s.vx = (dx / l) * K.atis; s.vy = (dy / l) * K.atis - 0.34 * K.atis * Math.min(1, l / 240); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 1.6) d.sapkaDon(); return true;
  }
  birak() { this.askida = this.hedefAski = -1; this.getiren = undefined; this.ister = false; }
  /** Paşa şapkayı lambaya çıkarırken basan, varır varmaz çıkar. */
  bekle() { if (this.son.kaldirma < 0 || this.son.kaldirma >= 1 || !this.karanlik) return false; this.ister = true; return true; }

  // --- Pervaneler: ışığa gelip şapkayı kaparlar ---

  private pervaneIlerle() {
    const P = this.pervane, { yol, kap } = this.s.pervane, { d } = this, { m, s } = d, son = yol.at(-1)![0]; if (P.hal === 'bitti') return; P.t += ADIM;
    if (P.hal === 'bekler') { if (m.x > kap && m.yerde && s.durum === 'basta') { P.hal = 'kapar'; P.t = 0; d.duyur('pervaneGeldi'); } return; }
    if (P.hal === 'dagildi') { if (m.x > son - 280) P.hal = 'bitti'; else if (P.t > K.pDagil && s.durum === 'basta') { P.hal = 'kapar'; P.t = 0; } return; }
    if (P.hal === 'kapar') { if (P.t < K.pKap) return; const { x, y } = s.durum === 'basta' ? { x: m.x, y: m.y - 62 } : s; Object.assign(P, { hal: 'tasir', t: 0, x, x0: x, y0: y }); this.birak(); s.durum = 'pervanede'; s.sure = 0; d.duyur('pervaneKapti'); }
    if (s.durum !== 'pervanede') { P.hal = 'dagildi'; P.t = 0; d.duyur('pervaneDagildi'); return; }
    // Mualla'nın bir adım önünde uçarlar; geride kalanı beklemezler, öne geçenden hızlanırlar
    P.x += sinirla(K.pHiz + (m.x + K.pOnde - P.x) * 1.7, K.pEnAz, K.pEnCok) * ADIM; const u = yum(sinirla(P.t / 0.55, 0, 1)); s.x = P.x; s.y = P.y0 + (yolda(yol, P.x) - P.y0) * u + 7 * Math.sin(P.t * 5.2); s.vx = s.vy = 0;
    if (P.x >= son) { P.hal = 'bitti'; d.duyur('pervaneBirakti'); d.sapkaDon(); }
  }

  // --- Dip: her şey kaybolur, Mualla birer birer geri getirir ---

  private sonIlerle() {
    const S = this.son, D = this.s.dip, { d } = this, { m, s } = d; S.t += ADIM;
    if (S.evre === 'bekler') { if (m.x > D.x + D.giris && m.yerde) { S.evre = 'tanisma'; S.t = 0; d.sapkaDon(false); d.duyur('tanisma'); } return; }
    if (S.evre === 'tanisma') { if (S.t >= (this.gorustu ? K.tanismaKisa : K.tanisma)) { S.evre = 'karanlik'; S.t = 0; this.gorustu = true; d.duyur('buyukKaybolus'); } return; }
    if (S.evre === 'aydinlik') { if (m.yerde && S.t > 0.35) d.bitir(); return; }
    this.daral = s.durum === 'basta' ? this.daral + ADIM : 0;
    if (S.kaldirma < 0) { if (S.geri[0] && S.geri[1] && s.durum === 'ucuyor' && s.sure > 0.14) { S.kaldirma = 0; S.x = s.x; S.y = s.y; this.birak(); s.durum = 'pervanede'; d.duyur('pasaKaldirdi'); } return; }
    if (s.durum !== 'pervanede') { S.kaldirma = -1; return; }
    const once = S.kaldirma; S.kaldirma = Math.min(1, once + ADIM / K.kaldir); const u = yum(S.kaldirma); s.x = S.x + (D.lamba.x - S.x) * u; s.y = S.y + (D.lamba.y - S.y) * u - 30 * Math.sin(Math.PI * u); if (once < 1 && S.kaldirma >= 1) { d.duyur('lambayaVardi'); if (this.ister) { this.ister = false; d.sapkadanCik(); } }
  }
  /** Mualla şapkadan çıktı: yanındaki kayıp da onunla çıkar. */
  cikti() {
    const S = this.son, D = this.s.dip, { d } = this, { m } = d; if (!this.karanlik) return;
    if (S.kaldirma >= 1) { S.evre = 'aydinlik'; S.t = 0; d.duyur('isikGeldi'); return; }
    D.hedefler.forEach((h, i) => { if (!S.geri[i] && Math.abs(m.x - h.x) < K.geriPay && Math.abs(m.y - h.y) < 42) { S.geri[i] = true; d.duyur('geriGetirdi'); } });
  }
}
