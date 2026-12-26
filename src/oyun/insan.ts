import { BOS, type Dunya, type Girdi } from './dunya';

/** Kaçışta gerçek bir oyuncu gibi davranır: haritayı bilmez. Bardaktan çıkınca bir an şaşırır, engeli ancak gördükten sonra tepki verir, zıplama yerini şaşırır, bazen duraksar. */
export interface Insan { /** Bardaktan çıkınca kör geçen süre. */ kor: [number, number]; tepki: [number, number]; sapma: number; duraksama: number }
export function* kacan(d: Dunya, p: Insan, r: () => number): Generator<Girdi, void, void> {
  const m = d.m, ar = (a: [number, number]) => a[0] + r() * (a[1] - a[0]); let kor = 0, dur = 0, takili = 0, sapma = 0, son = -1, tut = 0, once = m.y;
  const dunk = d.b.bardaklar ?? [];
  while (d.durum === 'oyun') {
    const cikti = Math.hypot(m.x - son, m.y - once) > 60; son = m.x; once = m.y;
    if (cikti) { kor = ar(p.kor); if (r() < p.duraksama) dur = 0.12 + r() * 0.33; sapma = (r() - 0.5) * 2 * p.sapma; }
    kor -= 1 / 120; dur -= 1 / 120; tut -= 1 / 120;
    // Önündeki şey: şeker (yükselen engel), kenar ya da aşağıdaki dik bardak
    const yer = d.yerler.find((y) => Math.abs(y.y - m.y) < 3 && m.x > y.x - 14 && m.x < y.x + y.en + 14), sekil = d.yerler.filter((y) => y.tur === 'sandik' && y.x > m.x - 10 && y.x - m.x < 160 && y.y < m.y - 8 && y.y > m.y - 100).sort((a, b) => a.x - b.x)[0];
    const kenar = yer ? yer.x + yer.en - m.x : 1e9, sonra = yer && d.yerler.some((y) => y.tur === 'zemin' && Math.abs(y.x - (yer.x + yer.en)) < 3 && y.y <= yer.y + 3), karsi = yer && !sonra && d.yerler.find((y) => y.tur === 'zemin' && y.x > yer.x + yer.en + 20 && y.x < yer.x + yer.en + 150 && Math.abs(y.y - yer.y) < 90);
    const cukur = dunk.find((b) => b.yon === 'yukari' && !b.tur && Math.abs(b.y - m.y) < 330 && b.y > m.y - 6 && Math.abs(b.x - m.x) < 170);
    let g: Girdi = { ...BOS, sag: dur <= 0 };
    if (cukur && (!m.yerde || Math.abs(cukur.x - m.x) < 120) && cukur.y > m.y + 4 || (cukur && m.yerde && Math.abs(cukur.y - m.y) < 14)) { const h = cukur.x + (m.yerde ? 0 : sapma) - m.x; g = { ...BOS, sag: h > 9, sol: h < -9 }; }
    if (m.yerde) {
      takili = Math.abs(m.vx) < 8 && dur <= 0 ? takili + 1 / 120 : 0;
      const zipla = kor <= 0 && ((sekil && sekil.x - m.x < 46 + sapma) || (karsi && kenar < 26 + sapma * 0.6)) || takili > ar(p.tepki);
      if (zipla) { tut = 0.36; takili = 0; sapma = (r() - 0.5) * 2 * p.sapma; }
    }
    yield { ...g, zipla: tut > 0 };
  }
}
