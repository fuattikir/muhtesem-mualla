import { describe, expect, it } from 'vitest';
import { BOLUM4 } from '../src/oyun/bolum4';
import { oyna, tirman, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
describe('4. bölüm', () => {
  it('otomatik oyuncu yakalanmadan, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM4), bot = oyna(d, 4), iz: string[] = [];
    while (d.durum !== 'bitti' && d.t < 150) {
      const a = bot.next(); d.adim(a.done ? BOS : a.value!); const o = d.al().filter((q) => !/^kart(Atildi|Geldi|Titredi|Dustu)/.test(q)); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`);
      if (d.yakalanma) throw new Error(iz.slice(-14).join('\n'));
    }
    expect(d.durum, `x=${d.m.x.toFixed(0)} y=${d.m.y.toFixed(0)}\n${iz.slice(-16).join('\n')}`).toBe('bitti');
    expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]);
    expect(d.bayrak).toBe(BOLUM4.bayraklar.length - 1); console.log('4. bölüm bot süresi', d.t.toFixed(1)); expect(d.t).toBeLessThan(95);
  });
  const baslat = (lamba = 0) => new Dunya(BOLUM4, { bayrak: lamba, harfler: [] });
  const kos = (d: Dunya, sn: number, g: Partial<typeof BOS> = {}) => { const o: string[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...g }); o.push(...d.al()); } return o; };
  const uste = (d: Dunya, i: number) => { const q = d.kule!.kartlar[i]; Object.assign(d.m, { x: q.k.x + 64, y: q.k.y - 1, vy: 0, vx: 0, yerde: false }); return q; };
  it('siyah kart durur; kırmızı titrer, düşer, yenisi gelir', () => {
    const d = baslat(); uste(d, 0); kos(d, 3); expect(d.m.y).toBe(BOLUM4.kule!.kartlar[0].y);
    const q = uste(d, 2), o = kos(d, 1.2); expect(o).toEqual(expect.arrayContaining(['kartTitredi', 'kartDustu'])); expect(d.m.y).toBeGreaterThan(q.k.y + 50); expect(d.durum).toBe('oyun'); kos(d, 1.6); expect(q.hal).toBe('dur');
  });
  it('kapalı karta basılamaz; şapka değince takım domino gibi açılır, şapka üstünde bekler, düğmeyle oradan çıkılır', () => {
    const d = baslat(1), t = d.kule!.kartlar.filter((q) => q.k.takim === 'b2'); uste(d, d.kule!.kartlar.indexOf(t[0])); kos(d, 0.6); expect(d.m.y).toBeGreaterThan(t[0].k.y + 40);
    Object.assign(d.m, { x: t[0].k.x + 64 + 140, y: t[0].k.y + 76, vx: 0, vy: 0, yon: -1 }); d.kule!.kartlar.find((q) => q.k.x === 670)!; kos(d, 1 / 120, { sapka: true }); const o = kos(d, 0.6);
    expect(o.filter((q) => q === 'kartAcildi').length).toBe(2); expect(t.every((q) => q.hal === 'acik')).toBe(true); expect(d.s).toMatchObject({ durum: 'yerde', y: t[0].k.y });
    kos(d, 1 / 120, { sapka: true }); kos(d, 1); expect(d.m).toMatchObject({ yerde: true, y: t[0].k.y });
  });
  it('yarış kartları üstünde durulsa da sırayla kapanır', () => {
    const d = baslat(4), t = d.kule!.kartlar.filter((q) => q.k.takim === 'y'); Object.assign(d.m, { x: 160, yon: 1 }); kos(d, 1 / 120, { sapka: true }); kos(d, 1.2); expect(t.map((q) => q.hal)).toEqual(t.map(() => 'acik'));
    kos(d, 3); expect(t[0].hal).toBe('kapali'); expect(t[6].hal).toBe('acik'); kos(d, 7); expect(t.every((q) => q.hal === 'kapali')).toBe(true);
  });
  it('yakalanınca mola katından, kule yeniden kurulmuş olarak başlar', () => {
    const d = baslat(5); uste(d, d.kule!.kartlar.findIndex((q) => q.k.y === BOLUM4.kule!.kacisY)); const o = kos(d, 14); expect(o).toEqual(expect.arrayContaining(['kovala', 'katCoktu', 'yakalandi', 'dogdu']));
    expect(d.m).toMatchObject(BOLUM4.bayraklar[5]); expect(d.kule!.evre).toBe('cikis'); expect(d.kule!.kartlar.some((q) => q.hal === 'coktu')).toBe(false); expect(d.yerler.filter((y) => y.tur === 'kat').length).toBe(6);
  });
  it('düşüşte ceza yoktur: hiçbir şeye basmayan da dibe iner ve bölüm biter; basılı tutan daha yavaş iner', () => {
    const sure = (g: Partial<typeof BOS>) => { const d = baslat(5); d.kule!.evre = 'tepe'; d.kule!.t = 0; Object.assign(d.m, { x: 430, y: BOLUM4.kule!.tepe }); let t = 0; while (d.durum === 'oyun' && t < 40) { d.adim({ ...BOS, ...g }); t += 1 / 120; } expect(d.durum).toBe('bitti'); expect(d.m.y).toBe(BOLUM4.kule!.dip); return t; };
    const hizli = sure({}), yavas = sure({ zipla: true }); expect(hizli).toBeGreaterThan(7); expect(hizli).toBeLessThan(14); expect(yavas).toBeGreaterThan(hizli * 1.5);
  });
  it('düşüşteki harf yanında süzülür: hiç tuşa basmayan da alır, en az dört saniye yetişilecek yerdedir', () => {
    const dus = (g: Partial<Girdi>) => { const K = BOLUM4.kule!, d = new Dunya(BOLUM4, { bayrak: 5, harfler: [] }); Object.assign(d.m, { x: 430, y: K.tepe, vx: 0, vy: 0, yerde: true }); Object.assign(d.kule!, { evre: 'tepe', t: 0 }); let sn = 0; while (d.durum !== 'bitti' && d.t < 40) { d.adim({ ...BOS, ...g }); const H = d.kule!.harf; if (H.t > 0.6) { sn += 1 / 120; expect(H.x).toBeGreaterThan(K.sol + 40); expect(H.x).toBeLessThan(K.sag - 40); } } return { d, sn }; };
    expect(dus({}).d.harfler[5]).toBe(true); const yapisan = dus({ sag: true }); expect(yapisan.d.harfler[5]).toBe(false); expect(yapisan.sn).toBeGreaterThan(3.9);
  });
  it('düşüşteki işaretler ve harf kulenin içindedir, seken kartlardan uzaktır', () => { const K = BOLUM4.kule!, h = BOLUM4.harfler[5]; for (const [x, y] of K.pullar) { expect(x).toBeGreaterThan(K.sol + 30); expect(x).toBeLessThan(K.sag - 30); expect(Math.hypot(x - h.x, y - h.y)).toBeGreaterThan(60); } for (const [x, y] of K.engeller) for (const [a, b] of K.pullar) expect(Math.hypot(x - a, y - b)).toBeGreaterThan(70); });
  for (const [ad, b, enUzun, kacis] of [['orta oyuncu', { tepki: [0.1, 0.34], sapma: 18, erken: 0.07, harfler: true }, 130, 0.7], ['acemi', { tepki: [0.18, 0.6], sapma: 30, erken: 0.16, harfler: true }, 230, 0.4]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let deneme = 0, gecme = 0, uzun = 0; for (let s = 1; s <= 30; s++) { const d = baslat(), bot = tirman(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 400) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); for (const o of d.al()) if (o === 'kovala') deneme++; else if (o === 'tepe') gecme++; } expect(d.durum).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, 'kaçışı geçme %' + ((100 * gecme) / deneme).toFixed(0), 'en uzun', uzun.toFixed(0)); expect(gecme / deneme).toBeGreaterThan(kacis); expect(uzun).toBeLessThan(enUzun);
  });
});
