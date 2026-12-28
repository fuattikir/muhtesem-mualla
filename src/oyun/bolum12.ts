import { yer, type Bolum, type Kayip, type Yer } from './bolum';

const yerler: Yer[] = [], kayiplar: Kayip[] = [], zemin = (x: number, x2: number, y: number) => yerler.push(yer(x, y, x2 - x, 'zemin', 640)), esya = (ad: string, x: number, y: number, en: number) => { kayiplar.push({ ad, x, y, en }); };
/** Yan yana açılan tiyatro koltukları. */
const sira = (x: number, n: number, y: number) => { for (let i = 0; i < n; i++) esya('koltuk', x + i * 62, y, 58); };
/** Nöbetçinin durduğu kemer: üstü duvardır, altından geçilir. */
const kemer = (x: number, y: number) => yerler.push(yer(x - 50, y - 560, 100, 'duvar', 410));

// 1 Işık yolu: koltuklar Mualla'nın ışığı değdikçe ayağının altında açılır
zemin(-1300, 430, 300); sira(440, 10, 300); zemin(1064, 1660, 300); esya('davul', 1765, 300, 100);
// 2 Karanlığa at: altı zemin olan yerde öğrenir. Şapka gidince ayağının altındaki de gider
zemin(1960, 2700, 440); esya('valiz', 2250, 372, 110); esya('kuvet', 2480, 306, 120); zemin(2700, 3180, 240);
// 3 Uçurum: karanlığa at, zıpla, koş, yine at
esya('davul', 3375, 250, 110); sira(3570, 3, 240); esya('avize', 3920, 186, 130); esya('kanepe', 4135, 236, 120);
// 4 Nöbetçiler: ışık onları da uyandırır
zemin(4420, 5560, 300); kemer(5140, 300);
// Sallanan lamba: solda davulu geri getirir, sağda nöbetçiyi uyandırır
zemin(5560, 5790, 440); yerler.push(yer(5560, 370, 56, 'sandik', 70)); esya('davul', 5630, 300, 100); zemin(5790, 5960, 300); kemer(5885, 300);
zemin(5960, 6290, 440); yerler.push(yer(5960, 370, 64, 'sandik', 70)); sira(5970, 5, 300); zemin(6290, 7700, 300); kemer(6345, 300);
// 5 Işığın peşinde: pervaneler şapkayı kapar, yol yalnız onların altında vardır
sira(7710, 5, 300); esya('davul', 8110, 300, 100); esya('valiz', 8300, 250, 110); esya('kitap', 8490, 200, 110); sira(8680, 5, 240); zemin(9090, 9230, 240); esya('kuvet', 9320, 300, 130); sira(9535, 6, 340); esya('davul', 9995, 300, 100); esya('valiz', 10185, 260, 110);
zemin(10385, 10950, 300);
// 6 Şapkanın dibi: her şey kaybolunca zemin de kaybolur, ışıkla yalnızca bazı parçaları gelir. Karo Kızı, karanlıkta tek bir parça, yukarıda Paşa, sonra lamba
const X = 10950, X2 = 12150, Y = 300, KALAN = [0, 1, 4, 7, 10, 11]; for (let i = 0; i < 12; i++) kayiplar.push({ ad: 'dip', x: X + i * 100, y: Y, en: 100, sahne: true, kopuk: !KALAN.includes(i) }); kayiplar.push({ ad: 'avize', x: 11860, y: 232, en: 130, sahne: true }); yerler.push(yer(X2, Y - 700, 60, 'duvar', 1200));

export const BOLUM12: Bolum = {
  en: 12300, sol: -900, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 780, gorus: 440, gecisler: [],
  isik: {
    kayiplar, nobetciler: [{ x: 5140, y: 300 }, { x: 5885, y: 300 }, { x: 6345, y: 300 }],
    askilar: [{ x: 4880, y: 212 }, { x: 5440, y: 212 }, { x: 6125, y: 188, asili: true }],
    sarkaclar: [{ x: 5762, y: -250, ip: 420, aci: 0.5, sure: 3.8, r: 200 }],
    pervane: { kap: 7480, yol: [[7560, 178], [8020, 190], [8160, 182], [8355, 134], [8545, 88], [8720, 122], [9000, 132], [9155, 128], [9380, 184], [9570, 224], [9880, 226], [10045, 186], [10240, 148], [10420, 176], [10620, 150]] },
    dip: { x: X, x2: X2, y: Y, giris: 150, sihirbaz: 11270, hedefler: [{ x: 11405, y: Y }, { x: 11925, y: 232 }], lamba: { x: 11760, y: 40 } },
    perde: [6700, 7300],
  },
  bayraklar: [{ x: 60, y: 300 }, { x: 1120, y: 300 }, { x: 2790, y: 240 }, { x: 4500, y: 300 }, { x: 5320, y: 300 }, { x: 6560, y: 300 }, { x: 7390, y: 300 }, { x: 9112, y: 240 }, { x: 10500, y: 300 }, { x: 10890, y: 300 }],
  harfler: [
    { harf: 'M', x: 1400, y: 172 }, { harf: 'U', x: 2540, y: 170 }, { harf: 'A', x: 3985, y: 42 },
    { harf: 'L', x: 6058, y: 142 }, { harf: 'L', x: 9155, y: 104 }, { harf: 'A', x: 10700, y: 164 },
  ],
};
