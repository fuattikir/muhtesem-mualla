import type { Denge } from '../ses/calar';
/** Bölümün görünüşü. Kurallara dokunmaz; oyun sahnesi ve sanat katmanları buradan okur. */
export interface Tema {
  /** Gökyüzü resmi; yoksa ipek yeşili ışınlar. */
  gok?: string;
  /** Binaların alt katları; verilirse zemin dibe kadar bununla örülür. */
  kat?: string[];
  zemin: string[]; sacak: [string, number]; zeminDibi: number; kenarli: boolean;
  /** Uzak katmanların, asılı ve yerdeki eşyaların rengi. */
  sehir: number; sehirAlfa: number; uzak: number; yakin: number; orta?: number; ip: number;
  /** Dalga katmanları. merkez: yalnızca bu x çevresinde görünür. */
  deniz: { doku: [string, string]; merkez?: number; dip?: number };
  ay?: number; ayResim?: string; vapur: boolean;
  pasa?: { x: number; y: number; sol: number; sag: number };
  /** [bölümde ortalandığı x, resim, ip boyu, büyüklük, 0 uzak 1 yakın] */
  asili: [number, string, number, number, 0 | 1][];
  /** [x, zemin yüksekliği, resim, büyüklük, ters mi] */
  yerde: [number, number, string, number, boolean][];
  /** Önden geçen püsküllü kordonlar. */
  on: number[];
  /** [başlangıç x, gece payı] */
  duygu: [number, number][];
  muzik: string;
  /** Bölüme özel ses dengesi. */
  denge?: Denge;
  /** Bölüm sonunda yukarıdan düşen mendil: Mualla ona tırmanıp sıradaki bölüme çıkar. */
  mendil?: { x: number; y: number };
  /** Bölüm sonunda Eldiven şapkayı kapar, Paşa geri getirir. */
  pasaFinali?: boolean;
  /** İskambil kulesi: dikey bölüm. Ufuk katmanları gizlenir, gece yükseldikçe koyulaşır. */
  kule?: boolean;
  /** Yolu gösteren pulların resimleri, sırayla kullanılır. */
  pul?: string[];
  /** Pulların çaldığı dizi: re'den kaç yarım ses yukarıda. Bölümün müziğiyle aynı makamdadır. */
  pulDizi?: number[]; /** Bitişte sayılırken adı. */ pulAdi?: string;
  /** Kendi ufku var: şehir ve tepe katmanları gizlenir. */
  ufuksuz?: boolean;
  /** Bölüm sonundaki ilan direği. */
  ilan?: { x: number; y: number };
}

export const TEMA: Record<number, Tema> = {
  1: {
    zemin: ['zemin'], sacak: ['sacak', 22], zeminDibi: 0x4a1b34, kenarli: true, sehir: 0xffffff, sehirAlfa: 1, uzak: 0x9fc4bd, yakin: 0xc4d6d0, ip: 0x0a3635,
    deniz: { doku: ['dalga2', 'dalga1'], merkez: 5990 }, ay: 5990, vapur: true, pasa: { x: 6060, y: 440, sol: 5800, sag: 6250 }, muzik: 'bolum1', mendil: { x: 9660, y: 440 },
    asili: [
  // İpek astar: ilk kaybolan küçük şeyler
  [150, 'yildizK', 60, 1, 0], [330, 'saat', 92, 0.9, 1], [520, 'yildizB', 40, 0.8, 0], [760, 'kagitKart', 70, 0.9, 1], [940, 'simit', 112, 0.95, 0], [1130, 'semsiye', 58, 0.95, 1], [1330, 'yildizK', 96, 1.1, 0], [1480, 'anahtar', 66, 0.9, 1],
  [1660, 'nazar', 58, 1, 1], [1800, 'yildizB', 104, 0.9, 1], [2010, 'kafes', 60, 0.95, 1], [2190, 'yildizK', 44, 1, 0], [2360, 'cezve', 92, 0.9, 1], [2560, 'saat', 48, 0.9, 0],
  // Yukarı: göğe yaklaşırız
  [2790, 'yildizB', 46, 1, 0], [2920, 'kagitBulut', 84, 1.2, 1], [3250, 'yildizK', 40, 1.2, 0], [3060, 'hilal', 46, 1, 1], [3390, 'yildizB', 112, 0.7, 0], [3560, 'kagitBulut', 60, 1, 0], [3720, 'yildizK', 90, 1.1, 1], [3860, 'yildizB', 44, 0.9, 0],
  // Işık havuzlarının arası
  [4060, 'cay', 52, 0.95, 0], [4480, 'kafes', 44, 0.8, 0], [4920, 'semsiye', 40, 0.85, 0], [5400, 'yildizK', 70, 1, 0],
  // Mola: ayın çevresi
  [5560, 'yildizB', 52, 0.8, 0], [5700, 'yildizK', 104, 1, 0], [5790, 'kagitBulut', 134, 1.1, 1], [6190, 'yildizB', 46, 1, 1], [6300, 'kagitBulut', 92, 0.9, 0], [6420, 'yildizK', 62, 1.2, 0],
  // Sınav
  [6630, 'cay', 56, 1, 1], [6850, 'yildizK', 42, 1, 0], [6990, 'simit', 74, 0.9, 0], [7330, 'yildizB', 44, 0.8, 0], [7490, 'nazar', 60, 1, 1], [7680, 'semsiye', 46, 0.8, 0], [7930, 'kagitKart', 74, 1, 1],
  // Kaçış
  [8240, 'kafes', 52, 0.9, 0], [8480, 'cezve', 78, 1, 1], [8700, 'saat', 48, 0.9, 0], [8950, 'yildizB', 78, 0.9, 1], [9180, 'cay', 56, 0.95, 0], [9420, 'yildizK', 66, 1.1, 1],
],
    yerde: [
  [120, 500, 'kutular', 0.92, false], [760, 500, 'samdan', 0.9, false], [1080, 500, 'gramofon', 0.95, false], [1330, 500, 'ayna', 0.95, true], [1900, 500, 'kutular', 0.85, true], [2400, 500, 'samdan', 0.95, false], [2570, 500, 'ayna', 0.9, false],
  [4110, 440, 'samdan', 0.85, false], [5040, 440, 'kutular', 0.8, false], [5420, 440, 'gramofon', 1, true], [5560, 440, 'kutular', 0.95, false], [5880, 440, 'samdan', 1, false], [6240, 440, 'ayna', 1, true], [7960, 440, 'kutular', 0.9, false], [8080, 440, 'ayna', 0.95, false], [8960, 440, 'samdan', 0.85, false],
],
    on: [700, 1960, 3020, 4560, 6480, 7300, 8420, 9330],
    duygu: [[0, 0], [2700, 0.15], [3900, 0.75], [5450, 1], [6500, 0.7], [7700, 0.35]],
  },
  2: {
    gok: 'gokMor', zemin: ['zemin2_0', 'zemin2_1'], sacak: ['sacak2', 18], zeminDibi: 0x170e28, kenarli: false, sehir: 0x8f79c4, sehirAlfa: 0.5, uzak: 0x8672b2, yakin: 0xb2a4d0, orta: 0xcbbfe2, ip: 0x8d79bb,
    deniz: { doku: ['ortu2', 'ortu1'], dip: 0x3b2c5c }, vapur: false, pasa: { x: 5480, y: 440, sol: 5250, sag: 5700 }, muzik: 'bolum2', ilan: { x: 10590, y: 500 },
    asili: [
      [120, 'sallanan_1', 20, 1, 0], [300, 'corap', 64, 0.95, 1], [470, 'sallanan_4', 34, 1, 0], [640, 'paraIp', 96, 0.9, 1], [860, 'sallanan_0', 16, 1.05, 0], [1010, 'gozluk', 70, 0.9, 1], [1200, 'sallanan_3', 28, 1, 0], [1390, 'zarf', 54, 0.95, 1], [1560, 'sallanan_5', 12, 1, 0], [1740, 'corap', 40, 0.9, 1], [1930, 'yuzuk', 78, 0.9, 1], [2120, 'sallanan_1', 20, 1, 0],
      [2300, 'saat', 74, 0.9, 1], [2490, 'sallanan_4', 24, 1.05, 0], [2700, 'paraIp', 60, 1, 1], [2900, 'sallanan_0', 14, 1, 0], [3080, 'gozluk', 48, 0.9, 1], [3290, 'sallanan_3', 30, 1, 0], [3480, 'semsiye', 52, 0.85, 1], [3700, 'corap', 80, 0.95, 1], [3900, 'sallanan_5', 18, 1.05, 0], [4130, 'zarf', 44, 0.9, 1], [4330, 'sallanan_1', 10, 1, 0], [4560, 'anahtar', 40, 0.9, 1],
      [4960, 'sallanan_4', 22, 1, 0], [5150, 'paraIp', 86, 1, 1], [5330, 'sallanan_0', 16, 1, 0], [5620, 'corap', 58, 1, 1], [5840, 'sallanan_3', 26, 1, 0], [6040, 'gozluk', 40, 0.9, 1], [6260, 'sallanan_5', 14, 1, 0], [6460, 'yuzuk', 56, 0.9, 1], [6700, 'sallanan_1', 24, 1.05, 0], [6900, 'zarf', 64, 0.95, 1], [7130, 'sallanan_4', 18, 1, 0], [7360, 'saat', 48, 0.85, 1], [7600, 'sallanan_0', 12, 1, 0], [7830, 'paraIp', 52, 0.9, 1],
      [8060, 'sallanan_3', 20, 1, 0], [8300, 'corap', 44, 0.95, 1], [8560, 'sallanan_1', 16, 1.05, 0], [8800, 'gozluk', 60, 0.9, 1], [9060, 'sallanan_5', 22, 1, 0], [9320, 'zarf', 50, 0.95, 1], [9560, 'sallanan_4', 14, 1, 0], [9820, 'yuzuk', 62, 0.9, 1], [10080, 'sallanan_0', 24, 1, 0], [10330, 'corap', 66, 1, 1],
    ],
    yerde: [
      [180, 440, 'dikis', 0.95, false], [420, 440, 'makaraIp1', 1, false], [590, 440, 'kutular', 0.8, true], [1130, 440, 'makaraIp2', 1.05, true], [1560, 440, 'paraYigini', 0.8, false], [2240, 500, 'makaraIp1', 1.1, true], [2330, 500, 'dikis', 0.9, true], [3560, 500, 'paraYigini', 0.95, false], [3700, 500, 'ayna', 0.9, false],
      [5230, 440, 'gramofon', 0.95, false], [5410, 440, 'esyaYigini', 1.25, false], [5640, 440, 'makaraIp2', 1, false], [7930, 330, 'kutular', 0.9, false], [8060, 330, 'makaraIp1', 1.05, true], [9690, 565, 'makaraIp2', 1, false], [10300, 500, 'dikis', 0.95, true], [10440, 500, 'makaraIp1', 1.1, false], [10720, 500, 'paraYigini', 0.9, true], [10840, 500, 'kutular', 0.95, false],
    ],
    on: [],
    duygu: [[0, 0], [3700, 0.45], [5000, 0.25], [5900, 0.1], [7700, 0.3]],
  },
  3: {
    gok: 'gokSafak', zemin: ['zemin3_0', 'zemin3_1', 'zemin3_2', 'zemin3_3'], kat: ['zemin3k_0', 'zemin3k_1', 'zemin3k_2', 'zemin3k_3'], sacak: ['sacak3', 8], zeminDibi: 0x161a34, kenarli: false, sehir: 0x7a6aa6, sehirAlfa: 0.55, uzak: 0x8d86b8, yakin: 0xc9bfd8, orta: 0xd8cfe4, ip: 0xd3bfe0,
    deniz: { doku: ['cati2', 'cati1'], dip: 0x5c4c7c }, ay: 6050, ayResim: 'gunes', vapur: false, muzik: 'bolum3', pasaFinali: true,
    asili: [
      [200, 'kafes', 50, 0.9, 1], [480, 'bulut3', 70, 1.1, 0], [760, 'yildizK', 40, 0.9, 0], [1120, 'kafes', 44, 0.8, 0], [1560, 'bulut3', 96, 1.2, 0], [1860, 'yildizB', 46, 0.8, 0], [2240, 'kafes', 56, 0.9, 1], [2560, 'bulut3', 60, 1, 0], [2960, 'yildizK', 38, 1, 0], [3180, 'kafes', 40, 0.85, 1], [3900, 'bulut3', 78, 1.1, 0], [4330, 'kafes', 48, 0.9, 0],
      [5160, 'bulut3', 54, 1.2, 0], [5560, 'yildizB', 40, 0.8, 0], [6350, 'bulut3', 60, 1, 0], [6720, 'yildizB', 44, 0.85, 0], [7120, 'bulut3', 86, 1.2, 0], [7480, 'yildizK', 44, 0.9, 0], [7900, 'bulut3', 58, 1, 0], [8860, 'bulut3', 50, 0.9, 0], [9340, 'bulut3', 80, 1.3, 0], [9800, 'bulut3', 52, 1, 0], [10260, 'bulut3', 92, 1.2, 0], [10720, 'yildizB', 46, 0.9, 0], [11100, 'yildizB', 48, 0.9, 1],
    ],
    yerde: [
      [210, 460, 'baca', 1.05, false], [330, 460, 'saksi', 0.95, false], [540, 460, 'kedi', 0.95, false], [780, 460, 'baca', 0.95, true], [1130, 240, 'guvercinlik', 0.95, false], [1300, 240, 'saksi', 1, true], [2180, 300, 'baca', 1.1, false], [2330, 300, 'uyur', 0.6, false], [2880, 330, 'saksi', 0.95, false], [3000, 330, 'guvercinlik', 0.9, true], [3300, 330, 'baca', 1.15, false],
      [3840, 430, 'kedi', 0.95, true], [4250, 430, 'baca', 1.55, false], [4400, 430, 'saksi', 1, false], [4840, 440, 'baca', 0.95, true], [5620, 440, 'saksi', 1, false], [5700, 440, 'uyur', 0.62, false], [5830, 440, 'guvercinlik', 1.05, false], [5900, 440, 'uyur', 0.6, true], [5960, 440, 'uyur', 0.66, false], [6030, 440, 'uyur', 0.56, true], [6160, 440, 'uyur', 0.64, false], [6230, 440, 'kedi', 1, false], [6330, 440, 'uyur', 0.6, true],
      [8840, 330, 'guvercinlik', 0.9, false], [9060, 330, 'baca', 1.05, true], [11780, 330, 'saksi', 1, false], [12040, 330, 'baca', 1.1, false], [12180, 330, 'guvercinlik', 1, true],
    ],
    on: [],
    duygu: [[0, 0]],
  },
  4: {
    gok: 'gokKule', zemin: ['zemin'], sacak: ['sacak', 22], zeminDibi: 0x4a1b34, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xf0d9b8,
    deniz: { doku: ['dalga2', 'dalga1'], merkez: 1e7 }, vapur: false, muzik: 'bolum4', kule: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  5: {
    gok: 'gokKahve', zemin: ['bardak:zemin5_0', 'bardak:zemin5_1'], kat: ['bardak:kat5_0', 'bardak:kat5_1'], sacak: ['', 0], zeminDibi: 0x0d2733, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0x8fb0b4, yakin: 0xb7c6c8, orta: 0xc4d4d4, ip: 0xd9a24a,
    deniz: { doku: ['buhar2', 'buhar1'], dip: 0x5a9297 }, vapur: false, muzik: 'bolum5', ufuksuz: true,
    asili: [
      [1500, 'nazar', 118, 1, 1], [2950, 'yildizB', 60, 0.9, 0], [4180, 'nazar', 100, 0.9, 1], [5700, 'yildizK', 70, 1, 0], [6900, 'nazar', 104, 0.95, 1], [8900, 'yildizB', 60, 1, 0], [10380, 'nazar', 100, 0.9, 1], [12200, 'yildizK', 70, 1.1, 0], [13300, 'nazar', 104, 1, 1],
    ],
    yerde: [], on: [], duygu: [[0, 0]],
  },
  6: {
    gok: 'gokHalka', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x0b1033, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0x8f88cc, yakin: 0xc9c4e6, orta: 0xbdb6e4, ip: 0xd9d2f4,
    deniz: { doku: ['bulut6b', 'bulut6a'], dip: 0x6f66b6 }, vapur: false, muzik: 'bolum6', ufuksuz: true,
    asili: [],
    yerde: [], on: [], duygu: [[0, 0]],
  },
  7: {
    gok: 'gokKahve', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x1b0d18, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xe2ae4a,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum7', ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  8: {
    // Müziğin fırçaları zaten tren gibi tıkırdar: sık çalan efektler geri çekilir, yalnız haber verenler öne çıkar.
    denge: { muzik: 1.25, kacis: 0.87, ara: { indi: 0.22, kanat: 1.1, elAdim: 0.4, hamle: 0.9, sokuldu: 0.5 }, ses: { zipla: 0.9, indi: 1.2, adim: 0.55, kanat: 0.45, yel: 1, bayrak: 0.78, harf: 0.8, susam: 0.7, at: 0.9, cik: 0.74, sapkaKondu: 0.7, sapkaDondu: 0.7, hamle: 0.76, elAdim: 1.55, elIndi: 0.5, kovala: 0.8, kancaAldi: 1.15, sokuldu: 0.5, kirildi: 0.55, tokat: 0.7, bariyereCarpti: 0.8, can: 0.62, fren: 0.7, sekti: 0.55, yaySekti: 0.5, pasaUrktu: 0.5, hanimKorku: 0.6, oyalandi: 0.7, kartAtildi: 0.5 } },
    gok: 'gokAltin8', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0xe3bda6, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xe2ae4a,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum8', ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  9: {
    denge: { muzik: 1.15, kacis: 1.12, ara: { kanat: 1.1, hamle: 0.9 }, ses: { zipla: 0.85, indi: 0.9, adim: 0.7, kanat: 0.5, bayrak: 0.8, harf: 0.85, at: 0.9, sapkaKondu: 0.8, sapkaDondu: 0.7, elIndi: 0.8, kovala: 0.9, susam: 0.5, kesildi: 1.3, bolundu: 1.2, birlesti: 1.2, kirildi: 0.8 } },
    gok: 'gokKahve', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x38201c, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xe9d2a4,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum9', pul: ['kutu:pul9'], pulAdi: 'Yıldız', pulDizi: [0, 3, 5, 8, 10], ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  10: {
    denge: { muzik: 1.1, kacis: 1.08, ara: { kanat: 1.1, kulac: 0.12 }, ses: { susam: 0.5, zipla: 0.8, indi: 0.8, adim: 0.6, kanat: 0.4, bayrak: 0.8, harf: 0.85, at: 0.8, sapkaDondu: 0.7 } },
    gok: 'gokDeniz', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x0a2e40, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xe23b52,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum10', pul: ['vapur:inci10'], pulAdi: 'Deniz yıldızı', pulDizi: [0, 3, 5, 8, 10], ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  11: {
    denge: { muzik: 1.1, kacis: 1.05, ara: { kanat: 1.1, kilicSaplandi: 0.05, kilicHamle: 0.05 }, ses: { susam: 0.5, zipla: 0.75, indi: 0.75, adim: 0.55, kanat: 0.4, bayrak: 0.8, harf: 0.85, at: 0.8, sapkaDondu: 0.6 } },
    gok: 'gokAstar', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x3b1231, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xd23a50,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum11', pul: ['kilic:dugme0'], pulAdi: 'Düğme', pulDizi: [0, 4, 5, 7, 10], ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  12: {
    denge: { muzik: 1.05, kacis: 1.05, ara: { kanat: 1.1, esyaGitti: 0.12, puf: 0.05 }, ses: { zipla: 0.7, indi: 0.7, adim: 0.5, kanat: 0.4, bayrak: 0.85, harf: 0.85, at: 0.8, sapkaDondu: 0.6 } },
    gok: 'gokDip12', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x0d1130, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xedb648,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum12', ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
  13: {
    denge: { muzik: 1.05, kacis: 1, ara: { kanat: 1.1, kilicSaplandi: 0.3 }, ses: { zipla: 0.7, indi: 0.7, adim: 0.5, kanat: 0.35, bayrak: 0.8, harf: 0.85, at: 0.8, sapkaDondu: 0.6 } },
    gok: 'gokDip12', zemin: ['zemin'], sacak: ['', 0], zeminDibi: 0x0d1130, kenarli: false, sehir: 0xffffff, sehirAlfa: 0, uzak: 0xffffff, yakin: 0xffffff, ip: 0xedb648,
    deniz: { doku: ['bulut6b', 'bulut6a'], merkez: 1e7 }, vapur: false, muzik: 'bolum13', pul: ['cikis:ampulP'], pulAdi: 'Ampul', pulDizi: [0, 2, 4, 7, 9], ufuksuz: true, asili: [], yerde: [], on: [], duygu: [[0, 0]],
  },
};
