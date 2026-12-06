/* humano.js — corpo humano realista e customizável (malha base MakeHuman, CC0)
   HUM.load() -> Promise ; HUM.create(char) -> pessoa {root, LB, mesh, update(char)} */
(function(){
'use strict';
const HUM=window.HUM={ready:false};
let D=null,BIN=null;
function arr(spec){const [o,n,t]=spec;const C={float32:Float32Array,uint16:Uint16Array,uint32:Uint32Array,int16:Int16Array,uint8:Uint8Array}[t];return new C(BIN,o,n);}
// dados binários guardados como texto base64 (o servidor só serve tipos conhecidos)
HUM.b64=function(txt){const L='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';const T=new Uint8Array(256).fill(255);for(let i=0;i<64;i++)T[L.charCodeAt(i)]=i;
  let n=0;for(let i=0;i<txt.length;i++)if(T[txt[i]]!==255)n++;const out=new Uint8Array(Math.floor(n*3/4));let acc=0,bits=0,o=0;
  for(let i=0;i<txt.length;i++){const v=T[txt[i]];if(v===255)continue;acc=(acc<<6)|v;bits+=6;if(bits>=8){bits-=8;out[o++]=(acc>>bits)&255;}}return out.buffer.slice(0,o);};
HUM.load=async function(onProgress){
  if(HUM.ready)return;
  const j=await (await fetch((HUM.path||'')+'humano.json')).json();
  const r=await fetch((HUM.path||'')+'humano-bin.txt');const total=+r.headers.get('content-length')||7301928;
  const rd=r.body&&r.body.getReader?r.body.getReader():null;let buf;
  if(rd){const parts=[];let got=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress&&onProgress(Math.min(1,got/total));}
    buf=new Uint8Array(got);let o=0;for(const p of parts){buf.set(p,o);o+=p.length;}}
  else buf=new Uint8Array(await r.arrayBuffer());
  buf=HUM.b64(buf);
  BIN=buf;D=j;
  D.baseV=arr(D.base);D.T={};for(const k in D.targets){D.T[k]={i:arr(D.targets[k].i),d:arr(D.targets[k].d)};}
  D.E={};for(const k in D.expr)D.E[k]={i:arr(D.expr[k].i),d:arr(D.expr[k].d)};
  D.G={};for(const k in D.groups){const g=D.groups[k];D.G[k]={v:arr(g.v),uv:arr(g.uv),i:arr(g.i)};}
  D.SI=arr(D.skinI);D.SW=arr(D.skinW);
  const e=D.eyes;D.EY={ref:arr(e.ref),w:arr(e.w),d:arr(e.d),uv:arr(e.uv),i:arr(e.i),scale:e.scale};
  HUM.ready=true;if(HUM.loadTextures)await HUM.loadTextures();};

/* ------------------------------------------------------------ parâmetros */
// sliders: chave -> rótulo, grupo (para a UI)
HUM.SLIDERS=[
 ['Cabeça',[['head-fat','Rosto cheio'],['head-scale-horiz','Largura da cabeça'],['head-scale-vert','Altura da cabeça'],['head-age','Marcas do rosto'],['head-oval','Formato oval',1],['head-round','Formato redondo',1],['head-square','Formato quadrado',1],['head-triangular','Formato triangular',1],['head-invertedtriangular','Formato coração',1],['head-diamond','Formato diamante',1],['forehead-scale-vert','Altura da testa'],['forehead-trans','Testa para frente'],['forehead-temple','Têmporas']]],
 ['Olhos',[['eye-scale','Tamanho dos olhos'],['eye-trans-horiz','Distância entre os olhos'],['eye-trans-vert','Altura dos olhos'],['eye-angle','Inclinação'],['eye-height2','Abertura'],['eye-height1','Pálpebra superior'],['eye-fold','Dobra da pálpebra'],['eye-epicanthus','Canto interno'],['eye-bag','Olheira (volume)'],['eye-push','Profundidade']]],
 ['Sobrancelhas',[['eyebrows-trans-vert','Altura'],['eyebrows-angle','Ângulo'],['eyebrows-trans-depth','Projeção']]],
 ['Nariz',[['nose-scale-vert','Comprimento'],['nose-scale-horiz','Largura'],['nose-scale-depth','Projeção'],['nose-trans-vert','Altura'],['nose-nostrils-width','Narinas'],['nose-point-width','Ponta (largura)'],['nose-point','Ponta (para cima)'],['nose-hump','Calombo'],['nose-curve','Curva'],['nose-width1','Ponte'],['nose-flaring','Abertura das narinas'],['nose-volume','Volume'],['nose-septumangle','Septo'],['nose-greek','Nariz grego']]],
 ['Boca',[['mouth-scale-horiz','Largura'],['mouth-scale-vert','Altura'],['mouth-trans-vert','Posição'],['mouth-upperlip-volume','Lábio de cima (volume)'],['mouth-lowerlip-volume','Lábio de baixo (volume)'],['mouth-upperlip-height','Lábio de cima (altura)'],['mouth-lowerlip-height','Lábio de baixo (altura)'],['mouth-cupidsbow','Arco do cupido'],['mouth-angles','Cantos da boca'],['mouth-philtrum-volume','Filtro'],['mouth-trans-depth','Projeção'],['mouth-dimples','Covinhas'],['mouth-laugh-lines','Bigode chinês']]],
 ['Queixo e bochechas',[['chin-prominent','Queixo projetado'],['chin-width','Largura do queixo'],['chin-height','Altura do queixo'],['chin-bones','Mandíbula'],['chin-cleft','Furinho no queixo'],['chin-prognathism','Prognatismo'],['cheek-bones','Maçãs do rosto'],['cheek-volume','Bochechas'],['cheek-inner','Bochecha interna'],['cheek-trans','Altura das maçãs']]],
 ['Orelhas',[['ear-scale','Tamanho'],['ear-wing','De abano'],['ear-lobe','Lóbulo'],['ear-shape','Pontuda ↔ triangular'],['ear-trans-vert','Altura']]],
 ['Pescoço e tronco',[['neck-scale-horiz','Pescoço (largura)'],['neck-scale-vert','Pescoço (comprimento)'],['neck-double','Papada'],['measure-shoulder-dist','Ombros'],['torso-scale-horiz','Largura do tronco'],['torso-vshape','Tronco em V'],['torso-muscle-pectoral','Peitoral'],['torso-muscle-dorsi','Costas'],['measure-bust-circ','Busto'],['measure-underbust-circ','Abaixo do busto'],['measure-napetowaist-dist','Comprimento do tronco']]],
 ['Barriga e quadril',[['stomach-pregnant','Barriga'],['stomach-tone','Flacidez ↔ firmeza'],['hip-waist','Cintura'],['measure-hips-circ','Quadril'],['hip-scale-horiz','Largura do quadril'],['buttocks-volume','Glúteos']]],
 ['Braços e pernas',[['upperarm-fat','Braço (gordura)'],['upperarm-muscle','Braço (músculo)'],['lowerarm-fat','Antebraço (gordura)'],['upperarm-shoulder-muscle','Deltoide'],['measure-upperarm-length','Braço (comprimento)'],['measure-lowerarm-length','Antebraço (comprimento)'],['hand-scale','Mãos'],['hand-fingers-length','Dedos'],['upperleg-fat','Coxa (gordura)'],['upperleg-muscle','Coxa (músculo)'],['measure-thigh-circ','Coxa (grossura)'],['lowerleg-fat','Panturrilha (gordura)'],['lowerleg-muscle','Panturrilha (músculo)'],['measure-upperleg-height','Coxa (comprimento)'],['measure-lowerleg-height','Canela (comprimento)'],['foot-scale','Pés']]]];

// traços de base para um rosto claramente masculino
HUM.MALE_FACE=()=>({'chin-bones':.45,'chin-width':.35,'chin-height':.15,'head-square':.35,'eyebrows-trans-depth':.35,'eyebrows-angle':-.15,'forehead-trans':.15,'nose-scale-horiz':.2,'nose-scale-depth':.15,'nose-width1':.2,
  'eye-scale':-.15,'eye-height2':-.15,'mouth-upperlip-volume':-.25,'mouth-lowerlip-volume':-.1,'mouth-scale-horiz':.1,'cheek-volume':-.12,'cheek-inner':-.1,'neck-scale-horiz':.15,'measure-shoulder-dist':.25,'torso-vshape':.2,'eye-bag':.05});
HUM.FAT_KEYS=k=>/fat|double|pregnant/.test(k);
HUM.defaultChar=function(sex){const m=sex==='m';return {
  sex:m?1:0, musc:m?.42:.38, fat:.18, height:m?1.76:1.64, af:.34, as:.33, ca:.33, cup:.38, firm:.8,
  s:m?HUM.MALE_FACE():{'cheek-inner':-.08,'eye-bag':.04,'eye-scale':.1,'mouth-upperlip-volume':.15,'nose-scale-horiz':-.1}, // sliders -1..1 (sete anos dormindo: rosto um pouco fundo)
  skin:'#c49a7c', freckles:0, blush:.35, eyeC:'#5a3a22', browC:'#2a1d14', browT:.6, browS:0,
  lips:'#a85d55', lipstick:0, liner:0, shadow:0,
  hair:m?'curto':'longo', hairC:'#21170f', beard:m?'sombra':'nenhuma', lashes:1,
  top:'camiseta', topC:'#56606b', bottom:'calca', botC:'#2c3546', shoes:'tenis', shoeC:'#e8e4da', socks:1};};

/* ------------------------------------------------------------ morfologia */
function macroW(v){return v<.5?{min:1-v*2,average:v*2,max:0}:{min:0,average:2-v*2,max:v*2-1};}
function addT(P,key,w,sc){if(!w)return;const t=D.T[key];if(!t)return;const q=D.qs*w*(sc||1);const I=t.i,Dd=t.d;for(let k=0;k<I.length;k++){const o=I[k]*3;P[o]+=Dd[k*3]*q;P[o+1]+=Dd[k*3+1]*q;P[o+2]+=Dd[k*3+2]*q;}}
function morphPositions(c){
  const P=new Float32Array(D.baseV);c=Object.assign({},c,{fat:Math.min(c.fat??.18,.3)});const g=Math.max(0,Math.min(1,c.sex));
  const MW=macroW(Math.min(c.musc,.7)),WW=macroW(c.fat);const es=(c.af+c.as+c.ca)||1;
  for(const [gn,gw] of [['female',1-g],['male',g]]){if(!gw)continue;
    for(const mu in MW)for(const we in WW)addT(P,`universal-${gn}-young-${mu}muscle-${we}weight`,gw*MW[mu]*WW[we]);
    addT(P,`african-${gn}-young`,gw*c.af/es);addT(P,`asian-${gn}-young`,gw*c.as/es);addT(P,`caucasian-${gn}-young`,gw*c.ca/es);}
  const fem=1-g;const cl=(v,a,b)=>Math.max(a,Math.min(b,v));const cup=cl(c.cup,.15,.7)*2-1,firm=cl(c.firm,.3,.85)*2-1;
  if(cup<0)addT(P,'breast-mincup-averagefirmness',-cup*fem);else addT(P,'breast-maxcup-averagefirmness',cup*fem);
  if(firm<0)addT(P,'breast-averagecup-minfirmness',-firm*fem);else addT(P,'breast-averagecup-maxfirmness',firm*fem);
  for(const k in c.s){const v=Math.max(-.45,Math.min(.5,c.s[k]||0));if(!v)continue;if(v>0)addT(P,k+'|+',v);else addT(P,k+'|-',-v);}
  noNipples(P);return P;}
/* sem mamilos: alisa a ponta do peito (corpo neutro, e a roupa não marca) */
let _nip=null;
function noNipples(P){const V=D.baseV;
  if(!_nip){const G=D.G.body;const adj=new Map();const add=(a,b)=>{if(a===b)return;if(!adj.has(a))adj.set(a,new Set());adj.get(a).add(b);};
    for(let t=0;t<G.i.length;t+=3){const a=G.v[G.i[t]],b=G.v[G.i[t+1]],c=G.v[G.i[t+2]];add(a,b);add(a,c);add(b,a);add(b,c);add(c,a);add(c,b);}
    const sel=[];// as duas regiões em volta do ponto mais saliente de cada lado do peito
    for(const sg of [1,-1]){let best=-1,bz=-1e9;for(const v of adj.keys()){const x=V[v*3]*sg,y=V[v*3+1],z=V[v*3+2];if(x>.05&&x<.16&&y>.22&&y<.4&&z>bz){bz=z;best=v;}}
      if(best<0)continue;const cx=V[best*3],cy=V[best*3+1],cz=V[best*3+2];
      for(const v of adj.keys()){const d=Math.hypot(V[v*3]-cx,V[v*3+1]-cy,V[v*3+2]-cz);if(d<.04)sel.push([v,d<.022?1:1-(d-.022)/.018]);}}
    _nip={sel,adj:new Map(sel.map(([v])=>[v,[...adj.get(v)]]))};}
  const {sel,adj}=_nip;for(let it=0;it<30;it++){const nw=sel.map(([v,w])=>{const nb=adj.get(v);let x=0,y=0,z=0;for(const q of nb){x+=P[q*3];y+=P[q*3+1];z+=P[q*3+2];}const k=.6*w,c=nb.length;return [v,P[v*3]*(1-k)+x/c*k,P[v*3+1]*(1-k)+y/c*k,P[v*3+2]*(1-k)+z/c*k];});
    for(const [v,x,y,z] of nw){P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;}}}
function jointPos(P,list,out){out.set(0,0,0);for(const i of list){out.x+=P[i*3];out.y+=P[i*3+1];out.z+=P[i*3+2];}return out.multiplyScalar(1/list.length);}

/* ------------------------------------------------------------ normais por vértice base (sem costura de UV) */
function baseNormals(P,groupKeys){const N=new Float32Array(P.length);const a=new THREE.Vector3(),b=new THREE.Vector3(),cc=new THREE.Vector3(),n=new THREE.Vector3();
  for(const gk of groupKeys){const G=D.G[gk];const I=G.i,V=G.v;for(let k=0;k<I.length;k+=3){const i0=V[I[k]],i1=V[I[k+1]],i2=V[I[k+2]];
    a.fromArray(P,i0*3);b.fromArray(P,i1*3);cc.fromArray(P,i2*3);n.subVectors(cc,b).cross(a.clone().sub(b));
    for(const i of [i0,i1,i2]){N[i*3]+=n.x;N[i*3+1]+=n.y;N[i*3+2]+=n.z;}}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}

/* ------------------------------------------------------------ pessoa */
HUM.create=function(c,opts={}){
  const person={root:new THREE.Group(),LB:{},meshes:{},char:null};
  const root=person.root;root.name='humano';
  // ossos
  const bones=D.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;return o;});
  D.bones.forEach((b,i)=>{if(b.p>=0)bones[b.p].add(bones[i]);person.LB[b.n]=bones[i];});
  person.bones=bones;person.skeleton=null;
  // atualização rápida: só o que mudou (forma → vértices e ossos; cores → texturas); estrutura → refaz tudo
  person.quick=ch=>{const o=person.char;if(!o||!person.meshes.body)return person.update(ch);
    const diff=ks=>ks.some(k=>JSON.stringify(o[k])!==JSON.stringify(ch[k]));
    if(diff(['hair','beard','top','bottom','shoes','lashes','socks']))return person.update(ch);
    const r=person.root,par=r.parent,pp=r.position.clone(),pq=r.quaternion.clone();if(par)par.remove(r);r.position.set(0,0,0);r.quaternion.identity();r.updateMatrixWorld(true);
    try{
      if(diff(['sex','musc','fat','height','af','as','ca','cup','firm','s']))reshape(person,ch);
      if(diff(['skin','freckles','blush','browC','browT','browS','lips','lipstick','liner','shadow','shadowC','hairC','eyeC','sex'])){const M=HUM.materials(person,ch,opts);person.mats=M;
        for(const k of ['body','teeth','tongue','lashes','eyes']){const m=person.meshes[k];if(!m)continue;const nm=k==='body'?M.skin:k==='tongue'?M.mouth:M[k];if(m.material!==nm){m.material.dispose&&k!=='eyes'&&m.material.dispose();m.material=nm;}}}
      if(diff(['hairC'])&&HUM.recolorHair)HUM.recolorHair(person,ch);
      if(diff(['topC','topC2','topC3','botC','shoeC'])&&HUM.recolorClothes)HUM.recolorClothes(person,ch);
      person.char=JSON.parse(JSON.stringify(ch));
    }finally{r.position.copy(pp);r.quaternion.copy(pq);if(par)par.add(r);r.updateMatrixWorld(true);}};
  person.update=ch=>{const r=person.root,par=r.parent,pp=r.position.clone(),pq=r.quaternion.clone(),ps=r.scale.clone();if(par)par.remove(r);r.position.set(0,0,0);r.quaternion.identity();r.scale.set(1,1,1);r.updateMatrixWorld(true);
    try{buildBody(person,ch,opts);}finally{r.position.copy(pp);r.quaternion.copy(pq);r.scale.copy(ps);if(par)par.add(r);r.updateMatrixWorld(true);}};
  person.update(c);
  return person;};

function makeGeo(gk,P,N,S){const G=D.G[gk];const n=G.v.length;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  for(let k=0;k<n;k++){const b=G.v[k];pos[k*3]=P[b*3];pos[k*3+1]=P[b*3+1];pos[k*3+2]=P[b*3+2];nor[k*3]=N[b*3];nor[k*3+1]=N[b*3+1];nor[k*3+2]=N[b*3+2];
    for(let j=0;j<4;j++){si[k*4+j]=D.SI[b*4+j];sw[k*4+j]=D.SW[b*4+j]/255;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.BufferAttribute(G.uv,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
  g.setIndex(new THREE.BufferAttribute(G.i,1));g.userData.base=G.v;return g;}
HUM.makeGeo=makeGeo;
HUM._D=()=>D;let _bn=null;HUM._baseNormals=()=>_bn||(_bn=baseNormals(D.baseV,['body']));

function eyePositions(P,s){const E=D.EY,ne=E.w.length/3;const ep=new Float32Array(ne*3);
  const sc={};for(const a in E.scale){const [i0,i1,f]=E.scale[a];const ax=a==='x'?0:a==='y'?1:2;sc[a]=Math.abs(D.baseV[i0*3+ax]-D.baseV[i1*3+ax])/f;}
  for(let k=0;k<ne;k++){let x=0,y=0,z=0;for(let j=0;j<3;j++){const r=E.ref[k*3+j],w=E.w[k*3+j];x+=P[r*3]*w;y+=P[r*3+1]*w;z+=P[r*3+2]*w;}
    x+=E.d[k*3]*sc.x*.1*s;y+=E.d[k*3+1]*sc.y*.1*s;z+=E.d[k*3+2]*sc.z*.1*s;ep[k*3]=x;ep[k*3+1]=y;ep[k*3+2]=z;}return ep;}
function reshape(person,c){const Pold=person.P,sOld=person.scale;
  const P=morphPositions(c);let miny=1e9,maxy=-1e9;const body=D.G.body.v;for(let k=0;k<body.length;k++){const y=P[body[k]*3+1];if(y<miny)miny=y;if(y>maxy)maxy=y;}
  const s=c.height/(maxy-miny);for(let i=0;i<P.length;i+=3){P[i]*=s;P[i+1]=(P[i+1]-miny)*s;P[i+2]*=s;}
  person.P=P;person.scale=s;person.miny=miny;const N=baseNormals(P,['body','tights','skirt','hair','lashes','teeth','tongue']);person.N=N;
  for(const k of ['body','teeth','tongue','lashes']){const m=person.meshes[k];if(!m)continue;const G=D.G[k],pa=m.geometry.attributes.position,na=m.geometry.attributes.normal;
    for(let j=0;j<G.v.length;j++){const o=G.v[j]*3;pa.setXYZ(j,P[o],P[o+1],P[o+2]);if(na)na.setXYZ(j,N[o],N[o+1],N[o+2]);}pa.needsUpdate=true;if(na)na.needsUpdate=true;m.geometry.computeBoundingSphere();}
  if(person.meshes.eyes){const ep=eyePositions(P,s);const g=person.meshes.eyes.geometry;g.attributes.position.array.set(ep);g.attributes.position.needsUpdate=true;g.computeVertexNormals();}
  const H=[],Tl=[];D.bones.forEach((b,i)=>{H[i]=jointPos(P,b.h,new THREE.Vector3());Tl[i]=jointPos(P,b.t,new THREE.Vector3());});person.heads=H;person.tails=Tl;
  const bones=person.bones;bones.forEach((o,i)=>{const p=D.bones[i].p;o.quaternion.identity();o.scale.set(1,1,1);if(p<0)o.position.copy(H[i]);else o.position.subVectors(H[i],H[p]);});
  person.root.updateMatrixWorld(true);person.skeleton.calculateInverses();
  person.rest=bones.map(o=>({p:o.position.clone()}));person.dir=D.bones.map((b,i)=>Tl[i].clone().sub(H[i]).normalize());
  HUM.reshapeExtras&&HUM.reshapeExtras(person,Pold,sOld);}
function buildBody(person,c,opts){
  person.char=JSON.parse(JSON.stringify(c));
  const P=morphPositions(c);
  // chão em y=0 e altura pedida
  let miny=1e9,maxy=-1e9;const body=D.G.body.v;for(let k=0;k<body.length;k++){const y=P[body[k]*3+1];if(y<miny)miny=y;if(y>maxy)maxy=y;}
  const s=c.height/(maxy-miny);
  for(let i=0;i<P.length;i+=3){P[i]*=s;P[i+1]=(P[i+1]-miny)*s;P[i+2]*=s;}
  person.P=P;person.scale=s;person.miny=miny;
  const N=baseNormals(P,['body','tights','skirt','hair','lashes','teeth','tongue']);person.N=N;
  // juntas
  const H=[],Tl=[];const v=new THREE.Vector3();
  D.bones.forEach((b,i)=>{H[i]=jointPos(P,b.h,new THREE.Vector3());Tl[i]=jointPos(P,b.t,new THREE.Vector3());});
  person.heads=H;person.tails=Tl;
  const bones=person.bones;
  // remove malhas antigas
  for(const k in person.meshes){const m=person.meshes[k];m.parent&&m.parent.remove(m);m.geometry.dispose();}
  person.meshes={};
  // pose de descanso: rotação identidade, posição = cabeça - cabeça do pai
  bones.forEach((o,i)=>{const p=D.bones[i].p;o.quaternion.identity();o.scale.set(1,1,1);if(p<0)o.position.copy(H[i]);else o.position.subVectors(H[i],H[p]);});
  const rootBone=bones[0];if(rootBone.parent!==person.root)person.root.add(rootBone);
  person.root.updateMatrixWorld(true);
  const skel=new THREE.Skeleton(bones);person.skeleton=skel;
  person.rest=bones.map(o=>({p:o.position.clone()}));
  person.dir=D.bones.map((b,i)=>Tl[i].clone().sub(H[i]).normalize());
  const add=(k,gk,mat)=>{const g=makeGeo(gk,P,N);const m=new THREE.SkinnedMesh(g,mat);m.bind(skel,new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.name=k;person.root.add(m);person.meshes[k]=m;return m;};
  const M=HUM.materials(person,c,opts);person.mats=M;
  add('body','body',M.skin);
  add('teeth','teeth',M.teeth);add('tongue','tongue',M.mouth);
  if(c.lashes)add('lashes','lashes',M.lashes);
  // olhos (proxy de alta resolução)
  const E=D.EY,ne=E.w.length/3;const ep=new Float32Array(ne*3),si=new Uint16Array(ne*4),sw=new Float32Array(ne*4);
  const sc={};for(const a in E.scale){const [i0,i1,f]=E.scale[a];const ax=a==='x'?0:a==='y'?1:2;sc[a]=Math.abs(D.baseV[i0*3+ax]-D.baseV[i1*3+ax])/f;}
  for(let k=0;k<ne;k++){let x=0,y=0,z=0;for(let j=0;j<3;j++){const r=E.ref[k*3+j],w=E.w[k*3+j];x+=P[r*3]*w;y+=P[r*3+1]*w;z+=P[r*3+2]*w;}
    // deslocamento (dm da MakeHuman, escalado pelas medidas atuais)
    x+=E.d[k*3]*sc.x*.1*s;y+=E.d[k*3+1]*sc.y*.1*s;z+=E.d[k*3+2]*sc.z*.1*s;ep[k*3]=x;ep[k*3+1]=y;ep[k*3+2]=z;
    const r0=E.ref[k*3];for(let j=0;j<4;j++){si[k*4+j]=D.SI[r0*4+j];sw[k*4+j]=D.SW[r0*4+j]/255;}}
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));eg.setAttribute('uv',new THREE.BufferAttribute(E.uv,2));
  eg.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));eg.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));eg.setIndex(new THREE.BufferAttribute(E.i,1));eg.computeVertexNormals();
  const em=new THREE.SkinnedMesh(eg,M.eyes);em.bind(skel,new THREE.Matrix4());em.frustumCulled=false;em.name='eyes';person.root.add(em);person.meshes.eyes=em;
  // expressões (morph targets na GPU)
  const bm=person.meshes.body,bg=bm.geometry;const EX=['blinkL','blinkR','smile','sad','open','frown','fear'];
  const inv=new Int32Array(D.nv).fill(-1);const bv=D.G.body.v;
  bg.morphAttributes.position=EX.map(k=>{const a=new Float32Array(bv.length*3);const e=D.E[k];const q=D.qs*s;const tmp=new Float32Array(D.nv*3);for(let j=0;j<e.i.length;j++){const o=e.i[j]*3;tmp[o]=e.d[j*3]*q;tmp[o+1]=e.d[j*3+1]*q;tmp[o+2]=e.d[j*3+2]*q;}
    for(let k=0;k<bv.length;k++){const o=bv[k]*3;a[k*3]=tmp[o];a[k*3+1]=tmp[o+1];a[k*3+2]=tmp[o+2];}return new THREE.BufferAttribute(a,3);});
  bg.morphTargetsRelative=true;bm.updateMorphTargets();bm.morphTargetDictionary={};EX.forEach((k,i)=>bm.morphTargetDictionary[k]=i);
  if(person.meshes.lashes){const lm=person.meshes.lashes,lg=lm.geometry,lv=D.G.lashes.v;lg.morphAttributes.position=EX.map(k=>{const a=new Float32Array(lv.length*3);const e=D.E[k];const q=D.qs*s;const map=new Map();for(let j=0;j<e.i.length;j++)map.set(e.i[j],j);for(let kk=0;kk<lv.length;kk++){const j=map.get(lv[kk]);if(j!=null){a[kk*3]=e.d[j*3]*q;a[kk*3+1]=e.d[j*3+1]*q;a[kk*3+2]=e.d[j*3+2]*q;}}return new THREE.BufferAttribute(a,3);});lg.morphTargetsRelative=true;lm.updateMorphTargets();}
  person.expr=(k,v)=>{const i=EX.indexOf(k);if(i<0)return;bm.morphTargetInfluences[i]=v;const lm=person.meshes.lashes;if(lm)lm.morphTargetInfluences[i]=v;};
  // cabelo, barba, roupas
  HUM.dress&&HUM.dress(person,c,opts);
  return person;}

/* materiais (substituídos/estendidos por humano-pele.js) */
HUM.materials=HUM.materials||function(person,c){const sk=new THREE.MeshStandardMaterial({color:c.skin,roughness:.6,skinning:true,morphTargets:true});
  return {skin:sk,teeth:new THREE.MeshStandardMaterial({color:0xeee8d8,roughness:.3,skinning:true}),mouth:new THREE.MeshStandardMaterial({color:0x8a3a3a,roughness:.5,skinning:true}),
  lashes:new THREE.MeshStandardMaterial({color:0x111111,roughness:.8,skinning:true,morphTargets:true,side:THREE.DoubleSide}),eyes:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.1,skinning:true})};};
})();
