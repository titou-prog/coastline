# Formulaire « Rapporter un bug » : contexte, lien GitHub, texte piégé, brouillon
from playwright.sync_api import sync_playwright as P
from urllib.parse import urlparse,parse_qs
import os,sys
U='file://'+os.getcwd()+'/index.html';KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},locale='fr-FR');c.route('https://github.com/**',lambda r:r.fulfill(body='ok'));g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    lien=lambda:parse_qs(urlparse(g.get_attribute('#bugl','href')).query)
    g.goto(U);g.click('#pied a');g.wait_for_selector('#bugd');ck(g.get_attribute('#bugl','aria-disabled')=='true','envoi bloqué sans description')
    g.click('#bugl',force=True);ck(len(c.pages)==1,'aucun onglet ouvert sans description')
    g.fill('#bugd','Le bouton <img src=x onerror=alert(1)> ne répond pas @quelquun `code`\nDeuxième ligne & accents é');q=lien()
    ck(q['title'][0].startswith('[Bug] Le bouton') and '\n' not in q['title'][0],'titre : '+q['title'][0]);B=q['body'][0]
    ck('<' not in B.replace('<!--','') and '@' not in B and '`' not in B,'texte neutralisé');ck('Deuxième ligne & accents é' in B and '**Version** : 20' in B and '**Écran** : accueil' in B,'description, version et écran joints')
    ck(len(g.get_attribute('#bugl','href'))<8000,'lien de longueur raisonnable');g.click('[data-a=bugT][data-v=idee]');ck(lien()['title'][0].startswith('[Idée]'),'type pris en compte')
    g.reload();ck('Deuxième ligne' in g.input_value('#bugd'),'brouillon conservé')
    g.fill('#bugd','é&%#+ '*300);ck(len(g.get_attribute('#bugl','href'))<32000,'texte long accepté : '+str(len(g.get_attribute('#bugl','href'))));g.fill('#bugd','Problème à envoyer maintenant')
    with c.expect_page() as pg: g.click('#bugl')
    ck('github.com/titou-prog/coastline/issues/new' in pg.value.url,'onglet GitHub ouvert');g.wait_for_timeout(800);ck(g.input_value('#bugd')=='' and 'Validez-le' in g.inner_text('#bugm'),'formulaire vidé, consigne affichée');pg.value.close()
    # depuis une question
    g.evaluate("location.hash='cours-bal'");g.wait_for_timeout(80);g.click('[data-a=theme]');g.wait_for_selector('.ops');g.click('.op');g.click('#val');g.click('[data-a=bugQ]');g.wait_for_selector('#bugd');g.fill('#bugd','La réponse me semble fausse');q=lien();ck('**Question** : bal' in q['body'][0] and q['title'][0].startswith('[Contenu]'),'question identifiée')
    # depuis le simulateur
    g.evaluate("location.hash='simu-panne'");g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled",timeout=60000);g.click('#part');g.wait_for_timeout(1500);g.click('[data-a=simPause]');g.click('#sq a[href="#bug"]');g.wait_for_selector('#bugd');g.fill('#bugd','Le bateau est bloqué');ck('**Simulateur** : panne, objectif' in lien()['body'][0],'mission et position jointes')
    # erreurs JavaScript consignées
    n=len(er);g.evaluate("setTimeout(()=>{throw new Error('essai volontaire')},0)");g.wait_for_timeout(100);g.reload();g.fill('#bugd','Une erreur est arrivée');ck('essai volontaire' in lien()['body'][0],'erreur technique jointe');ck(n==0,'aucune erreur JavaScript '+str(er[:n]))
    for w in (320,390,810,1080):
        g.set_viewport_size({'width':w,'height':900});ck(g.evaluate("document.documentElement.scrollWidth")<=w,f'{w}px : rien ne déborde')
    if len(sys.argv)>1: g.set_viewport_size({'width':390,'height':1500});g.evaluate("scrollTo(0,0)");g.screenshot(path=sys.argv[1])
print('ÉCHECS',KO);sys.exit(bool(KO))
