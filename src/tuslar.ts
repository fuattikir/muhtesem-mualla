/** Bilgisayarda oynayana tuşları gösterir: girişte, oyun içinde ve duraklatma penceresinde aynı çizimle. */
const TUSLAR = {
  yuru: ['<kbd>A</kbd><kbd>D</kbd>', 'yürü'],
  zipla: ['<kbd>W</kbd>', 'zıpla'],
  sapka: ['<kbd>Boşluk</kbd>', 'şapka'],
  duraklat: ['<kbd>Esc</kbd>', 'duraklat'],
} as const;
export type Tus = keyof typeof TUSLAR;

export function tuslariYaz(kutu: HTMLElement, adlar: Tus[]) {
  kutu.innerHTML = adlar.map((a) => `<span class="tusu" data-tus="${a}">${TUSLAR[a][0]} <span>${TUSLAR[a][1]}</span></span>`).join('');
}
