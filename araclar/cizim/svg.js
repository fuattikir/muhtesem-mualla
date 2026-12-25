// Oyundaki canlı çizimin SVG karşılığı: kapak, afiş ve simge aynı koddan üretilir.
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
class SvgFirca {
  s = '';
  grup(x, y, o, d, ic) { const e = this.s; this.s = ''; ic(); this.s = `${e}<g transform="translate(${x},${y}) rotate(${d}) scale(${o})">${this.s}</g>`; }
  yol(d, dolgu, cizgi, k = 5) { this.s += `<path d="${d}" fill="${dolgu ?? 'none'}"${cizgi ? ` stroke="${cizgi}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`; }
  cokgen(n, dolgu, cizgi, k) { this.yol('M' + n.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + (dolgu ? 'Z' : ''), dolgu, cizgi, k); }
  tara(d, renk) { this.s += `<path d="${typeof d === 'string' ? d : 'M' + d.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + 'Z'}" fill="${renk}" filter="url(#crayon)"/>`; }
  elips(x, y, rx, ry, dolgu, cizgi, k = 5) { this.s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${dolgu ?? 'none'}"${cizgi ? ` stroke="${cizgi}" stroke-width="${k}"` : ''}/>`; }
  ham(x) { this.s += x; }
}
const svgCiz = (fn) => { const f = new SvgFirca(); fn(f); return f.s; };
const M2 = (p) => svgCiz((f) => CANLI.muallaCiz(f, p));
const defs2 = defs.replace('</defs>', '</defs>');
