const C={bg:'#0E5552',bgD:'#0B4847',g1:'#19695F',g2:'#257D72',g3:'#0A3837',rose:'#E07088',roseD:'#A83F5C',saf:'#F4B52F',safD:'#C47D1A',navy:'#151D38',navyL:'#2B3763',milk:'#FBF7EC',milkD:'#BFD0C8'};
const P=(d,f,s=5,x='')=>`<path d="${d}" fill="${f}" stroke="${C.navy}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const F=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const cr='filter="url(#crayon)"';
const G=(x,y,s,r,inner,sx=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s*sx},${s})">${inner}</g>`;
const hose=(a,b,c,w,col)=>{const d=`M${a} Q${b} ${c}`;return L(d,C.navy,w+10)+L(d,col,w)};

function ear(x,y,r,fold){
  const o=fold?'M-17,4 C-34,-50 -36,-96 -14,-120 C12,-132 38,-120 56,-84 C64,-66 64,-48 56,-40 C42,-54 30,-74 17,-82 C22,-50 20,-20 17,4Z':'M-17,4 C-38,-70 -32,-146 -4,-190 C24,-146 28,-60 17,4Z';
  const i=fold?'M-6,-14 C-18,-50 -20,-84 -8,-102 C0,-104 6,-96 7,-84 C10,-56 10,-32 7,-14Z':'M-6,-14 C-20,-70 -16,-124 -3,-158 C11,-124 13,-62 7,-14Z';
  return G(x,y,1,r,P(o,C.milk)+F(i,C.rose)+(fold?'<circle cx="57" cy="-34" r="9" fill="none" stroke="'+C.navy+'" stroke-width="9"/><circle cx="57" cy="-34" r="9" fill="none" stroke="'+C.saf+'" stroke-width="4.5"/>':''));
}
function hand(x,y,r,open){
  const f=open?[[-15,-30],[0,-36],[15,-31]]:[[-9,-20],[1,-23],[11,-20]];
  let s=f.map(p=>L(`M${p[0]*.45},-8 L${p}`,C.navy,20)).join('')+L('M8,0 L25,-8',C.navy,19);
  s+=`<circle r="17" fill="${C.milk}" stroke="${C.navy}" stroke-width="5"/>`;
  s+=f.map(p=>L(`M${p[0]*.45},-6 L${p}`,C.milk,11)).join('')+L('M6,0 L25,-8',C.milk,10);
  return G(x,y,1,r,P('M-15,30 L15,30 L13,14 L-13,14Z',C.milk)+s);
}
function boot(x,y,r){return G(x,y,1,r,P('M-20,-14 L17,-14 L19,6 C40,8 58,14 58,30 L-22,30Z',C.navyL)+P('M-20,-18 L17,-18 L20,9 L34,14 L-4,18 L-21,14Z',C.milk,4)+`<circle cx="8" cy="-6" r="3" fill="${C.navy}"/><circle cx="10" cy="5" r="3" fill="${C.navy}"/>`)}
function hat(up){ // up: ağzı yukarı bakan şapka
  if(up) return P('M-58,0 C-52,40 -50,70 -52,104 C-20,114 20,114 52,104 C50,70 52,40 58,0Z',C.navyL)+P('M-57,14 C-20,28 20,28 57,14 L54,40 C20,53 -20,53 -54,40Z',C.saf,4)+F('M20,56 C30,54 42,52 50,50 L48,100 C38,105 28,107 20,108Z',C.navy,cr)+`<ellipse cx="0" cy="0" rx="92" ry="20" fill="${C.navyL}" stroke="${C.navy}" stroke-width="5"/><ellipse cx="0" cy="-1" rx="60" ry="11" fill="${C.rose}" stroke="${C.navy}" stroke-width="4"/>`;
  return P('M-52,0 C-50,-40 -52,-70 -60,-100 C-20,-114 20,-114 60,-100 C52,-70 50,-40 52,0Z',C.navyL)+P('M-52,-8 L-51,-34 C-20,-24 20,-24 51,-34 L52,-8 C20,4 -20,4 -52,-8Z',C.saf,4)+P('M-92,-4 C-60,16 60,16 92,-4 C70,-18 -70,-18 -92,-4Z',C.navyL);
}
function head(r,x=4,y=-138,e1=-14,e2=16){
  return G(x,y,1,r,
    ear(-22,-112,e1,false)+ear(24,-114,e2,true)+
    P('M-50,-50 L-76,-40 L-58,-32 L-70,-14 L-46,-16 L-38,2 L-18,-10Z',C.milk)+
    P('M-60,-66 C-64,-114 -22,-136 12,-132 C50,-128 66,-104 64,-80 C80,-76 90,-62 85,-45 C78,-18 54,-3 24,-3 C-22,-1 -55,-22 -60,-66Z',C.milk)+
    F('M-56,-62 C-54,-26 -16,-6 24,-7 C44,-8 62,-14 74,-28 C52,-20 8,-18 -16,-34 C-36,-46 -46,-62 -48,-86Z',C.milkD,cr)+
    '<ellipse cx="4" cy="-42" rx="17" ry="11" fill="'+C.rose+'" '+cr+'/>'+
    '<g stroke="'+C.navy+'" stroke-width="4"><ellipse cx="13" cy="-80" rx="17" ry="24" fill="#fff"/><ellipse cx="51" cy="-82" rx="13" ry="22" fill="#fff"/></g><ellipse cx="20" cy="-76" rx="9.5" ry="15" fill="'+C.navy+'"/><ellipse cx="56" cy="-78" rx="7.5" ry="14" fill="'+C.navy+'"/><circle cx="24" cy="-82" r="3.6" fill="#fff"/><circle cx="59" cy="-84" r="3.2" fill="#fff"/>'+
    F('M-7,-91 C-6,-110 32,-110 33,-91Z',C.milk)+F('M36,-97 C39,-110 62,-110 66,-97Z',C.milk)+
    L('M-7,-88 Q12,-98 33,-91',C.navy,7)+L('M37,-96 Q52,-104 66,-94',C.navy,6)+L('M-6,-89 L-22,-101 M-6,-86 L-24,-89 M-5,-81 L-19,-77',C.navy,4.5)+L('M65,-95 L75,-105',C.navy,4.5)+
    L('M-2,-114 Q14,-124 30,-114',C.navy,5)+L('M42,-122 Q56,-134 68,-117',C.navy,5)+
    '<ellipse cx="83" cy="-64" rx="9.5" ry="7" fill="'+C.rose+'" stroke="'+C.navy+'" stroke-width="4"/>'+
    L('M36,-34 Q56,-15 76,-37',C.navy,5)+L('M30,-41 Q31,-32 40,-33',C.navy,4)+
    P('M-22,-126 C-18,-158 24,-168 40,-144 C48,-128 34,-114 23,-121 C17,-128 25,-137 31,-131 C27,-147 6,-144 4,-124Z',C.milk,4.5));
}
function mualla(p){
  const sh=[[-30,-112],[32,-112]],hp=[[-15,8],[16,8]];const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const arm=(i,a)=>hose(sh[i],add(sh[i],a.e),add(sh[i],a.h),28,i?C.saf:C.safD)+hand(sh[i][0]+a.h[0],sh[i][1]+a.h[1],a.r,a.open);
  const leg=(i,l)=>hose(hp[i],add(hp[i],l.k),add(hp[i],l.a),36,i?C.rose:C.roseD)+boot(hp[i][0]+l.a[0],hp[i][1]+l.a[1]+8,l.r);
  const t=p.tails||0;
  let s='';
  s+=arm(0,p.aB);
  if(!p.noLegs){s+=`<g transform="rotate(${t},-20,-20)">`+P('M-34,-26 C-66,20 -78,70 -96,122 C-70,112 -48,84 -36,44 L-6,-4Z',C.safD)+P('M-26,-22 C-44,30 -46,86 -56,136 C-28,118 -8,74 4,2Z',C.saf)+'</g>';
    s+=leg(0,p.lB)+leg(1,p.lF);}
  s+=P('M-37,-32 L38,-32 L41,20 C20,30 -20,30 -40,20Z',C.rose);
  s+=P('M-42,-122 C-28,-136 32,-136 43,-122 C42,-96 32,-70 28,-54 C32,-38 46,-20 50,-2 C34,4 18,-6 10,-28 L0,-28 C-10,-4 -34,4 -52,-4 C-46,-22 -34,-40 -30,-56 C-36,-74 -42,-98 -42,-122Z',C.saf);
  s+=F('M-38,-118 C-38,-94 -32,-74 -26,-56 C-30,-40 -41,-22 -46,-6 C-36,-3 -26,-6 -19,-14 C-13,-36 -15,-72 -24,-127Z',C.safD,cr);
  s+=P('M-2,-134 L34,-134 L13,-52Z',C.milk,4)+P('M-10,-133 L14,-50 L2,-42 L-22,-114Z',C.rose,4)+P('M38,-131 L15,-50 L25,-58 L42,-110Z',C.rose,4)+'<circle cx="7" cy="-38" r="4" fill="'+C.navy+'"/>';
  s+=head(p.head||0,4,-138,p.e1,p.e2);
  s+=P('M14,-131 L-8,-145 L-7,-117Z M14,-131 L37,-145 L36,-117Z',C.navyL,4)+`<circle cx="14" cy="-131" r="6" fill="${C.navyL}" stroke="${C.navy}" stroke-width="3"/>`;
  s+=(p.before||'')+arm(1,p.aF)+(p.extra||'');
  return s;
}
const POSE={
  dur:{e1:-16,e2:14,aB:{e:[-62,50],h:[-12,92],r:165},aF:{e:[92,44],h:[130,-22],r:4,open:1},lB:{k:[-14,70],a:[-22,146],r:0},lF:{k:[18,70],a:[24,146],r:0},before:G(164,-166,.62,8,hat(false))},
  kos:{head:-4,e1:-62,e2:-38,tails:38,aB:{e:[-56,26],h:[-82,-22],r:-40},aF:{e:[34,52],h:[84,20],r:60},lB:{k:[-20,80],a:[-116,76],r:62},lF:{k:[96,24],a:[74,118],r:-16}},
  firla:{head:-8,e1:-8,e2:24,tails:-12,aB:{e:[-60,0],h:[-96,-62],r:-40,open:1},aF:{e:[84,-14],h:[112,-92],r:22,open:1},lB:{k:[-44,54],a:[-24,122],r:42},lF:{k:[44,50],a:[4,104],r:34}},
  cik:{noLegs:1,head:4,e1:-20,e2:20,aB:{e:[-62,34],h:[-58,92],r:180},aF:{e:[88,0],h:[108,-72],r:18,open:1}}
};
const dove=(x,y,s,sx=1)=>G(x,y,s,0,P('M-44,4 L-78,-6 L-70,10 L-80,20 L-40,20 C-20,36 22,34 32,6 C36,-4 34,-10 40,-18 C36,-34 14,-36 8,-20 C4,-6 -20,-6 -44,4Z',C.milk)+F('M-34,14 C-14,28 14,22 22,4 C8,12 -14,12 -34,14Z',C.milkD,cr)+P('M39,-22 L52,-18 L38,-13Z',C.saf,3)+`<circle cx="26" cy="-21" r="3" fill="${C.navy}"/>`+L('M-6,32 L-6,42 M6,32 L6,42',C.saf,4),sx);
function trunk(x,y,w,h,c,cd){return P(`M${x},${y} h${w} v${h} h${-w}Z`,c)+F(`M${x+3},${y+h*.55} h${w-6} v${h*.45-3} h${-w+6}Z`,cd,cr)+[.2,.8].map(k=>P(`M${x+w*k-11},${y} h22 v${h} h-22Z`,C.saf,4)).join('')+L(`M${x+4},${y+h*.36} h${w-8}`,C.navy,5)+P(`M${x+w/2-15},${y+h*.28} h30 v30 h-30Z`,C.saf,4)+F(`M${x},${y-9} h${w} v14 h${-w}Z`,C.milk)+L(`M${x},${y-9} h${w}`,C.navy,4)+L(`M${x},${y+5} h${w}`,C.navy,4)}
function card(x,y,w,h,r,suit){const s=suit=='k'?'M0,-26 L18,0 L0,26 L-18,0Z':'M0,24 C-40,-6 -20,-32 0,-12 C20,-32 40,-6 0,24Z';return G(x,y,1,r,P(`M${-w/2+12},${-h/2} h${w-24} q12,0 12,12 v${h-24} q0,12 -12,12 h${-w+24} q-12,0 -12,-12 v${-h+24} q0,-12 12,-12Z`,C.milk)+F(`M${-w/2+6},${h*.1} h${w-12} v${h*.36} h${-w+12}Z`,C.milkD,cr)+F(s,suit=='k'?C.roseD:C.rose,`transform="scale(1.5)"`)+F(s,suit=='k'?C.roseD:C.rose,`transform="translate(${-w/2+22},${-h/2+28}) scale(.45)"`))}

const defs=`<defs><filter id="crayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -11 6.1" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="tas" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .04  0 0 0 0 .1  0 0 0 0 .14  0 0 0 -7 3.15"/></filter></defs>`;
const grain=(w,h)=>`<rect width="${w}" height="${h}" filter="url(#tas)" opacity=".2"/>`;

function sahne(){
  const W=1688,H=780;let s='';
  s+=F(`M0,0H${W}V${H}H0Z`,C.bg);
  for(let i=0;i<22;i++){const a=i/22*Math.PI*1.16-.25,b=a+.075;const q=t=>[600+Math.cos(t)*1700,-30+Math.sin(t)*1500];s+=F(`M600,-30 L${q(a)} L${q(b)}Z`,C.bgD)}
  s+=F('M330,0 C360,74 840,74 870,0Z',C.saf)+L('M330,0 C360,74 840,74 870,0',C.navy,10);
  s+=F('M400,46 L800,46 L1010,700 L190,700Z',C.g2,'opacity=".34"');
  // İstanbul panosu
  const min=x=>`M${x-6},470 V300 L${x-10},300 V292 L${x-5},292 V262 L${x},232 L${x+5},262 V292 L${x+10},292 V300 L${x+6},300 V470Z`;
  s+=`<g fill="${C.g1}"><path d="M0,470 V420 H70 V400 H120 V430 H190 V396 H236 V440 H860 V410 H900 V384 H960 V424 H1330 V398 H1390 V430 H1450 V404 H1520 V436 H1600 V410 H1688 V470Z"/><path d="M880,470 V404 H900 C900,350 950,322 990,316 L993,300 L996,316 C1040,322 1088,350 1088,404 H1108 V470Z"/><path d="M856,470 V424 C856,400 892,400 892,424 V470Z M1096,470 V424 C1096,400 1134,400 1134,424 V470Z"/><path d="${min(842)}"/><path d="${min(1150)}"/><path d="M1486,470 V312 H1478 V298 H1486 V280 H1492 L1516,226 L1540,280 H1546 V298 H1554 V312 H1546 V470Z"/></g>`;
  s+=F('M880,404 H1108 V470 H880Z',C.bg,cr);
  const wave=(y,c,o)=>{let d=`M-40,${y}`;for(let x=-40+o;x<W+60;x+=64)d+=` q32,-26 64,0`;return F(d+` V${y+150} H-40Z`,c)};
  s+=wave(474,C.g2,0);
  s+=G(1395,470,1,0,F('M-88,-16 H92 L74,18 H-70Z M-60,-38 H60 V-16 H-60Z M-34,-56 H34 V-38 H-34Z M-8,-92 H14 V-56 H-8Z',C.milkD,'opacity=".62"')+F('M-8,-86 H14 V-74 H-8Z',C.rose)+L('M6,-104 C24,-120 50,-104 66,-122',C.milkD,12,'opacity=".4"'));
  s+=wave(506,C.g1,0)+wave(544,C.bg,0);
  s+=F(`M0,690 H${W} V${H} H0Z`,C.g3)+[0,1,2,3,4,5,6,7,8].map(i=>L(`M${i*211},780 L${422+i*105},692`,C.bgD,4)).join('');
  // perdeler
  const cur=(x,m)=>G(x,0,1,0,F('M0,0 H150 C120,220 96,420 60,560 C44,640 30,700 0,760Z',C.roseD)+[18,54,92].map((k,i)=>F(`M${k},0 H${k+20} C${k*.8+18},260 ${k*.5+14},470 ${k*.3+8},${640-i*50} C${k*.4},460 ${k*.72},240 ${k},0Z`,C.rose)).join('')+F('M0,470 C40,486 66,494 82,488 L74,520 C50,524 20,514 0,502Z',C.saf),m);
  s+=cur(0,1)+cur(W,-1);
  // iskambil evi
  s+=card(505,585,150,235,14,'k')+card(715,585,150,235,-14,'h');
  s+=P('M420,452 H800 V478 H420Z',C.milk)+F('M424,466 H796 V476 H424Z',C.milkD,cr)+[470,540,610,680,750].map((x,i)=>F('M0,-7 L6,0 L0,7 L-6,0Z',i%2?C.navyL:C.rose,`transform="translate(${x},459)"`)).join('');
  // sol sandıklar
  s+=trunk(96,600,250,110,C.navyL,C.navy)+trunk(134,506,176,94,C.roseD,C.navy);
  s+=dove(214,456,.92);
  // mendil köprü
  const q=[[800,464],[868,506],[942,524],[1016,518],[1084,484]];
  for(let i=0;i<4;i++){const[a,b]=[q[i],q[i+1]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];s+=P(`M${a} Q${m[0]-4},${m[1]-22} ${b} Q${m[0]+6},${m[1]+34} ${a}Z`,[C.saf,C.rose,C.milk,C.saf][i])}
  q.slice(1,4).forEach((k,i)=>{s+=P(`M${k[0]},${k[1]} l-12,38 l12,-8 l12,12Z`,[C.rose,C.milk,C.saf][i],4)+`<circle cx="${k[0]}" cy="${k[1]}" r="10" fill="${[C.saf,C.rose,C.milk][i]}" stroke="${C.navy}" stroke-width="4"/>`});
  // sağ platformlar
  s+=trunk(1062,590,330,120,C.navyL,C.navy)+trunk(1080,486,240,104,C.roseD,C.navy);
  s+=card(1532,560,176,290,0,'h')+P('M1430,392 H1640 V416 H1430Z',C.milk)+F('M1434,405 H1636 V414 H1434Z',C.milkD,cr)+dove(1560,350,.86,-1);
  // eldiven: dumanı yakalıyor
  s+=[[-62,8,34],[60,14,36],[-26,-20,40],[30,-22,42],[0,20,44]].map(p=>`<circle cx="${600+p[0]}" cy="${392+p[1]}" r="${p[2]}" fill="${C.milkD}" stroke="${C.navy}" stroke-width="5"/>`).join('')+[[-62,8,30],[60,14,32],[-26,-20,36],[30,-22,38],[0,20,40]].map(p=>`<circle cx="${600+p[0]}" cy="${392+p[1]}" r="${p[2]}" fill="${C.milkD}"/>`).join('')+L('M570,384 q14,-20 30,-2 q-4,18 -18,10 M628,398 q12,-14 24,0',C.g1,5);
  s+=P('M508,-10 H694 L680,78 H524Z',C.navyL)+F('M640,-10 H692 L678,76 H630Z',C.navy,cr);
  s+=P('M514,66 H690 L684,118 H520Z',C.milk)+`<circle cx="542" cy="92" r="9" fill="${C.saf}" stroke="${C.navy}" stroke-width="4"/>`;
  s+=hose([662,196],[738,262],[664,346],40,C.milk);
  s+=P('M526,118 H678 C700,160 706,206 684,238 C650,258 560,260 526,238 C502,206 506,160 526,118Z',C.milk);
  s+=F('M640,124 C664,170 660,214 634,244 C660,244 676,238 682,234 C702,204 696,160 676,122Z',C.milkD,cr);
  s+=hose([528,216],[470,290],[524,366],38,C.milk)+hose([568,230],[532,308],[566,386],40,C.milk)+hose([612,232],[602,310],[612,384],40,C.milk);
  s+=L('M560,146 V196 M600,142 V198 M640,146 V194',C.navy,5);
  // şapkanın yayı
  s+=L('M662,372 C780,214 1010,180 1160,392',C.milk,7,'stroke-dasharray="2 21"');
  s+=G(846,247,.36,-32,hat(false))+G(1010,268,.36,48,hat(false));
  // şapka ve Mualla
  s+=[-54,-28,0,28,54].map(k=>L(`M${1200+k*1.1},374 L${1200+k*1.9},${340+Math.abs(k)*.2}`,C.saf,7)).join('');
  s+=G(1212,250,.5,6,mualla(POSE.firla));
  s+=G(1200,398,.72,0,hat(true));
  // sahne ışıkları
  for(let x=500;x<1240;x+=92)s+=P(`M${x-30},780 C${x-34},742 ${x+34},742 ${x+30},780Z`,C.saf,5)+L(`M${x},752 V780 M${x-14},757 L${x-18},780 M${x+14},757 L${x+18},780`,C.safD,4);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${s}${grain(W,H)}</svg>`;
}
function karakter(){
  const W=1688,H=950;let s=F(`M0,0H${W}V${H}H0Z`,C.bg);
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2;const q=t=>[420+Math.cos(t)*1900,470+Math.sin(t)*1900];s+=F(`M420,470 L${q(a)} L${q(a+.12)}Z`,C.bgD)}
  s+=F(`M0,846 H${W} V${H} H0Z`,C.g3);
  s+=`<ellipse cx="420" cy="862" rx="210" ry="20" fill="${C.navy}" opacity=".5"/><ellipse cx="860" cy="862" rx="120" ry="12" fill="${C.navy}" opacity=".5"/><ellipse cx="1480" cy="862" rx="120" ry="12" fill="${C.navy}" opacity=".5"/>`;
  s+=G(400,628,1.27,0,mualla(POSE.dur));
  s+=G(872,726,.78,8,mualla(POSE.kos));
  s+=G(1180,430,.82,6,mualla(POSE.firla));
  s+=G(1480,742,.84,0,mualla(POSE.cik))+G(1480,752,1.02,0,hat(true));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${s}${grain(W,H)}</svg>`;
}
