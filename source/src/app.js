/* ===== Journal des erreurs, joint aux signalements ===== */
const VERSION='/*VERSION*/',SUPA='https://fiqphwlhjqjgvrlkooqy.supabase.co/rest/v1/signalements',CLEPUB='sb_publishable_G3iVOidAwgJMWqkfbkP8xQ_NGuu_Hh3';
let JOURNAL=[];try{JOURNAL=JSON.parse(localStorage.getItem('coastline.err')||'[]');if(!Array.isArray(JOURNAL))JOURNAL=[]}catch(e){JOURNAL=[]}
const consigner=t=>{JOURNAL=[...JOURNAL,{d:new Date().toISOString().slice(0,16),v:VERSION,e:location.hash,t:String(t).slice(0,300)}].slice(-5);try{localStorage.setItem('coastline.err',JSON.stringify(JOURNAL))}catch(e){}};
addEventListener('error',e=>consigner((e.message||'erreur')+' @'+(e.lineno||0)+':'+(e.colno||0)));addEventListener('unhandledrejection',e=>consigner('promesse : '+(e.reason&&e.reason.message||e.reason)));
/* ===== Outils ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuf=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const graine=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nb=(x,d=1)=>(+x.toFixed(d)).toString().replace('.',',');
const pl=(n,m)=>`${n} ${m}${n>1?'s':''}`;
const typo=s=>String(s).replace(/'/g,'’').replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');

/* ===== Questions indexées par thème ===== */
const parTheme={};THEMES.forEach(t=>parTheme[t.id]=[]);
const Q=BANQUE.map(q=>{const id=q[0]+parTheme[q[0]].length;const o={id,t:q[0],q:q[1],f:q[2],n:q[3],o:q[4],e:q[5],s:q[6]||0};parTheme[q[0]].push(o);return o});
const QI=Object.fromEntries(Q.map(q=>[q.id,q]));
const ME=MEMO.map((m,i)=>({id:'m'+i,t:m[0],q:m[1],f:m[2],r:m[3]}));

/* ===== Sauvegarde ===== */
const CLE='coastline.v1',vide=()=>({v:1,q:{},m:{},ex:[],at:{},si:{},date:'',opt:{tps:20,voix:false},ses:null});
let D=vide();
const lire=t=>{const d=JSON.parse(t);if(!d||typeof d!=='object'||d.v!==1||typeof d.q!=='object')throw 0;const z=vide();return {...z,...d,opt:{...z.opt,...(d.opt||{})},ex:Array.isArray(d.ex)?d.ex:[]}};
try{const t=localStorage.getItem(CLE);if(t)D=lire(t)}catch(e){}
if(D.ses&&!(Array.isArray(D.ses.ids)&&D.ses.ids.length&&D.ses.ids.every(i=>QI[i])&&D.ses.i<D.ses.ids.length))D.ses=null;
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(D))}catch(e){}},sauver=()=>{garder();synPrevoir()};
const JOUR=864e5,DELAIS=[0,1,3,7,16,35];
function noter(bac,id,ok){const r=bac[id]||{n:0,k:0,b:0};r.n++;if(ok)r.k++;r.b=ok?Math.min(5,r.b+1):0;r.l=ok?1:0;r.d=Date.now()+(ok?DELAIS[r.b]*JOUR:0);bac[id]=r}
const erreurs=()=>Q.filter(q=>D.q[q.id]&&!D.q[q.id].l);
const dues=()=>Q.filter(q=>D.q[q.id]&&D.q[q.id].d<=Date.now()+36e5);
function stat(t){const L=parTheme[t],vues=L.filter(q=>D.q[q.id]),ok=vues.filter(q=>D.q[q.id].l);return{tot:L.length,vues:vues.length,ok:ok.length,pct:Math.round(ok.length/L.length*100)}}
function global(){const ok=Q.filter(q=>D.q[q.id]&&D.q[q.id].l).length;return Math.round(ok/Q.length*100)}
function estimation(){let s=0,manque=0;THEMES.forEach(t=>{const x=stat(t.id);manque+=Math.max(0,5-x.vues);s+=t.q*(x.vues?x.ok/x.vues:0)});return{manque,note:Math.round(s)}}

/* ===== Compositions d’examen ===== */
const ordre=Object.fromEntries(THEMES.map((t,i)=>[t.id,shuf(parTheme[t.id].map(q=>q.id),graine(71+i*13))]));
const NSERIES=6;
function serie(k){return shuf(THEMES.flatMap(t=>ordre[t.id].slice(k*t.q,(k+1)*t.q)))}
function auHasard(f27){return shuf(THEMES.flatMap(t=>{const n=f27?t.q27:t.q,L=shuf(parTheme[t.id]).sort((a,b)=>((D.q[a.id]||{n:0}).n-(D.q[b.id]||{n:0}).n));
 if(!f27)return L.slice(0,n).map(q=>q.id);const S=L.filter(q=>q.s),R=L.filter(q=>!q.s),k=Math.min(S.length,Math.ceil(n*.7));return S.slice(0,k).concat(R.slice(0,n-k),S.slice(k)).slice(0,n).map(q=>q.id)}))}

/* ===== Son et voix ===== */
let AC=null,joue=[];
function silence(){joue.forEach(o=>{try{o.stop()}catch(e){}});joue=[]}
function corne(m){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();silence();
 let t=AC.currentTime+.08;m.split(' ').forEach(s=>{const d=s==='l'?2.6:.6,g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900;f.connect(g);g.connect(AC.destination);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.06);g.gain.setValueAtTime(.22,t+d-.1);g.gain.linearRampToValueAtTime(0,t+d);
 [174.6,220].forEach(h=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start(t);o.stop(t+d+.02);joue.push(o)});t+=d+.45})}catch(e){}}
const PARLE='speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;
let garde=0;
function dire(txt,fin){clearTimeout(garde);let fait=false;const ok=()=>{if(!fait){fait=true;clearTimeout(garde);fin()}};
 if(!PARLE)return ok();try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='fr-FR';u.rate=1.05;const v=speechSynthesis.getVoices().find(x=>/^fr/i.test(x.lang));if(v)u.voice=v;
 let parti=false;u.onstart=()=>{parti=true};u.onend=ok;u.onerror=ok;speechSynthesis.speak(u);garde=setTimeout(()=>parti?garde=setTimeout(ok,txt.length*95):ok(),2500)}catch(e){ok()}}
const taire=()=>{clearTimeout(garde);if(PARLE)try{speechSynthesis.cancel()}catch(e){}};

/* ===== Gabarits ===== */
const ICO={simu:'M12 6a6 6 0 100 12a6 6 0 000-12zM12 10.5a1.5 1.5 0 100 3a1.5 1.5 0 000-3zM12 2v8.5M12 13.5V22M2 12h8.5M13.5 12H22M4.900 4.900l6 6M13.100 13.100l6 6M19.100 4.900l-6 6M10.900 13.100l-6 6',accueil:'M3 11l9-8 9 8M5 10v10h14V10',cours:'M4 5q5-2 8 1 3-3 8-1v14q-5-2-8 1-3-3-8-1zM12 6v14',entrainement:'M4 12l5 5L20 6',examen:'M12 7v5l3 3M12 3a9 9 0 100 18 9 9 0 000-18z',progres:'M4 20V12M10 20V6M16 20v-9M21 20H3'};
const NAV=[['accueil','Accueil'],['cours','Cours'],['simu','Simu 3D'],['entrainement','Exercices'],['examen','Examen'],['progres','Progrès']];
const barre=(p,l='')=>`<div class="jauge" role="img" aria-label="${l||p+' %'}"><i style="width:${p}%"></i></div>`;
const figs=t=>t.replace(/\{\{(.*?)\}\}/g,(_,x)=>{const a=x.split('|');let o='<div class="figs">';for(let i=0;i<a.length;i+=2)o+=`<figure>${fig(a[i])}<figcaption>${a[i+1]}${a[i].startsWith('o:')?`<button class="lien" data-a="corne" data-v="${a[i].slice(2)}">Écouter</button>`:''}</figcaption></figure>`;return o+'</div>'});
const bouton=(a,v,t,c='')=>`<button class="btn ${c}" data-a="${a}" data-v="${v}">${t}</button>`;
const aller=(h,t,c='')=>`<a class="btn ${c}" href="#${h}">${t}</a>`;
const jours=()=>{if(!/^\d{4}-\d\d-\d\d$/.test(D.date))return null;const[a,m,j]=D.date.split('-').map(Number),n=new Date();return Math.round((new Date(a,m-1,j)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/JOUR)};

/* ===== Accueil : la carte marine ===== */
const POINTS=[['sai',64,212],['epa',52,148],['dan',98,92],['N',172,104],['W',132,146],['E',212,146],['S',172,190],['spe',236,62],['bab',250,152],['tri',272,198],['bab',290,122],['tri',318,164]];
const ROUTE='M14 252C60 226 120 232 180 220S250 190 262 176 300 146 338 112';
function carteAccueil(){return `<svg viewBox="0 0 400 270" class="carte" role="group" aria-label="Carte marine : touchez une marque pour la lire">
<rect width="400" height="270" class="c-eau"/><path d="M400 0H214q-8 34 40 40t62 34 34 26l16 16-4 22 38 30z" class="c-haut"/><path d="M400 0H270q-4 22 30 34t40 40 16 28l18 14-6 20 32 18z" class="c-terre"/>
<ellipse cx="172" cy="146" rx="30" ry="26" class="c-haut"/><path d="M160 150q4-12 14-10t10 10-12 8-12-8z" class="c-terre"/>
<path d="M0 60q90-40 130 10t-10 90-120 20M0 200q120-10 150 40" class="c-iso"/>
<g class="c-son"><text x="30" y="40">24</text><text x="120" y="32">18</text><text x="24" y="100">31</text><text x="184" y="60">12</text><text x="120" y="262">22</text><text x="228" y="250">15</text><text x="284" y="240">9</text><text x="228" y="110">8</text><text x="378" y="186">4</text><text x="100" y="180">27</text></g>
<g class="c-rose" transform="translate(338 222)"><circle r="30"/><circle r="22"/><path d="M0-34L5 0 0 34-5 0zM-34 0L0-5 34 0 0 5z"/><text y="-37" text-anchor="middle">N</text></g>
<path d="M338 98l22-12M346 124l20-8" stroke="#15181b" stroke-width="4"/>
<path d="${ROUTE}" class="c-route" id="route"/>
${POINTS.map(([m,x,y],i)=>`<g class="pt" data-a="marque" data-v="${m}" tabindex="0" role="button" aria-label="Marque ${i+1}"><circle cx="${x}" cy="${y-12}" r="19" fill="transparent"/>${bouee(m,x,y,.3)}</g>`).join('')}
<g id="bateau"><path d="M0-13C6-6 7 2 6 11H-6C-7 2-6-6 0-13Z" class="c-bat"/></g></svg>`}
function poserBateau(){const r=$('#route'),b=$('#bateau');if(!r||!b)return;const L=r.getTotalLength(),p=Math.max(.02,Math.min(.985,global()/100))*L,a=r.getPointAtLength(p),c=r.getPointAtLength(Math.min(L,p+2)),d=r.getPointAtLength(Math.max(0,p-2));b.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(c.y-d.y,c.x-d.x)*180/Math.PI+90})`)}
const VUES={};
VUES.accueil=()=>{const e=estimation(),j=jours(),d=dues().length,g=global(),deb=!Object.keys(D.q).length;
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`,voie=(h,t,x)=>`<a href="#${h}">${ic(h)}<span><b>${t}</b>${x}</span></a>`;
return `<section class="heros"><div class="cote"><h1>Coastline</h1><p class="chapo">Révisez le permis côtier, du premier cours à l’examen blanc.</p>
<div class="rang">${D.ses?bouton('reprendre','','Reprendre la série en cours','p'):deb?aller('cours-bal','Commencer par le balisage','p'):bouton('jour','',d?'Révision du jour (20 questions)':'Continuer à réviser','p')}${invite?bouton('installer','','Installer l’appli'):''}</div></div>${heroSimu()}</section>
<section class="cont"><h2>Que voulez-vous faire ?</h2><div class="voies">${voie('cours','Apprendre','11 cours courts et leurs cartes mentales')}${voie('entrainement','S’entraîner',Q.length+' questions par thème et des ateliers')}${voie('examen','Passer un examen blanc','40 questions, 5 erreurs admises, comme le jour J')}</div></section>
<section class="bande"><div class="cont"><h2>Votre route vers l’examen</h2><div class="route"><div class="cadre-carte">${carteAccueil()}</div><div>
${deb?'<p>Le bateau rejoint le port à mesure que vous réussissez des questions.</p>':`<div class="chiffres"><div><b>${g} %</b><span>des ${Q.length} questions réussies</span></div><div><b>${e.manque?'–':e.note+'/40'}</b><span>${e.manque?`Note estimée : encore ${pl(e.manque,'réponse')} à donner, 5 par thème au moins`:'note estimée aujourd’hui (35 pour réussir)'}</span></div>${j===null||j<0?'':`<div><b>${j?'J−'+j:'Jour J'}</b><span>avant l’examen</span></div>`}</div>`}
<div id="info" class="info" aria-live="polite"><p>Touchez une marque sur la carte pour savoir de quel côté passer.</p></div><p><a href="#progres">${j===null||j<0?'Indiquer la date de l’examen':'Voir mes progrès par thème'}</a></p></div></div></div></section>
<section class="cont bas"><p>Quelque chose ne marche pas, ou vous avez une idée ?</p><a class="btn" href="#bug">Signaler un bug</a></section>`};
VUES.accueil.apres=poserBateau;

/* ===== Cours et cartes mentales ===== */
VUES.cours=()=>`<section class="tete"><div class="cont"><h1>Cours</h1><p class="chapo">Une fiche et une carte mentale par thème. L’essentiel d’abord, les pièges à la fin.</p></div></section><section class="cont"><div class="themes">${THEMES.map(t=>`<div class="theme"><h3>${t.n}</h3><p>${t.d}</p><span>Lecture : ${COURS[t.id].min}</span><div class="rang">${aller('cours-'+t.id,'Lire la fiche','s')}${aller('carte-'+t.id,'Carte mentale','s')}</div></div>`).join('')}</div></section>`;
const onglets=(t,c)=>`<div class="onglets" role="group" aria-label="Affichage"><a href="#cours-${t}" ${c?'aria-current="page"':''}>Fiche</a><a href="#carte-${t}" ${c?'':'aria-current="page"'}>Carte mentale</a></div>`;
const suite=t=>{const i=THEMES.findIndex(x=>x.id===t),n=THEMES[i+1];return `<div class="rang fin">${bouton('theme',t,'10 questions sur ce thème','p')}${bouton('memo',t,'Cartes mémo')}${n?aller('cours-'+n.id,'Suivant : '+n.n):''}</div>`};
VUES['cours-']=t=>`<section class="tete"><div class="cont lire"><a href="#cours" class="retour">Tous les cours</a><h1>${TH[t].n}</h1>${onglets(t,1)}</div></section><article class="cont lire">${figs(COURS[t].h)}${suite(t)}</article>`;
let trous=false;
VUES['carte-']=t=>{const B=MENTALES[t],m=Math.ceil(B.length/2);const br=(b,i)=>`<div class="br" style="--c:var(--b${i%6})"><button class="pil" data-a="plier" aria-expanded="true">${b[0]}</button><ul>${b[1].map(f=>`<li><button class="feu ${trous?'cache':''}" data-a="voir" aria-label="${trous?'Élément caché, toucher pour révéler':esc(f)}">${f}</button></li>`).join('')}</ul></div>`;
return `<section class="tete"><div class="cont"><a href="#cours" class="retour">Tous les cours</a><h1>${TH[t].n}</h1>${onglets(t,0)}</div></section><section class="cont"><div class="rang"><button class="btn s" data-a="trous" data-v="${t}" aria-pressed="${trous}">${trous?'Tout afficher':'Me tester : masquer les réponses'}</button></div><p class="note">${trous?'Récitez chaque élément, puis touchez-le pour vérifier.':'Touchez un titre de branche pour la replier.'}</p>
<div class="mm" id="mm"><svg id="fils" aria-hidden="true"></svg><div class="g">${B.slice(m).map((b,i)=>br(b,i+m)).join('')}</div><div class="centre">${TH[t].n}</div><div class="d">${B.slice(0,m).map(br).join('')}</div></div>${suite(t)}</section>`};
function fils(){const m=$('#mm');if(!m)return;const R=m.getBoundingClientRect(),c=$('.centre',m).getBoundingClientRect(),large=getComputedStyle(m).display==='grid';let o='';
 $$('.br',m).forEach(b=>{const p=$('.pil',b).getBoundingClientRect(),g=b.parentNode.className==='g',col=getComputedStyle(b).getPropertyValue('--c');const py=p.top+p.height/2-R.top;
 if(large){const x1=(g?c.left:c.right)-R.left,y1=c.top+c.height/2-R.top,x2=(g?p.right:p.left)-R.left,k=(x1+x2)/2;o+=`<path d="M${x1} ${y1}C${k} ${y1} ${k} ${py} ${x2} ${py}" stroke="${col}" stroke-width="4"/>`}
 else{const x1=10,x2=p.left-R.left;o+=`<path d="M${x1} ${c.bottom-R.top-6}V${py-12}Q${x1} ${py} ${x1+12} ${py}H${x2}" stroke="${col}" stroke-width="4"/>`}
 if(!b.classList.contains('plie'))$$('.feu',b).forEach(f=>{const r=f.getBoundingClientRect(),y=r.top+r.height/2-R.top;
  if(large){const a=(g?p.left:p.right)-R.left,z=(g?r.right:r.left)-R.left,k=(a+z)/2;o+=`<path d="M${a} ${py}C${k} ${py} ${k} ${y} ${z} ${y}" stroke="${col}" stroke-width="2"/>`}
  else{const a=p.left-R.left+16,z=r.left-R.left;o+=`<path d="M${a} ${p.bottom-R.top}V${y-8}Q${a} ${y} ${a+8} ${y}H${z}" stroke="${col}" stroke-width="2"/>`}})});
 const s=$('#fils');s.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);s.innerHTML=o}
let obsFils=null;VUES['carte-'].apres=()=>{fils();if('ResizeObserver'in window){obsFils=new ResizeObserver(fils);obsFils.observe($('#mm'))}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fils)};

/* ===== Exercices ===== */
const ATELIERS=[
 ['marques','Lire les marques','De jour à la forme, de nuit au rythme du feu'],
 ['cote','De quel côté passer ?','Cap, cardinale ou latérale : choisir sa route'],
 ['priorite','Qui s’écarte ?','Croisements tirés au hasard, tous types de navires'],
 ['feux','Navires de jour et de nuit','Feux superposés, boules et cônes'],
 ['sons','Signaux à l’oreille','La corne sonne, vous interprétez'],
 ['mayday','Lancer un MAYDAY','Remettre le message dans l’ordre'],
 ['materiel','Quel matériel, quelle zone ?','Division 240 : basique, côtier, semi-hauturier'],
 ['calculs','Calculs de bord','Vitesse, marée, carburant, mouillage'],
 ['alphabet','Alphabet phonétique','Pour épeler à la VHF']];
VUES.entrainement=()=>{const er=erreurs().length;return `<section class="tete"><div class="cont"><h1>S’exercer</h1><p class="chapo">Les questions ratées reviennent vite, les réussies s’espacent de 1 à 35 jours.</p><div class="rang">${bouton('jour','','Révision du jour : 20 questions','p')}<button class="btn" data-a="erreurs" ${er?'':'disabled'}>Mes erreurs (${er})</button>${bouton('memo','','Cartes mémo mélangées')}</div></div></section>
<section class="cont">${carteSimu()}<h2>Ateliers</h2><div class="themes">${ATELIERS.map(a=>{const s=D.at[a[0]];return `<a class="theme" href="#atelier-${a[0]}"><h3>${a[1]}</h3><p>${a[2]}</p><span>${s?`Meilleure série : ${s.r}`:'Pas encore essayé'}</span></a>`}).join('')}</div>
<h2>QCM par thème</h2><div class="liste">${THEMES.map(t=>{const s=stat(t.id);return `<div class="ligne"><div><h3>${t.n}</h3>${barre(s.pct,s.ok+' sur '+s.tot)}</div><div class="rang">${bouton('theme',t.id,'10 questions','s')}${bouton('toutes',t.id,`Les ${s.tot}`,'s')}${bouton('memo',t.id,'Mémo','s')}</div></div>`}).join('')}</div></section>`};

/* ===== Session de QCM ===== */
function lancer(ids,titre,o={}){if(!ids.length)return;D.ses={ids,titre,i:0,rep:[],ord:ids.map(i=>shuf(QI[i].o.map((_,k)=>k))),exam:!!o.exam,f27:!!o.f27,nom:o.nom||'',tps:o.exam?D.opt.tps:0,voix:!!(o.exam&&D.opt.voix)};sel=[];fait=false;sauver();ouvrirSession()}
function ouvrirSession(){if(location.hash==='#session')rendre();else location.hash='session'}
let sel=[],fait=false,horloge=0,fini=0,bilan=null;
const arreter=()=>{clearInterval(horloge);horloge=0;taire();silence()};
VUES.session=()=>{const S=D.ses;if(!S)return VUES.examen();const q=QI[S.ids[S.i]],n=S.ids.length,L='ABCD',or=S.ord[S.i];
return `<section class="qcm"><div class="qh"><span>${typo(S.titre)}</span><b>${S.i+1} / ${n}</b><button class="lien" data-a="quitter">Quitter</button></div>${barre(Math.round(S.i/n*100),`Question ${S.i+1} sur ${n}`)}
${S.exam&&S.tps?`<div class="temps"><i id="tps"></i></div><p class="note" id="tpst" aria-live="off">${S.voix?'Écoutez la question…':S.tps+' s'}</p>`:''}
<div class="qz ${q.f?'':'seul'}">${q.f?`<div class="qf">${fig(q.f)}${q.f.startsWith('o:')&&!S.exam?bouton('corne',q.f.slice(2),'Écouter','s'):''}</div>`:''}<div><h1 class="enonce" tabindex="-1">${typo(q.q)}</h1><div class="ops">${or.map((k,j)=>`<button class="op" data-a="op" data-v="${k}" aria-pressed="${sel.includes(k)}"><b>${L[j]}</b><span>${typo(q.o[k])}</span></button>`).join('')}</div>
<p class="note">Une ou deux bonnes réponses.</p><div id="retour" aria-live="polite"></div><div class="rang"><button class="btn p" id="val" data-a="valider">${S.exam?(S.i+1<n?'Question suivante':'Terminer'):'Valider'}</button></div></div></div><div id="conf"></div></section>`};
VUES.session.apres=()=>{const S=D.ses;if(!S||!S.exam||!S.tps)return;const q=QI[S.ids[S.i]],i=S.i;
 const go=()=>{if(D.ses!==S||S.i!==i||location.hash!=='#session'||horloge)return;fini=Date.now()+S.tps*1e3;const tic=()=>{const r=Math.max(0,fini-Date.now()),b=$('#tps'),t=$('#tpst');if(!b)return;b.style.width=r/S.tps/10+'%';b.className=r<5e3?'court':'';t.textContent=Math.ceil(r/1e3)+' s';if(!r){clearInterval(horloge);horloge=0;valider()}};tic();horloge=setInterval(tic,200)};
 if(S.voix)dire(q.q+'. '+S.ord[i].map((k,j)=>'Réponse '+'ABCD'[j]+' : '+q.o[k]).join('. '),go);else go()};
const juste=(q,r)=>r.length===q.n&&r.every(k=>k<q.n);
function valider(){const S=D.ses;if(!S)return;const q=QI[S.ids[S.i]];
 if(S.exam||fait){if(S.exam){S.rep[S.i]=[...sel];noter(D.q,q.id,juste(q,sel))}return suivante()}
 if(!sel.length){$('#retour').innerHTML='<p class="note">Choisissez au moins une réponse.</p>';return}
 fait=true;const ok=juste(q,sel);S.rep[S.i]=[...sel];noter(D.q,q.id,ok);sauver();
 $$('.op').forEach(b=>{const k=+b.dataset.v;b.disabled=true;if(k<q.n){b.classList.add('ok');b.insertAdjacentHTML('beforeend','<em>Juste</em>')}else if(sel.includes(k)){b.classList.add('ko');b.insertAdjacentHTML('beforeend','<em>Faux</em>')}});
 $('#retour').innerHTML=`<div class="exp ${ok?'ok':'ko'}"><b>${ok?'Bonne réponse':q.n>1&&sel.some(k=>k<q.n)&&sel.every(k=>k<q.n)?'Incomplet : deux réponses attendues':'Mauvaise réponse'}</b><p>${typo(q.e)}</p></div><button class="lien" data-a="bugQ" data-v="${q.id}">Signaler une erreur dans cette question</button>`;
 const v=$('#val');v.textContent=S.i+1<S.ids.length?'Question suivante':'Voir le bilan';v.scrollIntoView({block:'nearest'})}
function suivante(){const S=D.ses;arreter();sel=[];fait=false;if(++S.i<S.ids.length){sauver();return rendre()}
 bilan={...S,ok:S.ids.filter((id,i)=>juste(QI[id],S.rep[i]||[])).length};if(S.exam){D.ex.push({d:Date.now(),n:bilan.ok,s:S.nom,f:S.f27?1:0});D.ex=D.ex.slice(-60)}D.ses=null;sauver();location.hash='bilan'}
VUES.bilan=()=>{const B=bilan;if(!B)return VUES.progres();const n=B.ids.length,recu=B.ok>=35;const f=B.ids.map((id,i)=>[QI[id],B.rep[i]||[]]).filter(([q,r])=>!juste(q,r));
 const parT=THEMES.map(t=>{const L=B.ids.map((id,i)=>[QI[id],B.rep[i]||[]]).filter(x=>x[0].t===t.id);return[t,L.length,L.filter(([q,r])=>juste(q,r)).length]}).filter(x=>x[1]);
return `<section class="tete"><div class="cont"><h1>${B.exam?(recu?'Reçu':'Pas encore'):'Série terminée'}</h1><p class="note-g">${B.ok}<small> / ${n}</small></p><p class="chapo">${B.exam?(recu?`${pl(n-B.ok,'erreur')} sur les 5 admises.`:`${n-B.ok} erreurs pour 5 admises. Il manque ${pl(35-B.ok,'bonne réponse').replace('bonne réponses','bonnes réponses')}.`):(f.length?'Les questions ratées sont remises en tête de vos révisions.':'Sans faute.')}</p><div class="rang">${f.length?bouton('refaire','',f.length>1?`Refaire les ${f.length} erreurs`:'Refaire l’erreur','p'):''}${B.exam?aller('examen','Autre examen'):aller('entrainement','Autres exercices')}</div></div></section>
<section class="cont">${B.exam||parT.length>1?`<h2>Résultat par thème</h2><div class="liste">${parT.map(([t,a,k])=>`<a class="ligne" href="#cours-${t.id}"><div><h3>${t.n}</h3>${barre(Math.round(k/a*100))}</div><b>${k} / ${a}</b></a>`).join('')}</div>`:''}
${f.length?`<h2>À revoir</h2><div class="revue">${f.map(([q,r])=>`<div class="rev">${q.f?`<div class="qf">${fig(q.f)}</div>`:''}<div><h3>${typo(q.q)}</h3><p>${r.length?'Votre réponse : '+r.map(k=>typo(q.o[k])).join(' ; '):'Pas de réponse donnée'}</p><p class="bon">Attendu : ${q.o.slice(0,q.n).map(typo).join(' ; ')}</p><p>${typo(q.e)}</p></div></div>`).join('')}</div>`:''}</section>`};

/* ===== Examen ===== */
let f27=null;
VUES.examen=()=>{if(f27===null)f27=!!(D.date&&D.date>='2027-04-01');const m=k=>{const L=D.ex.filter(e=>e.s==='Série '+(k+1));return L.length?Math.max(...L.map(e=>e.n)):null};
return `<section class="tete"><div class="cont"><h1>Examen blanc</h1><p class="chapo">40 questions, 5 erreurs admises, une ou deux bonnes réponses par question. On ne revient pas en arrière.</p>${D.ses?`<div class="rang">${bouton('reprendre','','Reprendre la série en cours','p')}</div>`:''}</div></section>
<section class="cont"><h2>Quelle version préparez-vous ?</h2><div class="choix"><button data-a="f27" data-v="0" aria-pressed="${!f27}"><b>Format actuel</b><span>Examen passé avant le 1er avril 2027</span></button><button data-a="f27" data-v="1" aria-pressed="${f27}"><b>Formule 2027</b><span>À partir du 1er avril 2027 : davantage de mises en situation</span></button></div>
<h2>Conditions</h2><div class="choix">${[[20,'20 secondes','Rythme de l’examen'],[35,'35 secondes','Pour s’échauffer'],[0,'Sans chrono','Pour réfléchir']].map(([v,a,b])=>`<button data-a="tps" data-v="${v}" aria-pressed="${D.opt.tps===v}"><b>${a}</b><span>${b}</span></button>`).join('')}${PARLE?`<button data-a="voix" aria-pressed="${D.opt.voix}"><b>Lecture à voix haute</b><span>${D.opt.voix?'Activée : le chrono part après la lecture':'Désactivée'}</span></button>`:''}</div>
${f27?`<h2>Partir</h2><p>Chaque examen est composé au hasard, avec une majorité de situations concrètes : décisions du chef de bord, alcool, outils numériques, mouillage et herbiers. C’est une anticipation : les questions officielles ne sont pas publiées.</p><div class="rang">${bouton('examen','h','Commencer un examen 2027','p')}</div>`:`<h2>Partir</h2><p>Les six séries n’ont aucune question en commun. Gardez-en une ou deux pour la dernière semaine.</p><div class="series">${Array.from({length:NSERIES},(_,k)=>`<button data-a="examen" data-v="${k}"><b>Série ${k+1}</b><span class="${m(k)>=35?'bon':''}">${m(k)===null?'À faire':'Meilleur : '+m(k)+'/40'}</span></button>`).join('')}<button data-a="examen" data-v="h"><b>Au hasard</b><span>Priorité aux moins vues</span></button></div>`}
<h2>Ce qui est tiré</h2><div class="tw"><table><thead><tr><th>Thème</th><th>Questions</th></tr></thead><tbody>${THEMES.map(t=>`<tr><td>${t.n}</td><td>${f27?t.q27:t.q}</td></tr>`).join('')}</tbody></table></div><p class="note">Le nombre de questions et le barème sont officiels. L’administration ne publie pas la répartition par thème : celle-ci est une estimation.</p></section>`};

/* ===== Cartes mémo ===== */
let mem=null;
function lancerMemo(t){const L=shuf(ME.filter(m=>!t||m.t===t)).sort((a,b)=>((D.m[a.id]||{b:-1}).b-(D.m[b.id]||{b:-1}).b)).slice(0,20);mem={L,i:0,dos:false,ok:0,t};if(location.hash==='#memo')rendre();else location.hash='memo'}
VUES.memo=()=>{if(!mem||!mem.L.length)return VUES.entrainement();const n=mem.L.length;if(mem.i>=n)return `<section class="tete"><div class="cont"><h1>Paquet terminé</h1><p class="note-g">${mem.ok}<small> / ${n} sues</small></p><div class="rang">${bouton('memo',mem.t||'','Encore un paquet','p')}${aller('entrainement','Autres exercices')}</div></div></section>`;
const c=mem.L[mem.i];return `<section class="qcm"><div class="qh"><span>Cartes mémo</span><b>${mem.i+1} / ${n}</b><a class="lien" href="#entrainement">Quitter</a></div>${barre(Math.round(mem.i/n*100))}<div class="mc">${c.f?`<div class="qf">${fig(c.f)}</div>`:''}<h1 class="enonce" tabindex="-1">${typo(c.q)}</h1>${mem.dos?`<p class="verso">${typo(c.r)}</p>`:''}</div><div class="rang c">${mem.dos?bouton('su','0','À revoir')+bouton('su','1','Je savais','p'):bouton('retourner','','Voir la réponse','p')}</div></section>`};

/* ===== Ateliers ===== */
const qcm=(q,f,bon,faux,e,x={})=>({q,f,bon,ops:shuf([bon,...faux]),e,...x});
const autres=(L,b,n=3)=>shuf([...new Set(L)].filter(x=>x!==b)).slice(0,n);
const CAPS=['N','E','S','W'],NC={N:'nord',E:'est',S:'sud',W:'ouest'};
function vueMarque(m,cap,cote){const a=CAPS.indexOf(cap)*90,r=a*Math.PI/180,x=160-Math.sin(r)*96,y=135+Math.cos(r)*96;
 let trace='';if(cote){const s=cote==='g'?-1:1,px=Math.cos(r)*s*58,py=Math.sin(r)*s*58;trace=`<path d="M${x} ${y}Q${160+px-Math.sin(r)*40} ${135+py+Math.cos(r)*40} ${160+px} ${135+py}T${160+Math.sin(r)*112} ${135-Math.cos(r)*112}" fill="none" stroke="#a3005a" stroke-width="4" stroke-dasharray="8 6"/>`}
 return svg(`<rect width="320" height="270" fill="${K.mer}"/>${trace}${bouee(m,160,160,.55)}${coque(x,y,a,'#e0338f')}<g transform="translate(290 34)"><path d="M0 14V-14m-6 9l6-9 6 9" fill="none" stroke="#15181b" stroke-width="3"/><text y="30" text-anchor="middle" class="ft">N</text></g>`).replace('0 0 320 200','0 0 320 270')}
const NOMS={M:'Moteur',V:'Voilier',P:'En pêche',N:'Non maître'},LONG={M:'un navire à moteur',V:'un voilier à la voile',P:'un navire en train de pêcher',N:'un navire non maître de sa manœuvre'};
function decider(moi,lui,pos){if(pos==='jr')return'e';if(pos==='ir')return'm';const R={N:0,P:1,V:2,M:3};if(R[moi]>R[lui])return'e';if(R[moi]<R[lui])return'm';return pos==='d'?'e':pos==='g'?'m':'2'}
function vueCrois(moi,lui,pos){const P={d:[262,70,-90,60,70],g:[58,70,90,262,70],f:[160,38,180,160,130],jr:[160,56,0,160,8],ir:[160,166,0,160,100]}[pos],mo=pos==='ir'?[160,64,0]:[160,164,0];
 return svg(`<rect width="320" height="200" fill="${K.mer}"/>${pos==='ir'?'':route(160,136,160,pos==='jr'?88:pos==='f'?70:20)}${route(P[0],P[1],P[3],P[4])}${coque(...mo,'#e0338f',moi==='V',1)}${coque(P[0],P[1],P[2],lui==='N'?'#f7c600':lui==='P'?'#7fb069':'#fff',lui==='V',1)}<text x="${mo[0]+22}" y="${mo[1]+6}" class="ft">Moi : ${NOMS[moi].toLowerCase()}</text><text x="${pos==='d'?298:pos==='g'?22:P[0]+22}" y="${pos==='d'||pos==='g'?112:P[1]+6}" text-anchor="${pos==='d'?'end':'start'}" class="ft">${NOMS[lui]}</text>`)}
const SONS=[['c','En vue','Je viens sur tribord'],['c c','En vue','Je viens sur bâbord'],['c c c','En vue','Mes machines battent en arrière'],['c c c c c','En vue','Je ne comprends pas vos intentions'],['l','Brume','Navire à moteur qui avance'],['l l','Brume','Navire à moteur stoppé'],['l c c','Brume','Voilier, pêcheur ou navire peu manœuvrant'],['l l c','Chenal étroit','Je vous rattrape par tribord'],['l l c c','Chenal étroit','Je vous rattrape par bâbord'],['l c l c','Chenal étroit','D’accord pour être rattrapé']];
const MAT=[['Équipement de flottabilité de 50 N par personne',0],['Dispositif lumineux étanche',0],['Extincteur',0],['Écope, seau ou pompe',0],['Dispositif de remorquage',0],['Moyen de connaître les heures de marée',0],['Équipement de flottabilité de 100 N par adulte',1],['Trois feux rouges à main',1],['Compas magnétique',1],['Cartes marines à jour',1],['RIPAM',1],['Description du système de balisage',1],['Bouée de repérage et d’assistance à une personne à l’eau',1],['VHF fixe',2],['Radeau de survie',2],['Livre des feux',2],['Harnais et longe',2],['Trousse de secours réglementaire',2],['Journal de bord',2]];
const ALPHA='Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const JOURMARQ=[['b','Au mouillage'],['b,b','Non maître de sa manœuvre'],['b,b,b','Échoué'],['b,l,b','Capacité de manœuvre restreinte'],['cy','Handicapé par son tirant d’eau'],['ct,cb','En train de pêcher'],['cb','À la voile et au moteur']];
const GEN={
 marques(){const nuitq=Math.random()<.5,ids=nuitq?['N','E','S','W','dan','sai','epa','spe']:['bab','tri','prefT','prefB','N','E','S','W','dan','sai','spe','epa'],m=pick(ids),x=MARQUES[m];return qcm(nuitq?'De nuit, quelle marque porte ce feu ?':'Quelle est cette marque ?',fig((nuitq?'r:':'m:')+m),x.n,autres(ids.map(i=>MARQUES[i].n),x.n),`${x.cote}. ${nuitq?x.ry+'.':'Feu : '+x.ry.toLowerCase()+'.'}`)},
 cote(){let m,cap,c,q,e;if(Math.random()<.6){m=pick(CAPS);const i=CAPS.indexOf(m);cap=CAPS[(i+(Math.random()<.5?1:3))%4];c=CAPS[(CAPS.indexOf(cap)+1)%4]===m?'d':'g';q=`Je fais cap au ${NC[cap]}. Je passe :`.replace('au est','à l’est').replace('au ouest','à l’ouest');e=`${MARQUES[m].n} : je passe ${{N:'au nord',S:'au sud',E:'à l’est',W:'à l’ouest'}[m]}, donc du côté ${c==='d'?'droit':'gauche'} avec ce cap.`}
  else{m=pick(['bab','tri']);cap=pick(CAPS);const en=Math.random()<.5;c=(m==='bab')===en?'d':'g';q=en?'J’entre au port, venant du large. Je passe :':'Je sors du port vers le large. Je passe :';e=`${MARQUES[m].n} : en ${en?'entrant':'sortant'}, je la laisse à ${c==='d'?'bâbord':'tribord'}, donc je passe à sa ${c==='d'?'droite':'gauche'}.`}
  return {q,f:vueMarque(m,cap),f2:vueMarque(m,cap,c),bon:c==='g'?'À gauche de la marque':'À droite de la marque',ops:['À gauche de la marque','À droite de la marque'],e}},
 priorite(){const moi=pick(['M','M','M','V']);let lui,pos;do{lui=pick(['M','M','V','P','N']);pos=pick(['d','g','f','jr','ir','d','g'])}while((moi==='V'&&lui==='V')||(pos==='ir'&&lui==='N')||(moi==='V'&&pos==='f'&&lui==='M'&&Math.random()<.5));
  const r=decider(moi,lui,pos),T={e:'Je m’écarte',m:'Je maintiens cap et vitesse',2:'Nous venons tous les deux sur tribord'};
  const e=pos==='jr'?'Je le rattrape : le rattrapant s’écarte toujours.':pos==='ir'?'Il me rattrape : c’est à lui de s’écarter. Je maintiens en le surveillant.':moi!==lui?(r==='e'?`Je dois m’écarter d’${LONG[lui]}, quel que soit le côté.`:`Un navire à moteur s’écarte d’un voilier. Je maintiens en le surveillant.`):{d:'Entre navires à moteur, il est sur ma droite : je m’écarte et je passe derrière lui.',g:'Entre navires à moteur, il me voit sur sa droite : c’est à lui de s’écarter.',f:'Routes opposées entre navires à moteur : chacun vient sur tribord.'}[pos];
  return {q:`Je suis ${LONG[moi]}. ${pos==='jr'?'Je rattrape':pos==='ir'?'Je suis rattrapé par':pos==='f'?'Face à moi,':pos==='d'?'De ma droite arrive':'De ma gauche arrive'} ${LONG[lui]}.`,f:vueCrois(moi,lui,pos),bon:T[r],ops:Object.values({a:T.e,b:T.m,c:T[2]}),e}},
 feux(){if(Math.random()<.6){const L=Object.entries(NAVIRES).filter(([k])=>k!=='rouge'&&k!=='vert'),[k,n]=pick(L);return qcm('Quel navire porte ces feux ?',fig('n:'+k),n.n,autres(L.map(x=>x[1].n),n.n),n.n+'.')}const[s,t]=pick(JOURMARQ);return qcm('De jour, ce navire est :',fig('s:'+s),t,autres(JOURMARQ.map(x=>x[1]),t),t+'.')},
 sons(){const[s,c,t]=pick(SONS);return qcm(`${c==='Brume'?'Dans la brume, vous entendez ce signal':c==='En vue'?'Un navire en vue émet ce signal':'Dans un chenal étroit, vous entendez ce signal'} :`,'',t,autres(SONS.filter(x=>x[1]===c||c==='Chenal étroit').map(x=>x[2]),t),`${s.split(' ').map(x=>x==='l'?'long':'bref').join(', ')}.`,{son:s,f2:fig('o:'+s)})},
 materiel(){const[t,z]=pick(MAT),N=['Dès le départ (basique)','À partir de 2 milles (côtier)','À partir de 6 milles (semi-hauturier)'];return {q:`${t} : obligatoire à partir de quand ?`,f:'',bon:N[z],ops:N,e:['Ce matériel fait partie de la dotation basique, jusqu’à 2 milles d’un abri.','Il s’ajoute dans la zone côtière, de 2 à 6 milles d’un abri.','Il s’ajoute en navigation semi-hauturière, au-delà de 6 milles d’un abri.'][z]}},
 alphabet(){const m=pick(ALPHA);if(Math.random()<.5)return qcm(`Comment épeler la lettre ${m[0]} ?`,'',m,autres(ALPHA,m),`${m[0]} se dit ${m}.`);const mot=pick(['CAP','MER','QUAI','VENT','HOULE','ANCRE','BARRE','PHARE']);const b=[...mot].map(l=>ALPHA.find(a=>a[0]===l)).join(' '),alt=[...mot].map((l,i,a)=>ALPHA.find(x=>x[0]===a[(i+1)%a.length])).join(' '),al2=[...mot].reverse().map(l=>ALPHA.find(a=>a[0]===l)).join(' ');return qcm(`À la VHF, « ${mot} » s’épelle :`,'',b,autres([alt,al2],b),b+'.')},
 calculs(){const G=[
  ()=>{const v=pick([5,6,8,10,12,15,20,25]);return[`À ${v} nœuds, quelle est votre vitesse en km/h ?`,v*1.852,'km/h',.06,`${v} × 1,852 = ${nb(v*1.852)} km/h. De tête : doubler puis retirer 10 % (${nb(v*1.8)}).`]},
  ()=>{const v=pick([6,10,12,15,20]),t=pick([12,15,20,30,45,60]);return[`À ${v} nœuds, quelle distance parcourez-vous en ${t} minutes ?`,v*t/60,'milles',.02,`${v} × ${t} ÷ 60 = ${nb(v*t/60,2)} milles.`]},
  ()=>{const v=pick([6,10,12,15,20]),t=pick([12,15,20,30,45,90]);return[`Il reste ${nb(v*t/60,2)} milles. À ${v} nœuds, combien de minutes faut-il ?`,t,'min',.02,`${nb(v*t/60,2)} ÷ ${v} × 60 = ${t} minutes.`]},
  ()=>{const s=pick([.5,.8,1.2,1.5,2,2.4]),h=pick([1.5,2,2.6,3.1,4]);return[`Sonde ${nb(s)} m, hauteur de marée ${nb(h)} m. Quelle est la hauteur d’eau ?`,s+h,'m',.01,`Sonde + marée = ${nb(s)} + ${nb(h)} = ${nb(s+h)} m.`]},
  ()=>{const s=pick([.5,1,1.4,2]),h=pick([2.5,3,3.8,4.6]);return[`Un banc découvre de ${nb(s)} m, hauteur de marée ${nb(h)} m. Quelle est la hauteur d’eau dessus ?`,h-s,'m',.01,`Marée − hauteur découvrante = ${nb(h)} − ${nb(s)} = ${nb(h-s)} m.`]},
  ()=>{const c=pick([10,15,20,24]),h=pick([1,2,3,4]);return[`Votre moteur consomme ${c} L/h. Sortie de ${pl(h,'heure')} aller-retour. Combien embarquer avec un tiers de réserve ?`,c*h*1.5,'L',.01,`Besoin : ${c*h} L, soit les 2/3 du total. ${c*h} × 1,5 = ${nb(c*h*1.5)} L.`]},
  ()=>{const h=pick([3,4,5,6,8]);return[`Par temps calme et ${h} m d’eau à pleine mer, quelle longueur de mouillage filer au minimum ?`,h*3,'m',.01,`3 × ${h} = ${h*3} m, et davantage si le vent forcit.`]},
  ()=>{const m=pick([2.4,3.6,4.8,6]),b=pick([.5,1,1.5]),n=pick([1,2,3,4]),k=[0,1,3,6,9][n];return[`Basse mer ${nb(b)} m, marnage ${nb(m)} m. Hauteur de marée ${pl(n,'heure')} après la basse mer (règle des douzièmes) ?`,b+m*k/12,'m',.015,`${pl(k,'douzième')} de ${nb(m)} m = ${nb(m*k/12)} m. ${nb(b)} + ${nb(m*k/12)} = ${nb(b+m*k/12)} m.`]}];
  const[q,rep,u,tol,e]=pick(G)();return {q,num:rep,u,tol,e,f:''}},
 mayday(){const n=pick(['Ariane','Belle-Île','Coquelicot','Étoile Filante']),k=2+rnd(5),na=pick(['Voie d’eau importante, nous coulons','Incendie dans le compartiment moteur','Nous avons heurté un rocher, le bateau s’enfonce']),po=pick(['Position : 43 degrés 02 Nord, 6 degrés 12 Est','Position : 2 milles dans le sud de la pointe','Position : 47 degrés 28 Nord, 3 degrés 07 Ouest']);
  return {q:'Composez l’appel de détresse, étape par étape. Pour retirer une phrase, touchez-la dans votre message.',ord:['J’appuie sur DISTRESS, puis je passe sur le canal 16','« MAYDAY, MAYDAY, MAYDAY »',`« Ici ${n}, ${n}, ${n} »`,`« MAYDAY ${n}, MMSI 227 … »`,`« ${po} »`,`« ${na} »`,'« Je demande une assistance immédiate »',`« Nous sommes ${k} personnes à bord »`,'« À vous »'],e:'Appel, identité, position, nature de la détresse, aide demandée, personnes à bord. La position passe avant le récit : si la liaison coupe, on sait où vous chercher.'}}
};
let at=null;
/* Message à composer : on ajoute, on retire, on ne vérifie qu'à la demande */
let compo=null;
const RAPPEL='Ordre à suivre : signal d’appel, identité, position, nature du problème, aide ou situation, personnes à bord, « À vous ».';
function dessinerCompo(){const C=compo,e=$('#compo');if(!e||!C)return;const reste=C.mel.filter(i=>!C.c.includes(i)),y=C.fin;
 e.innerHTML=`<h2 class="cti">Votre message</h2>${C.c.length?`<ol class="cms">${C.c.map((k,i)=>`<li><button data-a="cRet" data-v="${i}" class="${i===C.ko?'ko':''}" ${y?'disabled':''} aria-label="Retirer : ${esc(C.txt(k))}"><b>${i+1}</b><span>${typo(C.txt(k))}</span>${y?'':'<i aria-hidden="true">✕</i>'}</button></li>`).join('')}</ol>`:'<p class="cvi">Touchez une phrase ci-dessous pour commencer.</p>'}
<div id="cmsg" aria-live="polite">${C.note?`<div class="exp ko"><p>${typo(C.note)}</p></div>`:''}</div>${y?'':`<div class="rang cba"><button class="btn p" data-a="cOk" ${C.c.length?'':'disabled'}>${C.bouton}</button><button class="btn" data-a="cDer" ${C.c.length?'':'disabled'}>Retirer la dernière</button><button class="btn" data-a="cVid" ${C.c.length?'':'disabled'}>Tout effacer</button></div>${reste.length?`<h2 class="cti">Phrases disponibles</h2><div class="ops" id="etapes">${reste.map(k=>`<button class="op" data-a="cAj" data-v="${k}"><span>${typo(C.txt(k))}</span></button>`).join('')}</div>`:''}`}`}
function noteCompo(t,ko=-1){compo.note=t;compo.ko=ko;dessinerCompo();$('#cmsg').scrollIntoView({block:'nearest'})}
/* renvoie true si l'ordre est bon ; une phrase manquante n'est pas comptée comme une erreur */
function verifierOrdre(){const C=compo,k=C.c.findIndex((x,i)=>x!==i);if(k<0){if(C.c.length===C.n)return true;noteCompo(`Le début est bon, mais le message est incomplet : il manque ${pl(C.n-C.c.length,'phrase')}.`);return false}
 C.err();noteCompo(`${k?(k>1?`Les ${k} premières phrases sont bien placées. `:'La première phrase est bien placée. '):''}La phrase n° ${k+1} n’est pas à sa place : touchez-la pour la retirer. ${RAPPEL}`,k);return false}
function nouvel(a){at={a,x:GEN[a](),fait:false,s:at&&at.a===a?at.s:0,n:at&&at.a===a?at.n:0,k:at&&at.a===a?at.k:0,pos:0,err:0};if(at.x.ord){const x=at.x;compo={n:x.ord.length,c:[],ko:-1,note:'',mel:shuf(x.ord.map((_,i)=>i)),txt:i=>x.ord[i],bouton:'Vérifier le message',err:()=>{at.err++},ok:()=>{if(verifierOrdre()){compo.fin=1;compo.note='';dessinerCompo();finAtelier(!at.err,at.err?`Message correct, après ${pl(at.err,'essai')} à corriger. `:'')}}}}}
VUES['atelier-']=a=>{const A=ATELIERS.find(x=>x[0]===a);if(!at||at.a!==a)nouvel(a);const x=at.x;
return `<section class="qcm"><div class="qh"><span>${A[1]}</span><b>Série : ${at.s}</b><a class="lien" href="#entrainement">Quitter</a></div><div class="qz ${x.f||x.son?'':'seul'}">${x.f||x.son?`<div class="qf" id="af">${x.f||`<div class="hp"><button class="btn p" data-a="corne" data-v="${x.son}">Écouter le signal</button></div>`}</div>`:''}<div><h1 class="enonce" tabindex="-1">${typo(x.q)}</h1>
${x.ord?`<div id="compo"></div>`:x.num!==undefined?`<form id="fn" class="num"><label for="rep">Réponse en ${x.u}</label><div><input id="rep" inputmode="decimal" autocomplete="off"><button class="btn p">Vérifier</button></div></form>`:`<div class="ops">${x.ops.map((o,i)=>`<button class="op" data-a="rep" data-v="${i}"><b>${'ABCD'[i]}</b><span>${typo(o)}</span></button>`).join('')}</div>`}
<div id="retour" aria-live="polite"></div></div></div></section>`};
VUES['atelier-'].apres=()=>{if(at&&at.x.ord)dessinerCompo()};
function finAtelier(ok,txt=''){const x=at.x;at.fait=true;at.n++;if(ok){at.s++;at.k++}else at.s=0;const r=D.at[at.a]||{r:0,n:0,k:0};r.n++;if(ok)r.k++;r.r=Math.max(r.r,at.s);r.t=Date.now();D.at[at.a]=r;sauver();$('.qh b').textContent='Série : '+at.s;if(x.f2)$('#af').innerHTML=x.f2+(x.son?bouton('corne',x.son,'Réécouter','s'):'');
 $('#retour').innerHTML=`<div class="exp ${ok?'ok':'ko'}"><b>${ok?'Juste':'Faux'}</b><p>${txt}${typo(x.e)}</p></div><div class="rang">${bouton('suite',at.a,'Suivant','p')}</div>`;$('#retour .btn').scrollIntoView({block:'nearest'})}

/* ===== Progrès ===== */
let msgSauv='';
VUES.progres=()=>{const ex=[...D.ex].reverse().slice(0,10),n=Object.values(D.q).reduce((s,r)=>s+r.n,0),e=estimation();
return `<section class="tete"><div class="cont"><h1>Progrès</h1><p class="chapo">${n?`${pl(n,'réponse')} ${n>1?'données':'donnée'}, ${pl(D.ex.length,'examen')} ${D.ex.length>1?'blancs':'blanc'}.`:'Rien à afficher pour l’instant : répondez à quelques questions.'}${e.manque?'':` Note estimée : ${e.note}/40.`}</p></div></section>
<section class="cont"><h2>Date de l’examen</h2><div class="num"><label for="dex">Date prévue</label><div><input type="date" id="dex" value="${esc(D.date)}"></div></div>${D.date>='2027-04-01'?'<p class="note">Après le 1er avril 2027, entraînez-vous aussi avec la formule 2027.</p>':''}
<h2>Par thème, du plus fragile au plus solide</h2><div class="liste">${THEMES.map(t=>[t,stat(t.id)]).sort((a,b)=>a[1].pct-b[1].pct).map(([t,s])=>`<div class="ligne"><div><h3>${t.n}</h3>${barre(s.pct)}<span class="note">${s.ok} réussies, ${s.vues-s.ok} à revoir, ${s.tot-s.vues} jamais vues</span></div>${bouton('theme',t.id,'S’exercer','s')}</div>`).join('')}</div>
<h2>Examens blancs</h2>${ex.length?`<div class="liste">${ex.map(x=>`<div class="ligne"><div><h3>${esc(x.s)}</h3><span class="note">${new Date(x.d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</span></div><b class="${x.n>=35?'bon':'mal'}">${x.n} / 40 ${x.n>=35?'reçu':'recalé'}</b></div>`).join('')}</div>`:`<p>Aucun examen passé. <a href="#examen">Essayer la série 1</a></p>`}
${blocInstall()}${blocSynchro()}<h2>Sauvegarde manuelle</h2><p>Copiez vos progrès pour les garder ailleurs, ou collez une ancienne sauvegarde : elle remplacera les progrès actuels${SYN?', aussi sur vos appareils synchronisés':''}.</p><div class="num"><label for="sv">Sauvegarde</label><textarea id="sv" rows="3" spellcheck="false"></textarea></div><div class="rang">${bouton('copier','','Copier ma sauvegarde')}${bouton('restaurer','','Restaurer le texte collé')}${bouton('effacer','','Tout effacer','danger')}</div><p class="note" id="msv" aria-live="polite">${msgSauv}</p><div id="conf"></div>
<h2>Sources et limites</h2><p>Contenu vérifié le 25 décembre 2026. Les questions sont originales, écrites d’après le programme de l’épreuve : ce ne sont pas les questions officielles, qui ne sont pas publiées. En cas de doute, le texte officiel et votre bateau-école font foi.</p>
<ul class="src"><li><a href="https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000428843/">Arrêté du 28 septembre 2007</a> : programme, 40 questions, 5 erreurs admises</li><li><a href="https://www.mer.gouv.fr/permis-plaisance-la-modernisation-des-epreuves-theoriques-presentee-au-paris-nautic-show">Ministère de la Mer</a> : évolution de l’épreuve au 1er avril 2027</li><li><a href="https://www.mer.gouv.fr/le-materiel-darmement-et-de-securite-et-les-limites-dutilisation">Division 240</a> : matériel de sécurité</li><li><a href="https://www.mer.gouv.fr/peche-de-loisir-en-mer">Pêche de loisir en mer</a> : règles 2026</li><li>RIPAM (règles de barre, feux, signaux) et système de balisage AISM</li></ul></section>`};
VUES.progres.apres=()=>{msgSauv=''};

/*SIMU*/
/* ===== Installation (hébergement propre uniquement : GitHub Pages…) ===== */
let invite=null;
const installee=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const HEBERGE=/^https?:$/.test(location.protocol)&&window.top===window&&!/claude/.test(location.hostname);
if(HEBERGE){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);const a=document.createElement('link');a.rel='apple-touch-icon';a.href='icone-192.png';document.head.append(a);
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;if(vue==='accueil'||vue==='progres')rendre()});
 addEventListener('appinstalled',()=>{invite=null;if(vue==='accueil'||vue==='progres')rendre()})}
const blocInstall=()=>!HEBERGE||installee()?'':`<h2>Installer l’appli</h2>${invite?`<p>Elle s’ouvre en plein écran, même sans réseau.</p><div class="rang">${bouton('installer','','Installer Coastline','p')}</div>`:'<p>Sur Android, dans Chrome : menu ⋮, puis « Ajouter à l’écran d’accueil ». Sur iPad, dans Safari : bouton Partager, puis « Sur l’écran d’accueil ».</p>'}`;

/* ===== Signaler un bug ===== */
let ctxBug={};
const contexteBug=()=>{const c={ecran:vue||'accueil'};if(simu&&simu.g){const S=simu.g.S;c.mission=`${simu.id}, objectif ${S.et}, étape ${S.ei}, position ${Math.round(S.x)}/${Math.round(S.y)}, cap ${Math.round(S.cap)}, ${S.v.toFixed(1)} nd, ${Math.round(S.t)} s${S.panneau?', panneau '+S.panneau.type:''}${S.quest.length?', question ouverte':''}`;if(simu.err)c.mission+=' | 3D : '+String(simu.err.message||simu.err).slice(0,200)}if(vue==='session'&&D.ses)c.question=D.ses.ids[D.ses.i];return c};
const technique=()=>{const c=ctxBug,x=[];if(c.mission)x.push('Simulateur : '+c.mission);if(c.question)x.push('Question '+c.question+(QI[c.question]?' : '+QI[c.question].q:''));return{version:VERSION,ecran:c.ecran||'accueil',contexte:x.join(' | ').slice(0,700),appareil:`${navigator.userAgent.slice(0,250)} | ${innerWidth} × ${innerHeight}, densité ${window.devicePixelRatio||1} | installée : ${installee()?'oui':'non'} | voix : ${PARLE?'oui':'non'}`,erreurs:JOURNAL.slice(-3).map(j=>`${j.d}, ${j.v}, ${j.e||'#accueil'} : ${j.t}`).join(' | ').slice(0,900)}};
const NOMSBUG={version:'Version',ecran:'Écran',contexte:'Contexte',appareil:'Appareil',erreurs:'Dernières erreurs'};
const TYPESBUG=[['marche','Quelque chose ne marche pas'],['affichage','L’affichage est mauvais'],['contenu','Une question ou un cours contient une erreur'],['idee','Une idée d’amélioration']];
let envoiBug=false;
const bugD=()=>D.bug||(D.bug={t:ctxBug.question?'contenu':'',m:''});
const motBug=(t,ko)=>{const m=$('#bugm');if(m){m.textContent=t;m.className=ko?'note ko':'note'}};
VUES.bug=()=>{const t=technique(),b=bugD();return `<section class="tete"><div class="cont lire"><h1>Signaler un bug</h1><p class="chapo">Décrivez le problème en quelques mots, sans compte à créer. L’appli ajoute elle-même les informations techniques.</p></div></section>
<section class="cont lire" id="bugz">${HEBERGE?`<h2 id="bugt">De quoi s’agit-il ?</h2><div class="choix" role="group" aria-labelledby="bugt">${TYPESBUG.map(([k,l])=>`<button data-a="bugT" data-v="${k}" aria-pressed="${b.t===k}"><b>${l}</b></button>`).join('')}</div>
<h2><label for="bugd">Votre message</label></h2><p id="bugaide">Ce que vous faisiez, ce que vous attendiez, ce que vous avez vu. N’indiquez ni nom ni information personnelle.</p><div class="num"><textarea id="bugd" rows="6" maxlength="3000" aria-describedby="bugaide">${esc(b.m)}</textarea></div>
<div class="rang"><button class="btn p" data-a="bugE">Envoyer</button><button class="btn" data-a="bugC" id="bugc" hidden>Copier le message</button></div><p class="note" id="bugm" role="status"></p>`:`<p>Cette version ne peut pas envoyer de message. Passez par l’appli en ligne.</p><div class="rang"><a class="btn p" id="bugl" href="https://titou-prog.github.io/coastline/#bug" target="_blank" rel="noopener">Ouvrir l’appli en ligne</a></div>`}
<details class="tec"><summary>Informations techniques jointes</summary><dl>${Object.keys(t).filter(k=>t[k]).map(k=>`<dt>${NOMSBUG[k]}</dt><dd>${esc(t[k])}</dd>`).join('')}</dl></details>
${HEBERGE?'<p class="note">Votre message n’est pas public. Il sert seulement à corriger et améliorer l’appli.</p>':''}</section>`};
VUES.bug.apres=()=>{const t=$('#bugd');if(t)t.addEventListener('input',()=>{bugD().m=t.value;sauver()})};
async function envoyerBug(){const b=bugD(),m=b.m.trim();if(envoiBug)return;
 if(!b.t){motBug('Choisissez d’abord le type de problème.',1);$('[data-a=bugT]').focus();return}
 if(m.length<10){motBug('Décrivez le problème en quelques mots (10 caractères au moins).',1);$('#bugd').focus();return}
 envoiBug=true;const e=$('[data-a=bugE]');e.disabled=true;e.textContent='Envoi…';motBug('');const stop=new AbortController(),mn=setTimeout(()=>stop.abort(),15000);let code=0;
 try{const r=await fetch(SUPA,{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',apikey:CLEPUB,Prefer:'return=minimal'},body:JSON.stringify({type:b.t,message:m.replace(/\u0000/g,''),...technique()})});code=r.status}catch(x){}
 clearTimeout(mn);envoiBug=false;
 if(code===201){delete D.bug;ctxBug={};JOURNAL=[];try{localStorage.removeItem('coastline.err')}catch(x){}sauver();if(vue==='bug'){$('#bugz').innerHTML=`<div class="exp ok"><b>Merci, votre signalement est envoyé.</b><p>Il sera étudié, et l’appli corrigée si besoin.</p></div><div class="rang"><a class="btn p" href="#accueil">Retour à l’accueil</a></div>`;scrollTo(0,0)}return}
 const f=$('[data-a=bugE]');if(!f)return;f.disabled=false;f.textContent='Envoyer';$('#bugc').hidden=false;
 motBug(code===429?'Trop de signalements ont été envoyés récemment. Réessayez dans une heure : votre message est gardé ici.':code?'Le service ne répond pas correctement. Réessayez plus tard : votre message est gardé ici.':'Pas de connexion au service. Vérifiez internet, puis réessayez : votre message est gardé ici.',1)}

/* ===== Navigation et événements ===== */
let vue='';
function rendre(){if(location.hash==='#bug'&&vue!=='bug')ctxBug={...contexteBug(),...(ctxBug.fige||{})};arreter();quitterSimu();if(obsFils){obsFils.disconnect();obsFils=null}let h=location.hash.slice(1)||'accueil',f=VUES[h],arg;
 if(!f||h.endsWith('-')){const m=h.match(/^(cours|carte|atelier|simu)-([a-z]+)$/);if(m&&(m[1]==='atelier'?GEN[m[2]]:m[1]==='simu'?SIM.MISSIONS.some(x=>x.id===m[2]):TH[m[2]])){f=VUES[m[1]+'-'];arg=m[2]}else{h='accueil';f=VUES.accueil}}
 if(h==='session'&&!D.ses){h='examen';f=VUES.examen}if(h==='simu-bilan'&&!simBilan){h='simu';f=VUES.simu}if(h==='bilan'&&!bilan){h='progres';f=VUES.progres}if(h==='memo'&&!mem){h='entrainement';f=VUES.entrainement}
 const meme=vue===h;vue=h;$('#app').innerHTML=f(arg);const racine=/^(cours|carte)/.test(h)?'cours':/^simu/.test(h)?'simu':/^(atelier|memo|entr)/.test(h)?'entrainement':/^(exam)/.test(h)||(h==='session'||h==='bilan')?'examen':h==='bug'?'accueil':h;
 $$('#nav a').forEach(a=>a.getAttribute('href')==='#'+racine?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.body.classList.toggle('plein',h==='session'||f===VUES['simu-']);
 document.title=(({accueil:'',cours:'Cours',simu:'Simulateur 3D',entrainement:'Exercices',examen:'Examen blanc',progres:'Progrès'})[racine]||'')+(racine==='accueil'?'':' · ')+'Coastline';
 if(!meme||h==='session'||h==='memo'||h.startsWith('atelier'))scrollTo(0,0);if(h==='session'||h==='memo'||h.startsWith('atelier')){const t=$('.enonce');if(t)t.focus({preventScroll:true})}if(f.apres)f.apres(arg)}
function confirmer(txt,a,oui){$('#conf').innerHTML=`<div class="exp ko"><p>${txt}</p><div class="rang">${bouton(a,'',oui,'danger')}${bouton('annuler','','Annuler')}</div></div>`;$('#conf').scrollIntoView({block:'nearest'})}
const ACT={
 corne:v=>corne(v),
 bugT:v=>{bugD().t=v;sauver();$$('[data-a=bugT]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));motBug('')},
 bugQ:v=>{D.bug={t:'contenu',m:D.bug?D.bug.m:''};ctxBug={fige:{question:v}};location.hash='bug'},
 bugE:()=>envoyerBug(),
 bugC:()=>{const t=technique(),x=bugD().m+'\n\n'+Object.keys(t).filter(k=>t[k]).map(k=>NOMSBUG[k]+' : '+t[k]).join('\n'),non=()=>motBug('Copie refusée par le navigateur.',1);try{navigator.clipboard.writeText(x).then(()=>motBug('Message copié.'),non)}catch(e){non()}},
 installer:()=>{const i=invite;if(!i)return;invite=null;i.prompt();if(i.userChoice)i.userChoice.then(()=>{if(vue==='accueil'||vue==='progres')rendre()})},
 marque:v=>{const m=MARQUES[v];$('#info').innerHTML=`<div class="fiche">${fig('m:'+v)}<p>${typo(`<b>${m.n}</b><br>${m.cote}<br>${m.ry?'Feu : '+m.ry.toLowerCase():''}`)}</p></div>`},
 jour:()=>{const a=shuf(dues()).sort((x,y)=>D.q[x.id].b-D.q[y.id].b),v=shuf(Q.filter(q=>!D.q[q.id])),r=shuf(Q.filter(q=>D.q[q.id]&&!a.includes(q)));lancer(shuf([...a.slice(0,14),...v,...a.slice(14),...r].slice(0,20)).map(q=>q.id),'Révision du jour')},
 erreurs:()=>lancer(shuf(erreurs()).slice(0,40).map(q=>q.id),'Mes erreurs'),
 theme:v=>lancer(shuf(parTheme[v]).sort((a,b)=>{const p=q=>{const r=D.q[q.id];return !r?1:!r.l?0:1+r.b};return p(a)-p(b)}).slice(0,10).map(q=>q.id),TH[v].n),
 toutes:v=>lancer(shuf(parTheme[v]).map(q=>q.id),TH[v].n),
 examen:v=>{if(v==='h')lancer(auHasard(f27),f27?'Examen, formule 2027':'Examen au hasard',{exam:1,f27,nom:f27?'Formule 2027':'Au hasard'});else lancer(serie(+v),'Examen, série '+(+v+1),{exam:1,nom:'Série '+(+v+1)})},
 reprendre:()=>{sel=[];const S=D.ses;fait=false;if(!S.exam&&S.rep[S.i]){S.i++;if(S.i>=S.ids.length){S.i--;return suivante()}}ouvrirSession()},
 refaire:()=>{const B=bilan;lancer(shuf(B.ids.filter((id,i)=>!juste(QI[id],B.rep[i]||[]))),'Erreurs à refaire')},
 op:v=>{if(fait)return;v=+v;sel=sel.includes(v)?sel.filter(x=>x!==v):sel.length<2?[...sel,v]:[sel[1],v];$$('.op').forEach(b=>b.setAttribute('aria-pressed',sel.includes(+b.dataset.v)))},
 valider:()=>valider(),
 quitter:()=>confirmer(D.ses.exam?'Quitter l’examen ? Vous pourrez le reprendre à cette question ou l’abandonner.':'Quitter la série ? Vous pourrez la reprendre plus tard.','sortir','Quitter'),
 sortir:()=>{sauver();location.hash='accueil'},annuler:()=>{$('#conf').innerHTML=''},
 f27:v=>{f27=v==='1';rendre()},tps:v=>{D.opt.tps=+v;D.mo=Date.now();sauver();rendre()},voix:()=>{D.opt.voix=!D.opt.voix;D.mo=Date.now();sauver();rendre()},
 memo:v=>lancerMemo(v),retourner:()=>{mem.dos=true;rendre()},su:v=>{noter(D.m,mem.L[mem.i].id,v==='1');if(v==='1')mem.ok++;sauver();mem.i++;mem.dos=false;rendre()},
 plier:(v,b)=>{const p=b.parentNode.classList.toggle('plie');b.setAttribute('aria-expanded',!p);fils()},
 voir:(v,b)=>{b.classList.remove('cache');b.setAttribute('aria-label',b.textContent)},trous:()=>{trous=!trous;rendre()},
 rep:(v,b)=>{if(at.fait)return;const x=at.x;$$('.op').forEach((o,i)=>{o.disabled=true;if(x.ops[i]===x.bon)o.classList.add('ok');else if(i===+v)o.classList.add('ko')});finAtelier(x.ops[+v]===x.bon)},
 cAj:v=>{const C=compo;if(!C||C.fin)return;C.c.push(+v);C.ko=-1;C.note='';dessinerCompo()},
 cRet:v=>{const C=compo;if(!C||C.fin)return;C.c.splice(+v,1);C.ko=-1;C.note='';dessinerCompo()},
 cDer:()=>{const C=compo;if(!C||C.fin)return;C.c.pop();C.ko=-1;C.note='';dessinerCompo()},
 cVid:()=>{const C=compo;if(!C||C.fin)return;C.c=[];C.ko=-1;C.note='';dessinerCompo()},
 cOk:()=>{const C=compo;if(C&&!C.fin&&C.c.length)C.ok()},
 suite:v=>{nouvel(v);rendre()},
 copier:()=>{const s=JSON.stringify({...D,ses:null}),t=$('#sv');t.value=s;const ok=()=>{$('#msv').textContent='Sauvegarde copiée.'},non=()=>{t.focus();t.select();$('#msv').textContent='Copie automatique refusée : le texte est sélectionné, copiez-le.'};try{navigator.clipboard.writeText(s).then(ok,non)}catch(e){non()}},
 restaurer:()=>{try{const d=lire($('#sv').value.trim());d.ses=null;d.raz=d.md=d.mo=Date.now();D=d;sauver();msgSauv='Progrès restaurés.';rendre()}catch(e){$('#msv').textContent='Ce texte n’est pas une sauvegarde Coastline.'}},
 effacer:()=>confirmer((SYN?'Effacer tous vos progrès, sur tous vos appareils synchronisés ?':'Effacer tous vos progrès sur cet appareil ?')+' Cette action est définitive.','effacerOui','Tout effacer'),
 effacerOui:()=>{const o=D.opt,mo=D.mo||0;D=vide();D.opt=o;D.mo=mo;D.raz=D.md=Date.now();sauver();bilan=null;msgSauv='Progrès effacés.';rendre()}
};
Object.assign(ACT,ACTSIM);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a])ACT[b.dataset.a](b.dataset.v,b)});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='fn'&&!at.fait){const v=parseFloat($('#rep').value.trim().replace(',','.'));if(isNaN(v)){$('#retour').innerHTML='<p class="note">Entrez un nombre.</p>';return}const x=at.x;$('#rep').disabled=true;$('#fn button').disabled=true;finAtelier(Math.abs(v-x.num)<=Math.max(.051,x.num*x.tol),`Réponse : ${nb(x.num,2)} ${x.u}. `)}});
document.addEventListener('change',e=>{if(e.target.id==='dex'){D.date=e.target.value;D.md=Date.now();f27=null;sauver();rendre()}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('.pt');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return ACT.marque(g.dataset.v)}
 if(simu)return;if(vue!=='session'||e.ctrlKey||e.metaKey||e.altKey)return;const i='1234'.indexOf(e.key),j='abcd'.indexOf(e.key.toLowerCase()),k=e.key.length===1?Math.max(i,j):-1,o=$$('.op');if(k>=0&&o[k]&&!o[k].disabled)o[k].click();else if(e.key==='Enter'&&!e.target.closest('button,a')){e.preventDefault();valider()}});
/*SYNCHRO*/
$('#nav').innerHTML=NAV.map(([h,t])=>`<a href="#${h}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[h]}"/></svg>${t}</a>`).join('');
addEventListener('hashchange',rendre);rendre();
