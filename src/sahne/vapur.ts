import * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import type { Dunya, Olay } from '../oyun/dunya';
import { DERIN } from '../oyun/olcu';
import type { Poz } from '../cizim/mualla';
import { DOKUN, DUR, EMIL, FREN, KORKU, KOS, TOP, YUZ, YUZ_SU } from '../cizim/pozlar';
import { ElKukla } from './kukla';
import { calar, GORUS, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image; type Doseme = Phaser.GameObjects.TileSprite; type Poze = [string, (t: number) => Poz, number];
/** Odaların arka duvarları: [x, x2, y, y2, doku, döşemenin tabanı, ölçek]. */
const ODALAR: [number, number, number, number, string, number, number][] = [
  [1660, 2262, 212, 380, 'duvarA10', 380, 1], [1660, 2985, -130, 180, 'duvarS10', 180, 1], [1660, 2985, -400, -130, 'duvarS10', 80, 1.5],
  [4400, 5900, 58, 380, 'duvarA10', 380, 1], [4540, 4682, -160, 60, 'duvarA10', 124, 1], [5900, 6082, -202, 382, 'duvarA10', 380, 1],
  [5900, 6762, -202, 60, 'duvarK10', 60, 1], [6720, 7862, -382, 440, 'duvarM10', 440, 1], [7860, 10762, -242, 40, 'duvarK10', 40, 1], [9500, 9862, 40, 332, 'duvarA10', 330, 1],
  [8760, 8882, 40, 640, 'duvarA10', 400, 1], [10758, 11262, -482, -170, 'duvarK10', -170, 1], [10758, 11062, -170, 42, 'duvarC10', 300, 1], [10960, 12500, -1462, -1000, 'duvarC10', -1000, 1],
];
/** Suyun renkle örtüldüğü odalar: su numarası, sol, sağ, taban, en üst. */
const ORTULER: [number, number, number, number, number?][] = [[1, 1660, 2262, 380], [2, 1660, 2640, 180], [3, 4420, 4540, 380, 60], [3, 4540, 4682, 380, -160], [4, 4682, 5900, 380], [5, 5900, 6082, 380], [6, 6720, 7862, 440], [7, 9500, 9862, 330]];
/** Kameranın her yerde ne göstereceği: x, görüş, sabit yükseklik (verilmezse Mualla izlenir). */
const KADRAJ: [number, number, number?][] = [[-1e9, 440], [1560, 410, 66], [1661, 410], [2985, 500], [4300, 480], [4690, 450, 44], [5880, 430], [6090, 410, -232], [6700, 560, -136], [7850, 440, -272], [9400, 500, -180], [9880, 440, -272], [10640, 500], [11240, 540], [11400, 470, -1356]];
/** Bitişte zamanın dönüm noktaları (saniye). */
const Z = { durur: 0.7, okur: 1.5, cikarir: 4.4, benzer: 5.7, dokunur: 7.7, sarilir: 9.6, kilic: 11.3, kilic2: 12.2, korur: 12.9, kilic3: 13.25, perde: 15.4 };
const AX = 11955, AY = -1022, AO = 0.72, ZK = -1000; // son afişin alt ortası, büyüklüğü, köşkün zemini

/** 10. bölüm: su altında yatan vapur. Kurallara dokunmaz. */
export class VapurCizim {
  private sabit: { g: { setVisible(v: boolean): unknown }; x: number; en: number }[] = [];
  private deniz: Doseme[]; private ortuler: { g: Phaser.GameObjects.Rectangle; on: Phaser.GameObjects.Rectangle; y: Doseme; n: number; x: number; x2: number; dip: number; tepe: number }[];
  private manikalar: { g: Resim; dev: boolean; dik: boolean }[]; private musluklar: { g: Resim; akis: Phaser.GameObjects.Rectangle[]; hik: number }[]; private yuzenler: { g: Resim; y0: number; bas: number }[]; private dusler: Resim[]; private kaynaklar: { g: Resim; tur: string; t: number }[]; private balonlar: Resim[]; private kapaklar: Resim[];
  private sel: { alin: Resim; govde: Phaser.GameObjects.Rectangle; koyu: Phaser.GameObjects.Rectangle }; private tipa: Resim; private tipaT = -1;
  private balik: { g: Resim; x: number; y: number; v: number; faz: number; k: number }[] = []; private fener: Resim; private fenerY = 0; private fenerX = 0; private pistonlar: { g: Resim; x: number; faz: number }[] = []; private carklar: Resim[] = [];
  private gecitler: { g: Phaser.GameObjects.Rectangle; x: number; y: number; yon: number; no: number }[]; private kasalar: { g: Resim; y: Yer }[] = [];
  private okSu: Phaser.GameObjects.Graphics;
  private kask: Resim; private balon: Resim; private sapkaHava: Resim; private fanus: Resim; private uzakEl: ElKukla; private uzakIp: Phaser.GameObjects.Graphics; private uzakT = -1; private kab = 0;
  private yoldas: Yoldaslar; private surekli = 0; private nefesOlcek = 1; private yutT = 0; private hapsuT = 9; private pirtT = 9;
  /** Başın yeri: nefes kabarcığı buraya oturur. Sahne her karede verir. */
  bas = { x: 0, y: 0 }; bak: [number, number] = [0.6, 0];
  private son?: { x0: number; afis: Phaser.GameObjects.Container; foto?: Phaser.GameObjects.Container; kiliclar: { k: Resim; y: Resim }[] };

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const N = d.derin!, B = d.b, im = (ad: string, z: number, doku = 'vapur') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), kat = (ad: string, x: number, y: number, w: number, h: number, z: number, k: number) => { const g = s.add.tileSprite(x, y, w, h, ad).setOrigin(0, 0).setDepth(z).setTileScale(k); this.sabit.push({ g, x, en: w }); return g; }, cubuk = (x: number, y: number, w: number, h: number, r: number, z: number) => { const g = s.add.rectangle(x, y, w, h, r).setOrigin(0, 0).setDepth(z); this.sabit.push({ g, x, en: w }); return g; }, koy = <T extends { setVisible(v: boolean): unknown }>(g: T, x: number, en: number) => { this.sabit.push({ g, x, en }); return g; };
    this.deniz = (['denizA', 'denizB'] as const).map((ad, i) => s.add.tileSprite(0, 0, 10, i ? 200 : 260, ad).setOrigin(0, 0).setScrollFactor(0).setDepth(-27 + i).setTileScale(0.5));
    // Geminin gövdesi: odaların arkası; dışarıda deniz görünür
    kat('sacDip10', 1660, -420, 1300, 1120, -13, 0.5); kat('sacDip10', 4400, -160, 300, 900, -13, 0.5); kat('sacDip10', 4682, -1700, 1220, 2500, -13, 0.5); kat('sacDip10', 5900, -420, 4862, 1220, -13, 0.5); kat('sacDip10', 10760, -520, 680, 1320, -13, 0.5); kat('sacDip10', 11210, -1000, 230, 482, -13, 0.5); kat('sacDip10', 10900, -1500, 1600, 540, -13, 0.5);
    for (const [x, x2, y, y2, ad, taban, k] of ODALAR) { const g = kat(ad, x, y, x2 - x, y2 - y, -12, 0.5 * k); const boy = ({ duvarA10: 256, duvarC10: 460, duvarK10: 280 } as Record<string, number>)[ad] ?? 320; g.tilePositionY = ((((y - taban) / k) % boy) + boy) % boy * 2; g.setTint(ad === 'duvarK10' ? (x > 7000 ? 0xb9c4cc : 0xe8d9c8) : ad === 'duvarS10' ? 0xd5e6e4 : 0xffffff); }
    const pr = s.add.image(1664, 384, 'burun10').setOrigin(1, 1).setScale(1 / 2.4).setDepth(-3); koy(pr, 1090, 580); koy(im('yarik10', -2).setPosition(1606, 322).setScale(PX * 1.08, PX), 1530, 160);
    for (const y of B.yerler) this.blok(y, kat, cubuk, im, koy);
    koy(im('ucurum9', 1.2).setOrigin(0, 0).setPosition(8759, 16).setDisplaySize(122, 420), 8759, 122); cubuk(8760, 420, 120, 400, 0x04050e, 1.2); // koridordaki boşluğun dibi karanlıktır
    // Eşya: lomboz, küpeşte, filika, yosun, sütun
    const sus: [string, number, number, number, number, number?, number?][] = [
      ['yosun0', 90, 442, 1, 0.8], ['mercan10', 260, 441, 1, 0.9], ['sutunK10', 420, 444, 0.4, 1], ['yosun1', 560, 442, 1, 1.1], ['amfora10', 716, 292, 1, 0.8, 0, 14], ['yosun2', 846, 292, 1, 0.8], ['yosun1', 1352, 382, 1, 0.7], ['capa10', 1456, 384, 0.4, 0.9, 0, -12], ['amfora10', 1990, 382, 1, 0.8, 0, -60], 
      ['lombar1', 1800, -30, -11, 1], ['lombar0', 2150, -30, -11, 1], ['lombar0', 2700, -190, -11, 1], ['canS10', 2430, -170, -11, 0.9], ['lombar1', 2320, -30, -11, 1],
      ['filika10', 3130, -88, 1, 1], ['yosun1', 3010, -88, 1, 0.6], ['canS10', 4460, -190, 1.5, 0.8], ['yosun2', 3720, 22, 1, 0.7],
      ['amfora10', 5160, 381, 1, 0.9], ['capa10', 5380, 383, 0.6, 0.9, 0, 16], ['yosun0', 4520, 382, 1, 0.8], ['yosun1', 5720, 382, 1, 0.9], ['canS10', 5990, 300, -11, 1],
      ['kazan10', 7090, 441, -8, 1.24], ['kazan10', 7560, 441, -8, 1.24], ['telgraf10', 11720, ZK + 1, 0.6, 1], ['canS10', 11640, -1200, -11, 1.1], ['camK10', 11230, -1030, -11, 0.9], ['camK10', 12290, -1030, -11, 0.9],
    ];
    for (const [ad, x, y, z, k, , a] of sus) koy(im(ad, z).setOrigin(0.5, /lombar|canS/.test(ad) ? 0.5 : 1).setPosition(x, y).setScale(PX * k).setAngle(a ?? 0).setTint(ad === 'kazan10' ? 0x5f8283 : /capa|amfora|sutun|mercan/.test(ad) ? 0xa9cfcd : z < -5 ? 0xb9d4d6 : z > 10 ? 0x2c5a66 : 0xffffff), x - 170, 340);
    for (let x = 4760; x < 5900; x += 190) koy(im(`lombar${(x / 190) % 3 < 1 ? 1 : 0}`, 2.2).setPosition(x, -230).setScale(PX * 1.1), x - 40, 80);
    koy(im('dumen10', 0.7).setPosition(12150, ZK - 74).setScale(PX * 1.05), 12060, 180);
    for (const x of [2990, 3118]) koy(im('kupeste10', 1.4).setOrigin(0, 1).setPosition(x, -88), x, 128);
    koy(im('canaklik10', 3).setOrigin(4 / 208, 4 / 56).setPosition(3890, -450), 3880, 220); koy(s.add.rectangle(3990, -406, 17, 1200, 0x7c4427).setOrigin(0.5, 0).setStrokeStyle(2.4, 0x151d38).setDepth(-2.5), 3980, 20);
    // Mola: çay ocağı
    koy(im('ocak10', 1).setOrigin(0.5, 1).setPosition(6560, 61), 6460, 200); koy(im('canS10', -11).setPosition(6320, -60), 6280, 80);
    this.pistonlar = [6860, 7325, 7790].map((x, i) => ({ g: im('piston10', -8.5).setOrigin(0.5, 1).setTint(0x587678), x, faz: i * 2.1 })); this.carklar = [[6960, 60, 1.5], [7325, -190, 2], [7690, 30, 1.4]].map(([x, y, k]) => im('cark10', -9).setPosition(x, y).setScale(PX * k).setTint(0x3f5f63));
    // Kırmızı iplik: Eldiven'in parmağından sökülür, bütün gemiyi dolaşır
    { const V = Phaser.Math.Vector2, P0 = N.s.iplik.map(([x, y]) => new V(x, y)), yol = new Phaser.Curves.Spline(P0), n = P0.length * 14, nok = yol.getPoints(n); for (let i = 0; i < nok.length - 1; i += 40) { const L = nok.slice(i, i + 41), g = s.add.graphics().setDepth(-9), xs = L.map((q) => q.x); for (const [w, c] of [[3.2, 0x151d38], [1.7, 0xd23a50]]) { g.setAlpha(0.5); g.lineStyle(w, c, 1); g.strokePoints(L.map((q, j) => new V(q.x, q.y + 5 * Math.sin((i + j) * 0.45)))); } g.lineStyle(1.1, 0xf59aa6, 1); for (let j = 1; j < L.length; j++) { const a = L[j - 1], b = L[j], l = Math.hypot(b.x - a.x, b.y - a.y), ya = a.y + 5 * Math.sin((i + j - 1) * 0.45), yb = b.y + 5 * Math.sin((i + j) * 0.45), ux = (b.x - a.x) / (l || 1), uy = (yb - ya) / (l || 1); for (let q = 3; q < l; q += 6.5) { const x = a.x + ux * q, y = ya + uy * q; g.lineBetween(x - ux * 1.6 - uy * 0.9, y - uy * 1.6 + ux * 0.9, x + ux * 1.6 + uy * 0.9, y + uy * 1.6 - ux * 0.9); } } koy(g, Math.min(...xs) - 10, Math.max(...xs) - Math.min(...xs) + 20); } }
    for (const [x, y] of [[650, 270], [1580, 330], [2620, -100], [3980, -462], [5500, 120], [6700, 50], [7840, 20], [10740, -80], [11000, -160]] as const) { const g = s.add.graphics().setDepth(-8.9).setAlpha(0.6); for (const [w, c] of [[4, 0x151d38], [2.1, 0xd23a50]]) { g.lineStyle(w, c, 1); for (const k of [-1, 1]) { g.strokeEllipse(x + k * 8, y - 1, 13, 9); g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 6, y + 15); g.strokePath(); } } g.fillStyle(0x151d38, 1).fillCircle(x, y, 4).fillStyle(0xf59aa6, 1).fillCircle(x, y, 2.4); koy(g, x - 20, 40); }
    koy(s.add.tileSprite(2990, -200, 112, 40, 'yuzey10').setOrigin(0, 0).setAngle(90).setTileScale(1 / 3).setDepth(12.7), 2940, 60); // salonun kapısındaki su perdesi
    this.ortuler = ORTULER.map(([n, x, x2, dip, tepe = -1e9]) => ({ n, x, x2, dip, tepe, g: s.add.rectangle(x, 0, x2 - x, 10, 0x14697c, 0.46).setOrigin(0, 0).setDepth(-5), on: s.add.rectangle(x, 0, x2 - x, 10, 0x2aa3a8, 0.12).setOrigin(0, 0).setDepth(12.6), y: s.add.tileSprite(x, 0, x2 - x, 40, 'yuzey10').setOrigin(0, 0).setDepth(12.7).setTileScale(1 / 3) }));
    this.manikalar = N.manikalar.map(({ m }) => { const dik = m.aci === 90, dev = !!m.dev; return { dik, dev, g: im(dev ? 'dev0' : dik ? 'manikaU0' : 'manika0', 5).setOrigin(...(dev ? [117 / 236, 222 / 290] : dik ? [48 / 112, 30 / 108] : [84 / 104, 60 / 128]) as [number, number]).setScale(PX * (dev ? 0.68 : dik ? 0.78 : 0.86)).setPosition(m.x, m.y) }; });
    this.musluklar = N.musluklar.map(({ m }) => ({ g: im('musluk0', 3.4).setOrigin(48 / 96, 9 / 108).setPosition(m.x, m.y), akis: [0x151d38, 0x8fe0de, 0xe9fffb].map((r, i) => s.add.rectangle(0, 0, [17, 12, 4][i], 10, r).setOrigin(0.5, 0).setDepth(3.3 + i * 0.01).setVisible(false)), hik: 9 }));
    this.yuzenler = N.yuzenler.map(({ q }) => ({ g: im({ simit: 'simit10', fici: 'fici10', sira: 'sira10' }[q.tur], 3.2).setOrigin(0.5, { simit: 11 / 34, fici: 6 / 52, sira: 6 / 50 }[q.tur]).setScale((PX * (q.en + 6)) / { simit: 90, fici: 74, sira: 130 }[q.tur], PX), y0: 0, bas: 0 }));
    this.dusler = N.musluklar.map(({ m }) => im('dusun10', 3.6).setOrigin(0.42, 1).setPosition(m.x + 6, m.y - 8));
    for (const [x, y, k] of [[1884, 262, 0], [5742, 170, 1], [10170, -44, 1]] as const) koy(im(`levS${k}`, 1.5).setPosition(x, y), x - 40, 80);
    this.kaynaklar = N.s.kaynaklar.map((k) => ({ tur: k.tur, t: Math.random() * 3, g: im(`${k.tur}0`, 1.6).setOrigin(0.5, k.tur === 'istiridye' ? 67 / 72 : 74 / 80).setPosition(k.x, k.y).setScale(PX * 0.95) }));
    // Şapkanın geçeceği ızgara ve ağların arkası ışır, kabarcıklar geçiş yönüne akar
    this.gecitler = B.yerler.filter((q) => q.tur === 'cam').map((q, no) => ({ g: s.add.rectangle(q.x + q.en / 2, q.y + q.boy / 2, q.en - 4, q.boy - 4, 0xffe9a6).setDepth(2.45).setVisible(false), x: q.x + q.en / 2, y: q.y + q.boy / 2, yon: q.en > q.boy ? 0 : 1, no }));
    this.okSu = s.add.graphics().setDepth(12.65);
    this.balonlar = N.balonlar.map(() => im('balon0', 8.4)); this.kapaklar = N.kapaklar.map(({ k }) => koy(im('kapak0', 2.35).setOrigin(28 / 56, 4 / 288).setPosition(k.x, -240), k.x - 30, 60));
    this.sel = { koyu: s.add.rectangle(0, 0, 10, 10, 0x0f4456).setOrigin(0, 0).setDepth(11.8).setVisible(false), govde: s.add.rectangle(0, 0, 10, 10, 0x1c6b78).setOrigin(0, 0).setDepth(11.75).setVisible(false), alin: im('sel10', 11.9).setOrigin(1, 0).setVisible(false) };
    this.tipa = im('tipa10', 1.8).setOrigin(0.5, 0.62).setPosition(7996, 26).setAngle(90);
    for (let i = 0; i < 26; i++) { const ic = i % 5 === 4; this.balik.push({ g: im(`balikc${i % 3}`, ic ? -6 : -20).setScale(PX * (ic ? 0.9 : 0.62)).setTint(ic ? 0xffffff : 0x7fc3c6), x: ic ? 4700 + (i * 97) % 1100 : (i * 173) % 5200, y: ic ? 120 + (i * 53) % 220 : -330 + (i * 97) % 640, v: 20 + (i * 7) % 26, faz: i, k: i % 2 ? 1 : -1 }); }
    this.fener = im('fenerB10', -6.4).setScale(PX * 0.8).setTint(0xa8bcd0); this.kask = im('kabB', 10.3); this.balon = im('kabB', 10.4).setVisible(false); this.sapkaHava = im('kabB', 7.9).setVisible(false); this.fanus = im('fanus10', 8.9).setScale(PX * 0.62).setVisible(false);
    this.uzakEl = new ElKukla(s, 'elUzak').setDepth(-21).setVisible(false); { const k = this.uzakEl.list[0] as Resim; for (let i = 1; i < 7; i++) this.uzakEl.addAt(s.add.image(0, k.y - i * (k.displayHeight - 2), 'dekor', 'kol').setOrigin(0.5, 1).setScale(PX), 0); } for (const c of this.uzakEl.list) if ('setTint' in c) (c as Resim).setTint(0x17606f).setTintMode(Phaser.TintModes.FILL).setAlpha(1); this.uzakIp = s.add.graphics().setDepth(-21.1);
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 6440, y: 60, yuz: 'gul' }], ([[520, 402], [760, 268], [1470, 380], [1840, 380], [2110, 180], [2640, -90], [3120, -151], [3700, 20], [3910, -450], [4440, -160], [4835, 324], [5625, 324], [6250, 60], [6510, -27], [7900, 40], [9105, -16], [9940, 40], [10700, 40], [11150, -170], [11640, ZK]] as const).map(([x, y], i) => ({ x, y, is: i % 3 === 2 ? 'gagala' as const : i % 3 ? 'kon' as const : 'bak' as const })));
  }

  /** Dışarısı kum, gemi kırmızı saç, güvertesi krem tahtadır; krem olan her yere basılır. */
  private blok(y: Yer, kat: (ad: string, x: number, y: number, w: number, h: number, z: number, k: number) => Doseme, cubuk: (x: number, y: number, w: number, h: number, r: number, z: number) => unknown, im: (ad: string, z: number) => Resim, koy: <T extends { setVisible(v: boolean): unknown }>(g: T, x: number, en: number) => T) {
    const UST = Math.max(y.y, -1760), boy = Math.min(y.y + y.boy, 1000) - UST;
    if (y.tur === 'cam') { if (y.en > y.boy) koy(im('izgara10', 2.5).setOrigin(4 / 138, 5 / 40).setPosition(y.x, y.y), y.x, y.en); else koy(im(y.boy > 130 ? 'ag150' : 'ag120', 2.5).setOrigin(0, 0).setPosition(y.x - 4, y.y - 4), y.x, y.en); return; }
    if (y.tur === 'sandik') { this.kasalar.push({ g: koy(im('kasa10', 3).setOrigin(4 / 78, 4 / 64).setPosition(y.x, y.y), y.x, y.en), y }); return; }
    if (y.tur === 'kart') { if (y.x === 11260) { kat('guv10', y.x, y.y, y.en, 23, 2.8, 1 / 3); cubuk(y.x, y.y + 22, y.en, 2.4, 0x151d38, 2.85); } return; }
    if (y.tur === 'duvar' && y.x === 1600) return; // pruva resmi
    if (y.tur === 'zemin' && y.x < 1600) { kat('kum10', y.x, y.y - 3, y.en, 170, 2, 1 / 3); cubuk(y.x, y.y + 160, y.en, 700, 0x123c4c, 1.9); if (y.x > -500 && y.x !== 1330) cubuk(y.x, y.y + 4, 2.4, 760, 0x151d38, 2.05); if (y.x !== -600 && y.x + y.en !== 1660) cubuk(y.x + y.en - 2.4, y.y + 6, 2.4, 760, 0x151d38, 2.05); if (y.x === -600) cubuk(y.x + y.en - 2.4, y.y + 6, 2.4, 760, 0x151d38, 1.95); return; }
    // Bacanın çevresi açık denizdir: safran baca sudan geçip kaptan köşküne çıkar
    if (y.x === 11400) { kat('sac10', 11400, -170, 40, 900, 2, 1 / 3); kat('sacK10', 11400, -962, 40, 794, 2, 1 / 3).setTint(0xffc65a); kat('sac10', 11400, -1000, 1100, 40, 2, 1 / 3); kat('guv10', 11400, -1000, 1100, 23, 2.1, 1 / 3); for (const [x, y0, w, h] of [[11400, -962, 2.4, 1700], [11437.600, -962, 2.4, 1700], [11400, -979, 1100, 2.4], [11440, -962, 1060, 2.4], [11400, -560, 40, 26], [11400, -900, 40, 26]] as const) cubuk(x, y0, w, h, h === 26 ? 0x22305e : 0x151d38, 2.06); kat('sacK10', 11440, -960, 1060, 88, 1.6, 1 / 3); cubuk(11440, -874, 1060, 2.4, 0x151d38, 1.7); return; }
    const krem = (y.x >= 3300 && y.x < 4400) || y.x === 4680 || (y.x === 2640 && y.tur === 'zemin') || y.x === 2960 || y.x === 11210; kat(krem ? 'sacK10' : 'sac10', y.x, UST, y.en, boy, 2, 1 / 3).setTint(y.x === 11210 ? 0xffc65a : 0xffffff);
    if (y.x === 11210) for (const q of [-560, -900]) cubuk(y.x, q, y.en, 26, 0x22305e, 2.04); for (const x of [y.x, y.x + y.en - 2.4]) cubuk(x, UST, 2.4, boy, 0x151d38, 2.05); cubuk(y.x, UST + boy - 2.4, y.en, 2.4, 0x151d38, 2.06);
    if (y.tur === 'zemin') { kat(y.x === 6720 || y.x === 4340 || y.x === 1660 || y.x === 9500 ? 'dem10' : 'guv10', y.x, y.y, y.en, 23, 2.1, 1 / 3); cubuk(y.x, y.y + 21, y.en, 2.4, 0x151d38, 2.12); } else cubuk(y.x, UST, y.en, 2.4, 0x151d38, 2.06);
  }

  // --- Sahnenin sorduğu şeyler ---

  /** Suda, manikada ve kabarcıkta özel poz. */
  poz(k: number): Poze | undefined {
    const { m, derin } = this.d, N = derin!; if (this.d.durum === 'dustu') return ['bogul', KORKU, 0.08];
    if (N.kilitli) return ['emil', EMIL, 0.06]; if (N.ucus) return ['top', TOP, 0.07]; if (!N.suda || m.yerde || m.atis < 0.24 || m.cikis < 0.3) return undefined;
    const h = sinirla(Math.abs(m.vx) / DERIN.kosu, 0, 1), az = N.nefes < 0.3; return ['yuz', () => YUZ_SU(N.kulacT, k, h, az), 0.14];
  }
  /** Mualla'nın görünüşü: manikaya çekilirken küçülür, fırlayınca döner, dev manikanın içindeyken görünmez. */
  get hal(): { olcek: number; aci: number; gizli: boolean } | undefined {
    const { m, derin } = this.d, N = derin!, q = N.manikalar.find((w) => w.hal === 'ceker'); if (q) { const u = sinirla(q.t / (q.m.dev ? DERIN.cekisDev : DERIN.cekis), 0, 1); return { olcek: 1 - (q.m.dev ? 0.8 : 0.5) * u * u, aci: 14 * Math.sin(q.t * 40) * u, gizli: !!q.m.dev && u > 0.5 }; }
    if (N.ucus) { const U = N.ucus; return { olcek: Math.min(1, 0.5 + U.t * 3), aci: (U.vx < -10 ? -1 : 1) * 640 * U.t * Math.max(0.2, 1 - U.t / U.m.sure * 0.8), gizli: !!U.m.dev && m.y > -372 }; } return undefined;
  }
  /** Sudaki şapka dik durur, içindeki havayla yüzer. */
  get sapkaYuzer() { const { s, derin } = this.d; return s.durum === 'yerde' && derin!.sapkaMusluk < 0 && !!derin!.su(s.x, s.y); }
  get muslukta() { return this.d.derin!.sapkaMusluk >= 0; }
  kadraj(): { gorus: number; ky?: number } { const { m, derin } = this.d, i = KADRAJ.findIndex(([x], n) => m.x >= x && m.x < (KADRAJ[n + 1]?.[0] ?? 1e9)), [x, gorus, ky] = KADRAJ[i]; if (x === 1661) return m.y > 196 ? { gorus: 410, ky: 66 } : { gorus: 500, ky: derin!.sular[2].ust < 60 || m.y < -40 ? -318 : -222 }; if (x === 5880 && m.y < 140) return { gorus: 410, ky: -232 }; if (x === 4300 && m.y > 120) return { gorus: 450, ky: 44 }; if (derin!.ucus?.m.dev) return { gorus: 560 }; return { gorus, ky }; }

  olay(o: Olay) {
    const { d, p } = this, N = d.derin!, { m, s } = d, kab = (x: number, y: number, n: number, g = 1) => { for (let i = 0; i < n; i++) p.at('kabarcik9', x + (Math.random() - 0.5) * 30 * g, y + (Math.random() - 0.5) * 24 * g, { vx: (Math.random() - 0.5) * 130 * g, vy: -40 - Math.random() * 110, omur: 0.7 + Math.random() * 0.6, olcek: 0.3 + Math.random() * 0.55, derinlik: 9.6 }); }, su = (x: number, y: number, n: number, g = 1) => { for (let i = 0; i < n; i++) p.at('ter9', x + (Math.random() - 0.5) * 40, y, { vx: (Math.random() - 0.5) * 300 * g, vy: -130 - Math.random() * 230 * g, ag: 900, omur: 0.7, olcek: 0.7 + Math.random() * 0.8, derinlik: 12.8, don: 200 }); };
    if (o === 'kulac') kab(m.x - 8 * m.yon, m.y - 14, 3, 0.8); if (o === 'sicradi') { su(m.x, m.y - 50, 9); }
    if (o === 'cik' && N.suda) kab(m.x, m.y - 30, 12, 1.4); if (o === 'sapkaYuzdu') kab(s.x, s.y - 10, 4, 0.7); if (o === 'nefesAldi') kab(m.x, m.y - 50, 5);
    if (o === 'muslukDondu') { const w = this.musluklar[N.sapkaMusluk]; if (w) w.hik = -0.6; } if (o === 'hickirdi') this.musluklar[1].hik = 0;
    if (o === 'hapsirdi' || o === 'devHapsirdi') { this.hapsuT = 0; kab(m.x, m.y - 30, o === 'hapsirdi' ? 14 : 30, 2.2); p.duman(m.x, m.y - 30, 8, 0.8); this.uzakT = this.uzakT; } if (o === 'kabarcikPatladi') { kab(m.x, m.y - 30, 14, 2); for (let i = 0; i < 6; i++) p.at('yildiz', m.x, m.y - 30, { vx: Math.cos(i * 1.05) * 150, vy: Math.sin(i * 1.05) * 110, omur: 0.4, olcek: 0.45, don: 200 }); }
    if (o === 'balonDegdi') { kab(m.x, m.y - 40, 12, 1.6); for (const k of [-1, 0, 1]) p.at('yildiz', m.x + k * 14, m.y - 60, { vx: k * 70, vy: -60, ag: 120, omur: 0.6, don: 240, olcek: 0.55 }); }
    if (o === 'tipaCikti') { this.tipaT = 0; su(8010, 0, 16, 1.6); } if (o === 'kapakKapandi') { const k = N.kapaklar.filter((q) => q.kapali).at(-1)!; for (const q of [-20, 0, 20]) p.toz(k.k.x + q, 40, Math.sign(q)); }
    if (o === 'kapakPatladi') { const k = N.kapaklar.filter((q) => q.patladi).at(-1)!; su(k.k.x + 20, -60, 20, 1.8); for (let i = 0; i < 7; i++) p.at('kirik9', k.k.x + 20, -180 + i * 34, { vx: 160 + Math.random() * 260, vy: -160 + Math.random() * 120, ag: 800, omur: 0.8, don: 500, olcek: 0.9, derinlik: 12 }); }
    if (o === 'kasaKirildi') { const q = N.kirik.at(-1)!; for (let i = 0; i < 9; i++) p.at('kirik9', q.x + 35, q.y.y + 26, { vx: 60 + Math.random() * 340, vy: -120 - Math.random() * 260, ag: 900, omur: 0.9, don: 600 * (Math.random() - 0.5), olcek: 0.7 + Math.random() * 0.6, derinlik: 12 }); su(q.x + 40, 10, 12, 1.4); calar.cal('kapakPatladi', 1.35, 0.6); }
    if (o === 'selAldi') su(m.x, m.y - 30, 22, 1.6); if (o === 'devCekti') this.yutT = 0.001;
    if (o === 'dogdu') { this.tipaT = N.sel.hal === 'yok' ? -1 : 9; this.yoldas.basaAl(); this.yutT = 0; this.nefesOlcek = 1; if (m.x < 3060) this.uzakT = -1; }
  }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d, p } = this, N = d.derin!, { m, s } = d, gor = (x: number, w = 0) => x + w > kx - 80 && x - w < kx + en + 80; this.hapsuT += dt;
    this.deniz.forEach((g, i) => { g.setScale(oran).setSize(sabitEn + 4, i ? 197 : 257).setPosition(-2, ((i ? 176 : 92) - ky * (i ? 0.2 : 0.1)) * oran); g.tilePositionX = kx * (i ? 0.36 : 0.16) * 2; g.tilePositionY = 2; });
    for (const q of this.sabit) q.g.setVisible(q.x + q.en > kx - 60 && q.x < kx + en + 60);
    for (const w of this.gecitler) { const yak = sinirla(1 - (Math.hypot(m.x - w.x, m.y - 30 - w.y) - 120) / 260, 0, 1), v = yak > 0 && gor(w.x, 80); w.g.setVisible(v).setAlpha(yak * (0.42 + 0.22 * Math.sin(t * 5))); if (v && Math.random() < dt * 16 * yak) p.at('kabarcik9', w.x + (w.yon ? -34 : (Math.random() - 0.5) * 110), w.y + (w.yon ? (Math.random() - 0.5) * 110 : 34), { vx: w.yon ? 120 : 0, vy: w.yon ? -6 : -110, omur: 0.75, olcek: 0.4 + Math.random() * 0.3, derinlik: 2.6 }); }
    for (const w of this.kasalar) if (N.kirik.some((q) => q.y === w.y)) w.g.setVisible(false);
    // Su örtüleri
    for (const o of this.ortuler) { const S = N.sular[o.n], ust = Math.max(S.ust, o.tepe), v = o.x2 > kx - 20 && o.x < kx + en + 20 && ust < o.dip, h = Math.max(1, o.dip - ust), yz = o.n === 2 || o.n >= 5; o.g.setVisible(v).setPosition(o.x, ust).setSize(o.x2 - o.x, h); o.on.setVisible(v).setPosition(o.x, ust).setSize(o.x2 - o.x, h); o.y.setVisible(v && yz).setPosition(o.x, ust - 4.6); o.y.tilePositionX = t * 60 + Math.sin(t * 1.3) * 20; }
    this.okSu.clear(); for (const o of this.ortuler) { const S = N.sular[o.n], v = o.x2 > kx && o.x < kx + en, fark = S.hedef - S.ust; if (!v || Math.abs(fark) < 3 || o.n === 6) continue; const yon = Math.sign(fark), a = Math.min(1, Math.abs(fark) / 30); for (let x = Math.max(o.x + 60, Math.floor(kx / 150) * 150); x < Math.min(o.x2 - 40, kx + en); x += 150) for (let i = 0; i < 2; i++) { const u = ((t * 1.7 + i / 2) % 1), y = S.ust + 34 + 60 * (yon < 0 ? 1 - u : u), al = a * Math.sin(Math.PI * u) * 0.8; if (y > o.dip - 8) continue; this.okSu.lineStyle(7, 0xddf6f0, al).beginPath().moveTo(x - 17, y - yon * 9).lineTo(x, y + yon * 5).lineTo(x + 17, y - yon * 9).strokePath(); } const s0 = Math.max(o.x + 8, kx), s1 = Math.min(o.x2 - 8, kx + en); for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) p.at('kabarcik9', ara(s0, s1, Math.random()), S.ust + 6, { vx: (Math.random() - 0.5) * 40, vy: -50 - Math.random() * 50, ag: 200, omur: 0.5, olcek: 0.35 + Math.random() * 0.5, derinlik: 12.8 }); }
    // Yüzen eşya: suyla iner kalkar, basınca batar
    this.yuzenler.forEach((w, i) => { const { q, yer } = N.yuzenler[i], v = gor(yer.x + q.en / 2, 100), us = d.tasiyan === yer && m.yerde ? 1 : 0; w.bas += (us * 3.5 - w.bas) * (1 - Math.exp(-dt * 8)); w.g.setVisible(v).setPosition(yer.x + q.en / 2, yer.y + w.bas + (us ? 0 : 1.6 * Math.sin(t * 2.2 + i * 1.7))).setAngle(us ? sinirla((m.x - yer.x - q.en / 2) * 0.05, -4, 4) : 2 * Math.sin(t * 1.4 + i * 2.1)); });
    // Manikalar: horlar, içine çeker, hapşırır
    this.manikalar.forEach((w, i) => { const q = N.manikalar[i], M = q.m, ad = w.dev ? 'dev' : w.dik ? 'manikaU' : 'manika', v = gor(M.x, 200), hap = q.hal === 'dinlenir' && q.t < 0.45, cek = q.hal === 'ceker', u = q.t, ol = w.dev ? 0.68 : w.dik ? 0.78 : 0.86; w.g.setVisible(v); if (!v) return;
      const sol = Math.sin(t * 1.9 + i * 1.3), sx = cek ? 1 + 0.16 * Math.min(1, u * 3) + 0.02 * Math.sin(u * 60) : hap ? 1 - 0.2 * Math.exp(-u * 9) * Math.cos(u * 34) : 1 + 0.018 * sol, sy = cek ? 1 - 0.08 * Math.min(1, u * 3) + 0.02 * Math.cos(u * 60) : hap ? 1 + 0.22 * Math.exp(-u * 9) * Math.cos(u * 34) : 1 - 0.018 * sol;
      w.g.setFrame(`${ad}${hap ? 2 : cek ? 1 : 0}`).setScale(PX * ol * sx, PX * ol * sy).setDepth(cek || (hap && !w.dev) ? 10.2 : w.dev ? 8.2 : 5).setAngle(cek ? Math.sin(u * 50) * 1.6 : 0);
      if (q.hal === 'uyur' && Math.sin(t * 1.9 + i * 1.3) > 0.7 && Math.random() < dt * 9 && !w.dev) p.at('kabarcik9', M.x + (w.dik ? (Math.random() - 0.5) * 30 : 6), M.y, { vx: w.dik ? 0 : 26, vy: -46, omur: 1.3, olcek: 0.3 + Math.random() * 0.4, derinlik: 5.2 });
      if (cek && Math.random() < dt * 60) { const a = Math.random() * 6.28, r = 60 + Math.random() * (w.dev ? 110 : 40); p.at('kabarcik9', M.x + Math.cos(a) * r, M.y + Math.sin(a) * r, { vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, omur: 0.32, olcek: 0.4, derinlik: 10.3 }); } });
    // Musluklar: burnundan su akıtır, hıçkırır
    this.musluklar.forEach((w, i) => { const M = N.musluklar[i].m, S = N.sular[M.su], v = gor(M.x, 80); w.hik += dt; const ak = S.ust < S.once - 0.05 || Math.abs(S.ust - S.hedef) > 1 ? 1 : 0, hik = w.hik >= 0 && w.hik < 0.4, takili = N.sapkaMusluk === i || (M.gelgit && N.tutuk > 0); w.g.setVisible(v).setFrame(hik ? 'musluk2' : ak || takili ? 'musluk1' : 'musluk0').setPosition(M.x, M.y - (hik ? 9 * Math.sin((w.hik / 0.4) * Math.PI) : 0)).setScale(PX * (ak || takili ? 1 + 0.03 * Math.sin(t * 40) : 1), PX * (hik ? 1.1 : 1)).setAngle(N.sapkaMusluk === i ? 10 * Math.sin(t * 26) : 0);
      const y0 = M.y + 88, h = Math.max(0, S.ust - y0 + 6); w.akis.forEach((r, k) => r.setVisible(v && !!ak && h > 4).setPosition(M.x + 6 + (k === 2 ? -3 : 0), y0).setSize([17, 12, 4][k], h)); if (v && ak && Math.random() < dt * 50) p.at('kabarcik9', M.x + 6 + (Math.random() - 0.5) * 60, S.ust + 4, { vx: (Math.random() - 0.5) * 160, vy: -30 - Math.random() * 60, ag: 160, omur: 0.6, olcek: 0.4 + Math.random() * 0.5, derinlik: 12.8 }); });
    // Musluk şapka hayal eder: ne istediğini yazısız söyler
    this.dusler.forEach((g, i) => { const w = N.musluklar[i], M = w.m, v = gor(M.x, 60) && Math.abs(m.x - M.x) < 520 && N.sapkaMusluk !== i && (M.gelgit ? N.tutuk <= 0 : !w.acik), k = g.getData('k') ?? 0, y = k + ((v ? 1 : 0) - k) * (1 - Math.exp(-dt * 9)); g.setData('k', y).setVisible(y > 0.03).setPosition(M.x + 8, this.musluklar[i].g.y - 6 + 2.5 * Math.sin(t * 2.6 + i)).setScale(PX * 0.94 * y).setAngle(3 * Math.sin(t * 1.9 + i)); });
    // Nefes kaynakları
    this.kaynaklar.forEach((w, i) => { const k = N.s.kaynaklar[i], v = gor(k.x, 60); w.t += dt; const a = w.t % 2.6 < 1.5; w.g.setVisible(v).setFrame(`${k.tur}${a ? 1 : 0}`).setScale(PX * 0.95, PX * 0.95 * (1 + 0.05 * Math.sin(w.t * (a ? 24 : 2.4)))); if (v && Math.random() < dt * (k.tasir ? 46 : a ? 26 : 9)) p.at('kabarcik9', k.x + (Math.random() - 0.5) * (k.tasir ? 54 : 34), k.y - 34, { vx: (Math.random() - 0.5) * 20, vy: -(k.y - k.ust) * (k.tasir ? 1.5 : 0.8), omur: k.tasir ? 0.7 : 1.15, olcek: 0.45 + Math.random() * 0.8, derinlik: 8.3 }); });
    this.balonlar.forEach((g, i) => { const q = N.balonlar[i], v = gor(q.x, 60), sis = q.sis > 0; g.setVisible(v).setFrame(sis ? 'balon1' : 'balon0').setPosition(q.x, q.y + 2 * Math.sin(t * 5 + i)).setFlipX(q.yon < 0).setScale(PX * (sis ? 0.9 + 0.12 * Math.exp((q.sis - 1.1) * 6) * Math.sin(q.sis * 40) : 0.92)).setAngle(4 * Math.sin(t * 2.6 + i)); });
    // Ambarda fener balığı önden yüzüp yolu aydınlatır
    { const v = m.x > 4300 && m.x < 6100, hx = sinirla(m.x + 250, 4760, 5610), i = N.s.iplik.findIndex(([x]) => x > hx), a = N.s.iplik[Math.max(0, i - 1)], b = N.s.iplik[Math.max(0, i)], hy = ara(a[1], b[1], sinirla((hx - a[0]) / Math.max(1, b[0] - a[0]), 0, 1)) - 44 - 90 * sinirla(1 - Math.abs(this.fenerX - m.x) / 130, 0, 1); if (!v || !this.fenerX) { this.fenerX = hx; this.fenerY = hy; } this.fenerX += (hx - this.fenerX) * (1 - Math.exp(-dt * 2.4)); this.fenerY += (hy - this.fenerY) * (1 - Math.exp(-dt * 2)); this.fener.setVisible(v).setPosition(this.fenerX, this.fenerY + 5 * Math.sin(t * 2.2)).setFlipX(this.fenerX > m.x + 260).setAngle(4 * Math.sin(t * 3)); }
    for (const b of this.balik) { b.x += b.v * b.k * dt; const ic = b.g.depth > -10, v = gor(b.x, 30) && (ic || b.x < 1500 || (b.x > 2990 && b.x < 4680) || (kx > 10300 && ky < -420)); if (ic && (b.x < 4720 || b.x > 5880)) b.k *= -1; else if (!ic) { if (b.x > kx + en + 200) b.x -= en + 380; if (b.x < kx - 200) b.x += en + 380; } b.g.setVisible(v).setPosition(b.x, b.y + 9 * Math.sin(t * 1.4 + b.faz)).setFlipX(b.k < 0).setAngle(6 * Math.sin(t * 7 + b.faz)); }
    this.pistonlar.forEach((w) => w.g.setVisible(gor(w.x, 60)).setPosition(w.x, 250 + 90 * Math.sin(t * 1.5 + w.faz))); this.carklar.forEach((g, i) => g.setVisible(gor(g.x, 180)).setAngle(g.angle + (i % 2 ? -26 : 34) * dt));
    this.selCiz(t, dt); this.kabarciklar(t, dt); this.uzakCiz(t, dt);
    if (!this.son) { this.yoldas.panik = N.kaciyor; this.yoldas.ciz(t, dt); const P0 = this.yoldas.pasa, suda = !!N.su(this.yoldas.p.x, this.yoldas.p.y - 10); this.fanus.setVisible(suda && P0.visible).setPosition(P0.x + (P0.flipX ? 5 : -5), P0.y - 11).setAngle(P0.angle); }
    void s; void gorus;
  }
  /** Sel: köpükten parmaklar; koridoru tabandan tavana doldurur. */
  private tavan(x: number) { return x < 10760 ? -240 : -480; } private taban(x: number) { return x > 9500 && x < 9860 ? 330 : x > 11060 ? -170 : x > 10910 ? -100 : x > 10760 ? -30 : 40; }
  private selCiz(t: number, dt: number) {
    const N = this.d.derin!, S = N.sel, { p } = this; if (this.yutT > 0) this.yutT += dt; const yut = sinirla(this.yutT / 0.9, 0, 1), v = (S.hal === 'gelir' || S.hal === 'bekler' || (S.hal === 'bitti' && this.yutT > 0 && yut < 1)) && this.tipaT > 0.2;
    if (this.tipaT >= 0) { const once = this.tipaT; this.tipaT += dt; if (once < 0.02) calar.cal('at', 0.7, 0.5); const u = Math.min(1.2, this.tipaT); this.tipa.setPosition(7996 + 420 * u, 26 - 260 * u + 420 * u * u).setAngle(90 + 700 * u).setVisible(this.tipaT < 1.2); if (this.tipaT < 0.9 && S.hal !== 'yok') for (let i = 0; i < 2; i++) p.at('kabarcik9', 7994, 10 + Math.random() * 24, { vx: 220 + Math.random() * 260, vy: -90 + Math.random() * 60, ag: 500, omur: 0.6, olcek: 0.6 + Math.random() * 0.6, derinlik: 11.95 }); } else this.tipa.setVisible(true).setPosition(7996 + Math.sin(t * 21) * (Math.abs(this.d.m.x - 8100) < 260 ? 0.8 : 0), 26).setAngle(90);
    for (const g of [this.sel.alin, this.sel.govde, this.sel.koyu]) g.setVisible(v); this.kapaklar.forEach((g, i) => { const q = N.kapaklar[i], k = q.kapali && !q.patladi ? 1 : 0, u = q.patladi ? 0 : k, dayan = k && q.t > 0; g.setFrame(dayan ? 'kapak1' : 'kapak0').setAngle(0); const h = g.frame.realHeight, ac = u ? 0 : 0.93, y0 = -240 + (u ? 0 : -280 * 0.93); g.setCrop(0, h * ac, g.frame.realWidth, h * (1 - ac)).setPosition(q.k.x + (dayan ? 2.4 * Math.sin(t * 60) * Math.min(1, q.t) : 0), y0).setScale(PX * (dayan ? 1 + 0.16 * Math.min(1, q.t / q.k.tut) : 1), PX); if (dayan && Math.random() < dt * 40) p.at('ter9', q.k.x + 20, -200 + Math.random() * 220, { vx: 90 + Math.random() * 160, vy: -40, ag: 500, omur: 0.5, olcek: 0.7, derinlik: 12 }); if (q.patladi) g.setVisible(false); });
    if (!v) return; const uzan = S.hal === 'gelir' && S.v > 0 ? 44 * Math.max(0, Math.sin(t * 4.2)) ** 3 : 0, x = ara(S.x, 11330, yut * yut), X = x + 24 + uzan, ust = ara(this.tavan(x), -230, yut), alt = ara(this.taban(x), -190, yut), h = alt - ust + 4, en = 272 * (h / 290) * 0.9; this.sel.alin.setPosition(X + 4 * Math.sin(t * 9), ust - 12).setDisplaySize(en * (1 + 0.03 * Math.sin(t * 7)), h + 22); const g0 = N.s.selX - 30, sag = X - en * 0.93; this.sel.koyu.setPosition(Math.min(g0, sag), ust).setSize(Math.max(1, sag - g0), h); this.sel.govde.setVisible(false);
    if (Math.random() < dt * 40) p.at('kabarcik9', X - 20, ara(ust, alt, Math.random()), { vx: 60 + Math.random() * 120, vy: -50 + Math.random() * 60, ag: 200, omur: 0.6, olcek: 0.5 + Math.random() * 0.6, derinlik: 11.95 });
    this.surekli -= dt; if (this.surekli < 0 && S.hal === 'gelir') { this.surekli = 0.62; const uz = sinirla(1 - (this.d.m.x - S.x - 60) / 420, 0.15, 1); calar.cal('selKopurur', 0.9 + 0.2 * uz, uz); }
  }
  /** Mualla'nın başındaki hava kabarcığı nefesi gösterir: büyükken dolu, küçülüp titrerken boş. */
  private kabarciklar(t: number, dt: number) {
    const { d, p } = this, N = d.derin!, { m, s } = d, su = N.basi && !N.mesgul && d.durum === 'oyun', az = N.nefes < 0.34; this.nefesOlcek += (N.nefes - this.nefesOlcek) * (1 - Math.exp(-dt * 9)); const r = 0.22 + 0.23 * this.nefesOlcek, tit = az ? 0.06 * Math.sin(t * 38) : 0.012 * Math.sin(t * 5);
    this.kask.setVisible(su).setPosition(this.bas.x + (az ? Math.sin(t * 44) * 1.2 : 0), this.bas.y).setScale(PX * r * (1 + tit) * 1.5, PX * r * (1 - tit) * 1.5).setTint(az ? 0xffb9c2 : 0xffffff).setAlpha(az ? 0.7 + 0.3 * Math.sin(t * 16) : 0.92);
    this.kab -= dt; if (su && this.kab < 0) { this.kab = az ? 0.16 : 0.55; p.at('kabarcik9', this.bas.x + 8 * m.yon, this.bas.y - 8, { vx: (Math.random() - 0.5) * 24, vy: -70, omur: 0.9, olcek: 0.28 + Math.random() * 0.3, derinlik: 10.5 }); }
    const U = N.ucus, uv = !!U && !(U.m.dev && m.y > -372); this.balon.setVisible(uv); if (U) { const u = Math.min(1, U.t * 6), sal = 0.05 * Math.sin(U.t * 24); this.balon.setPosition(m.x, m.y - 30).setScale(PX * 0.98 * (0.5 + 0.5 * u) * (1 + sal), PX * 0.98 * (0.5 + 0.5 * u) * (1 - sal)).setAngle(U.t * 90); if (Math.random() < dt * 34) p.at('kabarcik9', m.x - m.vx * 0.05, m.y - 30 - m.vy * 0.05, { vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, omur: 0.6, olcek: 0.4 + Math.random() * 0.5, derinlik: 8.6 }); }
    const sv = this.sapkaYuzer; this.sapkaHava.setVisible(sv); if (sv) { this.sapkaHava.setPosition(s.x, s.y - 4 + 2 * Math.sin(t * 3)).setScale(PX * 0.42 * (1 + 0.05 * Math.sin(t * 6)), PX * 0.34); if (Math.random() < dt * 8) p.at('kabarcik9', s.x + (Math.random() - 0.5) * 30, s.y, { vy: -50, omur: 0.7, olcek: 0.35, derinlik: 7.8 }); }
    if (s.durum === 'ucuyor' && N.su(s.x, s.y) && Math.random() < dt * 40) p.at('kabarcik9', s.x, s.y - 6, { vx: -s.vx * 0.1, vy: -30, omur: 0.6, olcek: 0.4, derinlik: 7.8 });
    // Dev manika horladıkça bütün koridor titrer
    this.pirtT -= dt; if (this.pirtT < 0) { this.pirtT = 3.2; const D0 = N.manikalar.at(-1)!, u = Math.abs(m.x - D0.m.x); if (u < 1900 && D0.hal === 'uyur') calar.cal('horladi', 0.8, sinirla(1.1 - u / 1900, 0.1, 0.9)); else { const q = N.manikalar.find((w) => w.hal === 'uyur' && Math.abs(m.x - w.m.x) < 420 && Math.abs(m.y - w.m.y) < 330); if (q) calar.cal('horladi', 1.35, 0.35); } }
  }
  /** Güvertenin üstünde Eldiven görünür: deniz anası gibi yüzer, ipliği peşinden sürüklenir. */
  private uzakCiz(t: number, dt: number) {
    const { m } = this.d; if (this.uzakT < 0 && m.x > 3090 && m.x < 4300) this.uzakT = 0; if (this.uzakT >= 0) this.uzakT += dt; const q = this.uzakT, v = q >= 0 && q < 9; this.uzakEl.setVisible(v); this.uzakIp.clear(); if (!v) return;
    const u = q / 9, x = 3420 + 1180 * u, adim = Math.abs(Math.sin(q * 3.4)), y = -150 - 90 * Math.sin(Math.PI * Math.min(1, u * 1.2)) - 20 * adim + 900 * Math.max(0, u - 0.86); this.uzakEl.setPosition(x, y).setScale(0.44).setAngle(-8 + 7 * Math.sin(q * 3.4)); this.uzakEl.guncelle(dt, (i) => 0.24 + 0.34 * Math.sin(q * 6.8 - i * 0.9));
    const V = Phaser.Math.Vector2, ip = new Phaser.Curves.Spline([0, 1, 2, 3, 4].map((i) => new V(x - 34 - i * 54, y - 20 + i * 14 + 12 * Math.sin(t * 3 - i * 1.2)))).getPoints(24); for (const [w, c] of [[1.6, 0x17606f], [0.9, 0x7d4a60]]) { this.uzakIp.lineStyle(w, c, 1); this.uzakIp.strokePoints(ip); }
  }

  /**
   * Bitiş: kaptan köşkü. Eldiven duvardaki afişin önünde, hiç kıpırdamadan durur. Mualla afişi okur, şapkasından küçük sihirbazın fotoğrafını çıkarır: aynı gülüş.
   * Afişteki elin biri eldivenli, öteki çıplaktır; Eldiven o çıplak ele dokunur. Sonra duvarı dışarıdan bir kılıç deler, bir daha, bir daha. Eldiven Mualla'nın üstüne kapanır.
   */
  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum(sinirla((q - a) / (b - a), 0, 1)), yz = (m: string, x: number, y: number, boy: number, renk: string) => s.add.text(x, y, m, { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: `${boy}px`, color: renk, resolution: 6 }).setOrigin(0.5);
    if (!this.son) {
      Y.elle = true; Y.hanim.setVisible(false); Y.sirt.setVisible(false); this.fanus.setVisible(false); const afis = this.afis!; const k = [[12250, -1150, 180], [11690, -1310, 90], [11590, -1290, 41]] as const;
      this.son = { x0: d.m.x, afis, kiliclar: k.map(([x, y, a]) => ({ y: s.add.image(x, y, 'vapur', 'yirtik10').setScale(PX * 0.8).setDepth(-6).setVisible(false), k: s.add.image(x, y, 'vapur', 'kilic10').setOrigin(0, 0.5).setScale(PX * 1.15).setDepth(a === 90 ? 8.2 : 9.6).setAngle(a).setVisible(false) })) };
    }
    const S = this.son, m0 = d.m; m0.yon = 1; Y.pasa.setVisible(true);
    if (gecti(0.05)) calar.cal('fren', 1.3, 0.5); if (gecti(Z.okur)) calar.cal('afis10'); if (gecti(Z.cikarir)) { calar.cal('cik', 1.1, 0.7); } if (gecti(Z.benzer)) calar.cal('foto9'); if (gecti(Z.dokunur + 0.25)) calar.cal('harf', 0.75, 0.45);
    // Mualla
    const x = ara(S.x0, 11800, 1 - (1 - sinirla(q / Z.durur, 0, 1)) ** 2), irk = q > Z.kilic, mx = x - 26 * e(Z.kilic + 0.05, Z.kilic + 0.3) + 40 * e(Z.kilic2 + 0.05, Z.kilic2 + 0.4), zip = irk ? 30 * Math.sin(Math.PI * sinirla((q - Z.kilic) / 0.34, 0, 1)) + 24 * Math.sin(Math.PI * sinirla((q - Z.kilic2) / 0.32, 0, 1)) : 0;
    const poz: Poze = q < Z.durur * 0.72 ? ['sKos', (k) => KOS(k * 19, 0.9), 0.06] : q < Z.durur ? ['sFren', FREN, 0.06] : q > Z.kilic3 + 0.8 ? ['sMinnet', (k) => ({ ...DOKUN(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.3 }, bas: -16, govde: -5 }), 0.3] : irk ? ['sKorku', KORKU, 0.05] : q > Z.cikarir && q < Z.dokunur + 0.4 ? ['sTutar', (k) => ({ ...DOKUN(k), yuz: { ...YUZ.korku, ag: 0, sasi: q > Z.benzer ? 0.5 : 0.1 }, bas: -8 }), 0.2] : ['sBakar', (k) => ({ ...DUR(k), yuz: { ...YUZ.korku, ag: 0, sasi: q > Z.sarilir ? 0.12 : 0.35 }, bas: -13 }), 0.2];
    this.bak = q < Z.cikarir ? [0.75, -0.8] : q < Z.dokunur ? [0.85, -0.55] : irk ? (q > Z.kilic3 + 0.8 ? [-0.85, -0.75] : [q < Z.kilic2 ? 0.95 : -0.3, -0.5]) : [0.8, -0.75];
    // Fotoğraf: şapkadan çıkar, afişteki yüzün yanında durur
    if (q > Z.cikarir) { const F = (S.foto ??= s.add.container(0, 0, [s.add.image(0, 0, 'foto8').setDisplaySize(68, 62.8).setOrigin(0.5, 1).setPosition(0, 2).setCrop(0, 85, 9999, 9999), yz('7 yaşında', 0, -5.6, 6, '#3B2A1E')]).setDepth(9.4)), a = e(Z.cikarir, Z.cikarir + 0.55), b = e(Z.sarilir - 0.3, Z.sarilir + 0.2); F.setPosition(ara(ara(mx + 4, mx + 50, a), mx + 4, b), ara(ara(ZK - 66, ZK - 56, a) - 34 * Math.sin(Math.PI * a), ZK - 62, b)).setScale((0.2 + 0.86 * a) * (1 - 0.8 * b)).setAngle(-7 * a + 2 * Math.sin(t * 2)).setVisible(b < 0.98); }
    const pir = (px: number, py: number) => { for (let i = 0; i < 6; i++) p.at('yildiz', px, py, { vx: Math.cos(i * 1.05) * 50, vy: Math.sin(i * 1.05) * 50, omur: 0.55, olcek: 0.3, don: 160, derinlik: 12.4 }); }, el0 = { x: AX - 70 * AO, y: AY - 274 * AO }, yz0 = { x: AX, y: AY - 212 * AO }; if (gecti(Z.benzer)) pir(mx + 46, ZK - 112); if (gecti(Z.benzer + 0.45)) pir(yz0.x, yz0.y - 78); if (gecti(Z.dokunur + 0.25)) pir(el0.x, el0.y);
    // Eldiven: önce afişin başında donuk; sonra çıplak ele dokunur; sonunda afişe yaslanır
    const du = [AX + 186, AY - 40], dk = [el0.x + 118, el0.y + 44], sa = [AX + 26, AY - 84], T1 = e(Z.dokunur - 0.55, Z.dokunur + 0.2), T2 = e(Z.sarilir - 0.4, Z.sarilir + 0.35), kor = e(Z.korur, Z.korur + 0.28), sar = q > Z.sarilir + 0.3 && !irk ? 2.4 * Math.sin(t * 13) * Math.exp(-(q - Z.sarilir - 0.3) * 0.9) : 0, sic = irk ? 60 * Math.sin(Math.PI * sinirla((q - Z.kilic) / 0.42, 0, 1)) : 0;
    const ex = ara(ara(ara(du[0], dk[0], T1), sa[0], T2) + sar, mx - 88, kor) + (q > Z.kilic3 ? (1.1 + 7 * Math.exp(-(q - Z.kilic3) * 3)) * Math.sin(t * 27) : 0), aci3 = Math.max(0, q - Z.kilic3), vur = q > Z.kilic3 ? 22 * Math.exp(-aci3 * 3.2) * Math.cos(aci3 * 34) + 7 * e(Z.kilic3 + 0.5, Z.kilic3 + 1.1) : 0, ey = ara(ara(ara(du[1], dk[1], T1), sa[1], T2) - sic + 2 * Math.sin(t * 1.7), ZK - 30, kor) + vur, kapa: number | ((i: number) => number) = q > Z.kilic3 && q < Z.kilic3 + 0.75 ? (i) => 0.95 - 0.1 * Math.abs(Math.sin(t * 30 + i)) : kor > 0.3 ? (i) => (i === 0 ? 0.5 : 0.3 + 0.05 * i) + 0.03 * Math.sin(t * 24 + i) : irk ? -0.25 : T2 > 0.5 ? (i) => 0.34 + 0.09 * i + 0.04 * Math.sin(t * 2 - i) : T1 > 0.1 ? (i) => (i === 1 ? 0.04 : 0.8) : (i) => 0.5 + 0.06 * i + 0.02 * Math.sin(t * 1.4 - i);
    // Kılıçlar: astar dışarıdan delinir
    [Z.kilic, Z.kilic2, Z.kilic3].forEach((a, i) => { const K = S.kiliclar[i], [kx, ky2, ac] = [[12250, -1150, 180], [11690, -1310, 90], [11590, -1290, 41]][i], v = q > (i === 2 ? Z.korur - 0.35 : i ? a : a - 0.75), u = i === 0 && q < a ? 0.05 + 0.03 * Math.sin(q * 60) : i === 2 && q < a ? 0.16 : 1 - (1 - sinirla((q - a) / 0.09, 0, 1)) ** 2, tit = q < a ? 0 : 3 * Math.sin((q - a) * 70) * Math.exp(-(q - a) * 5), boy = [250, 190, 158][i]; K.y.setVisible(v).setPosition(kx, ky2).setScale(PX * (0.4 + 0.75 * u)); const w = K.k.frame.realWidth, cik = u * boy, tam = 238 * 1.15; K.k.setVisible(v).setAngle(ac + tit); const r = (ac * Math.PI) / 180; K.k.setCrop(w * (1 - Math.min(1, cik / tam)), 0, w, 999).setPosition(kx - Math.cos(r) * (tam - cik), ky2 - Math.sin(r) * (tam - cik)); if (gecti(a)) { if (i === 2) { for (let n = 0; n < 12; n++) p.at('kivilcim', 11706, -1190, { vx: -260 * Math.random(), vy: -200 + Math.random() * 260, ag: 500, omur: 0.6, don: 500, olcek: 0.9, derinlik: 12.5 }); calar.cal('kapakKapandi', 1.5, 0.9); } calar.cal('kilicGirdi', 1 - i * 0.06); s.cameras.main.shake(180, 0.008); for (let n = 0; n < 8; n++) p.at(n % 2 ? 'kivilcim' : 'kirik9', kx, ky2, { vx: Math.cos(r) * 180 + (Math.random() - 0.5) * 260, vy: Math.sin(r) * 180 - 60 + (Math.random() - 0.5) * 200, ag: 600, omur: 0.7, don: 400, olcek: 0.7, derinlik: 12 }); } });
    if (irk && Math.random() < dt * 26) p.at('ter9', 11600 + Math.random() * 700, -1330, { vy: 120, ag: 500, omur: 0.8, olcek: 0.8, derinlik: 12 }); if (gecti(Z.kilic - 0.75)) { calar.cal('kapakDayandi', 0.9, 0.8); s.cameras.main.shake(700, 0.0022); } if (gecti(Z.korur + 0.05)) calar.cal('elIndi', 0.8, 1); if (gecti(Z.perde - 0.3)) calar.cal('son10');
    // Paşa kapının yanında bekler
    { const P0 = Y.pasa, c = irk ? Math.sin(t * 30) : 0; P0.setPosition(11640, ZK - 18 - (irk ? 8 * Math.abs(Math.sin(t * 9)) : 0)).setFlipX(true).setAngle(0).setScale(PX * 0.6).setFrame(irk ? (c > 0 ? 'pasa2' : 'pasa3') : Math.sin(t * 2.1) > 0.4 ? 'pasa1' : 'pasa0'); }
    const foto = e(Z.cikarir + 0.1, Z.cikarir + 0.8) * (1 - e(Z.dokunur - 0.5, Z.dokunur)), yakin = e(Z.okur - 0.3, Z.okur + 0.7) * (1 - e(Z.cikarir - 0.2, Z.cikarir + 0.5)), el2 = e(Z.dokunur - 0.35, Z.dokunur + 0.25) * (1 - e(Z.sarilir - 0.3, Z.sarilir + 0.35)), gen = e(Z.kilic, Z.kilic + 0.25), gor = ara(ara(ara(ara(ara(430, 372, e(0, 1.2)), 330, yakin), 250, foto), 306, el2), 452, gen);
    return { m: { x: mx, y: ZK - zip, vy: 0 }, poz, ex, ey, kapa, el: true, aci: ara(-6 * (1 - T1) + 4 * T2, 0, kor), z: kor > 0.2 ? 11 : 8.6, olcek: 0.9, perde: Z.perde, kam: { x: ara(ara(ara(ara(11880, AX - 12, yakin), 11880, foto), AX - 52, el2), 11860, gen), gorus: gor, ky: ara(ZK - ara(ara(0.8, 0.965, yakin), 0.96, foto) * gor, ZK - 0.9 * gor, el2) } };
  }
  private afis?: Phaser.GameObjects.Container;
  /** Kaptan köşkünün duvarındaki son afiş, bölüm boyunca oradadır. */
  /** İpucu künyesinin ucu nereye değecek? */
  ipucuYeri(metin: string, x: number): { x: number; y: number } | undefined {
    if (metin === 'musluğa at') { const k = this.d.b.derin!.musluklar[x < 5000 ? 0 : 1]; return { x: k.x, y: k.y - 34 }; }
    if (metin === 'şapkayı at') return { x: 1965, y: 236 };
    if (metin === 'ağdan at') return x < 8000 ? { x: 5800, y: 250 } : { x: x < 9000 ? 8460 : 10320, y: -64 };
    return undefined;
  }
  afisKur() { const { s } = this, yz = (m: string, y: number, boy: number, renk: string) => s.add.text(0, y, m, { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: `${boy}px`, color: renk, resolution: 4 }).setOrigin(0.5); this.afis = s.add.container(AX, AY, [s.add.rectangle(3, 4, 300, 420, 0x05060f, 0.35).setOrigin(0.5, 1), s.add.image(0, 0, 'afisSon10').setDisplaySize(300, 420).setOrigin(0.5, 1), yz('SON NUMARA', -379, 34, '#FBF3DC'), yz('BU GECE', -51, 20, '#CB3A4E'), yz('KENDİMİ YOK EDECEĞİM', -26, 20, '#151D38')]).setScale(AO).setDepth(-10); this.sabit.push({ g: this.afis, x: AX - 120, en: 240 }); }
}
void GORUS;
