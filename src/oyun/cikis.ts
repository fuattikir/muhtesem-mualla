import type { CikisSahnesi, Yer } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, BOY, CIKIS as K, EN, G } from './olcu';

const UZAK = -1e6, YARI = EN / 2, { max, min, abs, sin, PI, hypot, sqrt, floor } = Math;
const sinirla = (v: number, a: number, b: number) => max(a, min(b, v)), yaklas = (v: number, h: number, a: number) => (v < h ? min(h, v + a) : max(h, v - a)), yum = (u: number) => u * u * (3 - 2 * u);
/** h yüksekliğe çıkaran fırlayış hızı. */
const firla = (h: number) => sqrt(2 * G * h);
/** Şapkayı havada tutan: avuç, deniz (şapka yüzer, vapur gelir), Paşa, zincirdeki bir dost ya da en tepedeki ışık. */
export type Tutan = 'avuc' | 'deniz' | 'pasa' | 'zincir' | 'isik';
export interface KartDurumu { yer: Yer; t: number; duser: number }

/**
 * Şapkadan yukarı. On iki bölüm boyunca boşluğa atılan şapka kaybolurdu; bu kez kumpanyadan biri tutar.
 * Şapkanın içi arkalarından sökülür. Boşluğa düşeni de Eldiven tutup yerine koyar: tek tehlike söküktür.
 */
export class Cikis {
  /** Şapkayı şu an tutan. */
  tutan?: Tutan; tutmaT = 0;
  /** Eldiven'in avcu. gelir: şapkanın altına yetişir; tutar: bekler; atar: Mualla'yı fırlattı. */
  avuc = { hal: 'yok' as 'yok' | 'gelir' | 'tutar' | 'atar', no: 0, x: 0, y: 0, x0: 0, t: 0 };
  kapilar: { yer: Yer; acik: boolean; /** Kapanmasına ya da açılmasına kalan süre. */ kalan: number }[];
  gemi = { hal: 'dipte' as 'dipte' | 'cikar', t: 0, x0: 0, x: 0, y: 0, yuk: false, bekle: 1.4, tur: 0 };
  yaylilar: { yer: Yer; t: number }[];
  tram: { hal: 'bekler' | 'gider' | 'durdu'; t: number; u: number; yer: Yer; toplar: { x: number; gecti: boolean }[] }; binek = false; sersem = 0; private dokunulmaz = 0;
  kartlar: KartDurumu[]; private kartNo = 0;
  ucus = { hal: 'bekler' as 'bekler' | 'ucar' | 'bitti', t: 0, sersem: 0, carpma: 0 };
  /** Zincirde şapkayı tutan; kart: Karo Kızı'nın serdiği basamak. */
  zincir = { no: -1, hedef: -1, kart: undefined as Yer | undefined, t: 9, kartT: 9 };
  son = { hal: 'yok' as 'yok' | 'toplanir' | 'hazir' | 'isikta' | 'cikti', t: 0 }; private gordu = false;
  sokuk = { hal: 'yok' as 'yok' | 'gelir' | 'bitti', s: 0, v: 0, bekle: 0 };
  kurtar?: { t: number; x0: number; y0: number; yer: Yer; pay: number };
  /** Yırtılan kâğıt çemberler. */
  cemberler: boolean[]; sonCember = 0;
  /** Mualla'nın yol üzerindeki yeri. */
  yolda = 0; /** En son bastığı yerin yol üzerindeki yeri: sökük buna göre yetişir, havadakini cezalandırmaz. */ private durak = 0; private boylar: number[] = [0]; private sonYer?: Yer; private sonPay = 0; private hedef?: { x: number; y: number; tut: Tutan };

  constructor(private d: Dunya, readonly s: CikisSahnesi) {
    const yer = (x: number, y: number, en: number, boy: number, tur: Yer['tur']): Yer => { const q: Yer = { x, y, en, boy, tur }; d.yerler.push(q); return q; };
    for (let i = 1; i < s.omurga.length; i++) this.boylar.push(this.boylar[i - 1] + hypot(s.omurga[i][0] - s.omurga[i - 1][0], s.omurga[i][1] - s.omurga[i - 1][1]));
    this.kapilar = s.kapilar.map((k) => ({ yer: yer(k.x, k.y, k.x2 - k.x, 16, 'duvar'), acik: false, kalan: 0 }));
    this.yaylilar = s.yaylilar.map(([x, y]) => ({ yer: yer(x, y, K.yayEn, 12, 'kart'), t: 9 }));
    this.tram = { hal: 'bekler', t: 0, u: 0, yer: yer(s.tramvay.x, s.tramvay.y, s.tramvay.en, 12, 'kart'), toplar: s.tramvay.toplar.map(() => ({ x: UZAK, gecti: false })) };
    this.kartlar = Array.from({ length: K.kartSayisi }, () => ({ yer: yer(UZAK, 0, K.kartEn, 12, 'kart'), t: 0, duser: 0 }));
    this.zincir.kart = yer(UZAK, 0, K.kartEn, 12, 'kart'); const A = s.zincir.avuc; yer(A.x, A.y, A.en, 12, 'kart'); this.cemberler = s.cemberler.map(() => false);
  }
  sifirla() {
    const { d, s } = this, x = d.b.bayraklar[d.bayrak].x; this.birak(); this.kurtar = undefined; this.avuc.hal = 'yok'; this.sersem = this.dokunulmaz = 0; this.binek = false; this.sonYer = undefined;
    this.gemi = { hal: 'dipte', t: 0, x0: 0, x: 0, y: s.deniz.ust + 90, yuk: false, bekle: 1, tur: 0 }; const T = this.tram, gecti = x > s.tramvay.x + s.tramvay.en; Object.assign(T, { hal: gecti ? 'durdu' : 'bekler', t: 0, u: gecti ? 1 : 0 }); T.yer.x = s.tramvay.x + (gecti ? s.tramvay.dx : 0); T.yer.y = s.tramvay.y + (gecti ? s.tramvay.dy : 0); for (const q of T.toplar) { q.x = UZAK; q.gecti = false; }
    for (const q of this.kartlar) q.yer.x = UZAK; this.ucus = { hal: x > s.ucus.x2 ? 'bitti' : 'bekler', t: 0, sersem: 0, carpma: 0 }; this.zincir.kart!.x = UZAK; Object.assign(this.zincir, { no: -1, hedef: -1, t: 9, kartT: 9 }); this.son = { hal: 'yok', t: 0 };
    this.cemberler = s.cemberler.map((c) => c.x < x - 40); this.yolda = this.durak = this.yer(d.m.x, d.m.y);
    this.sokuk = x >= s.sokulme ? { hal: 'gelir', s: this.yolda - K.sokukGeri, v: 0, bekle: K.sokukBekle } : { hal: 'yok', s: 0, v: 0, bekle: 0 };
  }

  // --- Yol ---

  /** (x, y)'nin yolun başından uzaklığı: en yakın parçaya izdüşümü. */
  yer(x: number, y: number) {
    const O = this.s.omurga; let en = 1e9, s = 0; for (let i = 1; i < O.length; i++) { const [a, b] = O[i - 1], [c, e] = O[i], dx = c - a, dy = e - b, l2 = dx * dx + dy * dy, u = sinirla(((x - a) * dx + (y - b) * dy) / l2, 0, 1), q = hypot(a + dx * u - x, b + dy * u - y); if (q < en - 0.01) { en = q; s = this.boylar[i - 1] + (this.boylar[i] - this.boylar[i - 1]) * u; } } return s;
  }
  /** Zincirdeki dostun o anki yeri. */
  dostYeri(i: number) { const q = this.s.zincir.tutanlar[i], f = q.sal ? sin((this.d.t * 2 * PI) / q.sal[2]) : 0; return { x: q.x + (q.sal?.[0] ?? 0) * f, y: q.y + (q.sal?.[1] ?? 0) * (q.sal && q.sal[0] ? sin((this.d.t * 4 * PI) / q.sal[2]) : f) }; }
  /** Yolun s uzaklığındaki noktası ve yönü (radyan; sağa 0, yukarı -90 derece). */
  nokta(s: number) { const O = this.s.omurga, B = this.boylar; let i = 1; while (i < O.length - 1 && B[i] < s) i++; const [a, b] = O[i - 1], [c, e] = O[i], u = (s - B[i - 1]) / (B[i] - B[i - 1]); return { x: a + (c - a) * u, y: b + (e - b) * u, a: Math.atan2(e - b, c - a) }; }
  get boy() { return this.boylar.at(-1)!; }
  private taban(x: number) { const T = this.s.taban, son = this.sonYer; /* zincirde boşluk uzundur: ıskalayan, bastığı yerin az altında tutulur */ if (x > this.s.zincir.x && son && son.x > UZAK / 2 && son.y < this.s.zincir.tutanlar[0].y + 400) return son.y + 170; if (x > this.tram.yer.x - 40 && x < this.tram.yer.x + this.tram.yer.en + 40) return this.tram.yer.y + 170; let y = T[0][1]; for (const [a, b] of T) if (x >= a) y = b; return y; }

  /** Kumanda Mualla'da değil: kurtarılıyor, Paşa'nın sırtında ya da tepede hazırlanıyor. */
  get mesgul() { return !!this.kurtar || this.ucus.hal === 'ucar' || this.son.hal === 'toplanir'; }
  /** Son sahne daha önce görüldü: kısa geçer. */
  get kisa() { return this.gordu; }

  /** Hareketten önce. */
  ilerle() {
    const { d, s } = this, { m } = d; this.sersem -= ADIM; this.dokunulmaz -= ADIM; this.zincir.t += ADIM; this.zincir.kartT += ADIM; if (this.tutan) this.tutmaT += ADIM;
    this.kapiIlerle(); this.gemiIlerle(); this.tramIlerle(); this.avucIlerle(); this.kartIlerle(); this.sonIlerle();
    for (const q of this.yaylilar) { q.t += ADIM; if (m.yerde && d.tasiyan === q.yer) { q.t = 0; d.havalandir(); m.vy = -firla(K.yayBoy); m.vx = K.yayX; m.yon = 1; d.duyur('kasaFirlatti'); } }
    if (m.yerde && d.tasiyan && !this.kurtar && d.tasiyan.x > UZAK / 2) { this.sonYer = d.tasiyan; this.sonPay = m.x - d.tasiyan.x; if (d.tasiyan !== this.tram.yer) this.binek = false; }
    s.cemberler.forEach((c, i) => { if (!this.cemberler[i] && (hypot(m.x - c.x, m.y - BOY / 2 - c.y) < K.cember || m.x > c.x + 150)) { this.cemberler[i] = true; this.sonCember = i; d.duyur('cemberYirtildi'); } });
    if (!this.kurtar && this.ucus.hal !== 'ucar' && !d.halka.el && !m.yerde && m.y > this.taban(m.x)) this.dusen();
    this.sokukIlerle();
  }

  // --- Kumanda başkasındayken ---

  sur(g: Girdi) {
    const { d } = this, { m } = d; m.yerde = false; m.atis += 0;
    if (this.son.hal === 'toplanir') { m.yerde = true; m.vx = 0; return; }
    if (this.kurtar) {
      const Q = this.kurtar; Q.t += ADIM; const hx = Q.yer.x + Q.pay, hy = Q.yer.y, [a, b, c] = K.kurtar; m.vx = 0;
      if (Q.t < a) { m.y = Q.y0 + 46 * (Q.t / a); return; } if (Q.t < b) { m.y = Q.y0 + 46 + 16 * sin((PI * (Q.t - a)) / (b - a)); if (Q.t + ADIM >= b) d.duyur('avucAtti'); return; }
      const u = min(1, (Q.t - b) / c), y1 = Q.y0 + 46, yk = max(70, y1 - hy > 0 ? 70 : 150); m.x = Q.x0 + (hx - Q.x0) * yum(u); m.y = y1 + (hy - y1) * u - yk * 4 * u * (1 - u); m.vy = ((hy - y1) - yk * 4 * (1 - 2 * u)) / c; m.yon = hx < Q.x0 - 4 ? -1 : 1;
      if (u >= 1) { this.kurtar = undefined; Object.assign(m, { x: hx, y: hy - 3, vx: 0, vy: 80, yon: 1 }); d.havalandir(); }
      return;
    }
    // Paşa'nın sırtında yukarı: yön tuşları sağa sola, zıpla hızlandırır
    const U = this.ucus, S = this.s.ucus, yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0); U.t += ADIM; U.sersem -= ADIM; if (yon) m.yon = yon; const sonra = m.y < S.ust + 430, orta = S.x2 - 70;
    m.vx = yaklas(m.vx, sonra ? sinirla((orta - m.x) * 3, -K.ucusYan, K.ucusYan) : yon * K.ucusYan, (yon || sonra ? 1500 : 900) * ADIM); m.vy = yaklas(m.vy, U.sersem > 0 ? -40 : g.zipla ? -K.ucusHizli : -K.ucusHiz, 1100 * ADIM);
    m.x = sinirla(m.x + m.vx * ADIM, S.x + 26, S.x2 - 26); m.y += m.vy * ADIM;
    if (U.sersem < -0.5) for (const [x, y] of S.kafesler) if (hypot(m.x - x, (m.y - 26 - y) * 0.86) < K.kafes) { U.sersem = 0.42; U.carpma++; m.vx = (m.x < x ? -1 : 1) * 300; m.vy = 60; d.duyur('carpti'); break; }
    if (m.y <= S.ust) { U.hal = 'bitti'; d.havalandir(); m.vx = 290; m.vy = -firla(70); m.yon = 1; d.duyur('atladi'); }
  }
  /** Boşluğa düşeni Eldiven tutar, bastığı son yere usulca geri atar. */
  private dusen() {
    const { d } = this, { m } = d; let q = this.sonYer; if (!q || q.x < UZAK / 2) { const b = d.b.bayraklar[d.bayrak]; q = d.yerler.find((y) => y.tur === 'zemin' && b.x >= y.x && b.x <= y.x + y.en && abs(y.y - b.y) < 4)!; this.sonPay = b.x - q.x; }
    d.halka.dusur(); d.sapkaDon(false); this.avuc.hal = 'yok'; this.kurtar = { t: 0, x0: m.x, y0: m.y, yer: q, pay: sinirla(this.sonPay, 26, q.en - 26) }; Object.assign(m, { vx: 0, vy: 0, yerde: false }); d.duyur('avucKurtardi');
  }

  // --- Şapka ---

  /** Atılan şapka bir dosta gidiyorsa ona nişan alır. */
  nisan() {
    const { m } = this.d, { s } = this, Z = s.zincir; this.hedef = undefined; this.zincir.hedef = -1;
    if (this.son.hal === 'hazir') { this.hedef = { ...Z.isik, tut: 'isik' }; return; }
    if (this.ucus.hal === 'bekler' && abs(m.y - s.ucus.pasa[1] - 90) < 190 && s.ucus.pasa[0] - m.x < 380 && s.ucus.pasa[0] > m.x) { this.hedef = { x: s.ucus.pasa[0], y: s.ucus.pasa[1], tut: 'pasa' }; return; }
    if (m.x > Z.x) { const sirada = this.zincir.t < 3 ? this.zincir.no + 1 : -1, i = Z.tutanlar.findIndex((_, k) => { const q = this.dostYeri(k); return k === sirada ? q.y < m.y + 70 && q.y > m.y - 370 : q.y < m.y - 46 && q.y > m.y - 330; }); if (i >= 0) { this.zincir.hedef = i; this.hedef = { ...this.dostYeri(i), tut: 'zincir' }; } else if (m.y < Z.avuc.y + 260 && m.y > Z.avuc.y + 20) this.hedef = { x: Z.avuc.x + 78, y: Z.avuc.y - 4, tut: 'avuc' }; return; }
    const no = s.avuclar.findIndex((a) => m.x > a.x - 330 && m.x < a.x2 && m.y < a.y + 20 && m.y > a.y - 140); if (no >= 0 && m.yon > 0) { const a = s.avuclar[no]; Object.assign(this.avuc, { hal: 'gelir', no, t: 0, x: sinirla(m.x + 240, a.x, a.x2), y: a.y + K.avucBekler }); this.d.duyur('avucGeldi'); }
  }
  private tut(k: Tutan) { const { d } = this; this.tutan = k; this.tutmaT = 0; this.hedef = undefined; Object.assign(d.s, { durum: 'tutuldu', vx: 0, vy: 0, sure: 0 }); d.sapkaTasiyan = undefined; }
  sapkaIlerle(): boolean {
    const { d, s: S } = this, { s } = d;
    if (s.durum === 'tutuldu') {
      if (this.tutan === 'avuc') { s.x = this.avuc.x; s.y = this.avuc.y; } else if (this.tutan === 'deniz') { const Q = this.gemi; if (Q.yuk) { s.x = Q.x; s.y = Q.y; } else s.y = S.deniz.ust + 2 + 3 * sin(d.t * 4); }
      else if (this.tutan === 'zincir') Object.assign(s, this.dostYeri(this.zincir.no)); else if (this.tutan === 'pasa') { s.x = S.ucus.pasa[0]; s.y = S.ucus.pasa[1] + 5 * sin(this.tutmaT * 5); }
      if (this.tutmaT > K.tutar && this.tutan !== 'isik') d.sapkaDon(); return true;
    }
    if (s.durum !== 'ucuyor') return false;
    if (this.hedef) { // dosta doğru düz uçar
      const h = this.hedef; if (h.tut === 'zincir') Object.assign(h, this.dostYeri(this.zincir.hedef)); const dx = h.x - s.x, dy = h.y - s.y, l = hypot(dx, dy); if (l < 15) {
        s.x = h.x; s.y = h.y; if (h.tut === 'avuc') { this.hedef = undefined; s.vx = 0; s.vy = 60; return false; } this.tut(h.tut);
        if (h.tut === 'zincir') { this.zincir.no = this.zincir.hedef; this.zincir.t = 0; const q = S.zincir.tutanlar[this.zincir.no]; if (q.kim === 'kiz' && this.zincir.kart!.x < UZAK / 2) { this.zincir.kart!.x = q.x - K.kartEn / 2; this.zincir.kart!.y = q.y; this.zincir.kartT = 0; d.duyur('kartGeldi'); } d.duyur('dostTuttu'); }
        else if (h.tut === 'pasa') d.duyur('pasaKapti'); else { this.son.hal = 'isikta'; this.son.t = 0; d.duyur('isigaVardi'); } return true;
      }
      const hiz = h.tut === 'isik' ? K.atisIsik : K.atis; s.vx = (dx / l) * hiz; s.vy = (dy / l) * hiz - 0.3 * hiz * min(1, l / 260); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 2) d.sapkaDon(); return true;
    }
    // Avuç: şapka boşluğa düşerken altına yetişir
    const A = this.avuc; if (A.hal === 'gelir') { const a = S.avuclar[A.no]; if (s.x > a.x2 + 60 || s.vx < 0) { A.hal = 'atar'; A.t = 1; } else if (s.vy > 0 && s.y >= a.y - 4 && s.x > a.x - 20) { A.x = A.x0 = sinirla(s.x, a.x, a.x2); A.y = a.y; A.hal = 'tutar'; A.t = 0; this.tut('avuc'); d.duyur('avucTuttu'); return true; } }
    const D = S.deniz, Q = this.gemi; if (s.x > D.x && s.x < D.x2) { if (Q.hal === 'cikar' && !Q.yuk && Q.y < D.ust && hypot(s.x - Q.x, s.y - Q.y) < 62) { Q.yuk = true; this.tut('deniz'); d.duyur('vapurAldi'); return true; } if (s.vy > 0 && s.y >= D.ust) { this.tut('deniz'); s.x = sinirla(s.x, D.x + 60, D.x2 - 60); Q.bekle = min(Q.bekle, 0.28); Q.tur = 0; d.duyur('sapkaYuzdu'); return true; } }
    const C = S.kartlar; if (s.vy > 70 && s.x > C.x && s.x < C.x2 && s.y < C.y && s.y > C.ust && !this.kartlar.some((q) => q.yer.x > UZAK / 2 && abs(q.yer.x + K.kartEn / 2 - s.x) < K.kartEn * 0.8 && abs(q.yer.y - s.y) < 30)) this.kartKoy(s.x, s.y + 6);
    return false;
  }
  birak() { if (this.tutan === 'avuc' && this.avuc.hal === 'tutar') { this.avuc.hal = 'atar'; this.avuc.t = 1; } else if (this.avuc.hal === 'gelir') { this.avuc.hal = 'atar'; this.avuc.t = 1; } this.tutan = undefined; this.hedef = undefined; this.gemi.yuk = false; }
  /** Şapka düğmesi: Paşa'dayken sırtına biner. */
  bas(): boolean {
    const { m, s } = this.d; if (this.mesgul || this.son.hal === 'cikti') return true; if (this.tutan !== 'pasa' || s.durum !== 'tutuldu') return false;
    this.birak(); s.durum = 'basta'; this.ucus.hal = 'ucar'; this.ucus.t = 0; Object.assign(m, { x: this.s.ucus.pasa[0], y: this.s.ucus.pasa[1] + 14, vx: 0, vy: -120, yerde: false, cikis: 0 }); this.d.duyur('cik'); this.d.duyur('bindi'); return true;
  }
  /** Mualla şapkadan çıktı: tutan dost onu yukarı atar. */
  cikti() {
    const { d } = this, { m } = d, k = this.tutan; this.tutan = undefined; if (!k) return;
    if (k === 'avuc') { const a = this.s.avuclar[this.avuc.no]; m.vy = -firla(a.guc); m.vx = K.avucX; m.yon = 1; Object.assign(this.avuc, { hal: 'atar', t: 0 }); d.duyur('avucAtti'); }
    else if (k === 'deniz') { const Q = this.gemi, u = Q.t / K.gemiSure; m.vy = -firla(Q.yuk && u < 0.62 ? K.gemiAt : 80); m.vx = K.gemiX; m.yon = 1; Q.yuk = false; d.duyur('vapurAtti'); }
    else if (k === 'zincir') { m.vy = -firla(K.zincirAt); m.vx = 0; this.zincir.t = 0; d.sudaYenile(); d.duyur('dostAtti'); }
    else { this.son.hal = 'cikti'; this.son.t = 0; m.vy = 0; d.bitir(); }
  }

  // --- Dostlar ---

  private avucIlerle() {
    const A = this.avuc, { s } = this.d, a = this.s.avuclar[A.no]; if (A.hal === 'yok') return; A.t += ADIM;
    if (A.hal === 'gelir') { const inis = s.durum === 'ucuyor' ? s.x + s.vx * max(0, (a.y - s.y) / 500) : A.x; A.x = yaklas(A.x, sinirla(inis, a.x, a.x2), 520 * ADIM); A.y = yaklas(A.y, a.y, 460 * ADIM); if (A.t > 3) A.hal = 'yok'; }
    else if (A.hal === 'tutar') { A.x = sinirla(A.x0 + (a.at - A.x0) * yum(min(1, A.t / 0.7)) + (a.salin ?? 0) * sin((A.t * 2 * PI) / K.salinim), a.x, a.x2); A.y = a.y; }
    else if (A.t > 1.5) A.hal = 'yok';
  }
  /** Kapının t anındaki hali; kılıçlar kapanmadan önce titrer. */
  private kapiIlerle() { this.s.kapilar.forEach((k, i) => { const q = this.kapilar[i], T = k.acik + k.kapali, p = (this.d.t + (k.faz ?? 0)) % T, once = q.acik; q.acik = p < k.acik; q.kalan = q.acik ? k.acik - p : T - p; const { m } = this.d, icinde = q.acik ? false : m.x > k.x - YARI && m.x < k.x2 + YARI && m.y > k.y && m.y - BOY < k.y + 16; q.yer.x = q.acik || icinde ? UZAK : k.x; if (once !== q.acik && abs(m.x - k.x) < 700) this.d.duyur(q.acik ? 'kapanAcildi' : 'kapanKapandi'); }); }
  private gemiIlerle() {
    const Q = this.gemi, D = this.s.deniz, { d } = this, { m, s } = d, yakin = m.x > D.x - 420 && m.x < D.x2 + 260 && m.y < D.ust + 300, bekliyor = this.tutan === 'deniz';
    if (Q.hal === 'dipte') { if (!yakin) return; if ((Q.bekle -= ADIM) <= 0) { Q.hal = 'cikar'; Q.t = 0; Q.x0 = bekliyor ? s.x : D.x + 150; Q.yuk = false; d.duyur('vapurCikti'); } return; }
    Q.t += ADIM; const u = min(1, Q.t / K.gemiSure), dip = D.ust + 100, y0 = Q.y; Q.x = u < 0.5 ? Q.x0 + (D.orta - Q.x0) * u * 2 : D.orta + 150 * (u - 0.5) * 2; Q.y = dip - (dip - D.tepe) * sin(PI * u);
    if (bekliyor && !Q.yuk && Q.y < D.ust && y0 >= D.ust - 400 && u < 0.5) { Q.yuk = true; d.duyur('vapurAldi'); }
    if (Q.t - ADIM < K.gemiSure * 0.4 && Q.t >= K.gemiSure * 0.4) d.duyur('vapurTepede');
    if (Q.yuk && u > 0.5 && Q.y > D.ust) { Q.yuk = false; s.x = Q.x; s.y = D.ust; if (++Q.tur > 2) d.sapkaDon(); else this.tutmaT = 0; }
    if (u >= 1) { Q.hal = 'dipte'; Q.bekle = this.tutan === 'deniz' ? 0.45 : 2.4; d.duyur('vapurDaldi'); }
  }
  /** Tramvay üstüne basılınca kalkar; çatısında duranı da, çatısından zıplayanı da götürür. */
  private tramIlerle() {
    const T = this.tram, S = this.s.tramvay, { d } = this, { m, s } = d, ustte = d.tasiyan === T.yer && m.yerde;
    if (ustte) this.binek = true; if (T.hal === 'bekler') { if (ustte && (T.t += ADIM) > K.tramBekle) { T.hal = 'gider'; T.t = 0; d.duyur('tramKalkti'); } return; }
    if (T.hal === 'durdu') return; T.t += ADIM; const h = K.tramRampa, V = 1 / (S.sure - h), t = T.t, u = t < h ? (V * t * t) / (2 * h) : t < S.sure - h ? V * (t - h / 2) : 1 - (V * max(0, S.sure - t) ** 2) / (2 * h); T.u = min(1, u);
    const x = S.x + S.dx * T.u, y = S.y + S.dy * T.u, dx = x - T.yer.x, dy = y - T.yer.y; T.yer.x = x; T.yer.y = y; if (this.binek && !this.kurtar) { m.x += dx; m.y += dy; if (s.durum === 'ucuyor') { s.x += dx; s.y += dy; } } if (d.sapkaTasiyan === T.yer && s.durum === 'yerde') { s.x += dx; s.y += dy; }
    T.toplar.forEach((q, i) => { const r = t - S.toplar[i]; if (r < 0 || r * K.topHiz > S.en + 120) { q.x = UZAK; return; } if (q.x < UZAK / 2) d.duyur('topGeldi'); const once = q.x; q.x = x + S.en + 60 - r * K.topHiz; const by = y - K.top; void once;
      if (this.dokunulmaz <= 0 && !this.kurtar && abs(m.x - q.x) < K.top + 9 && m.y > by - K.top * 0.5 && m.y - BOY < by) { this.sersem = 0.42; this.dokunulmaz = 1; d.havalandir(); m.vx = -150; m.vy = -260; d.duyur('topCarpti'); } else if (!q.gecti && q.x < m.x - 34 && m.y < by - K.top * 0.4) { q.gecti = true; d.duyur('topAtladi'); } });
    if (T.t >= S.sure) { T.hal = 'durdu'; d.duyur('tramDurdu'); }
  }
  private kartKoy(x: number, y: number) { const q = this.kartlar[this.kartNo++ % this.kartlar.length]; q.yer.x = x - K.kartEn / 2; q.yer.y = y; q.t = 0; q.duser = 0; this.d.duyur('kartAtildi'); }
  /** Eskiyen kart, üstünde kimse yokken titreyip düşer. */
  private kartIlerle() { const { d } = this; for (const q of this.kartlar) { if (q.yer.x < UZAK / 2) continue; q.t += ADIM; const dolu = d.tasiyan === q.yer && d.m.yerde; if (q.t > K.kartOmur && !dolu && d.sapkaTasiyan !== q.yer) { q.duser += ADIM; if (q.duser > 0.6) { q.yer.x = UZAK; d.duyur('kartDustu'); } } else q.duser = 0; } }

  // --- Tepe ---

  private sonIlerle() {
    const S = this.son, A = this.s.zincir.avuc, { d } = this, { m } = d; S.t += ADIM; if (S.hal === 'yok') { if (m.yerde && m.x > A.x - 20 && abs(m.y - A.y) < 4) { S.hal = 'toplanir'; S.t = 0; d.sapkaDon(false); this.sokuk.hal = 'bitti'; d.duyur('tepede'); } return; }
    if (S.hal === 'toplanir') { const once = S.t - ADIM, c = this.gordu ? K.toplanKisa * 0.5 : K.cozer; if (once < c && S.t >= c) d.duyur('mendilCozuldu'); if (S.t >= (this.gordu ? K.toplanKisa : K.toplan)) { S.hal = 'hazir'; S.t = 0; this.gordu = true; d.duyur('hazir'); } }
    else if (S.hal === 'isikta' && d.s.durum === 'basta') { S.hal = 'hazir'; S.t = 0; }
  }

  // --- Sökük ---

  private sokukIlerle() {
    const Q = this.sokuk, { d, s } = this, { m } = d; this.yolda = this.yer(m.x, m.y); if (m.yerde && !this.kurtar) this.durak = this.yolda; if (Q.hal === 'bitti') return;
    if (Q.hal === 'yok') { if (m.x > s.sokulme && m.yerde) { Q.hal = 'gelir'; Q.s = this.yolda - K.sokukIlk; Q.v = 0; Q.bekle = 0.6; d.duyur('sokulme'); } return; }
    if (this.kurtar && m.x > s.zincir.x) { const g = this.kurtar, geri = this.yer(g.yer.x + g.pay, g.yer.y) - K.sokukPay; if (Q.s > geri) { Q.s = max(geri, Q.s - 520 * ADIM); Q.v = 0; return; } } // zincirden düşeni sökülmüş yere koymaz: Eldiven söküğü de iter
    if ((Q.bekle -= ADIM) > 0) return; let hiz = K.sokukHiz as number; for (const [x, v] of s.hizlar) if (m.x >= x) hiz = v; const fark = this.yolda - Q.s, son = this.yer(s.zincir.avuc.x + 60, s.zincir.avuc.y + 210);
    Q.v = yaklas(Q.v, this.durak - Q.s > K.sokukUzak ? K.sokukYetis : this.kurtar || d.durum !== 'oyun' ? hiz * 0.35 : hiz, 500 * ADIM); Q.s = min(son, Q.s + Q.v * ADIM);
    if (fark < 6 && !this.kurtar) { d.duyur('sokukAldi'); d.ikizDustu(); }
  }
}
export const zincirBasi = (s: CikisSahnesi) => s.zincir.x; void floor;
