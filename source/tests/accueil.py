# Page d'accueil : accès au simulateur, trois voies, progression, bouton de signalement
from playwright.sync_api import sync_playwright as P
import os,sys
KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
with P() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':390,'height':844},locale='fr-FR').new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('file://'+os.getcwd()+'/index.html')
    go=lambda h:(g.evaluate(f"location.hash='{h}'"),g.wait_for_timeout(80))
    bb=g.locator('.hsim .btn').bounding_box();ck(bb['y']+bb['height']<g.locator('#nav').bounding_box()['y'],'simulateur visible sans défiler')
    for s,h in (('.hsim','#simu'),('#nav a[href="#simu"]','#simu'),('.voies a:nth-child(1)','#cours'),('.voies a:nth-child(2)','#entrainement'),('.voies a:nth-child(3)','#examen'),('.bas a','#bug')):
        go('accueil');g.click(s);g.wait_for_timeout(80);ck(g.evaluate('location.hash')==h,s+' ouvre '+h)
    go('simu');ck(g.get_attribute('#nav a[href="#simu"]','aria-current')=='page','onglet Simu 3D actif');ck(g.locator('#nav a[aria-current]').count()==1,'un seul onglet actif')
    for h in ('cours','cours-bal','entrainement','examen','progres','simu'): go(h);ck(g.locator('a[href="#bug"]').count()==0,h+' : pas de bouton de signalement')
    go('accueil');g.click('[data-m],.pt >> nth=0');g.wait_for_timeout(50);ck(g.locator('#info .fiche').count()==1,'marque de la carte lisible')
    def etats(n):
        for w in (320,360,390,768,900,1080,1440):
            for m in ('light','dark'):
                g.emulate_media(color_scheme=m);g.set_viewport_size({'width':w,'height':800});d=g.evaluate("[document.documentElement.scrollWidth,...[...document.querySelectorAll('#nav a')].map(a=>a.scrollWidth-a.clientWidth)]");
                if d[0]>w or max(d[1:])>0: ck(False,f'{n} {w}px {d}')
        ck(True,n+' : largeurs 320 à 1440 contrôlées')
    etats('sans progrès')
    g.evaluate("""()=>{const d=JSON.parse(localStorage['coastline.v1']||'{}');localStorage['coastline.v1']=JSON.stringify({...d,v:1,q:{},m:{},ex:[],at:{},si:{panne:{e:3,p:90}},date:new Date(Date.now()+864e6).toISOString().slice(0,10),opt:{tps:20,voix:false},ses:null})}""");g.reload();ck('1 mission sur' in g.inner_text('.hsim'),'missions réussies affichées')
    go('cours-bal');g.click('[data-a=theme]');g.wait_for_selector('.ops');g.click('.op');g.click('#val');g.evaluate("location.hash='accueil'");g.wait_for_timeout(100);ck('J−' in g.inner_text('.chiffres') and g.locator('.chiffres > div').count()==3,'progression et compte à rebours');etats('avec progrès')
    if len(sys.argv)>1: g.emulate_media(color_scheme='light');g.set_viewport_size({'width':390,'height':844});g.screenshot(path=sys.argv[1],full_page=True)
    ck(not er,'aucune erreur JavaScript '+str(er))
print('ÉCHECS',KO);sys.exit(bool(KO))
