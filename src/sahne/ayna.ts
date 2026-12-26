import * as Phaser from 'phaser';
import { AT, CIK, DUR, HAVA, KORKU, KOS, SABIRSIZ, SELAM, SELAM_SAPKA, SEVIN } from '../cizim/pozlar';
import type { Poz } from '../cizim/mualla';
import type { Yer } from '../oyun/bolum';
import type { Dunya, Olay } from '../oyun/dunya';
import { AYNA } from '../oyun/olcu';
import { Kukla } from './kukla';
import { calar, GORUS, Parcaciklar, PX, sinirla } from './ortak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
type Nesne = Resim | Phaser.GameObjects.TileSprite | Phaser.GameObjects.Rectangle;
/** Aynalı salonlar: [başlangıç, son, bir sütunun yeri, duvarın yüzü]. b: aynanın içi, renkler yer değiştirir. */
const SALON: [number, number, number, 'A' | 'B'][] = [[3400, 5400, 4820, 'A'], [8860, 9750, 9310, 'A'], [10810, 12990, 12290, 'A'], [12990, 17180, 15485, 'B'], [17180, 18400, 17405, 'A']];
const ARA = 480, SERIN = 0xa8c6ea, AY = { t: 0 };
interface DolapResim { x: number; y: number; dar: boolean; g: Resim; goz: Resim[]; bebek: Resim[]; ac: number; sars: number; oda: number; kirp: number }

/** 7. bölüm: aynalı saray salonu, ikiz odalar, obur dolaplar. Kurallara dokunmaz. */
export class AynaCizim {
  private ici: Phaser.GameObjects.TileSprite;
  private sabitler: { g: Nesne; x: number; en: number }[] = [];
  private avizeler: { g: Resim; x: number; faz: number }[] = [];
  private dolaplar: DolapResim[] = [];
  private gizliler: { y: Yer; ic: Resim; on: Resim; v: number }[] = [];
  private yalancilar: { x: number; y: number; en: number; g: Resim; t: number }[] = [];
  private camlar: { x: number; alt: number; g: Resim[]; ayna: boolean; no: number; kirik: boolean }[] = [];
  /** Kaçışta Eldiven'in savurduğu eşyalar. */
  private savrulan: { g: Resim; x: number; y: number; t: number }[] = [];
  private kiriklar: { g: Resim; vx: number; vy: number; don: number; t: number }[] = [];
  private dalgalar: { g: Resim; t: number; yon: number }[] = [];
  private perdeler: { g: Resim; no: number }[] = [];
  private kapak: Resim[];
  /** Yansıma: odalarda karşıda oynar, salonda aynanın içinde koşar. */
  private ikiz: Kukla;
  private ikizSapka: Resim;
  private evre = 0;
  private bosta = 0;
  private sapkaX: [number, number] = [0, 0];
  private yoldas: Yoldaslar;
  private pasaYansi: Resim;
  private ters = false;
  private son?: { cerceve: Resim; ic: Resim; ortu: Resim; karanlik: Phaser.GameObjects.Rectangle; tram: Resim; kol: Resim; salon: Resim; yigin: Resim; x: number };
  bak: [number, number] = [0.8, -0.2];
  /** Bölüm başında ikisi birden düşüp kulaklarını bağlar. */
  giris?: { ad: string; uret: (t: number) => Poz; gecis: number; dusus: number };

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const B = d.b, im = (ad: string, z: number, doku = 'ayna') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), ekle = <T extends Nesne>(g: T, x: number, en: number) => { this.sabitler.push({ g, x, en }); return g; };
    this.ici = s.add.tileSprite(0, 0, 10, 10, 'aynaIciA').setOrigin(0, 0).setScrollFactor(0).setDepth(-28.5).setTileScale(0.5);
    const doseme = (doku: string, x: number, y: number, en: number, boy: number, z: number) => { const t = ekle(s.add.tileSprite(x, y, en, boy, doku).setOrigin(0, 0).setDepth(z).setTileScale(0.5), x, en); t.setTilePosition(x * 2, y * 2); return t; };
    // Odalar: solu sıcak, sağı aynanın serin yüzü
    for (const o of B.odalar!) { doseme('duvar7a', o.x0, -520, o.eksen - o.x0, 1260, -21); doseme('duvar7b', o.eksen, -520, o.x1 - o.eksen, 1260, -21); for (const x of [o.eksen - 250, o.eksen + 250]) this.avizeler.push({ g: im('avize', -10).setOrigin(0.5, 0.02).setScale(PX * 0.92), x, faz: x }); }
    // Salonlar: kemerli dev aynalar; içlerinden aynanın öbür yanı görünür
    for (const [x0, x1, c0, w] of SALON) {
      doseme(w === 'A' ? 'duvar7a' : 'duvar7b', x0, -520, x1 - x0, 562, -20); const ilk = c0 - Math.ceil((c0 - x0 + 40) / ARA) * ARA;
      for (let c = ilk; c < x1 + ARA; c += ARA) {
        const sol = c + 32, sag = c + ARA - 32; if (sag > x0 && sol < x1) { const a = Math.max(sol, x0), b = Math.min(sag, x1), kes = (g: Resim, boyut: number) => { const k = (a - sol) / 416, m = (b - sol) / 416; if (k > 0 || m < 1) g.setCrop(k * 416 * 3, 0, (m - k) * 416 * 3, boyut * 3); return g; }; kes(ekle(im(`kemer${w}`, -20).setOrigin(0, 0).setPosition(sol, 40), a, b - a), 190); }
        if (c > x0 - 30 && c < x1 + 30) { for (let y = 60; y < 760; y += 119) ekle(im(`sutun${w}`, -19.5).setOrigin(0.5, 0).setPosition(c, y), c - 32, 64); ekle(im('sutunBas', -19.4).setOrigin(0.5, 0).setPosition(c, 26), c - 36, 72); this.avizeler.push({ g: im('avize', -10).setOrigin(0.5, 0.02).setScale(PX * 0.8), x: c + ARA / 2, faz: c }); }
      }
      for (let x = x0; x < x1; x += 128) { const g = Math.min(128, x1 - x); ekle(im(`etek${w}`, -19.6).setOrigin(0, 0).setPosition(x, 520).setDisplaySize(g + 0.4, 240), x, g); }
    }
    for (const o of B.odalar!) for (const x of [o.x0 - 30, o.x1 + 30]) if (B.yerler.some((y) => y.tur === 'duvar' && Math.abs(y.x + 30 - x) < 4)) { for (let y = -480; y < 760; y += 119) ekle(im('sutunA', -9).setOrigin(0.5, 0).setPosition(x, y), x - 32, 64); }
    // Yerler
    const serin = (x: number) => B.odalar!.some((o) => x >= o.eksen - 4 && x < o.x1 + 2) || (x > 12985 && x < 17180);
    for (const y of B.yerler) {
      if (y.tur === 'zemin') { const n = Math.max(1, Math.round(y.en / 128)), w = y.en / n, r = serin(y.x + 2) ? SERIN : 0xffffff; for (let i = 0; i < n; i++) { ekle(im('alt7', 1.9).setOrigin(0, 0).setPosition(y.x + i * w, y.y + 50).setDisplaySize(w + 0.4, Math.max(190, 720 - y.y)), y.x + i * w, w).setTint(r); ekle(im('parke', 2).setOrigin(0, 4 / 62).setPosition(y.x + i * w, y.y).setDisplaySize(w + 0.4, 62), y.x + i * w, w).setTint(r); } }
      else if (y.tur === 'sandik') ekle(im(`puf_${y.boy > 60 ? 80 : 40}`, 3).setOrigin(0, 1).setPosition(y.x - (4 * y.en) / 80, y.y + y.boy + 4).setDisplaySize((y.en * 88) / 80, ((y.boy + 0) * (y.boy > 60 ? 88 : 48)) / (y.boy > 60 ? 80 : 40)), y.x, y.en).setTint(serin(y.x + 2) ? 0xc4d8f2 : 0xffffff);
      else if (y.tur === 'yumusak' && y.gizli) this.gizliler.push({ y, v: 0, ic: ekle(im('sir', -25).setOrigin(0.5, 8 / 44).setPosition(y.x + y.en / 2, y.y).setScale((PX * y.en) / 116, PX), y.x, y.en), on: im('belir', 3.1).setOrigin(0.5, 8 / 44).setPosition(y.x + y.en / 2, y.y).setScale((PX * y.en) / 116, PX).setAlpha(0) });
      else if (y.tur === 'yumusak') { ekle(im('raf', 3).setOrigin(0.5, 8 / 44).setPosition(y.x + y.en / 2, y.y).setScale((PX * y.en) / 116, PX), y.x, y.en); ekle(im('sir', -25).setOrigin(0.5, 8 / 44).setPosition(y.x + y.en / 2 + 17, y.y - 20).setScale((PX * y.en) / 122, PX * 0.95), y.x, y.en); }
      else if (y.tur === 'cam') { const g: Resim[] = [], no = B.odalar!.findIndex((o) => y.x > o.x0 && y.x < o.x1), ayna = y.y < -100, ust = ayna ? -60 : y.y; for (let q = ust; q < y.y + y.boy; q += 159) { const b = Math.min(159.6, y.y + y.boy - q), r = ekle(im(ayna ? 'ayna7' : 'cam7', 8.2).setOrigin(0.5, 0).setPosition(y.x + y.en / 2, q), y.x, y.en); if (b < 159) r.setCrop(0, 0, r.frame.width, b * 3); g.push(r); } if (!ayna) g.push(ekle(im('camBas', 8.3).setOrigin(0.5, 0.8).setPosition(y.x + y.en / 2, ust + 4), y.x - 12, 40)); this.camlar.push({ x: y.x + y.en / 2, alt: y.y + y.boy, g, ayna, no, kirik: false }); }
      else if (y.tur === 'dolap') { const no = B.odalar!.findIndex((o) => y.x > o.x0 && y.x < o.x1), o = B.odalar![no], ust = Math.min(o.kapilar[0].y, o.kapilar[1].y), alt = Math.max(o.kapilar[0].y, o.kapilar[1].y); if (alt > ust) ekle(im('alt7', 2.2).setOrigin(0, 0).setPosition(y.x, ust).setDisplaySize(y.en, alt - ust + 6), y.x, y.en); this.dolapEkle(o.eksen, ust, false, no); }
    }
    B.odalar!.forEach((o, i) => { if (o.uclarda) for (const q of o.kapilar) { this.dolapEkle(q.x + (q.x < o.eksen ? -4 : 4), q.y, true, i); this.dolaplar.at(-1)!.g.setTint(q.x < o.eksen ? 0x9dc6ff : 0xffb9b0); } if (o.perde) { const en = o.eksen - o.x0 - 46; this.perdeler.push({ g: s.add.image(o.x0 - 6, 416, 'perde').setOrigin(0, 1).setDisplaySize(en, 620).setDepth(12.5), no: i }); } });
    // Çıkılan yerdeki dar dolap: uyur, Mualla'yı tükürürken uyanır
    B.odalar!.forEach((o) => { const n = B.odalar!.find((q) => o.cikis.x > q.x0 && o.cikis.x < q.x1); if (n?.uclarda) return; this.dolapEkle(o.cikis.x - 22, o.cikis.y, true, -1); if (n) this.dolapEkle(2 * n.eksen - o.cikis.x + 22, o.cikis.y, true, -1); });
    for (const y of B.yalancilar ?? []) this.yalancilar.push({ ...y, t: -1, g: ekle(im('raf', 3).setOrigin(0.5, 8 / 44).setPosition(y.x + y.en / 2, y.y).setScale((PX * y.en) / 116, PX), y.x, y.en) });
    for (const [x, y, ad, k, ters] of [[3520, 440, 'vazo7', 0.9, false], [3850, 440, 'koltuk7', 0.9, false], [4330, 440, 'vazo7', 1, true], [5350, 440, 'vazo7', 0.9, false], [9150, 440, 'koltuk7', 1, false], [9560, 440, 'vazo7', 1, false], [11060, 440, 'koltuk7', 0.95, true], [11900, 440, 'vazo7', 0.95, false], [12860, 440, 'koltuk7', 1, false], [13290, 440, 'vazo7', 1, true], [13760, 440, 'koltuk7', 0.95, false], [14080, 440, 'vazo7', 0.95, false], [16110, 380, 'vazo7', 1, false], [17280, 440, 'koltuk7', 1, true], [17860, 440, 'vazo7', 1, false]] as [number, number, string, number, boolean][]) { const g = ekle(im(ad, 0.6).setOrigin(0.5, 1).setPosition(x, y + 2).setScale(PX * k).setFlipX(ters), x - 50, 100).setTint(serin(x) ? 0xb4cdea : 0xe4d4d8); if (x > B.kacis && x < B.tersten![1]) this.savrulan.push({ g, x, y: y + 2, t: -1 }); }
    for (const x of [3710, 9420]) { ekle(im('boyIc', 0.61).setOrigin(0.5, 1).setPosition(x, 424), x - 40, 80); ekle(im('boyAyna', 0.65).setOrigin(0.5, 1).setPosition(x, 444), x - 40, 80); }
    this.pasaYansi = im('pasa0', 0.63, 'dekor').setScale(PX * 0.52).setTint(SERIN).setVisible(false);
    this.ikiz = new Kukla(s, 'kuklaIkiz', 9); this.ikizSapka = im('sapka', 10, 'dekor').setOrigin(0.5, 0.82);
    this.kapak = [0, 1].map((i) => s.add.image(0, 0, 'kapak7').setOrigin(i ? 0 : 1, 0).setFlipX(!!i).setScrollFactor(0).setDepth(28.5).setVisible(false));
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 9330, y: 440, yuz: 'gul' }, { x: 17330, y: 440, git: 16300 }], [
      { x: 860, y: 270, is: 'bak' }, { x: 2060, y: 270, is: 'bak' }, { x: 3672, y: 440, is: 'bak' }, { x: 4090, y: 410 }, { x: 4720, y: 402 }, { x: 5145, y: 398 }, { x: 6100, y: 270 }, { x: 7300, y: 270, is: 'bak' }, { x: 9382, y: 440, is: 'bak' }, { x: 10440, y: 230 },
      { x: 11060, y: 354, is: 'gagala' }, { x: 11530, y: 420 }, { x: 12190, y: 398 }, { x: 12610, y: 402 }, { x: 12860, y: 350 }, { x: 13290, y: 340 }, { x: 13760, y: 350 }, { x: 14080, y: 345 }, { x: 16110, y: 280 }, { x: 17290, y: 348 },
    ]);
    s.events.once('shutdown', () => { this.ikiz.yok(); this.cevir(false, true); });
  }
  private dolapEkle(x: number, y: number, dar: boolean, oda: number) { const im = (ad: string, z: number) => this.s.add.image(0, 0, 'ayna', ad).setScale(PX * 0.9).setDepth(z), n = dar ? 1 : 2; this.dolaplar.push({ x, y, dar, oda, ac: 0, sars: 0, kirp: Math.random() * 3, g: im(dar ? 'dolapDar' : 'dolap', oda < 0 ? 2.6 : 4), goz: Array.from({ length: n }, () => im('dgoz', oda < 0 ? 2.61 : 4.1)), bebek: Array.from({ length: n }, () => im('dbebek', oda < 0 ? 2.62 : 4.2)) }); }

  /** Aynanın içine girince ekran döner kapı gibi çevrilir. */
  private cevir(v: boolean, hemen = false) { if (v === this.ters) return; this.ters = v; const k = document.getElementById('oyun')!; k.classList.toggle('donuyor', !hemen); k.classList.toggle('ters', v); this.ici.setTexture(v ? 'aynaIciB' : 'aynaIciA'); this.s.registry.get('kumanda').ters = v; if (!hemen) { calar.cal('ayna'); calar.cal('dolapDondu'); AY.t = 0.55; if (!v) { calar.cal('elIndi', 0.8); this.s.cameras.main.shake(320, 0.009); } } /* çıkarken Eldiven içeriden cama çarpar */ }
  get tersMi() { return this.ters; }
  /** Ekran dönerken oyun kısa bir an bekler. */
  bekle(dt: number) { AY.t = Math.max(0, AY.t - dt); return AY.t > 0; }
  /** Odada kamera yerinde durur, iki yan birden görünür. */
  get odaX() { const o = this.d.ayna!.oda; return o && this.d.durum !== 'bitti' ? o.eksen : undefined; }
  get icinde() { return this.d.ayna!.dolapta > 0.16; }
  /** Dolabın kapakları henüz açılmadı mı? */
  get kapali() { return this.acilma > 0; }

  olay(o: Olay) {
    const { d, p } = this, m = d.m, A = d.ayna!;
    switch (o) {
      case 'dolapKapandi': { for (const q of this.dolaplar) if (q.oda === A.no) q.ac = 0.2; const z = A.ikiz; for (const x of [m.x, z ? A.gercek(z.m.x) : m.x]) p.duman(x, m.y - 30, 5, 0.5); break; }
      case 'dolapAcildi': for (const q of this.dolaplar) if ((q.oda < 0 || (q.dar && q.oda === A.no)) && Math.abs(q.x - m.x) < 1000 && Math.abs(q.y - m.y) < 200) { q.ac = 0.55; q.sars = 0.5; p.duman(q.x + 20, q.y - 40, 6, 0.6); } this.yoldas.paso.irkil(); break;
      case 'dogdu': this.yoldas.basaAl(); for (const q of this.camlar) q.kirik = false; for (const q of this.savrulan) { q.t = -1; q.g.setPosition(q.x, q.y).setAngle(0).setAlpha(1).setDepth(0.6); } for (const y of this.yalancilar) y.t = -1; break;
      case 'kapida': { const q = this.dolaplar.find((w) => w.oda === A.no && (!w.dar || Math.abs(w.x - m.x) < 60)); if (q) q.sars = 0.2; break; }
      case 'yanlisKapi': { const q = this.dolaplar.find((w) => w.oda === A.no && Math.abs(w.x - m.x) < 60); if (q) { q.sars = 0.55; calar.cal('bilemedi', 0.9, 0.5); } this.yanlis = 3; break; }
      default:
    }
  }
  /** Yansımanın sesleri Mualla'nınkinden biraz ince ve kısık duyulur. */
  private ikizOlay(o: Olay) { const A = this.d.ayna!, z = A.ikiz; if (!z || !A.oda) return; const x = A.gercek(z.m.x), y = z.m.y; if (o === 'zipla') for (const k of [-6, 6]) this.p.toz(x + k, y, k); else if (o === 'indi') { this.ikiz.inis(Math.max(120, z.inisHizi)); for (const k of [-8, 8]) this.p.toz(x + k, y, -Math.sign(k)); } else if (o === 'cik') { this.ikiz.sars(300); this.p.duman(x, y - 6, 6, 0.55); } if (['zipla', 'indi', 'cik', 'at'].includes(o)) calar.cal(o, 1.32, 0.4); }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d, p } = this, { m, e } = d, A = d.ayna!, o = A.oda, z = A.ikiz, gor = (x: number, pay = 120) => x > kx - pay && x < kx + en + pay; void gorus;
    const [ta, tb] = d.b.tersten!; if (d.durum === 'oyun' || d.durum === 'bitti') this.cevir(m.x > ta && m.x < tb, m.cikis > 8 && d.durumSuresi < 0.1 && d.t > 0.2 && Math.abs(m.x - d.b.bayraklar[d.bayrak].x) < 4);
    this.ici.setScale(oran).setSize(sabitEn + 2, 420).setPosition(-oran, (18 - ky * 0.1) * oran).setTilePosition(kx * 0.4 * 2, 0);
    for (const q of this.sabitler) q.g.setVisible(q.x + q.en > kx - 30 && q.x < kx + en + 30);
    for (const a of this.avizeler) { const v = gor(a.x, 100); a.g.setVisible(v); if (v) { a.g.setPosition(a.x, ky - 8).setAngle(Math.sin(t * 0.9 + a.faz) * 1.8 + (e.durum === 'kovala' ? Math.sin(t * 6 + a.faz) * 3 : 0)); if (Math.random() < dt * 0.7) p.at('yildiz', a.x + (Math.random() - 0.5) * 100, ky + 84 + Math.random() * 40, { omur: 0.5, olcek: 0.3, don: 120, derinlik: -9 }); } }
    this.yanlis = Math.max(0, this.yanlis - dt);
    // Dolaplar: her göz kendi yanındakini izler
    for (const q of this.dolaplar) {
      const v = gor(q.x, 80); q.g.setVisible(v); q.goz.forEach((g) => g.setVisible(v)); q.bebek.forEach((g) => g.setVisible(v)); if (!v) continue; q.ac -= dt; q.sars = Math.max(0, q.sars - dt); q.kirp -= dt; if (q.kirp < -0.13) q.kirp = 1.2 + Math.random() * 3;
      const yutuyor = q.oda === A.no && q.oda >= 0 && A.dolapta > 0.18, sal = Math.sin(t * 44) * (q.sars * 5 + (yutuyor ? 2.4 : 0)), nefes = 1 + 0.012 * Math.sin(t * 2 + q.x) + (yutuyor ? 0.07 * Math.sin(A.dolapta * 26) : 0), uyur = q.oda >= 0 ? q.oda !== A.no : q.ac < -1.6, istah = q.oda === A.no && A.kapida.some(Boolean) ? 4 * Math.abs(Math.sin(t * 13)) : 0;
      q.g.setFrame(`${q.dar ? 'dolapDar' : 'dolap'}${q.ac > 0 ? 'Acik' : ''}`).setOrigin(0.5, (12 + 164) / 182).setPosition(q.x + sal, q.y - istah).setScale(PX * 0.9 * (2 - nefes), PX * 0.9 * nefes);
      q.goz.forEach((g, i) => { const gx = q.x + sal + (q.dar ? 0 : i ? 17 : -17), gy = q.y - istah - 128 * nefes, sol = q.dar ? q.x < (o?.eksen ?? 1e9) : !i, ix = z && o ? A.gercek(z.m.x) : m.x, iy = z ? z.m.y : m.y, buSol = m.x < q.x, h = q.dar ? (Math.abs(m.x - q.x) < Math.abs(ix - q.x) ? [m.x, m.y] : [ix, iy]) : sol === buSol ? [m.x, m.y] : [ix, iy], dx = h[0] - gx, dy = h[1] - 40 - gy, l = Math.max(1, Math.hypot(dx, dy)), kapali = uyur || q.kirp < 0 || yutuyor; g.setFrame(kapali ? 'dgozYum' : 'dgoz').setPosition(gx, gy); q.bebek[i].setVisible(!kapali).setPosition(gx + (dx / l) * 4.6, gy + (dy / l) * 4.6); });
    }
    // Görünmeyen basamak: aynada parlar, basınca bir an önde de belirir
    for (const g of this.gizliler) { const ustte = m.yerde && Math.abs(m.y - g.y.y) < 3 && m.x > g.y.x - 14 && m.x < g.y.x + g.y.en + 14; g.v = ustte ? 1 : Math.max(0, g.v - dt * 1.3); g.on.setAlpha(g.v).setVisible(g.v > 0.01); g.ic.setAlpha(0.66 + 0.26 * Math.sin(t * 3 + g.y.x)); if (gor(g.y.x) && Math.random() < dt * 1.6) p.at('yildiz', g.y.x + Math.random() * g.y.en, g.y.y - 2, { vy: -18, omur: 0.6, olcek: 0.3, don: 160, derinlik: -24.6 }); }
    // Yalancı basamak: aynada karşılığı yoktur, değince dağılır
    for (const y of this.yalancilar) { if (y.t < 0 && m.x > y.x - 10 && m.x < y.x + y.en + 10 && m.vy > 0 && m.y > y.y && m.y < y.y + 46) { y.t = 0; calar.cal('puf'); calar.cal('bilemedi', 1.2, 0.5); for (let i = 0; i < 9; i++) p.at('duman1', y.x + Math.random() * y.en, y.y + 6, { vx: (Math.random() - 0.5) * 120, vy: -20 - Math.random() * 50, omur: 0.5, olcek: 0.4, buyu: 0.6, derinlik: 8 }); } if (y.t >= 0) y.t += dt; y.g.setAlpha(y.t < 0 ? 1 : Math.max(0, 1 - y.t * 6)); }
    this.camCiz(dt); for (const q of this.perdeler) q.g.setVisible(gor(q.g.x + 200, 400)).setAngle(Math.sin(t * 0.8) * 0.3);
    this.ikizCiz(t, dt, gor);
    // Boy aynasındaki Paşa
    const P = this.yoldas.paso, bx = [3710, 9420].find((x) => Math.abs(P.x - x) < 90); this.pasaYansi.setVisible(bx !== undefined && P.varis >= 0); if (bx !== undefined) this.pasaYansi.setFrame(this.yoldas.pasa.frame.name).setPosition(bx + (bx - P.x) * 0.2 + 4, P.y - 2 - Math.abs(Math.sin(t * 3)) * 3).setFlipX(!this.yoldas.pasa.flipX).setAngle(-this.yoldas.pasa.angle);
    if (!this.son) this.yoldas.ciz(t, dt);
    // Kapaklar: dolabın içi
    const b0 = A.sure * 0.235, k = A.dolapta >= 0 ? yum((A.dolapta - b0) / (A.sure * 0.28)) : this.acilma > 0 ? yum(this.acilma / 0.3) : 0; if (A.dolapta >= 0) this.acilma = 0.3; else this.acilma = Math.max(0, this.acilma - dt); const w = sabitEn / 2 + 8; if (A.dolapta >= b0 && A.dolapta - dt < b0) calar.cal('dolapDondu');
    this.kapak.forEach((g, i) => g.setVisible(k > 0.005).setDisplaySize(w * oran, (GORUS + 2) * oran).setX((i ? sabitEn - k * w + 4 : k * w - 4) * oran));
  }
  private acilma = 0;
  /** Yanlış dolaba yaslandıktan sonra ipucunun kalan süresi. */
  yanlis = 0;

  private camCiz(dt: number) {
    // Kaçışta cam Mualla'yı durdurur, Eldiven'i durdurmaz: içinden geçerken tuzla buz olur.
    const e = this.d.e; for (const c of this.camlar) { if (c.no < 0 && !c.kirik && e.durum === 'kovala' && this.d.m.x > c.x + 20 && e.x > c.x - 34) { c.kirik = true; calar.cal('camKirildi'); (this.s.cameras.main as Phaser.Cameras.Scene2D.Camera).shake(140, 0.005); for (let i = 0; i < 22; i++) { const h = 90 + Math.random() * 230; this.kiriklar.push({ g: this.s.add.image(c.x, c.alt - Math.random() * 290, 'ayna', `kirik${i % 3}`).setScale(PX * (0.45 + Math.random() * 0.75)).setDepth(10.6).setAngle(Math.random() * 360), vx: h, vy: -160 + Math.random() * 190, don: (Math.random() - 0.5) * 900, t: 0 }); } } if (c.kirik) c.g.forEach((g) => g.setVisible(false)); }
    for (const q of this.savrulan) { if (q.t < 0 && e.durum === 'kovala' && e.x > q.x - 46 && this.d.m.x > q.x + 40) { q.t = 0; calar.cal('kartDustu', 0.7, 0.7); for (const k of [-16, 0, 16]) this.p.toz(q.x + k, q.y, Math.sign(k)); } if (q.t >= 0) { q.t += dt; const v = q.t; q.g.setDepth(8.4).setPosition(q.x + 190 * v, q.y - 330 * v + 620 * v * v).setAngle(330 * v).setAlpha(sinirla((1.1 - v) * 3, 0, 1)); } }
    this.kiriklar = this.kiriklar.filter((q) => { q.t += dt; if (q.t > 1) { q.g.destroy(); return false; } q.vy += 900 * dt; q.g.setPosition(q.g.x + q.vx * dt, q.g.y + q.vy * dt).setAngle(q.g.angle + q.don * dt).setAlpha(Math.min(1, (1 - q.t) * 3)); return true; });
    const { d } = this, A = d.ayna!, z = A.ikiz, x: [number, number] = [d.s.durum === 'ucuyor' ? d.s.x : NaN, z && z.s.durum === 'ucuyor' ? A.gercek(z.s.x) : NaN];
    x.forEach((v, i) => { const once = this.sapkaX[i]; for (const c of this.camlar) if (c.no === A.no && Number.isFinite(v) && Number.isFinite(once) && (once - c.x) * (v - c.x) <= 0 && Math.abs(v - once) < 90 && v !== once) { const y = (i ? z!.s.y : d.s.y) - 10; for (const o of [0, 0.09]) this.dalgalar.push({ g: this.s.add.image(c.x, y, 'ayna', 'dalga').setScale(0.01).setDepth(10.5), t: -o, yon: Math.sign(v - once) }); calar.cal('camdanGecti', i ? 1.2 : 1); this.p.konfeti(c.x, y, 3, 0.5); } }); this.sapkaX = x;
    this.dalgalar = this.dalgalar.filter((q) => { q.t += dt; const u = q.t / 0.5; if (u >= 1) { q.g.destroy(); return false; } q.g.setVisible(u > 0).setScale(PX * (0.4 + 1.5 * Math.max(0, u))).setAlpha(1 - Math.max(0, u)); return true; });
  }

  /** Yansımanın pozu. Mualla durunca o kendi bildiğini yapar: selam verir, sabırsızlanır, sevinir. */
  private poz(z: Dunya, sapkali: boolean): [string, (t: number) => Poz, number] {
    const m = z.m; if (m.cikis < 0.34) return ['cik', () => CIK(m.cikis), 0.03]; if (m.atis < 0.24) return [m.yerde ? 'at' : 'atHava', () => AT(m.atis, m.yerde), 0.045]; if (!m.yerde) return ['hava', (t) => HAVA(m.vy, t, sapkali), 0.08];
    if (Math.abs(m.vx) > 12) return ['kos', () => KOS(this.evre, sinirla(Math.abs(m.vx) / 185, 0.3, 1)), 0.1]; const b = this.bosta % 12; return b > 1.6 && b < 3.2 ? ['selam', SELAM, 0.14] : b > 5 && b < 8 ? ['sabirsiz', SABIRSIZ, 0.2] : b > 9.4 && b < 11 ? ['sevin', SEVIN, 0.16] : ['dur', DUR, 0.17];
  }
  private ikizCiz(t: number, dt: number, gor: (x: number, pay?: number) => boolean) {
    const { d } = this, A = d.ayna!, z = A.ikiz, sp = this.ikizSapka, salon = !z && SALON.some(([a, b]) => d.m.x > a && d.m.x < b) && d.durum !== 'bitti', w = z ?? (salon ? d : undefined), v = !!w && !this.icinde && (d.durum === 'oyun' || d.durum === 'yakalandi'); this.ikiz.resim.setVisible(v); sp.setVisible(v); if (!w || !v) { this.ikiz.yerlestir(0, -9999); return; }
    for (const q of A.al()) this.ikizOlay(q);
    const m = w.m, durgun = m.yerde && Math.abs(m.vx) < 5; this.bosta = durgun ? this.bosta + dt : 0; this.evre += ((Math.abs(m.vx) * dt) / (67 * sinirla(Math.abs(m.vx) / 185, 0.3, 1))) * Math.PI * 2;
    const G = z ? this.giris : undefined, x = z ? A.gercek(m.x) : m.x + 40, y = z ? m.y - (G?.dusus ?? 0) : m.y - 30 - (d.durum === 'yakalandi' ? Math.max(0, d.durumSuresi - 0.22) ** 1.5 * 420 : 0), yon = z ? -m.yon : m.yon, k = z ? 1 : 0.86, sapkali = w.s.durum === 'basta', [ad, uret, gecis] = d.durum === 'yakalandi' ? (['korku', KORKU, 0.1] as [string, (t: number) => Poz, number])   : G ? [G.ad, G.uret, G.gecis] : this.poz(w, sapkali), der = z ? 9 : -24;
    this.ikiz.guncelle(dt, ad, uret, { gecis, yon, bak: ad === 'dur' && z ? [Math.sign(d.m.x - x) * 0.9, 0] : undefined, cokebilir: m.yerde }); this.ikiz.resim.setDepth(der); this.ikiz.yerlestir(x, y, k, k); this.ikiz.isik(z ? 0xd3e4ff : this.ters ? 0xffdcc0 : 0xb7d2ee); const solar = z ? 1 : 0.5 * sinirla(1 - (d.m.x - d.b.tersten![1] - 20) / 130, 0, 1); this.ikiz.resim.setAlpha(solar); sp.setAlpha(solar); void gor; // son salonda yansıma silinir: örtülü aynanın habercisi
    const q = this.ikiz.sapka, en = this.ikiz.enOrani, sl = ad === 'selam' ? SELAM_SAPKA(this.ikiz.t) : 0, renk = z ? 0xd3e4ff : 0xb7d2ee; sp.setTint(renk).setDepth(der + 1);
    if (G) sp.setVisible(false); else if (sapkali) sp.setFrame('sapka').setOrigin(0.5, 0.82).setFlipX(en < 0).setScale(PX * 0.54 * Math.abs(en) * k, PX * 0.54 * k).setPosition(x + (q.x + 5 * sl) * en * k, y + (q.y - 4.5 * sl) * k).setAngle((q.r + 17 * sl) * Math.sign(en));
    else if (w.s.durum === 'ucuyor') sp.setFrame('sapka').setOrigin(0.5, 0.5).setScale(PX * 0.8).setPosition(z ? A.gercek(w.s.x) : w.s.x + 40, w.s.y - 12 - (z ? 0 : 30)).setAngle(sp.angle - dt * 760);
    else sp.setFrame('sapkaTers').setOrigin(0.5, 0.86).setScale(PX * 0.84).setAngle(0).setPosition(z ? A.gercek(w.s.x) : w.s.x + 40, w.s.y + 1 - (z ? 0 : 30));
  }

  /**
   * Bitiş: örtülü son ayna. Örtü düşer; içinde Mualla'nın yansıması yoktur, seyircinin gördüğü sahne vardır: masa, şapka, ışık ve tek başına bir eldiven.
   * Kamera kola doğru çıkar: eldivenin ağzı boştur. Sonra gökten bir çan sesi gelir, tramvay havada durur.
   */
  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, m = d.m, y0 = m.y, gecti = (a: number) => once < a && q >= a, e = (a: number, b: number) => yum((q - a) / (b - a)), CX = m.x + 214, CY = y0 - 146, PERDE = 15.1;
    if (!this.son) { const im = (ad: string, z: number) => s.add.image(0, 0, 'ayna', ad).setScale(PX).setDepth(z); this.son = { x: CX, ic: s.add.image(CX, CY, 'sahne7').setDisplaySize(300, 232).setDepth(5), cerceve: im('cerceveDev', 7).setOrigin(173 / 346, (34 + 131) / 304).setPosition(CX, CY), ortu: im('ortu7', 7.2).setOrigin(0.5, 0).setPosition(CX, CY - 136), karanlik: s.add.rectangle(CX, CY, 304, 236, 0x0b050c).setDepth(6.6).setAlpha(0), salon: s.add.image(CX, CY, 'aynaIciA').setScale(0.5).setCrop(180, 188, 600, 464).setDepth(6.7).setVisible(false), yigin: im('kolYer', 5.9).setOrigin(0.5, 1).setVisible(false), kol: im('kolYer', 5.9).setTexture('dekor', 'kol').setOrigin(0.5, 1), tram: im('tramvay7', 11.2).setOrigin(0.5, 1).setPosition(CX - 900, -500) }; this.ikiz.resim.setVisible(false); this.ikizSapka.setVisible(false); calar.muzik(null); }
    const S = this.son, CEKER = 1, DUSER = 1.5, YAKLAS = 1.9, KOL = 4.1, DON = 6, CAMDA = 6.75, VUR2 = 7.2, SON = 8.3, YANSI = 8.6, TRAM = 10.3, HANIM_BIN = 12, BIN = 12.8, KALK = 13.5;
    // Örtü: yere yığılır, sonra kaybolur
    const c = sinirla((q - CEKER) / 0.6, 0, 1), dus = sinirla((q - DUSER) / 0.5, 0, 1); S.ortu.setPosition(CX - 14 * c - 10 * dus, CY - 136 + 10 * c + 246 * dus * dus).setScale(PX * (1 - 0.06 * dus), PX * (1 - 0.86 * dus * dus)).setAngle(-3 * c * (1 - dus)); if (gecti(CEKER)) calar.cal('kayma', 1.1); if (gecti(DUSER + 0.45)) { calar.cal('puf', 0.8); for (const x of [-120, -60, 0, 60, 120]) p.toz(CX + x, y0, Math.sign(x)); }
    // Aynadaki sahne: eldiven şapkayı yoklar, eli boş kalkar. Kolu bileğinden sıyrılıp düşer: içinde kimse yoktur.
    // Eldiven önce kendi bileğine bakar, sonra Mualla'yı görür, cama gelip avcunu dayar. Işık söner.
    const k0 = 0.44, asili = CY + 8, ara1 = q > 2.2 && q < 3.8 ? Math.sin(Math.min(Math.PI, (q - 2.2) * 2)) : 0, titrer = q > KOL - 0.4 && q < KOL ? Math.sin(q * 60) * 1.8 : 0, bakar = e(KOL + 0.7, KOL + 1.05) * (1 - e(DON - 0.1, DON + 0.2)), gelir = e(DON, CAMDA), vurus = [CAMDA, VUR2].reduce((y, v) => y + (q > v - 0.14 && q < v + 0.2 ? Math.sin(((q - v + 0.14) / 0.34) * Math.PI) : 0), 0), k = ara(k0, 0.56, gelir) + 0.13 * vurus, acik = ara(-19 * bakar, -188, gelir), rd = (acik * Math.PI) / 180;
    const mx0 = ara(CX + 2 + titrer, CX - 62, gelir), my0 = ara(asili - 94 * k0 + 12 * ara1 + 2.5 * Math.sin(q * 2.6) - 8 * bakar, CY + 22, gelir), ex = mx0 - 94 * k * Math.sin(rd), ey = q < DUSER - 0.2 ? -1e5 : my0 + 94 * k * Math.cos(rd);
    { const v = Math.max(0, q - KOL), INIS = 0.62, u = sinirla(v / INIS, 0, 1), ust = CY - 115, px = PX * k0, bilek = asili - 166 * k0, boy = Math.max(8, (v > 0 ? bilek : my0 + 94 * k0 - 166 * k0) - ust);
      // Bağlıyken: tavandan inen kol, aynanın üst kenarında kesilir.
      if (v <= 0) S.kol.setTexture('dekor', 'kol').setOrigin(0.5, 1).setVisible(q > DUSER - 0.2).setCrop(0, 900 - boy / px, 330, boy / px).setPosition(ex, bilek + (ey - asili)).setScale(px).setAngle(0);
      else if (u < 1) { const x = CX + 2 + 80 * u, alt = bilek + 8 + (CY + 66 - bilek) * u * u, B = 154 * 0.82 * (1 - 0.3 * u * u), kes = Math.max(0, ust - (alt - B)); S.kol.setTexture('ayna', 'kolDus').setOrigin(0.5, 1).setVisible(true).setCrop(0, (kes / B) * 462, 204, 462 - (kes / B) * 462).setPosition(x, alt).setScale(PX * 0.86 * (1 + 0.1 * Math.sin(v * 17)), (PX * B) / 154).setAngle(7 * Math.sin(v * 9)); }
      else S.kol.setVisible(false);
      const yat = sinirla((v - INIS) / 0.34, 0, 1), yay = Math.sin(yat * Math.PI * 2) * (1 - yat) * 0.3; S.yigin.setVisible(v >= INIS && q < SON + 0.2).setPosition(CX + 82, CY + 66).setScale(PX * 0.76 * (1 + yay), PX * 0.76 * (1 - yay));
      if (gecti(KOL)) calar.cal('kayma', 0.8); if (gecti(KOL + INIS)) { calar.cal('puf', 0.7, 0.8); for (const x of [52, 124]) p.toz(CX + x, CY + 64, Math.sign(x - 88)); } }
    S.karanlik.setAlpha(e(SON - 0.4, SON + 0.15)); if (gecti(SON - 0.35)) calar.cal('sonme');
    if (gecti(1.7)) calar.cal('hatira', 0.8); if (gecti(2.9)) calar.cal('sapkaKondu', 0.8, 0.6); if (gecti(KOL + 0.8)) calar.cal('bosluk'); if (gecti(DON)) calar.cal('irkildi', 0.8, 0.5);
    for (const [v, g] of [[CAMDA, 1], [VUR2, 0.8]]) if (gecti(v)) { calar.cal('sapkaKondu', 0.75, 1.5 * g); calar.cal('camdanGecti', 0.62, 0.9 * g); s.cameras.main.shake(90, 0.003); for (const o of [0, 0.12]) this.dalgalar.push({ g: s.add.image(CX - 62, CY - 22, 'ayna', 'dalga').setScale(0.01).setDepth(6.4), t: -o, yon: 1 }); } // cama iki kez vurur
    // Işık sönünce ayna yeniden sıradan bir ayna olur: salon ve Mualla'nın kendi yansıması belirir.
    S.salon.setAlpha(e(YANSI, YANSI + 0.8)).setVisible(q > YANSI);
    { const v = e(YANSI, YANSI + 0.7) * (1 - e(BIN - 0.1, BIN + 0.1)), r = this.ikiz; r.resim.setVisible(v > 0.01); if (v > 0.01) { r.guncelle(dt, 'dur', DUR, { gecis: 0.17, yon: -1, bak: [-0.9, 0], cokebilir: true }); r.resim.setDepth(6.8).setAlpha(v); r.isik(0xb7d2ee); r.yerlestir(m.x + 112, CY + 108, 0.86, 0.86); const h = r.sapka, en = r.enOrani; this.ikizSapka.setVisible(true).setDepth(6.85).setAlpha(v).setTint(0xb7d2ee).setFrame('sapka').setOrigin(0.5, 0.82).setFlipX(en < 0).setScale(PX * 0.54 * Math.abs(en) * 0.86, PX * 0.54 * 0.86).setPosition(m.x + 112 + h.x * en * 0.86, CY + 108 + h.y * 0.86).setAngle(h.r * Math.sign(en)); } else this.ikizSapka.setVisible(false); }
    // Tramvay: çanını çalarak yukarıdan süzülür, arka basamağı Mualla'nın önünde durur. Karo Kızı içeri, Paşa damına, Mualla basamağa.
    const B7 = PX * 1.1, bir = 1.1, g = e(TRAM, TRAM + 1.6), git = Math.max(0, q - KALK), durak = m.x + 218, tx = ara(m.x - 640, durak, g) + 330 * git * git, ty = ara(y0 - 340, y0 - 7, Math.sin((g * Math.PI) / 2)) + (g >= 1 ? 3 * Math.sin(q * 3) : 0) - 150 * git * git - 46 * git, tac = 9 * (1 - g) - 10 * Math.min(1, git), rad = (tac * Math.PI) / 180;
    S.tram.setVisible(q > TRAM - 0.05).setOrigin(180 / 334, 1).setPosition(tx, ty).setAngle(tac).setScale(B7).setDepth(7.5); if (gecti(TRAM - 0.6) || gecti(TRAM + 0.2)) calar.cal('can'); if (gecti(KALK)) calar.cal('can', 1.05); if (gecti(TRAM + 1.6)) calar.cal('sapkaKondu', 0.7);
    if (q > TRAM && (g < 1 || git > 0) && Math.random() < dt * 30) p.at('yildiz', tx - 170 + Math.random() * 30, ty - 10 - Math.random() * 40, { vx: -70, vy: 20, omur: 0.8, olcek: 0.5, don: 200, derinlik: 7.4 });
    /** Tramvayın üstündeki bir noktanın ekrandaki yeri; x: ortadan, y: tekerlekten yukarı. */
    const ust = (x: number, y: number) => ({ x: tx + (x * Math.cos(rad) + y * Math.sin(rad)) * bir, y: ty + (x * Math.sin(rad) - y * Math.cos(rad)) * bir });
    let M: { x: number; y: number; vy: number } | undefined; const basamak = ust(-154, 32);
    if (q > BIN) { const v = sinirla((q - BIN) / 0.42, 0, 1); M = v < 1 ? { x: ara(m.x, basamak.x, v), y: ara(y0, basamak.y, v) - 52 * Math.sin(Math.PI * v), vy: v < 0.5 ? -220 : 160 } : { ...basamak, vy: 0 }; if (gecti(BIN)) calar.cal('zipla'); if (gecti(BIN + 0.42)) { calar.cal('indi'); calar.cal('bitis'); p.konfeti(basamak.x, basamak.y - 40, 14, 1.1); } }
    m.yon = q < 0.2 ? m.yon : 1; Y.panik = q > KOL + 0.2 && q < SON;
    if (q < HANIM_BIN) { Y.ciz(t, dt); this.binis = { hx: Y.h.x, hy: Y.h.y, px: Y.p.x, py: Y.p.y }; }
    else { // kart döne döne kapıdan girer, güvercin dama konar
      const A0 = this.binis, u = sinirla((q - HANIM_BIN) / 0.6, 0, 1), v = sinirla((q - HANIM_BIN - 0.15) / 0.75, 0, 1), kapi = ust(-125, 36), dam = ust(-40, 122), c7 = Math.cos(u * Math.PI * 6), hx = ara(A0.hx, kapi.x, yum(u)), hy = ara(A0.hy, kapi.y, yum(u)) - 78 * Math.sin(Math.PI * u); Y.elle = true; if (gecti(HANIM_BIN)) calar.cal('kartAtildi', 0.9); if (gecti(HANIM_BIN + 0.15)) calar.cal('kanat', 1.15, 0.4);
      Y.hanim.setVisible(u < 1 && c7 >= 0).setFrame('hanim_gul').setPosition(hx, hy).setAngle(0).setScale(PX * 0.6 * c7 * (1 - 0.2 * u), PX * 0.6 * (1 - 0.2 * u)); Y.sirt.setVisible(u < 1 && c7 < 0).setPosition(hx, hy - 50).setScale(PX * 0.95 * c7, PX * 0.95).setAngle(10);
      const kan = Math.sin(t * 27); Y.pasa.setVisible(true).setFrame(v < 1 ? (kan > 0 ? 'pasa2' : 'pasa3') : 'pasa0').setFlipX(true).setPosition(ara(A0.px, dam.x, yum(v)), ara(A0.py, dam.y - 17, yum(v)) - 40 * Math.sin(Math.PI * v)).setAngle(v < 1 ? 0 : tac).setScale(PX * 0.6).setDepth(7.6);
    }
    this.bak = q < 2 ? [0.9, -0.3] : q < CAMDA ? [0.95, -0.55] : q < SON ? [0.95, -0.35] : q < TRAM - 0.4 ? [0.9, 0] : q < TRAM + 0.9 ? [-0.5, -0.9] : [0.95, -0.3];
    const yak = e(YAKLAS, YAKLAS + 0.9), don = e(TRAM - 0.7, TRAM + 0.3), gorus = ara(ara(330, 282, yak), 400, don), mx = ara(ara(m.x + 80, m.x + 154, yak), m.x + 90, don), oda = ara(ara(y0 - 0.77 * 330, CY - 124, yak), y0 - 0.78 * 400, don);
    return { ex, ey, kapa: q > 2.6 && q < 3.4 ? 0.8 : gelir > 0.3 ? -0.3 : bakar > 0.2 ? -0.2 : 0.16 + 0.1 * Math.sin(q * 3), aci: acik, oyuk: q > KOL + 0.04, z: 6, olcek: k, el: q > DUSER - 0.2 && q < SON + 0.15, perde: PERDE, kam: { x: mx, gorus, ky: oda }, an: q > CEKER - 0.35 && q < DUSER + 0.1 ? 7 : q > 1.9 && q < 2.8 ? 8 : (q > KOL + 0.15 && q < KOL + 1.5) || (q > DON + 0.3 && q < SON + 0.1) ? 1 : q > KALK + 0.3 ? 8 : 5, m: M };
  }
  private binis = { hx: 0, hy: 0, px: 0, py: 0 };
}
export const AYNA_ODA_EN = 2 * 500 + 34, AYNA_BOY = AYNA.boy;
