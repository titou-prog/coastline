# Synchronisation entre appareils : lien par code, fusion datée, conflits, hors ligne, effacement (service simulé, rien n'est envoyé)
from playwright.sync_api import sync_playwright as P
import http.server,threading,functools,json,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html';KO=[];BASE={};ENVOIS=[];etat={'panne':False,'conflits':0}
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m)
    if not c: KO.append(m)
def service(r):
    h={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
    if r.request.method=='OPTIONS': return r.fulfill(status=200,headers=h)
    if etat['panne']: return r.abort()
    f=r.request.url.split('/')[-1];x=json.loads(r.request.post_data);ENVOIS.append(r.request.post_data);i=x['p_id'];o={'ok':False,'motif':'inconnu'}
    if f=='synchro_lire' and i in BASE: o={'ok':True,'rev':BASE[i][0],'donnees':BASE[i][1]}
    if f=='synchro_effacer': BASE.pop(i,None);o={'ok':True}
    if f=='synchro_ecrire':
        if x['p_rev']==0: BASE[i]=[1,x['p_donnees']];o={'ok':True,'rev':1}
        elif i in BASE:
            if etat['conflits']: etat['conflits']-=1;o={'ok':False,'motif':'conflit'}
            elif BASE[i][0]==x['p_rev']: BASE[i]=[x['p_rev']+1,x['p_donnees']];o={'ok':True}
            else: o={'ok':False,'motif':'conflit'}
    r.fulfill(status=200,headers={**h,'content-type':'application/json'},body=json.dumps(o))
J=864e5
with P() as p:
    b=p.chromium.launch();er=[]
    def appareil(d):
        c=b.new_context(viewport={'width':390,'height':844},locale='fr-FR',service_workers='block');c.route('https://*.supabase.co/**',service);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U)
        g.evaluate("d=>{const n=Date.now(),f=JSON.parse(JSON.stringify(d),(k,v)=>typeof v==='string'&&v[0]==='@'?n+(+v.slice(1)):v);localStorage['coastline.v1']=JSON.stringify({v:1,q:{},m:{},ex:[],at:{},si:{},date:'',opt:{tps:20,voix:false},ses:null,...f})}",d);g.goto(U+'#progres');g.reload();g.wait_for_selector('#synchro');return g
    D=lambda g:g.evaluate("JSON.parse(localStorage['coastline.v1'])")
    def syn(g): g.wait_for_timeout(150);g.click('[data-a=synMaintenant]');g.wait_for_function("/^Synchronisé/.test(document.querySelector('#synm').textContent)")
    # d = prochaine révision ; faux : d = date de la réponse ; juste au niveau 1 : réponse + 1 jour
    A=appareil({'q':{'bal0':{'n':3,'k':2,'b':1,'l':1,'d':'@%d'%(J-5000)},'bal1':{'n':1,'k':0,'b':0,'l':0,'d':'@-90000'}},'ex':[{'d':1000,'n':30,'s':'Série 1','f':0}],'si':{'panne':{'e':2,'p':70,'n':1}},'raz':0})
    B=appareil({'q':{'bal0':{'n':1,'k':0,'b':0,'l':0,'d':'@-60000'},'bal1':{'n':2,'k':1,'b':1,'l':1,'d':'@%d'%(J-1000)},'bal2':{'n':1,'k':0,'b':0,'l':0,'d':'@-9000'}},'ex':[{'d':2000,'n':36,'s':'Série 2','f':0}],'si':{'panne':{'e':3,'p':60,'n':2}}})
    ck(not ENVOIS,'sans code, rien ne part en ligne')
    B.fill('#sync','ABC');B.click('[data-a=synRelier]');ck('20 lettres' in B.inner_text('#synm'),'code trop court signalé')
    B.fill('#sync','A'*20);B.click('[data-a=synRelier]');B.wait_for_function("/inconnu/.test(document.querySelector('#synm').textContent)");ck(True,'code inconnu signalé')
    A.click('[data-a=synCreer]');A.wait_for_selector('#codesyn');code=A.inner_text('#codesyn');ck(bool(re.fullmatch(r'([0-9A-HJKMNP-TV-Z]{5}-){3}[0-9A-HJKMNP-TV-Z]{5}',code)),'code de 20 caractères')
    B.fill('#sync',code.lower().replace('-',' '));B.click('[data-a=synRelier]');B.wait_for_selector('#codesyn');B.wait_for_timeout(300);syn(A)
    a,c=D(A),D(B);ck(all(a[k]==c[k] for k in ('q','m','ex','at','si','date','opt')),'mêmes progrès des deux côtés')
    ck(a['q']['bal0']['l']==1 and a['q']['bal0']['n']==3 and a['q']['bal1']['l']==1 and 'bal2' in a['q'],'réponse la plus récente gardée, question par question');ck(len(a['ex'])==2 and a['si']['panne']['e']==3 and a['si']['panne']['p']==70,'examens réunis, meilleurs scores gardés')
    brut=code.replace('-','');ck(not any(brut in e or code in e or 'bal0' in e or 'Série' in e for e in ENVOIS),'ni code ni progression lisibles dans les envois')
    ck(brut not in A.input_value('#sv') if A.query_selector('#sv') else True,'code absent de la sauvegarde manuelle')
    # réglages, date, puis séance en cours
    A.fill('#dex','2027-03-02');A.dispatch_event('#dex','change');A.wait_for_timeout(50);syn(A);syn(B);ck(D(B)['date']=='2027-03-02','date d’examen transmise')
    B.evaluate("location.hash='cours-bal'");B.wait_for_timeout(80);B.click('[data-a=theme]');B.wait_for_selector('.ops');B.click('.op');B.click('#val');n=len(ENVOIS);B.wait_for_timeout(4200);ck(len(ENVOIS)>n and B.locator('.ops').count()==1,'envoi automatique après une réponse, série non interrompue')
    ck(D(B)['ses'] is not None,'série en cours gardée');syn(A);ck(D(A)['q']==D(B)['q'] and not D(A)['ses'],'réponse reçue, série laissée sur son appareil')
    # conflit et panne
    B.evaluate("location.hash='progres'");B.wait_for_selector('#synm');A.fill('#dex','2027-03-09');A.dispatch_event('#dex','change');etat['conflits']=2;A.wait_for_timeout(50);syn(A);ck(etat['conflits']==0,'écriture simultanée : nouvel essai réussi')
    etat['panne']=True;A.fill('#dex','2027-03-10');A.dispatch_event('#dex','change');A.click('[data-a=synMaintenant]');A.wait_for_function("/gardés ici/.test(document.querySelector('#synm').textContent)");ck(D(A)['date']=='2027-03-10','hors service : message clair, progrès gardés')
    etat['panne']=False;syn(A);syn(B);ck(D(B)['date']=='2027-03-10','rattrapage après la panne')
    # effacement et restauration
    sauv=json.dumps(D(B));A.click('[data-a=effacer]');ck('tous vos appareils' in A.inner_text('#conf'),'effacement : portée annoncée');A.click('[data-a=effacerOui]');A.wait_for_timeout(50);syn(A);syn(B);ck(D(B)['q']=={} and D(B)['ex']==[],'effacement transmis, pas de retour des anciens progrès')
    A.evaluate("t=>document.querySelector('#sv').value=t",sauv);A.click('[data-a=restaurer]');A.wait_for_timeout(50);syn(A);syn(B);ck(len(D(B)['q'])>=3 and len(D(B)['ex'])==2,'restauration transmise')
    # mise en page, arrêt, suppression
    for w in (320,390,810,1080):
        A.set_viewport_size({'width':w,'height':900});ck(A.evaluate("document.documentElement.scrollWidth")<=w,f'{w}px : rien ne déborde')
    if len(sys.argv)>1: A.set_viewport_size({'width':390,'height':844});A.locator('#synchro').scroll_into_view_if_needed();A.evaluate("document.querySelector('#synchro').scrollIntoView()");A.screenshot(path=sys.argv[1])
    A.click('[data-a=synStop]');A.click('[data-a=synStopOui]');ck(A.locator('#sync').count()==1 and len(D(A)['q'])>=3 and len(BASE)==1,'arrêt sur un appareil : progrès gardés, copie en ligne intacte')
    if len(sys.argv)>2: A.evaluate("document.querySelector('#synchro').scrollIntoView()");A.screenshot(path=sys.argv[2])
    A.fill('#sync',code);A.click('[data-a=synRelier]');A.wait_for_selector('#codesyn');A.click('[data-a=synEff]');A.click('[data-a=synEffOui]');A.wait_for_selector('#sync');ck(not BASE,'copie en ligne supprimée')
    B.click('[data-a=synMaintenant]');B.wait_for_selector('#sync');B.wait_for_timeout(100);ck('supprimée' in B.inner_text('#synm') and len(D(B)['q'])>=3 and not BASE,'autre appareil prévenu, progrès gardés, rien recréé')
    ck(not er,'aucune erreur JavaScript '+str(er))
    # premier lien après un ancien effacement : rien ne doit se perdre
    C=appareil({'q':{'bal5':{'n':1,'k':0,'b':0,'l':0,'d':'@-1000'}},'raz':1});E=appareil({'q':{'bal6':{'n':1,'k':0,'b':0,'l':0,'d':'@-99999'}}});C.evaluate("()=>{const d=JSON.parse(localStorage['coastline.v1']);d.raz=Date.now()-5000;localStorage['coastline.v1']=JSON.stringify(d)}");C.reload();C.click('[data-a=synCreer]');C.wait_for_selector('#codesyn')
    E.fill('#sync',C.inner_text('#codesyn'));E.click('[data-a=synRelier]');E.wait_for_selector('#codesyn');syn(C);ck(set(D(C)['q'])==set(D(E)['q'])=={'bal5','bal6'},'premier lien après un ancien effacement : progrès réunis')
print('ÉCHECS',KO);sys.exit(bool(KO))
