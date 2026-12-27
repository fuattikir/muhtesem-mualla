import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NUMARALAR } from '../src/oyun/bolumler';
import { ATLASLAR, bolumResimleri, HEPSI, ORTAK } from '../src/resimler';
import { TEMA } from '../src/sahne/tema';

const YER = 'public/resim/', bolumler = Object.keys(NUMARALAR).map(Number);
/** WebP başlığından en ve boy: ekran kartında her nokta 4 bayt tutar. */
function mb(ad) {
  const b = fs.readFileSync(`${YER}${ad}.webp`), t = b.toString('latin1', 12, 16);
  const [w, h] = t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  return (w * h * 4) / 1048576;
}

describe('resimler bölüm bölüm yüklenir', () => {
  it('listedeki her resim var, atlasların kare dosyası da', () => { for (const ad of HEPSI) { expect(fs.existsSync(`${YER}${ad}.webp`), ad).toBe(true); expect(fs.existsSync(`${YER}${ad}.json`), ad).toBe(ATLASLAR.has(ad)); } });
  it('hiçbir oyun resmi listesiz kalmaz', () => {
    const sayfada = /^(afis\d*|afisArka|afisEski|afisYazi|kapak|baslik)$/; // bunları sayfanın kendisi açar
    expect(fs.readdirSync(YER).filter((d) => d.endsWith('.webp')).map((d) => d.slice(0, -5)).filter((ad) => !sayfada.test(ad) && !HEPSI.includes(ad))).toEqual([]);
  });
  it('bölümün görünüşünde adı geçen resimler o bölümle gelir', () => {
    for (const no of bolumler) {
      const t = TEMA[no], var_ = new Set(bolumResimleri(no));
      for (const ad of [...(t.gok ? [t.gok] : []), ...t.deniz.doku]) expect(var_.has(ad), `${no}: ${ad}`).toBe(true);
      for (const ad of [...t.zemin, ...(t.kat ?? []), ...t.asili.map((a) => a[1]), ...t.yerde.map((y) => y[2])]) if (ad.includes(':')) expect(var_.has(ad.split(':')[0]), `${no}: ${ad}`).toBe(true);
    }
  });
  it('bir resim iki kez listelenmez', () => { for (const no of bolumler) { const l = bolumResimleri(no); expect(new Set(l).size, String(no)).toBe(l.length); } });
  it('hiçbir bölüm ekran kartını doldurmaz', () => {
    const boy = Object.fromEntries(bolumler.map((no) => [no, Math.round(bolumResimleri(no).reduce((t, ad) => t + mb(ad), 0))]));
    console.log('ortak', Math.round(ORTAK.reduce((t, ad) => t + mb(ad), 0)), 'MB, bölümler', JSON.stringify(boy));
    for (const no of bolumler) expect(boy[no], `${no}. bölüm`).toBeLessThan(200);
  });
});
