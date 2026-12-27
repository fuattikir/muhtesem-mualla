import * as Phaser from 'phaser';
import { defter } from '../kayit';
import { numarayaGec } from '../gecis';
import { oynanir } from '../oyun/bolumler';
import { ASILI, DUR_ACIK, KAP } from '../cizim/pozlar';
import type { Kumanda } from './girdi';
import { ElKukla, Kukla } from './kukla';
import { Baski, Iris } from './sus';
import { Arka, calar, el, GORUS, kur, Parcaciklar, PX, RENK } from './ortak';

const SAHNE_Y = 262, MASA_Y = SAHNE_Y - 86;
const TUTUS = 84; // elin parmak ucu ile Mualla'nın ayağı arasındaki uzaklık: kulaklar avcun içinde kalır
const TABELA = { yukari: -330, asagi: -118 }; // iplerin bağlandığı nokta; tabela bunun 210 altında asılıdır

/** Üç gece: iki kez kulağından çekilir, üçüncüsünde şapkayı kapıp kaçar. */
export class Acilis extends Phaser.Scene {
  private en = 700;
  private arka!: Arka;
  private p!: Parcaciklar;
  private grup!: Phaser.GameObjects.Container;
  private kukla!: Kukla;
  /** Kuklanın sahnedeki yeri; geçişler bunu oynatır. */
  private mualla = { x: 0, y: 0, ex: 1, ey: 1, aci: 0, yon: 1, vy: 0, var: false, durum: 'asili' as 'asili' | 'kap' | 'dur' };
  private sapkaBasta = false;
  private eldiven!: ElKukla;
  private kapa = 0;
  private yokla = false;
  private sapka!: Phaser.GameObjects.Image;
  private isik!: Phaser.GameObjects.Image;
  private perde!: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private yazi!: Phaser.GameObjects.Text;
  private tabela!: Phaser.GameObjects.Container;
  private baski!: Baski;
  private iris!: Iris;
  private irisK = 1;
  /** Girişte başlığın yanında asılı duran kâğıt süsler: [ekran genişliğine oran, ip boyu, resim, büyüklük] */
  private suslar: { g: Phaser.GameObjects.Container; oran: number; faz: number }[] = [];
  private susY = 0;
  private zemin: Phaser.GameObjects.Image[] = [];
  private acik = 0;
  private kulak = 0;
  private asili = false;
  private bekliyor = false;
  private bitti = false;
  private t = 0;

  constructor() { super('Acilis'); }

  create() {
    this.acik = 0; this.kulak = 0; this.asili = this.bekliyor = this.bitti = false; this.t = 0; this.zemin = [];
    this.arka = new Arka(this); this.p = new Parcaciklar(this);
    const im = (x: number, y: number, k: string, ox: number, oy: number) => this.add.image(x, y, 'dekor', k).setOrigin(ox, oy).setScale(PX);
    for (let i = 0; i < 10; i++) this.zemin.push(im(0, SAHNE_Y, 'zemin', 0, 0).setDepth(0));
    this.isik = im(0, -10, 'isik', 0.5, 0).setDisplaySize(260, 280).setDepth(1).setAlpha(0.9);
    this.kukla = new Kukla(this, 'kuklaAcilis', 2); this.mualla = { x: 0, y: SAHNE_Y - 4, ex: 1, ey: 1, aci: 0, yon: 1, vy: 0, var: false, durum: 'asili' }; this.sapkaBasta = this.yokla = false; this.kapa = 0;
    const masa = im(0, SAHNE_Y + 5, 'masa', 0.5, 1).setScale(PX * 0.72).setDepth(4);
    this.sapka = im(0, MASA_Y + 2, 'sapkaTers', 0.5, 0.86).setDepth(5);
    this.eldiven = new ElKukla(this, 'elAcilis').setPosition(0, -60).setDepth(6);
    this.grup = this.add.container(0, 0); // yalnızca ortalamak için konum tutar
    this.data.set('ortalanan', [this.isik, this.mualla, masa, this.sapka, this.eldiven]);
    this.perde = [this.add.image(0, 0, 'perde').setOrigin(1, 0).setDepth(20), this.add.image(0, 0, 'perde').setOrigin(1, 0).setFlipX(true).setDepth(20)];
    this.yazi = this.add.text(0, 214, '', { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: '32px', color: '#151D38', resolution: 3 }).setOrigin(0.5);
    const ip = (x: number) => this.add.rectangle(x, 190, 1.8, 420, RENK.ip).setOrigin(0.5, 1);
    this.tabela = this.add.container(0, TABELA.yukari, [ip(-72), ip(72), this.add.image(0, 210, 'dekor', 'tabela').setScale(PX), this.yazi]).setDepth(21);
    this.susY = 0; this.suslar = ([[0.352, 44, 'yildizB', 0.9], [0.4, 118, 'yildizK', 1], [0.915, 40, 'para', 0.9], [0.962, 92, 'hilal', 0.9]] as const).map(([oran, boy, ad, k], i) => ({ oran, faz: i * 1.9, g: this.add.container(0, -8, [this.add.rectangle(0, 0, 1.2, boy + 8, RENK.ip).setOrigin(0.5, 0), this.add.image(0, boy, 'dekor', ad).setOrigin(0.5, 0.04).setScale(PX * k)]).setDepth(20.5) }));
    const cekil = () => void this.git(this, 0.75, { susY: -340 }, 'Back.easeIn'); this.game.events.on('cekil', cekil); this.events.once('shutdown', () => this.game.events.off('cekil', cekil));
    this.baski = new Baski(this); this.iris = new Iris(this); this.irisK = 1;
    this.yerles();
    this.scale.on('resize', this.yerles, this);
    const gec = el('gec'), atla = () => this.bitir();
    gec.addEventListener('click', atla);
    this.events.once('shutdown', () => { this.scale.off('resize', this.yerles, this); gec.removeEventListener('click', atla); gec.hidden = true; });
    const basla = () => { gec.hidden = !defter.veri.acilis; void this.oyna(); }, devam = () => this.bitir(true);
    this.game.events.once('basla', basla); this.game.events.once('devam', devam);
    this.events.once('shutdown', () => { this.game.events.off('basla', basla); this.game.events.off('devam', devam); });
  }

  private yerles() {
    this.en = kur(this); const o = this.en / 2; this.arka.yerlestir(this.en); this.arka.kaydir(0, 0);
    const kayma = o - this.grup.x; this.grup.x = o;
    for (const g of this.data.get('ortalanan') as { x: number }[]) g.x += kayma;
    this.tabela.x = o; this.zemin.forEach((z, i) => z.setX(i * 127.5 - 40));
  }

  update(_z: number, ms: number) {
    this.suslar.forEach((q) => q.g.setPosition(this.en * q.oran, -8 + this.susY).setAngle(Math.sin(performance.now() / 1300 + q.faz) * 2.6).setVisible(this.susY > -330));
    this.baski.ciz(this.en, 1, this.t); this.iris.ciz(this.irisK, this.en / 2, MASA_Y - 12, 0, 0, this.en, GORUS);
    if (this.registry.get('durakladi')) { this.tweens.pauseAll(); this.time.paused = true; return; }
    this.tweens.resumeAll(); this.time.paused = false;
    const dt = Math.min(ms, 50) / 1000; this.t += dt; this.p.ilerle(dt);
    const yari = this.en / 2, w = yari + 26, kay = this.acik * (yari - 34);
    this.perde[0].setDisplaySize(w, GORUS).setX(w - 14 - kay); this.perde[1].setDisplaySize(w, GORUS).setOrigin(0, 0).setX(this.en - w + 14 + kay);
    if (this.asili) {
      const g = (this.registry.get('kumanda') as Kumanda).oku();
      if (g.sol || g.sag || g.zipla) this.kulak = Math.min(1, this.kulak + dt * 5); else this.kulak = Math.max(0, this.kulak - dt * 2);
      this.mualla.aci = Math.sin(this.t * (3 + 17 * this.kulak)) * (3 + 9 * this.kulak) * ((g.sag ? 1 : 0) - (g.sol ? 1 : 0) || 1);
    }
    const m = this.mualla; this.kukla.resim.setVisible(m.var);
    this.kukla.guncelle(dt, m.durum, m.durum === 'asili' ? (t) => ASILI(t, false, this.kulak) : m.durum === 'kap' ? (t) => KAP(m.vy, t) : DUR_ACIK, { gecis: 0.12, yon: m.yon, bak: m.durum === 'dur' ? [(this.eldiven.x - m.x) / 110, (this.eldiven.y - m.y + 40) / 110] : undefined, cokebilir: m.durum === 'dur' });
    this.kukla.yerlestir(m.x, m.y, m.ex, m.ey, m.aci);
    if (this.sapkaBasta) { const h = this.kukla.sapka; this.sapka.setPosition(m.x + h.x * m.yon, m.y + h.y).setAngle(h.r * m.yon); }
    this.eldiven.guncelle(dt, this.yokla ? (i) => 0.5 + 0.5 * Math.sin(this.t * 13 - i * 1.15) : this.bekliyor ? (i) => 0.15 + 0.3 * Math.sin(this.t * 9 - i * 1.2) : this.kapa);
    if (this.bekliyor && (this.registry.get('kumanda') as Kumanda).oku().sapka) { this.bekliyor = false; void this.kac(); }
  }

  private bekle(sn: number) { return new Promise<void>((r) => this.time.delayedCall(sn * 1000, r)); }
  private git(hedef: object, sn: number, ne: object, ease = 'Sine.easeInOut') { return new Promise<void>((r) => this.tweens.add({ targets: hedef, duration: sn * 1000, ease, ...ne, onComplete: () => r() })); }

  private async oyna() {
    calar.muzik('acilis');
    const k = this.registry.get('kumanda') as Kumanda;
    for (const [i, gece] of ['1998. gece', '1999. gece', '2000. gece'].entries()) {
      // Gece tabelası iplerle iner, hafifçe sallanır, perde açılırken yukarı çekilir.
      this.yazi.setText(gece); this.tabela.setY(TABELA.yukari).setAngle(-2.2); calar.cal('sahne', 1.25, 0.6);
      void this.git(this.tabela, 1.5, { angle: 0 }, 'Elastic.easeOut');
      await this.git(this.tabela, i ? 0.4 : 0.55, { y: TABELA.asagi }, 'Back.easeOut'); await this.bekle(i ? 0.4 : 0.85);
      calar.cal('sahne'); void this.git(this.tabela, 0.65, { y: TABELA.yukari }, 'Cubic.easeIn');
      await this.git(this, i ? 0.55 : 0.8, { acik: 1 }, 'Cubic.easeInOut');
      if (i === 0 && !this.bitti) k.goster({ hareket: true, sapka: false });
      if (i === 2) { await this.git(this.eldiven, 0.6, { y: MASA_Y - 52 }, 'Cubic.easeOut'); if (this.bitti) return; this.bekliyor = true; k.oku(); k.goster({ hareket: false, sapka: true, vurgu: true, yazi: 'şapkayı kap' }); void this.titre(); return; }
      await this.gosteri(i ? 0.5 : 0.9);
      await this.git(this, 0.5, { acik: 0 }, 'Cubic.easeInOut');
      if (this.bitti) return;
    }
  }

  /** Eldiven uzanır, Mualla'yı kulağından çıkarır, geri koyar, şapkayı bir kez daha yoklar. */
  private async gosteri(h: number) {
    const e = this.eldiven, m = this.mualla;
    await this.git(e, 0.55 * h, { y: MASA_Y - 24 }, 'Cubic.easeIn'); calar.cal('elIndi', 1, 0.7); this.kapa = 1;
    m.y = MASA_Y + 60; m.var = true; m.durum = 'asili'; this.asili = true;
    await this.bekle(0.12);
    await Promise.all([this.git(e, 0.6 * h, { y: MASA_Y - 24 - TUTUS }, 'Back.easeOut'), this.git(m, 0.6 * h, { y: MASA_Y - 24 }, 'Back.easeOut')]);
    calar.cal('alkis', h > 0.6 ? 1 : 0.92, h > 0.6 ? 1 : 0.8); await this.bekle(1.4 * h);
    await Promise.all([this.git(e, 0.45 * h, { y: MASA_Y - 24 }, 'Sine.easeIn'), this.git(m, 0.45 * h, { y: MASA_Y + 60 }, 'Sine.easeIn')]);
    this.asili = false; m.aci = 0; m.var = false; this.yokla = true;
    calar.cal('elBuldu', 1, 0.8);
    for (let j = 0; j < 2; j++) { await this.git(e, 0.17, { x: this.en / 2 - 9, angle: 3 }); await this.git(e, 0.17, { x: this.en / 2 + 9, angle: -3 }); }
    await this.git(e, 0.1, { x: this.en / 2, angle: 0 }); this.yokla = false; this.kapa = 0;
    await this.git(e, 0.4 * h, { y: -60 }, 'Sine.easeIn');
  }

  private async titre() { while (this.bekliyor) { await this.git(this.eldiven, 0.32, { y: MASA_Y - 44, angle: 1.6 }); await this.git(this.eldiven, 0.32, { y: MASA_Y - 54, angle: -1.6 }); } }

  /** Yay çizerek zıplatır. */
  private zipla(g: { x: number; y: number; vy?: number }, x: number, y: number, yuk: number, sn: number) {
    const x0 = g.x, y0 = g.y, o = { k: 0 };
    return this.git(o, sn, { k: 1, onUpdate: () => { const e = g.y; g.x = x0 + (x - x0) * o.k; g.y = y0 + (y - y0) * o.k - 4 * yuk * o.k * (1 - o.k); if (g.vy !== undefined) g.vy = (g.y - e) * 60; } }, 'Linear');
  }

  /** Mualla şapkadan kendi çıkar, şapkayı kapar, Eldiven'e bakar ve içine dalar. Şapka da kendi içine girer. */
  private async kac() {
    const m = this.mualla, sp = this.sapka, e = this.eldiven, o = this.en / 2, yan = o + 48;
    (this.registry.get('kumanda') as Kumanda).goster({ hareket: false, sapka: false });
    calar.muzik(null);
    // 1. Şapkadan fırlar, masanın kenarına konar. Eldiven irkilip geri çekilir.
    calar.cal('cik'); this.p.duman(o, MASA_Y - 34, 8, 0.7); this.p.konfeti(o, MASA_Y - 34, 12, 1.1);
    void this.git(e, 0.3, { x: o - 74, y: MASA_Y - 92, angle: -12 }, 'Back.easeOut'); calar.cal('irkildi');
    Object.assign(m, { x: o, y: MASA_Y - 20, ex: 0.7, ey: 1.3, aci: 0, var: true, durum: 'kap', vy: -300 }); this.kukla.resim.setDepth(8); this.kukla.sars(300);
    void this.git(m, 0.35, { ex: 1, ey: 1 }, 'Back.easeOut');
    await this.zipla(m, yan, MASA_Y + 1, 46, 0.55); calar.cal('indi');
    m.durum = 'dur'; m.yon = -1; this.kukla.inis(420);
    await this.bekle(0.4); if (this.bitti) return;
    // 2. Şapkayı masadan kapıp başına takar.
    calar.cal('at'); const bas = this.kukla.sapka;
    sp.setDepth(9); void this.git(sp, 0.36, { angle: 180, scaleX: PX * 0.6, scaleY: PX * 0.6 }, 'Sine.easeInOut');
    await this.zipla(sp, m.x - bas.x, m.y + bas.y - 11, 26, 0.36); sp.setFrame('sapka').setOrigin(0.5, 0.82).setScale(PX * 0.54).setFlipX(true); this.sapkaBasta = true; this.kukla.inis(160); calar.cal('sapkaKondu');
    await this.bekle(0.65); if (this.bitti) return;
    // 3. Eldiven atılır. Mualla şapkayı masaya atar ve içine dalar.
    calar.cal('golge', 1, 0.45); void this.git(e, 0.5, { y: MASA_Y - 122, angle: -4 }, 'Sine.easeInOut');
    this.sapkaBasta = false; sp.setOrigin(0.5, 0.5).setY(sp.y - 10); void this.git(sp, 0.44, { scaleX: PX, scaleY: PX, angle: 180 }, 'Sine.easeInOut'); await this.zipla(sp, o, MASA_Y - 16, 36, 0.44); sp.setFrame('sapkaTers').setOrigin(0.5, 0.86).setAngle(0).setY(MASA_Y + 2); calar.cal('sapkaKondu');
    m.durum = 'kap'; calar.cal('zipla');
    void this.git(m, 0.2, { delay: 330, ex: 0.15, ey: 0.4 }, 'Sine.easeIn'); await this.zipla(m, o, MASA_Y - 26, 52, 0.52); m.var = false;
    calar.cal('cik', 0.8); this.p.duman(o, MASA_Y - 34, 6, 0.55);
    // 4. Şapka kendi içine girer, geriye yuvarlak bir ışık kalır. Eldiven boşu yakalar.
    sp.setOrigin(0.5, 0.5).setY(MASA_Y - 14); void this.git(e, 0.55, { x: o, y: MASA_Y - 58, angle: 0 }, 'Sine.easeInOut');
    await this.git(sp, 0.5, { scaleX: 0, scaleY: 0, angle: 540 }, 'Back.easeIn'); calar.cal('at', 1.3); this.p.konfeti(o, MASA_Y - 14, 9);
    const delik = this.add.ellipse(o, MASA_Y + 2, 46, 9, RENK.safran).setStrokeStyle(2, RENK.koyu).setDepth(5).setScale(0); void this.git(delik, 0.3, { scale: 1 }, 'Back.easeOut');
    this.kapa = -0.25; await this.git(e, 0.22, { y: MASA_Y - 1 }, 'Cubic.easeIn'); calar.cal('elIndi'); this.kapa = 1;
    for (let j = 0; j < 2; j++) { await this.git(e, 0.13, { y: MASA_Y - 9 }); await this.git(e, 0.13, { y: MASA_Y - 1 }); }
    calar.cal('elBuldu', 1, 0.7); await this.bekle(0.35); this.bitir();
  }

  private bitir(devam = false) {
    if (this.bitti) return; this.bitti = true; this.bekliyor = this.asili = false; if (!devam) defter.acilisGoruldu();
    el('gec').hidden = true; calar.muzik(null);
    // Sahne masadaki deliğin üstüne kapanır.
    void this.git(this, 0.5, { irisK: 0 }, 'Cubic.easeIn').then(() => numarayaGec(this.game, devam && oynanir(defter.veri.ilerleme.bolum) ? defter.veri.ilerleme.bolum : 1, { devam }));
  }
}
