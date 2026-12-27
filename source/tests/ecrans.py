from playwright.sync_api import sync_playwright as P
src=open('index.html').read();a="addEventListener('hashchange',rendre);rendre();"
open('/tmp/t.html','w').write(src.replace(a,"window.T={S:()=>simu,SIM,instruments,D:()=>D};window.SIMFIXE=1;"+a))
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    er=[]
    for w,h in [(320,568),(360,640),(390,844),(768,1024),(844,390),(1080,810)]:
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:er.append(str(e)));g.goto('file:///tmp/t.html#simu-homme');g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.click('#part');g.wait_for_timeout(500)
        o=g.evaluate("()=>[...document.querySelectorAll('#sd *,.sh *,.sj')].filter(e=>e.offsetParent!==null||e.closest('svg')).map(e=>e.getBoundingClientRect()).filter(r=>r.width).every(r=>r.right<=innerWidth-3&&r.left>=0&&r.bottom<=innerHeight+1)")
        t=g.evaluate("T.S().g.S.t>0");print(w,h,'commandes dans l’écran',o,'boucle réelle',t);g.close()
    g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda e:er.append(str(e)));g.goto('file:///tmp/t.html#simu');g.wait_for_timeout(300);print('liens',g.locator('.theme').count(),'images',g.evaluate("[...document.querySelectorAll('.monde img')].map(i=>i.naturalWidth)"),'largeur',g.evaluate("document.documentElement.scrollWidth"))
    for m in g.evaluate("T.SIM.MISSIONS.map(m=>m.id)"):
        g.evaluate("m=>{location.hash='simu-'+m}",m);g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.click('#part');g.wait_for_timeout(250)
        if g.evaluate("!!T.S().err"): print('KO',m)
    g.evaluate("location.hash='accueil'");g.wait_for_timeout(100);print('16 missions ouvertes à la suite, erreurs :',er)
