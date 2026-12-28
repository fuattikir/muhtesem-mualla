import * as Phaser from 'phaser';
import type { Dunya, Olay } from '../oyun/dunya';
import { sarkacYeri } from '../oyun/isik';
import { ISIK as K } from '../oyun/olcu';
import type { Poz } from '../cizim/mualla';
import { DUR, DOKUN, KORKU, KOS, SELAM, SEVIN, SINSI, YUZ } from '../cizim/pozlar';
import { Karanlik } from './karanlik';
import { bolgeRengi, calar, karis, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image; type Doseme = Phaser.GameObjects.TileSprite; type Poze = [string, (t: number) => Poz, number]; type Isikli = [number, number, number, number];
const RENK = { koyu: 0x151d38, altin: 0xedb648, sut: 0xfbf7ec, gece: 0x6f7cc6 };
/** Bölgenin renkleri: [x, gökyüzü, uzaktaki kayıplar, yakın yığın, karanlık]. */
const RENKLER: number[][] = [[-1e9, 0x6a74e0, 0x7f8cf0, 0x39409a, 0x11153f], [1500, 0x9c5fd0, 0xb884e6, 0x573492, 0x1f1040], [4300, 0x35a3a6, 0x62c8c0, 0x1d6470, 0x08262f], [6500, 0xcc5f86, 0xea93b0, 0x7a3058, 0x2c1029], [7560, 0x4a80e4, 0x74a6f0, 0x24459a, 0x0b1740], [10300, 0x7a54c4, 0xac8ee6, 0x3c2a78, 0x130c30]];
const renkte = (x: number, i: number) => bolgeRengi(RENKLER, x, i, 620);
/** Eşyaların çizim ölçüleri: temel en, çerçeve eni ve boyu, sol üst köşenin yeri. */
const ESYA: Record<string, [number, number, number, number, number]> = { koltuk: [58, 84, 104, 13, 60], davul: [104, 124, 100, 10, 8], valiz: [110, 124, 84, 7, 6], kuvet: [126, 142, 104, 8, 26], avize: [130, 146, 276, 8, 204], kitap: [124, 138, 90, 7, 16], kanepe: [130, 164, 114, 17, 46] };
interface Esya { renk: Resim | Doseme; hayalet: Resim | Doseme; kenar?: Doseme; b: number; cok: number }
const BOY = 0.76; // sihirbazın büyüklüğü
/** Bitişin dönüm noktaları (saniye). T: oyuncunun dokunuşunu bekleyen anlar. */
const Z = { yurur: 0.3, uzatir: 1.5, T: [2.1, 3.6, 5.6], giyer: 7.4, dev: 8.7, degdi: 10.2, avuc: 11, bin: 12, kalkar: 12.8, perde: 13.9 }, DUR_NOK = [...Z.T, Z.bin];

/** 12. bölüm: şapkanın dibi. Her yer karanlık, ışık şapkada; değdiği yer renklenir. Kurallara dokunmaz. */
export class DipCizim {
  private sabit: { g: { setVisible(v: boolean): unknown }; x: number; en: number }[] = []; private uzak: Doseme[]; private karanlik: Karanlik; private esyalar: Esya[]; private ay: Resim; private parilti: Resim; private huzme: Resim; private yildiz: Resim;
  private ampuller: { x: number; y: number; g: Resim; isik: Resim; yandi: boolean }[] = []; private nobet: { g: Resim; z: Phaser.GameObjects.Text[]; dur: Phaser.GameObjects.Text }[]; private aski: Resim[]; private sarkac: { g: Resim; ip: Phaser.GameObjects.Graphics }[];
  private pervane: { g: Resim; x: number; y: number }[]; private perT = 9; private pasaK: Resim; private tasvir: Record<string, Resim>; private golgeU = 0; private afisler: Resim[]; private yoldas: Yoldaslar;
  private sb: Resim; private sandik: Resim; private hanimH: Resim; private pasaH: Resim; private buyuk: Resim; private buyukIp: Phaser.GameObjects.Graphics; private avuc: Resim; private kol: Resim; private esya3: Record<string, Resim>;
  /** Işık geri gelince tribünü dolduran eşyalar: hepsi birer birer renklenip seyirci olur. */
  private seyirci: { g: Resim; x: number; y: number; k: number; an: number; geldi: boolean }[] = []; private tribun: Doseme[] = []; private sevinc = 9; private pus!: Phaser.GameObjects.Rectangle; private nur!: Resim[];
  private acilis = 0; private acilisT = 0; /** Karanlık ne kadar yoğun (0-1): her şey kaybolunca artar. */ private koyuluk = 0; private guc = 0.74; bak: [number, number] = [0.8, 0]; private sinsi = 0; private ittiT = 9;

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const N = d.isik!, D = N.s.dip, im = (ad: string, z: number, at = 'dip') => s.add.image(0, 0, at, ad).setScale(PX).setDepth(z), koy = <T extends { setVisible(v: boolean): unknown }>(g: T, x: number, en: number) => { this.sabit.push({ g, x, en }); return g; };
    const kat = (ad: string, x: number, y: number, w: number, h: number, z: number, k = PX) => koy(s.add.tileSprite(x, y, w, h, ad).setOrigin(0, 0).setDepth(z).setTileScale(k), x, w), cubuk = (x: number, y: number, w: number, h: number, r: number, z: number, a = 1) => koy(s.add.rectangle(x, y, w, h, r, a).setOrigin(0, 0).setDepth(z), x, w);
    this.uzak = (['kayip12A', 'kayip12B'] as const).map((ad, i) => s.add.tileSprite(0, 0, 10, i ? 240 : 250, ad).setOrigin(0, 0).setScrollFactor(0).setDepth(-27 + i).setTileScale(1 / 1.6));
    this.karanlik = new Karanlik(s, 6.2);
    // Sahne tahtaları, önlerinde söndürülmüş ampuller
    for (const y of d.b.yerler) {
      if (y.tur === 'zemin') {
        const sagVar = d.b.yerler.some((q) => q !== y && q.tur === 'zemin' && Math.abs(q.x - y.x - y.en) < 2 && q.y <= y.y), solVar = d.b.yerler.some((q) => q !== y && q.tur === 'zemin' && Math.abs(q.x + q.en - y.x) < 2 && q.y <= y.y); kat('tahta12', y.x, y.y + 12, y.en, 520, 2); for (let i = 0; i < 5; i++) cubuk(y.x, y.y + 90 + i * 60, y.en, 460, 0x0d1130, 2.02 + i * 0.01, 0.34); kat('kenar12', y.x, y.y, y.en, 29, 2.1);
        if (!solVar) cubuk(y.x, y.y, 2.6, 520, RENK.koyu, 2.15); if (!sagVar) cubuk(y.x + y.en - 2.6, y.y, 2.6, 520, RENK.koyu, 2.15);
        for (let x = y.x + 34; x < y.x + y.en - 12; x += 68) this.ampuller.push({ x, y: y.y + 25, g: koy(im('ampul0', 2.2).setPosition(x, y.y + 25), x - 10, 20), isik: s.add.image(x, y.y + 22, 'isikDip').setDepth(6.24).setScale(0.09).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0), yandi: false });
      } else if (y.tur === 'sandik') koy(im('sandik12', 3).setOrigin(8 / 108, 6 / 60).setPosition(y.x, y.y).setDisplaySize(108 * (y.en / 92), 60 * (y.boy / 44)), y.x, y.en);
      else if (y.tur === 'duvar' && y.en === 60) { kat('saten12', y.x, y.y, 400, 1300, 4.2, 1 / 2.4).setTint(0xb488b0); cubuk(y.x, y.y, 3, 1300, RENK.koyu, 4.3); }
    }
    for (const { x, y } of N.s.nobetciler) { kat('saten12', x - 84, y - 660, 168, 470, -1.2, 1 / 2.4).setTint(0x9a7ab8); koy(im('kemer', -1).setOrigin(0.5, 244 / 252).setPosition(x, y + 1), x - 102, 204); }
    this.esyalar = N.kayiplar.map(({ k }) => {
      if (k.ad === 'dip') return { renk: kat('saten12', k.x, k.y + 10, k.en + 0.5, 420, 2, 1 / 2.4), kenar: kat('kenar12', k.x, k.y, k.en + 0.5, 29, 2.1), hayalet: s.add.tileSprite(k.x, k.y, k.en, 29, 'kenar12').setOrigin(0, 0).setDepth(6.3).setTileScale(PX).setTint(0x7f8de0).setAlpha(0), b: 1, cok: 0 };
      const [en, w, h, x, y] = ESYA[k.ad], yap = (n: number, z: number) => im(`${k.ad}${n}`, z).setOrigin((x + en / 2) / w, y / h).setPosition(k.x + k.en / 2, k.y); return { renk: yap(1, 6.34), hayalet: yap(0, 6.3), b: k.en / en, cok: 0 };
    });
    // Işığın kendisi: şapkadan yayılan parıltı ve ağzından yükselen hüzme
    const isik = (z: number, a: number) => s.add.image(0, 0, 'isikDip').setDepth(z).setAlpha(a).setBlendMode(Phaser.BlendModes.ADD); this.ay = isik(8.9, 0).setTint(0x9db4ff).setScale(0.62, 0.72); this.parilti = isik(6.26, 0.3); this.huzme = isik(7.7, 0.5); this.yildiz = isik(6.22, 0.9).setScrollFactor(0);
    this.nobet = N.s.nobetciler.map(({ x, y }) => ({ g: im('nobet0', 6.6).setOrigin(0.5, 180 / 190).setPosition(x, y + 1), z: [0, 1, 2].map((i) => s.add.text(x, y - 150, 'z', { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: `${15 + i * 5}px`, color: '#CFE0FF', stroke: '#151D38', strokeThickness: 4, resolution: 3 }).setOrigin(0.5).setDepth(6.7)), dur: s.add.text(x, y - 178, 'Dur!', { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: '34px', color: '#FFF3CF', stroke: '#A31F3C', strokeThickness: 9, resolution: 3 }).setOrigin(0.5).setDepth(9.8).setVisible(false) }));
    this.aski = N.s.askilar.map((a) => (a.asili ? im('kanca', 6.45).setOrigin(24 / 56, 158 / 172).setPosition(a.x - 11, a.y - 4) : im('aski0', 6.45).setOrigin(0.5, 100 / 106).setPosition(a.x, a.y + 88)));
    this.sarkac = N.s.sarkaclar.map(() => ({ g: im('lamba12', 6.75).setOrigin(0.5, 0.11), ip: s.add.graphics().setDepth(6.74) })); this.pervane = [0, 1, 2].map((i) => ({ g: im(`pervane${i}0`, 10.4), x: 7560 + i * 30, y: 150 - i * 20 })); this.pasaK = s.add.image(0, 0, 'dekor', 'pasa2').setScale(PX * 0.6).setDepth(10.6).setVisible(false);
    // Gölge oyunu ve afişler
    const [a, b] = N.s.perde; koy(s.add.image((a + b) / 2, 300, 'perde12').setOrigin(0.5, 1).setScale((b - a) / 1280).setDepth(-6), a, b - a); this.tasvir = Object.fromEntries(['cocuk', 'sapkaT', 'tavsan', 'adam', 'kutu', 'tramvayT', 'seyirci', 'masaT', 'eldivenT', 'pufT'].map((ad) => [ad, im(`t_${ad}`, ad === 'seyirci' ? -5.2 : ad === 'masaT' ? -5.6 : -5.5).setOrigin(0.5, 1).setVisible(false)]));
    this.afisler = ([['ilan0', 1240, 150], ['ilan1', 2905, 92], ['ilan2', 4620, 160], ['resim12', 10620, 176]] as const).map(([ad, x, y]) => koy(im(ad, -5).setPosition(x, y).setOrigin(0.5, 0.04).setScale(PX * 1.08), x - 70, 140));
    // Dipte: sihirbaz, sandığı, büyük lamba, geri gelecekler
    this.sandik = im('sandik12', 3.2).setOrigin(0.5, 50 / 60).setPosition(D.sihirbaz, D.y + 1).setScale(PX * 0.8); this.sb = im('sb_otur0', 6.6).setOrigin(0.5, 230 / 240).setPosition(D.sihirbaz, D.y + 1).setScale(PX * BOY); this.buyukIp = s.add.graphics().setDepth(6.5); this.buyuk = im('buyukL0', 6.55).setOrigin(0.5, 94 / 170).setPosition(D.lamba.x, D.lamba.y);
    { const sira: [number, number, number, number, string[]][] = [[104, 0.5, 78, 0xb07a86, ['kitap1', 'davul1', 'koltuk1', 'kuvet1', 'valiz1', 'koltuk1', 'kanepe1', 'davul1', 'koltuk1', 'kitap1', 'valiz1']], [172, 0.62, 92, 0xc48a94, ['valiz1', 'koltuk1', 'kanepe1', 'nobet2', 'koltuk1', 'davul1', 'kuvet1', 'koltuk1', 'nobet2', 'kitap1']], [246, 0.74, 108, 0xd89ca2, ['kanepe1', 'aski1', 'davul1', 'koltuk1', 'valiz1', 'koltuk1', 'aski1', 'kuvet1']]]; sira.forEach(([y, k, ara2, tint, adlar], r) => { this.tribun.push(s.add.tileSprite(D.x, y, D.x2 - D.x, 400, 'saten12').setOrigin(0, 0).setDepth(-9 + r).setTileScale(1 / 2.4).setTint(karis(0x4a2048, tint, 0.3)).setVisible(false), s.add.tileSprite(D.x, y, D.x2 - D.x, 29 * k, 'kenar12').setOrigin(0, 0).setDepth(-8.9 + r).setTileScale(PX * k).setTint(tint).setVisible(false)); Array.from({ length: Math.floor((D.x2 - D.x - 50) / ara2) }, (_, i) => adlar[i % adlar.length]).forEach((ad, i) => { const x = D.x + 36 + r * 14 + i * ara2, kisi = ad === 'nobet2' ? [0.5, 180 / 190] : ad === 'aski1' ? [0.5, 100 / 106] : undefined, e = ESYA[ad.slice(0, -1)], g = im(ad, -8.7 + r).setScale(PX * k).setTint(tint).setVisible(false); if (kisi) g.setOrigin(kisi[0], kisi[1]); else g.setOrigin((e[3] + e[0] / 2) / e[1], (e[2] - 4) / e[2]); this.seyirci.push({ g, x, y: y + 3, k, an: 0.12 + Math.hypot(x - D.lamba.x, y - D.lamba.y) / 640, geldi: false }); }); }); }
    this.pus = s.add.rectangle(D.x - 700, -600, 2400, 900, 0x5a1c44, 0.54).setOrigin(0, 0).setDepth(-5.9).setVisible(false); this.nur = [[D.sihirbaz + 190, D.lamba.y + 30, 8.5, 4.6, -9.6], [D.sihirbaz + 40, D.y - 60, 4.6, 2.9, -5.8]].map(([x, y, a2, b2, z]) => isik(z, 0).setPosition(x, y).setScale(a2, b2)); // tribün geri çekilir, öndekilerin arkası parlar
    this.hanimH = im('hanimH', 6.5).setOrigin(66 / 136, 166 / 172).setScale(PX * 0.6).setVisible(false); this.pasaH = im('pasaH', 6.5).setScale(PX * 0.62).setVisible(false); this.avuc = im('avuc0', 8.4).setOrigin(170 / 380, 96 / 170).setVisible(false); this.kol = s.add.image(0, 0, 'dekor', 'kol').setScale(PX).setOrigin(0.5, 0).setAngle(-90).setDepth(8.35).setVisible(false);
    this.esya3 = Object.fromEntries(['dugmeB', 'saatB', 'eldivenK'].map((ad) => [ad, im(ad, 9.7).setVisible(false)]));
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 7350, y: 300, yuz: 'cay' }, { x: D.hedefler[0].x, y: 300, git: 10560 }], ([[330, 300], [1240, 138], [1590, 300], [2070, 440], [2740, 240], [2905, 80], [3130, 240], [4620, 148], [5140, 66], [5560, 300], [5760, 66], [6345, 66], [6680, 300], [7000, 76], [7640, 300], [10440, 300], [10620, 164], [10900, 300], [D.sihirbaz - 62, D.y]] as const).map(([x, y], i) => ({ x, y, is: i % 3 === 1 ? 'gagala' as const : i % 3 ? 'kon' as const : 'bak' as const })));
  }

  // --- Sahnenin sorduğu şeyler ---
  get gokRengi() { return karis(renkte(this.d.m.x, 1), 0xff9c4c, yum(this.acilis)); }
  /** (x, y) ne kadar aydınlık (0-1)? */
  aydinlik(x: number, y: number) { let l = this.acilis > 0 ? 1 : 0; for (const [a, b, r, g] of this.isiklar) l = Math.max(l, sinirla((r - Math.hypot(a - x, b - y)) / (r * 0.3), 0, 1) * g); return l; }
  private ton(x: number, y: number, koyu = RENK.gece) { return karis(koyu, 0xffffff, this.aydinlik(x, y)); }
  get muallaTonu() { const { m } = this.d; return karis(0xeaedff, 0xffffff, this.aydinlik(m.x, m.y - 30)); }
  /** Harfler karanlıkta silik durur, ışıkta parlar. */
  harfTonu(x: number, y: number) { return { renk: this.ton(x, y, 0xe6cf94), alfa: 1 }; }
  /** Art arda beliren eşyalar basamak basamak bir ezgi çalar. */
  private sira = 0; private siraT = -9;
  nota() { const t = this.d.t; this.sira = t - this.siraT < 0.75 ? this.sira + 1 : 0; this.siraT = t; const n = this.sira % 10; return 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19, 22][n] / 12); }
  poz(): Poze | undefined {
    const { m, s } = this.d, N = this.d.isik!; if (this.ittiT < 0.4) return ['itti', KORKU, 0.05]; if (N.son.evre === 'tanisma') { const q = N.son.t / N_SURE(N); return q < 0.72 ? ['tBak', (k) => ({ ...DUR(k), yuz: YUZ.kurnaz, bas: -7 }), 0.2] : ['tKorku', KORKU, 0.08]; }
    if (N.askida >= 0 && m.yerde && Math.abs(m.vx) > 12) return ['sinsi', () => SINSI(this.sinsi), 0.12]; void s; return undefined;
  }
  /** Kameranın göreceği yer. */
  kadraj() {
    const { m, s } = this.d, N = this.d.isik!, D = N.s.dip, S = N.son; if (S.evre === 'tanisma') return { gorus: 400, x: D.sihirbaz + 56, ky: D.y - 0.8 * 400 }; if (m.x > D.x + 40) return { gorus: 470, x: sinirla(m.x + 90, D.x + 440, D.x2 - 380), ky: D.y - 0.76 * 470 };
    if (N.kosuda) return { gorus: 480, onde: 0.36, oran: 0.54 }; if (m.x > N.s.perde[0] - 60 && m.x < N.s.perde[1] + 60) return { gorus: 380, onde: 0.46, oran: 0.8 }; const u = s.durum !== 'basta' && s.durum !== 'pervanede' ? sinirla((s.x - m.x) * 0.36, -150, 150) : 0; return { gorus: m.x > 1900 && m.x < 4420 ? 480 : 440, onde: 0.36, oran: m.x > 3050 && m.x < 4420 ? 0.55 : m.x > 1960 ? (m.x < 2720 ? 0.6 : 0.64) : 0.6, kay: u };
  }

  olay(o: Olay) {
    const { d, p } = this, N = d.isik!, { m, s } = d, tozlu = (x: number, y: number, n: number, ad = 'yildiz') => { for (let i = 0; i < n; i++) p.at(ad, x + (Math.random() - 0.5) * 80, y, { vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 90, ag: 180, omur: 0.6, don: 240, olcek: 0.45, buyu: -0.5, derinlik: 6.9 }); };
    if (o === 'esyaGeldi') { const k = N.kayiplar[N.sonuncu].k; tozlu(k.x + k.en / 2, k.y + 4, k.ad === 'koltuk' ? 2 : 6); } if (o === 'esyaGitti') { const k = N.kayiplar[N.sonuncu].k; for (let i = 0; i < 3; i++) p.at('toz', k.x + Math.random() * k.en, k.y + 8, { vy: 40 + Math.random() * 60, ag: 120, omur: 0.8, olcek: 0.7, derinlik: 6.9 }); }
    if (o === 'nobetciItti') { this.ittiT = 0; tozlu(m.x, m.y - 50, 4); } if (o === 'askiyaTakildi') tozlu(s.x, s.y - 6, 5); if (o === 'pervaneKapti') { this.perT = 0; tozlu(s.x, s.y, 8, 'toz'); } if (o === 'pervaneDagildi') for (const w of this.pervane) tozlu(w.x, w.y, 2);
    if (o === 'geriGetirdi') { const i = N.son.geri[1] && this.pasaH.visible ? 1 : 0, h = N.s.dip.hedefler[i]; p.konfeti(h.x, h.y - 40, 22, 1.3); this.yoldas.sevindir(); } if (o === 'isikGeldi') { this.acilis = 0.001; this.sevinc = 0; p.konfeti(m.x, m.y, 40, 2); } if (o === 'dogdu') { this.yoldas.basaAl(); this.pasaK.setVisible(false); }
  }

  // --- Çizim ---
  private isiklar: Isikli[] = []; private ky = 0;
  private isikla(t: number, kx: number, en: number) {
    const N = this.d.isik!, S = N.son, D = N.s.dip, nef = 1 + 0.018 * Math.sin(t * 2.3) + 0.01 * Math.sin(t * 7.1), L: Isikli[] = []; for (const [i, [x, y, r]] of N.kaynaklar.entries()) if (Math.abs(x - kx - en / 2) < en / 2 + r) L.push([x, y, r * (i ? 1 : nef) * 1.12, 1]); // çizilen ışık, eşyaya değdiği an kurala denk düşer
    const [a, b] = N.s.perde; if (Math.abs((a + b) / 2 - kx - en / 2) < en) { L.push([a + 150, 200, 230, 0.92], [b - 150, 200, 230, 0.92]); }
    if (!this.koyuluk && S.evre !== 'karanlik') L.push([D.sihirbaz, D.y - 60, 170, 0.9]); else if (this.acilis <= 0) L.push([D.sihirbaz, D.y - 50, 74, 0.55]); if (S.kaldirma > 0) L.push([D.lamba.x, D.lamba.y + 30, 60 + 150 * S.kaldirma, S.kaldirma]); if (this.acilis > 0) L.push([D.lamba.x, D.lamba.y + 40, 120 + 1500 * yum(this.acilis), 1]); this.isiklar = L;
  }
  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d } = this, N = d.isik!, { m, s } = d, S = N.son, D = N.s.dip, gor = (x: number, w = 0) => x + w > kx - 90 && x - w < kx + en + 90; this.ky = ky; this.ittiT += dt; this.perT += dt;
    if (this.acilis > 0) { this.acilis = Math.min(1, this.acilis + dt / 0.9); this.acilisT += dt; this.seyirciCiz(t, dt); } if (S.evre === 'karanlik' && this.koyuluk < 1) this.koyuluk = Math.min(1, this.koyuluk + dt * 2); else if (S.evre === 'tanisma') this.koyuluk = sinirla((S.t / N_SURE(N) - 0.76) / 0.2, 0, 1); else if (S.evre === 'aydinlik') this.koyuluk = 0; else if (S.evre === 'bekler') this.koyuluk = 0;
    if (N.karanlik && d.durum === 'oyun' && N.kapanan > 0.25 && (this.kalpT -= dt) < 0) { this.kalpT = 0.95 - 0.5 * N.kapanan; calar.cal('kalpAti', 1 + 0.25 * N.kapanan, 0.7 + 0.6 * N.kapanan); } // ışık kapandıkça kalbi hızlanır
    this.isikla(t, kx, en); const koyu = karis(renkte(m.x, 4), 0x05060f, this.koyuluk * 0.8); this.guc = ara(0.72, 0.96, this.koyuluk); this.karanlik.ciz(this.isiklar, kx, ky, en, gorus, koyu, this.guc, 0.17 - 0.07 * this.acilis);
    this.uzak.forEach((g, i) => { g.setTint(renkte(m.x, i ? 3 : 2)).setAlpha((i ? 1 : 0.32 + 0.05 * Math.sin(t * 0.7)) * (1 - 0.9 * this.acilis)).setScale(oran).setSize(sabitEn + 4, i ? 236 : 246).setPosition(-2, (i ? 168 - ky * 0.16 : 6 - ky * 0.07 + 5 * Math.sin(t * 0.5)) * oran); g.tilePositionX = (kx * (i ? 0.3 : 0.14) + (i ? 0 : t * 5)) * 1.6; g.tilePositionY = 2; });
    // Uzaktaki tek ışık: yaklaştıkça büyür, yolun sonunu gösterir
    { const u = sinirla(m.x / 10950, 0, 1), v = m.x < D.x && this.acilis <= 0, [pa, pb] = N.s.perde, perdede = sinirla((Math.min(m.x - pa + 420, pb + 330 - m.x)) / 160, 0, 1); this.yildiz.setVisible(v); if (v) this.yildiz.setPosition(sabitEn * (0.86 - 0.06 * u) * oran, (86 + 5 * Math.sin(t * 0.8)) * oran).setScale((0.08 + 0.3 * u * u + 0.012 * Math.sin(t * 3.1)) * oran).setAlpha((0.5 + 0.14 * Math.sin(t * 2.2)) * (1 - perdede)); }
    for (const q of this.sabit) q.g.setVisible(q.x + q.en > kx - 60 && q.x < kx + en + 60);
    // Şapkanın ışığı
    const P = N.sapka, disari = s.durum !== 'basta', bitti = d.durum === 'bitti'; this.parilti.setVisible(!bitti).setPosition(P.x, P.y).setScale((P.r / 100) * (1.02 + 0.03 * Math.sin(t * 5))).setAlpha(disari ? 0.36 : 0.24); this.huzme.setVisible(disari && !bitti && d.durum !== 'dustu').setPosition(P.x, P.y - 26).setScale(0.36, 0.72 + 0.05 * Math.sin(t * 6)).setAlpha(0.55);
    { const k = bitti || d.durum === 'dustu' ? 0 : 1 - this.aydinlik(m.x, m.y - 34); this.ay.setVisible(k > 0.03).setPosition(m.x, m.y - 36).setAlpha(0.62 * k); } // karanlıkta kendi ay ışığını taşır
    for (const a of this.ampuller) { const v = gor(a.x, 20); if (!a.yandi && v && this.aydinlik(a.x, a.y - 20) > 0.55 && S.evre !== 'karanlik') { a.yandi = true; a.g.setFrame('ampul1'); if (Math.abs(a.x - m.x) < 300 && t > 1) p_(this.p, a.x, a.y); } const yan = a.yandi && !(this.koyuluk > 0.5 && a.x > D.x - 500); a.isik.setVisible(v && yan).setAlpha(0.62 + 0.14 * Math.sin(t * 2.6 + a.x)); }
    this.esyaCiz(t, dt, gor); this.nobetCiz(t, dt, gor); this.pervaneCiz(t, dt); this.golgeOyunu(t, dt, kx, en); this.afisCiz(t, gor);
    if (N.askida >= 0) this.sinsi += (Math.abs(m.vx) * dt) / 30;
    // Paşa: nöbetçinin öbür yanındaki şapkayı getirir, dipte büyük lambaya çıkarır
    const G = N.getiren, kal = S.kaldirma >= 0 && S.evre === 'karanlik', tasir = !!G || kal; this.pasaK.setVisible(tasir); if (tasir) { const c = Math.sin(t * 27); this.pasaK.setFrame(c > 0 ? 'pasa2' : 'pasa3').setPosition(s.x - 4, s.y - 34 + c * 2).setFlipX(true).setTint(this.ton(s.x, s.y)); if (kal && S.kaldirma >= 1) this.pasaK.setPosition(D.lamba.x - 60 + 5 * Math.sin(t * 3), D.lamba.y + 14 + c * 3); }
    if (!bitti) { const Y = this.yoldas, dipte = S.evre !== 'bekler'; Y.elle = dipte; if (!dipte) { Y.ciz(t, dt); Y.pasa.setVisible(Y.pasa.visible && !G).setTint(this.ton(Y.pasa.x, Y.pasa.y)); Y.hanim.setTint(this.ton(Y.hanim.x, Y.hanim.y - 40)); } this.dipCiz(t, dt); }
  }
  private esyaCiz(t: number, dt: number, gor: (x: number, w?: number) => boolean) {
    const { d } = this, N = d.isik!;
    N.kayiplar.forEach((q, i) => {
      const w = this.esyalar[i], { k } = q, v = gor(k.x + k.en / 2, k.en + 40), us = d.tasiyan === q.yer && d.m.yerde;
      if (k.ad === 'dip') { const u = q.var ? 1 : 1 - q.t / 0.24, a = sinirla(u, 0, 1), sars = q.var && q.kalan < K.kal - 0.05 ? 2 * Math.sin(t * 66 + i) * (1 - q.kalan / K.kal) : 0; w.renk.setVisible(v && a > 0).setAlpha(a).setPosition(k.x + sars, k.y + 10 + 60 * (1 - a) ** 2); w.kenar!.setVisible(v && a > 0).setAlpha(a).setPosition(k.x + sars, k.y + 60 * (1 - a) ** 2); w.hayalet.setVisible(v && !q.var && !k.kopuk).setAlpha(0.6 + 0.12 * Math.sin(t * 2 + i)); if (v) { const on = N.karanlik ? 6.26 : 2; w.renk.setDepth(on); w.kenar!.setDepth(on + 0.01); } return; }
      const cekil = k.ad === 'avize' && k.x > N.s.dip.x ? this.avizeKalk : 0, g = w.renk as Resim, h = w.hayalet as Resim; w.cok += ((us ? 1 : 0) - w.cok) * (1 - Math.exp(-dt * 16)); g.setVisible(v && (q.var || q.t < 0.2)); h.setVisible(v); if (!v) return;
      let sx = 1, sy = 1, dx = 0, al = 1; if (q.var) { const u = Math.min(1, q.t / 0.36) - 1, e = 1 + 2.4 * u ** 3 + 1.4 * u ** 2, bit = q.kalan < K.kal - 0.04 ? 1 - q.kalan / K.kal : 0; sy = 0.25 + 0.75 * e; sx = 1.22 - 0.22 * e; dx = Math.sin(t * 68 + i) * 2.4 * bit; al = 1 - 0.3 * bit * (0.5 + 0.5 * Math.sin(t * 44)); } else { const u = q.t / 0.2; sy = Math.max(0.05, 1 - 0.95 * u); sx = 1 + 0.2 * u; al = Math.max(0, 1 - u); }
      const y = k.y + 2.6 * w.cok - cekil + (k.ad === 'avize' ? 0 : 0); g.setPosition(k.x + k.en / 2 + dx, y).setScale(PX * w.b * sx * (1 + 0.03 * w.cok), PX * sy * (1 - 0.05 * w.cok)).setAlpha(al); h.setPosition(k.x + k.en / 2, k.y + 1.6 * Math.sin(t * 1.3 + i * 1.7) - cekil).setScale(PX * w.b, PX).setAlpha((q.var ? Math.max(0, 1 - q.t / 0.14) : Math.min(1, q.t / 0.3)) * (0.5 + 0.1 * Math.sin(t * 1.9 + i)) * (1 - 0.05 * this.koyuluk));
    });
  }
  private seyirciCiz(t: number, dt: number) {
    const q = this.acilisT, nu = yum(sinirla(q / 1.1, 0, 1)); this.sevinc += dt; this.pus.setVisible(true).setAlpha(0.54 * nu); this.nur.forEach((g, i) => g.setAlpha(nu * (i ? 0.36 : 0.4) * (1 + 0.05 * Math.sin(t * 2.1 + i)))); this.tribun.forEach((g, i) => { const u = yum(sinirla((q - 0.1 - Math.floor(i / 2) * 0.05) / 0.4, 0, 1)); g.setVisible(u > 0).setAlpha(u); });
    this.seyirci.forEach((w, i) => { const u = (q - w.an) / 0.36, v = u > 0; w.g.setVisible(v); if (!v) return; if (!w.geldi) { w.geldi = true; if (i % 2) calar.cal('esyaGeldi', 2 ** ([0, 3, 5, 7, 10, 12, 15, 17][Math.floor(i / 2) % 8] / 12), 0.5); this.p.at('yildiz', w.x, w.y - 20, { vy: -60, omur: 0.5, olcek: 0.4, don: 260, derinlik: -5 }); } const c = Math.min(1, u) - 1, e = 1 + 2.4 * c ** 3 + 1.4 * c ** 2, zip = this.sevinc < 1.3 ? 13 * Math.abs(Math.sin(this.sevinc * 9 + i * 1.3)) * (1 - this.sevinc / 1.3) : 2.4 * Math.max(0, Math.sin(t * 3 + i * 1.7)); w.g.setPosition(w.x, w.y - zip * w.k).setScale(PX * w.k * (1.2 - 0.2 * e), PX * w.k * (0.3 + 0.7 * e)).setAngle(2.4 * Math.sin(t * 1.6 + i * 2.1)); });
  }
  private avizeKalk = 0;
  private nobetCiz(t: number, dt: number, gor: (x: number, w?: number) => boolean) {
    const { d } = this, N = d.isik!; void dt;
    N.nobetciler.forEach((q, i) => {
      const w = this.nobet[i], v = gor(q.n.x, 90), y = q.n.y + 1, uyur = !q.uyanik && q.aydin < 0.2, sok = q.uyanik && q.t < 0.3 ? Math.sin((q.t / 0.3) * Math.PI) : 0; w.g.setVisible(v); w.z.forEach((z) => z.setVisible(v && uyur)); { const u = Math.min(q.dur, q.uyanik ? q.t : 9), g2 = v && u < 0.95, b = Math.min(1, u / 0.12); w.dur.setVisible(g2); if (g2) w.dur.setPosition(q.n.x, y - 172 - 10 * b).setScale(0.5 + 0.5 * b + 0.18 * Math.sin(Math.PI * b)).setAlpha(sinirla((0.95 - u) / 0.25, 0, 1)).setAngle(4 * Math.sin(t * 26) * (1 - u)); } if (!v) return; const iter = q.dur < 0.3 ? Math.sin((q.dur / 0.3) * Math.PI) : 0, sola = d.m.x < q.n.x, n = Math.sin(t * 1.8 + i);
      w.g.setFrame(`nobet${q.uyanik ? 2 : q.aydin > 0.2 ? 1 : 0}`).setFlipX(q.uyanik && sola).setPosition(q.n.x + (sola ? -7 : 7) * iter, y - 13 * sok).setScale(PX * (1 - 0.06 * sok + (uyur ? 0.012 * n : 0)), PX * (1 + 0.1 * sok - (uyur ? 0.022 * n : 0))).setAngle(uyur ? 2 * n : (sola ? -5 : 5) * iter).setTint(this.ton(q.n.x, q.n.y - 70, 0x7885c8));
      if (uyur) w.z.forEach((z, k) => { const u = (t * 0.42 + k / 3) % 1; z.setPosition(q.n.x + 22 + 24 * u + 5 * Math.sin(u * 9), y - 128 - 48 * u).setAlpha(Math.sin(Math.PI * u) * 0.95).setScale(0.6 + 0.7 * u); });
    });
    N.s.askilar.forEach((a, i) => { const g = this.aski[i], dolu = N.askida === i, ister = !dolu && d.s.durum === 'basta' && Math.abs(d.m.x - a.x) < 260; if (!gor(a.x, 60)) { g.setVisible(false); return; } g.setVisible(true).setTint(this.ton(a.x, a.y + 30, 0x8a97d8)); if (a.asili) g.setAngle((dolu ? 2 : 5) * Math.sin(t * 1.7)); else g.setFrame(dolu ? 'aski1' : 'aski0').setAngle(ister ? 4 * Math.sin(t * 9) : 0).setScale(PX * (dolu ? 1.05 : 1), PX * (dolu ? 0.96 : 1 + (ister ? 0.04 * Math.abs(Math.sin(t * 9)) : 0))); });
    N.s.sarkaclar.forEach((q, i) => { const w = this.sarkac[i], v = gor(q.x, q.ip + 60), y = sarkacYeri(q, d.t); w.g.setVisible(v); w.ip.clear(); if (!v) return; const V = Phaser.Math.Vector2, n = new Phaser.Curves.QuadraticBezier(new V(q.x, q.y - 200), new V((q.x + y.x) / 2 + Math.cos(d.t * 1.65) * 14, (q.y - 100 + y.y) / 2), new V(y.x, y.y - 44)).getPoints(16); for (const [k, r] of [[9, RENK.koyu], [5.4, 0xc23a55]]) { w.ip.lineStyle(k, r, 1); w.ip.strokePoints(n); } w.g.setPosition(y.x, y.y - 46).setAngle(-Phaser.Math.RadToDeg(y.a) * 0.7); });
  }
  /** Pervaneler: önce lambanın çevresinde döner, sonra şapkanın kenarından tutup uçururlar, sonunda büyük ışığa giderler. */
  private pervaneCiz(t: number, dt: number) {
    const N = this.d.isik!, P = N.pervane, { m, s } = this.d, son = N.s.pervane.yol.at(-1)!;
    this.pervane.forEach((w, i) => {
      let hx: number, hy: number, k = 6; const a = t * (2.1 + i * 0.3) + i * 2.1; if (P.hal === 'bekler') { hx = 7600 + Math.cos(a) * (46 + 14 * i); hy = 176 + Math.sin(a * 1.4) * 30 - i * 12; k = 4; } else if (P.hal === 'kapar') { hx = m.x + (i - 1) * 30; hy = m.y - 96 - (i === 1 ? 16 : 0); k = 11; } else if (P.hal === 'tasir') { hx = s.x + (i - 1) * 25; hy = s.y - 22 - (i === 1 ? 15 : 0) + 3 * Math.sin(t * 9 + i * 2); k = 22; } else if (P.hal === 'dagildi') { hx = m.x + 70 + (i - 1) * 62 + 20 * Math.sin(a * 2); hy = m.y - 140 + 26 * Math.cos(a * 2.3); } else { hx = son[0] + 200 + i * 60 + (t % 100) * 0; hy = this.ky - 160 - i * 40; k = 1.1; }
      if (P.hal === 'bekler' && Math.abs(w.x - hx) > 700) { w.x = hx; w.y = hy; } if (P.hal === 'bitti' && Math.abs(w.x - m.x) > 1500) { w.g.setVisible(false); return; } const e = 1 - Math.exp(-dt * k); w.x += (hx - w.x) * e; w.y += (hy - w.y) * e; w.g.setVisible(w.y > this.ky - 90).setFrame(`pervane${i}${Math.sin(t * 34 + i * 2) > 0 ? 1 : 0}`).setPosition(w.x, w.y).setAngle(sinirla((hx - w.x) * 0.2, -16, 16)).setScale(PX * 0.72).setTint(this.ton(w.x, w.y, 0xaab6f0));
    });
  }
  /** Gölge oyunu yürüdükçe ilerler: çocuk şapkadan tavşan çıkarır, büyür, sahneye çıkar, kendini yok eder; geriye eldiveni kalır. */
  private golgeOyunu(t: number, dt: number, kx: number, en: number) {
    const { d } = this, [a, b] = d.isik!.s.perde, T = this.tasvir; if (b < kx - 60 || a > kx + en + 60) { for (const g of Object.values(T)) g.setVisible(false); return; } const h = sinirla((d.m.x - a - 30) / (b - a - 80), 0, 1); this.golgeU += (h - this.golgeU) * (1 - Math.exp(-dt * 5)); const u = this.golgeU, y0 = 270, e = (p: number, q: number) => yum(sinirla((u - p) / (q - p), 0, 1)), X = (v: number) => a + (b - a) * v, sal = Math.sin(t * 3.2), koy = (ad: string, x: number, y: number, v: number, aci = 0, k = 1, ters = false) => T[ad].setVisible(v > 0.02).setPosition(x, y).setAngle(aci).setScale(PX * 0.84 * k * Math.min(1, v * 1.4) * (ters ? -1 : 1), PX * 0.84 * k).setAlpha(Math.min(1, v * 1.6));
    const puf = e(0.56, 0.62) * (1 - e(0.7, 0.78)), adam = e(0.24, 0.32) * (u < 0.62 ? 1 : 0), coc = 1 - e(0.2, 0.27); koy('masaT', X(0.56), y0, 1); koy('sapkaT', X(0.56), y0 - 49, e(0.02, 0.05) || 0.05, u > 0.8 ? 5 * sal : 0); T.sapkaT.setFlipY(false);
    koy('cocuk', X(0.17 + 0.19 * e(0, 0.12)), y0 - 3 * Math.abs(sal), coc, 4 * sal); koy('tavsan', X(0.56), y0 - 62 - 40 * e(0.09, 0.17) - 5 * Math.abs(sal) * e(0.15, 0.17), e(0.09, 0.12) * (1 - e(0.26, 0.32)), 5 * sal); koy('adam', X(0.33), y0 - 3 * Math.abs(sal), adam, 3 * sal); koy('kutu', X(0.79) + 22 * e(0.36, 0.44), y0 - 2, e(0.31, 0.36) * (1 - e(0.52, 0.58)), 0); koy('tramvayT', X(ara(1.02, 0.12, sinirla((u - 0.38) / 0.24, 0, 1))), y0 - 132 + 7 * sal, e(0.38, 0.42) * (1 - e(0.58, 0.63)), -5 + 3 * sal, 0.8); koy('pufT', X(0.33), y0 - 6, puf, 0, 0.7 + 0.7 * e(0.56, 0.66)); koy('eldivenT', X(0.56) + 26 * Math.sin(t * 2.6) * e(0.86, 0.9), y0 - 62 - 90 * (1 - e(0.76, 0.86)) - 4 * sal, e(0.74, 0.79), 6 * sal);
    koy('seyirci', X(0.5), y0 + 14 - 5 * Math.abs(Math.sin(t * 5)), e(0.28, 0.34), 0, 1.28);
  }
  private afisCiz(t: number, gor: (x: number, w?: number) => boolean) { this.afisler.forEach((g, i) => { if (gor(g.x, 80)) g.setAngle((i === 3 ? 3 : -2) + 1.8 * Math.sin(t * 1.1 + i * 2)); }); }

  /** Dip: sihirbaz sandığında oturur, numarasını gösterir, her şey kaybolur. */
  private dipCiz(t: number, dt: number) {
    const { d, p } = this, N = d.isik!, S = N.son, D = N.s.dip, { m } = d, yakin = m.x > D.x - 700; for (const g of [this.sb, this.buyuk]) g.setVisible(yakin); this.buyukIp.clear(); this.sandik.setVisible(yakin); this.hanimH.setVisible(false); this.pasaH.setVisible(false); if (!yakin) return; const Y = this.yoldas, sbTon = this.ton(D.sihirbaz, D.y - 60, 0x7f8cd4), kare = (ad: string, k = 1, dy = 0) => this.sb.setFrame(`sb_${ad}`).setPosition(D.sihirbaz, D.y + 1 + dy).setScale(PX * BOY * k, PX * BOY * (1 + 0.01 * Math.sin(t * 2.4))).setAngle(0).setTint(sbTon);
    this.lambaCiz(t, S.kaldirma >= 1 || this.acilis > 0, 0); if (S.kaldirma >= 1) this.buyuk.setAngle(3 * Math.sin(t * 30));
    const sure = N_SURE(N), q = S.t / sure, yok = (a: number) => S.evre === 'karanlik' || (S.evre === 'tanisma' && q > a), once = (S.t - dt) / sure, an = (a: number) => S.evre === 'tanisma' && once < a && q >= a, puf = (x: number, y: number) => { p.duman(x, y, 8, 0.9, 7); calar.cal('puf', 0.9 + Math.random() * 0.2, 0.8); };
    if (S.evre === 'bekler') { this.sandik.setAlpha(1); if (m.x > D.x - 60) kare('otur1'); else kare('otur0', 1, 0); return; }
    if (an(0.76)) puf(D.sihirbaz, D.y - 20); if (an(0.81)) puf(D.hedefler[0].x, D.hedefler[0].y - 40); if (an(0.86)) puf(D.sihirbaz - 62, D.y - 16); if (an(0.7)) { calar.cal('kaybolus12'); } this.sandik.setVisible(!yok(0.76));
    if (S.evre === 'tanisma') { const w = sure < 2 ? 0.5 + q / 2 : q; kare(w < 0.12 ? 'otur1' : w < 0.3 ? 'ayak' : w < 0.47 ? 'selam' : w < 0.7 ? 'hazir' : w < 0.82 ? 'yok' : 'panik', 1, w > 0.12 && w < 0.17 ? -6 * Math.sin(((w - 0.12) / 0.05) * Math.PI) : w > 0.82 ? 1.4 * Math.sin(t * 40) : 0); if (w > 0.5 && w < 0.74 && Math.random() < dt * 34) for (const k of [-1, 1]) p.at('yildiz', D.sihirbaz + k * 32, D.y - 104, { vx: k * 20 + (Math.random() - 0.5) * 60, vy: -50 - Math.random() * 40, omur: 0.5, olcek: 0.4, don: 300, derinlik: 7 }); }
    else if (this.acilis <= 0) { const n = S.geri.filter(Boolean).length; kare(n || S.kaldirma >= 0 ? 'hayran' : 'yerde', 1, 3 * Math.sin(t * 1.7)); } else kare('hayran');
    // Kaybolanların tebeşir izi; geri gelenler sevinir
    const [h0, h1] = D.hedefler, sars = (i: number) => 0.62 + 0.2 * Math.sin(t * 3 + i * 2), geldi = (i: number) => S.geri[i] || !yok(i ? 0.86 : 0.81); this.hanimH.setVisible(!geldi(0)).setPosition(h0.x, h0.y + 3 * Math.sin(t * 1.6)).setAlpha(sars(0)); this.pasaH.setVisible(!geldi(1)).setPosition(h1.x, h1.y - 19 + 3 * Math.sin(t * 1.9)).setAlpha(sars(1)).setFlipX(true);
    const sevin = S.geri[0] ? 9 * Math.abs(Math.sin(t * 7)) * Math.exp(-(S.t % 100) * 0) * 0.4 : 0; Y.sirt.setVisible(false); Y.hanim.setVisible(geldi(0)).setFrame(S.geri[0] ? 'hanim_gul' : Math.sin(t * 5) > 0.2 ? 'hanim_dur0' : 'hanim_dur1').setPosition(h0.x, h0.y - sevin).setScale(PX * 0.6 * -1, PX * 0.6).setAngle(0).setTint(this.ton(h0.x, h0.y - 40)); const uc = S.kaldirma >= 0 && S.evre === 'karanlik'; Y.pasa.setVisible(geldi(1) && !uc).setFrame(Math.sin(t * 3) > 0.4 ? 'pasa1' : 'pasa0').setPosition(S.geri[1] ? h1.x : D.sihirbaz - 62, (S.geri[1] ? h1.y - sevin : D.y) - 19).setAngle(0).setFlipX(S.geri[1] && m.x > h1.x).setScale(PX * 0.6).setTint(this.ton(h1.x, h1.y - 20));
  }
  private lambaCiz(t: number, yanik: boolean, sal: number, x = this.d.isik!.s.dip.lamba.x) { const D = this.d.isik!.s.dip, V = Phaser.Math.Vector2, n = new Phaser.Curves.QuadraticBezier(new V(x, this.ky - 60), new V(x + 10 * Math.sin(t * 0.8), (this.ky + D.lamba.y) / 2 - 60), new V(x, D.lamba.y - 76)).getPoints(10); for (const [k, r] of [[11, RENK.koyu], [7, RENK.altin]]) { this.buyukIp.lineStyle(k, r, 1); this.buyukIp.strokePoints(n); } this.buyuk.setFrame(yanik ? 'buyukL1' : 'buyukL0').setPosition(x, D.lamba.y).setAngle(sal + 1.2 * Math.sin(t * 0.8)).setTint(yanik ? 0xffffff : this.ton(D.lamba.x, D.lamba.y, 0x7f8cd4)); }

  /** Şapka Paşa'dayken, pervanelerdeyken ve askıdayken nasıl durur. */
  sapkaDuzelt(sp: Resim, t: number) {
    const N = this.d.isik!, { s } = this.d; if (N.getiren) sp.setFrame('sapka').setOrigin(0.5, 0.82).setDepth(10.5).setScale(PX * 0.6).setPosition(s.x, s.y).setAngle(7 * Math.sin(t * 12)).setVisible(true); else if (s.durum === 'pervanede') sp.setFrame('sapkaTers').setOrigin(0.5, 0.86).setDepth(10.45).setScale(PX * 0.84).setPosition(s.x, s.y + 16).setAngle(6 * Math.sin(t * 7)).setVisible(true); else if (N.askida >= 0) sp.setDepth(6.8).setPosition(s.x, s.y + (N.s.askilar[N.askida].asili ? 20 : 2));
  }

  // --- Bitiş: bu kez şapkadan o çıkarır. Her dokunuş bir deneme ---
  private saat = 0; private basilan: number[] = []; private bekT = 0; private son?: { x0: number; y0: number };
  /** Bitiş saatini ilerletir; oyuncuyu bekleyen anlarda durur, çok beklerse kendi geçer. */
  akit(q: number, dt: number, kendi: boolean) {
    this.saat += dt; const n = this.basilan.length, dur = DUR_NOK[n]; if (dur === undefined || q + dt < dur) { this.bekT = 0; return q + dt; } if (!this.bekT) this.bekT = this.saat; if (this.saat - this.bekT > (kendi ? 0.7 : 3.4)) this.basilan.push(this.saat); return this.basilan.length > n ? dur + 0.001 : dur;
  }
  dokun(ilkKez: boolean) { if (this.bekT) { if (this.saat - this.bekT > 0.12) { this.basilan.push(this.saat); this.bekT = 0; } return true; } return ilkKez || this.saat - (this.basilan.at(-1) ?? -9) < 1.2; }
  /** Oyuncuyu bekleyen yer: künye onu gösterir. */
  get siradaki() { const D = this.d.isik!.s.dip; return !this.bekT ? undefined : this.basilan.length < Z.T.length ? { x: D.sihirbaz + 50, y: D.y - 14, alt: true, yazi: this.basilan.length ? 'bir daha' : 'elini sok', dugme: 'sapka' as const } : { x: D.sihirbaz + 196, y: D.y - 74, alt: false, yazi: 'avcuna zıpla', dugme: 'zipla' as const }; }

  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, D = d.isik!.s.dip, Z0 = D.y, SX = D.sihirbaz, gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum(sinirla((q - a) / (b - a), 0, 1)), im3 = this.esya3; Y.elle = true; if (!this.son) this.son = { x0: d.m.x, y0: d.m.y }; const S = this.son; for (const g of [this.hanimH, this.pasaH, this.pasaK, this.huzme, this.sandik]) g.setVisible(false); this.buyukIp.clear(); this.avizeKalk = 420 * e(0.1, 1.1); this.lambaCiz(t, true, 2 * Math.sin(t * 5) * Math.exp(-q) - 7 * Math.sin(Math.PI * e(0.2, 1.6)), ara(D.lamba.x, SX + 190, e(0.2, 1.6))); // lamba rayında sahnenin üstüne kayar
    if (gecti(0.05)) { p.konfeti(S.x0, S.y0 - 60, 34, 1.7); s.cameras.main.shake(260, 0.004); }
    // Mualla sihirbazın yanına koşar, şapkasını ters çevirip uzatır
    const MX = SX + 92, yur = e(Z.yurur, Z.uzatir - 0.1), el = e(Z.uzatir, Z.uzatir + 0.3) * (1 - e(Z.T[2] + 1.3, Z.T[2] + 1.6)), HX = SX + 50, HY = Z0 - 40, sapkaVar = el > 0.02; const [T1, T2, T4] = Z.T, T3 = T2 + 0.85, ar = (a: number) => q > a + 0.0005 && q < a + 0.55;
    let kare = 'hayran', sbx = SX, sby = 0; if (q > 0.9) kare = 'bekler'; if (q > 0.9 && q < 1.2) sby = -14 * Math.sin(((q - 0.9) / 0.3) * Math.PI); if (ar(T1) || ar(T2) || ar(T4)) { kare = 'arar'; sbx += 1.6 * Math.sin(t * 40); }
    if (q >= T1 + 0.55 && q <= T2) kare = 'bos'; if (q >= T2 + 0.55 && q <= T4) kare = 'buldu'; if (q >= T4 + 0.55 && q < Z.giyer - 0.4) { kare = 'gul'; sby = -8 * Math.abs(Math.sin((q - T4) * 9)); } if (q >= Z.giyer - 0.4) kare = q < Z.giyer + 0.35 ? 'bekler' : 'giyer'; if (q >= Z.dev + 0.7) kare = 'dokunur'; if (q >= Z.avuc) kare = 'gul';
    this.sb.setVisible(true).setFrame(`sb_${kare}`).setPosition(sbx, Z0 + 1 + sby).setScale(PX * BOY, PX * BOY * (1 + 0.012 * Math.sin(t * 2.6))).setAngle(kare === 'gul' ? 3 * Math.sin(t * 9) : 0).setTint(0xffffff);
    for (const [i, a] of Z.T.entries()) { if (gecti(a + 0.02)) calar.cal('arar12', 0.94 + i * 0.05); if (gecti(a + 0.55)) { if (i) this.sevinc = 0; calar.cal(i ? 'buldu12' : 'bos12', i ? 2 ** ([0, 0, 7][i] / 12) : 1); if (i) p.konfeti(HX, HY - 20, 14, 1.1); else for (let k = 0; k < 3; k++) p.at('toz', HX + (k - 1) * 9, HY - 10, { vy: -26, vx: (k - 1) * 14, omur: 0.8, olcek: 0.8, derinlik: 9.9 }); } }
    // Bulduğu her şey elinde bir an parlar, sonra yerine gider
    const uc = (g: Resim, a: number, hx: number, hy: number, k = 1) => { const u = q - a, v = u > 0 && u < 1.15; g.setVisible(v); if (!v) return; const y = yum(sinirla((u - 0.72) / 0.36, 0, 1)); g.setPosition(ara(SX + 33, hx, y), ara(Z0 - 122 - 7 * Math.sin(u * 8), hy, y) - 16 * Math.sin(Math.PI * y)).setScale(PX * k * (0.4 + 0.75 * Math.min(1, u * 6)) * (1 - 0.55 * y)).setAngle(14 * Math.sin(t * 9) * (1 - y)); if (Math.random() < dt * 14) p.at('yildiz', g.x, g.y, { vx: (Math.random() - 0.5) * 90, vy: -50, ag: 90, omur: 0.5, olcek: 0.4, don: 240, derinlik: 9.8 }); }; if (gecti(T3 + 0.55)) { calar.cal('buldu12', 2 ** (4 / 12), 0.8); this.sevinc = 0; } uc(im3.dugmeB, T2 + 0.55, SX - 6, Z0 - 38); uc(im3.saatB, T3 + 0.55, SX + 16, Z0 - 40, 0.9);
    if (q > T4 + 0.5 && q < T4 + 2.4 && Math.random() < dt * 13) { const i = Math.floor(Math.random() * 3), g = s.add.image(SX + (Math.random() < 0.5 ? -34 : 40), Z0 - 118, 'dip', `nota${i}`).setScale(0.02).setDepth(9.8); s.tweens.add({ targets: g, scale: PX * 0.9, duration: 220 }); s.tweens.add({ targets: g, x: g.x + (Math.random() - 0.35) * 260, y: g.y - 90 - Math.random() * 120, angle: (Math.random() - 0.5) * 80, alpha: { from: 1, to: 0 }, duration: 1500, ease: 'Sine.easeOut', onComplete: () => g.destroy() }); }
    if (gecti(T4 + 0.55)) { calar.cal('kahkaha12'); s.cameras.main.shake(160, 0.003); } if (gecti(T4 + 0.75)) calar.cal('son12');
    // Ceketinden çıkardığı eldiveni verir
    { const u = q - (Z.giyer - 0.75), v = u > 0 && u < 1.1; im3.eldivenK.setVisible(v); if (v) { const y = yum(sinirla((u - 0.35) / 0.6, 0, 1)); im3.eldivenK.setPosition(ara(MX - 22, SX + 17, y), Z0 - 52 - 22 * Math.sin(Math.PI * Math.min(1, u * 1.2)) + 4 * y).setAngle(-20 + 20 * y).setScale(PX * 0.78); } if (gecti(Z.giyer - 0.7)) calar.cal('buldu12', 0.75, 0.7); if (gecti(Z.giyer + 0.35)) { calar.cal('buldu12', 1.5); p.konfeti(SX + 16, Z0 - 60, 10, 0.9); } }
    // Karanlıktan öbür eldiven uzanır: bu kez aramaz, bulmuştur
    const gel = e(Z.dev, Z.dev + 1.3), git = e(Z.degdi + 0.45, Z.avuc - 0.1), ex = ara(SX + 250, SX + 62, gel) + 210 * git, ey = ara(Z0 - 560, Z0 - 104, gel) - 330 * git + 2.4 * Math.sin(t * 2) + (q > Z.degdi - 0.5 && q < Z.degdi ? 1.3 * Math.sin(t * 46) : 0); if (gecti(Z.dev)) calar.cal('dev12'); if (gecti(Z.degdi)) { calar.cal('degdi12'); for (let i = 0; i < 12; i++) p.at('yildiz', SX + 38, Z0 - 108, { vx: Math.cos(i * 0.524) * 150, vy: Math.sin(i * 0.524) * 120, omur: 0.8, olcek: 0.55, don: 260, buyu: -0.4, derinlik: 11.4 }); }
    // Avcunu açıp bekler
    const AX = SX + 214, gir = e(Z.avuc, Z.avuc + 0.9), kalk = Math.max(0, q - Z.kalkar), yk = 190 * kalk * kalk + 30 * kalk, bes = q > Z.bin + 0.45, tit = q > Z.avuc + 0.7 && q < Z.bin + 0.5 ? 1.2 * Math.sin(t * 34) * (0.5 + 0.5 * Math.sin(t * 3)) : 0, ax = AX + 420 * (1 - gir), ay = Z0 - 24 + tit - yk; this.avuc.setVisible(q > Z.avuc).setFrame(bes ? 'avuc1' : 'avuc0').setPosition(ax, ay); this.kol.setVisible(q > Z.avuc).setPosition(ax + 184, ay + 14); if (gecti(Z.avuc)) calar.cal('avuc12'); if (gecti(Z.bin + 0.02)) calar.cal('zipla', 0.95); if (gecti(Z.bin + 0.46)) { calar.cal('indi', 0.8, 1.2); p.toz(AX - 10, Z0 - 26, 1); p.toz(AX + 10, Z0 - 26, -1); } if (gecti(Z.kalkar)) { calar.cal('kalkar12'); p.konfeti(AX, Z0 - 60, 26, 1.5); }
    // Mualla
    const bin = sinirla((q - Z.bin) / 0.46, 0, 1), xx = ara(S.x0, MX, yur), mx = ara(xx, AX - 8, bin), dus = Math.max(0, 1 - q / 0.3), zem = ara(Z0, Z0 - 24, bin), my = (q < 0.3 ? ara(Z0, S.y0, dus * dus) : zem) - 74 * Math.sin(Math.PI * bin) - (bes ? yk - (tit || 0) * 0 : 0), kosar = yur > 0.02 && yur < 0.98; this.yolS += Math.abs(mx - this.yolX) / 30; this.yolX = mx; d.m.yon = q < Z.bin - 0.1 && !(q < Z.uzatir && mx < MX) ? -1 : q >= Z.bin && q < Z.bin + 0.6 ? 1 : -1;
    const poz: Poze = kosar ? ['dKos', () => KOS(this.yolS * 2.8, 1), 0.1] : bin > 0 && bin < 1 ? ['dZip', SEVIN, 0.08] : q > Z.kalkar ? ['selam', SELAM, 0.14] : bes ? ['dSev', SEVIN, 0.12] : sapkaVar ? ['dUzat', (k) => ({ ...DOKUN(k), yuz: q >= T1 + 0.6 && q < T2 ? { ...YUZ.korku, ag: 0, sasi: 0.2 } : q > T2 + 0.55 ? YUZ.sevinc : YUZ.kurnaz }), 0.16] : q > T4 && q < Z.giyer - 0.8 ? ['dSevin', SEVIN, 0.12] : q > Z.giyer - 0.8 && q < Z.giyer + 0.2 ? ['dVer', DOKUN, 0.14] : q > Z.dev && q < Z.avuc + 0.6 ? ['dBak', (k) => ({ ...DUR(k), bas: -10, yuz: { ...YUZ.korku, ag: 0, sasi: 0.3 } }), 0.2] : q < Z.yurur ? ['dSevinc', SEVIN, 0.1] : ['dur', DUR, 0.2];
    this.bak = q < Z.dev ? [-0.9, 0.1] : q < Z.avuc ? [-0.5, -0.9] : q < Z.bin ? [0.9, 0.5] : [-0.3, -0.8];
    // Kumpanya: Karo Kızı ile Paşa her bulunana zıplar
    const co = [T2, T3, T4].some((a) => q > a + 0.5 && q < a + 1.3) || q < 1 || q > Z.kalkar, zp = co ? 13 * Math.abs(Math.sin(t * 9)) : 0, [h0] = D.hedefler; Y.sirt.setVisible(false); Y.hanim.setVisible(true).setFrame(co ? 'hanim_gul' : q > Z.dev && q < Z.degdi ? 'hanim_panik' : 'hanim_dur0').setPosition(ara(h0.x, SX - 116, 1), Z0 - zp).setScale(PX * 0.6, PX * 0.6).setAngle(0).setTint(0xffffff).setDepth(8.2); const px = bes ? mx - 30 : SX - 66, py = bes ? my - 46 : Z0 - 19 - zp * 0.7; Y.pasa.setVisible(true).setFrame(co || q > Z.bin ? (Math.sin(t * 27) > 0 ? 'pasa2' : 'pasa3') : 'pasa0').setPosition(px, py).setFlipX(true).setScale(PX * 0.56).setAngle(0).setTint(0xffffff).setDepth(9.6);
    const yak = e(1, 2), dv = e(Z.dev - 0.2, Z.dev + 0.9), av = e(Z.avuc - 0.2, Z.avuc + 0.7), gor = ara(ara(ara(440, 272, yak), 380, dv), 400, av);
    return { m: { x: mx, y: my, vy: 0 }, poz, sapka: sapkaVar ? { x: ara(mx - 10, HX, el), y: ara(my - 60, HY + 4, el) - 12 * Math.sin(Math.PI * el) + ([T1, T2, T4].some(ar) ? 1.6 * Math.sin(t * 44) : 0), a: 180 * el } : undefined, ex, ey, el: q > Z.dev && q < Z.avuc, kapa: (i: number) => (q < Z.degdi - 0.6 ? 0.18 + 0.1 * Math.sin(t * 2.4 - i) : i === 1 ? 0.02 : 0.42 + 0.06 * i), aci: 6 * (1 - gel) + 2 * Math.sin(t * 1.7), z: 10.8, olcek: 0.8, perde: Z.perde, kam: { x: ara(ara(ara(SX + 130, SX + 34, yak), SX + 26, dv), SX + 92, av) - 0.06 * gor, gorus: gor, ky: Z0 - ara(ara(0.78, 0.8, yak), 0.8, av) * gor - Math.min(210, yk * 0.75) } };
  }
  private yolS = 0; private yolX = 0; private kalpT = 0;
}
const N_SURE = (N: { son: { t: number }; kisa?: boolean }) => (N.kisa ? K.tanismaKisa : K.tanisma);
const p_ = (p: Parcaciklar, x: number, y: number) => p.at('yildiz', x, y - 6, { vy: -36, omur: 0.4, olcek: 0.32, don: 200, derinlik: 6.4 });
