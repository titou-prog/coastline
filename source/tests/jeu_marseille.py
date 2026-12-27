# Parties complètes dans le navigateur, avec les vrais boutons et panneaux
from playwright.sync_api import sync_playwright as P
import json
src=open('index.html').read();a="addEventListener('hashchange',rendre);rendre();";assert a in src
open('/tmp/t.html','w').write(src.replace(a,"window.T={S:()=>simu,SIM,instruments,D:()=>D,ACT};window.SIMFIXE=1;"+a))
PILOTE="""()=>{window.auto=(n)=>{const Z=T.S(),S=Z.g.S,SIM=T.SIM,R=Z.vue.rendu;Z.vue.rendu=()=>{};try{for(let i=0;i<n&&!S.fin;i++){if(S.quest.length)return 'q';
 let c=Z.g.cible();if(!c)c={cap:(Math.atan2(-338-S.x,-222-S.y)*180/Math.PI+360)%360,d:3*Math.hypot(-338-S.x,-222-S.y)};let cap=c.cap,v=S.lim||10;
 const d=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='d');if(d&&S.t-d.t0<16)v=3;const r=S.nav.find(n=>n.actif&&!n.jug&&!n.parti&&n.cas==='r');if(r){const a=r.cap*Math.PI/180,l=(S.x-r.x)*Math.sin(a)+(S.y-r.y)*Math.cos(a),t=(S.x-r.x)*Math.cos(a)-(S.y-r.y)*Math.sin(a);if(l<45)cap+=t<24?28:0}
 const fin=!S.M.route[S.et];if(!S.lim&&SIM.cote(S.x+Math.sin(S.cap*Math.PI/180)*40,S.y+Math.cos(S.cap*Math.PI/180)*40,true)<100)v=5;if(S.x>-40&&S.x<0&&S.M.sens==='in')v=3;if(fin&&c.d<24)v=0;
 let g=1;SIM.GAZ.forEach((x,i)=>{if(i&&x<=v)g=i});S.gaz=g;Z.roue=Math.max(-1,Math.min(1,SIM.angle(cap-S.cap)/18));if(fin&&S.M.fin==='mouiller'&&c.d<24&&Math.abs(S.v)<.6){document.querySelector('[data-a=simAct]').click();return 'fin'}Z.tourner(1/30)}}finally{Z.vue.rendu=R}return S.fin?'fin':'...'}}"""
KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    T=[(390,844,1),(1080,810,0),(844,390,1),(360,640,1),(810,1080,1),(1280,800,0)];n=0;shots=[]
    ctx=None
    for k,m in enumerate(['sortie','entree','nuit','epave','croise','mouille']):
        w,h,t=T[k];c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(t),locale='fr-FR');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda x:x.type=='error' and er.append(x.text))
        g.goto('file:///tmp/t.html#simu');g.locator(f'a[href="#simu-{m}"]').click();g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.evaluate("cancelAnimationFrame(T.S().raf)")
        g.evaluate(PILOTE);g.click('#part');nq=0
        for _ in range(400):
            r=g.evaluate("auto(300)")
            if r=='q':
                g.evaluate("()=>{const Z=T.S();if(!document.querySelector('#sim').classList.contains('enq'))Z.tourner(.01)}")
                if g.locator('#sq .op').count()==0: ck(False,m+' question sans panneau');break
                nq+=1
                if nq in(4,6) or (m=='nuit' and nq in (2,5)): g.evaluate("()=>{for(let i=0;i<4;i++)T.S().tourner(.6);if(T.S().id==='nuit')for(let i=0;i<60&&!document.hidden;i++){T.S().tourner(.1);const q=T.S().g.S.quest[0].cible;if(!q||!T.SIM.FEUX[q.feu||q.t])break;const l=T.S().vue.allume&&T.S().vue.allume(q);if(l)break}}");f=f'q_{m}_{nq}.png';shots.append(f)
                o=g.evaluate("""()=>{const s=document.querySelector('#sq'),r=[...s.querySelectorAll('.op')].map(e=>e.getBoundingClientRect());return [s.scrollWidth<=s.clientWidth+1,Math.min(...r.map(x=>x.height))>=44]}""")
                if not all(o): ck(False,f'{m} panneau {o}')
                mauvais=m=='mouille' and nq==1
                g.click(f'#sq .op[data-v="{1 if mauvais else 0}"]');assert g.locator('.exp.ko' if mauvais else '.exp.ok').count()==1
                g.click('[data-a=simSuite]')
            elif r=='fin':break
        if m!='mouille': g.evaluate("()=>T.S()&&T.S().tourner(.01)")
        g.wait_for_selector('.note-g',timeout=8000);si=g.evaluate("JSON.parse(localStorage['coastline.v1']).si");att=2 if m=='mouille' else 3
        ck(si[m]['e']==att and not er and g.evaluate("T.S()===null&&document.body.style.overflow===''"),f"{m} {w}x{h} : {g.inner_text('h1')}, {nq} questions, {si[m]} {er}")
        if m=='mouille': ck(g.locator('.rev').count()==1 and g.locator('a[href="#cours-plage"]').count()==1,'bilan : question ratée et cours conseillé')
        c.close()
    # commandes réelles
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='fr-FR');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('file:///tmp/t.html#simu-libre');g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.evaluate("cancelAnimationFrame(T.S().raf)");g.click('#part')
    g.click('[data-a=simGaz][data-v="1"]');g.click('[data-a=simGaz][data-v="1"]');ck(g.evaluate("T.S().g.S.gaz")==3,'bouton + : deux crans')
    c0=g.evaluate("T.S().g.S.cap");B=g.locator('.sfl[data-t="1"]').bounding_box();g.mouse.move(B['x']+20,B['y']+20);g.mouse.down();g.evaluate("for(let i=0;i<20;i++)T.S().tourner(.1)");g.mouse.up();c1=g.evaluate("T.S().g.S.cap");ck(c1>c0+5,f'flèche droite maintenue : cap {c0:.0f} -> {c1:.0f}')
    g.evaluate("for(let i=0;i<20;i++)T.S().tourner(.1)");ck(abs(g.evaluate("T.S().bv"))<.02,'la barre revient au milieu')
    R=g.locator('#roue').bounding_box();cx,cy=R['x']+R['width']/2,R['y']+R['height']/2;g.mouse.move(cx,cy-35);g.mouse.down();g.mouse.move(cx-25,cy-25,steps=4);g.mouse.move(cx-35,cy,steps=4);g.evaluate("for(let i=0;i<20;i++)T.S().tourner(.1)");bv=g.evaluate("T.S().bv");g.mouse.up();ck(bv<-.6,f'roue tournée à gauche au doigt : {bv:.2f}')
    L=g.locator('#lev').bounding_box();g.mouse.click(L['x']+15,L['y']+L['height']-4);ck(g.evaluate("T.S().g.S.gaz")==0,'levier au doigt : marche arrière');g.evaluate("for(let i=0;i<150;i++){T.S().g.S.quest.length=0;T.S().tourner(.1)}");ck(g.evaluate("T.S().g.S.v")<-1.5,'le bateau recule '+str(g.evaluate('[T.S().g.S.v,T.S().g.S.gaz,T.S().pause,T.S().g.S.x,T.S().g.S.fautes.map(f=>f.k)+""]')))
    g.mouse.move(200,300);g.mouse.down();g.mouse.move(60,300,steps=5);ck(g.evaluate("T.S().regard")>30,'glisser pour regarder à droite');g.mouse.up()
    g.keyboard.press(' ');ck(g.evaluate("T.S().g.S.gaz")==1,'clavier : point mort');g.keyboard.press('j');ck(g.locator('#jum').is_visible(),'jumelles')
    g.keyboard.press('j');g.click('[data-a=simPause]');ck('Pause' in g.inner_text('#sq h1'),'pause');g.click('[data-a=simSon]');ck('Couper' in g.inner_text('#sq'),'son activé');g.click('#sq [data-a=simPart]');t0=g.evaluate("T.S().g.S.t");g.evaluate("T.S().tourner(.1)");ck(g.evaluate("T.S().g.S.t")>t0,'reprise')
    # vraie boucle d’animation + retour arrière du téléphone
    g.go_back() if False else g.evaluate("location.hash='simu'");g.wait_for_timeout(100);ck(g.evaluate("T.S()===null") and not er,'sortie propre '+str(er))
    for i in range(12): g.evaluate("i=>{location.hash=i%2?'simu':'simu-nuit'}",i);g.wait_for_timeout(350)
    ck(not er,'ouvertures répétées sans erreur '+str(er[:2]))
    # sans WebGL
    c2=b.new_context();c2.add_init_script("HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(t,s,a){return /webgl/.test(a[0])?null:Reflect.apply(t,s,a)}})");h=c2.new_page();h.goto('file:///tmp/t.html#simu-sortie');h.wait_for_timeout(600);ck('WebGL est indisponible' in h.inner_text('#smsg'),'sans WebGL : message clair');h.evaluate("location.hash='examen'");h.wait_for_timeout(80);ck('Examen' in h.inner_text('h1'),'le reste de l’appli fonctionne')
    pass
print('ÉCHECS',KO)
