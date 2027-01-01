import type { Kart, KuleSahnesi, Yer } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, EN, KULE } from './olcu';

const yaklas = (v: number, h: number, a: number) => (v < h ? Math.min(h, v + a) : Math.max(h, v - a));

/** dur: basılır. titrer: basılmış, düşmek üzere. duser: yok. gelir: Karo Kızı yenisini atıyor. kapali: sırtı dönük. doner: sırası gelince açılacak. acik: çevrilmiş. sakli: henüz atılmadı. coktu: kuleyle birlikte gitti. */
export type KartHali = 'dur' | 'titrer' | 'duser' | 'gelir' | 'kapali' | 'doner' | 'acik' | 'sakli' | 'coktu';
export interface KartDurum { k: Kart; yer: Yer; hal: KartHali; t: number; gecik: number }

/** İskambil kulesi: çöken, çevrilen ve atılan kartlar; alttan tırmanan Eldiven; tepeden düşüş. */
export class Kule {
  kartlar: KartDurum[];
  /** cikis: tırmanış. kacis: Eldiven alttan geliyor. tepe: son kart sallanıyor. dusus: herkes düşüyor. dip: indi. */
  evre: 'cikis' | 'kacis' | 'tepe' | 'dusus' | 'dip' = 'cikis';
  t = 0;
  /** Çevrilen kart takımlarının kapanmasına kalan süre. */
  kalan: Record<string, number> = {};
  pul: boolean[];
  engel: { x: number; y: number; vurus: number; yon: number }[];
  yirtildi = false;
  /** Eldiven'in hamlesi: 0 yok, 1 tam uzanmış. hazirlik: yumruğunu sıkıp geriliyor. */
  hamle = 0;
  hazirlik = false;
  /** Düşüşteki harf: Mualla hizasına gelince kâğıt gibi onunla birlikte süzülür, bir o yana bir bu yana salınır. t: süzülmeye başladığından beri. */
  harf = { x: 0, y: 0, t: 0 };
  private katlar: { yer: Yer; coktu: boolean }[];
  private dagitilan = 0;

  constructor(private d: Dunya, readonly s: KuleSahnesi) {
    this.kartlar = s.kartlar.map((k) => ({ k, yer: { x: k.x, y: k.y, en: k.en, boy: 12, tur: 'iskambil' }, hal: 'dur', t: 0, gecik: 0 }));
    this.katlar = d.yerler.map((yer) => ({ yer, coktu: false }));
    this.pul = s.pullar.map(() => false); this.engel = [];
    this.sifirla();
  }

  sifirla() {
    this.evre = 'cikis'; this.t = 0; this.kalan = {}; this.dagitilan = 0; this.yirtildi = false; this.hamle = 0; this.hazirlik = false; this.pul.fill(false);
    this.engel = this.s.engeller.map(([x, y]) => ({ x, y, vurus: -1, yon: 1 }));
    const h = this.d.b.harfler.find((q) => q.dususte); if (h) this.harf = { x: h.x, y: h.y, t: 0 };
    for (const q of this.katlar) q.coktu = false;
    for (const q of this.kartlar) { q.hal = q.k.tur === 'kapali' ? 'kapali' : q.k.tur === 'dagit' ? 'sakli' : 'dur'; q.t = 9; }
    this.yenile();
  }
  /** Açık kartın kapanmasına kalan süre. */
  kapanmaya(q: KartDurum) { return q.hal !== 'acik' ? 9 : q.k.yaris !== undefined ? q.k.yaris - q.t : this.kalan[q.k.takim!] ?? 9; }
  get dusuyor() { return this.evre === 'dusus'; }
  coktuMu(y: Yer) { return this.katlar.some((q) => q.yer === y && q.coktu); }
  /** Basılabilen kartları kuralların gördüğü listeye koyar. */
  private yenile() {
    const dusus = this.evre === 'dusus' || this.evre === 'dip';
    this.d.yerler = [...this.katlar.filter((q) => (dusus ? q.yer.y === this.s.dip : !q.coktu)).map((q) => q.yer), ...(dusus ? [] : this.kartlar.filter((q) => q.hal === 'dur' || q.hal === 'titrer' || q.hal === 'acik').map((q) => q.yer))];
  }
  private gec(q: KartDurum, hal: KartHali) {
    q.hal = hal; q.t = 0; this.yenile();
    const s = this.d.s; if (s.durum === 'yerde' && this.d.sapkaTasiyan === q.yer && !this.d.yerler.includes(q.yer)) { if (q.k.tur === 'kapali') this.d.sapkaDon(); else { Object.assign(s, { durum: 'ucuyor', vx: 0, vy: 0 }); this.d.sapkaTasiyan = undefined; } } // kart düşünce şapka da düşer; kapanınca başına döner, yoksa kartı yeniden açardı
  }

  ilerle() {
    const { d, s } = this, { m } = d; this.t += ADIM;
    if (this.evre === 'dip') return;
    const ustunde = m.yerde ? this.kartlar.find((q) => q.yer === d.tasiyan) : undefined;
    for (const q of this.kartlar) {
      q.t += ADIM;
      const coker = q.k.tur === 'kirmizi' || q.k.tur === 'dagit';
      if (q.hal === 'dur' && coker && q === ustunde) { this.gec(q, 'titrer'); d.duyur('kartTitredi'); }
      else if (q.hal === 'titrer' && q.t >= (q.k.tur === 'dagit' ? KULE.titrerKacis : KULE.titrer)) { this.gec(q, q.k.tur === 'dagit' ? 'coktu' : 'duser'); d.duyur('kartDustu'); }
      else if (q.hal === 'duser' && q.t >= KULE.yenisi) { this.gec(q, 'gelir'); d.duyur('kartAtildi'); }
      else if (q.hal === 'gelir' && q.t >= KULE.gelir) { this.gec(q, 'dur'); d.duyur('kartGeldi'); }
      else if (q.hal === 'acik' && q.k.yaris !== undefined && q.t >= q.k.yaris) { this.gec(q, 'kapali'); d.duyur('kartKapandi'); }
      else if (q.hal === 'doner' && q.t >= q.gecik) { this.gec(q, 'acik'); d.duyur('kartAcildi'); }
    }
    // Açık takım bir süre sonra birlikte kapanır; üstünde Mualla varken bekler.
    for (const g of Object.keys(this.kalan)) {
      const takim = this.kartlar.filter((q) => q.k.takim === g); if (ustunde && takim.includes(ustunde)) { this.kalan[g] = Math.max(this.kalan[g], 1.6); continue; }
      if ((this.kalan[g] -= ADIM) <= 0) { delete this.kalan[g]; for (const q of takim) if (q.hal !== 'coktu') this.gec(q, 'kapali'); d.duyur('kartKapandi'); }
    }
    m.x = Math.max(s.sol + EN / 2, Math.min(s.sag - EN / 2, m.x));
    if (this.evre === 'cikis' && m.yerde && m.y <= s.kacisY + 1) this.kacisBasla();
    if (this.evre === 'kacis') this.kacis(ustunde);
    if (this.evre === 'tepe' && this.t >= KULE.tepeBekle) { this.evre = 'dusus'; this.t = 0; Object.assign(m, { vx: 0, vy: -300, yerde: false }); d.tasiyan = undefined; d.e.durum = 'yok'; d.sapkaDon(false); this.yenile(); d.duyur('patladi'); }
  }

  // --- Şapka ---

  /** Uçan şapka duvardan seker; kapalı karta değince kart döner, şapka üstünde kalır, takımın geri kalanı domino gibi açılır. */
  sapka() {
    const { d, s: S } = this, s = d.s; if (s.durum !== 'ucuyor') return;
    if (s.x < S.sol + 15 || s.x > S.sag - 15) { s.x = Math.max(S.sol + 15, Math.min(S.sag - 15, s.x)); s.vx *= -0.55; d.duyur('sapkaSekti'); }
    for (const q of this.kartlar) {
      const cx = q.k.x + q.k.en / 2; if (q.hal !== 'kapali' || Math.abs(s.x - cx) > KULE.kapaliYari || s.y < q.k.y - 60 || s.y > q.k.y + 70) continue;
      const g = q.k.takim!, takim = this.kartlar.filter((w) => w.k.takim === g), n = takim.indexOf(q); if (q.k.yaris === undefined) this.kalan[g] = KULE.acik;
      takim.forEach((w, j) => { if (w.hal !== 'kapali') return; w.gecik = Math.abs(j - n) * KULE.domino; this.gec(w, 'doner'); });
      this.gec(q, 'acik'); d.duyur('kartAcildi');
      Object.assign(s, { durum: 'yerde', x: cx, y: q.k.y, vx: 0, vy: 0, sure: 0 }); d.sapkaTasiyan = q.yer; d.duyur('sapkaKondu'); return;
    }
  }

  // --- Kaçış ---

  private kacisBasla() {
    const { d } = this, { m, e } = d; this.evre = 'kacis'; this.t = 0; this.dagitilan = 0;
    Object.assign(e, { durum: 'kovala', t: 0, x: m.x, y: m.y + KULE.elIlk, tuttu: false }); d.duyur('kovala');
  }
  private kacis(ustunde?: KartDurum) {
    const { d, s } = this, { m, e } = d, sira = this.kartlar.filter((q) => q.k.tur === 'dagit'); e.t += ADIM;
    if (d.durum !== 'oyun') return;
    // Karo Kızı, Mualla'nın bastığından iki sonrasına kadar kart atar.
    if (ustunde || this.dagitilan === 0) for (const q of sira) if (q.hal === 'sakli' && q.k.y > m.y - KULE.onden) { this.gec(q, 'gelir'); this.dagitilan++; d.duyur('kartAtildi'); }
    const h = d.s.durum === 'basta' ? m : d.s, uzak = e.y - m.y;
    e.y -= (e.t < 1 ? KULE.elHiz * 0.6 : uzak > KULE.enUzak ? KULE.yetis : KULE.elHiz * (d.s.durum === 'basta' ? 1 : 0.5)) * ADIM;
    e.x = Math.max(s.sol + 70, Math.min(s.sag - 70, yaklas(e.x, h.x, KULE.elYan * ADIM)));
    // Ara sıra gerilip yukarı atılır.
    const v = e.t % KULE.hamleArasi - (KULE.hamleArasi - 1.05), once = this.hazirlik; this.hazirlik = e.t > 2 && v > 0 && v < 0.5; if (this.hazirlik && !once) d.duyur('hamle'); this.hamle = e.t > 2 && v >= 0.5 ? Math.sin((Math.PI * (v - 0.5)) / 0.55) : 0;
    const uc = e.y - this.hamle * KULE.hamleBoyu;
    // Altta kalan her şey çöker.
    let degisti = false;
    for (const q of this.kartlar) if (q.hal !== 'coktu' && q.hal !== 'sakli' && q.k.y > uc - 20) { q.hal = 'coktu'; q.t = 0; degisti = true; }
    for (const q of this.katlar) if (!q.coktu && q.yer.y > uc - 20 && q.yer.y !== s.dip) { q.coktu = true; degisti = true; d.duyur('katCoktu'); }
    if (degisti) { this.yenile(); if (d.s.durum === 'yerde' && d.sapkaTasiyan && !d.yerler.includes(d.sapkaTasiyan)) d.sapkaDon(); }
    if (m.y > e.y + 26 || (m.y > uc - 6 && Math.abs(m.x - e.x) < 58)) return d.yakala();
    if (m.yerde && m.y <= s.tepe + 1) { this.evre = 'tepe'; this.t = 0; m.vx = 0; d.sapkaDon(); d.duyur('tepe'); }
  }

  // --- Düşüş ---

  /** Tepe dağılınca: yön tuşlarıyla süzülür, zıpla basılıyken kulaklarıyla yavaşlar. Düşen kartlardan seker, ceza yoktur. */
  dus(g: Girdi) {
    const { d, s } = this, { m } = d, yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0); if (yon) m.yon = yon; m.yerde = false;
    m.vx = yaklas(m.vx, yon * KULE.dususYan, (yon ? 1100 : 700) * ADIM); m.vy = yaklas(m.vy, g.zipla ? KULE.suzul : KULE.dusus, (m.vy < 0 ? 900 : 1300) * ADIM);
    const once = m.y; m.x = Math.max(s.sol + 20, Math.min(s.sag - 20, m.x + m.vx * ADIM)); m.y += m.vy * ADIM;
    for (const q of this.engel) if (q.vurus >= 0) q.vurus += ADIM; else if (m.vy > 0 && Math.abs(q.x - m.x) < 58 && once <= q.y && m.y >= q.y) { q.vurus = 0; q.yon = m.x < q.x ? -1 : 1; m.vy = -210; m.vx += q.yon * 90; d.duyur('kartSekti'); }
    this.harfSuzul();
    s.pullar.forEach(([x, y], i) => { if (!this.pul[i] && Math.abs(x - m.x) < 40 && y > m.y - 84 && y < m.y + 24) { this.pul[i] = true; d.duyur('susam'); } });
    if (!this.yirtildi && m.y > s.astar) { this.yirtildi = true; d.duyur('yirtildi'); }
    if (m.y >= s.dip) { m.y = s.dip; m.vy = 0; m.yerde = true; this.evre = 'dip'; this.t = 0; d.inisHizi = 700; d.duyur('indi'); this.yenile(); d.bitir(); }
  }
  private harfSuzul() {
    const H = this.harf, { m } = this.d, { s } = this; if (m.y < H.y - KULE.harfOnce) return; H.t += ADIM; const u = Math.min(1, H.t / 0.6), orta = (s.sol + s.sag) / 2;
    H.y += (Math.max(140, m.vy) + (m.y - 36 - H.y) * 2.4) * u * ADIM; const hx = orta + KULE.harfSalin * Math.sin(H.t * 1.05 + Math.asin(Math.max(-1, Math.min(1, (this.d.b.harfler.find((q) => q.dususte)!.x - orta) / KULE.harfSalin))));
    H.x += Math.max(-190 * ADIM, Math.min(190 * ADIM, hx - H.x));
  }
  /** Tepedeki kart sallanırken Mualla yerinde kalır. */
  get kilitli() { return this.evre === 'tepe'; }
}
