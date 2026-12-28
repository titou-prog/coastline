"""Assemble src/ en un seul index.html, copié à la racine du dépôt. À lancer depuis source/, après `npm ci`."""
import base64,subprocess,re
subprocess.run('npx tailwindcss -i src/style.css -o out.css',shell=True,check=True,capture_output=True)
F=lambda n,w,p:"@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,base64.b64encode(open(f'node_modules/@fontsource/{p}-normal.woff2','rb').read()).decode())
css='\n'.join([F('Barlow',400,'barlow/files/barlow-latin-400'),F('Barlow',600,'barlow/files/barlow-latin-600'),F('Barlow Condensed',700,'barlow-condensed/files/barlow-condensed-latin-700')])+'\n'+open('out.css').read()
L=lambda f:open(f'src/{f}.js').read()
import os
ap='data:image/jpeg;base64,'+base64.b64encode(open('apercu.jpg','rb').read()).decode() if os.path.exists('apercu.jpg') else 'data:,'
js='\n'.join(L(f) for f in ['figures','cours','q1','q2','app']).replace('/*SYNCHRO*/',L('synchro')).replace('/*SIMU*/','\n'.join(L(f) for f in ['simu-core','simu-decors','simu-vue','simu-ui']).replace('/*MONDES*/',L('simu-mondes')).replace('/*MISSIONS2*/',L('simu-missions'))).replace('/*APERCU*/',ap).replace('/*APERCUS*/',','.join(f"{w}:'data:image/jpeg;base64,"+base64.b64encode(open(f'ap_{w}.jpg','rb').read()).decode()+"'" for w in ['ocean','marseille','newyork','jersey','sydney'] if os.path.exists(f'ap_{w}.jpg')))
three=open('three.min.js').read();assert '</script' not in three
assert '</script' not in js
h=open('src/index.html').read().replace('/*CSS*/',css).replace('/*JS*/',js).replace('/*THREE*/',three)
import datetime
v=os.environ.get('VERSION') or datetime.date.today().strftime('%Y.%m.%d')+'-'+__import__('hashlib').sha1(h.encode()).hexdigest()[:5]
h=h.replace('/*VERSION*/',v)
open('index.html','w').write(h);open('../index.html','w').write(h);print('version',v);print(len(h)//1024,'Ko')
