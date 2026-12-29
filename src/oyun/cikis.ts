import type { CikisSahnesi, Gecit, Yer } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, CIKIS as K } from './olcu';
import { firlayis, kalan, rayda, yolU } from './yay';

const UZAK = -1e6, { max, min, abs, sin, PI, hypot } = Math;
const sinirla = (v: number, a: number, b: number) => max(a, min(b, v)), yaklas = (v: number, h: number, a: number) => (v < h ? min(h, v + a) : max(h, v - a)), yum = (u: number) => u * u * (3 - 2 * u);
/** Söküğün hızı: uzaktayken koşar, enseye yaklaştıkça yumuşakça ağırlaşır. */
const yanas = (pay: number, yetis: number, hiz: number) => (pay > 0 ? min(yetis, hiz + pay * 5) : hiz);
/** Şapkayı tutan: boşlukta bekleyen dost, Karo Kızı, Paşa, tepedeki avuç ya da ışık. */
export type Tutan = 'gecit' | 'kiz' | 'pasa' | 'tepe' | 'isik';

/**
 * Şapkadan yukarı. Kumpanya merdiven olmuştur ama şapkadan çıkmayı bilen tek kişi Mualla'dır: her dost onu bir kat kaldırır ve orada kalır.
 * Tek hareket vardır: şapkanı seni bekleyen dosta at, içinden çık. Fırlatılan hep yerine iner, düşeni Eldiven tutar.
 * Tek tehlike vardır: şapka dipten sökülür. Geride kalan dost ipini tutar, dayanamayınca sökük yeniden gelir.
 */
export class Cikis {
  tutan?: Tutan; no = -1; tutmaT = 0;
  /** Vedalaşılan dost sayısı ve son vedadan beri geçen süre. */
  veda = 0; vedaT = 9;
  gecitler: { g: Gecit; hal: 'bekler' | 'tutar' | 'atar'; x: number; y: number; t: number }[];
  tram: { hal: 'bekler' | 'gider' | 'durdu'; t: number; u: number; yer: Yer }; binek = false;
  /** Karo Kızı. serili: dizdiği kart sayısı; cagirir: destesi bitti, şapkayı bekler; t: son karttan beri. */
  kiz = { hal: 'bekler' as 'bekler' | 'tutar' | 'dizer' | 'cagirir' | 'bitti', serili: 0, t: 9 }; kartlar: Yer[]; /** Kırmızı kartlar ve son koşunun tahtaları: basıldığından beri; düştüyse eksi, sıfıra gelince geri gelir. */ kartT: number[]; tahtalar: Yer[]; tahtaT: number[];
  ucus = { hal: 'bekler' as 'bekler' | 'ucar' | 'bitti', t: 0, /** Dama çarptı: kalan sersemlik. */ carpT: 0, /** Yön tuşuyla sağa sola gidilen süre. */ yanT: 0 };
  /** Bariyer kolları. 0: gelecek, 1: üstünden geçildi, 2: çarpıldı. */ kollar: { hal: 0 | 1 | 2; y: number }[] = []; /** Kola çarpınca kısa süre kumandasız. */ sersem = 0;
  /** Tepe. soz: mendil çözülür, Eldiven tutmaz, mendil parmağına bağlanır. */
  son = { hal: 'yok' as 'yok' | 'soz' | 'hazir' | 'isikta' | 'cikti', t: 0 }; private gordu = false; private kisaCikis = false; /** Söküğün aldığı kez: her seferinde daha ağır gelir. */ private alindi = 0; /** Son koşuda düştüğü kez: düşene yazı çıkar, iki kez düşen şapkasını kulisten de atabilir. */ dustu = 0;
  /** Şapka sökülür. yan: soldan gelir, x'in solunda artık hiçbir şey yoktur; değilse alttan, y'nin altında. tutuldu: geride kalan dost ipini tutuyor; sizar: tepede usulca yükselir. acik: tramvayda ve uçuşta aradaki pay. */
  sokuk = { hal: 'yok' as 'yok' | 'bekler' | 'gelir' | 'tutuldu' | 'sizar', yan: true, x: 0, y: 0, v: 0, bekle: 0, acik: 0 };
  kurtar?: { t: number; x0: number; y0: number; yer: Yer; pay: number };
  private sonYer?: Yer; private sonPay = 0; /** En son basılan yerin yüksekliği: sökük ensesine buradan ölçülür. */ private basma = 0; private avuc: Yer; private kat: Yer[];
  private hedef?: { x: number; y: number; tut: Tutan; no: number }; /** Şapka daha yoldayken basıldı: varınca çıkar. */ private istek = false; /** Fırlatılan buraya iner. */ private inis?: { x: number; y: number };

  constructor(private d: Dunya, readonly s: CikisSahnesi) {
    const yer = (x: number, y: number, en: number): Yer => { const q: Yer = { x, y, en, boy: 12, tur: 'kart' }; d.yerler.push(q); return q; };
    this.kat = s.katlar.map((k) => d.yerler.find((y) => y.tur === 'zemin' && y.x === k.x && y.y === k.y)!); this.gecitler = s.gecitler.map((g) => ({ g, hal: 'bekler', x: g.yer[0], y: g.yer[1], t: 9 }));
    this.tram = { hal: 'bekler', t: 0, u: 0, yer: yer(s.tramvay.x, s.tramvay.y, s.tramvay.en) }; this.kartlar = s.kartlar.map(() => yer(UZAK, 0, K.kartEn)); this.kartT = s.kartlar.map(() => 0); this.tahtalar = s.tahtalar.map(([x, y]) => yer(x - K.tahtaEn / 2, y, K.tahtaEn)); this.tahtaT = s.tahtalar.map(() => 0); this.kollar = s.tramvay.kollar.map((q) => ({ hal: 0, y: q.y })); this.avuc = yer(s.tepe.x, s.tepe.y, s.tepe.en);
  }
  sifirla() {
    const { d, s } = this, n = d.bayrak, T = this.tram, gecti = n > 1; this.birak(); this.kurtar = this.inis = undefined; this.binek = false; this.sonYer = undefined; this.atildi = false; this.veda = n; this.vedaT = 9;
    for (const q of this.gecitler) Object.assign(q, { hal: 'bekler', x: q.g.yer[0], y: q.g.yer[1], t: 9 });
    Object.assign(T, { hal: gecti ? 'durdu' : 'bekler', t: 0, u: gecti ? 1 : 0 }); T.yer.x = s.tramvay.x + (gecti ? s.tramvay.dx : 0); T.yer.y = s.tramvay.y + (gecti ? s.tramvay.dy : 0);
    this.kiz = { hal: n > 2 ? 'bitti' : 'bekler', serili: 0, t: 9 }; this.basma = d.b.bayraklar[max(0, n)].y; for (const q of this.kartlar) q.x = UZAK; this.ucus = { hal: n > 3 ? 'bitti' : 'bekler', t: 0, carpT: 0, yanT: 0 }; this.son = { hal: 'yok', t: 0 }; this.sersem = 0; this.kartT.fill(0); this.tahtaT.fill(0); this.tahtalar.forEach((q, i) => { q.x = s.tahtalar[i][0] - K.tahtaEn / 2; }); this.kollar.forEach((q, i) => { q.hal = 0; q.y = s.tramvay.kollar[i].y; });
    this.sokuk = { hal: 'tutuldu', yan: n < 3, x: this.tutX(n), y: this.tutY(n), v: 0, bekle: 0, acik: 0 }; if (!n) Object.assign(this.sokuk, { hal: 'bekler', x: d.b.bayraklar[0].x - 400 }); if (n === 4) Object.assign(this.sokuk, { hal: 'gelir', y: d.b.bayraklar[4].y + K.sokuk.sonIlk, bekle: K.sokuk.bekle + 0.8 });
  }

  /** Mualla'nın önündeki bekleyen dost. */
  get siradaki() { const { m } = this.d; return this.s.gecitler.findIndex((g) => (g.kim !== 'kiz' || this.kiz.hal === 'cagirir') && (g.kim !== 'eldiven' || this.elBekler) && m.x > g.x && m.x < g.x2 + (g.kim === 'eldiven' && this.dustu > 1 ? 400 : 0) && m.y < g.ada + (g.alt ?? 30) && m.y > g.ada - 190); }
  /** Son koşunun ilk boşluğunda Eldiven yanı başındadır; Mualla öteye fırlatılınca öne geçer, tepede bekler. */
  get elBekler() { return this.veda === 4 && !this.atildi; }
  private atildi = false;
  private ustunde(a: { x: number; x2: number; y: number }, pay = 40) { const { m } = this.d; return m.x > a.x - pay && m.x < a.x2 + pay && m.y < a.y + 30 && m.y > a.y - 190; }
  get kizda() { const T = this.tram; return this.kiz.hal === 'bekler' && (this.ustunde(this.s.katlar[2]) || (T.hal === 'gider' && this.binek && T.t > this.s.tramvay.sure - K.tramAtis)); } // tramvay durmadan, çatıdan da atılır
  get pasada() { return this.ucus.hal === 'bekler' && this.ustunde(this.s.katlar[3]); }
  get tepeAltinda() { const { m } = this.d, a = this.s.sonAda; return this.son.hal === 'yok' && this.veda === 4 && m.x > a.x && m.x < a.x2 && m.y < a.y + a.alt && m.y > a.y - 190; }
  /** Kumanda Mualla'da değil: kurtarılıyor, Paşa'nın sırtında ya da tepede sözünü veriyor. */
  get mesgul() { return !!this.kurtar || this.ucus.hal === 'ucar' || this.son.hal === 'soz' || this.son.hal === 'cikti'; }
  /** Tepedeki sahne daha önce görüldü: kısa geçer. */
  get kisa() { return this.gordu; }
  get ucuruluyor() { return !!this.inis; }

  /** Hareketten önce. */
  ilerle() {
    const { d, s } = this, { m } = d; this.vedaT += ADIM; if (this.tutan) this.tutmaT += ADIM; if (this.istek && this.tutan && this.tutmaT > 0.12) { this.istek = false; d.sapkadanCik(); }
    this.gecitIlerle(); this.tramIlerle(); this.kizIlerle(); this.kartIlerle(); this.sonIlerle();
    if (this.inis) { const q = this.inis; if (m.yerde) { this.inis = undefined; m.vx *= 0.3; } else { const t = kalan(m.y, m.vy, q.y); if (t > 0.02) m.vx = (q.x - m.x) / t; } }
    if (m.yerde && d.tasiyan && !this.kurtar) { this.basma = m.y; if (!this.kirmizi(this.kartlar.indexOf(d.tasiyan)) && !this.tahtalar.includes(d.tasiyan)) { this.sonYer = d.tasiyan; this.sonPay = m.x - d.tasiyan.x; } if (d.tasiyan !== this.tram.yer) this.binek = false; const k = this.kat.indexOf(d.tasiyan); if (k > this.veda) this.vedalas(k); }
    if (!this.kurtar && this.ucus.hal !== 'ucar' && !m.yerde && m.vy > 0 && this.sonYer && m.y > (this.sonYer === this.kat[0] ? this.sonYer.y + 104 : this.tutan || this.hedef ? this.basma + 330 : min(this.sonYer.y, this.basma) + 190)) this.dusen(); // şapkası tutulan, düşerken bile çıkabilir
    this.sokukIlerle(); void s;
  }
  /** Yeni kata basıldı: alttaki dost orada kalır, söküğün ipini tutar. */
  private vedalas(k: number) {
    const Q = this.sokuk; this.veda = k; this.vedaT = 0; this.alindi = this.dustu = 0; this.d.duyur('veda'); this.d.duyur('dostTutar'); Q.v = 0;
    if (k === 4) { Object.assign(Q, { hal: 'gelir', yan: false, y: max(this.s.katlar[4].y + 178, min(Q.y, this.s.katlar[4].y + K.sokuk.sonIlk)), bekle: K.sokuk.bekle }); return; } Q.hal = 'tutuldu';
  }
  /** Dostun söküğü tuttuğu yer: vapurla tramvay yarı bellerine kadar sökülmüştür, yüzleri dışarıdadır; sonra Karo Kızı'nın altı. */
  private tutX(n: number) { const T = this.s.tramvay; return n < 2 ? this.s.gecitler[0].yer[0] - 34 : T.x + T.dx + T.en - 214; }
  private tutY(_n: number) { return this.s.katlar[3].y + 148; }
  /** Basınca çöken kart mı? Kırmızılar çöker, siyahlar durur. */
  kirmizi(i: number) { return i >= 0 && i % 2 === 1; }

  // --- Kumanda başkasındayken ---

  sur(g: Girdi) {
    const { d } = this, { m } = d; m.yerde = false; if (this.son.hal === 'soz') { m.yerde = true; m.vx = 0; const t = this.son.t / (this.gordu ? K.sozKisa : 1), h = this.s.tepe.x + 58; if (t < K.soz.coz) m.yon = 1; if (t > K.soz.indi && m.x > h) { m.yon = -1; m.x = max(h, m.x - (110 / (this.gordu ? K.sozKisa : 1)) * ADIM); } return; }
    if (this.son.hal === 'cikti') { m.vx = m.vy = 0; return; }
    if (this.kurtar) {
      const Q = this.kurtar; Q.t += ADIM; const hx = Q.yer.x + Q.pay, hy = Q.yer.y, [a, b, c] = K.kurtar; m.vx = 0;
      if (Q.t < a) { m.y = Q.y0 + 46 * (Q.t / a); return; } if (Q.t < b) { m.y = Q.y0 + 46 + 16 * sin((PI * (Q.t - a)) / (b - a)); if (Q.t + ADIM >= b) d.duyur('avucAtti'); return; }
      const u = min(1, (Q.t - b) / c), y1 = Q.y0 + 46, yk = y1 - hy > 0 ? 70 : 150; m.x = Q.x0 + (hx - Q.x0) * yum(u); m.y = y1 + (hy - y1) * u - yk * 4 * u * (1 - u); m.vy = ((hy - y1) - yk * 4 * (1 - 2 * u)) / c; m.yon = hx < Q.x0 - 4 ? -1 : 1;
      if (u >= 1) { this.kurtar = undefined; Object.assign(m, { x: hx, y: hy - 3, vx: 0, vy: 80 }); d.havalandir(); }
      return;
    }
    // Paşa'nın sırtında: yön tuşları sağa sola. Yükseldikçe yorulur; zıplaya basmak ona güç verir
    const U = this.ucus, S = this.s.ucus; if (U.carpT > 0) { U.carpT -= ADIM; U.t += ADIM; m.vy = yaklas(m.vy, 0, 420 * ADIM); m.x = sinirla(m.x + m.vx * ADIM, S.x + 26, S.x2 - 26); m.y += m.vy * ADIM; return; }
    const yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0), sonra = m.y < S.ust + 150, hiz = K.ucusHiz + (K.ucusYorgun - K.ucusHiz) * this.yorgun; U.t += ADIM; if (yon) m.yon = yon;
    m.vx = yaklas(m.vx, sonra ? sinirla((S.x2 - 90 - m.x) * 3, -K.ucusYan, K.ucusYan) : yon * K.ucusYan, (yon || sonra ? 2400 : 1300) * ADIM); m.vy = yaklas(m.vy, -hiz - (g.zipla ? K.ucusHizli : 0), 900 * ADIM); m.x = sinirla(m.x + m.vx * ADIM, S.x + 26, S.x2 - 26); m.y += m.vy * ADIM; if (yon) U.yanT += ADIM; this.damaCarp();
    if (m.y <= S.ust) { U.hal = 'bitti'; this.firlat(S.hedef[0], S.hedef[1], 80); d.duyur('atladi'); }
  }
  /** Yoldaki dam parçaları: alttan çarpan sekip açık yana savrulur, yandan sürtünen kayar. */
  private damaCarp() {
    const { m } = this.d, U = this.ucus; for (const c of this.s.ucus.catilar) {
      if (m.x < c.x - 22 || m.x > c.x2 + 22 || m.y - 54 > c.y + K.catiBoy || m.y + 14 < c.y) continue; const yan = c.acik > 0 ? c.x2 + 22 - m.x : m.x - (c.x - 22); if (yan < 13) { m.x += c.acik * yan; m.vx = max(0, m.vx * c.acik) * c.acik; continue; }
      U.carpT = K.catiSersem; m.vy = 190; m.vx = 250 * c.acik; this.sokuk.acik -= K.sokuk.ucusCarpma; this.d.duyur('catiCarpti'); return;
    }
  }
  /** Paşa ne kadar yoruldu (0-1). */
  get yorgun() { const S = this.s.ucus; return sinirla((S.ada - 300 - this.d.m.y) / (S.ada - 300 - S.ust), 0, 1); }
  /** (x, y)'ye inecek biçimde yukarı atar: yolu şaşmaz. */
  private firlat(x: number, y: number, pay: number) { const { d } = this, { m } = d; d.havalandir(); m.vy = -firlayis(m.y, y, pay); if (abs(x - m.x) > 20) m.yon = x < m.x ? -1 : 1; this.inis = { x, y }; }
  /** Boşluğa düşeni Eldiven tutar, bastığı son yere usulca geri atar. */
  private dusen() {
    const { d } = this, { m } = d, q = this.sonYer!; if (this.veda === 4) this.dustu++; this.atildi = false; d.sapkaDon(false); this.inis = undefined; this.basma = q.y; const k = min(30, q.en / 2 - 2); this.kurtar = { t: 0, x0: m.x, y0: m.y, yer: q, pay: sinirla(this.sonPay, k, q.en - k) }; Object.assign(m, { vx: 0, vy: 0, yerde: false }); d.duyur('avucKurtardi');
  }

  // --- Şapka ---

  /** Bekleyen bir dost varsa atılan şapka, hangi yöne bakılırsa bakılsın ona gider. */
  nisan() {
    const { m } = this.d, { s } = this, G = this.siradaki; this.hedef = undefined; this.istek = false; const git = (x: number, y: number, tut: Tutan, no = -1) => { this.hedef = { x, y, tut, no }; if (abs(x - m.x) > 12) m.yon = x < m.x ? -1 : 1; };
    if (this.son.hal === 'hazir') return git(s.tepe.isik.x, s.tepe.isik.y, 'isik'); if (this.pasada) return git(...s.ucus.pasa, 'pasa'); if (this.kizda) return git(...s.kiz, 'kiz'); if (this.tepeAltinda) return git(s.tepe.x + s.tepe.en / 2, s.tepe.y, 'tepe'); if (G >= 0) git(...s.gecitler[G].yer, 'gecit', G);
  }
  private tut(k: Tutan, no: number) { const { d } = this; this.tutan = k; this.no = no; this.tutmaT = 0; this.hedef = undefined; Object.assign(d.s, { durum: 'tutuldu', vx: 0, vy: 0, sure: 0 }); d.sapkaTasiyan = undefined; }
  sapkaIlerle(): boolean {
    const { d, s: S } = this, { s } = d;
    if (s.durum === 'tutuldu') {
      if (this.tutan === 'gecit') { const q = this.gecitler[this.no]; s.x = q.x; s.y = q.y; } else if (this.tutan === 'pasa') { s.x = S.ucus.pasa[0]; s.y = S.ucus.pasa[1] + 5 * sin(this.tutmaT * 5); }
      if (this.tutmaT > K.tutar && this.tutan !== 'isik') d.sapkaDon(); return true;
    }
    const h = this.hedef; if (s.durum === 'ucuyor' && !h && s.vy > 0 && s.y > this.basma + 210) { d.sapkaDon(); return true; } if (s.durum !== 'ucuyor' || !h) return false; // boşa giden şapka çabuk döner
    const dx = h.x - s.x, dy = h.y - s.y, l = hypot(dx, dy); if (l < 15) {
      s.x = h.x; s.y = h.y; this.tut(h.tut, h.no); if (h.tut === 'gecit') { const q = this.gecitler[h.no]; q.hal = 'tutar'; q.t = 0; d.duyur(q.g.kim === 'gemi' ? 'vapurAldi' : q.g.kim === 'kiz' ? 'dostTuttu' : 'avucTuttu'); }
      else if (h.tut === 'kiz') { this.kiz.hal = 'tutar'; this.kiz.t = 0; this.ser(); d.duyur('dostTuttu'); } else if (h.tut === 'tepe') d.duyur('avucTuttu'); else if (h.tut === 'pasa') d.duyur('pasaKapti'); else { this.son.hal = 'isikta'; this.son.t = 0; d.duyur('isigaVardi'); } return true;
    }
    const hiz = h.tut === 'isik' ? K.atisIsik : K.atis; s.vx = (dx / l) * hiz; s.vy = (dy / l) * hiz - 0.3 * hiz * min(1, l / 260); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 2) d.sapkaDon(); return true;
  }
  birak() { const q = this.gecitler?.[this.no]; if (this.tutan === 'gecit' && q?.hal === 'tutar') { q.hal = 'atar'; q.t = 0.4; } if (this.tutan === 'kiz' && this.kiz.hal === 'tutar') this.kiz.hal = 'bekler'; this.tutan = this.hedef = undefined; this.istek = false; }
  /** Şapka düğmesi. Dosta giderken basılırsa unutulmaz; Paşa'dayken sırtına biner. */
  bas(): boolean {
    const { m, s } = this.d; if (this.mesgul || this.son.hal === 'cikti') return true; if (s.durum === 'ucuyor' && this.hedef) { this.istek = true; return true; } if (this.tutan !== 'pasa' || s.durum !== 'tutuldu') return false;
    this.birak(); s.durum = 'basta'; this.ucus.hal = 'ucar'; this.ucus.t = this.ucus.yanT = 0; this.inis = undefined; Object.assign(this.sokuk, { hal: 'gelir', yan: false, bekle: 0, acik: K.sokuk.ucusIlk, y: max(this.sokuk.y, this.s.ucus.ada + 150) }); this.d.duyur('sokulme'); Object.assign(m, { x: this.s.ucus.pasa[0], y: this.s.ucus.pasa[1] + 14, vx: 0, vy: -120, yerde: false, cikis: 0 }); this.d.duyur('cik'); this.d.duyur('bindi'); return true;
  }
  /** Mualla şapkadan çıktı: tutan dost onu yukarı atar. */
  cikti() {
    const { d, s } = this, { m } = d, k = this.tutan; this.tutan = undefined; this.istek = false; if (!k) return;
    if (k === 'gecit') { const q = this.gecitler[this.no]; Object.assign(q, { hal: 'atar', t: 0 }); if (q.g.kim === 'eldiven') this.atildi = true; this.firlat(...q.g.hedef, q.g.pay); d.duyur(q.g.kim === 'gemi' ? 'vapurAtti' : q.g.kim === 'kiz' ? 'dostAtti' : 'avucAtti'); }
    else if (k === 'kiz') { this.binek = false; if (this.veda < 2) { this.vedalas(2); d.bayrak = Math.max(d.bayrak, 2); d.duyur('bayrak'); } this.kiz.hal = 'dizer'; this.sokuk = { hal: 'gelir', yan: false, x: 0, y: this.s.katlar[2].y + K.sokuk.kartIlk, v: 0, bekle: 0.5, acik: 0 }; d.duyur('sokulme'); const q = this.kartlar[0]; this.firlat(q.x + q.en / 2, q.y, 60); d.duyur('dostAtti'); }
    else if (k === 'tepe') { this.firlat(s.tepe.x + s.tepe.en / 2, s.tepe.y, K.hop); d.duyur('dostAtti'); }
    else { this.son.hal = 'cikti'; this.son.t = 0; m.vx = m.vy = 0; d.duyur('gitti'); }
  }

  // --- Dostlar ---

  private gecitIlerle() {
    for (const q of this.gecitler) { q.t += ADIM; const { yer: a, tepe: b } = q.g, u = yum(min(1, q.t / K.kalkar)); if (q.hal === 'tutar') { q.x = a[0] + (b[0] - a[0]) * u; q.y = a[1] + (b[1] - a[1]) * u; } else { if (q.hal === 'atar' && q.t > 1.4) q.hal = 'bekler'; if (q.hal === 'bekler') { q.x = yaklas(q.x, a[0], 160 * ADIM); q.y = yaklas(q.y, a[1], 160 * ADIM); } } }
  }
  /** Tramvay üstüne basılınca kalkar; çatısında duranı da, çatısından zıplayanı da götürür. */
  private tramIlerle() {
    const T = this.tram, S = this.s.tramvay, { d } = this, { m, s } = d, ustte = d.tasiyan === T.yer && m.yerde;
    if (ustte) this.binek = true; if (T.hal === 'bekler') { if (ustte && (T.t += ADIM) > K.tramBekle) { T.hal = 'gider'; T.t = 0; Object.assign(this.sokuk, { hal: 'gelir', yan: true, bekle: 0.5, acik: K.sokuk.tramIlk }); d.duyur('tramKalkti'); } return; }
    if (T.hal === 'durdu') return; T.t += ADIM; T.u = yolU(T.t, S.sure, K.tramRampa); const { x, y } = rayda(S, T.u), dx = x - T.yer.x, dy = y - T.yer.y; T.yer.x = x; T.yer.y = y;
    if (this.binek && !this.kurtar) { m.x += dx; m.y += dy; if (s.durum === 'ucuyor') { s.x += dx; s.y += dy; } if (T.t < S.sure) m.x = sinirla(m.x, x + 34, x + S.en - 34); } // çatıdan düşülmez: iki ucunda durulur
    this.sersem -= ADIM; this.kollar.forEach((q, i) => {
      const k = S.kollar[i], dx = k.x - m.x; if (q.hal || !this.binek) return; const w = yum(sinirla(1 - (abs(dx) - 60) / 380, 0, 1)); q.y = k.y + (T.yer.y - k.y) * w; // kol, çatıyla aynı boyda karşılar
      if (dx < -16) { q.hal = 1; d.duyur('kolAsti'); } else if (abs(dx) < 15 && (k.ust ? m.y < T.yer.y - K.kolAlti : m.y > T.yer.y - k.yuk) && !this.kurtar) { q.hal = 2; this.sersem = K.sersem; m.vx = -330; m.vy = -170; d.havalandir(); this.sokuk.acik -= K.sokuk.tramCarpma; d.duyur('kolCarpti'); }
    });
    if (d.sapkaTasiyan === T.yer && s.durum === 'yerde') { s.x += dx; s.y += dy; } if (T.t >= S.sure) { T.hal = 'durdu'; d.duyur('tramDurdu'); if (this.binek && !this.kurtar) { this.binek = false; this.sersem = 0; const k = this.s.katlar[2]; this.firlat(k.x + 96, k.y, 96); d.duyur('dostAtti'); } } // tampona vurunca yolcusunu durağa savurur
  }
  private ser() { const Q = this.kiz, q = this.kartlar[Q.serili], [x, y] = this.s.kartlar[Q.serili]; q.x = x - K.kartEn / 2; q.y = y; Q.serili++; Q.t = 0; this.d.duyur('kartAtildi'); }
  /** Mualla'nın hep iki kart önünden gider: koşan beklemez. Deste bitince kollarını açar: şapkayı bu kez kendisi tutacaktır. */
  private kizIlerle() {
    const Q = this.kiz, n = this.kartlar.length, { d } = this; Q.t += ADIM; if (this.veda > 2 && Q.hal !== 'bekler') { Q.hal = 'bitti'; return; } if (Q.hal !== 'dizer') return;
    const i = d.m.yerde && d.tasiyan ? this.kartlar.indexOf(d.tasiyan) : -1; if (i < 0 || i < Q.serili - 2 || Q.t < K.kartGelir) return; if (Q.serili < n) this.ser(); else { Q.hal = 'cagirir'; Q.t = 0; d.duyur('desteBitti'); }
  }

  /** Kırmızı kart basılınca titrer, düşer; az sonra yerine yenisi serilir. */
  private kartIlerle() {
    const { d } = this, Q = this.kiz; this.kartlar.forEach((q, i) => {
      const t = this.kartT[i]; if (t < 0) { if ((this.kartT[i] = min(0, t + ADIM)) === 0) { q.x = this.s.kartlar[i][0] - K.kartEn / 2; d.duyur('kartAtildi'); } return; }
      if (t > 0) { this.kartT[i] = t + ADIM; if (t > K.kartDurur) { this.kartT[i] = -K.kartDoner; q.x = UZAK; d.duyur('kartDustu'); if (d.tasiyan === q) d.havalandir(); } return; }
      if (this.kirmizi(i) && i < Q.serili && d.tasiyan === q && d.m.yerde) { this.kartT[i] = ADIM; d.duyur('kartTitredi'); }
    });
    // Tahtalar yalnız son katta çöker; düşene yerleri geri gelir
    this.tahtalar.forEach((q, i) => {
      const t = this.tahtaT[i]; if (t < 0) { if ((this.tahtaT[i] = min(0, t + ADIM)) === 0) q.x = this.s.tahtalar[i][0] - K.tahtaEn / 2; return; }
      if (t > 0) { this.tahtaT[i] = t + ADIM; if (t > this.s.tahtalar[i][2]) { this.tahtaT[i] = -K.kartDoner; q.x = UZAK; d.duyur('tahtaDustu'); if (d.tasiyan === q) d.havalandir(); } return; }
      if (d.tasiyan === q && d.m.yerde) { this.tahtaT[i] = ADIM; d.duyur('tahtaTitredi'); }
    });
  }

  // --- Tepe ---

  private sonIlerle() {
    const S = this.son, { d } = this, { m } = d, Z = K.soz; S.t += ADIM; if (S.hal === 'cikti') { if (S.t >= (this.kisaCikis ? 0.5 : K.yalniz) && d.durum === 'oyun') d.bitir(); return; } if (S.hal === 'yok') { if (m.yerde && d.tasiyan === this.avuc) { S.hal = 'soz'; S.t = 0; this.inis = undefined; d.sapkaDon(false); this.sokuk.hal = 'sizar'; d.duyur('tepede'); } return; }
    if (S.hal === 'soz') { const k = this.gordu ? K.sozKisa : 1, gecti = (a: number) => S.t - ADIM < a * k && S.t >= a * k; if (gecti(Z.cozuldu)) d.duyur('mendilCozuldu'); if (gecti(Z.cozuldu + 0.35)) d.duyur('parmaklar'); if (gecti(Z.bagladi)) d.duyur('sozVerdi'); if (S.t >= Z.hazir * k) { this.kisaCikis = this.gordu; S.hal = 'hazir'; S.t = 0; this.gordu = true; d.duyur('hazir'); } }
    else if (S.hal === 'isikta' && d.s.durum === 'basta') { S.hal = 'hazir'; S.t = 0; }
  }

  // --- Sökük ---

  /** Ensesine kadar çabuk gelir, orada ağırlaşır: koşanı kovalar, duraksayana da zaman tanır. Yakaladığına bir sonraki sefer daha ağır gelir. */
  private sokukIlerle() {
    const Q = this.sokuk, { d, s } = this, { m } = d, Z = K.sokuk, dur = d.durum !== 'oyun', T = this.tram.yer, kolay = 1 / (1 + this.alindi); if (Q.hal === 'yok' || dur) return;
    if (Q.hal === 'bekler') { if (abs(m.vx) > 30 || d.s.durum !== 'basta') { Q.hal = 'gelir'; d.duyur('sokulme'); } return; }
    if (Q.hal === 'tutuldu') { const e = 5 * ADIM; if (Q.yan) Q.x += (this.tutX(this.veda) - Q.x) * e; else Q.y += (this.tutY(this.veda) - Q.y) * e; return; }
    if (Q.hal === 'sizar') { const S = this.son, u = S.hal === 'cikti' ? 1 : 0; if (S.hal === 'soz') Q.y += (s.tepe.y + 262 - Q.y) * 2.4 * ADIM; else Q.y = max(s.tepe.y - 60 * u + 66 * (1 - u), Q.y - (u ? 170 : 46) * ADIM); return; }
    if ((Q.bekle -= ADIM) > 0) { if (this.veda === 4) Q.y += (min(Q.y, s.katlar[4].y + 178) - Q.y) * 5 * ADIM; return; }
    if (Q.yan) {
      if (this.veda === 1) { Q.acik = max(-400, Q.acik > Z.tramYakin ? max(Z.tramYakin, Q.acik - Z.tramKapanir * ADIM) : min(Z.tramYakin, Q.acik + 16 * ADIM)); const h = T.x - Q.acik; Q.x += sinirla(h - Q.x, -2000 * ADIM, 2000 * ADIM); if (this.tram.hal === 'durdu') Q.acik -= 22 * ADIM; }
      else { const uzak = (m.yerde ? m.x : this.sonYer ? this.sonYer.x + this.sonPay : m.x) - Q.x; Q.v = yaklas(Q.v, yanas(uzak - Z.yanYakin, Z.yanYetis * kolay, Z.yanHiz * kolay), 700 * ADIM); Q.x = min(this.s.gecitler[0].yer[0] - 190, Q.x + Q.v * ADIM); if (this.kurtar) Q.x = min(Q.x, this.kurtar.yer.x + this.kurtar.pay - 200); }
      if (m.yerde && m.x < Q.x + 8 && !this.kurtar) this.alir(); return;
    }
    if (this.ucus.hal === 'ucar') { Q.acik = min(Z.ucusIlk, Q.acik + 15 * ADIM); Q.y = min(Q.y, m.y + max(0, Q.acik)); if (m.y > Q.y - 22) this.alir(); return; }
    if (this.kurtar) { const g = this.kurtar.yer.y + 250; if (Q.y < g) { Q.y = min(g, Q.y + 520 * ADIM); return; } } // düşeni sökülmüş yere koymaz: Eldiven söküğü de iter
    const son = this.veda === 4, yakin = son ? Z.sonYakin : Z.altYakin, uzak = Q.y - this.basma; Q.v = yaklas(Q.v, yanas(uzak - yakin, (son ? Z.sonYetis : Z.altYetis) * (1 + kolay) * 0.5, (son ? Z.sonHiz : Z.altHiz) * kolay), 700 * ADIM); Q.y -= Q.v * ADIM;
    if (m.yerde && m.y > Q.y - 4 && !this.kurtar) this.alir();
  }
  private alir() { this.alindi++; this.d.duyur('sokukAldi'); this.d.ikizDustu(); }
}
