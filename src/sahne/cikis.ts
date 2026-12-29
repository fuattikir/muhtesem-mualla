import * as Phaser from 'phaser';
import { ADA13, BOLUM13 } from '../oyun/bolum13';
import type { Dunya, Olay } from '../oyun/dunya';
import { CIKIS as K } from '../oyun/olcu';
import { rayda } from '../oyun/yay';
import type { Poz } from '../cizim/mualla';
import { BAGLA, BIN, DOKUN, DUR, DUR_ACIK, KORKU, KOS, SEVIN, YUZ } from '../cizim/pozlar';
import { calar, karis, Parcaciklar, PX, sinirla } from './ortak';
import { ara, yum } from './yoldas';

/** Şapkanın ağzındaki ışığın rengi: tırmanışın son karesiyle sahnenin ilk karesi bu renkte buluşur. */
export const ISIK13 = 0xfff3cc;
type Resim = Phaser.GameObjects.Image; type Doseme = Phaser.GameObjects.TileSprite; type Poze = [string, (t: number) => Poz, number];
const RENK = { koyu: 0x151d38, altin: 0xedb648, hic: 0x070a1c, ip: 0xe23b52, sonuk: 0x3d3a6c }, { sin, cos, abs, max, min, PI, hypot } = Math, A = ADA13, S13 = BOLUM13.cikis!, TP = S13.tepe, OX = TP.x + TP.en / 2;
/** Her katın ışığı: dostun fenerinin rengi, yeri ve yayıldığı alan. Son iki sayı uzaktaki manzaranın kapladığı x aralığı. */
const FENER: [renk: number, x: number, y: number, r: number][] = [[0x58d6dc, 330, 210, 560], [0xffc46a, 1900, -160, 900], [0xff7d6a, A.kart.x2 + 560, A.kart.y - 260, 940], [0xffa27a, A.dam.x2 + 200, A.dam.y - 320, 680], [0xfff0c0, OX, TP.y - 40, 420]];
/** Uzaktaki manzara: o katın dostu oradayken görünür, vedadan sonra karanlığa karışır. */
const MANZARA: { kat: number; doku: string; h: number; olcek: number; yer: number; y: number; renk: number; a: number; k: number; duvar?: boolean }[] = [
  { kat: 0, doku: 'denizA', h: 260, olcek: 2, yer: 74, y: 300, renk: 0xffffff, a: 0.75, k: 0.14 }, { kat: 1, doku: 'sehir8a', h: 200, olcek: 2, yer: 110, y: -150, renk: 0xffe2b0, a: 0.5, k: 0.16 }, { kat: 1, doku: 'sehir8b', h: 200, olcek: 2, yer: 190, y: -150, renk: 0x9a7fc0, a: 0.9, k: 0.34 },
  { kat: 2, doku: 'petek1', h: 0, olcek: 1.6, yer: 0, y: 0, renk: 0xffa07a, a: 0.34, k: 0.26, duvar: true }, { kat: 3, doku: 'cati2', h: 120, olcek: 2, yer: 176, y: A.dam.y, renk: 0xffc6bc, a: 0.7, k: 0.16 }, { kat: 3, doku: 'cati1', h: 120, olcek: 2, yer: 222, y: A.dam.y, renk: 0xb27aa6, a: 1, k: 0.34 },
];
/** Katların yükseklik sınırları (y): manzara buralarda değişir. */
const KATY = [1e9, 60, -330, A.dam.y + 90, A.kulis.y + 160];
/** Açılışta kamera, ışığın önünde bekleyen sihirbazdan aşağı, dostların üstünden Mualla'ya iner. */
const YOL: [number, number][] = [[OX + 30, TP.y - 76], [OX + 560, TP.y + 150], [A.kulis.x + 40, A.kulis.y - 60], [A.dam.x2 + 230, A.dam.y - 440], [A.dam.x2 - 10, A.dam.y - 60], [A.kart.x2 + 240, A.kart.y - 200], [A.kart.x + 100, A.kart.y - 50], [2100, -210], [A.durak.x2 + 40, -30], [330, 170], [-200, 200]];
export const TANITIM = 4.5; const BAKIS = 1.2;

/** 13. bölüm: kumpanya ışığa kadar merdiven olmuştur. Vedalaşılanın feneri söner. Kurallara dokunmaz. */
export class CikisCizim {
  private sabit: { g: Resim; x: number; en: number; y: number; kat: number }[] = []; private kuyu: Resim; private ay: Resim; private hale: Resim; private huzme: Resim; private fener: Resim[]; private isikli = [1, 1, 1, 1, 1]; private manzara: Doseme[];
  private denizA: Doseme; private denizB: Doseme; private gemi: Resim; private tram: Resim; private tramM: Resim; private dur: Resim; private hanim: Resim; private taht: Resim; private kart: Resim[]; private ucanKart: { g: Resim; t: number; x0: number; y0: number; i: number }[] = [];
  private pasa: Resim; private pp = { x: 0, y: 0 }; private avuc: Resim; private kol: Resim; private el = { x: OX, y: TP.y, k: 1.15 }; private sb: Resim; private el2: Resim; private dugum: Resim; private sokuk: Phaser.GameObjects.Container; private lif: Phaser.GameObjects.Graphics;
  private gece: Phaser.GameObjects.Rectangle; private kapan: Phaser.GameObjects.Rectangle; private hayal: Resim; private ruzgar: Phaser.GameObjects.Graphics; private bariyer: { k: Resim; d: Resim }[]; private cagri: Resim; private yerSapka: Resim; private yerZemin: Phaser.GameObjects.Arc; private harfZemin: Phaser.GameObjects.Arc[]; private tahta: Resim[]; private bulut = 0; private tozT = 0; private citir = 0; private yolS = 0; private yolX = 0; private hanimAt = 9; bak: [number, number] = [0.4, -0.8];
  /** Açılıştaki iniş: kalan süre. */ tanitim = 0;
  /** Mendil tepede çözüldü: bundan sonra kulakları serbesttir. */ cozuk = false; private bagli = false;

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const C = d.cikis!, S = C.s, im = (ad: string, z: number, at = 'cikis') => s.add.image(0, 0, at, ad).setScale(PX).setDepth(z), isik = (z: number, a: number) => s.add.image(0, 0, 'isikDip').setDepth(z).setAlpha(a).setBlendMode(Phaser.BlendModes.ADD);
    this.kuyu = s.add.image(0, 0, 'kuyu13').setScrollFactor(0).setDepth(-28.9); this.hale = isik(-28.7, 0.7).setScrollFactor(0); this.huzme = im('isik', -28.6, 'dekor').setOrigin(0.5, 0).setScrollFactor(0).setAlpha(0.4); this.ay = im('isik13', -28.5).setScrollFactor(0);
    this.manzara = MANZARA.map((u, i) => s.add.tileSprite(0, 0, 10, 10, u.doku).setOrigin(0, 0).setScrollFactor(0).setDepth(-28 + i * 0.01).setTileScale(1 / u.olcek).setVisible(false)); this.fener = FENER.map(([r, x, y, q]) => isik(-20, 0.5).setTint(r).setPosition(x, y).setScale(q / 100));
    // Adalar: 64'lük parçalar, iki ucunda yırtık
    const kati = [0, 1, 2, 3, 4, 4]; Object.values(A).forEach((a, i) => {
      const en = a.x2 - a.x, n = max(1, Math.round((en - 60) / 64)), w = (en - 60) / n, ko = (ad: string, x: number, sx: number, f = false) => { const g = im(ad, 2).setOrigin(ad.startsWith('adaU') ? (f ? 1 - 39 / 40 : 39 / 40) : 0, 2 / 92).setPosition(x, a.y).setFlipX(f).setScale(PX * sx, PX); this.sabit.push({ g, x: x - 40, en: 110, y: a.y, kat: kati[i] }); };
      for (let j = 0; j < n; j++) ko(`ada${a.no}`, a.x + 30 + j * w, (w + 0.6) / 64); ko(`adaU${a.no}`, a.x + 30, 1); ko(`adaU${a.no}`, a.x2 - 30, 1, true);
    });
    // Paşa'nın yolundaki dam parçaları: bir uçları yırtık, öbür uçları kadrajın dışında; üstlerinde bacalar
    S.ucus.catilar.forEach((c, ci) => { const no2 = [3, 4, 8][ci % 3], sag = c.acik < 0, uc = sag ? c.x + 30 : c.x2 - 30, ko = (ad: string, x: number, f: boolean) => { const g = im(ad, 7.2).setOrigin(ad.startsWith('adaU') ? (f ? 1 - 39 / 40 : 39 / 40) : 0, 2 / 92).setPosition(x, c.y).setFlipX(f); this.sabit.push({ g, x: x - 40, en: 110, y: c.y, kat: 3 }); }; for (let j = 0; j < 14; j++) ko(`ada${no2}`, sag ? uc + j * 64 : uc - (j + 1) * 64, false); ko(`adaU${no2}`, uc, !sag); if (no2 !== 4) for (const q of [74, 214]) { const x = sag ? c.x + q : c.x2 - q, g = im('baca', 7.1, 'dekor').setOrigin(0.5, 1).setPosition(x, c.y + 3).setScale(PX * (q > 100 ? 0.9 : 0.74)); this.sabit.push({ g, x: x - 30, en: 60, y: c.y - 60, kat: 3 }); } });
    // Ray: tramvayın altından akar, hızı o gösterir
    { const T = S.tramvay; for (let x = T.x - 60; x < T.x + T.dx + T.en + 20; x += 96) { const u = sinirla((x + 48 - 300 - T.x) / T.dx, 0, 1), a = rayda(T, max(0, u - 0.012)), b = rayda(T, min(1, u + 0.012)), g = im('ray13', 2.4).setOrigin(0.5, 0).setPosition(x + 48, rayda(T, u).y + 157).setAngle((Math.atan2(b.y - a.y, max(1, b.x - a.x)) * 180) / PI); this.sabit.push({ g, x, en: 100, y: g.y - 20, kat: 1 }); } }
    this.ruzgar = s.add.graphics().setDepth(8.2);
    this.harfZemin = this.d.b.harfler.map((h) => s.add.circle(h.x, h.y, 19, 0x1b2146, 0.5).setDepth(4.9));
    this.bariyer = S.tramvay.kollar.map((q) => ({ k: im(q.ust ? 'barKolU' : 'barKol', 8.6).setOrigin(0.5, 19 / 44), d: im('barDirek', 8.55).setOrigin(0.5, 0.06) })); this.cagri = isik(2.9, 0).setTint(0xffe2a8); this.yerSapka = im('dikisSapka', 9.9).setVisible(false); this.yerZemin = s.add.circle(0, 0, 30, 0x1b2146, 1).setDepth(9.88).setVisible(false); this.tahta = S.tahtalar.map(() => im('tahta13', 3).setOrigin(0.5, 10 / 66)); this.hayal = im('isk_siyah0', 2.98).setOrigin(0.5, 4 / 66).setPosition(...S.kartlar[0]).setVisible(false);
    const dal = (z: number, y: number, r: number) => s.add.tileSprite(-1500, y, 4400, 640, 'dalga13').setOrigin(0, 0).setTileScale(PX).setDepth(z).setTint(r); this.denizA = dal(1.1, S.denizUst - 24, 0x9ad4d8); this.denizB = dal(5.2, S.denizUst - 6, 0xffffff); this.gemi = im('gemi0', 3.2).setOrigin(178 / 356, 14 / 224).setScale(PX * 1.08);
    this.tram = im('tram0', 2.7).setOrigin(22 / 670, 6 / 176); this.tramM = im('tramM', 2.71).setOrigin(-528 / 92, -18 / 108); this.dur = im('rayDur', 2.6).setOrigin(0.5, 98 / 104).setPosition(A.kart.x + 34, A.kart.y + 2);
    this.taht = im('semsiye', 8.5, 'dekor').setOrigin(0.5, 0.96).setScale(PX * 0.92); this.kart = S.kartlar.map((_, i) => im(['isk_siyah0', 'isk_kirmizi0', 'isk_siyah1', 'isk_kirmizi1', 'isk_siyah0'][i], 3).setOrigin(0.5, 4 / 66)); this.hanim = im('hanim_dur0', 8.6, 'ekip').setOrigin(66 / 136, 166 / 172).setScale(PX * 0.62); this.pasa = im('pasa0', 8.8, 'dekor').setScale(PX * 0.62);
    this.el2 = im('eldivenB', 3.42).setOrigin(38 / 84, 60 / 104).setVisible(false); this.kol = im('kol', 3.35, 'dekor').setOrigin(0.5, 0); this.avuc = im('avuc0', 3.4).setOrigin(170 / 380, 96 / 170); this.sb = im('sb_ugur', 3.6).setOrigin(0.5, 230 / 240).setScale(PX * 0.74); this.dugum = im('dugum13', 3.7).setOrigin(0.5, 20 / 60).setVisible(false);
    this.gece = s.add.rectangle(-2, -2, 10, 10, 0x05060f).setOrigin(0, 0).setScrollFactor(0).setDepth(3.2).setVisible(false); this.kapan = s.add.rectangle(-2, -2, 10, 10, ISIK13).setOrigin(0, 0).setScrollFactor(0).setDepth(29).setVisible(false);
    // Sökük: yukarı bakan yırtık kenar, altı boşluk
    const kenar = Array.from({ length: 11 }, (_, i) => i - 5).map((i) => s.add.image(0, i * 292, 'sokuk13').setOrigin(150 / 220, 0.5).setScale(0.5)); this.sokuk = s.add.container(0, 0, [s.add.rectangle(-100, 0, 4200, 3400, RENK.hic).setOrigin(1, 0.5), ...kenar]).setRotation(-PI / 2).setDepth(11.7).setVisible(false); this.lif = s.add.graphics().setDepth(11.74);
    this.basaAl();
  }
  private basaAl() { const { veda } = this.d.cikis!; this.isikli = this.isikli.map((_, i) => (i < veda ? 0 : 1)); this.cozuk = this.bagli = false; this.pp = { x: S13.ucus.pasa[0], y: S13.ucus.pasa[1] }; }

  // --- Sahnenin sorduğu şeyler ---
  get gokRengi() { return karis(0x5a3a86, 0x1c1a4a, this.d.cikis!.veda / 4); }
  poz(): Poze | undefined {
    const C = this.d.cikis!, { m, s } = this.d, q = C.son, Z = K.soz; if (C.kurtar) return C.kurtar.t < K.kurtar[1] ? ['kOh', (t) => ({ ...KORKU(t), cok: 18, zip: 0 }), 0.06] : ['kUcar', (t) => ({ ...SEVIN(t * 0.4), zip: 0, yuz: YUZ.sevinc }), 0.08];
    if (C.ucuruluyor && C.veda === 4) return ['kUcar2', (t) => ({ ...SEVIN(t * 0.4), zip: 0, yuz: YUZ.sevinc }), 0.08];
    if (C.ucus.hal === 'ucar') { const v = sinirla(-m.vy / 300, -1, 1); return ['bin13', (t) => BIN(t, v), 0.1]; }
    if (q.hal === 'soz') {
      const t = q.t / (C.kisa ? K.sozKisa : 1); if (t < Z.uzat) return ['tBak', (k) => ({ ...DUR(k), bas: -12 }), 0.2]; if (t >= Z.dener && t < Z.hayir) return ['tIzler', (k) => ({ ...DUR(k), bas: -8, yuz: t < Z.dener + 0.9 ? YUZ.sevinc : { ...YUZ.korku, ag: 0, sasi: 0.25 } }), 0.2]; if (t < Z.dener) return ['tGel', (k) => ({ ...DOKUN(k), yuz: YUZ.sevinc, aF: { ...DOKUN(k).aF, e: [66, -30], h: [122, -58], r: 62 } }), 0.2]; if (t < Z.coz) return ['tBak2', (k) => ({ ...DUR(k), bas: -9, yuz: { ...YUZ.korku, ag: 0, sasi: 0.1 } }), 0.24];
      if (t < Z.cozuldu) return ['tCoz', () => BAGLA(1 - (t - Z.coz) / (Z.cozuldu - Z.coz)), 0.14]; if (t < Z.indi) return ['tDuy', (k) => ({ ...DUR_ACIK(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.55 }, bas: 4 }), 0.12];
      if (t < Z.vardi) { this.yolS += abs(m.x - this.yolX) / 30; this.yolX = m.x; return ['tYuru', () => ({ ...KOS(this.yolS * 2.8, 0.35), mendil: false }), 0.14]; } return t < Z.bagladi + 0.2 ? ['tBagla', (k) => ({ ...DOKUN(k), mendil: false, yuz: YUZ.kurnaz, bas: 8 }), 0.16] : ['tSev', (k) => ({ ...DUR_ACIK(k), yuz: YUZ.sevinc }), 0.14];
    }
    if (this.cozuk && m.yerde && m.atis > 0.24) return ['tDur', (t) => ({ ...DUR_ACIK(t), bas: -10 }), 0.2];
    if (C.vedaT > 0.25 && C.vedaT < 2.4 && m.yerde && abs(m.vx) < 20 && s.durum === 'basta' && m.atis > 0.4) return ['geriBak', (t) => ({ ...DUR(t), bas: 13, yuz: { ...YUZ.kurnaz, kapak: 0.5 } }), 0.22]; return undefined; // veda: durursa aşağı, geride kalana bakar
  }
  /** Eldiven ekranın sol üst köşesine, harflerin altına girdi mi? */
  koseye(kx: number, ky: number, en: number, gorus: number) { const E = this.el; return this.avuc.visible && this.d.cikis!.veda === 4 && !this.d.cikis!.elBekler && E.x - 125 < kx + 0.3 * en && E.x + 180 > kx && E.y - 60 < ky + 0.12 * gorus; }
  /** Kameranın göreceği yer. */
  kadraj(): { x: number; onde: number; gorus: number; oran?: number; ky?: number; kayY?: number; hiz: number } {
    const { m, s } = this.d, C = this.d.cikis!, S = C.s, dis = s.durum !== 'basta', disY = dis ? sinirla((s.y - m.y) * 0.4, -190, 60) : 0;
    if (C.son.hal === 'cikti') { const u = yum(sinirla(C.son.t / 1.5, 0, 1)), g = ara(440, 96, u * u); return { x: OX, onde: 0.5, gorus: g, ky: ara(TP.isik.y + 160, TP.isik.y, u) - g / 2, hiz: 9 }; }
    if (this.tanitim > 0) { const q = yum(sinirla((TANITIM - this.tanitim - BAKIS) / (TANITIM - BAKIS), 0, 1)), u = q * (YOL.length - 1), i = min(YOL.length - 2, Math.floor(u)), w = u - i, g = q < 0.4 ? ara(330, 740, yum(q / 0.4)) : ara(740, 560, yum((q - 0.4) / 0.6)); return { x: ara(YOL[i][0], YOL[i + 1][0], w), onde: 0.5, gorus: g, ky: ara(YOL[i][1], YOL[i + 1][1], w) - g * 0.5, hiz: 60 }; }
    if ((C.son.hal === 'hazir' && s.durum === 'ucuyor') || C.son.hal === 'isikta') return { x: OX, onde: 0.5, gorus: 440, ky: TP.isik.y - 62, hiz: 2.2 }; // son atış: kamera şapkayla birlikte ışığa sokulur
    if (C.son.hal !== 'yok') { const t = C.son.hal === 'soz' ? C.son.t / (C.kisa ? K.sozKisa : 1) : 9, u = yum(sinirla((t - K.soz.hazir + 0.7) / 1.1, 0, 1)); return { x: OX + 6 * (1 - u) - 40 * (1 - u) * yum(sinirla((t - K.soz.indi) / 0.8, 0, 1)), onde: 0.5, gorus: ara(272, 560, u), ky: ara(TP.y - 0.68 * 272, TP.y - 0.82 * 560, u), hiz: 2.8 }; }
    // Vedadan hemen sonra kamera açılır, geride kalan da görünür
    if (C.vedaT < 1.5 && C.veda > 0 && C.veda < 4 && s.durum === 'basta' && !C.binek) { const w = [0, 120, 150, 150][C.veda]; return { x: m.x - w, onde: 0.5, gorus: 540, oran: C.veda === 1 ? 0.32 : C.veda === 3 ? 0.38 : 0.52, hiz: 3.6 }; }
    if (C.ucus.hal === 'ucar') return { x: (S.ucus.x + S.ucus.x2) / 2 + (m.x - (S.ucus.x + S.ucus.x2) / 2) * 0.3, onde: 0.5, gorus: 640, oran: 0.665, hiz: 6 };
    if (C.veda === 4) { const w = yum(sinirla((S.tahtalar[3][0] + 330 - m.x) / 300, 0, 1)); const k4 = yum(sinirla((A.kulis.x + 70 - m.x) / 150, 0, 1)); return { x: ara(m.x - ara(150, 285, k4), OX + 130, w), onde: 0.5, gorus: 560, oran: ara(0.6, 0.68, w), kayY: disY * 0.5, hiz: 5 }; } // son koşu: önü açık, sökük düğmelerin üstünde; sonunda avuç ve ışık görünür
    if (C.veda === 3) return { x: m.x + 130, onde: 0.44, gorus: 500, oran: 0.62, kayY: disY, hiz: 4.4 };
    if (C.veda === 2) return C.kiz.hal === 'bekler' ? { x: m.x + 190, onde: 0.44, gorus: 510, oran: 0.62, kayY: disY, hiz: 4.4 } : { x: m.x + 130, onde: 0.44, gorus: 540, oran: 0.62, kayY: C.kiz.hal === 'cagirir' ? -40 : 0, hiz: 6 };
    if (C.binek && C.tram.hal !== 'bekler') { const w = C.kiz.hal === 'bitti' ? 0 : yum(sinirla((C.tram.t - S.tramvay.sure + 1.7) / 0.75, 0, 1)); return { x: C.tram.yer.x + 350 + 290 * w + (m.x - C.tram.yer.x - 300) * 0.4 - 70 * yum(min(1, this.hamle * 1.4)), onde: 0.42 + 0.08 * w, gorus: 545 + 55 * w, oran: 0.62, hiz: 9 }; }
    if (C.veda === 0) return { x: max(m.x + 170, -200) + (dis ? 60 : 0), onde: 0.44, gorus: 510, oran: 0.66, kayY: disY, hiz: 4.4 };
    return { x: m.x + 150, onde: 0.44, gorus: 490, oran: 0.62, kayY: disY, hiz: 4.4 };
  }

  olay(o: Olay) {
    const { d, p } = this, C = d.cikis!, S = C.s, { m, s } = d, sac = (x: number, y: number, n: number, ad = 'yildiz', g = 1) => { for (let i = 0; i < n; i++) p.at(ad, x + (Math.random() - 0.5) * 30, y, { vx: (Math.random() - 0.5) * 260 * g, vy: -80 - Math.random() * 170 * g, ag: 420, omur: 0.7, don: 300, olcek: 0.55, buyu: -0.4, derinlik: 9.7 }); }, damla = (x: number, n: number, g = 1) => { for (let i = 0; i < n; i++) p.at('duman1', x + (Math.random() - 0.5) * 220, S.denizUst - 4, { vx: (Math.random() - 0.5) * 300 * g, vy: -160 * g - Math.random() * 260 * g, ag: 900, omur: 0.8, olcek: 0.34 + Math.random() * 0.4, buyu: -0.5, derinlik: 5.5 }); };
    if (o === 'dogdu') this.basaAl(); if (o === 'avucTuttu' || o === 'dostTuttu') sac(s.x, s.y - 8, 6); if (o === 'avucAtti' || o === 'dostAtti') { p.duman(m.x, m.y + 4, 8, 0.7); sac(m.x, m.y, 7); } if (o === 'avucKurtardi') { p.duman(m.x, m.y + 20, 6, 0.6); if (m.y > S.denizUst - 20) damla(m.x, 14, 0.8); }
    if (o === 'dostTutar') calar.cal('gerildi13', [1, 0.9, 1.15, 1.3][C.veda - 1] ?? 1); if (o === 'kolCarpti') { calar.cal('bariyereCarpti'); calar.cal('sokukCitir', 0.7, 1.3); this.hamle = 1; const T = C.tram.yer; for (let i = 0; i < 16; i++) p.at(i % 4 ? 'karo' : 'yildiz', T.x + Math.random() * 70, T.y + 10 + Math.random() * 120, { vx: -120 - Math.random() * 160, vy: -120 + Math.random() * 160, ag: 420, omur: 0.9, don: 420, olcek: 0.9, derinlik: 11.9 }); } if (o === 'catiCarpti') { calar.cal('bariyereCarpti', 0.86); calar.cal('pasaUrktu', 1.1, 0.8); for (let i = 0; i < 9; i++) p.at('tuy', m.x + (Math.random() - 0.5) * 40, m.y - 30, { vx: (Math.random() - 0.5) * 260, vy: 40 + Math.random() * 90, ag: 120, omur: 1.2, don: 220, olcek: 0.7, derinlik: 9 }); p.duman(m.x, m.y - 62, 7, 0.7); }
    if (o === 'tahtaTitredi') calar.cal('kartTitredi', 0.8, 0.8); if (o === 'tahtaDustu') { calar.cal('kartDustu', 0.7, 1); const i = C.tahtaT.findIndex((q) => q < 0 && q < -K.kartDoner + 0.05); if (i >= 0) { for (const y of [-1, 1]) this.dusenler.push({ g: this.s.add.image(S.tahtalar[i][0], S.tahtalar[i][1], 'cikis', y < 0 ? 'tahtaL13' : 'tahtaR13').setOrigin(0.5, 10 / 66).setScale(PX).setDepth(2.95), t: 0, yon: y }); p.duman(S.tahtalar[i][0], S.tahtalar[i][1] + 20, 5, 0.6); } }
    if (o === 'kartDustu') { const i = C.kartT.findIndex((q) => q < 0 && q < -K.kartDoner + 0.05); if (i >= 0) this.dusenler.push({ g: this.s.add.image(S.kartlar[i][0], S.kartlar[i][1], 'cikis', i % 4 === 1 ? 'isk_kirmizi0' : 'isk_kirmizi1').setOrigin(0.5, 4 / 66).setScale(PX).setDepth(2.95), t: 0, yon: i % 4 === 1 ? 1 : -1 }); }
    if (o === 'vapurAldi') damla(s.x, 18, 1); if (o === 'vapurAtti') { p.duman(m.x, m.y + 6, 12, 1); sac(m.x, m.y, 9); } if (o === 'kolAsti') { calar.cal('esyaGeldi', 2 ** ([0, 2, 4, 7, 12][C.kollar.filter((w) => w.hal === 1).length - 1] / 12), 1.4); } if (o === 'gitti') { for (let i = 0; i < 16; i++) p.at('yildiz', TP.isik.x, TP.isik.y, { vx: cos(i * 0.393) * 210, vy: sin(i * 0.393) * 150, omur: 0.8, olcek: 0.6, don: 280, derinlik: 9 }); calar.cal('cik', 0.9, 0.8); } if (o === 'tramKalkti') p.konfeti(C.tram.yer.x + 560, C.tram.yer.y - 10, 14, 1.3);
    if (o === 'kartAtildi') { this.hanimAt = 0; const i = C.kiz.serili - 1; this.ucanKart.push({ g: this.s.add.image(0, 0, 'ekip', 'isk_sirt').setScale(PX * 0.9).setDepth(9.6), t: 0, x0: this.hanim.x + 30 * Math.sign(this.hanim.scaleX), y0: this.hanim.y - 56, i }); }
    if (o === 'veda') { const k = C.veda - 1; calar.cal(`veda${k}`); const w = [this.gemi, this.tram, this.hanim, this.pasa][k]; for (let i = 0; i < 3; i++) p.at('kupa', w.x + (k === 1 ? 560 : 0) + (i - 1) * 16, w.y - (k > 1 ? 80 : 20), { vx: (i - 1) * 26, vy: -60 - i * 12, ag: -20, omur: 1.7, don: 40, olcek: 0.8, derinlik: 9.6 }); }
    if (o === 'tepede') { p.konfeti(m.x, m.y - 30, 12, 1); calar.cal('soz13'); } if (o === 'isigaVardi') calar.sondur('soz13', 0.5); if (o === 'mendilCozuldu') this.cozuk = true; if (o === 'sozVerdi') { this.bagli = true; for (let i = 0; i < 9; i++) p.at(i % 3 ? 'yildiz' : 'kupa', this.dugum.x, this.dugum.y, { vx: cos(i * 0.7) * 90, vy: sin(i * 0.7) * 80 - 40, ag: 60, omur: 1.1, don: 200, olcek: 0.6, derinlik: 9.6 }); }
  }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d } = this, C = d.cikis!, gor = (x: number, y: number, w = 90, h = 90) => x + w > kx && x - w < kx + en && y + h > ky && y - h < ky + gorus; if (d.durum === 'bitti') return this.gizle();
    this.isikli.forEach((v, i) => { this.isikli[i] = max(0, min(1, v + (C.veda > i || (i === 4 && C.son.hal === 'cikti') ? -dt / (i === 4 ? 0.8 : 3.4) : dt))); }); { const u = C.son.hal === 'cikti' ? C.son.t : -1; this.gece.setVisible(u >= 0).setSize(sabitEn * oran + 4, 344 * oran).setDisplaySize(sabitEn * oran + 4, 344 * oran).setAlpha(0.86 * yum(sinirla(u / 0.7, 0, 1))); this.kapan.setVisible(u > 1).setSize(sabitEn * oran + 4, 344 * oran).setDisplaySize(sabitEn * oran + 4, 344 * oran).setAlpha(yum(sinirla((u - 1) / 0.5, 0, 1))); }
    for (const q of this.sabit) { const v = q.x + q.en > kx - 30 && q.x < kx + en + 30 && q.y + 90 > ky - 20 && q.y < ky + gorus + 20; q.g.setVisible(v); if (v) q.g.setTint(this.ton(q.kat, 0.5)); }
    this.isikCiz(t, kx, ky, en, gorus, sabitEn, oran); this.manzaraCiz(kx, ky, gorus, sabitEn, oran); this.fener.forEach((g, i) => { const v = this.isikli[i], [, x, y, r] = FENER[i]; g.setVisible(v > 0.01 && gor(x, y, r, r)).setAlpha(0.34 * v * (1 + 0.05 * sin(t * 2.1 + i * 2) + (v < 1 && v > 0.1 ? 0.35 * sin(t * 31) * (1 - v) : 0))); });
    this.gemiCiz(t, dt, gor); this.tramCiz(t, dt, gor); this.kizCiz(t, dt, gor); this.pasaCiz(t, dt, gor); this.elCiz(t, dt, gor); this.kapan2Ciz(t, dt); this.sokukCiz(t, dt, kx, ky, en, gorus); this.engelCiz(t, dt, gor); this.tahtaCiz(t, gor); this.cagriCiz(t); this.hizCiz(t, dt, kx, ky, en, gorus);
    if ((this.tozT -= dt) < 0) { this.tozT = 0.16; this.p.at('toz', kx + Math.random() * en, ky + gorus * (0.3 + Math.random() * 0.7), { vy: -30 - Math.random() * 34, vx: 8 - Math.random() * 16, omur: 2.4, olcek: 0.6, derinlik: -4 }); }
  }
  /** Sökük, kola çarpanın üstüne atılır: 1'den 0'a söner. */ private hamle = 0;
  /** Tramvayın yokuştaki duruşu: tekerlerinin bastığı iki ray noktasından. */
  private egim() {
    const { tram } = this.d.cikis!, S = S13.tramvay, u = tram.u, h = 225, a = rayda(S, max(0, u - h / S.dx)), b = rayda(S, min(1, u + h / S.dx)), uc = yum(sinirla((min(u, 1 - u) * S.dx) / 130, 0, 1)); return { tan: ((b.y - a.y) / (2 * h)) * uc, ek: ((a.y + b.y) / 2 - rayda(S, u).y) * uc };
  }
  /** Kurallarda çatı düzdür; görünürde yokuştaki tramvayla birlikte eğilir. x'teki çatı ne kadar aşağıda ya da yukarıda. */
  kay(x: number, hep = false) { const C = this.d.cikis!, T = C.tram; if (T.hal !== 'gider' || (!hep && !C.binek)) return 0; const e = this.egim(); return e.ek + (x - T.yer.x - T.yer.en / 2) * e.tan; }
  /** Feneri sönen dostun rengi. en: en karanlıkta bile kalan aydınlık. */
  private ton(kat: number, en = 0.3) { return karis(RENK.sonuk, 0xffffff, ara(en, 1, this.isikli[kat])); }
  private gizle() { for (const q of this.sabit) q.g.setVisible(false); for (const g of [this.kuyu, this.ay, this.hale, this.huzme, ...this.fener, ...this.manzara, this.denizA, this.denizB, this.gemi, this.tram, this.tramM, this.dur, this.hanim, this.taht, ...this.kart, this.pasa, this.avuc, this.kol, this.sb, this.el2, this.dugum, this.sokuk, this.gece, this.kapan, this.cagri, this.yerSapka, this.yerZemin, ...this.harfZemin, ...this.tahta, this.hayal, ...this.bariyer.flatMap((q) => [q.k, q.d])]) g.setVisible(false); this.lif.clear(); this.ruzgar.clear(); }

  /** Işık: uzaktayken ekranın tepesinde küçük bir ay, yaklaştıkça büyür; tepede gerçek yerindedir. Pililer hep ona toplanır. */
  private isikCiz(t: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const C = this.d.cikis!, L = TP.isik, olc = gorus / 340, R = gorus * 0.37, D = ky + gorus / 2 - L.y, u = D < R ? 1 : max(0, 1 - (D - R) / 4300), yk = D < R ? 1 : ara(0.26, 0.86, u ** 3), dx = (L.x - kx - en / 2) * (D < R ? 1 : 0.03 + 0.97 * max(0, 1 - (D - R) / 500) ** 2);
    const cik = C.son.hal === 'cikti', z = cik ? 3.3 : -28.5; this.ay.setDepth(z); this.hale.setDepth(cik ? 3.25 : -28.7); const x = (en / 2 + sinirla(dx, -en * 0.42, en * 0.42)) / olc, y = (gorus / 2 - min(D, R)) / olc, b = oran, var_ = C.son.hal === 'isikta' ? 0.5 + 0.5 * sin(t * 9) : 0, son_ = 1, v = C.veda / 4, nabiz = 1 + 0.02 * sin(t * 1.7) + 0.05 * var_;
    this.kuyu.setVisible(true).setPosition(x * b, y * b).setScale(((sabitEn * 2.3) / 1012) * b * (1 + 0.5 * u)).setAngle(t * 1.1).setTint(karis(0x9c8cbc, 0x5f5a98, v)); this.ay.setVisible(true).setPosition(x * b, y * b).setScale(PX * yk * nabiz * b * (0.86 / olc) * 1.35).setAngle(-t * 4).setAlpha(0.3 + 0.7 * son_);
    this.hale.setVisible(true).setPosition(x * b, y * b).setScale((0.5 + 1.25 * yk) * nabiz * b).setTint(0xffc98a).setAlpha((0.13 + 0.09 * v + 0.2 * var_ + (cik ? 0.3 * min(1, C.son.t) : 0)) * son_); this.huzme.setVisible(true).setPosition(x * b, y * b).setDisplaySize((130 + 190 * yk) * b, (344 - y) * b).setAlpha((0.07 + 0.1 * yk) * son_);
  }
  private manzaraCiz(kx: number, ky: number, gorus: number, sabitEn: number, oran: number) {
    const my = ky + gorus * 0.62, kat = (i: number) => yum(sinirla((KATY[i] - my + 90) / 180, 0, 1)) * (i < 4 ? 1 - yum(sinirla((KATY[i + 1] - my + 90) / 180, 0, 1)) : 1);
    this.manzara.forEach((g, i) => { const u = MANZARA[i], w = kat(u.kat) * ara(0.12, 1, this.isikli[u.kat]); g.setVisible(w > 0.01); if (w <= 0.01) return; g.setAlpha(u.a * w).setScale(oran).setTint(karis(RENK.sonuk, u.renk, ara(0.25, 1, this.isikli[u.kat]))); if (u.duvar) { g.setPosition(-2, -4 * oran).setSize(sabitEn + 6, 344); g.tilePositionX = kx * u.k * u.olcek; g.tilePositionY = ky * u.k * u.olcek; return; } const y = max(u.yer - sinirla((ky + 0.62 * gorus - u.y) * u.k * 0.7, -190, 190), 343 - u.h); g.setPosition(-2, y * oran).setSize(sabitEn + 6, u.h - 2); g.tilePositionX = kx * u.k * u.olcek; g.tilePositionY = 2; });
  }

  // --- Dostlar ---

  private gemiCiz(t: number, dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!, q = C.gecitler[0], v = gor(330, S13.denizUst + 200, 2200, 400); this.denizA.setVisible(v); this.denizB.setVisible(v); this.gemi.setVisible(v); if (!v) return; const r = karis(RENK.sonuk, 0xffffff, ara(0.4, 1, this.isikli[0])); this.denizA.setTint(karis(0x24305e, 0x9ad4d8, this.isikli[0])); this.denizB.setTint(r);
    this.denizA.tilePositionX = -t * 26 * 3; this.denizB.tilePositionX = t * 34 * 3; this.denizA.y = S13.denizUst - 24 + 3 * sin(t * 1.4); this.denizB.y = S13.denizUst - 6 + 2.4 * sin(t * 1.8 + 1); const attı = q.hal === 'atar' ? cos(q.t * 16) * Math.exp(-q.t * 4) : 0, veda = C.veda === 1 && C.vedaT < 2.2;
    this.gemi.setPosition(q.x, q.y + 4 * sin(t * 1.6) + 16 * attı).setAngle(3 * sin(t * 1.3) + (q.hal === 'tutar' ? 5 * sin(q.t * 9) * Math.exp(-q.t * 1.6) : 0)).setFrame(q.hal !== 'bekler' || veda ? 'gemi1' : 'gemi0').setTint(this.ton(0)); if ((q.hal === 'tutar' || veda) && Math.random() < dt * 14) this.p.at('duman1', q.x + (Math.random() - 0.5) * 16, q.y - 8, { vy: -90, vx: (Math.random() - 0.5) * 50, omur: 0.9, olcek: 0.4, buyu: 1, derinlik: 3.1 });
  }
  private tramCiz(t: number, dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!, T = C.tram, x = T.yer.x, y = T.yer.y, v = gor(x + 300, y + 60, 380, 130), gider = T.hal === 'gider'; const gul = gider || (C.veda === 2 && C.vedaT < 2); this.tram.setVisible(v); this.tramM.setVisible(v && gul); this.dur.setVisible(gor(this.dur.x, this.dur.y)).setTint(this.ton(2)); if (!v) return;
    const eg = gider ? this.egim() : { tan: 0, ek: 0 }, ac = Math.atan(eg.tan); this.tram.setPosition(x + 300 * (1 - cos(ac)), y + (gider ? eg.ek - 300 * sin(ac) : 1.4 * sin(t * 2.4))).setAngle((ac * 180) / PI + (gider ? 0.35 * sin(t * 11) : 0)).setTint(this.ton(1)); this.tramM.setPosition(this.tram.x, this.tram.y).setAngle(this.tram.angle).setTint(this.ton(1));
    if (gider && (this.bulut -= dt) < 0) { this.bulut = 0.05; const bx = x + 40 + Math.random() * 480; this.p.at('duman1', bx, y + 156 + this.kay(bx, true), { vx: -170, vy: 30, omur: 0.8, olcek: 0.6, buyu: 0.7, derinlik: 2.6 }); this.p.at('yildiz', x - 10 - Math.random() * 40, y + 40 + Math.random() * 110, { vx: -90, vy: 10, omur: 1.3, olcek: 0.5, don: 260, buyu: -0.3, derinlik: 2.5 }); }
  }
  /** Karo Kızı: şapkayı tutar, Mualla'nın önüne kart serer; deste bitince cebini yoklar, son kartını da serer. */
  private kizCiz(t: number, dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!, Q = C.kiz, S = C.s, { m } = this.d, h = this.hanim; this.hanimAt += dt; C.kartlar.forEach((q, i) => { const g = this.kart[i], v = q.x > -1e5 && gor(q.x + 56, q.y), u = i === Q.serili - 1 ? sinirla((Q.t - 0.16) / 0.2, 0, 1) : 1; g.setVisible(v && (i < Q.serili - 1 || Q.t > 0.18)); if (!v) return; const us = this.d.tasiyan === q && m.yerde ? 3 : 0, tit = C.kartT[i] > 0 ? C.kartT[i] / K.kartDurur : 0; g.setAngle(tit ? (1.5 + 3.5 * tit) * sin(t * 46) : 0).setPosition(q.x + K.kartEn / 2 + tit * 1.6 * sin(t * 53), q.y + us + 5 * tit * tit).setScale(PX * (1.34 - 0.3 * u), PX * (1.5 - 0.5 * u)).setTint(this.ton(2)); });
    this.dusenler = this.dusenler.filter((k) => { k.t += dt; k.g.y += (60 + 900 * k.t) * dt; k.g.x += k.yon * 40 * dt; k.g.setAngle(k.yon * 210 * k.t); if (k.t < 1.4) return true; k.g.destroy(); return false; });
    this.ucanKart = this.ucanKart.filter((k) => { k.t += dt / 0.22; const q = C.kartlar[k.i], u = min(1, k.t); k.g.setPosition(ara(k.x0, q.x + 56, u), ara(k.y0, q.y + 10, u) - 30 * sin(PI * u)).setAngle(u * 420).setScale(PX * 0.9, PX * (0.9 - 0.55 * u)); if (u < 1) return true; k.g.destroy(); return false; });
    const i = max(0, Q.serili - 1), [cx, cy] = S.kartlar[i], bek = Q.hal === 'bekler' || Q.hal === 'tutar', G = C.gecitler[1], cag = Q.hal === 'cagirir'; let hx = bek ? S.kiz[0] : cag ? G.x - 34 : min(cx + 122, A.dam.x - 90), hy = (bek ? S.kiz[1] : cag ? G.y + 34 : cy - 52) + 6 * sin(t * 2.2); if (abs(h.x - hx) + abs(h.y - hy) > 1400) h.setPosition(hx, hy); if (C.veda >= 3) { hx = A.dam.x - 78; hy = A.dam.y + 92 + 3 * sin(t * 2.2); } const e = 1 - Math.exp(-dt * 4.6); h.x += (hx - h.x) * e; h.y += (hy - h.y) * e;
    { const v2 = C.kizda && this.d.s.durum !== 'yerde', u = t % 1.7; this.hayalA += ((v2 ? 1 : 0) - this.hayalA) * (1 - Math.exp(-dt * 5)); this.hayal.setVisible(this.hayalA > 0.02 && !Q.serili).setAlpha(this.hayalA * (0.2 + 0.34 * (u > 0.45 ? Math.exp(-(u - 0.45) * 2.2) : 0))); }
    const v = gor(h.x, h.y - 40, 120, 140), veda = C.veda >= 3, arar = cag && Q.t < 0.55, acar = cag && !arar; h.setVisible(v); const kal = (this.siper += ((veda ? 1 : 0) - this.siper) * (1 - Math.exp(-dt * 5))); this.taht.setVisible(v).setPosition(h.x - 20 * Math.sign(h.scaleX) * (1 - kal), h.y - 44 + 52 * kal).setAngle((-12 * Math.sign(h.scaleX) + 4 * sin(t * 2.2)) * (1 - kal) + 180 * kal + (veda ? 2.4 * sin(t * 31) : 0)).setTint(this.ton(2)); if (!v) return; // geride kalınca şemsiyesini ters çevirip söküğe siper eder
    h.setFrame(arar ? 'hanim_panik' : acar ? (G.hal === 'bekler' && t % 0.9 < 0.4 ? 'hanim_dur1' : 'hanim_gul') : this.hanimAt < 0.34 ? (this.hanimAt < 0.12 ? 'hanim_at0' : 'hanim_at1') : veda ? (C.vedaT < 0.8 ? 'hanim_gul' : 'hanim_panik') : Q.hal === 'tutar' ? 'hanim_gul' : bek ? (t % 1.7 < 0.2 ? 'hanim_at0' : t % 1.7 < 0.55 ? 'hanim_at1' : sin(t * 5) > 0.2 ? 'hanim_dur0' : 'hanim_dur1') : 'hanim_dur0').setScale(PX * 0.62 * (m.x > h.x ? 1 : -1), PX * 0.62).setAngle(arar ? 3 * sin(t * 26) : acar ? 7 * sin(t * 7) : veda ? 5 * sin(t * 6) * this.isikli[2] : 0).setTint(this.ton(2));
  }
  /** Paşa: sırtında taşır, yükseldikçe yorulur, son adaya güç bela konar. Mualla gidince peşinden uçmayı dener, olmaz. */
  private pasaCiz(t: number, dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!, S = C.s, { m } = this.d, P = this.pp, g = this.pasa, ucar = C.ucus.hal === 'ucar', yor = C.yorgun, tuttu = C.tutan === 'pasa', kon: [number, number] = [A.kulis.x + 46, A.kulis.y - 19]; let hx = S.ucus.pasa[0], hy = S.ucus.pasa[1] + 5 * sin(t * 5), k = 6, havada = true, dene = 0;
    if (ucar) { hx = m.x; hy = m.y - 4 + yor * 7 * abs(sin(t * 9)); k = 60; } else if (C.ucus.hal === 'bitti') {
      // Üç kez dener: her seferinde biraz daha az yükselir
      const uzak = C.veda === 4 && m.x < A.kulis.x - 120 && C.sokuk.y > A.kulis.y + 30, q = uzak ? (this.pasaT += dt) : (this.pasaT = 0), i = Math.floor(q / 1.9), w = (q % 1.9) / 1.9; dene = 0; void i; void w; [hx, hy] = kon; hy -= dene * [190, 130, 64][min(2, i)]; hx -= dene * 40; k = 7; havada = dene > 0.05 || hypot(P.x - hx, P.y - hy) > 14 || hy < kon[1] - 6;
    }
    if (abs(P.x - hx) + abs(P.y - hy) > 1500) { P.x = hx; P.y = hy; } const e = 1 - Math.exp(-dt * k); P.x += (hx - P.x) * e; P.y += (hy - P.y) * e; const cirp = sin(t * (ucar ? 34 - 12 * yor : dene ? 38 : 27)) > 0, v = gor(P.x, P.y, 80, 80); g.setVisible(v); if (!v) return;
    g.setFrame(havada ? (cirp ? 'pasa2' : 'pasa3') : sin(t * 7) > 0.2 ? 'pasa1' : 'pasa0').setPosition(P.x, P.y).setFlipX(ucar ? m.yon > 0 : m.x > P.x).setAngle(ucar ? (m.yon > 0 ? -24 : 24) + sinirla(m.vx * 0.05, -14, 14) + yor * 6 * sin(t * 17) : tuttu ? 6 * sin(t * 14) : dene ? -14 : 0).setScale(PX * (ucar ? 0.92 : 0.66)).setTint(C.veda > 3 ? this.ton(3, 0.55) : karis(0xffffff, 0xffc2b4, ucar ? yor * 0.7 : 0));
    if (((ucar && yor > 0.25) || dene > 0.5) && Math.random() < dt * 9) this.p.at('duman1', P.x + (Math.random() - 0.5) * 40, P.y - 10, { vx: (Math.random() - 0.5) * 120, vy: -40, ag: 260, omur: 0.5, olcek: 0.2, derinlik: 9 }); if (ucar && Math.random() < dt * 5) this.p.at('tuy', P.x, P.y, { vx: (Math.random() - 0.5) * 60, vy: 40, omur: 1.4, don: 120, olcek: 0.6, derinlik: 8 });
  }
  private pasaT = 0;
  /** Eldiven: düşeni tutar, tepede avcunu açıp bekler. Sihirbaz avcundadır. */
  private elCiz(t: number, dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!, Q = C.kurtar, { m } = this.d, E = this.el; let x = OX, y = TP.y, k = 1.15, aci = 0, kare = 'avuc0', kolA = -90, hiz = 7;
    if (Q) { const [a, b] = K.kurtar, u = Q.t < a ? 1 - Q.t / a : 0, g = max(0, Q.t - b); x = Q.x0; y = Q.t < b ? m.y + 90 * u * u : Q.y0 + 46 - 60 * sin(min(1, g / 0.16) * 1.57) + 900 * max(0, g - 0.16) ** 2; k = 0.74; aci = 6; kare = Q.t < b ? 'avuc1' : 'avuc0'; kolA = -52; hiz = 99; }
    else { const S = C.son, w = S.hal === 'soz' ? S.t / (C.kisa ? K.sozKisa : 1) : -1, Z = K.soz; y += 1.6 * sin(t * 2); if (w > Z.cozuldu + 0.35 && w < Z.indi) { kare = 'avuc1'; y += 1.1 * sin(t * 44); } if (S.hal === 'yok' && C.veda === 4) { kolA = -99; aci = -8; } if (C.tutan === 'tepe') y += 5 * Math.exp(-C.tutmaT * 6) * sin(C.tutmaT * 20); }
    const uzak = hypot(E.x - x, E.y - y) > 2600, e = uzak ? 1 : 1 - Math.exp(-dt * hiz); E.x += (x - E.x) * e; E.y += (y - E.y) * e; E.k += (k - E.k) * (uzak ? 1 : 1 - Math.exp(-dt * 6)); const ed = Q || uzak ? 1 : 1 - Math.exp(-dt * 11); this.elAci += (aci - this.elAci) * ed; this.kolAci += (kolA - this.kolAci) * ed; aci = this.elAci; kolA = this.kolAci; const v = gor(E.x + 60, E.y, 420, 240), r = (aci * PI) / 180, kx = E.k; this.avuc.setVisible(v).setFrame(kare).setPosition(E.x + 6, E.y).setScale(PX * kx).setAngle(aci).setDepth(3.4); this.kol.setVisible(v).setDepth(3.35).setPosition(E.x + (6 + (184 * cos(r) - 14 * sin(r)) * kx), E.y + (184 * sin(r) + 14 * cos(r)) * kx).setAngle(kolA + aci).setScale(PX * kx, PX * kx * 5);
    // Avuçta bekleyen sihirbaz
    const S = C.son, Z = K.soz, w = S.hal === 'soz' ? S.t / (C.kisa ? K.sozKisa : 1) : S.hal === 'yok' ? -1 : 9, sv = v && !Q, sbY = 70 * sin(r), gitti = S.hal === 'cikti', r2 = this.ton(4, 0.34); this.avuc.setTint(Q ? 0xffffff : r2); this.kol.setTint(Q ? 0xffffff : r2); this.sb.setVisible(sv).setTint(r2);
    const dn = (w - Z.dener) / 0.5, sic = w > Z.dener && w < Z.hayir && dn < 2 ? abs(sin(PI * dn)) * (dn < 1 ? 40 : 22) : 0; if (w > Z.dener && w - dt < Z.dener + 0.5 && w >= Z.dener + 0.5) this.p.toz(E.x + 70, E.y, 1);
    if (sv) this.sb.setPosition(E.x + 70, E.y + 2 + sbY - sic - (w < 0 ? 5 * abs(sin(t * 3)) : 0)).setFrame(w < Z.dener ? 'sb_ugur' : w < Z.hayir ? 'sb_goster' : w < Z.vardi ? 'sb_kalp' : w < Z.hazir - 0.2 ? 'sb_goz' : S.hal === 'hazir' && S.t < 1.5 ? 'sb_goster' : 'sb_veda').setAngle(w > Z.hayir + 0.1 && w < Z.coz - 0.2 ? 5 * sin(t * 13) : w < 0 || w > Z.bagladi ? (gitti ? 0 : 2 * sin(t * 5)) + (C.veda === 4 && S.hal === 'yok' ? aci * 0.7 : 0) : 0).setScale(PX * 0.74, PX * 0.74 * (1 + 0.012 * sin(t * 2.6)));
    const elde = S.hal === 'soz' && w > Z.cozuldu + 0.1 && !this.bagli; this.dugum.setVisible(sv && (this.bagli || elde)).setTint(r2).setDepth(elde ? 9.4 : 3.7).setPosition(elde ? m.x + 15 * m.yon : E.x - 118 * kx, elde ? m.y - 38 : E.y - 13 * kx).setScale(PX * (elde ? 0.52 : 0.86)).setAngle(-8 + 5 * sin(t * 3));
  }
  private k2 = { x: 0, y: 0, gel: 0 }; private elAci = 0; private kolAci = -90; private hizA = 0;
  /** Tramvayın hızı: yanlardan akan rüzgâr çizgileri. */
  private hizCiz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number) {
    const C = this.d.cikis!, v = C.binek && C.tram.hal === 'gider'; this.hizA += ((v ? 1 : 0) - this.hizA) * (1 - Math.exp(-dt * 4)); const A2 = this.hizA, L = this.ruzgar.clear(); if (A2 < 0.05) return;
    for (let i = 0; i < 11; i++) { const hiz = 1300 + 90 * ((i * 7) % 9), boy = 70 + 22 * (i % 5), x = kx + en - ((t * hiz + i * 431) % (en + 300)), y = ky + gorus * (((i * 0.137 + Math.floor((t * hiz + i * 431) / (en + 300)) * 0.31) % 1) * 0.86 + 0.03); L.lineStyle(2, 0xfff3dc, 0.42 * A2).lineBetween(x, y, x + boy, y); }
  }
  private dusenler: { g: Resim; t: number; yon: number }[] = []; private siper = 0;
  /** Bariyer kolları: çatıyla aynı boyda karşılar, direği arkadadır. */
  private engelCiz(t: number, _dt: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    const C = this.d.cikis!; C.kollar.forEach((q, i) => { const { k, d } = this.bariyer[i], { x, yuk } = C.s.tramvay.kollar[i], v = gor(x, q.y, 60, 260), on = C.binek && !q.hal && x - this.d.m.x < 700; k.setVisible(v); d.setVisible(v); if (!v) return; const r = this.ton(1), T = C.tram.yer, w = C.tram.hal === 'gider' ? yum(sinirla(min(x - T.x + 60, T.x + T.en + 60 - x) / 60, 0, 1)) : 0, ky = C.s.tramvay.kollar[i].y, qy = ky + (T.y + this.kay(x, true) - ky) * w; k.setPosition(x, qy - yuk + 3 + (on ? 0.8 * sin(t * 30) : 0)).setScale(PX * 1.12).setAngle(q.hal === 2 ? 14 : 0).setTint(on && sin(t * 11) > 0 ? 0xffffff : r); if (C.s.tramvay.kollar[i].ust) d.setOrigin(0.5, 0.97).setScale(PX, PX * 1.5).setPosition(x, qy - yuk - 8).setTint(r); else d.setPosition(x, qy - yuk + 9).setTint(r); /* üstten geçen kol yukarıdan sarkar */ });
  }
  /** Şapkanın atılacağı yer hep aynı işareti taşır: dikişle çizilmiş boş bir şapka, arkasında usulca açılıp kapanan ışık. */
  private cagriCiz(t: number) {
    const C = this.d.cikis!, { m, s } = this.d, G = C.siradaki, hazir = s.durum === 'basta' && (m.yerde || C.veda === 4) && !C.mesgul, isikta = C.son.hal === 'hazir', q: [number, number] | undefined = !hazir ? undefined : C.son.hal === 'hazir' ? (C.son.t > 0.5 ? [TP.isik.x, TP.isik.y] : undefined) : C.pasada ? [this.pp.x, this.pp.y - 30] : C.kizda ? [this.hanim.x + 44, this.hanim.y - 34] : C.tepeAltinda ? (hypot(this.el.x - OX, this.el.y - TP.y) < 70 ? [this.el.x - 18, this.el.y - 24] : undefined) : C.elBekler ? (this.k2.gel > 0.9 ? [this.k2.x - 3, this.k2.y - 12] : undefined) : G === 1 ? [this.hanim.x + 34, this.hanim.y - 40] : G >= 0 ? [C.gecitler[G].x, C.gecitler[G].y - 22] : undefined; if (q) { this.cagri.setPosition(q[0], q[1] + 10); this.yerSapka.setPosition(q[0], q[1] + 2.5 * sin(t * 3.2)); this.yerZemin.setPosition(q[0], q[1] - 6 + 2.5 * sin(t * 3.2)); }
    this.cagriA += ((q ? 1 : 0) - this.cagriA) * 0.08; this.cagri.setVisible(this.cagriA > 0.02).setAlpha(this.cagriA * (0.15 + 0.1 * sin(t * 4.4))).setScale(0.9 + 0.12 * sin(t * 4.4)); this.yerZemin.setVisible(this.cagriA > 0.02).setAlpha(0.8 * this.cagriA); this.yerSapka.setVisible(this.cagriA > 0.02).setAlpha(this.cagriA).setScale(PX * (isikta ? 1.45 : C.veda === 4 ? 1.15 : 1) * (0.96 + 0.08 * sin(t * 4.4))).setAngle(4 * sin(t * 2.1)); if (isikta) this.yerZemin.setAlpha(this.cagriA); this.yerZemin.setScale(isikta ? 1.5 : 1.1);
  }
  private cagriA = 0; private hayalA = 0;
  /** Son koşunun tahtaları: basınca sarsılır, sonra boşluğa düşer. */
  private tahtaCiz(t: number, gor: (x: number, y: number, w?: number, h?: number) => boolean) {
    this.harfZemin.forEach((g, i) => g.setVisible(!this.d.harfler[i] && this.tanitim <= 0)); // harfler parlak ışıkta kaybolmasın
    const C = this.d.cikis!; C.tahtalar.forEach((q, i) => { const [x, y] = C.s.tahtalar[i], g = this.tahta[i], v = q.x > -1e5 && gor(x, y, 90, 70), u = C.tahtaT[i] > 0 ? C.tahtaT[i] / C.s.tahtalar[i][2] : 0; g.setVisible(v); if (v) g.setPosition(x + u * 2 * sin(t * 57), y + 5 * u * u + (u ? 0 : 1.6 * sin(t * 1.8 + i))).setAngle(u ? (2 + 4 * u) * sin(t * 49) : 0).setTint(this.ton(4)); });
  }
  private sokukCiz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number) {
    const C = this.d.cikis!, Q = C.sokuk, g = this.sokuk, { p } = this, L = this.lif.clear(), { yan } = Q, gerilir = Q.hal === 'tutuldu' || Q.bekle > 0, ham = (this.hamle = max(0, this.hamle - dt * 1.5)), at = 62 * ham * abs(sin(ham * PI * 1.5)), dal = (gerilir ? 1.6 * sin(t * 40) : 6 * sin(t * 7)) + (yan ? at : -at), u = yan ? Q.x - 26 + dal : Q.y + 26 + dal, v = Q.hal !== 'yok' && (yan ? u > kx - 90 : u < ky + gorus + 80); g.setVisible(v); if (!v) return;
    if (yan) g.setRotation(0).setPosition(u, Math.round((ky + gorus / 2) / 292) * 292); else g.setRotation(-PI / 2).setPosition(Math.round((kx + en / 2) / 292) * 292, u);
    const V = Phaser.Math.Vector2, a0 = yan ? ky : kx, a1 = yan ? ky + gorus : kx + en; for (let b = Math.floor(a0 / 146) - 1; b * 146 < a1 + 60; b++) { const boy = 40 + 30 * abs(sin(b * 2.3)), nn = [0, 1, 2, 3, 4].map((q) => { const a = b * 146 + 40 * sin(b * 3.7) + q * q * 2.4 * sin(t * 9 - q * 1.1 + b * 1.7) + 5 * sin(t * 6 + b), h = 16 + (q * boy * (1 + 1.7 * ham)) / 4; return yan ? new V(u + h, a) : new V(a, u - h); }); for (const [w, r] of [[5, RENK.koyu], [2.8, RENK.altin]]) L.lineStyle(w, r, 1).strokePoints(nn); }
    const fark = yan ? this.d.m.x - Q.x : Q.y - this.d.m.y, gelir = Q.hal === 'gelir' && Q.bekle <= 0; this.citir -= dt; if (gelir && this.citir < 0 && fark < 560) { this.citir = 0.42; const w = sinirla(1 - (fark - 60) / 480, 0.1, 1); calar.cal('sokukCitir', 0.9 + 0.25 * w, w); }
    if (gelir && Math.random() < dt * 22) { const a = a0 + Math.random() * (a1 - a0); p.at(Math.random() < 0.5 ? 'toz' : 'karo', yan ? u : a, yan ? a : u, { vx: yan ? 120 + Math.random() * 90 : (Math.random() - 0.5) * 80, vy: yan ? (Math.random() - 0.5) * 80 : -120 - Math.random() * 90, ag: 260, omur: 0.8, don: 300, olcek: 0.6, derinlik: 11.8 }); }
  }
  /** Son koşuda Eldiven küçülüp yanına gelir: şapkayı havada kapar, içinden çıkanı kolunu savurup yukarı fırlatır, önden tepeye uçar. */
  private kapan2Ciz(t: number, dt: number) {
    const C = this.d.cikis!, G = C.gecitler[2], g = this.el2, K2 = this.k2, bekler = C.elBekler, atar = !bekler && G.hal === 'atar' && G.t < 1.2, v = C.veda === 4 && !C.kurtar && (bekler || atar); if (!v) { g.setVisible(false); K2.gel = 0; return; }
    K2.gel = min(1, K2.gel + dt / 0.7); const s = atar ? yum(min(1, G.t / 0.2)) : 0, uc = atar ? max(0, G.t - 0.22) : 0, tut = G.hal === 'tutar' ? Math.exp(-G.t * 5) * sin(G.t * 26) : 0, gir = (1 - K2.gel) ** 2;
    K2.x = G.x - 70 * s - 900 * uc * uc + 190 * gir; K2.y = G.y + 6 * sin(t * 2.8) * (1 - s) + 8 * tut - 40 * s - 1500 * uc * uc - 330 * gir; g.setVisible(true).setPosition(K2.x, K2.y).setAngle(6 * sin(t * 2.1) * (1 - s) + 7 * tut + 24 * sin(min(1, G.hal === 'atar' ? G.t / 0.09 : 0) * PI) - 46 * s).setScale(PX * 1.34 * (1 + 0.06 * tut), PX * 1.34 * (1 - 0.06 * tut));
    if (atar && G.t - dt <= 0) for (let i = 0; i < 9; i++) this.p.at('toz', K2.x, K2.y - 20, { vx: -60 - Math.random() * 160, vy: -160 - Math.random() * 160, omur: 0.7, olcek: 0.9, derinlik: 3.3 });
  }
  /** Şapka bir dosttayken ya da ışığa uçarken nasıl durur. */
  sapkaDuzelt(sp: Resim, t: number) {
    const C = this.d.cikis!, { s } = this.d; if (C.son.hal === 'cikti') { sp.setVisible(false); return; } if (s.durum === 'tutuldu') { if (C.tutan === 'isik') { sp.setVisible(true).setFrame('sapka').setOrigin(0.5, 0.5).setPosition(TP.isik.x, TP.isik.y + 3 * sin(t * 4)).setScale(PX * 0.34).setAngle(t * 90).setDepth(-18.8); return; } sp.setDepth(8).setAngle(C.tutan === 'pasa' ? 8 * sin(t * 12) : 3 * sin(t * 5)); if (C.tutan === 'pasa') sp.setY(s.y + 34); if (C.tutan === 'kiz' || (C.tutan === 'gecit' && C.no === 1)) sp.setPosition(this.hanim.x + 34, this.hanim.y - 4); if (C.tutan === 'gecit' && C.no === 2) sp.setPosition(this.k2.x - 3, this.k2.y + 2).setDepth(3.45); }
    else if (s.durum !== 'basta' && C.binek) sp.y += this.kay(s.x);
    else if (s.durum === 'ucuyor' && C.son.hal === 'hazir') { const u = sinirla((TP.y - s.y) / (TP.y - TP.isik.y), 0, 1); sp.setScale(PX * ara(0.8, 0.34, u)); }
  }
}
