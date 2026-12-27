/* ===== Simulateur : monde, règles et missions (sans affichage) =====
   x = est, y = nord, en mètres. Distances réelles divisées par 3 environ. */
const SIM=(()=>{
const TERRES=[
 {id:'nord',p:[[-150,27],[0,27],[25,65],[330,65],[330,700],[-120,700],[-150,420],[-190,330],[-185,110],[-165,60]]},
 {id:'est',p:[[330,-1100],[760,-1100],[760,700],[330,700]]},
 {id:'sud',p:[[-150,-27],[0,-27],[25,-65],[330,-65],[330,-1100],[-520,-1100],[-470,-800],[-430,-600],[-430,-470],[-360,-400],[-300,-300],[-250,-240],[-240,-190],[-270,-150],[-235,-75]].reverse()},
 {id:'digue',p:[[-330,60],[-318,60],[-290,700],[-302,700]]},
 {id:'if',p:[[-965,-520],[-930,-500],[-885,-525],[-880,-560],[-920,-585],[-960,-565]]},
 {id:'ratonneau',p:[[-1560,-330],[-1420,-345],[-1300,-400],[-1255,-470],[-1310,-520],[-1400,-480],[-1520,-440],[-1620,-400]]},
 {id:'pomegues',p:[[-1500,-560],[-1380,-570],[-1330,-620],[-1420,-720],[-1560,-860],[-1680,-930],[-1700,-880],[-1580,-740]]},
 {id:'endoume',p:[[-480,-505],[-462,-498],[-455,-515],[-470,-525]]}];
const dansPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const distSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
const distPoly=(p,x,y)=>{let d=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++)d=Math.min(d,distSeg(x,y,p[j],p[i]));return d};
/* distance signée à la côte : négative à terre */
let W=null;const cote=(x,y,sansDigue)=>{let d=1e9;for(const t of W.terres){if(sansDigue&&t.id==='digue')continue;const e=distPoly(t.p,x,y);if(dansPoly(t.p,x,y))return -e;d=Math.min(d,e)}return d};
const PANNES=[];for(let i=0;i<7;i++){const x=108+i*31;PANNES.push([x-6,24,x+6,65],[x-6,-65,x+6,-24])}
PANNES.push([32,-64,72,-54]);
const dansPort=(x,y)=>W.port?W.port(x,y):false;
const HAUTS=[{x:-572,y:-385,r:46,m:.5},{x:-606,y:-424,r:42,m:.5},{x:-1180,y:-525,r:42,m:.6}];
const PLAGE={x:-262,y:-215};
const bruit=(x,y)=>Math.sin(x*.043+1.3)*Math.cos(y*.051-.7)+.6*Math.sin(x*.097+y*.083)+.4*Math.cos(x*.021-y*.139);
function profondeur(x,y,plus=[]){const d=cote(x,y);if(d<=0)return 0;if(dansPort(x,y))return W.pp||5;let h=Math.min(W.base||24,2.2+d*(W.pente||.19));const p=W.sable?Math.hypot(x-PLAGE.x,y-PLAGE.y):999;if(p<190)h=Math.min(h,Math.max(.7+d*.055,.7+d*.055+(p-140)*.1));
 for(const s of (W.hauts||[]).concat(plus)){const q=Math.hypot(x-s.x,y-s.y)/s.r;if(q<2.2)h=Math.min(h,s.m+q*q*4.5)}return h}
const SABLE=[{x:-338,y:-222,r:30}];
const herbier=(x,y)=>{if(!W.sable||dansPort(x,y))return 0;for(const s of SABLE)if(Math.hypot(x-s.x,y-s.y)<s.r)return 0;const h=profondeur(x,y);if(h<2.6||h>20)return 0;const p=Math.hypot(x-PLAGE.x,y-PLAGE.y);return p<190?1:bruit(x,y)>.25?1:0};
const ZRUB=[[-246,-242],[-240,-188],[-268,-158],[-290,-176],[-283,-236]];

/* Balises réelles de la rade, puis balises ajoutées par mission */
const REELLES=[
 {id:'can',t:'W',x:-600,y:-390,n:'Tourelle du Canoubier',tour:1,reel:1},
 {id:'sour',t:'W',x:-636,y:-430,n:'Feu du Sourdaras',tour:1,reel:1},
 {id:'est',t:'S',x:-1180,y:-560,n:'Balise Saint-Estève',reel:1},
 {id:'jean',t:'bab',x:-146,y:25.5,n:'Feu du fort Saint-Jean',feu:'QR',terre:1,reel:1},
 {id:'nico',t:'tri',x:-146,y:-25.5,n:'Feu du fort Saint-Nicolas',feu:'IG',terre:1,reel:1},
 {id:'dig',t:'bab',x:-324,y:66,n:'Feu de la digue',feu:'QR',terre:1,reel:1}];
const FEUX={...RYTHMES,babB:RYTHMES.tri,triB:RYTHMES.bab,QR:[1,[[0,.5,'rouge']]],IG:[4,[[0,2,'vert']]]};
const COTES={N:[0,1],E:[1,0],S:[0,-1],W:[-1,0]};
const PORTES=[{id:'b1',t:'bab',x:-420,y:-8,n:'Bouée n° 2',sens:[1,.12]},{id:'t1',t:'tri',x:-412,y:-66,n:'Bouée n° 1',sens:[1,.12]},{id:'b2',t:'bab',x:-262,y:16,n:'Bouée n° 4',sens:[1,.1]},{id:'t2',t:'tri',x:-256,y:-38,n:'Bouée n° 3',sens:[1,.1]}];
const EAUX={id:'sai',t:'sai',x:-560,y:-70,n:'Bouée d’atterrissage'};
const JAUNES=[{id:'j1',t:'psph',x:-296,y:-172},{id:'j2',t:'psph',x:-300,y:-206},{id:'j3',t:'psph',x:-292,y:-240}].map(o=>({...o,n:'Bouée jaune de la plage des Catalans'}));

/* Questions : [énoncé, propositions (bonne d’abord), explication, thème] */
const q=(e,o,x,t)=>({q:e,o,e:x,t});
const base=m=>m.t==='babB'?'bab':m.t==='triB'?'tri':m.t;
const NOMQ={bab:'Une marque latérale bâbord',tri:'Une marque latérale tribord',babB:'Une latérale bâbord, à la mode région B',triB:'Une latérale tribord, à la mode région B',N:'Une cardinale Nord',E:'Une cardinale Est',S:'Une cardinale Sud',W:'Une cardinale Ouest',dan:'Un danger isolé',sai:'Des eaux saines',spe:'Une zone spéciale',epa:'Une épave nouvelle',psph:'La limite d’une zone réservée'};
const LEUR={babB:['triB','spe','dan'],triB:['babB','N','sai'],bab:['tri','spe','dan'],tri:['bab','N','sai'],N:['S','E','W'],S:['N','W','E'],E:['W','N','S'],W:['E','S','N'],dan:['sai','E','epa'],sai:['dan','bab','spe'],spe:['epa','psph','sai'],epa:['spe','dan','sai'],psph:['sai','tri','dan']};
const SECTEUR={N:'nord',E:'est',S:'sud',W:'ouest'};
function questionsMarque(m,sens,nuit){const R=[],feu=nuit?` Son feu : ${{bab:'rouge',tri:'vert',N:'blanc, scintillant continu',E:'blanc, 3 scintillements',S:'blanc, 6 scintillements et un éclat long',W:'blanc, 9 scintillements',dan:'blanc, 2 éclats',sai:'blanc, un éclat long',epa:'bleu et jaune alternés',spe:'jaune',psph:'jaune'}[m.t]}.`:'';
 R.push(q(nuit?'Vous distinguez ce feu devant vous. Que signale-t-il ?':'Que signale cette balise ?',[NOMQ[m.t],...LEUR[m.t].map(k=>NOMQ[k])],`${m.n}. ${MARQUES[m.t].cote}.${feu}`,m.t==='psph'?'plage':'bal'));
 if(base(m)==='bab'||base(m)==='tri'){const B=m.t.endsWith('B'),bb=base(m)==='bab',b=bb===(sens==='in');R.push(q(`Vous ${sens==='in'?'entrez au port':'sortez vers le large'}. De quel côté laissez-vous cette marque ?`,[b?'À bâbord':'À tribord',b?'À tribord':'À bâbord','Peu importe'],`${bb!==B?'Rouge':'Vert'} à ${bb?'bâbord':'tribord'} en entrant${B?' en région B':''}${sens==='in'?'.':', donc l’inverse en sortant.'}${B?' La forme ne change pas : cylindre à bâbord, cône à tribord.':''}`,'bal'))}
 else if(COTES[m.t]){const s=SECTEUR[m.t];R.push(q('Où devez-vous passer par rapport à cette balise ?',[`Du côté ${s}`,...Object.keys(SECTEUR).filter(k=>k!==m.t).map(k=>`Du côté ${SECTEUR[k]}`)],`Une cardinale porte le nom du côté sain. Le danger est à l’opposé : ici, passez du côté ${s}.`,'bal'))}
 else if(m.t==='dan')R.push(q('Comment franchissez-vous ce danger ?',['En le contournant largement, d’un côté ou de l’autre','Entre la balise et la côte uniquement','Au plus près de la balise, l’eau y est profonde'],'Le danger est sous la balise et peu étendu. Les eaux sont saines autour : on passe au large.','bal'));
 else if(m.t==='epa')R.push(q('Quelle conduite adopter près de cette épave ?',['M’écarter largement et consulter les avis aux navigateurs','M’approcher pour la photographier','M’amarrer à la bouée pour signaler ma présence'],'Une épave nouvelle peut ne pas figurer sur la carte ou le GPS. On ne s’amarre jamais à une balise.','bal'));
 else if(m.t==='psph')R.push(q('Une zone réservée à la baignade se trouve derrière ces bouées. Vous :',['Restez à l’extérieur','Entrez au ralenti','Entrez moteur relevé'],'Dans une ZRUB, aucun bateau n’entre, même au ralenti.','plage'));
 return R}

/*MONDES*/
const MISSIONS=[
{id:'sortie',n:'Sortir du Vieux-Port',d:'De jour. Vitesse dans le port, feux des forts, chenal en sortant',ciel:'jour',monde:'marseille',sens:'out',dep:[92,8,270],
 marques:[...PORTES,EAUX],trafic:[{t:'navette',ch:[[-330,-30],[-150,-9],[-20,-9],[92,-10],[300,-10]],v:4,des:0}],
 route:[[30,8,22,'Suivez le bassin vers la sortie, à droite'],[-75,10,22,'Franchissez le goulet entre les deux forts'],[-190,4,28,'Rejoignez le chenal'],[-338,-26,28,'Passez entre les bouées, vers le large'],[-545,-42,34,'Rejoignez la bouée d’atterrissage']],fin:'zone',
 ev:[{x:92,y:8,r:60,q:q('Avant de larguer les amarres, quel canal VHF utilisez-vous pour joindre la capitainerie du Vieux-Port ?',['Le canal 9','Le canal 70','Le canal 72'],'Le Vieux-Port veille le canal 9. Le 16 reste le canal d’appel et de détresse.','vhf')},
  {x:70,y:8,r:16,q:q('Quelle vitesse ne devez-vous pas dépasser dans ce bassin ?',['3 nœuds','5 nœuds','10 nœuds'],'Le règlement des ports de plaisance de Marseille fixe 3 nœuds dans les bassins et 5 nœuds dans les chenaux d’accès.','plage')},
  {x:5,y:10,r:20,q:q('Une navette arrive en face dans le goulet. Comment vous croisez-vous ?',['Chacun serre sa droite, bâbord sur bâbord','Chacun serre sa gauche','Vous passez au milieu en accélérant'],'Dans un chenal étroit, on navigue au plus près du bord droit. On se croise donc bâbord sur bâbord.','barre')}]},
{id:'entree',n:'Rentrer au Vieux-Port',d:'De jour, depuis le château d’If. Tourelles, chenal, amarrage',ciel:'jour',monde:'marseille',sens:'in',dep:[-840,-430,20],
 marques:[...PORTES,EAUX],trafic:[{t:'voilier',ch:[[-700,-60],[-1150,-120]],v:4,des:0},{t:'moteur',ch:[[-20,9],[-150,9],[-330,-12],[-700,40]],v:5,des:3}],
 route:[[-745,-250,45,'Laissez les tourelles du bon côté'],[-600,-105,42,'Rejoignez la bouée d’atterrissage'],[-340,-32,26,'Prenez le chenal entre les bouées'],[-200,-6,26,'Ralentissez avant le goulet'],[-75,-10,18,'Franchissez le goulet en serrant à droite'],[8,-22,22,'Ponton d’accueil devant vous, sur tribord']],fin:'amarrer',but:[50,-42,15],
 ev:[{x:-380,y:-34,r:26,q:q('Un bateau sort du goulet au moment où vous arrivez. En général :',['Le navire sortant passe d’abord','Le navire entrant passe d’abord','Le plus rapide passe d’abord'],'L’usage et la plupart des règlements donnent la priorité au navire sortant, sous réserve des signaux du port.','barre')},
  {x:-185,y:-6,r:24,q:q('À quelle vitesse au plus franchissez-vous ce chenal d’accès ?',['5 nœuds','8 nœuds','12 nœuds'],'5 nœuds dans les chenaux d’accès, puis 3 nœuds dans les bassins.','plage')},
  {x:0,y:-20,r:20,q:q('Pour accoster en douceur, vous arrivez :',['Très lentement, si possible face au vent','Vite, puis marche arrière à fond','Moteur coupé dès le goulet'],'Le bateau freine mal. Une arrivée lente, face au vent ou au courant, garde le contrôle jusqu’au ponton.','secu')}]},
{id:'nuit',n:'Rentrer de nuit',d:'Reconnaître les feux des balises et des navires',ciel:'nuit',monde:'marseille',sens:'in',dep:[-900,-250,60],
 marques:[...PORTES,EAUX,{id:'n1',t:'N',x:-745,y:-195,n:'Cardinale d’exercice'}],hauts:[{x:-742,y:-228,r:24,m:.6}],trafic:[{t:'moteur',ch:[[-480,20],[-900,60]],v:7,des:2,qn:q('Vous voyez un feu blanc et un feu rouge sur ce navire. Vous voyez :',['Son côté bâbord','Son côté tribord','Son arrière'],'Rouge = son côté bâbord. S’il est sur votre droite en route de collision, c’est à vous de vous écarter.','feux')}],
 route:[[-775,-130,45,'Contournez la cardinale par le bon côté'],[-590,-90,38,'Continuez vers le feu suivant'],[-340,-32,26,'Alignez-vous entre le feu rouge et le feu vert'],[-200,-6,26,'Ralentissez avant le goulet'],[-75,-10,18,'Franchissez le goulet'],[8,-22,22,'Ponton d’accueil sur tribord']],fin:'amarrer',but:[50,-42,15],
 ev:[{x:-890,y:-245,r:60,q:q('À la nuit tombée, votre bateau de 7 m à moteur doit montrer :',['Un feu blanc tout horizon et ses feux de côté','Un projecteur blanc allumé vers l’avant','Un feu rouge clignotant'],'Moins de 12 m : un feu blanc visible sur tout l’horizon et les feux de côté. Un projecteur éblouit et se confond avec un feu.','feux')},
  {x:-470,y:-60,r:34,q:q('Et si vous voyiez les feux verts à gauche et les rouges à droite ? Cela voudrait dire que :',['Vous vous dirigez vers le large, dos au port','Vous êtes bien dans l’axe en entrant','Le port est fermé'],'En entrant, le rouge est à bâbord (gauche) et le vert à tribord (droite). L’inverse signifie que vous sortez.','bal')}]},
{id:'epave',n:'Épave et hauts-fonds',d:'Contourner les dangers en surveillant le sondeur',ciel:'soir',monde:'marseille',sens:'in',dep:[-1240,-160,115],
 marques:[{id:'ep',t:'epa',x:-1010,y:-255,n:'Marque d’épave d’exercice'},{id:'di',t:'dan',x:-890,y:-390,n:'Danger isolé d’exercice'},{id:'e1',t:'E',x:-735,y:-300,n:'Cardinale d’exercice'},{id:'s1',t:'N',x:-560,y:-150,n:'Cardinale d’exercice'}],epave:[-1010,-268],hauts:[{x:-1010,y:-270,r:26,m:.4},{x:-890,y:-390,r:9,m:.3},{x:-768,y:-300,r:24,m:.5},{x:-560,y:-184,r:26,m:.5}],trafic:[{t:'peche',ch:[[-800,-40],[-1100,-20]],v:3,des:1}],
 route:[[-1068,-318,34,'Écartez-vous de l’épave'],[-935,-335,38,'Parez le danger suivant'],[-800,-375,28,'Lisez bien la prochaine balise'],[-690,-305,26,'Passez du bon côté de la cardinale'],[-645,-100,26,'Continuez vers la dernière balise'],[-505,-110,34,'Terminez du côté sain']],fin:'zone',
 ev:[{x:-1230,y:-165,r:60,q:q('Votre sondeur affiche une profondeur qui diminue vite, sans explication sur la carte. Vous :',['Ralentissez aussitôt et vous revenez vers l’eau connue','Accélérez pour franchir la zone','Coupez le sondeur, il se trompe'],'Une baisse inattendue annonce un haut-fond ou une épave. On ralentit, puis on repart par où l’on est venu.','carte')},
  {x:-1010,y:-335,r:42,q:q('Votre bateau a 0,90 m de tirant d’eau. À Marseille, sur quoi comptez-vous pour la hauteur d’eau ?',['Surtout sur la sonde de la carte, la marée y est très faible','Sur la marée haute, qui ajoute plusieurs mètres','Sur la couleur du ciel'],'En Méditerranée, la marée n’est que de quelques dizaines de centimètres. En Manche ou en Atlantique, on ajoute la hauteur de marée à la sonde.','carte')},
  {x:-690,y:-240,r:40,q:q('Le GPS trace une route droite qui passe sur un haut-fond balisé. Vous suivez :',['La balise et le sondeur, en corrigeant la route','Le GPS, il est plus précis','Le bateau de devant'],'Une route GPS ne tient pas toujours compte des fonds. Le chef de bord vérifie avec la carte, les balises et le sondeur.','regl')}]},
{id:'croise',n:'Croisements et dépassement',d:'Qui s’écarte ? Décidez, puis manœuvrez vraiment',ciel:'jour',monde:'marseille',sens:'in',dep:[-1250,-215,76],
 marques:[EAUX],trafic:[],renc:[
  {x:-1190,t:'moteur',cas:'d',v:9,q:q('Un navire à moteur arrive par votre droite, en route de collision. Vous :',['Vous écartez, en passant derrière lui','Maintenez votre cap et votre vitesse','Accélérez pour passer devant'],'Entre navires à moteur, celui qui voit l’autre sur sa droite s’écarte, sans lui couper la route. Ralentissez ou venez à droite.','barre')},
  {x:-960,t:'moteur',cas:'g',v:9,q:q('Un navire à moteur arrive par votre gauche, en route de collision. Vous :',['Maintenez cap et vitesse en le surveillant','Vous écartez aussitôt par la gauche','Vous arrêtez devant lui'],'Il vous voit sur sa droite : c’est à lui de s’écarter. Restez prévisible, et ne manœuvrez que s’il ne réagit pas.','barre')},
  {x:-790,t:'voilier',cas:'r',v:3.2,q:q('Vous rattrapez un voilier. Qui doit s’écarter ?',['Moi, je suis rattrapant','Le voilier','Celui qui a le vent pour lui'],'Le rattrapant s’écarte toujours. Dépassez largement, d’un côté ou de l’autre.','barre')}],
 route:[[-1010,-155,55,'Continuez vers l’est'],[-820,-108,55,'Gardez une veille permanente'],[-560,-45,50,'Dépassez, puis rejoignez la bouée d’atterrissage']],fin:'zone',
 ev:[{x:-1240,y:-212,r:60,q:q('Comment savoir qu’un navire est en route de collision avec vous ?',['Son relèvement ne change pas et il se rapproche','Il change de côté rapidement','Il est plus gros que vous'],'Relèvement constant et distance qui diminue : la collision est certaine si personne ne manœuvre.','barre')}]},
{id:'mouille',n:'Mouiller sans abîmer les fonds',d:'Anse des Catalans : 300 mètres, baigneurs, sable ou herbier',ciel:'jour',monde:'marseille',sens:'in',dep:[-520,-150,118],
 marques:JAUNES,trafic:[{t:'plongee',ch:[[-405,-300],[-404,-299]],v:0,des:0,fixe:1}],
 route:[[-405,-200,34,'Ralentissez avant la bande des 300 mètres']],fin:'mouiller',sable:1,
 ev:[{x:-505,y:-155,r:50,q:q('Vous approchez de la côte. À partir de quelle distance êtes-vous limité à 5 nœuds ?',['300 mètres','100 mètres','1 mille'],'La bande littorale des 300 mètres s’applique même sans bouées. On ralentit avant d’y entrer.','plage')},
  {x:-425,y:-205,r:26,q:q('Un bateau porte un pavillon bleu et blanc : un plongeur est dans l’eau. Vous passez à :',['100 mètres au moins, en ralentissant','20 mètres, moteur au ralenti','N’importe quelle distance, il est signalé'],'Pavillon Alpha : plongeur immergé. On s’écarte d’au moins 100 mètres et on ralentit.','feux')},
  {x:-372,y:-215,r:24,q:q('Devant vous, une tache d’eau claire et de l’eau sombre. Où jetez-vous l’ancre ?',['Dans l’eau claire, c’est du sable','Dans l’eau sombre, l’ancre y accroche mieux','Juste à la limite des deux'],'Clair = sable. Sombre = herbier de posidonie, protégé, ou roche.','env')},
  {x:-342,y:-221,r:16,q:q('Il y a 6 mètres d’eau et le temps est calme. Quelle longueur de mouillage filez-vous au moins ?',['18 mètres','6 mètres','9 mètres'],'Au moins 3 fois la hauteur d’eau par temps calme : 3 × 6 = 18 mètres. Davantage si le vent forcit.','secu')}]},
{id:'libre',n:'Navigation libre à Marseille',d:'Toute la rade, sans objectif. Les balises vous interrogent',ciel:'jour',monde:'marseille',sens:'in',dep:[-470,60,290],
 marques:[...PORTES,EAUX,...JAUNES],trafic:[{t:'ferry',ch:[[-1500,120],[-700,60],[-400,-20],[-262,60],[-240,200],[-235,560]],v:7,des:0},{t:'voilier',ch:[[-700,-250],[-1100,-120],[-700,-250]],v:4,des:0},{t:'navette',ch:[[60,-9],[-150,-10],[-330,-30],[-820,-330],[-1000,-430]],v:6,des:0}],route:[],fin:'libre',ev:[]},
/*MISSIONS2*/
];

/* Fautes : [points, texte, règle, thème] */
const FAUTES={
 interdit:[15,n=>`Entrée en zone interdite : ${n}`,'Renseignez-vous sur la réglementation locale avant d’approcher.','regl'],
 rouge:[20,()=>'Entrée au feu rouge','Trois feux rouges fixes : on attend à l’écart de l’entrée.','sons'],
 seuil:[25,()=>'Seuil franchi sans assez d’eau','On attend le feu vert et 2 mètres d’eau au-dessus du seuil.','carte'],
 pont:[10,()=>'Arrêt dans la zone de transit sous le pont','On traverse sans s’arrêter ni dériver.','barre'],
 feutot:[8,()=>'Feu à main allumé trop tôt','Il brûle une minute environ. On attend qu’un sauveteur puisse le voir.','sons'],
 sansfeu:[8,()=>'Vous n’avez pas signalé votre position','Un feu rouge à main guide les sauveteurs sur les derniers mètres.','sons'],
 helice:[30,()=>'Passage sur la personne à l’eau, hélice en marche','Arrivez très lentement, puis débrayez avant d’être sur elle.','vhf'],
 lent:[8,()=>'Récupération trop longue','En eau froide, chaque minute compte. Revenez sans tarder, puis ralentissez.','vhf'],
 muet:[8,()=>'Aucun signal sonore depuis trop longtemps','Dans la brume, un navire à moteur émet un son prolongé toutes les 2 minutes au plus.','sons'],
 vitesse:[8,l=>`Vitesse excessive : ${l} nœuds au plus ici`,'5 nœuds dans la bande des 300 mètres et les chenaux d’accès, 3 nœuds dans les bassins.','plage'],
 lateral:[12,n=>`${n} laissée du mauvais côté`,'En entrant : rouge à bâbord, vert à tribord. En sortant, l’inverse.','bal'],
 cardinale:[12,n=>`${n} : passage du mauvais côté`,'Une cardinale porte le nom du côté où il faut passer.','bal'],
 epave:[12,()=>'Passage trop près de l’épave','On s’écarte largement d’une épave nouvelle.','bal'],
 fond:[25,()=>'Vous avez touché le fond','Surveillez le sondeur : votre bateau a 0,90 m de tirant d’eau.','carte'],
 choc:[20,n=>`Choc contre ${n}`,'Un bateau n’a pas de frein : ralentissez tôt et anticipez.','secu'],
 abordage:[35,n=>`Abordage avec ${n}`,'Évaluez le risque tôt, puis manœuvrez franchement.','barre'],
 pres:[10,n=>`Passage trop près : ${n}`,'Gardez une large distance de passage.','barre'],
 devant:[8,n=>`Vous avez coupé la route : ${n}`,'Quand vous devez vous écarter, passez derrière l’autre navire.','barre'],
 maintien:[6,()=>'Manœuvre inutile alors que vous étiez privilégié','Le navire privilégié maintient son cap et sa vitesse tant que l’autre manœuvre.','barre'],
 zrub:[15,()=>'Entrée dans une zone réservée à la baignade','Aucun bateau n’entre dans une ZRUB, même au ralenti.','plage'],
 plongeur:[10,()=>'Passage trop près du plongeur','S’écarter d’au moins 100 mètres du pavillon Alpha.','regl'],
 herbier:[15,()=>'Ancre jetée dans l’herbier','La posidonie est protégée. On mouille sur le sable, l’eau claire.','env'],
 horsfond:[8,()=>'Mouillage mal choisi : trop ou pas assez d’eau','Cherchez un fond de sable entre 3 et 8 mètres.','secu']};
const GAZ=[-2,0,3,5,10,16,22],NOMGAZ=['Arrière','Point mort','Très lent','Lent','Croisière','Rapide','À fond'];
const NOMN={ferry:'un ferry',moteur:'un navire à moteur',voilier:'un voilier',peche:'un bateau de pêche',navette:'une navette',plongee:'un bateau de plongée',ferryny:'le ferry de Staten Island',ferrysyd:'un ferry de Sydney',snsm:'la vedette de sauvetage',cargo:'un cargo'};
const RAY={ferry:26,moteur:5,voilier:5,peche:6,navette:7,plongee:5,ferryny:24,ferrysyd:11,snsm:6,cargo:30};
const FT=2; /* accélération des déplacements */
const angle=a=>((a%360)+540)%360-180;

function creer(id){const M=MISSIONS.find(m=>m.id===id);W=MONDES[M.monde];const marques=[...W.reelles,...M.marques].map(m=>({...m}));
 const S={M,marques,x:M.dep[0],y:M.dep[1],cap:M.dep[2],v:0,gaz:1,barre:0,t:0,pts:100,fautes:[],rep:[],et:0,quest:[],fin:null,prof:9,lim:0,nav:[],ei:0,panneau:null,act:M.act||(M.fin==='mouiller'?{id:'mouiller',l:'Mouiller'}:null),tc:0,W,msg:M.route[0]?M.route[0][3]:M.scen?M.scen[0].msg:'Naviguez librement',ancre:false};
 const faits=new Set(),plus=M.hauts||[],evs=(M.ev||[]).map(e=>({...e})),renc=(M.renc||[]).map(r=>({...r}));let sur=[S.x,S.y,S.cap],exces=0,repos=0,sensM={},nq={};
 const ch=t=>({x:t.ch[0][0],y:t.ch[0][1],cap:0,i:1,v:0,...t,r:RAY[t.t],vu:0,min:1e9,actif:0});
 M.trafic.forEach(t=>{const n=ch(t);const a=t.ch[1];n.cap=Math.atan2(a[0]-n.x,a[1]-n.y)*180/Math.PI;S.nav.push(n)});
 const faute=(k,a)=>{const f=FAUTES[k];S.pts=Math.max(0,S.pts-f[0]);const o={k,p:f[0],n:f[1](a),r:f[2],t:f[3]};S.fautes.push(o);S.alerte=o;S.ta=S.t;return o};
 const poser=(Q,cible)=>S.quest.push({...Q,cible});
 const replacer=()=>{[S.x,S.y,S.cap]=sur;S.v=0;S.gaz=1;S.barre=0;S.nav.forEach(n=>{if(Math.hypot(n.x-S.x,n.y-S.y)<n.r+30&&!n.fixe)n.parti=1})};
 function repondre(ok){const Q=S.quest.shift();S.rep.push({q:Q.q,b:Q.o[0],e:Q.e,t:Q.t,ok});S.pts=ok?Math.min(150,S.pts+5):Math.max(0,S.pts-3)}
 const limite=()=>M.lim||W.limite(S.x,S.y);
 function pas(dt){if(S.quest.length||S.fin||S.panneau)return;S.t+=dt;
  const vc=S.panne||(S.ancre&&M.scen)?0:GAZ[S.gaz],tau=Math.abs(vc)<Math.abs(S.v)?2:2.6;S.v+=(vc-S.v)*(1-Math.exp(-dt/tau));if(Math.abs(S.v)<.04&&!vc)S.v=0;
  const av=Math.min(1,Math.abs(S.v)/1.6);S.cap=(S.cap+S.barre*(6+Math.min(Math.abs(S.v),12)*1.25)*av*Math.sign(S.v)*dt+360)%360;
  const r=S.cap*Math.PI/180,k=S.v*.514*FT*dt,ax=S.x,ay=S.y;S.x+=Math.sin(r)*k;S.y+=Math.cos(r)*k;
  if(M.vent&&S.derive&&!S.ancre){S.x+=M.vent[0]*dt;S.y+=M.vent[1]*dt}
  const bo=W.bornes;S.x=Math.max(bo[0]+40,Math.min(bo[2]-40,S.x));S.y=Math.max(bo[1]+40,Math.min(bo[3]-40,S.y));
  if(M.tic)M.tic(S,api,dt);if(S.fin)return;if(M.corne){S.tc+=dt;if(S.tc>55){S.tc=0;faute('muet')}}
  S.prof=profondeur(S.x,S.y,plus);S.lim=limite();
  /* sol, quais, pontons */
  const terre=cote(S.x,S.y);if(terre<1.5||W.pannes.some(p=>S.x>p[0]-1.5&&S.x<p[2]+1.5&&S.y>p[1]-1.5&&S.y<p[3]+1.5)){if(S.derive){faute('fond');replacer();return}if(Math.abs(S.v)>1.2){faute('choc',terre<1.5?(W.ville&&!S.derive?'le quai':'les rochers'):'un ponton');replacer()}else{S.x=ax;S.y=ay;S.v=0}return}
  if(S.prof<.95){faute('fond');replacer();return}
  /* vitesse */
  if(S.lim&&S.v>S.lim+.8){exces+=dt;if(exces>4&&S.t>repos){faute('vitesse',S.lim);exces=0;repos=S.t+12}}else exces=0;
  /* balises */
  for(const m of marques){const dx=S.x-m.x,dy=S.y-m.y,d=Math.hypot(dx,dy);
   if(!m.terre&&d<3.2){faute('choc','une balise');replacer();return}
   const g=Math.atan2(-dx,-dy)*180/Math.PI,devant=Math.abs(angle(g-S.cap))<62,porte=m.terre?80:M.ciel==='nuit'?130:m.tour?170:95;
   if(d<porte&&devant&&S.t>1.5&&!m.vu&&(m.id!=='dig')&&!m.muet&&!(m.t==='psph'&&faits.has('psph'))){m.vu=1;const pre=S.nb||0;if(m.t==='psph')faits.add('psph');const L=questionsMarque(m,M.sens,M.ciel==='nuit');
     const cle='v'+m.t;if(faits.has(cle)){nq[m.t]=(nq[m.t]||1)+1;if(nq[m.t]<3)poser(L[1]||L[0],m)}else{faits.add(cle);L.forEach(Q=>poser(Q,m))}S.nb=pre+1;if(S.quest.length)return}
   if(m.sens){const a=dx*m.sens[0]+dy*m.sens[1];if(sensM[m.id]!==undefined&&Math.sign(a)!==Math.sign(sensM[m.id])&&!m.f){const lat=dx*m.sens[1]-dy*m.sens[0];if(Math.abs(lat)<60&&(base(m)==='bab'?lat<0:lat>0)){m.f=1;faute('lateral',m.n)}}sensM[m.id]=a}
   if(COTES[m.t]&&d<45&&!m.f){const c=COTES[m.t];if(dx*c[0]+dy*c[1]<-.7*d){m.f=1;faute('cardinale',m.n)}}
   if((m.t==='epa')&&d<30&&!m.f){m.f=1;faute('epave')}}
  for(const z of M.zones||[]){const dd=z.c?Math.hypot(S.x-z.c[0],S.y-z.c[1])<z.c[2]:dansPoly(z.p,S.x,S.y);if(dd&&!faits.has('z'+z.n)){faits.add('z'+z.n);faute('interdit',z.n)}if(!dd)faits.delete('z'+z.n)}
  if(marques.some(m=>m.t==='psph')&&dansPoly(ZRUB,S.x,S.y)&&!faits.has('zrub')){faits.add('zrub');faute('zrub')}
  /* questions de situation */
  for(const e of evs)if(!e.vu&&Math.hypot(S.x-e.x,S.y-e.y)<e.r&&S.t>.6){e.vu=1;poser(e.q);return}
  /* rencontres provoquées */
  for(const e of renc)if(!e.vu&&(e.ouest?S.x<e.x:S.x>e.x)&&S.v>4){e.vu=1;const T=e.cas==='r'?0:19,px=Math.sin(r),py=Math.cos(r),w=S.v*.514*FT;let n;
   if(e.cas==='r')n={x:S.x+px*95,y:S.y+py*95,cap:S.cap};else{const s=e.cas==='d'?1:-1,L=e.v*.514*FT*T;n={x:S.x+px*w*T+py*s*L,y:S.y+py*w*T-px*s*L,cap:(S.cap-s*90+360)%360}}
   S.nav.push({...n,t:e.t,v:e.v,r:RAY[e.t],droit:1,min:1e9,cas:e.cas,c0:S.cap,v0:S.v,t0:S.t,actif:1});poser(e.q,S.nav[S.nav.length-1]);return}
  /* navires */
  for(const n of S.nav){if(n.parti)continue;const des=n.des===undefined||S.et>=n.des;
   if(!n.fixe&&des){if(n.droit){if(n.cas==='g'&&S.t-n.t0>6&&S.t-n.t0<11)n.cap+=14*dt*1;const a=n.cap*Math.PI/180,w=n.v*.514*FT*dt;n.x+=Math.sin(a)*w;n.y+=Math.cos(a)*w;if(Math.hypot(n.x-S.x,n.y-S.y)>420)n.parti=1}
    else{const c=n.ch[n.i];if(!c){n.parti=1;continue}const b=Math.atan2(c[0]-n.x,c[1]-n.y)*180/Math.PI;n.cap+=Math.max(-18*dt,Math.min(18*dt,angle(b-n.cap)));const D=Math.hypot(S.x-n.x,S.y-n.y),frein=D<n.r+26&&Math.abs(angle(Math.atan2(S.x-n.x,S.y-n.y)*180/Math.PI-n.cap))<40?0:1;const a=n.cap*Math.PI/180,w=n.v*.514*FT*dt*frein;n.x+=Math.sin(a)*w;n.y+=Math.cos(a)*w;if(Math.hypot(c[0]-n.x,c[1]-n.y)<12)n.i++}}
   const dx=S.x-n.x,dy=S.y-n.y,d=Math.hypot(dx,dy);
   if(n.qn&&!n.vu&&d<230&&des&&Math.abs(angle(Math.atan2(-dx,-dy)*180/Math.PI-S.cap))<38){n.vu=1;poser(n.qn,n);return}
   if(n.t==='plongee'){if(d<33&&!n.f){n.f=1;faute('plongeur')}continue}
   if(d<n.r+3){faute('abordage',NOMN[n.t]);n.parti=1;replacer();return}
   if(n.actif&&!n.jug){const a=n.cap*Math.PI/180,long=dx*Math.sin(a)+dy*Math.cos(a),lat=dx*Math.cos(a)-dy*Math.sin(a);
    if(n.lat!==undefined&&Math.sign(lat)!==Math.sign(n.lat)&&n.cas==='d'&&long>0&&long<130&&!n.f){n.f=1;faute('devant',NOMN[n.t])}n.lat=lat;
    if(n.cas==='g'&&S.t-n.t0<14&&!n.f&&(Math.abs(angle(S.cap-n.c0))>28||S.v<n.v0*.5)){n.f=1;faute('maintien')}
    if(d<n.r+11&&!n.p){n.p=1;faute('pres',NOMN[n.t])}if(d>n.min+60)n.jug=1;n.min=Math.min(n.min,d)}}
  /* scénario d’urgence */
  if(M.scen){const e=M.scen[S.ei];if(!e){finir('ok');return}if(!S.eInit){S.eInit=1;S.et0=S.t;S.cib=null;if(e.msg)S.msg=typeof e.msg==='function'?e.msg(S):e.msg;S.act=e.act||null;if(e.debut)e.debut(S,api);if(e.q)poser(typeof e.q==='function'?e.q(S):e.q,e.vise?S[e.vise]:undefined);if(e.panneau)S.panneau=typeof e.panneau==='function'?e.panneau(S):e.panneau;if(e.q||e.panneau)return}if(!e.jusqua||e.jusqua(S,api,dt)){S.ei++;S.eInit=0}return}
  /* objectifs */
  const o=M.route[S.et];if(o){if(Math.hypot(S.x-o[0],S.y-o[1])<o[2]){S.et++;sur=[S.x,S.y,S.cap];S.alt=S.t;const s=M.route[S.et];S.msg=s?s[3]:{amarrer:'Approchez du ponton et arrêtez-vous',mouiller:'Choisissez votre place, arrêtez-vous, puis mouillez',zone:''}[M.fin];if(!s&&M.fin==='zone')finir('ok')}}
  else if(M.fin==='amarrer'&&Math.hypot(S.x-M.but[0],S.y-M.but[1])<M.but[2]&&Math.abs(S.v)<.8)finir('ok')}
 function finir(r){S.fin=r;if(r==='ok'&&!S.pts)S.fin='ko'}
 const api={faute,poser,replacer,naviguer:n=>{const o={cap:0,i:1,min:1e9,...n,r:RAY[n.t]};S.nav.push(o);return o}};
 function agir(a){if(S.quest.length||S.fin||S.panneau)return '';if(a==='corne'){S.tc=0;return ''}if(M.fin==='mouiller')return mouiller();const e=M.scen&&M.scen[S.ei];return e&&e.agir?e.agir(S,api)||'':''}
 function finPanneau(err){const P=S.panneau;if(!P)return;S.panneau=null;S.rep.push({q:P.titre,b:P.bon,e:P.e,t:P.t||'vhf',ok:!err});S.pts=Math.max(0,Math.min(200,S.pts+(err?-3*Math.min(err,5):15)))}
 function mouiller(){if(M.fin!=='mouiller'||Math.abs(S.v)>.8||S.quest.length||S.fin)return Math.abs(S.v)>.8?'Arrêtez le bateau avant de mouiller.':'';
  if(cote(S.x,S.y)>110)return 'Trop loin de l’anse : approchez-vous encore.';S.ancre=true;if(herbier(S.x,S.y))faute('herbier');else if(S.prof<3||S.prof>8.5)faute('horsfond');finir('ok');return ''}
 const cible=()=>{const o=S.cib||M.route[S.et]||(M.but?[M.but[0],M.but[1]]:null);if(!o)return null;return{x:o[0],y:o[1],cap:(Math.atan2(o[0]-S.x,o[1]-S.y)*180/Math.PI+360)%360,d:Math.hypot(o[0]-S.x,o[1]-S.y)*3}};
 return{S,pas,repondre,mouiller,agir,finPanneau,cible,plus}}
return{MONDES,get W(){return W},MISSIONS,FEUX,GAZ,NOMGAZ,ZRUB,creer,cote,profondeur,herbier,dansPoly,distPoly,dansPort,angle,RAY,NOMN}})();
