const alea=graine(1720);const ALTI=[[120,-430,95,85],[-205,-105,10,40],[90,250,24,110],[560,-500,60,260],[560,200,45,240],[-330,-760,38,170],[150,-900,70,220]];
function altitude(x,y,d){if(d<5)return -3;let h=2.7+Math.min(1.6,(d-5)*.06);const k=Math.min(1,(d-5)/45);for(const[a,b,c,r]of ALTI)h+=k*c*Math.exp(-((x-a)**2+(y-b)**2)/(r*r)*1.6);return h}
function altiIle(x,y,d){if(d<1)return -3;return Math.min(30,1+d*.42+Math.abs(Math.sin(x*.05)*Math.cos(y*.06))*Math.min(9,d*.25))}
const DECORS={
 marseille(c){const{T,sc,M,W,nuit,opt,mat,geo,boite,cyl,pose,relief,maisons,loinM,pierre,calc}=c;
 const c1=new T.Color(0xc9b78f),c2=new T.Color(0x6f7f4b),c3=new T.Color(0xb9ab93),c4=new T.Color(0xefe8da),c5=new T.Color(0xb9b38f);
 relief(-530,-1100,700,700,13,['nord','sud','est'],altitude,(x,y,h)=>h>34?c1.clone().lerp(c2,.4+.6*alea()):c3.clone().lerp(c2,.25*alea()));
 relief(-1720,-960,-870,-310,9,['if','ratonneau','pomegues','endoume'],altiIle,()=>c4.clone().lerp(c5,alea()*.55));
 loinM([[-350,-3000,1100,230],[600,-2800,1500,300],[1700,-1900,1300,240],[2500,-400,1500,280],[2500,1100,1500,330],[1100,2800,1900,340],[-700,3000,1500,220],[-2400,2700,1500,180]],0x8fa3ae);
 const L=[];const dc=(x,y)=>c.dc(['nord','sud','est'],x,y);
 const reserve=[[-140,40,52],[-80,-62,48],[-200,-105,52],[-160,110,34],[-150,285,36],[120,-430,44],[-262,-215,46]];const libre=(x,y)=>!reserve.some(r=>Math.hypot(x-r[0],y-r[1])<r[2]);
 for(let i=0;i<20;i++){L.push([36+i*15,79,14,15+alea()*5,12,0]);L.push([36+i*15,-79,14,14+alea()*6,12,0])}for(let j=0;j<8;j++)L.push([346,-54+j*15.5,13,16+alea()*4,14,0]);
 for(let x=-500;x<640;x+=opt.fin?19:24)for(let y=-880;y<640;y+=opt.fin?19:24){const a=x+(alea()-.5)*7,b=y+(alea()-.5)*7,d=dc(a,b);if(d<11||!libre(a,b)||(Math.abs(b)<92&&a>10&&a<360))continue;const h=altitude(a,b,d>40?60:d);if(h>52||alea()<.12)continue;L.push([a,b,11+alea()*6,(8+alea()*9)*(h>25?.75:1),10+alea()*5,(alea()-.5)*24+(alea()<.5?90:0)])}
 maisons(L,[0xf0d9b0,0xe8c39a,0xf3e4c8,0xe3b089,0xf6efe0,0xdfc9a5,0xe9d3bf],[0xb5623c,0xa85535,0xc0744c,0xb06a48],(x,y)=>{const d=dc(x,y);return Math.abs(y)<92&&x>10&&x<362?2.3:altitude(x,y,Math.max(d,9))-1.6});
 /* monuments */
 const fort=mat(nuit?0xe0b070:0xd9bd8f,nuit?{emissive:0x7a4a18,emissiveIntensity:.8}:{}),blanc=mat(0xf4f1ea,nuit?{emissive:0x6a5a40,emissiveIntensity:.6}:{}),or=mat(0xe8b72d,{emissive:nuit?0x8a6010:0x3a2800}),somb=mat(0x4a5560),toit=mat(0x6e7a80);
 const cren=(x,y,r,h,b=2)=>{const m=cyl(r,r*1.08,h,fort,20);pose(m,x,b+h/2,y);sc.add(m);for(let i=0;i<10;i++){const c=boite(r*.32,1.5,.9,fort),a=i/10*6.283;c.position.set(x+Math.sin(a)*r*.92,b+h+.6,-y+Math.cos(a)*r*.92);c.rotation.y=a;sc.add(c)}};
 const mur=(x,y,l,h,p,r=0,m=fort,b=2)=>{const w=boite(l,h,p,m);pose(w,x,b+h/2,y,r);sc.add(w);return w};
 cren(-141,37,5.5,19);mur(-118,50,13,27,13,8);mur(-127,39,26,9,7,4);mur(-108,64,30,8,30,12);mur(-95,40,50,6,5);
 mur(-110,-44,46,11,20,-5);mur(-78,-58,52,15,30,12);mur(-55,-44,40,9,16);cren(-134,-45,6,12);mur(-70,-64,20,20,12,10);
 mur(-200,-105,56,13,13,-22,blanc,11);[[-226,-116],[-174,-95]].forEach(([x,y])=>mur(x,y,13,16,26,-22,blanc,11));mur(-200,-105,58,3,9,-22,toit,24);
 {const m=mur(-160,110,27,13,27,0,somb,2);for(let i=0;i<7;i++){const b=boite(.5,13.4,27.6,toit);pose(b,-172+i*4,8.7,110,8);sc.add(b)}}
 {mur(-150,285,52,20,20,85,blanc,3);[[-150,262,9],[-150,285,12],[-150,308,8]].forEach(([x,y,r])=>{pose(cyl(r,r,10,blanc),x,27,y);const c=cyl(r,r,8,blanc);pose(c,x,27,y);const d=new T.Mesh(geo(new T.SphereGeometry(r*.98,16,8,0,6.3,0,1.57)),toit);pose(d,x,31,y);sc.add(c,d)});[-8,8].forEach(k=>mur(-150+k*1.2,256,6,34,6,0,blanc,3))}
 {const b=altitude(120,-430,99)-3;mur(120,-430,46,14,26,20,calc,b);mur(124,-430,36,14,15,20,blanc,b+12);for(let i=0;i<9;i++)mur(107,-435,9.5,4,9.5,20,i%2?mat(0xb98d70):blanc,b+12+i*4);const s=cyl(1.4,2,11,or,10);pose(s,107,b+54,-435);const t=new T.Mesh(geo(new T.SphereGeometry(1.4,10,8)),or);pose(t,107,b+60.5,-435);const d=new T.Mesh(geo(new T.SphereGeometry(6.5,14,8,0,6.3,0,1.57)),toit);pose(d,134,b+26,-425);sc.add(s,t,d)}
 {const b=12;mur(-922,-542,34,13,30,6,fort,b);cren(-938,-528,7,20,b-1);cren(-906,-530,5.5,16,b-1);cren(-908,-556,5.5,16,b-1)}
 mur(-316,64,3.2,3.4,3.2,0,blanc,1);

 return L.length},
 newyork(c){const{T,sc,W,nuit,opt,mat,geo,boite,cyl,pose,maisons,tours,loinM,dc,verdure,relief}=c;const L=[];
  loinM([[-2600,1800,1500,120],[2600,1500,1500,90]],0x93a5b0);
  const pas=opt.fin?22:27;for(let x=200;x<620;x+=pas)for(let y=410;y<1130;y+=pas){const d=dc(['manhattan'],x,y);if(d<9||(x<262&&y>675&&y<780)||Math.hypot(x-292,y-770)<26)continue;const v=Math.exp(-(((x-330)/120)**2+((y-560)/150)**2)),w=Math.exp(-(((x-380)/160)**2+((y-1060)/110)**2));L.push([x+(alea()-.5)*6,y+(alea()-.5)*6,11+alea()*7,16+(v*95+w*60)*(.45+alea()*.75)+alea()*16,11+alea()*7,0])}
  for(let i=0;i<34;i++){const x=-500-alea()*160,y=430+alea()*560;if(dc(['nj'],x,y)>10)L.push([x,y,12+alea()*8,20+alea()*60,12+alea()*8,0])}
  for(let x=560;x<1000;x+=30)for(let y=-700;y<600;y+=30)if(dc(['brooklyn'],x,y)>10&&alea()<.75)L.push([x,y,14+alea()*8,8+alea()*(y>150?30:12),14+alea()*8,0,[0xa5644a,0x9c7a62,0xc4b49a][Math.floor(alea()*3)]]);tours(L);
  const ve=mat(0x7f99ab,nuit?{emissive:0x2a3a48}:{}),gr=mat(0xb9b2a4);
  {const w=new T.Mesh(geo(new T.CylinderGeometry(11,20,168,8)),ve);pose(w,292,87,770);const a=cyl(.7,1.2,34,mat(0xd5dde2),8);pose(a,292,188,770);sc.add(w,a)}
  {[[26,60,26,30],[18,42,18,81],[11,22,11,113]].forEach(([l,h,p,y])=>{const m=boite(l,h,p,gr);pose(m,420,y,1090);sc.add(m)});const a=cyl(.5,1.6,24,gr,8);pose(a,420,136,1090);sc.add(a)}
  /* Liberté */
  {const cu=mat(0x6fae98,{emissive:nuit?0x24483c:0x0a1a14}),pi=mat(0xc9b99b),x=-362,y=-42;const et=new T.Shape();for(let i=0;i<22;i++){const a=i/22*6.2832,q=i%2?17:25;i?et.lineTo(Math.cos(a)*q,Math.sin(a)*q):et.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const e=new T.Mesh(geo(new T.ExtrudeGeometry(et,{depth:6,bevelEnabled:false})),pi);e.rotation.x=-Math.PI/2;e.position.set(x,2,-y);sc.add(e);const add=(m,dx,h,dz=0)=>{m.position.set(x+dx,h,-y+dz);sc.add(m);return m};add(cyl(6,8.5,18,pi,4),0,17).rotation.y=Math.PI/4;
   add(cyl(2.4,4.8,17,cu,14),0,34);add(cyl(1.9,2.6,6,cu,12),0,45);add(new T.Mesh(geo(new T.SphereGeometry(1.7,14,10)),cu),0,50.2);for(let i=0;i<7;i++){const p=new T.Mesh(geo(new T.ConeGeometry(.22,2.6,5)),cu),a=(i-3)*.42;add(p,Math.sin(a)*2.3,51.8+Math.cos(a)*1.2);p.rotation.z=-a}
   const b=cyl(.6,.9,12,cu,10);add(b,-3.4,52);b.rotation.z=.16;add(cyl(1.2,.6,1.6,cu,10),-4.4,58.6);add(new T.Mesh(geo(new T.SphereGeometry(1.1,10,8)),mat(0xf3c23c,{emissive:0xa06a00})),-4.4,60.3);const t=boite(2.4,4,.8,cu);add(t,3.1,43,1);t.rotation.z=-.2}
  const herbe=(x,y,r,h)=>{const m=cyl(r,r*1.04,h,verdure,24);pose(m,x,2.4+h/2,y);sc.add(m)};herbe(-364,-42,44,.6);
  const arbres=(x,y,r,n)=>{for(let i=0;i<n;i++){const a=alea()*6.3,q=Math.sqrt(alea())*r,m=new T.Mesh(geo(new T.SphereGeometry(3+alea()*2.4,8,6)),verdure);pose(m,x+Math.cos(a)*q,5.5,y+Math.sin(a)*q);sc.add(m)}};arbres(330,150,58,34);arbres(-364,-42,38,9);arbres(-372,278,26,6);
  {const br=mat(0x9d5b3f),m=boite(34,11,16,br);pose(m,-372,8,277,20);sc.add(m);[[-14,1],[14,1],[-14,-1],[14,-1]].forEach(([a,b])=>{const t=cyl(2.2,2.4,20,br,8);pose(t,-372+a,12,277+b*7-a*.36);sc.add(t)});const fw=cyl(26,28,8,mat(0xa98f73),24);pose(fw,285,6,196);sc.add(fw)}
  {const st=mat(0x8d8172),ca=mat(0x5d6468);[[505,470],[595,415]].forEach(([x,y])=>{const t=boite(6,44,14,st);pose(t,x,22,y,-31);sc.add(t)});const d=boite(230,2,9,ca);pose(d,550,20,442,31);d.rotation.y=31*Math.PI/180*-1;sc.add(d)}
  return L.length},
 jersey(c){const{T,sc,W,nuit,opt,mat,geo,boite,cyl,pose,maisons,loinM,dc,relief,pierre}=c;
  const alt=(x,y,d)=>{if(d<7)return -3;const k=Math.min(1,(d-7)/70);return 4.9+k*(26*Math.exp(-((x-150)**2+(y-150)**2)/7000)+30*Math.min(1,Math.max(0,(y-330)/260))+16*Math.max(0,Math.sin(x*.006+1)))},c2=new T.Color(0x6f9a4c),c3=new T.Color(0x90a860),c1=new T.Color(0xa99a80);
  relief(-1100,-300,1100,900,14,['ile'],alt,(x,y,h,d)=>d<24?c1:c2.clone().lerp(c3,alea()));
  const L=[];for(let x=-640;x<700;x+=opt.fin?20:25)for(let y=-240;y<560;y+=opt.fin?20:25){const a=x+(alea()-.5)*7,b=y+(alea()-.5)*7,d=dc(['ile'],a,b);if(d<14||Math.hypot(a-150,b-150)<52||(Math.abs(a)<70&&b<345)||alea()<(b>420?.62:.22))continue;L.push([a,b,10+alea()*7,6+alea()*8,9+alea()*4,(alea()-.5)*50])}
  for(let i=0;i<7;i++)L.push([-46+i*17,344,14,13+alea()*6,11,0]);maisons(L,[0xf6f2e8,0xefe4cf,0xffffff,0xe6d3bd,0xd8e0e4,0xf3d9c6],[0x565f69,0x4c555e,0x6b5a50,0x636b72],(x,y)=>alt(x,y,Math.max(9,dc(['ile'],x,y)))-1.4);
  const gn=mat(0xb39a7c,nuit?{emissive:0x5a3a1a}:{}),bl=mat(0xf2f0ea);const mur=(x,y,l,h,p,b=2,ro=0,m=gn)=>{const w=boite(l,h,p,m);pose(w,x,b+h/2,y,ro);sc.add(w)},tr=(x,y,r,h,b=2)=>{const t=cyl(r,r*1.06,h,gn,18);pose(t,x,b+h/2,y);sc.add(t);for(let i=0;i<9;i++){const q=boite(r*.35,1.2,.8,gn),a=i/9*6.283;q.position.set(x+Math.sin(a)*r*.9,b+h+.5,-y+Math.cos(a)*r*.9);q.rotation.y=a;sc.add(q)}};
  mur(-262,74,96,8,60);mur(-262,78,70,8,44,10);mur(-268,84,40,9,28,18);tr(-268,84,8,16,24);tr(-306,60,6,14);tr(-216,60,6,14);tr(-222,106,5,12);tr(-250,48,5,17);
  mur(150,150,70,12,62,24,14);{const d=new T.Mesh(geo(new T.SphereGeometry(20,20,10,0,6.3,0,1.57)),bl);pose(d,150,34,150);d.scale.y=.55;sc.add(d)}
  {const t=cyl(2.6,3.2,14,bl,12);pose(t,36,11,-6);const k=cyl(5,4,4,mat(0x33464f),12);pose(k,36,20.5,-6);const h=cyl(5.4,5.4,.7,bl,12);pose(h,36,22.8,-6);sc.add(t,k,h)}
  mur(-29,192,33,3.4,11,4,0,pierre);mur(29,192,33,3.4,11,4,0,pierre);{const y=mat(0xe0b52a);[-12.5,12.5].forEach(x=>{const p=cyl(.5,.5,7,y,8);pose(p,x,4,186);sc.add(p)})}
  loinM([[-500,1700,1400,130],[900,1700,1300,110]],0x8ea58f);return L.length},
 sydney(c){const{T,sc,W,nuit,soir,opt,mat,geo,boite,cyl,pose,maisons,tours,loinM,dc,relief,verdure}=c;
  const alt=(x,y,d)=>d<6?-3:2.8+Math.min(1,(d-6)/60)*(12+10*Math.sin(x*.012)*Math.cos(y*.01)),c1=new T.Color(0x4f7340),c2=new T.Color(0x6d8a4c),c3=new T.Color(0xb39a74);
  relief(-800,-700,900,-50,14,['sud'],alt,(x,y,h,d)=>d<16?c3:c1.clone().lerp(c2,alea()));relief(-800,110,900,700,14,['nord'],alt,(x,y,h,d)=>d<16?c3:c1.clone().lerp(c2,alea()));
  const pris=(x,y)=>Math.hypot(x-4,y+110)<62||(Math.abs(x+200)<22);const L=[],B=[];
  for(let x=-240;x<150;x+=25)for(let y=-640;y<-255;y+=25)if(dc(['sud'],x,y)>9&&alea()<.86&&!pris(x,y)){const v=Math.exp(-(((x+40)/130)**2+((y+400)/140)**2));B.push([x+(alea()-.5)*6,y+(alea()-.5)*6,12+alea()*8,20+v*74*(.5+alea()*.8),12+alea()*8,0])}
  for(let x=-420;x<-90;x+=28)for(let y=300;y<520;y+=28)if(dc(['nord'],x,y)>9&&alea()<.6&&!pris(x,y))B.push([x,y,12+alea()*7,18+alea()*44,12+alea()*7,0]);tours(B);
  for(let x=-780;x<880;x+=opt.fin?24:30)for(let y=-560;y<620;y+=opt.fin?24:30){if(y>-60&&y<115)continue;const s=y<0,d=dc([s?'sud':'nord'],x,y);if(d<13||alea()<(s&&x>90&&x<420?.8:.35)||pris(x,y)||(s&&x>-250&&x<160&&y<-240)||(!s&&x>-430&&x<-80&&y>290))continue;L.push([x+(alea()-.5)*8,y+(alea()-.5)*8,11+alea()*6,6+alea()*7,10+alea()*4,(alea()-.5)*60])}
  maisons(L,[0xefe2cc,0xd9b494,0xf5efe4,0xc88f6c,0xe8d8c0],[0xb4573a,0xa34a30,0x8a4532,0x5d646a],(x,y)=>alt(x,y,Math.max(8,dc([y<0?'sud':'nord'],x,y)))-1.4);
  {const n=opt.fin?150:80,m=new T.InstancedMesh(geo(new T.SphereGeometry(1,8,6)),mat(0x3f6a3a),n),o=new T.Object3D();for(let i=0;i<n;i++){let x,y,k=0;do{const s=alea()<.6;x=s?90+alea()*340:-700+alea()*1500;y=s?-130-alea()*120:200+alea()*160;k++}while(dc(['sud','nord'],x,y)<8&&k<30);const r=4+alea()*4;o.position.set(x,alt(x,y,12)+r*.7,-y);o.scale.set(r,r,r);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;sc.add(m)}
  /* Opéra : coques en voiles sur un socle */
  {const sg=mat(0xc9a58c),co=mat(0xf6f3ea,{side:T.DoubleSide,emissive:nuit?0x6a624e:soir?0x33291a:0x14140f}),ve=mat(0x4a3a30,{side:T.DoubleSide});const so=boite(46,5,84,sg);pose(so,4,4.5,-112,4);sc.add(so);const s2=boite(40,3,62,sg);pose(s2,4,8,-116,4);sc.add(s2);
   const voile=(x,y,l,h,w,cap)=>{const n=10,k=7,p=[],ix=[];for(const sd of[1,-1]){const b=p.length/3;for(let i=0;i<=n;i++){const u=i/n,rz=-l*.52*(1-u)+l*.5*u-l*.1*Math.sin(u*3.14),ry=h*Math.pow(Math.max(0,Math.cos(u*1.5707)),.75),bz=l*(-.02+.52*u),bx=w*Math.pow(1-u,.62);for(let j=0;j<=k;j++){const v=j/k,g=Math.sin(v*3.14159)*.24;p.push(sd*(bx*v+w*g*(1-u)),ry*(1-v)+h*g*(1-u)*.55,rz*(1-v)+bz*v)}}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=b+i*(k+1)+j,q=a+k+1;ix.push(a,q,a+1,a+1,q,q+1)}}const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,co);pose(m,x,9.2,y,cap);sc.add(m)};
   [[-8,0],[15,3]].forEach(([dx,r],i)=>{const f=i?.86:1;voile(dx-1,-88,26*f,29*f,11*f,r+4);voile(dx,-106,25*f,24*f,10.5*f,r+4);voile(dx+1,-122,21*f,17*f,9*f,r+4);voile(dx+2,-138,20*f,15*f,9*f,r+184)});voile(-22,-140,15,11,7,-10)}
  /* Harbour Bridge */
  {const ac=mat(0x59666b),gt=mat(0xc4ad8b),N=26,y0=-58,y1=118,seg=(a,b,e)=>{const A=new T.Vector3(...a),Bb=new T.Vector3(...b),m=boite(e,A.distanceTo(Bb),e,ac);m.position.copy(A).lerp(Bb,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),Bb.clone().sub(A).normalize());sc.add(m)};
   for(const x of[-208,-192]){let pa,pb;for(let i=0;i<=N;i++){const u=i/N,y=y0+(y1-y0)*u,q=4*u*(1-u),lo=7+q*36,hi=20+q*37,a=[x,lo,-y],b=[x,hi,-y];if(pa){seg(pa,a,1.5);seg(pb,b,1.3);seg(i%2?pa:pb,i%2?b:a,.6)}seg(a,b,.7);if(lo>22)seg([x,22,-y],a,.35);pa=a;pb=b}}
   const d=boite(19,1.8,520,ac);d.position.set(-200,21.6,-30);sc.add(d);for(let i=0;i<=8;i++)seg([-208,20+37*4*(i/8)*(1-i/8)+.2,-(y0+(y1-y0)*i/8)],[-192,20+37*4*(i/8)*(1-i/8)+.2,-(y0+(y1-y0)*i/8)],.7);[[-212,-64],[-188,-64],[-212,124],[-188,124]].forEach(([x,y])=>{const p=boite(9,38,11,gt);pose(p,x,19,y);sc.add(p)})}
  {const t=cyl(1.2,1.6,104,mat(0xd8d0c0),10);pose(t,20,54,-430);const k=cyl(6,3.6,9,mat(0xd9a83a,{emissive:0x3a2800}),16);pose(k,20,108,-430);const a=cyl(.3,.6,18,mat(0xd8d0c0),6);pose(a,20,121,-430);sc.add(t,k,a)}
  {const g=mat(0xc9b28d);const m=boite(26,5,14,g);pose(m,252,4.5,59);const t=cyl(5.5,6.2,10,g,20);pose(t,246,9,59);sc.add(m,t)}
  loinM([[-1900,900,1400,90],[1900,-900,1400,80]],0x7f98a0);return L.length+B.length},
 ocean(c){const{T,sc,mat,geo,cyl,boite,pose,relief}=c;const c1=new T.Color(0x5f584e),c2=new T.Color(0x3f3a35);
  relief(250,-90,390,110,4,['recif','recif2','recif3'],(x,y,d)=>d<.5?-3:1+Math.min(9,d*.34)+Math.abs(Math.sin(x*.41)*Math.cos(y*.37))*Math.min(4.5,d*.4),(x,y,h)=>h<2.4?c2:c1.clone().lerp(c2,alea()*.6));
  const b=mat(0xf4f1ea),r=mat(0xc52a2a);[[4.2,0],[3.8,1],[3.4,0],[3,1]].forEach(([q,k],i)=>{const m=cyl(q-.4,q,7,k?r:b,18);pose(m,306,11+i*7,22);sc.add(m)});const l=cyl(2.4,2.4,3.4,mat(0xffe9a8,{emissive:0xcf9a30}),14);pose(l,306,37.4,22);const h=new T.Mesh(geo(new T.ConeGeometry(3,2.6,14)),r);pose(h,306,40.4,22);const s=cyl(5.5,6.2,4,mat(0xa9a193),18);pose(s,306,7,22);sc.add(l,h,s);return 0}
};
