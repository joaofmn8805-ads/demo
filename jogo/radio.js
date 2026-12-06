/* Rádio do apartamento: gravações reais (78 rotações e LP de 1955), em domínio público no Brasil
   (gravações publicadas até 1955; compositores e intérpretes falecidos antes de 1956 ou fonogramas com mais de 70 anos).
   Toca arquivos de áudio com um único elemento <audio>, passando por um filtro leve de rádio AM:
   nada de síntese em tempo real, então o jogo não trava. */
(function(){
const T=(f,t,a,c,y)=>({f:'musica/'+f+'.mp3',t,a,c,y});
const SONGS={
 luar:T('luar-do-sertao','Luar do sertão','Paulo Tapajós','Catulo da Paixão Cearense / João Pernambuco',1955),
 flor:T('flor-amorosa','Flor amorosa','Paulo Tapajós','Joaquim Callado / Catulo da Paixão Cearense',1955),
 ontem:T('ontem-ao-luar','Ontem, ao luar','Paulo Tapajós','Pedro de Alcântara / Catulo da Paixão Cearense',1955),
 caboca:T('caboca-de-caxanga','Caboca de Caxangá','Paulo Tapajós','Catulo da Paixão Cearense / João Pernambuco',1955),
 beijo:T('por-um-beijo','Por um beijo','Paulo Tapajós','Catulo da Paixão Cearense',1955),
 oque:T('o-que-tu-es','O que tu és','Paulo Tapajós','Catulo da Paixão Cearense',1955),
 sofrer:T('meu-sofrer','Meu sofrer (Queixumes)','Noel Rosa','Noel Rosa',1931),
 roupa:T('com-que-roupa','Com que roupa?','Noel Rosa','Noel Rosa',1931),
 gago:T('gago-apaixonado','O gago apaixonado','Noel Rosa','Noel Rosa',1931),
 medroso:T('malandro-medroso','Malandro medroso','Noel Rosa','Noel Rosa',1931),
 vila:T('eu-vou-pra-vila','Eu vou pra Vila','Noel Rosa','Noel Rosa',1930),
 viola:T('minha-viola','Minha viola','Noel Rosa','Noel Rosa',1929),
 ceu:T('festa-no-ceu','Festa no céu','Noel Rosa','Noel Rosa',1930),
 indig:T('mulher-indigesta','Mulher indigesta','Noel Rosa','Noel Rosa',1932),
 brej14:T('brejeiro-1914','Brejeiro','Conrad\'s Society Orchestra','Ernesto Nazareth',1914),
 brej:T('brejeiro','Brejeiro','Carolina Cardoso de Menezes','Ernesto Nazareth',null),
 escor:T('escorregando','Escorregando','Carolina Cardoso de Menezes','Ernesto Nazareth',null),
 apanhei:T('apanhei-te-cavaquinho','Apanhei-te, cavaquinho','Orquestra Brasileira','Ernesto Nazareth',null),
 tico:T('tico-tico-no-fuba','Tico-tico no fubá','Zaccarias e sua Orquestra','Zequinha de Abreu',1944),
};
const STATIONS=[
 {f:'AM 640',n:'Rádio Seresta',d:'Românticas: serestas e modinhas na voz de Paulo Tapajós',l:['luar','ontem','flor','caboca','beijo','oque','sofrer']},
 {f:'AM 980',n:'Rádio Vila',d:'Sambas de Noel Rosa, na voz dele mesmo (1929–1932)',l:['roupa','gago','vila','medroso','viola','ceu','indig']},
 {f:'AM 1150',n:'Rádio Roda',d:'Choro instrumental: Nazareth e Zequinha de Abreu',l:['brej','tico','escor','apanhei','brej14']},
 {f:'AM 1270',n:'Rádio Nacional do Bloco',d:'Variedades: de tudo um pouco',l:['roupa','luar','tico','gago','flor','brej','vila','ontem','apanhei','medroso','caboca','escor','indig','beijo','ceu','brej14','viola','oque','sofrer']},
];
const R={on:false,st:0,vol:.7,lvl:1,muf:false,idx:0,listeners:[],STATIONS,SONGS};
let A=null,el=null,src=null,master=null,muff=null,hiss=null,pend=false;
const emit=()=>R.listeners.forEach(f=>{try{f(R);}catch(e){}});
function build(ctx){if(el&&A===ctx)return;A=ctx;el=new Audio();el.preload='auto';el.addEventListener('ended',()=>{if(R.on)playIdx(R.idx+1,0);});
  el.addEventListener('error',()=>{if(R.on)setTimeout(()=>playIdx(R.idx+1,0),600);});
  try{src=A.createMediaElementSource(el);}catch(e){src=null;}
  master=A.createGain();master.gain.value=0;
  if(src){// rádio AM: corta graves e agudos, um pouco de chiado
    const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=160;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;
    muff=A.createBiquadFilter();muff.type='lowpass';muff.frequency.value=20000;
    src.connect(hp);hp.connect(lp);lp.connect(muff);muff.connect(master);master.connect(A.destination);
    const hb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),hd=hb.getChannelData(0);for(let i=0;i<hd.length;i++)hd[i]=(Math.random()*2-1)*.04+(Math.random()<.0003?(Math.random()*2-1)*.5:0);
    const hs=A.createBufferSource();hs.buffer=hb;hs.loop=true;const hf=A.createBiquadFilter();hf.type='bandpass';hf.frequency.value=2400;hf.Q.value=.6;hiss=A.createGain();hiss.gain.value=0;hs.connect(hf);hf.connect(hiss);hiss.connect(muff);hs.start();}
}
function apply(){if(!el)return;const g=R.on?R.vol*R.lvl:0;
  if(src&&A){const t=A.currentTime;master.gain.setTargetAtTime(g,t,.08);muff.frequency.setTargetAtTime(R.muf?650:20000,t,.1);}
  else{el.volume=Math.max(0,Math.min(1,g*(R.muf?.5:1)));}}
function crackle(){if(!hiss||!A)return;const t=A.currentTime;hiss.gain.cancelScheduledValues(t);hiss.gain.setValueAtTime(.9,t);hiss.gain.setTargetAtTime(.12,t+.35,.25);}
// a rádio está "ao vivo": ao sintonizar, entra no meio da música que já estava tocando
function liveSpot(st){const l=STATIONS[st].l;const sec=Math.floor(Date.now()/1000)+st*977;const per=185;const slot=Math.floor(sec/per);return {i:slot%l.length,off:(sec%per)*.6};}
function playIdx(i,off){const l=STATIONS[R.st].l;R.idx=((i%l.length)+l.length)%l.length;const s=SONGS[l[R.idx]];
  el.src=s.f;const go=()=>{if(off){try{el.currentTime=Math.min(off,Math.max(0,(el.duration||200)-20));}catch(e){}}const p=el.play();if(p&&p.catch)p.catch(()=>{pend=true;});};
  if(off)el.addEventListener('loadedmetadata',go,{once:true});else go();emit();}
// navegadores só deixam tocar depois de um toque/clique: tenta de novo no próximo
addEventListener('pointerdown',()=>{if(pend&&R.on&&el){pend=false;const p=el.play();if(p&&p.catch)p.catch(()=>{pend=true;});}},true);
R.turnOn=function(ctx){build(ctx);if(R.on)return;R.on=true;const L=liveSpot(R.st);playIdx(L.i,L.off);crackle();apply();};
R.turnOff=function(){R.on=false;apply();if(el){setTimeout(()=>{if(!R.on)el.pause();},250);}emit();};
R.tune=function(i){R.st=(i+STATIONS.length)%STATIONS.length;if(R.on&&el){const L=liveSpot(R.st);crackle();playIdx(L.i,L.off);}emit();};
R.next=function(){if(R.on&&el)playIdx(R.idx+1,0);};
R.setVol=function(v){R.vol=Math.max(0,Math.min(1,v));apply();};
R.place=function(lvl,muf){if(Math.abs(lvl-R.lvl)<.01&&muf===R.muf)return;R.lvl=lvl;R.muf=muf;apply();};
R.song=function(){return SONGS[STATIONS[R.st].l[R.idx]];};
R.now=function(){const s=R.song();return s?`${s.t} — ${s.a}`:'…';};
Object.defineProperty(R,'_el',{get:()=>el});
window.RADIO=R;
})();
