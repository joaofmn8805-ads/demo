/* ================= CORREDOR DO 5º ANDAR (cena separada) =================
   Baseado nas fotos: de um lado a parede dos apartamentos (portas, janelinhas altas, eletrocalha perfurada),
   do outro a faixa contínua de janelas de alumínio sobre o peitoril. Piso vinílico cinza-azulado de 30 cm.
   x ao longo do corredor (501 a oeste, 511 a leste), z=0 parede dos apartamentos, z=CW lado das janelas. */
const APW=6.5,CL=11*APW,CW=2.1,CHc=2.6,XB=4*APW+.3;
const APX=k=>(k-1)*APW,DOORX=k=>[APX(k)+4.1,APX(k)+4.95];
const corScene=new THREE.Scene();corScene.background=new THREE.Color(0xb7bcc0);corScene.fog=new THREE.Fog(0xb4b9bd,45,380);
const corSolids=[];const COR={};
scene=corScene;solids=corSolids;
{
 seed=303;
 // ---- textures
 const vinylT=ctex(512,512,(g,w,h)=>{const t=w/4;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=rnd();g.fillStyle=`hsl(205 ${10+v*5}% ${44+v*6}%)`;g.fillRect(i*t,j*t,t,t);for(let k=0;k<140;k++){g.fillStyle=`rgba(${rnd()<.5?20:230},${rnd()<.5?30:235},${rnd()<.5?40:240},.25)`;g.fillRect(i*t+rnd()*t,j*t+rnd()*t,1+rnd()*3,1);}}
  g.strokeStyle='rgba(30,40,50,.6)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*t,0);g.lineTo(i*t,h);g.stroke();g.beginPath();g.moveTo(0,i*t);g.lineTo(w,i*t);g.stroke();}
  for(let k=0;k<10;k++)blot(g,rnd()*w,rnd()*h,30+rnd()*80,'rgba(60,55,45,.18)');grit(g,w,h,3000,.12);},CL/1.2,CW/1.2);
 const corWall=(peel)=>ctex(1024,512,(g,w,h)=>{g.fillStyle='#e4e2dc';g.fillRect(0,0,w,h);grit(g,w,h,9000,.05);for(let k=0;k<22;k++)blot(g,rnd()*w,rnd()*h,30+rnd()*90,`rgba(120,110,90,${.05+rnd()*.08})`);
  const gr=g.createLinearGradient(0,h*.78,0,h);gr.addColorStop(0,'rgba(90,75,55,0)');gr.addColorStop(1,'rgba(90,75,55,.4)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(peel)for(let k=0;k<5;k++){const x=rnd()*w,y=h*.68+rnd()*h*.18,ww=40+rnd()*160,hh=20+rnd()*80;g.fillStyle='#c9b48c';g.beginPath();g.moveTo(x,y+hh);for(let s=0;s<=10;s++)g.lineTo(x+ww*s/10,y+rnd()*hh*.6);g.lineTo(x+ww,h);g.lineTo(x,h);g.fill();g.strokeStyle='rgba(60,45,30,.5)';g.stroke();}
  g.strokeStyle='rgba(70,60,50,.25)';for(let k=0;k<6;k++){g.beginPath();let x=rnd()*w,y=rnd()*h*.6;g.moveTo(x,y);for(let s=0;s<8;s++){x+=(rnd()-.5)*30;y+=rnd()*30;g.lineTo(x,y);}g.stroke();}},4,1);
 const wT=corWall(true);wT.repeat.set(1/4.4,1/2.2);
 const wallM=M({map:wT,bumpMap:wallBump,bumpScale:.006});
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(CL,CW),M({map:vinylT,roughness:.32,bumpMap:floorBump(CL/1.2,CW/1.2),bumpScale:.004}));fl.rotation.x=-Math.PI/2;fl.position.set(CL/2,0,CW/2);fl.receiveShadow=true;scene.add(fl);
 const ceT=ceilT.clone();ceT.needsUpdate=true;ceT.repeat.set(CL/2.5,1);
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(CL,CW),M({map:ceT,color:0xf2f2ee}));ce.rotation.x=Math.PI/2;ce.position.set(CL/2,CHc,CW/2);ce.receiveShadow=true;scene.add(ce);
 // apartment wall with door openings
 let px=0;for(let k=1;k<=11;k++){const [a,b]=DOORX(k);wallPiece(wallM,px,a,0,CHc,'z',0,1);wallPiece(wallM,a,b,2.1,CHc,'z',0,1);px=b;}wallPiece(wallM,px,CL,0,CHc,'z',0,1);
 wallPiece(wallM,0,CW,0,CHc,'x',0,1);wallPiece(wallM,0,CW,0,CHc,'x',CL,-1);
 // window side: parapet + strip above
 const parM=M({map:corWall(false),bumpMap:wallBump,bumpScale:.006});parM.map.repeat.set(1/4.4,1/2.2);
 wallPiece(parM,0,CL,0,1.05,'z',CW,-1);wallPiece(parM,0,CL,2.52,CHc,'z',CW,-1);
 bx(CL,.04,.26,M({color:0xd6d4cc,roughness:.6}),0,1.05,CW-.12);
 const skM=M({color:0x6f6a60,roughness:.8});bx(CL,.08,.012,skM,0,0,0);bx(CL,.08,.012,skM,0,0,CW-.012);
 // aluminium window frames (instanced): mullions, rails, top-hung sashes tilted out, glass
 const alu=M({color:0xc6cacc,roughness:.35,metalness:.75});
 const nb=Math.round(CL/(APW/6));const bw=CL/nb;
 const mull=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,1.47,.07),alu,nb+1);const dmy=new THREE.Object3D();
 for(let i=0;i<=nb;i++){dmy.position.set(i*bw,1.05+1.47/2,CW+.02);dmy.rotation.set(0,0,0);dmy.scale.set(1,1,1);dmy.updateMatrix();mull.setMatrixAt(i,dmy.matrix);}mull.castShadow=true;scene.add(mull);
 for(const y of [1.09,1.86,2.5])bx(CL,.04,.07,alu,0,y-.02,CW-.015);
 const sashShape=new THREE.Shape();const sw=bw-.06,shh=.62;sashShape.moveTo(-sw/2,-shh/2);sashShape.lineTo(sw/2,-shh/2);sashShape.lineTo(sw/2,shh/2);sashShape.lineTo(-sw/2,shh/2);sashShape.lineTo(-sw/2,-shh/2);
 const hole=new THREE.Path();const fr=.035;hole.moveTo(-sw/2+fr,-shh/2+fr);hole.lineTo(-sw/2+fr,shh/2-fr);hole.lineTo(sw/2-fr,shh/2-fr);hole.lineTo(sw/2-fr,-shh/2+fr);hole.lineTo(-sw/2+fr,-shh/2+fr);sashShape.holes.push(hole);
 const sashG=new THREE.ExtrudeGeometry(sashShape,{depth:.025,bevelEnabled:false});sashG.translate(0,-shh/2,0);
 const glassT=ctex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let k=0;k<20;k++)blot(g,rnd()*w,rnd()*h,10+rnd()*40,'rgba(120,110,90,.5)');grit(g,w,h,1500,.3);});
 const glassM=new THREE.MeshStandardMaterial({color:0xcfd8dc,map:glassT,transparent:true,opacity:.18,roughness:.1,metalness:.2,depthWrite:false,side:THREE.DoubleSide});
 const paneG=new THREE.PlaneGeometry(sw-.05,shh-.05);paneG.translate(0,-shh/2,0);
 const sashes=new THREE.InstancedMesh(sashG,alu,nb*2),panes=new THREE.InstancedMesh(paneG,glassM,nb*2);let si=0;COR.broken=[];
 for(let i=0;i<nb;i++){const cx=i*bw+bw/2;for(const [top,base] of [[2.48,0],[1.84,1]]){let tilt=base===0?.42:(i%3===1?.5:(i%3===2?.18:0));if(rnd()<.06)tilt=.9;
   dmy.position.set(cx,top,CW+.02);dmy.rotation.set(-tilt,0,0);dmy.scale.set(1,1,1);dmy.updateMatrix();sashes.setMatrixAt(si,dmy.matrix);
   const broken=rnd()<.12;dmy.scale.set(broken?0:1,broken?0:1,1);dmy.updateMatrix();panes.setMatrixAt(si,dmy.matrix);if(broken)COR.broken.push([cx,top]);si++;}}
 sashes.castShadow=true;scene.add(sashes,panes);
 // stays (braços) for tilted sashes, columns every apartment
 for(let k=0;k<=11;k++){bx(.3,1.47,.3,M({color:0xe0ded6,roughness:.8}),APX(k+1)-.15,1.05,CW-.05);}
 // shards of glass on the floor under broken panes
 for(const [cx] of COR.broken.slice(0,10)){for(let n=0;n<5;n++){const sh=new THREE.Mesh(new THREE.PlaneGeometry(.04+rnd()*.08,.03+rnd()*.06),glassM);sh.rotation.set(-Math.PI/2,0,rnd()*3);sh.position.set(cx+(rnd()-.5)*.8,.004,CW-.3-rnd()*.5);scene.add(sh);}}
 // ceiling: conduits, perforated cable tray, fluorescent fixtures (off), smoke detectors
 const condM=M({color:0xd9d9d4,roughness:.5,metalness:.3});
 for(const z of [.75,.95]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,CL,8),condM);c.rotation.z=Math.PI/2;c.position.set(CL/2,CHc-.03,z);scene.add(c);}
 const perfT=ctex(256,64,(g,w,h)=>{g.fillStyle='#d8d8d2';g.fillRect(0,0,w,h);g.fillStyle='#3a3a3a';for(let x=6;x<w;x+=12)for(let y=6;y<h;y+=12){g.beginPath();g.arc(x,y,3,0,7);g.fill();}grit(g,w,h,800,.2);},CL/1.2,1);
 const tray=new THREE.Mesh(new THREE.BoxGeometry(CL,.09,.16),[M({color:0xcfcfc8}),M({color:0xcfcfc8}),M({map:perfT,roughness:.6,metalness:.3}),M({map:perfT}),M({map:perfT}),M({map:perfT})]);tray.position.set(CL/2,CHc-.16,.1);scene.add(tray);
 const fixT=ctex(256,64,(g,w,h)=>{g.fillStyle='#e8e4d6';g.fillRect(0,0,w,h);for(let k=0;k<14;k++)blot(g,rnd()*w,rnd()<.5?2:h-2,10+rnd()*20,'rgba(140,80,30,.6)');grit(g,w,h,600,.2);});
 const fixM=M({map:fixT,roughness:.6});
 for(let x=3;x<CL;x+=5.4){const f=new THREE.Mesh(new THREE.BoxGeometry(1.25,.07,.16),fixM);f.position.set(x,CHc-.33,1.05);f.castShadow=true;scene.add(f);for(const dx of [-.5,.5]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.29,4),mBlack);r.position.set(x+dx,CHc-.16,1.05);scene.add(r);}const tb=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,1.18,8),M({color:0xd5d6d0,roughness:.3}));tb.rotation.z=Math.PI/2;tb.position.set(x,CHc-.375,1.05);scene.add(tb);}
 for(let x=6;x<CL;x+=11)cyl(.05,.04,M({color:0xe6e6e0}),x,CHc-.04,.85,16);
 // emergency lights (battery), blinking orange
 COR.emM=new THREE.MeshBasicMaterial({color:0xff8a30});COR.emL=[];
 for(let k=1;k<=11;k+=2){const x=APX(k)+2.4;bx(.26,.08,.07,M({color:0xe8e6df}),x-.13,2.32,.01);const lamp=new THREE.Mesh(new THREE.BoxGeometry(.2,.03,.02),COR.emM);lamp.position.set(x,2.33,.085);scene.add(lamp);const pl=new THREE.PointLight(0xff8a30,0,3.2,2);pl.position.set(x,2.2,.4);scene.add(pl);COR.emL.push(pl);}
 // doors, numbers, transoms, high windows, shaft hatches
 const doorCols=[0x2f5c96,0x8b9298,0x8b9298,0x2f5c96,0x7f8c94,0x8b9298,0x2f5c96,0x8b9298,0x6f7f8c,0x8b9298,0x2f5c96];
 const doorT=ctex(128,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let k=0;k<30;k++)blot(g,rnd()*w,rnd()*h,8+rnd()*30,'rgba(90,80,70,.25)');for(let k=0;k<10;k++){g.fillStyle='rgba(200,190,170,.7)';g.fillRect(rnd()*w,h*.6+rnd()*h*.4,2+rnd()*10,1+rnd()*5);}grit(g,w,h,2500,.15);});
 const frameM=M({color:0xd8cdb0,roughness:.6});
 COR.doors={};
 for(let k=1;k<=11;k++){const [a,b]=DOORX(k);const dm=M({map:doorT,color:doorCols[k-1],roughness:.6});
  const leaf=new THREE.Mesh(new THREE.BoxGeometry(b-a-.02,2.08,.04),dm);leaf.position.set((a+b)/2,1.04,.0);leaf.castShadow=true;leaf.receiveShadow=true;scene.add(leaf);COR.doors[k]=leaf;
  bx(.06,2.16,.06,frameM,a-.06,0,-.03);bx(.06,2.16,.06,frameM,b,0,-.03);bx(b-a+.12,.06,.06,frameM,a-.06,2.1,-.03);
  const hd=new THREE.Mesh(new THREE.BoxGeometry(.11,.02,.03),mMetal);hd.position.set(a+.1,1.02,.04);scene.add(hd);
  const nT=ctex(128,48,(g,w,h)=>{g.fillStyle='#c9b98a';g.fillRect(0,0,w,h);g.fillStyle='#2a2418';g.font='bold 34px Archivo Narrow, sans-serif';g.textAlign='center';g.fillText('5'+String(k).padStart(2,'0'),w/2,38);});
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.12,.045),M({map:nT,roughness:.4,metalness:.3}));np.position.set((a+b)/2,1.62,.025);scene.add(np);
  const tr=new THREE.Mesh(new THREE.PlaneGeometry(b-a,.3),M({color:0x3a4248,roughness:.2,metalness:.3}));tr.position.set((a+b)/2,2.33,.004);scene.add(tr);
  for(const wx of [APX(k)+.9,APX(k)+2.4]){bx(.9,.48,.05,M({color:0xb9b6ae,roughness:.6}),wx,1.98,0);const gl=new THREE.Mesh(new THREE.PlaneGeometry(.8,.4),M({color:0x47515a,roughness:.25,metalness:.3}));gl.position.set(wx+.45,2.22,.052);scene.add(gl);for(let l=0;l<4;l++)bx(.8,.012,.03,alu,wx+.05,2.05+l*.1,.05);}
  if(k%2===0){bx(.42,.8,.02,M({color:0x5d6166,roughness:.5,metalness:.4}),APX(k)+5.55,.22,0);for(let l=0;l<9;l++)bx(.38,.01,.022,M({color:0x3f4246}),APX(k)+5.57,.28+l*.08,0);}}
 // extinguishers + signs
 for(const x of [APX(5)+5.9,APX(8)+5.9,CL-1.0]){cyl(.075,.5,M({color:0xb1221a,roughness:.4}),x,1.0,.1,18);cyl(.025,.05,mBlack,x,1.5,.1,8);bx(.03,.25,.02,mBlack,x+.05,1.15,.1);const sg=new THREE.Mesh(new THREE.PlaneGeometry(.2,.28),M({color:0xc8241c,roughness:.7}));sg.position.set(x,1.85,.005);scene.add(sg);}
 // bench (concrete), water jug, dried plant at the end, end door + electrical box, floor markings
 rbox(.62,.42,.42,.02,M({color:0x8c8378,roughness:.95}),APX(6)+1.3,0,.08);corSolids.push([APX(6)+1.28,.06,APX(6)+1.94,.52]);
 {const jm=new THREE.MeshStandardMaterial({color:0x3a7fc0,transparent:true,opacity:.75,roughness:.25});cyl(.14,.4,jm,APX(9)+5.7,0,.25,18);cyl(.14,.06,jm,APX(9)+5.7,.4,.25,18,.06);corSolids.push([APX(9)+5.55,.1,APX(9)+5.85,.4]);}
 {const pot=cyl(.17,.3,M({color:0x6a5a4a,roughness:.9}),CL-.45,0,.35,16,.2);const dry=M({color:0x6b5a3a,roughness:1,side:THREE.DoubleSide});for(let n=0;n<9;n++){const lf=new THREE.Mesh(new THREE.PlaneGeometry(.08,.45),dry);lf.position.set(CL-.45+(rnd()-.5)*.15,.55+rnd()*.2,.35+(rnd()-.5)*.15);lf.rotation.set((rnd()-.5)*.8,rnd()*3,(rnd()-.5)*1.2);scene.add(lf);}corSolids.push([CL-.65,.15,CL,.55]);}
 {const ed=M({map:doorT,color:0x8b9298});const d=new THREE.Mesh(new THREE.BoxGeometry(.04,2.08,.9),ed);d.position.set(CL-.02,1.04,1.05);scene.add(d);bx(.06,.45,.32,M({color:0x9da1a3,metalness:.5,roughness:.4}),CL-.06,1.85,.2);
  const ch=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,6,12),mMetal);ch.position.set(CL-.05,1.0,.7);ch.rotation.y=Math.PI/2;scene.add(ch);}
 bx(.6,.003,1.0,M({color:0xc9a23a,roughness:.6}),CL-2.2,0,.55);bx(.3,.004,1.0,M({color:0xa8402c,roughness:.6}),CL-2.05,0,.55);
 // debris: dry leaves and papers blown in through the broken windows
 const leafM=M({color:0x7a6a42,roughness:1,side:THREE.DoubleSide});const papM=M({color:0xd8d2c0,roughness:1,side:THREE.DoubleSide});
 for(let n=0;n<160;n++){const x=XB+.6+rnd()*(CL-XB-1),z=.1+rnd()*(CW-.2);const isP=rnd()<.15;const m=new THREE.Mesh(new THREE.PlaneGeometry(isP?.2:.05,isP?.15:.035),isP?papM:leafM);m.rotation.set(-Math.PI/2+(rnd()-.5)*.3,0,rnd()*6);m.position.set(x,.004+rnd()*.004,z);scene.add(m);}
 edgeAO(CL,CW,.002,false,.5);
 // ---- barricade between 504 and 505
 {const bxm=(w,h,d,c,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(rboxGeo(w,h,d,Math.min(.02,w/3,h/3,d/3)),M({color:c,roughness:.9}));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;};
  const matT=fabricTex('#c9c3b0','rgba(90,80,60,.15)',4,10);const mattM=M({map:matT,roughness:1});
  for(const [z,ry,rz] of [[.45,.15,.25],[1.25,-.2,-.18],[1.7,.1,.12]]){const m=new THREE.Mesh(rboxGeo(.16,1.85,.85,.06),mattM);m.position.set(XB-.25,1.0,z);m.rotation.set(0,ry,rz);m.castShadow=true;scene.add(m);}
  bxm(.5,.75,1.1,0x7a5a3c,XB-.55,.38,.6,0,.2,0);bxm(.45,1.6,.6,0xcfcbbf,XB-.45,.8,1.55,0,-.3,.08);bxm(.7,.05,.7,0x9a6e5a,XB-.6,1.45,.9,.5,.4,.3);
  for(let n=0;n<4;n++){const g=new THREE.Mesh(new THREE.BoxGeometry(.02,1.4,1.0),M({color:0x555a5e,metalness:.6,roughness:.5,wireframe:true}));g.position.set(XB-.05-n*.08,.9+n*.2,.4+n*.4);g.rotation.set(.1*n,.2,0);scene.add(g);}
  for(let n=0;n<6;n++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.0,6),mBlack);l.position.set(XB-.3+rnd()*.2,1.4+rnd()*.6,.3+rnd()*1.5);l.rotation.set(rnd()*3,rnd()*3,rnd()*3);scene.add(l);}
  bxm(.6,.45,.5,0x3a3a3a,XB-.4,2.05,1.0,.2,.1,.1);bxm(.55,.3,.9,0x6a4a3a,XB-.6,.15,1.5);}
 corSolids.push([0,0,XB+.05,CW]);
 // ---- outside: overcast sky, the campus, the tower, trees
 const skyT=ctex(1024,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#8e959b');gr.addColorStop(.5,'#c3c7c9');gr.addColorStop(1,'#d9dbd8');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let k=0;k<260;k++){const y=rnd()*h*.5,x=rnd()*w;blot(g,x,y,30+rnd()*120,`rgba(${rnd()<.6?110:230},${rnd()<.6?115:232},${rnd()<.6?120:235},.18)`);}},1,1);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(460,32,16),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide,fog:false}));sky.position.set(CL/2,-16,CW);scene.add(sky);
 const GY=-16,GX0=CL/2-300,GZ0=-60,GS=600;
 const groundT=ctex(2048,2048,(g,w,h)=>{const P2=(x,z)=>[(x-GX0)/GS*w,(z-GZ0)/GS*h];g.fillStyle='#3f5a2e';g.fillRect(0,0,w,h);for(let k=0;k<2500;k++){g.fillStyle=`rgba(${30+rnd()*50},${60+rnd()*50},${20+rnd()*30},.35)`;const [x,y]=[rnd()*w,rnd()*h];g.fillRect(x,y,4+rnd()*14,4+rnd()*14);}
  const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,z],i)=>{const [u,v]=P2(x,z);i?g.lineTo(u,v):g.moveTo(u,v);});g.fill();};
  poly([[CL/2-10,95],[CL/2+170,80],[CL/2+190,230],[CL/2+10,215]],'#7f9258');// the big lawn (overgrown)
  poly([[CL/2+20,14],[CL/2+65,14],[CL/2+70,85],[CL/2+25,88]],'#5d5c58');// parking
  poly([[CL/2-80,86],[CL/2+250,70],[CL/2+250,76],[CL/2-80,92]],'#6a6a66');// road
  for(let k=0;k<9;k++){const [u,v]=P2(CL/2+25,20+k*6);g.strokeStyle='rgba(200,170,60,.6)';g.lineWidth=3;g.beginPath();g.moveTo(u,v);g.lineTo(u+60,v);g.stroke();}
  for(let k=0;k<400;k++){blot(g,rnd()*w,rnd()*h,10+rnd()*40,'rgba(20,35,15,.25)');}},1,1);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(GS,GS),M({map:groundT,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(GX0+GS/2,GY,GZ0+GS/2);scene.add(ground);
 // our building's facade below the windows
 bx(CL,16,.4,M({map:corWall(false),color:0xcac6bd}),0,GY,CW+.05);
 // trees (instanced canopies)
 const treeG=new THREE.IcosahedronGeometry(1,1);{const p=treeG.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);v.multiplyScalar(1+(Math.sin(v.x*7)+Math.sin(v.y*9)+Math.sin(v.z*8))*.06);p.setXYZ(i,v.x,v.y,v.z);}treeG.computeVertexNormals();}
 const inZone=(x,z)=>(x>CL/2-12&&x<CL/2+192&&z>78&&z<232)||(x>CL/2+15&&x<CL/2+72&&z>10&&z<92)||(x>CL/2-30&&x<CL/2+15&&z>12&&z<45)||z<10;
 const NT=520;const trees=new THREE.InstancedMesh(treeG,new THREE.MeshStandardMaterial({roughness:.95,flatShading:true}),NT);const col=new THREE.Color();let ti=0;
 for(let tries=0;ti<NT&&tries<6000;tries++){const x=GX0+40+rnd()*(GS-80),z=8+rnd()*360;if(inZone(x,z))continue;const s=3+rnd()*5;dmy.position.set(x,GY+s*.9+2,z);dmy.rotation.set(rnd(),rnd()*6,rnd());dmy.scale.set(s*(1+rnd()*.5),s*(.7+rnd()*.3),s*(1+rnd()*.5));dmy.updateMatrix();trees.setMatrixAt(ti,dmy.matrix);col.setHSL(.24+rnd()*.07,.35+rnd()*.2,.16+rnd()*.12);trees.setColorAt(ti,col);ti++;}
 trees.count=ti;scene.add(trees);
 for(let n=0;n<40;n++){const x=CL/2+rnd()*170,z=90+rnd()*130;const s=1.5+rnd()*2;const t=new THREE.Mesh(treeG,new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.25,.35,.2+rnd()*.1),flatShading:true,roughness:1}));t.position.set(x,GY+s,z);t.scale.set(s,s*.8,s);scene.add(t);}
 // workshop shed with sawtooth roof, right below
 {const roofT=ctex(256,256,(g,w,h)=>{g.fillStyle='#8d8d88';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle=`rgba(0,0,0,${.12+rnd()*.08})`;g.fillRect(x,0,3,h);}for(let k=0;k<30;k++)blot(g,rnd()*w,rnd()*h,10+rnd()*30,'rgba(110,70,30,.35)');},1,1);
  const rM=M({map:roofT,roughness:.6,metalness:.3,side:THREE.DoubleSide});const sx0=CL/2-28,sx1=CL/2+14,sz0=14,nT=8,tw=3.6;
  bx(sx1-sx0,5,nT*tw,M({color:0xdedcd4}),sx0,GY,sz0);
  for(let n=0;n<nT;n++){const pl=new THREE.Mesh(new THREE.PlaneGeometry(sx1-sx0,tw*1.05),rM);pl.position.set((sx0+sx1)/2,GY+5.6,sz0+n*tw+tw/2);pl.rotation.x=-Math.PI/2+.32;scene.add(pl);const gl=new THREE.Mesh(new THREE.PlaneGeometry(sx1-sx0,1.1),M({color:0x2a3034,roughness:.3}));gl.position.set((sx0+sx1)/2,GY+5.6,sz0+n*tw+tw-.05);scene.add(gl);}
  bx(2.6,2.6,2.6,M({color:0xa0533a,roughness:.9}),CL/2+20,GY,62);bx(3,.25,3,M({color:0x8a8a84}),CL/2+19.8,GY+2.6,61.8);}
 // abandoned cars in the parking lot
 for(const [x,z,r] of [[CL/2+30,30,.4],[CL/2+33,36,.35],[CL/2+50,64,-.2]]){const cm=M({color:0xb9b9b2,roughness:.5,metalness:.3});const c=new THREE.Group();c.position.set(x,GY,z);c.rotation.y=r;scene.add(c);const b1=new THREE.Mesh(rboxGeo(1.8,.75,4.3,.2),cm);b1.position.y=.6;c.add(b1);const b2=new THREE.Mesh(rboxGeo(1.6,.6,2.4,.2),cm);b2.position.set(0,1.2,-.2);c.add(b2);const w=new THREE.Mesh(rboxGeo(1.62,.45,2.2,.18),M({color:0x2a3036,roughness:.2}));w.position.set(0,1.22,-.2);c.add(w);}
 // the clock tower (Torre do Relógio) and the white building beyond the trees
 {const twT=ctex(128,1024,(g,w,h)=>{g.fillStyle='#d7c6b4';g.fillRect(0,0,w,h);for(let k=0;k<16;k++){g.fillStyle='rgba(160,120,100,.35)';g.fillRect(14,80+k*58,w-28,40);}g.fillStyle='#efe8de';g.beginPath();g.arc(w/2,40,26,0,7);g.fill();g.strokeStyle='#5a4a40';g.lineWidth=3;g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2,22);g.moveTo(w/2,40);g.lineTo(w/2+12,46);g.stroke();grit(g,w,h,3000,.15);});
  const tw2=new THREE.Mesh(new THREE.BoxGeometry(7,50,3),[M({color:0xc9b8a6}),M({color:0xc9b8a6}),M({color:0xc9b8a6}),M({color:0xc9b8a6}),M({map:twT,roughness:.9}),M({map:twT,roughness:.9})]);tw2.position.set(CL/2-35,GY+25,250);scene.add(tw2);
  const strip=new THREE.Mesh(new THREE.BoxGeometry(1.2,46,3.2),M({color:0xb86a4a,roughness:.9}));strip.position.set(CL/2-31,GY+23,250);scene.add(strip);
  const blT=ctex(512,256,(g,w,h)=>{g.fillStyle='#e9e9e4';g.fillRect(0,0,w,h);g.fillStyle='#4a5560';for(let r=0;r<6;r++)for(let c=0;c<40;c++)g.fillRect(6+c*12.6,20+r*38,8,18);grit(g,w,h,2000,.1);});
  const bl=new THREE.Mesh(new THREE.BoxGeometry(70,22,16),[M({color:0xdedcd6}),M({color:0xdedcd6}),M({color:0xe8e8e4}),M({color:0xdedcd6}),M({map:blT}),M({map:blT})]);bl.position.set(CL/2+75,GY+11,245);scene.add(bl);
  for(let n=0;n<14;n++){const hgt=25+rnd()*45;const b=new THREE.Mesh(new THREE.BoxGeometry(14,hgt,14),M({color:0xc4c6c4}));b.position.set(CL/2+110+n*16+rnd()*6,GY+hgt/2,330+rnd()*40);scene.add(b);}
  // a column of smoke far away, where the city begins
  const smT=ctex(128,512,(g,w,h)=>{for(let k=0;k<60;k++)blot(g,w/2+(rnd()-.5)*40*(1-k/60)+k*.6,h-k*8,20+k*.9,'rgba(70,70,70,.12)');});
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(40,120),new THREE.MeshBasicMaterial({map:smT,transparent:true,depthWrite:false,fog:false}));sm.position.set(CL/2+190,GY+60,400);scene.add(sm);}
 // ---- light: overcast daylight through the windows
 COR.hemi=new THREE.HemisphereLight(0xdfe5ea,0x6d6a5c,.75);scene.add(COR.hemi);
 COR.sun=new THREE.DirectionalLight(0xe9eef2,.55);COR.sun.position.set(0,30,40);COR.sun.castShadow=true;COR.sun.shadow.mapSize.set(1024,1024);const sc=COR.sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;sc.near=1;sc.far=80;COR.sun.shadow.bias=-.0015;scene.add(COR.sun,COR.sun.target);
 COR.fill=new THREE.PointLight(0xdfe5ea,.25,8,1.5);scene.add(COR.fill);
}
scene=roomScene;solids=roomSolids;
function corBlocked(x,z){if(x<PR||x>CL-PR||z<PR||z>CW-.22)return true;for(const [a,b,c,d] of solids)if(x>a-PR&&x<c+PR&&z>b-PR&&z<d+PR)return true;return false;}
function corTick(dt,t){if(S.room!=='corredor')return;const on=(t*.8|0)%2===0;COR.emM.color.setHex(on?0xff9a40:0x4a2a10);for(const l of COR.emL)l.intensity=on?.5:0;
  COR.sun.position.set(S.x+4,30,40);COR.sun.target.position.set(S.x,0,1);COR.fill.position.set(S.x,2.2,1.1);}
const corIT=[{id:'porta507',n:'Porta do 507',p:[(DOORX(7)[0]+DOORX(7)[1])/2,1.1,.02],r:1.1},
 {id:'barricada',n:'Barricada',p:[XB-.1,1.2,1.05],r:1.4},
 {id:'fimCorredor',n:'Porta do fim do corredor',p:[CL-.05,1.1,1.05],r:1.2},
 {id:'banco',n:'Banco',p:[APX(6)+1.6,.45,.3],r:.9},
 {id:'galaoCor',n:'Galão',p:[APX(9)+5.7,.4,.25],r:.8},
 {id:'planta',n:'Planta seca',p:[CL-.45,.6,.35],r:.9},
];
for(const k of [5,6,8,9,10,11]){const [a,b]=DOORX(k);corIT.push({id:'ap'+k,n:'Porta do 5'+String(k).padStart(2,'0'),p:[(a+b)/2,1.1,.02],r:1.0});}
for(let x=XB+3;x<CL-1;x+=6.5)corIT.push({id:'janelaCor',n:'Janela',p:[x,1.5,CW],r:1.2,uniq:'jan'+Math.round(x)});
for(const k of [5,8])corIT.push({id:'extintor',n:'Extintor',p:[APX(k)+5.9,1.25,.1],r:.8,uniq:'ext'+k});
