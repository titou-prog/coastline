from playwright.sync_api import sync_playwright as P
import subprocess,time
subprocess.run('rm -rf /tmp/pages /tmp/prof;mkdir -p /tmp/pages;mkdir -p /tmp/pages/coastline;cp ../index.html ../sw.js ../manifest.webmanifest ../icone-*.png /tmp/pages/coastline/',shell=True)
srv=subprocess.Popen(['python3','-m','http.server','8124','-d','/tmp/pages'],stdout=-3,stderr=-3);time.sleep(.5);U='http://localhost:8124/coastline/'
with P() as p:
    c=p.chromium.launch_persistent_context('/tmp/prof',channel='chromium',**{k:v for k,v in p.devices['Pixel 7'].items() if k!='default_browser_type'});g=c.new_page();g.goto(U);g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(500);g.reload();g.wait_for_timeout(500)
    print('erreurs installabilité',c.new_cdp_session(g).send('Page.getInstallabilityErrors')['installabilityErrors'])
    g.evaluate("localStorage.setItem('temoin','1')")
    f='/tmp/pages/coastline/index.html';t=open(f).read();open(f,'w').write(t.replace('<body>','<body data-neuf="1">'));time.sleep(1);g.reload();g.wait_for_timeout(200)
    print('mise à jour reçue',g.evaluate("document.body.dataset.neuf==='1'"),'données gardées',g.evaluate("localStorage.temoin==='1'"))
    srv.kill();srv.wait();g.reload();g.wait_for_timeout(300);print('serveur coupé : version à jour servie',g.evaluate("document.body.dataset.neuf==='1'"),g.locator('.heros').count()==1);c.close()
