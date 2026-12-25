// Mualla'nın karelerini şapkasıyla birlikte büyük boyda dizer: node araclar/kareler-gor.mjs çıktı.png ad1 ad2 ...
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const [cikti, ...adlar] = process.argv.slice(2), b = 'araclar/cizim', t = await chromium.launch({ channel: 'chrome' }), s = await t.newPage({ viewport: { width: 1800, height: 400 } });
await s.setContent('<body style="margin:0;background:#0E5552;color:#fff;font:15px sans-serif"></body>');
await s.addScriptTag({ content: ['kit.js', 'mualla.js', 'kareler.js', 'dekor.js', 'sus.js'].map((f) => fs.readFileSync(path.join(b, f), 'utf8')).join('\n') + `
;const SAPKASIZ=/^(asili|bagla|kap|dusAcik|durAcik|at)/, BOY=1, G2=${JSON.stringify(adlar)};
document.body.innerHTML=TANIM.replace(/^/,'<svg width=0 height=0 style="position:absolute">')+'</svg>'+G2.map(ad=>'<div style="white-space:nowrap"><b style="position:absolute;padding:4px 8px">'+ad+'</b>'+KARELER[ad].map(p=>{const y=sapkaYeri(p);return '<svg width="'+Math.min(300,1790/KARELER[ad].length)+'" viewBox="22 18 126 136">'+kareCiz(p)+(SAPKASIZ.test(ad)?'':'<g transform="translate('+(85+y.x)+','+(146+y.y)+') rotate('+y.r+') scale(.54)"><g transform="translate(-29,-38)">'+DEKOR.sapka[2]+'</g></g>')+'</svg>'}).join('')+'</div>').join('');` });
await s.waitForTimeout(400); await s.screenshot({ path: cikti, fullPage: true }); await t.close();
