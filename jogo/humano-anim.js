/* humano-anim.js — toca captura de movimento real (CMU) no esqueleto do humano, com mistura entre clipes */
(function(){
'use strict';
const HUM=window.HUM;let A=null,BIN=null;
HUM.loadAnim=async function(){if(A)return;const p=HUM.path||'';const [j,b]=await Promise.all([fetch(p+'anim.json').then(r=>r.json()),fetch(p+'anim-bin.txt').then(r=>r.arrayBuffer()).then(b=>HUM.b64(new Uint8Array(b)))]);A=j;BIN=b;
  for(const k in A.clips){const c=A.clips[k];const J=A.joints.length;c.Q=new Int16Array(BIN,c.q,c.n*J*4);c.H=new Int16Array(BIN,c.h,c.n*3);}HUM.ANIM=A;};
// nosso osso <- articulação do BVH
const MAP={Hips:'Hips',Spine:'LowerBack',Spine1:'Spine',Spine2:'Spine1',Neck:'Neck1',Head:'Head',
  LeftShoulder:'LeftShoulder',LeftArm:'LeftArm',LeftForeArm:'LeftForeArm',LeftHand:'LeftForeArm',RightShoulder:'RightShoulder',RightArm:'RightArm',RightForeArm:'RightForeArm',RightHand:'RightForeArm',
  LeftUpLeg:'LeftUpLeg',LeftLeg:'LeftLeg',LeftFoot:'LeftFoot',LeftToeBase:'LeftToeBase',RightUpLeg:'RightUpLeg',RightLeg:'RightLeg',RightFoot:'RightFoot',RightToeBase:'RightToeBase'};
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3();
class Animator{
  constructor(person){this.p=person;this.layers=[];this.t=0;this.post=null;this.rebind();}
  rebind(){this._fa=null;const p=this.p,D=HUM._D();this.order=D.bones.map((b,i)=>i);this.names=D.bones.map(b=>b.n);this.parent=D.bones.map(b=>b.p);
    this.jidx=this.names.map(n=>MAP[n]?A.joints.indexOf(MAP[n]):-1);
    // alinhamento: direção de descanso nossa -> direção de descanso do BVH
    this.align=this.names.map((n,i)=>{const j=MAP[n];if(!j)return null;const r=A.rest[(n==='LeftHand'||n==='RightHand')?j:j];const to=new THREE.Vector3(r[0],r[1],r[2]).normalize();
      let from=p.dir[i].clone();
      if(n==='Hips')return new THREE.Quaternion(); // coluna: quase vertical nos dois
      return new THREE.Quaternion().setFromUnitVectors(from,to);});
    const hi=this.names.indexOf('Hips');this.hipH=p.heads[hi].y;this.hipRest=p.heads[hi].clone();
    this.W=this.names.map(()=>new THREE.Quaternion());this.iNeck=this.names.indexOf('Neck');this.iHead=this.names.indexOf('Head');for(const k in A.clips)A.clips[k].fix=null;}
  play(name,o={}){const c=A.clips[name];if(!c)return;const cur=this.layers[this.layers.length-1];if(cur&&cur.name===name&&!o.restart)return cur;
    const L={name,c,t:o.t||0,speed:o.speed||1,w:this.layers.length?0:1,fade:o.fade??.3,loop:o.loop??c.loop,onEnd:o.onEnd,ended:false,rev:!!o.reverse,lockXZ:!!o.lockXZ};
    this.layers.push(L);if(this.layers.length>3)this.layers.shift();return L;}
  clipFix(c,name){if(c.fix!=null)return c.fix;if(/sentar|levantar|rostoNasMaos|triste|tropeco|encolher|deitado/.test(name))return c.fix=0;
    const J=A.joints.length,jh=A.joints.indexOf('Head');const ih=this.names.indexOf('Head');let sy=0,k=0;
    for(let f=0;f<c.n;f+=3){const o=(f*J+jh)*4;_q.set(c.Q[o],c.Q[o+1],c.Q[o+2],c.Q[o+3]).normalize().multiply(this.align[ih]);sy+=_v.set(0,0,1).applyQuaternion(_q).y;k++;}
    const a=Math.asin(Math.max(-1,Math.min(1,sy/k)));const d=-.1-a;return c.fix=d>0?-d*.9:0;}
  get current(){return this.layers[this.layers.length-1];}
  sample(L,out,hp){const c=L.c,J=A.joints.length,n=c.n;let f=L.t*A.fps;if(L.rev)f=(n-1)-f;
    if(L.loop){f=((f%n)+n)%n;}else f=Math.max(0,Math.min(n-1,f));
    const i0=Math.floor(f),i1=L.loop?(i0+1)%n:Math.min(n-1,i0+1),k=f-i0;
    for(let j=0;j<J;j++){const o0=(i0*J+j)*4,o1=(i1*J+j)*4;_q.set(c.Q[o0],c.Q[o0+1],c.Q[o0+2],c.Q[o0+3]).normalize();_q2.set(c.Q[o1],c.Q[o1+1],c.Q[o1+2],c.Q[o1+3]).normalize();out[j].copy(_q).slerp(_q2,k);}
    hp.set(c.H[i0*3]*(1-k)+c.H[i1*3]*k,c.H[i0*3+1]*(1-k)+c.H[i1*3+1]*k,c.H[i0*3+2]*(1-k)+c.H[i1*3+2]*k).multiplyScalar(1e-4);}
  update(dt){if(!this.layers.length)return;const J=A.joints.length;
    this._a=this._a||Array.from({length:J},()=>new THREE.Quaternion());this._b=this._b||Array.from({length:J},()=>new THREE.Quaternion());
    const acc=this._a,tmp=this._b;const hp=new THREE.Vector3(),th=new THREE.Vector3();
    for(const L of this.layers){L.t+=dt*L.speed;if(!L.loop&&!L.ended&&L.t*A.fps>=L.c.n-1){L.ended=true;L.onEnd&&L.onEnd();}}
    const top=this.layers[this.layers.length-1];top.w=Math.min(1,top.w+(top.fade>0?dt/top.fade:1));
    if(top.w>=1)this.layers=[top];
    this.layers.forEach((L,li)=>{if(li===0){this.sample(L,acc,hp);if(L.lockXZ){hp.x=0;hp.z=0;}return;}this.sample(L,tmp,th);if(L.lockXZ){th.x=0;th.z=0;}for(let j=0;j<J;j++){if(acc[j].dot(tmp[j])<0)tmp[j].set(-tmp[j].x,-tmp[j].y,-tmp[j].z,-tmp[j].w);acc[j].slerp(tmp[j],L.w);}hp.lerp(th,L.w);});
    // correção de postura da cabeça por clipe (a captura olha muito para baixo)
    let fx=0;this.layers.forEach((L,li)=>{const f=this.clipFix(L.c,L.name);fx=li===0?f:fx+(f-fx)*L.w;});
    // aplica: mundo -> local
    const LB=this.p.bones,W=this.W;
    for(let i=0;i<LB.length;i++){const j=this.jidx[i],par=this.parent[i];
      if(j>=0)W[i].copy(acc[j]).multiply(this.align[i]);else W[i].copy(par>=0?W[par]:_q.identity());
      if(fx&&(i===this.iNeck||i===this.iHead))W[i].multiply(_q2.setFromAxisAngle(_v.set(1,0,0),fx*(i===this.iNeck?.7:1)));
      if(par>=0)LB[i].quaternion.copy(_q.copy(W[par]).invert().multiply(W[i]));else LB[i].quaternion.copy(W[i]);}
    const h=LB[0];h.position.set(hp.x*this.hipH,hp.y*this.hipH,hp.z*this.hipH);
    this.hipOff=hp;
    this.fingers();
    if(this.post)this.post(this);}
  // dedos relaxados (a captura não tem dedos)
  fingers(){const LB=this.p.LB;const curl=this.curl??.25;
    for(const s of ['Left','Right'])for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++){const b=LB[s+'Hand'+f+i];if(!b)continue;const c=(this.grip&&s===this.gripSide)?(f==='Index'?[.4,.6,.5]:[.9,1.2,.9])[i-1]:curl*(1+(f==='Pinky'?.4:f==='Ring'?.2:0));b.quaternion.setFromAxisAngle(this.fingerAxis(s,f),c);}
    for(const s of ['Left','Right'])for(let i=1;i<=3;i++){const b=LB[s+'HandThumb'+i];if(b)b.quaternion.setFromAxisAngle(_v.set(0,s==='Left'?-1:1,0).normalize(),.15);}}
  fingerAxis(s,f){// eixo de flexão: perpendicular à direção do dedo, no plano da palma
    const k=s+f;this._fa=this._fa||{};if(this._fa[k])return this._fa[k];const n=this.names,p=this.p;const i=n.indexOf(s+'Hand'+f+'1');const d=p.dir[i].clone().normalize();
    const H=p.heads[n.indexOf(s+'Hand')],M=p.heads[n.indexOf(s+'HandMiddle1')],I=p.heads[n.indexOf(s+'HandIndex1')],P=p.heads[n.indexOf(s+'HandPinky1')];
    const F=M.clone().sub(H).normalize(),X=I.clone().sub(P);X.sub(F.clone().multiplyScalar(X.dot(F))).normalize();const N=new THREE.Vector3().crossVectors(X,F).normalize();
    const ax=new THREE.Vector3().crossVectors(d,N).normalize();if(s==='Left')ax.negate();return this._fa[k]=ax.multiplyScalar(1);}
  // utilidade: gira um osso (em eixos do mundo) por cima do que a animação colocou
  addWorld(name,axis,ang){const i=this.names.indexOf(name);if(i<0)return;const par=this.parent[i];const LB=this.p.bones;_q.setFromAxisAngle(axis,ang);
    const Wn=_q.multiply(this.W[i]);this.W[i].copy(Wn);LB[i].quaternion.copy(_q2.copy(par>=0?this.W[par]:new THREE.Quaternion()).invert().multiply(Wn));
    // filhos mapeados mantêm a orientação de mundo da captura; filhos não mapeados seguem
    for(let c=0;c<LB.length;c++)if(this.parent[c]===i){if(this.jidx[c]>=0)LB[c].quaternion.copy(_q2.copy(this.W[i]).invert().multiply(this.W[c]));else this.W[c].copy(this.W[i]);}}
}
// segura os braços perto do corpo (a captura de corrida abre demais os braços para o lado)
Animator.prototype.tameArms=function(maxA,w=1){const n=this.names,P=this.fk();const sp=P[n.indexOf('Spine1')]||P[n.indexOf('Spine')];
  for(const sd of ['Left','Right']){const iA=n.indexOf(sd+'Arm'),iF=n.indexOf(sd+'ForeArm');if(iA<0||iF<0)continue;const P2=this.fk();
    const sg=Math.sign(P2[iA].x-sp.x)||1;const d=P2[iF].clone().sub(P2[iA]).normalize();const l=d.x*sg,dn=-d.y;const phi=Math.atan2(l,dn);if(phi<=maxA)continue;
    const r=Math.hypot(l,dn),ph2=phi+(maxA-phi)*w;const t=new THREE.Vector3(r*Math.sin(ph2)*sg,-r*Math.cos(ph2),d.z).normalize();
    const ax=new THREE.Vector3().crossVectors(d,t);if(ax.lengthSq()<1e-8)continue;ax.normalize();this.addWorld(sd+'Arm',ax,d.angleTo(t));}};
// posições (espaço da raiz) por cinemática direta a partir das rotações de mundo
Animator.prototype.fk=function(){const LB=this.p.bones,W=this.W;this._P=this._P||LB.map(()=>new THREE.Vector3());const P=this._P;
  for(let i=0;i<LB.length;i++){const par=this.parent[i];if(par<0)P[i].copy(LB[i].position);else P[i].copy(LB[i].position).applyQuaternion(W[par]).add(P[par]);}return P;};
// IK de dois ossos: braço até o pulso T (espaço da raiz), mão com orientação Qh (opcional), peso w
Animator.prototype.ik=function(side,T,Qh,w,pole){if(w<=0)return;const n=this.names;const iS=n.indexOf(side+'Arm'),iE=n.indexOf(side+'ForeArm'),iH=n.indexOf(side+'Hand');const LB=this.p.bones,W=this.W;
  const P=this.fk();const S=P[iS];const a=LB[iE].position.length(),b=LB[iH].position.length();
  const ST=T.clone().sub(S);let d=ST.length();const u=ST.clone().normalize();d=Math.max(Math.abs(a-b)+1e-3,Math.min(a+b-1e-4,d));
  const cosA=(a*a+d*d-b*b)/(2*a*d),sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
  const pl=(pole||new THREE.Vector3(side==='Right'?-.4:.4,-1,-.5)).clone();pl.sub(u.clone().multiplyScalar(pl.dot(u))).normalize();
  const E=S.clone().add(u.clone().multiplyScalar(a*cosA)).add(pl.multiplyScalar(a*sinA));const Tt=S.clone().add(u.clone().multiplyScalar(d));
  const q0a=W[iS].clone(),q0e=W[iE].clone(),q0h=W[iH].clone();
  const dA=LB[iE].position.clone().normalize().applyQuaternion(W[iS]);const qa=new THREE.Quaternion().setFromUnitVectors(dA,E.clone().sub(S).normalize()).multiply(W[iS]);
  const dE=LB[iH].position.clone().normalize().applyQuaternion(W[iE]);const qe0=W[iE].clone().premultiply(new THREE.Quaternion().setFromUnitVectors(dA,E.clone().sub(S).normalize()));
  const dE2=LB[iH].position.clone().normalize().applyQuaternion(qe0);const qe=new THREE.Quaternion().setFromUnitVectors(dE2,Tt.clone().sub(E).normalize()).multiply(qe0);
  const qh=Qh?Qh.clone():qe.clone().multiply(q0e.clone().invert().multiply(q0h));
  W[iS].copy(q0a).slerp(qa,w);W[iE].copy(q0e).slerp(qe,w);W[iH].copy(q0h).slerp(qh,w);
  for(const i of [iS,iE,iH]){const par=this.parent[i];LB[i].quaternion.copy(_q.copy(W[par]).invert().multiply(W[i]));}
  // dedos não mapeados seguem a mão (já são locais)
};
// referencial da mão no repouso: dedos (y) e palma (z), polegar (x)
Animator.prototype.handBasis=function(side){const n=this.names,p=this.p;const iH=n.indexOf(side+'Hand'),iM=n.indexOf(side+'HandMiddle1'),iI=n.indexOf(side+'HandIndex1'),iP=n.indexOf(side+'HandPinky1');
  const F=p.heads[iM].clone().sub(p.heads[iH]).normalize();const X=p.heads[iI].clone().sub(p.heads[iP]);X.sub(F.clone().multiplyScalar(X.dot(F))).normalize();
  let N=new THREE.Vector3().crossVectors(X,F).normalize();X.negate();N.negate(); // palma para +z (lado do celular)
  const m=new THREE.Matrix4().makeBasis(X,F,N);return new THREE.Quaternion().setFromRotationMatrix(m);};
HUM.Animator=Animator;
})();
