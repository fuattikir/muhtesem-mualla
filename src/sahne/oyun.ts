import * as Phaser from 'phaser';
import { afisYaz } from '../afis';
import { araYazi } from '../arayazi';
import { numarayaGec } from '../gecis';
import type { Resimlik } from '../resimlik';
import { Ipucu13 } from '../oyun/ipucu13';
import { numara, oynanir } from '../oyun/bolumler';
import { ISLER9 } from '../oyun/bolum9';
import { oyna } from '../oyun/bot';
import { BOS, Dunya, yolY, type Girdi, type Olay } from '../oyun/dunya';
import { DIP, esKadraj, izlenen, kadraj, TABAN, ZEMIN_ORANI, type Kadraj, kusGorus, kusSol } from '../oyun/kamera';
import { TREN, ADIM, EL, HALKA, KULE, SURE } from '../oyun/olcu';
import { defter } from '../kayit';
import { SALLAN, ASILI, AT, BAGLA, BIN, CEK, CIK, DUR, DUS_ACIK, FREN, HAVA, KAY, KORKU, KOS, SABIRSIZ, SELAM, SELAM_SAPKA, SEVIN, SUZUL, TIRMAN, YUZ } from '../cizim/pozlar';
import type { Nokta } from '../cizim/firca';
import { KARE, type Poz } from '../cizim/mualla';
import { bitisiYaz } from '../menu';
import { ElKukla, Kukla } from './kukla';
import { Mendiller, SarkanMendil } from './mendiller';
import { KusCizim } from './kuslar';
import { Iris, Suslar } from './sus';
import { TEMA, type Tema } from './tema';
import { BardakCizim } from './bardak';
import { AYNA_ODA_EN, AynaCizim } from './ayna';
import { KutuCizim } from './kutu';
import { DipCizim } from './dip';
import { CikisCizim, TANITIM } from './cikis';
import { SonSahne } from './sahne13';
import { KilicCizim } from './kilic';
import { VapurCizim } from './vapur';
import { TrenCizim } from './tren';
import { HalkaCizim } from './halka';
import { KuleCizim } from './kule';
import { Postaci } from './postaci';
import { UcusCizim } from './ucus';
import type { Kumanda } from './girdi';
import { Kunye, Patlak, Teyel, type Simge } from './vurgu';
import { Arka, calar, GORUS, kur, Parcaciklar, PX, RENK, sinirla } from './ortak';

/** Daha önce bulunmuş harfin saydamlığı: sahnede ve köşedeki göstergede. */
const ESKI = 0.34, ESKI_G = 0.5;
const BAGLAMA = 1.5; // bölüm başında kulaklarını bağlama süresi
const KENAR: Record<string, [number, number]> = { sandik: [4, 4], kart: [4, 4], siginak: [16, 4], yumusak: [8, 4], hareketli: [4, 194], direk: [4, 4] };

export class Oyun extends Phaser.Scene {
  d!: Dunya;
  /** Oynanan numara (1-13) ve görünüşü. */
  no = 1;
  private tema!: Tema;
  private mendiller!: Mendiller;
  private kuslar!: KusCizim;
  private ucusC!: UcusCizim;
  private kuleC?: KuleCizim;
  private bardakC?: BardakCizim;
  private halkaC?: HalkaCizim;
  private aynaC?: AynaCizim;
  private trenC?: TrenCizim;
  private kutuC?: KutuCizim;
  private vapurC?: VapurCizim;
  private dipC?: DipCizim;
  private cikisC?: CikisCizim; private sonC?: SonSahne;
  private kilicC?: KilicCizim; /** 11. bölümün bitişinde ışığa inerken küçülür. */ private kuculen = 1;
  private esVar = false;
  private susamSayisi = 0;
  /** Şapkadan çıkmadan önce durduğu yer: orada bir duman kalır. */
  private catiYeri = { x: 0, y: 0 };
  private susamT = 0;
  /** Kuş ipuçları: kaç kez kuştan çıkıldı. */
  private kusCikis = 0;
  private kusVurgu = '';
  /** 3. bölümün sonunda Eldiven'in ve şapkanın sahnedeki yeri. */
  private final?: { oyuk?: Phaser.GameObjects.Ellipse; /** Mualla'nın pozu sahneden verilir. */ poz?: [string, (t: number) => Poz, number]; ex: number; ey: number; kapa: number; z?: number; aci?: number; olcek?: number; sapka?: { x: number; y: number; a: number }; an: number; /** Kartlardan çıkarken Mualla'nın ve kameranın yeri. */ m?: { x: number; y: number; vy: number }; kam?: { x: number; gorus: number; ky: number; /** Plan değişince kamera kaymaz, keser; planlı sahnede x ekranın tam ortasıdır. */ plan?: string } }; private sonPlan?: string;
  private kartlar: { g: Phaser.GameObjects.Image; i: number; x: number; y: number; t: number; vy: number; don: number }[] = [];
  private kartDus?: Phaser.GameObjects.Image;
  private ilan?: Phaser.GameObjects.Image;
  private sarkan?: SarkanMendil;
  /** Bitiş sahnesi: mendile vardığı, çektiği ve tırmandığı anlar. */
  private son = { vardi: -1, cekis: 0, tirman: 0, perde: 1.5 };
  /** Bölüm başındaki ara yazı okunurken oyun bekler. */
  private okunuyor = false;
  private yaziyor = false;
  private egik = 0;
  private kaymaT = 0;
  private kadrajYer: { x: number; y: number; en: number; boy: number; tur: 'yumusak' }[] = [];
  private en = 700;
  private kx = 0;
  private ky = 0;
  private yerY = 500;
  private kadraj: Kadraj = { gorus: TABAN, ky: 0, genis: false };
  private gorus = TABAN;
  /** Arka plan ve göstergeler için: kamera uzaklaşsa da ekranda aynı büyüklükte dururlar. */
  private sabitEn = 700;
  private get oran() { return this.gorus / GORUS; }
  private t = 0;
  private yol = 0;
  private arka!: Arka;
  private p!: Parcaciklar;
  private mualla!: Kukla;
  private sapka!: Phaser.GameObjects.Image;
  private eldiven!: ElKukla;
  private golge!: Phaser.GameObjects.Image;
  private makara?: Phaser.GameObjects.Image;
  private ipler!: Phaser.GameObjects.Rectangle[];
  private harfler: Phaser.GameObjects.Image[] = [];
  /** Uçuştaki harfleri taşıyan güvercinler; harflerle aynı sırada. */
  private postacilar: (Postaci | undefined)[] = [];
  private gosterge: Phaser.GameObjects.Image[] = [];
  private lambalar: Phaser.GameObjects.Image[] = [];
  private donus?: { x: number; y: number; t: number };
  private sonSapka = { x: 0, y: 0 };
  private sapkaYerde = false;
  private iz = 0;
  /** Bölümü daha önce bitirirken bulunan harfler soluk durur; eksik olanın çevresinde arada bir yıldız çakar. */
  private eskiHarf: boolean[] = []; private aranan = false; private parT = 0;
  /** Alınan harf ekranın köşesindeki yerine uçar. */
  private ucanlar: { g: Phaser.GameObjects.Image; x: number; y: number; t: number; i: number }[] = [];
  private pullar: Phaser.GameObjects.Image[] = [];
  private teyel!: Teyel; private patlak!: Patlak; private kunye!: Kunye; private kunyeSimge: Simge = 'sapka'; /** Bitiş sahnesi daha önce izlendi: dokunan hemen geçer. */ gecilebilir = false; /** Dokunarak oynanan bitiş "Geç" ile geçiliyor: saati artık kimseyi beklemez. */ private geciliyor = false;
  /** Vuruş anı: oyun birkaç kare durur, hareket ağırlık kazanır. */
  private duraklama = 0;
  private adimKare = 0;
  private kovalaGiris = false;
  private cikisSayisi = 0;
  private pasaUctu = false;
  private vurus = 0;
  /** Her parmak kendi gecikmesiyle: yumruk olup yükselir, açılıp iner, yere vurunca kavrar. */
  private kovalaKapa(t: number, i: number) { const v = (t * 1.7) % 1; return v < 0.3 ? 1 : v < 0.52 ? 1 - ((v - 0.3) / 0.22) * 1.25 : v < 0.74 + i * 0.012 ? -0.25 : sinirla((v - 0.74 - i * 0.012) / 0.14, 0, 1); }
  private yerVar(x: number) { return this.d.b.yerler.some((y) => y.tur === 'zemin' && x > y.x + 10 && x < y.x + y.en - 10); }
  private yolVar(x: number) { return this.d.yollar.find((k) => k.tur !== 'yay' && x > k.x && x < k.x2); }
  private isiklar: [Phaser.GameObjects.Image, Phaser.GameObjects.Image, number][] = [];
  private pasa!: Phaser.GameObjects.Image;
  private pasaVy = 0;
  private vapur!: Phaser.GameObjects.Image;
  private iris!: Iris;
  private acilma = 0;
  private suslar!: Suslar;
  private yerGolge!: Phaser.GameObjects.Image;
  private perde!: Phaser.GameObjects.Image[];
  private kapanis = 0;
  private irisK = 1;
  private los = 0;
  private evre = 0;
  private kosuGucu = 1;
  private kosuyordu = false;
  private sapkaOlcek = 0.54;
  /** Son zıplamadan beri geçen süre ve zıplanan yer. */
  private zipT = 9;
  private zipY = 0;
  /** Şapkanın baştaki yayı: düşerken havalanır, inince hoplar, koşarken geri yatar. */
  private yayS = { y: 0, vy: 0, r: 0, vr: 0 };
  private bosta = 0;
  private frenT = 0;
  private sonYon = 0;
  private plaka!: Phaser.GameObjects.Graphics;
  private ezil = { x: 1, y: 1 };
  private giris = 0;
  private sarsinti = 0;
  private bitisGosterildi = false;
  private bot?: Generator<Girdi, void, void>;
  private botPay = 0;

  constructor() { super('Oyun'); }

  create(secim: { devam?: boolean; no?: number; yazisiz?: boolean } = {}) {
    const i = defter.veri.ilerleme, istenen = secim.no ?? (secim.devam ? i.bolum : 1); this.no = oynanir(istenen) ? istenen : 1; this.tema = TEMA[this.no];
    const kayit = secim.devam && i.bolum === this.no ? i : { bayrak: 0, harfler: [] as boolean[] }, B = numara(this.no).bolum;
    this.makara = this.ilan = this.sarkan = undefined; this.son = { vardi: -1, cekis: 0, tirman: 0, perde: 1.5 }; this.ilanYeni = this.kayiyordu = this.tutVurgu = false; this.sekme = 0; this.okunuyor = this.yaziyor = false; this.egik = 0;
    this.d = new Dunya(B, kayit); this.t = 0; this.yol = 0; this.kapanis = 0; this.geciliyor = false; this.sarsinti = 0; this.giris = kayit.bayrak ? 0 : BAGLAMA; this.ipucu13 = new Ipucu13(); this.tepeHal = 'yok'; this.sonPlan = undefined; this.bitisGosterildi = false; this.yerY = this.d.m.y; this.gorus = TABAN; this.kadraj = { gorus: TABAN, ky: 0, genis: false };
    this.halkaBirakma = this.halkaIyi = 0; this.takildi = 0; this.harfler = []; this.postacilar = []; this.gosterge = []; this.lambalar = []; this.isiklar = []; this.pasaVy = 0; this.donus = undefined; this.kovalaGiris = this.pasaUctu = false; this.cikisSayisi = kayit.bayrak ? 2 : 0;
    this.eskiHarf = B.harfler.map((_, j) => defter.veri.biten[this.no]?.[j] === true); this.aranan = this.eskiHarf.some(Boolean) && !this.eskiHarf.every(Boolean); this.parT = 1.2; this.registry.set('bolumNo', this.no);
    const resimlik = this.registry.get('resimlik') as Resimlik; resimlik.birak(this.no); this.time.delayedCall(3000, () => resimlik.indir(this.no + 1)); // sıradaki bölüm oynarken arkada iner
    this.arka = new Arka(this); this.p = new Parcaciklar(this); this.teyel = new Teyel(this); this.patlak = new Patlak(this); this.kunye = new Kunye(this); this.duraklama = 0; this.kunyeSimge = 'sapka'; this.ucanlar = [];
    // Ad "atlas:resim" biçimindeyse o atlastan, değilse ortak dekordan gelir.
    const im = (x: number, y: number, k: string, ox = 0, oy = 0) => { const [a, r] = k.includes(':') ? k.split(':') : ['dekor', k]; return this.add.image(x, y, a, r).setOrigin(ox, oy).setScale(PX); };

    this.kadrajYer = this.d.yollar.map((k) => (k.tur === 'kayak' ? { x: k.x2 - 60, y: k.y2, en: 60, boy: 12, tur: 'yumusak' as const } : { x: k.x, y: Math.max(k.y, k.y2), en: k.x2 - k.x, boy: 12, tur: 'yumusak' as const }));
    this.vapur = im(0, 0, 'vapur', 0.5, 1).setScrollFactor(0).setDepth(-27.55).setVisible(this.tema.vapur);
    for (const h of B.havuzlar) {
      this.isiklar.push([im(h.x + h.en / 2, 440, 'isik', 0.5, 1).setDisplaySize(h.en + 26, 330).setDepth(-5), im(h.x + h.en / 2, 0, 'agiz', 0.5, 0).setDisplaySize(h.en * 0.86, 26).setDepth(-4), h.en + 26]);
    }
    this.kuleC = B.kule ? new KuleCizim(this, this.d, this.p) : undefined; if (this.kuleC) this.son.perde = 99;
    this.bardakC = B.bardaklar && !B.cikis ? new BardakCizim(this, this.d, this.p) : undefined; if (this.bardakC) this.son.perde = 99;
    this.halkaC = B.halkalar && !B.cikis ? new HalkaCizim(this, this.d, this.p) : undefined; if (this.halkaC) this.son.perde = 99;
    this.aynaC = B.odalar ? new AynaCizim(this, this.d, this.p) : undefined; if (this.aynaC) this.son.perde = 99;
    this.trenC = B.tren ? new TrenCizim(this, this.d, this.p) : undefined; if (this.trenC) this.son.perde = 99; this.kutuC = B.ikiye ? new KutuCizim(this, this.d, this.p) : undefined; if (this.kutuC) this.son.perde = 99; this.vapurC = B.derin ? new VapurCizim(this, this.d, this.p) : undefined; if (this.vapurC) { this.vapurC.afisKur(); this.son.perde = 99; } this.kilicC = B.kilic ? new KilicCizim(this, this.d, this.p) : undefined; this.kuculen = 1; if (this.kilicC) this.son.perde = 99; this.dipC = B.isik ? new DipCizim(this, this.d, this.p) : undefined; if (this.dipC) this.son.perde = 99; this.ogrenilen = {}; this.agir = 0; this.sonIs = undefined; this.yavasladi.clear();
    this.sonC = undefined; this.cikisC = B.cikis ? new CikisCizim(this, this.d, this.p) : undefined; if (this.cikisC) { this.son.perde = 99; if (this.giris > 0 && !defter.veri.biten[this.no]) { this.giris += TANITIM; this.cikisC.tanitim = TANITIM; const gec = () => { if (this.cikisC && this.cikisC.tanitim > 0 && this.cikisC.tanitim < TANITIM - 0.8) this.cikisC.tanitim = 0.01; }; addEventListener('pointerdown', gec); this.events.once('shutdown', () => removeEventListener('pointerdown', gec)); } }
    for (const y of B.kule || B.cikis || B.halkalar || B.odalar || B.tren || B.ikiye || B.derin || B.kilic || B.isik ? [] : B.yerler) {
      if (y.tur === 'zemin') {
        const n = Math.max(1, Math.round(y.en / 128)), w = y.en / n;
        for (let i = 0; i < n; i++) im(y.x + i * w, y.y, this.tema.zemin[(i * 5 + Math.floor(i / 3)) % this.tema.zemin.length]).setDisplaySize(i < n - 1 ? w + 0.6 : w - 0.4, 170).setDepth(2);
        if (this.tema.sacak[1]) for (let i = 0; i < n; i++) im(y.x + i * w, y.y + 8, this.tema.sacak[0]).setDisplaySize(w, this.tema.sacak[1]).setDepth(2.1);
        if (this.tema.kenarli) { im(y.x, y.y, 'zeminSol').setDepth(2); im(y.x + y.en, y.y, 'zeminSag', 1).setDepth(2); }
        else for (const x of [y.x, y.x + y.en - 1.8]) this.add.rectangle(x, y.y, 1.8, 400, RENK.koyu).setOrigin(0, 0).setDepth(2.05);
        if (this.tema.kat) for (let q = y.y + 170, k = 1; q < DIP + 40; q += 170, k++) { const v = Math.round(255 * Math.max(0.5, 1 - k * 0.14)); for (let i = 0; i < n; i++) im(y.x + i * w, q, this.tema.kat[(i * 5 + Math.floor(i / 3)) % this.tema.kat.length]).setDisplaySize(i < n - 1 ? w + 0.6 : w - 0.4, 170.6).setDepth(1.95).setTint((v << 16) | (v << 8) | v); }
        else this.add.rectangle(y.x, y.y + 168, y.en, 400, this.tema.zeminDibi).setOrigin(0, 0).setDepth(1.9);
        continue;
      }
      if (y.tur === 'kat' || y.tur === 'iskambil' || y.tur === 'bardak' || this.bardakC) continue; // kuleyi KuleCizim, bardakları BardakCizim çizer
      const [ox, oy] = KENAR[y.tur], ad = { sandik: 'sandik_', kart: 'kart_', yumusak: 'mendil_', siginak: 'siginak', hareketli: 'makara', direk: 'direk_' }[y.tur as 'sandik'];
      const g = im(y.x - ox, y.y - oy, ad.endsWith('_') ? ad + y.en : ad).setDepth(y.tur === 'siginak' ? 0 : 3);
      if (y.tur === 'hareketli') this.makara = g;
      if (y.tur === 'direk') for (const x of [y.x + 26, y.x + y.en - 26]) for (let q = y.y + 14, k = 0; q < DIP + 20; q += 95, k++) { const v = Math.round(255 * Math.max(0.35, 1 - k * 0.2)); im(x, q, 'direkGovde', 0.5).setTint((v << 16) | (v << 8) | v).setDepth(1.2); }
      // İskambil kulesi görünen dibe kadar iner, indikçe kararır.
      if (y.tur === 'kart') for (let k = 0, ky = y.y + 11; ky < DIP + 20; k++, ky += 91) { const v = Math.round(255 * Math.max(0.34, 1 - k * 0.15)); im(y.x, ky, `kat_${y.en}_${k % 2}`).setTint((Math.round(v * (k ? 0.62 : 1)) << 16) | (v << 8) | Math.round(v * 0.97)).setDepth(1); }
    }
    this.ipler = [12, 98].map((x) => this.add.rectangle(x, 0, 1.2, 400, RENK.ip).setOrigin(0.5, 1).setDepth(2).setVisible(!!this.makara));
    this.mendiller = new Mendiller(this, this.d); this.kuslar = new KusCizim(this, this.d, this.p); this.ucusC = new UcusCizim(this, this.d, this.p); this.kusVurgu = ''; this.final = undefined; this.kartlar = []; this.suru = []; this.kartDus = undefined; if (this.tema.pasaFinali) this.son.perde = 99;
    if (this.tema.mendil) { this.sarkan = new SarkanMendil(this, this.tema.mendil.x, this.tema.mendil.y); this.son.perde = 99; }
    if (this.tema.ilan) this.ilan = im(this.tema.ilan.x, this.tema.ilan.y + 3, 'ilan0', 0.5, 1).setDepth(4);
    B.bayraklar.forEach((b, i) => { if (i) { this.lambalar.push(im(b.x, b.y + 2, 'lamba0', 0.5, 50 / 56).setDepth(4)); this.kuleC?.esya(this.lambalar[i - 1]); } });
    this.pullar = (B.pullar ?? []).map(([x, y], i) => im(x, y, this.tema.pul![i % this.tema.pul!.length], 0.5, 0.5).setDepth(4.6));
    B.harfler.forEach((h, i) => { const g = im(h.x, h.y, `${h.postaci ? 'posta' : 'harf'}_${h.harf}`, 0.5, 0.5).setDepth(this.aynaC ? 8.4 : 5); /* 7'de bir harf aynanın camındadır: önünde durur */ this.harfler.push(g); this.postacilar.push(h.postaci ? new Postaci(this, this.p, g, h.x, h.y, i * 1.7) : undefined); });
    this.pasa = im(this.tema.pasa?.x ?? -9999, this.tema.pasa?.y ?? 0, 'pasa0', 0.44, 75 / 80).setScale(PX * 0.62).setDepth(5);

    this.golge = im(0, 0, 'golge', 0.5, 0.5).setDepth(6).setVisible(false);
    this.yerGolge = im(0, 0, 'yerGolge', 0.5, 0.5).setDepth(5.5);
    this.mualla = new Kukla(this, 'kuklaOyun', 9);
    this.sapka = im(0, 0, 'sapka', 0.5, 0.82).setDepth(10);
    this.eldiven = new ElKukla(this, 'elOyun').setDepth(11).setVisible(false);

    'MUALLA'.split('').forEach((h, i) => this.gosterge.push(im(0, 0, `bos_${h}`, 0.5, 0.5).setScrollFactor(0).setDepth(30).setData('i', i)));
    this.plaka = this.add.graphics().setScrollFactor(0).setDepth(29).fillStyle(RENK.koyu, 0.42).fillRoundedRect(-17, -16, 174, 32, 9);
    this.iris = new Iris(this); this.acilma = 0; this.suslar = new Suslar(this, this.p, B.havuzlar, this.tema);
    this.perde = [0, 1].map((i) => this.add.image(0, 0, 'perde').setOrigin(i ? 0 : 1, 0).setFlipX(!!i).setScrollFactor(0).setDepth(31).setVisible(false));

    this.yerles(); this.scale.on('resize', this.yerles, this);
    const k = this.registry.get('kumanda') as Kumanda; k.birak(); k.goster({ hareket: true, sapka: true });
    const bastan = () => this.scene.restart({ no: this.no, yazisiz: true }), sirada = () => void numarayaGec(this.game, this.no + 1, { no: this.no + 1 }), lamba = () => { this.d.sonBayrak(); this.t = 0; }; this.game.events.on('bolumbastan', bastan); this.game.events.on('siradaki', sirada); this.game.events.on('sonlamba', lamba);
    this.harfler.forEach((h, i) => { const alindi = this.d.harfler[i], eski = this.eskiHarf[i]; if (alindi || eski) this.gosterge[i].setFrame(`harf_${B.harfler[i].harf}`).setAlpha(alindi ? 1 : ESKI_G); if (eski) h.setAlpha(ESKI); if (alindi) { h.setVisible(false); this.postacilar[i]?.gizle(); } });
    this.cikisC?.soldur(this.eskiHarf); for (let i = 0; i < this.d.bayrak; i++) this.lambaYak(i);
    this.events.once('shutdown', () => { this.scale.off('resize', this.yerles, this); this.game.events.off('bolumbastan', bastan); this.game.events.off('siradaki', sirada); this.game.events.off('sonlamba', lamba); });
    this.bot = location.hash.startsWith('#bot') ? oyna(this.d, this.no, Number(location.hash.split('-')[1] ?? 0)) : undefined; // #bot kusursuz, #bot-3 insan gibi oynar
    this.kameraKoy(1); calar.denge(this.tema.denge); calar.muzik(this.tema.muzik); if (!this.cikisC) calar.katman(0, 0); this.game.events.emit('oyunbasladi');
    if (!this.bot && !secim.yazisiz && !kayit.bayrak && !kayit.harfler.some(Boolean)) { this.okunuyor = true; k.goster({ hareket: false, sapka: false }); void araYazi(this.no).then(() => { if (!this.scene.isActive()) return; this.okunuyor = false; this.acilma = 0; k.goster({ hareket: true, sapka: true }); }); }
  }

  private yerles() {
    this.en = kur(this, this.gorus); this.sabitEn = this.en / this.oran; this.arka.yerlestir(this.sabitEn);
    const sol = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sol')) || this.cikinti();
    this.gosterge.forEach((g, i) => g.setData({ x: sol * (GORUS / Math.max(1, innerHeight)) + 26 + i * 28, y: 24 }));
  }
  private cikinti() { const s = document.createElement('div'); s.style.cssText = 'position:fixed;width:env(safe-area-inset-left,0px)'; document.body.append(s); const w = s.offsetWidth; s.remove(); return w; }

  update(_z: number, ms: number) {
    if (this.registry.get('durakladi')) return;
    if (this.okunuyor) { this.irisK = 0; this.uygula(0); return; }
    const dt = Math.min(ms, 100) / 1000, d = this.d; if (this.aynaC?.bekle(dt)) return; this.t += dt; // ekran dönerken oyun bekler
    this.catiYeri = { x: d.m.x, y: d.m.y };
    const kum = this.registry.get('kumanda') as Kumanda; kum.ogreniyor = this.giris <= 0; let g = kum.oku();
    if (this.cikisC && this.cikisC.tanitim > 0) { if (this.cikisC.tanitim < TANITIM - 0.8 && (g.zipla || g.sapka)) this.cikisC.tanitim = Math.min(this.cikisC.tanitim, 0.01); this.cikisC.tanitim -= dt; this.giris = BAGLAMA + Math.max(0, this.cikisC.tanitim) + dt; } // ışıktan aşağı inen kamera; dokunan geçer
    if (this.giris > 0) { const once = this.giris; this.giris -= dt; g = BOS; if (once > BAGLAMA - 0.4 && this.giris <= BAGLAMA - 0.4) { this.mualla.inis(700); this.ezil = { x: 1.3, y: 0.7 }; calar.cal('indi'); for (const y of [-14, -5, 5, 14]) this.p.toz(d.m.x + y, d.m.y, -Math.sign(y)); } if (this.giris <= 0) { this.donus = { x: d.m.x + 40, y: d.m.y, t: 0 }; calar.cal('sapkaDondu', 1, 0.7); } }
    const oy = (this.duraklama -= dt) > -dt ? 0 : this.agir > 0 ? dt * ((this.trenC ? 0.5 : 0.28) + (this.trenC ? 0.5 : 0.72) * Math.max(0, 1 - this.agir / 0.35)) : dt; this.agir -= dt;
    if (this.bot && this.giris <= 0) { for (this.botPay += Math.min(oy, 0.1); this.botPay > ADIM - 1e-6; this.botPay -= ADIM) { const a = this.bot.next(); d.adim(a.done ? BOS : a.value); } } else d.ilerle(oy, g);
    this.sonYon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0);
    for (const o of d.al()) this.olay(o);
    (this.registry.get('kumanda') as Kumanda).sapkaHazir(d.sapkaHazir, d.s.durum !== 'basta' && d.durum === 'oyun');
    this.muzikle(); this.ciz(dt); this.p.ilerle(dt); this.kameraKoy(dt);
    if (d.durum === 'bitti') this.bitir(dt);
  }

  private olay(o: Olay) {
    const { m, s, e } = this.d, d3 = this.d.kus.pasa ?? s, sayi = this.d.harfler.filter(Boolean).length;
    if (o === 'bitti') {
      if (this.cikisC) { this.sonC = new SonSahne(this, this.d, this.p); calar.muzik('bolum13s'); }
      this.kunye.goster('', 'sapka'); const ilkKez = !this.bot && !defter.veri.biten[this.no]; this.gecilebilir = !ilkKez;
      if (!this.bot) defter.bolumBitti(this.no, this.d.harfler, oynanir(this.no + 1) ? this.no + 1 : this.no); this.game.events.emit('bolumbitti', !!this.sonC); (this.registry.get('kumanda') as Kumanda).goster({ hareket: false, sapka: false });
      // Bitiş sahnesini daha önce görmüş olan dokunup geçebilir. Dokunarak oynanan bitişte dokunuş hiç geçirmez, orada "Geç" düğmesi vardır.
      const dokunmali = this.kilicC ?? this.dipC ?? this.sonC, gec = document.getElementById('gec')!;
      if (dokunmali && this.gecilebilir && !this.bot) { const bas = () => { this.geciliyor = true; this.son.perde = Math.min(this.son.perde, this.kapanis); gec.hidden = true; }; gec.hidden = false; gec.addEventListener('click', bas); this.events.once('shutdown', () => { gec.removeEventListener('click', bas); gec.hidden = true; }); }
      if (this.sarkan || this.tema.pasaFinali || this.kuleC || this.bardakC || this.halkaC || this.aynaC || this.trenC || this.kutuC || this.vapurC || this.kilicC || this.dipC || this.cikisC) { const menude = (o2: Event) => !!this.sonC && (this.registry.get('durakladi') || !!(o2.target as Element | null)?.closest?.('#durdur, dialog') || ['Escape', 'KeyP', 'Tab'].includes((o2 as KeyboardEvent).code)), atla = (o2: Event) => { if (menude(o2)) return; if (dokunmali) { if ((o2 as KeyboardEvent).code === 'Escape') { if (!gec.hidden) gec.click(); } else if (o2.target !== gec) dokunmali.dokun(); return; } if (this.kapanis > (ilkKez ? 3 : 0.8)) { this.son.perde = Math.min(this.son.perde, this.kapanis); kaldir(); } }, kaldir = () => { removeEventListener('pointerdown', atla); removeEventListener('keydown', atla); }; addEventListener('pointerdown', atla); addEventListener('keydown', atla); this.events.once('shutdown', kaldir); if (this.cikisC) { const bas = (o2: Event) => { if (!menude(o2)) this.basili = true; }, birak = () => { this.basili = false; }; this.basili = false; addEventListener('pointerdown', bas); for (const o2 of ['pointerup', 'pointercancel', 'blur']) addEventListener(o2, birak); this.events.once('shutdown', () => { removeEventListener('pointerdown', bas); for (const o2 of ['pointerup', 'pointercancel', 'blur']) removeEventListener(o2, birak); (this.registry.get('kumanda') as Kumanda).dolu(); document.body.classList.remove('sinema'); }); } }
    }
    if (o === 'harf') calar.cal('harf', 2 ** ([0, 2, 4, 5, 7, 12][sayi - 1] / 12)); else if (o === 'bitti') { if (this.ilan || this.tema.pasaFinali || this.kuleC || this.bardakC || this.halkaC || this.aynaC) calar.katman(0, 0); else if (this.trenC || this.kutuC || this.vapurC || this.kilicC || this.dipC || this.cikisC) { /* bitiş kendi sesini çalar */ } else { calar.muzik(null); calar.cal('bitis'); } } else if (o === 'susam' || o === 'pul') { this.susamSayisi = this.t - this.susamT < 0.6 ? this.susamSayisi + 1 : 0; this.susamT = this.t; const n = this.susamSayisi % 15; calar.cal('susam', 2 ** (((o === 'pul' ? this.tema.pulDizi! : [0, 2, 4, 7, 9])[n % 5] + 12 * Math.floor(n / 5)) / 12)); } else if (o === 'tuttu') { calar.cal('halka', 2 ** (([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, this.d.halka.seri - 1)] - 5) / 12), 0.8); calar.cal('tuttu'); } else if (o === 'frenledi') calar.cal('fren'); else if (this.trenC && o === 'indi') calar.cal('indi', 1, sinirla((this.d.inisHizi - 240) / 420, 0.3, 1)); else if (this.trenC && o === 'zipla') calar.cal('zipla', 0.94 + Math.random() * 0.12); else if (o === 'sokuldu' && this.d.m.x - this.d.e.x > 420) { /* uzaktaki kopuş duyulmaz */ } else if (o === 'atamaz') calar.cal('sapkaSekti', 0.7, 0.5); else if (o === 'esyaGeldi') calar.cal(o, this.dipC!.nota()); else if (o === 'dostTuttu' || o === 'dostAtti') calar.cal(o); else if (o === 'veda') { /* her dost kendi sesiyle uğurlar */ } else calar.cal(o);
    this.kuleC?.olay(o); this.bardakC?.olay(o); this.halkaC?.olay(o); this.aynaC?.olay(o); this.trenC?.olay(o); this.kutuC?.olay(o); this.vapurC?.olay(o); this.kilicC?.olay(o); this.dipC?.olay(o); this.cikisC?.olay(o); if (this.cikisC) this.ipucu13.olay(o);
    switch (o) {
      case 'katCoktu': this.sarsinti = 0.5; for (let i = 0; i < 9; i++) this.p.toz(e.x + (i - 4) * 34, e.y - 30, Math.sign(4 - i)); break;
      case 'hamle': if (this.d.kule) this.sarsinti = 0.18; break;
      case 'tepe': this.sarsinti = 1.1; this.mualla.sars(200); break;
      case 'patladi': this.sarsinti = 0.6; this.zipT = 0; this.zipY = m.y; this.ezil = { x: 0.7, y: 1.36 }; this.p.konfeti(m.x, m.y - 20, 14, 1.4); break;
      case 'kartSekti': this.ezil = { x: 0.84, y: 1.18 }; this.mualla.sars(200); this.p.toz(m.x - 10, m.y, 1); this.p.toz(m.x + 10, m.y, -1); break;
      case 'yirtildi': this.sarsinti = 0.4; break;
      case 'bardaktanCikti': this.zipT = 9; this.ezil = Math.abs(m.vx) > 300 ? { x: 1.32, y: 0.78 } : { x: 0.7, y: 1.36 }; this.mualla.sars(260); this.sarsinti = Math.abs(m.vx) + Math.abs(m.vy) > 900 ? 0.2 : 0.08; this.yayS.vy -= 90; break;
      case 'tuttu': this.mualla.sars(220); this.ezil = { x: 0.86, y: 1.16 }; this.yayS.vy -= 70; break;
      case 'birakti': case 'savruldu': this.halkaBirakma++; if (o === 'savruldu') this.halkaIyi++; this.zipT = 9; this.ezil = o === 'savruldu' ? { x: 0.72, y: 1.32 } : { x: 0.86, y: 1.14 }; this.mualla.sars(o === 'savruldu' ? 280 : 120); this.yayS.vy -= 80; break;
      case 'kilPayi': if (this.kutuC) { this.agir = 0.42; const u = this.d.ikiye!.u; for (let i = 0; i < 7; i++) this.p.at('yildiz', u.x, u.y - 30, { vx: Math.cos(i * 0.9) * 170, vy: Math.sin(i * 0.9) * 130, omur: 0.5, olcek: 0.55, don: 260 }); } this.sarsinti = 0.22; calar.cal('hamle', 1.15, 0.8); break;
      case 'kilicSaplandi': if (this.d.kilic!.dansta) this.sarsinti = Math.max(this.sarsinti, 0.07); break;
      case 'kilicHamle': if (this.d.tasiyan && m.yerde && this.d.kilic!.liste.some((q) => q.yer === this.d.tasiyan && q.dx > 1)) { this.ezil = { x: 0.84, y: 1.12 }; this.mualla.sars(-260); } break;
      case 'batti': this.sarsinti = 0.24; this.duraklama = 0.06; this.patlak.ac(m.x, m.y - 34, 0.8); this.mualla.sars(-300); this.ezil = { x: 1.24, y: 0.8 }; break;
      case 'avucAtti': case 'vapurAtti': this.zipT = 9; this.ezil = { x: 0.62, y: 1.44 }; this.mualla.sars(420); this.sarsinti = 0.16; this.yayS.vy -= 150; break;
      case 'dostAtti': this.zipT = 9; this.ezil = { x: 0.68, y: 1.36 }; this.mualla.sars(320); this.sarsinti = 0.1; break;
      case 'avucTuttu': case 'dostTuttu': case 'vapurAldi': this.sarsinti = Math.max(this.sarsinti, 0.08); break;
      case 'avucKurtardi': this.sarsinti = 0.12; this.mualla.sars(-260); this.ezil = { x: 1.26, y: 0.78 }; break;
      case 'sonKart': this.sarsinti = 0.1; this.duraklama = 0.05; break;
      case 'tramKalkti': this.sarsinti = 0.2; this.mualla.sars(-260); break;
      case 'sapkaGecti': break;
      case 'tepede': this.sarsinti = 0.3; break;
      case 'mendilCozuldu': this.sarsinti = 0.14; this.mualla.sars(420); this.duraklama = 0.08; break;
      case 'isigaVardi': this.sarsinti = 0.2; break;
      case 'nobetciUyandi': this.sarsinti = Math.max(this.sarsinti, 0.08); break;
      case 'nobetciDur': this.sarsinti = Math.max(this.sarsinti, 0.1); this.ezil = { x: 0.84, y: 1.12 }; this.mualla.sars(-220); break;
      case 'nobetciItti': this.sarsinti = 0.2; this.patlak.ac(m.x, m.y - 34, 0.7); this.mualla.sars(-280); this.ezil = { x: 1.2, y: 0.82 }; break;
      case 'askiyaTakildi': this.ogren('aski'); break;
      case 'pervaneDagildi': case 'pervaneBirakti': this.ogren('kosu12'); break;
      case 'pervaneKapti': this.sarsinti = 0.16; this.mualla.sars(300); this.yayS.vy -= 120; this.ezil = { x: 0.84, y: 1.18 }; break;
      case 'buyukKaybolus': this.sarsinti = 1; calar.muzik(null); this.mualla.sars(300); break;
      case 'geriGetirdi': this.ogren('geri'); this.sarsinti = 0.24; this.duraklama = 0.09; break;
      case 'isikGeldi': this.sarsinti = 0.7; this.duraklama = 0.1; break;
      case 'dikildi': this.ogren('dikis'); this.sarsinti = 0.14; break;
      case 'igneyeBindi': this.mualla.sars(160); break;
      case 'sokulme': this.sarsinti = 1.1; this.mualla.sars(300); break;
      case 'sandikKapandi': this.sarsinti = 0.35; break;
      case 'sandikBitti': this.sarsinti = 0.4; break;
      case 'kulac': this.ogren('kulac'); this.ezil = { x: 0.9, y: 1.12 }; this.mualla.sars(150); break;
      case 'sicradi': this.ogren('kulac'); this.zipT = 9; this.ezil = { x: 0.8, y: 1.22 }; this.mualla.sars(180); break;
      case 'muslukDondu': this.sarsinti = 0.08; if (m.x > 6000) this.ogren('hickirik'); break;
      case 'hapsirdi': this.sarsinti = 0.26; this.mualla.sars(320); break;
      case 'devCekti': this.sarsinti = 1.2; break;
      case 'devHapsirdi': this.sarsinti = 0.8; this.mualla.sars(420); break;
      case 'balonDegdi': this.sarsinti = 0.22; this.duraklama = 0.06; this.patlak.ac(m.x, m.y - 34, 0.8); this.mualla.sars(-280); this.ezil = { x: 1.24, y: 0.8 }; break;
      case 'tipaCikti': calar.bastan('kacis', 0.5); this.sarsinti = 0.45; break;
      case 'kapakPatladi': this.sarsinti = 0.45; break;
      case 'kasaKirildi': this.sarsinti = 0.3; break;
      case 'kapakKapandi': case 'kapakDayandi': this.sarsinti = 0.2; break;
      case 'telBitti': this.sarsinti = 0.18; this.mualla.sars(300); break;
      case 'sapkaTakildi': if (this.d.halka.kilitliSapka < 0) this.takildi++; break;
      case 'ayrildi': this.sarsinti = 0.1; break;
      case 'bilemedi': this.mualla.sars(-200); this.sarsinti = 0.12; break;
      case 'kartDustu': case 'kartGeldi': break;
      case 'zipla': this.zipT = 0; this.zipY = m.y; this.ezil = { x: 0.84, y: 1.18 }; this.p.toz(m.x - 6, m.y + this.egimY(m.x), m.yon); this.p.toz(m.x + 6, m.y + this.egimY(m.x), -m.yon); break;
      case 'indi': this.sekme = 0; this.ezil = Math.abs(m.vx) > 90 ? { x: 1.26, y: 0.76 } : { x: 1.16, y: 0.88 }; this.mualla.inis(Math.max(120, this.d.inisHizi)); this.yayS.vy -= 95; this.yayS.vr += 60; this.p.toz(m.x - 8, m.y + this.egimY(m.x), 1); this.p.toz(m.x + 8, m.y + this.egimY(m.x), -1); break;
      case 'sekti': case 'yaySekti': { const b = o === 'yaySekti'; this.sekme = b ? 0 : this.sekme + 1; if (b) this.tutOgrendi = true; else this.azSekti = true; this.zipT = 0; this.zipY = m.y; this.ezil = b ? { x: 0.7, y: 1.36 } : { x: 0.8, y: 1.22 }; this.mualla.sars(b ? 260 : 160); this.yayS.vy -= b ? 150 : 100; for (const q of b ? [-1.1, -0.55, 0, 0.55, 1.1] : [-0.8, 0, 0.8]) this.p.at('yildiz', m.x + q * 16, m.y, { vx: Math.sin(q) * 190, vy: -Math.cos(q) * (b ? 170 : 120), ag: 300, omur: 0.4, olcek: b ? 0.6 : 0.45, buyu: -0.6, don: 300, derinlik: 8 }); this.p.toz(m.x - 10, m.y + 6, 1); this.p.toz(m.x + 10, m.y + 6, -1); break; }
      case 'kusUrktu': this.kusCikis++; this.kuslar.urktu(false, s.x, s.y - 20); break;
      case 'pasaKapti': this.sarsinti = 0.12; this.mualla.sars(220); this.ezil = { x: 1.12, y: 0.88 }; break;
      case 'pasaUrktu': this.kusCikis++; this.kuslar.urktu(true, d3.x, d3.y); break;
      case 'bindi': if (this.cikisC) { this.mualla.sars(260); this.sarsinti = 0.12; break; } this.kusCikis++; this.kuslar.urktu(true, m.x, m.y + 4); this.p.duman(this.catiYeri.x, this.catiYeri.y - 34, 9, 0.8); this.p.duman(m.x, m.y - 30, 6, 0.6); this.sarsinti = 0.15; this.ezil = { x: 0.7, y: 1.35 }; this.mualla.sars(260); break;
      case 'carpti': this.ucusC.carpti(); this.sarsinti = 0.3; this.mualla.sars(-320); this.ezil = { x: 1.25, y: 0.78 }; break;
      case 'susam': this.ucusC.topla(); break;
      case 'atladi': this.zipT = 0; this.zipY = m.y; this.ezil = { x: 0.8, y: 1.25 }; this.p.konfeti(m.x, m.y - 20, 10); break;
      case 'simit': this.p.konfeti(m.x + 10, m.y - 70, 8, 0.8); break;
      case 'at': this.ipucuT = -9; this.kunye.goster('', 'sapka'); this.agir = Math.min(this.agir, 0.3); this.mualla.sars(-160); this.ezil = { x: 1.1, y: 0.94 }; break;
      case 'eveGirdi': this.sarsinti = 0.18; this.mualla.sars(-300); this.ezil = { x: 0.8, y: 1.2 }; break;
      case 'kesildi': if (e.durum === 'kovala') this.catiHamle = 0.7; this.sarsinti = 0.26; this.duraklama = 0.075; this.patlak.ac(m.x - 20, m.y - 44, 0.66); this.ezil = { x: 1.18, y: 0.84 }; this.mualla.sars(200); break;
      case 'bolundu': this.ogren('bol'); this.ezil = { x: 0.86, y: 1.2 }; break;
      case 'birlesti': this.kunye.goster('', 'sapka'); this.ogren('cagir'); if (e.durum === 'kovala') this.ogren('kacis'); this.ipucuT = -9; this.ezil = { x: 1.2, y: 0.82 }; this.mualla.sars(260); this.yayS.vy -= 90; break;
      case 'kapiAcildi': this.ogren('ip'); break;
      case 'bantDurdu': this.ogren('bant'); this.sarsinti = 0.4; this.duraklama = 0.08; break;
      case 'firladi': this.ogren('tahta'); this.sarsinti = 0.3; this.duraklama = 0.07; this.patlak.ac(m.x, m.y, 1.1); this.zipT = 0; this.zipY = m.y; this.ezil = { x: 0.6, y: 1.5 }; break;
      case 'pulDizisi': this.p.konfeti(m.x, m.y - 46, 8, 0.8); calar.cal('harf', 2 ** (this.tema.pulDizi![2] / 12), 0.55); break;
      case 'kasaFirlatti': this.sarsinti = 0.16; this.duraklama = 0.05; this.zipT = 0; this.zipY = m.y; this.ezil = { x: 0.64, y: 1.42 }; this.mualla.sars(280); this.yayS.vy -= 150; this.patlak.ac(m.x, m.y, 0.8); calar.cal('yaySekti'); for (const q of [-1.1, -0.4, 0.4, 1.1]) this.p.at('yildiz', m.x + q * 16, m.y, { vx: q * 170, vy: -150, ag: 300, omur: 0.5, olcek: 0.6, don: 300 }); break;
      case 'terlik': this.sarsinti = 0.1; this.mualla.sars(-280); this.ezil = { x: 1.2, y: 0.82 }; this.yayS.vy -= 130; break;
      case 'evdenCikti': this.cicekT = 2.6; this.ezil = { x: 0.74, y: 1.32 }; this.mualla.sars(260); this.yayS.vy -= 110; break;
      case 'kolTutuk': this.ogrenilen.kanca = 0; this.ezil = { x: 0.9, y: 1.08 }; break; // şapka atılmadan kol açılmaz: ipucu yeniden görünür
      case 'oyalandi': if (this.trenC && !this.ogrenilen.kanca) this.agir = 0.6; break; // Eldiven şapkaya kanarken zaman yavaşlar
      case 'bariyereCarpti': case 'kolCarpti': case 'catiCarpti': this.sarsinti = 0.2; this.mualla.sars(-300); this.ezil = { x: 1.24, y: 0.8 }; for (const q of [-1, 0, 1]) this.p.at('yildiz', m.x + q * 16, m.y - 66 + this.egimY(m.x), { vx: q * 60, vy: -60, ag: 200, omur: 0.7, don: 260, olcek: 0.6 }); break;
      case 'tokat': this.sarsinti = 0.22; for (const q of [-1, 0, 1]) this.p.at('yildiz', e.x + q * 30, e.y - 190, { vx: -160 + q * 50, vy: -80, ag: 260, omur: 0.8, don: 260, olcek: 0.8 }); break;
      case 'frenledi': this.sarsinti = 0.4; this.mualla.sars(320); this.ogren('makas', -1); break;
      case 'makasDondu': this.sarsinti = 0.12; this.ogren('makas'); this.ipucuT = -9; break;
      case 'kancaAldi': this.sarsinti = 0.3; this.ogren('kanca'); this.agir = 1; break;
      case 'sokuldu': this.sarsinti = 0.24; break;
      case 'rayBitti': this.sarsinti = 0.3; break;
      case 'kirildi': for (let i = 0; i < 5; i++) this.p.at('kivilcim', e.x + 20, 410, { vx: (Math.random() - 0.3) * 240, vy: -80 - Math.random() * 140, ag: 480, omur: 0.5, don: 300, olcek: 0.7 }); break;
      case 'cik': { this.kunye.kapat(); this.ipucuT = -9; this.ogren('cik10'); if (this.kilicC) this.ogren('dikisCik'); if (this.dipC) this.ogren('cik12'); this.aynaAtis++; if (this.trenC && !this.trenC.salonda) { this.ogren('uzun'); this.ipucuT = -9; } if (this.halkaC && this.d.halka.el) this.halkaC.sicrama(this.catiYeri, m); this.mualla.sars(300); this.donus = { x: this.sonSapka.x, y: this.sonSapka.y, t: this.sapkaYerde ? -0.55 : 0 }; this.yayS.vy -= 130; this.cikisSayisi++; this.ezil = { x: 0.62, y: 1.45 }; const cy = m.y + this.egimY(m.x); this.p.duman(m.x, cy - 6, 6, 0.55, 6.85); this.p.konfeti(m.x, cy - 14, 10, 1.15); this.patlak.ac(m.x, cy - 34); this.duraklama = 0.045; this.sarsinti = Math.max(this.sarsinti, 0.09); break; }
      case 'sapkaDondu': this.donus = { ...this.sonSapka, t: 0 }; break;
      case 'kovala': this.kovalaGiris = true; this.sarsinti = this.d.kule ? 0.9 : 0.35; break;
      case 'dogdu': this.sekme = 0; this.donus = undefined; this.kovalaGiris = false; break;
      case 'sapkaKondu': this.p.toz(s.x - 10, s.y + this.egimY(s.x), 1); this.p.toz(s.x + 10, s.y + this.egimY(s.x), -1); break;
      case 'harf': { if (!this.bot) defter.harf(this.no, this.d.harfler); const i = this.harfler.findIndex((h, j) => this.d.harfler[j] && h.visible); if (i >= 0) { const h = this.harfler[i]; h.setVisible(false); this.p.konfeti(h.x, h.y, 9, 0.9); this.patlak.ac(h.x, h.y, 0.55); this.duraklama = 0.05; this.postacilar[i]?.birak(); this.ucanlar.push({ g: this.add.image(0, 0, 'dekor', `harf_${this.d.b.harfler[i].harf}`).setScrollFactor(0).setDepth(14), x: h.x - this.kx, y: h.y - this.ky, t: 0, i }); } break; }
      case 'bayrak': { const l = this.lambaYak(this.d.bayrak - 1); if (!this.bot) { defter.lamba(this.no, this.d.bayrak, this.d.harfler); this.kaydedildi(l.x, l.y - 122); } this.p.at('yildiz', l.x, l.y - 34, { vy: -40, omur: 0.6, don: 200 }); break; }
      case 'elIndi': case 'elBuldu': this.sarsinti = 0.2; for (const x of [-34, 0, 34]) this.p.toz(e.x + x, e.y, -Math.sign(x)); break;
      case 'irkildi': this.p.konfeti(e.x, e.y - 40, 6); break;
      case 'yakalandi': this.sarsinti = 0.25; break;
    }
  }

  private lambaYak(i: number) { return this.lambalar[i].setFrame('lamba1').setOrigin(0.5, 56 / 62); }
  /** Lambanın üstünde kısa bir süre görünür: ilerlemenin saklandığını oyuncu görsün. */
  private kaydedildi(x: number, y: number) {
    const y0 = this.add.text(x, y, 'Kaydedildi', { fontFamily: "'Jost', sans-serif", fontStyle: '700', fontSize: '15px', color: '#FBF7EC', stroke: '#151D38', strokeThickness: 4, resolution: 4 }).setOrigin(0.5).setDepth(13).setAlpha(0);
    if (this.aynaC?.tersMi) y0.setScale(-1, 1); // ters ekranda düz okunsun
    this.tweens.chain({ targets: y0, tweens: [{ alpha: 1, y: y - 10, duration: 200, ease: 'Cubic.easeOut' }, { alpha: 0, y: y - 18, delay: 1100, duration: 350 }], onComplete: () => y0.destroy() });
  }

  private muzikle() {
    const { e, m, b } = this.d, yakin = b.havuzlar.some((h) => m.x > h.x - 260 && m.x < h.x + h.en + 160);
    if (this.d.durum === 'bitti') return;
    const kacis = e.durum === 'kovala' || e.durum === 'oyalanir';
    if (this.bardakC) return calar.katman(!kacis && this.d.bardak.oyunlar.some((q) => q.hal === 'goster' || q.hal === 'karistir' || q.hal === 'sec' || q.hal === 'yanlis') ? 1 : 0, kacis ? 1 : 0);
    if (this.aynaC) return calar.katman(this.d.ayna!.oda ? 1 : 0, kacis ? 1 : 0, false, true); // yansıma varken ikinci ses de katılır
    if (this.kutuC) { const I = this.d.ikiye!, bant = I.ayri && I.u.hal === 'bant' && !I.bantlar[I.u.bant].bitti; return calar.katman(I.ayri ? 1 : 0, kacis || bant ? 1 : 0, true, false, false); } // bölününce ezgi de bölünür: yalnız bacakların bası kalır
    if (this.vapurC) { const N = this.d.derin!; const kac = N.sel.hal === 'gelir' || (N.sel.hal === 'bekler' && N.sel.t > 0.45); return calar.katman(!kac && (N.basi || N.sel.hal === 'bitti') ? 1 : 0, kac ? 1 : 0, true, false, kac); } // su altında aynı ezgiyi arp söyler, sel gelince hızlanır
    if (this.kilicC) { const N = this.d.kilic!; return calar.katman(N.sokuk.hal === 'yok' && ((m.x > 3240 && m.x < 5060) || N.igne.hal === 'gider') ? 1 : 0, N.kaciyor || N.sandik.hal === 'dans' ? 1 : 0, true, true, false); } // Eldiven dikerken ikinci ses katılır; sökülünce ve sandıkta bütün orkestra çalar
    if (this.cikisC) { const N = this.d.cikis!, v = (i: number) => (N.veda > i ? 0 : 1), h = N.son.hal; if (this.sonC) return; const Q = N.sokuk, fark = Q.yan ? m.x - Q.x : Q.y - m.y, kos = h !== 'yok' ? 0 : Q.hal === 'gelir' && Q.bekle <= 0 ? 0.55 + 0.05 * Math.round(9 * sinirla(1 - (fark - 110) / 380, 0, 1)) : Q.hal === 'bekler' ? 0 : 0.12; return calar.sazlar('v', { kutu: h === 'yok' ? 1 - 0.07 * N.veda : 0, vapur: v(0), tram: v(1), kiz: v(2), pasa: v(3), el: h === 'yok' ? 1 - 0.13 * N.veda : 0, kosu: kos }, h === 'yok' ? 0.9 : 0.5); } // vedalaşılan dostun çalgısı susar, tepede müzik kutusu yalnız kalır
    if (this.dipC) { const N = this.d.isik!; return calar.katman(N.nobetciler.some((q) => Math.abs(q.n.x - m.x) < 330) && m.x < 6420 ? 1 : 0, N.kosuda ? 1 : 0, false, true, false); } // nöbetçilerin yanında parmak ucu ezgisi, pervanelerin peşinde koşu
    if (this.trenC) return calar.katman(this.trenC.salonda ? 1 : 0, kacis ? 1 : 0, true, false, this.d.tren!.sonKovala); // salonda gramofon, kovalamacada bütün orkestra; sonuncusunda tempo da artar
    if (this.halkaC) return calar.katman(!kacis && b.havuzlar.some((h) => this.d.isikVar(h) && m.x > h.x - 420 && m.x < h.x + h.en + 60) ? 1 : 0, kacis ? 1 : 0);
    if (this.d.kule) return calar.katman(this.d.kule.dusuyor ? 1 : 0, kacis ? 1 : 0, true);
    calar.katman(!kacis && (yakin || (e.durum !== 'yok' && e.durum !== 'cekilir')) ? 1 : 0, kacis ? 1 : 0);
  }

  /** O anki hareketi seçer: adı değişince kukla bir öncekinden buna akar. */
  private hareket(): [ad: string, uret: (t: number) => Poz, gecis: number] {
    const { d } = this, { m, e, s } = d, sapkali = s.durum === 'basta', F2 = this.final;
    if (F2?.poz) return F2.poz;
    const bp = this.kutuC && d.durum !== 'bitti' ? this.kutuC.bacakPoz(e.durum === 'kovala' && Math.abs(e.x - m.x) < 260 || d.durum === 'yakalandi') : undefined; if (bp) return bp;
    const vp = this.vapurC && d.durum !== 'bitti' && this.giris <= 0 ? this.vapurC.poz(this.t) : undefined; if (vp) return vp;
    const kp = this.kilicC && d.durum === 'oyun' && this.giris <= 0 ? this.kilicC.poz() : undefined; if (kp) return kp;
    const dp = this.dipC && d.durum === 'oyun' && this.giris <= 0 ? this.dipC.poz() : undefined; if (dp) return dp;
    const cp = this.cikisC && d.durum === 'oyun' && this.giris <= 0 ? this.cikisC.poz() : undefined; if (cp) return cp;
    if (d.durum === 'yakalandi') return ['asili', (t) => ASILI(t, true, 1), 0.08];
    if (d.durum === 'bitti' && this.sarkan && this.kapanis > 1) { if (this.son.tirman > 0) return ['tirman', TIRMAN, 0.12]; if (this.son.vardi >= 0) return ['cek', CEK, 0.12]; if (Math.abs(m.vx) < 12) return ['dur', DUR, 0.15]; }
    else if (F2?.m && F2.an === 6) return ['tirman', TIRMAN, 0.1];
    else if (F2?.m && F2.an === 9.5) return ['korku', (t) => ({ ...KORKU(t), zip: 0 }), 0.1]; // tramvay düşecek gibi olur
    else if (F2?.m && F2.an === 10) return ['suzul', (t) => ({ ...SUZUL(t * 0.35), yuz: SEVIN(0).yuz }), 0.25]; // havada asılı
    else if (F2?.m && F2.an === 8 && Math.abs(F2.m.vy) <= 30) return ['selam', SELAM, 0.14];
    else if (d.durum === 'bitti' && F2 && F2.an === 9) return ['mendile', () => BAGLA(0.3), 0.3]; // eli mendile gider
    else if (F2?.m) { const v = F2.m.vy; return Math.abs(v) > 30 ? ['hava', (t) => HAVA(v, t, true), 0.06] : ['dur', DUR, 0.08]; }
    else if (d.durum === 'bitti' && F2 && F2.an === 7) return ['cek', CEK, 0.14];
    else if (d.durum === 'bitti' && F2 && F2.an === 8) return ['selam', SELAM, 0.14];
    else if (d.durum === 'bitti' && F2 && F2.an === 5) return ['dur', DUR, 0.2];
    else if (d.durum === 'bitti' && F2 && F2.an > 0) return F2.an < 2 ? ['korku', KORKU, 0.1] : F2.an < 3 ? ['uzan', (t) => ({ ...SEVIN(t), yuz: KORKU(t).yuz, zip: -6 * Math.abs(Math.sin(t * 9)) }), 0.12] : ['sevin', SEVIN, 0.14];
    else if (d.durum === 'bitti' && m.yerde) return !this.ilan || this.ilanYeni ? ['sevin', SEVIN, 0.14] : d.durumSuresi < 2.5 ? ['korku', KORKU, 0.09] : ['dur', DUR, 0.25];
    if (this.giris > BAGLAMA - 0.4) return ['dusAcik', DUS_ACIK, 0.05];
    if (this.giris > 0) return ['bagla', () => BAGLA(1 - this.giris / (BAGLAMA - 0.4)), 0.12];
    if (m.cikis < 0.34) return ['cik', () => CIK(m.cikis), 0.03];
    if (d.halka.el && m.atis > 0.24) { const k = d.halka.el, q = k.tur === 'halka' ? d.halka.halkalar[k.no] : undefined, v = q ? sinirla((q.a * 1.05 + q.w * 0.06 - (q.h.tel && q.u < 1 ? 0.5 : 0)) * m.yon, -1, 1) : sinirla(m.vx * m.yon * 0.0026, -0.8, 0.8); return ['sallan', (t) => SALLAN(t, v), 0.09]; }
    if (d.kule?.evre === 'tepe' && d.kule.t > 0.25) return ['korku', KORKU, 0.1];
    if (m.atis < 0.24) return [m.yerde ? 'at' : 'atHava', () => AT(m.atis, m.yerde), 0.045];
    if (d.ucus.aktif) { const v = sinirla(-m.vy / 260, -1, 1); return ['bin', (t) => BIN(t, v), 0.1]; }
    if (d.kule?.dusuyor && m.vy > 60 && m.vy < 330) return ['suzul', SUZUL, 0.16];
    if (d.suzuluyor && m.vy > 40) return ['suzul', SUZUL, 0.14];
    if (d.tren?.ev) return d.tren.ev.t < 0.17 ? ['evHamle', () => ({ ...HAVA(-420, d.tren!.ev?.t ?? 0, true), yuz: YUZ.korku }), 0.04] : ['evde', (t) => ({ ...KOS(t * 24, 1), yuz: YUZ.korku }), 0.05];
    if ((d.tren?.sersem ?? 0) > 0) return ['korku', KORKU, 0.05];
    if (!m.yerde) return ['hava', (t) => HAVA(m.vy, t, sapkali), 0.08];
    if (d.kayiyor) return ['kay', KAY, 0.12];
    if (this.frenT > 0) return ['fren', FREN, 0.06];
    if (Math.abs(m.vx) > 12) return ['kos', () => KOS(this.evre, this.kosuGucu), 0.1];
    const tehlike = Math.abs(e.x - m.x) < (sapkali ? 130 : 90);
    if ((e.durum === 'golge' || e.durum === 'iner' || e.durum === 'yoklar') && tehlike) return ['korku', KORKU, 0.09];
    // Uzun bekleyince önce sabırsızlanır, sonra seyirciye selam verir.
    const b = this.bosta; if (sapkali && b > 3.4 && b < 7) return ['sabirsiz', SABIRSIZ, 0.22]; if (sapkali && b > 8.4 && b < 10) return ['selam', SELAM, 0.12];
    return ['dur', DUR, 0.17];
  }
  /** Gözleri uçan ya da yerde bekleyen şapkayı, yoksa eldiveni izler. */
  private bakisHedefi(): Nokta | undefined {
    if (this.final && this.kuleC) return this.kuleC.bak; if (this.final && this.bardakC) return this.bardakC.bak; if (this.final && this.halkaC) return this.halkaC.bak; if (this.final && this.aynaC) return this.aynaC.bak; if (this.final && this.trenC) return this.trenC.bak; if (this.final && this.kutuC) return this.kutuC.bak; if (this.final && this.vapurC) return this.vapurC.bak; if (this.final && this.kilicC) return this.kilicC.bak; if (this.final && this.dipC) return this.dipC.bak; if (this.final && this.sonC) return this.sonC.bak; if (this.trenC?.resimde !== undefined) return [sinirla((this.trenC.resimde - this.d.m.x) / 60, -1, 1), -0.8];
    if (this.final?.an === 5 && !this.final.m) return this.kapanis < 6.9 && this.kartDus ? [(this.kartDus.x - this.d.m.x) / 120, sinirla((this.kartDus.y - this.d.m.y + 45) / 120, -1, 1)] : [0.8, -0.6];
    if (this.final && this.final.an > 0 && this.final.an < 3.4) { const f = this.final.sapka ?? { x: this.final.ex, y: this.final.ey }, a = f.x - this.d.m.x, b = f.y - this.d.m.y + 45, l = Math.hypot(a, b) || 1; return [a / l, b / l]; }
    if (this.sarkan && this.kapanis > 1) return [0.35, -0.9]; // yukarıdan gelen mendile bakar
    const { m, s, e } = this.d, h = s.durum !== 'basta' ? s : e.durum !== 'yok' && e.durum !== 'cekilir' ? { x: e.x, y: e.durum === 'golge' ? e.y - 240 : e.y - 90 } : undefined;
    if (!h) return undefined; const dx = h.x - m.x, dy = h.y - (m.y - 45), l = Math.hypot(dx, dy) || 1; return l < 620 ? [dx / l, dy / l] : undefined;
  }

  /** Kayarken hâlâ gittiği yöne bakar. */
  /** 13'te yokuş çıkan tramvayın çatısı: kurallarda düzdür, görüntüsü x'te bu kadar kayar. */
  private egimY(x: number) { return this.cikisC?.kay(x) ?? 0; }
  private get bakis() { return this.frenT > 0 ? Math.sign(this.d.m.vx) || this.d.m.yon : this.d.m.yon; }

  private ciz(dt: number) {
    const { d, t } = this, { m, s, e } = d;
    // Adım boyu hızla uzar; ayak yerde kaymaz.
    this.kosuGucu = sinirla(Math.abs(m.vx) / 185, 0.3, 1); this.yol += Math.abs(m.vx) * dt; this.evre += ((Math.abs(m.vx) * dt) / (67 * this.kosuGucu)) * Math.PI * 2;
    const kay = d.kayiyor, hedefEgik = kay ? Phaser.Math.RadToDeg(Math.atan2(kay.y2 - kay.y, kay.x2 - kay.x)) : 0; this.egik += (hedefEgik - this.egik) * (1 - Math.exp(-dt * 14));
    if (kay) { this.evre = 0; if ((this.kaymaT -= dt) < 0) { this.kaymaT = 0.09; this.p.toz(m.x - 12 * m.yon, m.y - 2, m.yon); if (Math.random() < 0.5) this.p.at(Math.random() < 0.5 ? 'karo' : 'kupa', m.x - 10 * m.yon, m.y - 6, { vx: -60 * m.yon, vy: -90 - Math.random() * 60, ag: 420, omur: 0.5, don: 300, olcek: 0.42, derinlik: 7 }); } if (!this.kayiyordu) calar.cal('kayma'); } this.kayiyordu = !!kay;
    const kosuyor = m.yerde && !kay && Math.abs(m.vx) > 60; if (this.kosuyordu && !kosuyor && m.yerde) { this.mualla.inis(170); this.mualla.sars(150); } this.kosuyordu = kosuyor;
    if (m.yerde && !kay && Math.abs(m.vx) > 180 && Math.random() < dt * 7) this.p.toz(m.x - m.yon * 10, m.y + this.egimY(m.x), m.yon);
    const ayak = Math.floor(this.evre / Math.PI); if (ayak !== this.adimKare) { this.adimKare = ayak; if (m.yerde && !kay && Math.abs(m.vx) > 60) calar.cal('adim', 0.92 + 0.16 * (ayak % 2)); }
    this.ipucu();
    // Bekleme, ani dönüş ve şapkanın yayı
    const bekliyor = m.yerde && Math.abs(m.vx) < 5 && d.durum === 'oyun' && (e.durum === 'yok' || e.durum === 'cekilir'); this.bosta = bekliyor ? (this.bosta + dt) % 11 : 0;
    const ters = m.yerde && !kay && this.sonYon !== 0 && Math.sign(m.vx) === -this.sonYon && Math.abs(m.vx) > 45; if (ters && this.frenT <= 0) { this.p.toz(m.x, m.y + this.egimY(m.x), -this.sonYon); calar.cal('adim', 0.7, 1.6); } this.frenT = ters ? 0.07 : this.frenT - dt;
    const ys = this.yayS, hedefY = m.yerde ? 0 : m.vy > 40 ? -Math.min(6.5, m.vy / 75) : 1.2, hedefR = -Math.min(1, Math.abs(m.vx) / 210) * 7 - (m.yerde ? 0 : sinirla(m.vy / 60, -6, 8));
    for (let n = 0; n < 2; n++) { const h = Math.min(dt, 0.05) / 2; ys.vy += ((hedefY - ys.y) * 330 - ys.vy * 15) * h; ys.y = Math.min(1.6, ys.y + ys.vy * h); ys.vr += ((hedefR - ys.r) * 240 - ys.vr * 13) * h; ys.r += ys.vr * h; }
    const yay = 1 - Math.exp(-dt * 13); this.ezil.x += (1 - this.ezil.x) * yay; this.ezil.y += (1 - this.ezil.y) * yay;

    // Eldiven
    let inis = 0, gorunur = true;
    if (d.durum === 'yakalandi') inis = 1; else if (e.durum === 'golge') inis = 0.1 + 0.08 * Math.sin(t * 16) + 0.12 * Math.min(1, e.t * 2); else if (e.durum === 'iner') inis = 0.25 + 0.75 * (e.t / EL.iner) ** 2;
    else if (e.durum === 'yoklar') inis = 1; else if (e.durum === 'cekilir') inis = 1 - (e.t / EL.cekilir) ** 1.6; else if (e.durum === 'kovala' || e.durum === 'oyalanir') inis = 1; else gorunur = false;
    if (e.durum === 'kovala' && e.t < 0.32 && this.kovalaGiris) inis = (e.t / 0.32) ** 2;
    let ex = e.x, ey = e.y - (1 - inis) * 300;
    const yoklar = (e.durum === 'yoklar' && e.tuttu) || e.durum === 'oyalanir';
    if (d.ucus.aktif?.kovala) ey = e.y + 26;
    if (yoklar) { ex += Math.sin(t * 11) * 7; ey -= 10 + Math.abs(Math.sin(t * 11)) * 4; }
    if (e.durum === 'kovala' && d.durum === 'oyun' && !d.ucus.aktif) {
      // Parmaklarıyla yere vura vura gelir.
      const v = (e.t * 1.7) % 1, yuk = v < 0.72 ? Math.sin((v / 0.72) * Math.PI) ** 0.8 : 0; ey -= yuk * (this.yolVar(e.x) ? 40 : 78); ex += Math.sin(t * 9) * 4;
      const vurus = Math.floor(e.t * 1.7 + 0.28);
      if (vurus !== this.vurus) { this.vurus = vurus; if (vurus > 0 && this.yerVar(e.x)) { if (this.trenC) calar.cal('elAdim', 0.94 + 0.12 * (vurus % 2)); else calar.cal('elIndi', 1.1, 0.75); this.sarsinti = 0.14; for (const x of [-30, 0, 30]) this.p.toz(e.x + x, e.y, -Math.sign(x)); } }
    }
    const kalk = d.durum === 'yakalandi' ? Math.max(0, d.durumSuresi - 0.22) ** 1.5 * 420 : 0;
    if (d.durum === 'yakalandi') { const k = d.ikiye?.ayri ? d.ikiye.u : m; ex = k.x; ey = k.y - (d.ikiye?.ayri ? 56 : 84) - kalk; }
    // Kulede Eldiven alttan tırmanır: ters döner, kartları sıka sıka yükselir; yakalayınca aşağı çeker.
    const alttan = !!d.kule; if (alttan) { const K = d.kule!, kopus = K.evre === 'dusus' && K.t < 0.9; gorunur = e.durum === 'kovala' || d.durum === 'yakalandi' || kopus; if (kopus) { ex = 430 + Math.sin(K.t * 40) * 6; ey = K.s.tepe + 18 + 1100 * K.t * K.t; } else if (d.durum === 'yakalandi') ey = m.y + 6 + kalk; else if (d.kule!.evre === 'tepe') { const u = sinirla(d.kule!.t / 0.8, 0, 1); ey = e.y + (d.kule!.s.tepe + 18 - e.y) * u * u; ex = e.x + (m.x - e.x) * u; } else { ey = e.y + 14 - (K.hazirlik || K.hamle ? 0 : 26 * Math.abs(Math.sin(e.t * 5.2))) - K.hamle * KULE.hamleBoyu + (K.hazirlik ? 26 : 0) + Math.max(0, 1 - e.t / 0.7) * 160; if (K.hazirlik) ex += Math.sin(t * 42) * 4; } }
    if (d.durum === 'bitti' && !this.tema.ilan && !this.tema.pasaFinali && !alttan && !this.bardakC && !this.halkaC && !this.aynaC && !this.trenC && !this.kutuC && !this.vapurC && !this.kilicC && !this.dipC && !this.cikisC) ey -= Math.max(0, d.durumSuresi - 0.5) ** 1.5 * 170; // eli boş çekilir
    if (d.durum === 'bitti' && this.tema.ilan) {
      // Eldiven afişi görünce durur, resme usulca dokunur, sonra gider.
      const T = this.tema.ilan, q = d.durumSuresi, a = sinirla(q / 0.9, 0, 1), y = a * a * (3 - 2 * a); ex += (T.x - 3 - ex) * y; ey += (T.y - 104 - ey) * y - 46 * Math.sin(Math.PI * a); if (q > 0.9 && q < 2.3) { ex += Math.sin((q - 0.9) * 6.7) * 9; ey += Math.abs(Math.sin((q - 0.9) * 6.7)) * -3; } ey -= Math.max(0, q - 2.3) ** 1.7 * 190;
    }
    const F = this.final; if (F) { ex = F.ex; ey = F.ey; if (this.halkaC || this.aynaC || this.trenC || this.kutuC || this.vapurC || this.kilicC || this.dipC || this.cikisC) gorunur = ey > -9000; }
    // Kopan vagonda kalan Eldiven önce şapkayı arar, bulamayınca parmak sallar.
    const kaldi = !F && !!d.tren?.goturdu && s.durum === 'basta', kq = kaldi ? d.tren!.kaldiT - 0.6 : 0, kUz = kaldi ? Math.sin(Math.PI * sinirla((kq - 0.4) / 0.8, 0, 1)) : 0, kSas = kaldi ? Math.sin(Math.PI * sinirla(kq / 0.5, 0, 1)) : 0; if (kaldi) { ex = e.x + 150 * kUz; ey = e.y - 24 - 58 * kSas - 14 * kUz + (kq > 1.2 ? Math.sin(t * 5) * 5 : 0); if (kq - dt < 0.4 && kq >= 0.4) calar.cal('hamle', 1, 0.8); }
    // Ray biterken son vagonun arkasına yapışır, tramvayı geri çeker.
    const yapisir = !F && d.tren?.evre === 'bosluk' && d.durum === 'oyun' && Math.abs(e.x - d.tren.s.vagonlar.at(-1)!.x - 14) < 24; if (yapisir) { ex = e.x + Math.sin(t * 46) * 2.4; ey = e.y + 6; }
    // Halkadaki şapkayı yoklamaz, usulca tutar; geçmiş halkaları iki parmağıyla ayırır.
    const nazik = !F && !!this.halkaC && ((yoklar && !!d.halka.sapkada) || d.perdeler.some((q) => q.t > 0 && q.t < HALKA.perde)); if (nazik) { ex = e.x + Math.sin(t * 3.4) * 4; ey = e.y + (d.halka.sapkada ? 12 : -6) + Math.sin(t * 2.3) * 3; }
    // Boşlukta yere vurmaz: parmakları dalgalanarak uzanır. Geri salınan Mualla'yı kıl payı kaçırır, eli çekilip kapanır.
    const uzanir = !F && !nazik && (this.aynaC ? true : !!this.halkaC && !this.yerVar(e.x)) && e.durum === 'kovala' && d.durum === 'oyun', kapar = uzanir && m.x - 74 < e.x, yakinda = uzanir && (d.halka.sabitX ?? m.x) - e.x < 340;
    // Yakınken iki saniyede bir hamle yapar: gerilir, ileri atılıp boşluğu kavrar, geri çekilir.
    const once = this.hamleT; this.hamleT = yakinda ? this.hamleT + dt : Math.min(this.hamleT, 1.2); const hp = this.hamleT % 2.1, atil = yakinda && hp > 1.6 ? Math.sin(Math.PI * Math.min(1, (hp - 1.6) / 0.42)) : 0, geril = yakinda && hp > 1.2 && hp <= 1.6 ? Math.sin(((hp - 1.2) / 0.4) * 1.57) : 0; if (yakinda && once % 2.1 < 1.6 && hp >= 1.6) { calar.cal('hamle', 1, 0.75); this.sarsinti = Math.max(this.sarsinti, 0.1); }
    if (uzanir) { ex = Math.min(e.x + 135 * atil - 30 * geril, m.x - 74) + Math.sin(t * 5) * 4; ey = e.y - 18 - 26 * geril + 14 * atil + Math.sin(t * 3.1) * 7; }
    const yassi = !!this.trenC && this.trenC.yassi > 0;
    const av = d.ikiye?.ayri ? d.ikiye.u.x : m.x, cati = !F && (!!this.kutuC || (!!this.trenC && !yapisir && !yassi && !d.tren!.cekinir)) && e.durum === 'kovala' && d.durum === 'oyun' && s.durum === 'basta' && av - e.x < 235, hamleOnce = this.catiHamle; this.catiHamle = cati ? this.catiHamle + dt : 0; const cp = this.catiHamle % 1.7, cg = cati && cp > 0.75 && cp <= 1.15 ? Math.sin(((cp - 0.75) / 0.4) * 1.57) : 0, ca = cati && cp > 1.15 ? Math.sin(Math.PI * Math.min(1, (cp - 1.15) / 0.45)) : 0; if (cati && hamleOnce % 1.7 < 1.15 && cp >= 1.15) { calar.cal('hamle', 0.95, 1); this.sarsinti = Math.max(this.sarsinti, 0.16); }
    if (this.kutuC) { this.kutuC.tehdit(cg, ca, Math.min(av - 62, e.x + 150), e.y); if (ca > 0 && hamleOnce % 1.7 < 1.4 && cp >= 1.4) { this.sarsinti = 0.26; for (const x of [-46, -20, 20, 46]) this.p.toz(Math.min(av - 62, e.x + 150) + x, e.y, -Math.sign(x)); } }
    // Marangozhanede iki ayrı hamlesi vardır: biri kavrar, öteki yumruğunu kaldırıp tezgâha indirir
    const yumruk = !!this.kutuC && cg + ca > 0 && Math.floor(this.catiHamle / 1.7) % 2 === 1, yu = sinirla((cp - 1.15) / 0.13, 0, 1);
    if (yumruk) { const q = cp > 1.15 ? 1 : cg; ex = e.x + Math.max(0, Math.min(150, av - 74 - e.x)) * q; ey = e.y - 150 * (cp > 1.15 ? 1 - yu * yu : cg) + (yu >= 1 ? 6 : 0); if (yu >= 1 && hamleOnce % 1.7 < 1.28) { calar.cal('elIndi', 0.72, 1.5); this.sarsinti = 0.42; for (let i = 0; i < 9; i++) this.p.at(i % 3 ? 'talas9' : 'kirik9', ex + (i - 4) * 14, e.y - 6, { vx: (i - 4) * 70, vy: -170 - Math.random() * 210, ag: 900, omur: 0.7, don: 500, olcek: 0.9, derinlik: 11.4 }); for (const x of [-60, -34, 34, 60]) this.p.toz(ex + x, e.y, -Math.sign(x)); } }
    else if (cg + ca > 0) { ex = Math.max(e.x - 46 * cg, Math.min(e.x - 46 * cg + 190 * ca, av - 96)); ey = e.y - 60 * cg - 26 * ca; } if (this.kutuC && !F && e.durum === 'kovala' && d.durum === 'oyun') { ey -= this.kutuC.atlar(e.x); if (s.durum === 'basta') ex = Math.min(ex, av - 128); } const vurdu = !F && !alttan && !yassi && !yapisir && cg + ca === 0 && !nazik && !uzanir && !d.ucus.aktif && e.durum === 'kovala' && (e.t * 1.7) % 1 > 0.72 && (e.t * 1.7) % 1 < 0.84;
    this.eldiven.setVisible(gorunur).setPosition(ex, ey).setScale((yassi ? 0.62 : vurdu ? 1.07 : 1) * (F?.olcek ?? 1), (vurdu ? 0.93 : 1) * (F?.olcek ?? 1)).setAngle(F ? F.aci ?? 0 : yapisir ? -34 : yumruk ? 8 * cg : cg + ca > 0 ? 14 * cg - 30 * ca : kaldi ? -32 * kUz + (kq > 1.2 ? Math.sin(t * 7) * 12 : 0) : uzanir ? -9 + 4 * Math.sin(t * 3.1) + 15 * geril - 12 * atil : alttan ? 180 + Math.sin(t * 5.2) * 7 : d.ucus.aktif ? -14 - 12 * d.ucus.hamle + (d.ucus.hazirlik ? Math.sin(t * 38) * 4 : 0) : e.durum === 'kovala' ? ((e.t * 1.7) % 1 < 0.72 ? -7 : 2) : yoklar ? Math.sin(t * 5.5) * 4 : 0)
      .setDepth(F?.z ?? (this.aynaC?.tersMi ? -23.5 : nazik ? (d.halka.sapkada ? 3.2 : 8.2) : s.durum === 'elde' || e.durum === 'oyalanir' ? 7.5 : 11)); // aynanın içinde Eldiven yalnızca duvardaki aynalarda görünür // şapkayı yoklarken Mualla önünden geçer
    this.eldiven.guncelle(dt, d.durum === 'yakalandi' ? 1 : F ? F.kapa : yapisir ? 0.86 : yumruk ? 0.98 : cg + ca > 0 ? (ca > 0.6 ? 0.95 : -0.25) : kaldi ? (kq < 0.85 ? -0.25 : kq < 1.25 ? 0.95 : (i) => (i === 1 ? 0 : 0.9)) : uzanir ? (kapar || atil > 0.55 ? 0.95 : geril > 0 || atil > 0 ? -0.25 : (i) => 0.12 + 0.34 * Math.max(0, Math.sin(t * 6.4 - i * 0.75))) : nazik ? (i) => (i < 2 ? 0.5 + 0.12 * Math.sin(t * 4) : 0.12 + 0.05 * i) : alttan ? (i) => (d.kule!.evre === 'dusus' || (d.kule!.evre === 'tepe' && d.kule!.t > 0.8) || d.kule!.hazirlik ? 1 : d.kule!.hamle > 0.7 ? 0.9 : d.kule!.hamle > 0 ? -0.25 : 0.42 + 0.58 * Math.sin(e.t * 10.4 - i * 0.9)) : d.durum === 'bitti' ? (this.tema.ilan ? (i) => 0.16 + 0.07 * i + 0.08 * Math.sin(t * 6 - i) : 0.5) : d.ucus.aktif ? (d.ucus.hazirlik ? -0.25 : d.ucus.hamle > 0.55 ? 1 : 0.25) : yoklar ? (i) => 0.52 + 0.48 * Math.sin(t * 9 - i * 1.15) : e.durum === 'kovala' ? (i) => this.kovalaKapa(e.t, i) : e.durum === 'golge' ? (i) => 0.12 + 0.2 * Math.sin(t * 14 - i * 1.3) : e.durum === 'iner' ? -0.25 : 0.3);
    const golgeYol = this.yolVar(e.x), golgeVar = !this.aynaC && d.durum === 'oyun' && !d.kule && ((this.yerVar(e.x) && (e.durum !== 'kovala' || d.b.yerler.some((q) => q.tur === 'zemin' && e.x > q.x && e.x < q.x + q.en && Math.abs(q.y - e.y) < 14))) || !!golgeYol) && (e.durum === 'golge' || e.durum === 'iner' || e.durum === 'kovala');
    this.golge.setVisible(golgeVar).setPosition(e.x, e.y + 3).setScale(PX * (e.durum === 'golge' ? 0.55 + 0.45 * Math.min(1, e.t / 0.4) : 1), PX).setAlpha(0.75 + 0.25 * Math.sin(t * 22)).setAngle(golgeYol ? Phaser.Math.RadToDeg(Math.atan2(golgeYol.y2 - golgeYol.y, golgeYol.x2 - golgeYol.x)) : 0);

    if (golgeVar && !golgeYol) { // gölge zeminin kenarından taşmaz
      const z = d.b.yerler.find((q) => q.tur === 'zemin' && e.x > q.x && e.x < q.x + q.en), yari = this.golge.displayWidth / 2;
      if (z) { const sol = Math.max(e.x - yari, z.x), sag = Math.min(e.x + yari, z.x + z.en); this.golge.setX((sol + sag) / 2).setDisplaySize(Math.max(1, sag - sol), this.golge.displayHeight); }
    }

    // Mualla
    this.zipT += dt;
    const [ad, uret, gecis] = this.hareket(), dususte = this.giris > BAGLAMA - 0.4 ? (1 - (1 - Math.min(1, (this.giris - BAGLAMA + 0.4) / 0.4)) ** 2) * 330 : 0;
    let y = m.y - dususte, x = m.x; if (F?.m) { x = F.m.x; y = F.m.y; }
    if (d.durum === 'yakalandi' && !d.ikiye?.ayri) y = alttan ? m.y + kalk : m.y - kalk;
    y -= this.son.tirman; if (!F) y += this.egimY(m.x);
    const icinde = !!d.bardak.icinde && d.durum === 'oyun'; this.mualla.resim.setVisible(d.durum !== 'dustu' && !icinde && !this.aynaC?.icinde && !((this.cikisC?.tanitim ?? 0) > 0) && !(d.durum === 'oyun' && d.cikis?.son.hal === 'cikti')); if (this.aynaC) this.aynaC.giris = this.giris > 0 ? { ad, uret, gecis, dusus: dususte } : undefined;
    this.mualla.guncelle(dt, ad, uret, { gecis, yon: this.bakis, bak: ad === 'selam' || ad === 'sevin' || ad === 'sabirsiz' ? undefined : this.bakisHedefi(), parca: this.kutuC?.parca, cokebilir: (m.yerde || this.giris > 0) && !this.kutuC?.parca, uzat: (this.zipY - m.y) / KARE.k, uzatPay: m.yerde ? 0 : 1 - sinirla((this.zipT - 0.055) / 0.06, 0, 1) });
    if (this.cikisC && F) this.mualla.resim.setDepth(this.sonC?.derin ?? 9.62); // gölgesi de aynı karede onunla yer değiştirsin
    this.mualla.yerlestir(x, y, this.ezil.x, this.ezil.y, d.durum === 'yakalandi' && !d.ikiye?.ayri ? Math.sin(t * 9) * 7 : d.halka.el ? -Phaser.Math.RadToDeg(d.halka.egik) : d.ucus.aktif ? sinirla(m.vy * 0.05, -13, 12) : d.kule?.dusuyor ? sinirla(m.vx * 0.07, -18, 18) : !m.yerde && Math.abs(m.vx) > 330 ? sinirla(m.vy * 0.045 + 8, -22, 26) * Math.sign(m.vx) : this.egik * 0.8);

    if (this.kilicC && F && this.kuculen < 1) { const b = 30 * this.kuculen; this.mualla.yerlestir(x, y - 30 + b, this.kuculen, this.kuculen, 26 * (1 - this.kuculen)); }
    if (this.vapurC) { const h = F ? undefined : this.vapurC.hal, k = this.mualla.sapka; if (h) { const a = (h.aci * Math.PI) / 180, b = 32 * h.olcek; this.mualla.yerlestir(x - Math.sin(a) * b, y - 30 + Math.cos(a) * b, h.olcek, h.olcek, h.aci); if (h.gizli) { this.mualla.resim.setVisible(false); this.mualla.yerlestir(x, y, h.olcek, h.olcek); } } this.vapurC.bas = { x: x + (k.x + 3) * this.mualla.enOrani, y: y + k.y + 14 }; }
    const yatik = this.kutuC?.yatik; if (yatik) { this.mualla.yerlestir(yatik.x, yatik.y, 1, 1, yatik.aci); this.mualla.resim.setDepth(6.9); if (yatik.gizli) { this.mualla.resim.setVisible(false); this.mualla.yerlestir(yatik.x, yatik.y); } } else if (this.kutuC) this.mualla.resim.setDepth(9);
    const morar = this.vapurC && !F && d.durum === 'oyun' ? sinirla(1 - d.derin!.nefes / 0.34, 0, 1) * (0.7 + 0.3 * Math.sin(t * 14)) : 0; // nefesi azaldıkça morarır
    // Işık: huzmenin dışında hafif gölgede kalır, içinde parlar.
    const isikta = d.b.havuzlar.some((h) => m.x > h.x - 8 && m.x < h.x + h.en + 8), golgede = this.suslar.golge * (isikta ? 0 : 1);
    this.los += (golgede - this.los) * (1 - Math.exp(-dt * 9)); const l = Math.round(255 - 26 * this.los); this.mualla.isik((Math.round(l * (1 - 0.34 * morar)) << 16) | (Math.round((255 - 19 * this.los) * (1 - 0.38 * morar)) << 8) | Math.round(255 - 9 * this.los)); if (this.dipC) this.mualla.isik(this.dipC.muallaTonu);

    // Şapka
    const sp = this.sapka;
    if (F?.sapka) sp.setFrame('sapka').setOrigin(0.5, 0.5).setDepth(F.an < 3 && this.kapanis < 2.7 ? 10.5 : 11.5).setScale(PX * 0.6).setPosition(F.sapka.x, F.sapka.y).setAngle(F.sapka.a).setFlipX(false).setVisible(true);
    else if (this.donus && s.durum === 'basta') {
      // Şapka sahibine uçarak döner.
      const o = this.donus; o.t = Math.min(1, o.t + dt / (this.halkaC && s.durum === 'basta' && Math.hypot(o.x - x, o.y - y) > 110 ? 0.42 : 0.24)); const h = this.mualla.sapka, u = Math.max(0, o.t), q = u * u * (3 - 2 * u);
      sp.setFrame('sapka').setOrigin(0.5, 0.5).setDepth(10).setScale(PX * (0.84 - 0.3 * q)).setVisible(true).setAngle(q * 360).setPosition(o.x + (x + h.x * m.yon - o.x) * q, o.y + (y + h.y - 8 - o.y) * q - 60 * q * (1 - q));
      if (o.t < 0) sp.setFrame('sapkaTers').setOrigin(0.5, 0.86).setAngle(0).setDepth(8).setScale(PX * 0.84 * (1 - 0.25 * Math.sin(-o.t * 11)), PX * 0.84 * (1 + 0.25 * Math.sin(-o.t * 11))); // içinden Mualla çıkınca bir an titrer
      if (o.t >= 1) { this.donus = undefined; this.yayS.vy = 70; this.mualla.sars(-120); }
    } else if (s.durum === 'basta') {
      this.sapkaOlcek = 0.54;
      const k = this.mualla.sapka, yon = this.mualla.enOrani, bas = this.giris > 0, sl = ad === 'selam' ? SELAM_SAPKA(this.mualla.t) : 0, serbest = (1 - sl) * (m.yerde ? 1 : 1 - sinirla(m.vy / 260, 0, 1)); // düşerken eliyle tutar
      sp.setFrame('sapka').setOrigin(0.5, 0.82).setDepth(10).setScale(PX * 0.54 * Math.abs(yon), PX * 0.54).setFlipX(yon < 0).setVisible(d.durum !== 'dustu');
      if (d.durum === 'yakalandi') sp.setPosition(x + 26, y - 30).setAngle(24 + Math.sin(t * 9) * 12);
      else if (bas) { const h = dususte * 1.25 + (dususte ? 0 : Math.abs(Math.sin(Math.min(1, (BAGLAMA - 0.4 - this.giris) * 3.2) * Math.PI)) * 9); sp.setPosition(x + 40, m.y - h).setAngle(dususte * 1.6); } // yanına düşer, bir kez seker
      else sp.setPosition(x + (k.x + 5 * sl) * yon * this.ezil.x, y + (k.y - 4.5 * sl) * this.ezil.y + ys.y * serbest).setAngle((k.r + 17 * sl + ys.r * serbest) * Math.sign(yon));
    } else if (s.durum === 'ucuyor') {
      sp.setFrame('sapka').setOrigin(0.5, 0.5).setDepth(10).setScale(PX * (this.sapkaOlcek += (0.8 - this.sapkaOlcek) * (1 - Math.exp(-dt * 11)))).setPosition(s.x, s.y - 12).setVisible(true).setAngle(sp.angle + dt * 760 * Math.sign(s.vx || 1));
    }
    else if (d.halka.sapkada && (s.durum === 'halkada' || s.durum === 'elde')) sp.setFrame('sapka').setOrigin(0.5, 0.82).setDepth(4.15).setScale(PX * 0.74).setPosition(s.x, s.y - 9).setAngle(Math.sin(t * 3) * 5).setFlipX(false).setVisible(true);
    else if (s.durum === 'kusta') { const q = this.kuslar.sapkaYeri(t); if (q) sp.setFrame('sapka').setOrigin(0.5, 0.5).setDepth(7.6).setScale(PX * q.k).setPosition(q.x, q.y).setAngle(q.a).setFlipX(false).setVisible(true); }
    else sp.setFrame('sapkaTers').setOrigin(0.5, 0.86).setDepth(8).setScale(PX * 0.84 * (1 + 0.04 * Math.sin(t * 8)), PX * 0.84 * (1 - 0.04 * Math.sin(t * 8))).setPosition(s.durum === 'elde' ? ex : s.x, s.y + 1).setAngle(s.durum === 'elde' ? Math.sin(t * 11) * 6 : 0).setVisible(true);

    if (this.vapurC && !F) { if (this.vapurC.hal && s.durum === 'basta') sp.setVisible(false); else if (this.vapurC.sapkaYuzer || this.vapurC.muslukta) { const M = this.vapurC.muslukta; sp.setFrame('sapka').setOrigin(0.5, 0.82).setDepth(M ? 3.5 : 8).setScale(PX * 0.72).setPosition(s.x, s.y + (M ? 6 : -4 + 2.4 * Math.sin(t * 3))).setAngle(M ? 9 * Math.sin(t * 26) : 4 * Math.sin(t * 2.2)).setVisible(true); } }
    if (this.kutuC && !F) { const k = this.kutuC.sapkaYeri; if (k && s.durum === 'basta') sp.setFrame('sapka').setOrigin(0.5, 0.82).setDepth(k.z).setScale(PX * 0.54 * Math.abs(k.yon), PX * 0.54).setFlipX(k.yon < 0).setPosition(k.x, k.y).setAngle(k.a).setVisible(true); else if (this.d.ikiye!.kilitli) sp.setVisible(false); }
    if (this.trenC) {
      const ard = this.trenC.evArdinda && !F && d.durum === 'oyun'; const onu = this.trenC.evOnunde; this.mualla.resim.setDepth(onu ? 5.3 : ard ? 4.8 : 9); if ((ard || onu) && s.durum === 'basta') sp.setDepth(onu ? 5.4 : 4.9);
      this.cicekT = Math.max(0, this.cicekT - dt); this.cicek ??= this.add.image(0, 0, 'tren', 'cicek8').setScale(PX); const cv = this.cicekT > 0 && s.durum === 'basta' && d.durum === 'oyun'; this.cicek.setVisible(cv); if (cv) { const u = 1 - sinirla(this.cicekT / 0.4, 0, 1); this.cicek.setDepth(sp.depth + 0.05).setPosition(sp.x + 9 * m.yon - 40 * u, sp.y - 13 - 16 * Math.sin(Math.PI * u) + 60 * u * u).setAngle(16 * m.yon + sp.angle - 260 * u).setAlpha(1 - u * u); }
    }
    if (this.kilicC && F && this.kuculen < 1) { const k = this.kuculen; sp.setPosition(x + (sp.x - x) * k, y - 30 + 30 * k + (sp.y - y) * k).setScale(sp.scaleX * k, sp.scaleY * k); }
    if (this.dipC && !F) this.dipC.sapkaDuzelt(sp, t); if (this.cikisC && !F) { this.cikisC.sapkaDuzelt(sp, t); if (this.cikisC.tanitim > 0) sp.setVisible(false); } if (this.cikisC && F) { if (!this.sonC?.sapkali) sp.setVisible(false); }
    // Bekleyen şapkanın içinden ışık zerreleri yükselir: "buradan çıkabilirsin".
    sp.setAlpha(1);
    if (s.durum === 'yerde' && (this.iz -= dt) < 0) { this.iz = 0.11; this.p.at(Math.random() < 0.35 ? 'yildiz' : 'toz', s.x + (Math.random() - 0.5) * 22, s.y - 26 + this.egimY(s.x), { vy: -34 - Math.random() * 26, vx: (Math.random() - 0.5) * 12, omur: 0.75, olcek: 0.34, buyu: -0.5, don: 90, derinlik: 7.8 }); }

    this.pullar.forEach((g, i) => { const [px, py] = d.b.pullar![i], var_ = !d.pullar!.alindi[i] && d.pullar!.cikti(i); if (d.pullar!.alindi[i] && g.getData('v')) { this.p.at('yildiz', px, py, { vy: -70, omur: 0.42, olcek: 0.55, don: 300, derinlik: 9.7 }); for (const k of [-1, 1]) this.p.at('toz', px, py, { vx: k * 90, vy: -40, omur: 0.3, olcek: 0.5, derinlik: 9.6 }); } g.setData('v', var_); const v = var_ && px > this.kx - 40 && px < this.kx + this.en + 40; g.setVisible(v); if (v) g.setPosition(px, py + 2.2 * Math.sin(t * 2.6 + i * 0.7)).setScale(PX * (0.94 + 0.16 * Math.max(0, Math.sin(t * 3.2 - i * 0.55)) ** 4)).setAngle(5 * Math.sin(t * 1.9 + i)); });
    // Dekor
    const mk = d.yerler.find((q) => q.tur === 'hareketli'); if (mk && this.makara) { this.makara.x = mk.x - 4; this.ipler.forEach((r, i) => r.setPosition(mk.x + (i ? 98 : 12), mk.y - 180)); }
    if (this.trenC) this.lambalar.forEach((l, i) => l.setX(d.b.bayraklar[i + 1].x - this.trenC!.kayma(d.b.bayraklar[i + 1].x)));
    this.harfler.forEach((h, i) => { const k = this.postacilar[i]; if (k) return k.ciz(t, dt); if (d.b.harfler[i].dususte) h.setVisible(!!d.kule?.dusuyor && !d.harfler[i]); const suz = d.b.harfler[i].dususte ? d.kule!.harf : undefined; h.y = (suz?.y ?? d.b.harfler[i].y) + Math.sin(t * 2.4 + i) * 3.5 + (this.cikisC?.harfKay(h.x) ?? 0); h.angle = Math.sin(t * 1.7 + i) * 4; if (suz) { h.x = suz.x; if (suz.t > 0) h.angle = 17 * Math.cos(suz.t * 1.05) + 5 * Math.sin(t * 5); } if (this.dipC) { const q = this.dipC.harfTonu(h.x, h.y); h.setDepth(6.42).setTint(q.renk).setAlpha(q.alfa * (this.eskiHarf[i] ? ESKI : 1)); } });
    if (this.aranan) this.eksikleriParlat(dt);
    this.gosterge.forEach((g) => { const o = this.oran, b = (g.getData('buyu') ?? 0.8) as number; g.setData('buyu', b + (0.8 - b) * (1 - Math.exp(-dt * 7))).setScale(PX * b * o).setPosition((this.aynaC?.tersMi ? this.sabitEn - g.getData('x') : g.getData('x')) * o, g.getData('y') * o); });
    this.ucanlar = this.ucanlar.filter((w) => { w.t += dt; const u = sinirla((w.t - 0.02) / 0.44, 0, 1), q = u * u * (3 - 2 * u), h = this.gosterge[w.i]; w.g.setPosition(w.x + (h.x - w.x) * q, w.y + (h.y - w.y) * q - 46 * Math.sin(Math.PI * q) - 10 * Math.min(1, w.t / 0.1)).setScale(PX * (1.35 - 0.55 * q) * (1 + (this.oran - 1) * q)).setAngle(-360 * q); if (u < 1) return true; h.setFrame(w.g.frame.name).setAlpha(1).setData('buyu', 1.9); w.g.destroy(); return false; });
    this.plaka.setScale(this.oran).setPosition(this.gosterge[this.aynaC?.tersMi ? 5 : 0].x, this.gosterge[0].y);
    if ((icinde || this.aynaC?.icinde) && s.durum === 'basta') sp.setVisible(false);
    if (s.durum !== 'basta') { this.sonSapka = { x: s.x, y: s.y + this.egimY(s.x) }; this.sapkaYerde = s.durum !== 'ucuyor' && s.durum !== 'kusta' && s.durum !== 'halkada'; this.donus = undefined; }
    this.pasaOyna(dt);
// Yakalanınca ya da düşünce sahne Mualla'nın üstüne kapanır, lambada yeniden açılır.
    const kapan = d.durum === 'yakalandi' ? (d.durumSuresi - (SURE.yakalandi - 0.46)) / 0.4 : d.durum === 'dustu' ? (d.durumSuresi - 0.38) / 0.4 : 0;
    if (kapan > 0) this.acilma = 0; else this.acilma = Math.min(1, this.acilma + dt / 0.6);
    this.irisK = kapan > 0 ? (1 - sinirla(kapan, 0, 1)) ** 1.6 : 1 - (1 - this.acilma) ** 2.2;
    // Yere düşen gölge: yükseldikçe küçülür ve silikleşir.
    let yer: number | undefined; for (const q of d.yerler) if (m.x > q.x - 6 && m.x < q.x + q.en + 6 && q.y >= m.y - 3 && (yer === undefined || q.y < yer)) yer = q.y;
    for (const k of d.yollar) if (m.x > k.x && m.x < k.x2) { const q = yolY(k, m.x); if (q >= m.y - 3 && (yer === undefined || q < yer)) yer = q; }
    const yuk = yer === undefined ? 999 : yer - m.y, gk = sinirla(1 - yuk / 190, 0, 1);
    this.yerGolge.setVisible(gk > 0 && this.son.tirman < 20 && !F?.m && d.durum !== 'dustu' && d.durum !== 'yakalandi' && !icinde).setPosition(m.x + 2, (yer ?? 0) + 2.5 + this.egimY(m.x)).setScale(PX * (0.45 + 0.6 * gk) * this.ezil.x, PX * (0.6 + 0.4 * gk)).setAlpha(0.25 + 0.6 * gk).setAngle(this.egik + (this.cikisC?.egim ?? 0));
  }

  /** Yardım: şapkayı kullanmadan uçurumda bekleyene, sonra şapkadan çıkmayı unutana düğmeyi gösterir. */
  private ipucu() {
    if (this.d.kule) return this.kuleIpucu();
    if (this.bardakC) return this.bardakIpucu();
    if (this.halkaC) return this.halkaIpucu();
    if (this.aynaC) return this.aynaIpucu();
    if (this.kutuC) return this.kutuIpucu();
    if (this.vapurC) return this.vapurIpucu();
    if (this.kilicC) return this.kilicIpucu();
    if (this.dipC) return this.dipIpucu();
    if (this.cikisC) return this.cikisIpucu();
    if (this.trenC) return this.trenIpucu();
    if (this.d.kus.liste.length) return this.kusIpucu();
    // Bir kez az sekince, basılı tutmayı öğrenene kadar mendilin yanında gösterilir.
    const yakin = this.d.yollar.some((k) => k.tur === 'yay' && Math.abs(this.d.m.x - (k.x + k.x2) / 2) < 300), tut = yakin && (this.tutOgrendi ? this.sekme >= 3 : this.azSekti); if (tut !== this.tutVurgu) { this.tutVurgu = tut; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, basiliTut: tut }); }
    const { m, s } = this.d, bekliyor = this.cikisSayisi < 2 && ((s.durum === 'basta' && m.yerde && ((m.x > 1410 && m.x < 1502 && this.cikisSayisi === 0) || (m.x > 1960 && m.x < 2052))) || s.durum === 'yerde');
    if (bekliyor !== this.vurgulu) { this.vurgulu = bekliyor; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: bekliyor, yazi: s.durum === 'yerde' ? 'şapkadan çık' : 'şapkayı at' }); }
  }
  private vurgulu = false;
  /** Kuş bölümünde: önce "kuşa at", kuş iyi bir yerin üstündeyken "şimdi çık". */
  private kusIpucu() {
    const { m, s, e, kus, durum } = this.d; let y = '', z = '';
    if (durum === 'oyun' && kus.tasiyan && kus.tasiyan === kus.pasa && kus.simitler.some((q) => q.durum === 'asili' && Math.abs(q.x - m.x) < 460)) z = 'simide zıpla';
    if (durum === 'oyun' && (this.kusCikis < 3 || e.durum === 'kovala' || kus.tasiyan === kus.pasa)) {
      if (s.durum === 'basta' && m.yerde) { if (kus.liste.some((k) => k.durum === 'bekler' && (k.x - m.x) * m.yon > 110 && (k.x - m.x) * m.yon < 330 && Math.abs(k.y - m.y) < 120)) y = 'kuşa at'; }
      else if (s.durum === 'kusta' && kus.tasiyan === kus.pasa) { const a = kus.simitler.some((q) => q.durum === 'asili' && Math.abs(q.x - m.x) < 600 && q.x < kus.pasa!.x); if (kus.pasa!.durum === 'tutar' && !a) y = this.d.b.pasa?.[kus.pasa!.sahne].ucus === undefined ? 'oradan çık' : 'sırtına çık'; }
      else if (s.durum === 'kusta') { const alt = Math.min(...this.d.yerler.filter((q) => s.x > q.x + 6 && s.x < q.x + q.en - 6 && q.y > s.y - 6).map((q) => q.y)); if (Math.abs(s.x - m.x) > 230 && alt - s.y < 200 && alt < m.y + 140) y = 'şimdi çık'; }
    }
    if (this.d.ucus.aktif && this.d.ucus.t < 3.2 && this.d.ucus.sahneler.indexOf(this.d.ucus.aktif) === 0) { y = ''; z = 'basılı tut, yüksel'; }
    if (y + z !== this.kusVurgu) { this.kusVurgu = y + z; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, ziplaYazi: z || undefined }); }
  }
  /** Bardaklarda: ilk fincanda "fincana at", fırlarken "şimdi at", bul karayıda "bunu aç". */
  private bardakIpucu() {
    const { m, s, bardak: K, durum, e } = this.d; let y = '', w = ''; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.d.bayrak === 0 && this.giris <= 0 && m.x > 300 && m.x < 700 && m.y > 300) w = 'bardağa gir';
    if (durum === 'oyun' && e.durum !== 'kovala') {
      const f = this.d.b.bardaklar!.find((q) => q.tur === 'fincan' && q.yon === 'sol' && q.x - m.x > 40 && q.x - m.x < 330 && Math.abs(q.y - m.y) < 90), ucus = !m.yerde && this.d.bayrak === 7 && m.x > 8660 && m.x < 9230;
      if (K.onunde()) y = 'bunu aç'; else if (s.durum === 'yerde' && Math.abs(s.x - m.x) > 200) y = 'oradan çık'; else if (ucus && s.durum === 'basta') y = 'şimdi at'; else if (ucus && s.durum === 'ucuyor' && s.x > 9240) y = 'şimdi çık'; else if (s.durum === 'basta' && m.yerde && f && this.cikisSayisi < 3) y = 'fincana at';
    }
    if (y + w !== this.kusVurgu) { this.kusVurgu = y + w; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, sagYazi: w || undefined }); }
  }
  private aynaAtis = 0;
  /** Aynalı bölümde: ilk salonda "aynaya bak", camda "cama at", büyük aynada "aynaya at". */
  private aynaIpucu() {
    const { m, s, ayna, durum, bayrak } = this.d, A = ayna!; let y = '', w = ''; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0 && !A.kilitli && !this.aynaC!.kapali) {
      if (A.no === 0 && m.x < 300) w = 'ona doğru koş'; if (A.no === 4 && m.x < A.oda!.eksen - 110) w = 'yansımana bak'; if (A.no === 5 && this.aynaC!.yanlis > 0) w = 'dolabın karşıda';
      if (bayrak === 10 && m.x > 13000 && m.x < 13330) w = 'sola koş';
      const o = A.oda, cam = this.d.yerler.find((q) => q.tur === 'cam' && q.x > m.x && q.x - m.x < (o ? 190 : 230) && (!o || q.x < o.x1)); if (cam && ((!o && this.d.yakalanma > 0) || A.no === 3 || A.no === 5 || this.bosta > 2.4)) { /* yalnız ilk karşılaşmada, bir de takılana */ if (s.durum === 'basta' && m.yerde) y = o?.uclarda ? 'aynaya at' : 'camdan geçir'; else if (s.durum === 'yerde') y = o?.uclarda ? 'yer değiştir' : 'oradan çık'; }
    }
    if (y + w !== this.kusVurgu) { this.kusVurgu = y + w; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, sagYazi: w || undefined }); }
  }
  /** Gökte: kaç kez süzüldü, kaç kez şapkasının üstüne bastı. */
  private ipucuT = 0;
  /** Kanca çözülürken zaman kısa süre ağırlaşır; kopuş görünsün. */
  private agir = 0; private sonIs?: (typeof ISLER9)[0]; /** Uzun aralığın kenarında duraksadığı süre. */ private kenarT = 0; /** Evden çıkarken şapkasına takılan sardunya; sayaç bitince düşer. */ private cicekT = 0; private cicek?: Phaser.GameObjects.Image; private yavasladi = new Set<string>();
  /** Çatıda Eldiven'in hamle saati. */
  private catiHamle = 0;
  /** Tramvayda neyi kaç kez becerdi; becerince yazısı bir daha çıkmaz. */
  private ogrenilen: Record<string, number> = {};
  private ogren(ne: string, n = 1) { this.ogrenilen[ne] = Math.max(0, (this.ogrenilen[ne] ?? 0) + n); }
  /** Marangozhanede: kimin nereye gideceğini levhalar gösterir; yazı ilk denemelerde ve duraksayana çıkar. */
  private kutuIpucu() {
    const { m, s, e, durum } = this.d, I = this.d.ikiye!, O = this.ogrenilen; let y = '', z = '', w = ''; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0 && !I.kilitli && I.kesik) {
      const kac = e.durum === 'kovala', on = ISLER9.find((q) => q.bacak && q.x2 > m.x - 12), yakin = !!on && on.x - m.x < 190, tahta = I.tahtalar.find((q) => Math.abs(m.x - q.x) < 210 && m.y > q.y - 40), ip = I.s.asmalar.find((q, i) => Math.abs(q.x - m.x) < 330 && q.y < m.y && I.kapilar[q.kapi].k.x > m.x && I.kapilar[i].acik < 0.5);
      this.kenarT = m.yerde && Math.abs(m.vx) < 20 ? this.kenarT + this.game.loop.delta / 1000 : 0; const yeni = (O.bol ?? 0) < 2 || this.kenarT > 1.6, dur = this.kenarT > 1.3, tur = (q: { tur: string }) => (q.tur === 'sandik' ? 'basamak' : q.tur);
      // Bir engeli bacaklarla geçmek o kuralı öğrenmek sayılır.
      if (this.sonIs && m.x > this.sonIs.x2 && m.yerde) { this.ogren(tur(this.sonIs)); this.sonIs = undefined; } if (I.ayri && on && yakin && !this.sonIs) this.sonIs = on;
      if (I.ayri) {
        if (I.u.hal === 'bant') { if (!I.bantlar[I.u.bant].bitti && dur) w = 'düğmeye koş'; }
        else if (I.u.hal === 'asili' && I.kapilar[I.s.asmalar[I.u.asma].kapi].k.x > m.x - 30) { if ((O.ip ?? 0) < 1 || dur) w = 'kapıdan geç'; }
        else if (tahta || (I.tahtalar.some((q) => Math.abs(m.x - q.x) < 420) && !m.yerde)) { /* fırlayış: yolu pullar gösterir */ }
        else if (on && yakin && on.tur !== 'kapi' && !kac) { if ((!O[tur(on)] && this.kenarT > 0.35) || dur) { if (on.tur === 'alcak') w = 'altından geç'; else z = on.tur === 'cukur' ? 'uzağa zıpla' : 'yükseğe zıpla'; } }
        else if (I.ayriT > 0.45 && ((O.cagir ?? 0) < 2 || (kac && e.x > I.u.x - 210) || I.ayriT > 4)) y = 'çağır';
      } else if (s.durum !== 'basta') { if (s.durum === 'yerde' && ((O.bol ?? 0) < 2 || s.sure > (tahta && !O.tahta ? 0.6 : 1.6))) y = 'çık'; }
      else if (tahta && !kac) { if (this.kenarT > (O.tahta ? 2 : 0.7)) { if (this.d.tasiyan === tahta.yer && m.x < tahta.x) y = 'öbür uca at'; else if (m.x < tahta.x - 60) z = 'üstüne çık'; } }
      else if (ip && !kac) { if ((O.ip ?? 0) < 1 || this.kenarT > 1.6) y = 'ipe at'; }
      else if (on && on.x - m.x < 130 && on.tur !== 'kapi' && !kac && yeni) y = 'şapkayı at';
    }
    this.kunyele(y, z, w, () => {
      const u = I.u, T = I.tahtalar.find((q) => Math.abs(m.x - q.x) < 420), on = ISLER9.find((q) => q.bacak && q.x2 > m.x - 12), ip = I.s.asmalar.find((q) => Math.abs(q.x - m.x) < 340);
      if (y === 'çık') return { x: s.x, y: s.y - 40 }; if (y === 'çağır') return { x: u.x, y: u.y - 62 }; if (y === 'ipe at' && ip) return { x: ip.x, y: ip.y + 30, alt: true }; if (y === 'öbür uca at' && T) return { x: T.x + 66, y: T.y - 44 }; if (z === 'üstüne çık' && T) return { x: T.x - 66, y: T.y - 22 };
      if (w === 'düğmeye koş') { const b = I.s.bantlar[u.bant].buton; return { x: b.x, y: b.y - 40 }; } if (w === 'kapıdan geç') { const k = I.s.kapilar[I.s.asmalar[u.asma].kapi]; return { x: k.x + 12, y: k.alt - 96 }; }
      void on; return { x: m.x, y: m.y - (I.ayri ? 74 : 98) };
    });
  }
  /** Kılıçlarda: yamaya ilk atışta yazar; saplı kılıcın önünde bekleyene ve sandıkta delik ilk göründüğünde hatırlatır. */
  private kilicIpucu() {
    const { m, s, durum } = this.d, N = this.d.kilic!, O = this.ogrenilen, B = N.sandik, D = N.s.sandik; let y = '', z = ''; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0) {
      this.kenarT = Math.abs(m.vx) < 20 && m.yerde ? this.kenarT + this.game.loop.delta / 1000 : 0; const yama = N.yamalar.find((q) => q.hal === 'sarkik' && q.y.x > m.x && q.y.x - m.x < 440), ust = m.y < D.ust + 130 && m.y > D.ust + 40;
      if (B.hal === 'bitti') { if (s.durum === 'yerde' && s.y < D.ust + 4 && s.sure > 0.9) y = 'çık'; else if (s.durum === 'basta' && ust && Math.abs(m.x - D.delik) < 90 && this.kenarT > 1.1) y = 'delikten at'; else if (this.kenarT > 1.6 && m.y > D.alt - 20) z = 'kılıçlara tırman'; }
      else if (B.hal === 'acik' && yama && s.durum === 'basta' && ((O.dikis ?? 0) < 1 || this.kenarT > 1.4 || (N.igne.takildi && N.ignede))) y = 'yamaya at';
      else if (B.hal === 'acik' && s.durum === 'yerde' && N.sapkaYama >= 0 && (O.dikisCik ?? 0) < 2 && N.yamalar[N.sapkaYama].t > 0.05) y = 'şapkadan çık';
      else if (N.sapkaYama < 0 && s.durum === 'yerde' && s.sure > 2 && !this.d.yol && Math.abs(s.x - m.x) > 60) y = 'çık';
    }
    this.kunyele(y, z, '', () => { const q = N.yamalar.find((k) => k.hal === 'sarkik' && k.y.x > m.x); if (y === 'yamaya at' && q) return { x: q.y.x, y: q.y.y - 58 }; if (y === 'delikten at') return { x: D.delik, y: D.ust + 40 }; if (y === 'çık' || y === 'şapkadan çık') return { x: s.x, y: s.y - 40 }; if (z) return { x: D.x + D.en - 60, y: D.alt - 66 }; return { x: m.x, y: m.y - 92 }; });
  }
  /** Dipte: karanlığa ilk atış, ilk askı, ilk koşu ve geri getirilecek ilk kişi yazar; ötekiler ancak duraksayana. */
  private dipIpucu() {
    const { m, s, durum } = this.d, N = this.d.isik!, O = this.ogrenilen, D = N.s.dip, S = N.son; let y = '', w = '', yer: { x: number; y: number; alt?: boolean } | undefined; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0 && !N.kilitli) {
      this.kenarT = Math.abs(m.vx) < 20 && m.yerde ? this.kenarT + this.game.loop.delta / 1000 : 0; const basta = s.durum === 'basta', n = N.nobetciler.find((q) => q.n.x > m.x && q.n.x - m.x < 330 && Math.abs(q.n.y - m.y) < 8), a = n ? N.s.askilar.filter((q) => q.x < n.n.x && n.n.x - q.x < 360).at(-1) : undefined;
      if (S.evre === 'karanlik') {
        const i = S.geri.indexOf(false), h = D.hedefler[i]; if (S.kaldirma >= 1) { y = 'şapkadan çık'; yer = { x: D.lamba.x, y: D.lamba.y + 76 }; } else if (S.kaldirma < 0) { if (s.durum === 'yerde') { if ((O.geri ?? 0) < 1 || s.sure > 0.8) { y = 'şapkadan çık'; yer = { x: s.x, y: s.y - 44 }; } } else if (basta && S.t > 1 && (((O.geri ?? 0) < 1 && S.t > 1.4) || this.kenarT > 1.5)) { y = h ? 'yanına at' : 'ışığa at'; yer = h ? { x: h.x, y: h.y - (i ? 48 : 106) } : { x: D.lamba.x, y: D.lamba.y + 76 }; } }
      } else if (n && a) { if (basta && ((n.uyanik && n.n.x - m.x < 90 && ((O.aski ?? 0) < 1 || this.kenarT > 1.2)) || (this.kusVurgu === 'askıya as' && m.x < n.n.x))) { y = 'askıya as'; yer = { x: a.x, y: a.y - 26 }; } else if (N.askida >= 0 && (O.aski ?? 0) < 2 && this.kenarT > 0.8 && !n.uyanik) { w = 'uyurken geç'; yer = { x: n.n.x, y: n.n.y - 176 }; } }
      else if (N.pervane.hal === 'tasir' && N.pervane.t < 2 && !O.kosu12) { w = 'ışıkla koş'; yer = { x: m.x + 30, y: this.yerY + 44, alt: true }; }
      else if (s.durum === 'yerde' && N.askida < 0 && ((O.cik12 ?? 0) < 2 || s.sure > 0.9)) { y = 'şapkadan çık'; yer = { x: s.x, y: s.y - 44 }; }
      else if (basta && !N.kosuda && m.yerde) { const q = N.s.kayiplar.filter((k) => !k.sahne && k.ad !== 'koltuk' && k.x + k.en / 2 - m.x > 120 && k.x + k.en / 2 - m.x < 420 && k.y < m.y + 70 && k.y > m.y - 90).sort((p, r) => p.x - r.x)[0]; if (q && m.x > 1960 && ((m.y > 430 && (O.cik12 ?? 0) < 1) || this.kenarT > 1.5)) { y = 'karanlığa at'; yer = { x: q.x + q.en / 2, y: q.y - 46 }; } }
    }
    this.kunyele(y, '', w, () => yer ?? { x: m.x, y: m.y - 92 });
  }
  /** Şapkadan yukarı: yazının ne zaman çıkacağına kural tarafı karar verir. */
  private ipucu13 = new Ipucu13(); private tepeHal = 'yok'; /** Ekrana basılı mı: son sahnede el uzatılırken bakılır. */ private basili = false;
  private cikisIpucu() {
    if (this.d.durum === 'bitti') return; const h = this.d.cikis!.son.hal, sahne = h === 'soz' || h === 'cikti', K = this.registry.get('kumanda') as Kumanda; if (this.cikisC!.tanitim > 0) { if (this.tepeHal !== 'tanitim') { this.tepeHal = 'tanitim'; K.goster({ hareket: false, sapka: false }); } return; } if (h !== this.tepeHal) { this.tepeHal = h; if (sahne) { this.kusVurgu = ''; this.kunye.goster('', 'sapka'); } K.goster({ hareket: !sahne, sapka: !sahne }); document.body.classList.toggle('sinema', sahne); } { const a = sinirla(this.plaka.alpha + (h === 'yok' ? 1 : -1) * this.game.loop.delta / 400, 0, 1); if (a !== this.plaka.alpha) { this.plaka.setAlpha(a); this.gosterge.forEach((g) => g.setAlpha(a)); } } if (sahne) return; // söz verilirken ve ışık sönerken oyuncu yalnız izler
    this.ipucu13.ilerle(this.d, this.game.loop.delta / 1000); const q = this.giris <= 0 ? this.ipucu13.oku(this.d) : undefined, al = (k: string) => (q?.dugme === k ? q.yazi : '');
    this.kunyele(al('sapka'), al('zipla'), al('sag') || al('sol'), () => this.cikisC!.yaziYeri(q ?? { x: this.d.m.x, y: this.d.m.y - 92 }), q?.dugme === 'sol');
  }
  /** Su altında: yüzme, ızgara, musluk ve ağ ilk karşılaşmada yazar; nefesi azalana şapkadaki hava hatırlatılır. */
  private vapurIpucu() {
    const { m, s, durum } = this.d, N = this.d.derin!, O = this.ogrenilen; let y = '', z = ''; const w = ''; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0 && !N.mesgul) {
      this.kenarT = Math.abs(m.vx) < 20 ? this.kenarT + this.game.loop.delta / 1000 : 0; const dur = this.kenarT > 1.4, disari = s.durum === 'basta', su = N.suda, az = su && N.basi && N.nefes < 0.42, izgara = m.x > 1700 && m.x < 2255 && m.y > 230, musluk = m.x > 2130 && m.x < 2640 && m.y < 200 && N.sular[2].hedef > 0, ag = m.x > 5540 && m.x < 5780 && m.y > 60 && m.y < 390, ag2 = (m.x > 9900 && m.x < 10300 && m.y > -200) || (m.x > 8290 && m.x < 8440 && m.y > -200), bekler = this.kenarT > 1.1, gelgit = m.x > 7380 && m.x < 7860 && m.y > -200;
      if (!disari) { const gecti = izgara ? s.y < 170 : ag ? s.x > 5830 : ag2 ? s.x > (m.x < 9000 ? 8480 : 10340) : true; if (N.sapkaMusluk < 0 && (s.durum === 'yerde' || (ag2 && gecti)) && gecti && ((O.cik10 ?? 0) < 2 || az || s.sure > 1.2)) y = 'çık'; }
      else if (az && N.vurT > 1.2) y = 'şapkayı at, hava al'; else if (izgara) y = 'şapkayı at'; else if (musluk && m.y < 170 && bekler) y = 'musluğa at'; else if ((ag && bekler) || (ag2 && this.kenarT > 0.55)) y = 'ağdan at'; else if (gelgit && !O.hickirik && dur) y = 'musluğa at';
      if (!y && su && m.x < 1300 && (O.kulac ?? 0) < 2 && m.y > 300) z = 'basılı tut';
    } else if (durum === 'oyun' && N.mesgul && m.x > 3200 && m.x < 3560 && m.y < 0) z = 'basılı tut: yüksel';
    this.kunyele(y, z, w, () => { if (z === 'basılı tut: yüksel') return { x: 3250, y: -200 }; if (y === 'çık') return { x: s.x, y: s.y - 44 }; const q = this.vapurC!.ipucuYeri(y, m.x); return q ?? { x: m.x, y: m.y - 92 }; });
  }
  /** Yazıyı işaret ettiği şeyin yanındaki künyede gösterir, düğmesi de çağırır. */
  private kunyele(y: string, z: string, w: string, hedef: () => { x: number; y: number; alt?: boolean }, solda = false) {
    const iz = y + z + w; if (iz) { if (iz !== this.kusVurgu) this.ipucuT = this.d.t; } else if (this.kusVurgu && this.d.t - this.ipucuT < 0.5) return;
    if (iz) this.kunyeSimge = y ? 'sapka' : z ? 'zipla' : solda ? 'sol' : 'sag'; this.kunye.goster(y || z || w, this.kunyeSimge, iz ? hedef() : undefined);
    if (iz !== this.kusVurgu) { this.kusVurgu = iz; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, ziplaYazi: z || undefined, sagYazi: w || undefined, solda, kunyede: true }); }
  }
  private sonEngel?: object;
  /** Tramvayda: her yeni engelin ne istediği ilk karşılaşmalarda yazar. */
  private trenIpucu() {
    const { m, s, durum } = this.d, T = this.d.tren!, O = this.ogrenilen; let y = '', z = '', w = '', in_: number | undefined; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0) {
      const asagida = m.y > 480, on = T.engeller.filter((k) => k.x > m.x - 70).sort((a, b) => a.x - b.x)[0], sure = on ? T.sure(on) : 9;
      // Bir kapıyı aralıkta, bir bariyeri havada geçirmek öğrenmek sayılır.
      if (this.sonEngel && !T.engeller.some((k) => k === this.sonEngel && k.x > m.x - 60)) { const k = this.sonEngel as { tur: string; oldu: boolean }; if (!k.oldu && k.tur !== 'makas') this.ogren(k.tur); this.sonEngel = undefined; } if (on && !this.sonEngel && on.x - m.x < 200) this.sonEngel = on;
      if (T.evre === 'bosluk') z = T.t > TREN.sonErken - 0.1 ? 'zıpla!' : '';
      else if (T.arkaya >= 0) { if (!O.kanca) y = 'arkaya at'; }
      else if (!O.kanca && s.durum !== 'basta' && !T.goturdu && T.s.kancalar.some((n, i) => !T.basildi[i] && m.x > T.s.vagonlar[n].x - 90 && m.x < T.kanca(n) - 14 && T.kurulu !== i)) w = 'kola koş';
      else if (!O.uzun && T.s.vagonlar[T.vagonda(m.x)].ara === 'uzun' && !on && T.vagonX(T.vagonda(m.x)) + T.s.vagonlar[T.vagonda(m.x)].en - m.x < 190) y = s.durum === 'yerde' && s.x > m.x + 120 ? (s.sure > 0.9 ? 'şapkadan çık' : '') : s.durum === 'basta' && this.kenarT > 0.8 ? 'karşıya at' : ''; // bilinen numara: ancak duraksayana hatırlatılır
      else if (on?.tur === 'kapi' && (O.kapi ?? 0) < 2) { if (!asagida && sure < 1.9 && !T.ev) { const n = T.vagonda(m.x), v = T.s.vagonlar[n], x = T.vagonX(n) + v.en + 48; if (v.ara === 'sahanlik' && on.x > x + 40) { in_ = x; if (!this.yavasladi.has('ev') && on.x - m.x < 640) { this.yavasladi.add('ev'); this.agir = 0.9; } } } }
      else if (on?.tur === 'bariyer' && (O.bariyer ?? 0) < 1 && !asagida && !on.oldu && sure < 1.5) z = 'üstünden atla';
      else if (on?.tur === 'makas' && !on.oldu && (O.makas ?? 0) < 2 && on.x - m.x < 470 && on.x > m.x + 40 && s.durum === 'basta') y = 'kola at';
    }
    const kenarda = durum === 'oyun' && m.yerde && Math.abs(m.vx) < 20 && T.s.vagonlar[T.vagonda(m.x)].ara === 'uzun'; this.kenarT = kenarda ? this.kenarT + this.game.loop.delta / 1000 : 0;
    this.trenC!.inYeri = in_;
    if (y + z + w) { if (y + z + w !== this.kusVurgu) this.ipucuT = this.d.t; } else if (this.kusVurgu && this.d.t - this.ipucuT < 0.7) return; // bir an görünüp kaybolmaz
    if (y + z + w !== this.kusVurgu) { this.kusVurgu = y + z + w; if (['arkaya at', 'kola at'].includes(y) && !this.yavasladi.has(y)) { this.yavasladi.add(y); this.agir = y === 'kola at' ? 1 : 1.5; } // ilk kez görülen yazı okunana kadar zaman yavaşlar
      (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, ziplaYazi: z || undefined, sagYazi: w || undefined }); }
  }
  /** Kaç kez bıraktı, kaçı iyiydi, şapka kaç kez halkaya takıldı. */
  private inisYeri?: number;
  private hamleT = 0;
  private halkaBirakma = 0;
  private halkaIyi = 0;
  private takildi = 0;
  /** Halkalarda: "halkaya zıpla", öne savrulunca "şimdi bırak", uzaktakine "halkaya at". */
  private halkaIpucu() {
    const { m, s, halka: H, durum, bayrak } = this.d; let y = '', z = '', simdi = false; if (durum === 'bitti') return;
    if (durum === 'oyun' && this.giris <= 0) {
      const k = H.el, q = k?.tur === 'halka' ? H.halkalar[k.no] : undefined, sirada = H.halkalar.filter((h) => h.x > m.x + 40).sort((p, r) => p.x - r.x)[0];
      if (!k && m.yerde && bayrak === 0 && m.x > 560 && m.x < 765 && m.y < 450) z = 'halkaya zıpla';
      if (!k && m.yerde && bayrak === 4 && this.halkaIyi < 6 && !H.halkalar[7].kilitli && m.x > 5000) z = 'halkaya zıpla';
      if (q && this.halkaIyi < 3 && !(q.h.tel && q.u < 1) && (bayrak !== 3 || q.x > 4000)) { z = 'öne savrulunca bas'; simdi = H.iyiAn; }
      if (k?.tur === 'dolunay' && bayrak === 5) { z = 'yükselince bas'; simdi = H.iyiAn; }
      if (!k && bayrak === 5 && m.x > 6380 && m.x < 6720) z = m.yerde ? 'dolunaya zıpla' : '';
      const kilit = H.halkalar.find((h) => h.kilitli && h.x > m.x && h.x - m.x < 640); // ışıktaki geçmiş halkalar: kuralı başka, yazısı da başka
      if (kilit && s.durum === 'basta' && this.d.isikVar(this.d.b.havuzlar[kilit.x < 8000 ? 0 : 1]) && ((m.yerde && bayrak === 4 && kilit.x - m.x < 330) || (q && kilit.x > 8000))) y = 'ışığa at';
      else if (this.takildi < 3) {
        if (s.durum === 'halkada' && H.kilitliSapka < 0) y = 'oradan çık';
        else if (s.durum === 'basta' && sirada && ((m.yerde && (bayrak === 2 || bayrak === 4) && sirada.x - m.x < 330 && sirada.x - m.x > 200) || (q && bayrak === 3 && q.x < 4000 && q.a > 0.05))) y = 'halkaya at';
      }
    }
    const iz = y + z + simdi; if (iz !== this.kusVurgu) { this.kusVurgu = iz; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, ziplaYazi: z || undefined, simdi }); }
  }
  /** Kulede: ilk kapalı kartlarda "karta at", kart açılınca "oradan çık"; düşerken "basılı tut, süzül". */
  private kuleIpucu() {
    const { m, s, kule: K, durum } = this.d; let y = '', z = ''; if (durum === 'bitti') return; // bitiş sahnesinde düğmeler gizli kalır
    if (durum === 'oyun' && this.cikisSayisi < 3 && K!.evre === 'cikis') { if (s.durum === 'yerde' && s.y < m.y - 40) y = 'oradan çık'; else if (s.durum === 'basta' && m.yerde && K!.kartlar.some((q) => q.hal === 'kapali' && m.y - q.k.y > 40 && m.y - q.k.y < 130 && Math.abs(q.k.x + 64 - m.x) < 330)) y = 'karta at'; }
    if (K!.dusuyor && K!.t > 0.5 && K!.t < 3.6) z = 'basılı tut, süzül';
    if (y + z !== this.kusVurgu) { this.kusVurgu = y + z; (this.registry.get('kumanda') as Kumanda).goster({ hareket: true, sapka: true, vurgu: !!y, yazi: y || undefined, ziplaYazi: z || undefined }); }
  }
  /** Gergin mendilde zıplaya basmadan üst üste kaç kez sekti? İkide ipucu çıkar. */
  private sekme = 0;
  private tutVurgu = false;
  private azSekti = false;
  private tutOgrendi = false;
  private kayiyordu = false;
  private ilanYeni = false;

  /** Paşa: molada bekler, yakındaki şapkaya doğru seker, Mualla yaklaşınca uçup gider. */
  private pasaOyna(dt: number) {
    const T = this.tema.pasa; if (!T) return;
    const { m, s } = this.d, p = this.pasa, yerde = p.y >= T.y;
    if (this.pasaUctu) { p.x += 190 * dt; p.y -= 170 * dt; p.setFlipX(true).setFrame(Math.sin(this.t * 30) > 0 ? 'pasa2' : 'pasa3').setAngle(-10); return; }
    if (Math.abs(m.x - p.x) > 700) return;
    const sapkaDx = s.durum === 'yerde' ? s.x - p.x : 1e4, muallaDx = m.x - p.x;
    if (Math.abs(muallaDx) < 78 && Math.abs(m.y - p.y) < 110) { this.pasaUctu = true; calar.cal('sapkaDondu', 1.5, 0.7); return; }
    const git = Math.abs(sapkaDx) < 260 && Math.abs(sapkaDx) > 24;
    if (yerde && git && Math.sin(this.t * 3) > 0) this.pasaVy = -90;
    if (this.pasaVy || !yerde) { p.y += this.pasaVy * dt; this.pasaVy += 620 * dt; p.x = sinirla(p.x + (git ? Math.sign(sapkaDx) * 60 : 0) * dt, T.sol, T.sag); if (p.y >= T.y) { p.y = T.y; this.pasaVy = 0; } }
    const bak = Math.abs(sapkaDx) < 260 ? sapkaDx : muallaDx; p.setFlipX(bak > 0).setFrame(!yerde ? 'pasa2' : Math.sin(this.t * 2.1) > 0.55 ? 'pasa1' : 'pasa0');
  }

  private kameraKoy(dt: number) {
    const { d } = this, m = d.m, b = d.b; if (d.durum !== 'oyun' && dt < 1) { /* yakalanınca kamera yerinde kalır */ if (d.durum !== 'bitti') { this.uygula(dt); return; } }
    if (d.kule) return this.kuleKamera(dt);
    if (this.kutuC && !this.final) return this.kutuKamera(dt);
    if (this.cikisC && !this.final) return this.cikisKamera(dt); if (this.dipC && !this.final) return this.dipKamera(dt); if (this.kilicC && !this.final) return this.kilicKamera(dt); if (this.vapurC && !this.final) return this.vapurKamera(dt); if (this.trenC && !this.final) return this.trenKamera(dt); const ox = this.aynaC?.odaX; if (ox !== undefined && !this.final) return this.odaKamera(ox, dt);
    const od = this.halkaC?.odak; if (od) { const g = d.e.durum === 'kovala' ? 510 : 480; this.kadraj = { gorus: g, ky: od.y - 0.47 * g, genis: true }; this.yerY = od.y + (ZEMIN_ORANI - 0.47) * g; }
    else if (d.kayiyor) { this.yerY = m.y; this.kadraj = { gorus: 430, ky: Math.min(m.y - (d.e.durum === 'kovala' ? 245 : 200), DIP - 430), genis: true }; } // kayarken aşağısı görünür
    else if (m.yerde) { this.yerY = m.y; this.kadraj = kadraj([...d.yerler, ...this.kadrajYer], m); } // havadayken son kadraj korunur, iniş yeri kaybolmaz
    else if (m.y > this.yerY) this.yerY = Math.min(m.y, 560); else if (m.y < this.yerY - (this.halkaC ? 170 : 100)) this.yerY = m.y + (this.halkaC ? 170 : 100);
    // Şapka kuştayken kamera kuşu izler, ikisi de görünsün diye açılır.
    const iz = izlenen(d), h = iz ?? m, kusta = !!iz, odakX = od ? od.x : kusta ? m.x + (h.x - m.x) * 0.62 : m.x; if (kusta) { const g = kusGorus(m.x, h.x, this.scale.width / this.scale.height); this.kadraj = { gorus: g, ky: Math.min((m.yerde ? Math.min(m.y, h.y + 190) : h.y + 120) - 300 - Math.max(0, g - 500) * 0.7, DIP - Math.max(440, g - 60)), genis: true }; }
    if (kusta && b.bardaklar) { const g = Math.min(540, Math.max(500, Math.abs(h.x - m.x) * 0.66)); this.kadraj = { gorus: g, ky: Math.min(Math.max(m.y, h.y) - 0.6 * g, DIP - g), genis: true }; } // şapkanın çıkacağı yer düğmelerin üstünde kalır
    else if (b.gorus) { const hizli = !m.yerde && Math.abs(m.vx) > 420, masa = d.bardak.oyunlar.some((q) => q.hal !== 'bekler' && q.hal !== 'dogru'); this.kadraj = { ...this.kadraj, gorus: Math.max(this.kadraj.gorus, hizli ? 500 : masa ? 400 : b.gorus) }; const es = m.yerde || this.esVar ? esKadraj(d) : undefined; this.esVar = !!es; if (es && !masa && d.e.durum !== 'kovala') this.kadraj = es; }
    const agda = !!this.halkaC && !od && !m.yerde && m.y > 390, ust = (m.yerde || agda) && d.durum === 'oyun' ? this.halkaC?.ust : undefined; if (ust !== undefined) { const g = Math.min(560, Math.max(this.kadraj.gorus, (m.y - ust) / (agda ? 0.86 : 0.74))); this.kadraj = { gorus: g, ky: Math.min(this.kadraj.ky, ust, m.y - ZEMIN_ORANI * g), genis: true }; if (agda) this.yerY = Math.min(this.yerY, ust + ZEMIN_ORANI * g); } // ağa düşünce üstteki halkalar kadrajdan çıkmaz
    const uc = d.ucus.aktif; if (uc) this.kadraj = { gorus: 430, ky: -14, genis: true };
    const kam = this.final?.kam; if (kam?.plan && kam.plan !== this.sonPlan) { this.sonPlan = kam.plan; dt = 1; } if (this.final) this.kadraj = { gorus: kam?.gorus ?? 325, ky: kam?.ky ?? m.y - 0.78 * 325, genis: true }; // bitişte yaklaşır
    const hg = this.kadraj.gorus; this.gorus = dt >= 1 ? hg : this.gorus + (hg - this.gorus) * (1 - Math.exp(-dt * (hg > this.gorus ? 3 : 1.5)));
    this.en = kur(this, this.gorus);
    const hx = kusta && b.bardaklar ? (m.x + h.x) / 2 - this.en / 2 : kusta && !uc && !kam ? Math.max(-160, Math.min(b.en - this.en + 160, kusSol(m.x, h.x, this.en))) : uc ? m.x - this.en * (uc.kovala ? 0.45 : 0.33) + m.vx * 0.1 : kam ? kam.x - this.en * (kam.plan ? 0.5 : 0.44) : sinirla(odakX + (d.e.durum === 'kovala' && !d.kayiyor ? (this.halkaC ? -36 : 34) : m.yon * 62) + (od ? 0 : m.vx * 0.18) + (d.durum === 'bitti' && this.sarkan ? 90 : 0) - this.en * 0.44, -160, b.en - this.en + (d.durum === 'bitti' ? 300 : 160)), hy = sinirla(kusta || kam || uc ? this.kadraj.ky : Math.max(this.yerY - ZEMIN_ORANI * this.gorus, this.kadraj.genis ? this.kadraj.ky : -999), this.vapurC || this.kilicC || this.dipC || this.cikisC ? -9000 : -230, DIP - this.gorus);
    const uzak = Math.abs(hx - this.kx) > 900;
    if (dt >= 1 || uzak) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * 4.2)); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * ((m.y > this.yerY - 1 && !m.yerde) || m.y - this.ky < 122 ? 15 : 4.6))); }
    // Zıplarken ve şapkadan çıkarken başı ekrandan taşmaz.
    const tavan = m.y - 94; if (!kusta && !kam && !uc && this.ky > tavan) this.ky = Math.max(tavan, this.ky - 1600 * dt);
    this.uygula(dt);
  }
  /** Marangozhanede: iki yarı da kadrajda kalır; bantta yukarısı, fırlayınca damlar görünür. */
  private kutuKamera(dt: number) {
    const { d } = this, m = d.m, I = d.ikiye!, u = I.u, bant = I.ayri && u.hal === 'bant', kac = d.e.durum === 'kovala', uzakta = I.ayri && !bant && !kac ? sinirla(u.x - m.x, -420, 420) : 0;
    if (m.yerde) this.yerY = m.y; else if (m.y > this.yerY) this.yerY = Math.min(m.y, 560); else if (m.y < this.yerY - 190) this.yerY = m.y + 190;
    const alcalan = !I.kilitli && !bant && m.yerde ? d.b.yerler.filter((q) => q.tur === 'zemin' && q.y > m.y + 60 && q.x > m.x && q.x - m.x < 330 && !d.b.yerler.some((w) => w.tur === 'zemin' && Math.abs(w.y - m.y) < 4 && w.x > m.x && w.x < q.x + 30)).sort((p, w) => p.x - w.x)[0] : undefined; if (alcalan) this.inisYeri = alcalan.y; else if (m.yerde) this.inisYeri = undefined; const iy = this.inisYeri; // aşağı inmeden önce iniş yeri görünür
    const tahtada = I.tahtalar.some((q) => Math.abs(m.x - q.x) < 260 && m.y > 300), hg = iy !== undefined ? (iy - m.y > 220 ? 540 : 480) : I.kilitli ? 330 : bant ? 530 : tahtada || (m.vy < -500) ? 560 : I.ayri && u.hal === 'asili' ? 470 : kac ? 470 : 430; this.gorus = dt >= 1 ? hg : this.gorus + (hg - this.gorus) * (1 - Math.exp(-dt * (tahtada ? 3.4 : 2.4))); this.en = kur(this, this.gorus);
    const hx = I.kilitli ? I.s.kutu.x - this.en * 0.5 : m.x + m.vx * 0.16 + (bant ? sinirla((u.x - m.x) * 0.36, -120, 130) : uzakta * 0.3) - this.en * (kac ? 0.46 : 0.37), hy = iy !== undefined ? iy - 0.72 * this.gorus : bant ? Math.max(this.yerY, 440) - 0.71 * this.gorus : this.yerY - (tahtada ? 0.8 : 0.72) * this.gorus;
    if (dt >= 1 || Math.abs(hx - this.kx) > 1100) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * 4)); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * (Math.abs(m.vy) > 500 ? 7 : 3.2))); }
    if (d.durum === 'oyun') { this.ky = Math.min(this.ky, m.y - 96); if (I.ayri && u.y < this.ky + 70 && Math.abs(u.x - m.x) < 500) this.ky += (u.y - 70 - this.ky) * (1 - Math.exp(-dt * 4)); }
    this.uygula(dt);
  }
  /** Astarda önü geniş görünür; iğne yolculuğunda kamera sabit yükseklikte akar, sandıkta sahne gibi durur. */
  private kilicKamera(dt: number) {
    const { d } = this, m = d.m, C = this.kilicC!, K = C.kadraj(), N = d.kilic!, kac = N.kaciyor; if (m.yerde) this.yerY = m.y; else this.yerY = sinirla(this.yerY, m.y, m.y + 170);
    this.gorus = dt >= 1 ? K.gorus : this.gorus + (K.gorus - this.gorus) * (1 - Math.exp(-dt * 2.4)); this.en = kur(this, this.gorus);
    const hx = K.x !== undefined ? K.x - this.en / 2 : m.x + m.vx * 0.2 - this.en * (kac ? 0.53 : N.ignede ? 0.36 : 0.34), hy = K.ky ?? Math.min(this.yerY - (kac ? 0.6 : m.x > 3300 && m.x < 5060 ? 0.56 : m.x > -60 && m.x < 700 ? 0.55 : 0.68) * this.gorus, 640 - this.gorus);
    if (dt >= 1 || Math.abs(hx - this.kx) > 1100 || Math.abs(hy - this.ky) > 900) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * (Math.abs(hx - this.kx) > 200 ? 6 : 4))); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * 3.6)); }
    if (d.durum === 'oyun') this.ky = sinirla(this.ky, m.y - this.gorus + 40, m.y - 96); if (kac && N.sokuk.hal === 'gelir') this.sarsinti = Math.max(this.sarsinti, 0.07 * sinirla(1 - (m.x - N.sokuk.x - 90) / 170, 0, 1));
    this.uygula(dt);
  }
  /** Karanlıkta: atılan şapkaya doğru hafifçe kayar, dipte sahne gibi durur. */
  /** Yukarı kaçışta kamera yolun yönüne açılır; fırlarken Mualla'yı kaçırmaz. */
  private cikisKamera(dt: number) {
    const { d } = this, m = d.m, K = this.cikisC!.kadraj(); if (m.yerde) this.yerY = m.y; else this.yerY = sinirla(this.yerY, m.y, m.y + 96); this.gorus = dt >= 1 ? K.gorus : this.gorus + (K.gorus - this.gorus) * (1 - Math.exp(-dt * 2.6)); this.en = kur(this, this.gorus);
    const hx = K.x - this.en * K.onde, hy = K.ky ?? this.yerY + (K.kayY ?? 0) - K.oran! * this.gorus;
    if (dt >= 1 || this.cikisC!.tanitim > 0 || Math.abs(hx - this.kx) > 1300 || Math.abs(hy - this.ky) > 1100) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * K.hiz)); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * K.hiz * 1.05)); }
    if (d.durum === 'oyun' && this.cikisC!.tanitim <= 0) this.ky = sinirla(this.ky, m.y - this.gorus + 44, m.y - 104); this.uygula(dt);
  }
  private dipKamera(dt: number) {
    const { d } = this, m = d.m, K = this.dipC!.kadraj(); if (m.yerde) this.yerY = m.y; else this.yerY = sinirla(this.yerY, m.y, m.y + 150); this.gorus = dt >= 1 ? K.gorus : this.gorus + (K.gorus - this.gorus) * (1 - Math.exp(-dt * 2.4)); this.en = kur(this, this.gorus);
    const hx = K.x !== undefined ? K.x - this.en / 2 : m.x + m.vx * 0.2 + (K.kay ?? 0) - this.en * K.onde!, hy = K.ky ?? this.yerY - K.oran! * this.gorus;
    if (dt >= 1 || Math.abs(hx - this.kx) > 1100 || Math.abs(hy - this.ky) > 900) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * (Math.abs(hx - this.kx) > 260 ? 5 : 3.8))); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * 3.6)); }
    if (d.durum === 'oyun') this.ky = sinirla(this.ky, m.y - this.gorus + 40, m.y - 100); this.uygula(dt);
  }
  /** Vapurda her oda bir sahnedir: kamera odanın yüksekliğinde durur, açık denizde ve bacada Mualla'yı izler. */
  private vapurKamera(dt: number) {
    const { d } = this, m = d.m, K = this.vapurC!.kadraj(), N = d.derin!, U = N.ucus, kac = N.kaciyor, hg = K.gorus; this.yerY = m.yerde && !U ? m.y : sinirla(this.yerY, m.y - 26, m.y + (N.suda || U ? 74 : 120));
    this.gorus = dt >= 1 ? hg : this.gorus + (hg - this.gorus) * (1 - Math.exp(-dt * 2.4)); this.en = kur(this, this.gorus);
    const hx = m.x + m.vx * (U ? 0.22 : 0.16) - this.en * (kac ? 0.5 : U ? 0.44 : 0.38), hy = K.ky ?? Math.min(this.yerY - (U ? 0.5 : m.x > 2985 && m.x < 4300 ? 0.55 : 0.64) * this.gorus, 664 - this.gorus);
    if (dt >= 1 || Math.abs(hx - this.kx) > 1100 || Math.abs(hy - this.ky) > 900) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * (U ? 5 : 4))); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * (U ? 7 : K.ky === undefined ? 4 : 3))); }
    if (d.durum === 'oyun') this.ky = sinirla(this.ky, m.y - this.gorus + 34, m.y - 92);
    this.uygula(dt);
  }
  /** Tramvayda çatı hep aynı yükseklikte durur, önü geniş görünür; salonda yaklaşır, çocuk resminde iyice sokulur. */
  private trenKamera(dt: number) {
    const { d } = this, m = d.m, C = this.trenC!, ic = C.salonda, res = C.resimde, T = d.tren!, geri = (d.e.durum === 'oyalanir' || (d.e.durum === 'kovala' && d.s.durum !== 'basta' && d.s.x < m.x)) && (!T.goturdu || T.kay[T.kopuk - 1] < 330), kac = d.e.durum === 'kovala' || geri, yolda = C.yoldaBir, bos = T.evre === 'bosluk', tente = [0, 130].some((x) => T.s.vagonlar[T.vagonda(m.x + x)].tur === 'tente'), hg = bos ? 600 : tente ? 540 : res !== undefined ? 330 : ic ? 400 : geri ? 520 : yolda ? 540 : kac ? 500 : 470; this.gorus = dt >= 1 ? hg : this.gorus + (hg - this.gorus) * (1 - Math.exp(-dt * (geri || bos ? 5 : 2.4))); this.en = kur(this, this.gorus);
    const hx = res !== undefined ? (m.x + res) / 2 - this.en * 0.5 : bos ? T.s.vagonlar.at(-1)!.x - 110 : m.x + m.vx * 0.12 - this.en * (geri ? 0.68 : kac ? 0.42 : 0.3), taban = ic ? 526 - 0.76 * this.gorus : 440 - (bos ? 0.52 : tente ? 0.72 : yolda ? 0.52 : 0.6) * this.gorus, hy = Math.min(taban, m.y - 0.34 * this.gorus);
    if (dt >= 1 || Math.abs(hx - this.kx) > 900) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * (geri ? 6 : bos ? 5 : 3.4))); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * (m.y < 330 ? 4.4 : 2.6))); }
    if (d.durum === 'oyun') this.ky = Math.min(this.ky, m.y - 112); // Mualla hiçbir zıplayışta ekrandan çıkmaz
    this.uygula(dt);
  }
  /** İkiz odada kamera yerinde durur; iki yan da baştan sona görünür. */
  private odaKamera(x: number, dt: number) {
    const g = sinirla(AYNA_ODA_EN / (this.en / this.gorus), 440, 660); this.gorus = dt >= 1 || Math.abs(x - this.kx - this.en / 2) > 600 ? g : this.gorus + (g - this.gorus) * (1 - Math.exp(-dt * 4)); this.en = kur(this, this.gorus); this.yerY = 440;
    const hx = x - this.en / 2, hy = 440 - 0.645 * this.gorus; if (dt >= 1 || Math.abs(hx - this.kx) > 700) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * 5)); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * 5)); } this.uygula(dt);
  }
  /** Dikey bölümde kulenin bütün eni görünür; kamera yalnızca yukarı aşağı gider. */
  private kuleKamera(dt: number) {
    const { d } = this, m = d.m, K = d.kule!, S = K.s, kam = this.final?.kam, dusus = K.dusuyor, kac = K.evre === 'kacis' || K.evre === 'tepe';
    if (m.yerde || m.y > this.yerY || dusus) this.yerY = m.y; else if (m.y < this.yerY - 120) this.yerY = m.y + 120;
    const hg = kam?.gorus ?? (dusus ? 470 : kac ? 500 : 452); this.gorus = dt >= 1 ? hg : this.gorus + (hg - this.gorus) * (1 - Math.exp(-dt * 2.6)); this.en = kur(this, this.gorus);
    const orta = (S.sol + S.sag) / 2, pay = Math.max(0.06, sinirla((S.sag - S.sol + 40 - this.en) / 260, 0, 1) * 0.7), hx = kam ? kam.x - this.en / 2 : orta + (m.x - orta) * pay - this.en / 2;
    const hy = kam?.ky ?? (dusus ? m.y - 0.3 * this.gorus : this.yerY - (kac ? 0.56 : 0.67) * this.gorus), hiz = dusus ? 9 : m.y > this.yerY - 1 && !m.yerde ? 14 : kac ? 5 : 4.6;
    if (dt >= 1 || Math.abs(hy - this.ky) > 1500) { this.kx = hx; this.ky = hy; } else { this.kx += (hx - this.kx) * (1 - Math.exp(-dt * 4)); this.ky += (hy - this.ky) * (1 - Math.exp(-dt * hiz)); }
    this.ky = Math.min(this.ky, S.dip + 140 - this.gorus); if (!dusus && !kam) this.ky = Math.min(this.ky, m.y - 96);
    this.uygula(dt);
  }
  private uygula(dt: number) {
    this.sarsinti = Math.max(0, this.sarsinti - dt); const g = this.sarsinti * 14;
    this.cameras.main.setScroll(this.kx + (Math.random() - 0.5) * g, this.ky + (Math.random() - 0.5) * g); this.arka.kaydir(this.kx, this.ky, this.oran);
    const m = this.d.m, durum = this.d.e.durum;
    if (this.kilicC) this.suslar.gokRengi = this.kilicC.gokRengi; if (this.dipC) this.suslar.gokRengi = this.dipC.gokRengi; if (this.cikisC) this.suslar.gokRengi = this.cikisC.gokRengi;
    this.suslar.ciz({ dt: Math.min(dt, 0.1), t: this.t, kx: this.kx, ky: this.ky, en: this.en, gorus: this.gorus, sabitEn: this.sabitEn, oran: this.oran, mx: m.x, kaciyor: durum === 'kovala' || durum === 'oyalanir', gece: this.d.kule ? sinirla((440 - m.y) / 3600, 0, 1) * 0.72 : undefined, sehir: this.arka.sehir, tepe: this.arka.tepe });
    this.kuleC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.bardakC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.halkaC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.sabitEn, this.oran);
    this.aynaC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.trenC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.kutuC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran); if (this.kutuC?.kirdi) { this.kutuC.kirdi = false; this.sarsinti = 0.34; this.duraklama = 0.04; }
    this.vapurC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.kilicC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.dipC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.cikisC?.ciz(this.t, Math.min(dt, 0.1), this.kx, this.ky, this.en, this.gorus, this.sabitEn, this.oran);
    this.mendiller.ciz(this.t, this.kx, this.en, this.tutOgrendi); this.kuslar.ciz(this.t, dt, this.kx, this.ky, this.en); this.ucusC.ciz(this.t, this.kx, this.en);
    this.teyel.ciz(dt, this.d.s.durum === 'ucuyor' && this.d.durum === 'oyun', this.d.s.x, this.d.s.y - 12 + this.egimY(this.d.s.x)); this.patlak.ciz(dt); this.kunye.ciz(dt, this.t, this.kx, this.ky, this.en, this.gorus, this.oran, this.kunyeSimge);
    this.iris.ciz(this.irisK, m.x, m.y - 40, this.kx, this.ky, this.en, this.gorus);
    // Işık her zaman ekranın tepesinden iner.
    this.isiklar.forEach(([i, a, w], n) => { i.setDisplaySize(w, Math.max(40, 442 - this.ky)); a.y = this.ky - 2; const h = this.d.b.havuzlar[n]; if (h.halka !== undefined) { const v = this.d.isikVar(h) ? 1 : Math.max(0, i.alpha - dt * 1.6); i.setAlpha(v); a.setAlpha(v); } });
    const o = this.oran; this.vapur.setScale(PX * o).setPosition((this.sabitEn * 0.62 + (5350 - this.kx) * 0.15 + Math.sin(this.t * 0.5) * 8) * o, (214 - this.ky * 0.08 + Math.sin(this.t * 1.6) * 1.5) * o);
  }

  private bitir(dt: number) {
    // Afişli bölümde perde, Mualla adını yazdıktan sonra kapanır.
    if (this.ilan && !this.ilanYeni && this.kapanis > 3.4) {
      if (!this.yaziyor) { this.yaziyor = true; calar.muzik(null); (this.registry.get('kumanda') as Kumanda).goster({ hareket: false, sapka: false }); void afisYaz(!!this.bot).then(() => { if (!this.scene.isActive()) return; this.ilanYeni = true; this.ilan!.setFrame('ilan1'); this.kapanis = 0; calar.cal('bitis'); }); }
      return;
    }
    const once = this.kapanis; this.kapanis = this.geciliyor ? once + dt : this.kilicC ? this.kilicC.akit(once, dt, !!this.bot) : this.dipC ? this.dipC.akit(once, dt, !!this.bot) : this.sonC ? this.sonC.akit(once, dt, !!this.bot, this.basili || (this.registry.get('kumanda') as Kumanda).oku().sapka) : once + dt; if (this.ilan && !this.ilanYeni) return;
    if (this.ilan) this.guvercinlerGecer(once);
    if (this.sarkan) this.mendileTirman(dt, once); else if (this.tema.pasaFinali) this.pasaGetirir(dt, once); else if (this.kuleC) { const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.kuleC.bitis(this.kapanis, once, this.t); F.kam = r.kam; F.an = r.an; if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.bardakC) { const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.bardakC.bitis(this.kapanis, once, this.t, dt); F.kam = r.kam; F.an = r.an; F.m = r.m; if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.halkaC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.halkaC.bitis(this.kapanis, once, this.t, dt); F.kam = r.kam; F.an = r.an; F.m = r.m; F.ex = r.ex; F.ey = r.el ? r.ey : -1e5; F.kapa = r.kapa; F.z = r.z; F.aci = r.aci; if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.aynaC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5, oyuk: this.eldiven.kolsuz() }), r = this.aynaC.bitis(this.kapanis, once, this.t, dt); F.oyuk!.setVisible(r.oyuk); Object.assign(F, { kam: r.kam, an: r.an, m: r.m, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.kilicC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.kilicC.bitis(this.kapanis, once, this.t, dt), sir = this.geciliyor ? undefined : this.kilicC.siradaki; this.kunyeSimge = 'dokun'; this.kunye.goster(sir ? (matchMedia('(pointer: coarse)').matches || this.bot ? 'ekrana dokun' : 'Boşluk\'a bas') : '', 'dokun', sir); this.kuculen = r.kucul; Object.assign(F, { kam: r.kam, m: r.m, poz: r.poz, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.dipC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.dipC.bitis(this.kapanis, once, this.t, dt), sir = this.geciliyor ? undefined : this.dipC.siradaki; if (sir) this.kunyeSimge = sir.dugme; this.kunye.goster(sir?.yazi ?? '', this.kunyeSimge, sir); if ((sir?.dugme ?? '') !== this.kusVurgu) { this.kusVurgu = sir?.dugme ?? ''; (this.registry.get('kumanda') as Kumanda).goster({ hareket: false, sapka: sir?.dugme === 'sapka', yalniz: sir?.dugme === 'zipla' ? 'zipla' : undefined, vurgu: sir?.dugme === 'sapka', yazi: sir?.dugme === 'sapka' ? sir.yazi : undefined, ziplaYazi: sir?.dugme === 'zipla' ? sir.yazi : undefined, kunyede: true }); } Object.assign(F, { kam: r.kam, m: r.m, poz: r.poz, sapka: r.sapka, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.sonC) { this.gosterge.forEach((g) => g.setAlpha(0)); this.plaka.setAlpha(0); document.body.classList.add('sinema'); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.sonC.bitis(this.kapanis, once, this.t, dt, this.sabitEn, this.oran), sir = this.geciliyor ? undefined : this.sonC.siradaki; if (sir) this.kunyeSimge = sir.dugme; this.kunye.goster(sir?.yazi ?? '', this.kunyeSimge, sir); const iz = sir ? sir.yazi || 'uzanıyor' : '', KU = this.registry.get('kumanda') as Kumanda; if (iz !== this.kusVurgu) { this.kusVurgu = iz; KU.goster({ hareket: false, sapka: !!sir, vurgu: !!sir, yazi: sir?.yazi || undefined, kunyede: true }); } KU.dolu(sir?.dolu); Object.assign(F, { kam: r.kam, m: r.m, poz: r.poz, sapka: r.sapka, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.vapurC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.vapurC.bitis(this.kapanis, once, this.t, dt); Object.assign(F, { kam: r.kam, m: r.m, poz: r.poz, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.kutuC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.kutuC.bitis(this.kapanis, once, this.t, dt); Object.assign(F, { kam: r.kam, m: r.m, poz: r.poz, sapka: r.sapka, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    else if (this.trenC) { const sol = Math.max(0, 1 - this.kapanis / 0.6); this.gosterge.forEach((g) => g.setAlpha(sol)); this.plaka.setAlpha(sol); const F = (this.final ??= { ex: 0, ey: -1e5, kapa: 0.3, an: 5 }), r = this.trenC.bitis(this.kapanis, once, this.t, dt); Object.assign(F, { kam: r.kam, an: r.an, m: r.m, sapka: r.sapka, ex: r.ex, ey: r.el ? r.ey : -1e5, kapa: r.kapa, z: r.z, aci: r.aci, olcek: r.olcek }); if (once < r.perde && this.kapanis >= r.perde) this.son.perde = Math.min(this.son.perde, this.kapanis); }
    if (once < 0.3 && this.kapanis >= 0.3 && !this.tema.pasaFinali && !this.kuleC && !this.bardakC && !this.halkaC && !this.aynaC && !this.trenC && !this.kutuC && !this.vapurC && !this.kilicC && !this.dipC && !this.cikisC) this.p.konfeti(this.d.m.x, this.d.m.y - 60, 22, 1.4);
    if (this.kapanis >= this.son.perde) document.getElementById('gec')!.hidden = true;
    const k = sinirla((this.kapanis - this.son.perde) / 0.9, 0, 1), o = k * k * (3 - 2 * k), w = this.sabitEn / 2 + 16, b = this.oran;
    this.perde.forEach((p, i) => p.setCrop(i && k >= 1 ? 9 : 0, 0, p.frame.realWidth, p.frame.realHeight).setVisible(k > 0).setDisplaySize(w * b, (GORUS + 2) * b).setX((i ? this.sabitEn - o * w + 2 : o * w - 2) * b));
    if (this.kapanis > this.son.perde + 1.1 && !this.bitisGosterildi) { this.bitisGosterildi = true; this.sonuc(); }
  }

  /** Bir güvercin sürüsü geçer. Fesli olanı döner, Mualla'nın şapkasına bakar, sonra yoluna gider. */
  private suru: { g: Phaser.GameObjects.Image; dx: number; dy: number; f: number; pasa: boolean }[] = [];
  private guvercinlerGecer(once: number) {
    const q = this.kapanis, m = this.d.m; if (this.son.perde === 1.5) this.son.perde = 3.3;
    if (once < 0.35 && q >= 0.35) { calar.cal('kanat'); this.suru = [[0, 0], [-46, 26], [-60, -22], [-104, 6], [-150, 34], [-168, -14]].map(([dx, dy], i) => ({ dx, dy, f: i * 1.3, pasa: i === 3, g: this.add.image(0, 0, 'dekor', 'guv2').setScale(PX * (i === 3 ? 0.66 : 0.46)).setDepth(i === 3 ? 10.5 : 7.8) })); }
    for (const s of this.suru) {
      const c = Math.sin(this.t * 27 + s.f), u = q - 0.35, bak = s.pasa ? sinirla((u - 0.95) / 0.35, 0, 1) - sinirla((u - 1.9) / 0.4, 0, 1) : 0, yol = s.pasa ? (u < 0.95 ? u : u < 1.9 ? 0.95 + (u - 0.95) * 0.12 : 1.06 + (u - 1.9)) : u;
      s.g.setFrame(`${s.pasa ? 'pasa' : 'guv'}${c > 0 ? 2 : 3}`).setFlipX(true).setPosition(m.x - 420 + s.dx + yol * 430, m.y - 170 + s.dy + Math.sin(this.t * 3 + s.f) * 6 + bak * 44).setAngle(bak * 16);
    }
    if (once < 1.4 && q >= 1.4) { calar.cal('kusKapti', 0.8, 0.5); this.yayS.vy = -60; }
    if (once < 1.7 && q >= 1.7) for (let i = 0; i < 3; i++) this.p.at('tuy', m.x - 20 + i * 24, m.y - 140, { vx: 10 - i * 8, vy: 34, omur: 1.6, don: 120, olcek: 0.7, derinlik: 10 });
  }

  /** Yukarıdan düğümlü bir mendil düşer. Mualla çeker, çeker, bitmez; o da tırmanır. */
  private mendileTirman(dt: number, once: number) {
    const { x } = this.tema.mendil!, q = this.kapanis, s = this.son, m = this.d.m, gecti = (t: number) => once < t && q >= t;
    if (gecti(1)) calar.cal('kayma', 1.3); const i = sinirla((q - 1) / 0.45, 0, 1), inis = i < 1 ? i * i : 1 - 0.03 * Math.abs(Math.sin((q - 1.45) * 11)) * Math.exp(-(q - 1.45) * 4); if (gecti(1.45)) { calar.cal('sekti', 0.8); this.p.toz(x - 12, m.y, 1); this.p.toz(x + 12, m.y, -1); }
    if (s.vardi < 0) { const git = q > 1.9 && m.x < x - 26; this.d.gosteri = { ...BOS, sag: git }; if (q > 1.9 && m.x >= x - 34 && Math.abs(m.vx) < 20) { s.vardi = q; this.d.gosteri = BOS; } }
    else {
      const c = q - s.vardi, bas = 1.85; if (c < bas) { const hiz = Math.max(0, Math.sin(c * 14)) * 250; s.cekis += hiz * dt; if (Math.floor((c * 14) / (2 * Math.PI)) !== Math.floor(((c - dt) * 14) / (2 * Math.PI))) calar.cal('firca', 0.9 + c * 0.25); }
      else { if (s.tirman === 0) { calar.cal('zipla'); s.perde = q + 1; } s.tirman += dt * (120 + 210 * Math.min(1, c - bas)); m.x += (x - 4 - m.x) * (1 - Math.exp(-dt * 9)); if (Math.floor(s.tirman / 46) !== Math.floor((s.tirman - dt * 200) / 46)) calar.cal('firca', 1.3, 0.7); }
    }
    this.sarkan!.ciz(this.t, inis, s.cekis, s.tirman > 0 ? 9 : 4);
  }

  /** Eldiven şapkayı kafasından kapar; Paşa dalışa geçip parmaklarının arasından alır ve Mualla'ya geri getirir. */
  private pasaGetirir(_dt: number, once: number) {
    const q = this.kapanis, m = this.d.m, gecti = (t: number) => once < t && q >= t, y = (a: number, b: number) => { const u = sinirla((q - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, ara = (a: number, b: number, u: number) => a + (b - a) * u, bas = { x: m.x + 2, y: m.y - 74 };
    const F = (this.final ??= { ex: this.d.e.x, ey: this.d.e.y, kapa: 0.3, an: 0 }), k = this.kuslar; F.an = q < 1.5 ? 1 : q < 3.7 ? 2.5 : 4;
    // Eldiven gelir, şapkayı kapar, havaya kaldırır; elinden kaçırınca boşluğu yoklar, sonra çekilir.
    const e0 = { x: this.d.e.x, y: this.d.e.y }, gel = y(0.5, 1.25), kaldir = y(1.35, 2.1), git = y(3.5, 4.7); F.ex = ara(e0.x, bas.x + 4, gel) + (q > 2.75 && q < 3.6 ? Math.sin(q * 16) * 12 : 0); F.ey = ara(e0.y - 40, bas.y + 6, gel) - kaldir * 74 - git * 330 - (q > 2.7 ? 46 * Math.exp(-(q - 2.7) * 5) * Math.min(1, (q - 2.7) * 14) : 0); F.kapa = q < 1.2 ? 0.05 : q < 2.7 ? 0.85 : 0.5 + 0.5 * Math.sin(q * 15);
    // Paşa soldan dalar, şapkayı alır, bir tur atıp Mualla'nın omzuna konar.
    const el = { x: bas.x + 4, y: bas.y - 62 }, omuz = { x: m.x - 29, y: m.y - 45 }; let p = { x: el.x - 420, y: el.y - 120 }, yon = 1, olcek = 1;
    if (q >= 2.1) { const u = y(2.1, 2.7); p = { x: ara(el.x - 420, el.x, u), y: ara(el.y - 120, el.y - 12, u) + 60 * Math.sin(Math.PI * u) }; }
    if (q >= 2.7) { const u = sinirla((q - 2.7) / 1.1, 0, 1), a = -Math.PI / 2 + u * Math.PI * 1.5; p = { x: el.x + Math.cos(a) * 120 * Math.sin(Math.PI * u) + (omuz.x - el.x) * u * u, y: ara(el.y - 12, bas.y - 26, u) - Math.sin(Math.PI * u) * 54 }; yon = u < 0.45 ? 1 : -1; }
    if (q >= 3.8) { const u = y(3.8, 4.15); p = { x: ara(omuz.x, omuz.x, u), y: ara(bas.y - 26, omuz.y, u) }; yon = 1; olcek = ara(1, 0.6, u); }
    if (q >= 4.15) p.y -= 16 * KARE.k * 6 * Math.abs(Math.sin(this.mualla.t * 9)) * 0.16;
    k.pasaElle = { ...p, ucar: q < 4.12, yon, k: olcek }; k.derinlik(q < 3.8 ? 12 : 9.6);
    F.sapka = q < 1.3 ? undefined : q < 2.7 ? { x: F.ex - 4, y: F.ey - 9, a: Math.sin(q * 9) * 8 } : q < 3.8 ? { x: p.x, y: p.y + 24, a: Math.sin(q * 12) * 12 } : undefined;
    if (gecti(0.5)) calar.cal('golge', 1, 0.6); if (gecti(1.3)) { calar.cal('elBuldu'); this.sarsinti = 0.15; this.mualla.sars(300); } if (gecti(2.2)) calar.cal('kanat'); if (gecti(2.7)) { calar.cal('pasaKapti'); calar.cal('irkildi'); k.urktu(false, p.x, p.y); this.p.konfeti(p.x, p.y, 10); }
    if (gecti(3.8)) { this.yayS.vy = 90; this.mualla.sars(-160); calar.cal('sapkaDondu'); } if (gecti(4.15)) { calar.muzik(null); calar.cal('bitis'); this.p.konfeti(m.x, m.y - 60, 22, 1.4); }
    if (q > 5.7) this.kartlaraTirman(q, once, k);
  }

  /** Gökten bir kart düşer, ardından kartlar merdiven olur. Mualla ile Paşa çıkarken basamaklar arkalarından çöker. */
  private kartlaraTirman(q: number, once: number, k: KusCizim) {
    const m = this.d.m, F = this.final!, gecti = (t: number) => once < t && q >= t, N = 6, EN = 54, KAT = 41, x0 = m.x + 92, tepe = (i: number) => ({ x: x0 + i * EN, y: m.y - (i + 1) * KAT }), im = (ad: string) => this.add.image(0, 0, 'dekor', ad).setScale(PX);
    // 1. Tek bir kart döne döne iner; ikisi de ona bakar.
    const A = 5.7, B = 7.35, C = 9.0, ADIMI = 0.33, omuz = { x: m.x - 29, y: m.y - 45 }; F.an = 5; F.kam = q < 6.9 ? undefined : { x: m.x + 130, gorus: 470, ky: m.y - 372 };
    if (gecti(A) || !this.kartDus) this.kartDus = im('dusenKart').setDepth(9.8);
    const u = sinirla((q - A) / 1.25, 0, 1), dus = this.kartDus!; dus.setVisible(q < B + 0.5).setPosition(m.x + 52 + Math.sin(u * 9) * 34 * (1 - u), m.y - 250 + 244 * u).setScale(PX * 0.62 * Math.max(0.12, Math.abs(Math.cos(u * 8.6 + 0.55))), PX * 0.62).setAngle(Math.sin(u * 9) * 24 * (1 - u) + 82 * sinirla((u - 0.86) / 0.14, 0, 1)); if (gecti(A + 1.22)) { calar.cal('kart'); this.p.toz(m.x + 52, m.y, 1); }
    F.sapka = undefined; F.ex = m.x + 60; F.ey = m.y - 900; // Eldiven artık yok
    // 2. Kartlar sütun sütun dizilir: i. basamak i+1 kat yüksektir.
    if (gecti(B)) this.kartlar = Array.from({ length: N }, (_, i) => Array.from({ length: i + 1 }, (_, j) => ({ g: im(`kartEvi${(i + j) % 2}`).setOrigin(0.5, 5 / 56).setDepth(8.2 + j * 0.01), i, x: x0 + i * EN, y: m.y - (j + 1) * KAT, t: B + 0.1 + i * 0.16 + j * 0.055, vy: 0, don: (Math.random() - 0.5) * 260 }))).flat();
    const adim = (q - C) / ADIMI, cokus = (i: number) => C + (i + 2) * ADIMI;
    for (const p of this.kartlar) {
      const v = sinirla((q - p.t) / 0.2, 0, 1), e = 1 - (1 - v) ** 3, c = q - cokus(p.i) - (p.y - m.y + 6 * KAT) * 0.0006; if (once < p.t + 0.17 && q >= p.t + 0.17) calar.cal('kart', 0.9 + 0.05 * p.i, 0.7);
      p.g.setVisible(v > 0 && c < 1.6).setPosition(p.x + (1 - e) * 130 + (c > 0 ? p.don * 0.22 * c : 0), p.y - (1 - e) * 170 + (c > 0 ? 520 * c * c : 0)).setAngle((1 - e) * p.don * 0.6 + (c > 0 ? p.don * c * 1.5 : 0));
    }
    for (let i = 0; i < N - 1; i += 2) if (gecti(cokus(i))) calar.cal('kartlar', 1 + i * 0.05);
    // 3. Basamak basamak sıçrar, tepeden ekranın dışına atlar.
    if (q >= C) {
      const n = Math.floor(adim), f = adim - n, a = n === 0 ? { x: m.x, y: m.y } : tepe(Math.min(N, n) - 1), son = n >= N, b = son ? { x: a.x + 150, y: a.y - 300 } : tepe(n), h = son ? 40 : 30, w = son ? sinirla((q - C - N * ADIMI) / 0.75, 0, 1) : f;
      F.m = { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w - h * 4 * w * (1 - w), vy: son ? -260 : ((b.y - a.y) - h * 4 * (1 - 2 * w)) / ADIMI * 0.8 }; if (n < N && Math.floor((once - C) / ADIMI) !== n) { calar.cal('zipla', 1 + n * 0.05); this.ezil = { x: 0.86, y: 1.16 }; } this.sonYon = 1; m.yon = 1;
    }
    // Paşa önce karta eğilir, sonra Mualla'nın yanında uçar.
    const o = F.m ? { x: F.m.x - 34, y: F.m.y - 74 + Math.sin(q * 7) * 5 } : omuz, g = sinirla((q - C) / 0.3, 0, 1); k.pasaElle = { x: omuz.x + (o.x - omuz.x) * g, y: omuz.y + (o.y - omuz.y) * g, ucar: q > C, yon: 1, k: 0.6 + 0.2 * g }; k.derinlik(9.6);
    if (gecti(C)) calar.cal('kanat'); if (gecti(C + (N - 0.4) * ADIMI)) this.son.perde = Math.min(this.son.perde, q);
  }

  /** Eksik harf aranırken: çevresinde arada bir küçük bir yıldız çakar, köşedeki boş yeri de bölümün başında birkaç kez yanıp söner. */
  private eksikleriParlat(dt: number) {
    const { d, t } = this, cak = (this.parT -= dt) < 0; if (cak) this.parT = 0.55 + Math.random() * 0.35;
    this.harfler.forEach((h, i) => {
      if (this.eskiHarf[i] || d.harfler[i]) return; const g = this.gosterge[i]; if (d.durum !== 'bitti') g.setAlpha(t < 6 ? 0.7 + 0.3 * Math.cos(t * 5.2) : 1);
      if (cak && h.visible && h.x > this.kx - 40 && h.x < this.kx + this.en + 40) { const a = Math.random() * Math.PI * 2; this.p.at('yildiz', h.x + Math.cos(a) * 17, h.y + Math.sin(a) * 17, { vy: -9, omur: 0.75, olcek: 0.34, don: 90, derinlik: Math.max(6.6, h.depth + 0.1) }); }
    });
  }

  private sonuc() {
    this.game.events.emit('sonuc');
    (this.registry.get('kumanda') as Kumanda).goster({ hareket: false, sapka: false });
    bitisiYaz(this.no, this.d.harfler, this.d.pullar && { ad: this.tema.pulAdi!, sayi: this.d.pullar.sayi, hepsi: this.d.pullar.yerler.length });
  }
}
