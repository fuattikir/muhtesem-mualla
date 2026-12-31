declare const __DAMGA__: Record<string, string>;
/** Resim ya da ses dosyasının adresi. Sonundaki damga dosyanın içeriğinden gelir: dosya değişince telefon saklanmış eskisini kullanmaz. */
export const adres = (yol: string) => `${yol}?${__DAMGA__[yol] ?? ''}`;
/** Bölüm sonunda duran afiş; 0, Sıfırıncı gece'ninki. */
export const afisi = (no: number) => adres(`resim/afis${no === 1 ? '' : no}.webp`);
/** Bu sürümün bütün resim ve ses dosyaları. */
export const butunAdresler = () => Object.keys(__DAMGA__).map(adres);
