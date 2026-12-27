/* Figures SVG : fig("type:valeur") */
const K={rouge:'#d3222a',vert:'#0a8a4a',jaune:'#f7c600',noir:'#15181b',blanc:'#ffffff',bleu:'#1457a8',mer:'#8fcbe6',mer2:'#5fb0d3',ciel:'#dff1f9',nuit:'#0a1420',sable:'#f0d592'};
const MARQUES={
 bab:{n:'Latérale bâbord',corps:'cyl',b:['rouge'],top:'cyl',tc:'rouge',feu:'rouge',ry:'Rouge, rythme quelconque',cote:'À laisser à bâbord en entrant'},
 tri:{n:'Latérale tribord',corps:'cone',b:['vert'],top:'cone',tc:'vert',feu:'vert',ry:'Vert, rythme quelconque',cote:'À laisser à tribord en entrant'},
 triB:{n:'Latérale tribord (région B)',corps:'cone',b:['rouge'],top:'cone',tc:'rouge',feu:'rouge',ry:'Rouge, rythme quelconque',cote:'À laisser à tribord en entrant, en région B'},
 babB:{n:'Latérale bâbord (région B)',corps:'cyl',b:['vert'],top:'cyl',tc:'vert',feu:'vert',ry:'Vert, rythme quelconque',cote:'À laisser à bâbord en entrant, en région B'},
 prefT:{n:'Chenal préféré à tribord',corps:'cyl',b:['rouge','vert','rouge'],top:'cyl',tc:'rouge',feu:'rouge',ry:'Rouge, éclats groupés 2+1',cote:'Chenal principal à tribord'},
 prefB:{n:'Chenal préféré à bâbord',corps:'cone',b:['vert','rouge','vert'],top:'cone',tc:'vert',feu:'vert',ry:'Vert, éclats groupés 2+1',cote:'Chenal principal à bâbord'},
 N:{n:'Cardinale Nord',corps:'esp',b:['noir','jaune'],top:'uu',tc:'noir',feu:'blanc',ry:'Blanc, scintillant continu',cote:'Passer au nord'},
 E:{n:'Cardinale Est',corps:'esp',b:['noir','jaune','noir'],top:'ud',tc:'noir',feu:'blanc',ry:'Blanc, 3 scintillements',cote:"Passer à l'est"},
 S:{n:'Cardinale Sud',corps:'esp',b:['jaune','noir'],top:'dd',tc:'noir',feu:'blanc',ry:'Blanc, 6 scintillements + 1 éclat long',cote:'Passer au sud'},
 W:{n:'Cardinale Ouest',corps:'esp',b:['jaune','noir','jaune'],top:'du',tc:'noir',feu:'blanc',ry:'Blanc, 9 scintillements',cote:"Passer à l'ouest"},
 dan:{n:'Danger isolé',corps:'esp',b:['noir','rouge','noir'],top:'oo',tc:'noir',feu:'blanc',ry:'Blanc, 2 éclats groupés',cote:'Passer au large, de tous côtés'},
 sai:{n:'Eaux saines',corps:'esp',v:['rouge','blanc','rouge','blanc','rouge','blanc','rouge'],top:'o',tc:'rouge',feu:'blanc',ry:'Blanc, isophase, à occultations ou 1 éclat long toutes les 10 s',cote:'Eaux saines tout autour'},
 spe:{n:'Marque spéciale',corps:'esp',b:['jaune'],top:'x',tc:'jaune',feu:'jaune',ry:'Jaune, rythme quelconque',cote:'Se reporter à la carte'},
 epa:{n:'Épave nouvelle',corps:'esp',v:['bleu','jaune','bleu','jaune','bleu','jaune','bleu'],top:'+',tc:'jaune',feu:'bleu',ry:'Bleu et jaune alternés',cote:"S'écarter largement"},
 pbab:{n:'Plage : bâbord du chenal',corps:'cyl',b:['jaune'],top:'',feu:'jaune',ry:'',cote:'À laisser à bâbord en venant vers la plage'},
 ptri:{n:'Plage : tribord du chenal',corps:'cone',b:['jaune'],top:'',feu:'jaune',ry:'',cote:'À laisser à tribord en venant vers la plage'},
 psph:{n:'Limite de zone (300 m, baignade)',corps:'sph',b:['jaune'],top:'',feu:'jaune',ry:'',cote:'Limite de zone réservée ou des 300 m'}
};
const RYTHMES={N:[1,[[0,.5,'blanc']]],
 E:[10,[0,1,2].map(i=>[i,.5,'blanc'])],
 S:[15,[0,1,2,3,4,5].map(i=>[i,.5,'blanc']).concat([[6.2,2.2,'blanc']])],
 W:[15,[0,1,2,3,4,5,6,7,8].map(i=>[i,.5,'blanc'])],
 dan:[6,[[0,.6,'blanc'],[1.3,.6,'blanc']]],
 sai:[10,[[0,2.2,'blanc']]],
 spe:[4,[[0,.7,'jaune']]],
 epa:[3,[[0,1,'bleu'],[1.5,1,'jaune']]],
 bab:[4,[[0,1,'rouge']]],tri:[4,[[0,1,'vert']]]};
let _u=0;
const svg=(c,extra='')=>`<svg viewBox="0 0 320 200" class="fig" role="img" aria-label="Illustration" ${extra}>${c}</svg>`;
const st='stroke="#15181b" stroke-width="1.5" stroke-linejoin="round"';
const cone=(x,y,s,up,f)=>`<path d="${up?`M${x} ${y-s}L${x+s} ${y+s*.75}H${x-s}Z`:`M${x} ${y+s*.75}L${x+s} ${y-s}H${x-s}Z`}" fill="${f}" ${st}/>`;
function voyant(t,x,y,f,k=1){const s=13*k,g=22*k;
 const two={uu:[1,1],dd:[0,0],ud:[1,0],du:[0,1]}[t];
 if(two)return cone(x,y-g,s,two[0],f)+cone(x,y+2*k,s,two[1],f);
 if(t==='oo')return `<circle cx="${x}" cy="${y-g}" r="${9.5*k}" fill="${f}" ${st}/><circle cx="${x}" cy="${y+1}" r="${9.5*k}" fill="${f}" ${st}/>`;
 if(t==='o')return `<circle cx="${x}" cy="${y-6*k}" r="${11*k}" fill="${f}" ${st}/>`;
 if(t==='cyl')return `<rect x="${x-10*k}" y="${y-18*k}" width="${20*k}" height="${23*k}" fill="${f}" ${st}/>`;
 if(t==='cone')return cone(x,y-5*k,13*k,1,f);
 if(t==='x'||t==='+'){const r=t==='x'?45:0;return `<g transform="rotate(${r} ${x} ${y-6*k})"><path d="M${x-3.5*k} ${y-20*k}h${7*k}v${10.5*k}h${10.5*k}v${7*k}h-${10.5*k}v${10.5*k}h-${7*k}v-${10.5*k}h-${10.5*k}v-${7*k}h${10.5*k}z" fill="${f}" ${st}/></g>`}
 return ''}
function bouee(id,x,y,k=1){const m=MARQUES[id],u='c'+(++_u);let path,h,top;
 if(m.corps==='cyl'){h=70*k;path=`M${x-26*k} ${y-h}h${52*k}v${h}h-${52*k}z`}
 else if(m.corps==='cone'){h=78*k;path=`M${x} ${y-h}L${x+32*k} ${y}H${x-32*k}Z`}
 else if(m.corps==='sph'){h=62*k;path=`M${x-33*k} ${y-31*k}a${33*k} ${33*k} 0 0 1 ${66*k} 0v${31*k}h-${66*k}z`}
 else{h=92*k;path=`M${x-9*k} ${y-h}h${18*k}l${9*k} ${h-14*k}h${9*k}v${14*k}h-${54*k}v-${14*k}h${9*k}z`}
 let bands='';
 if(m.v)m.v.forEach((c,i)=>{const w=54*k/m.v.length;bands+=`<rect x="${x-27*k+i*w}" y="${y-h}" width="${w+.5}" height="${h}" fill="${K[c]}"/>`});
 else m.b.forEach((c,i)=>{const q=(h+4)/m.b.length;bands+=`<rect x="${x-40*k}" y="${y-h-2+i*q}" width="${80*k}" height="${q+.6}" fill="${K[c]}"/>`});
 const ty=y-h-14*k;
 return `<clipPath id="${u}"><path d="${path}"/></clipPath>`+(m.top?`<path d="M${x} ${y-h}V${ty-8*k}" stroke="#15181b" stroke-width="${3*k}"/>`:'')+`<g clip-path="url(#${u})">${bands}</g><path d="${path}" fill="none" ${st}/>`+voyant(m.top,x,ty,K[m.tc]||'#000',k)}
const mer=y=>`<rect width="320" height="200" fill="${K.ciel}"/><rect y="${y}" width="320" height="${200-y}" fill="${K.mer}"/>`;
const vagues=y=>`<path d="M0 ${y+12}q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`;
const lum={rouge:'#ff3b3b',vert:'#2df08a',blanc:'#fff6d8',jaune:'#ffc93a',bleu:'#4aa3ff'};
const feu=(x,y,c,r=6)=>`<circle cx="${x}" cy="${y}" r="${r*3}" fill="${lum[c]}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r*1.8}" fill="${lum[c]}" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="${lum[c]}"/>`;
/* Feux de navires vus de nuit : [x, y, couleur] */
const NAVIRES={
 mf:{n:'Navire à moteur vu de face',l:[[160,62,'blanc'],[142,112,'vert'],[178,112,'rouge']]},
 mb:{n:'Navire à moteur vu par bâbord',l:[[140,62,'blanc'],[122,112,'rouge']]},
 mt:{n:'Navire à moteur vu par tribord',l:[[180,62,'blanc'],[198,112,'vert']]},
 p:{n:"Feu de poupe, ou navire au mouillage",l:[[160,108,'blanc']]},
 vf:{n:'Voilier vu de face',l:[[146,112,'vert'],[174,112,'rouge']]},
 vb:{n:'Voilier vu par bâbord',l:[[150,112,'rouge']]},
 g50:{n:'Navire à moteur de plus de 50 m, vu par tribord',l:[[212,72,'blanc'],[122,48,'blanc'],[196,116,'vert']]},
 ch:{n:'Chalutier en pêche, vu par tribord',l:[[160,48,'vert'],[160,76,'blanc'],[190,116,'vert']]},
 pe:{n:'Navire en pêche (non chalutier), vu par bâbord',l:[[160,48,'rouge'],[160,76,'blanc'],[130,116,'rouge']]},
 pi:{n:'Bateau-pilote, vu par tribord',l:[[160,48,'blanc'],[160,76,'rouge'],[190,116,'vert']]},
 nm:{n:'Navire non maître de sa manœuvre',l:[[160,58,'rouge'],[160,90,'rouge']]},
 rm:{n:'Navire à capacité de manœuvre restreinte',l:[[160,42,'rouge'],[160,70,'blanc'],[160,98,'rouge']]},
 te:{n:"Navire handicapé par son tirant d'eau",l:[[150,40,'rouge'],[150,64,'rouge'],[150,88,'rouge'],[196,66,'blanc'],[178,122,'vert']]},
 rq:{n:'Remorqueur en remorque, vu par tribord',l:[[190,44,'blanc'],[190,70,'blanc'],[206,116,'vert'],[62,122,'vert']]},
 rouge:{n:'Feu rouge',l:[[160,96,'rouge']]},vert:{n:'Feu vert',l:[[160,96,'vert']]}
};
const nuit=()=>`<rect width="320" height="200" fill="${K.nuit}"/><rect y="138" width="320" height="62" fill="#0f2233"/><g fill="#fff" opacity=".45"><circle cx="30" cy="24" r="1"/><circle cx="84" cy="50" r="1.2"/><circle cx="262" cy="22" r="1.1"/><circle cx="296" cy="62" r="1"/><circle cx="232" cy="40" r=".9"/><circle cx="52" cy="88" r=".9"/></g>`;
const coque=(x,y,a,c,v,sail)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0-26C12-12 13 4 11 24H-11C-13 4-12-12 0-26Z" fill="${c}" ${st}/>${v?`<path d="M0-12Q${sail*16} 6 ${sail*9} 22" fill="none" stroke="#fff" stroke-width="4"/><path d="M0-12Q${sail*16} 6 ${sail*9} 22" fill="none" stroke="#15181b" stroke-width="1.2"/>`:`<rect x="-6" y="-4" width="12" height="14" rx="3" fill="#fff" ${st}/>`}</g>`;
const route=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#15181b" stroke-width="2" stroke-dasharray="6 6" opacity=".6"/>`;
const CROIS={
 MMD:route(160,140,160,20)+route(236,70,60,70)+coque(160,164,0,'#e0338f')+coque(262,70,-90,'#fff'),
 MMG:route(160,140,160,20)+route(84,70,260,70)+coque(160,164,0,'#e0338f')+coque(58,70,90,'#fff'),
 MMF:route(160,136,160,64)+coque(160,164,0,'#e0338f')+coque(160,38,180,'#fff'),
 MVG:route(160,140,160,20)+route(84,70,260,70)+coque(160,164,0,'#e0338f')+coque(58,70,90,'#fff',1,1),
 RAT:route(160,140,160,84)+route(160,30,160,8)+coque(160,164,0,'#e0338f')+coque(160,56,0,'#fff',1,1),
 VVA:route(104,136,176,64)+route(216,136,144,64)+coque(88,152,45,'#fff',1,1)+coque(232,152,-45,'#fff',1,-1)+`<path d="M160 8v30m-7-9l7 10 7-10" fill="none" stroke="#15181b" stroke-width="3"/><text x="176" y="26" class="ft">Vent</text>`
};
const nageur='<circle cx="176" cy="84" r="9"/><path d="M118 112l34-24 26 18-14 6-14-8-14 10z"/><path d="M104 124q12-9 24 0t24 0 24 0 24 0" fill="none" stroke="#15181b" stroke-width="6"/>';
const PICTO={
 nomot:'<path d="M112 92h84l14-6-12 32h-78z"/><path d="M134 90l8-20h26l8 20z"/><circle cx="110" cy="122" r="7"/>',
 noanc:'<g fill="none" stroke="#15181b" stroke-width="8" stroke-linecap="round"><circle cx="160" cy="66" r="8"/><path d="M160 76v58M142 88h36M126 108q6 26 34 26t34-26"/></g>',
 nobain:nageur};
const FLAGS={
 A:'<path d="M90 50h70v100H90z" fill="#fff"/><path d="M160 50h80l-26 50 26 50h-80z" fill="#1457a8"/><path d="M90 50h150l-26 50 26 50H90z" fill="none" stroke="#15181b" stroke-width="2"/>',
 jaune:'<rect x="95" y="55" width="130" height="86" fill="#f7c600" stroke="#15181b" stroke-width="2"/>',
 rouge:'<rect x="95" y="55" width="130" height="86" fill="#d3222a" stroke="#15181b" stroke-width="2"/>',
 vert:'<rect x="95" y="55" width="130" height="86" fill="#0a8a4a" stroke="#15181b" stroke-width="2"/>',
 violet:'<rect x="95" y="55" width="130" height="86" fill="#7b3fa0" stroke="#15181b" stroke-width="2"/>',
 rj:'<rect x="95" y="55" width="130" height="43" fill="#d3222a"/><rect x="95" y="98" width="130" height="43" fill="#f7c600"/><rect x="95" y="55" width="130" height="86" fill="none" stroke="#15181b" stroke-width="2"/>',
 NC:(()=>{let o='';for(let i=0;i<16;i++)o+=`<rect x="${110+(i%4)*25}" y="${10+(i>>2)*20}" width="25" height="20" fill="${((i%4)+(i>>2))%2?'#fff':'#1457a8'}"/>`;['#1457a8','#fff','#d3222a','#fff','#1457a8'].forEach((c,i)=>o+=`<rect x="110" y="${108+i*16}" width="100" height="16" fill="${c}"/>`);return o+'<path d="M110 10h100v80H110zM110 108h100v80H110z" fill="none" stroke="#15181b" stroke-width="2"/>'})()
};
function feuRythme(id,x,y,r=9){const [T,L]=RYTHMES[id];return L.reduce((o,[d,du,c])=>{o[c]=o[c]||[];o[c].push([d,du]);return o},{})&&Object.entries(L.reduce((o,[d,du,c])=>((o[c]=o[c]||[]).push([d,du]),o),{})).map(([c,l])=>{
 const kt=[0],v=[l[0][0]===0?1:0];l.forEach(([d,du])=>{if(d>0){kt.push(d/T);v.push(1)}kt.push((d+du)/T);v.push(0)});
 return `<g opacity="0">${feu(x,y,c,r)}<animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt.map(k=>+k.toFixed(4)).join(';')}" values="${v.join(';')}"/></g>`}).join('')}
function frise(id,y=176){const [T,L]=RYTHMES[id],P=id==='N'?10:T,rep=Math.round(P/T);let o=`<rect x="20" y="${y-7}" width="280" height="14" rx="3" fill="#1d3448"/>`;for(let r=0;r<rep;r++)L.forEach(([d,du,c])=>{o+=`<rect x="${20+(d+r*T)/P*280}" y="${y-7}" width="${du/P*280}" height="14" fill="${lum[c]}"/>`});return o+`<text x="300" y="${y-12}" text-anchor="end" class="ft fb">${P} s</text>`}
function fig(spec){const i=spec.indexOf(':'),t=spec.slice(0,i),v=spec.slice(i+1);
 if(t==='m'){const L=v.split('+');return svg(mer(150)+L.map((id,j)=>bouee(id,L.length===1?160:100+j*120,158,L.length===1?1:.85)).join('')+vagues(150))}
 if(t==='r')return svg(nuit()+`<path d="M152 138l4-50h8l4 50z" fill="#1c3040"/>`+feuRythme(v,160,78)+frise(v));
 if(t==='n')return svg(nuit()+NAVIRES[v].l.map(([x,y,c])=>feu(x,y,c,5)+`<ellipse cx="${x}" cy="${156+(y%13)}" rx="3" ry="9" fill="${lum[c]}" opacity=".22"/>`).join(''));
 if(t==='s'){const L=v.split(','),h=L.length*40,y0=100-h/2+20;const jour=`<rect width="320" height="200" fill="${K.ciel}"/><path d="M160 0V200" stroke="#6b7780" stroke-width="2"/>`;
  return svg(jour+L.map((s,j)=>{const y=y0+j*40;return s==='b'?`<circle cx="160" cy="${y}" r="17" fill="#15181b"/>`:s==='l'?`<path d="M160 ${y-19}l16 19-16 19-16-19z" fill="#15181b"/>`:s==='cy'?`<rect x="143" y="${y-26}" width="34" height="52" fill="#15181b"/>`:s==='ct'?cone(160,y+5,17,0,'#15181b'):s==='cb'&&L.length>1?cone(160,y-1,17,1,'#15181b'):cone(160,y,24,0,'#15181b')}).join(''))}
 if(t==='c')return svg(`<rect width="320" height="200" fill="${K.mer}"/>${CROIS[v]}${v==='VVA'?'':'<text x="184" y="184" class="ft">Moi</text>'}`);
 if(t==='o'){let x=0,o='';v.split(' ').forEach(s=>{const w=s==='l'?84:18;o+=`<rect x="${x}" y="80" width="${w}" height="40" rx="5" fill="#fff"/>`;x+=w+14});x-=14;return svg(`<rect width="320" height="200" fill="#0d5c7d"/><g transform="translate(${160-x/2} 0)">${o}</g>`)}
 if(t==='t'){const y0=v[0]==='Y',L=(y0?v.slice(1):v).split(''),c={R:'rouge',r:'rouge',V:'vert',B:'blanc'};const top=100-(L.length-1)*26;
  return svg(`<rect width="320" height="200" fill="#1c2a36"/><rect x="136" y="${top-26}" width="48" height="${L.length*52}" rx="8" fill="#0a0f14"/>${y0?`<rect x="86" y="${top-26}" width="48" height="52" rx="8" fill="#0a0f14"/>${feu(110,top,'jaune',11)}`:''}`+L.map((l,j)=>{const f=feu(160,top+j*52,c[l],11);return l==='r'?`<g>${f}<animate attributeName="opacity" dur="1.6s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.5" values="1;.12"/></g>`:f}).join(''))}
 if(t==='p'){const fond='<rect width="320" height="200" fill="#cfe7f2"/>';if(v==='v5')return svg(fond+'<circle cx="160" cy="100" r="76" fill="#fff" stroke="#d3222a" stroke-width="16"/><text x="160" y="116" text-anchor="middle" font-size="68" font-weight="700" fill="#15181b" class="fn">5</text><text x="160" y="143" text-anchor="middle" font-size="20" font-weight="600" fill="#15181b" class="fn">nds</text>');
  return svg(fond+`<circle cx="160" cy="100" r="76" fill="#fff"/><g fill="#15181b">${PICTO[v]}</g><path d="M107 47L213 153" stroke="#d3222a" stroke-width="12"/><circle cx="160" cy="100" r="76" fill="none" stroke="#d3222a" stroke-width="14"/>`)}
 if(t==='d')return svg(`<rect width="320" height="200" fill="#dff1f9"/><path d="M${v==='NC'?108:v==='A'?88:93} 0V200" stroke="#6b7780" stroke-width="5"/>`+FLAGS[v]);
 if(t==='g'){const u=v.startsWith('dec'),a=v==='dec2'?'2':v==='dec'?'2':v==='sonde15'?'1':'7',b=v==='dec2'?'':v==='dec'?'1':'5';
  return svg(`<rect width="320" height="200" fill="#a9d8ee"/><path d="M0 0h320v64q-60 34-130 20T0 104z" fill="#f2d98b"/><path d="M0 104q60-34 190-20t130-20v66q-70 40-150 26T0 178z" fill="${u?'#b9d39a':'#a9d8ee'}"/><path d="M0 104q60-34 190-20t130-20M0 178q90-36 170-22t150-26" fill="none" stroke="#15181b" stroke-width="1"/><text x="156" y="142" font-size="46" class="fn" fill="#15181b">${a}<tspan font-size="24" dy="8">${b}</tspan></text>${u?`<path d="M154 ${b?152:149}h${b?38:26}" stroke="#15181b" stroke-width="3"/>`:''}<g class="fn" fill="#15181b" font-size="16">${u?'<text x="70" y="186">0<tspan font-size="10" dy="3">8</tspan></text><text x="240" y="176">1<tspan font-size="10" dy="3">4</tspan></text>':'<text x="60" y="138">3<tspan font-size="10" dy="3">2</tspan></text><text x="252" y="186">12</text>'}</g>`)}
 return ''}
