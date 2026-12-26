import * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import type { Dunya, Olay } from '../oyun/dunya';
import type { Engel8 } from '../oyun/tren';
import { TREN } from '../oyun/olcu';
import { calar, GORUS, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
const { cati: C, taban: T, aralik: A } = TREN, RAY = 577, RENKLER = ['k', 'l', 'y'] as const;
const karis = (a: number, b: number, u: number) => { const k = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u) << s; return k(16) | k(8) | k(0); };
/** Bitişte zamanın dönüm noktaları (saniye). */
const Z = { firla: 1, cember: 1.5, cozul: 2.9, uzan: 3.3, vazgec: 4.1, akar: 4.5, konar: 5.1, vurur: 5.6, durur: 6.8, bakar: 8, irkil: 8.5, perde: 10.2 };

/** 8. bölüm: hızla giden tramvay. Vagonlar yerinde durur; yol, şehir ve engeller akar. Kurallara dokunmaz. */
export class TrenCizim {
  private aksam: Resim; private gunes: Resim; private gunesB: Resim; private agiz: Resim;
  private sehir: [Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite];
  private evler: Phaser.GameObjects.TileSprite;
  private kemer: [Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite];
  private uclar: [Resim, Resim]; private parapet: Phaser.GameObjects.TileSprite; private spot: Resim;
  private bulutlar: { g: Resim; x: number; y: number; k: number }[] = [];
  private direkler: Resim[] = [];
  /** Vagona bağlı her resim: kopunca onunla geride kalır. */
  private parcalar: { g: Resim | Phaser.GameObjects.Text; n: number; x: number; y: number; en: number }[] = [];
  private tekerler: { g: Resim; n: number; x: number }[] = [];
  /** Çatıdaki kol: sapı itilir, pirinç mil çengeli açar. */
  private kollar8: { sap: Resim; mil: Resim; cengel: Resim; n: number; u: number; tik: number; yari: number }[];
  private vagonOn: Resim; private resimX: number;
  private durak: (Resim | Phaser.GameObjects.Text)[];
  /** Öndeki vagonun yüzü. */
  private yuz: Resim;
  private kapilar: { ust: Resim; ayak: Resim; ic: Resim; kedi: Resim }[] = []; private barlar: { kol: Resim; direk: Resim }[] = []; private kollar: Resim[] = [];
  private tabela: Phaser.GameObjects.Container; private catal: Resim;
  /** Sıradaki aralığın üstünde "aralığa in" oku. */
  private inOk: Phaser.GameObjects.Container;
  inYeri?: number;
  private tunelG: [Phaser.GameObjects.TileSprite, Phaser.GameObjects.Rectangle, Resim, Resim]; private tunelLamba: Resim[]; private tunelIsik: Resim[];
  /** Tünelin yerdeki başlangıcı (yola göre); girince gece olur. */
  private tunelYer?: number; private gece = 0;
  private yoldas: Yoldaslar;
  private kol = new Map<object, number>(); private catalYer?: number;
  /** Makasın ve kopuk yolun göründüğü an kamera biraz aşağı bakar. */
  get yoldaBir() { const m = this.d.m; if (this.rayUcu !== undefined) return true; return this.catalYer !== undefined || this.d.tren!.engeller.some((k) => k.tur === 'makas' && k.x - m.x < 560) || (this.rayUcu !== undefined); }
  private hizT = 0; private tik = 0;
  /** Kopan rayın yerdeki ucu. */
  private rayUcu?: number;
  /** Bitişte akan yol ve son durak. */
  private son?: { x: number; yol: number; ek: number; ek1: number; ekS: number; istasyon: number; f: number; g: (Resim | Phaser.GameObjects.Text)[]; pano: Resim; cember: [Resim, Resim]; el: number };
  bak: [number, number] = [0.6, -0.4];
  /** Eldiven alçak eve çarpınca bir an ezilir. */
  yassi = 0;

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const S = d.b.tren!, im = (ad: string, z: number, doku = 'tren') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), sabitle = <G extends Resim | Phaser.GameObjects.Text>(g: G, n: number, x: number, y: number, en: number) => { this.parcalar.push({ g, n, x, y, en }); g.setPosition(x, y); return g; };
    const kat = (ad: string, z: number, k = 0.5) => s.add.tileSprite(0, 0, 10, 10, ad).setOrigin(0, 1).setScrollFactor(0).setDepth(z).setTileScale(k), yazi = (t: string, boy: number, renk = '#151D38') => s.add.text(0, 0, t, { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: `${boy}px`, color: renk, resolution: 3 }).setOrigin(0.5);
    this.aksam = s.add.image(0, 0, 'gokAksam8').setOrigin(0, 0).setScrollFactor(0).setDepth(-29.6).setAlpha(0); this.gunes = im('gunes', -29.5).setScrollFactor(0); this.gunesB = im('gunesB', -29.49).setScrollFactor(0); this.agiz = im('agiz8', -29.4).setScrollFactor(0);
    this.sehir = [kat('sehir8b', -29), kat('sehir8a', -28.5), kat('sehir8i', -28.4)]; this.evler = kat('evler8', -26); this.kemer = [kat('kemer8', -3, 1 / 3).setOrigin(0, 0), kat('kemer8', -3, 1 / 3).setOrigin(0, 0)]; this.parapet = kat('parapet8', 3.4, 1 / 3).setOrigin(0, 0); this.spot = s.add.image(0, 0, 'dekor', 'isik').setOrigin(0.5, 1).setDepth(8.2).setVisible(false); this.uclar = [im('kopuk', -2.9).setOrigin(0, 20 / 236), im('kopuk', -2.9).setOrigin(1, 20 / 236).setFlipX(true)];
    for (let i = 0; i < 14; i++) { const k = 0.16 + ((i * 7) % 10) * 0.03, g = im('bulutD1', -28 + k); g.setScale(PX * (0.8 + k * 3)).setAlpha(0.5 + k); this.bulutlar.push({ g, x: i * 270 + ((i * 97) % 120), y: 10 + ((i * 137) % 210), k }); }
    for (let i = 0; i < 16; i++) this.hizlar.push({ g: im('hiz8', i % 4 ? -24 : 10.8, 'dekor'), x: -999, y: 0, v: 0 });
    for (let i = 0; i < 6; i++) this.direkler.push(im('telgraf', -25).setOrigin(0.5, 1));
    // Vagonlar
    S.vagonlar.forEach((v, n) => {
      const renk = RENKLER[n % 3];
      if (v.tur === 'yolcu') sabitle(im(`yolcu${v.en}${v.en === 640 ? 'k' : v.en === 460 ? (n % 2 ? 'l' : 'k') : renk}`, 2).setOrigin(4 / (v.en + 8), 7 / 136), n, v.x, C, v.en);
      else if (v.tur === 'bas') sabitle(im('bas620', 2).setOrigin(4 / 666, 17 / 148), n, v.x, C, v.en + 50);
      else if (v.tur === 'tente') sabitle(im('tente440', 2).setOrigin(4 / 448, 7 / 128), n, v.x, C, v.en);
      else if (v.tur === 'yuk') { sabitle(im(`yuk${v.en}`, 2).setOrigin(4 / (v.en + 8), 52 / 96), n, v.x, T, v.en); for (const [ad, x, k, doku, oy] of n < 6 ? [['sandal', 60, 0.62, 'tren', 0.93], ['piyano', 318, 0.8, 'tren', 0.95]] as const : [['gramofon', 60, 0.85, 'dekor', 0.97], ['piyano', 300, 0.8, 'tren', 0.95], ['ayna', 520, 0.75, 'dekor', 0.97]] as const) sabitle(im(ad, 2.1, doku).setOrigin(0.5, oy).setScale(PX * k), n, v.x + x, T, 160); }
      const son = v.x + v.en;
      if (v.ara === 'sahanlik' && S.kancalar.includes(n + 1)) { sabitle(im('sahanA', 1.8).setOrigin(4 / 62, 66 / 94), n, son, T, A); sabitle(im('sahanB', 1.8).setOrigin(5 / 56, 66 / 94), n + 1, son + A / 2, T, A); }
      else if (v.ara === 'sahanlik') sabitle(im('sahan', 1.8).setOrigin(4 / 104, 66 / 94), n, son, T, A);
      else if (v.ara !== 'yok') { // boşluk: iki yanda kopmuş sahanlığın artıkları, altı karanlık
        const uzun = v.ara === 'uzun', w = uzun ? TREN.uzun : A; sabitle(im('ucurum', -0.4).setOrigin(0, 0).setDisplaySize(w + 6, 320), n, son - 3, C - 6, w); sabitle(im(uzun ? 'zincirU' : 'zincirK', 1.7).setOrigin(2 / (uzun ? 210 : 100), 0), n, son, C + 92, w);
        sabitle(im('kirik', 1.8).setOrigin(4 / 32, 66 / 94), n, son, T, A); sabitle(im('kirik', 1.8).setOrigin(28 / 32, 66 / 94).setFlipX(true), n + 1, son + w, T, A); this.bosluklar.push({ x: son, w, n }); }
      if (v.tur !== 'salon') for (const x of [52, 92, v.en - 92, v.en - 52]) this.tekerler.push({ g: im('teker', 2.2), n, x: v.x + x }); else for (const x of [70, 116, v.en - 116, v.en - 70]) this.tekerler.push({ g: im('teker', 1.9), n, x: v.x + x });
    });
    for (const y of d.yerler) if (y.tur === 'sandik') this.sandik(y, im, sabitle);
    this.kollar8 = S.kancalar.map((n) => { const x = d.tren!.kanca(n), X0 = S.vagonlar[n].x; sabitle(im('kolTaban', 4).setOrigin(38 / 76, 40 / 48), n, x, C + 1, 60); return { n, u: 0, tik: 9, yari: 0, sap: im('kolSap', 3.9).setOrigin(17 / 34, 76 / 82).setPosition(x, C - 11), mil: im('mil', 3.1).setOrigin(7 / 214, 9 / 70).setPosition(X0 - 6, C - 6), cengel: im('cengel', 3.2).setOrigin(73 / 88, 23 / 52).setPosition(X0 - 8, T - 28) }; });
    // Salon: iki ucu açık, içinde gramofon çalar
    const sn = S.vagonlar.findIndex((v) => v.tur === 'salon'), V = S.vagonlar[sn], buyuk = (ad: string, x: number, y: number, w: number, h: number, z: number) => sabitle(s.add.image(0, 0, ad).setOrigin(0, 0).setDisplaySize(w, h).setDepth(z), sn, V.x + x, y, w);
    buyuk('vagonIc', 0, T - 178, 1000, 178, 1); this.vagonOn = buyuk('vagonOn', 0, T - 178, 1000, 178, 12.2); buyuk('vagonCati', 90, T - 230, 820, 66, 12.3); buyuk('vagonAlt', -4, T - 4, 1008, 38, 1.8);
    for (const [x, f] of [[52, false], [948, true]] as const) sabitle(im('korkuluk8', 1.3).setOrigin(0.5, 66 / 72).setFlipX(f), sn, V.x + x, T, 100);
    for (const [x, f] of [[190, false], [330, true], [660, false], [820, true]] as const) sabitle(im('sira8', 1.4).setOrigin(0.5, 74 / 78).setFlipX(f), sn, V.x + x, T, 80); sabitle(im('gramofon', 1.4, 'dekor').setOrigin(0.5, 0.97).setScale(PX * 0.8), sn, V.x + 740, T, 90); sabitle(im('cay', 1.5, 'dekor').setScale(PX * 0.5), sn, V.x + 334, T - 44, 40);
    this.resimX = V.x + 500; sabitle(s.add.image(0, 0, 'foto8').setDisplaySize(112, 103.4).setDepth(1.5), sn, this.resimX, T - 126, 120); sabitle(yazi('Küçük sihirbaz, 7 yaşında', 6.5, '#3B2A1E').setDepth(1.55), sn, this.resimX, T - 85.6, 120);
    // Kalkış durağı
    { const V0 = S.vagonlar[0], y = yazi('SON DURAK', 17).setDepth(2.4), w = y.width + 30, kutu = (k: number, h: number, r: number, z: number) => this.parcalar.push({ g: s.add.rectangle(0, 0, k, h, r).setDepth(z) as unknown as Resim, n: 0, x: V0.x + 180, y: C + 77, en: w }); kutu(w + 5, 31, 0x151d38, 2.3); kutu(w, 26, 0xf4b52f, 2.35); sabitle(y, 0, V0.x + 180, C + 78.5, w); }
    this.yuz = im('yuz0', 2.15).setOrigin(2 / 124, 4 / 90);
    this.durak = [im('durak', -2).setOrigin(0.5, 1).setScale(PX * 1.12), yazi('TÜNEL', 21).setDepth(-1.9)];
    // Kopuk ray levhası
    this.tabela = s.add.container(0, 0, [s.add.rectangle(0, 60, 7, 260, 0x4a3b42).setOrigin(0.5, 0), s.add.rectangle(0, 40, 150, 48, 0x151d38), s.add.rectangle(0, 40, 144, 42, 0xfbf3dc), s.add.rectangle(0, 40, 136, 34).setStrokeStyle(2.4, 0xd8394f), yazi('RAY KOPUK', 20, '#B52B3E').setPosition(0, 41.5)]).setDepth(0.6).setVisible(false);
    this.catal = im('catal', 2.6).setOrigin(0, 16 / 160).setVisible(false);
    { const y = yazi('aralığa in', 17), w = y.width + 26; this.inOk = s.add.container(0, 0, [s.add.rectangle(0, 0, w + 5, 33, 0x151d38), s.add.rectangle(0, 0, w, 28, 0xf4b52f), y.setPosition(0, 1.5), im('yukariOk', 0, 'dekor').setAngle(180).setPosition(0, 36).setScale(PX * 1.2)]).setDepth(13.5).setVisible(false); }
    this.tunelG = [kat('tunel8', -23).setOrigin(0, 0), s.add.rectangle(0, 0, 10, 10, 0x100a20, 0.3).setOrigin(0, 0).setDepth(12.6), s.add.image(0, 0, 'tunelAgiz').setDepth(1.6).setOrigin(0.3, 1).setScale(0.56), s.add.image(0, 0, 'tunelAgiz').setDepth(1.6).setOrigin(0.7, 1).setScale(0.56).setFlipX(true)]; this.tunelLamba = [0, 1, 2, 3].map(() => im('tunelLamba', -22.8).setOrigin(0.5, 0)); this.tunelIsik = [0, 1, 2, 3].map(() => s.add.image(0, 0, 'dekor', 'isik').setOrigin(0.5, 0).setDepth(12.7).setAlpha(0.3));
    const k = S.kancalar.map((n) => d.tren!.kanca(n)), bx = S.vagonlar.at(-1)!.x; this.gece = d.m.x > V.x + 400 ? 1 : 0;
    this.yoldas = new Yoldaslar(s, d, p, [{ x: V.x + 610, y: T, yuz: 'gul' }, { x: bx + 505, y: C, git: k[0] - 560 }],
      [{ x: 420, y: C }, ...S.vagonlar.flatMap((v, n) => (n && v.tur === 'yolcu' ? [{ x: v.x + v.en - 70, y: C, is: n % 3 ? 'kon' as const : 'bak' as const }] : v.tur === 'salon' ? [{ x: v.x + 190, y: T - 38 }] : v.tur === 'bas' ? [{ x: bx + 560, y: C }] : []))]);
  }
  private sandik(y: Yer, im: (ad: string, z: number, doku?: string) => Resim, sabitle: (g: Resim, n: number, x: number, y: number, en: number) => Resim) { for (let q = y.y; q < T - 10; q += 48) sabitle(im(`sandik_${y.en}`, 3, 'dekor').setOrigin(4 / (y.en + 8), 4 / 56), y.vagon!, y.x, q, y.en); }

  /** Salonda mı, çocuk resminin önünde mi? */
  get salonda() { const T_ = this.d.tren!, n = T_.vagonda(this.d.m.x); return T_.s.vagonlar[n].tur === 'salon' && this.d.m.y > C + 20; }
  /** Mualla evin içinde ya da altına sinerken evin arkasında kalır. */
  /** Girerken ve çıkarken direğin önünden geçer: içeri gerçekten atlamış görünür. */
  get evOnunde() { const { m, tren } = this.d, E = tren!.ev; if (!E) return false; const u = m.x - E.k.x + TREN.kapi / 2; return u < 14 || u > TREN.kapi - 8; }
  get evArdinda() { const { m, tren } = this.d; return !!tren!.ev || (m.y < C + 42 && m.y > TREN.kapiUst + 30 && tren!.engeller.some((k) => k.tur === 'kapi' && Math.abs(k.x - m.x) < TREN.kapi / 2 + 16)); }
  private bosluklar: { x: number; w: number; n: number }[] = [];
  get resimde() { return this.salonda && Math.abs(this.d.m.x - this.resimX) < 130 ? this.resimX : undefined; }
  /** Vagonla birlikte geride kalan nesnelerin kayması. */
  kayma(x: number) { const R = this.d.tren!; let n = 0; R.s.vagonlar.forEach((v, i) => { if (x >= v.x) n = i; }); return R.kay[n] + (this.son && n < R.s.vagonlar.length - 1 ? this.son.ek : 0); }

  olay(o: Olay) {
    const { d, p } = this, { m, e } = d, R = d.tren!;
    if (o === 'evdenCikti') { const k = R.engeller.find((q) => q.tur === 'kapi' && q.oldu && Math.abs(q.x - m.x) < 160); this.terlikBas = k; }
    if (o === 'terlik') { this.terlikDus = 0; for (const q of [-1, 0, 1]) p.at('yildiz', m.x - 4, m.y - 66, { vx: q * 95, vy: -90, ag: 260, omur: 0.6, don: 300, olcek: 0.6, derinlik: 13 }); }
    if (o === 'sapkaDondu' && R.goturdu) { p.duman(e.x, C - 14, 9, 0.8); for (const q of [-1, 0, 1]) p.at('yildiz', e.x + q * 12, C - 24, { vx: q * 70, vy: -130, ag: 240, omur: 0.6, don: 240, olcek: 0.5, derinlik: 12 }); }
    if (o === 'kolTutuk') { const k = this.kollar8.find((q) => Math.abs(d.tren!.kanca(q.n) - m.x) < 40); if (k) k.tik = 0; }
    if (o === 'eveGirdi' || o === 'evdenCikti') { const x = o === 'eveGirdi' ? m.x + 16 : m.x; for (let i = 0; i < 9; i++) p.at(i % 3 ? 'yaprak8' : 'toz', x, 356 + Math.random() * 40, { vx: (o === 'eveGirdi' ? -60 : 40) + (Math.random() - 0.5) * 220, vy: -70 - Math.random() * 110, ag: 330, omur: 0.8, don: 260, olcek: 0.8, derinlik: 11 }); this.kediT = 0; }
    if (o === 'kancaAldi') { const x = R.s.vagonlar[R.kopuk].x - A / 2; for (let i = 0; i < 12; i++) p.at('kivilcim', x, C + 90, { vx: (Math.random() - 0.5) * 320, vy: -90 - Math.random() * 170, ag: 520, omur: 0.6, don: 400, olcek: 0.8 }); this.yoldas.sevindir(); this.yoldas.paso.irkil(); }
    if (o === 'sokuldu') for (let i = 0; i < 6; i++) p.at('kivilcim', e.x + (Math.random() - 0.5) * 80, C + 40, { vx: -120 + Math.random() * 160, vy: -60 - Math.random() * 120, ag: 480, omur: 0.5, don: 300, olcek: 0.6 });
    if (o === 'tokat') this.yassi = 0.2;
    if (o === 'makasDondu') { const k = R.engeller.find((q) => q.tur === 'makas' && q.oldu); if (k) p.konfeti(k.x, 380, 12, 1); this.yoldas.sevindir(); }
    if (o === 'rayBitti') { this.rayUcu = R.s.vagonlar.at(-1)!.x + 666 + 850 + R.yol; calar.cal('fren'); calar.cal('can', 1.1); }
    if (o === 'dogdu') { this.yoldas.basaAl(); this.rayUcu = undefined; this.tunelYer = undefined; this.catalYer = undefined; this.gece = m.x > this.resimX - 100 ? 1 : 0; }
  }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d, p } = this, { m, e } = d, R = d.tren!, S = R.s, yol = R.yol + (this.son?.ek ?? 0), v = this.son ? this.hizT : R.v, bx = S.vagonlar.at(-1)!.x;
    // Vakit: gün batarken kalkar, tünelden geceye çıkar
    const gu = sinirla(m.x / this.resimX, 0, 1) * 0.3, g = Math.max(gu, this.gece); this.aksam.setAlpha(g).setVisible(g > 0.004).setPosition(-14, -14).setDisplaySize(sabitEn * oran + 28, GORUS * oran + 28);
    const gy = 96 + 90 * (gu / 0.3) - ky * 0.04, uy = sinirla((gu - 0.15) / 0.08, 0, 1); for (const [q, a] of [[this.gunes, 1 - uy], [this.gunesB, uy]] as const) q.setAlpha(a * (1 - this.gece)).setPosition(sabitEn * 0.27 * oran, gy * oran).setScale(PX * 0.7 * oran * (1 + 0.015 * Math.sin(t * 2))).setAngle(Math.sin(t * 0.3) * 5); this.agiz.setAlpha(0.3 + 0.7 * this.gece).setPosition(sabitEn * 0.72 * oran, (54 - ky * 0.05) * oran).setScale(PX * (0.7 + 0.1 * this.gece) * oran * (1 + 0.03 * Math.sin(t * 1.4)));
    const on = karis(0xd99a86, 0x5a5596, this.gece), arka = karis(0xf3b98e, 0x7d6cb0, this.gece); this.sehir.forEach((q, i) => { const k = i ? 0.1 : 0.05; q.setScale(oran).setSize(sabitEn + 2, i ? 200 : 160).setPosition(-oran, (GORUS + 4 - (i ? 0 : 30) - ky * 0.06) * oran).setTint(i === 2 ? 0xffffff : i ? on : arka).setAlpha(i === 2 ? 0.3 + 0.7 * this.gece : 1); q.tilePositionX = (kx + yol) * k * 2; q.tilePositionY = 1; });
    for (const q of this.bulutlar) { const cev = 14 * 270, x = ((((q.x - (kx + yol) * q.k + t * 4) % cev) + cev) % cev) - 380; q.g.setVisible(x < en + 220).setPosition(kx + x, ky + q.y * (gorus / GORUS)).setTint(karis(0xffc79a, 0x8d7cc0, this.gece)); }
    // Evler ve telgraf direkleri yolun hızını gösterir
    this.vadi += ((this.rayUcu !== undefined && (!this.son || this.sonT < Z.vurur) ? 1 : 0) - this.vadi) * (1 - Math.exp(-dt * 2.2)); this.evler.setSize(en + 2, 230).setPosition(-1, RAY + 26 + 150 * this.vadi - ky).setTint(karis(0xffd9c0, 0x8a80c4, this.gece)); this.evler.tilePositionX = (kx + yol) * 0.8 * 2; this.evler.tilePositionY = 1;
    this.direkler.forEach((q, i) => { const ar = 340, x = ((((i * ar - (kx + yol)) % (6 * ar)) + 6 * ar) % (6 * ar)) - 200; q.setPosition(kx + x, RAY + 20 + 170 * this.vadi).setAlpha(1 - sinirla(this.vadi * 1.6, 0, 1)).setTint(karis(0xe8c0b0, 0x8f86c8, this.gece)); });
    // Kemerli yol; bitişte ortası kopuktur
    const ray = this.rayUcu === undefined ? undefined : this.rayUcu - yol, bosluk = 1700, zem = this.son?.el ?? 0; const kes = ray === undefined ? en + 4 : sinirla(ray - kx, 0, en + 4), dev = ray === undefined ? en + 4 : sinirla(ray + bosluk - kx, 0, en + 4); void zem;
    [[0, kes], [dev, en + 4 - dev]].forEach(([x, w], i) => { const k = this.kemer[i]; k.setVisible(w > 1); if (w > 1) { k.setPosition(x - 1, RAY - ky).setSize(w, 240).setTint(karis(0xffffff, 0xa79fd6, this.gece)); k.tilePositionX = (kx + x - 1 + yol) * 3; } }); this.uclar[0].setVisible(ray !== undefined).setPosition((ray ?? 0) - 1, RAY); this.uclar[1].setVisible(ray !== undefined).setPosition((ray ?? 0) + bosluk + 1, RAY); for (const u of this.uclar) u.setTint(karis(0xffffff, 0xa79fd6, this.gece));
    { const y0 = RAY + 26, uc = ray === undefined ? undefined : ray - 20; const w = uc === undefined ? en + 4 : sinirla(uc - kx, 0, en + 4); this.kork = sinirla(this.kork + (this.catalYer !== undefined || R.engeller.some((k) => k.tur === 'makas' && k.x - m.x < 620) ? -dt : dt) * 3, 0, 1); this.parapet.setVisible(w > 2 && this.kork > 0.01).setPosition(-1, y0 + 60 * (1 - this.kork) - ky).setSize(Math.max(1, w), 84).setTint(karis(0xffffff, 0x9d95d0, this.gece)); this.parapet.tilePositionX = (kx + yol) * 1.9 * 3; }
    // Vagonlar hafifçe sallanır, kopanlar geride kalır
    const ucus = this.son ? this.zipla : 0, sal = (n: number) => Math.sin((yol + n * 137) * 0.045) * 1.1 * Math.min(1, Math.abs(v) / 120) - ucus * Math.max(0, 1 - Math.abs(bx + 400 - S.vagonlar[n].x) / 2400);
    const sonN = S.vagonlar.length - 1, ekKay = (n: number) => R.kay[n] + (this.son && n < sonN ? this.son.ek : 0);
    for (const q of this.parcalar) { const x = q.x - ekKay(q.n), gor = x + q.en > kx - 140 && x - q.en < kx + en + 60; q.g.setVisible(gor); if (gor) q.g.setPosition(x, q.y + sal(q.n)).setAngle(this.son && q.n === S.vagonlar.length - 1 ? this.egim : 0); }
    for (const q of this.tekerler) { const x = q.x - ekKay(q.n), gor = x > kx - 20 && x < kx + en + 20; q.g.setVisible(gor).setPosition(x, RAY - 13 + sal(q.n) * (this.son ? 1 : 0.6) + (this.son && q.n === S.vagonlar.length - 1 ? (x - bx) * Math.sin((this.egim * Math.PI) / 180) : 0)); if (gor) q.g.angle += ((v - (R.kay[q.n] ? Math.min(v, 170) : 0)) * dt * 180) / (13 * Math.PI); }
    // Kol itilir, mil çekilir, çengel halkadan kurtulup havaya kalkar.
    this.kollar8.forEach((q, i) => { const b = R.basildi[i], x0 = S.vagonlar[q.n].x, dk = ekKay(q.n), ks = R.kanca(q.n) - dk, g = ks > kx - 320 && x0 - dk < kx + en + 60; q.u = b ? q.u + dt : 0; q.tik += dt; const y = sal(q.n), u = b ? 1 - 0.6 * Math.exp(-q.u * 15) : (q.yari += ((R.kurulu === i ? 0.4 : 0) - q.yari) * (1 - Math.exp(-dt * 18))), tit = !b && R.kurulu === i ? Math.sin(t * 46) * 1.6 : 0 + (q.tik < 0.4 ? Math.sin(q.tik * 70) * 5 * (1 - q.tik / 0.4) : 0);
      q.sap.setVisible(g).setPosition(ks, C - 11 + y).setAngle(-30 + 66 * u + tit); q.mil.setVisible(g).setPosition(x0 - 6 - dk + 11 * u + tit * 0.3, C - 6 + y); q.cengel.setVisible(g).setPosition(x0 - 8 - dk, T - 28 + y).setAngle(b ? 84 * (1 - Math.exp(-q.u * 11) * Math.cos(q.u * 19)) : tit * 0.4); });
    for (const q of this.bosluklar) { const x = q.x - ekKay(q.n); if (x > kx - 40 && x < kx + en && Math.random() < dt * 2.2) p.at('duman1', x + Math.random() * q.w, T + 26, { vx: -Math.abs(v) * 0.5, vy: 70, ag: 260, omur: 0.5, olcek: 0.16, derinlik: 1.6 }); }

    { const V = S.vagonlar[S.vagonlar.findIndex((q) => q.tur === 'salon')], ic = m.x > V.x - 420 && m.x < V.x + V.en + 60; this.vagonOn.setAlpha(sinirla(this.vagonOn.alpha + (ic ? -1 : 1) * dt * 3.4, 0.001, 1)); }
    this.durak[0].setPosition(250 - yol, 536).setVisible(yol < 900); this.durak[1].setPosition(250 - yol, 536 - 88 * 1.12).setVisible(yol < 900);
    this.engelCiz(t, dt, kx, ky, en); this.tunelCiz(kx, ky, en, gorus, yol);
    // Hız çizgileri, tekerlek kıvılcımları
    if (Math.abs(v) > 60 && Math.random() < dt * (v / 6)) { const h = this.hizlar.find((q) => q.x < -120); if (h) { h.x = en + 60; h.y = 20 + Math.random() * gorus * 0.6; h.v = 700 + v * 2.4 + Math.random() * 300; h.g.setScale(PX * (0.7 + Math.random() * 1.1), PX).setAlpha(0.3 + Math.random() * 0.35); } }
    for (const h of this.hizlar) { h.x -= h.v * dt * sinirla(Math.abs(v) / 200, 0.1, 1.4); h.g.setVisible(h.x > -120 && Math.abs(v) > 50 && !(this.salonda && h.g.depth > 0)).setPosition(kx + h.x, ky + h.y); }
    { const a = this.son ? (this.egim * Math.PI) / 180 : 0, y = C + sal(sonN), dx = 527, dy = 25, h = R.evre === 'bosluk' && !this.son ? 1 : this.yuzH; this.yuz.setFrame(`yuz${h}`).setAngle(this.son ? this.egim : 0).setPosition(bx + dx * Math.cos(a) - dy * Math.sin(a) + (h === 1 ? Math.sin(t * 50) * 0.8 : 0), y + dx * Math.sin(a) + dy * Math.cos(a)); }
    if ((R.evre === 'fren' || R.evre === 'bosluk' && !this.son || (this.son && this.frenVar)) && Math.random() < dt * 60) p.at('kivilcim', kx + Math.random() * en, RAY - 2, { vx: 120 + Math.random() * 260, vy: -40 - Math.random() * 110, ag: 420, omur: 0.45, don: 400, olcek: 0.7, derinlik: 2.4 });
    if (!this.son) { const y2 = Math.floor(this.yelT); this.yelT += (dt / 1.5) * sinirla(Math.abs(v) / 200, 0, 1.3); if (R.evre === 'bosluk' && Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) calar.cal('can', 1.12, 0.8); if (Math.floor(this.yelT) !== y2) calar.cal('yel', 0.8 + v / 900, sinirla(Math.abs(v) / 240, 0, 1.3)); const vur = Math.floor((calar.muzikSuresi ?? 0) / (e.durum === 'kovala' || e.durum === 'oyalanir' ? 0.648 : 0.8) + 0.02); if (vur !== this.tik) { this.tik = vur; if (v > 30) calar.cal('tikir', 0.94 + 0.1 * (vur % 2), this.salonda ? 0.7 : e.durum === 'yok' ? 1.15 : 0.62); } // rayın sesi müziğin temposunda vurur: ayrı bir ritim değil, orkestranın davulu
      this.yoldas.ciz(t, dt); this.pasaDalar(t, dt); } this.yassi = Math.max(0, this.yassi - dt); void e;
  }
  /** Terlik: atıldığı ev, düşmeye başladığından beri geçen süre. */
  private terlik?: Resim; private terlikBas?: Engel8; private terlikDus = 9; private terlikYer = { x: 0, y: 0 };
  private terlikCiz(dt: number) {
    const R = this.d.tren!, m = this.d.m, g = (this.terlik ??= this.s.add.image(0, 0, 'tren', 'terlik8').setScale(PX)), k = this.terlikBas; this.terlikDus += dt;
    if (R.terlikT > 0 && k) { const u = 1 - R.terlikT / TREN.terlik, x0 = k.x + 70, y0 = 352, x = ara(x0, m.x - 6, u), y = ara(y0, m.y - 66, u) - 34 * Math.sin(Math.PI * u); this.terlikYer = { x, y }; g.setVisible(u > 0.06).setDepth(11).setPosition(x, y).setAngle(u * 620).setAlpha(1); }
    else if (this.terlikDus < 0.8) { const q = this.terlikDus; g.setVisible(true).setDepth(11).setPosition(this.terlikYer.x - 70 * q, this.terlikYer.y - 90 * q + 420 * q * q).setAngle(620 + q * 380).setAlpha(1 - sinirla((q - 0.55) / 0.25, 0, 1)); } else g.setVisible(false);
  }
  /** Kedinin ürktüğünden beri geçen süre. */
  private kediT = 9;
  private yuzH = 0;
  /** Paşa alçak evi görünce önden aralığa dalar: nereye saklanılacağını o gösterir. */
  private dal = 0; private dalX = 0;
  private pasaDalar(t: number, dt: number) {
    const { d } = this, R = d.tren!, n = R.vagonda(d.m.x), v = R.s.vagonlar[n], gx = R.vagonX(n) + v.en + 72, ev = v.ara === 'sahanlik' && v.tur !== 'salon' && R.engeller.some((k) => k.tur === 'kapi' && k.x > gx - 175 && k.x - gx < 600);
    if (ev) this.dalX = gx; const once = this.dal; this.dal += ((ev ? 1 : 0) - this.dal) * (1 - Math.exp(-dt * 7)); if (once < 0.3 && this.dal >= 0.3 && ev) calar.cal('pasaUrktu', 1, 0.8); if (this.dal < 0.02) return;
    const P = this.yoldas.pasa, u = this.dal; P.setPosition(ara(P.x, this.dalX, u), ara(P.y, T - 17, u) - 46 * Math.sin(Math.PI * u)).setFlipX(true); if (u < 0.94) P.setFrame(Math.sin(t * 34) > 0 ? 'pasa2' : 'pasa3'); else P.setFrame('pasa0').setScale(Math.abs(P.scaleX), PX * 0.6 * 0.86);
  }
  private yelT = 0; private kork = 1;
  private zipla = 0; private frenVar = false;
  /** Bitişte öndeki vagonun burnu önce düşer, sonra kalkar. */
  private egim = 0;
  /** Uçurumda evler aşağıda kalır. */
  private vadi = 0; private sonT = 0;
  private hizlar: { g: Resim; x: number; y: number; v: number }[] = [];

  private engelCiz(t: number, dt: number, kx: number, ky: number, en: number) {
    const R = this.d.tren!, im = (ad: string, z: number) => this.s.add.image(0, 0, 'tren', ad).setScale(PX).setDepth(z), L = R.engeller, K = L.filter((k) => k.tur === 'kapi'), B = L.filter((k) => k.tur === 'bariyer'), M = L.filter((k) => k.tur === 'makas'), tint = karis(0xffffff, 0xb9b0e2, this.gece); void ky;
    while (this.kapilar.length < K.length) this.kapilar.push({ ust: im('evUst', 5), ic: im('evIc', 4.6), kedi: im('kedi0', 5.1), ayak: this.s.add.image(0, 0, 'evArka8').setDisplaySize(300, 432).setDepth(0.4) }); while (this.barlar.length < B.length) this.barlar.push({ kol: im('barKol', 10.6), direk: im('barDirek', 0.6) }); while (this.kollar.length < M.length) this.kollar.push(im('makas0', 0.7));
    this.terlikCiz(dt); this.kediT += dt; this.kapilar.forEach((q, i) => { const k = K[i], g = !!k && k.x > kx - 170 && k.x < kx + en + 170; for (const w of [q.ust, q.ayak, q.ic, q.kedi]) w.setVisible(g); if (!g) return; const u = k.oldu || k.tokat > 0 ? (this.kol.get(k) ?? 0) + dt : 0, a = u > 0 ? 2.6 * Math.sin(u * 34) * Math.exp(-u * 5) : 0; this.kol.set(k, u); q.ust.setOrigin(0.5, 260 / 264).setPosition(k.x, TREN.kapiAlt).setTint(tint).setAngle(a); q.ic.setOrigin(0.5, 260 / 264).setPosition(k.x, TREN.kapiAlt).setAngle(a);
      { const urk = (k.oldu || k.tokat > 0) && this.kediT < 1.1, z = urk ? 26 * Math.sin(Math.PI * sinirla(this.kediT / 0.42, 0, 1)) : 0; q.kedi.setFrame(urk ? 'kedi1' : 'kedi0').setOrigin(0.5, urk ? 43 / 48 : 36 / 40).setPosition(k.x + 47, TREN.kapiAlt - 88 - z).setTint(tint).setAngle(0); } q.ayak.setOrigin(0.5, 430 / 432).setPosition(k.x + 14, RAY + 4).setTint(karis(0xd8a89c, 0x7d74b4, this.gece)); if (k.tokat > 0 && k.tokat < 0.5) this.yassi = 0.2; });
    const SL = R.s.vagonlar.find((v) => v.tur === 'salon')!; // salonun içinden bariyer geçmez
    this.barlar.forEach((q, i) => { const k = B[i], g = !!k && k.x > kx - 60 && k.x < kx + en + 60 && !(k.x > SL.x - 20 && k.x < SL.x + SL.en + 20); q.kol.setVisible(g); q.direk.setVisible(g); if (!g) return; const u = (this.kol.get(k) ?? 0) + (k.oldu ? dt * 4 : 0); this.kol.set(k, u); q.direk.setOrigin(0.5, 0).setPosition(k.x + 27, 384).setTint(tint); if (k.kirik) { q.kol.setOrigin(0.5, 30 / 44).setPosition(k.x + 60 * u, 413 - 130 * u + 60 * u * u).setAngle(u * 210); return; } q.kol.setOrigin(0.5, 30 / 44).setPosition(k.x - 16 * Math.min(1, u), 413 - 24 * Math.sin(Math.min(Math.PI, u))).setAngle(k.oldu ? -40 * Math.exp(-u * 0.7) * Math.cos(u * 6) : Math.sin(t * 5) * 1.5); if (!k.oldu && Math.sin(t * 14) > 0.4) q.kol.setTint(0xffffff); });
    { const x = (this.catalYer ?? 1e7) - R.yol; if (x < kx - 700) this.catalYer = undefined; this.catal.setVisible(x < kx + en + 40 && x > kx - 560).setPosition(x, RAY).setTint(tint); if (this.catal.visible && Math.random() < dt * 9) this.p.at('duman1', x + 470 + Math.random() * 20, RAY + 80, { vx: -R.v * 0.9, vy: 60, ag: 260, omur: 0.6, olcek: 0.3, derinlik: 2.7 }); }
    { const x = this.inYeri; this.inOk.setVisible(x !== undefined); if (x !== undefined) this.inOk.setPosition(x, C - 78 + 7 * Math.sin(t * 8)); }
    let kop = false; if (this.rayUcu !== undefined && !this.son) { kop = true; const x = this.rayUcu - R.yol - 190; this.tabela.setVisible(x < kx + en + 100).setPosition(x, 250); } this.kollar.forEach((q, i) => { const k = M[i], g = !!k && k.x > kx - 60 && k.x < kx + en + 60; q.setVisible(g); if (k && !kop) { kop = true; this.tabela.setVisible(k.x - 250 > kx - 100 && k.x - 250 < kx + en + 100).setPosition(k.x - 250, 250); } if (k?.oldu && !this.catalYer && k.x > this.d.m.x - 60) this.catalYer = k.x + 60 + R.yol; if (!g) return; const u = Math.min(1, (this.kol.get(k) ?? 0) + (k.oldu ? dt * 5 : 0)); this.kol.set(k, u); q.setFrame(u > 0.5 ? 'makas1' : 'makas0').setOrigin(48 / 96, 88 / 306).setPosition(k.x, 384).setAngle(k.oldu ? 7 * Math.sin(u * Math.PI) : 0); }); if (!kop) this.tabela.setVisible(false);
  }

  /** Mola vagonunda tünele girilir; içinden geceye çıkılır. */
  private tunelCiz(kx: number, ky: number, en: number, gorus: number, yol: number) {
    const { d } = this, S = d.tren!.s; if (this.tunelYer === undefined && d.m.x > S.tunel && d.m.x < S.tunel + 500 && !this.gece) { this.tunelYer = kx + en + 60 + yol; calar.cal('tunel'); }
    const [duvar, golge, a, b] = this.tunelG, uzun = 1500, x0 = this.tunelYer === undefined ? 1e6 : this.tunelYer - yol, x1 = x0 + uzun, sol = Math.max(kx - 2, x0), sag = Math.min(kx + en + 2, x1), var_ = sag > sol; for (const g of [duvar, golge]) g.setVisible(var_);
    if (var_) { duvar.setPosition(sol - kx, -2).setSize(sag - sol, gorus + 4); duvar.tilePositionX = (sol + yol) * 2; duvar.tilePositionY = ky * 2; golge.setPosition(sol, ky - 2).setSize(sag - sol, gorus + 4); if (x0 < kx && x1 > kx + en) this.gece = 1; }
    a.setVisible(x0 > kx - 120 && x0 < kx + en + 120).setPosition(x0, ky + gorus + 20); b.setVisible(x1 > kx - 120 && x1 < kx + en + 120).setPosition(x1, ky + gorus + 20);
    this.tunelLamba.forEach((g, i) => { const x = x0 + 190 + i * 370, v = var_ && x > kx - 40 && x < kx + en + 40; g.setVisible(v).setPosition(x, ky + 10); this.tunelIsik[i].setVisible(v).setPosition(x, ky + 34).setDisplaySize(260, gorus - 40); });
  }

  /**
   * Bitiş: ray biter, tramvayın burnu boşluğa düşer; Eldiven arkasına yapışmış çekiyordur. Mualla zıplar, zaman durur, tramvay onunla birlikte havada kalır.
   * Altın bir çember tramvayın üstünden boydan boya geçer: ip yoktur. Çember Eldiven'in parmaklarını da çözer; o öbür yakada kalır.
   * Zaman yeniden akar, tramvay son durağa varır. Ekip sevinir, sonra panodaki sıradaki numarayı görür.
   */
  bitis(gercek: number, gercekOnce: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, R = d.tren!, V = R.s.vagonlar.at(-1)!, burun = V.x + 666;
    if (!this.son) {
      this.rayUcu ??= burun + 850 + R.yol; const ek1 = Math.max(120, this.rayUcu - (V.x - 26) - R.yol), ekS = this.rayUcu + 1700 - (d.m.x - 420) - R.yol, im = (ad: string, z: number) => s.add.image(0, 0, 'tren', ad).setScale(PX).setDepth(z), yz = s.add.text(0, 0, 'SON DURAK', { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: '19px', color: '#151D38', resolution: 3 }).setOrigin(0.5).setDepth(1.1);
      this.son = { x: d.m.x, yol: R.yol, ek: 0, ek1, ekS, f: sinirla(ek1 / 760, 0.95, 1.5), istasyon: V.x + V.en + 70, g: [im('sonDurak', 1).setOrigin(0, 332 / 360), yz], pano: im('pano8', 1.3).setOrigin(0.5, 206 / 210), cember: [im('cemberA', 1).setVisible(false), im('cemberB', 12).setVisible(false)], el: 0 }; this.gece = 1; calar.muzik(null); calar.cal('dusecek'); calar.cal('zipla');
    }
    // İlk saniye, rayın ucuna kalan yola göre uzar; sonrası hep aynı sürer.
    const S = this.son, cevir = (x: number) => (x < S.f ? x / S.f : x - S.f + 1), q = cevir(gercek), once = cevir(gercekOnce), gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum(sinirla((q - a) / (b - a), 0, 1));
    this.sonT = q; const yavas = 34, eski = S.ek; S.ek = q < Z.firla ? S.ek1 * (0.26 * q + 0.74 * yum(q)) : q < Z.akar ? S.ek1 + yavas * (q - Z.firla) : ara(S.ek1 + yavas * (Z.akar - Z.firla), S.ekS, 1 - (1 - sinirla((q - Z.akar) / (Z.durur - Z.akar), 0, 1)) ** 2.4); this.hizT = dt > 0 ? (S.ek - eski) / dt : 0;
    const dogrul = e(1.15, 1.9), don = e(Z.akar, Z.vurur), parla = q > 0.95 && q < Z.akar, dusk = q > 0.12 && q < 1.2;
    this.egim = q < Z.firla ? 9.5 * yum(q) : ara(9.5, -2.4, dogrul) * (1 - don); this.zipla = q < Z.firla ? -9 * yum(q) : ara(-9, 30 + 3.5 * Math.sin((q - 1) * 2.4), dogrul) * (1 - don) + 22 * Math.sin(Math.PI * don) + (q > Z.vurur ? 10 * Math.abs(Math.sin((q - Z.vurur) * 9)) * Math.exp(-(q - Z.vurur) * 4.5) : 0); this.frenVar = q > Z.vurur && q < Z.durur - 0.2;
    this.yuzH = q < 1.8 || q > Z.irkil ? 1 : 2;
    const cy = C - this.zipla * 0.9, egri = (x: number) => (x - V.x) * Math.sin((this.egim * Math.PI) / 180);
    if (gecti(0.12)) calar.cal('hanimKorku', 1.05, 0.9); if (gecti(Z.firla)) { calar.cal('asili'); p.konfeti(S.x, C - 190, 16, 1.2); } if (gecti(Z.konar)) { calar.cal('indi'); for (const k of [-1, 1]) p.toz(S.x + k * 8, C, k); }
    { const u = e(0.9, 1.25) * (1 - e(Z.akar - 0.2, Z.akar + 0.3)); this.spot.setVisible(u > 0.01).setAlpha(0.85 * u).setPosition(V.x + 330, C + 150).setDisplaySize(760, 700); }
    // Çember burundan girer, arkadan çıkar; geçtiği yer ışıldar
    { const c = sinirla((q - Z.cember) / (Z.cozul - Z.cember), 0, 1), x = ara(burun + 90, V.x - 8, 0.35 * c + 0.65 * yum(c)), u = e(Z.cember - 0.25, Z.cember) * (1 - e(Z.cozul + 0.05, Z.cozul + 0.3)), bx = 1 + 0.5 * e(Z.cozul, Z.cozul + 0.3); for (const g of S.cember) g.setVisible(u > 0.02).setAlpha(u).setPosition(x, C - 34 - this.zipla * 0.9 + egri(x) * 0.5).setScale(PX * 1.3 * bx).setAngle(4 * Math.sin(q * 3)); if (gecti(Z.cember - 0.25)) calar.cal('sahne', 1, 0.9); if (c > 0 && c < 1) { if (Math.random() < dt * 40) p.at('yildiz', x + (Math.random() - 0.5) * 50, C - 200 + Math.random() * 330, { vx: 30, vy: -10, omur: 0.8, olcek: 0.5, don: 160, derinlik: 12.1 }); if (Math.floor(c * 8) !== Math.floor(sinirla((once - Z.cember) / (Z.cozul - Z.cember), 0, 1) * 8)) calar.cal('susam', 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][Math.floor(c * 8)] / 12), 0.9); } }
    if (parla && Math.random() < dt * 22) p.at('yildiz', V.x + Math.random() * 666, cy + 118 + egri(V.x + 330), { vy: 26, omur: 0.9, olcek: 0.42, don: 90, derinlik: 1.4 });
    if (q > 1.02 && q < Z.cozul && dt > 0) for (const k of [-1, 1]) if (Math.random() < dt * 34) { const hx = S.x + k * 34, hy = cy - 118 - 50, tx = V.x + Math.random() * 640, om = 0.7; p.at('kivilcim', hx, hy, { vx: (tx - hx) / om, vy: (cy + egri(tx) - hy) / om, omur: om, olcek: 0.7, don: 300, derinlik: 8.5 }); }
    if (gecti(1.05)) { p.konfeti(S.x, C - 170, 10, 0.8); calar.cal('yildizGirdi', 1.1); }
    if (gecti(Z.cozul)) { calar.cal('irkildi'); calar.cal('carpti', 0.8, 1.2); calar.cal('alkis', 1, 1.2); s.cameras.main.shake(240, 0.01); p.konfeti(V.x, C - 40, 14, 1.2); for (const k of [-1, 0, 1]) p.at('yildiz', V.x + k * 22, cy - 40, { vx: -120 + k * 70, vy: -90, ag: 260, omur: 0.8, don: 260, olcek: 0.8, derinlik: 12.2 }); Y.paso.irkil(); }
    if (gecti(Z.uzan + 0.35)) calar.cal('hamle', 1, 0.8); for (const a of [Z.cozul + 0.5, Z.vazgec + 0.3]) if (gecti(a)) { calar.cal('elIndi', 0.75, 1.2); s.cameras.main.shake(140, 0.005); for (const k of [-1, 0, 1]) p.toz(this.rayUcu! - R.yol - S.ek - 80 + k * 30, RAY, k || 1); } if (gecti(Z.akar)) calar.cal('sahne', 0.8, 0.8);
    if (gecti(Z.vurur)) { calar.cal('kondu'); calar.cal('fren', 0.9); s.cameras.main.shake(320, 0.011); for (let i = 0; i < 14; i++) p.at('kivilcim', S.x - 300 + i * 60, RAY, { vx: (Math.random() - 0.5) * 300, vy: -120 - Math.random() * 160, ag: 520, omur: 0.6, don: 400, olcek: 0.9 }); } if (gecti(Z.durur - 0.1)) { calar.cal('can'); calar.cal('kancaAldi', 0.94, 0.8); calar.cal('alkis', 1.04, 1); p.konfeti(S.x + 60, C - 150, 22, 1.5); } if (gecti(Z.durur + 0.35)) calar.cal('can', 1.12); if (gecti(Z.durur + 0.6)) calar.cal('hanimGul'); if (gecti(Z.irkil)) { calar.cal('hanimKorku'); Y.paso.irkil(); } if (gecti(Z.perde - 0.1)) calar.cal('bitis');
    // Son durak ve ışıklı pano
    const ix = S.istasyon + (S.ekS - S.ek), px8 = ix + 66; S.g[0].setPosition(ix, RAY); S.g[1].setPosition(ix + 262, RAY - 332 + 164); { const b = q > Z.bakar ? Math.exp(-(q - Z.bakar) * 3) * Math.abs(Math.sin((q - Z.bakar) * 9)) : 0; S.pano.setPosition(px8, RAY).setScale(PX * 1.12 * (1 + 0.1 * b)).setTint(q > Z.bakar - 0.1 ? 0xffffff : 0x565078); /* ışıkları ancak şimdi yanar */ } if (gecti(Z.bakar)) calar.cal('yildizGirdi', 0.9);
    // Mualla: düşen çatıdan yükselir, havada asılı kalır, zaman akınca çatıya iner; durakta sevinçten zıplar
    const cik = 1 - (1 - sinirla(q / 0.8, 0, 1)) ** 3, in_ = sinirla((q - Z.akar - 0.15) / (Z.konar - Z.akar - 0.15), 0, 1) ** 2, sevin = q > Z.durur + 0.1 && q < Z.bakar - 0.25 ? Math.abs(Math.sin((q - Z.durur - 0.1) * 5.2)) : 0, y = q > Z.konar ? cy - 34 * sevin : cy - (118 * cik + 7 * Math.sin(q * 2.2)) * (1 - in_), havada = q < Z.konar || sevin > 0.02;
    // Eldiven: arkaya yapışık, parmakları çözülür, bir daha uzanır, yetişemez, kendi yakasında kalakalır
    const uc = this.rayUcu! - R.yol - S.ek, sek = sinirla((q - Z.cozul) / 0.5, 0, 1), uz = e(Z.uzan, Z.uzan + 0.45) * (1 - e(Z.vazgec - 0.1, Z.vazgec + 0.2)), dus = e(Z.vazgec, Z.vazgec + 0.35), titre = q > 1 && q < Z.cozul ? Math.sin(t * 46) * 2.6 : uz > 0.9 ? Math.sin(t * 30) * 3 : 0;
    const ex = sek < 0.001 ? V.x + 12 + titre : ara(ara(V.x + 12, uc - 70, sek) + 128 * uz + titre, uc - 90, dus), ey = ara(ara(cy + 6, RAY - 6, sek * sek) - 150 * Math.sin(Math.PI * sek) - 170 * uz, RAY - 6, dus);
    const kapa: number | ((i: number) => number) = q < Z.cozul - 0.35 ? 0.86 : q < Z.cozul ? (i) => (i / 5 < (q - Z.cozul + 0.35) / 0.35 ? 0.1 : 0.86) : uz > 0.75 && q > Z.uzan + 0.45 ? 0.95 : dus > 0.5 || (sek >= 1 && uz < 0.05) ? (i) => 0.34 + 0.12 * Math.sin(t * 5 - i) : sek > 0 && sek < 1 ? -0.2 : 0.04;
    // Yoldaşlar: önce düşecek gibi olur, sonra şaşıp güler; durakta zıplar, panoyu görünce irkilir
    const kork = q > Z.irkil, kan = Math.sin(t * 24), sag = S.x < V.x + 425, hx = sag ? V.x + 505 : S.x - 86, px = sag ? V.x + 560 : S.x - 146, hop = 20 * (sevin ? Math.abs(Math.sin((q - Z.durur) * 5.2 + 0.9)) : 0); Y.sirt.setVisible(false); Y.hanim.setVisible(true).setFrame(kork || dusk ? 'hanim_panik' : 'hanim_gul').setPosition(hx + (dusk ? 10 * Math.sin(q * 9) : 0), cy + egri(hx) - (parla && !dusk ? 10 + 4 * Math.sin(t * 3) : 0) - hop).setAngle(kork || dusk ? Math.sin(t * 40) * 1.6 : 0).setScale(PX * 0.6 * (sag && q < Z.vurur ? -1 : 1), PX * 0.6); Y.pasa.setVisible(true).setFrame(parla || kork || dusk || sevin ? (kan > 0 ? 'pasa2' : 'pasa3') : 'pasa0').setFlipX(!(sag && q < Z.vurur)).setPosition(px, cy + egri(px) - 19 - (parla ? 34 + 6 * Math.sin(t * 4) : 0) - hop * 1.6).setAngle(0);
    this.bak = q < 0.95 ? [0.6, 0.7] : q < Z.cozul ? [sinirla(1 - 2 * (q - Z.cember) / (Z.cozul - Z.cember), -1, 1), -0.2] : q < Z.akar ? [-0.95, 0.2] : q < Z.bakar ? [0.8, -0.3] : [0.95, 0.25]; d.m.yon = 1;
    const yak = e(0.1, 1), saga = e(Z.vurur - 0.3, Z.durur), yakin = e(Z.bakar - 0.35, Z.bakar + 0.5), gorus = ara(ara(ara(600, 500, yak), 490, don), 340, yakin), kamx = ara(ara(ara(V.x + 418, V.x + 262, yak) - 170 * e(Z.cozul - 0.5, Z.cozul + 0.25), Math.min(V.x + 690, S.x + 420), saga), ara(S.x, px8, 0.6) - 30, yakin);
    return { m: havada ? { x: S.x, y, vy: q < 0.4 ? -200 : in_ > 0 && in_ < 1 ? 180 : 0 } : undefined, sapka: q > 0.25 && q < Z.akar + 0.2 ? { x: S.x + 44 * e(0.25, 0.8), y: y - 74 - 26 * e(0.25, 0.8) + 5 * Math.sin(q * 2.7), a: 16 * Math.sin(q * 1.9) } : undefined, an: q < Z.konar ? (parla ? 10 : q < 0.95 ? 9.5 : 0) : sevin ? 10 : kork ? 1 : q > Z.vurur + 0.2 && q < Z.durur ? 8 : 5, perde: Z.perde + S.f - 1,
      ex, ey, el: uc > -1e4 && q < Z.vurur, kapa, aci: ara(-34, -10, sek) - 58 * Math.sin(Math.PI * sek) - 44 * uz + (dus > 0.9 ? 3 * Math.sin(t * 3) : 0), z: q < Z.cozul ? 11 : 8.4, olcek: 1,
      kam: { x: kamx, gorus, ky: ara(ara(C - ara(0.52, 0.55, yak) * gorus, C - 0.58 * gorus, don), C - 0.5 * gorus, yakin) } };
  }
}
