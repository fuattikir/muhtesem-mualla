import { describe, expect, it } from 'vitest';
import { BOLUM4 } from '../src/oyun/bolum4';
import { oyna, tirman } from '../src/oyun/bot';
import { BOS, Dunya } from '../src/oyun/dunya';
import { durakSec, katSec, tunekSec } from '../src/oyun/yoldas-yeri';

const katlar = BOLUM4.bayraklar.map((b) => b.y), tunekler = [392, 288, -54, -168, -506, -548, -1088, -1602, -2222, -2312, -2540, -2692, -3194];
/** Dünyayı izler: kaç kez yer değiştirdiler, kaçı geriye doğruydu. */
const izleyici = (d: Dunya) => { let y = d.m.y, k = katSec(0, y, katlar), p = tunekSec(0, y, tunekler); const s = { karo: 0, pasa: 0, karoGeri: 0, pasaGeri: 0 }; return { s, bak() { if (d.m.yerde) y = d.m.y; const a = katSec(k, y, katlar), b = tunekSec(p, y, tunekler); if (a !== k) s.karo++; if (a < k) s.karoGeri++; if (b !== p) s.pasa++; if (b < p) s.pasaGeri++; k = a; p = b; } }; };

describe('yoldaşların yeri', () => {
  it('hiçbir basamakta yerinde zıplamak Karo Kızı\'nı ve Paşa\'yı kıpırdatmaz', () => {
    for (const c of BOLUM4.kule!.kartlar.filter((q) => q.tur === 'siyah')) {
      const d = new Dunya(BOLUM4, { bayrak: 2, harfler: [] }); Object.assign(d.m, { x: c.x + 64, y: c.y, yerde: true }); const g = izleyici(d);
      for (let i = 0; i < 600 && d.kule!.evre === 'cikis'; i++) { d.adim({ ...BOS, zipla: i % 120 < 40 }); g.bak(); } expect(g.s, `kart ${c.x},${c.y}`).toMatchObject({ karo: 0, pasa: 0 });
    }
  });
  it('düşmeden çıkarken geri dönmezler, yukarı doğru eşlik ederler', () => { const d = new Dunya(BOLUM4), bot = oyna(d, 4), g = izleyici(d); while (d.kule!.evre === 'cikis' && d.t < 90) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); g.bak(); } expect(g.s.karoGeri).toBe(0); expect(g.s.pasaGeri).toBe(0); expect(g.s.karo).toBe(5); expect(g.s.pasa).toBeGreaterThan(5); });
  it('sık düşen acemi oyuncuda da art arda gidip gelmezler', () => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, d = new Dunya(BOLUM4), bot = tirman(d, { tepki: [0.18, 0.6], sapma: 30, erken: 0.16, harfler: true }, r), g = izleyici(d); let dusme = 0, son = 440; while (d.kule!.evre === 'cikis' && d.t < 200) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); g.bak(); if (d.m.yerde) { if (d.m.y > son + 60) dusme++; son = d.m.y; } } expect(g.s.karoGeri).toBeLessThanOrEqual(dusme); });
  it('yatayda durağın çevresinde ileri geri yürümek yer değiştirtmez; çok geri gidilirse döner', () => { const T = [-1e9, 1800, 3350]; let k = durakSec(0, 1810, T); expect(k).toBe(1); for (const x of [1790, 1700, 1500, 1390]) { k = durakSec(k, x, T); expect(k).toBe(1); } expect(durakSec(k, 1300, T)).toBe(0); expect(durakSec(1, 3400, T)).toBe(2); });
});
