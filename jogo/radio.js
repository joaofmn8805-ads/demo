/* Rádio do Sono Profundo
   Toda a música é composta na hora pelo próprio jogo (Web Audio): estilos brasileiros antigos
   (valsa-seresta, samba-canção, samba, choro, marchinha, baião) e reggae, com som de rádio AM.
   Nenhuma gravação ou composição de terceiros é usada, então não há direito autoral envolvido. */
(function(){
const mf=m=>440*Math.pow(2,(m-69)/12);
let rs=1;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];
const CH={M:[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],dim:[0,3,6,9],M6:[0,4,7,9]};
const chord=(root,t)=>CH[t].map(i=>root+i);
const SCALE={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,11],mix:[0,2,4,5,7,9,10],pent:[0,3,5,7,10]};

/* ---------------- instrumentos ---------------- */
let A=null,BUS=null,NZ=null;
function env(g,t,a,peak,d,end=.0008){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(end,t+a+d);}
function osc(type,f,t,dur,det=0){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.start(t);o.stop(t+dur+.05);return o;}
function lp(f,q=.7){const b=A.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=q;return b;}
function vib(o,t,rate,cents,delay=.15){const l=A.createOscillator(),g=A.createGain();l.frequency.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(cents,t+delay+.2);l.connect(g);g.connect(o.detune);l.start(t);l.stop(t+4);}
const I={
 pluck(t,m,d,v=.5){const f=mf(m),g=A.createGain(),fl=lp(3200,1.2);fl.frequency.setValueAtTime(3600,t);fl.frequency.exponentialRampToValueAtTime(500,t+.35);
  const o1=osc('sawtooth',f,t,1.4),o2=osc('triangle',f*2,t,1.4,4);o1.connect(fl);o2.connect(fl);fl.connect(g);g.connect(BUS);env(g,t,.004,.16*v,Math.min(1.3,d*1.6+.2));},
 bass(t,m,d,v=.6){const f=mf(m),g=A.createGain(),fl=lp(520);const o1=osc('triangle',f,t,d+.1),o2=osc('sine',f,t,d+.1);o1.connect(fl);o2.connect(fl);fl.connect(g);g.connect(BUS);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.42*v,t+.012);g.gain.setValueAtTime(.42*v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0008,t+d+.08);},
 flute(t,m,d,v=.5){const f=mf(m),g=A.createGain(),fl=lp(4200);const o1=osc('sine',f,t,d+.2),o2=osc('triangle',f,t,d+.2,3);vib(o1,t,5.4,10);vib(o2,t,5.4,10);o1.connect(fl);o2.connect(fl);fl.connect(g);g.connect(BUS);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.2*v,t+.05);g.gain.setValueAtTime(.2*v,t+Math.max(.06,d-.05));g.gain.exponentialRampToValueAtTime(.0008,t+d+.12);},
 violin(t,m,d,v=.5){const f=mf(m),g=A.createGain(),fl=lp(2300,1.5);const o1=osc('sawtooth',f,t,d+.3),o2=osc('sawtooth',f,t,d+.3,-7);vib(o1,t,6,16,.2);vib(o2,t,6,16,.2);o1.connect(fl);o2.connect(fl);fl.connect(g);g.connect(BUS);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1*v,t+.14);g.gain.setValueAtTime(.1*v,t+Math.max(.15,d-.05));g.gain.exponentialRampToValueAtTime(.0008,t+d+.25);},
 brass(t,m,d,v=.5){const f=mf(m),g=A.createGain(),fl=lp(900,2);fl.frequency.setValueAtTime(700,t);fl.frequency.linearRampToValueAtTime(2600,t+.05);fl.frequency.linearRampToValueAtTime(1500,t+.2);
  const o=osc('sawtooth',f,t,d+.1);vib(o,t,5,6,.3);o.connect(fl);fl.connect(g);g.connect(BUS);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.13*v,t+.03);g.gain.setValueAtTime(.12*v,t+Math.max(.04,d-.04));g.gain.exponentialRampToValueAtTime(.0008,t+d+.06);},
 accordion(t,m,d,v=.5){const f=mf(m),g=A.createGain(),fl=lp(2600);const os=[osc('sawtooth',f,t,d+.1,-6),osc('sawtooth',f,t,d+.1,6),osc('square',f/2,t,d+.1)];os.forEach(o=>o.connect(fl));fl.connect(g);g.connect(BUS);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07*v,t+.03);g.gain.setValueAtTime(.07*v,t+Math.max(.04,d-.03));g.gain.exponentialRampToValueAtTime(.0008,t+d+.05);},
 organ(t,m,d,v=.5){const f=mf(m),g=A.createGain(),b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=1300;b.Q.value=.8;const o1=osc('square',f,t,d),o2=osc('square',f*2,t,d);o1.connect(b);o2.connect(b);b.connect(g);g.connect(BUS);env(g,t,.004,.09*v,d);},
 kick(t,v=.8){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);o.connect(g);g.connect(BUS);env(g,t,.003,.7*v,.28);o.start(t);o.stop(t+.35);},
 surdo(t,v=.8,f0=95){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.6,t+.25);o.connect(g);g.connect(BUS);env(g,t,.004,.6*v,.55);o.start(t);o.stop(t+.7);},
 noise(t,v,f,q,d,type='bandpass'){const s=A.createBufferSource();s.buffer=NZ;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=A.createGain();s.connect(b);b.connect(g);g.connect(BUS);env(g,t,.002,v,d);s.start(t,Math.random()*1.5);s.stop(t+d+.05);},
 snare(t,v=.6){I.noise(t,.35*v,1900,.7,.13);const o=A.createOscillator(),g=A.createGain();o.frequency.value=320;o.connect(g);g.connect(BUS);env(g,t,.002,.18*v,.06);o.start(t);o.stop(t+.1);},
 rim(t,v=.6){I.noise(t,.3*v,3200,4,.04);const o=A.createOscillator(),g=A.createGain();o.frequency.value=1700;o.connect(g);g.connect(BUS);env(g,t,.001,.12*v,.03);o.start(t);o.stop(t+.06);},
 hat(t,v=.4){I.noise(t,.16*v,8500,.8,.035,'highpass');},
 shaker(t,v=.4){I.noise(t,.14*v,5200,1.2,.05);},
 tamb(t,v=.6){const o=A.createOscillator(),g=A.createGain();o.frequency.value=780;o.connect(g);g.connect(BUS);env(g,t,.001,.16*v,.05);o.start(t);o.stop(t+.08);I.noise(t,.12*v,4200,3,.03);},
 tri(t,v=.5,open=false){for(const f of [4210,5290,6930]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;o.connect(g);g.connect(BUS);env(g,t,.001,.03*v,open?.35:.06);o.start(t);o.stop(t+.45);}},
};

/* ---------------- compositor ---------------- */
// melodia: anda por graus da escala, prefere notas do acorde nos tempos fortes
function melody(prog,beats,patterns,key,scale,lo,hi,endRoot=true){const sc=[];for(let o=-24;o<=36;o+=12)for(const s of SCALE[scale])sc.push(key+o+s);
  const inR=n=>n>=lo&&n<=hi;const out=[];let prev=lo+Math.round((hi-lo)*.45);
  prog.forEach((c,bi)=>{const tones=c.map(x=>x%12);const pat=bi===prog.length-1&&endRoot?[[0,beats]]:pick(patterns);
    out.push(pat.map(([b,d],j)=>{if(d<0)return null;let n;const strong=b%1===0;
      if(bi===prog.length-1&&endRoot&&j===0){n=sc.filter(inR).filter(x=>x%12===c[0]%12).sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev))[0]||prev;}
      else if(strong||rnd()<.4){const cand=sc.filter(inR).filter(x=>tones.includes(x%12));n=cand.sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev))[Math.floor(rnd()*Math.min(2,cand.length))]||prev;}
      else{const i=sc.indexOf(sc.filter(x=>x<=prev).pop());const st=pick([-2,-1,-1,1,1,2]);n=sc[Math.max(0,Math.min(sc.length-1,i+st))];if(!inR(n))n=prev;}
      prev=n;return [b,d,n];}).filter(Boolean));});return out;}
function progOf(key,degs){return degs.map(([d,t])=>chord(key+d,t));}

const STY={
 valsa(){const key=pick([50,52,53,55,57]),bpm=88+rnd()*12;
  const A1=progOf(key,[[0,'m'],[0,'m'],[5,'m'],[5,'m'],[7,'7'],[7,'7'],[0,'m'],[7,'7']]),B1=progOf(key,[[8,'M'],[8,'M'],[5,'m'],[5,'m'],[2,'dim'],[7,'7'],[0,'m'],[0,'m']]);
  const pats=[[[0,3]],[[0,1],[1,1],[2,1]],[[0,2],[2,1]],[[0,1.5],[1.5,.5],[2,1]],[[0,1],[1,2]]];
  const mA=melody(A1,3,pats,key,'min',67,84),mB=melody(B1,3,pats,key,'min',69,86);const lead=pick(['violin','flute']);
  const sec=[[A1,mA],[A1,mA],[B1,mB],[A1,mA]];
  return {bpm,beats:3,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[];ev.push(['bass',0,c[0]-12,.9,.7]);
    for(const b of [1,2])for(const n of c.slice(0,3))ev.push(['pluck',b,n+12,.5,.4]);for(const [b,d,n] of Mm[i%8])ev.push([lead,b,n,d,.6]);return ev;}};},
 bolero(){const key=pick([52,55,57,50]),bpm=70+rnd()*8;
  const A1=progOf(key,[[0,'M6'],[9,'m7'],[2,'m7'],[7,'7'],[0,'M6'],[9,'7'],[2,'m7'],[7,'7']]),B1=progOf(key,[[5,'M'],[5,'m'],[0,'M6'],[9,'7'],[2,'m7'],[7,'7'],[0,'M6'],[0,'M6']]);
  const pats=[[[0,4]],[[0,2],[2,2]],[[0,1.5],[1.5,.5],[2,2]],[[0,3],[3,1]],[[0,1],[1,1],[2,2]]];
  const mA=melody(A1,4,pats,key,'maj',67,84),mB=melody(B1,4,pats,key,'maj',69,86);const sec=[[A1,mA],[A1,mA],[B1,mB],[A1,mA]];
  return {bpm,beats:4,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[['bass',0,c[0]-12,1.4,.7],['bass',1.5,c[2]-12,.45,.5],['bass',2,c[0]-12,1.8,.6]];
    [0,.5,1,1.5,2,2.5,3,3.5].forEach((b,j)=>ev.push(['pluck',b,c[j%c.length]+12+(j>3?12:0),.5,.32]));
    for(const b of [0,.5,1,1.5,2,2.5,3,3.5])ev.push(['shaker',b,0,0,b%1?.25:.4]);ev.push(['rim',1.5,0,0,.35]);ev.push(['rim',3,0,0,.3]);
    for(const [b,d,n] of Mm[i%8])ev.push(['violin',b,n,d,.6]);return ev;}};},
 reggae(){const key=pick([57,55,52,50]),bpm=72+rnd()*8;const minor=rnd()<.6;
  const P=minor?progOf(key,pick([[[0,'m'],[0,'m'],[10,'M'],[10,'M']],[[0,'m'],[5,'m'],[0,'m'],[7,'m']],[[0,'m'],[8,'M'],[10,'M'],[0,'m']]])):progOf(key,pick([[[0,'M'],[5,'M'],[7,'M'],[5,'M']],[[0,'M'],[0,'M'],[5,'M'],[7,'M']]]));
  const pats=[[[0,1],[1,-1],[1.5,.5],[2,1.5]],[[0,-1],[.5,.5],[1,.5],[1.5,1],[3,1]],[[0,2],[2,-1]],[[0,-1],[2,.5],[2.5,.5],[3,1]]];
  const m1=melody(P.concat(P),4,pats,key,minor?'pent':'maj',69,81,false);
  return {bpm,beats:4,bars:32,bar(i){const c=P[i%4],ev=[];for(let b=0;b<4;b+=.5)ev.push(['hat',b+(b%1?.04:0),0,0,b%1?.2:.32]);ev.push(['kick',2,0,0,.85]);ev.push(['rim',2,0,0,.55]);if(i%4===3)ev.push(['rim',3.5,0,0,.4]);
    for(const b of [1,3])for(const n of c)ev.push(['organ',b,n+12,.16,.55]),ev.push(['pluck',b,n+12,.12,.25]);
    const r=c[0]-12;ev.push(['bass',0,r,.7,.8],['bass',1.5,r+7,.4,.6],['bass',2.5,r,.4,.7],['bass',3,r+(minor?10:12),.45,.6]);
    if(i>=8&&i<24)for(const [b,d,n] of m1[i%8])ev.push(['flute',b,n,d*.9,.45]);return ev;}};},
 samba(){const key=pick([55,57,53,50,52]),bpm=96+rnd()*10;
  const A1=progOf(key,[[0,'M'],[9,'7'],[2,'m7'],[7,'7'],[0,'M'],[0,'7'],[5,'M'],[5,'m']]),B1=progOf(key,[[4,'m7'],[9,'7'],[2,'m7'],[7,'7'],[0,'M'],[9,'7'],[2,'m7'],[7,'7']]);
  const pats=[[[0,.5],[.75,.75],[1.5,.5],[2,1],[3,.5],[3.5,.5]],[[0,1],[1.25,.75],[2,.5],[2.75,1.25]],[[.25,.5],[1,.5],[1.5,1],[2.5,1.5]],[[0,.75],[.75,.75],[1.5,.5],[2,2]]];
  const mA=melody(A1,4,pats,key,'maj',69,86),mB=melody(B1,4,pats,key,'maj',69,86);const lead=pick(['flute','brass']);const sec=[[A1,mA],[B1,mB],[A1,mA],[B1,mB]];
  const cav=[0,.5,.75,1.25,1.75,2,2.5,2.75,3.25,3.75],tam=[0,.5,.75,1.25,1.75,2,2.5,2.75,3.25,3.75];
  return {bpm,beats:4,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[['surdo',1,0,0,.9],['surdo',3,0,0,.95],['surdo',0,0,0,.35],['surdo',2,0,0,.35]];
    for(let b=0;b<4;b+=.25)ev.push(['shaker',b,0,0,(b*4)%2?.2:.38]);for(const b of tam)ev.push(['tamb',b,0,0,.4]);
    for(const b of cav)ev.push(['pluck',b,c[0]+24,.1,.3],['pluck',b,c[1]+24,.1,.3],['pluck',b,c[2]+12,.1,.3]);
    ev.push(['bass',0,c[0]-12,.45,.7],['bass',.75,c[2]-12,.25,.5],['bass',1,c[0]-12,.45,.6],['bass',2,c[0]-12,.45,.7],['bass',3,c[2]-12,.25,.5],['bass',3.5,c[0]-11,.45,.55]);
    for(const [b,d,n] of Mm[i%8])ev.push([lead,b,n,d*.95,.6]);return ev;}};},
 choro(){const key=pick([50,52,55,57]),bpm=84+rnd()*10;
  const A1=progOf(key,[[0,'M'],[0,'M'],[9,'7'],[9,'7'],[2,'m'],[2,'m'],[7,'7'],[7,'7']]),B1=progOf(key,[[0,'M'],[0,'7'],[5,'M'],[5,'m'],[0,'M'],[9,'7'],[2,'m7'],[7,'7']]);
  const mel16=(P)=>P.map((c,bi)=>{const out=[];const up=bi%2===0;const tones=[];for(let o=12;o<=24;o+=12)for(const n of c)tones.push(n+o);tones.sort((a,b)=>a-b);
    for(let s=0;s<16;s++){let n;if(bi===P.length-1&&s>=8){if(s===8)out.push([2,2,c[0]+24]);continue;}n=tones[up?s%tones.length:(tones.length-1-s%tones.length)];if(s%4===3&&rnd()<.5)n-=1;out.push([s/4,.24,n]);}return out;});
  const mA=mel16(A1),mB=mel16(B1);const sec=[[A1,mA],[A1,mA],[B1,mB],[A1,mA]];
  return {bpm,beats:4,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[];for(let b=0;b<4;b+=.25)ev.push(['shaker',b,0,0,(b*4)%4===0?.45:.2]);ev.push(['tamb',1,0,0,.25],['tamb',3,0,0,.25]);
    for(const b of [.5,1.25,2.5,3.25])for(const n of c.slice(0,3))ev.push(['pluck',b,n+12,.15,.3]);
    for(let b=0;b<4;b+=.5)ev.push(['bass',b,c[(b*2)%c.length]-12+(b===3.5?-1:0),.4,.55]);for(const [b,d,n] of Mm[i%8])ev.push(['flute',b,n,d,.5]);return ev;}};},
 marchinha(){const key=pick([55,57,53,58]),bpm=116+rnd()*10;
  const A1=progOf(key,[[0,'M'],[0,'M'],[7,'7'],[7,'7'],[7,'7'],[7,'7'],[0,'M'],[0,'M']]),B1=progOf(key,[[5,'M'],[5,'M'],[0,'M'],[0,'M'],[2,'7'],[7,'7'],[0,'M'],[0,'M']]);
  const pats=[[[0,.5],[.5,.5],[1,1],[2,.5],[2.5,.5],[3,1]],[[0,1],[1,1],[2,2]],[[0,.75],[.75,.25],[1,1],[2,1],[3,1]],[[0,.5],[.5,.5],[1,.5],[1.5,.5],[2,2]]];
  const mA=melody(A1,4,pats,key,'maj',67,84),mB=melody(B1,4,pats,key,'maj',67,84);const sec=[[A1,mA],[A1,mA],[B1,mB],[A1,mA]];
  return {bpm,beats:4,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[['brass',0,c[0]-12,.45,.5],['brass',1,c[2]-24,.45,.45],['brass',2,c[0]-12,.45,.5],['brass',3,c[2]-24,.45,.45]];
    for(const b of [.5,1.5,2.5,3.5])for(const n of c.slice(0,3))ev.push(['pluck',b,n+12,.2,.3]);for(let b=0;b<4;b+=.5)ev.push(['snare',b,0,0,b%1?.25:.45]);ev.push(['kick',0,0,0,.6],['kick',2,0,0,.6]);
    for(const [b,d,n] of Mm[i%8])ev.push(['brass',b,n,d*.9,.6]);return ev;}};},
 baiao(){const key=pick([55,57,52,50]),bpm=104+rnd()*12;
  const A1=progOf(key,[[0,'M'],[0,'M'],[5,'M'],[0,'M'],[7,'7'],[5,'M'],[0,'M'],[0,'M']]),B1=progOf(key,[[10,'M'],[10,'M'],[0,'M'],[0,'M'],[5,'M'],[7,'7'],[0,'M'],[0,'M']]);
  const pats=[[[0,.75],[.75,.75],[1.5,.5],[2,.75],[2.75,.75],[3.5,.5]],[[0,1],[1,.5],[1.5,.5],[2,2]],[[0,.5],[.5,.5],[1,.5],[1.5,.5],[2,1],[3,1]]];
  const mA=melody(A1,4,pats,key,'mix',67,84),mB=melody(B1,4,pats,key,'mix',67,84);const sec=[[A1,mA],[A1,mA],[B1,mB],[A1,mA]];
  return {bpm,beats:4,bars:32,bar(i){const [P,Mm]=sec[Math.floor(i/8)%4],c=P[i%8],ev=[];for(const h of [0,2])ev.push(['surdo',h,0,0,.8,85],['surdo',h+.75,0,0,.6,85],['rim',h+1,0,0,.35],['rim',h+1.5,0,0,.25]);
    for(let b=0;b<4;b+=.25)ev.push(['tri',b,0,0,(b*4)%2===1?.6:.35,(b*4)%4===2]);
    for(const h of [0,2])ev.push(['bass',h,c[0]-12,.6,.7],['bass',h+.75,c[0]-12,.4,.55],['bass',h+1.5,c[2]-12,.4,.55]);
    for(const b of [.5,1.5,2.5,3.5])for(const n of c.slice(0,3))ev.push(['accordion',b,n+12,.3,.35]);for(const [b,d,n] of Mm[i%8])ev.push(['accordion',b,n,d*.92,.75]);return ev;}};},
};
const NAMES={valsa:['Valsa','Seresta','Valsa lenta'],bolero:['Samba-canção','Bolero','Canção da noite'],reggae:['Reggae','Dub','Raiz'],samba:['Samba','Samba de roda','Partido'],choro:['Choro','Chorinho','Choro ligeiro'],marchinha:['Marchinha','Marcha-rancho','Frevo-canção'],baiao:['Baião','Xote','Forró']};
const OF=['da janela fechada','pra lua de março','do bloco E','da cota d’água','do bandejão','de quem ficou','da escada','do quinto andar','do sereno','da praça vazia','do último bonde','de São João','do ventilador','das cinco da tarde','da saudade','do rádio velho','sem nome','do mar que não vi','da madrugada','do vizinho'];
const STATIONS=[
 {f:'AM 640',n:'Rádio Seresta',d:'Românticas: valsas, serestas e samba-canção',st:['valsa','bolero']},
 {f:'FM 89,1',n:'Rádio Raiz',d:'Reggae, dia e noite',st:['reggae']},
 {f:'AM 980',n:'Rádio Nacional do Bloco',d:'Variedades: de tudo um pouco',st:['samba','marchinha','choro','valsa','baiao','bolero','reggae']},
 {f:'AM 1150',n:'Rádio Roda',d:'Samba e choro',st:['samba','choro']},
 {f:'AM 1270',n:'Rádio Sertão',d:'Baião, xote e forró',st:['baiao']},
];

/* ---------------- rádio ---------------- */
const R={on:false,st:0,vol:.7,song:null,bar:0,next:0,iv:null,lvl:1,muf:false,songIdx:0,gap:0,listeners:[],STATIONS};
function build(ctx){A=ctx;if(BUS)return;NZ=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  BUS=A.createGain();BUS.gain.value=.9;const sat=A.createWaveShaper();const cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*1.6)/Math.tanh(1.6);}sat.curve=cv;
  const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;const lo=A.createBiquadFilter();lo.type='lowpass';lo.frequency.value=3800;
  R.muff=A.createBiquadFilter();R.muff.type='lowpass';R.muff.frequency.value=20000;R.master=A.createGain();R.master.gain.value=0;
  BUS.connect(sat);sat.connect(hp);hp.connect(lo);lo.connect(R.muff);R.muff.connect(R.master);R.master.connect(A.destination);
  // chiado e estalos de rádio AM
  const hs=A.createBufferSource();const hb=A.createBuffer(1,A.sampleRate*3,A.sampleRate),hd=hb.getChannelData(0);for(let i=0;i<hd.length;i++){hd[i]=(Math.random()*2-1)*.05+(Math.random()<.0004?(Math.random()*2-1)*.9:0);}
  hs.buffer=hb;hs.loop=true;const hf=A.createBiquadFilter();hf.type='bandpass';hf.frequency.value=2200;hf.Q.value=.5;R.hiss=A.createGain();R.hiss.gain.value=.25;hs.connect(hf);hf.connect(R.hiss);R.hiss.connect(lo);hs.start();}
function newSong(){const s=STATIONS[R.st];rs=(Date.now()%100000)+R.songIdx*7919+R.st*101+1;const k=s.st[R.songIdx%s.st.length];R.songIdx++;R.song=STY[k]();R.song.kind=k;R.song.title=pick(NAMES[k])+' '+pick(OF);R.bar=0;R.listeners.forEach(f=>f(R));}
function schedule(){if(!R.on||!A)return;const now=A.currentTime;if(R.next<now)R.next=now+.05;
  while(R.next<now+.6){if(!R.song||R.bar>=R.song.bars){if(R.song&&R.gap===0){R.gap=1;R.next+=2.2;R.song=null;continue;}R.gap=0;newSong();}
    const sp=60/R.song.bpm,t0=R.next;for(const e of R.song.bar(R.bar)){const [ins,b,n,d,v,x]=e;const t=t0+b*sp;const f=I[ins];if(!f)continue;
      if(ins==='pluck'||ins==='bass'||ins==='flute'||ins==='violin'||ins==='brass'||ins==='accordion'||ins==='organ')f(t,n,d*sp,v);else if(ins==='surdo')f(t,v,x||95);else if(ins==='tri')f(t,v,x);else f(t,v);}
    R.next=t0+R.song.beats*sp;R.bar++;}}
function apply(){if(!A||!R.master)return;const t=A.currentTime;const g=R.on?R.vol*R.lvl:0;R.master.gain.setTargetAtTime(g*.55,t,.08);R.muff.frequency.setTargetAtTime(R.muf?700:20000,t,.1);}
R.turnOn=function(ctx){build(ctx);if(R.on)return;R.on=true;R.next=0;R.song=null;R.gap=0;R.hiss.gain.setValueAtTime(.9,A.currentTime);R.hiss.gain.setTargetAtTime(.22,A.currentTime+.4,.3);apply();if(!R.iv)R.iv=setInterval(schedule,90);schedule();};
R.turnOff=function(){R.on=false;R.song=null;apply();};
R.tune=function(i){R.st=(i+STATIONS.length)%STATIONS.length;R.songIdx=Math.floor(Math.random()*7);R.song=null;R.gap=0;if(A&&R.hiss){const t=A.currentTime;R.hiss.gain.setValueAtTime(1.2,t);R.hiss.gain.setTargetAtTime(.22,t+.5,.25);R.next=t+.7;}R.listeners.forEach(f=>f(R));};
R.setVol=function(v){R.vol=Math.max(0,Math.min(1,v));apply();};
R.place=function(lvl,muf){if(Math.abs(lvl-R.lvl)<.01&&muf===R.muf)return;R.lvl=lvl;R.muf=muf;apply();};
R.now=function(){return R.song?R.song.title:'…';};
R._render=function(ctx,st,sec){A=null;BUS=null;build(ctx);R.on=true;R.st=st;R.song=null;R.gap=0;R.next=0;R.master.gain.value=.55*R.vol;const now0=0;while(R.next<sec){const s0=R.next;
  if(!R.song||R.bar>=R.song.bars)newSong();const sp=60/R.song.bpm;for(const e of R.song.bar(R.bar)){const [ins,b,n,d,v,x]=e;const t=s0+b*sp;const f=I[ins];if(ins==='pluck'||ins==='bass'||ins==='flute'||ins==='violin'||ins==='brass'||ins==='accordion'||ins==='organ')f(t,n,d*sp,v);else if(ins==='surdo')f(t,v,x||95);else if(ins==='tri')f(t,v,x);else f(t,v);}R.next=s0+R.song.beats*sp;R.bar++;}R.on=false;A=null;BUS=null;};
window.RADIO=R;
})();
