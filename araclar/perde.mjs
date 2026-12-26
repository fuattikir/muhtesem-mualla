/** Giriş ekranındaki perde ipini çeker, "Başla" düğmesi görününce döner. */
export async function perdeyiAc(s, secenek = {}) {
  await s.waitForFunction("!document.getElementById('kapi').disabled", null, { polling: 100, ...secenek });
  await s.click('#kapi');
  await s.waitForFunction("document.getElementById('kapi').hidden", null, { polling: 100 }); await s.waitForTimeout(750);
}
