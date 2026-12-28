/* ===== Synchronisation entre appareils =====
   Un code secret de 20 caractères relie les appareils. Il ne part jamais en ligne : l'appli en tire un identifiant
   et une clé, chiffre la progression, puis l'envoie. Chaque élément est daté : le plus récent l'emporte. */
const CLESYN='coastline.sync',RPC=SUPA.replace(/signalements$/,'rpc/'),SYNABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const SYNOK=/^https?:$/.test(location.protocol)&&!!(window.crypto&&crypto.subtle);
let SYN=null,synEtat='',synCours=false,synEncore=false,synMin=0,synRate=0;
try{const s=JSON.parse(localStorage.getItem(CLESYN)||'null');if(s&&/^[0-9A-Z]{20}$/.test(s.c))SYN=s}catch(e){}
const synGarder=()=>{try{SYN?localStorage.setItem(CLESYN,JSON.stringify(SYN)):localStorage.removeItem(CLESYN)}catch(e){}};
const codeLu=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');
const codeJoli=c=>c.match(/.{5}/g).join('-');

/* --- Fusion : même résultat quel que soit l'ordre des appareils --- */
const trie=x=>Array.isArray(x)?x.map(trie):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,trie(x[k])])):x;
const texte=x=>JSON.stringify(trie(x));
const partage=d=>({v:1,q:d.q||{},m:d.m||{},ex:d.ex||[],at:d.at||{},si:d.si||{},date:d.date||'',opt:d.opt,md:d.md||0,mo:d.mo||0,raz:d.raz||0});
const quand=r=>r.d-(r.l?DELAIS[r.b]*JOUR:0);
const recent=(a,b,t)=>t(a)!==t(b)?(t(a)>t(b)?a:b):texte(a)>texte(b)?a:b;
function fusionner(A,B){A=partage(A);B=partage(B);if(A.raz<B.raz)[A,B]=[B,A];
 /* après « Tout effacer » ou « Restaurer », l'autre côté ne garde que ce qui a été fait depuis */
 const neuf=A.raz>B.raz?t=>t>A.raz:()=>true;
 const table=(a,b,date,f)=>{const o={...a};for(const k in b)if(neuf(date(b[k])))o[k]=o[k]?f(o[k],b[k]):b[k];return o};
 const maxi=(a,b)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=Math.max(a[k]||0,b[k]||0);return o};
 const rep=(a,b)=>({...recent(a,b,quand),n:Math.max(a.n,b.n),k:Math.max(a.k,b.k)});
 const ex=new Map();[...A.ex,...B.ex.filter(e=>neuf(e.d))].forEach(e=>ex.set(texte(e),e));
 const D1=recent({t:A.md,x:A.date},{t:B.md,x:B.date},x=>x.t),O1=recent({t:A.mo,x:A.opt},{t:B.mo,x:B.opt},x=>x.t);
 return{v:1,q:table(A.q,B.q,quand,rep),m:table(A.m,B.m,quand,rep),ex:[...ex.values()].sort((x,y)=>x.d-y.d||(texte(x)<texte(y)?-1:1)).slice(-60),at:table(A.at,B.at,r=>r.t||0,maxi),si:table(A.si,B.si,r=>r.t||0,maxi),date:D1.x,md:D1.t,opt:O1.x,mo:O1.t,raz:A.raz}}

/* --- Chiffrement et échanges --- */
const synCles=async c=>{const h=t=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(t+c));
 return{id:[...new Uint8Array(await h('coastline-id:'))].map(x=>x.toString(16).padStart(2,'0')).join(''),cle:await crypto.subtle.importKey('raw',await h('coastline-cle:'),'AES-GCM',false,['encrypt','decrypt'])}};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const chiffrer=async(k,t)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(t))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)};
const dechiffrer=async(k,t)=>{const u=Uint8Array.from(atob(t),x=>x.charCodeAt(0));return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12)))};
async function appel(f,p){const stop=new AbortController(),mn=setTimeout(()=>stop.abort(),15000);
 try{const r=await fetch(RPC+f,{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',apikey:CLEPUB},body:JSON.stringify({...p,p_appli:'coastline'})});if(!r.ok)throw Error('service');return await r.json()}finally{clearTimeout(mn)}}
const synMot=t=>{synEtat=t;const m=$('#synm');if(m)m.textContent=t};
const synHeure=()=>{const d=new Date(SYN.t),n=new Date();return(d.toDateString()===n.toDateString()?'aujourd’hui':'le '+d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'}))+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
/* Ne redessine que les écrans de consultation, jamais une série, une saisie ou une confirmation en cours */
const synAfficher=()=>{const a=document.activeElement,s=$('#sv'),c=$('#conf');if(!['accueil','progres','examen','entrainement','simu'].includes(vue)||(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))||(s&&s.value)||(c&&c.innerHTML))return;const y=scrollY;rendre();scrollTo(0,y)};
async function synchroniser(){if(!SYN||!SYNOK)return;if(synCours){synEncore=true;return}
 synCours=true;synEncore=false;clearTimeout(synMin);const moi=SYN;synMot('Synchronisation…');let change=false;
 try{const{id,cle}=await synCles(moi.c);let fini=false;
  for(let i=0;i<5&&!fini;i++){const r=await appel('synchro_lire',{p_id:id});if(SYN!==moi)return;
   if(!r.ok){SYN=null;synGarder();synEtat='La copie en ligne a été supprimée : la synchronisation est arrêtée. Vos progrès restent sur cet appareil.';synAfficher();return}
   const L=lire(await dechiffrer(cle,r.donnees));if(SYN!==moi)return;
   if(!moi.t)D.raz=L.raz||0; /* premier lien : les progrès des deux côtés s'ajoutent */
   const F=fusionner(D,L),t=texte(F);if(t!==texte(partage(D))){Object.assign(D,F);change=true;garder()}
   if(t===texte(partage(L)))fini=true;else{const w=await appel('synchro_ecrire',{p_id:id,p_rev:r.rev,p_donnees:await chiffrer(cle,t)});if(SYN!==moi)return;if(w.ok)fini=true;else if(w.motif!=='conflit')throw Error('service')}}
  if(!fini)throw Error('conflit');
  SYN.t=Date.now();synGarder();synRate=0;synMot('Synchronisé '+synHeure()+'.');if(change)synAfficher()
 }catch(e){if(SYN===moi){synMot((navigator.onLine===false?'Hors connexion.':'Synchronisation impossible pour le moment.')+' Vos progrès sont gardés ici et partiront plus tard.');if(synRate<5)synPrevoir(3e4*2**synRate++)}}
 finally{synCours=false;if(synEncore&&SYN)synPrevoir(1500)}}
function synPrevoir(d=3000){if(!SYN)return;clearTimeout(synMin);synMin=setTimeout(synchroniser,d)}
async function synCreer(){if(synCours)return;synCours=true;synMot('Création du code…');
 try{D.raz=0;garder();const c=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>SYNABC[x&31]).join(''),{id,cle}=await synCles(c),w=await appel('synchro_ecrire',{p_id:id,p_rev:0,p_donnees:await chiffrer(cle,texte(partage(D)))});
  if(!w.ok){synMot('Trop de codes ont été créés aujourd’hui. Réessayez demain.');return}
  SYN={c,t:Date.now()};synGarder();synEtat='Code créé. Saisissez-le sur vos autres appareils.';if(vue==='progres')rendre()
 }catch(e){synMot('Pas de connexion au service. Vérifiez internet, puis réessayez.')}finally{synCours=false}}
async function synRelier(){const c=codeLu($('#sync').value);if(synCours)return;if(c.length!==20){synMot('Le code compte 20 lettres et chiffres.');return}
 synCours=true;synMot('Recherche du code…');let ok=false;
 try{const r=await appel('synchro_lire',{p_id:(await synCles(c)).id});if(r.ok){SYN={c,t:0};synGarder();ok=true}else synMot('Code inconnu. Vérifiez chaque caractère.')}
 catch(e){synMot('Pas de connexion au service. Vérifiez internet, puis réessayez.')}
 synCours=false;if(ok){await synchroniser();if(document.activeElement)document.activeElement.blur();if(vue==='progres')rendre()}}
async function synSupprimer(){const moi=SYN;if(!moi)return;synMot('Suppression…');try{await appel('synchro_effacer',{p_id:(await synCles(moi.c)).id});SYN=null;synGarder();synEtat='Copie en ligne supprimée. Vos progrès restent sur cet appareil.';if(vue==='progres')rendre()}catch(e){synMot('Suppression impossible pour le moment. Vérifiez internet, puis réessayez.');$('#synconf').innerHTML=''}}
const synConf=(t,a,oui)=>{$('#synconf').innerHTML=`<div class="exp ko"><p>${t}</p><div class="rang">${bouton(a,'',oui,'danger')}${bouton('synNon','','Annuler')}</div></div>`;$('#synconf').scrollIntoView({block:'nearest'})};
const blocSynchro=()=>{if(!SYNOK||!HEBERGE)return'';const m=`<p class="note" id="synm" role="status">${esc(synEtat||(SYN&&SYN.t?'Synchronisé '+synHeure()+'.':''))}</p><div id="synconf"></div>`;
 return`<h2 id="synchro">Synchroniser mes appareils</h2>`+(SYN?`<p>Vos progrès se mettent à jour tout seuls sur les appareils reliés par ce code. Gardez-le pour vous&nbsp;: il donne accès à vos progrès.</p><p class="codesyn" id="codesyn">${codeJoli(SYN.c)}</p><div class="rang">${bouton('synCopier','','Copier le code')}${bouton('synMaintenant','','Synchroniser maintenant')}${bouton('synStop','','Arrêter sur cet appareil')}${bouton('synEff','','Supprimer la copie en ligne','danger')}</div>${m}`
 :`<p>Retrouvez les mêmes progrès sur téléphone, tablette et ordinateur, sans compte à créer. Sur le premier appareil, créez un code. Sur les autres, saisissez-le.</p><div class="rang">${bouton('synCreer','','Créer un code','p')}</div><div class="num mt-4"><label for="sync">J’ai déjà un code</label><div><input id="sync" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX">${bouton('synRelier','','Relier')}</div></div>${m}<p class="note">La progression est chiffrée avant l’envoi. Une série en cours reste sur l’appareil où elle a commencé.</p>`)};
Object.assign(ACT,{synCreer:()=>synCreer(),synRelier:()=>synRelier(),synMaintenant:()=>synchroniser(),synNon:()=>{$('#synconf').innerHTML=''},
 synCopier:()=>{const non=()=>synMot('Copie refusée par le navigateur : notez le code à la main.');try{navigator.clipboard.writeText(codeJoli(SYN.c)).then(()=>synMot('Code copié.'),non)}catch(e){non()}},
 synStop:()=>synConf('Arrêter la synchronisation ici ? Vos progrès restent sur cet appareil. Notez le code si vous voulez le relier de nouveau.','synStopOui','Arrêter'),
 synStopOui:()=>{SYN=null;synGarder();clearTimeout(synMin);synEtat='Synchronisation arrêtée sur cet appareil.';rendre()},
 synEff:()=>synConf('Supprimer la copie en ligne ? La synchronisation s’arrêtera sur tous les appareils, et chacun gardera ses progrès actuels.','synEffOui','Supprimer'),synEffOui:()=>synSupprimer()});
synPrevoir(800);addEventListener('online',()=>{synRate=0;synPrevoir(500)});
document.addEventListener('visibilitychange',()=>{synRate=0;if(document.hidden)synchroniser();else synPrevoir(300)});
