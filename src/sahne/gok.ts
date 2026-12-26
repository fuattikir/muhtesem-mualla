import * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import { GOK } from '../oyun/olcu';
import type { Dunya, Olay } from '../oyun/dunya';
import { calar, GORUS, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
/** Eşyaların tutunma noktası: basılan yüzün resimdeki yeri [genişlik, yükseklik, x, y]. */
const ESYA: Record<string, [number, number, number, number]> = { semsiye: [122, 116, 61, 14], piyano: [160, 108, 76, 10], sandal: [170, 84, 76, 14], tramCati: [430, 172, 222, 14] };
/** Vakitler: gündüz, gün batımı, akşam. [şehir ön, şehir arka, bulut] renkleri */
const VAKIT = [[0xffffff, 0xffffff, 0xffffff], [0xffb79a, 0xffc8a0, 0xffd9b8], [0x7470c0, 0x9a80c4, 0xb79ad0]];
const karis = (a: number, b: number, u: number) => { const k = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u) << s; return k(16) | k(8) | k(0); };
/** Provadaki numaralar: her birinden önce tabelası iner. */
const NUMARA8 = ['Güvercin', 'Kayıp Kart', 'Havada Duran Tavşan'];
/** Vagonda ağırlıksız yüzen unutulmuş eşyalar: [x, y, resim]. */
const YUZEN: [number, number, string][] = [[7552, 372, 'cay'], [7640, 338, 'simit'], [7770, 366, 'gozluk'], [8052, 342, 'saat'], [8172, 372, 'cezve']];
/** Provada ışıkların çaldığı ezgi, yarım ses. */
export const ISIK_EZGI = [0, 2, 4, 7, 9, 11, 12];
const RESIM_X = 7850, CATI = 440;
/** Yıldız seyircilerin yeri: tiyatro balkonu gibi üç kavisli sıra; önce ortalar dolar. */
const koltuk = (i: number) => { const r = i % 3, k = Math.floor(i / 3), c = (k % 2 ? 1 : -1) * Math.ceil(k / 2); return { x: 11860 + c * (92 + r * 6) + (r === 1 ? 46 : 0), y: 150 - r * 78 + c * c * (5.5 - r) }; };

/** 8. bölüm: şapkanın içindeki gökyüzü. Kurallara dokunmaz. */
export class GokCizim {
  private altin: Resim; private aksam: Resim; private gunes: Resim; private gunesB: Resim; private agiz: Resim;
  private sehir: [Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite, Phaser.GameObjects.TileSprite];
  private bulutlar: { g: Resim; x: number; y: number; k: number }[] = [];
  private esyalar: { y: Yer; g: Resim[]; ox: number; faz: number; z: number; v: number }[] = [];
  private sabitler: { g: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle; x: number; en: number }[] = [];
  private lodoslar: { g: Resim; uf: number }[];
  private poyrazlar: { g: Resim; once: number; y: number; kac: number }[];
  private zerreler: Resim[];
  private vagonOn: Resim;
  private resim: Resim;
  private isikG: Resim; private huzme: Resim;
  private ampuller: Resim[] = [];
  private seyirci: { g: Resim; x: number; y: number; renk: string; geldi: number; faz: number }[] = [];
  private alkis = 0;
  private yanan = 0;
  /** Dokunulan ışığın ezgideki sırası. */
  get sira() { return this.yanan; }
  private yoldas: Yoldaslar;
  private son?: { x: number; y: number; arka: Resim; on: Resim; ust: Resim; kara: Phaser.GameObjects.Rectangle };
  private vakit = 0;
  /** Resme bakınca kamera yaklaşır. */
  private bakiyor = 0;
  bak: [number, number] = [0.3, -0.8];

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const B = d.b, S = B.gok!, im = (ad: string, z: number, doku = 'gok') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), tam = (ad: string, z: number) => s.add.image(0, 0, ad).setOrigin(0, 0).setScrollFactor(0).setDepth(z).setAlpha(0), sabit = <T extends Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle>(g: T, x: number, en: number) => { this.sabitler.push({ g, x, en }); return g; };
    this.altin = tam('gokAltin8', -29.62); this.aksam = tam('gokAksam8', -29.6); this.gunes = im('gunes', -29.5).setScrollFactor(0); this.gunesB = im('gunesB', -29.49).setScrollFactor(0); this.agiz = im('agiz8', -29.4).setScrollFactor(0);
    const kat = (ad: string, z: number) => s.add.tileSprite(0, 0, 10, 10, ad).setOrigin(0, 1).setScrollFactor(0).setDepth(z).setTileScale(0.5);
    this.sehir = [kat('sehir8b', -29), kat('sehir8a', -28.5), kat('sehir8i', -28.4)];
    for (let i = 0; i < 26; i++) { const k = 0.22 + ((i * 7) % 10) * 0.045, g = im(i % 3 ? 'bulutD1' : 'bulutD2', -28 + k); g.setScale(PX * (0.7 + k * 2.2)).setAlpha(0.5 + k * 0.7); this.bulutlar.push({ g, x: i * 260 + ((i * 97) % 120), y: 40 + ((i * 137) % 330) - k * 90, k }); }
    // Üstüne basılanlar
    for (const y of B.yerler) {
      const ad = y.esya; if (!ad || ad.startsWith('vagon')) continue;
      if (ad === 'bulut' && y.en > 400) { const n = Math.ceil(y.en / 160), w = y.en / n; for (let i = 0; i < n; i++) { sabit(im('bulutZ', 1.6).setOrigin(0, 16 / 92).setPosition(y.x + i * w, y.y).setDisplaySize(w + 0.6, 92), y.x + i * w, w); if (i && i < n - 1) sabit(s.add.rectangle(y.x + i * w, y.y + 68, w + 0.6, 320, 0xe3bda6).setOrigin(0, 0).setDepth(1.62), y.x + i * w, w); } for (const [x, f] of [[y.x + 14, false], [y.x + y.en - 14, true]] as [number, boolean][]) sabit(im('bulut', 1.7).setOrigin(0.5, 0.34).setPosition(x, y.y + 14).setFlipX(f).setScale(PX * 0.8), x - 90, 180);
        for (let k = 0; k < 8; k++) { const f = k % 2 === 1, sira = k >> 1, x = f ? y.x + y.en - 66 - (sira % 2) * 34 : y.x + 66 + (sira % 2) * 34; sabit(im('bulut', 1.55 - sira * 0.01).setOrigin(0.5, 0.34).setPosition(x, y.y + 52 + sira * 40).setFlipX(f !== (sira % 2 === 1)).setScale(PX * 1.02).setTint(0xf3dccb), x - 116, 232); } continue; }
      if (ad === 'provaCati') { sabit(im('provaArka', 2).setOrigin(32 / 420, 14 / 172).setPosition(y.x, CATI), y.x - 40, 420); sabit(im('provaOn', 2).setOrigin(6 / 400, 14 / 172).setPosition(y.x + 384, CATI), y.x + 380, 420); for (let i = 0; i < 18; i++) { const g = im('ampulS', 3).setOrigin(0.5, 0.1).setPosition(y.x + 22 + i * 42.1, CATI + 9).setScale(PX * 0.72); sabit(g, g.x, 14); this.ampuller.push(g); } for (const x of [y.x + 60, y.x + 700]) sabit(im('yay8', 1.8).setOrigin(0.5, 1).setPosition(x, CATI + 2), x - 30, 60); continue; }
      const [w, h, ox, oy] = ad === 'bulut' ? [226, 90, 104, 20] : ESYA[ad], g = im(ad, 2.4).setOrigin(ox / w, oy / h); if (ad === 'bulut') g.setScale((PX * y.en) / 200, PX * sinirla(y.en / 200, 0.86, 1.12)); this.esyalar.push({ y, g: [g], ox: ad === 'tramCati' ? 190 : y.en / 2, faz: y.x * 0.7, z: 0, v: 0 });
      if (ad === 'tramCati') sabit(im('yay8', 2.3).setOrigin(0.5, 1).setPosition(y.x + 60, CATI + 2), y.x + 30, 60);
    }
    // Vagon: içine girince ön yüzü silinir
    const V = S.vagon!, vx = V.x0 - 70, buyuk = (ad: string, y: number, h: number, z: number) => sabit(s.add.image(vx - (h === 66 ? 4 : 0) + (ad === 'vagonCati' ? 116 : 0), y, ad).setOrigin(0, 0).setDisplaySize(ad === 'vagonCati' ? 786 : h === 66 ? 1018 : 1010, h).setDepth(z), vx, 1010); for (const [x, f] of [[vx + 72, false], [vx + 938, true]] as [number, boolean][]) sabit(im('korkuluk8', 1.3).setOrigin(0.5, 66 / 72).setPosition(x, V.taban).setFlipX(f), x - 60, 120);
    buyuk('vagonIc', V.taban - 178, 178, 1); this.vagonOn = buyuk('vagonOn', V.taban - 178, 178, 12.2) as Resim; buyuk('vagonCati', V.taban - 178 - 52, 66, 12.3); buyuk('vagonAlt', V.taban - 4, 66, 2);
    for (const [x, f] of [[7560, false], [7700, true], [7830, false], [8010, true], [8130, false]] as [number, boolean][]) sabit(im('sira8', 1.4).setOrigin(0.5, 74 / 78).setPosition(x, V.taban).setFlipX(f), x - 40, 80);
    this.resim = s.add.image(RESIM_X, V.taban - 47, 'resim8').setDisplaySize(40, 30.7).setAngle(-7).setDepth(1.6);
    // Tramvayı saran bulut kulesi
    for (let i = 0; i < 17; i++) { const r = im('bulutD1', 0.7 + (i % 3) * 0.01), y = 118 - Math.floor(i / 2) * 78, x = 7890 + (i % 2 ? 1 : -1) * (150 + ((i * 53) % 120)); sabit(r.setPosition(x, y).setScale(PX * (2.5 + ((i * 7) % 5) * 0.16)).setFlipX(!!(i % 2)), x - 260, 520); }
    this.lodoslar = S.lodoslar.map(() => ({ g: im('lodos_dur', 3), uf: 0 })); this.poyrazlar = S.poyrazlar.map(() => ({ g: im('poyraz_dur', 8.4), once: 0, y: 200, kac: 0 }));
    this.zerreler = S.zerreler.map(([x, y]) => im('zerre8', 4.6, 'dekor').setPosition(x, y));
    this.huzme = s.add.image(0, 0, 'dekor', 'isik').setOrigin(0.5, 1).setDepth(-5).setVisible(false); this.isikG = im('isikY', 6).setVisible(false);
    for (let i = 0; i < 26; i++) { const renk = ['', 'b', 'c'][i % 3]; this.seyirci.push({ g: im(`seyirci${renk}0`, -20 + (i % 2)).setVisible(false), ...koltuk(i), renk, geldi: 0, faz: i * 1.3 }); }
    this.yuzen = YUZEN.map(([x, y, ad]) => ({ g: im(ad, 2.2, 'dekor').setScale(PX * 0.62), x, y, vx: 0, vy: 0, a: 0, va: 0, x0: x, y0: y }));
    this.tabelaYazi = s.add.text(0, 214, '', { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: '25px', color: '#151D38', resolution: 3 }).setOrigin(0.5); const ip = (x: number) => s.add.rectangle(x, 190, 1.8, 420, 0xc47d1a).setOrigin(0.5, 1);
    this.tabela = s.add.container(0, 0, [ip(-86), ip(86), s.add.image(0, 210, 'dekor', 'tabela').setScale(PX * 1.36, PX), this.tabelaYazi]).setDepth(12).setVisible(false);
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 7690, y: 440, yuz: 'gul' }, { x: 12180, y: 440, yuz: 'gul', git: 9200 }], [
      { x: 885, y: 420, is: 'gagala' }, { x: 1390, y: 380 }, { x: 1700, y: 400, is: 'bak' }, { x: 2350, y: 180 }, { x: 2708, y: 300 }, { x: 3290, y: 250, is: 'bak' }, { x: 3770, y: 420 }, { x: 4420, y: 130, is: 'gagala' }, { x: 5590, y: 60 }, { x: 6540, y: 200, is: 'bak' }, { x: 6990, y: 250 },
      { x: RESIM_X - 34, y: 404 }, { x: 8010, y: 404 }, { x: 9010, y: 150 }, { x: 9870, y: 130, is: 'bak' }, { x: 10270, y: 120, is: 'gagala' }, { x: 11168, y: 380 }, { x: 11510, y: 440 }, { x: 12226, y: 440 },
    ]);
  }

  olay(o: Olay) {
    const { d, p } = this, m = d.m;
    if (o === 'indi' || o === 'zipla') { const e = this.esyalar.find((q) => q.y === d.tasiyan || (Math.abs(q.y.y - m.y) < 8 && m.x > q.y.x - 14 && m.x < q.y.x + q.y.en + 14)); if (e) { e.v += o === 'indi' ? 90 : 46; if (e.y.esya === 'piyano') { const n = Math.floor(((m.x - e.y.x) / e.y.en) * 5); calar.cal('piyanoTus', 2 ** ([0, 4, 7, 12, 16][sinirla(n, 0, 4)] / 12), 0.9); for (let i = 0; i < 2; i++) p.at('nota8', m.x + (i ? 16 : -12), m.y - 10, { vx: (i ? 1 : -1) * 26, vy: -70 - i * 20, omur: 1, olcek: 0.8, don: 30, derinlik: 8 }); } else if (e.y.esya === 'bulut' && o === 'indi') for (const k of [-1, 1]) p.at('duman1', m.x + k * 12, m.y - 2, { vx: k * 46, vy: -14, omur: 0.5, olcek: 0.42, buyu: 0.4, derinlik: 8 }); } }
    if (o === 'susam') { const i = d.gok.alindi.map((v, k) => (v && this.zerreler[k].visible ? k : -1)).filter((k) => k >= 0); for (const k of i) { this.zerreler[k].setVisible(false); p.at('yildiz', this.zerreler[k].x, this.zerreler[k].y, { omur: 0.4, olcek: 0.7, don: 300, buyu: 0.6 }); } }
    if (o === 'sapkayaBasti') for (const k of [-1, 1]) p.at('yildiz', m.x + k * 20, m.y + 4, { vx: k * 60, vy: 10, omur: 0.4, olcek: 0.4, don: 200, derinlik: 7.8 });
    if (o === 'provaBasladi') { this.yanan = 0; this.yoldas.sevindir(); }
    if (o === 'isik') { this.yanan++; p.konfeti(this.isikG.x, this.isikG.y, 7, 0.7); for (let i = 0; i < 6; i++) p.at('yildiz', this.isikG.x, this.isikG.y, { vx: Math.cos(i * 1.05) * 130, vy: Math.sin(i * 1.05) * 130, omur: 0.5, olcek: 0.6, don: 260 }); }
    if (o === 'numaraBitti' || o === 'havadaDurdu') { this.alkis = o === 'havadaDurdu' ? 6 : 1.6; this.yoldas.sevindir(); this.yoldas.paso.irkil(); }
    if (o === 'dogdu') { this.yoldas.basaAl(); this.yanan = 0; }
  }

  /** Vagonun içinde mi, resmin başında mı? Kamera ve müzik buna bakar. */
  get iceride() { const V = this.d.b.gok!.vagon!, m = this.d.m; return m.x > V.x0 - 50 && m.x < V.x1 + 80 && m.y > V.tavan + 20; }
  get resimde() { return this.bakiyor; }
  get provada() { return this.d.gok.prova.tur >= 0; }
  readonly resimX = RESIM_X;

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d, p } = this, { m, s } = d, S = d.b.gok!, gor = (x: number, pay = 160) => x > kx - pay && x < kx + en + pay;
    // Vakit: bölüm ilerledikçe gün batar
    const hv = sinirla((m.x - 6900) / 2300, 0, 1) + sinirla((m.x - 10300) / 1300, 0, 1) + (this.provada ? 0.06 * d.gok.prova.tur : 0); this.vakit += (hv - this.vakit) * (1 - Math.exp(-dt * (Math.abs(hv - this.vakit) > 0.6 ? 9 : 1.6))); const v = sinirla(this.vakit, 0, 2), a = Math.min(1, v), b = sinirla(v - 1, 0, 1), renk = (i: number) => (v < 1 ? karis(VAKIT[0][i], VAKIT[1][i], v) : karis(VAKIT[1][i], VAKIT[2][i], b)), boy = GORUS * oran, w = sabitEn * oran;
    for (const [g, al] of [[this.altin, a], [this.aksam, b]] as [Resim, number][]) g.setVisible(al > 0.004).setAlpha(al).setPosition(-14, -14).setDisplaySize(w + 28, boy + 28);
    const inis = 74 + v * 168 - ky * 0.03, gx = sabitEn * (0.25 + v * 0.04); for (const [g, al] of [[this.gunes, 1 - sinirla(v - 0.55, 0, 0.3) / 0.3], [this.gunesB, sinirla(v - 0.55, 0, 0.3) / 0.3]] as [Resim, number][]) g.setAlpha(al * (1 - sinirla(b * 1.5 - 0.4, 0, 1))).setPosition(gx * oran, inis * oran).setScale(PX * 0.62 * oran * (1 + 0.015 * Math.sin(t * 2))).setAngle(Math.sin(t * 0.3) * 5);
    this.agiz.setAlpha(0.35 + 0.65 * b).setPosition(sabitEn * 0.74 * oran, (44 - ky * 0.05) * oran).setScale(PX * (0.62 + 0.1 * b) * oran * (1 + 0.03 * Math.sin(t * 1.4)));
    this.sehir.forEach((g, i) => { const k = i ? 0.15 : 0.07, h = i ? 200 : 160; g.setScale(oran).setSize(sabitEn + 2, h / 1).setTileScale(0.5).setPosition(-oran, (GORUS + 74 - (i ? 0 : 34) - ky * (i ? 0.13 : 0.08) - 40) * oran).setTint(i === 2 ? 0xffffff : renk(i ? 0 : 1)).setAlpha(i === 2 ? 0.15 + 0.85 * sinirla(v - 0.6, 0, 1) : 1); g.tilePositionX = kx * k * 2; g.tilePositionY = 1; });
    const cev = 26 * 260; for (const q of this.bulutlar) { const x = ((((q.x - kx * q.k + t * 5 * q.k) % cev) + cev) % cev) - 360; q.g.setVisible(x < en + 200).setPosition(kx + x * (en / sabitEn), ky + (q.y - ky * q.k * 0.5) * (gorus / GORUS)).setTint(renk(2)); }
    for (const q of this.sabitler) q.g.setVisible(q.x + q.en > kx - 60 && q.x < kx + en + 60);
    // Yüzen eşyalar: hafifçe inip kalkar, basınca yaylanır
    for (const e of this.esyalar) { const vis = e.y.x + e.y.en > kx - 80 && e.y.x < kx + en + 80; e.g.forEach((g) => g.setVisible(vis)); e.v += (-e.z * 120 - e.v * 7) * dt; e.z += e.v * dt; if (!vis) continue; const bos = d.tasiyan === e.y ? 0 : 1, salin = Math.sin(t * 1.3 + e.faz) * 2.4 * bos; e.g[0].setPosition(e.y.x + e.ox, e.y.y + e.z * 0.7 + salin).setAngle((e.y.esya === 'bulut' || e.y.esya === 'tramCati' ? 0.3 : 1.5) * Math.sin(t * 0.9 + e.faz) * bos + e.z * 0.12); }
    // Lodos
    S.lodoslar.forEach((l, i) => { const q = this.lodoslar[i], x = l.x + l.en / 2, vis = gor(x, 200), icinde = d.gok.lodosta(m.x, m.y) && Math.abs(m.x - x) < l.en, y = Math.min(l.y1 + 46, Math.max(ky + gorus * 0.71, Math.abs(m.x - x) < 150 ? m.y + 62 : 0)); q.g.setVisible(vis); if (!vis) return; q.uf = icinde ? 0.5 : Math.max(0, q.uf - dt); const uf = q.uf > 0 || Math.sin(t * 1.1 + i * 2) > -0.2; q.g.setFrame(uf ? 'lodos_uf' : 'lodos_dur').setPosition(x, y + Math.sin(t * 2 + i) * 3).setScale(PX * (0.86 + (uf ? 0.05 * Math.sin(t * 16) : 0.03 * Math.sin(t * 2.4)))); if (Math.random() < dt * (icinde ? 26 : 15)) { const yy = Math.min(y - 40, ky + gorus) - Math.random() * Math.max(60, Math.min(y - 40, ky + gorus) - Math.max(l.y0 - 20, ky)); p.at('kivrimL', l.x + 8 + Math.random() * (l.en - 16), yy, { vy: -230 - Math.random() * 90, vx: (Math.random() - 0.5) * 24, omur: 0.7, olcek: 0.6 + Math.random() * 0.45, don: 60, derinlik: Math.random() < 0.5 ? 2 : 8.2 }); } });
    // Poyraz: soluk alır, yanağı şişer, üfler
    S.poyrazlar.forEach((l, i) => {
      const q = this.poyrazlar[i], n = d.gok.poyraz(i), gecildi = m.x > l.x1 - 6, vis = q.kac < 1 && (gor(l.x1 + 190, 200) || (m.x > l.x0 - 420 && m.x < l.x1)); if (gecildi && !q.kac && vis) { calar.cal('poyrazNefes', 1.7, 1.2); for (let k = 0; k < 6; k++) p.at('duman1', q.g.x + (k - 2.5) * 16, q.g.y + 20, { vx: (k - 2.5) * 40, vy: 20 - k * 8, omur: 0.6, olcek: 0.6, buyu: 0.5, derinlik: 8 }); } q.kac = sinirla(q.kac + (gecildi ? dt / 0.65 : -dt / 0.5), 0, 1); q.g.setVisible(vis); if (!vis) { q.once = n; return; }
      const uf = n >= 1 && !q.kac, x = Math.min(l.x1 + 190, kx + en - 88), u = q.kac; q.y += (sinirla(m.y - 40, ky + 90, ky + gorus * 0.52) - q.y) * (1 - Math.exp(-dt * (u ? 0 : 2))); // yanından geçilince pes eder, söne söne yükselir
      q.g.setFrame(uf ? 'poyraz_uf' : n > 0 && !u ? 'poyraz_nefes' : 'poyraz_dur').setPosition(x + (uf ? Math.sin(t * 50) * 1.6 : 0) + 110 * u * u + 16 * u * Math.sin(t * 16), q.y + Math.sin(t * 1.7) * 5 - 210 * u * u).setAngle(26 * u * Math.sin(t * 13)).setAlpha(1 - u ** 4).setScale(PX * (0.92 + 0.22 * (uf ? 0.3 : u ? 0 : n)) * (1 - 0.4 * u), PX * (0.92 + 0.16 * (uf ? 0.2 : u ? 0 : n)) * (1 - 0.4 * u));
      if (!u) { if (n > 0 && q.once === 0) calar.cal('poyrazNefes'); if (uf && q.once < 1) calar.cal('poyrazUfle'); } q.once = n; if (uf && Math.random() < dt * 80) p.at('kivrim8', kx + Math.random() * en, ky + 20 + Math.random() * (gorus - 60), { vx: -620 - Math.random() * 200, vy: (Math.random() - 0.5) * 30, omur: 0.55, olcek: 0.5 + Math.random() * 0.5, derinlik: Math.random() < 0.6 ? 2 : 10.6 });
    });
    this.zerreler.forEach((g, i) => { if (d.gok.alindi[i]) return void g.setVisible(false); const q = S.zerreler[i]; g.setVisible(gor(q[0], 20)).setPosition(q[0], q[1] + Math.sin(t * 2.2 + i * 0.7) * 3).setAngle(Math.sin(t * 1.4 + i) * 16).setScale(PX * (0.86 + 0.12 * Math.sin(t * 4 + i * 1.7))); });
    // Vagonun ön yüzü
    this.vagonOn.setAlpha(sinirla(this.vagonOn.alpha + (this.iceride || (m.x > S.vagon!.x0 - 420 && m.x < S.vagon!.x0) ? -1 : 1) * dt * 3.4, 0.001, 1)); const yakin = this.iceride && m.x > RESIM_X - 170 && m.x < RESIM_X + 120; this.bakiyor = sinirla(this.bakiyor + (yakin ? 1 : -1) * dt * (yakin ? 1.5 : 2.4), 0, 1); { const u = yum(this.bakiyor); this.resim.setPosition(RESIM_X + 62 * u, S.vagon!.taban - 47 - 66 * u + 4 * u * Math.sin(t * 1.7)).setAngle(-7 + 7 * u + 2.4 * Math.sin(t * 1.3)).setScale(ara(40, 98, u) / 840).setDepth(u > 0.02 ? 8.9 : 1.6); } // resim de hafiftir: Mualla yaklaşınca koltuktan havalanır
    // Yüzen eşyalar: Mualla geçerken itilir, usulca yerine döner
    for (const q of this.yuzen) { const dx = q.x - m.x, dy = q.y - (m.y - 34), u = Math.hypot(dx, dy); if (u < 46) { q.vx += (dx / (u || 1)) * 420 * dt + m.vx * 1.5 * dt; q.vy += (dy / (u || 1)) * 300 * dt - 60 * dt; q.va += (m.vx > 0 ? 1 : -1) * 260 * dt; } q.vx += ((q.x0 - q.x) * 0.9 - q.vx * 0.8) * dt; q.vy += ((q.y0 - q.y) * 0.9 - q.vy * 0.8) * dt; q.va -= q.va * 0.7 * dt; q.x += q.vx * dt; q.y = sinirla(q.y + q.vy * dt, 296, 424); q.a += q.va * dt; q.g.setPosition(q.x, q.y + Math.sin(t * 1.5 + q.x0) * 4).setAngle(q.a + Math.sin(t + q.x0) * 10).setVisible(gor(q.x, 40)); }
    if (!this.son) this.yoldas.ciz(t, dt); this.provaCiz(t, dt, ky); void s;
  }

  /** Provanın konukları: birinci numarada Paşa ışıktan ışığa uçar, ikincide Karo Kızı kapalı bir karta dönüp saklanır; şapka değince açılır, sonra başka yerde yeniden saklanır. */
  private konukCiz(t: number, dt: number) {
    const { d } = this, P = d.gok.prova, h = d.gok.isik, K = this.konuk, Y = this.yoldas; if (P.tur < 0 || d.durum !== 'oyun') { Object.assign(K, { px: Y.p.x, py: Y.p.y, kx: Y.h.x, ky: Y.h.y, no: -1, u: 1 }); return; }
    const ph = P.tur === 0 && h ? { x: h[0] + 6, y: h[1] - 52 } : { x: 12226, y: 421 }, uz = Math.hypot(ph.x - K.px, ph.y - K.py), hiz = 1 - Math.exp(-dt * 5); K.px += (ph.x - K.px) * hiz; K.py += (ph.y - K.py) * hiz; const ucar = uz > 6 || P.tur === 0, kan = Math.sin(t * 24); Y.pasa.setVisible(true).setFrame(ucar ? (kan > 0 ? 'pasa2' : 'pasa3') : 'pasa0').setFlipX(uz > 6 ? ph.x > K.px : false).setPosition(K.px, K.py + (ucar ? kan * 2 : 0)).setAngle(0).setScale(PX * 0.6);
    const no = P.tur === 1 && h ? P.isik : -1, acildi = P.tur === 1 && !h && P.isik > 0; if (no !== K.no && !acildi) { K.no = no; K.x0 = K.kx; K.y0 = K.ky; K.u = 0; calar.cal('kartAtildi', 1, 0.5); }
    K.u = Math.min(1, K.u + dt / 0.42); const kapali = no >= 0, kh = kapali ? { x: h![0], y: h![1] + 50 } : { x: 12180, y: 440 }, u = K.u, c = Math.cos(u * Math.PI * (kapali ? 5 : 4)), on = c >= 0, yakin = kapali && u >= 1 && d.gok.menzilde && d.s.durum === 'basta'; if (!acildi) { K.kx = ara(K.x0, kh.x, yum(u)); K.ky = ara(K.y0, kh.y, yum(u)) + (kapali && u >= 1 ? Math.sin(t * 2.4) * 3 : 0); } K.ac = acildi ? Math.min(1, K.ac + dt / 0.16) : 0;
    const yuzu = acildi ? K.ac > 0.5 : on, en = acildi ? Math.max(0.06, Math.abs(1 - 2 * K.ac)) : u < 1 ? Math.max(0.06, Math.abs(c)) : 1; // kart, menzildeyken kıpır kıpır eder
    Y.hanim.setVisible(yuzu).setFrame((P.tur >= 1 && P.ara > 0) || kapali ? 'hanim_gul' : 'hanim_dur0').setPosition(K.kx, K.ky + (acildi ? 6 : 0)).setAngle(0).setScale(PX * 0.6 * en, PX * 0.6); Y.sirt.setVisible(!yuzu).setPosition(K.kx, K.ky - 50).setScale(PX * 0.95 * en, PX * 0.95).setAngle(u < 1 ? 8 : yakin ? Math.sin(t * 22) * 5 : Math.sin(t * 1.8) * 6);
  }
  private provaCiz(t: number, dt: number, ky: number) {
    this.konukCiz(t, dt);
    // Numaranın tabelası iplerle iner, ışık yanmadan çekilir
    { const Q = this.d.gok.prova, acik = this.d.durum === 'oyun' && Q.tur >= 0 && Q.tur < 3 && Q.isik === 0 && Q.ara > 0.45 && Q.ara < 1.85, ad = `${Q.tur + 1}. ${NUMARA8[Q.tur] ?? ''}`; if (acik && this.tabelaYazi.text !== ad) { this.tabelaYazi.setText(ad); (this.tabela.list[2] as Resim).setDisplaySize(this.tabelaYazi.width + 58, 46); calar.cal('sahne', 1.25, 0.7); } this.tabelaY += ((acik ? -96 : -330) - this.tabelaY) * (1 - Math.exp(-dt * (acik ? 9 : 7))); this.tabela.setVisible(this.tabelaY > -320).setPosition(11860, ky + 40 + this.tabelaY).setAngle(Math.sin(t * 2.6) * 1.2).setScale(1.25); }
    const { d } = this, G = d.gok, P = G.prova, h = G.isik, son = G.sonNumara && d.durum === 'oyun', m = d.m; this.alkis = Math.max(0, this.alkis - dt);
    this.isikG.setVisible(!!h && !son && P.tur !== 1 && d.durum === 'oyun'); if (h && !son) { const b = 1 + 0.07 * Math.sin(t * 5); this.isikG.setPosition(h[0], h[1] + Math.sin(t * 2) * 4).setScale(PX * 0.86 * b).setAngle(Math.sin(t * 1.3) * 12); if (Math.random() < dt * 9) this.p.at('yildiz', h[0] + (Math.random() - 0.5) * 60, h[1] + (Math.random() - 0.5) * 60, { vy: 24, omur: 0.6, olcek: 0.32, don: 120, derinlik: 5.8 }); }
    // Projektör: sıradaki ışığı gösterir; en sonda gökte dolaşıp havada duranı arar
    const hz = this.huzme, x = son ? (G.ustunde >= 0 ? m.x : 11860 + Math.sin(t * 0.9) * 230) : h?.[0] ?? 0, tut = son && G.ustunde >= 0; if (d.durum === 'oyun') hz.setVisible(!!h).setAlpha(son ? (tut ? 0.95 : 0.6) : 0.34); if (hz.visible && d.durum === 'oyun') { const alt = son ? (tut ? m.y + 14 : 470) : h![1] + 60; hz.setPosition(hz.x + (x - hz.x) * (1 - Math.exp(-dt * (tut ? 10 : 6))), alt).setDisplaySize(son ? (tut ? 190 : 250) : 130, Math.max(60, alt - ky + 20)); }
    { const k = son ? Math.floor((P.durdu / GOK.dur) * 4) : 0; if (k > this.durK) calar.cal('isik', 2 ** ([0, 4, 7, 12][k - 1] / 12), 0.55); this.durK = k; } // durdukça ampuller dolar, ezgi tırmanır
    this.ampuller.forEach((g, i) => { const v = P.tur >= 0 && (d.durum === 'bitti' || i < (son ? 11 + 7 * (P.durdu / GOK.dur) : this.yanan * 1.5 + 1) || P.ara > 0); g.setFrame(v && i >= this.sonen && 17 - i >= this.sonen && Math.sin(t * 9 + i * 2.1) > -0.75 ? 'ampulA' : 'ampulS'); });
    // Yıldız seyirciler: yolda toplanan her ışık birini çağırır
    const n = P.tur < 0 && d.durum === 'oyun' ? 0 : Math.min(this.seyirci.length, 6 + Math.floor(G.alindi.filter(Boolean).length / 2.6)); this.seyirci.forEach((q, i) => { const var_ = i < n && !(this.son && this.gitsin); q.geldi = sinirla(q.geldi + (var_ ? 1 : -1) * dt * 1.1, 0, 1); q.g.setVisible(q.geldi > 0.01); if (q.geldi <= 0.01) return; const e = 1 - (1 - q.geldi) ** 3, ak = this.alkis > 0, y = q.y + Math.sin(t * 1.5 + q.faz) * 5 - (ak ? Math.abs(Math.sin(t * 8 + q.faz)) * 9 : 0); q.g.setFrame(`seyirci${q.renk}${ak ? (Math.sin(t * 22 + q.faz) > 0 ? 1 : 2) : 0}`).setPosition(q.x, y - (1 - e) * 260).setScale(PX * (0.72 + (i % 3) * 0.12) * e).setAngle(Math.sin(t * 1.2 + q.faz) * 8 + (1 - e) * 200); });
  }
  private gitsin = false;
  /** Bitişte tramvayın ampulleri iki uçtan ortaya doğru söner. */
  private sonen = 0;
  private durK = 0;
  private tabela!: Phaser.GameObjects.Container;
  private tabelaYazi!: Phaser.GameObjects.Text;
  private tabelaY = -330;
  private yuzen: { g: Resim; x: number; y: number; vx: number; vy: number; a: number; va: number; x0: number; y0: number }[] = [];
  private konuk = { px: 12226, py: 421, kx: 12180, ky: 440, u: 1, x0: 0, y0: 0, no: -1, ac: 0 };

  /**
   * Bitiş: Mualla projektörün altında, havada duran şapkasının üstünde alkışı alır. Süzülüp çatıya iner. Yıldızlar gider, tepedeki uzak ışık kalır.
   * Eli kulaklarındaki mendile gider, çözmez. Aşağıdan dev bir sihirbaz kutusu yükselir, tramvayı içine alıp kapağını kapatır.
   */
  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum((q - a) / (b - a)), INER = 2.9, KONAR = 5, SESSIZ = 5.6, ELI = 6.6, IND = 8.2, KUTU = 9.2, YUT = 11.7, PERDE = 12.9;
    if (!this.son) { const im = (ad: string, h: number, z: number) => s.add.image(0, 0, ad).setOrigin(0.5, 0).setDisplaySize(948, h).setDepth(z).setVisible(false); this.son = { x: d.m.x, y: d.m.y, arka: im('kutuArka8', 144, 1.2), on: im('kutuOn8', 258, 13), ust: im('kutuUst8', 72, 13.2), kara: s.add.rectangle(11860, CATI, 2400, 1600, 0x070914).setDepth(13.3).setAlpha(0) }; calar.muzik(null); calar.cal('bitis'); calar.cal('alkis', 1, 1.2); p.konfeti(d.m.x, d.m.y - 60, 26, 1.5); this.gitsin = false; this.sonen = 0; this.alkis = INER; }
    const S = this.son, hedef = sinirla(S.x, 11700, 12060), i = e(INER, KONAR), x = ara(S.x, hedef, i), y = ara(S.y, CATI, i), havada = q < KONAR; if (gecti(1.2)) p.konfeti(S.x, S.y - 50, 18, 1.3); if (gecti(KONAR)) { calar.cal('indi', 1, 0.7); for (const k of [-1, 1]) p.toz(x + k * 8, CATI, k); } if (q > SESSIZ - 0.4) this.gitsin = true;
    this.huzme.setVisible(q < SESSIZ).setAlpha(0.95 * (1 - e(SESSIZ - 0.9, SESSIZ))).setPosition(x, y + 14).setDisplaySize(190, 420); if (gecti(SESSIZ - 0.7)) calar.cal('sonme', 1.3, 0.6); if (gecti(ELI)) calar.cal('hatira', 0.9); if (gecti(IND)) calar.cal('ayna', 0.8, 0.6);
    { const n = Math.floor(sinirla((q - IND + 0.4) / 1.2, 0, 1) * 9.99); if (n > this.sonen) { this.sonen = n; calar.cal('sonme', 1.9 - n * 0.09, 0.32); } }
    // Kutu: aşağıdan yükselip bütün tramvayı içine alır; kapağı kapanır, karanlık olur
    const cik = yum((q - KUTU) / 1.5), titre = q > KUTU && q < KUTU + 1.5 ? Math.sin(q * 46) * 2 : 0, ust = ara(900, CATI - 34, cik), kap = sinirla((q - YUT) / 0.55, 0, 1) ** 2, CX = 11858 + titre; S.arka.setVisible(q > KUTU).setPosition(CX, ust - 118); S.on.setVisible(q > KUTU).setPosition(CX, ust); S.ust.setVisible(q > YUT).setPosition(CX, ara(-360, ust - 60, kap)).setAngle(-7 * (1 - kap)); S.kara.setAlpha(e(YUT + 0.55, YUT + 0.72));
    if (gecti(KUTU)) calar.cal('golge', 1.4, 0.8); if (gecti(KUTU + 0.35)) calar.cal('dolapDondu', 0.7); if (gecti(KUTU + 1.5)) calar.cal('can'); if (gecti(YUT + 0.5)) { calar.cal('dolapKapandi', 0.75, 1.3); s.cameras.main.shake(260, 0.012); }
    this.provaCiz(t, dt, -90); { const u = e(INER, KONAR - 0.2), kork = q > IND + 0.7, K = this.konuk, zip = q < INER ? 8 * Math.abs(Math.sin(q * 9)) : 0, hx = ara(K.kx, x + 84, u), px = ara(K.px, x + 132, u), kan = Math.sin(t * 24), ucar = u > 0.02 && u < 0.98; Y.hanim.setVisible(true).setFrame(kork ? 'hanim_panik' : q < SESSIZ + 0.6 ? 'hanim_gul' : 'hanim_dur0').setPosition(hx, CATI - zip - 30 * Math.sin(Math.PI * u)).setAngle(kork ? Math.sin(t * 40) * 1.6 : 0).setScale(-PX * 0.6, PX * 0.6); Y.sirt.setVisible(false); Y.pasa.setVisible(true).setFrame(ucar || kork ? (kan > 0 ? 'pasa2' : 'pasa3') : 'pasa0').setFlipX(false).setPosition(px, CATI - 19 - zip * 0.7 - 60 * Math.sin(Math.PI * u) - (kork ? 8 : 0)).setAngle(0); } // ikisi de yanına gelir
    this.bak = q < INER ? [0.2, 0.1] : q < IND + 0.2 ? [-0.45, -0.95] : q < YUT - 0.2 ? [0.5, 0.9] : [0.1, -1]; d.m.yon = 1;
    const yak = e(0, 0.7), yukari = e(SESSIZ - 0.3, SESSIZ + 0.9), gen = e(KUTU - 0.3, KUTU + 0.6), g1 = ara(ara(560, 430, yak), 300, yukari), gorus = ara(g1, 520, gen), mx = ara(ara(x + 90, x + 66, yukari), 11858, gen);
    return { m: havada ? { x, y, vy: i > 0.02 && i < 0.98 ? 80 : 0 } : undefined, sapka: q < INER ? { x: S.x, y: S.y + 11, a: Math.sin(q * 3) * 3 } : undefined, an: q < INER ? 8 : q > ELI && q < IND ? 9 : q > IND + 0.7 ? 1 : 5, perde: PERDE, kam: { x: mx, gorus, ky: ara(ara(y - 0.62 * g1, CATI - 0.86 * g1, yukari), CATI - 0.62 * 520, gen) } };
  }
}
