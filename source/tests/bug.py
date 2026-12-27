# Écran « Signaler un bug » : envoi, informations jointes, erreurs du service, brouillon (service simulé, rien n'est envoyé)
from playwright.sync_api import sync_playwright as P
import http.server,threading,functools,json,os,sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html';KO=[];recu=[];etat={'code':201}
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
def service(r):
    h={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
    if r.request.method=='OPTIONS': return r.fulfill(status=200,headers=h)
    if etat['code']==0: return r.abort()
    if etat['code']==201: recu.append((r.request.headers,json.loads(r.request.post_data)))
    r.fulfill(status=etat['code'],headers=h,body='')
LIM={'message':3000,'version':40,'ecran':80,'contexte':800,'appareil':500,'erreurs':1000}
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},locale='fr-FR',service_workers='block');c.route('https://*.supabase.co/**',service);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    msg=lambda:g.inner_text('#bugm');env=lambda:(g.click('[data-a=bugE]'),g.wait_for_timeout(250))
    g.goto(U);g.click('a.btn[href="#bug"]');g.wait_for_selector('#bugd');ck(not g.query_selector('iframe') and g.locator('footer').count()==0,'formulaire de l’appli, sans cadre extérieur')
    env();ck('type' in msg() and not recu,'type demandé');g.click('[data-a=bugT][data-v=marche]');g.fill('#bugd','court');env();ck('10 caractères' in msg() and not recu,'message trop court refusé')
    T='Le bouton <img src=x onerror=alert(1)> "ne répond pas" & é\nligne 2';g.fill('#bugd',T);g.reload();g.wait_for_selector('#bugd');ck(g.input_value('#bugd')==T and g.get_attribute('[data-v=marche]','aria-pressed')=='true','brouillon conservé')
    for code,mot in ((0,'connexion'),(429,'Trop de'),(503,'ne répond pas')):
        etat['code']=code;env();ck(mot in msg() and g.input_value('#bugd')==T and g.is_enabled('[data-a=bugE]') and g.is_visible('#bugc'),f'échec {code} : message clair, texte gardé')
    etat['code']=201;env();h,x=recu[-1];ck('Merci' in g.inner_text('#bugz'),'remerciement affiché');ck(x['message']==T and x['type']=='marche' and x['version'].startswith('20') and x['ecran']=='accueil','message, type, version transmis');ck(set(x)=={'type',*LIM} and h['apikey'].startswith('sb_publishable_'),'colonnes attendues seulement')
    g.click('#bugz a');g.wait_for_timeout(80);g.click('a.btn[href="#bug"]');g.wait_for_selector('#bugd');ck(g.input_value('#bugd')=='' and not g.query_selector('[data-a=bugT][aria-pressed=true]'),'formulaire vidé après envoi')
    g.evaluate("location.hash='cours-bal'");g.wait_for_timeout(80);g.click('[data-a=theme]');g.wait_for_selector('.ops');g.click('.op');g.click('#val');g.click('[data-a=bugQ]');g.wait_for_selector('#bugd');g.fill('#bugd','La réponse me semble fausse');n=len(recu);g.dblclick('[data-a=bugE]');g.wait_for_timeout(300);x=recu[-1][1];ck(x['contexte'].startswith('Question bal') and x['type']=='contenu' and x['ecran']=='session','question identifiée');ck(len(recu)==n+1,'double appui : un seul envoi')
    g.evaluate("location.hash='simu-panne'");g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled",timeout=60000);g.click('#part');g.wait_for_timeout(1500);g.click('[data-a=simPause]');g.click('#sq a[href="#bug"]');g.wait_for_selector('#bugd')
    k=len(er)
    for i in range(6): g.evaluate("setTimeout(()=>{throw new Error('essai <b>'+'é'.repeat(400))},0)")
    g.wait_for_timeout(150);g.click('[data-v=affichage]');g.fill('#bugd','m'*5000);env();x=recu[-1][1];ck('Simulateur : panne, objectif' in x['contexte'],'mission et position jointes');ck('essai <b>' in x['erreurs'],'erreurs techniques jointes');ck(all(len(x[a])<=l for a,l in LIM.items()),'longueurs dans les limites de la base '+str({a:len(x[a]) for a in LIM}));ck(k==0,'aucune erreur JavaScript '+str(er[:k]))
    g.evaluate("location.hash='accueil'");g.wait_for_timeout(80);g.click('a.btn[href="#bug"]');g.wait_for_selector('#bugd')
    for w in (320,390,810,1080):
        g.set_viewport_size({'width':w,'height':900});ck(g.evaluate("document.documentElement.scrollWidth")<=w,f'{w}px : rien ne déborde')
    if len(sys.argv)>1: g.set_viewport_size({'width':390,'height':1250});g.click('[data-v=marche]');g.screenshot(path=sys.argv[1])
    g.goto('file://'+os.getcwd()+'/index.html#bug');ck('github.io/coastline' in g.get_attribute('#bugl','href'),'version sans envoi : lien vers l’appli en ligne')
print('ÉCHECS',KO);sys.exit(bool(KO))
