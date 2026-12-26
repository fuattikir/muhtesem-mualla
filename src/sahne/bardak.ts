import * as Phaser from 'phaser';
import type { BardakDurum, OyunDurum } from '../oyun/bardak';
import type { Dunya, Olay } from '../oyun/dunya';
import { BARDAK } from '../oyun/olcu';
import { calar, Parcaciklar, PX, sinirla } from './ortak';
import { Cam } from './cam';
import { ara, HANIM, Yoldaslar, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image;
interface BardakResim { q: BardakDurum; /** Canlı bardak ya da (ic, dis) fincan. */ cam?: Cam; tepsi?: Resim; ic?: Resim; dis?: Resim; ip?: Phaser.GameObjects.Rectangle[]; buhar: number; haberdi?: boolean; adim?: number }

/** 5. bölüm: çinili kahvehane, eş bardaklar, "bul karayı" masaları ve son bardağın altındaki. Kurallara dokunmaz. */
export class BardakCizim {
  private duvar: Phaser.GameObjects.TileSprite;
  private raf: Phaser.GameObjects.TileSprite;
  private bardaklar: BardakResim[];
  /** Kaçışta Eldiven'in altında ezilen şekerler. */
  private sekerler: { g: Resim; x: number; y: number; t: number }[] = [];
  private masalar: { q: OyunDurum; g: Cam[]; yildiz: Resim }[];
  private yoldas: Yoldaslar;
  private kandiller: { g: Resim; x: number; faz: number }[] = [];
  /** Mualla'nın baktığı yön, bitiş sahnesinde. */
  bak: [number, number] = [0.6, 0.4];
  private son?: { eldiven: Resim; halkalar: Resim[]; ip: Phaser.GameObjects.Rectangle; x: number; yon: number };

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const B = d.b, im = (ad: string, z: number, doku = 'bardak') => s.add.image(0, 0, doku, ad).setScale(PX).setDepth(z), kose = (g: Resim, x: number, y: number, w: number, h: number) => g.setOrigin(x / w, y / h);
    this.duvar = s.add.tileSprite(0, 0, 10, 10, 'duvar5').setOrigin(0, 0).setScrollFactor(0).setDepth(-28.9).setTileScale(0.5).setAlpha(0.62);
    this.raf = s.add.tileSprite(0, 0, 10, 10, 'raf5').setOrigin(0, 0).setScrollFactor(0).setDepth(-27).setTileScale(0.5);
    for (const y of B.yerler) { if (y.tur === 'sandik') this.sekerler.push({ g: im(`seker_${y.boy}`, 3).setOrigin(0.5, (y.boy + 4) / (y.boy + 8)).setPosition(y.x + 40, y.y + y.boy), x: y.x + 40, y: y.y + y.boy, t: -1 }); }
    this.bardaklar = d.bardak.liste.map((q) => {
      const { b } = q, r = b.renk, f = b.tur === 'fincan'; let ic: Resim | undefined, dis: Resim | undefined, cam: Cam | undefined, tepsi: Resim | undefined, ip: Phaser.GameObjects.Rectangle[] | undefined;
      if (b.yon === 'yukari' && f) { ic = kose(im('fincanDikIc', 3), 40, 16, 80, 30); dis = kose(im(`fincanDik${r}`, 9.3), 40, 16, 80, 66); }
      else if (f) { ic = kose(im('fincanYatikIc', 3), 16, 60, 34, 66); dis = kose(im(`fincanYatik${r}`, 10.2), 16, 60, 70, 66); if (!B.yerler.some((y) => b.x > y.x && b.x < y.x + y.en && y.y >= b.y && y.y - b.y < 60)) { ip = [14, 46].map((x) => s.add.rectangle(b.x + x, b.y - 44, 1.5, 500, 0xd9a24a, 0.75).setOrigin(0.5, 1).setDepth(2.5)); } }
      else if (b.yon === 'capraz') cam = new Cam(s, 'dik', r, { ic: 1.7, on: 1.8 });
      else if (b.yon === 'yukari' && (b.boy ?? 116) < 35) cam = new Cam(s, 'gomulu', r, { ic: 2.4, on: 2.4 });
      else if (b.yon === 'yukari') { cam = new Cam(s, 'dik', r, { ic: 3, on: 9.3 }); if (!B.yerler.some((y) => b.x > y.x && b.x < y.x + y.en && y.y - b.y < 125 && y.y > b.y)) { tepsi = im('tepsi', 2.6).setOrigin(0.5, 13 / 142); ip = [s.add.rectangle(b.x, b.y - 50, 1.6, 500, 0xd9a24a, 0.7).setOrigin(0.5, 1).setDepth(1.2)]; } }
      else cam = new Cam(s, 'yatik', r, { ic: 3, on: 9.3 }, !!b.gezer);
      return { q, cam, tepsi, ic, dis, ip, buhar: Math.random() };
    });
    this.masalar = d.bardak.oyunlar.map((q) => ({ q, g: [0, 1, 2].map(() => new Cam(s, 'ters', q.o.cikis === undefined ? 1 : d.b.bardaklar![q.o.cikis].renk, { ic: 4, on: 4 }, true)), yildiz: im('yildiz', 3.6, 'dekor').setVisible(false) }));
    for (const [x, y, ad, k, ters] of [[560, 440, 'lokum', 1, false], [1160, 210, 'degirmen', 0.95, false], [2210, 140, 'lokum', 0.8, true], [3400, 440, 'caydanlik', 1.05, false], [4680, 200, 'cayDev', 0.8, false], [4940, 200, 'caydanlik', 0.8, true], [5150, 440, 'degirmen', 1, true], [6240, 170, 'lokum', 0.9, false], [6880, 440, 'cayDev', 0.76, false], [8140, 300, 'degirmen', 0.9, false], [9480, 300, 'caydanlik', 0.9, false], [12570, 440, 'lokum', 1, true], [13480, 440, 'caydanlik', 1.15, true], [13340, 440, 'cayDev', 0.85, false]] as [number, number, string, number, boolean][]) im(ad, 0.6).setOrigin(0.5, 1).setPosition(x, y + 2).setScale(PX * k).setFlipX(ters).setTint(0x93a9ae);
    this.banyo = im('pasaBanyo', 8.7).setOrigin(0.5, 106 / 112).setPosition(4810, 201).setScale(PX * 0.95).setVisible(false);
    for (let x = 260, i = 0; x < B.en + 900; x += 620 + (i % 3) * 110, i++) this.kandiller.push({ g: im('kandil', -20).setOrigin(0.5, 0.02).setScale(PX * (0.9 + (i % 3) * 0.16)), x, faz: i * 1.9 });
    this.yoldas = new Yoldaslar(s, d, p, [{ x: 500, y: 440 }, { x: 1090, y: 210, git: 300, gecit: [[650, 440], [926, 210]] }, { x: 2010, y: 140 }, { x: 3560, y: 440 }, { x: 4590, y: 200, yuz: 'cay' }, { x: 5190, y: 440 }, { x: 6150, y: 170 }, { x: 6800, y: 440 }, { x: 7260, y: 170 }, { x: 8300, y: 300 }, { x: 9440, y: 300 }, { x: 12700, y: 440 }], [
      { x: 366, y: 360, is: 'gagala' }, { x: 740, y: 344 }, { x: 1348, y: 170, is: 'gagala' }, { x: 1870, y: 104, is: 'bak' }, { x: 2210, y: 94, is: 'gagala' }, { x: 2722, y: 340, is: 'it' }, { x: 3400, y: 306 }, { x: 3560, y: 342 }, { x: 4810, y: 160, is: 'banyo' }, { x: 5150, y: 324 },
      { x: 5528, y: 236, is: 'bak' }, { x: 5938, y: 200, is: 'bak' }, { x: 6240, y: 119, is: 'gagala' }, { x: 6840, y: 334, is: 'bak' }, { x: 7516, y: 170, is: 'it' }, { x: 8140, y: 195 }, { x: 8700, y: 340 }, { x: 9480, y: 184 }, { x: 9740, y: 260, is: 'gagala' },
      { x: 10670, y: 390 }, { x: 10840, y: 350 }, { x: 11560, y: 190 }, { x: 12050, y: 410 }, { x: 12570, y: 384, is: 'gagala' }, { x: 12700, y: 342 },
    ]);
  }
  private banyo: Resim;
  private kacP = 0;

  olay(o: Olay) {
    const { d } = this, m = d.m;
    switch (o) {
      case 'bardaktanCikti': this.p.duman(m.x, m.y - 26, 7, 0.6); this.p.konfeti(m.x, m.y - 30, 6, 0.9); break;
      case 'bardagaGirdi': { const i = d.bardak.icinde; if (i && i.giren >= 0) this.p.duman(m.x, m.y - 30, 5, 0.5); break; }
      case 'sapkaGecti': if (Math.hypot(this.yoldas.paso.x - d.s.x, this.yoldas.paso.y - d.s.y) < 90) this.yoldas.paso.irkil(); // falls through
         this.p.konfeti(d.s.x, d.s.y, 5, 0.7); break;
      case 'bildi': this.yoldas.sevindir(); break;
      case 'bilemedi': { const q = this.masalar.find((x) => x.q.hal === 'yanlis'); if (q) this.p.duman(q.q.o.x[q.q.secilen], q.q.o.y - 30, 7, 0.6); break; }
      case 'dogdu': this.yoldas.basaAl(); for (const q of this.sekerler) q.t = -1; break;
      default:
    }
  }

  ciz(t: number, dt: number, kx: number, ky: number, en: number, gorus: number, sabitEn: number, oran: number) {
    const { d } = this, m = d.m, gor = (x: number, pay = 180) => x > kx - pay && x < kx + en + pay;
    this.duvar.setScale(oran).setSize(sabitEn + 2, 332).setPosition(0, 0).setTilePosition(kx * 0.12 * 2, ky * 0.1 * 2); this.raf.setScale(oran).setSize(sabitEn + 2, 260).setPosition(-oran, (92 - ky * 0.16) * oran).setTilePosition(kx * 0.3 * 2, 1);
    this.kacP = ara(this.kacP, d.e.durum === 'kovala' || d.e.durum === 'oyalanir' ? 1 : 0, 1 - Math.exp(-dt * 2)); const kr = Phaser.Display.Color.GetColor(255, Math.round(255 - 120 * this.kacP), Math.round(255 - 95 * this.kacP)); this.duvar.setTint(kr); this.raf.setTint(kr); // kaçışta duvar şarap rengine döner
    for (const k of this.kandiller) { const orta = kx + en / 2, x = orta + (k.x - orta) * 0.5, v = gor(x, 60); k.g.setVisible(v); if (v) k.g.setPosition(x, ky + 26 * (gorus / 380)).setAngle(Math.sin(t * 0.8 + k.faz) * 3 + (d.e.durum === 'kovala' ? Math.sin(t * 5 + k.faz) * 5 : 0)).setTint(0xb9cccd); }
    for (const b of this.bardaklar) {
      const { q, ic, dis, ip, cam, tepsi } = b, v = gor(q.x), I = d.bardak.icinde; dis?.setVisible(v); ic?.setVisible(v); cam?.gor(v); tepsi?.setVisible(v); ip?.forEach((g) => g.setVisible(v)); if (!v) continue;
      const w = q.t < 0.7 ? 0.17 * Math.sin(q.t * 27) * Math.exp(-q.t * 6.5) : 0, yatik = q.b.yon === 'sol' || q.b.yon === 'sag', askida = !!ip;
      if (cam) {
        const no = d.bardak.liste.indexOf(q), yutuyor = I?.giren === no, sisiyor = I?.cikan === no, dx = m.x - q.x, dy = m.y - 40 - (q.y - (yatik ? 60 : 0)), istah = q.b.yon !== 'capraz' && Math.abs(dx) < 190 && Math.abs(dy) < 130 ? 1 - Math.abs(dx) / 190 : 0;
        // Yutarken ezilir, eşi yanaklarını şişirir, tükürünce geri teper; yaklaşınca ağzı sulanır gibi oynar.
        const sus = sisiyor ? 0.2 * Math.min(1, I!.t / 0.1) : 0, sul = istah * 0.03 * Math.sin(t * 13), en2 = 1 - w * 1.2 + sus * 0.5 - sul, boy2 = 1 + w * 1.2 + sus + sul;
        const git = q.b.gezer, hedef = git ? (Math.abs(q.x - q.b.x) < 5 ? git : q.b) : undefined, hop = q.kayar ? -40 * Math.abs(Math.sin(q.kayar * Math.PI * 3)) - 26 * Math.sin(Math.PI * q.kayar) : q.haber ? -12 * Math.abs(Math.sin(((BARDAK.haber - (q.kalan ?? 0)) / BARDAK.haber) * Math.PI * 2)) : 0;
        if (git) { const once = Math.floor((b.adim ?? 0) * 3); b.adim = q.kayar; if (q.kayar && Math.floor(q.kayar * 3) !== once && Math.abs(dx) < 600) calar.cal('adim', 0.8, 1.6); }
        let tx = 0, ty = 0, ta = 0; if (tepsi) { const u = q.t; ty = u < 2.5 ? 16 * Math.exp(-u * 2.6) * Math.cos(u * 11) * Math.min(1, u * 14) : 0; ta = Math.sin(t * 1.1 + q.x) * 1.8 + (u < 3 ? 8 * Math.exp(-u * 1.5) * Math.sin(u * 5.5) : 0); const r = Phaser.Math.DegToRad(ta); tx = -Math.sin(r) * 60; tepsi.setPosition(q.x, q.y - 50 + ty).setAngle(ta).setScale(PX * 0.98, PX * 1.68); }
        const bak: [number, number] = q.haber && hedef ? [hedef.x - q.x, hedef.y - q.y] : [dx, dy], hal = yutuyor || (q.t < 0.42 && !sisiyor) ? 'kis' : sisiyor || istah > 0.35 ? 'sas' : undefined;
        cam.ciz({ x: q.x + tx, y: q.y + ty + hop - (yatik ? 49 : 0), sx: yatik ? en2 : boy2, sy: yatik ? boy2 : en2, aci: q.b.yon === 'capraz' ? 42 : ta + (q.kayar ? Math.sin(q.kayar * Math.PI * 6) * 7 : 0), ters: q.b.yon === 'sag', bak, hal, yuru: q.kayar ? q.kayar * Math.PI * 6 + 0.01 : 0, t, dt });
      } else for (const g of [ic, dis]) g?.setPosition(q.x, q.y).setScale(PX * (1 - w), PX * (1 + w)).setAngle(askida ? Math.sin(t * 1.4 + q.x) * 2.2 : 0);
      if (q.haber && !b.haberdi && Math.abs(q.x - m.x) < 620) { calar.cal('bardakKaydi', 1.5, 0.6); this.p.toz(q.x - 60, q.y, 1); this.p.toz(q.x, q.y, -1); } b.haberdi = q.haber;
      // Çıkılacak bardak hafif hafif tüter.
      const es = d.bardak.liste[q.b.es], yakin = Math.abs(es.x - m.x) < 420 && Math.abs(es.y - m.y) < 260; if ((b.buhar -= dt) < 0) { b.buhar = yakin ? 0.22 : 0.9; const f = q.b.tur === 'fincan' ? 0.5 : 1, yx = q.b.yon === 'sag' ? 1 : q.b.yon === 'sol' ? -1 : q.b.yon === 'capraz' ? 0.7 : 0; this.p.at('duman1', q.x + yx * 10 + (yx ? 0 : (Math.random() - 0.5) * 40 * f), q.y - (yatik ? (f === 1 ? 50 : 24) : 4), { vx: yx * 34, vy: yx && yx !== 0.7 ? -14 : -38, omur: 0.7, olcek: 0.2 * f + 0.06, buyu: 0.9, derinlik: 2.9 }); }
    }
    this.masalar.forEach((x) => this.masaCiz(x, t, dt, gor));
    for (const q of this.sekerler) { if (d.e.durum === 'kovala' && q.t < 0 && q.x < d.e.x + 34 && q.x > d.e.x - 160 && m.x > q.x + 50) { q.t = 0; calar.cal('kartDustu', 0.7, 0.8); for (let i = 0; i < 12; i++) this.p.at('toz', q.x + (Math.random() - 0.5) * 70, q.y - 10 - Math.random() * 24, { vx: (Math.random() - 0.5) * 260, vy: -90 - Math.random() * 170, ag: 620, omur: 0.8, olcek: 2.1, don: 300, derinlik: 8.5 }); } if (q.t >= 0) q.t += dt; const e = q.t < 0 ? 1 : Math.max(0.14, 1 - q.t * 9); q.g.setScale(PX * (1 + (1 - e) * 0.24), PX * e); }
    if (d.durum !== 'bitti') this.yoldas.ciz(t, dt);
    // Molada Paşa fincanda yıkanırken yakalanır.
    const P = this.yoldas.paso, ban = d.durum !== 'bitti' && P.durak.is === 'banyo' && P.varis >= 0; this.banyo.setVisible(true).setFrame(ban ? 'pasaBanyo' : 'bosBanyo').setPosition(4810, 201 + (ban ? Math.sin(t * 2.6) : 0)).setAngle(ban ? Math.sin(t * 2.6) * 1.6 : 0).setDepth(ban ? 8.7 : 3); if (ban && Math.random() < dt * 4) this.p.at('toz', 4790 + Math.random() * 50, 150, { vy: -26, omur: 0.8, olcek: 0.9, derinlik: 8.9 });
  }

  private masaCiz(x: { q: OyunDurum; g: Cam[]; yildiz: Resim }, t: number, dt: number, gor: (x: number, pay?: number) => boolean) {
    const { q, g, yildiz } = x, o = q.o; if (!gor(o.x[1], 400) || (this.son && q === this.masalar.at(-1)!.q)) { if (!this.son) { g.forEach((b) => b.gor(false)); yildiz.setVisible(false); } return; }
    const sure = q.deneme ? 0.65 : BARDAK.goster, sn = o.hiz + (q.deneme ? 0.08 : 0), f = q.hal === 'karistir' ? yum(q.t / sn) : 0, on = this.d.bardak.onunde(); let yx = 0, yy = 0, yv = false;
    g.forEach((b, i) => {
      const s0 = q.sira.indexOf(i); let bx = o.x[s0], kalk = 0, k = 1, z = 4 + i * 0.01, aci = 0;
      if (q.hal === 'goster') kalk = 62 * Math.sin(Math.PI * sinirla(q.t / sure, 0, 1)) ** 0.7;
      else if (q.hal === 'karistir') { const [a, c] = q.takas; if (s0 === a || s0 === c) { const s1 = s0 === a ? c : a; bx = ara(o.x[s0], o.x[s1], f); const onde = s0 === a, yay = Math.sin(Math.PI * f); k = 1 + (onde ? 0.1 : -0.1) * yay; z = onde ? 4.4 : 3.7; aci = (s1 > s0 ? 1 : -1) * 5 * yay; } }
      else if (q.hal === 'sec' && on?.q === q && on.yer === s0) { kalk = 5 + 3 * Math.sin(t * 9); aci = Math.sin(t * 9) * 2; }
      else if (q.hal === 'yanlis' && s0 === q.secilen) { const u = q.t / BARDAK.yanlis; kalk = 74 * Math.sin(Math.PI * sinirla(u * 1.1, 0, 1)); aci = 10 * Math.sin(Math.PI * u); }
      else if (q.hal === 'dogru') { const u = q.t / BARDAK.dogru; if (s0 === q.secilen || q.secilen < 0) kalk = s0 === q.secilen ? (o.cikis === undefined ? 120 * yum(u * 1.6) : u < 0.7 ? 130 * yum(u * 2.4) : 130 * (1 - ((u - 0.7) / 0.3) ** 2)) : 0; if (o.cikis !== undefined && s0 === q.secilen) z = 10.4; }
      const kayiyor = q.hal === 'karistir' && (s0 === q.takas[0] || s0 === q.takas[1]), secili = s0 === q.secilen && (q.hal === 'yanlis' || q.hal === 'dogru'); b.gor(true); b.on.setDepth(z);
      b.ciz({ x: bx, y: o.y - 2 - kalk - (kayiyor ? 9 * Math.abs(Math.sin(f * Math.PI * 3)) : 0), sx: k * 1.06, sy: k * 1.06 * (1 + (q.hal === 'sec' ? 0.012 * Math.sin(t * 6 + i * 2) : 0)), aci, bak: q.hal === 'goster' ? [o.x[q.sira.indexOf(q.yildiz)] - bx, 60] : q.hal === 'sec' && !on ? [Math.sin(t * 1.7 + i * 2.1), -0.6] : [this.d.m.x - bx, this.d.m.y - 60 - o.y + 80], hal: secili ? 'sas' : q.hal === 'yanlis' ? 'yum' : undefined, dudak: secili ? 'Sok' : q.hal === 'yanlis' ? 'Gul' : 'Islik', yuru: kayiyor ? f * Math.PI * 6 + 0.01 : 0, t, dt });
      if (i === q.yildiz && (q.hal === 'goster' || q.hal === 'dogru')) { yv = kalk > 3; yx = bx; yy = o.y - 14 - (q.hal === 'goster' ? 14 * Math.abs(Math.sin(q.t * 9)) : 104 * yum(q.t / 0.32)); }
    });
    if (q.hal === 'dogru' && q.secilen < 0) yv = false;
    yildiz.setVisible(yv).setDepth(q.hal === 'dogru' ? 9.8 : 3.6).setPosition(yx, yy).setScale(PX * 1.7).setAngle(Math.sin(t * 7) * 12);
  }

  /** Bitiş: son bardağın altından yıldız değil, sahipsiz bir eldiven çıkar. Mualla dürter, içi boştur; katlayıp ceketine koyar. Yukarıdan halkalar iner. */
  bitis(q: number, once: number, t: number, dt: number): { kam: { x: number; gorus: number; ky: number }; perde: number; an: number; m?: { x: number; y: number; vy: number } } {
    const { d, p, yoldas: Y, s } = this, m = d.m, son = this.masalar.at(-1)!, y0 = son.q.o.y, gecti = (a: number) => once < a && q >= a, H = 6.1, PERDE = 9.4;
    if (!this.son) { const yon = m.x > son.q.o.x[1] + 40 ? -1 : 1; Y.elle = true; this.son = { x: m.x + yon * 74, yon, eldiven: s.add.image(0, 0, 'bardak', 'bosEldiven').setScale(PX * 0.7).setOrigin(0.5, 108 / 116).setDepth(8.9), halkalar: [0, 1, 2].map((i) => s.add.image(0, 0, 'bardak', 'halka').setScale(PX * 0.86).setDepth(8.2 + i * 0.05).setVisible(false)), ip: s.add.rectangle(0, 0, 2, 600, 0xc9d6dc, 0.9).setOrigin(0.5, 1).setDepth(8).setVisible(false) }; m.yon = yon; calar.muzik(null); }
    const S = this.son, { yon } = S, sec = son.q.sira.indexOf(son.q.yildiz), el = S.eldiven, kalk = yum(q / 0.5);
    // Bardaklar: doğru olan kalkıp kenara konur, ötekiler durur.
    son.g.forEach((b, i) => { const sl = son.q.sira.indexOf(i), bu = sl === sec, bx = son.q.o.x[sl]; b.gor(true); b.on.setDepth(bu ? 3.4 : 3.5); b.ciz({ x: bx - (bu ? yon * 60 * kalk : 0), y: y0 - 2 - (bu ? 120 + 460 * kalk * kalk : 0) - (q > 0.9 && q < 1.5 ? 16 * Math.abs(Math.sin((q - 0.9) * 10)) * (1.5 - q) : 0), sx: 1.06, sy: 1.06, aci: bu ? -yon * 40 * kalk : 0, bak: [S.x - bx, q < H ? 40 : -200], hal: q > 0.88 && q < 2.4 ? 'sas' : undefined, dudak: q > 0.88 && q < 2.4 ? 'Sok' : q > 5.4 ? 'Gul' : 'Islik', t, dt }); });
    // Yıldız titreyip söner, eldiven kalır.
    const yu = sinirla((q - 0.35) / 0.55, 0, 1); son.yildiz.setVisible(yu < 1).setPosition(ara(m.x, S.x, yum(q / 0.35)), y0 - 16 - 40 * Math.sin(Math.PI * sinirla(q / 0.9, 0, 1))).setScale(PX * 1.7 * (1 - yu ** 3)).setAngle(q * 500); if (gecti(0.88)) { p.konfeti(S.x, y0 - 24, 6, 0.7); calar.cal('susam', 1.6); calar.cal('puf'); p.duman(S.x, y0 - 18, 8, 0.7); }
    // Eldiven: yerde boş yatar; dürtülünce söner; kaldırılınca sarkar; katlanıp cekete girer.
    const D1 = 2.5, D2 = 2.95, AL = 3.7, KAT = 4.7, KOY = 5.35; let cok = 1; for (const a of [D1, D2]) if (q > a) cok -= 0.34 * Math.exp(-(q - a) * 5) * Math.cos((q - a) * 20); if (gecti(D1) || gecti(D2)) { calar.cal('puf', 1.2, 0.8); p.toz(S.x + 10, y0 - 6, 1); p.toz(S.x - 10, y0 - 6, -1); }
    if (gecti(AL)) calar.cal('firca', 0.8); if (gecti(KAT)) calar.cal('kartGeldi', 0.8, 0.8); if (gecti(KOY)) { calar.cal('hatira'); for (let i = 0; i < 5; i++) p.at('yildiz', m.x + yon * 8, m.y - 44, { vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 50, omur: 0.7, olcek: 0.4, don: 200, derinlik: 10 }); }
    if (q < 0.7) el.setVisible(false); else if (q < AL) el.setVisible(true).setFrame('bosEldiven').setOrigin(0.5, 108 / 116).setPosition(S.x, y0 + 1).setScale(PX * 0.7 * (2 - cok) * sinirla((q - 0.7) * 6, 0, 1) * yon, PX * 0.7 * cok * sinirla((q - 0.7) * 6, 0, 1)).setAngle(0).setDepth(8.9);
    else if (q < KAT) { const u = yum((q - AL) / 0.5); el.setFrame('sarkikEldiven').setOrigin(0.5, 0.06).setPosition(ara(S.x, m.x + yon * 34, u), ara(y0 - 40, m.y - 66, u)).setScale(PX * 0.62 * yon, PX * 0.62).setAngle(Math.sin(q * 5) * 9 * (1 - (q - AL))).setDepth(9.6); }
    else { const u = yum((q - KAT) / 0.25), v = yum((q - KOY + 0.35) / 0.35); el.setVisible(v < 1).setFrame('katliEldiven').setOrigin(0.5, 0.5).setPosition(ara(m.x + yon * 34, m.x + yon * 7, v), m.y - ara(50, 38, v)).setScale(PX * (1.25 - 0.25 * u) * (1 - 0.75 * v), PX * (0.5 + 0.5 * u) * (1 - 0.75 * v)).setAngle(0).setDepth(9.6); }
    // Karo Kızı ile Paşa: biri irkilir, öteki korkudan şişer.
    const hx = m.x - yon * 92, h = Y.h, hu = yum(q / 0.6); if (gecti(0)) Object.assign(h, { x0: h.x }); h.x = ara(h.x, hx, 1 - Math.exp(-dt * 7)); h.y = y0; Y.sirt.setVisible(false);
    const had = q < 0.9 ? 'dur0' : q < 2.2 ? 'panik' : q < KOY ? 'at0' : q < H + 0.5 ? 'gul' : 'dur0'; Y.hanim.setVisible(true).setFrame(`hanim_${had}`).setPosition(h.x, y0 - (q > 0.9 && q < 1.6 ? 22 * Math.abs(Math.sin((q - 0.9) * 11)) * (1.6 - q) : 0)).setAngle(had === 'panik' ? Math.sin(t * 40) * 1.6 : 0).setScale(PX * HANIM * yon, PX * HANIM); void hu;
    const sis = q < 0.9 ? 0 : q < 3.1 ? yum((q - 0.9) / 0.25) * (1 + 0.05 * Math.sin(q * 30)) : 1 - yum((q - 3.1) / 0.5), px = m.x - yon * 44, py = m.y - 19 - 16 * sis; Y.p.x = ara(Y.p.x, px, 1 - Math.exp(-dt * 8)); Y.p.y = ara(Y.p.y, py, 1 - Math.exp(-dt * 8)); if (gecti(0.95)) { calar.cal('pasaUrktu', 1, 0.7); for (let i = 0; i < 7; i++) p.at('tuy', px, py, { vx: Math.cos(i) * 120, vy: Math.sin(i) * 90 - 50, ag: 130, omur: 1, don: 200, olcek: 0.7, derinlik: 8.4 }); } if (gecti(3.15)) calar.cal('puf', 0.7, 0.7);
    Y.pasa.setVisible(true).setFrame(sis > 0.5 ? 'pasaSok' : Math.sin(t * 2.1) > 0.4 ? 'pasa1' : 'pasa0').setFlipX(yon > 0).setPosition(Y.p.x + (sis > 0.5 ? Math.sin(t * 44) * 1.2 : 0), Y.p.y).setScale(PX * 0.6 * (1 + 0.75 * sis), PX * 0.6 * (1 + 0.62 * sis)).setAngle(0).setDepth(8.8);
    // Halkalar: yukarıdan inip birbirine geçerler, Mualla tutunur.
    const x1 = m.x + yon * 120, D = [H, H + 0.55, H + 1.05], AT = H + 1.9; let sal = Math.sin((q - H) * 3) * 6 * Math.exp(-(q - H) * 0.5); if (q > AT) sal += yon * 26 * Math.sin(sinirla((q - AT - 0.35) * 2.1, 0, 9)) * yum((q - AT) / 0.6);
    const r = Phaser.Math.DegToRad(sal), kok = { x: x1, y: y0 - 470 }; S.ip.setVisible(q > H).setPosition(kok.x, kok.y).setAngle(0);
    S.halkalar.forEach((g, i) => { const u = sinirla((q - D[i]) / 0.38, 0, 1), boy = 150 + i * 78, bx = kok.x - Math.sin(r) * boy, by = kok.y + Math.cos(r) * boy; g.setVisible(q > D[i]).setPosition(bx, by - (1 - u * u) * 420).setAngle((1 - u) * 260 + sal * 1.4 + Math.sin(q * 6 + i) * 3 * Math.exp(-(q - D[i]) * 1.5)); if (gecti(D[i] + 0.38)) { calar.cal('halka', 1 + i * 0.12); p.at('yildiz', bx + 20, by - 30, { omur: 0.4, olcek: 0.6, don: 300, derinlik: 9 }); } });
    if (gecti(AT)) { calar.cal('zipla'); } if (gecti(AT + 0.35)) { calar.cal('halka', 0.8); calar.cal('bitis'); p.konfeti(m.x + yon * 60, y0 - 90, 18, 1.2); }
    let M: { x: number; y: number; vy: number } | undefined; if (q > AT) { const v = sinirla((q - AT) / 0.35, 0, 1), ucx = kok.x - Math.sin(r) * 372, ucy = kok.y + Math.cos(r) * 372 + 62; M = { x: ara(m.x, ucx, v), y: ara(m.y, ucy, v) - 46 * Math.sin(Math.PI * v) - 34 * yum((q - AT - 0.6) / 1.2), vy: v < 1 ? -200 : 0 }; }
    this.bak = q < 0.9 ? [0.6, 0.2] : q < AL ? [0.75, 0.75] : q < KAT ? [0.7, -0.1] : q < KOY + 0.2 ? [0.3, 0.8] : [0.6, -0.8];
    const gen = yum((q - H + 0.5) / 0.8), orta = m.x + yon * ara(20, 60, gen); return { kam: { x: orta, gorus: ara(290, 430, gen), ky: y0 - ara(0.76 * 290, 0.8 * 430, gen) }, perde: PERDE, an: q > 0.9 && q < 1.9 ? 1 : q > D1 - 0.35 && q < D2 + 0.25 ? 2.5 : q > AT + 0.3 ? 6 : 5, m: M };
  }
}
