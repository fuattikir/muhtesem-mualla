import type { CikisSahnesi, Gecit, Yer } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, CIKIS as K } from './olcu';
import { firlayis, kalan, rayda, yolU } from './yay';

const UZAK = -1e6, { max, min, abs, sin, PI, hypot } = Math;
const sinirla = (v: number, a: number, b: number) => max(a, min(b, v)), yaklas = (v: number, h: number, a: number) => (v < h ? min(h, v + a) : max(h, v - a)), yum = (u: number) => u * u * (3 - 2 * u);
/** Şapkayı tutan: boşlukta bekleyen dost, Karo Kızı, Paşa, tepedeki avuç ya da ışık. */
export type Tutan = 'gecit' | 'kiz' | 'pasa' | 'tepe' | 'isik';

/**
 * Şapkadan yukarı. Kumpanya merdiven olmuştur ama şapkadan çıkmayı bilen tek kişi Mualla'dır: her dost onu bir kat kaldırır ve orada kalır.
 * Tek hareket vardır: şapkanı seni bekleyen dosta at, içinden çık. Fırlatılan hep yerine iner, düşeni Eldiven tutar.
 */
export class Cikis {
  tutan?: Tutan; no = -1; tutmaT = 0;
  /** Vedalaşılan dost sayısı ve son vedadan beri geçen süre. */
  veda = 0; vedaT = 9;
  gecitler: { g: Gecit; hal: 'bekler' | 'tutar' | 'atar'; x: number; y: number; t: number }[];
  tram: { hal: 'bekler' | 'gider' | 'durdu'; t: number; u: number; yer: Yer }; binek = false; /** Tramvaya binen kayıp eşyalar; -1: daha binmedi, yoksa bindiğinden beri geçen süre. */ yolcular: number[] = [];
  /** Karo Kızı. serili: dizdiği kart sayısı; ara: son kartı arayışının süresi; t: son karttan beri. */
  kiz = { hal: 'bekler' as 'bekler' | 'tutar' | 'dizer' | 'bitti', serili: 0, ara: -1, t: 9 }; kartlar: Yer[];
  ucus = { hal: 'bekler' as 'bekler' | 'ucar' | 'bitti', t: 0 };
  /** Tepe. soz: mendil çözülür, Eldiven tutmaz, mendil parmağına bağlanır. */
  son = { hal: 'yok' as 'yok' | 'soz' | 'hazir' | 'isikta' | 'cikti', t: 0 }; private gordu = false; private kisaCikis = false; /** Söküğün aldığı kez: her seferinde daha ağır gelir. */ private alindi = 0;
  /** Şapka dipten sökülür; y'nin altında artık hiçbir şey yoktur. */
  sokuk = { hal: 'yok' as 'yok' | 'gelir' | 'bitti', y: 0, v: 0, bekle: 0 };
  kurtar?: { t: number; x0: number; y0: number; yer: Yer; pay: number };
  private sonYer?: Yer; private sonPay = 0; private avuc: Yer; private kat: Yer[];
  private hedef?: { x: number; y: number; tut: Tutan; no: number }; /** Şapka daha yoldayken basıldı: varınca çıkar. */ private istek = false; /** Fırlatılan buraya iner. */ private inis?: { x: number; y: number };

  constructor(private d: Dunya, readonly s: CikisSahnesi) {
    const yer = (x: number, y: number, en: number): Yer => { const q: Yer = { x, y, en, boy: 12, tur: 'kart' }; d.yerler.push(q); return q; };
    this.kat = s.katlar.map((k) => d.yerler.find((y) => y.tur === 'zemin' && y.x === k.x && y.y === k.y)!); this.gecitler = s.gecitler.map((g) => ({ g, hal: 'bekler', x: g.yer[0], y: g.yer[1], t: 9 }));
    this.tram = { hal: 'bekler', t: 0, u: 0, yer: yer(s.tramvay.x, s.tramvay.y, s.tramvay.en) }; this.kartlar = s.kartlar.map(() => yer(UZAK, 0, K.kartEn)); this.yolcular = s.tramvay.yolcular.map(() => -1); this.avuc = yer(s.tepe.x, s.tepe.y, s.tepe.en);
  }
  sifirla() {
    const { d, s } = this, n = d.bayrak, T = this.tram, gecti = n > 1; this.birak(); this.kurtar = this.inis = undefined; this.binek = false; this.sonYer = undefined; this.veda = n; this.vedaT = 9;
    for (const q of this.gecitler) Object.assign(q, { hal: 'bekler', x: q.g.yer[0], y: q.g.yer[1], t: 9 });
    Object.assign(T, { hal: gecti ? 'durdu' : 'bekler', t: 0, u: gecti ? 1 : 0 }); T.yer.x = s.tramvay.x + (gecti ? s.tramvay.dx : 0); T.yer.y = s.tramvay.y + (gecti ? s.tramvay.dy : 0);
    this.kiz = { hal: n > 2 ? 'bitti' : 'bekler', serili: 0, ara: -1, t: 9 }; for (const q of this.kartlar) q.x = UZAK; if (n < 2) this.yolcular = s.tramvay.yolcular.map(() => -1); this.ucus = { hal: n > 3 ? 'bitti' : 'bekler', t: 0 }; this.son = { hal: 'yok', t: 0 }; this.sokuk = n === 4 ? { hal: 'gelir', y: d.b.bayraklar[n].y + K.sokukIlk, v: 0, bekle: K.sokukBekle + 1 } : { hal: 'yok', y: 0, v: 0, bekle: 0 };
  }

  /** Mualla'nın önündeki bekleyen dost. */
  get siradaki() { const { m } = this.d; return this.s.gecitler.findIndex((g) => m.x > g.x && m.x < g.x2 && m.y < g.ada + 30 && m.y > g.ada - 190); }
  private ustunde(a: { x: number; x2: number; y: number }, pay = 40) { const { m } = this.d; return m.x > a.x - pay && m.x < a.x2 + pay && m.y < a.y + 30 && m.y > a.y - 190; }
  get kizda() { return this.kiz.hal === 'bekler' && this.ustunde(this.s.katlar[2]); }
  get pasada() { return this.ucus.hal === 'bekler' && this.ustunde(this.s.katlar[3]); }
  get tepeAltinda() { return this.son.hal === 'yok' && this.ustunde(this.s.sonAda); }
  /** Kumanda Mualla'da değil: kurtarılıyor, Paşa'nın sırtında ya da tepede sözünü veriyor. */
  get mesgul() { return !!this.kurtar || this.ucus.hal === 'ucar' || this.son.hal === 'soz' || this.son.hal === 'cikti'; }
  /** Tepedeki sahne daha önce görüldü: kısa geçer. */
  get kisa() { return this.gordu; }
  get ucuruluyor() { return !!this.inis; }

  /** Hareketten önce. */
  ilerle() {
    const { d, s } = this, { m } = d; this.vedaT += ADIM; if (this.tutan) this.tutmaT += ADIM; if (this.istek && this.tutan && this.tutmaT > 0.12) { this.istek = false; d.sapkadanCik(); }
    this.gecitIlerle(); this.tramIlerle(); this.kizIlerle(); this.sonIlerle();
    if (this.inis) { const q = this.inis; if (m.yerde) { this.inis = undefined; m.vx *= 0.3; } else { const t = kalan(m.y, m.vy, q.y); if (t > 0.02) m.vx = (q.x - m.x) / t; } }
    if (m.yerde && d.tasiyan && !this.kurtar) { this.sonYer = d.tasiyan; this.sonPay = m.x - d.tasiyan.x; if (d.tasiyan !== this.tram.yer) this.binek = false; const k = this.kat.indexOf(d.tasiyan); if (k > this.veda) { this.veda = k; this.vedaT = 0; d.duyur('veda'); if (k === 4) { this.sokuk = { hal: 'gelir', y: m.y + K.sokukIlk, v: 0, bekle: K.sokukBekle }; d.duyur('sokulme'); } } }
    if (!this.kurtar && this.ucus.hal !== 'ucar' && !m.yerde && m.vy > 0 && this.sonYer && m.y > this.sonYer.y + (this.sonYer === this.kat[0] ? 104 : 190)) this.dusen();
    this.sokukIlerle(); void s;
  }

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
    const U = this.ucus, S = this.s.ucus, yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0), sonra = m.y < S.ust + 150, hiz = K.ucusHiz + (K.ucusYorgun - K.ucusHiz) * this.yorgun; U.t += ADIM; if (yon) m.yon = yon;
    m.vx = yaklas(m.vx, sonra ? sinirla((S.x2 - 90 - m.x) * 3, -K.ucusYan, K.ucusYan) : yon * K.ucusYan, (yon || sonra ? 1500 : 900) * ADIM); m.vy = yaklas(m.vy, -hiz - (g.zipla ? K.ucusHizli : 0), 900 * ADIM); m.x = sinirla(m.x + m.vx * ADIM, S.x + 26, S.x2 - 26); m.y += m.vy * ADIM;
    if (m.y <= S.ust) { U.hal = 'bitti'; this.firlat(S.hedef[0], S.hedef[1], 80); d.duyur('atladi'); }
  }
  /** Paşa ne kadar yoruldu (0-1). */
  get yorgun() { const S = this.s.ucus; return sinirla((S.ada - 300 - this.d.m.y) / (S.ada - 300 - S.ust), 0, 1); }
  /** (x, y)'ye inecek biçimde yukarı atar: yolu şaşmaz. */
  private firlat(x: number, y: number, pay: number) { const { d } = this, { m } = d; d.havalandir(); m.vy = -firlayis(m.y, y, pay); if (abs(x - m.x) > 20) m.yon = x < m.x ? -1 : 1; this.inis = { x, y }; }
  /** Boşluğa düşeni Eldiven tutar, bastığı son yere usulca geri atar. */
  private dusen() {
    const { d } = this, { m } = d, q = this.sonYer!; d.sapkaDon(false); this.inis = undefined; const k = min(30, q.en / 2 - 2); this.kurtar = { t: 0, x0: m.x, y0: m.y, yer: q, pay: sinirla(this.sonPay, k, q.en - k) }; Object.assign(m, { vx: 0, vy: 0, yerde: false }); d.duyur('avucKurtardi');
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
    const h = this.hedef; if (s.durum !== 'ucuyor' || !h) return false;
    const dx = h.x - s.x, dy = h.y - s.y, l = hypot(dx, dy); if (l < 15) {
      s.x = h.x; s.y = h.y; this.tut(h.tut, h.no); if (h.tut === 'gecit') { const q = this.gecitler[h.no]; q.hal = 'tutar'; q.t = 0; d.duyur(q.g.kim === 'gemi' ? 'vapurAldi' : 'avucTuttu'); }
      else if (h.tut === 'kiz') { this.kiz.hal = 'tutar'; this.kiz.t = 0; this.ser(); d.duyur('dostTuttu'); } else if (h.tut === 'tepe') d.duyur('avucTuttu'); else if (h.tut === 'pasa') d.duyur('pasaKapti'); else { this.son.hal = 'isikta'; this.son.t = 0; d.duyur('isigaVardi'); } return true;
    }
    const hiz = h.tut === 'isik' ? K.atisIsik : K.atis; s.vx = (dx / l) * hiz; s.vy = (dy / l) * hiz - 0.3 * hiz * min(1, l / 260); s.x += s.vx * ADIM; s.y += s.vy * ADIM; if (s.sure > 2) d.sapkaDon(); return true;
  }
  birak() { const q = this.gecitler?.[this.no]; if (this.tutan === 'gecit' && q?.hal === 'tutar') { q.hal = 'atar'; q.t = 0.4; } if (this.tutan === 'kiz' && this.kiz.hal === 'tutar') this.kiz.hal = 'bekler'; this.tutan = this.hedef = undefined; this.istek = false; }
  /** Şapka düğmesi. Dosta giderken basılırsa unutulmaz; Paşa'dayken sırtına biner. */
  bas(): boolean {
    const { m, s } = this.d; if (this.mesgul || this.son.hal === 'cikti') return true; if (s.durum === 'ucuyor' && this.hedef) { this.istek = true; return true; } if (this.tutan !== 'pasa' || s.durum !== 'tutuldu') return false;
    this.birak(); s.durum = 'basta'; this.ucus.hal = 'ucar'; this.ucus.t = 0; this.inis = undefined; Object.assign(m, { x: this.s.ucus.pasa[0], y: this.s.ucus.pasa[1] + 14, vx: 0, vy: -120, yerde: false, cikis: 0 }); this.d.duyur('cik'); this.d.duyur('bindi'); return true;
  }
  /** Mualla şapkadan çıktı: tutan dost onu yukarı atar. */
  cikti() {
    const { d, s } = this, { m } = d, k = this.tutan; this.tutan = undefined; this.istek = false; if (!k) return;
    if (k === 'gecit') { const q = this.gecitler[this.no]; Object.assign(q, { hal: 'atar', t: 0 }); this.firlat(...q.g.hedef, q.g.pay); d.duyur(q.g.kim === 'gemi' ? 'vapurAtti' : 'avucAtti'); }
    else if (k === 'kiz') { this.kiz.hal = 'dizer'; const q = this.kartlar[0]; this.firlat(q.x + q.en / 2, q.y, 60); d.duyur('dostAtti'); }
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
    if (ustte) this.binek = true; if (T.hal === 'bekler') { if (ustte && (T.t += ADIM) > K.tramBekle) { T.hal = 'gider'; T.t = 0; d.duyur('tramKalkti'); } return; }
    if (T.hal === 'durdu') return; T.t += ADIM; T.u = yolU(T.t, S.sure, K.tramRampa); const { x, y } = rayda(S, T.u), dx = x - T.yer.x, dy = y - T.yer.y; T.yer.x = x; T.yer.y = y;
    if (this.binek && !this.kurtar) { m.x += dx; m.y += dy; if (s.durum === 'ucuyor') { s.x += dx; s.y += dy; } if (T.t < S.sure) m.x = sinirla(m.x, x + 34, x + S.en - 34); } // çatıdan düşülmez: iki ucunda durulur
    S.yolcular.forEach((q, i) => { if (this.yolcular[i] >= 0) this.yolcular[i] += ADIM; else if (this.binek && hypot(m.x - q.x, m.y - 34 - q.y) < K.yolcu) { this.yolcular[i] = 0; d.duyur('yolcu'); } });
    if (d.sapkaTasiyan === T.yer && s.durum === 'yerde') { s.x += dx; s.y += dy; } if (T.t >= S.sure) { T.hal = 'durdu'; d.duyur('tramDurdu'); }
  }
  private ser() { const Q = this.kiz, q = this.kartlar[Q.serili], [x, y] = this.s.kartlar[Q.serili]; q.x = x - K.kartEn / 2; q.y = y; Q.serili++; Q.t = 0; this.d.duyur(Q.serili === this.kartlar.length ? 'sonKart' : 'kartAtildi'); }
  /** Mualla bir karta basınca bir sonrakini serer. Deste biter; bir süre arar, cebindeki kartı çıkarır. */
  private kizIlerle() {
    const Q = this.kiz, n = this.kartlar.length, { d } = this; Q.t += ADIM; if (Q.ara >= 0) { Q.ara += ADIM; if (Q.ara > K.cepAra) { Q.ara = -1; this.ser(); } return; } if (Q.hal !== 'dizer') return; if (this.veda > 2) { Q.hal = 'bitti'; return; }
    const i = d.m.yerde && d.tasiyan ? this.kartlar.indexOf(d.tasiyan) : -1; if (i < 0 || i !== Q.serili - 1 || Q.t < K.kartGelir) return; if (Q.serili === n - 1) { Q.ara = 0; d.duyur('desteBitti'); } else if (Q.serili < n) this.ser();
  }

  // --- Tepe ---

  private sonIlerle() {
    const S = this.son, { d } = this, { m } = d, Z = K.soz; S.t += ADIM; if (S.hal === 'cikti') { if (S.t >= (this.kisaCikis ? 0.5 : K.yalniz) && d.durum === 'oyun') d.bitir(); return; } if (S.hal === 'yok') { if (m.yerde && d.tasiyan === this.avuc) { S.hal = 'soz'; S.t = 0; this.inis = undefined; d.sapkaDon(false); this.sokuk.hal = 'bitti'; d.duyur('tepede'); } return; }
    if (S.hal === 'soz') { const k = this.gordu ? K.sozKisa : 1, gecti = (a: number) => S.t - ADIM < a * k && S.t >= a * k; if (gecti(Z.cozuldu)) d.duyur('mendilCozuldu'); if (gecti(Z.cozuldu + 0.35)) d.duyur('parmaklar'); if (gecti(Z.bagladi)) d.duyur('sozVerdi'); if (S.t >= Z.hazir * k) { this.kisaCikis = this.gordu; S.hal = 'hazir'; S.t = 0; this.gordu = true; d.duyur('hazir'); } }
    else if (S.hal === 'isikta' && d.s.durum === 'basta') { S.hal = 'hazir'; S.t = 0; }
  }

  // --- Sökük ---

  /** Yalnız son katta yükselir: ensesine kadar çabuk gelir, orada ağırlaşır. Duraksayana dokuz saniye kadar tanır, yakaladığına daha da çok. */
  private sokukIlerle() {
    const Q = this.sokuk, { d } = this, { m } = d; if (Q.hal !== 'gelir' || (Q.bekle -= ADIM) > 0) return; if (this.kurtar) { const g = this.kurtar.yer.y + 260; if (Q.y < g) { Q.y = min(g, Q.y + 520 * ADIM); return; } } // düşeni sökülmüş yere koymaz: Eldiven söküğü de iter
    const uzak = Q.y - (this.sonYer?.y ?? m.y); Q.v = yaklas(Q.v, d.durum !== 'oyun' ? 0 : uzak > K.sokukYakin ? K.sokukYetis / (1 + 0.5 * this.alindi) : K.sokukHiz / (1 + this.alindi), 500 * ADIM); Q.y -= Q.v * ADIM; if (m.yerde && m.y > Q.y - 4 && !this.kurtar) { this.alindi++; d.duyur('sokukAldi'); d.ikizDustu(); }
  }
}
