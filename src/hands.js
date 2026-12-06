/* ================= celular realista + mãos ================= */
const PHW=.072,PHH=.152,PHD=.0085;
const scrCv=document.createElement('canvas');scrCv.width=330;scrCv.height=700;
const scrTex=new THREE.CanvasTexture(scrCv);scrTex.encoding=THREE.sRGBEncoding;
let scrMode='off';
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const wallCv=document.createElement('canvas');wallCv.width=330;wallCv.height=700;
{const g=wallCv.getContext('2d'),w=330,h=700;seed=919;const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1d2a3a');gr.addColorStop(.55,'#3c4a58');gr.addColorStop(1,'#8a6a52');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let k=0;k<40;k++)blot(g,rnd()*w,h*.3+rnd()*h*.7,30+rnd()*90,`rgba(${200+rnd()*55|0},${150+rnd()*60|0},${110+rnd()*40|0},.08)`);
 g.fillStyle='rgba(10,14,20,.85)';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=10)g.lineTo(x,h*.8-Math.sin(x*.03)*14-(rnd()*10));g.lineTo(w,h);g.fill();grit(g,w,h,3000,.05);}
function battIcon(g,x,y,pct){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;rrect(g,x,y,30,14,3);g.stroke();g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x+31,y+4,3,6);g.fillStyle=pct<15?'#ff4b3a':'#fff';g.fillRect(x+2,y+2,Math.max(1,26*pct/100),10);}
function drawScreen(mode){scrMode=mode;const g=scrCv.getContext('2d'),w=330,h=700;g.fillStyle='#000';g.fillRect(0,0,w,h);const pct=Math.floor(S.charge);
 if(mode==='charge'){g.textAlign='center';g.fillStyle='rgba(255,255,255,.75)';g.font='600 52px system-ui,sans-serif';g.fillText(pct+'%',w/2,h*.6);
   g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;rrect(g,w/2-50,h*.33,100,46,8);g.stroke();g.fillStyle=pct<15?'#c33':'#3ab45a';g.fillRect(w/2-45,h*.33+5,90*pct/100,36);g.fillRect(w/2+52,h*.33+14,6,18);}
 else if(mode==='lock'||mode==='on'){g.drawImage(wallCv,0,0);if(mode==='on'){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,w,h);scrTex.needsUpdate=true;return;}
   g.fillStyle='#fff';g.font='500 17px system-ui,sans-serif';g.textAlign='left';g.fillText('Sem serviço',22,34);battIcon(g,w-56,21,pct);g.textAlign='right';g.font='500 15px system-ui,sans-serif';g.fillText(pct+'%',w-62,34);
   if(mode==='lock'){const c=clock();g.textAlign='center';g.font='300 92px system-ui,sans-serif';g.fillText(c.hm,w/2,190);g.font='500 19px system-ui,sans-serif';g.fillText(c.date.replace(' de 2041',''),w/2,100);
     g.fillStyle='rgba(255,255,255,.18)';rrect(g,18,260,w-36,74,16);g.fill();g.fillStyle='#fff';g.textAlign='left';g.font='600 16px system-ui,sans-serif';g.fillText('2.548 notificações',34,290);g.font='400 15px system-ui,sans-serif';g.fillStyle='rgba(255,255,255,.75)';g.fillText('Mensagens, chamadas perdidas, alertas',34,315);
     g.fillStyle='rgba(255,255,255,.8)';rrect(g,w/2-60,h-24,120,6,3);g.fill();}}
 else if(mode==='dead'){g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=3;rrect(g,w/2-36,h*.45,72,32,6);g.stroke();g.fillStyle='rgba(200,40,30,.35)';g.fillRect(w/2-31,h*.45+5,6,22);}
 scrTex.needsUpdate=true;}
drawScreen('off');
// textures: scratched back, cracked glass, rounded screen mask
const phBackT=ctex(256,512,(g,w,h)=>{g.fillStyle='#34373b';g.fillRect(0,0,w,h);grit(g,w,h,12000,.05);for(let k=0;k<90;k++){g.strokeStyle=`rgba(255,255,255,${.03+rnd()*.09})`;g.lineWidth=.5+rnd();g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*80,y+(rnd()-.5)*40);g.stroke();}
 for(let k=0;k<8;k++)blot(g,rnd()*w,rnd()*h,20+rnd()*50,'rgba(230,230,230,.05)');for(let k=0;k<5;k++)blot(g,rnd()*w,rnd()*h,8+rnd()*20,'rgba(0,0,0,.25)');
 g.fillStyle='rgba(255,255,255,.07)';g.font='600 22px system-ui';g.textAlign='center';g.fillText('◯',w/2,h*.55);});
phBackT.repeat.set(1/PHW,1/PHH);phBackT.offset.set(.5,.5);
const phBackBump=btex(256,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);grit(g,w,h,14000,.2);for(let k=0;k<60;k++){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.6;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*70,y+(rnd()-.5)*30);g.stroke();}});
phBackBump.repeat.copy(phBackT.repeat);phBackBump.offset.copy(phBackT.offset);
const crackT=ctex(330,700,(g,w,h)=>{g.clearRect(0,0,w,h);const cx=w*.82,cy=h*.88;g.strokeStyle='rgba(255,255,255,.55)';for(let k=0;k<14;k++){g.lineWidth=.6+rnd()*1.2;g.beginPath();g.moveTo(cx,cy);let x=cx,y=cy;const a=Math.PI+rnd()*Math.PI*1.1-.3;for(let s=0;s<9;s++){x+=Math.cos(a+(rnd()-.5)*.6)*(18+rnd()*30);y+=Math.sin(a+(rnd()-.5)*.6)*(18+rnd()*30);g.lineTo(x,y);}g.stroke();}
 for(let r=14;r<60;r+=16){g.lineWidth=.6;g.beginPath();for(let a=0;a<6.3;a+=.35)g.lineTo(cx+Math.cos(a)*r*(1+(rnd()-.5)*.4),cy+Math.sin(a)*r*(1+(rnd()-.5)*.4));g.stroke();}
 grit(g,w,h,800,.12);});
const scrMask=(()=>{const c=document.createElement('canvas');c.width=132;c.height=280;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,132,280);g.fillStyle='#fff';rrect(g,1,1,130,278,16);g.fill();const t=new THREE.CanvasTexture(c);return t;})();
const glassMaskM=new THREE.MeshStandardMaterial({color:0x050506,roughness:.08,metalness:.3,alphaMap:scrMask,transparent:true});
function makePhone(){const g=new THREE.Group();
 const bodyM=M({map:phBackT,bumpMap:phBackBump,bumpScale:.0004,roughness:.42,metalness:.45});const frameM=M({color:0x7b7f85,roughness:.28,metalness:.9});
 const body=new THREE.Mesh(rboxGeo(PHW,PHH,PHD,.0036),[bodyM,frameM]);g.add(body);
 const front=new THREE.Mesh(new THREE.PlaneGeometry(PHW-.0012,PHH-.0012),glassMaskM);front.position.z=PHD/2+.0002;g.add(front);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(PHW-.0048,PHH-.0062),new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:scrTex,roughness:.1,metalness:.15,alphaMap:scrMask,transparent:true}));scr.position.z=PHD/2+.0004;g.add(scr);
 const cr=new THREE.Mesh(new THREE.PlaneGeometry(PHW-.0048,PHH-.0062),new THREE.MeshBasicMaterial({map:crackT,transparent:true,depthWrite:false}));cr.position.z=PHD/2+.0006;g.add(cr);
 const cam1=new THREE.Mesh(rboxGeo(.025,.03,.0022,.0009),M({color:0x232528,roughness:.2,metalness:.6}));cam1.position.set(-.018,.054,-PHD/2-.0007);g.add(cam1);
 const lensM=M({color:0x050608,roughness:.05,metalness:.8}),ringM=M({color:0x9a9ea4,roughness:.25,metalness:.95});
 for(const y of [.061,.047]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.0058,.0058,.0018,20),ringM);r.rotation.x=Math.PI/2;r.position.set(-.022,y,-PHD/2-.0019);g.add(r);const l=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.0012,20),lensM);l.rotation.x=Math.PI/2;l.position.set(-.022,y,-PHD/2-.0026);g.add(l);}
 const fl=new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,.001,10),M({color:0xe8dcb0,roughness:.3}));fl.rotation.x=Math.PI/2;fl.position.set(-.011,.06,-PHD/2-.0019);g.add(fl);
 const btnM=M({color:0x6f7378,roughness:.3,metalness:.9});
 const pw=new THREE.Mesh(new THREE.BoxGeometry(.0014,.016,.0028),btnM);pw.position.set(PHW/2+.0004,.028,0);g.add(pw);
 for(const y of [.045,.026]){const v=new THREE.Mesh(new THREE.BoxGeometry(.0014,.013,.0028),btnM);v.position.set(-PHW/2-.0004,y,0);g.add(v);}
 const port=new THREE.Mesh(new THREE.BoxGeometry(.0085,.0012,.0026),M({color:0x0a0a0a}));port.position.set(0,-PHH/2-.0003,0);g.add(port);
 for(let i=0;i<6;i++){const h=new THREE.Mesh(new THREE.CylinderGeometry(.0006,.0006,.001,6),M({color:0x0a0a0a}));h.position.set(.012+i*.0025,-PHH/2-.0003,0);g.add(h);}
 const ear=new THREE.Mesh(new THREE.BoxGeometry(.012,.0012,.0004),M({color:0x111}));ear.position.set(0,PHH/2-.0045,PHD/2+.0007);g.add(ear);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;}});g.userData.scr=scr;return g;}
// on the desk, charging (replaces the old flat box)
phoneMesh.visible=phoneScr.visible=false;
const deskPhone=makePhone();deskPhone.rotation.set(-Math.PI/2,0,Math.PI+.08);deskPhone.position.set(1.515,deskTopY+PHD/2+.0005,.452);deskPhone.visible=false;roomScene.add(deskPhone);
const wallPlugM=M({color:0xf2f0ea,roughness:.45});
const wallPlug=new THREE.Group();{const b=new THREE.Mesh(rboxGeo(.042,.046,.026,.006),wallPlugM);wallPlug.add(b);}wallPlug.position.set(1.66,.975,.022);wallPlug.visible=false;roomScene.add(wallPlug);
function setDesk(on){deskPhone.visible=cable.visible=wallPlug.visible=on;if(on)drawScreen('charge');}
// the charger in hand (brick with prongs)
function makePlug(){const g=new THREE.Group();const b=new THREE.Mesh(rboxGeo(.042,.026,.046,.006),wallPlugM);g.add(b);for(const x of [-.009,.009]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.018,8),mMetal);p.rotation.x=Math.PI/2;p.position.set(x,0,-.031);g.add(p);}
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.12,6),M({color:0xeeeeee}));c.position.set(0,-.07,.01);g.add(c);return g;}

// ---- hand (origin at the wrist, fingers along +y, palm facing +z)
function makeHand(mat,side){const g=new THREE.Group();const fingers=[];
 const palm=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat);palm.scale.set(.041,.05,.0145);palm.position.set(0,.048,0);g.add(palm);const knuck=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.074,14),mat);knuck.rotation.z=Math.PI/2;knuck.scale.z=1.1;knuck.position.set(0,.086,-.001);g.add(knuck);const heel=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat);heel.scale.set(.032,.022,.014);heel.position.set(0,.012,.002);g.add(heel);
 const pad=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),mat);pad.scale.set(.75,1.1,.45);pad.position.set(side*.022,.03,.008);g.add(pad);
 const lens=[[.044,.028,.022],[.05,.031,.024],[.047,.029,.023],[.037,.023,.019]];
 for(let f=0;f<4;f++){const x=side*(.029-f*.0195);let parent=new THREE.Group();parent.position.set(x,.088-(f===3?.008:0)-(f===0?.003:0),0);g.add(parent);const segs=[];
   for(let s=0;s<3;s++){const L=lens[f][s];const r=.0092-s*.0012-(f===3?.0012:0);const seg=new THREE.Group();if(s>0)seg.position.y=lens[f][s-1];parent.add(seg);
     const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.92,r,L,10),mat);m.position.y=L/2;seg.add(m);const k=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),mat);seg.add(k);
     if(s===2){const tip=new THREE.Mesh(new THREE.SphereGeometry(r*.92,10,8),mat);tip.position.y=L;seg.add(tip);const nail=new THREE.Mesh(new THREE.PlaneGeometry(r*1.3,L*.55),M({color:0xe8c8b8,roughness:.3}));nail.position.set(0,L*.62,-r*.95);nail.rotation.y=Math.PI;seg.add(nail);}
     segs.push(seg);parent=seg;}
   fingers.push(segs);}
 const th=new THREE.Group();th.position.set(side*.036,.02,.006);th.rotation.set(.45,0,side*-.4);g.add(th);const tsegs=[];let tp=th;
 for(let s=0;s<2;s++){const L=s?.028:.036;const seg=new THREE.Group();if(s)seg.position.y=.036;tp.add(seg);const m=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.011,L,10),mat);m.position.y=L/2;seg.add(m);const k=new THREE.Mesh(new THREE.SphereGeometry(.011,10,8),mat);seg.add(k);if(s){const tip=new THREE.Mesh(new THREE.SphereGeometry(.0095,10,8),mat);tip.position.y=L;seg.add(tip);}tsegs.push(seg);tp=seg;}
 // forearm going back from the wrist
 const fa=lathe([[.0,-.62],[.046,-.62],[.047,-.45],[.04,-.3],[.037,-.24],[.033,-.12],[.027,-.03],[.026,0],[0,.004]],mat,18);fa.scale.z=.78;g.add(fa);
 const watchless=new THREE.Mesh(new THREE.TorusGeometry(.031,.002,6,20),M({color:0x3a2a20,roughness:.9}));watchless.rotation.x=Math.PI/2;watchless.position.y=-.02;watchless.scale.y=.78;// elástico de cabelo velho no pulso
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 g.userData={fingers,thumb:tsegs,wrap(){const M2=[.85,1.0,1.0,.6],D=[.75,.8,.8,.8];fingers.forEach((sg,i)=>{sg[0].rotation.x=.04+i*.02;sg[1].rotation.x=M2[i];sg[2].rotation.x=D[i];});th.rotation.set(.55,0,side*-.38);tsegs[0].rotation.x=.12;tsegs[1].rotation.x=.18;},curl(c,pinch=0){th.rotation.set(.45,0,side*-.4);fingers.forEach((sg,i)=>{const cc=i<2?Math.max(c,pinch*.5):c;sg[0].rotation.x=cc*1.2;sg[1].rotation.x=cc*1.45;sg[2].rotation.x=cc*.9;});tsegs[0].rotation.x=c*.4+pinch*.5;tsegs[1].rotation.x=c*.5+pinch*.4;}};
 return g;}
skin.map=ctex(256,256,(g,w,h)=>{g.fillStyle='#f4f0ee';g.fillRect(0,0,w,h);for(let k=0;k<90;k++)blot(g,rnd()*w,rnd()*h,6+rnd()*26,rnd()<.5?'rgba(190,90,80,.10)':'rgba(120,90,70,.10)');grit(g,w,h,5000,.06);},3,3);
skin.bumpMap=btex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let k=0;k<6000;k++){g.fillStyle=`rgba(0,0,0,${.15+rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,1,1);}for(let k=0;k<40;k++){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.7;g.beginPath();const y=rnd()*h,x=rnd()*w;g.moveTo(x,y);g.lineTo(x+20+rnd()*30,y+(rnd()-.5)*4);g.stroke();}},3,3);
skin.bumpScale=.0005;skin.roughness=.52;skin.needsUpdate=true;
const fpRig=new THREE.Group();fpRig.visible=false;
const fpHand=makeHand(skin,1);fpRig.add(fpHand);
const fpPhone=makePhone();fpPhone.position.set(.004,.093,.0142);fpPhone.rotation.set(0,0,-Math.PI/2+.245);fpPhone.visible=false;fpHand.add(fpPhone);
const fpPlug=makePlug();fpPlug.position.set(-.012,.115,.012);fpPlug.rotation.set(-Math.PI/2,0,0);fpPlug.visible=false;fpHand.add(fpPlug);
roomScene.add(fpRig);

// ---- first-person animation player
const _v3=new THREE.Vector3(),_q1=new THREE.Quaternion(),_m4=new THREE.Matrix4();
function basisQ(F,N){const y=new THREE.Vector3(...F).normalize();let z=new THREE.Vector3(...N);z.sub(y.clone().multiplyScalar(z.dot(y))).normalize();const x=new THREE.Vector3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
const POSE={rest:{cam:[.3,-.62,-.3],F:[0,1,.2],N:[0,0,1],curl:.35},
 reach:{F:[-.25,.8,-1],N:[0,-1,.6],curl:.25},pinch:{F:[-.2,.7,-1],N:[-.9,-.4,0],curl:.55,pinch:.9},
 hold:{cam:[.012,-.03,-.25],F:[-1,.25,0],N:[0,.06,1],curl:.32},holdLow:{cam:[.07,-.2,-.31],F:[-1,.4,.2],N:[0,-.25,1],curl:.32},
 plug:{F:[-.1,.55,-1],N:[-1,0,0],curl:.75,pinch:.5}};
let fpA=null;const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const GRIP=new THREE.Vector3(0,.09,.016);
function gripToWrist(at,qW){return at.clone().sub(GRIP.clone().applyQuaternion(qW));}
function fpPlay(steps,onEnd){S.phase='anim';ui();fpRig.visible=true;fpPhone.visible=fpPhone.visible||false;
 if(!fpA){const qW=cam.quaternion.clone().multiply(basisQ(POSE.rest.F,POSE.rest.N));fpHand.quaternion.copy(qW);fpHand.position.copy(gripToWrist(cam.localToWorld(new THREE.Vector3(...POSE.rest.cam)),qW));}
 fpA={steps,i:-1,t:0,onEnd};fpNext();}
function fpNext(){const a=fpA;if(a.cur&&a.cur.end)a.cur.end();a.i++;if(a.i>=a.steps.length){fpRig.visible=false;fpA=null;S.phase='play';ui();a.onEnd&&a.onEnd();return;}
 const s=a.cur=a.steps[a.i];a.t=0;s.p0=fpHand.position.clone();s.q0=fpHand.quaternion.clone();s.c0=fpHand.userData.c||0;s.pi0=fpHand.userData.pi||0;s.r0=S.rot;s.pt0=S.pitch;
 if(s.look){const dx=s.look[0]-S.x,dy=s.look[1]-1.58,dz=s.look[2]-S.z;s.r1=Math.atan2(dx,dz);let d=s.r1-S.rot;d=Math.atan2(Math.sin(d),Math.cos(d));s.r1=S.rot+d;s.pt1=Math.atan2(dy,Math.hypot(dx,dz));}
 if(s.on)s.on();}
function fpTick(dt){if(!fpA)return;const a=fpA,s=a.cur;a.t+=dt;const k=Math.min(1,a.t/s.d),e=ease(k);
 if(s.look){S.rot=s.r0+(s.r1-s.r0)*e;S.pitch=s.pt0+(s.pt1-s.pt0)*e;fpCam(false);}
 const P0=POSE[s.pose]||{};const F=s.F||P0.F,N=s.N||P0.N;
 if(F){const qT=cam.quaternion.clone().multiply(basisQ(F,N));fpHand.quaternion.copy(s.q0).slerp(qT,e);}
 const at=s.at?new THREE.Vector3(...s.at):(s.cam||P0.cam)?cam.localToWorld(new THREE.Vector3(...(s.cam||P0.cam))):null;
 if(at){const target=gripToWrist(at,fpHand.quaternion);fpHand.position.copy(s.p0).lerp(target,e);}
 const c=s.curl??P0.curl??s.c0,pi=s.pinch??P0.pinch??0;const cc=s.c0+(c-s.c0)*e,pp=s.pi0+(pi-s.pi0)*e;fpHand.userData.curl(cc,pp);fpHand.userData.c=cc;fpHand.userData.pi=pp;
 if(k>=1)fpNext();}

// ---- third-person: arm to the pocket, phone up to the face
const tpPhone=makePhone();tpPhone.visible=false;armR.userData.hand.add(tpPhone);tpPhone.position.set(-.012,-.075,.03);tpPhone.rotation.set(Math.PI/2+.25,Math.PI,0);
let tpA=null;// {dir:1 open/-1 close, t}
const TP_POCKET={ax:.22,az:.2,el:-.35},TP_UP={ax:-.8,az:-.38,el:-2.25};
let tpCamFrom=null,tpOver=null;const LR_REST={down:1.25,fwd:0,in:0,el:.25,wr:0,grip:0},LR_POCKET={down:1.42,fwd:.32,in:-.1,el:.55,wr:0,grip:.6},LR_UP={down:.7,fwd:-1.0,in:.55,el:2.15,wr:-.3,grip:1};
const lrLerp=(a,b,k)=>{const o={};for(const n in a)o[n]=a[n]+(b[n]-a[n])*k;return o;};
function tpEye(){P.updateMatrixWorld(true);const e=P.localToWorld(new THREE.Vector3(0,1.63,.09));const l=P.localToWorld(new THREE.Vector3(0,1.55,1));return {e,q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(e,l,new THREE.Vector3(0,1,0)))};}
function tpSetPose(pose,k){armR.rotation.x=pose.ax;armR.rotation.z=pose.az;armR.userData.el.rotation.x=pose.el;armR.userData.hand.rotation.set(0,-.9*k,0);headG.rotation.x=.3*k;headG.rotation.y=0;}
function tpPov(on){if(LOLA)LOLA.visible=!on;else headG.visible=!on;armR.visible=!on;fpHolding=on;fpPhone.visible=on;fpRig.visible=on;if(on)tpPhone.visible=false;}
function tpPhoneTick(dt){if(!tpA||tpA.hold)return;const a=tpA;a.t+=dt;const T1=.45,T2=1.1,T3=1.55;
 const t=a.dir>0?a.t:(T3-a.t);let pose,k=0,ck=0;
 if(t<T1){const e=ease(Math.max(0,t)/T1);pose={ax:.08+(TP_POCKET.ax-.08)*e,az:.08+(TP_POCKET.az-.08)*e,el:-.18+(TP_POCKET.el+.18)*e};tpOver={r:lrLerp(LR_REST,LR_POCKET,e),grip:0,head:0};tpPhone.visible=t>T1*.8;}
 else{k=ease(Math.min(1,(t-T1)/(T2-T1)));pose={ax:TP_POCKET.ax+(TP_UP.ax-TP_POCKET.ax)*k,az:TP_POCKET.az+(TP_UP.az-TP_POCKET.az)*k,el:TP_POCKET.el+(TP_UP.el-TP_POCKET.el)*k};tpPhone.visible=true;tpOver={r:lrLerp(LR_POCKET,LR_UP,k),grip:1,head:.35*k};ck=ease(Math.max(0,Math.min(1,(t-T2+.15)/(T3-T2+.15))));}
 tpSetPose(pose,k);
 if(!tpCamFrom)tpCamFrom={p:cam.position.clone(),q:cam.quaternion.clone()};
 const E=tpEye();cam.position.copy(tpCamFrom.p).lerp(E.e,ck);cam.quaternion.copy(tpCamFrom.q).slerp(E.q,ck);
 tpPov(ck>.92);
 if(a.t>=T3){const d=a.dir,cb=a.onEnd;a.onEnd=null;if(d<0){tpA=null;tpOver=null;tpPov(false);tpPhone.visible=false;tpCamFrom=null;headG.rotation.x=0;armR.userData.hand.rotation.set(0,0,0);camKey='';pickCam();S.phase='play';ui();}else{a.hold=true;}cb&&cb();}}
function tpHold(){if(tpA&&tpA.hold){tpSetPose(TP_UP,1);tpOver={r:LR_UP,grip:1,head:.35};const E=tpEye();cam.position.copy(E.e);cam.quaternion.copy(E.q);tpPov(true);}}

// ---- the phone screen overlay follows the 3D screen
function phoneRect(){const ph=fpPhone.visible?fpPhone:tpPhone;const scr=ph.userData.scr;scr.updateMatrixWorld(true);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){_v3.set(sx*(PHW-.0048)/2,sy*(PHH-.0062)/2,0);scr.localToWorld(_v3);_v3.project(cam);const X=(_v3.x+1)/2*innerWidth,Y=(1-_v3.y)/2*innerHeight;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
 return {x0,y0,x1,y1};}
function placePhoneUI(){const el=$('#mPhone .phone');if($('#mPhone').hidden)return;const r=phoneRect();const h=r.y1-r.y0,w=r.x1-r.x0;const s=Math.min(h/700,w/330);el.style.transform=`translate(${(r.x0+r.x1)/2-165*s}px,${(r.y0+r.y1)/2-350*s}px) scale(${s})`;}

// ---- open / close
let phoneBusy=false;
function phoneOpen(){if(phoneBusy)return;phoneBusy=true;sfx('soft');drawScreen(S.charge<1?'dead':'lock');
 const done=()=>{phoneBusy=false;if(S.charge<1){say('Aperto o botão de ligar. A tela não acende.','Sem bateria. Preciso carregar.');onDone=()=>phoneClose(true);return;}
   drawScreen('on');ptab='inicio';$('#mPhone').hidden=false;renderPhone();placePhoneUI();};
 if(VIEW==='fp'){fpPhone.visible=true;fpPlay([{pose:'holdLow',d:.45,cam:[.2,-.42,-.32]},{pose:'hold',d:.55}],()=>{S.phase='play';fpRig.visible=true;fpHolding=true;done();});}
 else{S.phase='anim';ui();tpCamFrom=null;tpA={dir:1,t:0,onEnd:()=>{S.phase='play';done();}};}}
let fpHolding=false;
function phoneClose(silent){if(phoneBusy)return;$('#mPhone').hidden=true;phoneBusy=true;drawScreen('off');
 const fin=()=>{phoneBusy=false;fpPhone.visible=false;if(VIEW!=='fp'){fpRig.visible=false;fpHolding=false;}if(!silent)afterPhone();};
 if(VIEW==='fp'){fpHolding=false;fpPlay([{pose:'holdLow',d:.35},{pose:'rest',d:.4}],fin);}
 else if(tpA){S.phase='anim';ui();tpA.dir=-1;tpA.t=0;tpA.hold=false;tpA.onEnd=fin;tpCamFrom={p:cam.position.clone(),q:cam.quaternion.clone()};const k0=camKey;camKey='';pickCam();tpCamFrom.p0=tpCamFrom.p;const fixed={p:cam.position.clone(),q:cam.quaternion.clone()};cam.position.copy(tpCamFrom.p);cam.quaternion.copy(tpCamFrom.q);tpCamFrom=fixed;}else fin();}
function fpHoldTick(){if(!fpHolding||fpA)return;fpRig.visible=true;const t=performance.now()/1000;const qW=cam.quaternion.clone().multiply(basisQ(POSE.hold.F,POSE.hold.N));fpHand.quaternion.copy(qW);
 const at=cam.localToWorld(new THREE.Vector3(POSE.hold.cam[0]+Math.sin(t*.9)*.0012,POSE.hold.cam[1]+Math.sin(t*1.3)*.0012,POSE.hold.cam[2]));fpHand.position.copy(gripToWrist(at,qW));fpHand.userData.wrap();}
let scrAcc=0;
function handsTick(dt){if(VIEW!=='fp'&&!fpA&&!tpA){fpHolding=false;fpRig.visible=false;}fpTick(dt);fpHoldTick();tpPhoneTick(dt);tpHold();placePhoneUI();scrAcc+=dt;if(scrAcc>1){scrAcc=0;if(deskPhone.visible&&S.room==='quarto'&&!fpPhone.visible&&!tpPhone.visible)drawScreen('charge');else if(scrMode==='lock')drawScreen('lock');}}

// ---- backpack / outlet sequences (first person); third person gets a short reach
function tpReach(cb){S.phase='anim';ui();let t=0;const iv=setInterval(()=>{t+=.05;const k=Math.sin(Math.min(1,t/.9)*Math.PI);armR.rotation.x=-1.0*k;armR.userData.el.rotation.x=-.3*k;if(t>=.9){clearInterval(iv);S.phase='play';ui();cb();}},50);}
const BAGP=()=>new THREE.Vector3(W-.17,1.12,2.78);
function seqBag(cb){if(VIEW!=='fp'){tpReach(cb);return;}const b=BAGP();
 fpPlay([{look:[b.x,b.y,b.z],pose:'rest',d:.5},
  {pose:'pinch',at:[b.x-.03,b.y+.17,b.z-.1],d:.6},
  {pose:'pinch',at:[b.x-.03,b.y+.17,b.z+.1],d:.75,on:()=>sfx('zip')},
  {pose:'reach',at:[b.x,b.y+.05,b.z],d:.45,curl:.1},
  {pose:'reach',at:[b.x+.02,b.y,b.z],d:.35,curl:.8,end:()=>{fpPhone.visible=true;drawScreen('off');sfx('soft');}},
  {pose:'hold',d:.8},
  {pose:'hold',d:.7,on:()=>{sfx('click');}},
  {pose:'holdLow',d:.35},{pose:'rest',d:.4,end:()=>{fpPhone.visible=false;}}],cb);}
const OUTLET=new THREE.Vector3(1.66,.975,.02);
function seqPlug(cb){if(VIEW!=='fp'){tpReach(()=>{setDesk(true);cb();});return;}const o=OUTLET;
 fpPlay([{look:[o.x-.05,o.y-.12,o.z],pose:'rest',d:.5,on:()=>{fpPlug.visible=true;}},
  {pose:'plug',at:[o.x,o.y,o.z+.16],d:.65},
  {pose:'plug',at:[o.x,o.y,o.z+.05],d:.35,end:()=>{fpPlug.visible=false;wallPlug.visible=true;cable.visible=true;sfx('click');}},
  {pose:'rest',d:.45,on:()=>{}},
  {pose:'reach',at:[1.53,deskTopY+.16,.47],d:.6,curl:.8,on:()=>{fpPhone.visible=true;drawScreen('off');}},
  {look:[1.52,deskTopY,.45],pose:'reach',at:[1.53,deskTopY+.03,.46],d:.4,curl:.8,end:()=>{fpPhone.visible=false;deskPhone.visible=true;drawScreen('charge');sfx('soft');}},
  {pose:'rest',d:.5,curl:.3}],cb);}
function seqUnplug(cb){if(VIEW!=='fp'){tpReach(()=>{setDesk(false);cb();});return;}
 fpPlay([{look:[1.52,deskTopY,.45],pose:'rest',d:.45},
  {pose:'reach',at:[1.53,deskTopY+.035,.46],d:.6,curl:.15},
  {pose:'reach',at:[1.53,deskTopY+.03,.46],d:.25,curl:.8,end:()=>{deskPhone.visible=false;fpPhone.visible=true;drawScreen(S.charge>=1?'lock':'dead');sfx('pick');}},
  {look:[OUTLET.x,OUTLET.y-.1,OUTLET.z],pose:'holdLow',d:.5,end:()=>{cable.visible=false;wallPlug.visible=false;}},
  {pose:'hold',d:.5},{pose:'hold',d:.7},{pose:'holdLow',d:.3},{pose:'rest',d:.4,end:()=>{fpPhone.visible=false;drawScreen('off');}}],cb);}

/* = lola = */
