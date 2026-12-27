# Tests de bout en bout
from playwright.sync_api import sync_playwright as P
import json,re,time
U='file://'+__import__('os').getcwd()+'/index.html';KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m); 
    if not c: KO.append(m)
def go(g,h): g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(60)
def ses(g): return g.evaluate("JSON.parse(localStorage.getItem('coastline.v1')).ses")
import subprocess
B=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');const B=new Function(fs.readFileSync('src/q1.js','utf8')+fs.readFileSync('src/q2.js','utf8')+';return BANQUE')();const c={};console.log(JSON.stringify(Object.fromEntries(B.map(q=>{c[q[0]]=(c[q[0]]??-1)+1;return [q[0]+c[q[0]],q]}))))"]))
# --- contenu
ck(all(len(set(q[4]))==len(q[4]) and 3<=len(q[4])<=4 and 1<=q[3]<=2 and q[3]<len(q[4]) and q[5] for q in B.values()),'questions bien formées (%d)'%len(B))
en=[q[1]+str(q[2]) for q in B.values()]; ck(len(set(en))>=len(en),'aucun énoncé en double : '+str([e for e in set(en) if en.count(e)>1]))
def repondre(g,bon=True,lim=60):
    for _ in range(lim):
        s=ses(g)
        if not s: return
        q=B[s['ids'][s['i']]]
        for k in (range(q[3]) if bon else [q[3]]): g.click(f'.op[data-v="{k}"]')
        g.click('#val')
        if not s['exam']:
            assert g.locator('.exp.ok' if bon else '.exp.ko').count()==1; g.click('#val')
with P() as p:
    b=p.chromium.launch()
    def ctx(w=390,h=844,**k):
        c=b.new_context(viewport={'width':w,'height':h},locale='fr-FR',**k);g=c.new_page();g.er=[]
        g.on('pageerror',lambda e:g.er.append(str(e)));g.on('console',lambda m:m.type=='error' and g.er.append(m.text));g.goto(U);return g
    g=ctx()
    # --- examens : 6 séries sans doublon
    vus=[]
    for k in range(6):
        go(g,'examen'); g.click(f'[data-a=examen][data-v="{k}"]'); g.wait_for_selector('.ops')
        s=ses(g); vus+=s['ids']; assert len(set(s['ids']))==40
        repondre(g); g.wait_for_selector('.note-g'); assert g.inner_text('.note-g').startswith('40') and g.inner_text('h1')=='Reçu'
    ck(len(set(vus))==240,'6 séries de 40 questions distinctes, toutes réussies à 40/40')
    go(g,'accueil'); ck('39/40' in g.inner_text('.chiffres') or '40/40' in g.inner_text('.chiffres'),'note estimée affichée')
    # seuil 34 / 35
    for err,att in [(5,'Reçu'),(6,'Pas encore')]:
        go(g,'examen'); g.click('[data-a=examen][data-v="0"]'); g.wait_for_selector('.ops')
        for i in range(40): s=ses(g); repondre(g,i>=err,1)
        g.wait_for_selector('.note-g'); ck(g.inner_text('h1')==att,f'{err} erreurs -> {att}')
    ck(g.locator('.rev').count()==6,'6 corrections listées'); g.click('[data-a=refaire]'); g.wait_for_selector('.ops'); repondre(g); g.wait_for_selector('.note-g'); ck('6 / 6' in g.inner_text('.note-g').replace('\xa0',' ') ,'erreurs refaites')
    # 2 réponses : une seule = faux
    r=g.evaluate("1"); two=[i for i,q in B.items() if q[3]==2][0]
    # --- formule 2027
    for _ in range(4):
        go(g,'examen'); g.click('[data-a=f27][data-v="1"]'); g.click('[data-a=examen]'); g.wait_for_selector('.ops'); s=ses(g)
        c={}; 
        for i in s['ids']: t=re.sub(r'\d','',i); c[t]=c.get(t,0)+1
        assert len(set(s['ids']))==40 and c=={'bal':5,'plage':3,'barre':5,'feux':3,'sons':3,'vhf':6,'secu':4,'regl':4,'meteo':2,'carte':2,'env':3},c
    situ=sum(B[i][6] if len(B[i])>6 else 0 for i in s['ids']); ck(situ>=26,f'formule 2027 : {situ}/40 mises en situation')
    # reprise après rechargement, abandon, incomplet
    repondre(g,True,3); g.reload(); g.wait_for_timeout(100); ck('4 / 40' in g.inner_text('.qh'),'examen repris à la question 4 après rechargement')
    g.click('[data-a=quitter]'); g.click('[data-a=sortir]'); g.wait_for_selector('.heros'); g.click('[data-a=reprendre]'); ck('4 / 40' in g.inner_text('.qh'),'reprise depuis l’accueil')
    g.evaluate("()=>{const d=JSON.parse(localStorage['coastline.v1']);d.ses={ids:['%s'],titre:'t',i:0,rep:[],ord:[[0,1,2,3]],exam:false,tps:0};localStorage['coastline.v1']=JSON.stringify(d)}"%two); g.reload(); g.wait_for_selector('.ops')
    g.click('#val'); ck('au moins une' in g.inner_text('#retour'),'validation vide refusée'); g.click('.op[data-v="0"]'); g.click('#val'); ck('Incomplet' in g.inner_text('.exp'),'une seule bonne réponse sur deux = faux')
    # rechargement après validation : pas de question rejouée
    g.reload(); g.wait_for_timeout(80); g.click('.op[data-v="1"]'); g.click('.op[data-v="0"]'); g.click('.op[data-v="2"]'); ck(g.locator('.op[aria-pressed=true]').count()==2,'deux réponses cochées au plus')
    # --- chrono
    go(g,'accueil'); go(g,'examen'); g.click('[data-a=f27][data-v="0"]'); g.clock.install(); g.click('[data-a=examen][data-v="1"]'); g.wait_for_selector('.ops'); s0=ses(g); 
    q=B[s0['ids'][0]]
    for k in range(q[3]): g.click(f'.op[data-v="{k}"]')
    g.clock.run_for(21000); s1=ses(g); ck(s1['i']==1 and sorted(s1['rep'][0])==list(range(q[3])),'20 s écoulées : passe à la suite en gardant la réponse')
    g.clock.run_for(20500*39); g.wait_for_selector('.note-g'); ck(ses(g) is None and g.inner_text('.note-g').startswith('1'),'temps écoulé partout : 1/40, pas de blocage')
    g.close()
    # --- voix (absente ou muette) 
    g=ctx(); go(g,'examen')
    if g.locator('[data-a=voix]').count():
        g.click('[data-a=voix]'); g.clock.install(); g.click('[data-a=examen][data-v="2"]'); g.wait_for_selector('.ops'); g.clock.run_for(60000); ck(g.evaluate("document.querySelector('#tpst')?.textContent||''")!='' and (ses(g)['i']>0 or 's' in g.inner_text('#tpst')),'lecture vocale indisponible : le chrono part quand même')
    # --- entraînement, erreurs, mémo
    g=ctx(); 
    for t in 'bal plage barre feux sons vhf secu regl meteo carte env'.split():
        go(g,'cours-'+t); assert g.locator('article .piege').count()==1; g.click(f'[data-a=theme]'); g.wait_for_selector('.ops'); assert all(re.sub(r'\d','',i)==t for i in ses(g)['ids']); repondre(g,t!='vhf'); g.wait_for_selector('.note-g')
    ck(True,'11 fiches et 11 séries par thème'); go(g,'entrainement'); ck('(10)' in g.inner_text('[data-a=erreurs]'),'10 erreurs dans « Mes erreurs »'); g.click('[data-a=erreurs]'); g.wait_for_selector('.ops'); repondre(g); go(g,'entrainement'); ck('(0)' in g.inner_text('[data-a=erreurs]'),'erreurs vidées après réussite')
    g.click('[data-a=jour]'); g.wait_for_selector('.ops'); ck(len(set(ses(g)['ids']))==20,'révision du jour : 20 questions distinctes'); repondre(g); 
    go(g,'entrainement'); g.click('.rang [data-a=memo]'); g.wait_for_selector('.mc')
    for i in range(20): g.click('[data-a=retourner]'); assert g.locator('.verso').count()==1; g.click(f'[data-a=su][data-v="{i%2}"]')
    ck(g.inner_text('.note-g').startswith('10'),'paquet mémo terminé 10/20')
    # sauvegarde
    go(g,'progres'); n=g.inner_text('.chapo'); g.click('[data-a=copier]'); sv=g.input_value('#sv'); g.click('[data-a=effacer]'); g.click('[data-a=effacerOui]'); ck('Rien' in g.inner_text('.chapo'),'effacement'); g.fill('#sv','{"v":1}x'); g.click('[data-a=restaurer]'); ck('pas une sauvegarde' in g.inner_text('#msv'),'texte invalide refusé'); g.fill('#sv',sv); g.click('[data-a=restaurer]'); ck(g.inner_text('.chapo')==n,'sauvegarde restaurée à l’identique')
    g.fill('#dex','2027-05-10'); go(g,'examen'); ck(g.get_attribute('[data-a=f27][data-v="1"]','aria-pressed')=='true','date après avril 2027 : formule 2027 choisie'); go(g,'accueil'); ck('J−' in g.inner_text('.chiffres'),'compte à rebours')
    ck(not g.er,'aucune erreur JavaScript '+str(g.er))
    # stockage corrompu ou interdit
    g.evaluate("localStorage['coastline.v1']='{{{'"); g.reload(); ck(g.locator('.heros').count()==1,'sauvegarde corrompue : démarre quand même')
    c=b.new_context(); c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('x')}})"); h=c.new_page(); h.goto(U); h.evaluate("location.hash='entrainement'"); h.wait_for_timeout(50); h.click('[data-a=jour]'); h.wait_for_selector('.ops'); ck(True,'stockage interdit : fonctionne')
    # --- débordements et marques de la carte sur toutes les vues
    V=['accueil','cours','entrainement','examen','progres']+[f'{a}-{t}' for a in('cours','carte') for t in 'bal plage barre feux sons vhf secu regl meteo carte env'.split()]+['simu']+['atelier-'+a for a in 'marques cote priorite feux sons mayday materiel calculs alphabet'.split()]
    for w,hh in [(320,568),(360,740),(390,844),(768,1024),(810,1080),(1080,810),(1440,900)]:
        g=ctx(w,hh); d=[]
        for v in V:
            go(g,v); sw=g.evaluate("Math.max(document.documentElement.scrollWidth,...[...document.querySelectorAll('#app *')].filter(e=>!e.closest('svg,.tw')).map(e=>e.getBoundingClientRect().right))")
            if sw>w+1: d.append((v,round(sw)))
            pt=g.evaluate("[...document.querySelectorAll('button,.btn')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.className+e.textContent)")
            if pt: d.append((v,pt[:2]))
        ck(not d and not g.er,f'{w}px : rien ne déborde {d}{g.er}')
    g=ctx()
    for m in g.locator('.pt').all(): m.click(force=True); assert g.locator('#info .fiche').count()==1
    ck(True,'12 marques de la carte cliquables')
    # --- ateliers : 40 tours chacun, bonne réponse reconnue
    src=open('index.html').read()
    c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    c.route('**/x.html',lambda r:r.fulfill(body=src.replace("addEventListener('hashchange',rendre);","window.T={at:()=>at,decider,GEN,MARQUES,CAPS};addEventListener('hashchange',rendre);"),content_type='text/html')); g.goto('http://t.test/x.html')
    for a in 'marques cote priorite feux sons mayday materiel calculs alphabet'.split():
        go(g,'atelier-'+a)
        for i in range(40 if a!='mayday' else 6):
            x=g.evaluate("(({x})=>({ops:x.ops,bon:x.bon,num:x.num,ord:x.ord}))(T.at())")
            if x.get('ord'):
                if i==1:
                    for k in (1,0): g.click(f'[data-a=cAj][data-v="{k}"]')
                    g.click('[data-a=cOk]');assert 'n° 1' in g.inner_text('#cmsg');g.click('.cms .ko');g.click('[data-a=cDer]')
                for k in range(len(x['ord'])): g.click(f'[data-a=cAj][data-v="{k}"]')
                g.click('[data-a=cOk]')
                if i==1:
                    assert g.locator('.exp.ko').count()==1 and 'Message correct' in g.inner_text('#retour');g.click('[data-a=suite]');continue
            elif x.get('num') is not None: g.fill('#rep',str(round(x['num'],1)).replace('.',',')); g.click('#fn button')
            else:
                assert len(set(x['ops']))==len(x['ops']) and len(x['ops'])>=2 and x['bon'] in x['ops'],x
                g.click(f'.op[data-v="{x["ops"].index(x["bon"])}"]')
            assert g.locator('.exp.ok').count()==1,(a,x); g.click('[data-a=suite]')
    ck(not er,'9 ateliers, 326 tours, aucune erreur '+str(er))
    # logique : vérification indépendante du côté de passage
    bad=g.evaluate("""()=>{let bad=[];const V={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};for(let i=0;i<4000;i++){const x=T.GEN.cote(),m=x.q.match(/cap (?:au|à l’)\\s?(nord|sud|est|ouest)/);if(!m)continue;const h={nord:'N',sud:'S',est:'E',ouest:'W'}[m[1]],[hx,hy]=V[h],dr=[-hy,hx];const c=x.e.match(/Cardinale (Nord|Sud|Est|Ouest)/)[1],k={Nord:'N',Sud:'S',Est:'E',Ouest:'W'}[c];const att=dr[0]*V[k][0]+dr[1]*V[k][1]>0?'À droite de la marque':'À gauche de la marque';if(att!==x.bon)bad.push(x.q+x.e+x.bon)}return bad.slice(0,3)}""")
    ck(not bad,'côté de passage vérifié par calcul vectoriel sur 4 000 tirages '+str(bad))
    pr=g.evaluate("""()=>['M','V'].flatMap(m=>['M','V','P','N'].flatMap(l=>['d','g','f','jr','ir'].map(p=>m+l+p+'='+T.decider(m,l,p)))).join(' ')""")
    ck(all(x in pr for x in ['MMd=e','MMg=m','MMf=2','MVg=e','MPg=e','MNg=e','VMd=m','VPg=e','VMjr=e','MVir=m','MVjr=e']),'table des priorités conforme au RIPAM')
print('\nÉCHECS :',KO)
