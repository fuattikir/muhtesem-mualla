import * as Phaser from 'phaser';
import type { DolunayDurum, HalkaDurum } from '../oyun/halka';
import { yolY, type Dunya, type Olay, type YolDurum } from '../oyun/dunya';
import { HALKA } from '../oyun/olcu';
import { DUR, SELAM, SELAM_SAPKA } from '../cizim/pozlar';
import { Kukla } from './kukla';
import { calar, Parcaciklar, PX, sinirla } from './ortak';
import { PASA_SALLAN } from './pasa';
import { Tokmak, type TokmakHal } from './tokmak';
import { ara, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
/** Son kürsüde uyuklayan dede: bitişte halkasını düşürür. */
const DEDE = { x: 15985, y: -20, ip: 264 };
interface AyResim { q: DolunayDurum; kasnak: Resim; disk: Resim; yuz: Resim; bebek: Resim[]; uf: number }

/** 6. bölüm: boşluktaki gece sirki. Kürsüler, ağlar, canlı tokmaklar, dolunaylar ve Eldiven'in ayırdığı zincirler. Kurallara dokunmaz. */
export class HalkaCizim {
  private sirk: Phaser.GameObjects.TileSprite;
  private tokmaklar: { q: HalkaDurum; g: Tokmak; es?: Tokmak; mutlu: number; sok: number }[];
  private aylar: AyResim[];
  private aglar: { k: YolDurum; g: Resim[]; uc: Resim[] }[];
  private zincirler: { x: number; y: number; g: Resim[]; ac: number }[];
  private sarkan: { g: Resim; x: number; y: number; faz: number }[] = [];
  private flamalar: { g: Resim; faz: number }[] = [];
  private sabitler: { g: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle; x: number; en: number }[] = [];
  private yoldas: Yoldaslar;
  private dede: Tokmak;
  private salincak: { ip: Phaser.GameObjects.Rectangle; yildiz: Resim; cember: Resim };
  private ikili: Resim;
  private iz = 0;
  private kacP = 0;
  private selam = 0;
  /** Mualla'nın baktığı yön, bitiş sahnesinde. */
  bak: [number, number] = [-0.8, -0.2];
  private son?: { ayna: Resim; kenar: Resim; ip: Phaser.GameObjects.Rectangle; yansi: Kukla; sapka: Resim; x: number };

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const B = d.b, im = (ad: string, z: number, doku = 'halka') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), sabit = <T extends Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle>(g: T, x: number, en: number) => { this.sabitler.push({ g, x, en }); return g; };
    this.sirk = s.add.tileSprite(0, 0, 10, 10, 'sirk6').setOrigin(0, 0).setScrollFactor(0).setDepth(-27.8).setTileScale(0.5).setAlpha(0.6);
    for (const y of B.yerler) {
      if (y.tur === 'sandik') { sabit(im('davul6', 2.4).setOrigin(0, 0).setPosition(y.x - 4, y.y - 6), y.x, y.en); continue; }
      const n = Math.max(1, Math.round(y.en / 64)), w = y.en / n;
      if (y.boy > 60) { const k = Math.max(1, Math.round(y.en / 128)), g = y.en / k; for (let i = 0; i < k; i++) sabit(im('govde6', 1.9).setOrigin(0, 0).setPosition(y.x + i * g, y.y + 40).setDisplaySize(g + 0.4, y.boy - 40), y.x + i * g, g); }
      for (let i = 0; i < n; i++) sabit(im('kursu', 2).setOrigin(0, 4 / 62).setPosition(y.x + i * w, y.y).setDisplaySize(w + 0.4, 62), y.x + i * w, w);
      // Çukurun içi duvara yaslanır; öteki kürsüler iplerle yıldızlara asılıdır.
      if (y.y !== 540) for (const [x, f] of [[y.x + 6, false], [y.x + y.en - 6, true]] as [number, boolean][]) { sabit(im('kursuUc', 2.3).setOrigin(0.5, 6 / 72).setPosition(x, y.y).setFlipX(f), x, 24); sabit(s.add.rectangle(x, y.y - 1, 1.3, 1100, 0xd9d2f4, 0.32).setOrigin(0.5, 1).setDepth(-1), x, 2); }
      if (y.boy < 60 && y.y !== 540) for (let i = 0, m = Math.max(1, Math.round(y.en / 300)); i < m; i++) this.sarkan.push({ g: im('sarkit6', 1.4).setOrigin(0.5, 0), x: y.x + (y.en * (i + 0.5)) / m, y: y.y + 48, faz: y.x + i * 2 });
    }
    // Telde kayan halkaların flamalı ipi
    for (const h of B.halkalar ?? []) if (h.tel) {
      const { x, y } = h.tel, boy = Math.hypot(x - h.x, y - h.y), a = Math.atan2(y - h.y, x - h.x); sabit(s.add.rectangle(h.x, h.y, boy, 2, 0xf4d58a).setOrigin(0, 0.5).setRotation(a).setDepth(3.4), h.x, boy); sabit(im('asma', 3.5).setPosition(x, y), x, 30);
      for (let u = 26, i = 0; u < boy - 10; u += 40, i++) { const g = im(`flama${i % 3}`, 3.3).setOrigin(0.5, 2 / 24).setPosition(h.x + Math.cos(a) * u, h.y + Math.sin(a) * u); sabit(g, g.x, 20); this.flamalar.push({ g, faz: i * 0.8 }); }
    }
    this.tokmaklar = d.halka.halkalar.map((q, i) => ({ q, g: new Tokmak(s, q.h.yuz ?? i % 4), es: q.h.kilit ? new Tokmak(s, (i + 1) % 4, 3.6) : undefined, mutlu: 0, sok: 0 }));
    this.aylar = d.halka.dolunaylar.map((q) => ({ q, disk: im('ayDisk', 3.4), yuz: im('ay_uyku', 3.5).setOrigin(70 / 132, 64 / 124), bebek: [0, 1].map(() => im('aybebek', 3.6)), kasnak: im('kasnak', 4), uf: 0 }));
    this.aglar = d.yollar.filter((k) => k.tur === 'yay').map((k) => { const n = Math.round((k.x2 - k.x) / 62); for (const x of [k.x, k.x2]) sabit(s.add.rectangle(x, k.y - 10, 1.3, 1200, 0xf4d58a, 0.4).setOrigin(0.5, 1).setDepth(-1), x, 2); return { k, g: Array.from({ length: n }, () => im('ag6', 3).setOrigin(0.5, 10 / 40)), uc: [im('agUc', 3.2), im('agUc', 3.2)] }; });
    this.zincirler = d.perdeler.map(({ x, y }) => ({ x, y, ac: 0, g: [0, 1, 2, 3, 4].map((i) => im('buyukCember', i % 2 ? 8.6 : 8.4)) }));
    for (const [x, y, ad, k, ters] of [[420, 440, 'labut', 1, false], [600, 440, 'gulle', 0.8, false], [1330, 360, 'megafon', 0.9, true], [2330, 360, 'tekteker', 1, false], [3580, 400, 'labut', 0.9, true], [4900, 400, 'gulle', 0.8, true], [6170, 380, 'tekteker', 1, true], [6250, 380, 'labut', 1, false], [9330, 400, 'megafon', 1, false], [9480, 400, 'gulle', 0.8, false], [11080, 400, 'tekteker', 1, false], [13360, 400, 'labut', 0.9, false], [16440, 400, 'megafon', 1, true], [16515, 400, 'labut', 0.9, false]] as [number, number, string, number, boolean][])
      sabit(im(ad, 0.6).setOrigin(0.5, 1).setPosition(x, y + 2).setScale(PX * k).setFlipX(ters).setTint(0xc9c4e6), x, 60);
    // Mola: Paşa'nın küçük salıncağı, Karo Kızı'nın ayıramadığı halkalar
    this.salincak = { ip: s.add.rectangle(0, 0, 1.4, 10, 0xd9d2f4, 0.9).setOrigin(0.5, 0).setDepth(3.6), yildiz: im('asma', 3.8).setScale(PX * 0.8), cember: im('cember', 8.7).setOrigin(0.5, 8 / 76).setScale(PX * 0.92) }; this.ikili = im('ikiHalka', 8.65);
    this.dede = new Tokmak(s, 0);
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 6345, y: 380 }, { x: 16345, y: 400, git: 15500 }], [
      { x: 890, y: 180, is: 'gagala' }, { x: 1250, y: 360, is: 'bak' }, { x: 1945, y: 105, is: 'gagala' }, { x: 2440, y: 360 }, { x: 3195, y: 230, is: 'gagala' }, { x: 3580, y: 334 }, { x: 4490, y: 170, is: 'bak' }, { x: 4900, y: 366, is: 'gagala' }, { x: 5715, y: 180, is: 'gagala' },
      { x: 6450, y: 290, is: 'sallan' }, { x: 7600, y: 100 }, { x: 8930, y: 185, is: 'gagala' }, { x: 9330, y: 326 }, { x: 10270, y: 190, is: 'gagala' }, { x: 11080, y: 290 }, { x: 13360, y: 334 }, { x: 16285, y: 400 },
    ]);
  }

  /** Kamera sallanan gövdeyi değil halkanın asılı olduğu yeri izler; sıradaki halka uzaktaysa ona doğru açılır. */
  get odak(): { x: number; y: number } | undefined {
    const H = this.d.halka, k = H.el; if (!k) return undefined; const q = k.tur === 'halka' ? H.halkalar[k.no] : undefined, ay = q ? undefined : H.dolunaylar[k.no], x = q ? q.x : ay!.d.x, y = q ? q.y + q.ip : ay!.d.y + 20;
    const sag = [...H.halkalar.map((h) => h.x), ...H.dolunaylar.map((h) => h.d.x), ...this.d.b.yerler.filter((h) => h.tur === 'zemin').map((h) => h.x + 60)].filter((h) => h > x + 90), uzak = sag.length ? Math.min(...sag) - x : 0;
    return { x: x + (q?.h.tel && q.u < 1 ? 130 : sinirla(uzak - 390, 0, 210)), y };
  }

  /** Kürsüdeyken sıradaki tutamağın tepesi: başı ve yıldızı kadrajdan taşmasın. */
  get ust(): number | undefined {
    const { m, halka: H } = this.d, l = [...H.halkalar.map((h) => ({ x: h.x, y: h.y + h.ip - 128 })), ...H.dolunaylar.map((h) => ({ x: h.d.x - h.d.r, y: h.d.y - h.d.r - 26 }))].filter((h) => h.x > m.x - 40 && h.x - m.x < 470); return l.length ? Math.min(...l.map((h) => h.y)) : undefined;
  }

  olay(o: Olay) {
    const { d, p } = this, m = d.m, H = d.halka, k = H.el;
    switch (o) {
      case 'tuttu': if (k?.tur === 'halka') { this.tokmaklar[k.no].sok = 0.32; const y = H.yer(k); for (const s of [-1, 1]) p.at('yildiz', y.x + s * 12, y.y, { vx: s * 70, vy: -30, omur: 0.35, olcek: 0.42, don: 260, derinlik: 8.5 }); } break;
      case 'savruldu': { const n = this.tokmaklar.find((x) => x.q.bekle > HALKA.bekle - 0.03); if (n) n.mutlu = 1.1; const ay = this.aylar.find((x) => x.q.bekle > HALKA.bekle - 0.03); if (ay) { ay.uf = 0.7; const { x: ax, y: ay2, r } = ay.q.d, k2 = r / 112, ux = m.x - ax, uy = m.y - 40 - (ay2 + 44 * k2), l = Math.max(1, Math.hypot(ux, uy)); for (let i = 0; i < 9; i++) p.at('duman1', ax + (ux / l) * 60, ay2 + 44 * k2 + (uy / l) * 60, { vx: (ux / l) * (150 + i * 34) + (Math.random() - 0.5) * 50, vy: (uy / l) * (150 + i * 34) + (Math.random() - 0.5) * 50, omur: 0.42 + i * 0.03, olcek: 0.3 + i * 0.05, buyu: 0.7, derinlik: 8 }); } for (let i = 0; i < 5; i++) p.at('yildiz', m.x, m.y - 60, { vx: -m.vx * 0.2 + (Math.random() - 0.5) * 150, vy: -30 - Math.random() * 90, ag: 260, omur: 0.6, olcek: 0.42, don: 300, derinlik: 7 }); break; }
      case 'sapkaTakildi': { const y = H.sapkada && H.yer(H.sapkada); if (y) p.konfeti(y.x, y.y - 10, 6, 0.7); break; }
      case 'ayrildi': { const q = this.tokmaklar.find((x) => !x.q.kilitli && x.q.h.kilit && x.q.acildi < 0.05); if (q) { q.mutlu = 2.2; for (let i = 0; i < 9; i++) p.at('yildiz', q.q.x + 18, q.q.y + q.q.ip - 26, { vx: Math.cos(i * 0.7) * 110, vy: Math.sin(i * 0.7) * 110, omur: 0.55, olcek: 0.5, don: 240, derinlik: 12 }); } this.yoldas.sevindir(); break; }
      case 'dogdu': this.yoldas.basaAl(); break;
      default:
    }
  }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, sabitEn: number, oran: number) {
    const { d } = this, { m, s, halka: H } = d, gor = (x: number, pay = 150) => x > kx - pay && x < kx + en + pay;
    this.kacP = ara(this.kacP, d.e.durum === 'kovala' || d.e.durum === 'oyalanir' ? 1 : 0, 1 - Math.exp(-dt * 2)); this.sirk.setTint(Phaser.Display.Color.GetColor(255, Math.round(255 - 110 * this.kacP), Math.round(255 - 80 * this.kacP))).setScale(oran).setSize(sabitEn + 2, 260).setPosition(-oran, (58 - ky * 0.12) * oran).setTilePosition(kx * 0.26 * 2, 1);
    for (const q of this.sabitler) q.g.setVisible(q.x + q.en > kx - 40 && q.x < kx + en + 40);
    for (const q of this.sarkan) { const v = gor(q.x, 40); q.g.setVisible(v); if (v) q.g.setPosition(q.x, q.y).setAngle(Math.sin(t * 1.1 + q.faz) * 5); }
    for (const f of this.flamalar) if (f.g.visible) f.g.setAngle(Math.sin(t * 2.6 + f.faz) * 9);
    const uzak = (x: number, y: number) => Math.hypot(m.x - x, m.y - 50 - y);
    this.tokmaklar.forEach((x, i) => {
      const { q, g, es } = x, v = gor(q.x + q.ip * Math.sin(q.a), 190); g.gor(v); es?.gor(v || gor(q.h.x)); x.mutlu -= dt; x.sok -= dt; if (!v && !es) return;
      const tutulu = H.el?.tur === 'halka' && H.el.no === i, sapkali = H.sapkada?.tur === 'halka' && H.sapkada.no === i, bx = q.x + q.ip * Math.sin(q.a), by = q.y + q.ip * Math.cos(q.a), ucan = s.durum === 'ucuyor' && Math.hypot(s.x - bx, s.y - by) < 260;
      const hal: TokmakHal = x.mutlu > 0 ? 'mutlu' : q.kilitli ? (sapkali || Math.sin(t * 0.9 + i) > 0.2 ? 'sik' : 'bakar') : x.sok > 0 || ucan ? 'sas' : tutulu ? (Math.abs(q.w) > 2.6 ? 'sik' : 'bakar') : sapkali || uzak(bx, by) < 330 ? 'bakar' : 'uyku';
      const salin = tutulu || Math.abs(q.w) > 0.2 ? 0 : 0.035 * Math.sin(t * 1.2 + i * 1.7);
      g.ciz({ x: q.x, y: q.y, ip: q.ip, a: q.a + salin, w: q.w, hal, tutulu, bak: tutulu ? { x: bx + m.yon * 200, y: by + 40 } : s.durum !== 'basta' && !sapkali ? s : { x: m.x, y: m.y - 50 }, titre: q.kilitli ? 0.7 : 0, egik: q.kilitli ? -9 : 0, t, dt });
      // Geçmiş eşi: ayrılınca olduğu yerde kalır, rahatlar.
      if (es) { const u = q.kilitli ? 0 : Math.min(1, q.acildi / 0.5); es.ciz({ x: q.h.x + 38 + 14 * u, y: q.h.y + 5, ip: q.h.ip, a: q.kilitli ? 0 : 0.35 * Math.exp(-q.acildi * 1.4) * Math.sin(q.acildi * 5) + 0.03 * Math.sin(t), hal: q.kilitli ? hal === 'sik' ? 'bakar' : 'sik' : q.acildi < 2.4 ? 'mutlu' : uzak(q.h.x, q.h.y + q.h.ip) < 330 ? 'bakar' : 'uyku', bak: { x: q.x, y: q.y + q.ip }, titre: q.kilitli ? 0.7 : 0, egik: q.kilitli ? 9 : 0, t, dt }); }
      if (tutulu && q.h.tel && q.u < 1 && q.u > 0 && (this.iz -= dt) < 0) { this.iz = 0.04; this.p.at('yildiz', q.x - 6, q.y, { vx: -60 - Math.random() * 60, vy: -40 + Math.random() * 90, ag: 200, omur: 0.45, olcek: 0.4, don: 300, derinlik: 3.6 }); }
      if (sapkali && s.durum === 'halkada' && !q.kilitli && (this.iz -= dt) < 0) { this.iz = 0.11; this.p.at(Math.random() < 0.35 ? 'yildiz' : 'toz', s.x + (Math.random() - 0.5) * 24, s.y - 24, { vy: -34 - Math.random() * 26, omur: 0.75, olcek: 0.34, buyu: -0.5, don: 90, derinlik: 7.8 }); }
    });
    this.aylar.forEach((x, i) => {
      const { q, kasnak, disk, yuz, bebek } = x, { x: ax, y: ay, r } = q.d, v = gor(ax, 170), k = r / 112; for (const g of [kasnak, disk, yuz, ...bebek]) g.setVisible(v); if (!v) return; x.uf -= dt;
      const tutulu = H.el?.tur === 'dolunay' && H.el.no === i, yakin = uzak(ax, ay) < 330, hal = x.uf > 0 ? 'uf' : tutulu || yakin ? 'acik' : 'uyku', nefes = 1 + 0.012 * Math.sin(t * 1.6 + i) + (x.uf > 0 ? 0.05 * Math.sin((0.7 - x.uf) * 22) : 0);
      kasnak.setPosition(ax, ay).setScale(PX * k).setRotation(q.a); disk.setPosition(ax, ay).setScale(PX * k * nefes).setAngle(Math.sin(t * 0.7 + i) * 2.4); yuz.setFrame(`ay_${hal}`).setPosition(ax, ay - 6).setScale(PX * k * 1.06 * nefes).setAngle(Math.sin(t * 0.7 + i) * 2.4);
      const u = [m.x - ax, m.y - 40 - ay], l = Math.max(1, Math.hypot(u[0], u[1])), kp = hal === 'acik' && Math.sin(t * 0.9 + i * 2) > 0.985; bebek.forEach((b, n) => b.setVisible(hal !== 'uyku' && !kp).setPosition(ax + (n ? 32 : -32) * k * 1.06 + (u[0] / l) * 7, ay - 6 - 15 * k + (u[1] / l) * (hal === 'uf' ? 3 : 8)).setScale(PX * k)); if (kp) yuz.setFrame('ay_uyku');
    });
    for (const { k, g, uc } of this.aglar) {
      const v = k.x2 > kx - 60 && k.x < kx + en + 60; for (const q of [...g, ...uc]) q.setVisible(v); if (!v) continue;
      const w = (k.x2 - k.x) / g.length, sark = (x: number) => 16 * Math.sin((Math.PI * (x - k.x)) / (k.x2 - k.x)), y = (x: number) => yolY(k, x) + sark(x) * 0.35 + Math.sin(t * 1.9 + x * 0.017) * 1.6;
      g.forEach((q, i) => { const a = k.x + i * w, b = a + w, ya = y(a), yb = y(b); q.setPosition((a + b) / 2, (ya + yb) / 2 + 3).setRotation(Math.atan2(yb - ya, w)).setDisplaySize(Math.hypot(w, yb - ya) + 0.8, 40); }); uc.forEach((q, i) => q.setOrigin(0.5, 0.3).setPosition(i ? k.x2 : k.x, k.y).setAngle(Math.sin(t * 1.4 + i) * 6));
    }
    // Zincirler: Eldiven önünde durur, halkaları tek tek yana alır; geçince usulca kapanırlar.
    this.zincirler.forEach((z, n) => {
      const q = d.perdeler[n], hedef = q.t > 0 && q.t < 9 && d.e.x < z.x + 130 && (d.e.durum === 'kovala' || d.e.durum === 'oyalanir') ? 1 : 0; z.ac += (hedef - z.ac) * (1 - Math.exp(-dt * (hedef ? 4.6 : 3))); const v = gor(z.x);
      z.g.forEach((g, i) => { const yon = i % 2 ? 1 : -1, u = yum(sinirla(z.ac * 1.5 - i * 0.1, 0, 1)), sal = Math.sin(t * 1.1 + i * 0.5 + n) * 2; g.setVisible(v).setPosition(z.x + yon * 78 * u + sal * (i + 1) * 0.6, z.y - 176 + i * 80 - 12 * Math.sin(Math.PI * u)).setAngle(yon * 34 * u + sal); });
    });
    // Mola
    const P = this.yoldas.paso, S = this.salincak, a = PASA_SALLAN(t), sx = 6450, sy = 170, sv = gor(sx); for (const g of [S.ip, S.yildiz, S.cember]) g.setVisible(sv); if (sv) { S.yildiz.setPosition(sx, sy); S.ip.setPosition(sx, sy).setDisplaySize(1.4, 66).setRotation(-a); S.cember.setPosition(sx + Math.sin(a) * 66, sy + Math.cos(a) * 66).setRotation(-a).setDepth(P.durak.is === 'sallan' && P.varis >= 0 ? 8.7 : 4); }
    if (d.durum !== 'bitti' || this.son) this.yoldas.ciz(t, dt); if (this.selam > 0) this.selam -= dt; else if (Math.abs(m.x - this.yoldas.h.x) < 80 && this.yoldas.h.x < 6400 && m.yerde) { this.selam = 6; this.yoldas.sevindir(); }
    const h = this.yoldas.h, elde = h.x < 6400 && h.u >= 1, cek = Math.max(0, Math.sin(t * 5)) * (t % 4 < 2.4 ? 1 : 0); this.ikili.setVisible(elde && gor(h.x)).setPosition(h.x + (m.x > h.x + 4 ? 1 : -1) * 21, h.y - 41).setScale(PX * (0.86 + 0.16 * cek), PX * (0.86 - 0.08 * cek)).setAngle(Math.sin(t * 5) * 6 * (t % 4 < 2.4 ? 1 : 0.2));
    if (!this.son) { const v = gor(DEDE.x); this.dede.gor(v); if (v) this.dede.ciz({ ...DEDE, a: 0.04 * Math.sin(t * 0.9), hal: 'uyku', t, dt }); }
  }

  /**
   * Bitiş: uyuklayan dede halkasını düşürür. Eldiven Mualla'yı bırakıp halkayı yere değmeden yakalar, usulca ağzına geri takar.
   * Sonra yukarıdan ayna bir halka iner; içindeki Mualla bir an sonra kendi bildiğini yapar.
   */
  bitis(q: number, once: number, t: number, dt: number) {
    const { d, p, s, yoldas: Y } = this, m = d.m, y0 = m.y, gecti = (a: number) => once < a && q >= a, PERDE = 11.3, AX = m.x - 98, AY = y0 - 74;
    if (!this.son) {
      const im = (ad: string, z: number) => s.add.image(0, 0, 'halka', ad).setScale(PX).setDepth(z).setVisible(false);
      this.son = { ayna: im('aynaYuz', 8.3), kenar: im('aynaKenar', 8.98), ip: s.add.rectangle(0, 0, 1.7, 700, 0xd9d2f4, 0.9).setOrigin(0.5, 1).setDepth(8.2).setVisible(false), yansi: new Kukla(s, 'kuklaAyna', 8.5), sapka: s.add.image(0, 0, 'dekor', 'sapka').setOrigin(0.5, 0.82).setScale(PX * 0.5).setDepth(8.6).setVisible(false), x: AX }; this.son.yansi.resim.setVisible(false); calar.muzik(null); s.events.once('shutdown', () => this.son?.yansi.yok());
    }
    const S = this.son, e = (a: number, b: number) => yum((q - a) / (b - a)); m.yon = q > 0.3 ? -1 : 1;
    // 1. Halka dedenin ağzından kayar; Eldiven atılıp yakalar, geri takar, başını okşar.
    const DUS = 1.35, TUT = 1.78, KALDIR = 2.7, TAK = 3.7, agizY = DEDE.y + DEDE.ip - 60, yakalaY = y0 - 66, dusY = agizY + 60 * Math.max(0, q - DUS) + 1150 * Math.max(0, q - DUS) ** 2 * 0.62;
    let hx = DEDE.x, hy = agizY, ha = 0; if (q >= DUS && q < TUT) { hy = Math.min(yakalaY, dusY); ha = (q - DUS) * 60; } else if (q >= TUT && q < TAK) { const u = e(KALDIR, TAK); hy = ara(yakalaY, agizY, u) + (q < KALDIR ? 3 * Math.exp(-(q - TUT) * 6) * Math.sin((q - TUT) * 40) : 0); hx = DEDE.x - 7 * Math.sin(Math.PI * u); ha = ara(26, 0, u); }
    const hal: TokmakHal = q < 0.75 ? 'uyku' : q < DUS + 0.15 ? 'esner' : q < TAK ? 'sas' : q < 5.2 ? 'mutlu' : q < 6 ? 'bakar' : 'uyku'; this.dede.gor(true); this.dede.ciz({ ...DEDE, a: 0.03 * Math.sin(t * 0.9), hal, bak: q < 5 ? { x: hx, y: hy + 40 } : m, cember: q >= DUS && q < TAK ? { x: hx, y: hy, a: ha } : undefined, titre: q > DUS && q < TUT ? 1 : 0, t, dt });
    const gx = DEDE.x - 210, bekle = { x: DEDE.x - 62, y: y0 - 88 }; let ex = ara(gx - 200, bekle.x, e(0, 0.9)), ey = ara(y0 - 190, bekle.y, e(0, 0.9)) + 5 * Math.sin(q * 5), kapa = 0.1 + 0.25 * Math.max(0, Math.sin(q * 6));
    if (q >= DUS + 0.08) { const u = e(DUS + 0.08, TUT); ex = ara(ex, DEDE.x, u); ey = ara(ey, hy + 17, u); kapa = q < TUT - 0.05 ? -0.25 : 0.72; }
    if (q >= TUT) { ex = hx; ey = hy + 17; kapa = 0.72; }
    if (q >= TAK) { // başını iki kez okşar, sonra Mualla'ya döner
      const u = e(TAK, TAK + 0.45), v = e(4.85, 5.6), git = e(6.35, 7.7), oksa = q > TAK + 0.45 && q < 4.8 ? Math.sin((q - TAK - 0.45) * 9) : 0; ex = ara(ara(DEDE.x, DEDE.x + 4, u) + oksa * 9, m.x - 96, v); ey = ara(ara(agizY + 17, agizY - 40, u) + Math.abs(oksa) * 3, y0 - 74, v) - git * 420 + (q > 5.6 && q < 6.35 ? 2.4 * Math.sin(q * 9) : 0); kapa = q < 4.8 ? 0.34 : ara(0.34, q < 6.2 ? 0.02 : 0.5, v);
    }
    if (gecti(0.1)) calar.cal('golge', 1, 0.6); if (gecti(0.8)) calar.cal('esner'); if (gecti(DUS)) calar.cal('halka', 0.7, 0.7); if (gecti(TUT)) { calar.cal('elBuldu', 1.3, 0.6); for (const x of [-26, 26]) p.toz(DEDE.x + x, y0, -Math.sign(x)); }
    if (gecti(TAK)) { calar.cal('ayrildi'); for (let i = 0; i < 7; i++) p.at('yildiz', DEDE.x, agizY + 30, { vx: Math.cos(i * 0.9) * 80, vy: Math.sin(i * 0.9) * 80, omur: 0.6, olcek: 0.45, don: 200, derinlik: 9 }); } if (gecti(5.4)) calar.cal('hatira');
    // 2. Ayna halka
    const IN = 7.2, ATLA = 10.4, inis = sinirla((q - IN) / 0.9, 0, 1), u1 = 1 - (1 - inis) ** 3, cik = sinirla((q - ATLA - 0.5) / 0.6, 0, 1), sal = Math.sin((q - IN) * 4.2) * 7 * Math.exp(-(q - IN) * 1.6) * (q > IN ? 1 : 0), ay = ara(AY - 480, AY, u1) - 460 * cik * cik, gorunur = q > IN && cik < 1, par = q > ATLA + 0.28 && q < ATLA + 0.6 ? 1 + 0.12 * Math.sin((q - ATLA - 0.28) * 30) : 1; if (gecti(IN + 0.55)) { calar.cal('halka', 0.6); calar.cal('ayna'); }
    S.ip.setVisible(gorunur).setPosition(S.x, ay - 64); S.kenar.setVisible(gorunur).setPosition(S.x, ay).setAngle(sal).setScale(PX * par); S.ayna.setVisible(gorunur).setPosition(S.x, ay).setScale(PX * par).setAngle(sal * 0.4);
    const G = 8.75, yp = S.yansi, yv = gorunur && q > IN + 0.1; yp.resim.setVisible(yv); S.sapka.setVisible(yv);
    if (yv) { const kendi = q > G; yp.guncelle(dt, kendi ? 'selam' : 'dur', kendi ? SELAM : DUR, { gecis: 0.12, yon: 1, bak: kendi ? undefined : [0.8, 0] }); yp.yerlestir(S.x + 2, ay + 47, 0.9, 0.9); yp.isik(0xc6d6f6); const k = yp.sapka, sl = kendi ? SELAM_SAPKA(yp.t) : 0; S.sapka.setPosition(S.x + 2 + (k.x + 5 * sl) * 0.9, ay + 47 + (k.y - 4.5 * sl) * 0.9).setAngle(k.r + 17 * sl).setTint(0xc6d6f6); }
    if (gecti(G)) calar.cal('susam', 1.5);
    if (gecti(ATLA)) calar.cal('zipla'); if (gecti(ATLA + 0.3)) { calar.cal('cik', 0.8); calar.cal('bitis'); p.konfeti(S.x, AY, 16, 1.1); for (let i = 0; i < 12; i++) p.at('yildiz', S.x, AY, { vx: Math.cos(i * 0.52) * 170, vy: Math.sin(i * 0.52) * 170, omur: 0.6, olcek: 0.5, don: 300, derinlik: 12 }); }
    let M: { x: number; y: number; vy: number } | undefined; if (q > ATLA) { const v = sinirla((q - ATLA) / 0.3, 0, 1); M = v < 1 ? { x: ara(m.x, S.x, v), y: y0 - 34 * Math.sin((Math.PI * v) / 2) , vy: -220 } : { x: S.x, y: -1e5, vy: 0 }; }
    this.bak = q < DUS ? [-0.9, -0.2] : q < TAK ? [-0.9, -0.1] : q < 4.85 ? [-0.8, -0.7] : q < 7 ? [-0.8, -0.35 - 0.5 * e(6.35, 7)] : [-0.9, -0.1];
    if (q > G + 0.35 && q < G + 0.5) Y.sevindir();
    const yk = e(4.85, 5.7), g2 = e(IN - 0.3, IN + 0.6); return { ex, ey, kapa, /** Dedenin arkasından uzanır, yüzü hep görünür; başını okşarken öne geçer. */ z: q < TAK + 0.42 ? 3.2 : 8.8, el: q < 7.8, perde: PERDE, kam: { x: ara(ara(DEDE.x + 62, m.x - 40, yk), m.x - 24, g2), gorus: ara(ara(460, 330, yk), 310, g2), ky: y0 - ara(ara(0.86 * 460, 0.77 * 330, yk), 0.77 * 310, g2) }, an: q < 2.1 ? 1 : q > G + 0.3 && q < ATLA - 0.2 ? 1 : 5, m: M };
  }
}
