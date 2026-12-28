import * as Phaser from 'phaser';
import { Parcaciklar, PX, RENK, sinirla } from './ortak';
import type { Tema } from './tema';


/** Taş baskı dokusu ve kenarlara doğru koyulaşan sahne ışığı. Bütün resmin üstünde durur. */
export class Baski {
  private kararti: Phaser.GameObjects.Image;
  private doku: Phaser.GameObjects.TileSprite;
  constructor(s: Phaser.Scene) {
    this.doku = s.add.tileSprite(0, 0, 10, 10, 'doku').setOrigin(0, 0).setScrollFactor(0).setDepth(26).setTileScale(0.5).setAlpha(0.12);
    this.kararti = s.add.image(0, 0, 'kararti').setOrigin(0, 0).setScrollFactor(0).setDepth(25);
  }
  ciz(sabitEn: number, oran: number, t: number) {
    this.doku.setScale(oran).setSize(sabitEn + 2, 332).setTilePosition(Math.floor(t * 8) % 2 ? 37 : 0, Math.floor(t * 8) % 3 ? 61 : 0);
    this.kararti.setDisplaySize(sabitEn * oran + 2, 332 * oran);
  }
}

/** Bölümün sanat katmanları. Oyunun kurallarına dokunmaz, yalnızca çizer. */
export class Suslar {
  private gece: Phaser.GameObjects.Image;
  private kacis: Phaser.GameObjects.Image;
  private gok?: Phaser.GameObjects.Image;
  /** Verilirse gökyüzü bu renge boyanır (gri çizilmiş gökler için). */ gokRengi?: number;
  private denizDibi?: Phaser.GameObjects.Rectangle;
  private asili: { g: Phaser.GameObjects.Image; ip: Phaser.GameObjects.Rectangle; x: number; boy: number; k: number; hiz: number; faz: number }[] = [];
  private on: { g: Phaser.GameObjects.Image; x: number; ust: number }[] = [];
  private dalgalar: Phaser.GameObjects.TileSprite[];
  private ay: Phaser.GameObjects.Image;
  private ayIp: Phaser.GameObjects.Rectangle[];
  private baski: Baski;
  private tozlar: { g: Phaser.GameObjects.Image; hx: number; hw: number; x: number; y: number; h: number; faz: number }[] = [];
  private mumlar: { x: number; y: number }[] = [];
  private geceP = 0;
  private kacisP = 0;
  private duman = 0;

  constructor(s: Phaser.Scene, private p: Parcaciklar, havuzlar: { x: number; en: number }[], private tema: Tema) {
    const im = (k: string, d: number) => s.add.image(0, 0, 'dekor', k).setScale(PX).setDepth(d);
    if (tema.gok) this.gok = s.add.image(0, 0, tema.gok).setOrigin(0.5, 0).setScrollFactor(0).setDepth(-29.9);
    if (tema.deniz.dip) this.denizDibi = s.add.rectangle(0, 0, 10, 10, tema.deniz.dip).setOrigin(0, 0).setScrollFactor(0).setDepth(-27.4);
    this.gece = s.add.image(0, 0, 'gokGece').setOrigin(0.5, 0).setScrollFactor(0).setDepth(-29.8);
    this.kacis = s.add.image(0, 0, 'gokKacis').setOrigin(0.5, 0).setScrollFactor(0).setDepth(-29.7);
    this.ayIp = [-1, 1].map(() => s.add.rectangle(0, 0, 1.1, 300, 0x8e6a24).setOrigin(0.5, 1).setDepth(-29.5));
    this.ay = im(tema.ayResim ?? 'ay', -29.4);
    this.dalgalar = [[tema.deniz.doku[0], -27.6], [tema.deniz.doku[1], -27.5]].map(([k, d]) => s.add.tileSprite(0, 0, 10, 120, k as string).setOrigin(0, 0).setScrollFactor(0).setDepth(d as number).setTileScale(0.5));
    tema.asili.forEach(([x, ad, boy, olcek, kat], i) => {
      const ip = s.add.rectangle(0, 0, 1, 10, tema.ip, 0.5).setOrigin(0.5, 0).setDepth(kat ? -20 : -22), g = im(ad, kat ? -19.9 : -21.9).setOrigin(0.5, ad === 'bulut3' ? 0.26 : 0.04).setScale(PX * olcek);
      if (!kat) g.setTint(tema.uzak); else if (tema.orta) g.setTint(tema.orta);
      this.asili.push({ g, ip, x, boy, k: kat ? 0.62 : 0.44, hiz: 0.7 + (i % 5) * 0.13, faz: i * 1.7 });
    });
    for (const [x, y, ad, olcek, ters] of tema.yerde) {
      im(ad, 0.6).setOrigin(0.5, 1).setPosition(x, y + 2).setScale(PX * olcek * 0.82).setFlipX(ters).setTint(tema.yakin);
      if (ad === 'samdan') for (const [dx, dy] of [[-26, 104], [0, 110], [26, 104]]) this.mumlar.push({ x: x + dx * olcek * 0.82, y: y + 2 - dy * olcek * 0.82 });
      s.add.image(x, y + 1, 'dekor', 'yerGolge').setScale(PX * 1.5, PX).setDepth(0.5).setAlpha(0.7);
    }
    for (const x of tema.on) this.on.push({ g: im('puskul', 10.9).setOrigin(0.5, 0).setAlpha(0.94), x, ust: -14 });
    for (const h of havuzlar) for (let i = 0; i < 16; i++) this.tozlar.push({ g: im('toz', -3).setScale(PX * (0.45 + Math.random() * 0.7)), hx: h.x + h.en / 2, hw: h.en * 0.42, x: Math.random() * 2 - 1, y: Math.random(), h: 0.02 + Math.random() * 0.035, faz: Math.random() * 9 });
    this.baski = new Baski(s);
  }

  /** Gece bölgelerinde Mualla'nın ne kadar gölgede kalacağı. */
  get golge() { return this.geceP * 0.9 + this.kacisP * 0.35; }

  /** sabitEn: 330 birimlik görüşteki genişlik; oran: kameranın o anki uzaklığı. */
  ciz(o: { dt: number; t: number; kx: number; ky: number; en: number; gorus: number; sabitEn: number; oran: number; mx: number; kaciyor: boolean; /** Kulede: yüksekliğe göre gece payı. */ gece?: number; sehir: Phaser.GameObjects.TileSprite; tepe: Phaser.GameObjects.TileSprite }) {
    const { dt, t, kx, ky, en, gorus, sabitEn, oran, mx } = o, orta = kx + en / 2;
    const { duygu, deniz: { merkez } } = this.tema, i = Math.max(0, duygu.findIndex((q, n) => mx < (duygu[n + 1]?.[0] ?? 1e9))), hedefGece = o.kaciyor ? 0 : o.gece ?? duygu[i][1];
    this.geceP += (hedefGece - this.geceP) * (1 - Math.exp(-dt * 0.9)); this.kacisP += ((o.kaciyor ? 1 : 0) - this.kacisP) * (1 - Math.exp(-dt * (o.kaciyor ? 2.6 : 1.2)));
    if (this.gokRengi !== undefined) this.gok?.setTint(this.gokRengi);
    const pay = this.gokRengi === undefined ? 0 : 12; // sarsıntıda üst kenar açılmasın
    this.gok?.setPosition((sabitEn / 2) * oran, -pay * oran).setDisplaySize(Math.max(sabitEn, 900) * oran, (330 + pay) * oran);
    for (const [g, a] of [[this.gece, this.geceP], [this.kacis, this.kacisP]] as const) g.setPosition((sabitEn / 2) * oran, 0).setDisplaySize(Math.max(sabitEn, 900) * oran, 330 * oran).setAlpha(a).setVisible(a > 0.01);
    const renk = (g: number, k: number) => { const a = Phaser.Display.Color.ValueToColor(g), b = Phaser.Display.Color.ValueToColor(k), c = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, 100, Math.round(this.kacisP * 100)); return Phaser.Display.Color.GetColor(c.r, c.g, c.b); };
    o.sehir.setTint(renk(this.tema.sehir, 0xff7a9a)).setAlpha(this.tema.sehirAlfa); o.tepe.setTint(renk(0xffffff, 0xff6f92));

    // Birinci bölümde ay ve deniz yalnızca molada öne çıkar; ikincide mendil denizi hep oradadır.
    const ayX = this.tema.ay ?? 0, ayGor = !this.tema.ay ? 0 : merkez === undefined ? sinirla(1.6 - Math.abs(orta - ayX) / 900, 0, 1) : 1, deniz = merkez === undefined ? 1 : sinirla(1 - Math.abs(orta - merkez) / 1250, 0, 1), d2 = deniz * deniz * (3 - 2 * deniz);
    const ax = (sabitEn / 2 + (ayX - orta) * 0.1) * oran + kx, ay = ky + (104 + (this.tema.ayResim ? (1 - ayGor * ayGor * (3 - 2 * ayGor)) * (orta < ayX ? 190 : -230) : // güneş doğar ve yükselir, batmaz
      (1 - d2) * -210) + Math.sin(t * 0.55) * 2.5) * oran;
    if (this.tema.kule || this.tema.ufuksuz) { o.tepe.setVisible(false); o.sehir.setVisible(false); }
    o.tepe.setAlpha(1 - d2); // molada ipek tepeler yerini denize bırakır
    this.ay.setPosition(ax, ay).setScale(PX * 0.82 * oran).setAngle(Math.sin(t * 0.55) * 1.6).setVisible(!!ayX && d2 > 0.01);
    this.ayIp.forEach((r, n) => r.setPosition(ax + (n ? 1 : -1) * 34 * oran, ay - 44 * oran).setScale(oran).setVisible(!!ayX && !this.tema.ayResim && d2 > 0.01));
    this.dalgalar.forEach((g, n) => g.setVisible(d2 > 0.01).setScale(oran).setSize(sabitEn + 60, 120).setPosition(-30 * oran + Math.sin(t * (n ? 0.9 : 0.7) + n * 2) * 9 * oran, (n ? 208 : 186) * oran + (1 - d2) * 130 * oran + Math.sin(t * (n ? 1.5 : 1.2) + n) * 3 * oran - (ky - 180) * 0.12 * oran)
      .setTilePosition(kx * (n ? 0.42 : 0.3) * 2 + t * (n ? 14 : -9), 1)); // 1: alt sıra üst kenara sızıp ince çizgi çekmesin

    const on = this.dalgalar[1]; this.denizDibi?.setPosition(0, on.y + 118 * oran).setDisplaySize(sabitEn * oran + 2, 330 * oran);
    for (const a of this.asili) {
      const x = orta + (a.x - orta) * a.k, gorunur = x > kx - 90 && x < kx + en + 90; a.g.setVisible(gorunur); a.ip.setVisible(gorunur); if (!gorunur) continue;
      const aci = Math.sin(t * a.hiz + a.faz) * 3.4 + sinirla((o.kaciyor ? 5 : 0) * Math.sin(t * 5 + a.faz), -5, 5), r = Phaser.Math.DegToRad(aci), ust = ky - 6 + (150 - ky) * 0.03, boy = a.boy * (gorus / 380);
      a.ip.setPosition(x, ust).setSize(1, boy).setDisplaySize(1, boy + 1).setAngle(aci); a.g.setPosition(x - Math.sin(r) * boy, ust + Math.cos(r) * boy).setAngle(aci * 1.5);
    }
    for (const a of this.on) { const x = orta + (a.x - orta) * 1.32, v = x > kx - 90 && x < kx + en + 90; a.g.setVisible(v); if (v) a.g.setPosition(x, ky + a.ust * (gorus / 380)).setScale(PX * (gorus / 380)).setAngle(Math.sin(t * 0.8 + a.x) * 1.4); }
    for (const z of this.tozlar) { z.y -= z.h * dt; if (z.y < 0) z.y = 1; const v = Math.abs(z.hx - orta) < en; z.g.setVisible(v); if (v) z.g.setPosition(z.hx + (z.x * z.hw + Math.sin(t * 0.6 + z.faz) * 9) * (0.6 + 0.4 * z.y), ky + (440 - ky) * z.y).setAlpha(0.28 + 0.5 * Math.abs(Math.sin(t * 0.9 + z.faz)) * Math.sin(z.y * Math.PI)); }
    if (this.mumlar.length && (this.duman -= dt) < 0) { this.duman = 0.16; const m = this.mumlar[Math.floor(Math.random() * this.mumlar.length)]; if (Math.abs(m.x - orta) < en / 2) this.p.at('toz', m.x, m.y - 6, { vy: -22, vx: Math.random() * 8 - 4, omur: 0.7, olcek: 0.6, derinlik: 0.7 }); }

    this.baski.ciz(sabitEn, oran, t);
  }
}

/** 1930'lar filmlerindeki daralan yuvarlak. k: 0 kapalı, 1 tam açık. */
export class Iris {
  private delik: Phaser.GameObjects.Image;
  private kenar: Phaser.GameObjects.Rectangle[];
  constructor(s: Phaser.Scene) {
    this.delik = s.add.image(0, 0, 'dekor', 'iris').setDepth(28);
    this.kenar = [0, 1, 2, 3].map(() => s.add.rectangle(0, 0, 10, 10, RENK.koyu).setOrigin(0, 0).setDepth(28));
  }
  /** x, y: dünyadaki merkez; kx, ky, en, boy: görünen alan. */
  ciz(k: number, x: number, y: number, kx: number, ky: number, en: number, boy: number) {
    const acik = k >= 0.995; this.delik.setVisible(!acik); this.kenar.forEach((r) => r.setVisible(!acik)); if (acik) return;
    x = sinirla(x, kx + 40, kx + en - 40); y = sinirla(y, ky + 40, ky + boy - 30);
    const enUzak = Math.hypot(Math.max(x - kx, kx + en - x), Math.max(y - ky, ky + boy - y)) + 10, r = Math.max(0.5, k * enUzak), y2 = (r * 64) / 63;
    this.delik.setPosition(x, y).setDisplaySize(y2 * 2, y2 * 2);
    const sol = x - y2, sag = x + y2, ust = y - y2, alt = y + y2, p = 6;
    const koy = (n: number, a: number, b: number, w: number, h: number) => this.kenar[n].setPosition(a, b).setDisplaySize(Math.max(0.01, w), Math.max(0.01, h));
    koy(0, kx - p, ky - p, sol - kx + p + 0.6, boy + 2 * p); koy(1, sag - 0.6, ky - p, kx + en - sag + p + 0.6, boy + 2 * p); koy(2, sol, ky - p, sag - sol, ust - ky + p + 0.6); koy(3, sol, alt - 0.6, sag - sol, ky + boy - alt + p + 0.6);
  }
}
