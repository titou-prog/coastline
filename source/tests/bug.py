# Écran « Rapporter un bug » : formulaire Tally intégré, informations jointes, hors connexion
from playwright.sync_api import sync_playwright as P
from urllib.parse import urlparse,parse_qs
import http.server,threading,functools,os,sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html';KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},locale='fr-FR',service_workers='block');c.route('https://tally.so/**',lambda r:r.fulfill(content_type='text/html',body='<p>formulaire</p>'));g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    lien=lambda:urlparse(g.get_attribute('#bugf','src'));q=lambda:{k:v[0] for k,v in parse_qs(lien().query,keep_blank_values=True).items()}
    g.goto(U);ck('tally' not in ' '.join(f.url for f in g.frames),'rien n’est chargé chez Tally hors de cet écran')
    g.click('#pied a');g.wait_for_selector('#bugf');ck(lien().path=='/embed/RWLOPd','formulaire intégré');x=q()
    ck(x['version'].startswith('20') and x['ecran']=='accueil' and '390 × 844' in x['appareil'] and x['type']=='','version, écran et appareil joints');ck(not g.is_visible('#pied'),'pied de page masqué')
    g.evaluate("location.hash='cours-bal'");g.wait_for_timeout(80);g.click('[data-a=theme]');g.wait_for_selector('.ops');g.click('.op');g.click('#val');g.click('[data-a=bugQ]');g.wait_for_selector('#bugf');x=q();ck(x['contexte'].startswith('Question bal') and x['type']=='Une question ou un cours contient une erreur' and x['ecran']=='session','question identifiée, type choisi')
    g.evaluate("location.hash='accueil'");g.wait_for_timeout(80);g.click('#pied a');g.wait_for_selector('#bugf');ck(q()['contexte']=='','contexte précédent oublié')
    g.evaluate("location.hash='simu-panne'");g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled",timeout=60000);g.click('#part');g.wait_for_timeout(1500);g.click('[data-a=simPause]');g.click('#sq a[href="#bug"]');g.wait_for_selector('#bugf');ck('Simulateur : panne, objectif' in q()['contexte'],'mission et position jointes')
    n=len(er)
    for i in range(6): g.evaluate("setTimeout(()=>{throw new Error('essai <b>\"&# '+'é'.repeat(400))},0)")
    g.wait_for_timeout(150);g.reload();g.wait_for_selector('#bugf');ck('essai <b>"&#' in q()['erreurs'],'erreur technique jointe et protégée');L=len(g.get_attribute('#bugf','src'));ck(L<8000,f'adresse de longueur acceptable ({L})');ck(n==0,'aucune erreur JavaScript '+str(er[:n]))
    for w in (320,390,810,1080):
        g.set_viewport_size({'width':w,'height':900});ck(g.evaluate("document.documentElement.scrollWidth")<=w,f'{w}px : rien ne déborde')
    c.set_offline(True);g.evaluate("location.hash='accueil'");g.wait_for_timeout(80);g.click('#pied a');g.wait_for_selector('[data-a=bugR]');ck(not g.query_selector('#bugf'),'hors connexion : message clair');c.set_offline(False);g.click('[data-a=bugR]');g.wait_for_selector('#bugf');ck(True,'réessayer fonctionne')
    g.goto('file://'+os.getcwd()+'/index.html#bug');ck('tally.so/r/RWLOPd' in g.get_attribute('#bugl','href'),'sans hébergement : lien vers le formulaire')
print('ÉCHECS',KO);sys.exit(bool(KO))
