/* ================= props: mais detalhe nos objetos ================= */
// fabric textures (weave) + matching bump
function fabricTex(base,line,rep=4,stains=6){return ctex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){g.fillStyle=`rgba(0,0,0,${.05+rnd()*.05})`;g.fillRect(i,0,1.5,h);g.fillStyle=line;g.fillRect(0,i,w,1.2);}grit(g,w,h,5000,.12);for(let k=0;k<stains;k++)blot(g,rnd()*w,rnd()*h,15+rnd()*40,'rgba(90,75,50,.16)');},rep,rep);}
const weaveBump=btex(128,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){g.fillStyle='#404040';g.fillRect(i,0,1.5,h);g.fillStyle='#c0c0c0';g.fillRect(0,i+2,w,1.2);}},8,8);
// ---- pillow: puffy body, pinched corners, a dent where the head was
function pillowGeo(w,h,d){const g=new THREE.BoxGeometry(w,h,d,22,6,16);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const nx=x/(w/2),nz=z/(d/2);
  const f=Math.max(0,(1-Math.pow(Math.abs(nx),2.6))*(1-Math.pow(Math.abs(nz),2.6)));let ny=y*(.12+.88*Math.sqrt(f));
  if(y>0)ny-=.035*Math.exp(-((nx+.1)*(nx+.1)*3+nz*nz*4));ny+=.006*Math.sin(nx*9+nz*5);
  p.setXYZ(i,x*(1-.05*Math.abs(nz)),ny,z*(1-.07*Math.abs(nx)*Math.abs(nx)));}g.computeVertexNormals();return g;}
pillow.visible=false;
const pillowM=M({map:fabricTex('#d6d2c8','rgba(255,255,255,.18)',3,10),bumpMap:weaveBump,bumpScale:.004,roughness:1});
const pillow2=new THREE.Mesh(pillowGeo(.64,.17,.42),pillowM);pillow2.position.set(.45,.55,.3);pillow2.rotation.y=.06;pillow2.castShadow=true;pillow2.receiveShadow=true;scene.add(pillow2);
// ---- blanket: wrinkled, hanging over the side and the foot of the bed
{const W0=-.45,W1=.68,Y0=-.66,Y1=.5;const bg=new THREE.PlaneGeometry(W1-W0,Y1-Y0,48,48);bg.translate((W0+W1)/2,(Y0+Y1)/2,0);const p=bg.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=.012*Math.sin(x*9+y*4)+.009*Math.sin(y*13+x*2)+.006*Math.sin(x*23-y*7)+.02*Math.exp(-((x+.05)*(x+.05)*12+(y-.05)*(y-.05)*5));
  if(y>.4)z+=.03*Math.sin((y-.4)/.1*Math.PI);// rolled top edge
  if(x>.42){const o=x-.42;x=.42+o*.12;z=-o*1.0+.01*Math.sin(y*30);}
  if(y<-.48){const o=-.48-y;y=-.48-o*.12;z=Math.min(z,-o*1.0+.01*Math.sin(x*30));}
  p.setXYZ(i,x,y,z);}bg.computeVertexNormals();
 blanket.geometry.dispose();blanket.geometry=bg;blanket.material=M({map:fabricTex('#6a4237','rgba(255,220,190,.07)',5,8),bumpMap:weaveBump,bumpScale:.006,roughness:1,side:THREE.DoubleSide});blanket.position.set(.45,.52,1.42);}
// ---- backpack
const bagFab=M({map:fabricTex('#4a6e52','rgba(255,255,255,.06)',3,9),bumpMap:weaveBump,bumpScale:.005,roughness:.95});
const bagDark=M({color:0x1f2a22,roughness:.9});const zipM=M({color:0x111111,roughness:.5});const pullM=M({color:0xb5b5aa,metalness:.7,roughness:.35});
function makeBag(){const g=new THREE.Group();
 const bg=rboxGeo(.3,.42,.16,.055);{const p=bg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.08){const t=(y-.08)/.13;p.setX(i,p.getX(i)*(1-.28*t*t));p.setZ(i,p.getZ(i)*(1-.15*t*t));}if(y<-.15)p.setX(i,p.getX(i)*1.03);}bg.computeVertexNormals();}
 const body=new THREE.Mesh(bg,bagFab);body.castShadow=true;body.receiveShadow=true;g.add(body);
 const pk=new THREE.Mesh(rboxGeo(.24,.2,.06,.025),bagFab);pk.position.set(0,-.08,.095);pk.castShadow=true;g.add(pk);
 const trim=new THREE.Mesh(rboxGeo(.25,.02,.065,.008),bagDark);trim.position.set(0,.02,.095);g.add(trim);
 const arc=new THREE.EllipseCurve(0,0,.13,.2,0,Math.PI,false);const pts=arc.getPoints(24).map(v=>new THREE.Vector3(v.x,v.y-.02,.082));
 const zz=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.004,5),zipM);g.add(zz);
 const zz2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.11,0,.127),new THREE.Vector3(0,.004,.128),new THREE.Vector3(.11,0,.127)]),12,.003,5),zipM);g.add(zz2);
 for(const [x,y,z] of [[.09,.13,.09],[-.09,.13,.09],[.06,-.005,.13]]){const pl=new THREE.Mesh(new THREE.BoxGeometry(.012,.032,.004),pullM);pl.position.set(x,y,z);g.add(pl);}
 const hd=new THREE.Mesh(new THREE.TorusGeometry(.035,.008,6,14,Math.PI),bagDark);hd.position.set(0,.205,0);g.add(hd);
 for(const sx of [-.085,.085]){const c=new THREE.CatmullRomCurve3([new THREE.Vector3(sx*.6,.19,-.07),new THREE.Vector3(sx,.15,-.12),new THREE.Vector3(sx*1.1,0,-.125),new THREE.Vector3(sx*1.15,-.16,-.1),new THREE.Vector3(sx*1.2,-.2,-.07)]);const st=new THREE.Mesh(new THREE.TubeGeometry(c,24,.014,6),bagDark);st.scale.set(1.6,1,.55);st.position.x=sx*-.6;st.castShadow=true;g.add(st);}
 for(const sx of [-1,1]){const sp=new THREE.Mesh(rboxGeo(.04,.14,.11,.015),M({color:0x2c3a2f,roughness:1}));sp.position.set(sx*.155,-.12,0);g.add(sp);}
 return g;}
bagG.visible=false;
const bagHook=makeBag();bagHook.position.set(W-.115,1.13,2.78);bagHook.rotation.y=-Math.PI/2;bagHook.rotation.z=.04;scene.add(bagHook);
const bagBack=makeBag();bagBack.scale.setScalar(.92);bagBack.rotation.y=Math.PI;bagBack.position.set(0,1.2,-.17);bagBack.visible=false;
// ---- luminária: lathe shade and base
{const shadeG=new THREE.LatheGeometry([[.012,.065],[.02,.06],[.035,.035],[.055,-.01],[.068,-.05],[.072,-.058],[.07,-.06]].map(([r,y])=>new THREE.Vector2(r,y)),28);
 shade.geometry.dispose();shade.geometry=shadeG;shade.material=M({color:0xe2e0da,roughness:.45,metalness:.25,side:THREE.DoubleSide});
 const baseG=new THREE.LatheGeometry([[0,0],[.08,0],[.082,.006],[.076,.02],[.05,.028],[.015,.03],[0,.03]].map(([r,y])=>new THREE.Vector2(r,y)),32);
 lampBase.geometry.dispose();lampBase.geometry=baseG;lampBase.position.y=0;lampBase.material=M({color:0xd9d9d4,roughness:.35,metalness:.2});
 const jm=M({color:0x9a9a96,metalness:.6,roughness:.3});for(const [x,y,z] of [[-.0,.03,.02],[-.085,.335,.035],[-.255,.37,.075]]){const j=new THREE.Mesh(new THREE.SphereGeometry(.013,12,8),jm);j.position.set(x,y,z);lampG.add(j);}
 const sw=new THREE.Mesh(new THREE.BoxGeometry(.02,.008,.012),M({color:0x333333}));sw.position.set(.03,.031,-.03);lampG.add(sw);
 const cord=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.62,deskTopY+.01,.1),new THREE.Vector3(1.66,deskTopY+.004,.03),new THREE.Vector3(1.7,deskTopY-.05,.01),new THREE.Vector3(1.72,.4,.01)]),20,.003,5),M({color:0x222222}));scene.add(cord);}
// ---- chair: rounded seat and curved backrest
seat.visible=false;back.visible=false;
{const cm2=M({map:woodT,color:0x9a6e5a,roughness:.7});const s=new THREE.Mesh(rboxGeo(.42,.04,.42,.015),cm2);s.position.y=.47;s.castShadow=true;s.receiveShadow=true;chairG.add(s);
 const bgc=rboxGeo(.42,.2,.025,.01);{const p=bgc.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+x*x*.35);}bgc.computeVertexNormals();}
 const b=new THREE.Mesh(bgc,cm2);b.position.set(0,.8,.2);b.castShadow=true;chairG.add(b);
 for(const sx of [-.18,.18]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.42,8),mBlack);post.position.set(sx,.69,.2);chairG.add(post);}
 for(const [x,z,ry] of [[0,-.18,0],[0,.18,0]]){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.36,6),mBlack);bar.rotation.z=Math.PI/2;bar.position.set(x,.12,z);chairG.add(bar);}}
// ---- shelf food: real can labels, PET bottles
for(const m of cans)m.visible=false;for(const m of bottles)m.visible=false;
const canLabel=(txt,col)=>ctex(256,64,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,20,w,24);g.fillStyle='#222';g.font='bold 18px Archivo Narrow, sans-serif';g.textAlign='center';g.fillText(txt,w*.25,38);g.fillText(txt,w*.75,38);grit(g,w,h,800,.15);blot(g,w*.6,h*.5,30,'rgba(120,80,30,.35)');});
const tinM=M({color:0xb8b8b0,metalness:.75,roughness:.3});
const newCans=[];
for(const [i,txt,col] of [[0,'FEIJÃO','#8a2a20'],[1,'FEIJÃO','#8a2a20']]){const x=.1+i*.1;const body=cyl(.037,.11,M({map:canLabel(txt,col),roughness:.55}),x,.515,2.15,24);const rim=new THREE.Mesh(new THREE.TorusGeometry(.036,.003,6,24),tinM);rim.rotation.x=Math.PI/2;rim.position.set(x,.626,2.15);scene.add(rim);const top=new THREE.Mesh(new THREE.CircleGeometry(.035,24),tinM);top.rotation.x=-Math.PI/2;top.position.set(x,.624,2.15);scene.add(top);newCans.push(body,rim,top);}
{const sd=new THREE.Mesh(rboxGeo(.105,.03,.075,.012),M({map:canLabel('SARDINHA','#2a5a8a'),roughness:.45,metalness:.3}));sd.position.set(.3,.53,2.15);sd.castShadow=true;scene.add(sd);newCans.push(sd);}
const petM=new THREE.MeshPhysicalMaterial({color:0xbfdde6,transparent:true,opacity:.4,roughness:.08,metalness:0,side:THREE.DoubleSide});
const waterM=new THREE.MeshStandardMaterial({color:0x8fbfd0,transparent:true,opacity:.35,roughness:.1});
const petG=new THREE.LatheGeometry([[0,0],[.038,0],[.044,.008],[.045,.03],[.042,.05],[.045,.07],[.045,.2],[.04,.23],[.024,.265],[.016,.285],[.016,.3]].map(([r,y])=>new THREE.Vector2(r,y)),24);
const newBottles=[];
for(let i=0;i<2;i++){const x=.12+i*.11;const b=new THREE.Mesh(petG,petM);b.position.set(x,.935,2.38);scene.add(b);const wt=cyl(.041,.19,waterM,x,.937,2.38,20);const lb=cyl(.0455,.07,M({color:0x2a74c8,roughness:.5}),x,1.03,2.38,24);const cap=cyl(.017,.025,M({color:0x1f62c8,roughness:.5}),x,1.233,2.38,12);newBottles.push(b,wt,lb,cap);}
function shelfTaken(){for(const m of [...newCans,...newBottles])m.visible=false;}
// ---- books: spine texture facing the room, pages on top
var BOOKM;function bookMats(col){BOOKM=BOOKM||{};if(BOOKM[col])return BOOKM[col];const spine=ctex(64,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,235,180,.55)';g.fillRect(0,18,w,3);g.fillRect(0,h-24,w,3);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(10,60,w-20,110);g.fillStyle='rgba(0,0,0,.35)';for(let l=0;l<4;l++)g.fillRect(16,72+l*22,w-32-rnd()*10,5);grit(g,w,h,600,.2);blot(g,w*.5,h*.8,40,'rgba(70,60,40,.35)');});
 const pages=ctex(64,64,(g,w,h)=>{g.fillStyle='#d9cfb4';g.fillRect(0,0,w,h);for(let i=0;i<h;i+=2){g.fillStyle=`rgba(90,70,40,${.08+rnd()*.12})`;g.fillRect(0,i,w,1);}blot(g,w*.5,h*.5,30,'rgba(120,100,60,.2)');});
 const cover=M({color:col,roughness:.85});BOOKM[col]=[cover,M({map:spine,roughness:.8}),M({map:pages,roughness:1}),cover,cover,cover];return BOOKM[col];}
