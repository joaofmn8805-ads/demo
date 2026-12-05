/* ================= SALA (cena separada) =================
   21 x 9 pisos = 6,30 x 2,70 m. x=0 é a ponta dos banheiros (à direita de quem sai do quarto), z=0 é a parede dos quartos.
   Porta do quarto do meio em x 3,0–3,8. Em frente: geladeira. Ao lado: porta de saída. */
const SW=6.3,SD=2.7,SH=2.6,MX0=3.0,MX1=3.8;
const salaScene=new THREE.Scene();salaScene.background=new THREE.Color(0x020202);
const salaSolids=[];
const SALA={};
scene=salaScene;solids=salaSolids;
{
 seed=91;
 const fT=floorT.clone();fT.needsUpdate=true;fT.repeat.set(SW/1.2,SD/1.2);
 const fM=M({map:fT,roughness:.42,bumpMap:floorBump(SW/1.2,SD/1.2),bumpScale:.012});
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(SW,SD),fM);fl.rotation.x=-Math.PI/2;fl.position.set(SW/2,0,SD/2);fl.receiveShadow=true;scene.add(fl);
 const cT=ceilT.clone();cT.needsUpdate=true;cT.repeat.set(3,1.3);
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(SW,SD),M({map:cT}));ce.rotation.x=Math.PI/2;ce.position.set(SW/2,SH,SD/2);ce.receiveShadow=true;scene.add(ce);
 const swm=[M({map:wallT()}),M({map:wallT()}),M({map:wallT()}),M({map:wallT()})];for(const m of swm){m.bumpMap=wallBump;m.bumpScale=.008;}
 const DHs=2.1;
 // north wall (quartos): door openings Rafa 1.0–1.8, meu 3.0–3.8, Lúcia 5.0–5.8
 const ND=[[1.0,1.8],[MX0,MX1],[5.0,5.8]];
 wallPiece(swm[0],0,SW,DHs,SH,'z',0,1);let px=0;for(const [a,b] of ND){wallPiece(swm[0],px,a,0,DHs,'z',0,1);px=b;}wallPiece(swm[0],px,SW,0,DHs,'z',0,1);
 // west wall (banheiros): door openings z .12–.82 and 1.88–2.58
 const WD=[[.12,.82],[1.88,2.58]];
 let pz=0;for(const [a,b] of WD){wallPiece(swm[1],pz,a,0,SH,'x',0,1);wallPiece(swm[1],a,b,DHs,SH,'x',0,1);pz=b;}wallPiece(swm[1],pz,SD,0,SH,'x',0,1);
 // south wall (saída): door x 4.05–4.9, transom (bandeira) above it 2.17–2.5
 const EX0=4.05,EX1=4.9;
 wallPiece(swm[2],0,EX0,0,SH,'z',SD,-1);wallPiece(swm[2],EX1,SW,0,SH,'z',SD,-1);wallPiece(swm[2],EX0,EX1,DHs,2.17,'z',SD,-1);wallPiece(swm[2],EX0,EX1,2.5,SH,'z',SD,-1);
 wallPiece(swm[3],0,SD,0,SH,'x',SW,-1);// east
 const skM=M({color:0x8d8170});bx(SW,.08,.015,skM,0,0,0);bx(SW,.08,.015,skM,0,0,SD-.015);bx(.015,.08,SD,skM,0,0,0);bx(.015,.08,SD,skM,SW-.015,0,0);
 edgeAO(SW,SD,.002,false);edgeAO(SW,SD,SH-.002,true,.45);
 const frM=M({color:0xb8b2a4,roughness:.6,metalness:.2});
 const doorM=M({map:woodT,color:0xd8ccb6,roughness:.7});
 // closed doors of the other rooms
 function zDoor(x0,x1,z,face,mat){const g=new THREE.Group();scene.add(g);const leaf=new THREE.Mesh(new THREE.BoxGeometry(x1-x0-.02,DHs-.02,.04),mat);leaf.position.set((x0+x1)/2,DHs/2,z+face*.0);leaf.castShadow=true;leaf.receiveShadow=true;g.add(leaf);
   const h=new THREE.Mesh(new THREE.BoxGeometry(.12,.02,.025),mMetal);h.position.set(face>0?x1-.13:x0+.13,1.02,z+face*.035);g.add(h);
   bx(.06,DHs+.06,.06,frM,x0-.06,0,z-.03);bx(.06,DHs+.06,.06,frM,x1,0,z-.03);bx(x1-x0+.12,.06,.06,frM,x0-.06,DHs,z-.03);return g;}
 zDoor(1.0,1.8,0,1,doorM);zDoor(5.0,5.8,0,1,doorM);
 // Rafa: plaquinha de número; Lúcia: fita crepe com nada escrito
 bx(.14,.06,.01,M({color:0xc9b98a,roughness:.5,metalness:.4}),1.33,1.62,.02);bx(.16,.04,.005,M({color:0xe2d6b0}),5.32,1.6,.022);
 // my door: open, leaf swung into the room, warm light from the lamp inside
 bx(.06,DHs+.06,.06,frM,MX0-.06,0,-.03);bx(.06,DHs+.06,.06,frM,MX1,0,-.03);bx(MX1-MX0+.12,.06,.06,frM,MX0-.06,DHs,-.03);
 const myPiv=new THREE.Group();myPiv.position.set(MX1,0,-.02);myPiv.rotation.y=-1.35;scene.add(myPiv);const myLeaf=new THREE.Mesh(new THREE.BoxGeometry(.78,DHs-.02,.04),doorM);myLeaf.position.set(-.4,DHs/2,0);myLeaf.castShadow=true;myPiv.add(myLeaf);
 // a short fake of the room beyond the doorway
 const inM=M({map:wallT(),color:0xd8c8b0});
 const inFloor=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.2),fM);inFloor.rotation.x=-Math.PI/2;inFloor.position.set(3.4,0,-.6);scene.add(inFloor);
 const inL=new THREE.Mesh(new THREE.PlaneGeometry(1.2,SH),inM);inL.position.set(MX0,SH/2,-.6);inL.rotation.y=Math.PI/2;scene.add(inL);
 const inR=new THREE.Mesh(new THREE.PlaneGeometry(1.2,SH),inM);inR.position.set(MX1,SH/2,-.6);inR.rotation.y=-Math.PI/2;scene.add(inR);
 const wardFake=new THREE.Mesh(new THREE.BoxGeometry(.5,2.1,.9),M({color:0xf0efea,roughness:.65}));wardFake.position.set(MX0+.25-.1,1.05,-.75);scene.add(wardFake);
 const inBack=new THREE.Mesh(new THREE.PlaneGeometry(.8,SH),new THREE.MeshBasicMaterial({color:0x2a1a0e}));inBack.position.set(3.4,SH/2,-1.2);scene.add(inBack);
 SALA.roomGlow=new THREE.PointLight(0xffb066,0,4.5,1.8);SALA.roomGlow.position.set(3.45,1.3,-.55);scene.add(SALA.roomGlow);
 // bathroom doors (west wall), painted, older
 const bdM=M({color:0xcfc8b4,roughness:.75});
 for(const [a,b] of WD){const leaf=new THREE.Mesh(new THREE.BoxGeometry(.04,DHs-.02,b-a-.02),bdM);leaf.position.set(0,DHs/2,(a+b)/2);leaf.castShadow=true;leaf.receiveShadow=true;scene.add(leaf);
   const h=new THREE.Mesh(new THREE.BoxGeometry(.025,.02,.12),mMetal);h.position.set(.035,1.0,a+.13);scene.add(h);
   bx(.06,DHs+.06,.06,frM,-.03,0,a-.06);bx(.06,DHs+.06,.06,frM,-.03,0,b);bx(.06,.06,b-a+.12,frM,-.03,DHs,a-.06);}
 // sink between the bathrooms + mirror
 const ceramic=M({color:0xf0efe8,roughness:.22});
 rbox(.45,.16,.5,.04,ceramic,0,.69,1.1);
 const basin=new THREE.Mesh(new THREE.CircleGeometry(.16,24),M({color:0xc9c6bb,roughness:.3}));basin.rotation.x=-Math.PI/2;basin.scale.set(1,1.25,1);basin.position.set(.24,.855,1.35);scene.add(basin);
 cyl(.075,.69,ceramic,.2,0,1.35,18,.06);
 const fc=cyl(.014,.12,mMetal,.06,.85,1.35,10);const sp=cyl(.01,.13,mMetal,.12,.96,1.35,10);sp.rotation.z=Math.PI/2;sp.position.set(.12,.96,1.35);
 for(const dz of [-.07,.07])cyl(.018,.03,mMetal,.06,.97,1.35+dz,10);
 bx(.12,.015,.5,M({color:0xdedad0,roughness:.4}),0,1.92,1.1);// shelf
 const cup=cyl(.03,.09,new THREE.MeshStandardMaterial({color:0x9fc0c8,transparent:true,opacity:.6,roughness:.2}),.06,1.935,1.2,12);
 const mirT=ctex(256,320,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#5d666b');gr.addColorStop(.5,'#8e989c');gr.addColorStop(1,'#4b5357');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(200,190,170,.35)';g.fillRect(0,0,w,h);for(let k=0;k<40;k++)blot(g,rnd()*w,rnd()*h,20+rnd()*50,'rgba(190,180,160,.25)');grit(g,w,h,5000,.18);g.fillStyle='rgba(30,25,20,.5)';g.fillRect(0,h-26,w,26);});
 SALA.mirror=new THREE.Mesh(new THREE.PlaneGeometry(.48,.62),M({map:mirT,roughness:.25,metalness:.6}));SALA.mirror.position.set(.008,1.56,1.35);SALA.mirror.rotation.y=Math.PI/2;scene.add(SALA.mirror);
 SALA.mirrorWiped=new THREE.Mesh(new THREE.PlaneGeometry(.3,.26),M({color:0x9aa5aa,roughness:.08,metalness:.85}));SALA.mirrorWiped.position.set(.01,1.62,1.35);SALA.mirrorWiped.rotation.y=Math.PI/2;SALA.mirrorWiped.visible=false;scene.add(SALA.mirrorWiped);
 for(const [y,h,z,d] of [[1.24,.02,1.1,.5],[1.87,.02,1.1,.5],[1.24,.65,1.1,.02],[1.24,.65,1.58,.02]])bx(.015,h,d,frM,0,y,z);
 solid(0,1.08,.47,1.62);ao(.22,1.35,.6,.65,.45);
 // water jugs (galões) and a broom by the south wall
 const jugM=new THREE.MeshStandardMaterial({color:0x3a7fc0,transparent:true,opacity:.72,roughness:.25});
 for(const [x,z] of [[1.0,2.48],[1.33,2.52]]){cyl(.14,.4,jugM,x,0,z,20);cyl(.14,.06,jugM,x,.4,z,20,.06);cyl(.035,.05,jugM,x,.46,z,12);cyl(.04,.025,M({color:0x1f5fc8}),x,.5,z,12);
   const lab=new THREE.Mesh(new THREE.PlaneGeometry(.12,.05),M({color:0xe8dcb0,roughness:.9}));lab.position.set(x,.25,z-.142);lab.rotation.y=Math.PI;scene.add(lab);}
 solid(.84,2.32,1.5,2.7);ao(1.17,2.5,.8,.55,.5);
 {const br=new THREE.Group();br.position.set(1.72,0,2.62);br.rotation.z=-.12;scene.add(br);const hd=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.25,8),M({color:0x2a6b3a,roughness:.5}));hd.position.y=.72;hd.castShadow=true;br.add(hd);const bh=new THREE.Mesh(new THREE.BoxGeometry(.28,.06,.06),M({color:0x2a6b3a}));bh.position.y=.08;br.add(bh);const bristle=new THREE.Mesh(new THREE.BoxGeometry(.27,.06,.05),M({color:0x222,roughness:1}));bristle.position.y=.03;br.add(bristle);}
 // armarinho (small cabinet) with hot plate and kettle on top: there is no kitchen, this is where people cooked
 const lam=M({color:0x9a7a58,roughness:.6,map:woodT});
 bx(.65,.9,.45,lam,2.3,0,2.25);bx(.004,.82,.005,mBlack,2.625,.04,2.245);for(const x of [2.58,2.67])bx(.02,.06,.02,mMetal,x,.6,2.225);
 solid(2.28,2.23,2.97,2.7);ao(2.62,2.48,.85,.65,.6);
 bx(.32,.05,.26,M({color:0x2b2b2b,roughness:.5,metalness:.3}),2.36,.9,2.36);for(const x of [2.44,2.6]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,6,18),M({color:0x111,metalness:.6,roughness:.4}));ring.rotation.x=Math.PI/2;ring.position.set(x,.955,2.49);scene.add(ring);}
 const kt=cyl(.07,.17,M({color:0xd8d8d8,metalness:.6,roughness:.3}),2.84,.9,2.5,18,.055);const ks=cyl(.012,.08,M({color:0xd8d8d8,metalness:.6,roughness:.3}),2.76,1.0,2.5,8);ks.rotation.z=.9;ks.position.set(2.76,1.03,2.5);
 for(let i=0;i<4;i++)cyl(.1,.012,M({color:0xe8e2d4,roughness:.3}),2.76,.9+i*.013,2.32,20);
 // fridge right in front of my door
 const frgT=ctex(256,512,(g,w,h)=>{g.fillStyle='#e7e1cf';g.fillRect(0,0,w,h);grit(g,w,h,5000,.08);for(let k=0;k<10;k++)blot(g,rnd()*w,h*.85+rnd()*h*.15,20+rnd()*30,'rgba(140,80,30,.35)');for(let k=0;k<8;k++)blot(g,w*.85+rnd()*20,h*.35+rnd()*h*.25,14,'rgba(80,60,40,.25)');g.fillStyle='#3a3a3a';g.fillRect(0,h*.28,w,4);});
 SALA.fridge=rbox(.65,1.45,.6,.03,M({map:frgT,roughness:.45}),3.05,.04,2.08);
 for(const x of [3.08,3.64])bx(.03,.04,.5,mBlack,x,0,2.12);
 bx(.025,.32,.03,M({color:0xbdb8a8,metalness:.4,roughness:.4}),3.62,.62,2.045);bx(.025,.16,.03,M({color:0xbdb8a8,metalness:.4,roughness:.4}),3.62,1.12,2.045);
 const noteT=ctex(200,240,(g,w,h)=>{g.fillStyle='#f3edc8';g.fillRect(0,0,w,h);g.fillStyle='#1d2f7a';g.font='600 26px Caveat, cursive';g.textAlign='left';['Galera,','água só','na COTA','6h – 6h20','enche os','galões!!','   — R.'].forEach((l,i)=>g.fillText(l,14,34+i*30));blot(g,w*.6,h*.7,60,'rgba(140,110,60,.2)');});
 const note=new THREE.Mesh(new THREE.PlaneGeometry(.13,.16),M({map:noteT,roughness:.9}));note.position.set(3.3,1.25,2.072);note.rotation.set(0,Math.PI,.06);scene.add(note);
 const mag=cyl(.012,.008,M({color:0xc23a2a}),3.3,1.32,2.04,10);mag.rotation.x=Math.PI/2;mag.position.set(3.3,1.325,2.066);
 SALA.fridgeLed=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),new THREE.MeshBasicMaterial({color:0x111111}));SALA.fridgeLed.position.set(3.15,1.42,2.074);scene.add(SALA.fridgeLed);
 solid(3.03,2.04,3.72,2.7);ao(3.37,2.38,.85,.8,.7);
 // exit door (apartment), transom above, light leaking from the corridor
 zDoor(EX0,EX1,SD,-1,M({map:woodT,color:0x8a7a62,roughness:.75}));
 bx(.03,.03,.02,mMetal,4.46,1.5,SD-.04);// olho mágico
 for(const y of [.95,1.25])bx(.1,.05,.03,mMetal,EX0+.06,y,SD-.05);// trancas
 SALA.transom=new THREE.Mesh(new THREE.PlaneGeometry(EX1-EX0,.33),new THREE.MeshBasicMaterial({color:0x8a98a8}));SALA.transom.position.set((EX0+EX1)/2,2.335,SD-.01);SALA.transom.rotation.y=Math.PI;scene.add(SALA.transom);
 const gap=new THREE.Mesh(new THREE.PlaneGeometry(EX1-EX0-.06,.05),new THREE.MeshBasicMaterial({color:0x7d8ea0,transparent:true,opacity:.7}));gap.rotation.x=-Math.PI/2;gap.position.set((EX0+EX1)/2,.002,SD-.04);scene.add(gap);
 SALA.corr=new THREE.SpotLight(0xa9bcd2,2.6,9,.55,.6,1.2);SALA.corr.position.set(4.45,3.6,3.5);SALA.corr.target.position.set(4.3,0,1.2);SALA.corr.castShadow=true;SALA.corr.shadow.mapSize.set(1024,1024);SALA.corr.shadow.bias=-.002;scene.add(SALA.corr,SALA.corr.target);
 // breaker panel next to the exit door
 SALA.panel=rbox(.32,.45,.08,.01,M({color:0x9da1a3,roughness:.45,metalness:.5}),5.06,1.45,SD-.08);
 bx(.2,.03,.004,M({color:0xe8dcb0}),5.12,1.83,SD-.083);
 // sofa against the east wall, worn
 const sofT=ctex(256,256,(g,w,h)=>{g.fillStyle='#6a5442';g.fillRect(0,0,w,h);for(let i=0;i<h;i+=3){g.fillStyle=`rgba(0,0,0,${.05+rnd()*.06})`;g.fillRect(0,i,w,1);}grit(g,w,h,6000,.18);for(let k=0;k<8;k++)blot(g,rnd()*w,rnd()*h,20+rnd()*40,'rgba(30,20,10,.3)');},3,3);
 const sofM=M({map:sofT,roughness:1});
 rbox(.8,.36,1.5,.05,sofM,5.5,.06,1.0);rbox(.22,.5,1.5,.06,sofM,6.08,.38,1.0);rbox(.78,.24,.17,.06,sofM,5.51,.38,1.0);rbox(.78,.24,.17,.06,sofM,5.51,.38,2.33);
 rbox(.56,.13,.56,.05,sofM,5.52,.4,1.18);rbox(.56,.13,.56,.05,sofM,5.52,.4,1.76);
 for(const [x,z] of [[5.52,1.02],[6.26,1.02],[5.52,2.46],[6.26,2.46]])bx(.04,.06,.04,mBlack,x,0,z);
 const foamM=M({color:0xd9b85a,roughness:1});for(const [x,z,s] of [[5.72,1.42,.07],[5.86,2.05,.05],[5.55,1.9,.04]]){const f=new THREE.Mesh(new THREE.SphereGeometry(s,10,6),foamM);f.scale.set(1,.3,1.2);f.position.set(x,.535,z);scene.add(f);}
 {const bg=new THREE.PlaneGeometry(.5,.9,10,14);const pa=bg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);pa.setZ(i,Math.sin(y*11+x*5)*.02+(y<-.15?(y+.15)*-.0:0));}bg.computeVertexNormals();const bl=new THREE.Mesh(bg,M({color:0x6b2f2a,roughness:1,side:THREE.DoubleSide}));bl.rotation.set(-Math.PI/2,0,.2);bl.position.set(5.8,.56,2.05);bl.castShadow=true;scene.add(bl);}
 solid(5.48,.98,6.3,2.52);ao(5.9,1.75,1.0,1.75,.65);
 // cork board above the sofa
 const corkT=ctex(512,320,(g,w,h)=>{g.fillStyle='#9a7448';g.fillRect(0,0,w,h);grit(g,w,h,7000,.28);
  const papers=[[18,18,150,180,'#efe8d0','ASSEMBLEIA','BLOCO E · qui 19h'],[186,26,140,110,'#f6e27a','LIMPEZA','escala · 507'],[342,12,152,196,'#eef1f2','COMUNICADO','água: cota diária'],[196,152,130,140,'#f0c6b8','FESTA','sex · 22h'],[22,214,150,90,'#f3edc8','',''],[346,222,150,86,'#ffffff','','']];
  for(const [x,y,ww,hh,c,t1,t2] of papers){g.save();g.translate(x+ww/2,y+hh/2);g.rotate((rnd()-.5)*.14);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-ww/2+3,-hh/2+4,ww,hh);g.fillStyle=c;g.fillRect(-ww/2,-hh/2,ww,hh);g.fillStyle='#2a2a2a';g.textAlign='center';if(t1){g.font='bold 22px Archivo Narrow, sans-serif';g.fillText(t1,0,-hh/2+32);}if(t2){g.font='15px Archivo Narrow, sans-serif';g.fillText(t2,0,-hh/2+54);}
   g.fillStyle='rgba(60,60,60,.45)';const n=Math.max(1,Math.floor((hh-80)/16));for(let l=0;l<n;l++)g.fillRect(-ww/2+14,-hh/2+70+l*16,ww-28-rnd()*30,3);g.fillStyle='#c22';g.beginPath();g.arc(0,-hh/2+8,5,0,7);g.fill();g.restore();}
  g.save();g.translate(97,258);g.rotate(-.05);g.fillStyle='#1d2f7a';g.font='600 21px Caveat, cursive';g.textAlign='center';g.fillText('NÃO subir o geral',0,-8);g.fillText('c/ chuveiro ligado!!',0,16);g.restore();
  for(let k=0;k<10;k++)blot(g,rnd()*w,rnd()*h,30+rnd()*50,'rgba(120,90,40,.2)');});
 const cork=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.62),M({map:corkT,roughness:.95}));cork.position.set(SW-.012,1.6,1.75);cork.rotation.y=-Math.PI/2;cork.receiveShadow=true;scene.add(cork);
 for(const [z,y,w,h] of [[1.24,1.28,.02,.66],[2.26,1.28,.02,.66]])bx(.02,h,w,M({map:woodT}),SW-.02,y,z);for(const y of [1.28,1.91])bx(.02,.02,1.04,M({map:woodT}),SW-.02,y,1.23);
 // light switch next to my door
 bx(.07,.11,.012,M({color:0xeae6da,roughness:.5}),2.79,1.15,0);
 // fluorescent fixture
 bx(1.24,.05,.14,M({color:0xd8d6cf,roughness:.5}),2.68,SH-.05,1.28);
 SALA.tubeM=new THREE.MeshStandardMaterial({color:0xcfd2cc,roughness:.3,emissive:0x000000});
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.16,12),SALA.tubeM);tube.rotation.z=Math.PI/2;tube.position.set(3.3,SH-.07,1.35);scene.add(tube);
 const cond=M({color:0x9a9a95,metalness:.5,roughness:.4});const cd=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,SH-1.26,8),cond);cd.position.set(2.825,1.26+(SH-1.26)/2,.03);scene.add(cd);
 SALA.tubeL=new THREE.PointLight(0xe9f0e6,0,10,1.4);SALA.tubeL.position.set(3.3,SH-.25,1.35);SALA.tubeL.castShadow=true;SALA.tubeL.shadow.mapSize.set(512,512);SALA.tubeL.shadow.bias=-.004;scene.add(SALA.tubeL);
 SALA.tubeL2=new THREE.PointLight(0xe9f0e6,0,7,1.6);SALA.tubeL2.position.set(1.2,SH-.3,1.35);scene.add(SALA.tubeL2);
 SALA.tubeL3=new THREE.PointLight(0xe9f0e6,0,7,1.6);SALA.tubeL3.position.set(5.4,SH-.3,1.35);scene.add(SALA.tubeL3);
 // mirror light used during character creation (the phone's flashlight)
 SALA.mirLight=new THREE.SpotLight(0xf1f4f8,0,4,.6,.6,1.5);SALA.mirLight.position.set(.25,1.75,1.55);SALA.mirLight.target.position.set(.85,1.45,1.35);scene.add(SALA.mirLight,SALA.mirLight.target);
 SALA.amb=new THREE.HemisphereLight(0x6f7782,0x1a140e,.14);scene.add(SALA.amb);
 // dust
 const dG=new THREE.BufferGeometry();const dp2=new Float32Array(260*3);for(let i=0;i<260;i++){dp2[i*3]=Math.random()*SW;dp2[i*3+1]=Math.random()*SH;dp2[i*3+2]=Math.random()*SD;}dG.setAttribute('position',new THREE.BufferAttribute(dp2,3));
 SALA.dust=new THREE.Points(dG,new THREE.PointsMaterial({color:0xdfe6f0,size:.005,transparent:true,opacity:.35,depthWrite:false,map:dust.material.map}));scene.add(SALA.dust);
}
scene=roomScene;solids=roomSolids;
function salaBlocked(x,z){if(x<PR||x>SW-PR||z>SD-PR)return true;if(z<PR){if(!(x>MX0+.12&&x<MX1-.12)||z<-.3)return true;}for(const [a,b,c,d] of solids)if(x>a-PR&&x<c+PR&&z>b-PR&&z<d+PR)return true;return false;}
const salaIT=[
 {id:'espelho',n:'Pia e espelho',p:[.2,1.4,1.35],r:1.0},
 {id:'banheiro1',n:'Banheiro',p:[.02,1.1,.47],r:.9},
 {id:'banheiro2',n:'Banheiro do chuveiro',p:[.02,1.1,2.23],r:.9},
 {id:'galoes',n:'Galões',p:[1.17,.35,2.45],r:.9},
 {id:'quartoRafa',n:'Quarto do Rafa',p:[1.4,1.1,.02],r:.9},
 {id:'interruptorSala',n:'Interruptor',p:[2.82,1.2,.01],r:.8},
 {id:'armarinho',n:'Armarinho',p:[2.62,.95,2.3],r:.9},
 {id:'geladeira',n:'Geladeira',p:[3.37,1.2,2.06],r:1.0},
 {id:'saida',n:'Porta do apartamento',p:[4.47,1.2,2.68],r:1.0},
 {id:'quadro',n:'Quadro de luz',p:[5.22,1.68,2.62],r:.95},
 {id:'sofa',n:'Sofá',p:[5.85,.55,1.75],r:1.05},
 {id:'avisos',n:'Quadro de avisos',p:[6.28,1.6,1.75],r:1.15},
 {id:'quartoLucia',n:'Quarto da Lúcia',p:[5.4,1.1,.02],r:.9},
];
