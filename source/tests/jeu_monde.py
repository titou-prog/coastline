from playwright.sync_api import sync_playwright as P
import sys
src=open('index.html').read();a="addEventListener('hashchange',rendre);rendre();"
open('/tmp/t.html','w').write(src.replace(a,"window.T={S:()=>simu,SIM,instruments,ACT};window.SIMFIXE=1;"+a))
PIL="""()=>{const R=T.S().vue.rendu;window.dess=on=>{T.S().vue.rendu=on?R:()=>{}};dess(false);window.auto=n=>{const Z=T.S(),g=Z.g,S=g.S,SIM=T.SIM;for(let i=0;i<n&&!S.fin;i++){if(S.quest.length)return 'q';if(S.panneau)return 'p';
 let c=g.cible();if(!c)c={cap:S.M.dep[2],d:999};if(S.act&&!document.querySelector('#sact').hidden){const a=S.act.id,b=()=>document.querySelector('#sact').click();if(a==='feu'){if(Math.hypot(S.sec.x-S.x,S.sec.y-S.y)<230&&S.feuT===undefined)b()}else if(a==='corne'){if(S.tc>30)b()}else if(a==='recuperer'){if(c.d/3<11&&Math.abs(S.v)<1&&S.gaz===1)b()}else b()}
 let cap=c.cap,v=S.lim||10;const d=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='d');if(d&&S.t-d.t0<16)v=3;const r=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='r');if(r){const a=r.cap*Math.PI/180,l=(S.x-r.x)*Math.sin(a)+(S.y-r.y)*Math.cos(a),t=(S.x-r.x)*Math.cos(a)-(S.y-r.y)*Math.sin(a);if(l<45)cap+=t<24?28:0}
 const h=S.M.id==='homme'&&!!S.cib,fin=S.M.route[S.et]===undefined&&!S.M.scen||h;if(h&&c.d<75)v=3;if(S.feux&&((S.et===3&&S.feux.vts==='R')||(S.et===5&&S.feux.seuil==='R')||(S.et===2&&S.feux.vts==='R')))v=0;if(S.M.id==='newyork'&&S.x>120&&S.y>600)v=3;if(S.M.id==='brume'){const p=S.nav.find(n=>!n.parti&&Math.hypot(n.x-S.x,n.y-S.y)<95&&Math.abs(SIM.angle(Math.atan2(n.x-S.x,n.y-S.y)*180/Math.PI-S.cap))<70);if(p)v=p.t==='cargo'?0:3}
 if(fin&&c.d<(h?30:24))v=0;let gi=1;SIM.GAZ.forEach((x,i)=>{if(i&&x<=v)gi=i});S.gaz=gi;Z.roue=Math.max(-1,Math.min(1,SIM.angle(cap-S.cap)/18));Z.tourner(1/30)}return S.fin?'fin':'...'}}"""
KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m,flush=True)
    if not c: KO.append(m)
T=[(390,844),(1080,810),(844,390),(360,640),(810,1080),(320,568),(390,844)];shots=[]
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    L=['newyork','jersey','sydney','detresse','panne','homme','brume']
    for k,m in enumerate(L):
        w,h=T[k];c=b.new_context(viewport={'width':w,'height':h},has_touch=w!=1080,locale='fr-FR');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda x:x.type=='error' and er.append(x.text))
        g.goto('file:///tmp/t.html#simu');g.locator(f'a[href="#simu-{m}"]').click();g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.evaluate("cancelAnimationFrame(T.S().raf)");g.evaluate(PIL);g.click('#part');nq=np=0
        def photo(n):
            g.evaluate("()=>{dess(true);for(let i=0;i<4;i++)T.S().tourner(.4)}");g.wait_for_timeout(80);g.evaluate("dess(false)");shots.append(n)
        for _ in range(500):
            r=g.evaluate("auto(240)")
            if r in 'qp': g.evaluate("()=>{if(!document.querySelector('#sim').classList.contains('enq'))T.S().tourner(.01)}")
            if g.locator('#sq').is_visible():
                o=g.evaluate("()=>{const s=document.querySelector('#sq'),t=[...s.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());return [s.scrollWidth<=s.clientWidth+1,Math.min(...t.map(x=>x.height))>=43,t.every(x=>x.right<=innerWidth+1)]}")
                if not all(o): ck(False,f'{m} mise en page {o}')
            if r=='q':
                nq+=1;g.click('#sq .op[data-v="0"]');assert g.locator('#sre .exp.ok').count()==1;g.click('[data-a=simSuite]')
            elif r=='p':
                np+=1;ty=g.evaluate("T.S().g.S.panneau.type")
                if ty=='tri':
                    photo(f'k_{m}_tri.png')
                    for i in g.evaluate("T.S().g.S.panneau.items.map((x,i)=>x[1]?i:-1).filter(i=>i>=0)"): g.click(f'[data-a=pTri][data-v="{i}"]')
                    g.click('[data-a=pTriOk]')
                elif ty=='moteur':
                    c0=g.evaluate("T.S().g.S.panneau.cause");g.click(f'[data-a=pMot][data-v="{(c0+1)%4}"]');g.click(f'[data-a=pMot][data-v="{c0}"]');photo(f'k_{m}_mot.png');g.click('[data-a=pRep]');g.click('[data-a=pDem]')
                else:
                    g.click('[data-a=v16]');g.click('[data-a=vW]')
                    if g.evaluate("T.S().g.S.panneau.distress"):
                        g.click('#vdis');B=g.locator('#vdis').bounding_box();g.mouse.move(B['x']+40,B['y']+20);g.mouse.down();g.wait_for_timeout(1200);g.mouse.up();ck(g.evaluate("T.S().p.dsc")==0,'DISTRESS relâché trop tôt : pas d’alerte');g.mouse.down();g.wait_for_timeout(3400);g.mouse.up();ck(g.evaluate("T.S().p.dsc")==1,'DISTRESS maintenu 3 s : alerte partie')
                    for i in range(g.evaluate("T.S().g.S.panneau.lignes.length")):
                        g.click(f'[data-a=cAj][data-v="{i}"]')
                        if i==2: photo(f'k_{m}_vhf.png')
                    g.click('[data-a=cOk]')
                assert g.locator('#pmsg .exp.ok').count()>=1,(m,ty,g.inner_text('#pmsg'));g.click('[data-a=pSuite]')
            elif r=='fin': break
            if m=='detresse' and r=='...' and 'k_feu.png' not in shots and g.evaluate("T.S().g.S.feuT!==undefined"): photo('k_feu.png')
            if m=='homme' and r=='...' and 'k_mob.png' not in shots and g.evaluate("!!T.S().g.S.cib&&Math.hypot(T.S().g.S.x-T.S().g.S.mob.x,T.S().g.S.y-T.S().g.S.mob.y)<26"): photo('k_mob.png')
        g.evaluate("()=>T.S()&&T.S().tourner(.01)");g.wait_for_selector('.note-g',timeout=9000);si=g.evaluate("JSON.parse(localStorage['coastline.v1']).si")
        ck(si[m]['e']==3 and not er,f"{m} {w}x{h} : {g.inner_text('h1')}, {nq} questions, {np} panneaux, {si[m]['p']} pts {er[:2]} {g.locator('.mal').all_inner_texts()}");c.close()
    # erreurs volontaires à la VHF et au moteur
    g=b.new_page(viewport={'width':390,'height':844});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('file:///tmp/t.html#simu-panne');g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.evaluate("cancelAnimationFrame(T.S().raf)");g.evaluate(PIL);g.click('#part')
    def panneau(i):
        g.evaluate("i=>{const Z=T.S(),S=Z.g.S;S.ei=i;S.eInit=0;Z.tourner(.05)}",i)
    A=lambda i:g.click(f'[data-a=cAj][data-v="{i}"]');OK=lambda:g.click('[data-a=cOk]');N=lambda:g.inner_text('#cmsg');M=lambda:g.locator('.cms li').count()
    panneau(4);ck(g.locator('[data-a=cOk]').is_disabled(),'message vide : rien à émettre')
    A(0);OK();ck('le 16' in N(),'mauvais canal expliqué');g.click('[data-a=v16]');OK();ck('25 W' in N(),'puissance trop faible expliquée');g.click('[data-a=vW]')
    g.click('#vdis');g.click('#vdis');ck('grave et imminent' in g.inner_text('#pmsg'),'DISTRESS refusé pour une simple panne')
    A(-1);OK();ck('Retirez' in N() and g.locator('.cms .ko').count()==1,'MAYDAY à tort : phrase signalée');g.click('.cms .ko');ck(M()==1 and g.locator('[data-a=cAj][data-v="-1"]').count()==1,'phrase retirée, elle redevient disponible')
    A(2);A(1);ck(M()==3,'on peut poser les phrases dans le désordre');OK();ck('n° 2' in N() and g.locator('.cms .ko').count()==1,'mauvaise place signalée à l’émission')
    g.click('[data-a=cDer]');g.click('[data-a=cDer]');ck(M()==1,'« Retirer la dernière » deux fois');A(1);A(2);OK();ck('incomplet' in N() and '4 phrases' in N(),'message incomplet : rien n’est perdu')
    g.click('[data-a=cVid]');ck(M()==0 and g.locator('[data-a=cAj]').count()==8,'« Tout effacer »')
    for i in range(7): A(i)
    OK();ck('5 erreurs' in g.inner_text('#pmsg'),'erreurs comptées : '+g.inner_text('#pmsg b')[:40]);g.click('[data-a=pSuite]');panneau(5);g.click('[data-a=pDem]');ck('batterie' in g.inner_text('#pmsg'),'démarrage sans réparation refusé');ck(not er,'aucune erreur JavaScript '+str(er))
print('ÉCHECS',KO)
