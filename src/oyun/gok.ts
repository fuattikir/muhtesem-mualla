import type { GokSahnesi } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, EN, FIRLA_HIZI, G, GOK } from './olcu';

const sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const yaklas = (v: number, hedef: number, adim: number) => (v < hedef ? Math.min(hedef, v + adim) : Math.max(hedef, v - adim));

/** Gökyüzü: Mualla hafifler, zıpla basılıyken süzülür. Atılan şapka havada durur; üstüne basılır, içinden çıkılır. Lodos yukarı taşır, Poyraz geri iter. */
export class Gok {
  /** Mualla şapkasının üstünde mi, ne kadardır? */
  ustunde = -1;
  /** Toplanan ışık zerreleri. */
  alindi: boolean[] = [];
  /** Prova: kaçıncı numara, numaranın kaçıncı ışığı, üstünde ne kadar durdu. -1: başlamadı. */
  prova = { tur: -1, isik: 0, durdu: 0, ara: 0 };
  /** Sıradaki ışık ne kadardır bekliyor? */
  bekledi = 0;
  /** Şapka havadayken mi atıldı; Mualla o zamandan beri ne kadardır yerde? */
  private havadan = false; private yerT = 0;
  /** Ne kadardır tutunacak hiçbir şeyi yok? */
  private umutT = 0;
  private hedef = { x: 0, y: 0 };
  constructor(private d: Dunya, readonly s?: GokSahnesi) { this.sifirla(true); }
  get var() { return !!this.s; }

  sifirla(bastan = false) { this.ustunde = -1; this.umutT = this.yerT = 0; if (this.prova.tur < 9) this.prova = { tur: -1, isik: 0, durdu: 0, ara: 0 }; if (bastan) this.alindi = (this.s?.zerreler ?? []).map(() => false); }

  // --- Mualla ---

  /** Bu adımdaki düşey hız. */
  dusey(vy: number, g: Girdi, kesilir: boolean) {
    const m = this.d.m, k = vy < 0 ? (kesilir && !g.zipla ? GOK.kes : GOK.cekim) : g.zipla ? GOK.cekim * 0.6 : GOK.dusCekim; let v = vy + G * k * ADIM; const enCok = g.zipla ? GOK.suzul : GOK.dusus;
    if (this.umutT > 0.2) return Math.min(GOK.umutsuz, vy + G * 1.5 * ADIM); // kurtuluşu kalmayan düşüş uzatılmaz
    if (v > enCok) v = Math.max(enCok, vy - 1700 * ADIM);
    if (!m.yerde && this.lodosta(m.x, m.y)) v = g.zipla ? yaklas(vy, -GOK.yukari, 2400 * ADIM) : Math.min(v, yaklas(vy, 45, 2400 * ADIM));
    const tavan = this.s!.tavan; if (v < 0 && m.y < tavan + 120) v *= Math.max(0, Math.min(1, (m.y - tavan) / 120)) ** 0.04; // göğün en üstünde yavaşça durur
    return m.y < tavan ? Math.max(0, v) : v;
  }
  /** Bu noktada yukarı esen lodos var mı? */
  lodosta(x: number, y: number) { return !!this.s?.lodoslar.some((l) => x > l.x && x < l.x + l.en && y > l.y0 && y < l.y1 + 4); }
  /** Poyraz'ın hâli: 0 dinleniyor, 0-1 arası soluk alıyor, 1 üflüyor. */
  poyraz(i: number) { const p = this.s!.poyrazlar[i], t = this.d.t % (p.dinlen + p.ufle), nefes = GOK.nefes; return t < p.dinlen - nefes ? 0 : t < p.dinlen ? (t - p.dinlen + nefes) / nefes : 1; }
  /** Yatay rüzgâr. Şapkasının üstünde duran ya da yerde kıpırdamayan etkilenmez. */
  ruzgar(yon: number) {
    if (!this.s || this.ustunde >= 0) return 0; const m = this.d.m, i = this.s.poyrazlar.findIndex((p, k) => m.x > p.x0 && m.x < p.x1 && m.y < p.y1 && m.y > p.y0 && this.poyraz(k) >= 1);
    return i < 0 ? 0 : m.yerde ? (yon > 0 ? -GOK.poyrazYer : 0) : -GOK.poyraz;
  }
  /** Şapkası elden çıkmış, süzülerek varabileceği bulut ya da lodos da kalmamış mı? */
  private get umutsuz() {
    const { m, s, yerler, sapkaHazir } = this.d, varir = (x0: number, x1: number, y: number) => y > m.y - 4 && Math.max(x0 - m.x, m.x - x1, 0) < ((y - m.y) / GOK.suzul) * GOK.kosu + 30;
    return !m.yerde && m.vy > 0 && s.durum === 'basta' && !sapkaHazir && !yerler.some((q) => q.tur !== 'duvar' && varir(q.x, q.x + q.en, q.y)) && !this.s!.lodoslar.some((l) => varir(l.x, l.x + l.en, l.y1));
  }
  /** Havadan şapkaya iner mi? */
  bas(once: number) {
    const { m, s } = this.d; if (s.durum !== 'havada' || m.vy < 0 || Math.abs(m.x - s.x) > GOK.yari + EN / 2 || once > s.y + 0.5 || m.y < s.y) return false;
    m.y = s.y; if (this.ustunde < 0) { this.ustunde = 0; this.d.duyur('sapkayaBasti'); } return true;
  }

  // --- Şapka ---

  /** Şapka, ileri basıp süzülen Mualla'nın bir saniye sonra varacağı yerin az altına gider; böylece havada atılan şapkaya hep basılabilir. */
  at() {
    const { m } = this.d, kart = this.kart; this.havadan = !m.yerde; this.yerT = 0; if (kart && this.menzilde) { this.hedef = { x: kart[0], y: kart[1] - 30 }; return; // Karo Kızı'nın başına konar
    } const T = 1, cik = Math.max(0, -m.vy) / (GOK.cekim * G), iner = Math.max(0, T - cik), dy = m.yerde ? -GOK.atisY : sinirla(-(Math.max(0, -m.vy) ** 2) / (2 * GOK.cekim * G) + Math.max(0, GOK.suzul * iner - 11) + 18, -GOK.atisY, 112);
    this.hedef = { x: m.x + m.yon * GOK.atisX, y: m.y + dy };
  }
  /** Kayıp kart numarasında sıradaki kapalı kart; yalnız şapkayla açılır. */
  get kart() { return this.prova.tur === 1 ? this.isik : undefined; }
  /** Şapka buradan atılırsa karta varır mı? */
  get menzilde() { const k = this.kart, { m } = this.d; return !!k && (k[0] - m.x) * m.yon > -10 && Math.abs(k[0] - m.x) < GOK.kartX && Math.abs(k[1] - m.y + 30) < GOK.kartY; }
  sapkaUc() {
    const { s, yerler } = this.d, k = 1 - Math.exp(-GOK.atisHizi * ADIM), x = s.x + (this.hedef.x - s.x) * k, y = s.y + (this.hedef.y - s.y) * k;
    const dolu = yerler.some((q) => (q.tur === 'zemin' || q.tur === 'duvar') && x + 18 > q.x && x - 18 < q.x + q.en && y > q.y + 1 && y - 16 < q.y + q.boy); if (!dolu) { s.x = x; s.y = y; }
    if (dolu || Math.hypot(this.hedef.x - s.x, this.hedef.y - s.y) < 5) { s.durum = 'havada'; s.vx = s.vy = 0; s.sure = 0; this.d.duyur('sapkaDurdu'); }
  }
  /** Şapkanın üstündeyken düğmeye basınca Mualla sıçrar, şapka başına döner. */
  sicra() { if (this.ustunde < 0) return false; this.ustunde = -1; this.d.havalandir(); this.d.m.vy = -FIRLA_HIZI; this.d.m.cikis = 0; this.d.sapkaDon(false); this.d.duyur('cik'); return true; }

  ilerle() {
    const { d } = this, { m, s } = d, S = this.s!;
    if (this.ustunde >= 0) {
      if (s.durum !== 'havada' || !m.yerde || Math.abs(m.x - s.x) > GOK.yari + EN / 2 || Math.abs(m.y - s.y) > 1) { this.ustunde = -1; d.sapkaDon(); } // ayrılınca şapka peşinden gelir
      else { this.ustunde += ADIM; if (this.ustunde > GOK.dayan) { const v = 70 * ADIM; s.y += v; m.y += v; } if (this.ustunde > GOK.dayan + GOK.batar) { this.ustunde = -1; m.yerde = false; d.sapkaDon(); } }
    }
    if (!m.yerde && m.vy < -120 && s.durum === 'basta' && this.lodosta(m.x, m.y)) d.atisTazele();
    this.umutT = this.umutsuz ? this.umutT + ADIM : 0;
    if (s.durum === 'havada' && this.ustunde < 0) {
      this.yerT = this.havadan && m.yerde ? this.yerT + ADIM : 0; s.sure += ADIM; const kartta = this.prova.tur === 1 && s.sure > 0.3 && !(Math.abs(m.x - s.x) < 70 && m.y < s.y);
      if (s.sure > GOK.omur || this.yerT > 0.35 || kartta) d.sapkaDon(); // havada atıp başka yere konduysa ya da kart açıldıysa şapka beklemez
    }
    S.zerreler.forEach(([x, y], i) => { if (!this.alindi[i] && Math.abs(x - m.x) < 34 && Math.abs(y - m.y + 30) < 46) { this.alindi[i] = true; d.duyur('susam'); } });
    this.provaIlerle();
  }

  /** Prova: ışıklar sırayla yanar; Mualla ya da şapkası dokununca ezginin sıradaki sesi çalar. En sonda projektör arar: nerede olursa olsun, havada şapkasının üstünde duranı bulur. */
  private provaIlerle() {
    const P = this.s!.prova, p = this.prova, { m, s } = this.d; if (!P || this.d.durum !== 'oyun') return;
    if (p.tur < 0) { if (m.yerde && m.x > P.basla) { p.tur = 0; p.isik = 0; p.ara = 1.9; this.bekledi = 0; this.d.duyur('provaBasladi'); } return; }
    if (p.ara > 0) { p.ara -= ADIM; return; }
    this.bekledi += ADIM;
    const T = P.turlar[p.tur]; if (!T) return; const [x, y] = T[p.isik], degdi = (p.tur !== 1 && Math.abs(m.x - x) < GOK.isik && Math.abs(m.y - 32 - y) < GOK.isik + 8) || (s.durum !== 'basta' && Math.hypot(s.x - x, s.y - 8 - y) < GOK.isik);
    if (this.sonNumara) { p.durdu = this.ustunde >= 0 && m.y < P.yuksek ? p.durdu + ADIM : 0; if (p.durdu > GOK.dur) { this.d.duyur('havadaDurdu'); p.tur++; this.d.bitir(); } return; }
    if (!degdi) return; this.bekledi = 0; p.isik++; this.d.duyur('isik'); if (p.isik >= T.length) { p.tur++; p.isik = 0; p.ara = 2.3; this.d.duyur('numaraBitti'); } else if (p.tur === 1) p.ara = 0.4;
  }
  /** Son numara: "havada duran tavşan". */
  get sonNumara() { const P = this.s?.prova, p = this.prova; return !!P && p.ara <= 0 && p.tur === P.turlar.length - 1 && p.isik === P.turlar[p.tur].length - 1; }
  /** Yanan ışık. */
  get isik() { const p = this.prova, T = p.ara > 0 ? undefined : this.s?.prova?.turlar[p.tur]; return T?.[p.isik]; }
}
