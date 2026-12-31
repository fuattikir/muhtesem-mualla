/** Kare kare bölünmüş resimler: yanlarında aynı adlı .json durur. */
export const ATLASLAR = new Set(['dekor', 'ekip', 'kule', 'bardak', 'halka', 'ayna', 'tren', 'kutu', 'vapur', 'kilic', 'dip', 'cikis', 'sifir']);

/** Her bölümde ve açılışta kullanılanlar. */
export const ORTAK = ['dekor', 'arkaplan', 'istanbul', 'tepeler', 'perde', 'gokGece', 'gokKacis', 'kararti', 'doku'];

/** Yalnızca o bölümde gereken resimler; bölüm açılmadan yüklenir, başka bölüme geçince bırakılır. */
export const BOLUM_RESIMLERI: Record<number, string[]> = {
  0: ['ekip', 'cikis', 'sifir', 'sokak0', 'sahne0', 'perde0', 'kulis0', 'seyirci0', 'seyirciB0', 'afis0', 'sahne13', 'perdeY13'], // Sıfırıncı gece
  1: ['dalga1', 'dalga2'],
  2: ['gokMor', 'ortu1', 'ortu2'],
  3: ['gokSafak', 'cati1', 'cati2'],
  4: ['ekip', 'kule', 'gokKule', 'gokDip', 'petek1', 'petek2', 'dalga1', 'dalga2'],
  5: ['ekip', 'bardak', 'gokKahve', 'duvar5', 'raf5', 'buhar1', 'buhar2'],
  6: ['ekip', 'halka', 'gokHalka', 'sirk6', 'bulut6a', 'bulut6b'],
  7: ['ekip', 'ayna', 'gokKahve', 'kapak7', 'duvar7a', 'duvar7b', 'aynaIciA', 'aynaIciB', 'sahne7', 'bulut6a', 'bulut6b'],
  8: ['ekip', 'tren', 'gokAltin8', 'gokAksam8', 'sehir8a', 'sehir8b', 'sehir8i', 'evler8', 'evArka8', 'kemer8', 'tunel8', 'tunelAgiz', 'parapet8', 'vagonIc', 'vagonOn', 'vagonCati', 'vagonAlt', 'foto8', 'bulut6a', 'bulut6b'],
  9: ['ekip', 'kutu', 'gokKahve', 'duvar9', 'pencere9', 'huzme9', 'tezgah9', 'tezDip9', 'kereste9', 'bant9', 'foto8', 'bulut6a', 'bulut6b'],
  10: ['ekip', 'vapur', 'gokDeniz', 'denizA', 'denizB', 'burun10', 'sac10', 'sacK10', 'sacDip10', 'kum10', 'guv10', 'dem10', 'yuzey10', 'duvarS10', 'duvarA10', 'duvarM10', 'duvarK10', 'duvarC10', 'afisSon10', 'foto8', 'bulut6a', 'bulut6b'],
  11: ['ekip', 'kilic', 'gokAstar', 'astarA', 'astarB', 'kap11', 'kapU11', 'biye11', 'sandik11', 'sokuk11', 'isikDip', 'bulut6a', 'bulut6b'],
  12: ['ekip', 'dip', 'gokDip12', 'kayip12A', 'kayip12B', 'tahta12', 'kenar12', 'saten12', 'perde12', 'isikDip', 'bulut6a', 'bulut6b'],
  13: ['ekip', 'cikis', 'isikDip', 'sokuk13', 'dalga13', 'sahne13', 'seyirciA13', 'seyirciB13', 'perdeY13', 'sapkaIc13', 'kuyu13', 'elM13', 'elB13', 'tutus13', 'icten13', 'tavan13', 'salon13', 'siraA13', 'siraB13', 'siraC13', 'koltukO13', 'denizA', 'sehir8a', 'sehir8b', 'petek1', 'cati1', 'cati2', 'bulut6a', 'bulut6b'],
};

/** Bölüm numarası yerine verilirse yalnız ortak resimler yüklenir: ana ekran için bunlar yeter. */
export const YALNIZ_ORTAK = -1;
export const bolumResimleri = (no: number) => [...ORTAK, ...(BOLUM_RESIMLERI[no] ?? [])];
export const HEPSI = [...new Set([...ORTAK, ...Object.values(BOLUM_RESIMLERI).flat()])];
