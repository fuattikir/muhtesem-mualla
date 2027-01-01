import { Aynalar } from './ayna';
import { Bardaklar, govdeler } from './bardak';
import type { Bolum, Havuz, Yer, Yol } from './bolum';
import { Cikis } from './cikis';
import { Derin } from './derin';
import { Pullar } from './pullar';
import { Halkalar } from './halka';
import { Ikiye } from './ikiye';
import { Isik } from './isik';
import { Kiliclar } from './kilic';
import { Kule } from './kule';
import { Kuslar } from './kus';
import { Tren } from './tren';
import { Ucus } from './ucus';
import { ADIM, BOY, DERIN, DOLUNAY, DUS_CARPAN, DUSME_SINIRI, EL, EN, EN_HIZLI_DUSUS, FIRLA_HIZI, G, HALKA, HOSGORU, IKIYE, IVME, KAY, KES_CARPAN, KOSU, KUS, SAPKA, SURE, TAMPON, TREN, V0, V0_BACAK, YAY } from './olcu';

export interface Girdi { sol: boolean; sag: boolean; zipla: boolean; sapka: boolean }
export const BOS: Girdi = { sol: false, sag: false, zipla: false, sapka: false };

export type Olay =
  | 'zipla' | 'indi' | 'at' | 'atamaz' | 'cik' | 'sapkaKondu' | 'sapkaSekti' | 'sapkaDondu' | 'harf' | 'bayrak'
  | 'kartTitredi' | 'kartDustu' | 'kartAtildi' | 'kartGeldi' | 'kartAcildi' | 'kartKapandi' | 'katCoktu' | 'tepe' | 'patladi' | 'kartSekti' | 'yirtildi'
  | 'bardagaGirdi' | 'bardaktanCikti' | 'sapkaGecti' | 'yildizGirdi' | 'bardakKaydi' | 'bildi' | 'bilemedi'
  | 'kalkti' | 'kapiGeliyor' | 'bariyerGeliyor' | 'makasGeliyor' | 'eveGirdi' | 'evdenCikti' | 'terlik' | 'tokat' | 'bariyereCarpti' | 'frenledi' | 'makasDondu' | 'kolTutuk' | 'kancaAldi' | 'sokuldu' | 'kirildi' | 'rayBitti'
  | 'kutuyaGirdi' | 'kutudanCikti' | 'bolundu' | 'birlesti' | 'kesildi' | 'sigmadi' | 'yapisik' | 'asildi' | 'ustIndi' | 'kapiAcildi' | 'kapiKapandi' | 'bantDurdu' | 'firladi'
  | 'pul' | 'pulDizisi' | 'kasaFirlatti' | 'kasaKirildi' | 'kulac' | 'sicradi' | 'nefesAz' | 'nefesAldi' | 'nefesBitti' | 'sapkaYuzdu' | 'muslukDondu' | 'hickirdi' | 'manikaCekti' | 'hapsirdi' | 'hapsucuk' | 'devCekti' | 'devHapsirdi' | 'kabarcikPatladi' | 'balonDegdi' | 'tipaCikti' | 'kapakKapandi' | 'kapakDayandi' | 'kapakPatladi' | 'selAldi'
  | 'kilicSaplandi' | 'kilicCikti' | 'kilicHamle' | 'batti' | 'yamayaKondu' | 'dikildi' | 'igneyeBindi' | 'sokulme' | 'sokukAldi' | 'sandikKapandi' | 'dansAdimi' | 'sandikBitti'
  | 'esyaGeldi' | 'esyaGitti' | 'nobetciUyandi' | 'nobetciUyudu' | 'nobetciItti' | 'nobetciDur' | 'askiyaTakildi' | 'pasaAldi' | 'pervaneGeldi' | 'pervaneKapti' | 'pervaneDagildi' | 'pervaneBirakti' | 'tanisma' | 'buyukKaybolus' | 'geriGetirdi' | 'pasaKaldirdi' | 'lambayaVardi' | 'isikGeldi'
  | 'dostTutar' | 'kolCarpti' | 'kolAsti' | 'kartTitredi' | 'kartDustu' | 'tahtaTitredi' | 'tahtaDustu' | 'catiCarpti'
  | 'veda' | 'desteBitti' | 'sonKart' | 'parmaklar' | 'sozVerdi' | 'gitti' | 'avucGeldi' | 'avucTuttu' | 'avucAtti' | 'avucKurtardi' | 'vapurAldi' | 'vapurAtti' | 'tramKalkti' | 'tramDurdu' | 'dostTuttu' | 'dostAtti' | 'tepede' | 'mendilCozuldu' | 'hazir' | 'isigaVardi'
  | 'kapida' | 'yanlisKapi' | 'dolapKapandi' | 'dolapAcildi'
  | 'kilPayi' | 'tuttu' | 'birakti' | 'savruldu' | 'telBitti' | 'sapkaTakildi' | 'ayrildi' | 'perdeAcildi'
  | 'kusKapti' | 'kusUrktu' | 'pasaKapti' | 'pasaUrktu' | 'bindi' | 'atladi' | 'carpti' | 'susam' | 'hamle' | 'simit' | 'sekti' | 'yaySekti' | 'golge' | 'elIndi' | 'elBuldu' | 'irkildi' | 'yakalandi' | 'dustu' | 'dogdu' | 'kovala' | 'oyalandi' | 'bitti';

export type ElDurumu = 'yok' | 'golge' | 'iner' | 'yoklar' | 'cekilir' | 'kovala' | 'oyalanir';

/** z: esneme (aşağı artı), u: ağırlığın yol üzerindeki yeri (0-1). */
export interface YolDurum extends Yol { z: number; vz: number; u: number }
const ESNEK = { kayak: { yuk: 4, w: 16, s: 0.3 }, kopru: { yuk: 15, w: 13, s: 0.2 }, yay: { yuk: 0, w: 27, s: 0.13 } };
const YAY_HIZI = { kucuk: Math.sqrt(2 * G * YAY.kucuk), buyuk: Math.sqrt(2 * G * YAY.buyuk), sapka: Math.sqrt(2 * SAPKA.g * YAY.sapka) };
/** Yolun x noktasındaki yüksekliği. */
export function yolY(k: YolDurum, x: number) {
  const u = Math.max(0, Math.min(1, (x - k.x) / (k.x2 - k.x))), p = Math.max(0.08, Math.min(0.92, k.u));
  return k.y + (k.y2 - k.y) * u + (k.sark ?? 0) * 4 * u * (1 - u) + k.z * Math.sin((Math.PI / 2) * Math.min(1, u < p ? u / p : (1 - u) / (1 - p)));
}
const egim = (k: Yol) => (k.y2 - k.y) / (k.x2 - k.x);

const YARI = EN / 2;
const kati = (t: Yer) => t.tur === 'zemin' || t.tur === 'sandik' || t.tur === 'yumusak' || t.tur === 'bardak' || t.tur === 'dolap' || t.tur === 'duvar' || t.tur === 'cam';
/** Camdan ve aynadan şapka geçer, beden geçmez. */
const sapkaGecer = (t: Yer) => t.tur === 'cam';
const sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const yaklas = (v: number, hedef: number, adim: number) => (v < hedef ? Math.min(hedef, v + adim) : Math.max(hedef, v - adim));

/** Oyunun kuralları. Çizimden habersizdir; her çağrıda tam 1/120 saniye ilerler. */
export class Dunya {
  t = 0;
  durum: 'oyun' | 'yakalandi' | 'dustu' | 'bitti' = 'oyun';
  durumSuresi = 0;
  bayrak = 0;
  yakalanma = 0;
  harfler: boolean[];
  yerler: Yer[];
  yollar: YolDurum[];
  m = { x: 0, y: 0, vx: 0, vy: 0, yon: 1, yerde: true, atis: 9, cikis: 9 };
  s = { durum: 'basta' as 'basta' | 'ucuyor' | 'yerde' | 'elde' | 'kusta' | 'halkada' | 'pervanede' | 'tutuldu', x: 0, y: 0, vx: 0, vy: 0, sure: 0 };
  e = { durum: 'yok' as ElDurumu, x: 0, y: 440, t: 0, havuz: -1, bekle: 0, tuttu: false };
  /** Son inişteki düşme hızı; ne kadar çömeleceğini belirler. */
  inisHizi = 0;
  /** Dolunaydan fırlayınca kısa süre hafifler. */
  hafif = 0;
  private hos = 0;
  private tampon = 0;
  private kesilir = false;
  private havadaAtti = false;
  private sapkaTampon = 0;
  private onceki: Girdi = BOS;
  private birikim = 0;
  private olaylar: Olay[] = [];
  private makara?: Yer;
  tasiyan?: Yer;
  sapkaTasiyan?: Yer;
  /** Mualla'nın ve şapkanın üstünde durduğu mendil yolu. */
  yol?: YolDurum;
  private sapkaYol?: YolDurum;
  private yayPay = 0;
  /** Bölüm bittikten sonraki kısa sahnede Mualla'nın hareketi. */
  gosteri: Girdi = BOS;
  readonly kus: Kuslar;
  readonly ucus: Ucus;
  readonly kule?: Kule;
  readonly bardak: Bardaklar;
  readonly halka: Halkalar;
  readonly ayna?: Aynalar;
  readonly tren?: Tren;
  readonly ikiye?: Ikiye;
  readonly derin?: Derin;
  readonly pullar?: Pullar;
  readonly kilic?: Kiliclar;
  readonly isik?: Isik;
  readonly cikis?: Cikis;
  /** Kaçışta Eldiven'in ayırdığı geçmiş halkalar; t: ne kadardır ayırıyor. */
  perdeler: { x: number; y: number; t: number }[] = [];

  constructor(readonly b: Bolum, baslangic: { bayrak: number; harfler: boolean[] } = { bayrak: 0, harfler: [] }) {
    this.yerler = [...b.yerler.map((y) => ({ ...y })), ...govdeler(b.bardaklar ?? [])];
    this.bardak = new Bardaklar(this, b.bardaklar, b.bulKarayi); this.halka = new Halkalar(this, b.halkalar, b.dolunaylar);
    this.yollar = (b.yollar ?? []).map((y) => ({ ...y, z: 0, vz: 0, u: 0.5 }));
    this.ucus = new Ucus(this, b.ucuslar);
    this.kus = new Kuslar(this, b.kuslar, b.pasa, b.simitler);
    this.makara = this.yerler.find((y) => y.tur === 'hareketli');
    if (b.kule) this.kule = new Kule(this, b.kule); if (b.odalar) this.ayna = new Aynalar(this, b.odalar); if (b.tren) this.tren = new Tren(this, b.tren); if (b.ikiye) this.ikiye = new Ikiye(this, b.ikiye); if (b.pullar) this.pullar = new Pullar(this, b.pullar); if (b.derin) this.derin = new Derin(this, b.derin); if (b.kilic) this.kilic = new Kiliclar(this, b.kilic); if (b.isik) this.isik = new Isik(this, b.isik); if (b.cikis) this.cikis = new Cikis(this, b.cikis);
    this.harfler = b.harfler.map((_, i) => baslangic.harfler[i] === true);
    this.bayrak = b.bayraklar[baslangic.bayrak] ? baslangic.bayrak : 0;
    this.yerlestir();
  }

  /** Biriken olayları verir ve listeyi boşaltır. */
  duyur(o: Olay) { this.olaylar.push(o); }
  al(): Olay[] { const o = this.olaylar; this.olaylar = []; return o; }

  /** Geçen gerçek süreyi sabit adımlara böler. Takılan karede en çok 0,1 saniye ilerler. */
  ilerle(sn: number, g: Girdi) {
    this.birikim += Math.min(sn, 0.1);
    while (this.birikim > ADIM - 1e-6) { this.adim(g); this.birikim -= ADIM; }
  }

  adim(g: Girdi) {
    this.t += ADIM;
    this.durumSuresi += ADIM;
    this.makaraIlerle(); this.yolIlerle(); this.tren?.once();
    const zb = g.zipla && !this.onceki.zipla, sb = g.sapka && !this.onceki.sapka;
    this.onceki = { ...g };
    if (this.durum === 'yakalandi' || this.durum === 'dustu') {
      if (this.durumSuresi >= SURE[this.durum]) this.dogur();
      return;
    }
    if (this.durum === 'bitti') g = this.gosteri; // bölüm sonunda Mualla'yı sahne yürütür
    this.m.atis += ADIM; this.m.cikis += ADIM;
    this.sapkaTampon -= ADIM;
    if (this.durum === 'oyun') {
      if (sb && !this.tren?.ev) this.sapkaBas();
      else if (this.sapkaTampon > 0 && this.m.yerde && this.s.durum === 'basta') this.sapkaBas(); // inmeden az önce basılmıştı
    }
    if (this.ucus.aktif) { this.ucus.ilerle(g); this.sapkaIlerle(); this.kus.ilerle(); if (this.durum === 'oyun') this.topla(); return; }
    if (this.kule && this.durum === 'oyun') { this.kule.ilerle(); if (this.kule.dusuyor) { this.kule.dus(g); this.sapkaIlerle(); if (this.durum === 'oyun') this.topla(); return; } }
    if (this.durum === 'oyun') this.bardak.ilerle();
    if (this.ikiye && this.durum === 'oyun') { this.ikiye.ilerle(); if (this.ikiye.kilitli || this.durum !== 'oyun') return; }
    if (this.ayna && this.durum === 'oyun') { this.ayna.ilerle(g); if (this.ayna.kilitli || this.durum !== 'oyun') return; }
    if (this.derin && this.durum === 'oyun') { this.derin.ilerle(); if (this.durum !== 'oyun') return; if (this.derin.mesgul) { if (this.derin.ucus) this.derin.uc(g); this.sapkaIlerle(); this.topla(); return; } }
    if (this.kilic && this.durum === 'oyun') { this.kilic.ilerle(); if ((this.durum as string) !== 'oyun') return; }
    if (this.isik && this.durum === 'oyun') { this.isik.ilerle(); if ((this.durum as string) !== 'oyun') return; }
    if (this.cikis && this.durum === 'oyun') { this.cikis.ilerle(); if ((this.durum as string) !== 'oyun') return; if (this.cikis.mesgul) { this.cikis.sur(g); this.sapkaIlerle(); if (this.durum === 'oyun') this.topla(); return; } }
    const kilit = this.kule?.kilitli || this.bardak.kilitli || !!this.tren?.ev || !!this.isik?.kilitli; const asili = !!this.halka.el; this.halka.salin(); if (asili) this.halka.sallan(g, zb); else if (!this.bardak.icinde) this.hareket(kilit || (this.tren?.sersem ?? this.kilic?.sersem ?? this.cikis?.sersem ?? 0) > 0 ? BOS : g, zb && !kilit && this.durum === 'oyun'); if (!asili && this.halka.var) this.halka.yokla();
    this.tren?.sonra(); this.ikiye?.sonra(); this.kilic?.sonra(); this.bardak.sapka(); this.halka.sapka(); this.sapkaIlerle(); this.kule?.sapka(); this.tren?.sapka(); this.ikiye?.sapka();
    this.kus.ilerle();
    this.elIlerle();
    this.topla();
    if (this.durum === 'oyun' && this.m.y > (this.b.dusme ?? DUSME_SINIRI)) this.gec('dustu');
    if (this.durum === 'oyun' && this.m.x >= this.b.bitis && this.m.yerde) { this.sapkaDon(false); this.gec('bitti'); }
  }

  yakala() { this.gec('yakalandi'); }
  /** Yansıması düşen de baştan başlar. */
  ikizDustu() { this.gec('dustu'); }
  /** Bardaktan fırlayınca: zıplama kesilmez, şapka havada yeniden atılabilir. */
  havalandir() { this.hafif = 0; this.m.yerde = false; this.kesilir = false; this.hos = this.tampon = 0; this.havadaAtti = false; this.tasiyan = this.yol = undefined; }
  /** Suda şapka yere basmadan da yeniden atılabilir. */
  sudaYenile() { this.havadaAtti = false; }
  bitir() { this.sapkaDon(false); this.gec('bitti'); }
  /** Eldiven dikişi bitirince, bekleyen oyuncu şapkadan çıkar. */
  sapkadanCik() { if (this.s.durum !== 'basta') this.sapkaBas(); }
  private gec(d: 'yakalandi' | 'dustu' | 'bitti') {
    this.durum = d; this.durumSuresi = 0; this.olaylar.push(d);
    this.halka.dusur(); if (d !== 'bitti') this.yakalanma++;
  }

  private yerlestir() {
    const b = this.b.bayraklar[this.bayrak];
    Object.assign(this.m, { x: b.x, y: b.y, vx: 0, vy: 0, yon: 1, yerde: true, atis: 9, cikis: 9 });
    Object.assign(this.s, { durum: 'basta', vx: 0, vy: 0, sure: 0 });
    Object.assign(this.e, { durum: 'yok', t: 0, havuz: -1, bekle: 0.8, tuttu: false });
    this.havadaAtti = false; this.hos = HOSGORU; this.tampon = this.sapkaTampon = 0; this.tasiyan = this.sapkaTasiyan = undefined; this.yol = this.sapkaYol = undefined; this.yayPay = 0; this.ucus.sifirla(); this.kus.sifirla(); this.kule?.sifirla(); this.bardak.sifirla(); this.halka.sifirla(); this.ayna?.sifirla(); this.tren?.sifirla(); this.ikiye?.sifirla(); this.derin?.sifirla(); this.kilic?.sifirla(); this.isik?.sifirla(); this.cikis?.sifirla(); this.pullar?.sifirla(); this.perdeler = (this.b.perdeler ?? []).map((q) => ({ ...q, t: q.x < b.x ? 9 : 0 }));
  }

  /** Oyuncu isteyince son lambadan yeniden başlatır. */
  sonBayrak() { if (this.durum !== 'bitti') this.dogur(); }

  private dogur() { this.yerlestir(); this.durum = 'oyun'; this.durumSuresi = 0; this.olaylar.push('dogdu'); }

  private makaraIlerle() {
    if (!this.makara || !this.b.makara) return;
    const { x0, x1, hiz, bekle } = this.b.makara, yol = (x1 - x0) / hiz, p = this.t % (2 * (yol + bekle));
    const x = p < bekle ? x0 : p < bekle + yol ? x0 + (p - bekle) * hiz : p < 2 * bekle + yol ? x1 : x1 - (p - 2 * bekle - yol) * hiz;
    const dx = x - this.makara.x;
    this.makara.x = x;
    if (this.tasiyan === this.makara && this.durum === 'oyun') this.m.x += dx;
    if (this.sapkaTasiyan === this.makara && this.s.durum === 'yerde') this.s.x += dx;
  }

  /** Mendiller ağırlıkla esner, bırakılınca sallanarak durur. */
  private yolIlerle() {
    for (const k of this.yollar) {
      const e = ESNEK[k.tur], ustte = this.yol === k; if (ustte) k.u = (this.m.x - k.x) / (k.x2 - k.x);
      k.vz += (e.w * e.w * ((ustte ? e.yuk : 0) - k.z) - 2 * e.s * e.w * k.vz) * ADIM; k.z += k.vz * ADIM;
    }
  }
  /** Şapkası kuştayken havada kulaklarıyla süzülür. */
  get suzuluyor() { return this.s.durum === 'kusta' && !this.m.yerde; }
  /** Şelaleden aşağı mı kayıyor? */
  get kayiyor() { return this.yol?.tur === 'kayak' ? this.yol : undefined; }

  // --- Mualla ---

  private hareket(g: Girdi, ziplaBasildi: boolean) {
    const m = this.m, yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0), suda = this.derin?.suda ?? false, kosu = suda ? DERIN.kosu : this.ikiye?.ayri ? IKIYE.kosu : KOSU;
    if (yon) m.yon = yon;
    const ivme = suda ? DERIN.ivme : yon ? (m.yerde ? IVME.yer : IVME.hava) : m.yerde ? IVME.durYer : IVME.durHava, kay = this.kayiyor;
    if (kay) { const asagi = Math.sign(egim(kay)); m.yon = asagi; m.vx = yaklas(m.vx, asagi * (yon === -asagi ? KAY.yavas : KAY.hiz), KAY.ivme * ADIM); }
    else if (Math.abs(m.vx) > kosu && yon !== -Math.sign(m.vx)) m.vx = yaklas(m.vx, Math.sign(m.vx) * kosu, (m.yerde ? KAY.yerSonum : this.hafif > 0 ? 40 : KAY.havaSonum) * ADIM); // kayıştan gelen hız yavaş söner
    else m.vx = yaklas(m.vx, yon * kosu, ivme * ADIM);
    this.hos = m.yerde ? HOSGORU : this.hos - ADIM;
    this.tampon = ziplaBasildi ? TAMPON : this.tampon - ADIM; this.yayPay -= ADIM;
    if (ziplaBasildi && this.yayPay > 0) { m.vy = -YAY_HIZI.buyuk; this.yayPay = this.tampon = 0; } // sektikten hemen sonra basmak da sayılır
    const kulac = suda ? this.derin!.kulac(g.zipla, ziplaBasildi) : undefined; if (kulac !== undefined) { m.vy = kulac; m.yerde = false; this.kesilir = false; this.hos = this.tampon = 0; this.tasiyan = this.yol = undefined; }
    else if (!suda && this.tampon > 0 && this.hos > 0) {
      m.vy = this.ikiye?.ayri ? -V0_BACAK : -V0; m.yerde = false; this.kesilir = true; this.hos = this.tampon = 0; this.tasiyan = this.yol = undefined;
      this.olaylar.push('zipla');
    }
    this.hafif = m.yerde ? 0 : this.hafif - ADIM;
    const carpan = this.hafif > 0 ? DOLUNAY.cekim : m.vy < 0 ? (this.kesilir && !g.zipla ? KES_CARPAN : 1) : DUS_CARPAN;
    if (suda) m.vy = this.derin!.agirlik(m.vy); else m.vy = Math.min(EN_HIZLI_DUSUS, m.vy + G * carpan * ADIM); if (this.suzuluyor && m.vy > KUS.suzulme) m.vy = Math.max(KUS.suzulme, m.vy - 4200 * ADIM);

    const onceX = m.x;
    m.x += m.vx * ADIM;
    if (this.yol) {
      const k = this.yol;
      if (m.x >= k.x && m.x <= k.x2) { m.y = yolY(k, m.x); m.vy = 0; m.yerde = true; this.havadaAtti = false; return; }
      m.y = m.x > k.x2 ? k.y2 : k.y; m.vy = k.tur === 'kayak' ? Math.max(0, egim(k) * m.vx) * 0.8 : 0; this.yol = undefined; // yolun ucundan devam eder
    }
    for (const y of this.yerler) if (kati(y) && this.kesisir(m.x, m.y, y)) {
      m.x = m.x < y.x + y.en / 2 ? y.x - YARI : y.x + y.en + YARI; m.vx = 0;
    }
    const sol = (this.b.sol ?? 0) + YARI - 134, sag = this.b.en + 120 - YARI; if (m.x < sol) m.x = sol; else if (m.x > sag) m.x = sag; // kameranın gösterdiği yerden çıkılmaz

    const once = m.y, havada = !m.yerde, hiz = m.vy;
    m.y += m.vy * ADIM; m.yerde = false;
    if (m.vy >= 0) {
      let ust: Yer | undefined;
      for (const y of this.yerler) if (m.x + YARI > y.x + 0.01 && m.x - YARI < y.x + y.en - 0.01 && once <= y.y + 0.01 && m.y >= y.y && (!ust || y.y < ust.y)) ust = y;
      if (ust) {
        m.y = ust.y; m.vy = 0; m.yerde = true; this.tasiyan = ust; this.havadaAtti = false; this.kesilir = false;
        if (havada) { this.inisHizi = hiz; this.olaylar.push('indi'); }
      } else this.tasiyan = undefined;
      this.yolaBas(g, once, onceX, hiz, havada, ust);
    } else for (const y of this.yerler) if (kati(y) && this.kesisir(m.x, m.y, y)) { m.y = y.y + y.boy + this.boy; m.vy = 0; }
  }
  /** Mualla'nın boyu; yalnız bacakları kalınca kısalır. */
  get boy() { return this.ikiye?.boy ?? BOY; }

  /** Havadan mendile iner, zeminden mendile yürür ya da gergin mendilden seker. */
  private yolaBas(g: Girdi, once: number, onceX: number, hiz: number, havada: boolean, ust?: Yer) {
    const m = this.m;
    for (const k of this.yollar) {
      if (m.x < k.x || m.x > k.x2) continue;
      const yy = yolY(k, m.x);
      if (ust) { if (k.tur !== 'yay' && yy >= m.y - 0.5 && yy - m.y < 7) { this.yol = k; this.tasiyan = undefined; m.y = yy; return; } continue; }
      if (once > yolY(k, onceX) + 2 || m.y < yy) continue;
      m.y = yy; k.u = (m.x - k.x) / (k.x2 - k.x); this.havadaAtti = false;
      if (k.tur === 'yay') {
        const buyuk = g.zipla || this.tampon > 0; m.vy = -(buyuk ? YAY_HIZI.buyuk : YAY_HIZI.kucuk); m.yerde = false; this.kesilir = false; this.hos = this.tampon = 0; this.yayPay = buyuk ? 0 : YAY.pay; k.vz += 980; this.inisHizi = hiz; this.olaylar.push(buyuk ? 'yaySekti' : 'sekti'); return;
      }
      this.yol = k; this.tasiyan = undefined; m.vy = 0; m.yerde = true; this.kesilir = false; k.vz += hiz * (k.tur === 'kopru' ? 0.34 : 0.1);
      if (havada) { this.inisHizi = hiz; this.olaylar.push('indi'); }
      return;
    }
  }

  private kesisir(x: number, y: number, k: Yer) {
    return x + YARI > k.x + 0.01 && x - YARI < k.x + k.en - 0.01 && y > k.y + 0.01 && y - this.boy < k.y + k.boy - 0.01;
  }

  // --- Şapka ---

  /** Şapka düğmesi şu an bir işe yarar mı? Işınlandıktan sonra yeniden atmak için yere basmak gerekir. */
  get sapkaHazir() { return !this.ucus.aktif && !this.cikis?.mesgul && !this.derin?.mesgul && !this.kule?.kilitli && !this.kule?.dusuyor && (this.s.durum !== 'basta' || this.m.yerde || !this.havadaAtti); }

  private sapkaBas() {
    const { m, s } = this;
    if (this.derin?.mesgul || this.ayna?.kilitli || this.ucus.aktif || this.kule?.kilitli || this.kule?.dusuyor || this.bardak.icinde || this.bardak.kilitli || this.bardak.sec() || this.kus.bin() || this.kilic?.bekle() || this.isik?.mesgul || this.isik?.bekle() || this.cikis?.bas()) return;
    if (this.ikiye?.ayri) return this.ikiye.cagir();
    if (!this.sapkaHazir) { this.sapkaTampon = TAMPON; this.olaylar.push('atamaz'); return; }
    this.sapkaTampon = 0;
    if (s.durum === 'basta') {
      const arkaya = this.tren && this.tren.arkaya >= 0 ? this.tren.arkaHedef : undefined; if (!m.yerde) this.havadaAtti = true;
      Object.assign(s, { durum: 'ucuyor', x: m.x + m.yon * 8, y: m.y - SAPKA.elYuksekligi, vx: m.yon * (SAPKA.vx + Math.max(0, m.vx * m.yon - KOSU)), vy: -SAPKA.vy, sure: 0 }); if (this.halka.el) { s.vx = m.yon * HALKA.atisX + m.vx * 0.35; s.vy = -HALKA.atisY + Math.min(0, m.vy * 0.35); this.havadaAtti = false; } // sallanırken halkanın hızı şapkaya geçer
      if (arkaya !== undefined) { m.yon = -1; s.x = m.x - 8; s.vx = (arkaya - s.x) / ((SAPKA.vy + Math.sqrt(SAPKA.vy ** 2 + 2 * SAPKA.g * Math.max(8, TREN.cati - s.y))) / SAPKA.g); } // kancanın yanında şapka hep arkaya, Eldiven'in vagonuna gider
      this.ikiye?.nisan(); this.derin?.nisan(); this.kilic?.nisan(); this.isik?.nisan(); this.cikis?.nisan(); this.sapkaTasiyan = this.sapkaYol = undefined; m.atis = 0; this.olaylar.push('at');
      return;
    }
    if (this.halka.sapkada && (s.durum === 'halkada' || s.durum === 'elde')) { const irkil = s.durum === 'elde'; m.cikis = 0; this.halka.sapkadanCik(); s.durum = 'basta'; this.olaylar.push('cik'); if (irkil) this.elIrkil(); return; }
    if (this.ikiye?.kesik) { this.ikiye.sapkadan(s.x, s.y); s.durum = 'basta'; if (this.e.durum === 'oyalanir') this.elIrkil(); return; }
    this.halka.dusur(); const elde = s.durum === 'elde', kusta = s.durum === 'kusta', yer = this.derin?.cikis(s.x, s.y) ?? this.bosYer(s.x, s.y);
    m.x = yer.x; m.y = yer.y; m.vy = -FIRLA_HIZI * (this.kilic?.gergin(s.x, s.y) ?? 1); m.vx = this.derin?.cikisHizi ?? 0; m.yerde = false; m.cikis = 0;
    this.kesilir = false; this.hos = 0; this.tampon = 0; this.tasiyan = this.yol = undefined; this.havadaAtti = !kusta; // kuştan çıkınca şapka havada yeniden atılabilir
    s.durum = 'basta'; this.olaylar.push('cik'); this.isik?.cikti(); this.cikis?.cikti();
    if (elde || this.e.durum === 'oyalanir') this.elIrkil();
  }

  /** Mualla'nın sığdığı en yakın nokta. */
  private bosYer(x: number, y: number) {
    const dolu = (a: number, b: number) => this.yerler.some((k) => kati(k) && this.kesisir(a, b, k));
    for (let r = 0; r <= 64; r += 4) for (const [a, b] of [[0, 0], [0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1]]) {
      if (!dolu(x + a * r, y + b * r)) return { x: x + a * r, y: y + b * r };
    }
    return { x: this.m.x, y: this.m.y };
  }

  sapkaDon(duyur = true) {
    if (this.s.durum === 'basta') return;
    this.halka.sapkada = undefined; this.derin?.birak(); this.kilic?.birak(); this.isik?.birak(); this.cikis?.birak(); this.s.durum = 'basta'; this.sapkaTasiyan = this.sapkaYol = undefined;
    if (duyur) this.olaylar.push('sapkaDondu');
  }

  private sapkaIlerle() {
    const s = this.s;
    if (s.durum === 'basta') { s.x = this.m.x; s.y = this.m.y; return; }
    if (s.durum === 'elde' || s.durum === 'kusta') return;
    s.sure += ADIM; if (s.durum === 'halkada') { this.halka.sapkaTasi(); if (s.sure > HALKA.sapkaOmur) this.sapkaDon(); return; }
    if (this.derin?.sapkaIlerle() || this.kilic?.sapkaIlerle() || this.isik?.sapkaIlerle() || this.cikis?.sapkaIlerle()) return;
    const yol = this.sapkaYol;
    if (s.durum === 'yerde') { if (yol) s.y = yolY(yol, s.x); if (s.sure > SAPKA.omur) this.sapkaDon(); return; }
    if (s.sure > 6 || Math.abs(s.x - this.m.x) > (this.b.bardaklar ? 1500 : SAPKA.enUzak)) return this.sapkaDon();
    if (yol) { // şelaleden aşağı kayar
      s.vx = yaklas(s.vx, Math.sign(egim(yol)) * KAY.sapka, 900 * ADIM); s.x += s.vx * ADIM; s.y = yolY(yol, s.x);
      if (s.x < yol.x || s.x > yol.x2) { s.vy = egim(yol) * s.vx; this.sapkaYol = undefined; }
      return;
    }
    s.vy += SAPKA.g * ADIM;
    s.x += s.vx * ADIM;
    for (const y of this.yerler) if (kati(y) && !sapkaGecer(y) && s.x + SAPKA.yari > y.x && s.x - SAPKA.yari < y.x + y.en && s.y > y.y + 0.01 && s.y - SAPKA.boy < y.y + y.boy) {
      s.x = s.x < y.x + y.en / 2 ? y.x - SAPKA.yari : y.x + y.en + SAPKA.yari; s.vx *= -0.3; this.olaylar.push('sapkaSekti');
    }
    const once = s.y;
    s.y += s.vy * ADIM;
    if (s.vy > 0) for (const y of this.yerler) if (!sapkaGecer(y) && s.x + 8 > y.x && s.x - 8 < y.x + y.en && once <= y.y + 0.01 && s.y >= y.y) {
      s.y = y.y; s.vx = s.vy = 0; s.durum = 'yerde'; s.sure = 0; this.sapkaTasiyan = y; this.olaylar.push('sapkaKondu'); return;
    }
    if (s.vy > 0) for (const k of this.yollar) {
      if (s.x < k.x || s.x > k.x2) continue;
      const yy = yolY(k, s.x); if (once > yy + 3 + Math.abs(egim(k) * s.vx * ADIM) || s.y < yy) continue;
      s.y = yy; k.u = (s.x - k.x) / (k.x2 - k.x); this.olaylar.push(k.tur === 'yay' ? 'sapkaSekti' : 'sapkaKondu');
      if (k.tur === 'yay') { s.vy = -YAY_HIZI.sapka; s.vx *= 0.35; k.vz += 260; } else { this.sapkaYol = k; k.vz += 70; if (k.tur === 'kopru') { s.vx = s.vy = 0; s.durum = 'yerde'; s.sure = 0; } }
      return;
    }
    if (s.y > (this.b.dusme ?? DUSME_SINIRI)) this.sapkaDon();
  }

  // --- Eldiven: her zaman şapkanın olduğu yere gider ---

  private get hedef() { if (this.ikiye?.ayri) return this.ikiye.u; return this.s.durum === 'basta' ? { x: this.m.x, y: this.m.y, vx: this.m.vx } : { x: this.s.x, y: this.s.y, vx: this.s.vx }; }

  private el(d: ElDurumu, olay?: Olay) { this.e.durum = d; this.e.t = 0; if (olay) this.olaylar.push(olay); }

  private elIrkil() {
    this.e.tuttu = false;
    this.olaylar.push('irkildi');
    if (this.e.durum !== 'oyalanir') this.el('cekilir'); else this.e.t = 0;
  }

  private elIlerle() {
    const e = this.e, s = this.s;
    if (this.durum !== 'oyun' || this.kule) return; // kulede Eldiven'i kule yönetir
    e.t += ADIM;
    if (e.durum === 'kovala' || e.durum === 'oyalanir') return this.kovala();
    if (this.tren ? this.tren.gelir : this.m.x >= this.b.kacis && this.m.x < (this.b.kacisSonu ?? 1e9)) { e.x = this.m.x - (this.b.kovala?.geri ?? EL.kovalaGeri); e.y = this.zeminde(this.m.x) < 900 ? this.zeminde(this.m.x) : this.m.y; e.tuttu = false; if (s.durum === 'elde') s.durum = 'yerde'; return this.el('kovala', 'kovala'); }
    const h = this.b.havuzlar[e.havuz], hedef = this.hedef;
    switch (e.durum) {
      case 'yok': {
        e.bekle -= ADIM;
        const i = this.b.havuzlar.findIndex((p) => this.isikVar(p) && !(p.halka !== undefined && s.durum === 'ucuyor') && hedef.x >= p.x && hedef.x <= p.x + p.en);
        if (i >= 0 && e.bekle <= 0) { e.havuz = i; e.x = hedef.x; e.y = this.elYeri(hedef.x); this.el('golge', 'golge'); }
        break;
      }
      case 'golge': {
        const onde = hedef.x + hedef.vx * EL.iner;
        if (hedef.x > h.x - 60 && hedef.x < h.x + h.en + 60) e.x = sinirla(onde, h.x + 20, h.x + h.en - 20);
        if (e.t >= h.golge) this.el('iner');
        break;
      }
      case 'iner': {
        if (e.t < EL.iner) break;
        // Işığın dışındaki hiçbir şeye dokunmaz.
        const takili = h.halka !== undefined && this.halka.kilitliSapka === h.halka, isikta = (x: number) => (takili && x === s.x) || x > h.x - 6 && x < h.x + h.en + 6 && Math.abs(x - e.x) < EL.kavrama;
        if (s.durum !== 'basta' && isikta(s.x)) {
          if (this.halka.sapkada) e.x = s.x; Object.assign(s, { durum: 'elde', x: e.x, y: this.halka.sapkada ? s.y : e.y, vx: 0, vy: 0, sure: 0 }); e.tuttu = true; this.el('yoklar', 'elBuldu');
        } else if (s.durum === 'basta' && isikta(this.m.x)) this.gec('yakalandi');
        else this.el('yoklar', 'elIndi');
        break;
      }
      case 'yoklar':
        if (e.tuttu && this.halka.kilitliSapka >= 0 && e.t >= HALKA.ayirma) this.halka.ayir(this.halka.kilitliSapka); // geçmiş halkaları kırmadan ayırır
        if (s.durum === 'elde' && this.halka.sapkada) { this.halka.sapkaTasi(); e.x = s.x; e.y = s.y; } // ayırdığı halkayı yeni yıldızına kendi taşır
        if (e.t < (e.tuttu ? (this.halka.sapkada ? HALKA.yoklar : EL.yoklar) : EL.bosYoklar)) break;
        // Bırakılan şapka, Eldiven yeniden uzanmadan Mualla'ya döner.
        if (s.durum === 'elde') { if (this.halka.sapkada) this.sapkaDon(); else { s.durum = 'yerde'; s.sure = SAPKA.omur - 1; } }
        e.tuttu = false; this.el('cekilir');
        break;
      case 'cekilir':
        if (e.t >= EL.cekilir) { e.bekle = EL.bekle; this.el('yok'); }
    }
  }

  /** Geçmiş halkanın ışığı, halka ayrılınca söner. */
  isikVar(p: Havuz) { return p.halka === undefined || this.halka.halkalar[p.halka].kilitli; }
  /** Eldiven'in ineceği yükseklik: zemin, boşluktaysa halkadaki şapka ya da Mualla. */
  private elYeri(x: number) { const z = this.zeminde(x); return this.halka.sapkada ? this.s.y : z < 900 || !this.halka.var ? z : this.m.y; }
  private zeminde(x: number) { return Math.min(...this.yerler.filter((y) => y.tur === 'zemin' && x >= y.x && x <= y.x + y.en).map((y) => y.y), ...this.yollar.filter((k) => x >= k.x && x <= k.x2).map((k) => yolY(k, x)), 900); }

  private kovala() {
    const e = this.e, s = this.s, m = this.m;
    if (m.x > (this.b.kacisSonu ?? 1e9) && m.yerde) return this.el('cekilir', 'irkildi');
    if (this.bardak.icinde || (e.durum === 'kovala' && e.t < (this.b.kovala?.nefes ?? 0))) return;
    if (this.tren?.goturdu) return; // kopan vagonda kaldı
    if (this.tren?.evre === 'bosluk') { const v = this.tren.s.vagonlar.at(-1)!; e.y = yaklas(e.y, TREN.cati, 700 * ADIM); e.x = yaklas(e.x, v.x + 14, 460 * ADIM); return; } // son vagonun arkasına yapışır
    if (e.durum === 'oyalanir') { if (e.t >= (this.tren ? TREN.oyala : EL.oyalanir)) { this.sapkaDon(); this.el('kovala'); } return; }
    // Geçmiş halkaların önünde durur, kırmadan ayırır, sonra devam eder.
    const P = this.perdeler.find((q) => q.t < HALKA.perde && e.x >= q.x - 62); if (P) { if (P.t === 0) this.olaylar.push('perdeAcildi'); P.t += ADIM; e.y = yaklas(e.y, P.y, 500 * ADIM); return; }
    const sabit = this.halka.sabitX, hedef = sabit === undefined ? this.hedef : { ...this.hedef, x: sabit }, { hiz, enUzak, yetis, ucar } = this.tren?.sonKovala ? { ...this.b.kovala!, hiz: 175, enUzak: 158 } : this.b.kovala ?? { hiz: EL.kovalaHizi, enUzak: EL.kovalaEnUzak, yetis: EL.yetisHizi, ucar: false }, zemin = this.zeminde(e.x), yer = zemin < 900 && !(this.halka.var && zemin > m.y + 70) ? zemin : ucar ? Math.min(560, m.y + (sabit === undefined ? 60 : 20)) : 900; if (yer < 900) e.y = yaklas(e.y, yer, 700 * ADIM);
    if (this.ikiye?.ayri && this.ikiye.ayriT < IKIYE.elSasar) return; // iki parçayı görünce bir an şaşırır
    // Mualla'nın ensesinden ayrılmaz; ama şapka başka yerdeyse şapkaya gider, sonra hızla yetişir.
    const geride = s.durum === 'basta' && hedef.x - e.x > enUzak, engel = this.perdeler.find((q) => q.t < HALKA.perde && q.x - 61 > e.x);
    e.x = geride ? Math.max(e.x + yetis * ADIM, hedef.x - (this.b.kovala?.isinla ?? 420)) : yaklas(e.x, hedef.x, (this.tren && s.durum !== 'basta' ? TREN.atilis : this.ikiye?.ayri ? IKIYE.elHiz : hiz) * ADIM); if (engel) e.x = Math.min(e.x, engel.x - 61.9); if (this.tren?.cekinir && s.durum === 'basta') e.x = Math.min(e.x, Math.max(m.x - 135, e.x - 420 * ADIM));
    // Gökyüzünde şapka kuştayken Mualla'nın içinden geçmez, bir adım arkasında bekler.
    if (ucar && s.durum !== 'basta' && m.x > e.x - 60) e.x = Math.min(e.x, Math.max(m.x - 128, e.x - 400 * ADIM));
    if (s.durum === 'yerde' && Math.abs(s.x - e.x) < 30) return this.el('oyalanir', 'oyalandi');
    if (s.durum === 'basta' && !(this.tren?.ev || (this.tren && m.y < e.y - 130)) && (sabit === undefined ? Math.abs(hedef.x - e.x) < EL.kavrama : sabit - e.x < HALKA.kavrama)) this.gec('yakalandi');
  }

  // --- Harfler ve bayraklar ---

  private topla() {
    const { m, s } = this; this.pullar?.ilerle();
    this.b.harfler.forEach((sabit, i) => {
      if (this.harfler[i] || (sabit.dususte && !this.kule?.dusuyor)) return; const h = sabit.dususte ? { ...sabit, ...this.kule!.harf } : sabit;
      const pay = h.postaci ? 18 : h.dususte ? 8 : 0, degdi = Math.abs(h.x - m.x) < 32 + pay && h.y > m.y - this.boy - 16 - pay && h.y < m.y + 16 + pay, ust = this.ikiye?.ayri && Math.abs(h.x - this.ikiye.u.x) < 32 && Math.abs(h.y - this.ikiye.u.y + 20) < 36;
      const sapka = (s.durum === 'ucuyor' || s.durum === 'kusta') && Math.abs(h.x - s.x) < 30 && Math.abs(h.y - s.y + 9) < 30;
      if (degdi || sapka || ust) { this.harfler[i] = true; this.olaylar.push('harf'); if (!degdi && this.kule) this.sapkaDon(); } // kulede şapka harfi kapıp hemen döner
    });
    if (this.kule) { const n = m.yerde ? this.b.bayraklar.findIndex((q) => Math.abs(m.y - q.y) < 4) : -1; if (n > this.bayrak) { this.bayrak = n; this.olaylar.push('bayrak'); } return; } // dikey bölümde lambanın katına çıkmak yeter
    if (this.derin) { // yüzerek üstünden geçilen lamba da yanar
      for (let i = this.b.bayraklar.length - 1; i > this.bayrak; i--) { const q = this.b.bayraklar[i]; if (!this.derin.mesgul && m.x > q.x - 24 && m.x < q.x + 260 && m.y < q.y + 4 && m.y > q.y - 200) { this.bayrak = i; this.olaylar.push('bayrak'); break; } }
      return;
    }
    if (this.cikis) { // atlanan lamba da, katına basınca yanar
      if (m.yerde) for (let i = this.b.bayraklar.length - 1; i > this.bayrak; i--) { const q = this.cikis.s.katlar[i]; if (m.x > q.x - 16 && m.x < q.x2 + 16 && Math.abs(m.y - q.y) < 4) { this.bayrak = i; this.olaylar.push('bayrak'); break; } }
      return;
    }
    if (this.tren) { // lambanın üstünden atlanabilir: vagonuna basmak yeter
      if (m.yerde) for (let i = this.b.bayraklar.length - 1; i > this.bayrak; i--) { const q = this.b.bayraklar[i]; if (m.x > q.x - 24 && m.x < q.x + 300 && Math.abs(m.y - q.y) < 4) { this.bayrak = i; this.olaylar.push('bayrak'); break; } }
      return;
    }
    const b = this.b.bayraklar[this.bayrak + 1];
    if (b && m.yerde && m.x >= b.x && Math.abs(m.y - b.y) < 4) { this.bayrak++; this.olaylar.push('bayrak'); }
  }
}
