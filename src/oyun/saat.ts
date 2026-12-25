import { ADIM } from './olcu';

const A = ADIM * 1000;

/** Ekran karelerini oyunun sabit adımlarına bölüştürür.
 *  Safari zamanı 1 ms'ye yuvarlar; her kareyi tek başına bölmek bazı karelere bir, bazılarına üç adım düşürür ve hareket titrer.
 *  Bu yüzden son karedeki sayı, gerçek zamandan belirgin biçimde ayrılmadıkça korunur. */
export class Saat {
  private birikim = 0;
  private son = 2;
  /** ms: önceki kareden beri geçen süre. Bu karede atılacak adım sayısını verir. */
  adim(ms: number) {
    if (ms > 100) { this.birikim = 0; return Math.round(100 / A); }
    this.birikim += ms;
    if (Math.abs(this.birikim - this.son * A) > 0.75 * A) this.son = Math.max(0, Math.round(this.birikim / A));
    this.birikim -= this.son * A;
    return this.son;
  }
}

/** Hızlı ekranlarda (90, 120 kare) telefon yetişemiyorsa kare atlaya atlaya gitmek yerine tam yarı hıza geçirir.
 *  Düzgün 60 kare, 70 ile 110 arasında oynayan hızdan daha akıcı görünür. */
export class KareBekcisi {
  yari = false;
  /** Ekranın iki yenilemesi arasındaki süre, ms. */
  ekran = 1000 / 60;
  private pencere: number[] = [];
  private kotu = 0;
  olc(ms: number) {
    if (ms > 100) { this.pencere.length = 0; return; } // duraklama ya da yükleme
    this.pencere.push(ms); if (this.pencere.length < 100) return;
    const s = this.pencere.sort((a, b) => a - b), orta = s.slice(5, 45); this.ekran = orta.reduce((a, b) => a + b) / orta.length;
    const kacan = s.filter((x) => x > this.ekran * 1.6).length / s.length; this.pencere = [];
    this.kotu = kacan > 0.07 ? this.kotu + 1 : 0; if (this.ekran < 12.5 && this.kotu >= 2) this.yari = true;
  }
}
