// Mualla'nın parçalardan kurulan çizimi. Görünüşü değiştirmek için burası değişir, bütün kareler yeniden üretilir.
const defs2=defs.replace('</defs>',`<filter id="kagit" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="g"/><feFlood flood-color="#FBF7EC"/><feComposite in2="g" operator="in" result="k"/><feOffset in="g" dx="5" dy="8" result="o"/><feFlood flood-color="#06201F" flood-opacity=".5"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="tehlike" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="8" height="16" fill="${C.rose}"/></pattern></defs>`);
const kes=s=>`<g filter="url(#kagit)">${s}</g>`;
const yazi=(x,y,t,b,r=C.milk,a='start',w=600)=>`<text x="${x}" y="${y}" font-family="Bahnschrift, 'Segoe UI', sans-serif" font-size="${b}" font-weight="${w}" fill="${r}" text-anchor="${a}">${t}</text>`;
function tup(c,w,n=20){const A=[],B=[];for(let i=0;i<=n;i++){const t=i/n,[x,y]=c(t),p=c(Math.min(1,t+.01)),q=c(Math.max(0,t-.01));const dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy)||1,k=w(t);A.push([x-dy/l*k,y+dx/l*k]);B.unshift([x+dy/l*k,y-dx/l*k])}return 'M'+[...A,...B].map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' L')+'Z'}
const egri=(a,b,c)=>t=>[0,1].map(i=>(1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i]);
const kivrim=(x,y,a,b,len)=>{a*=Math.PI/180;b=(b||.1)*Math.PI/180;return t=>[x+len*(Math.cos(a)-Math.cos(a+b*t))/b,y-len*(Math.sin(a+b*t)-Math.sin(a))/b]};
function kulak(x,y,a,b,len=165){const c=kivrim(x,y,a,b,len),w=t=>(10+14*Math.sin(Math.PI*Math.pow(t,.75)))*Math.sqrt(Math.max(0,1-t**6));
  return P(tup(c,w),C.milk)+F(tup(t=>c(.12+.56*t),t=>w(.12+.56*t)*.48*Math.sqrt(1-t**8)),C.rose)+P(tup(t=>c(.75+.25*t),t=>w(.75+.25*t)),C.navyL,4)}
const YUZ={
  kurnaz:F('M4,-76 C4,-96 32,-96 32,-78Z M40,-84 C42,-98 62,-96 61,-82Z',C.milk)+L('M3,-77 Q16,-84 32,-78',C.navy,7)+L('M41,-85 Q50,-90 61,-82',C.navy,6)+L('M4,-78 L-11,-88 M4,-74 L-10,-77',C.navy,4.5)+L('M4,-97 Q18,-103 30,-96',C.navy,5)+L('M40,-106 Q52,-116 63,-101',C.navy,5)+L('M34,-24 Q56,-10 74,-32',C.navy,5)+L('M70,-36 Q77,-34 78,-28',C.navy,4),
  sevinc:L('M4,-66 Q18,-90 32,-68',C.navy,7)+L('M42,-69 Q52,-90 62,-70',C.navy,6)+L('M4,-68 L-9,-76 M4,-64 L-9,-65',C.navy,4.5)+L('M2,-99 Q16,-109 30,-100',C.navy,5)+L('M40,-103 Q52,-113 63,-101',C.navy,5)+P('M30,-36 Q54,-26 76,-40 Q74,-8 50,-8 Q34,-10 30,-36Z',C.roseD,4.5)+F('M40,-16 Q52,-26 66,-18 Q60,-10 50,-10 Q44,-11 40,-16Z',C.rose),
  korku:`<g stroke="${C.navy}" stroke-width="4.5"><ellipse cx="17" cy="-70" rx="15" ry="22" fill="#fff"/><ellipse cx="51" cy="-71" rx="12" ry="21" fill="#fff"/></g><circle cx="20" cy="-68" r="5" fill="${C.navy}"/><circle cx="53" cy="-69" r="4.5" fill="${C.navy}"/>`+L('M3,-84 L-8,-93 M2,-78 L-10,-82',C.navy,4.5)+L('M0,-98 Q14,-112 28,-108',C.navy,5)+L('M44,-110 Q56,-110 66,-98',C.navy,5)+P('M46,-28 Q56,-36 66,-30 Q70,-14 58,-12 Q46,-13 46,-28Z',C.roseD,4.5),
  gayret:F('M4,-80 L32,-70 L32,-96 L4,-96Z M40,-72 L62,-80 L62,-96 L40,-96Z',C.milk)+L('M3,-81 L32,-71',C.navy,7)+L('M41,-73 L61,-81',C.navy,6)+L('M4,-81 L-10,-88',C.navy,4.5)+L('M0,-96 L30,-85',C.navy,6)+L('M42,-87 L64,-98',C.navy,6)+L('M34,-27 Q56,-13 77,-35',C.navy,5)};
const BAS_BOY=1.12;
// Göz kırpma ve muzip tek göz
YUZ.kirp=L('M4,-67 Q18,-57 32,-67',C.navy,6.5)+L('M42,-69 Q51,-60 61,-69',C.navy,5.5)+L('M5,-66 L-9,-61 M8,-62 L-4,-54',C.navy,4.5)+L('M4,-95 Q18,-101 30,-94',C.navy,5)+L('M40,-102 Q52,-111 63,-98',C.navy,5)+L('M34,-24 Q56,-10 74,-32',C.navy,5)+L('M70,-36 Q77,-34 78,-28',C.navy,4);
YUZ.goz=L('M3,-65 Q18,-78 33,-66',C.navy,7)+L('M4,-66 L-10,-72 M5,-62 L-9,-61',C.navy,4.5)+F('M40,-84 C42,-98 62,-96 61,-82Z',C.milk)+L('M41,-85 Q50,-90 61,-82',C.navy,6)+L('M2,-92 Q16,-100 30,-92',C.navy,5)+L('M40,-108 Q52,-119 64,-104',C.navy,5)+P('M34,-30 Q56,-22 76,-36 Q72,-10 52,-10 Q38,-12 34,-30Z',C.roseD,4.5);
function bas(p,x=6,y=-134){const k=p.k||[-58,-26],k2=p.k2||[-34,-30],y0=p.yuz||'kurnaz';
  const uc=(a,b,len)=>P(tup(kivrim(-22,-117,a,b,len),t=>(3.2+5.6*t)*(t>.9?1-(t-.9)*4:1)),C.rose,4)+L(`M${kivrim(-22,-117,a,b,len)(.8).map((v,i)=>v+(i?-3:-3))} l6,6`,C.saf,3.4), bg=p.bag||[k[0]-34,k[1]*.7];
  return G(x,y,BAS_BOY,p.bas||0,kulak(-26,-114,k2[0],k2[1],158)+
    P('M-34,-50 L-66,-32 L-46,-26 L-56,-4 L-32,-12 L-20,6 L4,-8Z',C.milk)+
    P('M-46,-36 C-64,-72 -44,-122 2,-126 C42,-128 64,-102 64,-74 C80,-68 88,-54 82,-38 C74,-14 46,0 14,-2 C-14,-2 -38,-14 -46,-36Z',C.milk)+
    F('M-46,-52 C-40,-20 -8,-8 18,-8 C44,-8 64,-16 74,-30 C52,-20 14,-18 -10,-32 C-30,-44 -38,-60 -38,-84Z',C.milkD,cr)+
    `<ellipse cx="2" cy="-46" rx="15" ry="10" fill="${C.rose}" ${cr}/>`+
    (y0=='sevinc'||y0=='korku'||y0=='kirp'?'':y0=='goz'?`<ellipse cx="51" cy="-69" rx="8" ry="16" fill="${C.navy}"/><circle cx="54" cy="-71" r="3.2" fill="#fff"/>`:`<ellipse cx="19" cy="-68" rx="10" ry="17" fill="${C.navy}"/><ellipse cx="51" cy="-69" rx="8" ry="16" fill="${C.navy}"/><circle cx="23" cy="-70" r="3.8" fill="#fff"/><circle cx="54" cy="-71" r="3.2" fill="#fff"/>`)+YUZ[y0]+
    P('M73,-60 Q82,-68 90,-60 Q90,-50 82,-48 Q74,-50 73,-60Z',C.rose,4)+
    (p.mendil===false?P('M-30,-112 C-26,-136 6,-142 18,-128 C24,-116 10,-108 4,-116',C.milk,4.5):P('M-51,-78 C-44,-116 -10,-138 22,-134 C46,-131 60,-116 64,-98 L55,-93 C44,-110 26,-117 4,-115 C-20,-112 -36,-94 -42,-68Z',C.rose)+[[-36,-94],[-12,-117],[18,-125],[44,-115]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4.2" fill="${C.saf}"/>`).join(''))+
    (p.mendil===false?'':uc(bg[0]-16,bg[1]+10,104)+uc(bg[0]+6,bg[1],84))+
    kulak(-20,-120,k[0],k[1],165)+
    (p.mendil===false?'':P('M-22,-120 C-50,-116 -66,-100 -60,-86 C-44,-86 -26,-100 -18,-112Z M-22,-122 C-34,-146 -28,-164 -14,-166 C-4,-152 -6,-132 -12,-118Z',C.rose,4.5)+`<circle cx="-19" cy="-119" r="10" fill="${C.rose}" stroke="${C.navy}" stroke-width="4.5"/>`))}
/** Ponpon kuyruk: ceketin arkasından taşar. */
const ponpon=(s)=>G(-64+s*.4,12-s,1.2,s*2,P('M-15,4 C-24,-2 -19,-15 -10,-13 C-7,-23 8,-22 9,-13 C19,-14 22,-1 14,4 C17,14 4,20 -2,14 C-10,20 -21,13 -15,4Z',C.milk,4.5)+F('M-13,6 C-6,12 6,11 13,4 C16,13 4,19 -2,13 C-9,18 -17,14 -13,6Z',C.milkD,cr));
function M2(p){const top=(a,b)=>[a[0]+b[0],a[1]+b[1]],sh=[[-28,-108],[30,-108]],hp=[[-15,2],[15,2]];
  const kol=(i,a)=>P(tup(egri(sh[i],top(sh[i],a.e),top(sh[i],a.h)),t=>13+4*t),i?C.saf:C.safD)+hand(sh[i][0]+a.h[0],sh[i][1]+a.h[1],a.r,a.open);
  const bacak=(i,l)=>P(tup(egri(hp[i],top(hp[i],l.k),top(hp[i],l.a)),t=>27-11*t),i?C.rose:C.roseD)+G(hp[i][0]+l.a[0],hp[i][1]+l.a[1]+6,1.12,l.r,boot(0,0,0));
  let s=kol(0,p.aB);
  if(!p.yarim)s+=`<g transform="rotate(${p.kuyruk||0},-20,-20)">`+P('M-34,-26 C-70,14 -84,62 -104,108 C-74,104 -48,82 -34,44 L-6,-4Z',C.safD)+P('M-26,-22 C-46,28 -52,78 -64,126 C-32,110 -8,72 4,2Z',C.saf)+'</g>'+ponpon(p.pon||0)+bacak(0,p.lB)+bacak(1,p.lF);
  s+=P('M-35,-34 L35,-34 C42,-14 44,4 42,18 C22,30 -22,30 -42,18 C-44,4 -42,-14 -35,-34Z',C.rose);
  s+=P('M-40,-118 C-28,-132 32,-132 42,-118 C41,-92 31,-68 27,-54 C32,-36 48,-18 54,0 C36,6 18,-4 10,-26 L0,-26 C-10,-2 -34,6 -56,-2 C-48,-20 -33,-38 -29,-56 C-35,-72 -40,-94 -40,-118Z',C.saf);
  s+=F('M-36,-114 C-36,-92 -31,-74 -25,-56 C-29,-40 -43,-20 -50,-4 C-38,-1 -26,-6 -18,-14 C-12,-36 -14,-70 -22,-123Z',C.safD,cr)+P('M-2,-128 L32,-128 L13,-52Z',C.milk,4)+P('M-10,-128 L14,-50 L2,-42 L-22,-110Z',C.rose,4)+P('M38,-126 L15,-50 L25,-58 L42,-106Z',C.rose,4)+`<circle cx="7" cy="-36" r="4.5" fill="${C.navy}"/>`;
  s+=bas(p)+P('M14,-127 L-9,-141 L-8,-112Z M14,-127 L38,-141 L37,-112Z',C.navyL,4)+`<circle cx="14" cy="-127" r="6" fill="${C.navyL}" stroke="${C.navy}" stroke-width="3"/>`;
  return s+(p.once||'')+kol(1,p.aF)}
