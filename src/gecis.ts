import type * as Phaser from 'phaser';
import type { Resimlik } from './resimlik';
import { el } from './sahne/ortak';

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const kare = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const SAHNELER = ['Oyun', 'Acilis', 'Sifir'];
let sefer = 0;

/** Bekleyen geçişi iptal eder: oyuncu bu arada ana ekrana döndü. */
export function gecisiBirak() { sefer++; el('hazirlik').hidden = true; }

/**
 * Bölümü açar; 0, Sıfırıncı gece'dir. Resimleri hazırsa beklemeden geçer; değilse sahneyi kapatır, eski bölümün resimlerini bırakır,
 * yenileri gelince açar. Böylece iki bölümün resimleri aynı anda bellekte durmaz.
 */
export async function numarayaGec(oyun: Phaser.Game, no: number, veri: object) {
  const bu = ++sefer, r = oyun.registry.get('resimlik') as Resimlik, y = oyun.scene.getScene('Yukle').scene, k = el('hazirlik'), yazi = el('hazirlikYazi'), dene = el<HTMLButtonElement>('hazirlikDene'), ana = el<HTMLButtonElement>('hazirlikAna');
  if (!r.hazirMi(no)) {
    r.indir(no); yazi.textContent = ''; dene.hidden = ana.hidden = true; k.classList.remove('gidiyor'); k.hidden = false; await bekle(200); if (bu !== sefer) return;
    for (const s of SAHNELER) y.stop(s); while (SAHNELER.some((s) => oyun.scene.isActive(s))) await kare(); if (bu !== sefer) return;
    r.birak(no); const t0 = performance.now(), ilerle = (p: number) => { if (bu === sefer && performance.now() - t0 > 350) yazi.textContent = `Sahne kuruluyor %${Math.round(p * 100)}`; };
    for (;;) {
      const s = setTimeout(() => { if (bu === sefer && !yazi.textContent) yazi.textContent = 'Sahne kuruluyor'; }, 500);
      try { if (!(await r.hazirla(no, ilerle)) || bu !== sefer) return; break; } catch {
        if (bu !== sefer) return; yazi.textContent = navigator.onLine ? 'Bağlantı koptu, sahne yarım kaldı.' : 'Bu bölüm daha inmemiş, internet gelince açılır.'; dene.hidden = ana.hidden = false;
        await new Promise<void>((tamam) => { const t = () => { dene.removeEventListener('click', t); removeEventListener('online', t); tamam(); }; dene.addEventListener('click', t); addEventListener('online', t); });
        if (bu !== sefer) return; dene.hidden = ana.hidden = true; yazi.textContent = 'Sahne kuruluyor';
      } finally { clearTimeout(s); }
    }
    oyun.events.once(no ? 'oyunbasladi' : 'sifirbasladi', () => { k.classList.add('gidiyor'); setTimeout(() => { if (bu === sefer) k.hidden = true; }, 260); });
  } else for (const s of SAHNELER) y.stop(s);
  y.launch(no ? 'Oyun' : 'Sifir', veri);
}
