# Jumelles : chaque balise, à plusieurs distances, doit tenir entière dans le cercle, flottaison comprise
from playwright.sync_api import sync_playwright as P
src=open('index.html').read();a="addEventListener('hashchange',rendre);rendre();"
s=src.replace(a,"window.T={S:()=>simu,SIM,instruments};window.SIMFIXE=1;"+a).replace("return{rendu,taille,fermer,","return{cam,BA,viser,rendu,taille,fermer,")
open('/tmp/t.html','w').write(s)
JS="""([d,off])=>{const Z=T.S(),RR=Z.vue.rd.render;Z.vue.rd.render=()=>{};const S=Z.g.S,R=[];Z.jum=true;for(const b of Z.vue.BA){if(b.m.terre)continue;const cap=(37*Z.vue.BA.indexOf(b))%360,r=cap*Math.PI/180;S.x=b.m.x-Math.sin(r)*d;S.y=b.m.y-Math.cos(r)*d;S.cap=(cap+off+360)%360;S.v=0;Z.regard=0;for(let i=0;i<14;i++){Z.t+=.13;Z.vue.rendu(.35,Z.t,{jum:true,regard:0})}
 if(off&&Z.vue.viser(0).m!==b.m)continue;const c=Z.vue.cam;c.updateMatrixWorld();const pr=h=>{const v=new THREE.Vector3(b.m.x,h+b.g.position.y,-b.m.y).project(c);return [v.x,v.y]},cv=c.aspect,bas=pr(-.1),haut=pr(b.h-.3),ray=Math.min(1,cv)*.95,q=p=>Math.hypot(p[0]*cv,p[1]);R.push([b.m.t,d,+q(bas).toFixed(2),+q(haut).toFixed(2),q(bas)<ray&&q(haut)<ray,+(haut[1]-bas[1]).toFixed(2)])}Z.vue.rd.render=RR;return R}"""
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);ko=[];n=0;tailles=[]
    for k,(w,h) in enumerate([(390,844),(844,390),(1080,810)]):
        for m in ['libre','epave','newyork','brume']:
            g=b.new_page(viewport={'width':w,'height':h});g.goto('file:///tmp/t.html#simu-'+m);g.wait_for_function("document.querySelector('#part')&&!document.querySelector('#part').disabled");g.evaluate("cancelAnimationFrame(T.S().raf)");g.click('#part')
            for d in (22,45,90,180,350):
                for off in (0,8):
                    for r in g.evaluate(JS,[d,off]):
                        n+=1;tailles.append(r[5])
                        if not r[4]: ko.append((w,m,off,r))
            g.close()
    print(n,'visées,',len(ko),'mal cadrées',ko[:6],'| hauteur mini/maxi à l’écran',min(tailles),max(tailles))
