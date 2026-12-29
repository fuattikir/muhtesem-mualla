import * as Phaser from 'phaser';
import type { Dunya } from '../oyun/dunya';
import type { Poz } from '../cizim/mualla';
import { CEK, CIK, DOKUN, DUR_ACIK, HAVA, SELAM, SEVIN, YUZ } from '../cizim/pozlar';
import { calar, karis, Parcaciklar, PX, sinirla } from './ortak';
import { ElPlan, IctenPlan, SalonPlan } from './planlar13';
import { ara, yum } from './yoldas';

type Resim = Phaser.GameObjects.Image; type Poze = [string, (t: number) => Poz, number]; type Kam = { x: number; gorus: number; ky: number; plan: string };
const X = 30000, KOYU = 0x151d38, GUL = 0xe07088, SB = 0.8, MASA = 0.74, TY = -47, H0 = 0.74, { sin, cos, abs, min, max, PI, hypot, atan2 } = Math, AX = X + 8, MX = X + 86, SX = X - 98;
const acik = (f: (t: number) => Poz) => (t: number): Poz => ({ ...f(t), mendil: false }), V2 = Phaser.Math.Vector2;
/** Şapkanın ağzının yüksekliği; h: şapkanın o anki boyu. */
const agiz = (h: number) => TY - 54 * h;
/**
 * Dönüm noktaları (saniye). DUR'dakiler oyuncunun dokunuşunu bekler; büyük harfle bitenler (K, S, A) planın değiştiği anlardır.
 * Salon sessiz, Mualla tek başına. Elini şapkaya sokar, boş çıkar; bir daha dener, dostlar geri gelir. Biri eksiktir: kulağından yakalar, durur, bırakır.
 * Şapkanın içinden bakınca yukarıda onun eli vardır. Eller tutuşur, sihirbaz çıkar; salon önce tek kişiyle, sonra bütün olarak alkışlar. En sonda boş sahnede oyuncak tramvayın farı yanar.
 */
const Z = {
  cik: 0.75, kondu: 1.35, oksur: 2.1, sok: 3.3, bos: 4.05, avucK: 4.4, avucS: 6.2, daha: 6.6, uc: 7.2, el: 8, pasa: 9.3, kiz: 10.3, tram: 11.3, vapur: 12.4, iner: 14.9, eksik: 15.5, kol: 16.7, kulak: 17.3, dur: 18.5, yuzK: 18.75, birak: 20.9, yuzS: 21.1, saklan: 21.5,
  ictenA: 22.7, uzat: 24.2, dost: 25.6, elCik: 25.4, elDur: 26.6, elK: 27.9, deg: 29.5, tut: 30, elS: 32.2, cikar: 32.4, sikis: 32.95, pat: 33.75, atla: 34.7, indi: 35.3, salonA: 36.3, ilk: 37.2, hepsi: 39.7, salonS: 42.3,
  git: 42.5, giydi: 43.9, yuz: 44.6, donus: 45.7, selam: 46.6, ip: 47.8, bez: 48.25, at: 50.2, dolu: 51.45, gece: 52.3, far: 54.2, can: 54.9, duman: 55.9, son: 56.6, uyku: 58.6, perde: 60.2,
};
const DUR: [number, string][] = [[Z.sok, 'elini sok'], [Z.daha, 'bir daha'], [Z.uzat, 'elini uzat'], [Z.selam, 'selam ver'], [Z.at, 'şapkanı at']];

/** Oyunun son sahnesi: numaranın öbür yarısı. */
export class SonSahne {
  private on: Resim[]; private karart: Phaser.GameObjects.Rectangle; private huzme: Resim; private yer: Resim; private isin: Resim; private arka: Resim; private onu: Resim; private seyirci: { a: Phaser.GameObjects.TileSprite; b: Phaser.GameObjects.TileSprite; y: number }[];
  private pasa: Resim; private hanim: Resim; private tram: Resim; private gemi: Resim; private kulak: Resim; private bas: Resim; private serit: Phaser.GameObjects.Graphics; private sb: Resim; private eldiven: Resim; private dugum: Resim; private bez: Resim; private ip: Phaser.GameObjects.Graphics; private ampul: { g: Resim; h: Resim; x: number; y: number }[];
  private icten: IctenPlan; private eller: ElPlan; private salon: SalonPlan; private lamba: Resim; private far: Resim; private lambaIsik: Resim; private guller: Resim[];
  private ic: Resim; private siyah: Phaser.GameObjects.Rectangle; private bant: Phaser.GameObjects.Rectangle[]; private sonYazi: Phaser.GameObjects.Text[];
  private saat = 0; private basilan: number[] = []; private bekT = 0; private alkis = 0; private alkisT = 0; private gul = 0; private ezil = 0; private ex = 0; private ey = 0; private kalpT = 0; private atilan: Resim[] = []; bak: [number, number] = [-0.7, 0.4]; /** Şapka yeniden başında. */ sapkali = false;

  constructor(private s: Phaser.Scene, private d: Dunya, private p: Parcaciklar) {
    const im = (ad: string, z: number, at = 'cikis') => s.add.image(0, 0, at, ad).setScale(PX).setDepth(z).setVisible(false), isik = (x: number, y: number, z: number, a: number) => s.add.image(x, y, 'isikDip').setDepth(z).setBlendMode(Phaser.BlendModes.ADD).setAlpha(a);
    s.add.rectangle(X, 0, 4000, 2400, 0x120812).setDepth(-6); s.add.image(X - 500, -372, 'sahne13').setOrigin(0, 0).setScale(1 / 1.8).setDepth(-5.5); this.on = [0, 1].map((i) => s.add.image(X + (i ? 500 : -500), -372, 'perdeY13').setOrigin(i ? 1 : 0, 0).setScale(0.5).setFlipX(!!i).setDepth(6.96));
    this.karart = s.add.rectangle(X, 0, 4000, 2400, 0x0a0714).setDepth(6.9); this.huzme = im('isik', 7, 'dekor').setVisible(true).setOrigin(0.5, 0).setPosition(X + 20, -420).setDisplaySize(430, 452); this.yer = isik(X + 20, 6, 7.02, 0.7).setScale(2.3, 0.34); this.isin = isik(X, -110, -5.2, 0).setScale(7, 4);
    im('masa13', 9.5).setVisible(true).setOrigin(0.5, 74 / 84).setPosition(X, 2).setScale(PX * MASA); this.arka = im('sahSapkaA', 9.6).setOrigin(0.5, 22 / 88); this.onu = im('sahSapkaO', 9.7).setOrigin(0.5, 22 / 88);
    this.seyirci = [[-2, 0.8, 0x8a78ac], [18, 0.95, 0x6a5a88], [44, 1.14, 0x4a3d66]].map(([y, k, r], i) => { const kat = (ad: string) => s.add.tileSprite(X - 900 + i * 90, y, 1800 / k, 120, ad).setOrigin(0, 0).setTileScale(1 / 2.4).setScale(k).setDepth(12 + i * 0.1).setTint(r); return { a: kat('seyirciA13'), b: kat('seyirciB13').setVisible(false), y }; });
    this.pasa = im('pasa2', 9.9, 'dekor').setScale(PX * 0.62); this.hanim = im('hanim_gul', 9.2, 'ekip').setOrigin(66 / 136, 166 / 172).setScale(PX * 0.62); this.tram = im('oyTram0', 9.75).setOrigin(78 / 188, 108 / 116); this.gemi = im('oyGemi0', 9.75).setOrigin(80 / 168, 126 / 132);
    this.kulak = im('kulak13', 9.69).setOrigin(9 / 76, 26 / 48); this.bas = im('sbBas0', 9.65).setOrigin(0.5, 66 / 104); this.serit = s.add.graphics().setDepth(9.66); this.sb = im('sb_el2', 9.65).setOrigin(0.5, 230 / 240); this.eldiven = im('eldivenB', 10.4).setOrigin(38 / 84, 60 / 104); this.dugum = im('dugum13', 10.45).setOrigin(0.5, 20 / 60);
    this.bez = im('bez13', 6.6).setOrigin(236 / 474, 0); this.ip = s.add.graphics().setDepth(6.7); this.ampul = [...Array.from({ length: 13 }, (_, i): [number, number] => [-216 + i * 36, 14]), ...[52, 90, 128].flatMap((y): [number, number][] => [[-216, y], [216, y]])].map(([x, y]) => ({ g: im('ampul0', 6.65), h: isik(0, 0, 6.66, 0.8).setScale(0.13).setVisible(false), x, y }));
    this.icten = new IctenPlan(s, p); this.eller = new ElPlan(s, p); this.salon = new SalonPlan(s, p, d.cikis!.s.tramvay.yolcular.filter((_, i) => d.cikis!.yolcular[i] >= 0).map((q) => q.ad));
    this.lamba = im('lamba13', 9.1).setOrigin(0.5, 158 / 166).setPosition(X + 168, -4).setScale(PX * 0.72).setTint(0xa79cc0); this.lambaIsik = isik(X + 168, -94, 9.05, 0).setTint(0xffd9a0).setScale(1.3); this.far = isik(0, 0, 9.8, 0).setTint(0xfff0b8).setScale(0.2); this.guller = [-150, -92, 64, 190, -214].map((x, i) => im('gul13', 9.15).setPosition(X + x, -3 + (i % 3) * 6).setAngle([80, -70, 96, -100, 60][i]).setScale(PX * 0.7));
    this.ic = s.add.image(0, 0, 'sapkaIc13').setScrollFactor(0).setDepth(29.2).setVisible(false); this.siyah = s.add.rectangle(0, 0, 10, 10, 0x05060f).setOrigin(0, 0).setScrollFactor(0).setDepth(29.3); this.bant = [0, 1].map((i) => s.add.rectangle(-2, 0, 10, 10, 0x05060f).setOrigin(0, i).setScrollFactor(0).setDepth(28.6));
    const yazi = (m: string, b: number, r: string) => s.add.text(0, 0, m, { fontFamily: "'Josefin Sans', sans-serif", fontStyle: '700', fontSize: `${b}px`, color: r, resolution: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(29.5).setAlpha(0); this.sonYazi = [yazi('Son', 58, '#F4B52F'), yazi('MUHTEŞEM MUALLA', 14, '#FBF7EC')];
  }

  // --- Oyuncunun payı ---
  /** Saati ilerletir; dokunuş bekleyen anlarda durur, çok beklenirse kendi geçer. */
  akit(q: number, dt: number, kendi: boolean) {
    this.saat += dt; const n = this.basilan.length, D = DUR[n]; if (!D || q + dt < D[0]) { this.bekT = 0; return q + dt; }
    if (!this.bekT) this.bekT = this.saat; if (this.saat - this.bekT > (kendi ? 0.9 : 6)) { this.basilan.push(this.saat); this.bekT = 0; } return this.basilan.length > n ? D[0] + 0.001 : D[0];
  }
  /** Az erken dokunan da sayılır: hiçbir dokunuş boşa gitmez. */
  dokun(ilkKez: boolean) { if (!this.bekT) return ilkKez || this.saat - (this.basilan.at(-1) ?? -9) < 1.4; if (this.saat - this.bekT > 0.08) { this.basilan.push(this.saat); this.bekT = 0; } return true; }
  get siradaki() { const D = DUR[this.basilan.length]; if (!this.bekT || !D) return undefined; const alt = D[0] >= Z.selam, ic = D[0] === Z.uzat; return { x: ic ? IctenPlan.X + 82 : AX, y: ic ? 40 : alt ? 8 : -114, alt, yazi: D[1], dugme: 'sapka' as const }; }

  bitis(q: number, once: number, t: number, dt: number, sabitEn: number, oran: number) {
    const { p, s, d } = this, gecti = (a: number) => once < a && q >= a, u01 = (a: number, b: number) => sinirla((q - a) / (b - a), 0, 1), e = (a: number, b: number) => yum(u01(a, b)), W = sabitEn * oran + 4, arasi = (a: number, b: number) => q >= a && q < b;
    const plan = arasi(Z.avucK, Z.avucS) ? 'avuc' : arasi(Z.yuzK, Z.yuzS) ? 'yuz' : arasi(Z.ictenA, Z.elK) ? 'icten' : arasi(Z.elK, Z.elS) ? 'eller' : arasi(Z.elS, Z.salonA) ? 'cikis' : arasi(Z.salonA, Z.salonS) ? 'salon' : q >= Z.salonS && q < Z.dolu ? 'final' : q >= Z.dolu ? 'gece' : q < Z.avucK ? 'acilis' : q < Z.yuzK ? 'orta' : 'birakti', gece = plan === 'gece';
    // Şapka: içinden geçenle esner
    this.ezil = max(0, this.ezil - dt * 2.4); const kabar = (a: number, k: number) => k * e(a - 0.35, a) * (1 - e(a + 0.1, a + 0.45)), h = H0 + kabar(Z.el, 0.12) + kabar(Z.pasa, 0.1) + kabar(Z.kiz, 0.16) + kabar(Z.tram, 0.14) + kabar(Z.vapur, 0.2) + 0.2 * e(Z.kulak - 0.3, Z.kulak + 0.3) * (1 - e(Z.saklan + 0.3, Z.saklan + 0.9)) + 0.26 * e(Z.elS, Z.cikar + 0.4) * (1 - e(Z.atla, Z.atla + 0.4)), RY = agiz(h), AY = RY + 4;
    const asilir = arasi(Z.kulak, Z.dur), elini = [Z.sok, Z.daha].some((a) => q > a && q < a + 0.55) || arasi(Z.el + 0.6, Z.vapur) && [Z.pasa, Z.kiz, Z.tram, Z.vapur].some((a) => q > a - 0.45 && q < a) || arasi(Z.kol, Z.kulak), sikis = arasi(Z.sikis, Z.pat), titre = (q < Z.cik ? 1 : 0) + (elini ? 1.1 : 0) + (asilir ? 1.4 : 0) + (sikis ? 1.6 : 0), z1 = sin(this.ezil * 9) * this.ezil * 0.24, sx2 = h * (1 - z1 * 0.7), sy2 = h * (1 + z1), sv = q < Z.selam - 0.55;
    for (const g of [this.arka, this.onu]) g.setVisible(sv).setPosition(AX + titre * 1.3 * sin(t * 58), TY - 54 * sy2).setScale(PX * sx2, PX * sy2).setAngle(titre * 1.2 * sin(t * 47));
    const patla = (n: number, g = 1) => { p.konfeti(AX, AY, n, g); for (let i = 0; i < 6; i++) p.at('yildiz', AX, AY, { vx: cos(-PI * (0.15 + 0.14 * i)) * 230 * g, vy: sin(-PI * (0.15 + 0.14 * i)) * 230 * g, ag: 260, omur: 0.7, don: 300, olcek: 0.6, derinlik: 9.8 }); this.ezil = 1; };
    const dans = q > Z.vapur + 0.9 && q < Z.eksik;

    // --- Müzik: dönen kendi çalgısını getirir; biri eksikken çekilir, kulağı tutunca susar; eller tutuşunca kutu ve keman, sihirbaz çıkarken hepsi. Salonda sessizlik, sonra yürüyüş ---
    { const k = arasi(Z.dur, Z.tut) || q > Z.indi + 0.1 ? 0 : q > Z.kol ? (q > Z.tut ? 1 : 0.16) : q > Z.eksik ? 0.45 : 1, v = (a: number, b: number) => (q > Z.tut ? (q > b ? k : 0) : q > a ? k : 0); calar.sazlar('s', { kutu: q > Z.uc ? k * (q > Z.tut ? 1.2 : 1) : 0, el: v(Z.el, Z.tut), pasa: v(Z.pasa, Z.cikar), kiz: v(Z.kiz, Z.sikis), tram: v(Z.tram, Z.pat), vapur: v(Z.vapur, Z.pat) }, arasi(Z.dur, Z.tut) || q > Z.indi ? 0.16 : 0.8); }
    if (arasi(Z.uzat + 0.8, Z.tut) && (this.kalpT -= dt) < 0) { this.kalpT = q > Z.elK ? 0.86 : 1.05; calar.cal('kalp13', 1, q > Z.elK ? 1 : 0.7); }

    // --- Işık ---
    const acilan = max(0, 0.1 * e(Z.el, Z.el + 0.6) + 0.1 * e(Z.pasa, Z.pasa + 0.6) + 0.12 * e(Z.kiz, Z.kiz + 0.5) + 0.14 * e(Z.tram, Z.tram + 0.8) + 0.18 * e(Z.vapur, Z.vapur + 0.8) - 0.52 * e(Z.eksik, Z.kol)), tam = 0.4 * e(Z.pat, Z.pat + 0.4) + 0.6 * e(Z.salonS - 0.2, Z.salonS), koyu = gece ? 0.86 : ara(0.93 - acilan, 0, tam);
    this.karart.setAlpha(koyu); this.huzme.setVisible(!gece).setAlpha((0.3 + 0.5 * koyu) * (1 - 0.7 * tam)); this.yer.setVisible(!gece).setAlpha(0.35 + 0.4 * koyu); this.isin.setAlpha(gece ? 0 : 0.3 * tam * (1 + 0.1 * sin(t * 2))); this.on.forEach((g) => g.setTint(gece ? 0x2a2038 : karis(0x3a2c44, 0xffffff, min(1, acilan * 0.9 + tam))));
    // Seyirci arkadan: yalnız genel planlarda
    const hedefA = q > Z.salonS - 0.1 ? 1 : q > Z.eksik ? 0 : q > Z.vapur + 0.7 ? 0.85 : q > Z.tram + 0.6 ? 0.55 : q > Z.kiz + 0.3 ? 0.34 : 0; this.alkis += (hedefA - this.alkis) * (1 - Math.exp(-dt * 5)); if (((this.alkis > 0.15 && plan !== 'salon') || (plan === 'salon' && q > Z.hepsi)) && (this.alkisT -= dt) < 0 && q < Z.dolu) { this.alkisT = 1.05; calar.cal('alkis13', 0.96 + 0.08 * Math.random(), q > Z.hepsi ? 1.15 : this.alkis * 0.9); }
    this.seyirci.forEach((w, i) => { const v = this.alkis > 0.3 + i * 0.12, y = w.y - tam * 2 - this.alkis * (3.4 + 2 * tam) * abs(sin(t * (7.5 + i) + i * 1.7)); w.a.setVisible(!gece && !v).setY(y + 1.2 * sin(t * 0.9 + i)); w.b.setVisible(!gece && v).setY(y); });
    if (gecti(0.3)) calar.cal('arar12', 1.2, 0.5); if (gecti(Z.cik)) { patla(16, 1.3); calar.cal('cik'); } if (gecti(Z.kondu)) { calar.cal('indi'); p.toz(MX - 10, 0, 1); p.toz(MX + 10, 0, -1); } if (gecti(Z.oksur)) calar.cal('oksuruk13'); if (gecti(Z.oksur + 0.6)) calar.cal('gicirti13');
    if (gecti(Z.sok + 0.02)) calar.cal('arar12', 0.94); if (gecti(Z.bos)) calar.cal('bos12'); if (gecti(Z.avucK + 0.9)) calar.cal('gicirti13', 0.8, 0.7); if (gecti(Z.daha + 0.02)) calar.cal('arar12', 1); if (gecti(Z.uc)) { calar.cal('buldu12', 0.8); calar.cal('cek13', 1); p.konfeti(AX + 20, AY - 10, 5, 0.6); } if (gecti(Z.uc + 0.4)) calar.cal('cek13', 1.15);

    // --- Dostlar ---
    this.dostlar(q, t, dt, gecti, e, u01, RY, AY, patla, dans, gece); this.sihirbaz(q, t, dt, gecti, e, u01, h, RY, patla, gece);

    // --- Öteki planlar ---
    if (plan === 'icten') this.icten.ciz(t, dt, u01(Z.uzat + 0.1, Z.uzat + 1), u01(Z.dost, Z.dost + 0.7), u01(Z.elCik, Z.elDur) * 0.72 + 0.28 * e(Z.elK - 0.6, Z.elK), e(Z.elDur - 0.1, Z.elDur + 0.2) * (1 - e(Z.elK - 0.7, Z.elK - 0.3))); else this.icten.gor(false);
    if (plan === 'eller') this.eller.ciz(t, dt, q - Z.elK, Z.deg - Z.elK, Z.tut - Z.elK, e(Z.elS - 0.7, Z.elS)); else this.eller.gor(false);
    if (plan === 'salon') this.salon.ciz(t, dt, q - Z.salonA, Z.ilk - Z.salonA, Z.hepsi - Z.salonA); else this.salon.gor(false);
    if (gecti(Z.elCik)) calar.cal('buldu12', 0.62, 0.5); if (gecti(Z.deg)) calar.cal('buldu12', 1.2, 0.5); if (gecti(Z.tut)) { calar.cal('elTuttu13'); s.cameras.main.shake(180, 0.002); } if (gecti(Z.ilk)) calar.cal('tekAlkis13', 1, 1.1); if (gecti(Z.ilk + 1.15)) calar.cal('tekAlkis13', 1.12, 1.2); if (gecti(Z.ilk + 1.75)) calar.cal('tekAlkis13', 1.2, 1.2); if (gecti(Z.hepsi)) { calar.cal('zafer13'); s.cameras.main.shake(300, 0.003); }

    // --- Boş sahne: yanık bırakılmış tek ampul, masada uyuyan iki oyuncak ---
    this.lamba.setVisible(gece); this.lambaIsik.setAlpha(gece ? 0.3 + 0.015 * sin(t * 3.1) : 0); for (const g of this.guller) g.setVisible(gece).setTint(0x8a7a9a); { const y = arasi(Z.far, Z.uyku), titrek = q < Z.far + 0.5 ? (sin(t * 47) > 0.1 ? 1 : 0.1) : 1; this.far.setAlpha(y ? 0.75 * titrek : 0.75 * (1 - e(Z.uyku, Z.uyku + 0.3)) * (gece && q > Z.uyku ? 1 : 0)).setPosition(this.tram.x + 25, this.tram.y - 9); }
    if (gecti(Z.far)) calar.cal('kurma13', 1.1, 0.5); if (gecti(Z.can)) calar.cal('can', 2, 0.5); if (gecti(Z.duman)) { calar.cal('veda0', 2.6, 0.5); for (let i = 0; i < 4; i++) p.at('duman1', this.gemi.x - 1, this.gemi.y - 40, { vy: -26 - i * 9, vx: 5 + i * 3, omur: 1.6, olcek: 0.2, buyu: 0.9, derinlik: 9.8 }); }

    // --- Şapka oyuncuya uçar, içi ekranı kaplar; kararır, boş sahne açılır, "Son" yazar ---
    { const a = Z.at + 0.32, w = u01(a, Z.dolu), k = 0.05 + 5.4 * w * w * w; if (gecti(Z.at + 0.3)) { calar.cal('at', 0.8); calar.sondur('zafer13', 0.35); calar.cal('son13'); } this.ic.setVisible(arasi(a, Z.dolu + 0.3)).setPosition(ara(sabitEn / 2 + 30, sabitEn / 2, w) * oran, ara(120, 165, w) * oran - 60 * sin(PI * min(1, w * 1.6)) * oran).setScale((k * oran) / 1.6).setAngle(-520 * w * (1.2 - 0.2 * w));
      const kap = q < 1 ? 1 - e(0.05, 0.9) : e(Z.dolu - 0.12, Z.dolu + 0.16) * (1 - e(Z.gece, Z.gece + 1.1)); this.siyah.setVisible(kap > 0).setAlpha(kap).setDisplaySize(W, 340 * oran); this.sonYazi.forEach((y, i) => { const h2 = e(Z.son + i * 0.6, Z.son + 0.9 + i * 0.6); y.setAlpha(h2).setPosition((sabitEn / 2) * oran, (i ? 104 : 66) * oran).setScale(oran * (1.08 - 0.08 * h2)); });
      const b = 21 * oran * (e(0.9, 1.8) * (1 - e(Z.salonS - 0.1, Z.salonS + 0.7)) + e(Z.dolu, Z.dolu + 0.1)); const T = 40 * oran; this.bant.forEach((g, i) => g.setVisible(b > 0.1).setSize(W + 2 * T, b + T).setDisplaySize(W + 2 * T, b + T).setPosition(-T, i ? 340 * oran + T : -T)); } // ekran sarsılınca kenarı açılmasın diye dışarı taşar

    const M = this.mualla(q, t, gecti, e, u01, arasi, elini); return { ...M, ex: 0, ey: 0, el: false, kapa: (_i: number) => 0.2, aci: 0, z: 10.4, olcek: 0.8, perde: Z.perde, kam: this.kamera(q, plan, e) };
    void d; void hypot;
  }

  /** Her planın kendi çerçevesi vardır ve içinde usulca ilerler. */
  private kamera(q: number, plan: string, e: (a: number, b: number) => number): Kam {
    const sec = (l: [number, number, number, number][]): Kam => { let [, g, x, y] = l[0]; for (const [a, g2, x2, y2] of l.slice(1)) { const w = e(a, a + 1.1); g = ara(g, g2, w); x = ara(x, x2, w); y = ara(y, y2, w); } return { x: X + x, gorus: g, ky: y - g / 2, plan }; }, u = (a: number, b: number) => sinirla((q - a) / (b - a), 0, 1);
    switch (plan) {
      case 'acilis': return sec([[0, 400, 20, -108], [1.6, 300, 34, -82]]);
      case 'avuc': return { x: MX - 6, gorus: ara(106, 90, u(Z.avucK, Z.avucS)), ky: -68 - ara(106, 90, u(Z.avucK, Z.avucS)) / 2, plan };
      case 'orta': return sec([[Z.avucS, 260, 40, -74], [Z.el, 300, 30, -88], [Z.kiz, 330, -14, -92], [Z.tram, 300, -6, -84], [Z.iner, 360, 10, -100], [Z.eksik, 280, 10, -84], [Z.kol, 236, 26, -80]]);
      case 'yuz': return { x: AX + 30, gorus: ara(142, 126, u(Z.yuzK, Z.yuzS)), ky: -103 - ara(142, 126, u(Z.yuzK, Z.yuzS)) / 2, plan };
      case 'icten': { const g = ara(128, 112, u(Z.ictenA, Z.elK)); return { x: IctenPlan.X, gorus: g, ky: ara(12, 23, e(Z.elCik - 0.4, Z.elCik + 0.8)) - g / 2, plan }; }
      case 'eller': { const g = ara(148, 120, yum(u(Z.elK, Z.tut))) + 26 * e(Z.tut + 0.5, Z.elS); return { x: ElPlan.X, gorus: g, ky: -2 - 10 * e(Z.elS - 0.7, Z.elS) - g / 2, plan }; }
      case 'cikis': return sec([[Z.elS, 226, 30, -88], [Z.sikis, 296, 12, -116], [Z.atla + 0.3, 306, -8, -104]]);
      case 'salon': { const w = e(Z.hepsi - 0.1, Z.hepsi + 1.3), g = ara(ara(210, 178, u(Z.salonA, Z.hepsi)), 372, w); return { x: SalonPlan.X, gorus: g, ky: ara(82, -26, w) - g / 2, plan }; }
      case 'final': return sec([[Z.salonS, 420, 0, -128], [Z.git, 236, -92, -84], [Z.donus + 0.4, 420, 0, -128], [Z.ip - 0.2, 376, 0, -146]]);
      case 'gece': { const g = ara(220, 172, yum(u(Z.gece, Z.uyku))); return { x: X + 8, gorus: g, ky: -88 - g / 2, plan }; }
      default: return sec([[Z.yuzS, 236, 26, -80], [Z.saklan, 210, 30, -78]]);
    }
  }

  private dostlar(q: number, t: number, dt: number, gecti: (a: number) => boolean, e: (a: number, b: number) => number, u01: (a: number, b: number) => number, RY: number, AY: number, patla: (n: number, g?: number) => void, dans: boolean, gece: boolean) {
    const { p, s } = this, sevinc = q > Z.pat && !gece;
    // Mendilin ucu: bağladığı söz. Çekilir, ucunda Eldiven vardır
    { const L = this.serit.clear(), v = q > Z.uc && q < Z.el + 0.16, u = e(Z.uc, Z.uc + 0.3), cek = e(Z.uc + 0.3, Z.el), hx = MX - 36 + 12 * cek, hy = -68 - 12 * cek; if (v) { const n = Array.from({ length: 9 }, (_, i) => { const w = i / 8; return new V2(ara(AX + 2, ara(AX + 14, hx, u), w), ara(RY + 5, ara(RY - 8, hy, u), w) + 6 * sin(w * PI * 2 + t * 6) * (1 - cek)); }); for (const [w, r] of [[12, KOYU], [7.6, GUL]]) L.lineStyle(w, r, 1).strokePoints(n); } }
    if (gecti(Z.el)) { patla(14, 1.2); calar.cal('elTuttu13', 1.12, 0.7); calar.cal('cik', 1.1); }
    { const a = Z.el, u = u01(a, a + 0.7), v = q >= a && q < Z.giydi && !gece && !(q > Z.yuzK && q < Z.yuzS), g = e(Z.git, Z.giydi - 0.2), isaret = q > Z.eksik + 0.2 && q < Z.kol + 0.6, ox = q < a + 1.5 ? MX - 6 + 34 * cos((q - a) * 3.4) : isaret ? AX - 70 : X + 186 + 10 * sin(t * 0.9), oy = q < a + 1.5 ? -132 + 16 * sin((q - a) * 6.8) : isaret ? -110 + 6 * sin(t * 9) : -132 + 7 * sin(t * 2.1), hx = ara(ox, SX - 44, g), hy = ara(oy, -92, g), k = 1 - Math.exp(-dt * 8);
      if (gecti(a)) { this.ex = AX; this.ey = AY; } this.ex += (hx - this.ex) * k; this.ey += (hy - this.ey) * k; const x = u < 1 ? ara(AX, this.ex, u) : this.ex, y = u < 1 ? ara(AY, this.ey, u) - 60 * sin(PI * u) : this.ey, b = ara(ara(1.75, 1.25, e(Z.kol, Z.kulak)), 0.8, g) * (0.4 + 0.6 * min(1, u * 2)), ac = isaret ? 112 : 10 * sin(t * 2.3) - 24 * g, r = (ac * PI) / 180, px = -3.4 * b, py = -15 * b;
      this.eldiven.setVisible(v).setPosition(x, y).setScale(PX * b * 0.57).setAngle(ac); this.dugum.setVisible(v).setPosition(x + px * cos(r) - py * sin(r), y + px * sin(r) + py * cos(r)).setScale(PX * 0.44 * b).setAngle(ac + 6 * sin(t * 6)); if (gecti(Z.eksik + 0.3)) calar.cal('dostTuttu', 0.8, 0.7); if (gecti(Z.git)) calar.cal('dev12', 1.3, 0.5);
      if (gecti(Z.giydi)) { calar.cal('degdi12'); p.konfeti(SX - 46, -90, 22, 1.4); for (let i = 0; i < 14; i++) p.at('yildiz', SX - 46, -90, { vx: cos(i * 0.45) * 170, vy: sin(i * 0.45) * 140, omur: 0.9, olcek: 0.6, don: 280, derinlik: 11 }); } }
    // Kurmalı oyuncaklar: tramvayla vapur masada şapkanın çevresinde döner, sonra yere iner; Paşa tramvayın damına biner
    const oyuncak = (g: Resim, ad: string, a: number, faz: number, yerX: number, geceX: number) => {
      const u = u01(a, a + 0.6), v = q >= a, f = (q - a) * 2.1 + faz, dx = 47 * cos(f), dy = 6.5 * sin(f), iner = u01(Z.iner + (faz ? 0.16 : 0), Z.iner + 0.6 + (faz ? 0.16 : 0)), w = yum(iner), kx = AX + dx, ky = TY + 1 + dy; let x = u < 1 ? ara(AX, AX + 47 * cos(faz), u) : ara(kx, X + yerX, w), y = u < 1 ? ara(AY, TY + 1 + 6.5 * sin(faz), u * u) - 62 * sin(PI * u) : ara(ky, 5, w * w) - 34 * sin(PI * w), don = u >= 1 && !iner ? sin(f) < 0 : false, k = 0.36, hop = sevinc && iner >= 1 ? 7 * abs(sin(t * 8 + faz)) : 0; if (gece) { x = X + geceX; y = TY + 1; }
      const uy = gece && (q < Z.far + (faz ? 1.4 : 0.1) || q > Z.uyku), gul = !uy && (gece || sevinc || dans || u < 1), zil = gece && q > Z.can + (faz ? 1 : 0) && q < Z.can + 0.5 + (faz ? 1 : 0) ? 4 * abs(sin((q - Z.can) * 12)) : 0; if (faz && gece) don = true;
      g.setVisible(v).setFrame(`${ad}${uy ? 2 : gul ? 1 : 0}`).setPosition(x, y - hop - zil).setFlipX(don).setOrigin(don ? 1 - (ad === 'oyTram' ? 78 / 188 : 80 / 168) : ad === 'oyTram' ? 78 / 188 : 80 / 168, ad === 'oyTram' ? 108 / 116 : 126 / 132).setScale(PX * k * (0.3 + 0.7 * min(1, u * 2.4))).setAngle(u < 1 ? 360 * u * (faz ? -1 : 1) : (u >= 1 && iner < 1 ? 2.5 * sin(t * 22) : 0) + (iner > 0 && iner < 1 ? 14 * sin(PI * iner) : 0) + (hop ? 5 * sin(t * 8) : 0)).setDepth(u < 0.24 ? 9.65 : gece ? 9.75 : u < 1 ? 9.9 : iner ? 9.92 : sin(f) < 0 ? 9.56 : 9.76).setTint(gece ? 0x9a90b8 : 0xffffff); return { x, y: y - hop - zil, don };
    };
    if (gecti(Z.pasa - 0.42)) calar.cal('arar12', 1.04); if (gecti(Z.kiz - 0.42)) calar.cal('arar12', 1.1); if (gecti(Z.tram - 0.42)) calar.cal('arar12', 1.16); if (gecti(Z.vapur - 0.42)) calar.cal('arar12', 1.22);
    if (gecti(Z.tram)) { patla(14, 1.2); calar.cal('can', 1.7, 0.8); calar.cal('kurma13', 1); } if (gecti(Z.tram + 0.6)) calar.cal('indi', 1.7, 0.7); if (gecti(Z.vapur)) { patla(16, 1.3); calar.cal('veda0', 2.1, 0.8); calar.cal('kurma13', 0.86); } if (gecti(Z.vapur + 0.6)) calar.cal('indi', 1.5, 0.8); if (gecti(Z.iner + 0.6)) { calar.cal('indi', 1.5); p.toz(X + 164, 4, 1); p.toz(X + 230, 4, -1); }
    const T = oyuncak(this.tram, 'oyTram', Z.tram, 0, 164, -28); oyuncak(this.gemi, 'oyGemi', Z.vapur, PI, 230, 32);
    { const a = Z.pasa, u = u01(a, a + 1), kon = u >= 1, bin = e(Z.tram + 0.7, Z.tram + 1.2), bx = ara(X - 58, T.x + (T.don ? 8 : -8), bin), by = ara(TY - 19, T.y - 48, bin) - 26 * sin(PI * bin), pa = -PI / 2 + u * PI * 1.9; if (gecti(a)) { patla(12); calar.cal('pasaUrktu', 0.9); calar.cal('kanat'); } if (gecti(a + 0.8)) calar.cal('tekAlkis13', 1, 0.7);
      this.pasa.setVisible(q >= a && !gece).setPosition(kon ? bx : ara(X, X - 58, yum(u)) + 110 * sin(PI * u) * cos(pa), kon ? by : ara(AY, TY - 19, yum(u)) - 120 * sin(PI * u)).setFrame(kon && (bin <= 0 || bin >= 1) ? (sin(t * 3) > 0.4 ? 'pasa1' : 'pasa0') : sin(t * 30) > 0 ? 'pasa2' : 'pasa3').setFlipX(kon ? !(bin >= 1 && T.don) : u < 0.5).setDepth(kon && bin >= 1 && q < Z.iner ? this.tram.depth + 0.01 : 9.93).setScale(PX * 0.6 * (0.4 + 0.6 * min(1, u * 3))); }
    { const a = Z.kiz, u = u01(a, a + 0.62), kon = u >= 1, sev = sevinc || dans, sel = q > Z.selam && q < Z.selam + 1.1; if (gecti(a)) { patla(14, 1.2); calar.cal('karo13'); } if (gecti(a + 0.62)) { calar.cal('indi', 1.3); p.toz(X - 176, 0, 1); }
      this.hanim.setVisible(q > a && !gece).setFrame(!kon ? 'hanim_gul' : q < a + 1.5 ? 'hanim_cep' : q > Z.kulak && q < Z.birak ? 'hanim_panik' : sev ? 'hanim_gul' : 'hanim_dur0').setPosition(ara(AX, X - 176, u), (kon ? 0 : ara(AY, 0, u * u) - 120 * sin(PI * u)) - (kon && sev ? 9 * abs(sin(t * 8.4)) : 0)).setAngle(kon ? (sel ? 16 : 0) : 360 * u).setScale(PX * 0.62 * (kon ? 1 : 0.4 + 0.6 * u)).setDepth(u < 0.16 ? 9.65 : u < 1 ? 9.9 : 9.2); }
    void s;
  }

  /** Sihirbaz şapkanın ağzından, ön kenarın arkasından çıkar: önce başı sığar, omuzları sıkışır, tıpa gibi fırlar. */
  private sihirbaz(q: number, t: number, dt: number, gecti: (a: number) => boolean, e: (a: number, b: number) => number, u01: (a: number, b: number) => number, h: number, RY: number, patla: (n: number, g?: number) => void, gece: boolean) {
    const { p, s } = this, asilir = q >= Z.kulak && q < Z.dur, KY = RY + 8.5 * h; if (gecti(Z.kol + 0.02)) calar.cal('arar12', 0.86); if (gecti(Z.kulak)) { calar.cal('kulak13'); calar.cal('trampet13', 1.5, 0.8); s.cameras.main.shake(160, 0.003); } if (gecti(Z.birak)) calar.cal('birakti13');
    { const ger = e(Z.kulak, Z.dur - 0.35), sak = e(Z.saklan, Z.saklan + 0.9), v = q >= Z.kulak - 0.05 && q < Z.saklan + 1, k = 0.78, hx = AX - 2, hy = ara(RY + 34, RY - 21, ger) + 62 * sak + (asilir ? 1.4 * sin(t * 40) : 0), tutar = q < Z.birak, ex = hx + 27, ey = hy + 1, el: [number, number] = [MX - 24 - 22, -112], L = hypot(el[0] - ex, el[1] - ey), geri = q - Z.birak, u = tutar ? max(0.4, L / 54) : max(0.3, 0.42 + 0.5 * Math.exp(-geri * 7) * cos(geri * 34)), bakis = q > Z.dur;
      this.bas.setVisible(v).setFrame(bakis ? 'sbBas1' : 'sbBas0').setPosition(hx, hy).setScale(PX * k * (1 - 0.1 * (1 - ger)), PX * k * (1 + 0.1 * (1 - ger))).setAngle(0); if (v) this.bas.setCrop(0, 0, 330, max(1, ((KY - hy) / (k * (1 + 0.1 * (1 - ger))) + 66) * 3)); this.kulak.setVisible(v && ger > 0.4 && ey < KY - 8).setPosition(ex, ey).setAngle(tutar ? (atan2(el[1] - ey, el[0] - ex) * 180) / PI : -4).setScale(PX * u, PX * 0.8 * (tutar ? 0.86 : 1)); }
    if (gecti(Z.cikar)) calar.cal('cek13', 0.8); if (gecti(Z.sikis + 0.05)) { calar.cal('cek13', 1); s.cameras.main.shake(700, 0.0016); } if (gecti(Z.pat)) { patla(30, 1.8); calar.cal('pat13', 1, 0.9); calar.cal('cik', 0.7); s.cameras.main.shake(260, 0.005); } if (gecti(Z.atla)) calar.cal('zipla', 0.8); if (gecti(Z.indi)) { calar.cal('indi', 0.7, 1.3); p.toz(SX - 14, 0, 1); p.toz(SX + 14, 0, -1); }
    const v = q - Z.cikar, a1 = yum(sinirla(v / 0.55, 0, 1)), w = sinirla((q - Z.pat) / 0.42, 0, 1), a2 = w <= 0 ? 0 : 1 + 2.2 * (w - 1) ** 3 + 1.2 * (w - 1) ** 2, sik = q < Z.pat ? 1 : 1 - a2, u = u01(Z.atla, Z.indi), kondu = u >= 1, iceride = q < Z.atla, yb = ara(ara(RY + 150, RY + 86, a1), RY + 30, a2) + (q > Z.sikis && q < Z.pat ? 2 * sin(t * 44) - 4 * u01(Z.sikis, Z.pat) : 0);
    const sel = q > Z.donus && q < Z.selam - 0.05, ipX = X - 318, yur = e(Z.selam + 1.05, Z.ip), geri = e(Z.at - 0.5, Z.at), cekiyor = q > Z.ip && q < Z.at, x = ara(ara(SX, ipX + 34, yur), SX - 20, geri), kos = (yur > 0 && yur < 1) || (geri > 0 && geri < 1);
    const kare = iceride ? (q < Z.pat ? 'el2' : 'sevin') : !kondu ? 'sevin' : cekiyor && yur >= 1 ? (q < Z.at - 0.5 ? 'ip' : 'iki') : q < Z.git + 0.1 ? 'goz' : q < Z.giydi ? 'uzat' : q < Z.yuz ? 'iki' : q < Z.donus ? 'yuz' : sel || (q > Z.selam && q < Z.selam + 1.1) ? 'selam' : 'iki', zip = kos ? 6 * abs(sin(t * 13)) : kare === 'iki' ? 6 * abs(sin(t * 8)) : kare === 'ip' ? 5 * sin(t * 7) : 0, gx = iceride ? 1 - 0.2 * sik : 1, gy = iceride ? 1 + 0.12 * sik : 1;
    this.sb.setVisible(q >= Z.cikar && !gece).setFrame(`sb_${kare}`).setPosition(kondu ? x : iceride ? AX : ara(AX, SX, u), (kondu ? 0 : iceride ? yb : ara(RY + 30, 0, u * u) - 76 * sin(PI * u)) - zip).setAngle(kondu ? (kare === 'goz' ? 3 * sin(t * 6) : 0) : iceride ? 0 : -26 * sin(PI * u)).setScale(PX * SB * gx, PX * SB * gy).setDepth(iceride ? 9.65 : kondu ? 9.9 : 10.2);
    if (iceride) this.sb.setCrop(0, 0, 570, max(1, (230 + (KY - yb) / (SB * gy)) * 3)); else if (this.sb.isCropped) this.sb.setCrop();
    if (gecti(Z.dolu)) for (const r of this.atilan) r.setVisible(false);
    // Perde ipi artık onda: afiş iner, ampuller birer birer yanar
    const by = ara(-640, -318, q < Z.bez ? 0 : 1 - Math.exp(-(q - Z.bez) * 5) * cos((q - Z.bez) * 9)); this.bez.setVisible(q > Z.bez - 0.1).setPosition(X, by).setAngle(gece ? 0 : 0.6 * sin(t * 1.6)); this.ip.clear(); if (q > Z.selam + 0.9 && !gece) { const c = kare === 'ip' ? 10 * sin(t * 7) : 0, n = new Phaser.Curves.QuadraticBezier(new V2(ipX + 60, -480), new V2(ipX + 52 + 8 * sin(t * 2), -260), new V2(ipX + 62, -70 + c)).getPoints(12); for (const [w2, r] of [[8, KOYU], [4.6, 0xedb648]]) this.ip.lineStyle(w2, r, 1).strokePoints(n); this.ip.fillStyle(KOYU, 1).fillCircle(ipX + 62, -64 + c, 8).fillStyle(0xc93a4e, 1).fillCircle(ipX + 62, -64 + c, 5.4); }
    if (gecti(Z.bez)) calar.cal('sahne'); if (gecti(Z.ip + 0.1)) calar.cal('cek13', 0.8); this.ampul.forEach((g, i) => { const v2 = q > Z.bez - 0.1, an = Z.bez + 0.55 + i * 0.045, yan = q > an && !gece; g.g.setVisible(v2).setPosition(X + g.x, by + g.y).setFrame(yan ? 'ampul1' : 'ampul0'); g.h.setVisible(v2 && yan).setPosition(X + g.x, by + g.y).setAlpha(0.6 + 0.3 * sin(t * 5 + i)); if (gecti(an)) calar.cal('esyaGeldi', 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5) / 3), 0.6); });
    if (q > Z.salonS && q < Z.dolu - 0.4 && (this.gul -= dt) < 0) { this.gul = 0.4; const gx2 = X + (Math.random() - 0.5) * 520, r = s.add.image(gx2, 60, 'cikis', 'gul13').setScale(PX * 0.8).setDepth(11.2), y = -4 - Math.random() * 14; this.atilan.push(r); s.tweens.add({ targets: r, x: gx2 + (Math.random() - 0.5) * 120, duration: 900 }); s.tweens.add({ targets: r, y: -150 - Math.random() * 90, duration: 420, ease: 'Quad.easeOut', yoyo: true, hold: 0, onComplete: () => { r.setY(y); s.tweens.add({ targets: r, alpha: 0, delay: 1700, duration: 400, onComplete: () => r.destroy() }); } }); s.tweens.add({ targets: r, angle: (Math.random() - 0.5) * 500, duration: 840 }); }
  }

  /** Mualla: masanın yanında, kulakları açık; şapkanın içinden bakınca yukarıda, selamda masanın üstünde. */
  private mualla(q: number, t: number, gecti: (a: number) => boolean, e: (a: number, b: number) => number, u01: (a: number, b: number) => number, arasi: (a: number, b: number) => boolean, elini: boolean): { m: { x: number; y: number; vy: number }; poz: Poze } {
    const { d, p } = this, avuc = DOKUN(0).aF, cek = CEK(0).aF, uzgun = (k: number, y = 0): Poz => ({ ...DUR_ACIK(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.12, b1: [-96, -104], b2: [-104, -96] }, bas: 11 + y, k: [-78, -46], k2: [-60, -50] });
    d.m.yon = q < Z.kondu || q > Z.selam - 0.5 || arasi(Z.oksur + 0.2, Z.oksur + 0.9) ? 1 : -1; this.sapkali = q > Z.selam - 0.55 && q < Z.at + 0.25; this.bak = q < Z.sok ? [0.2, 0.3] : arasi(Z.ictenA, Z.elK) ? [-0.3, 0.9] : arasi(Z.git, Z.selam) ? [-0.9, -0.2] : q > Z.at ? [0.2, 0.2] : [-0.8, 0.5];
    if (q >= Z.dolu + 0.2) return { m: { x: X + 4000, y: 9999, vy: 0 }, poz: ['sYok', DUR_ACIK, 0.01] };
    if (arasi(Z.ictenA, Z.elK)) { const uz = q > Z.uzat; return { m: { x: IctenPlan.X + 11, y: 74 - 5 * e(Z.uzat, Z.uzat + 0.5) - 10 * (1 - e(Z.ictenA, Z.ictenA + 0.8)) * -1, vy: 0 }, poz: uz ? ['iUzat', (k) => ({ ...DOKUN(k), mendil: false, govde: 12, bas: 16, aF: { ...avuc, e: [20, 40], h: [30, 104], r: 180, o: 0 }, yuz: q > Z.elCik + 0.4 ? YUZ.sevinc : { ...YUZ.kurnaz, kapak: 0.35 } }), 0.3] : ['iBak', (k) => ({ ...uzgun(k, 4), k: [-44, -26], k2: [-26, -30] }), 0.1] }; }
    const sokar = [Z.sok, Z.daha].reduce((w, a) => max(w, e(a, a + 0.16) * (1 - e(a + 0.5, a + 0.75))), 0) + [Z.pasa, Z.kiz, Z.tram, Z.vapur].reduce((w, a) => max(w, e(a - 0.5, a - 0.3) * (1 - e(a, a + 0.2))), 0) + e(Z.kol, Z.kol + 0.16) * (1 - e(Z.kulak - 0.2, Z.kulak)), cu = u01(Z.cik, Z.kondu), masa = u01(Z.selam - 0.95, Z.selam - 0.4), yanas = 24 * e(Z.kol + 0.1, Z.kulak) * (1 - e(Z.birak + 0.1, Z.birak + 0.6)), geri = -5 * e(Z.elS, Z.elS + 0.1) + 19 * e(Z.pat, Z.pat + 0.2); if (gecti(Z.selam - 0.95)) calar.cal('zipla', 1, 0.8); if (gecti(Z.selam - 0.4)) { calar.cal('indi'); p.toz(X + 6, TY, 1); p.toz(X + 22, TY, -1); }
    const m = { x: cu < 1 ? ara(X, MX, cu) : ara(MX - max(yanas, 24 * sokar) + geri, X + 14, yum(masa)), y: q < Z.cik ? 9999 : cu < 1 ? ara(-70, 0, cu * cu) - 128 * sin(PI * cu) : TY * yum(masa) - 74 * sin(PI * masa), vy: 0 };
    const poz: Poze = masa > 0 && masa < 1 ? ['sSic', acik((k) => HAVA(masa < 0.5 ? -200 : 200, k, false)), 0.08] : q < Z.kondu ? (q < Z.cik + 0.3 ? ['sCik', acik(() => CIK(max(0, q - Z.cik))), 0.04] : ['sHava', acik((k) => HAVA(120, k, false)), 0.08]) : q < Z.sok ? ['sDur', (k) => ({ ...DUR_ACIK(k), yuz: { ...YUZ.korku, ag: 0, sasi: 0.25 }, bas: -4 }), 0.16]
      : arasi(Z.bos, Z.daha + 0.001) ? ['sBos', (k) => ({ ...uzgun(k, 7), aF: { ...avuc, e: [58, 44], h: [112, 4 + 1.5 * sin(k * 2)], r: 74, o: 1 } }), 0.24] : arasi(Z.uc, Z.el + 0.25) ? ['sCek', acik((k) => ({ ...CEK(k), govde: 4 })), 0.1] : elini ? ['sAra', acik((k) => ({ ...DOKUN(k), govde: 13, bas: 6, yuz: YUZ.kurnaz, aF: { ...avuc, e: [84, -96], h: [138 + 6 * sin(k * 17), -96 + 5 * sin(k * 23)], r: 120, o: 0.4 } })), 0.1]
      : arasi(Z.kulak - 0.1, Z.dur) ? ['sYakala', acik((k) => ({ ...CEK(k * 0.4), govde: 6 + 3 * sin(k * 22), aF: { ...cek, e: [74, -84], h: [72 + 4 * sin(k * 22), -172], r: -14, o: 0 }, yuz: YUZ.gayret })), 0.1]
      : arasi(Z.dur, Z.birak) ? ['sDonup', (k) => ({ ...uzgun(k), aF: { ...cek, e: [74, -84], h: [70, -168], r: -14, o: 0 }, aB: q > Z.yuzK + 0.75 ? { e: [-70, -70], h: [-34, -176], r: 24, o: 0.5 } : DUR_ACIK(k).aB, yuz: { ...YUZ.korku, ag: 0, sasi: 0.5 } }), 0.3] : arasi(Z.birak, Z.ictenA) ? ['sBirak', (k) => ({ ...uzgun(k, -4), k: [-40, -20], k2: [-22, -24] }), 0.3]
      : arasi(Z.elS, Z.pat) ? ['sTut', acik((k) => ({ ...CEK(k * 0.3), govde: -9 + 2 * sin(k * 20), bas: -4, aF: { ...cek, e: [76, -40], h: [124, -132 + 3 * sin(k * 20)], r: 60, o: 0.1 }, yuz: YUZ.gayret })), 0.02] : arasi(Z.pat, Z.atla) ? ['sSavrul', acik((k) => ({ ...HAVA(60, k, false), govde: -12, yuz: YUZ.sevinc })), 0.06]
      : q > Z.selam && q < Z.selam + 1.2 ? ['sSelam', acik((k) => ({ ...DUR_ACIK(k), govde: -30 * sin(PI * sinirla(k / 1.1, 0, 1)), bas: -16 * sin(PI * sinirla(k / 1.1, 0, 1)), yuz: YUZ.sevinc })), 0.16] : arasi(Z.at, Z.at + 0.5) ? ['sAt', acik((k) => ({ ...SELAM(0.6 + k), yuz: YUZ.goz })), 0.1]
      : arasi(Z.atla, Z.salonA) || q > Z.giydi || arasi(Z.vapur + 0.5, Z.eksik + 0.2) ? ['sSev', acik(SEVIN), 0.14] : q > Z.salonS ? ['sBak', (k) => ({ ...DUR_ACIK(k), yuz: { ...YUZ.sevinc, ag: 0.4 }, bas: -6 }), 0.2] : ['sDur2', (k) => ({ ...DUR_ACIK(k), yuz: arasi(Z.eksik, Z.kol) ? { ...YUZ.korku, ag: 0, sasi: 0.2 } : YUZ.sevinc }), 0.16];
    return { m, poz };
  }
}
