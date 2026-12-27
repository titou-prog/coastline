// pilote automatique : chaque mission doit être faisable sans faute, et les fautes doivent être détectées
const fs=require('fs');const src=['figures','simu-core'].map(f=>fs.readFileSync(`src/${f}.js`,'utf8')).join('\n').replace('/*MONDES*/',()=>fs.readFileSync('src/simu-mondes.js','utf8')).replace('/*MISSIONS2*/',()=>fs.readFileSync('src/simu-missions.js','utf8'));const {SIM}=new Function(src+';return {SIM}')();
let ko=0;const ck=(c,m)=>{console.log((c?'ok  ':'KO  ')+m);if(!c)ko++};
function jouer(id,{vit,cote=0,tmax=900,ok=true}={}){const g=SIM.creer(id),S=g.S;let log=[];while(!S.fin&&S.t<tmax){if(S.panneau){log.push('['+S.panneau.titre+']');g.finPanneau(0)}while(S.quest.length){log.push(S.quest[0].q.slice(0,46));g.repondre(ok)}
  let c=g.cible();if(S.M.scen){const e=S.M.scen[S.ei];if(!c)c={cap:S.M.dep[2],d:999};if(S.act){const a=S.act.id;if(a==='feu'){if(Math.hypot(S.sec.x-S.x,S.sec.y-S.y)<230)g.agir(a)}else g.agir(a)}}if(S.M.corne&&S.tc>30)g.agir('corne');if(!c&&S.M.fin==='mouiller')c={cap:(Math.atan2(-338-S.x,-222-S.y)*180/Math.PI+360)%360,d:3*Math.hypot(-338-S.x,-222-S.y)};if(!c)break;let cap=c.cap,lim=S.lim||(S.M.ciel==='nuit'?10:10),v=vit||lim;
  const d=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='d');if(d&&S.t-d.t0<16)v=3;
  const r=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='r');if(r){const a=r.cap*Math.PI/180,l=(S.x-r.x)*Math.sin(a)+(S.y-r.y)*Math.cos(a),t=(S.x-r.x)*Math.cos(a)-(S.y-r.y)*Math.sin(a);if(l<45)cap=c.cap+(t<24?28:0)}
  const fin=S.M.route[S.et]===undefined&&!S.M.scen||(S.M.id==='homme'&&!!S.cib);if(S.M.id==='homme'&&S.cib&&c.d<75)v=3;if(S.feux&&((S.et===3&&S.feux.vts==='R')||(S.et===5&&S.feux.seuil==='R')||(S.et===2&&S.feux.vts==='R')))v=0;if(S.M.id==='newyork'&&S.x>120&&S.y>600)v=3;if(S.M.id==='brume'){const p=S.nav.find(n=>!n.parti&&Math.hypot(n.x-S.x,n.y-S.y)<95&&Math.abs(SIM.angle(Math.atan2(n.x-S.x,n.y-S.y)*180/Math.PI-S.cap))<70);if(p)v=p.t==='cargo'?0:3}if(!vit&&S.M.monde==='marseille'&&S.lim===0&&SIM.cote(S.x+Math.sin(S.cap*Math.PI/180)*40,S.y+Math.cos(S.cap*Math.PI/180)*40,true)<100)v=5;
  if(!vit&&S.M.monde==='marseille'&&S.x>-40&&S.x<0&&S.M.sens==='in')v=3;
  if(fin&&c.d<(S.M.id==='homme'?30:24))v=0;const e=SIM.angle(cap-S.cap);S.barre=Math.max(-1,Math.min(1,e/18));let gi=1;SIM.GAZ.forEach((x,i)=>{if(i>0&&x<=v)gi=i});S.gaz=gi;
  if(fin&&S.M.fin==='mouiller'&&c.d<24&&Math.abs(S.v)<.6)g.mouiller();g.pas(1/30)}
 return{S,log}}
for(const m of SIM.MISSIONS){if(m.fin==='libre')continue;const{S,log}=jouer(m.id);ck(S.fin==='ok'&&!S.fautes.length,`${m.id} : ${S.fin} en ${Math.round(S.t)} s, ${S.rep.length} questions, ${S.pts} pts ${S.fautes.map(f=>f.n)}${S.fin?'':' @'+[S.x|0,S.y|0,S.et]}`);if(process.argv[2])console.log('    '+log.join('\n    '))}
// fautes provoquées
let r=jouer('sortie',{vit:16});ck(r.S.fautes.some(f=>f.k==='vitesse'),'excès de vitesse détecté');
const pose=(id,x,y,cap,gaz,s,av)=>{const g=SIM.creer(id),S=g.S;Object.assign(S,{x,y,cap,gaz,v:SIM.GAZ[gaz]});S.et=S.M.route.length;for(let i=0;i<s*30;i++){while(S.quest.length)g.repondre(true);if(av)av(S);g.pas(1/30)}return S.fautes.map(f=>f.k)};
let f=pose('entree',-520,-300-130,315,3,1);
f=pose('entree',-560,-440,300,3,20);ck(f.includes('cardinale')||f.includes('fond'),'Canoubier/Sourdaras par l’est : '+f);
f=pose('entree',-470,20,95,3,30);ck(f.includes('lateral'),'bouée rouge laissée à tribord en entrant : '+f);
f=pose('entree',-470,-90,85,3,30);ck(f.includes('lateral'),'bouée verte laissée à bâbord en entrant : '+f);
f=pose('entree',-470,-38,84,3,45);ck(!f.includes('lateral'),'milieu du chenal : pas de faute latérale : '+f);
f=pose('sortie',-200,2,262,3,50);ck(!f.includes('lateral'),'chenal en sortant : pas de faute latérale : '+f);
f=pose('epave',-1019,-200,180,3,20);ck(f.includes('epave')&&f.includes('fond'),'épave : '+f);
f=pose('epave',-790,-300,90,3,14);ck(f.includes('cardinale'),'cardinale Est par l’ouest : '+f);
f=pose('mouille',-320,-210,90,3,16);ck(f.includes('zrub'),'zone de baignade : '+f);
f=pose('mouille',-420,-260,160,3,16);ck(f.includes('plongeur'),'plongeur : '+f);
{const g=SIM.creer('mouille'),S=g.S;S.x=-330;S.y=-270;S.v=0;g.mouiller();ck(S.fautes.some(x=>x.k==='herbier'),'ancre dans l’herbier : '+S.fautes.map(x=>x.k)+' prof '+SIM.profondeur(-330,-270).toFixed(1))}
f=pose('croise',-1200,-200,76,4,24);ck(f.includes('abordage')||f.includes('pres')||f.includes('devant'),'croisement ignoré : '+f);
console.log('prof sable',SIM.profondeur(-338,-222).toFixed(1),'| goulet',SIM.profondeur(-75,0),'| rade',SIM.profondeur(-800,-100).toFixed(1));
f=pose('newyork',-20,-420,0,3,40,S=>{if(S.y>-360&&S.y<-340)S.x=80});ck(f.includes('lateral'),'New York : bouée rouge laissée à bâbord en entrant (région B) : '+f);
f=pose('newyork',-250,-100,290,3,14);ck(f.includes('interdit'),'Liberty Island, zone interdite : '+f);
f=pose('jersey',0,-60,0,3,12);ck(f.includes('rouge')||f.includes('abordage'),'Jersey, entrée au feu rouge : '+f);
{const g=SIM.creer('jersey'),S=g.S;Object.assign(S,{x:0,y:150,cap:0,gaz:2,v:3,et:4});S.nav.forEach(n=>n.parti=1);for(let i=0;i<500;i++){S.quest.length=0;S.jauge=1.5;g.pas(1/30)}ck(S.fautes.some(x=>x.k==='seuil'),'Jersey, seuil sans eau : '+S.fautes.map(x=>x.k))}
f=pose('sydney',-200,30,268,1,12,S=>{S.v=0});ck(f.includes('pont'),'Sydney, arrêt sous le pont : '+f);
f=pose('sydney',-95,-40,180,3,12);ck(f.includes('interdit'),'Sydney, Circular Quay : '+f);
f=pose('brume',-600,-110,80,2,60);ck(f.includes('muet'),'brume sans signal sonore : '+f);
f=pose('brume',-600,-110,80,4,10);ck(f.includes('vitesse'),'brume, vitesse excessive : '+f);
{const g=SIM.creer('panne'),S=g.S;let t=0;while(!S.fautes.length&&t<9000){S.quest.length=0;g.pas(1/30);t++}ck(S.fautes.some(x=>x.k==='fond'||x.k==='choc'),'panne : sans mouiller, le vent mène aux rochers en '+Math.round(t/30)+' s : '+S.fautes.map(x=>x.k))}
{const g=SIM.creer('homme'),S=g.S;S.ei=4;S.mob={x:S.x+20,y:S.y+24};S.cap=40;S.gaz=4;S.v=10;for(let i=0;i<400&&!S.fautes.length;i++){const c=Math.atan2(S.mob.x-S.x,S.mob.y-S.y)*180/Math.PI;if(S.t<4){S.x=S.mob.x-40;S.y=S.mob.y}S.cap=c;g.pas(1/30)}ck(S.fautes.some(x=>x.k==='helice'),'homme à la mer : passage dessus : '+S.fautes.map(x=>x.k));S.x=S.mob.x+5;S.y=S.mob.y;S.v=5;ck(/vite/.test(g.agir('recuperer')),'récupération refusée si trop vite')}
{const g=SIM.creer('detresse'),S=g.S;S.ei=5;for(let i=0;i<5;i++)g.pas(1/30);g.agir('feu');ck(S.fautes.some(x=>x.k==='feutot'),'feu à main trop tôt : '+S.fautes.map(x=>x.k))}
// questions bien formées
let n=0;for(const m of SIM.MISSIONS){const L=[...(m.ev||[]).map(e=>e.q),...(m.renc||[]).map(e=>e.q)];for(const q of L){n++;if(new Set(q.o).size!==3||!q.e||!q.t)ck(false,'question '+q.q)}}
console.log(n,'questions de situation');console.log(ko?'ÉCHECS '+ko:'MOTEUR : TOUT PASSE');
