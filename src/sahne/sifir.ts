import * as Phaser from 'phaser';
import type { Poz } from '../cizim/mualla';
import { eleGore, elYeri, KARE, sapkaYeri } from '../cizim/mualla';
import { ASILI, CIK, DOKUN, DUR, DUR_ACIK, HAVA, KORKU, KOS, REV, REV_DON, REV_SAPKA, REVERANS, SEVIN, SINSI, YUZ } from '../cizim/pozlar';
import { defter } from '../kayit';
import type { Kumanda } from './girdi';
import { Kukla } from './kukla';
import { calar, kur, Parcaciklar, PX, sinirla } from './ortak';
import { Kunye } from './vurgu';
import { ara, yum } from './yoldas';

/**
 * Sıfırıncı gece. Bütün harfleri bulan Mualla'nın adı tamamlanır, hatırlar: eski bir sessiz film döner.
 * Yağmurda bir sokak tavşanı tiyatroya girer, her gece kulisten sihirbazı izler. Bir gece sihirbaz şapkasına atlar, çıkmaz.
 * Tavşan onu bulmak için arkasından atlar; tam o sırada Eldiven uzanıp onu çeker. Birinci gece budur.
 */
const { sin, cos, PI, abs, max, min } = Math;
/** Planların başladığı anlar (saniye). K: ara yazı. */
const Z = { ad: 0, sayac: 5.4, k1: 9, sokak: 12.2, k2: 22.4, kulis: 26.4, k3: 39, kayip: 41.8, k4: 52, bos: 54.4, k5: 63.8, kenar: 66.6, cekis: 70.4, k6: 78, yanis: 81.6, kavus: 83.9, renk: 96.9, jenerik: 110.4, son: 124 };
/** Filmin oyuncuyu beklediği anlar: kol basılı tutularak çevrilir, atlayış tek dokunuştur. */
const DUR0: { an: number; yazi: string; tut: number }[] = [{ an: Z.sayac + 0.5, yazi: 'basılı tut: çevir', tut: 1.3 }, { an: Z.kenar + 0.9, yazi: 'içine atla', tut: 0 }];
const YAZI: [number, number, string][] = [
  [Z.k1, Z.sokak, 'Yağmurlu bir geceydi.\nKapı aralıktı, içerisi sıcaktı.'], [Z.k2, Z.kulis, 'Ondan sonra her gece\nperdenin ardındaydım.\nBütün numaralarını ezberledim.'], [Z.k3, Z.kayip, 'Bir gece en büyük numarasını yaptı.'],
  [Z.k4, Z.bos, 'Bekledik. Çıkmadı.'], [Z.k5, Z.kenar, 'Girer, bulur, çıkarırım dedim.'], [Z.k6, Z.kavus, 'İki bin gece sonra\nneden girdiğimi çoktan unutmuştum.'],
];
/** Kapanış yazıları: iş ve kim. */
const JENERIK: [string, string][] = [['Şapkalara göz koyan', 'Paşa'], ['Kartlar ve merdiven', 'Karo Kızı'], ['Dikiş, düzen', 'Eldiven'], ['Kara ve deniz yolları', 'Tramvay, Vapur'], ['Seyirci', 'Sen']];
/** Kavuşmanın anları: el bulunur, asılınır, şapkadan çıkar, sarılırlar. */
const KV = { dal: 2.5, bul: 4.2, cek: 5.3, pat: 7.2, sar: 8.2 };
type Resim = Phaser.GameObjects.Image; type Uret = (t: number) => Poz;
const KOYU = 0x0b0a0c, KREM = 0xf8e6c4, FILM = 0xffe4bd, HARF = 'MUALLA';
/** Küçük Mualla: kaşları yukarıda, yuvarlak; henüz kimseye diklenmiyor. */
const yavru = (f: Uret, kararli = false): Uret => (t) => { const p = f(t), y = p.yuz; return { ...p, yavru: true, mendil: false, yuz: kararli || y.sasi > 0.7 ? y : { ...y, kapak: min(y.kapak, 0.08), b1: [-105, -112], b2: [-114, -107], yay: 9 } }; };
/** Büyük Mualla'nın kulak ucundan ayağına boyu. */
const BOYU = 121;
const K_S = KARE.k;
const hayran = { ...YUZ.korku, ag: 0.35, sasi: 0.35, dar: 0.4 };

export class Sifir extends Phaser.Scene {
  private q = 0; private t = 0; private tutT = 0; private bekT = 0; private no = 0; private basili = false; private dokundu = false; private hizi = 1; private bitti = false; private kolA = 0; private kolYer = 0; /** Kol beklerken 2, çevrilirken 1: önce sessizlik, sonra yalnız makinenin tıkırtısı. */ private durdu = 0;
  private en = 700; private depo = new Map<string, Resim>(); private yazi!: Phaser.GameObjects.Text; private altYazi!: Phaser.GameObjects.Text; private tabelaYazi!: Phaser.GameObjects.Text; private soz: Phaser.GameObjects.Text[] = [];
  private kartCiz!: Phaser.GameObjects.Graphics; private fircaCiz!: Phaser.GameObjects.Graphics; private cizik!: Phaser.GameObjects.Graphics; private kapak!: Phaser.GameObjects.Graphics; private karart!: Phaser.GameObjects.Rectangle; private titrek!: Phaser.GameObjects.Rectangle; private ortuk!: Phaser.GameObjects.Rectangle;
  private y!: Kukla; private m!: Kukla; private p!: Parcaciklar; private kunye!: Kunye; private once = 0; private serit: Phaser.GameObjects.TileSprite[] = []; private yagmur: [number, number, number][] = [];
  constructor() { super('Sifir'); }

  create() {
    Object.assign(this, { q: 0, t: 0, tutT: 0, bekT: 0, no: 0, basili: false, dokundu: false, hizi: 1, bitti: false, kolA: 0, once: 0, serit: [] }); this.depo.clear(); this.cameras.main.setBackgroundColor(KOYU);
    this.p = new Parcaciklar(this); this.kunye = new Kunye(this, 34); this.y = new Kukla(this, 'yavru0', 6); this.m = new Kukla(this, 'mualla0', 9); this.yagmur = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.7 + Math.random() * 0.6]);
    const yz = (b: number, r: string, z: number) => this.add.text(0, 0, '', { fontFamily: "'Jost', sans-serif", fontStyle: '700', fontSize: `${b}px`, color: r, resolution: 4, align: 'center', lineSpacing: 4 }).setOrigin(0.5).setDepth(z).setVisible(false);
    this.yazi = yz(21, '#F8E6C4', 26); this.altYazi = yz(17, '#F4B52F', 61); this.tabelaYazi = yz(24, '#3A2A20', 15.1); this.soz = ['Girdim.', 'Buldum.', 'Çıkardım.'].map((m) => yz(27, '#FFE9AE', 28).setText(m).setStroke('#151D38', 8));
    this.ortuk = this.add.rectangle(0, 0, 10, 10, 0x120b08).setDepth(12).setVisible(false); this.titrek = this.add.rectangle(0, 0, 10, 10, 0x1a0f08).setDepth(24); this.kartCiz = this.add.graphics().setDepth(25); this.fircaCiz = this.add.graphics().setDepth(7.1).setVisible(false); this.cizik = this.add.graphics().setDepth(27); this.karart = this.add.rectangle(0, 0, 10, 10, 0xffffff).setDepth(29).setVisible(false); this.kapak = this.add.graphics().setDepth(30);
    this.serit = [0, 1].map(() => this.add.tileSprite(0, 0, 40, 400, 'sifir', 'serit0').setDepth(31)); this.en = kur(this); const kum = this.registry.get('kumanda') as Kumanda; kum.goster({ hareket: false, sapka: false }); document.body.classList.add('sinema');
    const bas = (e: Event) => { if ((e.target as Element | null)?.closest?.('button, dialog')) return; this.basili = this.dokundu = true; }, birak = () => { this.basili = false; }, tus = (e: KeyboardEvent) => { if (['Escape', 'KeyP', 'Tab'].includes(e.code)) return; if (!e.repeat) this.dokundu = true; this.basili = true; }, gec = document.getElementById('gec')!, atla = () => this.bitir();
    addEventListener('pointerdown', bas); addEventListener('keydown', tus); for (const o of ['pointerup', 'pointercancel', 'blur', 'keyup']) addEventListener(o, birak); gec.hidden = !defter.veri.sifir; gec.addEventListener('click', atla);
    this.events.once('shutdown', () => { removeEventListener('pointerdown', bas); removeEventListener('keydown', tus); for (const o of ['pointerup', 'pointercancel', 'blur', 'keyup']) removeEventListener(o, birak); gec.removeEventListener('click', atla); gec.hidden = true; document.body.classList.remove('sinema'); });
    calar.muzik('sifir'); this.game.events.emit('sifirbasladi');
  }
  private bitir() { if (this.bitti) return; this.bitti = true; document.getElementById('gec')!.hidden = true; this.game.events.emit('sifirbitti'); }

  // --- Yardımcılar ---
  private im(ad: string, doku: string, kare: string | undefined, x: number, y: number, k: number, z: number, o: [number, number] = [0.5, 0.5]) {
    let r = this.depo.get(ad); if (!r) { r = this.add.image(0, 0, doku, kare); this.depo.set(ad, r); } if (r.texture.key !== doku) r.setTexture(doku, kare); else if (kare && r.frame.name !== kare) r.setFrame(kare);
    return r.setOrigin(...o).setVisible(true).setPosition(x, y).setScale(k).setDepth(z).setAngle(0).setAlpha(1).clearTint();
  }
  /** Atlas parçası: (0,0) noktası çizimdeki tutamağıdır. */
  private par(ad: string, kare: string, x: number, y: number, k: number, z: number, o: [number, number], doku = 'sifir') { return this.im(ad, doku, kare, x, y, PX * k, z, o); }
  private gecti(a: number) { return this.once < a && this.q >= a; }
  private e(a: number, b: number) { return yum(sinirla((this.q - a) / (b - a), 0, 1)); }
  private u(a: number, b: number) { return sinirla((this.q - a) / (b - a), 0, 1); }

  update(_z: number, ms: number) {
    if (this.registry.get('durakladi')) return; const dt = min(ms, 60) / 1000; this.t += dt; const D = DUR0[this.no]; let bekliyor = false; this.once = this.q;
    if (D && this.q + dt >= D.an) { // film takılır: kol çevrilene ya da dokunulana kadar aynı kare titrer
      bekliyor = true; this.q = D.an; this.bekT += dt; if (D.tut ? this.basili : this.dokundu && this.bekT > 0.25) this.tutT += D.tut ? dt : 9; else this.tutT = max(0, this.tutT - dt * 0.8);
      if (this.tutT >= D.tut + 0.01 || this.bekT > 9) { this.no++; this.tutT = this.bekT = 0; bekliyor = false; this.q = D.an + 0.001; }
    } else { this.q += dt * this.hizi; this.dokundu = false; }
    this.hizi += (1 - this.hizi) * (1 - Math.exp(-dt * 5)); const hiz = bekliyor ? (D!.tut && this.basili ? 0.6 : 0) : 1; this.kolA += dt * 330 * hiz; this.durdu = bekliyor && !!D!.tut ? (this.basili ? 1 : 2) : 0;
    for (const r of this.depo.values()) r.setVisible(false); for (const g of [...this.soz, this.yazi, this.altYazi, this.tabelaYazi, this.ortuk, this.karart, this.fircaCiz]) g.setVisible(false); this.kartCiz.clear().setDepth(25); this.cizik.clear(); this.y.resim.setVisible(false).setAlpha(1); this.m.resim.setVisible(false);
    this.en = kur(this); this.cameras.main.setScroll(-this.en / 2, -165); const q = this.q;
    if (q < Z.sayac) this.adPlani(q); else if (q < Z.k1) this.sayacPlani(bekliyor); else if (q >= Z.sokak && q < Z.k2) this.sokakPlani(q - Z.sokak, dt); else if (q >= Z.kulis && q < Z.k3) this.kulisPlani(q - Z.kulis, dt); else if (q >= Z.kayip && q < Z.k4) this.kayipPlani(q - Z.kayip, dt); else if (q >= Z.bos && q < Z.k5) this.bosPlani(q - Z.bos, dt); else if (q >= Z.kenar && q < Z.cekis) this.kenarPlani(q - Z.kenar, dt); else if (q >= Z.cekis && q < Z.k6) this.cekisPlani(q - Z.cekis, dt); else if (q >= Z.kavus && q < Z.renk) this.kavusPlani(q - Z.kavus, dt); else if (q >= Z.renk && q < Z.jenerik) this.renkPlani(q - Z.renk, dt); else if (q >= Z.jenerik) this.jenerikPlani(q - Z.jenerik, dt);
    const kart = YAZI.find(([a, b]) => q >= a && q < b); if (kart) this.kartPlani(kart);
    this.sesler(); this.filmCiz(dt, bekliyor, hiz); this.p.ilerle(dt);
    for (const k of [this.y, this.m]) if (!k.resim.visible) k.yerlestir(9999, 9999);
    const hd = bekliyor ? (D!.tut ? { x: this.kolYer, y: this.kolYer ? 22 : 104 } : { x: 34, y: 22 }) : undefined; this.kunye.goster(bekliyor && this.bekT > 0.35 ? D!.yazi : '', 'dokun', hd); this.kunye.ciz(dt, this.t, -this.en / 2, -165, this.en, 330, 1, 'dokun');
    if (q >= Z.son) this.bitir();
  }

  // --- Film ---
  /** Kadrajın eni ve boyu; sonunda film biter, renkli sahne bütün ekranı kaplar. */
  private get kadraj() { const a = this.e(Z.yanis + 0.9, Z.kavus + 0.5), w = min(500, this.en - 84); return { w: ara(w, this.en + 90, a), h: ara(284, 372, a), a }; }
  private filmCiz(dt: number, bekliyor: boolean, hiz: number) {
    const { w, h, a } = this.kadraj, W = this.en / 2 + 60, K = this.kapak.clear(), t = this.t, eski = a < 1 && this.q > Z.sayac - 0.8; if (a < 1) { K.fillStyle(KOYU, 1).fillRect(-W, -240, W - w / 2, 480).fillRect(w / 2, -240, W, 480).fillRect(-W, -240, W * 2, 240 - h / 2).fillRect(-W, h / 2, W * 2, 240); }
    const gir = this.e(Z.sayac - 0.8, Z.sayac), sx = w / 2 + 15; this.serit.forEach((s, i) => { s.setVisible(eski).setPosition(i ? sx : -sx, 0).setSize(40, 760).setScale(0.6).setTileScale(PX).setAlpha(gir); s.tilePositionY -= dt * 620 * hiz; });
    if (eski) { for (const [i, [kx, ky]] of ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).entries()) this.im(`kose${i}`, 'sifir', 'kose0', (kx * w) / 2, (ky * h) / 2, PX, 30.1, [0, 0]).setScale(PX * -kx, PX * -ky).setAlpha(gir); const yer = this.en / 2 - w / 2 - 30; if (yer > 50) { const mx = w / 2 + 29 + yer * 0.5, k = min(1, yer / 78) * 0.72; this.kolYer = mx; this.im('mak0', 'sifir', 'makara0', -mx, -66, PX * k, 32).setAngle(this.kolA * 0.4).setAlpha(gir); this.im('mak1', 'sifir', 'makara0', mx, -66, PX * k * 0.86, 32).setAngle(this.kolA * 0.5).setAlpha(gir); this.par('kol', 'kol0', mx - 2, 60, k * 0.92, 33, [0.5, 0.75]).setAngle(this.kolA + (bekliyor && !this.basili && this.no === 0 ? 14 * sin(t * 5) : 0)).setAlpha(gir); } }
    // Titreme, çizikler, toz
    this.titrek.setVisible(eski).setSize(w + 20, h + 20).setAlpha(0.05 + 0.09 * abs(sin(t * 31) * sin(t * 47)) + (bekliyor ? 0.1 : 0)); if (!eski) return; const f = Math.floor(t * 14), r = (n: number) => { const v = sin(f * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
    if (r(1) < 0.55) this.cizik.lineStyle(0.8, KREM, 0.28).lineBetween(-w / 2 + r(2) * w, -h / 2, -w / 2 + r(2) * w + 3, h / 2); if (r(3) < 0.3) this.cizik.lineStyle(1.1, 0x000000, 0.3).lineBetween(-w / 2 + r(4) * w, -h / 2, -w / 2 + r(4) * w, h / 2); for (let i = 0; i < 4; i++) if (r(5 + i) < 0.4) this.cizik.fillStyle(i % 2 ? KREM : 0x000000, 0.4).fillCircle(-w / 2 + r(9 + i) * w, -h / 2 + r(13 + i) * h, 0.8 + r(17 + i) * 1.8);
    this.cameras.main.setScroll(-this.en / 2 + (r(21) - 0.5) * 0.7, -165 + (r(22) - 0.5) * 1.3); this.im('kararti', 'kararti', undefined, 0, 0, 1, 24.5).setDisplaySize(w + 6, h + 6).setAlpha(0.75);
    if (this.q > Z.yanis) this.yanik(w, h);
  }
  /** Film ışıkta yanar: ortadan açılan kahverengi delik, sonra bembeyaz. */
  private yanik(w: number, h: number) { const a = this.u(Z.yanis, Z.yanis + 0.9), g = this.cizik; if (this.q < Z.kavus) for (const [k, r] of [[1.25, 0x3a1c0c], [1.12, 0x9a4a16], [1.04, 0xffb03a], [1, 0xfff6dd]] as const) for (let i = 0; i < 7; i++) g.fillStyle(r, 1).fillCircle(cos(i * 0.9 + 1) * 60 * a, sin(i * 2.1) * 34 * a, max(0, (a * a * 330 + 12 * sin(i * 3.7)) * k * min(1, a * 6))); const b = 1 - this.e(Z.kavus - 0.1, Z.kavus + 0.9); this.karart.setVisible(a > 0.85).setSize(w + 100, h + 100).setFillStyle(0xfff6dd).setAlpha(this.q < Z.kavus ? sinirla((a - 0.85) * 8, 0, 1) : b); }
  private kartPlani([a, b, m]: [number, number, string]) {
    const { w, h } = this.kadraj, g = this.kartCiz, gor = min(this.u(a, a + 0.35), 1 - this.u(b - 0.3, b)); g.fillStyle(0x17100c, 1).fillRect(-w / 2, -h / 2, w, h); for (const [k, l] of [[16, 1.6], [21, 0.8]] as const) g.lineStyle(l, KREM, 0.85).strokeRect(-w / 2 + k, -h / 2 + k, w - 2 * k, h - 2 * k);
    for (const [kx, ky] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = kx * (w / 2 - 18.5), y = ky * (h / 2 - 18.5); g.fillStyle(0x17100c, 1).fillCircle(x, y, 9).fillStyle(KREM, 0.9).fillPoints([[0, -6], [4.5, 0], [0, 6], [-4.5, 0]].map(([p, q]) => new Phaser.Math.Vector2(x + p, y + q)), true); } this.yazi.setVisible(true).setText(m).setPosition(0, 0).setAlpha(gor);
  }

  // --- Planlar ---
  /** Bölümlerden gelen harfler tek bir adda buluşur. */
  private adPlani(q: number) {
    for (let i = 0; i < 78; i++) { const s = i % 6, b = Math.floor(i / 6), g = q - b * 0.09 - s * 0.05; if (g < 0) continue; const u = yum(sinirla(g / 2.1, 0, 1)), ac = b * 0.483 + s * 1.05 + q * 0.5, R = 330 * (1 - u) + 6, hx = (s - 2.5) * 46, x = ara(cos(ac) * R * 1.3, hx, u), y = ara(sin(ac) * R, 0, u), son = b === 0, k = ara(0.5, 1, u); if (!son && u >= 1) continue; this.im(`h${i}`, 'dekor', `harf_${HARF[s]}`, x, y + (son ? 2.5 * sin(this.t * 2.4 + s) : 0), PX * k * (1 + (son ? 0.5 * this.e(2.2, 3) : 0)), 50 + (son ? 1 : 0)).setAngle((1 - u) * 200 * (s % 2 ? 1 : -1)).setAlpha(min(1, g * 3) * (1 - this.e(Z.sayac - 0.7, Z.sayac - 0.1))); }
    if (q > 2.7) this.altYazi.setVisible(true).setText('Adım tamamlanınca hatırladım.').setPosition(0, 74).setAlpha(this.e(2.7, 3.3) * (1 - this.e(Z.sayac - 0.6, Z.sayac - 0.1)));
  }
  /** Filmin başındaki sayaç: kol çevrildikçe döner. */
  private sayacPlani(bekliyor: boolean) {
    const { w, h } = this.kadraj, g = this.kartCiz, u = bekliyor ? this.tutT / DUR0[0].tut * 0.34 : this.no === 0 ? 0 : 0.34 + 0.66 * this.u(DUR0[0].an, Z.k1), n = 3 - Math.min(2, Math.floor(u * 3)), k = (u * 3) % 1; g.fillStyle(0xcdb48c, 1).fillRect(-w / 2, -h / 2, w, h).fillStyle(0xb29a74, 1).slice(0, 0, 330, -PI / 2, -PI / 2 + k * PI * 2, false).fillPath(); g.lineStyle(2, 0x2a1c12, 0.8).lineBetween(-w / 2, 0, w / 2, 0).lineBetween(0, -h / 2, 0, h / 2).strokeCircle(0, 0, 104).strokeCircle(0, 0, 94);
    this.tabelaYazi.setVisible(true).setText(String(n)).setPosition(0, 0).setScale(4.6).setDepth(25.5).setAngle(0).setAlpha(1);
  }
  private sokakPlani(u: number, dt: number) {
    const k = 0.92, px = ara(52, -46, yum(u / 10)), X = (x: number) => px + (x - 330) * k, Y = (y: number) => 8 + (y - 170) * k; this.im('sokak', 'sokak0', undefined, px, 8, 1, 0).setDisplaySize(660 * k, 340 * k); const YER = Y(292);
    const kos = this.u(Z.sokak + 0.3, Z.sokak + 2.5), g1 = this.u(Z.sokak + 4.4, Z.sokak + 5.4), g2 = this.u(Z.sokak + 7.6, Z.sokak + 8.7), gir = this.e(Z.sokak + 8.7, Z.sokak + 9.6), x = X(ara(ara(ara(-40, 306, 1 - (1 - kos) ** 1.6), 452, yum(g1)), 372, yum(g2))), y = ara(YER, Y(266), gir), kosar = (kos < 1) || (g1 > 0 && g1 < 1), evre = this.t * 15;
    const poz: [string, Uret, number] = gir > 0 || (g2 > 0 && g2 < 1) ? ['gizli', () => SINSI(this.t * 7), 0.12] : kosar ? ['kos', () => ({ ...KOS(evre, kos < 1 ? 0.95 : 0.6), yuz: kos < 1 ? YUZ.gayret : YUZ.kurnaz }), 0.1] : u < 4.4 ? (u > 3 && u < 3.8 ? ['silkin', (z) => ({ ...KORKU(z), govde: 9 * sin(z * 46), bas: 16 * sin(z * 46 + 1), yuz: { ...YUZ.sevinc, ag: 0 } }), 0.06] : ['titrer', (z) => ({ ...KORKU(z * 0.8), yuz: { ...YUZ.korku, ag: 0, sasi: 0.2 }, aB: { e: [-46, 24], h: [22, 8], r: 60, o: 0 }, aF: { e: [52, 26], h: [-26, 14], r: -60, o: 0 } }), 0.16]) : u < 7.6 ? ['afis', (z) => ({ ...DUR_ACIK(z), bas: -16, govde: -3, yuz: hayran, k: [-26, -6], k2: [-8, -4], aF: { e: [44, 6], h: [20, -14], r: 30, o: 0.3 }, aB: { e: [-40, 20], h: [18, -4], r: 40, o: 0.3 } }), 0.22] : ['dur', DUR, 0.2];
    this.y.resim.setVisible(gir < 0.98).setDepth(6); this.y.guncelle(dt, poz[0], yavru(poz[1]), { gecis: poz[2], yon: g2 > 0 && u < 8.7 ? -1 : 1, bak: u > 5.4 && u < 7.6 ? [0.7, -1] : undefined }); this.y.isik(gir > 0 ? 0xffefcf : u < 2.4 ? 0xd9c6a6 : FILM); const s = 0.74 * (1 - 0.14 * gir); this.y.resim.setAlpha(1 - gir ** 3); this.y.yerlestir(x, y, s, s);
    if (kos < 1 && Math.random() < dt * 16) this.p.at('toz', x - 6, y - 2, { vx: -40 - Math.random() * 40, vy: -50, ag: 260, omur: 0.3, olcek: 0.4, derinlik: 7 }); if (u > 3 && u < 3.8) for (let i = 0; i < 2; i++) this.p.at('toz', x + 4, y - 40, { vx: (Math.random() - 0.5) * 220, vy: -60 - Math.random() * 80, ag: 340, omur: 0.4, olcek: 0.4, derinlik: 7 });
    const c = this.kartCiz; c.lineStyle(1.1, KREM, 0.34); for (const [a, b, h2] of this.yagmur) { const yy = ((b + this.t * 1.7 * h2) % 1) * 330 - 165, xx = ((a - yy * 0.0004) % 1) * 560 - 280; if (yy > Y(116) && xx > X(300) && xx < X(420)) continue; c.lineBetween(xx, yy, xx - 3.4, yy + 13 * h2); } // tentenin altına yağmaz
    c.fillStyle(KREM, 0.3); for (let i = 0; i < 9; i++) { const w = (this.t * 2.3 + i * 0.37) % 1; c.fillEllipse(((i * 137) % 520) - 260 + px * 0.5, Y(276 + ((i * 53) % 60)), 12 * w, 3 * w); }
  }
  /** Sahnenin sepya zemini: (cx, yer) salonun ortası ve zemin çizgisi. */
  private sahneZemin(cx: number, yer: number, k: number) { this.im('sahne', 'sahne0', undefined, cx, yer - 330 * k, 1, 0, [0.5, 0]).setDisplaySize(1000 * k, 520 * k); }
  private kulisPlani(u: number, dt: number) {
    const dar = max(0, 236 - this.kadraj.w / 2), k = 0.78, C = 96 - dar, YER = 66, SX = 186 - dar; this.sahneZemin(C, YER, k); this.im('kulis', 'kulis0', undefined, -272, -150, 1, 5, [0, 0]).setDisplaySize(212, 312); const by = 6 * abs(sin(this.t * 5)) * (u > 1 ? 1 : 0.3); for (const x of [40, 216]) this.im(`hk${x}`, 'seyirci0', undefined, x, 130 - by, 1, 4.6).setDisplaySize(178, 60).setAlpha(0.96);
    // Sihirbaz: çiçek, güvercin, konfeti, selam
    const sira = u < 3 ? 'selam' : u < 5.6 ? 'goster' : u < 8 ? 'hazir' : u < 11.3 ? 'egil' : 'hazir', MX = 92 - dar, MY = 96, z = 3 * abs(sin(this.t * 6)) * (sira === 'hazir' ? 1 : 0.3); this.par('sb', `s0_${sira}`, MX, MY - z, 0.62, 3, [0.5, 230 / 240]); this.par('masa', 'masa0', SX, 100, 0.66, 3.2, [0.5, 74 / 84]); this.par('sapA', 'sapkaA0', SX, 42, 0.56, 3.3, [0.5, 0.25]); this.par('sapO', 'sapkaO0', SX, 42, 0.56, 3.5, [0.5, 0.25]);
    const kus = this.u(Z.kulis + 3.2, Z.kulis + 5.6); if (kus > 0 && kus < 1) this.par('kus', 'guvercin0', ara(SX, 40 - dar, kus), 40 - 190 * kus ** 0.8, 0.88, 3.4, [0.5, 0.5]).setAngle(8 * sin(this.t * 22)).setScale(-PX * 0.88, PX * 0.88 * (0.8 + 0.3 * sin(this.t * 26)));
    if (((u > 5.6 && u < 7) || (u > 9 && u < 10.6)) && Math.random() < dt * 20) this.p.at(['yildiz', 'kupa', 'karo'][Math.floor(Math.random() * 3)], MX + (Math.random() - 0.5) * 150, -96, { vy: 40, vx: (Math.random() - 0.5) * 50, ag: 90, omur: 1.3, don: 260, olcek: 0.55, derinlik: 4, renk: 0xcfae7c });
    // Küçük Mualla perdenin ucunda: önce bakar, sonra ne görürse yapar
    const rv = u - 7.6 + REV.sol, x = -104, y = 128; const poz: [string, Uret, number] = u < 1.7 ? ['bakar', (w) => ({ ...DOKUN(w), yuz: hayran, govde: 7, bas: -4, k: [-10, 6], k2: [6, 10] }), 0.2] : u < 3.2 ? ['alkis', (w) => ({ ...SEVIN(w), aB: { e: [-30, 10], h: [30 + 9 * sin(w * 17), -14], r: 40, o: 1 }, aF: { e: [48, 6], h: [4 - 9 * sin(w * 17), -14], r: -40, o: 1 } }), 0.14] : u < 5.6 ? ['taklit', (w) => ({ ...DUR_ACIK(w), govde: -4, bas: -8, yuz: YUZ.kurnaz, aB: { e: [-60, -22], h: [-100, -66], r: -44, o: 1 }, aF: { e: [46, 30], h: [16, 62], r: 170, o: 0 } }), 0.2] : u < 7.6 ? ['kollar', (w) => ({ ...SEVIN(w * 0.8), aB: { e: [-60, -40], h: [-78, -104], r: -14, o: 1 }, aF: { e: [66, -40], h: [84, -104], r: 14, o: 1 } }), 0.18] : rv < REV.son ? ['selam', () => REVERANS(rv), 0.2] : ['dur', (w) => ({ ...DUR_ACIK(w), yuz: YUZ.goz }), 0.2];
    this.y.resim.setVisible(true).setDepth(6); this.y.guncelle(dt, poz[0], yavru(poz[1]), { gecis: poz[2], yon: 1, bak: u < 3.2 ? [1, -0.3] : undefined }); this.y.isik(FILM); this.y.yerlestir(x, y, 1.02, 1.02);
    // Tenekeden şapkası: başında, selamda elinde
    if (u > 3.3) { const P = yavru(() => REVERANS(rv))(0), hal = u >= 7.6 && rv < REV.son ? REV_SAPKA(rv) : 'basta'; let h = { x: this.y.sapka.x, y: this.y.sapka.y, a: this.y.sapka.r }; if (hal === 'elde') { const w = elYeri(P); h = { x: w.x, y: w.y, a: REV_DON(rv) }; } else if (hal === 'havada') { const w = sinirla((rv - REV.at) / (REV.kon - REV.at), 0, 1), a = elYeri(P), b = sapkaYeri(P); h = { x: ara(a.x, b.x, w), y: ara(a.y, b.y, w) - 150 * w * (1 - w), a: 360 * w }; } this.par('teneke', 'teneke0', x + h.x * 1.02, y + h.y * 1.02, 0.86, 6.2, [0.5, 0.8]).setAngle(h.a); }
  }
  /** Önden sahne: masa, şapka. Bütün boş sahne planları bunu kullanır. */
  private masaVe(x: number, yer: number, k: number, salla = 0) {
    this.par('masa', 'masa0', x, yer, k, 4, [0.5, 74 / 84]); const ty = yer - 62 * k, hx = x + 1.5 * salla * sin(this.t * 34), hy = ty - 52 * k * 0.82; this.par('sapA', 'sapkaA0', hx, hy, k * 0.82, 4.2, [0.5, 0.25]).setAngle(3 * salla * sin(this.t * 31)); this.par('sapO', 'sapkaO0', hx, hy, k * 0.82, 4.8, [0.5, 0.25]).setAngle(3 * salla * sin(this.t * 31)); return { x, agiz: hy, ust: ty };
  }
  private kayipPlani(u: number, dt: number) {
    const k = 0.62, YER = 58; this.sahneZemin(0, YER, k); const at = this.u(Z.kayip + 3.2, Z.kayip + 4.25), S = this.masaVe(30, YER + 38, 0.66, at >= 1 ? Math.exp(-(u - 4.25) * 2.4) : 0), sx = -78, sy = YER + 42;
    if (at < 1) { const r = u < 1.5 ? 'selam' : u < 2.95 ? 'hazir' : 'atla', cok = u > 2.95 && at <= 0 ? 0.88 : 1, a = this.par('sb', `s0_${r}`, ara(sx, S.x, at), ara(sy, S.agiz + 40, at) - 300 * at * (1 - at), 0.62 * ara(1, 0.2, at ** 3), at > 0.7 ? 4.5 : 5, [0.5, 230 / 240]); a.scaleY *= cok; a.setAngle(at * 26); }
    if (this.gecti(Z.kayip + 4.25)) { this.p.duman(S.x, S.agiz - 4, 18, 1.35, 12, 0xd9bd90); for (let i = 0; i < 12; i++) this.p.at('yildiz', S.x, S.agiz - 6, { vx: (Math.random() - 0.5) * 260, vy: -90 - Math.random() * 170, ag: 330, omur: 0.9, don: 300, olcek: 0.6, derinlik: 5, renk: 0xf3dfb4 }); }
    // Salon: alkışlar, bekler, usul usul boşalır
    for (const [i, x] of [-172, 0, 172].entries()) { const gi = this.e(Z.kayip + 7.6 + i * 0.8, Z.kayip + 8.9 + i * 0.8), al = u > 4.3 && u < 6 ? 5 * abs(sin(this.t * 9 + i)) : 0; this.im(`halk${i}`, u > 4.3 && u < 6 ? 'seyirciB0' : 'seyirci0', undefined, x, 122 - al + 80 * gi, 1, 9).setDisplaySize(178, 60).setCrop().setAlpha(0.96).setFlipX(i === 1); }
    // Perdenin ucunda iki kulak
    const bx = -236 + 30 * this.e(Z.kayip + 0.4, Z.kayip + 1.2); this.y.resim.setVisible(true).setDepth(3); this.y.guncelle(dt, u < 4.3 ? 'k1' : u < 6 ? 'k2' : 'k3', yavru(u < 4.3 ? (w) => ({ ...DOKUN(w), yuz: hayran, govde: 10 }) : u < 6 ? SEVIN : (w) => ({ ...DUR_ACIK(w), yuz: { ...YUZ.korku, ag: 0, sasi: 0.3 }, bas: 6, k: [-60, -40], k2: [-44, -44] })), { gecis: 0.25, yon: 1, bak: [1, 0] }); this.y.isik(0xe8cfa6); this.y.yerlestir(bx + 10, YER + 36, 0.62, 0.62);
    this.im('perdeS', 'perde0', undefined, -310, YER - 330 * k, 1, 3.5, [0, 0]).setDisplaySize(216 * k * 0.72, 336 * k); this.ortuk.setVisible(true).setSize(560, 330).setPosition(0, 0).setAlpha(0.46 * this.e(Z.kayip + 6, Z.kayip + 10));
  }
  private bosZemin(k = 0.98, yer = 84) { this.sahneZemin(0, yer, k); this.kartCiz.fillStyle(0xffe9bd, 0.1).fillTriangle(24, -230, -120, yer + 60, 168, yer + 60); this.ortuk.setVisible(true).setSize(560, 330).setPosition(0, 0).setDepth(2).setAlpha(0.42); }
  private eldiven(x: number, y: number, a: number, k: number, z: number, ezik = 1) { return this.par('eld', 'eldiven0', x, y, k, z, [38 / 84, 60 / 104]).setAngle(a).setScale(PX * k, PX * k * ezik); }
  private bosPlani(u: number, dt: number) {
    const YER = 122; this.bosZemin(); const S = this.masaVe(38, YER, 1, 0), ara1 = this.e(Z.bos + 1.6, Z.bos + 2.4), dal = this.e(Z.bos + 2.4, Z.bos + 2.9) * (1 - this.e(Z.bos + 4.1, Z.bos + 4.6)), kon = this.e(Z.bos + 4.6, Z.bos + 5.3), oksa = this.e(Z.bos + 8.2, Z.bos + 8.6) * (1 - this.e(Z.bos + 9.8, Z.bos + 10.2)), titre = u > 1 && u < 1.6 ? 7 * sin(this.t * 38) : 0;
    this.eldiven(ara(ara(106, S.x, ara1), 104, kon) + (dal > 0.5 ? 9 * sin(this.t * 9) : 0), ara(ara(S.ust - 10, S.agiz - 46, ara1), S.ust - 10, kon) + 46 * dal, ara(ara(92, 180, ara1), 92 - 16 * oksa, kon) + titre + (dal > 0.5 ? 9 * sin(this.t * 11) : 0), 0.72, dal > 0.1 ? 4.5 : 5.4);
    this.par('tab', 'tabure0', -52, YER, 1, 4.9, [0.5, 52 / 56]); // tavşan parmak ucunda gelir, tabureye çıkar, şapkanın içine bakar
    const yur = this.u(Z.bos + 1.9, Z.bos + 5.2), cik = this.u(Z.bos + 5.5, Z.bos + 5.95), us = cik >= 1, x = cik > 0 ? ara(-104, -50, cik) : ara(-276, -104, yur), y = (cik > 0 ? ara(YER + 2, YER - 46, yum(cik)) : YER + 2) - 90 * cik * (1 - cik);
    const poz: [string, Uret, number] = cik > 0 && !us ? ['zip', (w) => HAVA(cik < 0.5 ? -200 : 160, w, false), 0.08] : us ? (u < 8 ? ['bakar', (w) => ({ ...DOKUN(w), govde: 12, bas: 22, yuz: { ...YUZ.korku, ag: 0, sasi: 0.4 }, k: [6, 44], k2: [22, 48], aF: { e: [66, 6], h: [98, 26], r: 100, o: 0.6 }, aB: { e: [30, 24], h: [92, 40], r: 100, o: 0.6 } }), 0.25] : ['oksar', (w) => ({ ...DOKUN(w), govde: 13, bas: 6, yuz: { ...YUZ.sevinc, ag: 0, mutlu: oksa > 0.5 ? 1 : 0 }, k: [-40, -20], k2: [-22, -26], aF: { e: [80, -10], h: [170 + 8 * sin(w * 7), 26], r: 96, o: 0.8 }, aB: { e: [-46, 30], h: [-10, 70], r: 160, o: 0 } }), 0.3]) : yur > 0 && yur < 1 ? ['sinsi', () => SINSI(this.t * 6), 0.15] : ['urkek', (w) => ({ ...DUR_ACIK(w), yuz: { ...YUZ.korku, ag: 0, sasi: 0.5 } }), 0.2];
    this.y.resim.setVisible(u > 1.7).setDepth(us || cik > 0 ? 5 : 5.6); this.y.guncelle(dt, poz[0], yavru(poz[1]), { gecis: poz[2], yon: 1, bak: us && u < 8 ? [0.8, 1] : [1, 0.2] }); this.y.isik(FILM); this.y.yerlestir(x, y, 1, 1); if (this.gecti(Z.bos + 5.95)) this.y.inis(400);
  }
  private kenarPlani(u: number, dt: number) {
    const YER = 122, at = this.u(Z.kenar + 0.95, Z.kenar + 1.6), S = this.masaVe(38, YER, 1, at >= 1 ? Math.exp(-(u - 1.6) * 1.6) : 0); this.bosZemin(); this.par('tab', 'tabure0', -52, YER, 1, 4.9, [0.5, 52 / 56]); const uyan = this.e(Z.kenar + 1.8, Z.kenar + 2.2), ust = this.e(Z.kenar + 2.3, Z.kenar + 2.9), dal = this.e(Z.kenar + 3, Z.kenar + 3.35);
    this.eldiven(ara(104, S.x, ust), ara(S.ust - 10, S.agiz - 50, ust) + 48 * dal - 10 * uyan * (1 - ust), ara(ara(92, 50, uyan), 180, ust) + (uyan > 0 && ust <= 0 ? 6 * sin(this.t * 30) : 0), 0.72, dal > 0.1 ? 4.5 : 5.4);
    if (at >= 1) return; const k = ara(1, 0.26, at ** 1.5), x = ara(-50, S.x, at), y = ara(YER - 46, S.agiz + 34, at) - 300 * at * (1 - at);
    this.y.resim.setVisible(true).setDepth(at > 0.62 ? 4.5 : 5); this.y.guncelle(dt, at > 0 ? 'atlar' : 'karar', yavru(at > 0 ? (w) => ({ ...(at < 0.4 ? CIK(w) : HAVA(300, w, false)), govde: 40 * at, yuz: YUZ.gayret }) : (w) => ({ ...DUR_ACIK(w), yuz: YUZ.gayret, bas: 4, cok: 10 + 4 * sin(w * 3), aB: { e: [-54, -10], h: [6 + 4 * sin(w * 9), -34], r: 30, o: 0 }, aF: { e: [58, -10], h: [-14 - 4 * sin(w * 9), -34], r: -30, o: 0 } }), at > 0), { gecis: at > 0 ? 0.05 : 0.25, yon: 1 }); this.y.isik(FILM); this.y.yerlestir(x, y, k, k);
  }
  private cekisPlani(u: number, dt: number) {
    const YER = 236, k = 1.75, don = u > 1.9 && u < 2.9, say = this.u(Z.cekis + 2.9, Z.cekis + 6.3), gece = say <= 0 ? 1 : max(2, Math.round(2000 ** (0.09 + 0.91 * say ** 0.8))), kac = 13 * say ** 1.5, son = say >= 1, c = this.e(Z.cekis + 0.5, Z.cekis + 1.25) * (say > 0 && !son ? 1 - 0.8 * (0.5 - 0.5 * cos(kac * 2 * PI)) : 1); this.sahneZemin(-20, 168, 1.45); this.ortuk.setVisible(true).setSize(560, 330).setDepth(2).setAlpha(0.34); const S = this.masaVe(0, YER, k, u < 0.6 ? 0.7 : 0); this.par('masaOn', 'masa0', 0, YER, k, 4.7, [0.5, 74 / 84]); const ex = 5 * sin((don ? Z.cekis + 1.9 : this.t) * 5) * c * (say > 0 ? 0.4 : 1), ey = ara(S.agiz + 40, -56, c);
    this.y.resim.setVisible(u > 0.4).setDepth(4.5); if (!don) this.y.guncelle(dt, 'asili', yavru((w) => ({ ...ASILI(w, false, 1 - 0.5 * c), k: [-6, 2], k2: [6, -2], yuz: gece < 9 ? YUZ.korku : { ...YUZ.kurnaz, kapak: 1.05, b1: [-100, -101], b2: [-103, -102], yay: 3 } }), true), { gecis: 0.05, yon: 1 }); this.y.isik(FILM); const s = ara(0.7, 1.3, c); this.y.yerlestir(ex, ey + 118 * s, s, s, don ? 0 : 5 * sin(this.t * 6) * c);
    if (kac >= 7.5) { this.y.resim.setVisible(false); this.m.resim.setVisible(true).setDepth(4.5); this.m.guncelle(dt, 'bikkin', (w) => ({ ...ASILI(w, false, 0.1), k: [-6, 2], k2: [6, -2], yuz: { ...YUZ.kurnaz, kapak: 1.05, b1: [-100, -101], b2: [-103, -102], yay: 3 } }), { gecis: 0.05, yon: 1 }); this.m.isik(0xf0d3a4); this.m.yerlestir(ex, ey + BOYU * s, s, s, 0); } /* geceler geçtikçe büyür */ this.eldiven(ex + 1, ey - 13, 182, 0.95, c > 0.55 ? 5.2 : 4.6);
    if (u > 1.9) { const d = 1 - Math.exp(-(u - 1.9) * 6) * cos((u - 1.9) * 13), ty = ara(-230, -112, d), tx = min(158, this.kadraj.w / 2 - 76); this.kartCiz.fillStyle(0x2a1c12, 1).fillRoundedRect(tx - 66, ty - 24, 132, 48, 5).fillStyle(0xf3dfb4, 1).fillRoundedRect(tx - 63, ty - 21, 126, 42, 4).lineStyle(1.6, 0x9a6a3a, 1).strokeRoundedRect(tx - 58, ty - 16, 116, 32, 3).lineStyle(1.4, 0x2a1c12, 1).lineBetween(tx - 40, ty - 24, tx - 40, -200).lineBetween(tx + 40, ty - 24, tx + 40, -200); this.tabelaYazi.setVisible(true).setText(`${gece}. gece`).setPosition(tx, ty + 0.5).setScale(min(1, 104 / this.tabelaYazi.width) * (son ? 1 + 0.16 * Math.exp(-(u - 6.3) * 7) : 1)).setDepth(25.5).setAlpha(1).setAngle(0); }
    if (u > 1.88 && u < 2.02) this.karart.setVisible(true).setSize(620, 340).setFillStyle(0xfff6dd).setAlpha(0.8);
  }
  /** Sahneler arasında ekranı yıkayan sıcak ışık. */
  private parla(a: number) { this.karart.setVisible(a > 0.01).setSize(this.en + 40, 360).setFillStyle(0xfff6dd).setAlpha(a); }
  /** Film yanınca: aynı şapka, ama renkli. "Girer, bulur, çıkarırım" demişti; sözünü tutar. */
  private kavusPlani(u: number, dt: number) {
    const g = (a: number) => this.gecti(Z.kavus + a), e = (a: number, b: number) => this.e(Z.kavus + a, Z.kavus + b), t = this.t, YER = 134, k = 1.15, SX = -22, S = 1.45, H = k * 0.78, { dal: DAL, bul: BUL, cek: CEK, pat: PAT, sar: SAR } = KV, dal = e(DAL, DAL + 0.7), ek = K_S * S, TY = YER - 62 * k, HY = TY - 52 * H, sikis = u > CEK && u < PAT ? this.u(Z.kavus + CEK, Z.kavus + PAT) : 0, pat = max(0, u - PAT), y0 = pat > 0 ? Math.exp(-pat * 6) * sin(pat * 26) : 0;
    const yak = 1 + 0.05 * e(0, 4) + 0.1 * e(SAR - 0.3, SAR + 1.4), c = this.cameras.main, gx = ara(0, 6, yak - 1), W = this.en / 2; c.setZoom(c.zoom * yak).setScroll(gx - W / yak, 6 * (yak - 1) * 4 - 165 / yak); if (g(PAT)) c.shake(220, 0.005);
    this.im('sahneK', 'sahne13', undefined, -10, 106 - 330 * 1.1, 1, 0, [0.5, 0]).setDisplaySize(1100, 572); this.ortuk.setVisible(true).setSize(W * 2 + 40, 400).setPosition(0, 0).setDepth(2).setFillStyle(0x140c2a).setAlpha(0.52 - 0.24 * e(PAT, PAT + 0.5)); this.kartCiz.setDepth(2.1).fillStyle(0xffe2a0, 0.13 + 0.05 * e(PAT, PAT + 0.4)).fillTriangle(6, -260, -140, YER + 30, 156, YER + 30).fillEllipse(8, YER + 6, 300, 34);
    const hs = (sikis > 0 ? 1.4 * sin(t * 42) * sikis : 0), sx = 1 - 0.1 * y0, sy = 1 + 0.16 * y0 + 0.05 * sikis; this.par('masaR', 'masa13', SX, YER, k, 4, [0.5, 74 / 84], 'cikis'); this.par('masaO', 'masa13', SX, YER, k, 4.7, [0.5, 74 / 84], 'cikis'); for (const [ad, z] of [['A', 4.2], ['O', 4.8]] as const) this.par(`sapR${ad}`, `sahSapka${ad}`, SX + hs, HY + 40 * (1 - sy), H, z, [0.5, 0.25], 'cikis').setScale(PX * H * sx, PX * H * sy); this.par('tabR', 'tabure13', 62, YER, 1.5, 4.9, [0.5, 52 / 56], 'cikis');
    // Sihirbaz: önce yalnız eldivenli eli görünür, sonra beline kadar kendisi
    const cik = e(CEK, CEK + 0.6), a2 = pat <= 0 ? 0 : 1 + 2.2 * (min(1, pat / 0.42) - 1) ** 3 + 1.2 * (min(1, pat / 0.42) - 1) ** 2, SB = 0.8, yb = ara(ara(HY + 172, HY + 138, cik), HY + 54, a2) - 5 * sikis + (sikis > 0 ? 1.8 * sin(t * 44) : 0), bx = SX + ara(-6, 2, a2), gen = ara(0.78, 1, a2), boy = ara(1.1, 1, a2), sar = u > SAR; const eli = { x: SX + ara(20, 24, cik) + (sikis > 0 ? 1.2 * sin(t * 40) : 0), y: ara(HY + 14, HY - 16, cik) - 5 * sikis };
    if (u > CEK && !pat) this.par('elK', 'elS13', eli.x - 2, eli.y + 5, 0.2, 4.46, [88 / 190, 124 / 282], 'cikis').setAngle(10 + (sikis > 0 ? 3 * sin(t * 30) : 0));
    if (pat) { const r = this.par('sbK', sar ? 'sb_saril' : 'sb_sevin', bx + (sar ? 1.6 * sin((u - SAR) * 1.9) : 0), yb, SB, 4.45, [0.5, 230 / 240], 'cikis'); r.setScale(PX * SB * gen, PX * SB * boy).setAngle(sar ? 2 * sin((u - SAR) * 1.9) : 0).setCrop(0, 0, 570, max(1, (230 + (HY + 12 - yb) / (SB * boy)) * 3)); }
    // Mualla taburede: kolu şapkanın dibinde; bulur, asılır, sonra boynuna atlar
    const atla = this.u(Z.kavus + SAR - 0.42, Z.kavus + SAR), MX = ara(62, SX + 60, atla), MY = ara(YER - 69, TY + 9, atla) - 46 * atla * (1 - atla) * 2, hedef = (x: number, y: number, eg: number, bk: number, arka = false) => eleGore((MX - x) / ek, KARE.ayak + (y - MY) / ek, eg, arka, bk);
    const tut = u < CEK ? { x: SX + 20 - 9 * dal + (u < BUL ? 6 * sin(t * (dal > 0.5 ? 2.2 : 5)) : 0), y: HY + 14 + 8 * dal + (u < BUL ? 3 * sin(t * 8) : 0) } : eli, eg = ara(12 + 7 * dal, -13, e(CEK, CEK + 0.5)) - 3 * sikis * sin(t * 9), bk = ara(30 + 12 * dal, -20, e(CEK, CEK + 0.5)), h = hedef(tut.x, tut.y, eg, bk), h2 = hedef(tut.x + 5, tut.y + 3, eg, bk, true), bul = u >= BUL;
    const asil = (w: number): Poz => ({ ...DUR_ACIK(w), mendil: false, egil: eg, buk: bk, bas: u < CEK ? (bul ? -16 : 6) : 8, k: bul ? [-6, -4] : [-30 - 34 * dal + 5 * sin(w * 5), 30 - 40 * dal], k2: bul ? [8, -2] : [-14 - 34 * dal + 5 * sin(w * 5), 34 - 40 * dal], yuz: !bul ? (dal > 0.5 ? { ...YUZ.korku, ag: 0, sasi: 0.2 } : { ...YUZ.gayret, kapak: 0.2 }) : u < CEK ? { ...YUZ.korku, ag: 0.5, sasi: 0.5, dar: 0.6 } : YUZ.gayret, aF: { e: [h[0] * 0.55 + (u < CEK ? 16 : 0), h[1] * 0.5 + (u < CEK ? -52 : 8)], h, r: u < CEK ? 150 : 96, o: 0 }, aB: u < CEK ? { e: [-20, 46], h: [22, 62], r: 150, o: 0.4 } : { e: [h2[0] * 0.5, h2[1] * 0.5 + 16], h: h2, r: 96, o: 0 } });
    const poz: [string, Uret, number] = sar ? ['sarilir', (w) => ({ ...DUR_ACIK(w), mendil: false, govde: 9, bas: 10, yuz: { ...YUZ.sevinc, ag: 0.1 }, k: [-52, -20], k2: [-34, -24], aF: { e: [58, 6], h: [104, 0], r: 80, o: 0.6 }, aB: { e: [30, 10], h: [88, 26], r: 80, o: 0.6 } }), 0.12] : atla > 0 ? ['atlar', (w) => ({ ...HAVA(-160, w, false), mendil: false, yuz: YUZ.sevinc }), 0.08] : pat > 0 ? ['cikti', (w) => ({ ...SEVIN(w), mendil: false }), 0.1] : ['asilir', asil, 0.16];
    this.m.resim.setVisible(true).setDepth(sar ? 5 : 4.5); this.m.guncelle(dt, poz[0], poz[1], { gecis: poz[2], yon: -1, bak: bul ? undefined : [0.6, 1] }); this.m.isik(0xfff3dc); this.m.yerlestir(MX + (sar ? 1.4 * sin((u - SAR) * 1.9) : 0), MY, S, S);
    if (sar) for (const [ad, z] of [['kolSar13', 4.95], ['elSar13', 5.1]] as const) this.par(ad, ad, bx + 16, yb - 74 * SB / 0.8, 0.6, z, [14 / 96, 24 / 112], 'cikis').setAngle(-6 + 2 * sin(t * 2.6));
    if (g(PAT)) { this.p.duman(SX, HY - 4, 14, 1); this.p.konfeti(SX, HY - 20, 26, 1.5); } if (g(SAR + 0.9)) for (const x of [-20, 26]) this.p.at('kupa', SX + 26 + x, HY - 96, { vy: -22, vx: x * 0.3, omur: 2, don: 20, olcek: 0.85, derinlik: 10 });
    // Söz kelime kelime tutulur
    const en3 = this.soz.reduce((n, s) => n + s.width, 0) + 2 * 14; let x = -en3 / 2 / yak + gx; for (const [i, a] of [0.9, BUL, PAT].entries()) { const s = this.soz[i], v = sinirla((u - a) / 0.22, 0, 1), gen2 = s.width / yak; s.setVisible(v > 0).setPosition(x + gen2 / 2, -134 / yak + 24 * (yak - 1)).setAlpha(v * (1 - e(Z.renk - Z.kavus - 0.5, Z.renk - Z.kavus - 0.15))).setScale((1 + 0.35 * sin(PI * v) * (1 - v * 0.5)) / yak); x += gen2 + 14 / yak; }
    if (u > 1) this.parla(e(Z.renk - Z.kavus - 0.35, Z.renk - Z.kavus));
  }
  /** Sonra bugünkü sahne: yeni afişe son iki kelimeyi Mualla uzun saplı fırçayla yazar, sihirbaz okuyunca kahkahayı basar. */
  private renkPlani(u: number, dt: number) {
    this.parla(1 - this.e(Z.renk, Z.renk + 0.7)); const YER = 96, k = 0.74, W = this.en / 2, AX = 78, AW = 100, AH = 140, AY = YER - 6, g = this.kartCiz.setDepth(4), ust = AY - 14, yy = ust - AH * (1 - 394 / 420), yx0 = AX - 20, yx1 = AX + 20;
    this.im('sahneR', 'sahne13', undefined, 0, YER - 26 - 330 * k, 1, 0, [0.5, 0]).setDisplaySize(1000 * k, 520 * k); for (const [a, b] of [[AX - 34, AX - 46], [AX + 34, AX + 46]]) g.lineStyle(6, 0x151d38, 1).lineBetween(a, AY - 60, b, AY + 8).lineStyle(3, 0xb9743f, 1).lineBetween(a, AY - 60, b, AY + 8);
    // Sessizce, afişin dibinde başlar; yazı bitince kamera açılır, ötekiler ancak o zaman görünür
    const yak = 1 - this.e(Z.renk + 5, Z.renk + 6), b = 1 + 2.7 * yak, c = this.cameras.main, gx = ara(0, AX + 4, yak), gy = ara(0, yy - 13, yak); c.setZoom(c.zoom * b).setScroll(gx - W / b, gy - 165 / b);
    this.im('afis', 'afis0', undefined, AX, ust, 1, 5, [0.5, 1]).setDisplaySize(AW, AH); const yaz = this.e(Z.renk + 2.4, Z.renk + 4.2), fx = ara(yx0, yx1, yaz); this.ortuk.setVisible(yaz < 1).setDepth(5.1).setFillStyle(yaz < 1 ? 0x1d2a56 : 0x120b08).setAlpha(1).setSize(yx1 + 2 - fx, 7.4).setPosition((fx + yx1 + 2) / 2, yy);
    const oku = u > 5.6, sel = u > 7.6 && u < 9.6, sb = !oku ? 'sb_kalp' : sel ? 'sb_selam' : u < 7.6 ? 'sb_sevin' : 'sb_iki'; this.par('sbR', sb, ara(-96, -26, this.e(Z.renk + 4.9, Z.renk + 5.7)), YER + 6 - (oku && !sel ? 6 * abs(sin(this.t * 8)) : 0), 0.62, 6, [0.5, 230 / 240], 'cikis');
    const MX = 152, MY = YER + 4, rv = u - 7.4 + REV.sol - 0.1, selam = rv > REV.sol && rv < REV.son, yazar = u < 4.7;
    const YAZ: Uret = (w) => ({ ...DUR_ACIK(w), yuz: YUZ.kurnaz, govde: 5, bas: 3, aF: { e: [40, 52], h: [84, 74 + (yaz > 0 && yaz < 1 ? 5 * sin(w * 24) : 0)], r: 80, o: 0 } });
    this.m.resim.setVisible(true).setDepth(7); this.m.guncelle(dt, selam ? 'selam' : yazar ? 'yazar' : u < 7.4 ? 'bakar' : 'sevin', selam ? () => REVERANS(rv) : yazar ? YAZ : u < 7.4 ? (w) => ({ ...DUR_ACIK(w), yuz: YUZ.goz, bas: -5 }) : (w) => ({ ...SEVIN(w), mendil: false }), { gecis: 0.2, yon: -1, bak: yazar ? undefined : [1, -0.2] }); this.m.isik(0xffffff); this.m.yerlestir(MX, MY, 1, 1);
    if (yazar) { const w = elYeri(YAZ(this.t)), hx = MX - w.x, hy = MY + w.y, tx = fx, ty = yy + (yaz > 0 && yaz < 1 ? 1.4 * sin(this.t * 24) : -1), L = Math.hypot(hx - tx, hy - ty), ux = (hx - tx) / L, uy = (hy - ty) / L, f = this.fircaCiz.setVisible(true).clear(), sx = tx + ux * 96, sy = ty + uy * 96; f.lineStyle(5.4, 0x151d38, 1).lineBetween(tx + ux * 7, ty + uy * 7, sx, sy).lineStyle(2.8, 0xe0a35a, 1).lineBetween(tx + ux * 8, ty + uy * 8, sx - ux, sy - uy).lineStyle(6.6, 0x151d38, 1).lineBetween(tx, ty, tx + ux * 11, ty + uy * 11).lineStyle(4, 0xf4b52f, 1).lineBetween(tx + ux, ty + uy, tx + ux * 6, ty + uy * 6).lineStyle(4, 0xc9cfe4, 1).lineBetween(tx + ux * 6.5, ty + uy * 6.5, tx + ux * 10, ty + uy * 10); }
    const hal = selam ? REV_SAPKA(rv) : 'basta', P = REVERANS(rv); let h = { x: this.m.sapka.x, y: this.m.sapka.y - 9, a: -this.m.sapka.r }; if (hal === 'elde') { const w = elYeri(P); h = { x: w.x, y: w.y, a: -REV_DON(rv) }; } else if (hal === 'havada') { const w = sinirla((rv - REV.at) / (REV.kon - REV.at), 0, 1), a = elYeri(P), q = sapkaYeri(P); h = { x: ara(a.x, q.x, w), y: ara(a.y, q.y, w) - 9 - 180 * w * (1 - w), a: -360 * w }; } this.im('sapM', 'dekor', 'sapka', MX - h.x, MY + h.y, PX * 0.54, 7.2).setAngle(h.a); // sihirbazın selamına selamla karşılık
    const kiz = this.e(Z.renk + 5.7, Z.renk + 6.5), pasa = this.e(Z.renk + 6, Z.renk + 7), el2 = this.e(Z.renk + 6.3, Z.renk + 7.2); this.par('kizR', kiz < 1 ? (sin(this.t * 14) > 0 ? 'hanim_dur0' : 'hanim_dur1') : sin(this.t * 7) > 0 ? 'hanim_gul' : 'hanim_dur1', ara(-W - 50, -128, kiz), YER + 6 - 9 * abs(sin(kiz * 14)), 0.6, 6.1, [66 / 136, 166 / 172], 'ekip');
    this.im('pasaR', 'dekor', pasa < 1 ? (sin(this.t * 24) > 0 ? 'pasa1' : 'pasa2') : 'pasa0', ara(W + 50, AX + 6, pasa), ara(-150, ust - AH - 11, pasa) - 30 * sin(PI * pasa), PX * 0.66, 5.2); this.par('elR', 'eldivenB', ara(-W - 50, -78, el2), ara(-120, -56, el2) + 4 * sin(this.t * 2.6), 0.6, 6.3, [38 / 84, 60 / 104], 'cikis').setAngle(14 * sin(this.t * 7));
    this.par('oyT', 'oyTram1', -176, YER + 34, 0.46, 8, [78 / 188, 108 / 116], 'cikis'); this.par('oyG', 'oyGemi1', min(264, W - 42), YER + 36, 0.46, 8, [80 / 168, 126 / 132], 'cikis'); if (u > 7 && Math.random() < dt * 16) this.p.at(['yildiz', 'kupa', 'karo'][Math.floor(Math.random() * 3)], (Math.random() - 0.5) * 460, -160, { vy: 50, vx: (Math.random() - 0.5) * 40, ag: 70, omur: 2.1, don: 240, olcek: 0.7, derinlik: 9 });
    this.perdeler(this.e(Z.jenerik - 1.2, Z.jenerik - 0.05));
  }
  private perdeler(k: number) { if (k <= 0) return; const w = this.en / 2 + 16, f = this.textures.get('perde').getSourceImage(); for (const i of [0, 1]) { const r = this.im(`prd${i}`, 'perde', undefined, i ? this.en / 2 - k * w + 2 : -this.en / 2 + k * w - 2, -166, 1, 40, [i ? 0 : 1, 0]).setFlipX(!!i); r.setScale((w / f.width), 334 / f.height); } }
  /** Kapanış yazıları: her iş, yapanla birlikte perdenin önünden geçer. */
  private jenerikPlani(u: number, _dt: number) {
    this.perdeler(1); const n = JENERIK.length, i = min(n, Math.floor(u / 2)), v = u - i * 2, W = this.en / 2, t = this.t, yz = (g: Phaser.GameObjects.Text, m: string, y: number, a: number, k: number) => g.setVisible(true).setDepth(61).setText(m).setPosition(0, y).setAlpha(a).setScale(k).setAngle(0); this.ortuk.setVisible(true).setSize(W * 2 + 20, 340).setPosition(0, 0).setDepth(41).setFillStyle(0x1a0d1e).setAlpha(0.58 * this.e(Z.jenerik, Z.jenerik + 0.4));
    if (i < n) { const sonu = i === n - 1, gel = yum(sinirla(v / 0.35, 0, 1)), git = sonu ? 0 : yum(sinirla((v - 1.7) / 0.3, 0, 1)), a = gel * (1 - git), dy = -40 * (1 - gel) + 40 * git; yz(this.altYazi, JENERIK[i][0], 30, a, 1.1); yz(this.yazi, JENERIK[i][1], 64, a, 1.9);
      const r = i === 0 ? this.im('jen', 'dekor', a < 1 ? (sin(t * 24) > 0 ? 'pasa1' : 'pasa2') : 'pasa0', 0, -46 + dy, PX * 1.25, 60) : i === 1 ? this.im('jen', 'ekip', sin(t * 6) > 0 ? 'hanim_gul' : 'hanim_dur1', 0, -52 + dy, PX * 0.72, 60) : i === 2 ? this.im('jen', 'cikis', 'eldivenB', 0, -48 + dy, PX * 1.05, 60).setAngle(12 * sin(t * 7)) : i === 3 ? this.im('jen', 'cikis', 'oyTram1', -72, -48 + dy, PX * 0.8, 60).setAngle(3 * sin(t * 9)) : this.im('jen', 'cikis', sin(t * 13) > 0 ? 'cocuk1' : 'cocuk2', 0, -52 + dy, PX * 0.88, 60); r.setAlpha(a); if (i === 3) this.im('jen2', 'cikis', 'oyGemi1', 72, -50 + dy, PX * 0.8, 60).setAngle(3 * sin(t * 5)).setAlpha(a);
      if (sonu && this.gecti(Z.jenerik + i * 2 + 0.4)) this.p.konfeti(0, 20, 16, 1.2); return; }
    const sonsuz = 1 - this.e(Z.son - 0.4, Z.son - 0.05), a = this.e(Z.jenerik + n * 2 + 0.1, Z.jenerik + n * 2 + 0.6); yz(this.yazi, 'Muhteşem Mualla', -14, a * sonsuz, 2.1); yz(this.altYazi, 've sihirbazı', 32, this.e(Z.jenerik + n * 2 + 0.9, Z.jenerik + n * 2 + 1.4) * sonsuz, 1.15); // yazı çekilir, yerini afiş alır
  }

  /** Piyano neşeliyken tek başına kalır, salon boşalınca yarım cümleler çalar; film yanınca bütün kumpanya girer. */
  private muzikle() {
    const q = this.q, D = this.durdu ? [0, 0, 0, this.durdu === 1 ? 1 : 0] : q < Z.sayac ? [0, 0.55, 0, 0] : q < Z.kayip + 3.4 ? [1, 0, 0, 1] : q < Z.kayip + 4.2 ? [0.25, 0, 0, 1] : q < Z.kayip + 6 ? [1, 0, 0, 1] : q < Z.cekis + 0.4 ? [0, 1, 0, 1] : q < Z.k6 ? [1, 0, 0, 1] : q < Z.yanis ? [0, 0.9, 0, 0.8] : q < Z.kavus + KV.dal ? [0, 0, 0, 0] : q < Z.kavus + KV.bul ? [0, 0.7, 0, 0] : q < Z.kavus + KV.pat ? [0, 0, 0.32, 0] : q < Z.renk ? [0, 0, 0.8, 0] : q < Z.renk + 5 ? [0, 0, 0.55, 0] : [0, 0, 1, 0];
    calar.sazlar('f', { canli: D[0], huzun: D[1], renk: D[2], film: D[3] * (q < Z.sokak ? 0.9 : q > Z.kayip + 5 && q < Z.cekis + 0.4 ? 0.1 : q >= Z.k6 ? 0.1 : 0.42) }, q < Z.sayac ? 1.2 : q > Z.renk ? 1.5 : q > Z.kavus ? 0.6 : 0.5);
  }
  private sesler() {
    this.muzikle();
    const g = (a: number) => this.gecti(a), c = (ad: string, h = 1, v = 1) => calar.cal(ad, h, v); for (let i = 0; i < 13; i++) if (g(0.4 + i * 0.12)) c('harf', 2 ** (([0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)) / 12) * 0.7, 0.3); if (g(2.3)) c('bayrak', 1, 0.9);
    if (g(Z.sokak + 3)) c('kanat', 1.4, 0.6); if (g(Z.sokak + 7.6)) c('hatira', 1, 0.8); if (g(Z.sokak + 8.8)) c('kapiAcildi', 0.9, 0.5); if (g(Z.kulis + 1.8) || g(Z.kulis + 8.4)) c('alkis13', 1, 0.5); if (g(Z.kulis + 3.2)) c('pasaKapti', 1.2, 0.5); if (g(Z.kulis + 3.3)) c('sapkaKondu', 1.5, 0.7); if (g(Z.kulis + 7.6 + REV.kon - REV.sol)) c('sapkaDondu', 1.4, 0.7);
    if (g(Z.kayip + 1.6)) c('trampet13', 1, 0.7); if (g(Z.kayip + 3.2)) c('at', 0.8); if (g(Z.kayip + 4.25)) c('puf', 0.9, 0.7); if (g(Z.kayip + 4.5)) c('cosku13', 1, 0.7); if (g(Z.kayip + 7.3)) c('oksuruk13'); if (g(Z.kayip + 8.4)) c('mirilti13', 1, 0.7);
    if (g(Z.bos + 1)) c('parmaklar', 1.2, 0.8); if (g(Z.bos + 2.5)) c('arar12', 1, 0.8); if (g(Z.bos + 4.2)) c('bosEl13', 1, 0.9); for (let i = 0; i < 6; i++) if (g(Z.bos + 2.2 + i * 0.5)) c('adim', 1.3, 0.8); if (g(Z.bos + 5.5)) c('zipla', 1.3, 0.7); if (g(Z.bos + 5.95)) c('indi', 1.4, 0.7); if (g(Z.bos + 8.6)) c('nazik9', 1.1, 0.8);
    if (g(Z.kenar + 0.95)) c('zipla', 1.2); if (g(Z.kenar + 1.6)) { c('cik', 0.8); c('puf', 1.3, 0.6); } if (g(Z.kenar + 1.8)) c('irkildi', 1.2, 0.8); if (g(Z.kenar + 3)) c('elBuldu', 1, 0.8); if (g(Z.cekis + 0.5)) { c('pat13', 1, 0.8); c('cik', 1.2); } if (g(Z.cekis + 1.9)) { c('foto9', 1, 0.9); c('tekAlkis13'); } if (g(Z.cekis + 6.3)) { c('bayrak', 0.9, 0.7); c('alkis13', 1, 0.5); }
    if (g(Z.yanis)) c('sonme', 0.7); if (g(Z.kavus + KV.bul)) c('nazik9', 1, 0.8); if (g(Z.kavus + KV.cek + 0.1)) c('cek13', 0.9, 0.6); if (g(Z.kavus + KV.cek + 1.1)) c('cek13', 1.1, 0.5); if (g(Z.kavus + KV.pat)) { c('pat13', 1, 0.7); c('cosku13', 1, 0.5); } if (g(Z.kavus + KV.sar - 0.4)) c('zipla', 1.1, 0.5); if (g(Z.kavus + KV.sar + 0.1)) c('kalp13', 1, 0.8); for (let i = 0; i < 3; i++) if (g(Z.renk + 2.5 + i * 0.55)) c('harf', 0.84 * 2 ** ([0, 4, 7][i] / 12), 0.2); if (g(Z.renk + 6.4)) c('alkis13', 1, 0.45); if (g(Z.renk + 8.2)) c('cosku13', 1.05, 0.8); if (g(Z.jenerik - 1.2)) c('sahne', 0.9, 0.9); if (g(Z.jenerik + 8.4)) c('kalp13'); if (g(Z.jenerik + 10.9)) c('buldu12', 1, 0.8);
  }
}
