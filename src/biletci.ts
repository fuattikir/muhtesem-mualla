import { defter } from './kayit';
import { el } from './sahne/ortak';
import { kodOku, kodYaz, type Yedek } from './yedek';

type Onayli = (d: HTMLButtonElement, soru: () => string, gerekli: () => boolean, yap: () => void) => void;
const nerede = (i: Yedek['ilerleme']) => `${i.bolum}. bölüm${i.bayrak ? `, ${i.bayrak}. lamba` : ''}`;
const sayisi = (k: Yedek) => Object.values(k.biten).flat().filter(Boolean).length;

/** Kayıt bileti penceresi: bu cihazdaki kaydı koda yazar, başka cihazın kodunu getirir. geldi: kayıt değişti. */
export function biletciKur(onayli: Onayli, geldi: () => void) {
  const p = el<HTMLDialogElement>('yedek'), gir = el<HTMLInputElement>('yedekGir'), getir = el<HTMLButtonElement>('yedekGetir'), kopyala = el<HTMLButtonElement>('yedekKopyala'), gonder = el<HTMLButtonElement>('yedekGonder'), yapistir = el<HTMLButtonElement>('yedekYapistir'), sonuc = el('yedekSonuc');
  const ACIKLAMA = 'Buradaki harflerin silinmez, iki kayıt birleşir.'; let gelen: Yedek | undefined;
  const yaz = () => {
    const kod = kodYaz(defter.veri).split('-'); el('yedekKod').replaceChildren(...kod.map((g) => Object.assign(document.createElement('span'), { textContent: g })));
    el('yedekSayi').textContent = String(sayisi(defter.veri)); el('yedekYer').textContent = defter.devamVar || Object.keys(defter.veri.biten).length ? nerede(defter.veri.ilerleme) : 'Daha yolun başı';
  };
  const bak = () => {
    gelen = kodOku(gir.value); getir.disabled = !gelen; const dolu = gir.value.replace(/[^0-9a-zıİ]/gi, '').length;
    sonuc.textContent = gelen ? `${nerede(gelen.ilerleme)}, ${sayisi(gelen)} harf.${kaybolur() ? ` ${nerede(defter.veri.ilerleme)} yerine oradan sürersin.` : ''}` : dolu >= 28 ? 'Kod tutmuyor, bir işareti yanlış olabilir.' : ACIKLAMA;
  };
  /** Bu cihazda yarım kalmış bir yer var ve gelen kayıt daha ileride. */
  const kaybolur = () => !!gelen && !!defter.yarim && defter.ileride(gelen);
  const metin = () => `Muhteşem Mualla kayıt biletim:\n${kodYaz(defter.veri)}\n${location.origin}${location.pathname}`;
  const soyle = (d: HTMLButtonElement, ne: string) => { const once = d.dataset.ad ??= d.textContent!; d.textContent = ne; setTimeout(() => { d.textContent = once; }, 1600); };

  kopyala.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(kodYaz(defter.veri)); soyle(kopyala, 'Kopyalandı'); } catch { getSelection()?.selectAllChildren(el('yedekKod')); soyle(kopyala, 'Seçildi'); } // pano kapalıysa kod seçili kalır, elle kopyalanır
  });
  gonder.hidden = !navigator.share; gonder.addEventListener('click', () => { navigator.share({ text: metin() }).catch(() => {}); });
  yapistir.hidden = !navigator.clipboard?.readText; yapistir.addEventListener('click', async () => { try { gir.value = await navigator.clipboard.readText(); bak(); } catch { gir.focus(); } });
  gir.addEventListener('input', bak); gir.addEventListener('blur', () => scrollTo(0, 0)); // telefon klavyesi sayfayı kaydırır
  gir.addEventListener('keydown', (e) => { if (e.key === 'Enter' && gelen) { e.preventDefault(); gir.blur(); getir.click(); } });
  onayli(getir, () => 'Emin misin?', kaybolur, () => { if (!gelen) return; defter.birlestir(gelen); gir.value = ''; gelen = undefined; getir.disabled = true; yaz(); geldi(); sonuc.textContent = `Kaydın geldi. ${nerede(defter.veri.ilerleme)}, ${defter.harfSayisi} harf.`; });
  el('yedekKapat').addEventListener('click', () => p.close());
  return () => { gir.value = ''; bak(); yaz(); p.showModal(); if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur(); };
}
