/* ================= personagem do Mixamo (esqueleto real) ================= */
// carregado do FBX; animado por código nos próprios ossos (andar, correr, parado, celular)
let LOLA=null;const LB={};const LBIND={};const _qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_ax=new THREE.Vector3();
const AX={x:new THREE.Vector3(1,0,0),y:new THREE.Vector3(0,1,0),z:new THREE.Vector3(0,0,1)};
function lolaLoad(){if(!window.THREE||!THREE.FBXLoader)return;
 new THREE.FBXLoader().load('personagem.fbx',o=>{
  o.traverse(n=>{if(n.isBone){const k=n.name.replace(/^mixamorig:?/,'');LB[k]=n;}
   if(n.isMesh){n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;const ms=[].concat(n.material).map(m=>{const s=new THREE.MeshStandardMaterial({map:m.map||null,color:m.map?0xffffff:m.color,roughness:.62,metalness:0,skinning:true});if(s.map)s.map.encoding=THREE.sRGBEncoding;return s;});n.material=ms.length>1?ms:ms[0];}});
  o.updateMatrixWorld(true);const rootInv=o.getWorldQuaternion(new THREE.Quaternion()).invert();
  for(const k in LB){const b=LB[k];LBIND[k]={l:b.quaternion.clone(),w:rootInv.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion())),p:b.position.clone()};}
  const box=new THREE.Box3().setFromObject(o);const s=1.72/(box.max.y-box.min.y);o.scale.setScalar(s);o.userData.s=s;
  LOLA=o;P.add(o);document.body.classList.add('lola');body.visible=false;legL.visible=false;legR.visible=false;headG.visible=false;
  tpPhone.parent&&tpPhone.parent.remove(tpPhone);LB.RightHand.add(tpPhone);tpPhone.scale.setScalar(1/s);tpPhone.position.set(-2,9,3.5);tpPhone.rotation.set(0,Math.PI/2,Math.PI/2);
 },undefined,e=>console.warn('personagem não carregou',e));}
// rotation about a character-space axis, applied on top of the bind pose
function lrot(k,list){const b=LB[k],B=LBIND[k];if(!b)return;_qa.identity();for(const [a,ang] of list){if(!ang)continue;_qb.setFromAxisAngle(AX[a],ang);_qa.premultiply(_qb);}
 b.quaternion.copy(B.l).multiply(_qb.copy(B.w).invert().multiply(_qa).multiply(B.w));}
function lolaPose(moving,run,t,over){if(!LOLA)return;const ph=walkPh,amp=moving?(run?1:.62):0;const s=Math.sin(ph),c=Math.cos(ph);
 const breathe=Math.sin(t*1.7)*.02;
 // legs: thigh swing, knee bends on the forward swing, foot follows
 const kneeL=moving?Math.max(0,-Math.sin(ph+.7))*(run?1.4:.9):.04,kneeR=moving?Math.max(0,Math.sin(ph+.7))*(run?1.4:.9):.04;
 lrot('LeftUpLeg',[['x',-s*.55*amp-(run?.15:0)]]);lrot('RightUpLeg',[['x',s*.55*amp-(run?.15:0)]]);
 lrot('LeftLeg',[['x',kneeL]]);lrot('RightLeg',[['x',kneeR]]);
 lrot('LeftFoot',[['x',-kneeL*.35+(moving?Math.max(0,s)*.2:0)]]);lrot('RightFoot',[['x',-kneeR*.35+(moving?Math.max(0,-s)*.2:0)]]);
 // spine: slight counter twist, lean when running, breathing
 lrot('Spine',[['y',s*.08*amp],['x',(run?.18:.03)+breathe]]);lrot('Spine1',[['x',breathe*.5]]);lrot('Neck',[['x',-(run?.12:.02)]]);
 lrot('Head',[['y',moving?0:Math.sin(t*.35)*.18],['x',over&&over.head||0]]);
 // arms down from the T-pose, swinging opposite to the legs, elbows a little bent
 const aSw=s*.5*amp;
 lrot('LeftShoulder',[]);lrot('RightShoulder',[]);
 lrot('LeftArm',[['z',-1.25],['x',aSw]]);lrot('LeftForeArm',[['y',-(.25+(run?.9:0)+Math.max(0,-s)*.25*amp)]]);
 if(over&&over.r){lrot('RightArm',[['z',over.r.down],['x',over.r.fwd],['y',over.r.in||0]]);lrot('RightForeArm',[['y',over.r.el]]);lrot('RightHand',[['x',over.r.wr||0]]);}
 else{lrot('RightArm',[['z',1.25],['x',-aSw]]);lrot('RightForeArm',[['y',.25+(run?.9:0)+Math.max(0,s)*.25*amp]]);lrot('RightHand',[]);}
 lrot('LeftHand',[]);
 // relaxed fingers
 for(const sd of ['Left','Right'])for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++)lrot(sd+'Hand'+f+i,[['z',(sd==='Left'?-1:1)*(over&&sd==='Right'&&over.grip?1.0:.28)]]);
 // hips bob
 const H=LB.Hips;if(H)H.position.y=LBIND.Hips.p.y+(moving?(Math.abs(c)*(run?4:2.5)-2):breathe*20);}
lolaLoad();
