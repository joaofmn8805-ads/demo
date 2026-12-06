/* humano-roupa.js — cabelo (fios e camadas), barba, roupas (moldadas ao corpo) */
(function(){
'use strict';
const HUM=window.HUM;
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();
const rnd=(()=>{let s=1;return {seed:v=>s=v,f:()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;}};})();

/* ----------------------------------------------------------- texturas de fio */
let STRAND=null,SHELL=null;
function strandTex(){if(STRAND)return STRAND;const cv=document.createElement('canvas');cv.width=128;cv.height=512;const g=cv.getContext('2d');g.clearRect(0,0,128,512);
  for(let i=0;i<220;i++){const x=Math.random()*128;const l=.55+Math.random()*.45;const v=180+Math.random()*75|0;g.strokeStyle=`rgba(${v},${v},${v},${.55+Math.random()*.45})`;g.lineWidth=.6+Math.random()*1.4;
    g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+(Math.random()-.5)*8,170,x+(Math.random()-.5)*10,340,x+(Math.random()-.5)*14,512*l);g.stroke();}
  STRAND=new THREE.CanvasTexture(cv);STRAND.wrapS=THREE.RepeatWrapping;STRAND.anisotropy=4;return STRAND;}
function shellTex(){if(SHELL)return SHELL;const n=256;const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');const id=g.createImageData(n,n);
  for(let i=0;i<n*n;i++){const r=Math.random();const v=180+Math.random()*75;id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=v;id.data[i*4+3]=r*255;}g.putImageData(id,0,0);
  SHELL=new THREE.CanvasTexture(cv);SHELL.wrapS=SHELL.wrapT=THREE.RepeatWrapping;SHELL.magFilter=THREE.NearestFilter;SHELL.minFilter=THREE.NearestFilter;SHELL.generateMipmaps=false;return SHELL;}

/* ----------------------------------------------------------- utilidades de malha */
function triList(gk){const D=HUM._D();const G=D.G[gk];return {v:G.v,i:G.i,uv:G.uv};}
function bonesIdx(names){const D=HUM._D();return new Set(names.map(n=>D.bones.findIndex(b=>b.n===n)).filter(i=>i>=0));}
function weightIn(set,b){const D=HUM._D();let w=0;for(let j=0;j<4;j++)if(set.has(D.SI[b*4+j]))w+=D.SW[b*4+j]/255;return w;}
function boneT(person,name,P,b){// posição ao longo do osso 0..1 (cabeça->cauda)
  const D=HUM._D();const i=D.bones.findIndex(x=>x.n===name);const h=person.heads[i],t=person.tails[i];const dx=t.x-h.x,dy=t.y-h.y,dz=t.z-h.z;const l2=dx*dx+dy*dy+dz*dz;
  return ((P[b*3]-h.x)*dx+(P[b*3+1]-h.y)*dy+(P[b*3+2]-h.z)*dz)/l2;}

/* casca: copia triângulos de um grupo cuja máscara > lim, empurra pela normal, suaviza (o tecido "atravessa" vales) */
/* normais iguais nos dois lados de uma costura de UV (senão aparece um "bico" de sombra) */
function seamNormals(g){g.computeVertexNormals();const b=g.userData.base;if(!b)return;const na=g.attributes.normal,a=na.array;const acc=new Map();
  for(let j=0;j<b.length;j++){let v=acc.get(b[j]);if(!v){v=[0,0,0];acc.set(b[j],v);}v[0]+=a[j*3];v[1]+=a[j*3+1];v[2]+=a[j*3+2];}
  for(const v of acc.values()){const l=Math.hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;}
  // malha grossa: suaviza o campo de normais entre vizinhos (tira "bicos" de luz nas dobras)
  if(g.index){const ix=g.index.array,adj=new Map();for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const p=b[ix[i+e]],q=b[ix[i+(e+1)%3]];if(!adj.has(p))adj.set(p,new Set());if(!adj.has(q))adj.set(q,new Set());adj.get(p).add(q);adj.get(q).add(p);}
    for(let it=0;it<3;it++){const nw=new Map();for(const [k,v] of acc){const S=adj.get(k);const r=[v[0],v[1],v[2]];if(S)for(const q of S){const u=acc.get(q);r[0]+=u[0]*.5;r[1]+=u[1]*.5;r[2]+=u[2]*.5;}const l=Math.hypot(r[0],r[1],r[2])||1;nw.set(k,[r[0]/l,r[1]/l,r[2]/l]);}for(const [k,v] of nw)acc.set(k,v);}}
  for(let j=0;j<b.length;j++){const v=acc.get(b[j]);a[j*3]=v[0];a[j*3+1]=v[1];a[j*3+2]=v[2];}na.needsUpdate=true;}
function shell(person,gk,maskFn,off,opt={}){let g_edge=null,g_bn=null;const D=HUM._D();const G=D.G[gk];const P=person.P,N=person.N;const nv=G.v.length;
  const m=new Float32Array(nv);for(let k=0;k<nv;k++)m[k]=maskFn(G.v[k],k);
  if(opt.close){// fecha furinhos da máscara (vértice cercado de tecido vira tecido)
    const nbK=Array.from({length:nv},()=>[]);for(let t=0;t<G.i.length;t+=3){const a=G.i[t],b=G.i[t+1],c=G.i[t+2];nbK[a].push(b,c);nbK[b].push(a,c);nbK[c].push(a,b);}
    for(let it=0;it<opt.close;it++){const add=[];for(let k=0;k<nv;k++){if(m[k]>.5||!nbK[k].length)continue;let a=0;for(const q of nbK[k])a+=m[q]>.5?1:0;if(a/nbK[k].length>.74)add.push(k);}
      if(!add.length)break;for(const k of add)m[k]=1;
      const bm=new Map();for(let k=0;k<nv;k++)if(m[k]>.5)bm.set(G.v[k],1);for(let k=0;k<nv;k++)if(bm.has(G.v[k]))m[k]=1;}}
  const keep=[];for(let t=0;t<G.i.length;t+=3){const a=G.i[t],b=G.i[t+1],c=G.i[t+2];if(m[a]>.5&&m[b]>.5&&m[c]>.5)keep.push(a,b,c);}
  if(!keep.length)return null;
  const map=new Int32Array(nv).fill(-1);const verts=[];for(const k of keep)if(map[k]<0){map[k]=verts.length;verts.push(k);}
  const n=verts.length;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),si=new Uint16Array(n*4),sw=new Float32Array(n*4),rest=new Float32Array(n*3);
  const offs=new Float32Array(n);
  for(let j=0;j<n;j++){const k=verts[j],b=G.v[k];const o=typeof off==='function'?off(b,k):off;offs[j]=o;
    for(let a=0;a<3;a++){pos[j*3+a]=P[b*3+a]+N[b*3+a]*o;nor[j*3+a]=N[b*3+a];rest[j*3+a]=D.baseV[b*3+a];}
    uv[j*2]=G.uv[k*2];uv[j*2+1]=G.uv[k*2+1];for(let a=0;a<4;a++){si[j*4+a]=D.SI[b*4+a];sw[j*4+a]=D.SW[b*4+a]/255;}}
  const idx=new Uint32Array(keep.length);for(let t=0;t<keep.length;t++)idx[t]=map[keep[t]];
  // vértices com o mesmo vértice base (costura de UV) andam juntos
  const byBase=new Map();for(let j=0;j<n;j++){const b=G.v[verts[j]];if(!byBase.has(b))byBase.set(b,[]);byBase.get(b).push(j);}
  if(opt.smooth){const nb=Array.from({length:n},()=>new Set());for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b);}
    // vizinhos através das costuras
    for(const l of byBase.values())if(l.length>1){const u=new Set();for(const j of l)for(const x of nb[j])u.add(x);for(const j of l)nb[j]=u;}
    const tmp=new Float32Array(pos);const edge=new Uint8Array(n);
    {const ec=new Map();const key=(a,b)=>{const A=G.v[verts[a]],B=G.v[verts[b]];return A<B?A*65536+B:B*65536+A;};
     for(let t=0;t<idx.length;t+=3)for(const [a,b] of [[idx[t],idx[t+1]],[idx[t+1],idx[t+2]],[idx[t+2],idx[t]]]){const k=key(a,b);ec.set(k,(ec.get(k)||0)+1);}
     for(let t=0;t<idx.length;t+=3)for(const [a,b] of [[idx[t],idx[t+1]],[idx[t+1],idx[t+2]],[idx[t+2],idx[t]]])if(ec.get(key(a,b))===1){edge[a]=1;edge[b]=1;}
     for(const l of byBase.values())if(l.some(j=>edge[j]))for(const j of l)edge[j]=1;
     // furinhos internos da malha (mamilos, umbigo): não são borda de verdade, o tecido passa por cima
     {const be=new Map();const add=(a,b)=>{if(!be.has(a))be.set(a,[]);be.get(a).push(b);};
      for(let t=0;t<idx.length;t+=3)for(const [a,b] of [[idx[t],idx[t+1]],[idx[t+1],idx[t+2]],[idx[t+2],idx[t]]])if(ec.get(key(a,b))===1){const A=G.v[verts[a]],B=G.v[verts[b]];add(A,B);add(B,A);}
      const vis=new Set();for(const v0 of be.keys()){if(vis.has(v0))continue;const comp=[v0];vis.add(v0);let per=0;for(let q=0;q<comp.length;q++){const v=comp[q];for(const w of be.get(v)){per+=Math.hypot(P[v*3]-P[w*3],P[v*3+1]-P[w*3+1],P[v*3+2]-P[w*3+2])/2;if(!vis.has(w)){vis.add(w);comp.push(w);}}}
        if(per<.25)for(const v of comp)for(const j of byBase.get(v)||[])edge[j]=0;}}}
    // borda: suaviza a linha de corte (tira o serrilhado dos triângulos)
    if(opt.edgeSmooth){const BV=j=>G.v[verts[j]];const ec2=new Map();const kk=(a,b)=>a<b?a*1e6+b:b*1e6+a;
      for(let t=0;t<idx.length;t+=3)for(const [a,b] of [[idx[t],idx[t+1]],[idx[t+1],idx[t+2]],[idx[t+2],idx[t]]]){const k=kk(BV(a),BV(b));ec2.set(k,(ec2.get(k)||0)+1);}
      const bn=new Map();const add=(x,y)=>{if(!bn.has(x))bn.set(x,new Set());bn.get(x).add(y);};
      for(const [k,c] of ec2)if(c===1){const A=Math.floor(k/1e6),B=k-A*1e6;add(A,B);add(B,A);}
      {const vis=new Set();for(const v0 of [...bn.keys()]){if(vis.has(v0))continue;const comp=[v0];vis.add(v0);let per=0;for(let q=0;q<comp.length;q++){const v=comp[q];for(const w of bn.get(v)){per+=Math.hypot(P[v*3]-P[w*3],P[v*3+1]-P[w*3+1],P[v*3+2]-P[w*3+2])/2;if(!vis.has(w)){vis.add(w);comp.push(w);}}}if(per<.25)for(const v of comp)bn.delete(v);}}
      const bp=new Map();for(const v of bn.keys()){const j=byBase.get(v)[0];bp.set(v,[pos[j*3],pos[j*3+1],pos[j*3+2]]);}
      for(let it=0;it<opt.edgeSmooth;it++){const nw=new Map();for(const [v,S] of bn){const p0=bp.get(v);if(S.size!==2){nw.set(v,p0);continue;}const [x,y]=[...S];const p1=bp.get(x),p2=bp.get(y);nw.set(v,[p0[0]*.4+(p1[0]+p2[0])*.3,p0[1]*.4+(p1[1]+p2[1])*.3,p0[2]*.4+(p1[2]+p2[2])*.3]);}
        for(const [v,q] of nw){const j=byBase.get(v)[0],o=offs[j];const d=(q[0]-P[v*3])*N[v*3]+(q[1]-P[v*3+1])*N[v*3+1]+(q[2]-P[v*3+2])*N[v*3+2];if(d<o){const e=o-d;q[0]+=N[v*3]*e;q[1]+=N[v*3+1]*e;q[2]+=N[v*3+2]*e;}bp.set(v,q);}}
      for(const [v,q] of bp)for(const j of byBase.get(v)){pos[j*3]=q[0];pos[j*3+1]=q[1];pos[j*3+2]=q[2];}
      tmp.set(pos);g_edge=new Set(bn.keys());g_bn=bn;}
    for(let it=0;it<opt.smooth;it++){for(let j=0;j<n;j++){if(opt.pinEdges!==false&&edge[j])continue;let x=0,y=0,z=0,c=0;for(const q of nb[j]){x+=pos[q*3];y+=pos[q*3+1];z+=pos[q*3+2];c++;}if(!c)continue;const s=opt.smoothK||.5;tmp[j*3]=pos[j*3]*(1-s)+x/c*s;tmp[j*3+1]=pos[j*3+1]*(1-s)+y/c*s;tmp[j*3+2]=pos[j*3+2]*(1-s)+z/c*s;}
      // não pode entrar no corpo: distância mínima ao longo da normal
      for(let j=0;j<n;j++){const b=G.v[verts[j]];const dx=tmp[j*3]-P[b*3],dy=tmp[j*3+1]-P[b*3+1],dz=tmp[j*3+2]-P[b*3+2];const d=dx*N[b*3]+dy*N[b*3+1]+dz*N[b*3+2];const mn=offs[j]*(typeof opt.minK==='function'?opt.minK(b):(opt.minK??.75));if(d<mn){tmp[j*3]+=N[b*3]*(mn-d);tmp[j*3+1]+=N[b*3+1]*(mn-d);tmp[j*3+2]+=N[b*3+2]*(mn-d);}
        if(opt.maxDrift){const md=typeof opt.maxDrift==='function'?opt.maxDrift(b):opt.maxDrift;const o=offs[j];const ex=tmp[j*3]-(P[b*3]+N[b*3]*o),ey=tmp[j*3+1]-(P[b*3+1]+N[b*3+1]*o),ez=tmp[j*3+2]-(P[b*3+2]+N[b*3+2]*o);const L=Math.hypot(ex,ey,ez);if(L>md){const f=md/L;tmp[j*3]=P[b*3]+N[b*3]*o+ex*f;tmp[j*3+1]=P[b*3+1]+N[b*3+1]*o+ey*f;tmp[j*3+2]=P[b*3+2]+N[b*3+2]*o+ez*f;}}}
      pos.set(tmp);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('rest',new THREE.BufferAttribute(rest,3));g.setIndex(new THREE.BufferAttribute(idx,1));
  const base=new Int32Array(n);for(let j=0;j<n;j++)base[j]=G.v[verts[j]];g.userData.base=base;
  if(opt.smooth)seamNormals(g);
  g.userData.mask=m;g.userData.edge=g_edge;g.userData.bn=g_bn;return g;}

/* ----------------------------------------------------------- textura de tecido "assada" em UV com padrão em 3D */
const CLOTH_FS=`precision highp float;uniform vec3 c1,c2,c3;uniform float kind,mode;varying vec3 P;varying vec2 vUv;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);vec3 u=f*f*(3.-2.*f);return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*gn(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 p=P;vec3 c=c1;float h=.5;float rough=.85;
 float wr=fbm(p*vec3(9.,26.,9.))*.5+fbm(p*60.)*.25; // rugas e dobras
 if(kind<.5){ // malha de algodão
   c*=1.+fbm(p*90.)*.06;h=.5+fbm(p*400.)*.08+wr*.5;
 }else if(kind<1.5){ // jeans
   float tw=fbm(p*vec3(300.,60.,300.))*.5+.5;c=mix(c*.86,c*1.1,tw*.35+fbm(p*vec3(40.,6.,40.))*.4);
   float fade=smoothstep(.1,.6,fbm(p*vec3(6.,3.,6.)+2.)+.2);c=mix(c,c*1.35+vec3(.04),fade*.35);h=tw*.4+wr*.6;rough=.92;
 }else if(kind<2.5){ // flanela xadrez
   float a=step(.5,fract(p.x*28.+p.z*28.)),b=step(.5,fract(p.y*28.));vec3 base=mix(c1,c2,a*.5+b*.5);base=mix(base,c3,step(.92,fract(p.x*56.+p.z*56.))*.6+step(.92,fract(p.y*56.))*.6);
   c=base*(1.+fbm(p*200.)*.1);h=.5+wr*.6;
 }else if(kind<3.5){ // moletom felpudo
   c*=1.+fbm(p*300.)*.12;h=.5+fbm(p*300.)*.3+wr*.7;rough=.95;
 }else if(kind<4.5){ // tênis: lona clara, solado de borracha
   c=mix(c1,c2,step(p.y,-.8)) ;float st=step(.8,fract(p.z*300.));c*=1.-st*.05;h=.5+fbm(p*200.)*.2;rough=.7;
   c=mix(c,c3,smoothstep(.0,.01,(-.755-p.y))*0.+step(.24,abs(p.x))*0.);
 }else if(kind<5.5){ // couro (botas)
   c*=1.+fbm(p*120.)*.18;h=.5+fbm(p*400.)*.25+wr*.3;rough=.45;
 }else if(kind<6.5){ // vestido estampado (flores pequenas)
   vec3 q=p*70.;vec3 f=fract(q)-.5;float d=length(f.xy+f.z*.5);float fl=smoothstep(.22,.18,d)*step(.0,gn(floor(q)*3.1));c=mix(c1,c2,fl);h=.5+wr*.5;
 }else{ // listrado
   c=mix(c1,c2,step(.5,fract(p.y*40.)));h=.5+wr*.5;}
 c*=.88+wr*.24;
 if(mode<.5)gl_FragColor=vec4(c,1.);else gl_FragColor=vec4(h,rough,0.,1.);}`;
const CLOTH_VS=`attribute vec3 rest;varying vec3 P;varying vec2 vUv;void main(){P=rest;vUv=uv;gl_Position=vec4(uv*2.-1.,0.,1.);}`;
function bakeCloth(geo,kind,cols,size){const R=HUM.renderer;size=size||1024;
  const rt=[0,1].map(()=>new THREE.WebGLRenderTarget(size,size,{depthBuffer:false,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true}));
  const u={c1:{value:lin(cols[0])},c2:{value:lin(cols[1]||cols[0])},c3:{value:lin(cols[2]||'#ffffff')},kind:{value:kind},mode:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:CLOTH_VS,fragmentShader:CLOTH_FS,side:THREE.DoubleSide,depthTest:false,depthWrite:false});
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;const sc=new THREE.Scene();sc.add(m);const cam=new THREE.OrthographicCamera(-1,1,1,-1,-1,1);
  const prev=R.getRenderTarget(),pc=R.getClearColor(new THREE.Color()),pa=R.getClearAlpha(),tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;
  // fundo = cor média (as bordas de UV não ficam pretas)
  for(let i=0;i<2;i++){u.mode.value=i;R.setRenderTarget(rt[i]);R.setClearColor(i?new THREE.Color(.5,.85,0):lin(cols[0]),1);R.clear();R.render(sc,cam);}
  R.setRenderTarget(prev);R.setClearColor(pc,pa);R.toneMapping=tm;mat.dispose();return {c:rt[0].texture,d:rt[1].texture,rts:rt};}
const KIND={camiseta:0,regata:0,manga:0,camisa:2,moletom:3,vestido:6,listrada:7,calca:1,jeans:1,bermuda:1,shorts:0,saia:0,moletomcalca:3,tenis:4,bota:5,sapato:5};

/* ----------------------------------------------------------- cabelo */
function scalpMask(b){const D=HUM._D();const V=D.baseV;const x=V[b*3],y=V[b*3+1],z=V[b*3+2],ax=Math.abs(x);
  if(ax>.072&&y<.772&&z>-.04&&z<.06)return 0;
  if(z>.075)return y>.797?1:0;if(z>0)return y>.768-(ax>.062?.012:0)?1:0;return y>.668+Math.max(0,ax-.045)*1.6?1:0;}
HUM.scalpMask=scalpMask;
function scalpSamples(person,count,filter){const sg=person.scalpGeo;const P=sg.attributes.position.array,N=sg.attributes.normal.array,I=sg.index.array;const tris=[];let tot=0;
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];const A=new THREE.Vector3().fromArray(P,a*3),B=new THREE.Vector3().fromArray(P,b*3),C=new THREE.Vector3().fromArray(P,c*3);
    const ar=B.clone().sub(A).cross(C.clone().sub(A)).length()/2;tris.push([A,B,C,a,b,c,tot]);tot+=ar;}
  const out=[];let guard=0;while(out.length<count&&guard++<count*8){const r=rnd.f()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(tris[m][6]<=r)lo=m;else hi=m-1;}const [A,B,C,a,b,c]=tris[lo];
    let u=rnd.f(),v=rnd.f();if(u+v>1){u=1-u;v=1-v;}const p=A.clone().multiplyScalar(1-u-v).add(B.clone().multiplyScalar(u)).add(C.clone().multiplyScalar(v));
    const n=new THREE.Vector3(N[a*3]+N[b*3]+N[c*3],N[a*3+1]+N[b*3+1]+N[c*3+1],N[a*3+2]+N[b*3+2]+N[c*3+2]).normalize();
    if(filter&&!filter(p,n))continue;out.push({p,n});}
  return out;}
function headFrame(person){const D=HUM._D();const hi=D.bones.findIndex(b=>b.n==='Head');const H=person.heads[hi],T=person.tails[hi];
  // elipsoide do crânio para colisão dos fios
  const c=H.clone().lerp(T,.42);const P=person.scalpGeo.attributes.position.array;let rx=0,ry=0,rz=0;
  for(let k=0;k<P.length;k+=3){rx=Math.max(rx,Math.abs(P[k]-c.x));ry=Math.max(ry,P[k+1]-c.y);rz=Math.max(rz,Math.abs(P[k+2]-c.z));}
  return {H,c,r:new THREE.Vector3(rx*1.04,ry*1.04,rz*1.04),top:c.y+ry};}
function pushOut(p,f,m){const d=p.clone().sub(f.c);const q=new THREE.Vector3(d.x/f.r.x,d.y/f.r.y,d.z/f.r.z);const l=q.length();if(l<m){q.multiplyScalar(m/l);p.set(f.c.x+q.x*f.r.x,f.c.y+q.y*f.r.y,f.c.z+q.z*f.r.z);}}
// fio como fita (card) com N segmentos
function strandGeo(paths,width,headPos){const pos=[],uv=[],nor=[],idx=[];let vi=0;
  for(const pt of paths){const S=pt.pts.length;const w=pt.w||width;
    for(let i=0;i<S;i++){const p=pt.pts[i];const t=pt.pts[Math.min(S-1,i+1)].clone().sub(pt.pts[Math.max(0,i-1)]).normalize();
      let side=new THREE.Vector3().crossVectors(t,pt.n).normalize();if(side.lengthSq()<.1)side.set(1,0,0);const ww=w*(1-.6*(i/(S-1))**2);
      const nn=new THREE.Vector3().crossVectors(side,t).normalize();
      for(const s of [-1,1]){pos.push(p.x+side.x*ww*s*.5-headPos.x,p.y+side.y*ww*s*.5-headPos.y,p.z+side.z*ww*s*.5-headPos.z);uv.push(pt.u+(s>0?.12:0),i/(S-1));nor.push(nn.x,nn.y,nn.z);}
      if(i<S-1){idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2);}vi+=2;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;}
function hairMat(c,extra={}){return new THREE.MeshStandardMaterial(Object.assign({color:lin(c.hairC),map:strandTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:.48,metalness:0},extra));}
function growStrand(root,n,f,o){// o: {len, seg, target(p)->Vector3 ponto de atração, fallY, curl, hug}
  const pts=[root.clone()];let p=root.clone();const step=o.len/o.seg;let dir=n.clone();
  for(let i=1;i<=o.seg;i++){
    // direção tangente ao crânio, puxada para o alvo (penteado)
    const toT=o.target(p).sub(p);const rad=p.clone().sub(f.c);rad.set(rad.x/(f.r.x*f.r.x),rad.y/(f.r.y*f.r.y),rad.z/(f.r.z*f.r.z)).normalize();
    const onHead=p.y>f.c.y-f.r.y*o.fallY;
    let d=toT.sub(rad.clone().multiplyScalar(toT.dot(rad)));if(d.lengthSq()<1e-8)d.set(0,-1,0);d.normalize();
    if(!onHead)d.lerp(new THREE.Vector3(0,-1,0),.65).normalize();
    if(i===1)d.add(n.clone().multiplyScalar(o.lift||.25)).normalize();
    dir.lerp(d,.6).normalize();
    if(o.curl){const a=i*1.4+o.ph;dir.add(new THREE.Vector3(Math.cos(a),Math.sin(a)*.5,Math.sin(a+1)).multiplyScalar(o.curl)).normalize();}
    p=p.clone().add(dir.clone().multiplyScalar(step));pushOut(p,f,o.hug+(o.grow||0)*(i/o.seg));pts.push(p);}
  return pts;}
function buildHair(person,c){const style=c.hair;const out=[];if(!style||style==='careca'||style==='raspado'||style==='nenhum')return out;
  person.scalpGeo=shell(person,'body',b=>scalpMask(b),.0015,{smooth:2});
  const f=headFrame(person);const H=f.H;rnd.seed(7);const mat=hairMat(c);
  const cap=shellHair(person,c,f);if(cap)out.push(cap);
  const paths=[];
  // raízes: fora do rosto (linha do cabelo)
  const hairline=()=>true;
  const add=(cnt,fn,filter)=>{for(const s of scalpSamples(person,cnt,filter||hairline)){const r=fn(s);if(r)paths.push(r);}};
  const back=new THREE.Vector3(f.c.x,f.c.y-f.r.y*.9,f.c.z-f.r.z*1.6);
  const sideT=(p)=>{const sd=Math.sign(p.x-f.c.x)||1;return new THREE.Vector3(f.c.x+sd*f.r.x*1.5,f.c.y-f.r.y*1.4,f.c.z-f.r.z*.35);};
  if(style==='curto'||style==='topete'){
    // curto: fios deitados, penteados para trás e para os lados, cobrindo bem o couro
    const sideB=p=>{const sd=Math.sign(p.x-f.c.x)||1;return new THREE.Vector3(f.c.x+sd*f.r.x*1.3,f.c.y-f.r.y*.9,f.c.z-f.r.z*.6);};
    add(5600,s=>{const top=style==='topete'&&s.n.z>.2&&s.n.y>.2;const L=top?.07:.042;const side=Math.abs(s.n.x)>.55;
      return {pts:growStrand(s.p,s.n,f,{len:L*(.8+rnd.f()*.4),seg:6,target:p=>top?new THREE.Vector3(f.c.x,f.c.y+f.r.y*1.6,f.c.z-f.r.z*.4):(side?sideB(p):back.clone()),fallY:.5,hug:1.006,grow:.012,lift:top?.9:.04}),n:s.n,u:rnd.f(),w:.011};});
  }else if(style==='longo'||style==='medio'||style==='franja'){
    const L=style==='longo'?.46:.24;
    add(5200,s=>{const fr=style==='franja'&&s.n.z>.0&&s.n.y>.15&&Math.abs(s.p.x-f.c.x)<f.r.x*.6;
      const tgt=fr?(p=>new THREE.Vector3(p.x,f.c.y-f.r.y*.2,f.c.z+f.r.z*2.)):(p=>sideT(p).lerp(back,.35));
      return {pts:growStrand(s.p,s.n,f,{len:(fr?.12:L)*(.85+rnd.f()*.3),seg:fr?5:14,target:tgt,fallY:.15,hug:1.01,grow:.06,lift:.15}),n:s.n,u:rnd.f()};});
  }else if(style==='cacheado'||style==='crespo'){
    const L=style==='crespo'?.1:.24;
    add(style==='crespo'?6000:4200,s=>({pts:growStrand(s.p,s.n,f,{len:L*(.8+rnd.f()*.4),seg:12,target:p=>style==='crespo'?p.clone().add(p.clone().sub(f.c)):sideT(p).lerp(back,.4),fallY:style==='crespo'?2:.1,hug:1.02,grow:style==='crespo'?.25:.12,curl:.8,ph:rnd.f()*6,lift:.5}),n:s.n,u:rnd.f(),w:.013}));
  }else if(style==='coque'||style==='rabo'){
    const g=new THREE.Vector3(f.c.x,style==='coque'?f.c.y+f.r.y*.55:f.c.y+f.r.y*.05,f.c.z-f.r.z*1.02);
    add(3400,s=>{const pts=[s.p.clone()];const S=9;for(let i=1;i<=S;i++){const t=i/S;const p=s.p.clone().lerp(g,t);pushOut(p,f,1.01);pts.push(p);}return {pts,n:s.n,u:rnd.f()};});
    if(style==='coque'){for(let i=0;i<1100;i++){const a=rnd.f()*6.28,b=.3+rnd.f()*2.5;const r=.04;const pts=[];for(let j=0;j<8;j++){const aa=a+j*.55;pts.push(new THREE.Vector3(g.x+Math.cos(aa)*Math.sin(b)*r,g.y+Math.cos(b)*r*.75,g.z-.03+Math.sin(aa)*Math.sin(b)*r*.8));}paths.push({pts,n:new THREE.Vector3(0,0,-1),u:rnd.f()});}}
    else{for(let i=0;i<1300;i++){const pts=[];const o=new THREE.Vector3((rnd.f()-.5)*.028,(rnd.f()-.5)*.02,(rnd.f()-.5)*.028);const L=.3+rnd.f()*.08;for(let j=0;j<10;j++){const t=j/9;pts.push(new THREE.Vector3(g.x+o.x*(1+t*.5),g.y-.005-t*L+o.y,g.z-.02-Math.sin(t*1.5)*.045+o.z*(1+t*.5)));}paths.push({pts,n:new THREE.Vector3(0,0,-1),u:rnd.f()});}}
  }else if(style==='black'){
    add(7000,s=>{const dir=s.p.clone().sub(f.c).normalize();const L=.075+rnd.f()*.02;const pts=[];for(let i=0;i<6;i++){const t=i/5;const q=s.p.clone().add(dir.clone().multiplyScalar(L*t));q.x+=Math.sin(t*9+s.p.y*300)*.006;q.z+=Math.cos(t*9+s.p.x*300)*.006;pts.push(q);}return {pts,n:dir,u:rnd.f(),w:.016};});
  }else if(style==='trancas'){
    add(700,s=>({pts:growStrand(s.p,s.n,f,{len:.38,seg:16,target:p=>sideT(p).lerp(back,.6),fallY:.1,hug:1.03,grow:.03,curl:.18,ph:rnd.f()*6}),n:s.n,u:rnd.f(),w:.009}));
  }
  if(paths.length){const g=strandGeo(paths,.011,H);const m=new THREE.Mesh(g,mat);m.castShadow=true;m.name='hair';out.push(m);}
  return out;}
function shellHair(person,c,f){const g=person.scalpGeo.clone();g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.translate(-f.H.x,-f.H.y,-f.H.z);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:lin(c.hairC).multiplyScalar(.75),roughness:.75,map:shellTex()}));m.name='haircap';return m;}

/* ----------------------------------------------------------- barba em camadas */
function buildBeard(person,c){const t={curta:[4,.0016],cheia:[8,.0042],bigode:[5,.002],cavanhaque:[6,.003]}[c.beard];if(!t)return [];
  const D=HUM._D();const V=D.baseV;const inBeard=b=>{const x=V[b*3],y=V[b*3+1],z=V[b*3+2],ax=Math.abs(x);
    if(c.beard==='bigode')return y>.662&&y<.684&&ax<.03&&z>.13?1:0;
    if(c.beard==='cavanhaque')return ((y>.662&&y<.684&&ax<.03&&z>.13)||(y>.605&&y<.655&&ax<.028&&z>.1))?1:0;
    const jaw=y>.6&&y<.672&&z>.035&&ax<.085;const side=y>.66&&y<.716&&ax>.058&&ax<.084&&z>.03;const lip=y>.645&&y<.68&&ax<.03&&z>.145;
    const nk=c.beard==='cheia'&&y>.578&&y<.615&&z>-.01&&ax<.055;return (jaw||side||nk)&&!lip?1:(y>.662&&y<.684&&ax<.03&&z>.13?1:0);};
  const out=[];const [L,th]=t;const mat=new THREE.MeshStandardMaterial({color:lin(c.hairC),map:shellTex(),alphaTest:.5,roughness:.6,skinning:true});
  for(let i=1;i<=L;i++){const g=shell(person,'body',b=>inBeard(b),th*i/L+.0003);if(!g)break;const uv=g.attributes.uv;for(let k=0;k<uv.count;k++){uv.setXY(k,uv.getX(k)*90,uv.getY(k)*90);}
    const m=new THREE.SkinnedMesh(g,mat.clone());m.material.alphaTest=.3+.6*(i/L);m.name='beard';out.push(m);}
  return out;}

/* ----------------------------------------------------------- gola e barras: um cordão de malha costurado na borda (esconde o serrilhado do corte) */
function ribFromEdges(g,rad,outK){const D=HUM._D();const bn=g.userData.bn;if(!bn)return null;const base=g.userData.base,pa=g.attributes.position,na=g.attributes.normal;
  const r0=new Map();for(let j=0;j<base.length;j++)if(!r0.has(base[j]))r0.set(base[j],j);
  const seen=new Set(),loops=[];for(const v0 of bn.keys()){if(seen.has(v0))continue;const L=[v0];seen.add(v0);let prev=-1,cur=v0;
    for(let k=0;k<5000;k++){const nb=[...(bn.get(cur)||[])].filter(x=>x!==prev);const nx=nb.find(x=>!seen.has(x));if(nx==null)break;L.push(nx);seen.add(nx);prev=cur;cur=nx;}
    if(L.length>=8){let per=0;for(let i=1;i<L.length;i++){const a=r0.get(L[i]),b=r0.get(L[i-1]);per+=Math.hypot(pa.getX(a)-pa.getX(b),pa.getY(a)-pa.getY(b),pa.getZ(a)-pa.getZ(b));}if(per>.25)loops.push(L);}}
  const P=[],SI=[],SW=[],BS=[],I=[];const SEG=6;
  for(const L of loops){const n=L.length,closed=bn.get(L[n-1])&&bn.get(L[n-1]).has(L[0]);const at=i=>{const j=r0.get(L[(i+n)%n]);return new THREE.Vector3(pa.getX(j),pa.getY(j),pa.getZ(j));};
    const nm=i=>{const j=r0.get(L[(i+n)%n]);return new THREE.Vector3(na.getX(j),na.getY(j),na.getZ(j)).normalize();};
    // posições suavizadas ao longo da borda (tira o zigue-zague)
    let pts=L.map((_,i)=>at(i));for(let it=0;it<6;it++)pts=pts.map((p,i)=>{if(!closed&&(i===0||i===n-1))return p;const a=pts[(i-1+n)%n],b=pts[(i+1)%n];return p.clone().multiplyScalar(.5).addScaledVector(a,.25).addScaledVector(b,.25);});
    const v0=P.length/3;
    for(let i=0;i<n;i++){const p=pts[i],N=nm(i);const T=pts[(i+1)%n].clone().sub(pts[(i-1+n)%n]).normalize();const B=new THREE.Vector3().crossVectors(T,N).normalize();const N2=new THREE.Vector3().crossVectors(B,T).normalize();
      const b=L[i];const c=p.clone().addScaledVector(N2,rad*outK);
      for(let k=0;k<SEG;k++){const a=k/SEG*Math.PI*2;const q=c.clone().addScaledVector(N2,Math.cos(a)*rad*.8).addScaledVector(B,Math.sin(a)*rad*1.25);P.push(q.x,q.y,q.z);
        for(let w=0;w<4;w++){SI.push(D.SI[b*4+w]);SW.push(D.SW[b*4+w]/255);}BS.push(b);}}
    const segs=closed?n:n-1;for(let i=0;i<segs;i++){const a=v0+i*SEG,b2=v0+((i+1)%n)*SEG;for(let k=0;k<SEG;k++){const k2=(k+1)%SEG;I.push(a+k,b2+k,a+k2,a+k2,b2+k,b2+k2);}}}
  if(!P.length)return null;const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G2.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));G2.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
  G2.setIndex(I);G2.computeVertexNormals();G2.userData.base=new Int32Array(BS);return G2;}

/* ----------------------------------------------------------- roupas */
function colsFor(k,c){return k==='top'?[c.topC,c.topC2||'#1d2a3a',c.topC3||'#d8d0c0']:k==='bottom'?[c.botC]:k==='skirt'?(c.top==='vestido'?[c.topC,c.topC2||'#f2e6c8']:[c.botC]):[c.shoeC,'#2a2622','#dcd6c8'];}
function buildClothes(person,c){const D=HUM._D();const P=person.P,V=D.baseV;const out=[];const hidden=new Float32Array(D.nv);// quanto cada vértice base está coberto
  const B=n=>bonesIdx(n);
  const torsoB=B(['Spine','Spine1','Spine2','LeftShoulder','RightShoulder']);const neckB=B(['Neck','Head']);const hipsB=B(['Hips']);
  const armB=B(['LeftArm','RightArm']);const foreB=B(['LeftForeArm','RightForeArm']);const handB=B(['LeftHand','RightHand']);
  const ulegB=B(['LeftUpLeg','RightUpLeg']);const fingB=B(HUM._D().bones.map(b=>b.n).filter(n=>/Hand(Index|Middle|Ring|Pinky|Thumb)/.test(n)));const legB=B(['LeftLeg','RightLeg']);const footB=B(['LeftFoot','RightFoot','LeftToeBase','RightToeBase']);
  const tArm=(b)=>V[b*3]>0?boneT(person,'LeftArm',P,b):boneT(person,'RightArm',P,b);
  const tFore=(b)=>V[b*3]>0?boneT(person,'LeftForeArm',P,b):boneT(person,'RightForeArm',P,b);
  const tLeg=(b)=>V[b*3]>0?boneT(person,'LeftLeg',P,b):boneT(person,'RightLeg',P,b);
  const tUp=(b)=>V[b*3]>0?boneT(person,'LeftUpLeg',P,b):boneT(person,'RightUpLeg',P,b);
  const neckY=.548; // linha da gola (malha base)
  const parts=[];
  // ---- parte de cima
  if(c.top&&c.top!=='nenhum'){const sleeve={regata:-1,camiseta:.42,listrada:.42,camisa:2,moletom:2,manga:2,vestido:.3}[c.top]??.42;
    const lowY=c.top==='vestido'?-0.02:(c.top==='moletom'?-0.02:0.0);
    const scoop={regata:.03,vestido:.025,camiseta:.012,listrada:.012}[c.top]||.004;
    const mask=b=>{const y=V[b*3+1],z=V[b*3+2],x=V[b*3];const cut=neckY+(z<0?.018:0)-Math.max(0,z)/.09*scoop*Math.max(0,1-Math.abs(x)/.06);{const ax=Math.max(0,Math.abs(x)-.03);if(y>cut+ax*ax*6+ax*.25)return 0;}if(weightIn(neckB,b)>.3)return 0;
      if(weightIn(handB,b)>.3||weightIn(fingB,b)>.1)return 0;
      const hem=c.top==='vestido'?-.02:c.top==='moletom'?-.02:.0;if(y<hem)return 0;
      const wt=weightIn(torsoB,b)+weightIn(hipsB,b)+weightIn(neckB,b)+weightIn(ulegB,b);
      let w=wt;const wa=weightIn(armB,b),wf=weightIn(foreB,b);
      if(c.top==='regata'){if(wa>.35)return 0;if(Math.abs(V[b*3])>.13&&y>.38)return 0;}
      else{if(wa>0&&tArm(b)<sleeve)w+=wa;if(sleeve>1){w+=wa+wf*(tFore(b)<.96?1:0);}}
      return w>.5?1:0;};
    const off=c.top==='moletom'?.012:c.top==='camisa'?.009:.0075;
    const g=shell(person,'body',mask,b=>off+(V[b*3+1]<.1?.006:V[b*3+1]<.18?.003:0),{smooth:c.top==='moletom'?34:28,smoothK:.65,minK:b=>V[b*3+1]>neckY-.035?.6:(V[b*3+1]<neckY-.06&&V[b*3+1]>neckY-.36&&V[b*3+2]>-.06?-3:.05),maxDrift:b=>V[b*3+1]>neckY-.08?.004:.02,edgeSmooth:90,close:8});
    if(g){// alisa o peito: o tecido não marca mamilos nem costelas
      const pa=g.attributes.position,ix=g.index.array,bs=g.userData.base,n=pa.count;const sel=new Uint8Array(n);for(let j=0;j<n;j++){const b=bs[j];const y=V[b*3+1];if(y<neckY-.07&&y>neckY-.42&&V[b*3+2]>-.06)sel[j]=1;}
      const pos=pa.array,nb=Array.from({length:n},()=>new Set());for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){nb[ix[i+e]].add(ix[i+(e+1)%3]);nb[ix[i+(e+1)%3]].add(ix[i+e]);}
      const byB=new Map();for(let j=0;j<n;j++){if(!byB.has(bs[j]))byB.set(bs[j],[]);byB.get(bs[j]).push(j);}for(const l of byB.values())if(l.length>1){const u=new Set();for(const j of l)for(const x of nb[j])u.add(x);for(const j of l)nb[j]=u;}
      for(let it=0;it<30;it++){const t2=new Float32Array(pos);for(let j=0;j<n;j++){if(!sel[j])continue;let x=0,y=0,z=0;for(const q of nb[j]){x+=pos[q*3];y+=pos[q*3+1];z+=pos[q*3+2];}const c=nb[j].size;if(!c)continue;t2[j*3]=pos[j*3]*.4+x/c*.6;t2[j*3+1]=pos[j*3+1]*.4+y/c*.6;t2[j*3+2]=pos[j*3+2]*.4+z/c*.6;}
        for(const l of byB.values()){const j0=l[0];for(const j of l){t2[j*3]=t2[j0*3];t2[j*3+1]=t2[j0*3+1];t2[j*3+2]=t2[j0*3+2];}}pos.set(t2);}
      // garante que o tecido fica por fora da pele
      for(let j=0;j<n;j++){if(!sel[j])continue;const b=bs[j],N=person.N;const d=(pos[j*3]-P[b*3])*N[b*3]+(pos[j*3+1]-P[b*3+1])*N[b*3+1]+(pos[j*3+2]-P[b*3+2])*N[b*3+2];const mn=-.02;if(d<mn){pos[j*3]+=N[b*3]*(mn-d);pos[j*3+1]+=N[b*3+1]*(mn-d);pos[j*3+2]+=N[b*3+2]*(mn-d);}}
      // pesos dos ossos também suavizados no peito (senão o mamilo se mexe diferente na pose e marca o tecido)
      {const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;let W=Array.from({length:n},(_,j)=>{const m=new Map();for(let w=0;w<4;w++)if(sw[j*4+w]>0)m.set(si[j*4+w],(m.get(si[j*4+w])||0)+sw[j*4+w]);return m;});
        for(let it=0;it<12;it++){W=W.map((m,j)=>{if(!sel[j])return m;const r=new Map();for(const [k,v] of m)r.set(k,v*.4);const c=nb[j].size;for(const q of nb[j])for(const [k,v] of W[q])r.set(k,(r.get(k)||0)+v*.6/c);return r;});}
        for(let j=0;j<n;j++){if(!sel[j])continue;const a=[...W[j]].sort((x,y)=>y[1]-x[1]).slice(0,4);const t=a.reduce((s,x)=>s+x[1],0)||1;for(let w=0;w<4;w++){si[j*4+w]=a[w]?a[w][0]:0;sw[j*4+w]=a[w]?a[w][1]/t:0;}}
        g.attributes.skinIndex.needsUpdate=true;g.attributes.skinWeight.needsUpdate=true;}
      pa.needsUpdate=true;seamNormals(g);
      parts.push(['top',g,KIND[c.top]||0,colsFor('top',c)]);}
    if(g){const rg=ribFromEdges(g,c.top==='moletom'?.007:.0045,.6);if(rg)parts.push(['rib',rg,0,colsFor('top',c)]);}
    for(let b=0;b<D.nv;b++)if(mask(b))hidden[b]=1;
    if(g&&g.userData.edge)for(const b of g.userData.edge)if(V[b*3+1]<.5)hidden[b]=0;}
  // ---- parte de baixo
  if(c.bottom&&c.bottom!=='nenhum'&&c.top!=='vestido'){const len={calca:.97,jeans:.97,moletomcalca:.95,bermuda:.25,shorts:-0.35}[c.bottom]??.97;
    if(c.bottom==='saia'){/* malha auxiliar de saia */}
    else{const mask=b=>{const y=V[b*3+1];if(y>.06)return 0;if(weightIn(armB,b)+weightIn(foreB,b)+weightIn(handB,b)>.3)return 0;const wh=weightIn(hipsB,b)+weightIn(torsoB,b)*(y<.075?1:0);let w=wh;const wu=weightIn(ulegB,b),wl=weightIn(legB,b);
        if(len<0){w+=wu*(tUp(b)<.25?1:0);}else{w+=wu;if(len>.3)w+=wl*(tLeg(b)<len?1:0);else w=wh+wu*(tUp(b)<len+.75?1:0);}if(weightIn(footB,b)>.4)return 0;return w>.5?1:0;};
      const g=shell(person,'body',mask,c.bottom==='moletomcalca'?.008:.005,{smooth:8});if(g)parts.push(['bottom',g,KIND[c.bottom]??1,colsFor('bottom',c)]);
      for(let b=0;b<D.nv;b++)if(mask(b)&&!hidden[b])hidden[b]=1;}}
  // ---- saia / vestido: malha auxiliar de saia
  if(c.bottom==='saia'||c.top==='vestido'){const g=shell(person,'skirt',()=>1,.012,{smooth:3});if(g)parts.push(['skirt',g,c.top==='vestido'?6:0,colsFor('skirt',c)]);}
  // ---- sapatos
  if(c.shoes&&c.shoes!=='descalco'){const boot=c.shoes==='bota';const mask=b=>{const wf=weightIn(footB,b);const wl=weightIn(legB,b);if(boot&&wl>0&&tLeg(b)>.62)return 1;return wf>.45?1:0;};
    const g=shell(person,'body',mask,boot?.006:.007,{smooth:4});if(g){parts.push(['shoes',g,KIND[c.shoes]??4,colsFor('shoes',c)]);}
    for(let b=0;b<D.nv;b++)if(mask(b))hidden[b]=1;}
  for(const [k,g,kind,cols] of parts){if(k==='rib'){const col=lin(cols[0]).multiplyScalar(.78);const mat=new THREE.MeshStandardMaterial({color:col,roughness:.95,skinning:true});const m=new THREE.SkinnedMesh(g,mat);m.name='roupa-rib';m.userData.part='rib';out.push(m);continue;}
    const T=bakeCloth(g,kind,cols,innerWidth<800?512:1024);
    const mat=new THREE.MeshStandardMaterial({map:T.c,bumpMap:T.d,bumpScale:.003,roughnessMap:T.d,roughness:1,skinning:true,side:THREE.DoubleSide});
    if(k==='shoes'){mat.onBeforeCompile=sh=>{}; }
    const m=new THREE.SkinnedMesh(g,mat);m.name='roupa-'+k;m.userData.rts=T.rts;m.userData.part=k;m.userData.kind=kind;m.userData.cols=cols.join();out.push(m);}
  person.hidden=hidden;return out;}

/* ----------------------------------------------------------- vestir */
// troca só as cores (sem refazer malhas)
HUM.recolorClothes=function(person,c){for(const m of person.extras||[]){const k=m.userData.part;if(!k)continue;if(k==='rib'){m.material.color.copy(lin(c.topC)).multiplyScalar(.78);continue;}const cols=colsFor(k,c);if(cols.join()===m.userData.cols)continue;
    const T=bakeCloth(m.geometry,m.userData.kind,cols,innerWidth<800?512:1024);(m.userData.rts||[]).forEach(r=>r.dispose());m.material.map=T.c;m.material.bumpMap=T.d;m.material.roughnessMap=T.d;m.material.needsUpdate=true;m.userData.rts=T.rts;m.userData.cols=cols.join();}};
HUM.recolorHair=function(person,c){const col=lin(c.hairC);for(const m of person.extras||[])if(m.name==='hair'||m.name==='haircap'||m.name==='beard'||(m.parent===person.LB.Head&&m.material&&m.material.color))m.material.color.copy(col);};
// forma nova: desloca roupas/barba pelo mesmo tanto que a pele andou; cabelo acompanha a escala
HUM.reshapeExtras=function(person,Pold,sOld){const P=person.P;for(const m of person.extras||[]){const g=m.geometry,b=g&&g.userData&&g.userData.base;
    if(m.parent===person.LB.Head){m.scale.multiplyScalar(person.scale/sOld);continue;}
    if(b){const pa=g.attributes.position;const n=b.length;let dl=new Float32Array(n*3);for(let j=0;j<n;j++){const o=b[j]*3;dl[j*3]=P[o]-Pold[o];dl[j*3+1]=P[o+1]-Pold[o+1];dl[j*3+2]=P[o+2]-Pold[o+2];}
      // a roupa acompanha a forma geral do corpo, não os detalhes pequenos (mamilos, costelas): suaviza o deslocamento
      const ix=g.index&&m.userData.part&&m.userData.part!=='rib'?g.index.array:null;
      if(ix){const E=g.userData.edge;const pin=new Uint8Array(n);if(E)for(let j=0;j<n;j++)if(E.has(b[j]))pin[j]=1;
        const sum=new Float32Array(n*3),cnt=new Float32Array(n);
        for(let it=0;it<12;it++){sum.fill(0);cnt.fill(0);for(let t=0;t<ix.length;t+=3)for(let e=0;e<3;e++){const a=ix[t+e],c=ix[t+(e+1)%3];for(let k=0;k<3;k++){sum[a*3+k]+=dl[c*3+k];sum[c*3+k]+=dl[a*3+k];}cnt[a]++;cnt[c]++;}
          const nd=new Float32Array(dl);for(let j=0;j<n;j++)if(cnt[j]&&!pin[j])for(let k=0;k<3;k++)nd[j*3+k]=dl[j*3+k]*.4+sum[j*3+k]/cnt[j]*.6;dl=nd;}}
      for(let j=0;j<n;j++)pa.setXYZ(j,pa.getX(j)+dl[j*3],pa.getY(j)+dl[j*3+1],pa.getZ(j)+dl[j*3+2]);pa.needsUpdate=true;if(m.userData.part&&m.userData.part!=='rib')seamNormals(g);else g.computeVertexNormals();}}};
HUM.dress=function(person,c){
  // limpa o que havia
  for(const o of person.extras||[]){o.parent&&o.parent.remove(o);o.geometry&&o.geometry.dispose();if(o.userData.rts)o.userData.rts.forEach(r=>r.dispose());}
  person.extras=[];const skel=person.skeleton;
  const clothes=buildClothes(person,c);
  for(const m of clothes){m.bind(skel,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;person.root.add(m);person.extras.push(m);}
  // esconde a pele coberta (menos z-fighting, menos triângulos)
  const body=person.meshes.body;const g=body.geometry;const D=HUM._D();const G=D.G.body;const hid=person.hidden;
  const idx=[];for(let t=0;t<G.i.length;t+=3){const a=G.v[G.i[t]],b=G.v[G.i[t+1]],cc=G.v[G.i[t+2]];if(hid[a]&&hid[b]&&hid[cc]&&nearAll(a,b,cc))continue;idx.push(G.i[t],G.i[t+1],G.i[t+2]);}
  function nearAll(){return true;}
  g.setIndex(idx);
  for(const m of buildBeard(person,c)){m.bind(skel,new THREE.Matrix4());m.frustumCulled=false;person.root.add(m);person.extras.push(m);}
  const head=person.LB.Head;for(const m of buildHair(person,c)){head.add(m);person.extras.push(m);}
};
})();
