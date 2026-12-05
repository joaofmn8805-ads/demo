/* ================= realism pass (quarto) ================= */
function rboxGeo(w,h,d,b){const s=new THREE.Shape();const iw=w-2*b,ih=h-2*b,r=Math.min(b*1.2,iw/2,ih/2);const x=-iw/2,y=-ih/2;
  s.moveTo(x+r,y);s.lineTo(x+iw-r,y);s.quadraticCurveTo(x+iw,y,x+iw,y+r);s.lineTo(x+iw,y+ih-r);s.quadraticCurveTo(x+iw,y+ih,x+iw-r,y+ih);s.lineTo(x+r,y+ih);s.quadraticCurveTo(x,y+ih,x,y+ih-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5});g.translate(0,0,-(d-2*b)/2);return g;}
function rbox(w,h,d,b,mat,x,y,z){const m=new THREE.Mesh(rboxGeo(w,h,d,b),mat);m.position.set(x+w/2,y+h/2,z+d/2);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function btex(w,h,draw,rx=1,ry=1){const t=ctex(w,h,draw,rx,ry);t.encoding=THREE.LinearEncoding;return t;}
// bump maps: grout lines on the floor, plaster unevenness on the walls
function floorBump(rx,ry){return btex(512,512,(g,w,h)=>{g.fillStyle='#bbb';g.fillRect(0,0,w,h);grit(g,w,h,6000,.25);const t=w/4;g.strokeStyle='#222';g.lineWidth=5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*t,0);g.lineTo(i*t,h);g.stroke();g.beginPath();g.moveTo(0,i*t);g.lineTo(w,i*t);g.stroke();}
  for(let k=0;k<5;k++){g.strokeStyle='rgba(40,40,40,.6)';g.lineWidth=1;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let s=0;s<5;s++){x+=(rnd()-.5)*40;y+=(rnd()-.5)*40;g.lineTo(x,y);}g.stroke();}},rx,ry);}
const wallBump=btex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let k=0;k<120;k++)blot(g,rnd()*w,rnd()*h,10+rnd()*50,`rgba(${rnd()<.5?0:255},${rnd()<.5?0:255},${rnd()<.5?0:255},.08)`);grit(g,w,h,14000,.18);});
mFloor.bumpMap=floorBump(W/1.2,D/1.2);mFloor.bumpScale=.012;mFloor.roughness=.42;
for(const m of wm){m.bumpMap=wallBump;m.bumpScale=.008;}
// soft contact shadows on the floor
const aoTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.filter='blur(14px)';g.fillStyle='rgba(0,0,0,.9)';g.fillRect(26,26,76,76);return new THREE.CanvasTexture(c);})();
function ao(x,z,w,d,o=.6,y=.003){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:aoTex,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;scene.add(m);return m;}
// darker floor/ceiling edges where light does not reach (fake ambient occlusion)
function edgeAO(w,d,y,up,o=.55){const c=document.createElement('canvas');c.width=Math.round(w*100);c.height=Math.round(d*100);const g=c.getContext('2d'),e=26;
  for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,e,0,0,0,e,c.height],[c.width,0,c.width-e,0,c.width-e,0,e,c.height],[0,0,0,e,0,0,c.width,e],[0,c.height,0,c.height-e,0,c.height-e,c.width,e]]){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(rx,ry,rw,rh);}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:o,depthWrite:false}));m.rotation.x=up?Math.PI/2:-Math.PI/2;m.position.set(w/2,y,d/2);m.renderOrder=1;scene.add(m);return m;}
edgeAO(W,D,.002,false);edgeAO(W,D,H-.002,true,.45);
ao(.46,1.0,1.2,2.3,.7);ao(1.37,.3,1.0,.75,.4);ao(1.65,1.45,.5,1.05,.65);ao(.2,2.27,.6,.65,.45);ao(.3,3.21,.85,1.35,.7);
// bed: real frame with legs and a gap underneath instead of a solid block
{const bedM=M({map:woodT,color:0x9c8466,roughness:.7});
 const legs=[[.01,.04],[.84,.04],[.01,1.9],[.84,1.9]];for(const [x,z] of legs)bx(.06,.3,.06,bedM,x,0,z);
 bx(.9,.09,.04,bedM,0,.21,.03);bx(.9,.09,.04,bedM,0,.21,1.92);bx(.04,.09,1.93,bedM,0,.21,.03);bx(.04,.09,1.93,bedM,.86,.21,.03);
 bx(.9,.55,.04,bedM,0,.3,.0);// cabeceira simples
 // things under the bed
 bx(.5,.16,.35,M({color:0x4a3a2c,roughness:.9}),.12,0,.6);bx(.42,.12,.3,M({color:0x6b6b6b,roughness:.6}),.3,0,1.25);}
// mattress with rounded edges
mattress.visible=false;rbox(.86,.18,1.86,.045,M({map:sheetT,roughness:.95}),.02,.3,.06);
// wrinkled blanket sits a little higher now
blanket.position.y=.505;
// sneakers by the bed
function sneaker(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const sole=new THREE.Mesh(rboxGeo(.1,.03,.28,.012),M({color:0xd9d4c8,roughness:.8}));sole.position.y=.015;sole.castShadow=true;g.add(sole);const up=new THREE.Mesh(rboxGeo(.09,.07,.24,.03),M({color:0x2a2e36,roughness:.9}));up.position.set(0,.06,-.015);up.castShadow=true;g.add(up);return g;}
sneaker(1.02,2.0,.3);sneaker(1.17,2.06,.12);ao(1.1,2.03,.4,.45,.35);
// desk: drawer unit, mug, papers, pens, bin
{const dm=M({color:0xe6e3da,roughness:.6});bx(.38,.5,.5,dm,1.38,.2,.03);bx(.36,.005,.005,mBlack,1.39,.45,.535);for(const y of [.33,.58])bx(.1,.015,.015,mMetal,1.52,y,.535);
 const mug=cyl(.04,.095,M({color:0xe9e5da,roughness:.35}),1.72,deskTopY,.47,20);const hd=new THREE.Mesh(new THREE.TorusGeometry(.026,.007,8,16,Math.PI),M({color:0xe9e5da,roughness:.35}));hd.position.set(1.762,deskTopY+.05,.47);hd.rotation.z=-Math.PI/2;scene.add(hd);
 const coffee=new THREE.Mesh(new THREE.CircleGeometry(.035,16),M({color:0x1a120c,roughness:.2}));coffee.rotation.x=-Math.PI/2;coffee.position.set(1.72,deskTopY+.07,.47);scene.add(coffee);
 const paperT=ctex(256,180,(g,w,h)=>{g.fillStyle='#ece6d6';g.fillRect(0,0,w,h);g.fillStyle='rgba(50,50,60,.55)';for(let l=0;l<11;l++)g.fillRect(18,16+l*14,w-36-rnd()*60,3);blot(g,w*.7,h*.6,50,'rgba(140,110,60,.25)');grit(g,w,h,1500,.1);});
 for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(.297,.21),M({map:paperT,roughness:.95}));p.rotation.x=-Math.PI/2;p.rotation.z=.15-i*.12;p.position.set(1.27+i*.01,deskTopY+.002+i*.002,.44);p.receiveShadow=true;scene.add(p);}
 const pc=cyl(.03,.1,M({color:0x3a4a5a,roughness:.6}),.99,deskTopY,.5,14);for(const [dx,c] of [[-.01,0x1a3a9a],[.01,0x9a1a1a],[0,0x222222]]){const pn=cyl(.004,.14,M({color:c}),.99+dx,deskTopY+.02,.5+dx,6);pn.rotation.z=dx*4;}
 const bin=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.3,18,1,true),M({color:0x3a3f45,roughness:.6,side:THREE.DoubleSide}));bin.position.set(1.08,.15,.38);bin.castShadow=true;scene.add(bin);
 const bb=new THREE.Mesh(new THREE.CircleGeometry(.1,18),M({color:0x2a2e33}));bb.rotation.x=-Math.PI/2;bb.position.set(1.08,.01,.38);scene.add(bb);
 for(let i=0;i<3;i++){const pw=new THREE.Mesh(new THREE.IcosahedronGeometry(.045,0),M({color:0xd8d2c2,roughness:1,flatShading:true}));pw.position.set(1.06+i*.03,.27+i*.02,.37+i*.02);pw.scale.set(1,.8,1.1);scene.add(pw);}}
// towel hanging on the chair back
{const tw=M({color:0x4d6175,roughness:1});const a=new THREE.Mesh(new THREE.BoxGeometry(.36,.3,.012),tw);a.position.set(0,.8,.185);a.castShadow=true;chairG.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.36,.36,.012),tw);b.position.set(0,.77,.235);b.castShadow=true;chairG.add(b);const top=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.36,10),tw);top.rotation.z=Math.PI/2;top.position.set(0,.945,.21);chairG.add(top);}
ao(1.13,.78,.6,.6,.35);
// old curtain, pushed to the side of the window
{const rod=cyl(.008,1.7,mMetal,W/2,2.32,.06,8);rod.rotation.z=Math.PI/2;rod.position.y=2.32;
 const cg=new THREE.PlaneGeometry(.38,1.45,24,12);const pa=cg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);pa.setZ(i,Math.sin(x*48)*.025+Math.sin(y*3+x*10)*.006);}cg.computeVertexNormals();
 const curtain=new THREE.Mesh(cg,M({color:0x8d7b63,roughness:1,side:THREE.DoubleSide}));curtain.position.set(.22,1.58,.09);curtain.castShadow=true;curtain.receiveShadow=true;scene.add(curtain);}
// marks where posters used to be taped (lighter rectangles, yellowed tape)
const tapeT=ctex(256,320,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(255,250,235,.32)';g.fillRect(20,20,w-40,h-40);g.fillStyle='rgba(225,200,130,.85)';for(const [x,y,r] of [[20,20,.6],[w-20,20,-.6],[20,h-20,-.6],[w-20,h-20,.6]]){g.save();g.translate(x,y);g.rotate(r);g.fillRect(-22,-8,44,16);g.restore();}});
function tapeMark(w,h,pos,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tapeT,transparent:true,roughness:.9,depthWrite:false}));m.position.copy(pos);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);}
tapeMark(.5,.65,new THREE.Vector3(.004,1.55,.95),Math.PI/2);tapeMark(.32,.42,new THREE.Vector3(.004,1.75,2.25),Math.PI/2);tapeMark(.42,.56,new THREE.Vector3(W-.004,1.75,.55),-Math.PI/2);
// cobwebs in the upper corners
const webT=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(235,235,225,.45)';g.lineWidth=1;for(let a=0;a<8;a++){const an=a/8*Math.PI/2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*128,Math.sin(an)*128);g.stroke();}for(let r=14;r<128;r+=13){g.beginPath();for(let a=0;a<=8;a++){const an=a/8*Math.PI/2,rr=r+(a%2?3:-2);a?g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):g.moveTo(Math.cos(an)*rr,Math.sin(an)*rr);}g.stroke();}});
function web(x,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),new THREE.MeshBasicMaterial({map:webT,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:.8}));m.position.set(x,H-.13,z);m.rotation.set(-.6,ry,0);scene.add(m);}
web(.12,.12,Math.PI/4);web(W-.12,D-.12,Math.PI*1.25);web(.12,D-.12,-Math.PI/4);
// sharper shadows from the lamp
lampLight.shadow.mapSize.set(2048,2048);lampLight.shadow.radius=3;
