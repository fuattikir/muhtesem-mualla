import * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import type { Dunya, Olay } from '../oyun/dunya';
import { ISLER9 } from '../oyun/bolum9';
import { IKIYE } from '../oyun/olcu';
import type { Poz } from '../cizim/mualla';
import { ASILI, BACAK_DUR, BACAK_KORKU, DOKUN, DUR, FREN, HAVA, KORKU, KOS, SABIRSIZ, SEVIN, YUZ } from '../cizim/pozlar';
import { Kukla } from './kukla';
import { bolgeRengi, calar, GORUS, karis, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
type Poze = [string, (t: number) => Poz, number];
/** Yerde duran üst yarının ceket kuyruğu arkasına serilir. */
const serili = (f: (t: number) => Poz) => (t: number): Poz => { const p = f(t); return { ...p, kuyruk: p.kuyruk + 66, kb: -14 }; };
/** Yarım bedenin tabanı, kuklanın ayak noktasından bu kadar yukarıdadır. */
const BEL = 27, Z0 = 440, TAVAN = -400;
/** Bitişte zamanın dönüm noktaları (saniye). */
const Z0N = { savrul: 0.65, iner: 1.05, durur: 1.75, kavrar: 2.55, kaldirir: 2.75, tasir: 3.15, koyar: 3.95, bacaga: 4.25, tutar: 4.75, getirir: 5.6, oksar: 6.05, sapkaya: 6.8, yoklar: 7.35, silker: 8.7, foto: 9.2, konar: 9.95, birakir: 9.95, sever: 10.65, yurur: 11.2, iter: 12.75, coker: 13.15, tanir: 13.8, dokunur: 14.65, irkilir: 15.3, kapaga: 15.95, vurur: 16.6, acar: 17.05, dalar: 17.9, girer: 18.4, kosar: 18.3, yakalar: 19.5, perde: 21.6 };
const HIZLI = 0.84, Z = Object.fromEntries(Object.entries(Z0N).map(([a, v]) => [a, v * HIZLI])) as typeof Z0N;
/** Atölyenin duvarı her tezgâhta başka renktir: [x, duvar]. */
const DUVARLAR = [[-1e9, 0x54b6bd], [2480, 0xa27cc4], [4000, 0xcc6250], [6760, 0xd9a552], [7960, 0x86b060], [9500, 0x6a96d2]];
/** İki pencere arasındaki duvarda asılı duranlar: resim, pencereden uzaklık, yükseklik, büyüklük. */
const DUVAR9: [string, number, number, number][][] = [
  [['alet2', 178, 26, 0.86], ['asili0', 338, 18, 0.95]], [['raf9', 260, 40, 0.92]], [['alet3', 180, 14, 0.86], ['asili2', 336, 22, 0.95]], [['asili3', 184, 34, 0.92], ['alet4', 344, 22, 0.86]],
  [['alet1', 176, 30, 0.86], ['asili1', 338, 24, 0.95]], [['raf9', 260, 46, 0.88]], [['asili0', 182, 18, 0.9], ['alet3', 340, 26, 0.86]],
];
/** Bitişin başı: yol biter, Mualla kayarak durur, arkasına döner, korkudan ikiye ayrılır. */
const ON = 1.7;
/** Serçe parmaktaki söküğün, Eldiven'in duruş noktasına uzaklığı. */
const F9 = { x: 78, y: 40 };
const BX = 13510, SX = 13776, UX = 13700, HX = 13872, KX = 14040;
/** Şapkadan düşen fotoğrafın konduğu yer ve Eldiven'in onu Mualla'ya ittiği yer. */
const FX = HX - 72, FM = HX - 136, FOTO_IP = 85;

/** 9. bölüm: marangozhane. İkiye ayrılan Mualla'nın üst yarısı, testereler, kapılar, bant ve bitiş sahnesi. Kurallara dokunmaz. */
export class KutuCizim {
  readonly ust: Kukla;
  private duvar: Phaser.GameObjects.TileSprite;
  private pencereler: { g: Resim; h: Resim; x: number }[]; private asililar: Resim[][];
  private sabit: { g: Resim | Phaser.GameObjects.TileSprite | Phaser.GameObjects.Rectangle; x: number; en: number }[] = [];
  private testereler: { g: Resim; ip: Phaser.GameObjects.Rectangle[]; isir: number }[];
  private asmalar: { ip: Phaser.GameObjects.Rectangle; ip2: Phaser.GameObjects.Rectangle; g: Resim; sal: number; v: number; in_: number }[];
  private kapilar: { g: Resim; uyan: number }[]; private halatlar: Phaser.GameObjects.Graphics; private isaret: Phaser.GameObjects.Graphics; private tehlike: Phaser.GameObjects.Container; private dugmeYonu: Phaser.GameObjects.Container; private halka: Phaser.GameObjects.Graphics;
  private bantlar: { serit: Phaser.GameObjects.TileSprite; disk: Resim; yuz: Resim; dugme: Resim; hiz: number }[];
  private tahtalar: { g: Resim; d: Resim }[];
  private kutu: { sol: Resim; sag: Resim; ks: Resim; kg: Resim; t: Resim };
  private yoldas: Yoldaslar;
  /** Eldiven bu karede bir kasayı ezdi mi? */
  kirdi = false; private yaylar: { g: Resim; h: Phaser.GameObjects.Graphics; x: number; y: number }[] = []; private bickiT = 0;
  private kasalar: { y: Yer; g: Resim; kirik: boolean }[] = []; private foto?: Phaser.GameObjects.Container; private kapanik!: { k: Resim; dip: Phaser.GameObjects.Ellipse; isik: Phaser.GameObjects.Ellipse };
  private cekis = -1; private kesT = 9; private sigmaT = 9;
  /** Bitişte Mualla'nın baktığı yön. */
  bak: [number, number] = [0.6, 0.2];
  private ustPoz: Poze = ['dur', DUR, 0.1]; private ustYon = 1; private ustGizli = true; private ustYer = { x: 0, y: 0, aci: 0, ex: 1, ey: 1 };
  private son?: { x0: number; ex: number; ey: number; bolundu: boolean; iplik: Phaser.GameObjects.Graphics; birlesti: boolean };

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const I = d.ikiye!, B = d.b, im = (ad: string, z: number, doku = 'kutu') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), kat = (ad: string, x: number, y: number, w: number, h: number, z: number, k: number) => { const g = s.add.tileSprite(x, y, w, h, ad).setOrigin(0, 0).setDepth(z).setTileScale(k); this.sabit.push({ g, x, en: w }); return g; }, cubuk = (x: number, y: number, w: number, h: number, r: number, z: number) => { const g = s.add.rectangle(x, y, w, h, r).setOrigin(0, 0).setDepth(z); this.sabit.push({ g, x, en: w }); return g; }, koy = (g: Resim, x: number, en: number) => { this.sabit.push({ g, x, en }); return g; };
    this.duvar = s.add.tileSprite(0, 0, 10, 10, 'duvar9').setOrigin(0, 0).setScrollFactor(0).setDepth(-27.6).setTileScale(0.5);
    this.pencereler = Array.from({ length: 5 }, (_, i) => ({ x: i * 520, g: s.add.image(0, 0, 'pencere9').setScrollFactor(0).setDepth(-27).setOrigin(0.5, 0), h: s.add.image(0, 0, 'huzme9').setScrollFactor(0).setDepth(-20).setOrigin(0.3, 0).setAlpha(0.7) }));
    this.asililar = this.pencereler.map(() => [0, 1].map(() => im('raf9', -26.8).setOrigin(0.5, 0).setScrollFactor(0)));
    for (const y of B.yerler) this.blok(y, kat, cubuk, im, koy);
    // Çukurların dibi karanlıktır
    for (const q of ISLER9) if (q.tur === 'cukur') koy(im('ucurum9', 1.2).setOrigin(0, 0).setPosition(q.x - 1, Z0 - 30).setDisplaySize(q.x2 - q.x + 2, 360), q.x, q.x2 - q.x);
    // Levhalar: kimin geçeceğini gösterir
    for (const y of B.yerler) if (y.tur === 'duvar' && y.en < 200 && y.x < 1000) { const alt = y.y + y.boy, zem = B.yerler.filter((q) => q.tur === 'zemin' && y.x + 20 > q.x && y.x + 20 < q.x + q.en).map((q) => q.y).filter((v) => v > alt - 4).sort((a, b) => a - b)[0]; if (zem !== undefined && Math.abs(zem - alt - 40) < 3) koy(im('levBacak', 2.7).setPosition(y.x + y.en / 2, alt - 62), y.x, y.en); }
    for (const q of I.s.testereler.slice(0, 1)) koy(im('levIki', 2.7).setPosition(q.x, q.y - 102), q.x - 40, 80);
    this.testereler = I.s.testereler.map(() => ({ g: im('testere0', 6).setOrigin(0.44, 0.6), ip: [0, 1].map(() => s.add.rectangle(0, 0, 2.4, 10, 0x151d38).setOrigin(0.5, 1).setDepth(5.9)), isir: 9 }));
    this.asmalar = I.s.asmalar.map(() => ({ ip2: s.add.rectangle(0, 0, 4.6, 10, 0x151d38).setOrigin(0.5, 1).setDepth(5.7), ip: s.add.rectangle(0, 0, 2.4, 10, 0xe9d2a4).setOrigin(0.5, 1).setDepth(5.8), g: im('tutamak9', 6).setOrigin(0.5, 6 / 42), sal: 0, v: 0, in_: 0 }));
    I.s.asmalar.slice(0, 1).forEach((q) => koy(im('levUst', 1.5).setScale(PX * 0.8), q.x - 54, 60).setPosition(q.x - 54, q.y - 18));
    this.kapilar = I.kapilar.map((q) => ({ g: im('kapi0', 2.3).setOrigin(4 / 42, 3 / 184).setDisplaySize(((q.k.en + 8) / 34) * 42 * 0.94, ((q.k.alt - q.k.ust) / 178) * 184), uyan: 0 }));
    this.halatlar = s.add.graphics().setDepth(2.2); this.isaret = s.add.graphics().setDepth(12.2); this.halka = s.add.graphics().setDepth(2.3);
    this.tehlike = s.add.container(0, 0, [s.add.circle(0, 0, 33, 0x151d38), s.add.circle(0, 0, 30, 0xfbf7ec), s.add.circle(0, 0, 26, 0xc8374a), im('disk9', 0).setScale(PX * 0.62), im('yuzB0', 0).setScale(PX * 0.62)]).setDepth(13.2).setVisible(false);
    this.dugmeYonu = s.add.container(0, 0, [s.add.circle(0, 0, 27, 0x151d38), s.add.circle(0, 0, 24, 0xfbf7ec), im('dugme0', 0).setScale(PX * 0.62).setPosition(0, 1), s.add.triangle(37, 0, 0, 0, 0, 26, 15, 13, 0xf4b52f).setStrokeStyle(2.6, 0x151d38)]).setDepth(13.2).setVisible(false);
    this.bantlar = I.bantlar.map(({ b }) => { for (let x = b.x + 60; x < b.x2; x += 330) koy(s.add.image(x, b.y + 30, 'kutu', 'ayak9').setOrigin(0.5, 0).setDisplaySize(20, 420).setDepth(-1).setTint(0x8fa0ae), x - 10, 20); for (const x of [b.x - 26, b.x2 - 30]) koy(im('bantUc', 3.3).setPosition(x, b.y + 16), x - 20, 40); return { serit: kat('bant9', b.x - 26, b.y - 1, b.x2 - b.x - 4, 34, 3.2, 1 / 3), disk: im('disk9', 6.4).setScale(PX * 1.25), yuz: im('yuzB0', 6.5).setScale(PX * 1.2), dugme: im('dugme0', 3.4).setOrigin(0.5, 62 / 66).setScale(PX * 1.1), hiz: 0 }; });
    this.tahtalar = I.tahtalar.map((q) => ({ g: im('tahta9', 3.3).setOrigin(98 / 196, 6 / 24).setPosition(q.x, q.y), d: koy(im('destek9', 3.2).setOrigin(0.5, 42 / 46).setPosition(q.x, q.y + 20), q.x - 30, 60) as Resim }));
    this.kutu = { sol: im('kutuSol', 1.6).setOrigin(0.5, 106 / 112), sag: im('kutuSag', 1.6).setOrigin(0.5, 106 / 112), ks: im('kapak9', 1.7).setOrigin(3 / 112, 0.5), kg: im('kapak9', 1.7).setOrigin(109 / 112, 0.5), t: im('testere0', 8).setOrigin(0.44, 0.6).setVisible(false) };
    // Mola: tutkal kaynar, mengene bekler, çay hazırdır
    for (const [ad, x, y, k, z] of [['mengene9', 7440, 358, 1, 1.4], ['asili3', 7010, Z0 + 2, 1.05, 1.3], ['asili1', 7620, Z0 + 2, 1, 1.3]] as const) koy(im(ad, z).setOrigin(0.5, 1).setScale(PX * k).setPosition(x, y).setTint(ad.startsWith('asili') ? 0x9db6b4 : 0xffffff), x - 120, 240);
    this.kapanik = { k: im('kapan9', 2.7).setOrigin(0.96, 6 / 22).setPosition(KX + 66, Z0 - 3), dip: s.add.ellipse(KX, Z0 - 1, 136, 17, 0x0d2038).setDepth(2.5).setAlpha(0), isik: s.add.ellipse(KX, Z0 - 1, 124, 13, 0x7fd8ff).setDepth(2.55).setAlpha(0) };
    koy(im('cay', 1.6, 'dekor').setOrigin(0.5, 1).setScale(PX * 0.6).setPosition(7378, 358), 7350, 50); koy(im('tutkal9', 1.5).setOrigin(0.5, 1).setPosition(7240, Z0 + 2), 7200, 80);
    this.yaylar = I.s.yaylilar.map((x) => { const y = B.yerler.find((q) => q.tur === 'sandik' && q.x === x)!; return { x, y: y.y, h: s.add.graphics().setDepth(3.05), g: im('yayli9', 3.1).setOrigin(0.5, 0).setPosition(x + y.en / 2, y.y - 3) }; });
    this.ust = new Kukla(s, 'kuklaUst', 9.2);
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 7320, y: Z0, yuz: 'gul' }], [[640, Z0], [1130, Z0], [1560, 282], [2100, 282], [2490, 282], [2780, Z0], [3180, Z0], [3820, 294], [4110, Z0], [5000, Z0], [5730, 350], [6660, Z0], [7240, 398], [7720, Z0], [8160, Z0], [8400, Z0], [8800, 142], [9420, 142], [9640, Z0], [10160, 310], [10500, Z0], [10950, Z0], [11700, Z0], [12200, 344], [12900, Z0], [13220, Z0]].map(([x, y], i) => ({ x, y, is: i % 3 ? 'kon' as const : 'bak' as const })));
  }
  /** Zemin tezgâhtır, yukarıdan kereste istifi iner, sandıklar üst üste kasalardır. */
  private blok(y: Yer, kat: (ad: string, x: number, y: number, w: number, h: number, z: number, k: number) => Phaser.GameObjects.TileSprite, cubuk: (x: number, y: number, w: number, h: number, r: number, z: number) => unknown, im: (ad: string, z: number) => Resim, koy: (g: Resim, x: number, en: number) => Resim) {
    if (y.tur === 'zemin') { kat('tezgah9', y.x, y.y, y.en, 170, 2, 1 / 3); kat('tezDip9', y.x, y.y + 169, y.en, 640, 1.9, 0.5); for (const x of [y.x, y.x + y.en - 2.4]) cubuk(x, y.y, 2.4, 760, 0x151d38, 2.05); }
    else if (y.tur === 'duvar') { const alt = y.y + y.boy; kat('kereste9', y.x, TAVAN, y.en, alt - 24 - TAVAN, 2.4, 1 / 3).setTint(0x9c8290); for (const x of [y.x - 1, y.x + y.en - 1.6]) cubuk(x, TAVAN, 2.6, alt - 6 - TAVAN, 0x151d38, 2.45); const n = Math.max(1, Math.round(y.en / 64)), w = (y.en + 8) / n; for (let i = 0; i < n; i++) koy(im('kiris9', 2.5).setOrigin(0, 1).setPosition(y.x - 4 + i * w, alt + 1.6).setDisplaySize(w + 0.5, 32), y.x + i * w, w); }
    else if (y.tur === 'sandik') { const g = koy(im(`kasa_${y.en}x${y.boy}`, 3).setOrigin(4 / (y.en + 8), 4 / (y.boy + 8)).setPosition(y.x, y.y), y.x, y.en); if (y.x > this.d.b.kacis && y.x + y.en < BX) this.kasalar.push({ y, g, kirik: false }); }
  }

  /** Mualla'nın asıl kuklası şu an yalnız bacaklar mı? */
  get parca(): 'alt' | undefined { const I = this.d.ikiye!; if (this.son) return this.son.birlesti || !this.son.bolundu ? undefined : 'alt'; return I.ayri || (I.kutuT >= 0 && I.kutuT > I.kutuSure * 0.12) ? 'alt' : undefined; }
  /** Kutunun içindeyken asıl kuklanın yeri: yan yatar, ayakları delikten çıkar. */
  get yatik(): { x: number; y: number; aci: number; gizli: boolean } | undefined { const I = this.d.ikiye!, K = I.s.kutu; if (I.kutuT < 0) return undefined; const q = I.kutuT / I.kutuSure; return { x: K.x - 138 - this.acil(q) + (q > 0.36 && q < 0.74 ? Math.sin(I.kutuT * 40) * 1.4 : 0), y: K.y - 52, aci: 90, gizli: q < 0.2 }; }
  private acil(q: number) { return 46 * yum((q - 0.8) / 0.16); }
  /** Asıl kuklanın bacaklara özel pozu. */
  bacakPoz(korku: boolean): Poze | undefined { const { ikiye, m } = this.d, I = ikiye!; if (I.kutuT >= 0) return ['kutuda', (t) => ({ ...KOS(t * (I.kutuT > I.kutuSure * 0.36 ? 26 : 9), 0.55), govde: 0, zip: 0 }), 0.05]; if (!I.ayri || !m.yerde || Math.abs(m.vx) > 12) return undefined; return korku ? ['bKorku', BACAK_KORKU, 0.1] : ['bDur', BACAK_DUR, 0.14]; }

  olay(o: Olay) {
    const { d, p } = this, I = d.ikiye!, { m } = d, u = I.u;
    if (o === 'kesildi') { this.kesT = 0; const n = I.s.testereler.map((q, i) => [Math.abs(I.testereX(q) - m.x), i]).sort((a, b) => a[0] - b[0])[0][1]; this.testereler[n].isir = 0; this.talas(m.x, m.y - 32, 14); p.konfeti(m.x, m.y - 40, 9); for (let i = 0; i < 8; i++) p.at('yildiz', m.x, m.y - 40, { vx: Math.cos(i * 0.785) * 190, vy: Math.sin(i * 0.785) * 140, omur: 0.45, olcek: 0.6, don: 240 }); this.ust.sars(320); }
    if (o === 'bolundu' || o === 'kutudanCikti') { p.duman(u.x, u.y - 18, 7, 0.6); p.konfeti(u.x, u.y - 24, 8); this.talas(m.x, m.y - 30, 4); this.ust.sars(300); }
    if (o === 'birlesti') { p.duman(m.x, m.y - 34, 7, 0.6); for (let i = 0; i < 6; i++) p.at('yildiz', m.x, m.y - 32, { vx: Math.cos(i * 1.05) * 130, vy: Math.sin(i * 1.05) * 90, omur: 0.4, olcek: 0.45, don: 200 }); }
    if (o === 'ustIndi') { p.toz(u.x - 8, u.y, 1); p.toz(u.x + 8, u.y, -1); this.ust.inis(260); }
    if (o === 'sigmadi') { this.sigmaT = 0; for (const k of [-1, 1]) p.at('yildiz', m.x + k * 8, m.y - 34, { vx: k * 70, vy: -20, omur: 0.4, olcek: 0.4, don: 200 }); }
    if (o === 'asildi') { const a = this.asmalar[u.asma]; if (a) a.v += 5; } if (o === 'sapkaTakildi') { const a = this.asmalar[I.sapkaAsma]; if (a) a.v += 3; }
    if (o === 'kapiKapandi') for (const q of I.kapilar) if (Math.abs(q.k.x - m.x) < 700 && q.acik === 0 && q.bekle > -0.3) for (const k of [-16, 0, 16]) p.toz(q.k.x + 13 + k, q.k.alt, Math.sign(k));
    if (o === 'bantDurdu') { const D = I.bantlar[u.bant]?.b; if (D) for (let i = 0; i < 16; i++) p.at('kivilcim', D.x2 + 20, D.y - 10, { vx: -60 - Math.random() * 380, vy: -200 + Math.random() * 260, ag: 700, omur: 0.8, don: 500, olcek: 0.9, derinlik: 9 }); p.duman(m.x + 14, m.y - 16, 6, 0.6); this.yoldas.sevindir(); p.konfeti(m.x, m.y - 50, 14, 1.1); }
    if (o === 'firladi') { for (const k of [-1, 0, 1]) p.toz(m.x + k * 12, m.y + 14, k); p.konfeti(m.x, m.y, 10, 1.2); }
    if (o === 'kutuyaGirdi') { p.duman(m.x, m.y - 40, 8, 0.8); }
    if (o === 'dogdu') { this.yoldas.basaAl(); for (const b of this.bantlar) b.hiz = 0; for (const k of this.kasalar) k.kirik = false; }
  }
  private talas(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.p.at('talas9', x, y, { vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 170, ag: 460, omur: 0.6 + Math.random() * 0.4, don: (Math.random() - 0.5) * 500, olcek: 0.7 + Math.random() * 0.4, derinlik: 9.5 }); }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d, p } = this, I = d.ikiye!, { m, e } = d, u = I.u, kacis = d.b.kacis; this.kesT += dt; this.sigmaT += dt;
    // Duvar, pencereler, asılı aletler; kaçışta ikindi kararır
    const g = sinirla((m.x - kacis + 900) / 900, 0, 1), renk = (a: number, b: number) => { const k = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * g) << s; return k(16) | k(8) | k(0); };
    this.duvar.setScale(oran).setSize(sabitEn + 4, GORUS + 40).setPosition(-2, -2).setTint(karis(bolgeRengi(DUVARLAR, m.x, 1, 320), 0x4f4a92, g * 0.85)); this.duvar.tilePositionX = kx * 0.34 * 2; this.duvar.tilePositionY = ky * 0.2 * 2;
    // Pencere de asılılar da aynı duvardadır: hiçbiri ötekinin önünden kaymaz, tezgâh hizasına inmez
    this.pencereler.forEach((w, i) => {
      const cev = 5 * 520, yol = w.x - kx * 0.4, tur = Math.floor(yol / cev), x = yol - tur * cev - 260, y = 40 - ky * 0.06, v = x < sabitEn + 420, sus = DUVAR9[(i - 5 * tur) % DUVAR9.length];
      w.g.setVisible(v).setPosition(x * oran, y * oran).setScale(0.44 * oran).setTint(renk(0xffffff, 0xd98f86)); w.h.setVisible(v).setPosition((x + 22) * oran, (y + 62) * oran).setScale(0.95 * oran).setAlpha(0.5 - 0.25 * g);
      this.asililar[i].forEach((r, k) => { const q = sus[k]; r.setVisible(v && !!q); if (q) r.setFrame(q[0]).setPosition((x + q[1]) * oran, (y + q[2]) * oran).setScale(PX * q[3] * oran).setAngle(q[0] === 'raf9' ? 0 : 1.6 * Math.sin(t * 0.8 + i * 1.3 + k)).setTint(karis(karis(bolgeRengi(DUVARLAR, m.x, 1, 320), 0x20283c, 0.34), 0x4a4680, g)).setAlpha(0.6); });
    });
    for (const q of this.sabit) q.g.setVisible(q.x + q.en > kx - 60 && q.x < kx + en + 60);
    // Kovalarken önüne çıkan kasaları ezip geçer
    for (const k of this.kasalar) { if (!k.kirik && e.durum === 'kovala' && d.durum === 'oyun' && e.x > k.y.x + k.y.en * 0.3 && m.x > k.y.x + k.y.en + 30) { k.kirik = this.kirdi = true; calar.cal('kirildi', 0.9); for (let i = 0; i < 13; i++) p.at('kirik9', k.y.x + k.y.en * Math.random(), k.y.y + k.y.boy * Math.random(), { vx: 60 + (Math.random() - 0.3) * 420, vy: -160 - Math.random() * 300, ag: 900, omur: 0.9, don: (Math.random() - 0.5) * 900, olcek: 0.8 + Math.random() * 0.7, derinlik: 11.5 }); p.duman(k.y.x + k.y.en / 2, k.y.y + k.y.boy * 0.6, 7, 0.8); } if (k.kirik) k.g.setVisible(false); }
    for (const w of this.yaylar) { const kir = this.kasalar.some((q) => q.y.x === w.x && q.kirik), v = !kir && w.x > kx - 100 && w.x < kx + en + 40, u = I.yayX === w.x ? I.yayT : 9, y = w.y - 3 - 30 * Math.exp(-u * 5) * Math.abs(Math.cos(u * 22)) - (u > 1 ? 1.5 * Math.sin(t * 4) : 0); w.g.setVisible(v).setPosition(w.g.x, y); w.h.clear(); if (v && u < 1) for (const [c, l] of [[0x151d38, 5], [0xcbd8e4, 2.4]]) { w.h.lineStyle(l, c, 1).beginPath().moveTo(w.x + 16, w.y + 6); for (let i = 1; i <= 6; i++) w.h.lineTo(w.x + (i % 2 ? 44 : 16), w.y + 6 - ((w.y + 2 - y) * i) / 6); w.h.strokePath(); } }
    // Testereler: önlerinde kimse yokken bile iştahla ileri geri gider
    this.testereler.forEach((w, i) => { const q = I.s.testereler[i], x0 = I.testereX(q), v = x0 > kx - 120 && x0 < kx + en + 120; w.isir += dt; const ezik = e.durum === 'kovala' && d.durum === 'oyun' && q.x > d.b.kacis && e.x > q.x ? 1 : 0, is = w.isir < 1.3 || ezik > 0, x = x0 + (is ? 9 * Math.sin(t * 34) * Math.exp(-w.isir * 2.4) : 5 * Math.sin(t * 7 + i)), y = q.y + (is ? 0 : 2 * Math.sin(t * 3.4 + i)); w.g.setVisible(v).setFrame(is ? 'testere1' : 'testere0').setPosition(x, y).setScale(PX * 0.84 * (is ? 1 + 0.12 * Math.exp(-w.isir * 5) : 1), PX * 0.84).setAngle(is ? 4 * Math.sin(t * 30) * Math.exp(-w.isir * 3) + ezik * (24 + 26 * Math.sin(t * 9)) : 1.6 * Math.sin(t * 2.4 + i)); w.ip.forEach((r, k) => { const rx = x + (k ? 24 : -20), ust = q.y - 46; r.setVisible(v).setPosition(rx, y - 13).setSize(2.4, Math.max(2, y - 13 - ust)); }); });
    // İpler
    this.halatlar.clear(); this.asmalar.forEach((w, i) => { const q = I.s.asmalar[i], v = q.x > kx - 60 && q.x < kx + en + 60, dolu = I.ayri && u.hal === 'asili' && u.asma === i, sapkali = I.sapkaAsma === i; w.v += (-w.sal * 34 - w.v * (dolu ? 1.6 : 2.6)) * dt; w.sal += w.v * dt; w.in_ += ((dolu ? 1 : 0) - w.in_) * (1 - Math.exp(-dt * 10)); const a = 0.09 * w.sal + 0.03 * Math.sin(t * 1.7 + i), y = q.y - 10 + 8 * w.in_ + (sapkali ? 3 : 0), boy = 700, x = q.x + Math.sin(a) * 30; for (const r of [w.ip2, w.ip]) r.setVisible(false).setPosition(x, y).setSize(r === w.ip ? 2.4 : 4.6, boy); if (v || Math.abs(q.x - kx - en / 2) < en) this.halatCiz(i, x, y, w.in_, t); w.g.setVisible(v).setPosition(x, y - 2).setAngle((a * 180) / Math.PI * 1.4).setScale(PX * (1 + (sapkali ? 0.06 * Math.sin(t * 9) : 0))); });
    // Uykulu kapılar: ip çekilince irkilip kalkar
    this.kapilar.forEach((w, i) => { const q = I.kapilar[i], v = q.k.x > kx - 60 && q.k.x < kx + en + 60; w.g.setVisible(v).setFrame(q.acik > 0.02 ? 'kapi1' : 'kapi0').setPosition(q.k.x + (q.acik > 0 && q.acik < 1 ? Math.sin(t * 60) * 0.8 : 0), q.y.y); });
    // Bant ve obur bıçkı
    this.bantlar.forEach((w, i) => { const { b, bitti } = I.bantlar[i], v = b.x2 + 120 > kx && b.x2 - 60 < kx + en, usta = I.ayri && u.hal === 'bant' && u.bant === i, hedef = bitti ? 0 : 1; w.hiz += (hedef - w.hiz) * (1 - Math.exp(-dt * 6)); w.serit.tilePositionX -= b.hiz * w.hiz * dt * 3; const yakin = usta ? sinirla(1 - (b.x2 - u.x) / 700, 0, 1) : 0; if (usta && !bitti && u.t > IKIYE.savrulma) { this.bickiT -= dt; if (this.bickiT <= 0) { this.bickiT = 0.8 - 0.5 * yakin; calar.cal('testere9', 0.8 + 0.3 * yakin, 0.2 + 0.5 * yakin); } } w.disk.setVisible(v).setPosition(b.x2 + 62, b.y - 22).setAngle(w.disk.angle + 460 * w.hiz * dt); w.yuz.setVisible(v).setFrame(bitti ? 'yuzB1' : 'yuzB0').setPosition(b.x2 + 62, b.y - 22 + 3 * Math.sin(t * (6 + 8 * yakin)) * w.hiz).setScale(PX * 1.2 * (1 + 0.16 * yakin * Math.abs(Math.sin(t * 9)))); w.dugme.setVisible(b.buton.x > kx - 60 && b.buton.x < kx + en + 60).setFrame(bitti ? 'dugme1' : 'dugme0').setPosition(b.buton.x, b.buton.y + 1).setScale(PX * 1.1 * (bitti ? 1 : 1 + 0.09 * Math.sin(t * 8))); if (usta && !bitti && Math.random() < dt * 5) p.at('ter9', u.x, u.y - 48, { vx: (Math.random() - 0.5) * 120, vy: -70, ag: 260, omur: 0.5, olcek: 0.5 }); });
    this.isaretCiz(t, kx, ky, en, oran);
    this.tahtalar.forEach((w, i) => { const q = I.tahtalar[i]; w.g.setVisible(q.x > kx - 120 && q.x < kx + en + 120).setAngle(7.5 * q.egim); });
    if (!this.son) { this.kutuCiz(); this.ustCiz(t); this.yoldas.ciz(t, dt); }
    this.ust.resim.setVisible(!this.ustGizli); this.ust.guncelle(dt, this.ustPoz[0], this.ustPoz[1], { gecis: this.ustPoz[2], yon: this.ustYon, cokebilir: false, parca: 'ust', bak: this.son ? this.bak : this.ustBak() }); this.ust.yerlestir(this.ustYer.x, this.ustYer.y, this.ustYer.ex, this.ustYer.ey, this.ustYer.aci);
    void e; void gorus;
  }
  /** Tutamaktan makaraya, oradan kapının tepesine giden kırmızı beyaz halat: çekilince kapıya doğru ışıklar koşar. */
  private halatCiz(i: number, x: number, y: number, cek: number, t: number) {
    const g = this.halatlar, q = this.d.ikiye!.kapilar[this.d.ikiye!.s.asmalar[i].kapi], T = this.d.ikiye!.s.asmalar[i].y - 74, kx = q.k.x + q.k.en / 2, V = Phaser.Math.Vector2, n: Phaser.Math.Vector2[] = [new V(x, y), new V(x, T + 8)]; for (let a = 0; a <= 12; a++) n.push(new V(ara(x + 8, kx - 8, a / 12), T + 16 * Math.sin((Math.PI * a) / 12) * (1 - cek))); n.push(new V(kx, T + 8), new V(kx, Math.max(T + 10, q.y.y + 4)));
    for (const [w, c] of [[9, 0x151d38], [6, 0xfbf7ec]]) { g.lineStyle(w, c, 1); g.strokePoints(n); } let yol = 0; g.lineStyle(6, 0xd23a50, 1); for (let a = 1; a < n.length; a++) { const p = n[a - 1], r = n[a], l = Math.hypot(r.x - p.x, r.y - p.y) || 1; for (let s = 0; s < l; s += 4) { if ((yol + s - cek * 34 + 400) % 20 < 9) g.lineBetween(p.x + ((r.x - p.x) * s) / l, p.y + ((r.y - p.y) * s) / l, p.x + ((r.x - p.x) * Math.min(l, s + 4)) / l, p.y + ((r.y - p.y) * Math.min(l, s + 4)) / l); } yol += l; }
    for (const [mx, my] of [[x, T], [kx, T]]) g.fillStyle(0x151d38, 1).fillCircle(mx, my, 12).fillStyle(0xedb648, 1).fillCircle(mx, my, 9).fillStyle(0x151d38, 1).fillCircle(mx + 4 * Math.cos(cek * 9), my + 4 * Math.sin(cek * 9), 2.4);
    if (cek > 0.05) for (let a = 0; a < 5; a++) { const u = ((t * 1.3 + a / 5) % 1), k = Math.min(n.length - 1, Math.floor(u * n.length)); g.fillStyle(0xffe79a, cek).fillCircle(n[k].x, n[k].y, 4.2); }
  }
  /** Yönetilen yarının üstünde küçük bir ok; bıçkı ekranda değilken kenarda iştahlı yüzü görünür. */
  private isaretCiz(t: number, kx: number, ky: number, en: number, oran: number) {
    const { d } = this, I = d.ikiye!, { m } = d, u = I.u, g = this.isaret.clear(), v = I.ayri && d.durum === 'oyun' && !this.son; this.ust.resim.setTint(v && u.hal !== 'bant' ? 0xc6cfe2 : 0xffffff);
    if (v) { const y = m.y - 54 - 5 * Math.abs(Math.sin(t * 5)), a = Math.min(1, I.ayriT * 4); for (const [p, c] of [[3.2, 0x151d38], [0, 0xf4b52f]]) g.fillStyle(c, a).fillTriangle(m.x - 14 - p, y - 14 - p * 0.7, m.x + 14 + p, y - 14 - p * 0.7, m.x, y + 4 + p * 1.3); this.halka.clear().lineStyle(2.6, 0xf4b52f, 0.55 * a).strokeEllipse(m.x, m.y + 2, 46 + 4 * Math.sin(t * 6), 9); } else this.halka.clear();
    const B = v && u.hal === 'bant' ? I.bantlar[u.bant] : undefined, sag = kx + en - 48 * oran, gor = !!B && !B.bitti && u.t > IKIYE.savrulma && B.b.x2 + 40 > kx + en; this.tehlike.setVisible(gor); { const D = B?.b.buton, g2 = !!B && !B.bitti && u.t > IKIYE.savrulma && !!D && D.x + 20 > kx + en; this.dugmeYonu.setVisible(g2); if (g2) this.dugmeYonu.setPosition(sag - 12 * oran + 5 * Math.sin(t * 7), D!.y - 52).setScale(oran * 0.9); } if (B && gor) { const yak = sinirla(1 - (B.b.x2 - u.x) / 2300, 0, 1), k = oran * (0.8 + 0.5 * yak) * (1 + 0.07 * Math.sin(t * (7 + 9 * yak))); this.tehlike.setPosition(sag - 4 * yak * Math.sin(t * 40), Math.max(ky + 104 * oran, B.b.y - 26)).setScale(k); (this.tehlike.list[3] as Resim).setAngle(t * 420); }
  }
  /** Eldiven'in yumruğu nereye inecek: yerde büyüyen kızıl halka. */
  tehdit(geril: number, atil: number, x: number, y: number) { if (geril <= 0 && atil <= 0) return; const g = this.halka, u = Math.max(geril, atil); g.lineStyle(3.4, 0xe23b4e, 0.9 * u).strokeEllipse(x, y + 2, 40 + 84 * u, 9 + 9 * u).lineStyle(2, 0xffd0c4, 0.7 * u).strokeEllipse(x, y + 2, 26 + 60 * u, 6 + 6 * u); }
  private ustBak(): [number, number] | undefined { const { m, e } = this.d, u = this.d.ikiye!.u, k = e.durum === 'kovala' && Math.abs(e.x - u.x) < 260 ? { x: e.x, y: e.y - 70 } : { x: m.x, y: m.y - 16 }, dx = k.x - u.x, dy = k.y - u.y + 40, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
  /** Yıldızlı kutu: kapanır, testere ortasından keser, iki yarısı ayrılır. */
  private kutuCiz() {
    const I = this.d.ikiye!, K = I.s.kutu, q = I.kutuT < 0 ? (I.kesik ? 1 : 0) : I.kutuT / I.kutuSure, icte = I.kutuT >= 0, ac = I.kesik && !icte ? 46 : this.acil(q), sars = icte && q > 0.36 && q < 0.74 ? Math.sin(I.kutuT * 46) * 1.8 : 0, y = K.y + 1, kapali = icte ? sinirla((q - 0.1) / 0.08, 0, 1) * (1 - sinirla((q - 0.94) / 0.06, 0, 1)) : 0, W = this.kutu, z = icte ? 7 : 1.6;
    W.sol.setPosition(K.x - 53 - ac + sars, y).setDepth(z); W.sag.setPosition(K.x + 53 + ac + sars, y).setDepth(z); const ky = y - 85; W.ks.setPosition(K.x - 105 - ac + sars, ky).setAngle(-104 * (1 - kapali)).setDepth(z + 0.1); W.kg.setPosition(K.x + 105 + ac + sars, ky).setAngle(104 * (1 - kapali)).setDepth(z + 0.1);
    const in_ = icte ? sinirla((q - 0.26) / 0.1, 0, 1) * (1 - sinirla((q - 0.76) / 0.08, 0, 1)) : 0, kes = sinirla((q - 0.36) / 0.38, 0, 1); W.t.setVisible(in_ > 0.01).setPosition(K.x + 6 + 26 * Math.sin(I.kutuT * 15) * (q > 0.34 && q < 0.76 ? 1 : 0), ky - 160 + 146 * in_ + 74 * kes).setFrame(q > 0.72 ? 'testere1' : 'testere0').setAngle(-6 + 5 * Math.sin(I.kutuT * 15)).setScale(PX * 1.15);
    { const n = Math.floor((I.kutuT * 15) / Math.PI); if (icte && q > 0.36 && q < 0.74 && n !== this.cekis) { this.cekis = n; calar.cal('testere9', n % 2 ? 1.08 : 0.92, 0.9); } }
    if (icte && q > 0.36 && q < 0.74 && Math.random() < 0.5) this.talas(K.x, ky + 8 + 70 * kes, 1);
  }
  private ustCiz(t: number) {
    const { d, ustYer: Y } = this, I = d.ikiye!, u = I.u, { e, m } = d; Y.ex += (1 - Y.ex) * 0.16; Y.ey += (1 - Y.ey) * 0.16; Y.aci = 0;
    if (I.kutuT >= 0) { const q = I.kutuT / I.kutuSure, K = I.s.kutu; this.ustGizli = q < 0.2; this.ust.resim.setDepth(6.9); this.ustYon = 1; const gid = q > 0.36 && q < 0.74; Y.x = K.x + 72 + this.acil(q) - 10 + (gid ? Math.sin(I.kutuT * 40) * 1.4 : 0); Y.y = K.y - 52; Y.aci = 90; this.ustPoz = gid ? ['gidik', (k) => ({ ...KORKU(k), yuz: YUZ.sevinc, bas: -20 + 8 * Math.sin(k * 30), aB: { e: [-40, -30], h: [-30, -96 + 12 * Math.sin(k * 26)], r: 0, o: 1 }, aF: { e: [50, -30], h: [56, -96 - 12 * Math.sin(k * 26)], r: 0, o: 1 } }), 0.08] : q >= 0.74 ? ['sasti', (k) => ({ ...KORKU(k), bas: -14 }), 0.05] : ['yatti', (k) => ({ ...DUR(k), bas: -16 }), 0.08]; return; }
    this.ustGizli = !I.ayri || d.durum === 'dustu'; if (this.ustGizli) return; this.ust.resim.setDepth(9.2);
    const yakin = e.durum === 'kovala' && Math.abs(e.x - u.x) < 220, kalk = d.durum === 'yakalandi' ? Math.max(0, d.durumSuresi - 0.22) ** 1.5 * 420 : 0; Y.x = u.x; Y.y = u.y + BEL - kalk; this.ustYon = m.x >= u.x - 8 ? 1 : -1;
    if (d.durum === 'yakalandi') this.ustPoz = ['asiliK', (k) => ({ ...ASILI(k, true, 1), yarim: true }), 0.06];
    else if (u.hal === 'asili') { const w = this.asmalar[u.asma]; Y.x += w.sal * 5; Y.y += 8 * w.in_; Y.aci = w.sal * 6; this.ustPoz = ['asili', (k) => ({ ...DUR(k), yuz: I.ayriT < 0.5 ? YUZ.korku : YUZ.gayret, bas: -6 + 3 * Math.sin(k * 5), k: [-62, -20 + 8 * Math.sin(k * 4)], k2: [-44, -24 + 8 * Math.sin(k * 4)], arka: true, aF: { e: [34, -80], h: [6, -196], r: 4, o: 0 }, aB: { e: [-32, -80], h: [-6, -196], r: -4, o: 0 } }), 0.06]; }
    else if (u.hal === 'bant') { if (u.t < IKIYE.savrulma) { Y.aci = 360 * yum(u.t / IKIYE.savrulma); Y.y -= 26 * Math.sin((Math.PI * u.t) / IKIYE.savrulma); } const bitti = I.bantlar[u.bant].bitti; this.ustYon = -1; this.ustPoz = bitti ? ['ohh', SEVIN, 0.08] : u.t < IKIYE.savrulma ? ['savrul', (k) => ({ ...HAVA(-200, k, false), yuz: YUZ.korku }), 0.05] : ['bantta', serili((k) => { const s = Math.sin(k * 15); return { ...KORKU(k), govde: 16, bas: -12, aB: { e: [-20, 50], h: [-10 + 46 * s, 104 - 16 * Math.max(0, s)], r: 100, o: 1 }, aF: { e: [66, 40], h: [70 - 46 * s, 104 - 16 * Math.max(0, -s)], r: 100, o: 1 } }; }), 0.08]; }
    else if (!u.yerde) this.ustPoz = ['uHava', (k) => HAVA(u.vy, k, false), 0.06];
    else this.ustPoz = yakin ? ['uKorku', serili(KORKU), 0.08] : I.ayriT < 1.1 ? ['uSasi', serili((k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0 }, bas: 10 })), 0.1] : ['uSabir', serili(SABIRSIZ), 0.2];
  }
  /** Üst yarının başındaki şapkanın yeri. */
  get sapkaYeri() { const I = this.d.ikiye!, Y = this.ustYer, k = this.ust.sapka, yon = this.ust.enOrani, a = (Y.aci * Math.PI) / 180, x = k.x * yon, y = k.y; if ((!I.ayri && I.kutuT < 0) || this.ustGizli) return undefined; return { x: Y.x + x * Math.cos(a) - y * Math.sin(a), y: Y.y + x * Math.sin(a) + y * Math.cos(a), a: k.r * Math.sign(yon) + Y.aci, yon, z: this.ust.resim.depth + 0.1 }; }

  /** Çukurların üstünden yürümez, sıçrar. */
  atlar(x: number) { const c = ISLER9.find((q) => q.tur === 'cukur' && x > q.x - 16 && x < q.x2 + 16); return c ? 96 * Math.sin((Math.PI * (x - c.x + 16)) / (c.x2 - c.x + 32)) : 0; }

  /**
   * Bitiş: yol biter. Mualla kayarak durur, arkasını döner, korkudan ikiye ayrılır. Eldiven iner, Mualla kulaklarını tutup gözlerini yumar. Çekilmez.
   * İki parmak onu nazikçe kenara koyar, bacaklarını getirip yanına bırakır. Sonra şapkanın içini yoklar, birini arar, bulamaz.
   * Şapkadan bir fotoğraf düşer: küçük sihirbaz, elinde Eldiven'in ta kendisi. Eldiven onu parmağıyla okşar, sonra Mualla'ya doğru iter: aradığı budur.
   * Mualla fotoğraftaki kırmızı dikişi tanır, Eldiven'in parmağındaki söküğe dokunur, kırmızı bir iplik sarkar. Eldiven aramaya aşağıda devam eder: yerdeki kapağı tıklatır, açar, içine dalar.
   * İplik peşinden kayıp giderken Mualla koşar, şapkasını kapar, ipliğin ucunu yakalar.
   */
  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y, ustYer: U } = this, gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum(sinirla((q - a) / (b - a), 0, 1));
    if (!this.son) { this.son = { x0: d.m.x, ex: d.e.durum === 'kovala' ? d.e.x : d.m.x - 260, ey: d.e.durum === 'kovala' ? d.e.y : Z0, bolundu: false, birlesti: false, iplik: s.add.graphics().setDepth(10.8) }; calar.muzik(null); Y.elle = true; }
    const S = this.son, ky = Z0 - 60; Y.sirt.setVisible(false); Y.hanim.setVisible(false); Y.pasa.setVisible(false);
    if (q < ON) {
      // Yol istifle bitiyor: topuklarıyla durur, istife bakar, arkasında gölgeyi duyar, döner
      const f = 1 - (1 - sinirla(q / 0.55, 0, 1)) ** 2, x = ara(S.x0, SX, f), don = q > 0.98, zip = q > 1.12 ? Math.sin(Math.PI * sinirla((q - 1.12) / 0.5, 0, 1)) : 0; d.m.yon = don ? -1 : 1; this.ustGizli = true;
      if (gecti(0.02)) calar.cal('fren', 1.2, 0.7); if (q < 0.5 && Math.random() < dt * 40) p.toz(x + 14, Z0, 1); if (gecti(0.62)) calar.cal('golge', 0.9, 0.9); if (gecti(1.12)) { calar.cal('kalpAti'); for (const k of [-1, 0, 1]) p.at('yildiz', SX + k * 16, Z0 - 104, { vx: k * 70, vy: -80, ag: 200, omur: 0.6, don: 240, olcek: 0.6 }); }
      const g = e(0.45, 0.95), vur = sinirla((q - 1.0) / 0.1, 0, 1) ** 2, ex = ara(ara(S.ex, SX - 330, sinirla(q / 0.45, 0, 1)), SX - 142, g), ey = ara(ara(S.ey, Z0 - 170, g), Z0 - 4, vur) - 24 * Math.abs(Math.sin(q * 9)) * (1 - g); if (gecti(1.1)) { calar.cal('elIndi', 0.85, 1.4); for (const k of [-2, -1, 0, 1, 2]) p.toz(ex + k * 26, Z0, -Math.sign(k) || 1); } this.bak = don ? [0.7, -0.7] : [0.95, -0.1];
      return { m: { x, y: Z0 - 34 * zip, vy: 0 }, poz: (q < 0.55 ? ['oFren', FREN, 0.06] : !don ? ['oBakar', (k: number) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.8 }, bas: -12 }), 0.1] : ['oKorku', KORKU, 0.06]) as Poze, parca: undefined, sapka: undefined, ex, ey, el: true, kapa: vur > 0.4 ? 0.1 : g > 0.5 ? -0.25 : 0.2, aci: -10 * g * (1 - vur), z: 11, olcek: 0.92 + 0.08 * (1 - g), perde: ON + Z.perde, kam: { x: ara(S.x0 + 120, SX + 60, e(0, 0.9)), gorus: ara(470, 440, e(0, 1)), ky: Z0 - 0.76 * ara(470, 440, e(0, 1)) } };
    }
    if (!S.bolundu) { S.bolundu = true; calar.cal('bolundu'); calar.cal('kesildi', 1.1, 0.6); p.duman(SX, Z0 - 46, 8, 0.8); p.konfeti(SX, Z0 - 50, 10); this.ust.sars(340); }
    q -= ON; once -= ON; d.m.yon = 1;
    if (gecti(0.02)) calar.cal('dusecek', 1, 0.7); if (gecti(Z.savrul)) { calar.cal('ustIndi'); for (const k of [-1, 1]) p.toz(UX + k * 10, Z0, k); } if (gecti(Z.iner - 0.15)) calar.cal('golge', 0.9, 0.8); if (gecti(Z.durur)) calar.cal('kalpAti'); if (gecti(Z.durur + 0.45)) calar.cal('kalpAti', 1.04); if (gecti(Z.kavrar)) calar.cal('nazik9'); if (gecti(Z.koyar)) { calar.cal('sapkaKondu', 0.9); p.toz(BX, ky, 1); } if (gecti(Z.tutar)) calar.cal('pasaUrktu', 0.7, 0.4); if (gecti(Z.getirir)) { calar.cal('birlesti'); p.duman(BX, ky - 30, 6, 0.5); } if (gecti(Z.oksar + 0.25)) calar.cal('sapkaKondu', 1.3, 0.6); if (gecti(Z.yoklar)) calar.cal('kimi9'); if (gecti(Z.silker)) calar.cal('at', 0.8, 0.6); if (gecti(Z.konar)) { calar.cal('sapkaKondu', 1.25, 0.8); for (const k of [-1, 1]) p.toz(FX + k * 20, Z0, k); } if (gecti(Z.sever - 0.1)) calar.cal('foto9'); if (gecti(Z.iter)) calar.cal('at', 0.6, 0.3); const pir = (x: number, y: number) => { for (let i = 0; i < 5; i++) p.at('yildiz', x, y, { vx: Math.cos(i * 1.26) * 46, vy: Math.sin(i * 1.26) * 46, omur: 0.5, olcek: 0.26, don: 160, derinlik: 12.4 }); }; if (gecti(Z.tanir)) { calar.cal('harf', 0.75, 0.5); pir(FM + 13, Z0 - 38); } if (gecti(Z.tanir + 0.38)) { calar.cal('harf', 0.95, 0.6); pir(FM + 15, Z0 - 64); } if (gecti(Z.dokunur)) calar.cal('harf', 1.12, 0.5); if (gecti(Z.irkilir - 0.1)) calar.cal('irkildi', 1.2, 0.6); for (const v of [0.12, 0.34]) if (gecti(Z.vurur + v)) { calar.cal('sapkaKondu', 0.6, 1.2); for (let i = 0; i < 3; i++) p.at('kabarcik9', KX - 60 + 20 * i, Z0 - 8, { vy: -60, vx: (i - 1) * 24, omur: 0.8, olcek: 0.5, derinlik: 12 }); } if (gecti(Z.acar)) calar.cal('kapiAcildi', 0.8); if (gecti(Z.irkilir - 0.12)) calar.cal('duduk9'); if (gecti(Z.dalar + 0.2)) calar.cal('iplik9'); if (gecti(Z.yakalar)) { calar.cal('tuttu'); p.toz(KX - 128, Z0, -1); for (let i = 0; i < 6; i++) p.at('yildiz', KX - 104, Z0 - 40, { vx: Math.cos(i * 1.05) * 120, vy: Math.sin(i * 1.05) * 90, omur: 0.4, olcek: 0.45, don: 200 }); } if (gecti(Z.girer - 0.12)) { calar.cal('dalis9'); for (let i = 0; i < 16; i++) p.at('kabarcik9', KX - 50 + Math.random() * 100, Z0 - 8, { vx: (Math.random() - 0.5) * 220, vy: -150 - Math.random() * 220, ag: 520, omur: 0.9, olcek: 0.6 + Math.random() * 0.6, derinlik: 12 }); } if (gecti(Z.perde - 0.1)) calar.cal('bitis');
    if (!S.birlesti && q >= Z.getirir) S.birlesti = true;
    // Üst yarı: savrulur, düşer, kulaklarını tutup gözlerini yumar; taşınırken bir gözünü açar
    const a = e(0, Z.savrul), tas = e(Z.kaldirir, Z.tasir), git = e(Z.tasir, Z.koyar - 0.15), in_ = e(Z.koyar - 0.2, Z.koyar), kalk = 92 * tas * (1 - in_);
    U.x = ara(ara(SX, UX, a), BX, git); U.y = ara(ara(Z0 - 40, Z0, a) - 120 * Math.sin(Math.PI * a), ky, q > Z.tasir ? 1 : 0) + BEL - kalk - (q > Z.tasir && q < Z.koyar ? 0 : 0); if (q > Z.kaldirir && q <= Z.tasir) U.y = Z0 + BEL - kalk; U.aci = q < Z.savrul ? 300 * a : tas > 0 && in_ < 1 ? 5 * Math.sin(t * 5) : 0; if (q < Z.savrul) U.y -= 36 * (1 - Math.cos((U.aci * Math.PI) / 180)); U.ex = U.ey = 1; this.ustGizli = S.birlesti; this.ustYon = 1; this.ust.resim.setDepth(9.2);
    const kulak = (goz: Poz['yuz']) => (k: number): Poz => ({ ...KORKU(k), yuz: goz, bas: 14, k: [-60, 40], k2: [-46, 44], aB: { e: [-66, -46], h: [-14, -128], r: 20, o: 0 }, aF: { e: [66, -60], h: [-24, -140], r: -30, o: 0 } });
    this.ustPoz = q < Z.savrul ? ['fHava', (k) => HAVA(120, k, false), 0.05] : q < Z.iner + 0.25 ? ['fSasi', serili(KORKU), 0.08] : q < Z.kavrar + 0.1 ? ['fYumar', serili(kulak({ ...YUZ.korku, ac: 0, sasi: 0, ag: 0 })), 0.12] : q < Z.koyar ? ['fTekgoz', kulak({ ...YUZ.goz, ag: 0 }), 0.16] : ['fBakar', serili((k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.7 }, bas: -8 })), 0.2];
    // Bacaklar önce oraya buraya koşar, sonra dizleri birbirine vurur; Eldiven onları da getirir
    const kos = e(0, 0.9), lt = e(Z.tutar, Z.getirir), lx = ara(ara(SX, 13800, kos) + (q > 0.9 && q < Z.iner + 0.3 ? 0 : 0), BX, e(Z.tutar + 0.15, Z.getirir - 0.1)), ly = q > Z.tutar ? ara(Z0, ky, e(Z.tutar + 0.3, Z.getirir)) - 70 * Math.sin(Math.PI * lt) : Z0;
    // Birleşen Mualla: kasada oturur gibi durur, sonra inip Eldiven'e yürür
    const yuru = e(Z.yurur + 0.3, Z.iter + 0.1), inn = sinirla((q - Z.yurur) / 0.42, 0, 1), kosu = e(Z.kosar, Z.yakalar), atla = sinirla((q - Z.yakalar + 0.36) / 0.36, 0, 1), mx = ara(ara(BX, FM - 58, yuru) + 30 * e(Z.tanir + 0.4, Z.dokunur), KX - 128, kosu), my = q < Z.yurur ? ky : ara(ky, Z0, inn * inn) - 26 * Math.sin(Math.PI * inn) - 34 * Math.sin(Math.PI * atla);
    const yakin0 = e(Z.yoklar - 0.4, Z.coker);
    // Eldiven
    const xs = [[0, SX - 142], [0.3, SX - 142], [Z.iner, UX - 20], [Z.durur, UX], [Z.kaldirir, UX], [Z.tasir, UX], [Z.koyar - 0.15, BX], [Z.koyar + 0.1, BX], [Z.tutar - 0.12, 13790], [Z.tutar + 0.15, 13790], [Z.getirir - 0.1, BX], [Z.oksar, BX + 6], [Z.sapkaya - 0.2, BX + 6], [Z.yoklar, HX], [Z.birakir + 0.1, HX], [Z.sever, FX + 92], [Z.sever + 0.35, FX + 74], [Z.sever + 0.7, FX + 98], [Z.sever + 1.05, FX + 76], [Z.sever + 1.5, FX + 96], [Z.sever + 1.85, FX + 80], [Z.iter - 0.05, FX + 120], [Z.iter + 0.4, FM + 118], [Z.coker + 0.35, FM + 91], [Z.irkilir, FM + 90], [Z.kapaga, HX + 12], [Z.vurur, KX - 16], [Z.acar, KX - 16], [Z.acar + 0.42, KX + 40], [Z.dalar, KX], [99, KX]], yol = (T: number[][]) => { for (let i = 1; i < T.length; i++) if (q < T[i][0]) return ara(T[i - 1][1], T[i][1], yum((q - T[i - 1][0]) / (T[i][0] - T[i - 1][0]))); return T[T.length - 1][1]; };
    const tut = Z0 - 34, ys = [[0, Z0 - 4], [0.3, Z0 - 10], [Z.iner, Z0 - 200], [Z.durur, tut - 62], [Z.kavrar - 0.2, tut - 62], [Z.kavrar, tut], [Z.kaldirir, tut], [Z.tasir, tut - 92], [Z.koyar - 0.2, ky - 34 - 92], [Z.koyar, ky - 34], [Z.koyar + 0.15, ky - 40], [Z.bacaga + 0.2, 280], [Z.tutar, Z0 - 28], [Z.tutar + 0.15, Z0 - 28], [Z.tutar + 0.42, Z0 - 96], [Z.getirir - 0.12, ky - 96], [Z.getirir, ky - 34], [Z.oksar, ky - 116], [Z.oksar + 0.25, ky - 78], [Z.oksar + 0.5, ky - 96], [Z.sapkaya - 0.2, ky - 140], [Z.yoklar, Z0 - 12], [Z.silker - 0.1, Z0 - 6], [Z.silker + 0.25, Z0 - 128], [Z.birakir - 0.25, Z0 - 128], [Z.birakir, Z0 - 14], [Z.birakir + 0.25, Z0 - 50], [Z.sever, Z0 - 18], [Z.sever + 0.35, Z0 - 10], [Z.sever + 0.7, Z0 - 20], [Z.sever + 1.05, Z0 - 10], [Z.sever + 1.5, Z0 - 18], [Z.sever + 1.85, Z0 - 8], [Z.iter - 0.05, Z0 - 6], [Z.iter + 0.4, Z0 - 6], [Z.coker + 0.35, Z0 - 27], [Z.irkilir - 0.14, Z0 - 26], [Z.irkilir, Z0 - 92], [Z.kapaga, Z0 - 70], [Z.vurur, Z0 - 46], [Z.vurur + 0.12, Z0 - 14], [Z.vurur + 0.23, Z0 - 40], [Z.vurur + 0.34, Z0 - 14], [Z.acar, Z0 - 20], [Z.acar + 0.42, Z0 - 140], [Z.dalar, Z0 - 150], [Z.dalar + 0.16, Z0 - 178], [Z.girer, Z0 + 70], [Z.girer + 2.4, Z0 + 165]];
    const ariyor = q > Z.yoklar && q < Z.silker - 0.1, silk = q > Z.silker + 0.25 && q < Z.birakir - 0.35, coker = q > Z.coker, iniyor = 1500 * sinirla((q - Z.dalar - 0.5) / 1.25, 0, 1) ** 2, ex = yol(xs) + (ariyor ? Math.sin(t * 7) * 6 : 0), ey = yol(ys) + iniyor - (ariyor ? 5 * Math.abs(Math.sin(t * 9)) : 0) + (q > Z.durur && q < Z.kavrar - 0.2 ? 3 * Math.sin(t * 6) : 0);
    const iki = (v: number) => (i: number) => (i === 4 ? v * 0.55 : v), kapa: number | ((i: number) => number) = q < Z.kavrar - 0.2 ? -0.2 : q < Z.koyar ? iki(0.62) : q < Z.tutar - 0.05 ? 0.1 : q < Z.getirir ? iki(0.66) : q < Z.sapkaya ? (i) => (i === 1 ? 0.06 : 0.8) : ariyor ? (i) => 0.5 + 0.46 * Math.sin(t * 8 - i * 1.2) : q < Z.birakir && q > Z.silker - 0.1 ? 0.6 : q > Z.dalar ? 0.5 : q > Z.acar + 0.42 ? (i) => 0.1 + 0.16 * Math.max(0, Math.sin(t * 5 - i)) : q > Z.vurur - 0.1 ? (i) => (i === 1 && q < Z.acar - 0.05 ? 0.1 : 0.7) : q > Z.irkilir - 0.1 ? (i) => 0.05 + 0.04 * i : q > Z.birakir + 0.15 ? (i) => (i === 1 ? 0.06 + 0.05 * Math.sin(t * 3) : 0.78 + 0.03 * Math.sin(t * 1.6 - i)) : 0.2;
    // Şapka: yuvarlanır, Eldiven içini yoklar, ters çevirip silker
    const yuv = e(0, 0.95), havada = q > Z.silker && q < Z.birakir, sx = ara(SX, HX, yuv) + (ariyor ? Math.sin(t * 9) * 3 : 0) + (silk ? Math.sin(t * 34) * 5 : 0), sy = havada ? Math.min(Z0 - 14, ey - 4) : Z0 - 14 - 90 * Math.sin(Math.PI * yuv), sa = q < 0.95 ? 540 * yuv : 180 - 180 * e(Z.silker + 0.05, Z.silker + 0.35) + 180 * e(Z.birakir - 0.35, Z.birakir - 0.05); if (gecti(Z.silker + 0.5)) for (let i = 0; i < 5; i++) p.at(i < 2 ? 'yildiz' : 'karo', HX + (i - 2) * 6, sy + 10, { vx: (i - 2) * 22, vy: 30, ag: 380, omur: 0.7, don: 220, olcek: 0.5 });
    // Kırmızı iplik: sökük serçe parmaktan sarkar, Eldiven dalınca yerde kayıp gider, Mualla ucunu yakalar
    const icte = q > Z.dalar + 0.24; S.iplik.clear(); if (q > Z.irkilir - 0.14) {
      const tuttu = q > Z.yakalar - 0.12, al = sinirla((q - Z.yakalar + 0.12) / 0.12, 0, 1), ac = (ex - (F9.x * 0.92)), ay = ey - F9.y * 0.92, kx = KX - 46, yx = ara(FM + 36, KX - 104, e(Z.dalar + 0.24, Z.yakalar)), ux = ara(yx, mx + 17, al), uy = ara(Z0 - 2, my - 41, al), V = Phaser.Math.Vector2;
      const yol2 = icte ? new Phaser.Curves.Spline([new V(ux, uy), new V(ara(ux, kx, 0.35), tuttu ? ara(uy, Z0 - 3, 0.42) + 3 * Math.sin(t * 30) : Z0 - 5 - 4 * Math.sin(t * 17)), new V(ara(ux, kx, 0.7), tuttu ? ara(uy, Z0 - 3, 0.76) : Z0 - 3 + 2 * Math.sin(t * 15)), new V(kx, Z0 - 3)]) : new Phaser.Curves.CubicBezier(new V(ux, uy), new V(ara(ux, ac, 0.6), Z0 + 4), new V(ac - 4 + 5 * Math.sin(t * 4), ara(Z0, ay, 0.35)), new V(ac, ay)), nok = yol2.getPoints(26); for (const [k, c] of [[4.6, 0x151d38], [2.4, 0xe23b52]]) { S.iplik.lineStyle(k, c, 1); S.iplik.strokePoints(nok); }
    }
    // Kapak: Eldiven tıklatır, halkasından tutup açar
    const acik = e(Z.acar, Z.acar + 0.42), tik = Math.max(0, 1 - Math.abs(q - Z.vurur - 0.16) / 0.08) + Math.max(0, 1 - Math.abs(q - Z.vurur - 0.38) / 0.08), K = this.kapanik; K.k.setAngle(4 * tik + 106 * acik + (acik > 0.95 ? 5 * Math.sin((q - Z.acar) * 13) * Math.exp(-(q - Z.acar - 0.42) * 3) : 0)); K.dip.setAlpha(sinirla(acik * 3, 0, 1)); K.isik.setAlpha(0.9 * sinirla(acik * 2, 0, 1)).setScale(1 + 0.04 * Math.sin(t * 5), 1); if (acik > 0.3 && Math.random() < dt * 20) p.at('kabarcik9', KX - 50 + Math.random() * 100, Z0 - 6, { vy: -50 - Math.random() * 50, vx: (Math.random() - 0.5) * 20, omur: 1.1, olcek: 0.4 + Math.random() * 0.5, derinlik: 12 });
    this.bak = q < Z.kavrar ? [0.5, -0.9] : q < Z.koyar ? [0.7, -0.5] : q < Z.getirir ? [0.9, 0.3] : q < Z.foto ? [0.9, 0.1] : q < Z.tanir + 0.3 ? [0.8, 0.75] : q < Z.irkilir - 0.1 ? [0.85, -0.35] : q < Z.dalar + 0.2 ? [0.85, -0.45] : [0.92, 0.4];
    const mPoz: Poze = !S.birlesti ? (q < 0.9 ? ['fKos', (k) => KOS(k * 22, 1), 0.05] : q > Z.tutar && q < Z.getirir ? ['fCirpin', (k) => KOS(k * 26, 0.8), 0.05] : ['fTitrer', BACAK_KORKU, 0.1]) : q < Z.yurur ? ['fSakin', (k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.35 }, bas: q < Z.sapkaya ? -4 : 3 }), 0.2] : inn < 1 ? ['fIner', (k) => ({ ...HAVA(140, k, false), yuz: { ...YUZ.korku, ag: 0, sasi: 0.25 } }), 0.08] : yuru < 1 ? ['fYurur', (k) => ({ ...KOS(k * 9, 0.5), yuz: { ...YUZ.korku, ag: 0, sasi: 0.2 } }), 0.12] : q < Z.tanir + 0.34 ? ['fInceler', (k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: q > Z.tanir ? 0.7 : 0.1 }, govde: 13, bas: q > Z.tanir ? 8 : 15 + 2 * Math.sin(k * 2.2), k: [-40, 6], k2: [-24, 10] }), 0.2] : q < Z.dokunur - 0.12 ? ['fBakar2', (k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.5 }, bas: -11 }), 0.18] : q < Z.irkilir ? ['fDokun', DOKUN, 0.25] : q < Z.kosar ? ['fSasar', (k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: q > Z.acar ? 0.7 : 0.35 }, bas: -8 }), 0.16] : q < Z.yakalar - 0.36 ? ['fKosar', (k) => ({ ...KOS(k * 17, 1), yuz: YUZ.gayret }), 0.06] : q < Z.yakalar ? ['fAtlar', (k) => ({ ...HAVA(-60, k, false), yuz: YUZ.gayret }), 0.06] : ['fTutar', (k) => ({ ...DOKUN(k), yuz: k < 0.9 ? YUZ.gayret : YUZ.kurnaz, govde: -7 + 2 * Math.sin(k * 9) * Math.exp(-k * 1.5), bas: k < 0.9 ? 4 : -3 }), 0.12];
    // Fotoğraf: şapkadan süzülür, sallanarak yere dikilir, Mualla'ya itilir; koşarken şapkaya girer
    if (q > Z.foto) {
      const F = (this.foto ??= s.add.container(0, 0, [s.add.image(0, 0, 'foto8').setDisplaySize(68, 62.8).setOrigin(0.5, 1).setPosition(0, 2).setCrop(0, FOTO_IP, 9999, 9999), s.add.text(0, -5.6, '7 yaşında', { fontFamily: 'Josefin Sans', fontSize: '6px', fontStyle: '700', color: '#3B2A1E', resolution: 8 }).setOrigin(0.5)]).setDepth(8.9)), k = sinirla((q - Z.foto) / (Z.konar - Z.foto), 0, 1), dus = 1 - k, son = q - Z.konar, cep = e(Z.kosar + 0.2, Z.kosar + 0.55);
      F.setVisible(cep < 1).setPosition(ara(ara(ara(HX, FX, yum(k)) + 26 * Math.sin(k * 7) * dus, FM, e(Z.iter, Z.iter + 0.4)), mx + 2, cep), ara(ara(Z0 - 96, Z0, k * k * 0.5 + k * 0.5), my - 62, cep) - 26 * Math.sin(Math.PI * cep)).setAngle(k < 1 ? 26 * Math.sin(k * 9 + 0.6) * dus + 6 * k : 6 * Math.cos(son * 15) * Math.exp(-son * 4) + 300 * cep).setScale((0.4 + 0.6 * sinirla(k * 4, 0, 1)) * (1 - 0.8 * cep));
    }
    const foto = e(Z.birakir + 0.1, Z.sever + 0.3) * (1 - e(Z.irkilir - 0.05, Z.vurur - 0.1)), tani = e(Z.iter + 0.1, Z.tanir - 0.1); const gor = ara(ara(ara(ara(430, 350, e(0.2, 1.6)), 315, yakin0), 400, e(Z.irkilir, Z.vurur)), ara(236, 172, tani), foto); const giy = e(Z.kosar + 0.58, Z.kosar + 0.84); if (gecti(Z.kosar + 0.8)) { calar.cal('sapkaDondu'); for (const k of [-1, 0, 1]) p.at('yildiz', mx + k * 10, my - 78, { vx: k * 60, vy: -50, omur: 0.4, olcek: 0.4, don: 200 }); } const yakin = e(Z.yoklar - 0.4, Z.coker), gen = e(Z.irkilir, Z.vurur);
    return { m: { x: S.birlesti ? mx : lx, y: S.birlesti ? my : ly, vy: 0 }, poz: mPoz, parca: S.birlesti ? undefined : 'alt' as const, sapka: q < Z.kosar + 0.84 ? { x: ara(sx, mx + 2, giy), y: ara(sy, my - 62, giy) - 46 * Math.sin(Math.PI * giy), a: sa + 180 * giy + (q > Z.birakir ? 0 : 0) } : undefined, ex, ey, el: q > 0.7, kapa, aci: (ariyor ? 6 * Math.sin(t * 6) : 0) + (coker ? 4 * e(Z.coker, Z.coker + 0.8) * (1 - e(Z.irkilir - 0.14, Z.irkilir)) + 11 * Math.sin(Math.PI * e(Z.kapaga, Z.vurur)) - 9 * Math.sin(Math.PI * e(Z.acar + 0.42, Z.dalar)) : 0) + (q > Z.sapkaya && q < Z.yoklar ? -8 * Math.sin(Math.PI * e(Z.sapkaya, Z.yoklar)) : 0), z: icte ? 1.75 : q > Z.kavrar - 0.1 && q < Z.getirir + 0.15 ? 8.8 : 11, olcek: 0.92, perde: ON + Z.perde,
      kam: { x: ara(ara(ara(UX + 6, HX - 160, yakin), HX + 70, gen), ara(FX - 26, FM + 2, tani), foto), gorus: gor, ky: Z0 - 0.76 * gor } };
  }
}
