/* ===== Simulateur : vue 3D depuis la cabine ===== */
const VUE3D=(()=>{
/* houle : la même formule pour la mer (GPU) et pour les bateaux (CPU) */
const ONDES=[[.071,.034,-.82,.55],[.112,-.052,-1.05,.27],[.036,.139,-1.2,.17],[.21,.13,-1.6,.07]];
const HOULE='uniform float uT,uA;vec3 houle(vec2 p){vec3 r=vec3(0.);float f;'+ONDES.map(([a,b,w,m])=>`f=p.x*${a.toFixed(4)}+p.y*${b.toFixed(4)}+uT*(${w.toFixed(3)});r+=vec3(sin(f),cos(f)*${a.toFixed(4)},cos(f)*${b.toFixed(4)})*${m.toFixed(3)};`).join('')+'return r;}';
const CIELS={
 jour:{haut:0x2f7fc4,bas:0xcfe6f0,mer:0x0b4a66,soleil:[.45,.62,.64],lum:0xfff3dc,fl:2.5,hs:0xcfe6ff,hg:0x8c7a5c,fh:1.5,expo:1,nuages:.55},
 soir:{haut:0x3f5f94,bas:0xf5c48e,mer:0x17425a,soleil:[-.93,.17,-.3],lum:0xffc68a,fl:2.3,hs:0xb7bfe0,hg:0x6d5a4a,fh:1.15,expo:1,nuages:.7},
 brume:{haut:0xb4bdc2,bas:0xc3cacd,mer:0x3d5660,soleil:[.3,.8,.5],lum:0xe8edf0,fl:.7,hs:0xdfe6ea,hg:0x8f9698,fh:1.9,expo:1,nuages:0},
 nuit:{haut:0x050b18,bas:0x1a2a40,mer:0x04111c,soleil:[-.6,.5,-.62],lum:0x9fb6de,fl:.32,hs:0x2a3a58,hg:0x141820,fh:.55,expo:1,nuages:.25}};
function construire(cv,sim,opt){const T=THREE,M=sim.S.M,W=SIM.W,C=CIELS[M.ciel],nuit=M.ciel==='nuit';
 const rd=new T.WebGLRenderer({canvas:cv,antialias:(window.devicePixelRatio||1)<2,powerPreference:'high-performance'});
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.25,6000);const brume=M.ciel==='brume';sc.fog=new T.Fog(C.bas,brume?18:nuit?250:500,brume?135:nuit?2600:4200);
 const soleil=new T.Vector3(...C.soleil).normalize();const dl=new T.DirectionalLight(C.lum,C.fl);dl.position.copy(soleil);sc.add(dl,new T.HemisphereLight(C.hs,C.hg,C.fh));
 const poub=[];const mat=(c,o={})=>{const m=new T.MeshLambertMaterial({color:c,...o});poub.push(m);return m};const geo=g=>{poub.push(g);return g};
 const P=(x,y,h=0)=>new T.Vector3(x,h,-y);
 const pose=(m,x,h,y,ry=0)=>{m.position.set(x,h,-y);m.rotation.y=-ry*Math.PI/180;return m};
 const boite=(l,h,p,m)=>new T.Mesh(geo(new T.BoxGeometry(l,h,p)),m);const cyl=(a,b,h,m,s=16)=>new T.Mesh(geo(new T.CylinderGeometry(a,b,h,s)),m);

 /* ciel */
 const gl='uniform vec3 uH,uB,uS;uniform float uN,uNuit,uT;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}vec3 ciel(vec3 d){float e=max(d.y,0.);vec3 c=mix(uB,uH,pow(e,.52));float s=max(dot(d,uS),0.);c+=(uNuit>.5?vec3(.25,.3,.4):vec3(1.,.8,.5))*(pow(s,900.)*4.+pow(s,24.)*.22);return c;}';
 const U={uH:{value:new T.Color(C.haut)},uB:{value:new T.Color(C.bas)},uS:{value:soleil},uN:{value:C.nuages},uNuit:{value:nuit?1:0},uT:{value:0}};
 const mc=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:gl+'varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=ciel(d);if(d.y>.015){vec2 q=d.xz/(d.y+.12)*1.6+uT*.004;float n=bn(q)*.5+bn(q*2.1)*.27+bn(q*4.3)*.15+bn(q*8.7)*.08;float a=smoothstep(1.-uN,1.05,n+.12)*smoothstep(.015,.16,d.y);c=mix(c,uNuit>.5?vec3(.07,.09,.14):mix(vec3(1.),uB,.35),a*.85);if(uNuit>.5){vec2 g=vec2(atan(d.z,d.x)*95.*sqrt(1.-d.y*d.y),d.y*110.),k=floor(g);float m=h2(k);c+=step(.988,m)*(1.-a)*h2(k+3.)*smoothstep(.32,.05,length(fract(g)-.5));}}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});poub.push(mc);
 const dome=new T.Mesh(geo(new T.SphereGeometry(5000,32,20)),mc);dome.renderOrder=-1;sc.add(dome);

 /* mer : carte des fonds + houle en relief */
 const N=opt.fin?320:220,[X0,Y0,x9,y9]=W.bornes,LX=x9-X0,LY=y9-Y0,df=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X0+(i+.5)/N*LX,y=Y0+(j+.5)/N*LY,p=SIM.profondeur(x,y,sim.plus),k=(j*N+i)*4;df[k]=Math.min(255,p*10.6);df[k+1]=SIM.herbier(x,y)*255;df[k+2]=SIM.dansPort(x,y)?255:0;df[k+3]=255}
 const tf=new T.DataTexture(df,N,N,T.RGBAFormat);tf.magFilter=tf.minFilter=T.LinearFilter;tf.needsUpdate=true;poub.push(tf);
 const R=128,on=[],g2=graine(9);for(let i=0;i<26;i++){const a=Math.floor(g2()*13)-6,b=Math.floor(g2()*13)-6;if(a||b)on.push([a,b,g2()*6.28,1/Math.hypot(a,b)**1.15])}
 const ht=(i,j)=>{let s=0;for(const[a,b,f,m]of on)s+=m*Math.sin((a*i+b*j)/R*6.28318+f);return s};const H=new Float32Array(R*R);for(let j=0;j<R;j++)for(let i=0;i<R;i++)H[j*R+i]=ht(i,j);
 const dn=new Uint8Array(R*R*4);for(let j=0;j<R;j++)for(let i=0;i<R;i++){const k=(j*R+i)*4;dn[k]=128+Math.max(-127,Math.min(127,(H[j*R+(i+1)%R]-H[j*R+(i+R-1)%R])*150));dn[k+1]=128+Math.max(-127,Math.min(127,(H[((j+1)%R)*R+i]-H[((j+R-1)%R)*R+i])*150));dn[k+2]=255;dn[k+3]=255}
 const tn=new T.DataTexture(dn,R,R,T.RGBAFormat);tn.wrapS=tn.wrapT=T.RepeatWrapping;tn.magFilter=T.LinearFilter;tn.minFilter=T.LinearMipmapLinearFilter;tn.generateMipmaps=true;tn.anisotropy=4;tn.needsUpdate=true;poub.push(tn);
 const mw=new T.ShaderMaterial({uniforms:{...U,uF:{value:tf},uV:{value:tn},uM:{value:new T.Color(C.mer)},uL:{value:new T.Color(C.lum)},uFd:{value:nuit?.35:1},uFog:{value:new T.Vector3(sc.fog.near,sc.fog.far,0)},uB4:{value:new T.Vector4(X0,Y0,LX,LY)},uA:{value:W.houle},uCl:{value:W.clair}},vertexShader:HOULE+'varying vec3 vW;varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);float D=length(w.xz-cameraPosition.xz),K=uA*exp(-D*.0022);vec3 q=houle(w.xz);w.y+=q.x*K;vP=q.yz*K;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:gl+`varying vec3 vW;varying vec2 vP;uniform vec4 uB4;uniform float uCl;uniform sampler2D uF,uV;uniform vec3 uM,uL,uFog;uniform float uFd;
  void main(){vec3 v=cameraPosition-vW;float dist=length(v);v/=dist;vec2 p=vW.xz;
  vec2 uv=vec2((p.x-uB4.x)/uB4.z,(-p.y-uB4.y)/uB4.w);vec4 f=texture2D(uF,clamp(uv,0.,1.));if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)f=vec4(1.,0.,0.,1.);
  float calme=mix(1.,.42,f.b);
  vec2 n=(texture2D(uV,p*.011+uT*vec2(.006,.004)).xy-.5)*1.1+(texture2D(uV,p*.037-uT*vec2(.011,.016)).xy-.5)*.9+(texture2D(uV,p*.13+uT*vec2(.03,-.026)).xy-.5)*.6*exp(-dist*.012);
  n*=calme*mix(.36,.13,clamp(dist/900.,0.,1.));vec3 nn=normalize(vec3(n.x-vP.x,1.,n.y-vP.y));
  float prof=f.r*24.;vec3 sable=vec3(.62,.80,.66),herbe=vec3(.035,.15,.15);
  float cl=exp(-prof*.17);vec3 fond=mix(sable,herbe,smoothstep(.35,.65,f.g+n.x*.35))*mix(vec3(.35,.85,.88),vec3(1.),exp(-prof*.28));
  vec3 eau=mix(uM,fond*uFd,cl*(1.-f.b*.8));eau=mix(eau,vec3(.05,.20,.20)*uFd,f.b*.75);
  float fr=.02+.98*pow(1.-max(dot(nn,v),0.),5.);vec3 r=reflect(-v,nn);r.y=abs(r.y);vec3 c=mix(eau,ciel(normalize(r)),clamp(fr,0.,.92));
  c=mix(c,vec3(.33,.79,.76)*uFd,(1.-smoothstep(.3,.6,f.g))*smoothstep(8.5,5.,prof)*(1.-f.b)*.62*uCl*exp(-dist*.0035));
  c+=uL*pow(max(dot(normalize(r),uS),0.),220.)*(uNuit>.5?.5:1.3);
  if(prof<1.5)c=mix(c,vec3(.9)*uFd,smoothstep(1.5,.2,prof)*(.35+.3*sin(uT*1.1+p.x*.25+p.y*.2+n.x*9.)));
  c=mix(c,uB,smoothstep(uFog.x,uFog.y,dist));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`});poub.push(mw);
 const eau=new T.Mesh((()=>{const g=geo(new T.BufferGeometry()),na=84,nr=66,p=[],ix=[];for(let j=0;j<=nr;j++){const R=j?1.2*Math.pow(7000,(j-1)/(nr-1)):0;for(let i=0;i<na;i++){const a=i/na*6.28318;p.push(Math.cos(a)*R,0,Math.sin(a)*R)}}for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;ix.push(a,b,a+na,b,b+na,a+na)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g})(),mw);mw.side=T.DoubleSide;eau.frustumCulled=false;sc.add(eau);
 const hl=(x,y,t)=>{const z=-y;let h=0;for(const[a,b,w,m]of ONDES)h+=m*Math.sin(a*x+b*z+w*t);return h*W.houle};

 /* terres */
 const pierre=mat(W.id==='jersey'?0xb9a78f:0xcbb994),calc=mat(W.id==='ocean'?0x6e675c:0xe4dccb),verdure=mat(0x6f8a4e);
 for(const t of W.terres){const f=new T.Shape();t.p.forEach((q,i)=>i?f.lineTo(q[0],q[1]):f.moveTo(q[0],q[1]));const ile=/^(if|ratonneau|pomegues|endoume|recif|roc)/.test(t.id),h=ile?1.1:t.id==='digue'?4.2:t.id==='ile'?4.6:2.4;const e=new T.Mesh(geo(new T.ExtrudeGeometry(f,{depth:h+3,bevelEnabled:false})),ile?calc:pierre);e.rotation.x=-Math.PI/2;e.position.y=-3;sc.add(e)}
 function relief(x0,y0,x1,y1,p,ids,alt,coul){const nx=Math.ceil((x1-x0)/p),ny=Math.ceil((y1-y0)/p),pos=[],col=[],idx=[],hs=[];const pol=W.terres.filter(t=>ids.includes(t.id));
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i*p,y=y0+j*p;let d=-1;for(const t of pol){if(SIM.dansPoly(t.p,x,y)){let e=SIM.distPoly(t.p,x,y);if(W.id==='marseille'&&ids.includes('est')){e=SIM.distPoly(t.p,x,y);if(t.id!=='est'&&x>300&&Math.abs(y)>66)e=Math.max(e,30);if(t.id==='est'&&x<360&&Math.abs(y)>66)e=Math.max(e,30)}d=Math.max(d,e)}}const h=alt(x,y,d);hs.push(h);pos.push(x,h,-y);const c=coul(x,y,h,d);col.push(c.r,c.g,c.b)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(Math.max(hs[a],hs[b],hs[c],hs[d])<-1)continue;idx.push(a,b,d,a,d,c)}
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();sc.add(new T.Mesh(g,mat(0xffffff,{vertexColors:true})))}
 const fc=document.createElement('canvas');fc.width=fc.height=128;const fx=fc.getContext('2d');fx.fillStyle='#fff';fx.fillRect(0,0,128,128);const ec=document.createElement('canvas');ec.width=ec.height=128;const ex=ec.getContext('2d');ex.fillStyle='#000';ex.fillRect(0,0,128,128);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=8+i*32,y=7+j*32;fx.fillStyle='#4a5560';fx.fillRect(x+3,y,12,19);fx.fillStyle=['#8d9a86','#7d8f9c','#a08f78'][(i+j)%3];fx.fillRect(x-3,y,5,19);fx.fillRect(x+16,y,5,19);if(alea()<.42){ex.fillStyle=['#ffcf85','#ffe2ae','#ffb45e'][Math.floor(alea()*3)];ex.fillRect(x+3,y,12,19)}}
 const tx=new T.CanvasTexture(fc),te=new T.CanvasTexture(ec);tx.colorSpace=te.colorSpace=T.SRGBColorSpace;poub.push(tx,te);
 const mf=mat(0xffffff,{map:tx,...(nuit?{emissive:0xffffff,emissiveMap:te,emissiveIntensity:1.1}:M.ciel==='soir'?{emissive:0xffffff,emissiveMap:te,emissiveIntensity:.35}:{})});
 const o=new T.Object3D();
 const gb=geo(new T.BoxGeometry(1,1,1));gb.translate(0,.5,0);const gt=geo(new T.BufferGeometry());{const a=.54,v=[[-a,0,a],[a,0,a],[a,0,-a],[-a,0,-a],[-a,1,0],[a,1,0]],f=[[0,1,5],[0,5,4],[2,3,4],[2,4,5],[1,2,5],[3,0,4]],p=[];f.forEach(t=>t.forEach(i=>p.push(...v[i])));gt.setAttribute('position',new T.Float32BufferAttribute(p,3));gt.computeVertexNormals()}
 function maisons(L,TE,TU,alt,dcf){const mu=new T.InstancedMesh(gb,mf,L.length),to=new T.InstancedMesh(gt,mat(0xffffff),L.length);
 L.forEach(([x,y,l,h,p,r],i)=>{const b=alt(x,y);o.position.set(x,b,-y);o.rotation.y=r*Math.PI/180;o.scale.set(l,h+1,p);o.updateMatrix();mu.setMatrixAt(i,o.matrix);mu.setColorAt(i,new T.Color(TE[Math.floor(alea()*TE.length)]));o.position.y=b+h+1;o.scale.set(l,2.6,p);o.updateMatrix();to.setMatrixAt(i,o.matrix);to.setColorAt(i,new T.Color(TU[Math.floor(alea()*TU.length)]))});mu.frustumCulled=to.frustumCulled=false;sc.add(mu,to);}
 function dc(ids,x,y){let d=-1;for(const t of W.terres)if(ids.includes(t.id)&&SIM.dansPoly(t.p,x,y))d=Math.max(d,SIM.distPoly(t.p,x,y));return d}
 /* tours de bureaux : [x, y, largeur, hauteur, profondeur, rotation, couleur] */
 function tours(L){const m=new T.InstancedMesh(gb,mf,L.length);L.forEach(([x,y,l,h,p,ro,c],i)=>{o.position.set(x,1.5,-y);o.rotation.y=(ro||0)*Math.PI/180;o.scale.set(l,h,p);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c||[0xa9bccb,0x8fa4b5,0xc9c2b4,0xb7a898,0x7d94a6][i%5]))});m.frustumCulled=false;sc.add(m)}
 function loinM(L,c){const loin=mat(nuit?0x0d1524:c);L.forEach(([x,y,r,h])=>{const m=new T.Mesh(geo(new T.ConeGeometry(r,h,28,7)),loin);const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Z=a.getZ(i),u=Math.sin(X*.009+x)*Math.cos(Z*.011+y)+.5*Math.sin(X*.021-Z*.017+x),k=(a.getY(i)/h+.5);a.setY(i,h*(Math.pow(k,1.25)*.78-.5)+u*h*.13*Math.min(1,(1-k)*2.2+.25))}m.geometry.computeVertexNormals();pose(m,x,h*.42,y);sc.add(m)})}
 const nbM=DECORS[W.id]({T,sc,M,W,nuit,soir:M.ciel==='soir',opt,mat,geo,boite,cyl,pose,P,relief,maisons,tours,loinM,dc,pierre,calc,verdure,mf});

 /* bateaux au ponton */
 function coqueG(L,l,h){const v=[],n=7,S=[];for(let i=0;i<=n;i++){const t=i/n,w=l/2*(1-Math.pow(t,2.6))*(.86+.14*Math.min(1,t*4)),z=-L/2+t*L;S.push([z,Math.max(w,.02),h*(1+.35*t*t)])}
  const q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<n;i++){const[a,w,e]=S[i],[b,x,f]=S[i+1];for(const s of[1,-1]){const A=[s*w*.62,-.35,-a],B=[s*x*.55,-.35,-b],Cc=[s*x,f,-b],D=[s*w,e,-a];s>0?q(A,B,Cc,D):q(B,A,D,Cc)}q([-w,e*.92,-a],[w,e*.92,-a],[x,f*.92,-b],[-x,f*.92,-b])}
  const[a,w,e]=S[0];q([-w*.62,-.35,-a],[w*.62,-.35,-a],[w,e,-a],[-w,e,-a]);const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g}
 const DS=(c,x={})=>mat(c,{side:T.DoubleSide,...x});
 {const am=[];for(const p of W.pannes){const cx=(p[0]+p[2])/2,cy=(p[1]+p[3])/2;if(W.id==='marseille'&&p[2]-p[0]>20){const q=boite(p[2]-p[0],.7,p[3]-p[1],mat(0xb8a68a));pose(q,cx,.35,cy);sc.add(q);am.push([40,-59.5,90],[66,-59.5,90]);continue}const lo=p[2]-p[0]>p[3]-p[1],q=boite(lo?p[2]-p[0]:1.6,.7,lo?1.6:p[3]-p[1],pierre);pose(q,cx,.35,cy);sc.add(q);if(lo)for(let x=p[0]+3;x<p[2]-1;x+=3.7)am.push([x,cy-3.6,0],[x,cy+3.6,180]);else for(let y=p[1]+3;y<p[3]-1;y+=3.7){am.push([cx-3.6,y,90],[cx+3.6,y,270])}}
  const ih=new T.InstancedMesh(coqueG(6.4,2.5,1),DS(0xffffff),am.length),im=new T.InstancedMesh(geo(new T.CylinderGeometry(.06,.08,9,5)),mat(0xdfe5e8),am.length),ic=new T.InstancedMesh(geo(new T.BoxGeometry(1.6,.7,2.4)),mat(0xffffff),am.length),cc=[0xffffff,0xf4f1ea,0x23425f,0xffffff,0x8c2f2f,0xe9eef0];am.forEach(([x,y,r],i)=>{o.scale.set(1,1,1);o.rotation.y=-r*Math.PI/180;o.position.set(x,.1,-y);o.updateMatrix();ih.setMatrixAt(i,o.matrix);ih.setColorAt(i,new T.Color(cc[i%6]));const v=alea()<.6;o.position.y=v?5.3:-20;o.updateMatrix();im.setMatrixAt(i,o.matrix);o.position.y=1.3;o.updateMatrix();ic.setMatrixAt(i,o.matrix);ic.setColorAt(i,new T.Color(v?0xf2efe6:0x5b6b78))});ih.frustumCulled=im.frustumCulled=ic.frustumCulled=false;sc.add(ih,im,ic)}
 if(M.but){const [bx,by]=W.id==='marseille'?[52,-55]:W.id==='jersey'?[31,262]:[235,727];const f=cyl(.12,.12,5,mat(0x777777));pose(f,bx,2.5,by);const d=boite(3,1.8,.1,mat(0x1457a8,{emissive:0x0a2c55}));pose(d,bx,5,by,W.id==='marseille'?0:90);sc.add(f,d)}

 /* lueurs */
 const lc=document.createElement('canvas');lc.width=lc.height=64;const lx=lc.getContext('2d'),gr=lx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,'rgba(255,255,255,.95)');gr.addColorStop(.32,'rgba(255,255,255,.28)');gr.addColorStop(1,'rgba(255,255,255,0)');lx.fillStyle=gr;lx.fillRect(0,0,64,64);const tl=new T.CanvasTexture(lc);poub.push(tl);
 const LU={rouge:0xff2a2a,vert:0x22ff88,blanc:0xfff3cf,jaune:0xffc21f,bleu:0x3d8cff};const lueur=c=>{const m=new T.SpriteMaterial({map:tl,color:LU[c],blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});poub.push(m);return new T.Sprite(m)};
 const lueurs=[];if(nuit&&W.id==='marseille')for(let i=0;i<46;i++){const s=lueur('jaune');s.material.opacity=.5;const x=30+(i%23)*13;s.position.set(x,6,(i<23?-1:1)*68);s.scale.set(3,3,1);sc.add(s)}

 /* balises */
 const CO={rouge:0xd3222a,vert:0x0a8a4a,jaune:0xf7c600,noir:0x16191c,blanc:0xffffff,bleu:0x1457a8};const mk={};const mb=c=>mk[c]||(mk[c]=mat(CO[c],nuit?{}:{emissive:CO[c],emissiveIntensity:.3}));
 function balise(m){const d=MARQUES[m.t],g=new T.Group(),k=m.tour?1.75:1.25;let h;
  if(m.terre){if(m.id!=='dig'){const p=cyl(.5,.6,7,mb(d.b[0]),12);p.position.y=5.4;g.add(p);h=9.6}else{const p=cyl(1.1,1.5,8,mb('blanc'),14);p.position.y=5;const q=cyl(1.2,1.2,1.8,mb('rouge'),14);q.position.y=9.6;g.add(p,q);h=11.2}}
  else{const sph=d.corps==='sph',cy=d.corps==='cyl',co=d.corps==='cone';h=sph?1.5:cy?3:co?3.6:m.tour?6.6:4.6;
   if(m.tour){const s=cyl(3.4,4.2,1.6,pierre,14);s.position.y=.2;g.add(s)}else if(!sph&&!cy&&!co){const f=cyl(1.7,1.5,1.1,mb((d.v||d.b)[(d.v||d.b).length-1]),16);f.position.y=.3;g.add(f)}
   if(sph){const s=new T.Mesh(geo(new T.SphereGeometry(1.5,18,12)),mb('jaune'));s.position.y=.6;g.add(s)}
   else if(d.v){const n=8;for(let i=0;i<n;i++){const s=new T.Mesh(geo(new T.CylinderGeometry(.62,1.05,h,5,1,false,i/n*6.2832,6.2832/n)),mk['d'+d.v[i%2]]||(mk['d'+d.v[i%2]]=mat(CO[d.v[i%2]],{side:T.DoubleSide,emissive:CO[d.v[i%2]],emissiveIntensity:nuit?0:.3})));s.position.y=h/2;g.add(s)}}
   else{const n=d.b.length,a=cy?1.35:co?.12:m.tour?1.7:.6,b=cy?1.35:co?1.9:m.tour?2.8:1.05;d.b.forEach((c,i)=>{const t0=i/n,t1=(i+1)/n,s=cyl(a+(b-a)*t0,a+(b-a)*t1,h/n,mb(c),18);s.position.y=h*(1-(t0+t1)/2)+(m.tour?.8:0);g.add(s)})}
   if(m.tour)h+=.8;
   if(d.top){const y=h+.2,c=mb(d.tc),r=.62*(m.tour?1.5:1.1),mat1=x=>{x.position.y+=y;g.add(x)};const lt=r*(d.top.length===2&&d.top!=='o'?3.2:1.4),p=cyl(.07,.07,lt,mb('noir'),6);p.position.y=lt/2;mat1(p);const cn=(up,yy)=>{const z=new T.Mesh(geo(new T.ConeGeometry(r,r*1.7,14)),c);if(!up)z.rotation.x=Math.PI;z.position.y=yy;mat1(z)},bo=yy=>{const z=new T.Mesh(geo(new T.SphereGeometry(r*.86,14,10)),c);z.position.y=yy;mat1(z)};
    const D={uu:[1,1],dd:[0,0],ud:[1,0],du:[0,1]}[d.top];if(D){cn(D[1],r*1.5);cn(D[0],r*3.35)}else if(d.top==='oo'){bo(r*1.3);bo(r*3.1)}else if(d.top==='o')bo(r*1.8);else if(d.top==='cyl'){const z=cyl(r*.9,r*.9,r*1.9,c,14);z.position.y=r*1.8;mat1(z)}else if(d.top==='cone')cn(1,r*1.8);else{const X=new T.Group();[0,1].forEach(i=>{const z=boite(r*2.3,r*.42,r*.42,c);z.rotation.z=i*Math.PI/2;X.add(z)});if(d.top==='x')X.rotation.z=Math.PI/4;X.position.y=r*2;X.name='face';mat1(X)}h=y+r*4.6}}
  g.scale.setScalar(m.terre?1:k);g.position.set(m.x,0,-m.y);sc.add(g);
  const r=m.feu||(SIM.FEUX[m.t]?m.t:null),feux={};if(r&&!(m.t==='psph')){[...new Set(SIM.FEUX[r][1].map(z=>z[2]))].forEach(c=>{const s=lueur(c);s.position.set(0,h+.3,0);g.add(s);feux[c]=s})}
  return{m,g,h:h*(m.terre?1:k),r,feux,k:m.terre?1:k,ph:alea()*3}}
 const BA=sim.S.marques.map(balise);
 if(M.epave){const g=new T.Group(),ro=DS(0x6b4630),c=new T.Mesh(coqueG(24,7,3),ro);c.rotation.set(.5,.6,.7);c.position.y=-.4;const a=cyl(.3,.4,12,ro,8);a.rotation.z=.75;a.position.set(3,3.2,1);g.add(c,a);pose(g,M.epave[0],0,M.epave[1]-8);sc.add(g)}

 /* navires */
 function navire(n){const g=new T.Group(),B=DS(0xffffff),vi=mat(0x26343f),add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};let L=9,ht=3.4;
  if(n.t==='ferry'){L=74;g.add(new T.Mesh(coqueG(74,15,8),DS(0xffffff)));add(boite(15.1,1.1,40,mat(0x1c4f86)),0,6.6,14);add(boite(12.5,6,48,B),0,11,6);add(boite(11,3,34,B),0,15.4,6);add(boite(12.6,1.3,46,vi),0,11.6,6);add(boite(14.6,2.6,5,B),0,17,-13);add(boite(14.7,1.1,5.2,vi),0,17.3,-13);add(boite(4.4,6,6,mat(0xb03a3a)),0,20,14);ht=26}
  else if(n.t==='navette'){L=15;const h=new T.Mesh(coqueG(15,4.6,1.8),B);g.add(h);add(boite(3.8,2,9,B),0,2.7,.8);add(boite(3.9,.9,8.4,vi),0,3,.8);add(boite(4,.18,9.6,mat(0x1c6fa8)),0,3.8,.8);ht=5.4}
  else if(n.t==='ferryny'){L=70;const oj=mat(0xe8762c);g.add(new T.Mesh(coqueG(70,15,5),DS(0xe8762c)));add(boite(14,3.4,56,oj),0,6,4);add(boite(14.1,1.3,52,vi),0,6.3,4);add(boite(13,3.2,48,oj),0,9.3,4);add(boite(13.1,1.2,44,vi),0,9.6,4);[-16,24].forEach(z=>add(boite(6,2.6,4,oj),0,12.2,z));add(cyl(1.4,1.6,7,mat(0x23282c),12),0,14,4);ht=17}
  else if(n.t==='ferrysyd'){L=30;const v=mat(0x1d6b45),cr=mat(0xf0dfa8);g.add(new T.Mesh(coqueG(30,8.5,2.6),DS(0x1d6b45)));add(boite(7.8,2.6,23,cr),0,3.9,1);add(boite(7.9,1,22,vi),0,4.2,1);add(boite(7,2.4,18,cr),0,6.4,1);add(boite(7.1,.9,17,vi),0,6.7,1);[-6,8].forEach(z=>add(boite(3,2,3,v),0,8.5,z));const lz=new T.Mesh(geo(new T.PlaneGeometry(1.7,1.7)),new T.MeshBasicMaterial({color:0xff7a1a,side:T.DoubleSide}));lz.rotation.z=Math.PI/4;add(lz,0,10.9,-6);ht=11}
  else if(n.t==='snsm'){L=13;g.add(new T.Mesh(coqueG(13,4.4,2),DS(0x14407a)));add(boite(3,2.1,4.6,mat(0xf26a1b)),0,2.9,0);add(boite(3.05,.9,4.2,vi),0,3.3,-.1);add(boite(4.5,.35,9,mat(0xf26a1b)),0,1.9,1.4);add(cyl(.06,.06,3,mat(0x888888),6),0,5.3,.8);const gy=lueur('bleu');gy.scale.set(4,4,1);gy.position.set(0,5,0);gy.name='gyro';g.add(gy);ht=7}
  else if(n.t==='cargo'){L=95;g.add(new T.Mesh(coqueG(95,17,8),DS(0x8c2f2a)));[[-26,0x2f6d8c],[-13,0xc98a2b],[0,0x55742e],[13,0x8c3b3b]].forEach(([z,c],i)=>add(boite(14,6+(i%2)*2.6,11.5,mat(c)),0,10.5+(i%2)*1.3,z));add(boite(14,15,9,B),0,15,34);add(boite(15,1.8,9.2,vi),0,20.5,34);ht=26}
  else if(n.t==='voilier'){L=11;g.add(new T.Mesh(coqueG(11,3.3,1.3),B));add(boite(1.7,.6,3.6,mat(0xe9e4d6)),0,1.6,.6);add(cyl(.07,.1,14,mat(0xcfd6da),6),0,8,-1);const v=geo(new T.BufferGeometry());v.setAttribute('position',new T.Float32BufferAttribute([0,2.6,-.8,0,14.6,-.8,1.5,2.7,4.2, 0,1.6,-5.4,0,12.6,-1.1,-.9,1.9,-1.2],3));v.computeVertexNormals();g.add(new T.Mesh(v,DS(0xfdfcf6,{emissive:0x333330})));ht=15}
  else if(n.t==='peche'){L=11;g.add(new T.Mesh(coqueG(11,3.8,1.6),DS(0x2b6ca0)));add(boite(2.2,2.3,2.6,B),0,2.6,-1.6);add(boite(2.25,.8,2.65,vi),0,3.1,-1.6);add(cyl(.08,.08,5,mat(0x888888),6),0,4.4,2.4);add(new T.Mesh(geo(new T.ConeGeometry(.45,.9,10)),mb('noir')),0,6.1,2.4).rotation.x=Math.PI;add(new T.Mesh(geo(new T.ConeGeometry(.45,.9,10)),mb('noir')),0,5.2,2.4);ht=6.6}
  else{const p=n.t==='plongee';L=p?8.5:10;g.add(new T.Mesh(coqueG(L,3.2,1.5),p?DS(0xe07a2c):B));add(boite(2.3,1.2,3.6,B),0,1.9,-.2);add(boite(2.35,.7,3.2,vi),0,2.3,-.3);add(cyl(.05,.05,3.4,mat(0x888888),6),0,3.4,1.6);ht=5.2;
   if(p){const f=geo(new T.PlaneGeometry(1.1,1.3)),a=new T.Mesh(f,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide})),b=new T.Mesh(f,new T.MeshBasicMaterial({color:0x1457a8,side:T.DoubleSide}));a.position.set(.6,4.5,1.6);b.position.set(1.7,4.5,1.6);g.add(a,b)}}
  const sg=geo(new T.BufferGeometry()),w=L*.32;sg.setAttribute('position',new T.Float32BufferAttribute([-.3,.06,-L*.42,.3,.06,-L*.42,w*1.5,.06,L*1.7,-.3,.06,-L*.42,w*1.5,.06,L*1.7,-w*1.5,.06,L*1.7],3));const sm=new T.MeshBasicMaterial({color:nuit?0x31465a:0xffffff,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});poub.push(sm);const si=new T.Mesh(sg,sm);si.visible=!n.fixe;g.add(si);
  const F={};if(nuit){const f=(k,c,x,y,z)=>{const s=lueur(c);s.position.set(x,y,z);g.add(s);F[k]=s};if(n.t!=='voilier')f('mat','blanc',0,ht+.6,-.5);f('bab','rouge',-L*.13,ht*.52,-L*.12);f('tri','vert',L*.13,ht*.52,-L*.12);f('pou','blanc',0,ht*.45,L*.46)}
  sc.add(g);return{n,g,F,L}}
 const NA=new Map();

 /* urgences et signaux */
 let mob=null,flam=null,eauC=null;const ports=[];
 if(W.id==='jersey')[['vts',34,-8,17],['seuil',15,205,9]].forEach(([k,x,y,h])=>{const b=boite(1.6,5.4,.7,mat(0x11171b));pose(b,x,h,y);sc.add(b);const R=[],V=[];for(let i=0;i<3;i++)[['rouge',R],['vert',V]].forEach(([c,Z])=>{const l=lueur(c);l.position.set(x,h+1.75-i*1.75,-y+.6);l.scale.set(3.4,3.4,1);sc.add(l);const d=new T.Mesh(geo(new T.SphereGeometry(.55,12,8)),mat(c==='rouge'?0xff2a2a:0x22e070,{emissive:c==='rouge'?0xd01010:0x10b050}));d.position.set(x,h+1.75-i*1.75,-y+.5);sc.add(d);Z.push(l,d)});ports.push([k,R,V])});
 function extras(S,t){for(const[k,R,V]of ports){const r=(S.feux?S.feux[k]:'R')==='R';R.forEach(z=>z.visible=r);V.forEach(z=>z.visible=!r)}
  if(S.mob){if(!mob){mob=new T.Group();const g=mat(0xff6a13,{emissive:0x7a2c00}),p=mat(0xe8b48c);const c=cyl(.34,.4,.7,g,12);c.position.y=.18;const h=new T.Mesh(geo(new T.SphereGeometry(.2,14,10)),p);h.position.y=.72;const b=cyl(.07,.07,.9,g,8);b.position.set(.42,.75,0);b.rotation.z=-.5;b.name='bras';const f=cyl(.42,.42,.24,mat(0xffd21a,{emissive:0x6a5200}),18);f.position.set(1.2,.1,.3);mob.add(c,h,b,f);mob.scale.setScalar(1.35);sc.add(mob)}mob.position.set(S.mob.x,hl(S.mob.x,S.mob.y,t)-.05,-S.mob.y);mob.getObjectByName('bras').rotation.z=-.5+.45*Math.sin(t*4);mob.visible=!S.sauve}
  const f=S.feuT!==undefined&&S.t-S.feuT<40;if(f&&!flam){flam=new T.Group();const m=cyl(.035,.035,.4,mat(0xd3222a),8),l=lueur('rouge'),w=lueur('blanc');l.name='l';l.scale.set(1.4,1.4,1);l.position.y=.3;w.scale.set(.35,.35,1);w.position.y=.3;flam.add(m,l,w);flam.position.set(1.15,2.35,-1.6);bat.add(flam)}if(flam){flam.visible=f;const q=1.3+.35*Math.sin(t*31)*Math.sin(t*17);flam.getObjectByName('l').scale.set(q,q,1)}
  if(S.eau&&!eauC){eauC=new T.Mesh(geo(new T.PlaneGeometry(2.6,4.4)),(()=>{const m=new T.MeshBasicMaterial({color:0x2f6f80,transparent:true,opacity:.72,depthWrite:false});poub.push(m);return m})());eauC.rotation.x=-Math.PI/2;bat.add(eauC)}if(eauC)eauC.position.set(0,.98+S.eau*.42,-2.6)}

 /* mon bateau */
 const bat=new T.Group();sc.add(bat);{const bl=mat(nuit?0x8c96a0:0xf7f7f3),ga=mat(0xcfd6da),no=mat(0x20272c);const s=new T.Shape();s.moveTo(-1.35,0);s.quadraticCurveTo(-1.35,3.2,0,5);s.quadraticCurveTo(1.35,3.2,1.35,0);s.closePath();const p=new T.Mesh(geo(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false})),bl);p.rotation.x=-Math.PI/2;p.position.set(0,1.02,-1.2);bat.add(p);
  const tr=boite(.62,.06,.62,mat(0x9fb3bf));tr.position.set(0,1.22,-3.3);bat.add(tr);const pts=[];for(let i=0;i<=14;i++){const t=i/14,a=t*Math.PI;pts.push([-Math.cos(a)*1.24*(1-.15*Math.sin(a)),1.75,-1.7-Math.pow(Math.sin(a),.75)*4.15])}for(let i=0;i<14;i++){const a=new T.Vector3(...pts[i]),b=new T.Vector3(...pts[i+1]),d=a.distanceTo(b),c=cyl(.022,.022,d,ga,6);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());bat.add(c);if(i%3===1){const q=cyl(.018,.018,.6,ga,6);q.position.set(pts[i][0],1.46,pts[i][2]);bat.add(q)}}
  const mo=(x0,y0,z0,x1,y1,z1,e)=>{const a=new T.Vector3(x0,y0,z0),b=new T.Vector3(x1,y1,z1),c=boite(e,a.distanceTo(b),e*1.3,no);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());bat.add(c)};
  mo(-.8,1.2,-1.35,-.6,2.72,-.8,.055);mo(.8,1.2,-1.35,.6,2.72,-.8,.055);mo(-.62,2.7,-.8,.62,2.7,-.8,.06);const ta=boite(2.3,.2,.5,no);ta.position.set(0,1.28,-1.02);bat.add(ta);const to2=boite(2.2,.08,2.6,bl);to2.position.set(0,2.82,.6);bat.add(to2)}

 let pr=Math.min(window.devicePixelRatio||1,opt.fin?1.75:1.5),ms=16,mesure=0;const taille=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;rd.setPixelRatio(pr);rd.setSize(w,h,false);cam.aspect=w/h};taille();
 /* jumelles : la balise ou le navire le plus proche de l'axe est cadré en entier, ligne de flottaison comprise */
 let pitJ=0;function viser(cap){const S=sim.S,vg=champ(),L=[];BA.forEach(b=>L.push([b.m.x,b.m.y,b.m.terre?b.h+2:b.h+1,b.m]));S.nav.forEach(n=>{if(!n.parti)L.push([n.x,n.y,{ferry:22,ferryny:18,cargo:24,voilier:16,ferrysyd:12}[n.t]||6,n])});if(S.mob)L.push([S.mob.x,S.mob.y,2,S.mob]);
  let best=null,bs=1e9;for(const[x,y,h,m]of L){const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy);if(d<6||d>900)continue;const a=SIM.angle(Math.atan2(dx,dy)*180/Math.PI-S.cap),e=Math.abs(SIM.angle(a-cap));if(e<(d<140?17:11)&&e+d*.012<bs){bs=e+d*.012;best={cap:a,d,h,m}}}
  if(!best)return{fv:Math.max(9,vg/4.2),pit:-.012};const bas=Math.atan2(-cam.position.y,best.d),haut=Math.atan2(best.h-cam.position.y,best.d),ang=(haut-bas)*180/Math.PI;return{m:best.m,cap:best.cap,fv:Math.max(5,Math.min(88,Math.max(vg/9,2*Math.atan(Math.tan(ang*Math.PI/360)*1.45/Math.min(1,cam.aspect))*180/Math.PI))),pit:(haut+bas)/2}}
 let regard=0,fov=60,tang=0,vl=0;const tmp=new T.Vector3(),doux=matchMedia('(prefers-reduced-motion:reduce)').matches?.15:1;
 const champ=()=>{const a=cam.aspect,v=2*Math.atan(Math.tan(33*Math.PI/180)/a)*180/Math.PI;return Math.max(38,Math.min(68,v))};
 function rendu(dt,t,ui){const S=sim.S;U.uT.value=t;const r=S.cap*Math.PI/180,am=(SIM.dansPort(S.x,S.y)?.3:1)*doux;tang+=((S.v-vl)/Math.max(dt,.001)*.012-tang)*Math.min(1,dt*3);vl=S.v;tang=Math.max(-.07,Math.min(.09,tang));
  const sn=Math.sin(r),cs=Math.cos(r),hm=hl(S.x,S.y,t)*doux,hA=hl(S.x+sn*3,S.y+cs*3,t),hR=hl(S.x-sn*3,S.y-cs*3,t),hD=hl(S.x+cs*1.4,S.y-sn*1.4,t),hG=hl(S.x-cs*1.4,S.y+sn*1.4,t),eauB=S.eau||0,cho=S.choc!==undefined?Math.exp(-(S.t-S.choc)*2.2)*Math.sin(S.t*38)*.05*doux:0;
  bat.position.set(S.x,(W.houle>.5?hm:am*(.1*Math.sin(t*1.1)+.06*Math.sin(t*1.9+1)))-eauB*.75,-S.y);bat.rotation.set((W.houle>.5?Math.atan2(hA-hR,6)*doux:am*(.011*Math.sin(t*1.3)+.007*Math.sin(t*2.3)))+cho-eauB*.05+tang*.6+Math.max(0,S.v-6)*.0022,-r,(W.houle>.5?-Math.atan2(hD-hG,2.8)*.8*doux:am*.014*Math.sin(t*.9+.6))+eauB*.13-S.barre*Math.min(Math.abs(S.v),14)*.0055,'YXZ');
  const c=ui.cible;let vise=ui.regard||0,fv=champ(),pit=null;if(ui.jum&&!c){const j=viser(vise);fv=j.fv;pit=j.pit;if(j.m&&!ui.doigt)vise=j.cap}if(c){const dx=c.x-S.x,dy=c.y-S.y,d=Math.hypot(dx,dy);vise=SIM.angle(Math.atan2(dx,dy)*180/Math.PI-S.cap);fv=Math.max(7,Math.min(champ(),2*Math.atan((c.t&&MARQUES[c.t]?13:26)/d)*180/Math.PI))}
  const k=1-Math.exp(-dt*(c?4:7));regard+=(vise-regard)*k;fov+=(fv-fov)*k;cam.fov=fov;tmp.set(0,2.28,.15).applyEuler(bat.rotation).add(bat.position);cam.position.copy(tmp);if(pit!==null){pitJ+=(pit-pitJ)*k}else pitJ=Math.min(0,pitJ);cam.rotation.set(pit!==null?pitJ+bat.rotation.x*.06:bat.rotation.x*(c?.12:.75)-(c?-.004:.035-(cam.aspect<1?.13:0)),bat.rotation.y-regard*Math.PI/180,bat.rotation.z*(ui.jum||c?.15:.8),'YXZ');cam.updateProjectionMatrix();dome.position.set(cam.position.x,0,cam.position.z);eau.position.set(cam.position.x,0,cam.position.z);
  bat.visible=!(fov<30);
  for(const b of BA){const d=Math.hypot(b.m.x-S.x,b.m.y-S.y);if(!b.m.terre&&!b.m.tour){b.g.position.y=W.houle>.5?hl(b.m.x,b.m.y,t):am*.14*Math.sin(t*1.2+b.ph);b.g.rotation.x=.045*Math.sin(t*1.05+b.ph)*doux;b.g.rotation.z=.045*Math.cos(t*.9+b.ph)*doux}const X=b.g.getObjectByName('face');if(X)X.rotation.y=Math.atan2(S.x-b.m.x,-(S.y-b.m.y))+(MARQUES[b.m.t].top==='x'?0:0);
   if(b.r){const[Tp,l]=SIM.FEUX[b.r],u=(t+b.ph*3)%Tp;for(const c2 in b.feux){const on=l.some(([a,du,cc])=>cc===c2&&u>=a&&u<a+du),s=b.feux[c2];s.visible=on&&(nuit||M.ciel==='soir');const z=(nuit?Math.max(3,d*.034*Math.sqrt(fov/60)):Math.max(1.4,d*.01))/b.k;s.scale.set(z,z,1)}}}
  for(const n of S.nav){let v=NA.get(n);if(!v){v=navire(n);NA.set(n,v)}v.g.visible=!n.parti;v.g.position.set(n.x,W.houle>.5?hl(n.x,n.y,t)*(n.r>15?.35:1):.05*Math.sin(t*1.1+n.r),-n.y);const gy=n.t==='snsm'&&v.g.getObjectByName('gyro');if(gy)gy.visible=(t*2.4)%1<.5;v.g.rotation.set(0,-n.cap*Math.PI/180,.02*Math.sin(t+n.r)*doux+(n.t==='voilier'?.1:0),'YXZ');if(nuit&&!n.parti){const g=SIM.angle(Math.atan2(S.x-n.x,S.y-n.y)*180/Math.PI-n.cap),a=Math.abs(g),d=Math.hypot(S.x-n.x,S.y-n.y),z=Math.max(1.9,d*.024*Math.sqrt(fov/60));if(v.F.mat)v.F.mat.visible=a<112.5;v.F.bab.visible=g<1&&a<112.5;v.F.tri.visible=g>-1&&a<112.5;v.F.pou.visible=a>=112.5;for(const q in v.F)v.F[q].scale.set(z,z,1)}}
  extras(S,t);rd.render(sc,cam);ms+=(dt*1000-ms)*.04;if(++mesure>70&&ms>30&&pr>.75&&!opt.fixe){pr=Math.max(.75,pr*.8);mesure=0;taille()}}
 function fermer(){poub.forEach(p=>p.dispose&&p.dispose());rd.dispose();if(rd.forceContextLoss)rd.forceContextLoss()}
 return{rendu,taille,fermer,allume:m=>{const b=BA.find(b=>b.m===m);return b&&Object.values(b.feux).some(s=>s.visible)},ips:()=>1000/ms,maisons:nbM,rd}}
return{construire}})();
