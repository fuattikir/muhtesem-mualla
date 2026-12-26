/** Yoldaşların nerede bekleyeceği. Zıplayınca ileri geri gidip gelmesinler diye dikeyde Mualla'nın son bastığı yüksekliğe bakılır; geri dönmek için de epey uzaklaşmak gerekir. */
const GERI = 420;

/** Dikey bölümde Karo Kızı'nın beklediği kat. Mualla kattan iki basamak çıkınca bir üste geçer; ancak gözden kaybolacak kadar aşağı düşülürse geri iner. */
export function katSec(simdi: number, yerY: number, katlar: number[]) {
  let k = 0; katlar.forEach((y, i) => { if (yerY <= y + 4) k = i; }); const olmali = k < katlar.length - 1 && katlar[k] - yerY > 120 ? k + 1 : k;
  return olmali > simdi || yerY - katlar[simdi] > GERI ? olmali : simdi;
}
/** Dikeyde sıradaki tünek: son basılan yerin en az 84 birim üstündeki ilk durak. */
export function tunekSec(simdi: number, yerY: number, duraklar: number[]) {
  const i = duraklar.findIndex((y) => y < yerY - 84), olmali = i < 0 ? duraklar.length - 1 : i;
  return olmali > simdi || yerY - duraklar[simdi] > GERI ? olmali : simdi;
}
/** Yatayda sıradaki durak: her durağın bir tetik x'i vardır; geri dönüş için tetiğin epey gerisine gidilmelidir. */
export function durakSec(simdi: number, x: number, tetikler: number[]) {
  let k = 0; tetikler.forEach((t, i) => { if (x >= t) k = i; });
  return k > simdi || x < tetikler[simdi] - GERI ? k : simdi;
}
