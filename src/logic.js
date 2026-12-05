/* ================= sala: lógica ================= */
const G=(m,f,n)=>{const g=S.char&&S.char.g;return g==='m'?m:g==='f'?f:n;};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let onDone=null;
const power=()=>!!(S.bk&&S.bk.geral);
const fridgeOn=()=>power()&&!!S.bk.geladeira;
const salaLightOn=()=>power()&&!!S.bk.sala&&!!S.f.salaSwitch;
Object.assign(ACT,{
 espelho(){if(S.f.created){say(`${esc(S.char.name)}. Ainda sou eu.`,'A torneira continua seca.');return;}
  sfx('pipe');say('Abro a torneira. O cano tosse, estala, e não sai nada.','O espelho está coberto de pó. Passo a mão no vidro.',has('celular')&&S.charge>2?'Acendo a lanterna do celular.':'A luz fria do corredor mal chega até aqui.','Por baixo do pó, um rosto que eu demoro a reconhecer.');onDone=startCreate;},
 banheiro1(){if(!S.f.wc){S.f.wc=1;note('Banheiro do vaso: a descarga está seca. Cada descarga vai custar água.');}say('O banheiro do vaso. Abro a porta só um pouco: cheiro de ralo seco.','A caixa da descarga está vazia. Do lado, um balde.','Cada descarga vai custar água.');},
 banheiro2(){sfx('pipe');say('O banheiro do chuveiro. É ali também que fica o tanque onde a gente lavava a louça.','Abro o registro. O cano treme, e não sai nada.',S.f.fridgeNote?'Água só na cota. Seis da manhã.':'Cortaram a água?');},
 galoes(){if(!S.f.jugs){S.f.jugs=1;note('Dois galões de 20 litros, vazios, marcados 507.');}say('Dois galões de vinte litros. Vazios.','Na fita crepe, escrito à mão: <em>507</em>.',S.f.fridgeNote?'Era aqui que a gente guardava a cota de água.':'');},
 quartoRafa(){say('A porta do quarto do Rafa. Trancada.','Bato. Chamo o nome dele. Nada.');},
 quartoLucia(){say('A porta do quarto da Lúcia. Trancada também.','Encosto o ouvido na madeira. Silêncio.');},
 interruptorSala(){sfx('click');if(!power()||!S.bk.sala){say('Clique. Nada.',power()?'O disjuntor da sala deve estar desligado.':'A sala inteira está sem energia. O quadro de luz fica do lado da porta de entrada.');return;}
  S.f.salaSwitch=S.f.salaSwitch?0:1;if(S.f.salaSwitch){tubeFlick=1.1;sfx('tube');if(!S.f.salaLit){S.f.salaLit=1;say('A lâmpada fluorescente pisca, hesita, e acende.','A sala inteira aparece de uma vez. O pó em tudo.');}}},
 armarinho(){if(!S.f.cab){S.f.cab=1;note('O armarinho da sala: fogareiro elétrico, chaleira, pratos. Era a nossa cozinha.');}say('O armarinho da sala. Em cima, o fogareiro elétrico e a chaleira.','Como o bloco não tem cozinha, era aqui que a gente cozinhava.','Dentro: pratos, uma panela amassada, um pote de sal empedrado.');},
 geladeira(){if(!S.f.fridgeNote){S.f.fridgeNote=1;note('Bilhete do Rafa na geladeira: água só na cota, das 6h às 6h20. Encher os galões.');say('Preso com um ímã na porta da geladeira, um bilhete:','<em>"Galera, água só na COTA, 6h – 6h20. Enche os galões!! — R."</em>','R. O Rafa. Quando foi que ele escreveu isso?');return;}
  if(fridgeOn()){if(!S.f.fridgeWorks){S.f.fridgeWorks=1;note('A geladeira funciona de novo. Dá para guardar comida.');}say('A geladeira zumbe. A luzinha de dentro acende.','Está vazia, mas funciona. Posso guardar comida aqui.');}
  else say('Abro a geladeira. Desligada. Um cheiro azedo, manchas pretas nas prateleiras.','Sem energia, não adianta guardar nada aqui.');},
 saida(){if(!S.f.created){say('A porta do apartamento. Duas trancas e uma corrente, tudo passado por dentro.','Pelo vão de baixo entra uma luz fria.','Ainda não. Eu nem sei direito em que estado eu estou.');return;}
  if(!power()){say('Antes de sair, preciso de luz aqui dentro e entender o que está acontecendo.','O quadro de luz fica bem aqui, do lado da porta.');return;}
  say('Encosto o olho no olho mágico.','O corredor do quinto andar. Luzes de emergência, alaranjadas, piscando.','As portas dos outros apartamentos, iguais à nossa. Todas fechadas.','Lá no fundo, uma pilha de móveis, colchões e grades fecha o corredor. Uma barricada.');onDone=showEnd;},
 quadro(){openBreaker();},
 sofa(){say('O sofá da sala. A espuma amarela escapa pelos rasgos.','Quantas noites de estudo nesse sofá.');},
 avisos(){if(!S.f.avisos){S.f.avisos=1;note('Comunicado: desde janeiro de 2035, a água é por cota diária por apartamento.');note('Bilhete no quadro de avisos: não subir o geral com o chuveiro ligado.');}
  say('O quadro de avisos. Papéis amarelados: assembleia do bloco, a escala da limpeza, uma festa.','Um comunicado mais novo, impresso: <em>"A partir de janeiro de 2035, o abastecimento de água será feito por COTA DIÁRIA, por apartamento."</em>','E num papel menor, à mão: <em>"NÃO subir o geral c/ chuveiro ligado!! cai tudo"</em>');},
});
// breaker panel puzzle: two ways through, by attribute (Percepção/Memória) or by exploring (aviso no quadro de cortiça)
const BKS=[['geral','GERAL'],['quartos','quartos'],['sala','sala'],['geladeira','geladeira'],['chuveiro','chuveiro']];
let bkTrips=0,tubeFlick=0;
function bkHint(t){$('#bkHint').innerHTML=t;}
function openBreaker(){$('#mBreak').hidden=false;sfx('soft');let h;
  if(power())h='Tudo armado. Do outro lado da sala, a geladeira zumbe.';
  else{h='A tampa range. Cinco disjuntores, com fita crepe e letra de caneta. O geral está desarmado.';const a=(S.char&&S.char.at)||{};
   if(a.per>=3)h+='<br><em>Percepção:</em> o do chuveiro está ligado. Chuveiro elétrico puxa muita energia.';
   else if(a.mem>=3)h+='<br><em>Memória:</em> o Rafa sempre repetia, "desliga o chuveiro antes de subir o geral, senão cai tudo".';}
  bkHint(h);renderBreaker();}
function renderBreaker(){const r=$('#bkRow');r.innerHTML='';for(const [k,l] of BKS){const b=document.createElement('button');b.className='bkr'+(k==='geral'?' geral':'');b.setAttribute('aria-pressed',S.bk[k]?'true':'false');b.setAttribute('aria-label',l+(S.bk[k]?', ligado':', desligado'));b.innerHTML='<span class="sw"><span class="lev"></span></span><span class="tape">'+l+'</span>';b.onclick=()=>flipBreaker(k);r.append(b);}}
function flipBreaker(k){const was=power();S.bk[k]=S.bk[k]?0:1;sfx('breaker');renderBreaker();
  if(S.bk.geral&&S.bk.chuveiro){setTimeout(()=>{S.bk.geral=0;renderBreaker();sfx('trip');bkTrips++;
    bkHint(bkTrips===1?'<em>CLAC.</em> O geral desarma na hora. Uma faísca, cheiro de plástico queimado. Tem alguma coisa puxando energia demais.':S.f.avisos?'Caiu de novo. O bilhete do quadro de avisos: <em>"NÃO subir o geral com o chuveiro ligado"</em>.':'Caiu de novo. Qual desses aparelhos puxa tanta energia assim?');},240);return;}
  if(!was&&power()){bkHint('O geral segura. Um estalo, e do outro lado da sala a geladeira começa a zumbir.');if(!S.f.power){S.f.power=1;note('Liguei a energia no quadro de luz. O chuveiro tem que ficar desligado.');}}
  else if(was&&!power())bkHint('Desarmo o geral. Silêncio.');}
$('#bkClose').onclick=()=>{$('#mBreak').hidden=true;if(S.f.power&&!S.f.powerSaid){S.f.powerSaid=1;say('A geladeira voltou a zumbir.','Agora o interruptor da sala deve funcionar. Fica do lado da porta do meu quarto.');}};
// sala per-frame: lights, fridge hum
let humG=null,humV=-1;
function hum(v){const a=AC;if(!a||v===humV)return;humV=v;if(!humG){if(v<=0)return;humG=a.createGain();humG.gain.value=0;const o=a.createOscillator();o.frequency.value=100;const og=a.createGain();og.gain.value=.25;o.connect(og);og.connect(humG);const s=a.createBufferSource();s.buffer=NB;s.loop=true;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=170;s.connect(f);f.connect(humG);humG.connect(a.destination);o.start();s.start();}humG.gain.setTargetAtTime(v,a.currentTime,.4);}
function salaTick(dt,t){SALA.roomGlow.intensity=S.f.lamp?.9:0;const on=salaLightOn();let k=on?1:0;
  if(on&&tubeFlick>0){tubeFlick-=dt;k=Math.random()<.45?0:.85;}else if(on&&Math.random()<.0015)k=.55;
  SALA.tubeL.intensity=1.35*k;SALA.tubeL2.intensity=.5*k;SALA.tubeL3.intensity=.5*k;SALA.tubeM.emissive.setRGB(k*.95,k,k*.95);SALA.amb.intensity=on?.3:.14;
  SALA.fridgeLed.material.color.setHex(fridgeOn()?0x40ff70:0x111111);SALA.corr.intensity=2.6+.25*Math.sin(t*.7)+(Math.random()<.003?-1.2:0);
  SALA.mirLight.intensity=VIEW==='mirror'?2.6:0;hum(fridgeOn()?(S.room==='sala'?.035:.008):0);
  if(S.room==='sala'){const pa=SALA.dust.geometry.attributes.position;for(let i=0;i<pa.count;i++){let y=pa.getY(i)-dt*.008;if(y<0)y=SH;pa.setY(i,y);}pa.needsUpdate=true;}}
// ---- character creation at the mirror ----
const SKINS=['#f0caa6','#d9a57c','#b98258','#8a5a3c','#5e3b26','#3b2519'];
const HAIRC=['#15100c','#3b2416','#7a4a22','#c9a265','#9a958e'];
const SHIRTS=['#56606b','#7a2e2a','#2e4a3a','#c8c1b0','#2a2a30','#9b7a2e'];
const ATTR=[['for','Força','arrombar, carregar, empurrar'],['res','Resistência','fome, sede, cansaço, dor'],['agi','Agilidade','escalar, correr, passar sem barulho'],['per','Percepção','notar detalhes, achar coisas'],['lab','Lábia','convencer, negociar, mentir'],['mem','Memória','lembrar do passado, de caminhos, de pessoas'],['sor','Sorte','o imprevisível']];
const APTS=8;
function defaultChar(){return {name:'',g:'',skin:3,hair:'curto',hairC:0,beard:'curta',build:'M',shirt:0,at:{for:1,res:1,agi:1,per:1,lab:1,mem:1,sor:1}};}
let CH=null;
const ptsLeft=()=>APTS-Object.values(CH.at).reduce((a,b)=>a+b-1,0);
function applyLook(c){if(!c)return;skin.color.set(SKINS[c.skin]);hairM.color.set(HAIRC[c.hairC]);shirt.color.set(SHIRTS[c.shirt]);for(const k in hairV)hairV[k].visible=k===c.hair;
  beard.visible=c.beard!=='nenhuma';if(c.beard==='cheia')beard.scale.set(1.12,.98,1.02);else beard.scale.set(.96,.66,.86);
  const bs={P:.9,M:1,G:1.13}[c.build]||1;torso.scale.x=bs;chest.scale.x=bs;hips.scale.x=bs*.98;}
function startCreate(){CH=JSON.parse(JSON.stringify(Object.assign(defaultChar(),S.char||{})));S.x=.8;S.z=1.35;S.rot=-Math.PI/2;VIEW='mirror';SALA.mirrorWiped.visible=true;applyLook(CH);$('#mCreate').hidden=false;renderCreate();ui();if(document.pointerLockElement)document.exitPointerLock();}
function renderCreate(){const seg=(key,opts)=>`<div class="seg" data-k="${key}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" class="${CH[key]===v?'on':''}">${l}</button>`).join('')}</div>`;
  const sw=(key,cols)=>`<div class="sw6" data-k="${key}">${cols.map((c,i)=>`<button type="button" data-v="${i}" class="${CH[key]===i?'on':''}" style="background:${c}" aria-label="opção ${i+1}"></button>`).join('')}</div>`;
  $('#cBody').innerHTML=`<div class="cf"><label for="cName">Nome</label><input id="cName" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(CH.name)}" placeholder="Como você se chama?"></div>
  <div class="cf"><span class="lb">Como o jogo te trata</span>${seg('g',[['m','Ele'],['f','Ela'],['n','Elu']])}</div>
  <div class="cf"><span class="lb">Idade</span><div class="fix">29 anos</div></div>
  <div class="cf"><span class="lb">Pele</span>${sw('skin',SKINS)}</div>
  <div class="cf"><span class="lb">Cabelo</span>${seg('hair',[['curto','Curto'],['raspado','Raspado'],['cacheado','Cacheado'],['longo','Longo'],['coque','Coque']])}</div>
  <div class="cf"><span class="lb">Cor do cabelo</span>${sw('hairC',HAIRC)}</div>
  <div class="cf"><span class="lb">Barba</span>${seg('beard',[['nenhuma','Nenhuma'],['curta','Curta'],['cheia','Cheia']])}</div>
  <div class="cf"><span class="lb">Estrutura</span>${seg('build',[['P','P'],['M','M'],['G','G']])}</div>
  <div class="cf"><span class="lb">Camiseta</span>${sw('shirt',SHIRTS)}</div>
  <div class="cf"><span class="lb">Atributos · <span class="pts" id="cPts"></span></span><div id="cAt"></div></div>`;
  $('#cBody').querySelectorAll('.seg,.sw6').forEach(el=>el.onclick=e=>{const b=e.target.closest('button');if(!b)return;let v=b.dataset.v;if(el.classList.contains('sw6'))v=+v;CH[el.dataset.k]=v;applyLook(CH);sfx('soft');el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));validate();});
  $('#cName').oninput=e=>{CH.name=e.target.value;validate();};
  renderAttrs();}
function renderAttrs(){$('#cAt').innerHTML=ATTR.map(([k,n,d])=>`<div class="at"><div><b>${n}</b><small>${d}</small></div><button type="button" data-k="${k}" data-d="-1" aria-label="menos ${n}">−</button><span class="v">${'●'.repeat(CH.at[k])}${'○'.repeat(5-CH.at[k])}</span><button type="button" data-k="${k}" data-d="1" aria-label="mais ${n}">+</button></div>`).join('');
  $('#cAt').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,d=+b.dataset.d,v=CH.at[k]+d;if(v<1||v>5||(d>0&&ptsLeft()<=0))return;CH.at[k]=v;sfx('soft');renderAttrs();});validate();}
function validate(){const left=ptsLeft();$('#cPts').textContent=left?`${left} ${left>1?'pontos':'ponto'} para distribuir`:'pontos distribuídos';const miss=[];if(!CH.name.trim())miss.push('nome');if(!CH.g)miss.push('como o jogo te trata');if(left)miss.push('pontos');$('#cOk').disabled=miss.length>0;$('#cMiss').textContent=miss.length?'Falta: '+miss.join(', '):'';}
$('#cOk').onclick=()=>{if($('#cOk').disabled)return;CH.name=CH.name.trim();S.char=CH;S.f.created=1;$('#mCreate').hidden=true;cam.clearViewOffset();VIEW='tp';camKey='';pickCam();ui();sfx('memory');note(`Meu nome é ${CH.name}. Tenho 29 anos.`);
  say(`Sou eu. <em>${esc(CH.name)}</em>.`,`Vinte e nove anos. ${G('Mais velho','Mais velha','Mais velhe')} do que eu me lembrava. ${G('Mais magro','Mais magra','Mais magre')}. Os olhos fundos.`,'Sete anos.','Agora preciso de luz neste apartamento. O quadro de luz fica do lado da porta de entrada.');};
function mirrorCam(dt){P.visible=true;poseP(false,dt);cam.position.set(-.62,1.5,1.35);cam.lookAt(.8,1.42,1.35);const w=innerWidth,h=innerHeight;if(w>700)cam.setViewOffset(w,h,Math.min(380,w)/2,0,w,h);else cam.setViewOffset(w,h,0,h*.27,w,h);}
// ---- moving between scenes ----
function applyRoom(){const sala=S.room==='sala';scene=sala?salaScene:roomScene;solids=sala?salaSolids:roomSolids;IT=sala?salaIT:roomIT;scene.add(P);for(const k in markEls)markEls[k].style.display='none';camKey='';if(VIEW==='tp')pickCam();}
function goTo(room,x,z,rot){S.room=room;S.x=x;S.z=z;S.rot=rot;S.pitch=-.08;applyRoom();}
function roomExit(){if(S.room==='quarto'){if(S.f.doorOpen&&S.z>D-.3)leaveRoom();}else if(S.room==='sala'&&S.z<.1)enterRoom();}
function fade(cb){const b=$('#black');$('#btext').textContent='';b.style.opacity=0;b.hidden=false;setTimeout(()=>b.style.opacity=1,20);setTimeout(()=>{cb();b.style.opacity=0;setTimeout(()=>b.hidden=true,1400);},1450);}
function enterRoom(){if(leaving)return;leaving=true;S.phase='transition';sfx('steps');fade(()=>{goTo('quarto',1.32,D-.55,Math.PI);S.phase='play';leaving=false;ui();showLoc('Bloco E · apartamento 507 · quarto do meio');});}
