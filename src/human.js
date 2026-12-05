/* ================= player: corpo humano procedural (formas orgânicas, rosto esculpido) ================= */
const P=new THREE.Group();scene.add(P);
const skin=new THREE.MeshStandardMaterial({color:0x8a5a3c,roughness:.58,metalness:0});
const shirt=M({map:fabricTex('#ffffff','rgba(0,0,0,.05)',14,3),bumpMap:weaveBump,bumpScale:.0015,color:0x56606b,roughness:.95});
const shorts=M({map:fabricTex('#ffffff','rgba(0,0,0,.08)',14,3),bumpMap:weaveBump,bumpScale:.002,color:0x2a2d33,roughness:.95});
const hairTex=btex(256,256,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,l=10+rnd()*30;g.strokeStyle=rnd()<.5?'rgba(255,255,255,.35)':'rgba(0,0,0,.35)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rnd()*4-2,y+l/2,x+rnd()*6-3,y+l);g.stroke();}},3,3);
const hairM=new THREE.MeshStandardMaterial({color:0x15100c,roughness:.75,bumpMap:hairTex,bumpScale:.004});
const soleM=M({color:0x2e6fc0,roughness:.6}),strapM=M({color:0xe8e8e8,roughness:.5});
const sand=soleM;
function lathe(prof,mat,seg=22){const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg);const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m;}
// ---- head: a sphere sculpted into a face (jaw, chin, brow, eye sockets, cheekbones, nose, lips)
const HEAD_C=1.655,HS=[.088,.112,.1];
function sculpt(x,y,z){// unit direction -> displaced unit-ish position
  let r=1;const g=(cx,cy,cz,s)=>Math.exp(-((x-cx)**2+(y-cy)**2+(z-cz)**2)/(s*s));
  if(z<0)r*=1+.07*(-z)*(1-Math.abs(y)*.6);// cranium
  if(y<-.15){const t=(-y-.15);x*=1-.42*t;if(z>0)z*=1+.05*t;}// jaw narrows
  if(y<-.55&&z>.2){z+= .1*((-y-.55)/.45)*z;}// chin
  r+= .035*g(0,.27,.95,.32);// brow ridge
  r-= .07*(g(.32,.12,.92,.16)+g(-.32,.12,.92,.16));// eye sockets
  r+= .035*(g(.55,-.12,.78,.22)+g(-.55,-.12,.78,.22));// cheekbones
  const nb=Math.exp(-(x/.1)**2-((y+.02)/.26)**2)*(z>0?1:0);r+= .2*nb*(.4+.6*Math.max(0,(-y+.25)/.55));// nose
  r+= .05*Math.exp(-(x/.16)**2-((y+.3)/.07)**2)*(z>0?1:0);// nose base / nostrils
  r+= .045*Math.exp(-(x/.24)**2-((y+.46)/.05)**2)*(z>0?1:0);// upper lip
  r-= .025*Math.exp(-(x/.26)**2-((y+.52)/.025)**2)*(z>0?1:0);// mouth line
  r+= .04*Math.exp(-(x/.22)**2-((y+.58)/.05)**2)*(z>0?1:0);// lower lip
  r-= .03*Math.exp(-(x/.3)**2-((y+.7)/.06)**2)*(z>0?1:0);// under lip
  r-= .03*(g(.85,.0,.3,.25)+g(-.85,0,.3,.25));// temples
  return [x*r,y*r,z*r];}
function headPoint(dx,dy,dz,k=1){const l=Math.hypot(dx,dy,dz);const [x,y,z]=sculpt(dx/l,dy/l,dz/l);return new THREE.Vector3(x*HS[0]*k,y*HS[1]*k+HEAD_C,z*HS[2]*k);}
function shellGeo(k,pred,res=64){const g=new THREE.SphereGeometry(1,res,Math.round(res*.75));const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const on=pred?pred(x,y,z):1;const kk=on>0?k*(1+(on-1)*0):.985;const v=headPoint(x,y,z,on>0?kk:.97);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;}
// face texture: skin tone variation, lips, eyebrows, stubble (redrawn when the look changes)
const faceCanvas=document.createElement('canvas');faceCanvas.width=1024;faceCanvas.height=512;const faceTex=new THREE.CanvasTexture(faceCanvas);faceTex.encoding=THREE.sRGBEncoding;
function uvOf(x,y,z){const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const th=Math.acos(y);let ph=Math.atan2(z,-x);if(ph<0)ph+=Math.PI*2;return [ph/(Math.PI*2)*faceCanvas.width,th/Math.PI*faceCanvas.height];}
function drawFace(c){const g=faceCanvas.getContext('2d'),W2=faceCanvas.width,H2=faceCanvas.height;const base=new THREE.Color(SKINS_HEX[c.skin]);const css=(col,a=1)=>`rgba(${col.r*255|0},${col.g*255|0},${col.b*255|0},${a})`;
  g.fillStyle=css(base);g.fillRect(0,0,W2,H2);seed=77;for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()<.5?60:255},${rnd()<.5?30:220},${rnd()<.5?20:200},.04)`;g.fillRect(rnd()*W2,rnd()*H2,2,2);}
  const at=(x,y,z,r,col)=>{const [u,v]=uvOf(x,y,z);const gr=g.createRadialGradient(u,v,0,u,v,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(u-r,v-r,r*2,r*2);};
  const dark=base.clone().multiplyScalar(.7),warm=new THREE.Color(base.r*1.05,base.g*.8,base.b*.75);
  at(.5,-.2,.8,46,css(warm,.35));at(-.5,-.2,.8,46,css(warm,.35));// cheeks
  at(.32,.12,.92,26,css(dark,.6));at(-.32,.12,.92,26,css(dark,.6));// eye sockets shade
  // lips
  const lip=new THREE.Color(base.r*.85,base.g*.58,base.b*.58);for(const [y,w,h] of [[-.47,46,7],[-.575,40,9]]){const [u,v]=uvOf(0,y,.85);g.fillStyle=css(lip,.9);g.beginPath();g.ellipse(u,v,w,h,0,0,7);g.fill();}
  {const [u,v]=uvOf(0,-.525,.85);g.strokeStyle=css(lip.clone().multiplyScalar(.6),.8);g.lineWidth=2;g.beginPath();g.moveTo(u-44,v+1);g.quadraticCurveTo(u,v+4,u+44,v+1);g.stroke();}
  // nostrils
  for(const sx of [-.07,.07]){const [u,v]=uvOf(sx,-.31,.95);g.fillStyle=css(dark.clone().multiplyScalar(.6),.8);g.beginPath();g.ellipse(u,v,5,3,0,0,7);g.fill();}
  // eyebrows
  const hc=new THREE.Color(HAIRC_HEX[c.hairC]);for(const s of [-1,1]){g.strokeStyle=css(hc,.95);g.lineCap='round';for(let k=0;k<14;k++){const t=k/13;const [u,v]=uvOf(s*(.16+t*.34),.3+Math.sin(t*Math.PI)*.05-t*.03,.9);g.lineWidth=5-t*2;g.beginPath();g.moveTo(u,v+2);g.lineTo(u+s*4,v-2);g.stroke();}}
  // stubble / beard shadow
  if(c.beard!=='nenhuma'){for(let i=0;i<5000;i++){const a=rnd()*Math.PI*2,rr=rnd();const x=Math.cos(a)*.75*rr,y=-.35-rnd()*.6;if(Math.abs(x)<.25&&y>-.62&&y<-.4)continue;const [u,v]=uvOf(x,y,.7);g.fillStyle=css(hc,.25);g.fillRect(u,v,1.5,1.5);}}
  faceTex.needsUpdate=true;}
const headM=new THREE.MeshStandardMaterial({map:faceTex,roughness:.55});
const head=new THREE.Mesh(shellGeo(1,null,72),headM);head.castShadow=true;head.receiveShadow=true;
const headG=new THREE.Group();P.add(headG);headG.add(head);
// eyes
const eyeTex=ctex(128,64,(g,w,h)=>{g.fillStyle='#e9e4dc';g.fillRect(0,0,w,h);const cx=w*.25,cy=h/2;const gr=g.createRadialGradient(cx,cy,2,cx,cy,13);gr.addColorStop(0,'#1d120a');gr.addColorStop(.35,'#3b2414');gr.addColorStop(.9,'#5a3a20');gr.addColorStop(1,'#20140c');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,13,0,7);g.fill();g.fillStyle='#050302';g.beginPath();g.arc(cx,cy,5.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(cx+3,cy-4,2,0,7);g.fill();});
const eyeM=new THREE.MeshStandardMaterial({map:eyeTex,roughness:.15});
const lidM=new THREE.MeshStandardMaterial({color:0x8a5a3c,roughness:.6});
for(const s of [-1,1]){const pos=headPoint(s*.32,.12,.92,1);const e=new THREE.Mesh(new THREE.SphereGeometry(.0125,18,12),eyeM);e.position.set(pos.x,pos.y,pos.z-.008);headG.add(e);
  const lid=new THREE.Mesh(new THREE.SphereGeometry(.0135,18,10,0,Math.PI*2,0,Math.PI*.42),lidM);lid.position.copy(e.position);lid.rotation.x=.25;headG.add(lid);}
// ears
for(const s of [-1,1]){const pos=headPoint(s*1,.02,-.05,1);const ear=lathe([[0,.0],[.012,.004],[.016,.02],[.013,.04],[0,.046]],skin,14);ear.scale.set(.55,1,1.05);ear.position.set(pos.x+s*.002,pos.y-.025,pos.z);ear.rotation.z=s*.15;headG.add(ear);}
// hair shells: hairline higher on the forehead, lower at the nape
const hairOn=(lo=0)=>(x,y,z)=>{const zf=(z+1)/2;const thr=-.42+.95*Math.pow(zf,1.6)+lo;return y>thr&&!(Math.abs(x)>.82&&y<.25&&y>-.25&&z>-.45)?1:0;};
const hairV={};
hairV.curto=new THREE.Group();hairV.curto.add(new THREE.Mesh(shellGeo(1.07,hairOn(0)),hairM));
hairV.raspado=new THREE.Group();hairV.raspado.add(new THREE.Mesh(shellGeo(1.022,hairOn(.05)),hairM));
hairV.cacheado=new THREE.Group();{const gg=shellGeo(1.2,hairOn(-.05),56);const p=gg.attributes.position;const tmp=new THREE.Vector3();for(let i=0;i<p.count;i++){tmp.fromBufferAttribute(p,i);tmp.y-=HEAD_C;const n=.006*Math.sin(tmp.x*180)*Math.sin(tmp.y*170)*Math.sin(tmp.z*160);tmp.multiplyScalar(1+n*20);p.setXYZ(i,tmp.x,tmp.y+HEAD_C,tmp.z);}gg.computeVertexNormals();hairV.cacheado.add(new THREE.Mesh(gg,hairM));}
hairV.longo=new THREE.Group();hairV.longo.add(new THREE.Mesh(shellGeo(1.08,hairOn(-.08)),hairM));{const lg=new THREE.PlaneGeometry(.2,.32,10,12);const p=lg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-Math.cos(x/.1*1.2)*.04+(y<0?y*.12:0));}lg.computeVertexNormals();const back=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:0x15100c,roughness:.75,bumpMap:hairTex,bumpScale:.004,side:THREE.DoubleSide}));back.material=hairM;hairM.side=THREE.DoubleSide;back.position.set(0,HEAD_C-.13,-.085);back.rotation.x=.08;hairV.longo.add(back);}
hairV.coque=new THREE.Group();hairV.coque.add(new THREE.Mesh(shellGeo(1.05,hairOn(0)),hairM));{const b=new THREE.Mesh(new THREE.SphereGeometry(.05,18,12),hairM);b.position.set(0,HEAD_C+.07,-.1);hairV.coque.add(b);}
const hair=new THREE.Group();headG.add(hair);for(const k in hairV){hairV[k].visible=k==='curto';hairV[k].children.forEach(m=>{m.castShadow=true;});hair.add(hairV[k]);}
const beardM=new THREE.MeshStandardMaterial({color:0x15100c,roughness:.85,bumpMap:hairTex,bumpScale:.005});
const beardOn=(x,y,z)=>{if(z<-.15||y>-.12)return 0;if(Math.abs(x)<.28&&y>-.66&&y<-.36&&z>.5)return 0;if(Math.abs(x)<.2&&y>-.34)return 0;return 1;};
const beard=new THREE.Group();headG.add(beard);const beardFull=new THREE.Mesh(shellGeo(1.07,beardOn,64),beardM);const beardShort=new THREE.Mesh(shellGeo(1.025,beardOn,64),beardM);beard.add(beardFull,beardShort);
// ---- body
const body=new THREE.Group();P.add(body);
const neck=lathe([[.05,0],[.048,.05],[.046,.1]],skin,18);neck.position.y=1.48;body.add(neck);
const torso=lathe([[.0,.9],[.135,.9],[.15,.96],[.145,1.04],[.138,1.1],[.15,1.2],[.168,1.3],[.176,1.38],[.17,1.43],[.15,1.47],[.1,1.5],[.05,1.515],[0,1.52]],shirt,28);torso.scale.z=.6;body.add(torso);
const chest=new THREE.Group();body.add(chest);// kept for build scaling (pecs / bust volume)
for(const s of [-1,1]){const pc=new THREE.Mesh(new THREE.SphereGeometry(.075,18,12),shirt);pc.scale.set(1,.75,.6);pc.position.set(s*.075,1.33,.055);pc.castShadow=true;chest.add(pc);}
const hips=lathe([[0,.78],[.12,.78],[.155,.84],[.158,.92],[.14,.98],[0,.985]],shorts,26);hips.scale.z=.68;body.add(hips);
for(const s of [-1,1]){const sh=new THREE.Mesh(new THREE.SphereGeometry(.062,16,12),shirt);sh.scale.set(1,.85,.9);sh.position.set(s*.168,1.43,0);sh.castShadow=true;body.add(sh);}
// limbs with elbows and knees
function limbSeg(prof,mat){return lathe(prof.map(([r,y])=>[r,-y]).reverse(),mat,18);}
function makeArm(s){const g=new THREE.Group();g.position.set(s*.19,1.44,0);
  g.add(limbSeg([[.044,0],[.046,.06],[.041,.16],[.036,.27],[.034,.29]],skin));
  const sl=limbSeg([[.06,0],[.06,.05],[.056,.15],[.055,.17]],shirt);g.add(sl);
  const el=new THREE.Group();el.position.y=-.285;g.add(el);const ej=new THREE.Mesh(new THREE.SphereGeometry(.034,14,10),skin);el.add(ej);
  el.add(limbSeg([[.034,0],[.038,.06],[.032,.16],[.025,.24],[.024,.25]],skin));
  const hand=new THREE.Group();hand.position.y=-.25;el.add(hand);
  const palm=new THREE.Mesh(rboxGeo(.022,.085,.065,.01),skin);palm.position.y=-.045;palm.rotation.y=Math.PI/2*0;palm.castShadow=true;hand.add(palm);
  for(let f=0;f<4;f++){const fz=-.022+f*.0145;const fg=new THREE.Group();fg.position.set(0,-.085,fz);fg.rotation.x=0;const ph=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.007,.04,4,8):new THREE.CylinderGeometry(.007,.006,.05,8),skin);ph.position.y=-.025;fg.add(ph);fg.rotation.z=s*-.25;hand.add(fg);}
  const th=new THREE.Mesh(new THREE.CylinderGeometry(.009,.007,.045,8),skin);th.position.set(s*-.0,-.04,.04);th.rotation.x=-.7;hand.add(th);
  g.userData={el,hand};return g;}
const armL=makeArm(-1),armR=makeArm(1);body.add(armL,armR);
function makeLeg(s){const g=new THREE.Group();g.position.set(s*.085,.87,0);
  g.add(limbSeg([[.074,0],[.072,.1],[.062,.28],[.05,.42],[.048,.43]],skin));
  g.add(limbSeg([[.088,-.02],[.088,.08],[.083,.22],[.082,.25]],shorts));
  const kn=new THREE.Group();kn.position.y=-.43;g.add(kn);kn.add(new THREE.Mesh(new THREE.SphereGeometry(.048,14,10),skin));
  const shin=limbSeg([[.047,0],[.053,.09],[.05,.16],[.038,.3],[.03,.38],[.03,.39]],skin);kn.add(shin);shin.scale.z=1.05;
  const ft=new THREE.Group();ft.position.y=-.4;kn.add(ft);
  const foot=new THREE.Mesh(rboxGeo(.075,.05,.22,.022),skin);foot.position.set(0,-.025,.05);foot.castShadow=true;ft.add(foot);
  const sole=new THREE.Mesh(rboxGeo(.09,.015,.26,.006),soleM);sole.position.set(0,-.055,.05);sole.castShadow=true;ft.add(sole);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(.04,.005,6,16,Math.PI),strapM);strap.position.set(0,-.045,.08);strap.rotation.y=Math.PI/2;strap.rotation.z=0;ft.add(strap);
  g.userData={kn,ft};return g;}
const legL=makeLeg(-1),legR=makeLeg(1);P.add(legL,legR);
P.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
P.add(bagBack);
let walkPh=0;
const SKINS_HEX=['#f0caa6','#d9a57c','#b98258','#8a5a3c','#5e3b26','#3b2519'];const HAIRC_HEX=['#15100c','#3b2416','#7a4a22','#c9a265','#9a958e'];
function setLook(c){skin.color.set(SKINS_HEX[c.skin]);lidM.color.set(SKINS_HEX[c.skin]);headM.color.set('#ffffff');hairM.color.set(HAIRC_HEX[c.hairC]);beardM.color.set(HAIRC_HEX[c.hairC]);for(const k in hairV)hairV[k].visible=k===c.hair;
  beard.visible=c.beard!=='nenhuma';beardFull.visible=c.beard==='cheia';beardShort.visible=c.beard==='curta';drawFace(c);
  const bs={P:.92,M:1,G:1.12}[c.build]||1;body.scale.x=bs;legL.position.x=-.085*bs;legR.position.x=.085*bs;}
setLook({skin:3,hairC:0,hair:'curto',beard:'curta',build:'M'});
function poseP(moving,dt){P.position.set(S.x,0,S.z);P.rotation.y=S.rot;if(moving){walkPh+=dt*7.2;}else walkPh*=.85;const s=Math.sin(walkPh)*(moving?.5:0);
  legL.rotation.x=s;legR.rotation.x=-s;legL.userData.kn.rotation.x=moving?Math.max(0,-Math.sin(walkPh+.6))*.7:0;legR.userData.kn.rotation.x=moving?Math.max(0,Math.sin(walkPh+.6))*.7:0;
  legL.userData.ft.rotation.x=-legL.userData.kn.rotation.x*.3;legR.userData.ft.rotation.x=-legR.userData.kn.rotation.x*.3;
  armL.rotation.x=-s*.6;armR.rotation.x=s*.6;armL.rotation.z=-.08;armR.rotation.z=.08;armL.userData.el.rotation.x=-.18-Math.max(0,s)*.4;armR.userData.el.rotation.x=-.18-Math.max(0,-s)*.4;
  const t=performance.now()/1000;const bob=moving?Math.abs(Math.cos(walkPh))*.018:Math.sin(t*1.6)*.003;body.position.y=bob;headG.position.y=bob;headG.rotation.y=moving?0:Math.sin(t*.35)*.12;body.rotation.y=moving?Math.sin(walkPh)*.05:0;}
