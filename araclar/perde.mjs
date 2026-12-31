/** Giriş ekranındaki perde ipini çeker, "Başla" düğmesi görününce döner. */
export async function perdeyiAc(s, secenek = {}) {
  await s.waitForFunction("!document.getElementById('kapi').disabled", null, { polling: 100, ...secenek });
  await eksikleriYakala(s); await s.click('#kapi');
  await s.waitForFunction("document.getElementById('kapi').hidden", null, { polling: 100 }); await s.waitForTimeout(750);
}

/** Program'dan bilet açar; yarım kalmış bölüm için sorarsa ikinci dokunuşla onaylar. */
export async function biletAc(s, no) {
  const b = `#biletler li:nth-child(${no}) button`; await s.tap(b); if (await s.locator(`${b}.emin`).count()) { await s.waitForTimeout(550); await s.tap(b); }
}

/** Yüklenmemiş bir resim ya da atlasta olmayan bir kare istenirse sayfa hatası verir: Phaser bunu sessizce geçiştirir. */
export const eksikleriYakala = (s) => s.evaluate(() => {
  if (window.__izleniyor) return; window.__izleniyor = true; const T = window.__oyun.textures, al = T.get.bind(T), uyar = console.warn, hata = (m) => setTimeout(() => { throw new Error(m); });
  T.get = (k) => { if (typeof k === 'string' && !T.exists(k)) hata('yüklenmemiş resim: ' + k); return al(k); };
  console.warn = (...a) => { if (/no frame|No texture/i.test(String(a[0]))) hata(String(a[0])); uyar(...a); };
});
