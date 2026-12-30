import type { Balon, DerinSahnesi, Kapak, Manika, Musluk, Su, Yer, Yuzen } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, BOY, DERIN as D, EN, SAPKA, V0 } from './olcu';

const YARI = EN / 2, yaklas = (v: number, h: number, a: number) => (v < h ? Math.min(h, v + a) : Math.max(h, v - a)), sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), yum = (u: number) => u * u * (3 - 2 * u);
const kati = (y: Yer) => y.tur === 'zemin' || y.tur === 'sandik' || y.tur === 'duvar' || y.tur === 'cam';
export interface SuDurum extends Su { /** Yüzeyin o anki yüksekliği `ust`, bir önceki adımda `once`. */ once: number; hedef: number }
export interface MuslukDurum { m: Musluk; acik: boolean; /** Şapka tepesindeyken geçen süre; değilken eksi. */ t: number }
export interface ManikaDurum { m: Manika; hal: 'uyur' | 'ceker' | 'dinlenir'; t: number }
export interface BalonDurum { b: Balon; x: number; y: number; yon: number; /** Çarpınca şişer. */ sis: number }
export interface KapakDurum { k: Kapak; kapali: boolean; t: number; patladi: boolean }

/**
 * Su altı. Mualla suda yüzer, nefesi sınırlıdır; şapkanın içinde hava vardır, bu yüzden şapka suda yükselir ve içinden çıkan yeni bir nefes alır.
 * Musluğun tepesine şapka konunca su yükselir, manikaya değen hapşırıkla fırlar, kaçışta arkadan sel gelir.
 */
export class Derin {
  readonly sular: SuDurum[]; readonly musluklar: MuslukDurum[]; readonly manikalar: ManikaDurum[]; readonly balonlar: BalonDurum[]; readonly kapaklar: KapakDurum[];
  readonly yuzenler: { q: Yuzen; yer: Yer }[];
  nefes = 1; suda = false; /** Başı da suyun içinde mi? */ basi = false;
  /** Son kulaçtan ve son çarpmadan beri geçen süre. */
  kulacT = 9; vurT = 9;
  /** Hapşırıkla uçuş. */
  ucus?: { m: Manika; vx: number; vy: number; t: number };
  /** Şapkanın takıldığı musluk; suda duruyorsa hangi suda. */
  sapkaMusluk = -1; private sapkaHedef?: { x: number; y: number; musluk: number };
  sel = { hal: 'yok' as 'yok' | 'bekler' | 'gelir' | 'bitti', x: 0, t: 0, v: 0 };
  /** Gelgitte musluğun hıçkırığı tutulurken kalan süre. */
  tutuk = 0; private gelT = 0; private azDendi = false; private sektiT = -9;

  /** Selin parçaladığı sandıklar. */
  kirik: { y: Yer; x: number }[] = [];
  /** Şapkadan çıkarken alınan yatay hız: suda torpido gibi, musluğun tepesinden önündeki güverteye doğru. */
  cikisHizi = 0;

  constructor(private d: Dunya, readonly s: DerinSahnesi) {

    this.sular = s.sular.map((q) => ({ ...q, once: q.ust, hedef: q.ust })); this.musluklar = s.musluklar.map((m) => ({ m, acik: false, t: -1 })); this.manikalar = s.manikalar.map((m) => ({ m, hal: 'uyur', t: 9 }));
    this.balonlar = s.balonlar.map((b) => ({ b, x: b.x, y: b.y, yon: 1, sis: 0 })); this.kapaklar = s.kapaklar.map((k) => ({ k, kapali: false, t: 0, patladi: false }));
    this.yuzenler = s.yuzenler.map((q) => { const yer: Yer = { x: q.x, y: 0, en: q.en, boy: 14, tur: 'kart' }; d.yerler.push(yer); return { q, yer }; }); this.yuzdur();
  }
  sifirla() {
    const x = this.d.b.bayraklar[this.d.bayrak].x; this.nefes = 1; this.suda = this.basi = false; this.kulacT = this.vurT = 9; this.ucus = undefined; this.sapkaMusluk = -1; this.sapkaHedef = undefined; this.tutuk = 0; this.gelT = 0; this.azDendi = false;
    for (const q of this.kirik) q.y.x = q.x; this.kirik = []; this.cikisHizi = 0;
    this.sular.forEach((q, i) => { q.ust = q.once = q.hedef = this.s.sular[i].ust; }); for (const q of this.musluklar) { q.acik = false; q.t = -1; } for (const q of this.manikalar) { q.hal = 'uyur'; q.t = 9; } for (const q of this.kapaklar) { q.kapali = q.patladi = q.k.x < x; q.t = 0; }
    this.sel = x > this.s.tipa ? { hal: 'bekler', x: x - D.selGeri, t: 0, v: 0 } : { hal: 'yok', x: this.s.selX, t: 0, v: 0 }; this.yuzdur();
  }

  // --- Su ---

  /** Bu nokta suyun içinde mi? */
  su(x: number, y: number) { return this.sular.find((q) => x >= q.x && x <= q.x2 && y > q.ust && y <= q.alt) ?? (this.sel.hal !== 'yok' && this.sel.hal !== 'bitti' && x < this.sel.x && x > this.s.selX - 40 ? SEL : undefined); }
  get kaciyor() { return this.sel.hal === 'bekler' || this.sel.hal === 'gelir'; }
  get kilitli() { return this.manikalar.some((q) => q.hal === 'ceker'); }
  /** Oyuncu şu an şapkayı atabilir mi? */
  get mesgul() { return !!this.ucus || this.kilitli; }

  private yuzdur() { for (const { q, yer } of this.yuzenler) yer.y = sinirla(this.sular[q.su].ust - 6, q.ust, q.alt); }

  /** Hareketten önce: sular, musluklar, manikalar, balıklar, sel. */
  ilerle() {
    const { d } = this, { m } = d; this.kulacT += ADIM; this.vurT += ADIM; this.tutuk -= ADIM;
    for (const q of this.sular) { q.once = q.ust; q.ust = yaklas(q.ust, q.hedef, D.akis * 0.72 * ADIM); }
    const G = this.s.gelgit; if (G) { // hıçkıran musluk: su yükselir, durur, iner, durur
      const T = 2 * (G.akar + G.durur), S = this.sular[G.su], [az, cok] = G.duzey; if (this.tutuk > 0) this.gelT = G.akar; else { const once = this.gelT; this.gelT = (this.gelT + ADIM) % T; if (this.gelT < once || (once < G.akar + G.durur && this.gelT >= G.akar + G.durur)) if (Math.abs(m.x - 7290) < 1000) d.duyur('hickirdi'); }
      const p = this.gelT, u = p < G.akar ? p / G.akar : p < G.akar + G.durur ? 1 : p < 2 * G.akar + G.durur ? 1 - (p - G.akar - G.durur) / G.akar : 0; const y = az + (cok - az) * yum(u); S.ust = S.hedef = this.tutuk > 0 ? yaklas(S.once, y, D.akis * 1.6 * ADIM) : Math.abs(S.once - y) > 3 ? yaklas(S.once, y, D.akis * 1.6 * ADIM) : y;
    }
    const binen = m.yerde ? this.yuzenler.find((q) => q.yer === d.tasiyan) : undefined; this.yuzdur(); if (binen) m.y = binen.yer.y;
    for (const q of this.musluklar) if (q.t >= 0) { q.t += ADIM; if (this.sapkaMusluk < 0) q.t = -1; else if (q.t > D.sapkaDur && (q.m.gelgit || Math.abs(this.sular[q.m.su].ust - this.sular[q.m.su].hedef) < 1)) { q.t = -1; this.sapkaMusluk = -1; d.sapkaDon(); } }
    for (const q of this.balonlar) { const f = Math.sin(d.t * q.b.hiz), x = q.b.x + q.b.dx * f, y = q.b.y + q.b.dy * f; q.yon = Math.abs(q.b.dx) > 20 ? Math.sign(Math.cos(d.t * q.b.hiz) * q.b.dx) : m.x < x ? -1 : 1; q.x = x; q.y = y; q.sis = Math.max(0, q.sis - ADIM); if (!this.kilitli && !this.ucus?.m.dev && this.vurT > 1 && Math.hypot(m.x - x, m.y - 30 - y) < D.balonPay) { if (this.ucus) { this.ucus = undefined; d.duyur('kabarcikPatladi'); } this.vurT = 0; q.sis = 1.1; this.nefes -= D.balonAlir; m.vx = Math.sign(m.x - x || 1) * 340; m.vy = -140; m.yerde = false; d.duyur('balonDegdi'); } }
    this.suda = !!this.su(m.x, m.y - D.bel); this.basi = !!this.su(m.x, m.y - D.bas); if (this.suda) d.sudaYenile();
    this.manikaIlerle(); this.selIlerle(); if (d.durum !== 'oyun') return;
    // Nefes: başı dışarıdaysa ya da bir kabarcık kaynağının üstündeyse hemen dolar
    const kaynak = this.s.kaynaklar.some((k) => Math.abs(m.x - k.x) < D.kaynakPay && m.y > k.ust && m.y - BOY < k.y);
    if (!this.basi || this.ucus || kaynak) { if (this.nefes < 0.6 && !this.ucus) d.duyur('nefesAldi'); this.nefes = 1; this.azDendi = false; } else { this.nefes -= ADIM / D.nefes; if (this.nefes < 0.34 && !this.azDendi) { this.azDendi = true; d.duyur('nefesAz'); } }
    // Kabarcık sütunu asansördür: içine gireni yukarı taşır
    if (this.suda && this.s.kaynaklar.some((k) => k.tasir && Math.abs(m.x - k.x) < D.kaynakPay && m.y > k.ust + BOY && m.y - 20 < k.y)) { if (m.yerde) { d.havalandir(); m.vy = -120; } m.vy = yaklas(m.vy, -D.asansor, 1900 * ADIM); }
    if (this.nefes <= 0) { d.duyur('nefesBitti'); d.ikizDustu(); return; }
    for (const [x, x2, y] of this.s.tavanlar) if (m.x > x && m.x < x2 && m.y - BOY < y && m.vy < 60) m.vy = yaklas(m.vy, 60, 2600 * ADIM);
    for (const [x, x2, y] of this.s.dipler) if (m.x > x && m.x < x2 && m.y > y) return d.ikizDustu();
  }

  // --- Yüzme: Dunya.hareket çağırır ---

  /** Suda her basış bir kulaçtır, basılı tutunca sürer; yüzeye yakınsa sudan sıçrar. Yeni dikey hız, kulaç yoksa undefined. */
  kulac(tut: boolean, bas: boolean): number | undefined {
    if (!(bas && this.kulacT > D.bekle) && !(tut && this.kulacT > D.ara)) return undefined;
    const { m } = this.d, yuzeyde = !this.su(m.x, m.y - BOY - 8); this.kulacT = 0; this.d.duyur(yuzeyde ? 'sicradi' : 'kulac'); return yuzeyde ? -V0 : -D.kulac;
  }
  agirlik(vy: number) { return vy > D.bat ? yaklas(vy, D.bat, 3200 * ADIM) : vy < -540 ? yaklas(vy, -540, 3200 * ADIM) : Math.min(D.bat, vy + D.cekim * ADIM); }

  // --- Şapka ---

  /** Atılan şapka görünen musluğa, suda da yakındaki ızgaraya nişan alır. */
  nisan() {
    const { m, s } = this.d; this.sapkaHedef = undefined; this.sektiT = -9;
    const i = this.s.musluklar.findIndex((q) => (q.x - m.x) * m.yon > -30 && Math.abs(q.x - m.x) < D.nisan && q.y < m.y + 40 && q.y > m.y - 330); if (i >= 0) { const q = this.s.musluklar[i]; this.sapkaHedef = { x: q.x, y: q.y, musluk: i }; return; }
    if (!this.su(s.x, s.y)) return; s.vx = m.yon * D.sapkaVx; s.vy = -110;
    const g = this.s.nisanlar.filter(([x, y]) => (x - m.x) * m.yon > -50 && Math.abs(x - m.x) < 270 && Math.abs(y - m.y) < 330).sort((a, b) => Math.abs(a[0] - m.x) - Math.abs(b[0] - m.x))[0]; if (g) this.sapkaHedef = { x: g[0], y: g[1], musluk: -1 };
  }
  /** Şapkayı musluğa götürür ya da suda yüzdürür. Bir iş yaptıysa true. */
  sapkaIlerle(): boolean {
    const { d } = this, { s } = d;
    if (this.sapkaMusluk >= 0) { const q = this.s.musluklar[this.sapkaMusluk]; s.x = q.x; s.y = q.y; s.sure = 0; return true; }
    const H = this.sapkaHedef;
    if (H && H.musluk >= 0 && s.durum === 'ucuyor') {
      const dx = H.x - s.x, dy = H.y - s.y, l = Math.hypot(dx, dy); if (l < 14) { Object.assign(s, { durum: 'yerde', x: H.x, y: H.y, vx: 0, vy: 0, sure: 0 }); this.sapkaMusluk = H.musluk; this.sapkaHedef = undefined; this.cevir(H.musluk); return true; }
      const v = 620; s.vx = (dx / l) * v; s.vy = (dy / l) * v - 0.35 * v * Math.min(1, l / 260); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 1.6) d.sapkaDon(); return true;
    }
    const su = this.su(s.x, s.y - 4); if (!su) return false;
    if (s.durum === 'yerde') { if (!this.su(s.x, s.y - SAPKA.boy - 2)) s.y = yaklas(s.y, Math.max(su.ust + 5, -9e3), 400 * ADIM); if (s.sure > SAPKA.omur + 1) d.sapkaDon(); return true; }
    if (this.manikalar.some((q) => q.hal === 'uyur' && Math.hypot(q.m.x - s.x, q.m.y - s.y) < 40)) { d.duyur('hapsucuk'); d.sapkaDon(); return true; }
    if (Math.abs(s.x - d.m.x) > SAPKA.enUzak) { d.sapkaDon(); return true; }
    s.vx = H ? yaklas(s.vx, sinirla((H.x - s.x) * 7, -D.sapkaVx, D.sapkaVx), 4200 * ADIM) : yaklas(s.vx, 0, 640 * ADIM);
    const uzakta = !!H && Math.abs(H.x - s.x) > 40; s.vy = yaklas(s.vy, uzakta ? sinirla((H!.y + 9 - s.y) * 6, -260, 260) : -D.sapkaCik, 2600 * ADIM);
    const dolu = (x: number, y: number) => d.yerler.find((k) => kati(k) && k.tur !== 'cam' && x + SAPKA.yari > k.x && x - SAPKA.yari < k.x + k.en && y > k.y + 0.01 && y - SAPKA.boy < k.y + k.boy);
    const x = s.x + s.vx * ADIM; if (dolu(x, s.y)) { if (Math.abs(s.vx) > 60 && s.sure - this.sektiT > 0.5) { this.sektiT = s.sure; d.duyur('sapkaSekti'); } s.vx *= -0.3; } else s.x = x;
    const tavan = this.s.tavanlar.find(([a, b]) => s.x > a && s.x < b), y = tavan ? Math.max(s.y + s.vy * ADIM, Math.min(s.y, tavan[2] + SAPKA.boy)) : s.y + s.vy * ADIM, k = dolu(s.x, y); const kon = () => { s.vx = s.vy = 0; s.durum = 'yerde'; s.sure = 0; this.sapkaHedef = undefined; d.duyur('sapkaYuzdu'); };
    if (k && s.vy < 0) { s.y = k.y + k.boy + SAPKA.boy + 0.02; if (uzakta && s.sure < 1) s.vy = 0; else kon(); } else if (k) { s.y = k.y; s.vy = -60; } else { s.y = y; if (s.vy < 0 && !this.su(s.x, s.y - SAPKA.boy * 0.5)) kon(); else if (s.sure > D.sapkaSure) kon(); }
    return true;
  }
  /** Suda şapkadan çıkınca durulacak yer: tavana yapışan şapkanın altı. */
  cikis(x: number, y: number) {
    const M = this.sapkaMusluk >= 0 ? this.s.musluklar[this.sapkaMusluk] : undefined; this.cikisHizi = M ? (M.gelgit ? 300 : 0) : this.su(x, y - 4) ? this.d.m.yon * D.torpido : 0; this.nefes = 1; this.azDendi = false; this.sapkaHedef = undefined; this.sapkaMusluk = -1; if (!this.su(x, y - 4)) return undefined; const dolu = (b: number) => this.d.yerler.some((k) => kati(k) && x + YARI > k.x + 0.01 && x - YARI < k.x + k.en - 0.01 && b > k.y + 0.01 && b - BOY < k.y + k.boy - 0.01);
    for (let r = 0; r <= 66; r += 3) for (const b of [y - r, y + r]) if (!dolu(b)) return { x, y: b }; return undefined;
  }
  birak() { this.sapkaMusluk = -1; this.sapkaHedef = undefined; }
  private cevir(i: number) { const q = this.musluklar[i]; q.t = 0; if (q.m.gelgit) this.tutuk = D.tutar; else { q.acik = !q.acik; this.sular[q.m.su].hedef = q.m.duzey![q.acik ? 1 : 0]; } this.d.duyur('muslukDondu'); }

  // --- Manikalar ---

  private manikaIlerle() {
    const { d } = this, { m } = d;
    for (const q of this.manikalar) {
      q.t += ADIM; const M = q.m;
      if (q.hal === 'ceker') { const u = Math.min(1, q.t / (M.dev ? D.cekisDev : D.cekis)); m.vx = m.vy = 0; m.x += (M.x - m.x) * Math.min(1, 14 * ADIM * (1 + 3 * u)); m.y += (M.y + 30 - m.y) * Math.min(1, 14 * ADIM * (1 + 3 * u)); m.yerde = false; if (u >= 1) this.hapsir(q); continue; }
      if (q.hal === 'dinlenir') { if (q.t > D.mola) { q.hal = 'uyur'; q.t = 0; } continue; }
      if (!this.kilitli && (this.ucus?.m !== M || this.ucus.t > 0.5) && Math.abs(m.x - M.x) < D.manikaPay + (M.pay ?? 0) && Math.abs(m.y - 30 - M.y) < D.manikaPay + 8 + (M.pay ?? 0)) { q.hal = 'ceker'; q.t = 0; this.ucus = undefined; if (d.s.durum !== 'basta') d.sapkaDon(false); if (M.dev) this.sel.hal = 'bitti'; d.duyur(M.dev ? 'devCekti' : 'manikaCekti'); }
    }
  }
  private hapsir(q: ManikaDurum) { const M = q.m, a = (M.aci * Math.PI) / 180; q.hal = 'dinlenir'; q.t = 0; this.ucus = { m: M, vx: Math.cos(a) * M.hiz, vy: -Math.sin(a) * M.hiz, t: 0 }; this.d.havalandir(); if (Math.abs(this.ucus.vx) > 60) this.d.m.yon = Math.sign(this.ucus.vx); this.d.duyur(M.dev ? 'devHapsirdi' : 'hapsirdi'); }
  /** Kabarcığın içinde uçuş: dikine giderken sağa sola, yatay giderken zıpla ile yukarı aşağı yönetilir. */
  uc(g: Girdi) {
    const { d } = this, { m } = d, U = this.ucus!, u = (U.t += ADIM) / U.m.sure, k = 1 - 0.5 * u * u, dik = Math.abs(U.vy) > Math.abs(U.vx), yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0);
    m.vx = yaklas(m.vx, U.vx * k + (dik ? yon * D.yonet : 0), (U.t < 0.05 ? 1e5 : 2600) * ADIM); m.vy = yaklas(m.vy, U.vy * k + (dik ? 0 : g.zipla ? -D.yonet * 0.8 : D.yonet * 0.42), (U.t < 0.05 ? 1e5 : 2600) * ADIM); m.yerde = false;
    const dolu = (x: number, y: number) => d.yerler.some((q) => kati(q) && x + YARI > q.x + 0.01 && x - YARI < q.x + q.en - 0.01 && y > q.y + 0.01 && y - BOY < q.y + q.boy - 0.01);
    const x = m.x + m.vx * ADIM, y = m.y + m.vy * ADIM; let bit = u >= 1 || (U.m.bitis !== undefined && y < U.m.bitis); if (dolu(x, m.y)) { m.vx = 0; if (!dik) bit = true; } else m.x = x; if (dolu(m.x, y)) { m.vy = 0; if (dik) bit = true; } else m.y = y;
    if (bit) { this.ucus = undefined; d.havalandir(); m.vx *= 0.75; m.vy *= 0.6; d.duyur('kabarcikPatladi'); }
  }

  // --- Sel ---

  private selIlerle() {
    const { d, sel: S } = this, { m } = d; if (S.hal === 'bitti') return;
    if (S.hal === 'yok') { if (m.x > this.s.tipa && m.yerde && Math.abs(m.y - this.s.tipaY) < 90) { S.hal = 'bekler'; S.t = 0; S.x = this.s.selX; d.duyur('tipaCikti'); } return; }
    S.t += ADIM; if (S.hal === 'bekler') { if (S.t > D.selBekle) { S.hal = 'gelir'; S.t = 0; } return; }
    for (const q of this.kapaklar) if (!q.kapali && m.x > q.k.x + 30) { q.kapali = true; q.t = 0; d.duyur('kapakKapandi'); }
    const tutan = this.kapaklar.find((q) => q.kapali && !q.patladi && q.k.x > S.x - 1);
    const fark = m.x - S.x, hedefV = fark > D.selUzak ? D.selYetis : D.selHiz; S.v = yaklas(S.v, hedefV, 700 * ADIM); let x = S.x + S.v * ADIM;
    if (tutan && x >= tutan.k.x - 34) { x = tutan.k.x - 34; S.v = 0; if (tutan.t === 0) d.duyur('kapakDayandi'); tutan.t += ADIM; if (tutan.t > tutan.k.tut) { tutan.patladi = true; S.v = D.selYetis; d.duyur('kapakPatladi'); } }
    S.x = x; for (const y of d.yerler) if (y.tur === 'sandik' && y.x > this.s.selX && y.x + y.en * 0.4 < x) { this.kirik.push({ y, x: y.x }); y.x = -1e6; d.duyur('kasaKirildi'); }
    if (S.x > m.x - 6 && !this.mesgul) { d.duyur('selAldi'); d.ikizDustu(); }
  }
}
/** Selin doldurduğu yer: yüzeyi yoktur. */
const SEL: SuDurum = { x: -1e9, x2: 1e9, ust: -1e9, alt: 1e9, once: -1e9, hedef: -1e9 };
