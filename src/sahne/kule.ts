import * as Phaser from 'phaser';
import type { Yer } from '../oyun/bolum';
import type { Dunya, Olay } from '../oyun/dunya';
import type { KartDurum } from '../oyun/kule';
import { KULE } from '../oyun/olcu';
import { katSec } from '../oyun/yoldas-yeri';
import { calar, Parcaciklar, PX, sinirla } from './ortak';
import { PasaGezer } from './pasa';

type Resim = Phaser.GameObjects.Image;
const HANIM = 0.6; // Karo Kızı'nın boyu Mualla'ya yakındır
const yum = (u: number) => { const q = sinirla(u, 0, 1); return q * q * (3 - 2 * q); };
const ara = (a: number, b: number, u: number) => a + (b - a) * u;
interface KartResim { q: KartDurum; on: Resim; sirt?: Resim; ip: Phaser.GameObjects.Rectangle[]; don: number }
interface Doseme { g: Resim; yer: Yer; x: number; y: number; t: number; don: number }

/** 4. bölüm: iskambil kulesi, çöken katlar, Karo Kızı, yoldaş Paşa, düşüş ve bardaklar. Kurallara dokunmaz. */
export class KuleCizim {
  private kartlar: KartResim[];
  /** Birlikte açılan kartları birbirine bağlayan ince ip. */
  private bag: Phaser.GameObjects.Graphics;
  private bagIzi = '';
  private doseme: Doseme[] = [];
  private yan: { g: Resim; y: number; t: number }[] = [];
  private petek: Phaser.GameObjects.TileSprite[];
  private gokDip: Resim;
  private pullar: Resim[];
  private engeller: Resim[];
  private yagmur: { g: Resim; x: number; y: number; k: number; hiz: number; faz: number }[];
  private yirtik: Resim;
  private yirtikT = -1;
  private bardaklar: Resim[] = [];
  private top?: Resim;
  private dipP = 0;
  /** Karo Kızı: durduğu yer, gittiği yer, yüzü. */
  private h = { x: 0, y: 0, x0: 0, y0: 0, x1: 0, y1: 0, u: 1, hal: 'dur', t: 9, don: 0 };
  private hanim: Resim;
  private hanimSirt: Resim;
  private pasa: Resim;
  private pasaYer = { x: 0, y: 0 };
  private paso!: PasaGezer;
  /** Bitiş sahnesinde Mualla'nın baktığı yön. */
  bak: [number, number] = [0.7, -0.2];
  /** Bitiş sahnesi başladı mı; Paşa'nın o andaki yeri. */
  private bitiyor = false;
  private pasaBas = { x: 0, y: 0 };
  /** Bitişte düşen son kart. */
  private sonKart?: Resim;
  /** Düşüş başlayınca katlarla birlikte dökülen eşyalar. */
  private esyalar: { g: Resim; x: number; y: number; don: number }[] = [];
  private ruzgar: { g: Phaser.GameObjects.Rectangle; x: number; y: number; hiz: number }[];
  private dususT = 0;
  /** Düşerken hangi yanında: -1 sol, 1 sağ. */
  private yanT = 1;

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const K = d.kule!, S = K.s, im = (ad: string, z: number, doku = 'kule') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z);
    this.petek = (['petek1', 'petek2'] as const).map((ad, i) => s.add.tileSprite(0, 0, 10, 10, ad).setOrigin(0, 0).setScrollFactor(0).setDepth(-26 + i).setTileScale(0.5));
    this.gokDip = s.add.image(0, 0, 'gokDip').setOrigin(0.5, 0).setScrollFactor(0).setDepth(-25.5).setAlpha(0);
    for (const y of d.b.yerler) {
      if (y.tur === 'zemin') { // astar ve dipteki dev masa
        const masa = y.y === S.dip, n = Math.round(y.en / 128), w = y.en / n;
        for (let i = 0; i < n; i++) { im(masa ? `masaZemin${i % 2}` : 'zemin', 2, masa ? 'kule' : 'dekor').setOrigin(0, 0).setPosition(y.x + i * w, y.y).setDisplaySize(w + 0.6, 170); if (!masa) im('sacak', 2.1, 'dekor').setOrigin(0, 0).setPosition(y.x + i * w, y.y + 8).setDisplaySize(w, 22); }
        s.add.rectangle(y.x, y.y + 168, y.en, masa ? 500 : 14, masa ? 0x1a0e14 : 0x4a1b34).setOrigin(0, 0).setDepth(1.9);
        continue;
      }
      const n = Math.round(y.en / 172) || 1, w = y.en / n; for (let i = 0; i < n; i++) { const g = im(`kuleKat${i % 2}`, 2).setOrigin(0.5, 0).setDisplaySize(w + 0.6, (58 * w) / 172).setTint(0xffe4d2); this.doseme.push({ g, yer: y, x: y.x + (i + 0.5) * w, y: y.y, t: -1, don: (Math.random() - 0.5) * 130 }); }
    }
    for (let y = 336, i = 0; y > S.tepe - 420; y -= 104, i++) for (const [x, o] of [[S.sol, 1], [S.sag, 0]]) this.yan.push({ g: im(`kuleYan${(i + o) % 2}`, 0.4).setOrigin(o, 0).setPosition(x, y).setDisplaySize(110, 104.6).setTint(0xf0bd9c), y, t: -1 });
    this.kartlar = K.kartlar.map((q, i) => {
      const ad = q.k.tur === 'kapali' ? 'isk_acik' : `isk_${q.k.tur === 'siyah' ? 'siyah' : 'kirmizi'}${i % 3}`, ip = (q.k.tur === 'kapali' ? [0, 1, 2] : q.k.tur === 'siyah' ? [0, 1] : [0]).map(() => s.add.rectangle(0, 0, 1.1, 170, 0xf0d9b8, 0.34).setOrigin(0.5, 1).setDepth(1.2));
      return { q, on: im(ad, 3).setOrigin(0.5, 4 / 66), sirt: q.k.tur === 'kapali' ? im('isk_sirt', 3.1).setOrigin(0.5, 8 / 98) : undefined, ip, don: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160) };
    });
    this.bag = s.add.graphics().setDepth(2.9);
    this.pullar = S.pullar.map((_, i) => im(i % 2 ? 'karo' : 'kupa', 5.1, 'dekor').setVisible(false));
    this.engeller = S.engeller.map((_, i) => im(`isk_${i % 2 ? 'siyah' : 'kirmizi'}${i % 3}`, 5).setOrigin(0.5, 4 / 66).setVisible(false));
    this.yagmur = Array.from({ length: 24 }, (_, i) => { const k = 0.32 + Math.random() * 0.46; return { g: im(['isk_sirt', 'isk_kirmizi0', 'isk_siyah1', 'isk_sirt', 'isk_kirmizi1', 'isk_siyah0'][i % 6], k > 0.6 ? 0.8 : -20).setScale(PX * k * 0.8).setVisible(false).setTint(k > 0.6 ? 0x9a7f86 : 0x6e5764), x: Math.random() * 1000 - 70, y: Math.random() * 560, k, hiz: 0.7 + Math.random() * 0.6, faz: Math.random() * 9 }; });
    this.yirtik = im('yirtik', 2.4).setVisible(false);
    for (const [x, y, ad, k, ters, doku] of [[640, 0, 'desteKutu', 0.95, false], [560, 0, 'zarlar', 0.9, true], [40, 1, 'cips', 1, false], [800, 1, 'zarlar', 0.95, false], [60, 2, 'desteKutu', 0.95, true], [130, 2, 'cips', 0.9, false], [640, 3, 'cips', 1, true], [50, 3, 'samdan', 0.8, false, 'dekor'], [790, 4, 'desteKutu', 1, false], [700, 4, 'zarlar', 0.95, false], [815, 5, 'samdan', 0.85, false, 'dekor'], [560, 5, 'cips', 0.85, false], [250, 5, 'desteKutu', 0.9, true]] as [number, number, string, number, boolean, string?][])
      this.esya(im(ad, 1.6, doku).setOrigin(0.5, 1).setPosition(x, d.b.bayraklar[y].y + 2).setScale(PX * k * 0.9).setFlipX(ters).setTint(0xdccbc6));
    this.esya(im('cayMasasi', 4).setOrigin(0.5, 95 / 100).setPosition(706, d.b.bayraklar[5].y + 1).setScale(PX * 0.86));
    this.ruzgar = Array.from({ length: 11 }, () => ({ g: s.add.rectangle(0, 0, 1.6, 90, 0xfbe9c8, 0.2).setDepth(-1).setVisible(false), x: Math.random() * 1000 - 60, y: Math.random() * 560, hiz: 1 + Math.random() * 0.7 }));
    this.hanim = im('hanim_dur0', 8.6).setOrigin(66 / 136, 166 / 172); this.hanimSirt = im('isk_sirt', 8.6).setOrigin(0.5, 0.5).setVisible(false);
    this.pasa = im('pasa0', 8.8, 'dekor'); const Z = d.b.bayraklar.map((b) => b.y);
    this.paso = new PasaGezer(s, d, p, this.pasa, [{ x: 640, y: Z[0] - 48, is: 'gagala' }, { x: 440, y: 288 }, { x: 58, y: Z[1] - 38, is: 'gagala' }, { x: 734, y: -168 }, { x: 130, y: Z[2] - 34, is: 'gagala' }, { x: 700, y: -548 }, { x: 640, y: Z[3] - 38, is: 'gagala' }, { x: 790, y: Z[4] - 50, is: 'gagala' }, { x: 736, y: Z[5] - 62, is: 'bak' }, { x: 384, y: -2312 }, { x: 554, y: -2540 }, { x: 214, y: -2692 }, { x: 345, y: S.tepe }], true);
    this.basaAl();
  }

  /** Lambalar da sahneden verilir: kule dağılınca onlar da düşer. */
  esya(g: Resim) { this.esyalar.push({ g, x: g.x, y: g.y, don: (Math.random() - 0.5) * 260 }); }

  /** Bölüm başında ve yakalanınca herkes yerine döner. */
  basaAl() {
    this.yerY = this.d.m.y; this.bekKat = 0;
    const [x, y] = this.evi(); Object.assign(this.h, { x, y, x0: x, y0: y, x1: x, y1: y, u: 1, hal: 'dur', t: 9 }); this.paso.basaAl(); this.pasaYer = { x: this.paso.x, y: this.paso.y };
    for (const q of this.doseme) q.t = -1; for (const q of this.yan) q.t = -1; this.yirtikT = -1; this.dipP = 0; this.dususT = 0;
  }

  private katNo() { const { d } = this, B = d.b.bayraklar; let k = 0; B.forEach((b, i) => { if (d.m.y <= b.y + 4) k = i; }); return k; }
  /** Mualla'nın son bastığı yükseklik ve Karo Kızı'nın beklediği kat; havadayken değişmez. */
  private yerY = 0;
  private bekKat = 0;
  /** Karo Kızı'nın olması gereken yer: Mualla biraz tırmanınca bir üst katta onu bekler; kaçışta üç basamak önündedir. */
  private evi(): [number, number] {
    const { d } = this, K = d.kule!, S = K.s; if (d.m.yerde) this.yerY = d.m.y;
    if (K.evre === 'tepe') return [505, S.tepe];
    if (K.evre === 'kacis') { const yol = [...K.kartlar.filter((q) => q.k.y <= S.kacisY).map((q): [number, number] => [q.k.x + q.k.en / 2, q.k.y]), [505, S.tepe] as [number, number]], n = yol.findIndex(([, y]) => y < this.yerY - 8); return yol[Math.min(yol.length - 1, (n < 0 ? yol.length : n) + 2)]; }
    this.bekKat = katSec(this.bekKat, this.yerY, d.b.bayraklar.map((b) => b.y)); return S.karo[this.bekKat];
  }
  private hal(ad: string) { this.h.hal = ad; this.h.t = 0; }

  olay(o: Olay) {
    const { d, h } = this, K = d.kule!;
    switch (o) {
      case 'kartAtildi': this.hal('at'); break;
      case 'kartDustu': if (K.evre === 'cikis' && Math.abs(h.y - d.m.y) < 420) { this.hal('kiz'); calar.cal('hanimKiz', 0.96 + Math.random() * 0.1, 0.8); } break;
      case 'kovala': this.hal('korku'); calar.cal('hanimKorku'); break;
      case 'tepe': this.hal('korku'); calar.cal('hanimKorku', 1.1); break;
      case 'patladi': for (let i = 0; i < 16; i++) this.p.at(i % 2 ? 'kupa' : 'karo', d.m.x + (Math.random() - 0.5) * 240, K.s.tepe, { vx: (Math.random() - 0.5) * 520, vy: -160 - Math.random() * 320, ag: 520, omur: 1.3, don: 400, olcek: 0.9, derinlik: 10 }); this.p.duman(d.m.x, K.s.tepe + 10, 12, 1.2); break;
      case 'yirtildi': this.yirtikT = 0; this.yirtik.setPosition(d.m.x, K.s.astar).setVisible(true); for (let i = 0; i < 12; i++) this.kumas(d.m.x, K.s.astar); break;
      case 'dogdu': this.basaAl(); break;
      default:
    }
  }
  private dokulen: { g: Resim; vx: number; vy: number; t: number; don: number }[] = [];
  private dokT = 0;
  private kumaslar: { g: Resim; vx: number; vy: number; t: number; don: number }[] = [];
  private kumas(x: number, y: number) { const a = Math.random() * Math.PI * 2; this.kumaslar.push({ g: this.s.add.image(x + Math.cos(a) * 70, y + Math.sin(a) * 20, 'kule', 'parcaKumas').setScale(PX * (0.5 + Math.random() * 0.6)).setDepth(10.6), vx: Math.cos(a) * 260, vy: Math.sin(a) * 160 + this.d.m.vy * 0.55, t: 0, don: (Math.random() - 0.5) * 600 }); }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d } = this, K = d.kule!, S = K.s, m = d.m, dusus = K.evre === 'dusus' || K.evre === 'dip', gor = (y: number, pay = 140) => y > ky - pay && y < ky + gorus + pay;
    // Gökyüzü: örgüler dikey kayar; astarın altı karanlıktır.
    this.dipP = sinirla((ky + gorus * 0.6 - S.astar) / 240, 0, 1); this.gokDip.setPosition((sabitEn / 2) * oran, 0).setDisplaySize(Math.max(sabitEn, 900) * oran, 330 * oran).setAlpha(this.dipP);
    this.petek.forEach((g, i) => g.setScale(oran).setSize(sabitEn + 2, 332).setAlpha((i ? 0.4 : 0.4) * (1 - this.dipP)).setTilePosition((kx * (i ? 0.3 : 0.15) + i * 70) * 2, ky * (i ? 0.46 : 0.24) * 2));

    // Katlar ve yan direkler: Eldiven altından geçince parça parça dökülür.
    const dok = (q: { g: Resim; t: number }, x: number, y: number, don: number, gecik: number) => { const u = q.t - gecik; if (u <= 0) return q.g.setPosition(x, y).setAngle(0); return q.g.setPosition(x + don * 0.5 * u, y + 620 * u * u).setAngle(don * u); };
    this.doseme.forEach((q, i) => { const gitti = K.coktuMu(q.yer) || dusus; if (gitti && q.t < 0) q.t = 0; else if (!gitti) q.t = -1; if (q.t >= 0) q.t += dt; const v = q.t < 1.5 && gor(q.y, 700); q.g.setVisible(v); if (v) dok(q, q.x, q.y + (K.evre === 'tepe' && q.yer.y === S.tepe ? Math.sin(t * 60 + i) * (1 + K.t * 3) : 0), q.don, (i % 5) * 0.06); });
    this.yan.forEach((q, i) => { const gitti = dusus || (K.evre === 'kacis' && q.y > d.e.y + 30) || (K.evre === 'tepe' && q.y > S.tepe + 200); if (gitti && q.t < 0) q.t = 0; else if (!gitti) q.t = -1; if (q.t >= 0) q.t += dt; const v = q.t < 1.3 && gor(q.y, 600); q.g.setVisible(v); if (!v) return; dok(q, i % 2 ? S.sag : S.sol, q.y, i % 2 ? 60 : -60, (i % 3) * 0.05); if (q.t < 0 && K.evre !== 'cikis') { const yak = K.evre === 'tepe' ? 1 : sinirla(1 - (d.e.y - q.y) / 620, 0.15, 1); q.g.setAngle(Math.sin(t * 7 + q.y * 0.02 + (i % 2) * 2) * 2.6 * yak + (i % 2 ? 1 : -1) * 3 * yak * yak).x += Math.sin(t * 31 + i) * 1.6 * yak; } });
    // Kaçışta yukarıdan toz ve kart yağar.
    if ((K.evre === 'kacis' || K.evre === 'tepe') && (this.dokT -= dt) < 0) { this.dokT = 0.13; const x = kx + Math.random() * en; this.dokulen.push({ g: this.s.add.image(x, ky - 40, 'kule', ['isk_sirt', 'isk_kirmizi1', 'isk_siyah2'][Math.floor(Math.random() * 3)]).setScale(PX * (0.26 + Math.random() * 0.3)).setDepth(0.7).setTint(0x9a7f86), vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 160, t: 0, don: (Math.random() - 0.5) * 420 }); if (Math.random() < 0.4) this.p.at('duman1', x, ky + 10, { vy: 90, vx: 10, olcek: 0.3, omur: 0.8, buyu: 0.8, derinlik: 0.6 }); }
    this.dokulen = this.dokulen.filter((q) => { q.t += dt; q.vy += 380 * dt; q.g.x += q.vx * dt; q.g.y += q.vy * dt; q.g.angle += q.don * dt; if (q.t > 1.7) { q.g.destroy(); return false; } return true; });
    this.dususT = dusus ? this.dususT + dt : 0; const coktu = K.evre === 'kacis' || K.evre === 'tepe' ? d.e.y : 1e9;
    for (const q of this.esyalar) { const u = dusus ? this.dususT : 0, yok = q.y > coktu + 30; q.g.setVisible(!yok && u < 1.2 && gor(q.y, 500)).setPosition(q.x + q.don * 0.4 * u, q.y + 620 * u * u - 90 * u).setAngle(q.don * u); }
    for (const q of this.ruzgar) { const v = K.dusuyor && K.t > 0.4; q.g.setVisible(v); if (!v) continue; q.y -= m.vy * 1.5 * q.hiz * dt; if (q.y < -100) { q.y = gorus + 100; q.x = Math.random() * (en + 60) - 30; } q.g.setPosition(kx + q.x, ky + q.y).setAlpha(sinirla((m.vy - 150) / 400, 0, 1)); }
    this.kartCiz(t, gor, dusus);

    // Düşüş: çevrede kartlar yağar, işaretler yolu gösterir.
    this.pullar.forEach((g, i) => { const [x, y] = S.pullar[i], v = K.dusuyor && !K.pul[i] && gor(y, 60); g.setVisible(v); if (v) g.setPosition(x, y + Math.sin(t * 4 + i) * 2).setAngle(Math.sin(t * 3 + i) * 14).setScale(PX * 1.3); });
    this.engeller.forEach((g, i) => { const q = K.engel[i], v = K.dusuyor && gor(q.y, 700) && q.vurus < 1.4; g.setVisible(v); if (!v) return; const u = Math.max(0, q.vurus); g.setPosition(q.x - q.yon * 120 * u, q.y + Math.sin(t * 2 + i) * 4 + 700 * u * u + (u > 0 && u < 0.12 ? 8 : 0)).setAngle(q.vurus < 0 ? Math.sin(t * 1.7 + i * 2) * 5 : -q.yon * 420 * u); });
    const hiz = m.vy;
    for (const q of this.yagmur) { const v = K.dusuyor && (this.dipP < 0.5 || q.k > 0.5); q.g.setVisible(v); if (!v) continue; q.y -= (hiz * q.k * 0.62 * q.hiz - 60) * dt; q.x += Math.sin(t * 2 + q.faz) * 26 * dt; if (q.y < -120) { q.y = gorus + 110; q.x = Math.random() * (en + 120) - 60; } else if (q.y > gorus + 130) q.y = -110; q.g.setPosition(kx + q.x, ky + q.y).setAngle(t * 60 * q.hiz * (q.faz > 4 ? 1 : -1)).setScale(PX * q.k * 0.8 * Math.cos(t * 3 * q.hiz + q.faz), PX * q.k * 0.8); }
    if (this.yirtikT >= 0) { this.yirtikT += dt; const u = Math.min(1, this.yirtikT / 0.16); this.yirtik.setScale(PX * (0.4 + 0.85 * u + 0.12 * Math.sin(u * Math.PI))); } else this.yirtik.setVisible(false);
    this.kumaslar = this.kumaslar.filter((q) => { q.t += dt; q.vy += 260 * dt; q.g.x += q.vx * dt; q.g.y += q.vy * dt; q.g.angle += q.don * dt; if (q.t > 1.2) { q.g.destroy(); return false; } return true; });

    if (d.durum !== 'bitti') { this.hanimCiz(t, dt); this.pasaCiz(t, dt); }
  }

  private kartCiz(t: number, gor: (y: number, pay?: number) => boolean, dusus: boolean) {
    const { d, h } = this, K = d.kule!, titre = K.evre === 'kacis' ? 1 : K.evre === 'tepe' ? 2 : 0;
    const iz = dusus ? '' : this.kartlar.map((r) => (r.q.hal === 'kapali' ? 1 : 0)).join('') + '.', g = this.bag, yeni = iz !== this.bagIzi; if (yeni) { this.bagIzi = iz; g.clear(); } // ipler yalnızca kartlar değişince çizilir
    if (yeni && iz) { for (let i = 1; i < this.kartlar.length; i++) { // birlikte açılacak kartların arasındaki ip
      const a = this.kartlar[i - 1].q, b = this.kartlar[i].q; if (!a.k.takim || a.k.takim !== b.k.takim || a.hal !== 'kapali' || b.hal !== 'kapali') continue;
      const x0 = a.k.x + a.k.en / 2, x1 = b.k.x + b.k.en / 2, y0 = a.k.y - 8, y1 = b.k.y - 8, N = 14, P = Array.from({ length: N + 1 }, (_, j) => { const u = j / N; return { x: ara(x0, x1, u), y: ara(y0, y1, u) + 26 * 4 * u * (1 - u) }; });
      for (const [w, r, al] of [[3.4, 0x151d38, 0.85], [1.6, 0xf4b52f, 1]]) { g.lineStyle(w, r, al).beginPath().moveTo(P[0].x, P[0].y); for (const p of P) g.lineTo(p.x, p.y); g.strokePath(); } for (let j = 2; j < N; j += 2) { const p = P[j]; g.fillStyle(j % 4 ? 0xe07088 : 0xfbf7ec, 1).fillTriangle(p.x - 4, p.y + 0.5, p.x + 4, p.y + 0.5, p.x, p.y + 8.5).lineStyle(1.1, 0x151d38, 1).strokeTriangle(p.x - 4, p.y + 0.5, p.x + 4, p.y + 0.5, p.x, p.y + 8.5); }
    } }
    this.kartlar.forEach((r, i) => {
      const { q, on, sirt, ip } = r, cx = q.k.x + q.k.en / 2, y = q.k.y, v = gor(y, 640) && !(dusus && this.dususT > 1.6);
      if (!v || q.hal === 'sakli') { on.setVisible(false); sirt?.setVisible(false); ip.forEach((g) => g.setVisible(false)); return; }
      const sal = Math.sin(t * 1.3 + i * 1.9), basili = d.m.yerde && d.tasiyan === q.yer; const zayif = q.k.tur === 'kirmizi' || q.k.tur === 'dagit'; let onV = true, x = cx + (zayif ? sal * 2.2 : 0) + titre * Math.sin(t * 47 + i) * 0.5, yy = y + (basili ? 2 : 0), aci = zayif ? sal * 2.6 : sal * 0.5, sx = 1, sy = 1, ipler = true;
      if (dusus || q.hal === 'duser' || q.hal === 'coktu') { const u = dusus ? this.dususT : q.t; ipler = false; onV = u < 1.3 && (dusus || q.k.tur !== 'kapali' || q.hal === 'coktu'); x += r.don * 0.25 * u; yy += 40 * u + 760 * u * u; aci = r.don * u; sx = Math.cos(u * 5); }
      else if (q.hal === 'titrer') { const u = q.t / (q.k.tur === 'dagit' ? KULE.titrerKacis : KULE.titrer); x += Math.sin(t * 90 + i) * (0.6 + 1.6 * u); yy += 3 * u; aci = Math.sin(t * 70) * (0.8 + 2 * u) + (u > 0.66 ? (u - 0.66) * 22 * Math.sign(r.don) : 0); }
      else if (q.hal === 'gelir') { const u = sinirla(q.t / KULE.gelir, 0, 1), e = 1 - (1 - u) ** 2; ipler = false; x = ara(h.x + 20, cx, e); yy = ara(h.y - 56, y, e) - 46 * Math.sin(Math.PI * u); aci = (1 - e) * 200; sx = Math.cos((1 - e) * 9); sy = 0.35 + 0.65 * e; }
      else if (q.hal === 'kapali' || q.hal === 'doner') onV = false;
      else if (q.hal === 'acik') { const u = Math.min(1, q.t / 0.2); sy = u < 1 ? Math.sin((u * Math.PI) / 2) * (1 + 0.25 * Math.sin(u * Math.PI)) : 1; const kal = K.kapanmaya(q); if (kal < 0.9) { x += Math.sin(t * 90) * 1.8; aci = Math.sin(t * 60) * 2.4; } }
      else if (q.t < 0.2 && K.t > 0.3) sy = 1 + 0.18 * Math.sin((q.t / 0.2) * Math.PI); // yerine otururken esner
      on.setVisible(onV); if (onV) on.setPosition(x, yy).setAngle(aci).setScale(PX * sx, PX * sy);
      const kapali = q.hal === 'kapali' || q.hal === 'doner', donuyor = q.hal === 'acik' && q.t < 0.1 || q.hal === 'kapali' && q.t < 0.18;
      if (sirt) { const g = kapali || (q.hal === 'acik' && q.t < 0.1); sirt.setVisible(g); if (g) { const u = q.hal === 'acik' ? 1 - q.t / 0.1 : donuyor ? q.t / 0.18 : 1; sirt.setPosition(cx, y - 12).setAngle(sal * 4 + (q.hal === 'doner' ? Math.sin(t * 60) * 6 : 0)).setScale(PX * Math.max(0.05, u), PX); } }
      ip.forEach((g, j) => { const tek = j === 2, gv = ipler && (tek ? kapali : !kapali); g.setVisible(gv); if (gv) g.setPosition(tek ? cx : zayif ? x : x + (j ? 50 : -50), tek ? y - 10 : yy + 3).setAngle(tek || zayif ? sal * -1 : 0); });
    });
  }

  private hanimCiz(t: number, dt: number) {
    const { d, h } = this, K = d.kule!, m = d.m; h.t += dt; h.don = Math.max(0, h.don - dt);
    if (K.dusuyor) { // hep birlikte düşerler
      this.yanT += ((m.x > 430 ? -1 : 1) - this.yanT) * (1 - Math.exp(-dt * 1.6)); const x = m.x + 132 * this.yanT, y = m.y - 30 + 34 * Math.sin(K.t * 1.7), g = yum(K.t / 0.6); h.x = ara(h.x, x, g); h.y = ara(h.y, y, g);
      this.hanimSirt.setVisible(false); this.hanim.setVisible(true).setFrame('hanim_dus').setPosition(h.x, h.y + 40).setAngle(Math.sin(t * 2.3) * 24).setScale(PX * HANIM * (Math.abs(Math.sin(K.t * 0.8)) < 0.16 ? Math.sin(K.t * 0.8) * 6 : Math.sign(Math.sin(K.t * 0.8)) || 1), PX * HANIM); return;
    }
    const [ex, ey] = this.evi(); if (Math.abs(ex - h.x1) + Math.abs(ey - h.y1) > 2) { Object.assign(h, { x0: h.x, y0: h.y, x1: ex, y1: ey, u: 0 }); if (K.evre !== 'kacis') calar.cal('kartAtildi', 0.8, 0.5); }
    const kac = K.evre === 'kacis', sure = kac ? 0.34 : 0.7; h.u = Math.min(1, h.u + dt / sure); const e = yum(h.u), yay = Math.sin(Math.PI * h.u) * (kac ? 46 : 60); h.x = ara(h.x0, h.x1, e); h.y = ara(h.y0, h.y1, e) - yay;
    const doner = h.u < 1 && !kac, c = Math.cos(h.u * Math.PI * 6), yon = m.x > h.x + 4 ? 1 : -1; // giderken döne döne uçan bir karta dönüşür
    this.hanimSirt.setVisible(doner && c < 0); if (doner && c < 0) this.hanimSirt.setPosition(h.x, h.y - 50).setScale(PX * 0.95 * c, PX * 0.95).setAngle(Math.sin(h.u * 9) * 12);
    let ad = 'dur0', zip = 0, aci = 0; const q = h.t;
    if (h.u < 1) ad = kac ? 'dus' : 'dur0'; else if (h.hal === 'at' && q < 0.5) ad = q < 0.12 ? 'at0' : 'at1'; else if (h.hal === 'kiz' && q < 1.5) { ad = 'kiz'; zip = Math.abs(Math.sin(q * 13)) * 7 * (1 - q / 1.5); aci = Math.sin(q * 26) * 2.4; } else if ((h.hal === 'korku' && q < 1.6) || K.evre === 'tepe') { ad = 'panik'; aci = Math.sin(t * 40) * 1.6; }
    else if (kac) { ad = Math.sin(t * 9) > 0 ? 'kiz' : 'at0'; zip = Math.abs(Math.sin(t * 9)) * 5; } else if (this.katNo() === 5 && Math.abs(h.y - m.y) < 40) ad = 'cay'; else ad = Math.sin(t * 5.2) > 0.2 || Math.sin(t * 0.8) < 0.2 ? 'dur0' : 'dur1';
    this.hanim.setVisible(!(doner && c < 0)).setFrame(`hanim_${ad}`).setPosition(h.x, h.y - zip).setAngle(aci).setScale(PX * HANIM * (doner ? c : yon * (ad === 'dur0' || ad === 'dur1' ? 1 : 1)), PX * HANIM * (1 + 0.012 * Math.sin(t * 3)));
  }

  /** Paşa önden uçup bir eşyaya konar; kule dağılınca hep birlikte düşerler. */
  private pasaCiz(t: number, dt: number) {
    const { d } = this, m = d.m, p = this.pasaYer, K = d.kule!; if (!K.dusuyor) { this.paso.ciz(t, dt); p.x = this.paso.x; p.y = this.paso.y; return; }
    const k = 1 - Math.exp(-dt * 9), c = Math.sin(t * 44); p.x += (m.x - m.yon * 78 - p.x) * k; p.y += (m.y - 88 + Math.sin(t * 3.4) * 6 - p.y) * k;
    this.pasa.setVisible(true).setFrame(c > 0 ? 'pasa2' : 'pasa3').setFlipX(m.x > p.x).setPosition(p.x, p.y - c * 2.2).setScale(PX * 0.6).setAngle(Math.sin(t * 2.6) * 30);
  }

  /** Bitiş: Karo Kızı kart gibi döne döne iner, üstünü silkeler, son kartı cebine koyar. Karanlıkta üç dev bardak yer değiştirir. Perdenin kapanacağı anı döndürür. */
  bitis(q: number, once: number, t: number): { kam: { x: number; gorus: number; ky: number }; perde: number; an: number } {
    const { d, h, p } = this, m = d.m, y0 = d.kule!.s.dip, gecti = (a: number) => once < a && q >= a, yon = m.x > 520 ? -1 : 1, hx = m.x + yon * 98, C0 = 4.5, PERDE = 9.1, T0 = C0 + 1.25, TS = 0.42, TAKAS: [number, number][] = [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2], [0, 2]], orta = (m.x + hx) / 2, yer = (i: number) => orta + (i - 1) * 318;
    if (!this.bitiyor) { this.bitiyor = true; Object.assign(h, { x0: h.x, y0: Math.min(h.y + 40, y0) }); this.pasaBas = { ...this.pasaYer }; p.toz(m.x, y0, 0); m.yon = yon; } if (gecti(0.05)) calar.cal('kartAtildi', 0.7);
    // Karo Kızı
    const g = this.hanim; g.setAngle(0); this.hanimSirt.setVisible(false); let ad = 'dur0', sx = -yon, y = y0, zip = 0;
    if (q < 0.95) { const u = q / 0.95, c = Math.cos(u * Math.PI * 7); h.x = ara(h.x0, hx, yum(u)); y = ara(h.y0, y0, u * u) - 84 * Math.sin(Math.PI * u); g.setVisible(c >= 0); this.hanimSirt.setVisible(c < 0).setPosition(h.x, y - 50).setScale(PX * 0.95 * c, PX * 0.95).setAngle(u * 200); sx = c; }
    else { h.x = hx; g.setVisible(true); if (gecti(0.95)) { calar.cal('kartGeldi', 0.8); calar.cal('indi', 0.8); p.duman(hx, y0 - 6, 8, 0.6); } if (q < 1.15) ad = 'dus'; else if (q < 2.3) { ad = Math.sin(q * 24) > 0 ? 'dur1' : 'dur0'; if (Math.floor(q * 7) !== Math.floor(once * 7)) { p.toz(hx - 14, y0 - 40, 1); p.toz(hx + 14, y0 - 30, -1); calar.cal('firca', 1.5, 0.4); } } else if (q < 3.4) ad = q < 2.55 ? 'at0' : 'cep'; else if (q < C0 + 0.15) { ad = 'gul'; zip = Math.abs(Math.sin((q - 3.4) * 8)) * 6 * Math.exp(-(q - 3.4) * 1.6); } else { ad = q < C0 + 1.1 ? 'panik' : Math.sin(q * 7.5) > 0 ? 'at0' : 'dur0'; zip = q < C0 + 1.1 ? 26 * Math.abs(Math.sin((q - C0 - 0.15) * 12)) * Math.exp(-(q - C0) * 2.4) : 0; sx = q > T0 ? Math.sign(Math.sin((q - T0) * 6)) || 1 : sx; } if (gecti(3.4)) { calar.cal('hanimGul'); calar.muzik(null); calar.cal('bitis'); p.konfeti((m.x + hx) / 2, y0 - 70, 20, 1.3); } }
    g.setFrame(`hanim_${ad}`).setPosition(h.x, y - zip).setScale(PX * HANIM * sx, PX * HANIM).setDepth(8.6);
    // Yıldız düşer, seker; bardaklar üstüne kapanır
    const Y0 = C0 - 0.95, yu = q - Y0, ysek = yu < 0.42 ? 260 * (1 - (yu / 0.42) ** 2) : 46 * Math.abs(Math.sin(Math.min(Math.PI, (yu - 0.42) * 8.5))) * (yu < 0.79 ? 1 : 0); if (gecti(Y0 + 0.42)) calar.cal('susam', 1.5);
    // Son kart: havada süzülür, eline konar
    this.sonKart ??= this.s.add.image(0, 0, 'dekor', 'dusenKart').setDepth(9.6); const u = sinirla((q - 1.2) / 1.3, 0, 1); this.sonKart.setVisible(q > 1.2 && q < 2.5).setPosition(hx - yon * 20 + Math.sin(u * 8) * 36 * (1 - u), y0 - 270 + 205 * u).setAngle(Math.sin(u * 8) * 26 * (1 - u)).setScale(PX * 0.42 * Math.max(0.15, Math.abs(Math.cos(u * 7))), PX * 0.42);
    // Paşa omzuna konar
    const P = this.pasaBas, om = { x: m.x - m.yon * 29, y: m.y - 45 }, v = yum((q - 0.7) / 0.7); const px = ara(P.x, om.x, v), py = ara(P.y, om.y, v), ucar = v < 1, c = Math.sin(t * 28); this.pasa.setVisible(true).setFrame(ucar ? (c > 0 ? 'pasa2' : 'pasa3') : Math.sin(t * 2.1) > 0.4 ? 'pasa1' : 'pasa0').setFlipX(m.yon > 0).setPosition(px, py - (ucar ? c * 2 : 0)).setAngle(0).setScale(PX * ara(0.6, 0.42, v)).setDepth(9.6);
    // Bardaklar: gümbürtüyle iner, sonra durmadan yer değiştirir
    if (gecti(Y0)) { this.bardaklar = [0, 1, 2].map(() => this.s.add.image(0, 0, 'kule', 'bardak4').setOrigin(0.5, 256 / 262)); this.top = this.s.add.image(0, 0, 'dekor', 'yildiz').setScale(PX * 2.1).setDepth(8.4); }
    const sira = [0, 1, 2]; let n = Math.floor((q - T0) / TS); const f = yum((q - T0) / TS - n); if (q < T0) n = -1;
    for (let i = 0; i < Math.min(n, TAKAS.length); i++) { const [a, b] = TAKAS[i], ia = sira.indexOf(a), ib = sira.indexOf(b); sira[ia] = b; sira[ib] = a; } if (n >= 0 && n < TAKAS.length && Math.floor((once - T0) / TS) !== n) calar.cal('bardakKay', 0.94 + n * 0.04);
    this.bardaklar.forEach((b, i) => {
      const iner = sinirla((q - C0 - i * 0.24) / 0.2, 0, 1), s0 = sira.indexOf(i); if (gecti(C0 + 0.2 + i * 0.24)) { calar.cal('bardak', 1 - i * 0.07); for (const x of [-90, -30, 30, 90]) p.toz(yer(s0) + x, y0, -Math.sign(x)); }
      let x = yer(s0), k = 1, z = 1 + i * 0.01; if (n >= 0 && n < TAKAS.length) { const [a, c2] = TAKAS[n]; if (i === a || i === c2) { const s1 = sira.indexOf(i === a ? c2 : a); x = ara(yer(s0), yer(s1), f); const on = i === a; k = 1 + (on ? 0.09 : -0.07) * Math.sin(Math.PI * f); z = on ? 1.5 : 0.7; } }
      const ez = iner >= 1 ? 1 - 0.07 * Math.exp(-(q - C0 - 0.2 - i * 0.24) * 9) * Math.cos((q - C0 - 0.2 - i * 0.24) * 30) : 1; b.setPosition(x, y0 + 3 - (1 - iner * iner) * 620).setScale(PX * k * 1.06 * (2 - ez), PX * k * 1.06 * ez).setDepth(z).setTint(0xd9c3bb);
    });
    this.top?.setPosition(yer(1), y0 - 13 - ysek).setVisible(q > Y0 && q < C0 + 0.4).setAngle(q < C0 - 0.2 ? q * 260 : 0).setScale(PX * (2.1 + 0.25 * Math.sin(q * 16))).setDepth(q > C0 + 0.24 ? 0.9 : 8.4); if (q > Y0 + 0.8 && q < C0 && Math.random() < 0.25) p.at('yildiz', yer(1) + (Math.random() - 0.5) * 40, y0 - 20 - Math.random() * 30, { vy: -30, omur: 0.4, olcek: 0.35, derinlik: 8.3 });
    this.bak = q < 0.95 ? [0.4 * yon * m.yon, -0.9] : q < Y0 ? [0.95, 0] : q < C0 ? [0.4 * yon * m.yon, 0.5] : q < T0 ? [0.5, -0.8] : [Math.sin((q - T0) * 6) * 0.9, -0.5];
    if (q > T0 && q < T0 + TAKAS.length * TS) m.yon = Math.sin((q - T0) * 6) > 0 ? 1 : -1; else if (q > T0) m.yon = yon; // bardakları gözüyle izler
    const gen = yum((q - (C0 - 0.5)) / 0.8); return { an: q > 3.4 && q < Y0 + 0.1 ? 4 : q > C0 && q < C0 + 1 ? 1 : 5, kam: { x: orta, gorus: ara(300, 470, gen), ky: y0 - ara(0.76 * 300, 0.79 * 470, gen) }, perde: PERDE };
  }
}
