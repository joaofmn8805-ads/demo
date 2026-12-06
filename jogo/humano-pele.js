/* humano-pele.js — pele "assada" na GPU (UV), olhos, cílios, dentes */
(function(){
'use strict';
const HUM=window.HUM;
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();
let MASK=null,EYEIMG=null;
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});}
HUM.loadTextures=async function(){const p=HUM.path||'';[MASK,EYEIMG]=await Promise.all([loadImg(p+'tex/pele_mascaras.png'),loadImg(p+'tex/olho.jpg')]);
  if(MASK){HUM.maskTex=new THREE.Texture(MASK);HUM.maskTex.needsUpdate=true;HUM.maskTex.flipY=true;}};

const NOISE=`
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);vec3 u=f*f*(3.-2.*f);
 return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
  mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*gn(p);p*=2.03;a*=.5;}return s;}
float cell(vec3 p){vec3 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z);vec3 r=o+.5+.5*h3(i+o)-f;d=min(d,dot(r,r));}return sqrt(d);}
`;
// coordenadas da malha base (m), origem no quadril: olho y=.728 z=.1245 x=±.0308; lábios y≈.655; ponta do nariz y=.69 z=.168
const BAKE_FS=`
precision highp float;
uniform vec3 skin,hairC,browC,lipC,eyeShadowC;uniform float mode,freck,blush,browT,browS,beard,lipstick,liner,shadow,scalp,male,age;
uniform sampler2D masks;varying vec3 P;varying vec3 Nn;varying vec2 vUv;
${NOISE}
float sstep(float a,float b,float x){return smoothstep(a,b,x);}
// sobrancelha: distância a um arco acima de cada olho
float brow(vec3 p,out float along){float s=sign(p.x);float x=abs(p.x);
 float t=clamp((x-.011)/(.050),0.,1.);along=t;
 float yc=.7445+.0105*sin(t*2.9+.15)*(1.-browS*.6)+browS*.006*t-.004*t*t; // arco
 float th=mix(.0072,.0028,t)*(.55+browT*.75); // espessura
 float d=abs(p.y-yc)-th*.5;float m=1.-sstep(0.,.0022,d);
 m*=sstep(.0085,.0125,x)*(1.-sstep(.056,.064,x))*sstep(.09,.12,p.z);
 return m;}
void main(){
 vec3 p=P;vec3 n=normalize(Nn);vec4 mk=texture2D(masks,vUv);
 float face=sstep(.58,.62,p.y)*sstep(.06,.11,p.z)*(1.-sstep(.80,.83,p.y));
 if(mode<.5){
  vec3 c=skin;
  // variação de tom e manchinhas
  float v=fbm(p*38.);float v2=fbm(p*170.+7.);
  c*=1.+v*.10+v2*.035;
  c=mix(c,c*vec3(1.08,.9,.86),sstep(.1,.5,fbm(p*12.+3.))*.25);
  // rubor: bochechas, nariz, orelhas, mãos, joelhos, cotovelos
  float r=0.;
  for(int i=-1;i<=1;i+=2){float fi=float(i);r+=exp(-pow(length((p-vec3(fi*.048,.697,.122))/vec3(.022,.018,.03)),2.))*blush;
   r+=exp(-pow(length((p-vec3(fi*.083,.725,.02))/vec3(.02,.04,.04)),2.))*.55;}
  r+=exp(-pow(length((p-vec3(0.,.69,.165))/vec3(.014,.012,.02)),2.))*.7;
  r+=sstep(.22,.3,abs(p.x))*sstep(.19,.26,-p.y+.44)*.0;
  c=mix(c,c*vec3(1.12,.78,.76),clamp(r,0.,1.)*.55);
  // olheiras e pálpebras
  float lid=mk.g;c=mix(c,c*vec3(.86,.78,.8),lid*.55);
  for(int i=-1;i<=1;i+=2){float fi=float(i);float ub=exp(-pow(length((p-vec3(fi*.031,.716,.135))/vec3(.016,.006,.03)),2.));c=mix(c,c*vec3(.8,.72,.78),ub*(.25+age*.4));}
  // sombra de maquiagem e delineado
  c=mix(c,eyeShadowC,lid*shadow*.8);
  // lábios
  float lp=mk.r;vec3 lc=mix(skin*vec3(1.05,.72,.72),lipC,.55+lipstick*.45);
  c=mix(c,lc,lp*(.75+lipstick*.25));
  // unhas e auréolas
  c=mix(c,mix(c,vec3(.93,.78,.74),.55),mk.b);
  c=mix(c,c*vec3(.72,.52,.5),mk.a*.85);
  // sardas
  float fr=(1.-sstep(.0,.16,cell(p*620.)))*sstep(.0,.3,fbm(p*25.)+.15);
  float frz=face+sstep(.45,.5,p.y)*sstep(.02,.06,p.z)*(1.-face)*.6;
  c=mix(c,c*vec3(.72,.55,.42),fr*freck*frz*.85);
  // barba / sombra de barba
  float jaw=sstep(.598,.612,p.y)*(1.-sstep(.668,.676,p.y))*sstep(.03,.075,p.z)*(1.-sstep(.07,.085,abs(p.x)-(.66-p.y)*.0));
  float must=sstep(.664,.668,p.y)*(1.-sstep(.68,.684,p.y))*(1.-sstep(.022,.03,abs(p.x)))*sstep(.13,.15,p.z);
  float side=sstep(.66,.67,p.y)*(1.-sstep(.712,.718,p.y))*sstep(.058,.068,abs(p.x))*(1.-sstep(.078,.084,abs(p.x)))*sstep(.03,.06,p.z);
  float neck=sstep(.575,.585,p.y)*(1.-sstep(.612,.62,p.y))*sstep(-.01,.03,p.z)*(1.-sstep(.05,.06,abs(p.x)));
  float bz=clamp(jaw+must+side+neck*.8,0.,1.)*(1.-lp);
  float stub=sstep(.35,.0,cell(p*1400.))*.7+.3;
  float bd=bz*beard*mix(.55,1.,stub);
  c=mix(c,mix(c*.82,hairC,.6),clamp(bd,0.,1.)*.85);
  // cabelo raspado no couro cabeludo
  float sc=sstep(.755,.79,p.y+max(0.,-p.z)*.25-sstep(.06,.0,p.z)*.0)*(1.-sstep(.09,.13,p.z+(p.y-.8)*.6))*(1.-sstep(.07,.082,abs(p.x))*sstep(.68,.62,p.y));
  sc=max(sc,sstep(.66,.70,p.y)*sstep(-.02,-.06,p.z)*(1.-sstep(.06,.08,abs(p.x))));
  c=mix(c,mix(c*.8,hairC,.65),sc*scalp*mix(.7,1.,stub));
  // sobrancelhas: pelos orientados ao longo do arco
  float al;float bm=brow(p,al);
  float hairs=sstep(-.25,.45,gn(vec3(abs(p.x)*900.+p.y*250.,p.y*2600.-abs(p.x)*900.*(.4-al),1.)))*.6+.4;
  c=mix(c,browC,clamp(bm*hairs*(.85+browT*.4),0.,1.));
  gl_FragColor=vec4(c,1.);
 }else{
  // R = relevo (poros, rugas), G = rugosidade
  float pore=sstep(.0,.3,cell(p*2600.))*.35+.65;
  float h=pore*mix(.85,1.,face)+fbm(p*300.)*.15;
  float fold=0.;
  h-=fold*.4;
  float rough=.55-mk.r*.12+(1.-pore)*.08-face*.04+mk.b*-.2;
  float al;rough+=brow(p,al)*.2;
  gl_FragColor=vec4(h,rough,0.,1.);
 }}`;
const BAKE_VS=`attribute vec3 rest;attribute vec3 rnorm;varying vec3 P;varying vec3 Nn;varying vec2 vUv;void main(){P=rest;Nn=rnorm;vUv=uv;gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const DIL_FS=`precision highp float;uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec4 c=texture2D(t,vUv);if(c.a>.5){gl_FragColor=c;return;}vec4 s=vec4(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 o=texture2D(t,vUv+vec2(x,y)*px);s+=vec4(o.rgb*o.a,o.a);}gl_FragColor=s.a>0.?vec4(s.rgb/s.a,1.):vec4(0);}`;
let bakeGeo=null;
function getBakeGeo(){if(bakeGeo)return bakeGeo;const D=HUM._D();const G=D.G.body;const n=G.v.length;const rest=new Float32Array(n*3),rn=new Float32Array(n*3);
  const N=HUM._baseNormals();for(let k=0;k<n;k++){const b=G.v[k];for(let j=0;j<3;j++){rest[k*3+j]=D.baseV[b*3+j];rn[k*3+j]=N[b*3+j];}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('rest',new THREE.BufferAttribute(rest,3));g.setAttribute('rnorm',new THREE.BufferAttribute(rn,3));g.setAttribute('uv',new THREE.BufferAttribute(G.uv,2));g.setIndex(new THREE.BufferAttribute(G.i,1));bakeGeo=g;return g;}
HUM.bakeSkin=function(c,size,old){const R=HUM.renderer;size=size||2048;
  const mk=(o)=>o&&o.width===size?o:new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false});
  const rtC=mk(old&&old.c),rtD=mk(old&&old.d),tmp=new THREE.WebGLRenderTarget(size,size,{depthBuffer:false});
  const male=c.sex;const beardAmt={nenhuma:0,sombra:.45,curta:.85,cheia:1,bigode:0,cavanhaque:0}[c.beard]||0;
  const u={skin:{value:lin(c.skin)},hairC:{value:lin(c.hairC)},browC:{value:lin(c.browC||c.hairC)},lipC:{value:lin(c.lips)},eyeShadowC:{value:lin(c.shadowC||'#5b4a5e')},
    mode:{value:0},freck:{value:c.freckles||0},blush:{value:c.blush==null?.35:c.blush},browT:{value:c.browT==null?.6:c.browT},browS:{value:c.browS||0},beard:{value:beardAmt},
    lipstick:{value:c.lipstick||0},liner:{value:c.liner||0},shadow:{value:c.shadow||0},scalp:{value:c.hair==='raspado'||c.hair==='careca'?(c.hair==='raspado'?1:0):(c.hair==='nenhum'?0:.55)},male:{value:male},age:{value:(c.s&&c.s['head-age']||0)*.5+.5},masks:{value:HUM.maskTex}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:BAKE_VS,fragmentShader:BAKE_FS,side:THREE.DoubleSide,depthTest:false,depthWrite:false});
  const sc=new THREE.Scene();const cam=new THREE.OrthographicCamera(-1,1,1,-1,-1,1);const mesh=new THREE.Mesh(getBakeGeo(),mat);mesh.frustumCulled=false;sc.add(mesh);
  const dil=new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2(1/size,1/size)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:DIL_FS,depthTest:false,depthWrite:false});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dil);const qs=new THREE.Scene();qs.add(quad);
  const prevRT=R.getRenderTarget(),prevCol=R.getClearColor(new THREE.Color()),prevA=R.getClearAlpha(),prevAuto=R.autoClear,prevEnc=R.outputEncoding,prevTM=R.toneMapping;
  R.autoClear=true;R.setClearColor(0x000000,0);R.toneMapping=THREE.NoToneMapping;
  const tmp2=new THREE.WebGLRenderTarget(size,size,{depthBuffer:false});
  for(const [m,rt] of [[0,rtC],[1,rtD]]){u.mode.value=m;R.setRenderTarget(tmp);R.render(sc,cam);
    // dilatação para esconder as costuras de UV
    let a=tmp,b=tmp2;for(let i=0;i<5;i++){dil.uniforms.t.value=a.texture;R.setRenderTarget(b);R.render(qs,cam);[a,b]=[b,a];}
    dil.uniforms.t.value=a.texture;R.setRenderTarget(rt);R.render(qs,cam);}
  tmp2.dispose();
  R.setRenderTarget(prevRT);R.setClearColor(prevCol,prevA);R.autoClear=prevAuto;R.toneMapping=prevTM;
  tmp.dispose();mat.dispose();dil.dispose();quad.geometry.dispose();
  rtC.texture.encoding=THREE.LinearEncoding;rtC.texture.anisotropy=4;
  return {c:rtC,d:rtD};};

function eyeTexture(color){const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');
  if(EYEIMG)g.drawImage(EYEIMG,0,0,512,512);else{g.fillStyle='#eee';g.fillRect(0,0,512,512);}
  const id=g.getImageData(0,0,512,512),d=id.data;const col=new THREE.Color(color);
  for(const [cx,cy] of [[362,152],[148,363]]){for(let y=cy-64;y<cy+64;y++)for(let x=cx-64;x<cx+64;x++){const r=Math.hypot(x-cx,y-cy);if(r>60)continue;const o=(y*512+x)*4;
      const L=(d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255;const pup=r<13;if(pup)continue;const edge=r>54?Math.max(0,(60-r)/6):1;const k=Math.min(1,L*2.3);
      const tr=col.r*255*k*(.75+.5*Math.sin(r*.9+x*.02)**2),tg=col.g*255*k*(.75+.5*Math.sin(r*.9+x*.02)**2),tb=col.b*255*k*(.75+.5*Math.sin(r*.9+x*.02)**2);
      d[o]=d[o]*(1-edge)+tr*edge;d[o+1]=d[o+1]*(1-edge)+tg*edge;d[o+2]=d[o+2]*(1-edge)+tb*edge;}}
  for(let y=436;y<512;y++)for(let x=436;x<512;x++){if(Math.hypot(x-478,y-478)<40)d[(y*512+x)*4+3]=0;}
  g.putImageData(id,0,0);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return t;}
function lashTexture(){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');g.clearRect(0,0,256,64);
  for(let i=0;i<140;i++){const x=Math.random()*256;g.strokeStyle=`rgba(15,10,8,${.5+Math.random()*.5})`;g.lineWidth=.8+Math.random()*.8;g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+(Math.random()-.5)*10,30,x+(Math.random()-.5)*16,4+Math.random()*20);g.stroke();}
  const t=new THREE.CanvasTexture(cv);return t;}
let LASH=null;
HUM.materials=function(person,c,opts){const R=HUM.renderer;let skin;
  const old=person.mats;
  if(R&&HUM.maskTex){const B=HUM.bakeSkin(c,opts.texSize||(innerWidth<800?1024:2048),person.bake);person.bake=B;
    skin=new THREE.MeshStandardMaterial({map:B.c.texture,bumpMap:B.d.texture,bumpScale:.0009,roughnessMap:B.d.texture,roughness:1,skinning:true,morphTargets:true});}
  else skin=new THREE.MeshStandardMaterial({color:lin(c.skin),roughness:.55,skinning:true,morphTargets:true});
  skin.emissive=lin(c.skin).multiplyScalar(.035).multiply(new THREE.Color(1,.55,.45));
  // espalhamento subsuperficial aproximado: luz que "atravessa" a borda da sombra fica avermelhada
  skin.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.03,.02);`);};
  if(old&&old.eyes&&old.eyes.map)old.eyes.map.dispose();
  LASH=LASH||lashTexture();
  return {skin,
    teeth:new THREE.MeshStandardMaterial({color:lin('#e9e2d0'),roughness:.25,skinning:true}),
    mouth:new THREE.MeshStandardMaterial({color:lin('#8e4846'),roughness:.4,skinning:true}),
    lashes:new THREE.MeshStandardMaterial({color:lin(c.browC||'#1a120c'),map:LASH,alphaTest:.35,transparent:false,roughness:.8,skinning:true,morphTargets:true,side:THREE.DoubleSide}),
    eyes:new THREE.MeshPhysicalMaterial({map:eyeTexture(c.eyeC),alphaTest:.5,roughness:.08,clearcoat:1,clearcoatRoughness:.03,skinning:true})};};
})();
