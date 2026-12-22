// UI shared by all growth stages. Model and environment are only loaded on opening Petting.
window.LunorisGrowthLimit=id=>id==='hope'||id==='joy'?3:4;
window.createPetting = function createPetting(root,tools,api){
 const echoes=['hope','joy','stillness','wonder','sadness','serenity'];
 const species={freddy:'Miniature Dachshund',fareeda:'Munchkin Scottish Fold Cat',kurtam:'Sugar Glider',centric:'Blue-and-gold Macaw'};
 const forms=['Cocoon','Pre-Hatch','Hatched','Young Adult'];
 const shots={freddy:'freddy-hub',fareeda:'A156',kurtam:'A163',centric:'A148'};
 const moods=['Calm','Unsettled','Strained'];
 const traits={
  freddy:['Awareness','Notices danger and hidden treasure from farther away.','wonder'],
  fareeda:['Serenity','Her presence eases Fear and Stress for longer.','serenity'],
  kurtam:['Curiosity','Glides farther and spots hidden ledges.','hope'],
  centric:['Wisdom','Spots hidden objects from farther away.','stillness']
 };
 // Hope and Joy do not reach Young Adult in the Chapter 1 preview.
 const passives={
  stillness:'Slows Clarity loss under stress.',
  sadness:'Helps Lunora recover after a nightmare.',
  wonder:'Helps reveal hidden paths.',
  serenity:'Slows Clarity loss during panic.'
 };
 const label=s=>s[0].toUpperCase()+s.slice(1);
 const paths={
  hope:'M24 39C20 29 9 21 24 4C39 21 28 29 24 39ZM17 17Q12 11 6 14Q2 18 2 25Q10 30 20 30M31 17Q36 11 42 14Q46 18 46 25Q38 30 28 30M24 27Q18 19 24 12Q30 19 24 27ZM15 42Q22 38 33 41Q29 45 18 45Q14 45 15 42Z',
  joy:'M24 4Q36 13 27 23Q39 15 44 24Q39 34 27 27Q35 36 24 44Q14 36 21 27Q10 34 4 24Q9 15 21 23Q13 13 24 4ZM10 10L13 13M38 10L35 13M10 38L13 35M38 38L35 35',
  stillness:'M4 23Q24 6 44 23Q24 37 4 23ZM24 6V12M24 34V42M15 22Q24 29 33 22M9 10L13 14M39 10L35 14',
  wonder:'M24 4Q27 21 44 24Q27 26 24 44Q21 27 4 24Q21 21 24 4ZM9 13Q36 9 40 34Q14 38 9 13Z',
  sadness:'M24 4C21 14 9 22 9 31C9 48 39 48 39 31C39 22 27 14 24 4ZM17 27Q13 35 23 37M5 10L4 14M43 10L42 14',
  serenity:'M2 32Q24 39 46 32M10 40Q24 44 38 40M24 6C17 16 15 22 24 29C33 22 31 16 24 6ZM17 20L5 16Q6 29 22 30M31 20L43 16Q42 29 26 30',
  growth:'M23 41C19 30 24 17 35 10M24 27Q19 11 42 5Q44 26 24 27ZM21 34Q5 34 6 16Q22 18 21 34ZM13 42Q23 39 34 42',
  mood:'M10 22C11 12 16 7 24 7C35 7 41 16 41 25C41 36 33 41 24 41C14 41 7 34 7 25M13 21Q16 26 20 21M28 21Q32 26 35 21M20 30Q24 34 28 30',
  Unsettled:'M10 22C11 12 16 7 24 7C35 7 41 16 41 25C41 36 33 41 24 41C14 41 7 34 7 25M14 20L20 21M28 21L34 20M20 30H28',
  Strained:'M10 22C11 12 16 7 24 7C35 7 41 16 41 25C41 36 33 41 24 41C14 41 7 34 7 25M14 18L20 21L14 23M34 18L28 21L34 23M20 32Q24 27 28 32',
  passive:'M24 4Q26 22 42 24Q26 26 24 44Q22 26 6 24Q22 22 24 4ZM35 8V16M31 12H39',
  lock:'M15 20V14C15 2 33 2 33 14V20M10 20H38V33Q37 40 24 44Q11 40 10 33ZM24 28V34'
 };
 window.lunorisEmotionIcon=mark;
 function mark(id){
  return `<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.35"><path d="${paths[id]}"/></svg>`;
 }
 const branch=`<svg class="pt-branch" viewBox="0 0 400 28" aria-hidden="true" fill="currentColor">
  <path d="M0 16Q144 11 287 15Q335 18 357 7Q343 17 290 17Q99 15 0 16"/>
  <path d="M302 16Q318 16 336 3Q329 14 302 16M322 15Q337 15 351 23Q338 24 322 15M346 12Q365 1 381 5Q370 12 346 12"/>
  <circle cx="390" cy="5" r="2"/><circle cx="318" cy="8" r="1.6"/>
 </svg>`;
 const opts=arr=>arr.map(n=>`<option value="${n}">${label(n)}</option>`).join('');
 function switcher(id,name,content){
  const arrow=(step,word)=>`<button type="button" aria-label="${word} ${name}" data-step="${step}"><svg width="12" height="17" viewBox="0 0 12 17"><path stroke="currentColor" fill="none" stroke-width="1.7" d="M10 1L2 8.5 10 16"/></svg></button>`;
  return `<div>${arrow(-1,'Previous')}<select id="${id}" aria-label="${name}">${content}</select>${arrow(1,'Next')}</div>`;
 }
 tools.innerHTML=switcher('petName','character',`<optgroup label="Echo Creatures">${opts(echoes)}</optgroup><optgroup label="Companions">${opts(Object.keys(species))}</optgroup>`)+
  switcher('petGrowth','growth stage',forms.map((s,i)=>`<option value="${i+1}">${s}</option>`).join(''))+
  switcher('petHub','hub','<option value="dream">Dream Hub</option><option value="real">Real Hub</option>')+
  switcher('petMood','mood',opts(moods));
 const [name,growth,hub,mood]=tools.querySelectorAll('select');
 mood.title='Change mood · M / X / □';
 const params=new URLSearchParams(location.search);
 name.value=params.get('pet')||'hope';
 if(name.selectedIndex<0)name.selectedIndex=0;
 growth.value=/^[1-4]$/.test(params.get('growth'))?params.get('growth'):'3';
 hub.value=params.get('hub')==='real'?'real':'dream';
 mood.value=moods.includes(params.get('mood'))?params.get('mood'):moods[0];
 root.innerHTML=`<div class="pt-distance"></div><div class="pt-light"></div><canvas class="pt-scene"></canvas>
  <div class="pt-vignette"></div><div class="pt-card"></div>
  <div class="keyline"></div><div class="pt-veil"><i></i><button type="button" hidden>Try again</button></div>`;
 const get=q=>root.querySelector(q);
 const keys=get('.keyline'), card=get('.pt-card'), retry=get('.pt-veil button');
 const padClamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
 let boot,scene,token=0,active=false,real=false,running=false,down=false,pointer=null,tick=0;
 let lookX=0,lookY=0;
 let x=.36,y=.23,joy=0,until=0,contact=0,latest=0,pressed=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pressure=0,roll=0,travel=0,touching=false,away=false;
 function handPose(dt){
  const factor=1-Math.exp(-dt*(touching?16:10));
  pressure+=((touching?1:0)-pressure)*factor;
  const speed=padClamp(travel/Math.max(.006,dt),-1,1);
  roll+=((reduced.matches?0:speed)-roll)*(1-Math.exp(-dt*13));
  travel=0;
 }
 function touchHand(value){
  touching=value;
  if(!value)travel=0;
 }
 const beforeTitle=document.getElementById('unreal');
 function hints(){
  const p=api.prompt;
  if(real||!running){
   keys.innerHTML=`<button type="button">${p('Enter',0)} Pet</button>`;
  }else{
   keys.innerHTML=`<span>${api.padMode()?p(null,'LS')+p(null,7):p('Mouse 1',7)} Stroke</span><button type="button">${p('Esc',1)} Enough</button>`;
  }
  keys.querySelector('button').onclick=()=>{api.focus();real?delight():setRunning(!running)};
 }
 function cancel(){
  down=false;pressed=false;pointer=null;contact=0;
  touchHand(false);
 }
 function setRunning(flag){
  cancel();running=flag;joy=until=0;
  pressure=roll=0;handPose(0);
  away=false;
  root.classList.toggle('pt-rest',!flag);
  card.hidden=real||!flag;
  hints();
 }
 function delight(){
  if(!scene||root.dataset.ready!=='true'||until>performance.now())return;
  joy=0;
  until=performance.now()+(real?1700:2450);
 }
 function updateCursor(nx,ny,touch,initial=false){
  const oldX=x,oldY=y;
  const outside=nx<0||nx>1||ny<0||ny>1;
  away=outside;
  x=padClamp(nx,.008,.992);y=padClamp(ny,.018,.98);
  if(!running||real||root.dataset.ready!=='true')return;
  const now=performance.now();
  touchHand(!!touch&&!outside&&scene.hit(x,y));
  if(!touching||initial)return;
  const dist=Math.hypot((x-oldX)*16/9,y-oldY);
  if(dist<.0005||dist>.21)return;
  travel+=(x-oldX)*5+(y-oldY)*2.8;
  contact=now;
  if(now<until)return;
  joy+=Math.min(.087,dist)*.80;
  if(joy>=.42)delight();
 }
 function pointerMove(e){
  if(real&&down&&e.pointerId===pointer){
   const r=root.getBoundingClientRect();
   lookX=padClamp(lookX-e.movementX*3/r.width,-1,1);
   lookY=padClamp(lookY+e.movementY*3/r.height,-1,1);
   return;
  }
  if(e.isPrimary===false||real||!running)return;
  if(e.target.closest('button')){away=true;touchHand(false);return}
  const r=root.getBoundingClientRect();
  updateCursor((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,down&&e.pointerId===pointer);
 }
 root.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button')||root.dataset.ready!=='true')return;
  const r=root.getBoundingClientRect();
  if(real||!running){
   if(scene.hit((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))real?delight():setRunning(true);
   else if(real){api.focus();pointer=e.pointerId;down=true;root.setPointerCapture(pointer)}
   return;
  }
  api.focus();root.setPointerCapture(e.pointerId);
  pointer=e.pointerId;down=true;
  updateCursor((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true,true);
 };
 root.onpointerenter=root.onpointermove=pointerMove;
 root.onpointerleave=()=>{
  if(!pressed&&!api.padMode()){away=true;touchHand(false)}
 };
 root.onlostpointercapture=root.onpointerup=root.onpointercancel=e=>{if(pointer===e.pointerId)cancel()};
 window.addEventListener('blur',cancel);
 function animate(t){
  if(!active)return;
  tick=requestAnimationFrame(animate);
  if(!scene||document.hidden||root.dataset.ready!=='true')return;
  const dt=padClamp((t-latest)/1000,0,.09);latest=t;
  if(running)handPose(dt);
  const left=(until-t)/1000;
  const happy=left<=0?0:Math.min(padClamp(((real?1.7:2.45)-left)*4),padClamp(left*2));
  if(left<=0&&until)until=0;
  const stroking=contact?padClamp(1-(t-contact-160)/530):0;
  const strength=Math.max(happy,(.16+joy*.67)*stroking);
  scene.render(dt,{x,y,running,real,happy,strength,lookX,lookY,
   hand:running&&!real&&!away,touching,pressure,roll,
   heartTime:running&&!real&&left>0?Math.max(0,2.45-left):-1});
 }
 function row(key,title,value,extra=''){
  return `<div class="pt-row ${extra}">${mark(key)}<span>${title}</span>${value?`<b>${value}</b>`:''}</div>`;
 }
 function describe(){
  const id=name.value;
  const echo=echoes.includes(id);
  card.classList.toggle('pt-pet',!echo);
  card.setAttribute('aria-live','polite');
  if(!echo){
   const [trait,description,icon]=traits[id];
   card.innerHTML=`<strong>${label(id)}</strong><p>${species[id]}</p>${branch}
    <div class="pt-trait">${mark(icon)}${trait}</div><div class="pt-detail">${description}</div>`;
   return;
  }
  const level=Number(growth.value);
  const passive=level===4&&passives[id];
  card.innerHTML=`<div class="pt-title">${mark(id)}<div><span>Emotion</span><strong>${label(id)}</strong></div></div>${branch}
   ${row('growth','Growth Stage',forms[level-1])}
   ${row(mood.value==='Calm'?'mood':mood.value,'Mood',mood.value)}
   ${passive?row('passive','Passive')+'<div class="pt-detail">'+passive+'</div>':row('lock','Passive','','pt-locked')}`;
 }
 function remember(){
  if(location.protocol==='file:')return;
  const url=new URL(location.href),echo=echoes.includes(name.value);
  url.searchParams.set('pet',name.value);
  url.searchParams.delete(echo?'hub':'growth');
  url.searchParams.set(echo?'growth':'hub',echo?growth.value:hub.value);
  if(echo)url.searchParams.set('mood',mood.value);
  else url.searchParams.delete('mood');
  history.replaceState(null,'',url);
 }
 function setStage(value){
  const limit=window.LunorisGrowthLimit(name.value);
  if(growth.length!==limit)growth.innerHTML=forms.slice(0,limit).map((s,i)=>`<option value="${i+1}">${s}</option>`).join('');
  growth.value=String(Math.min(limit,value));
 }
 async function refresh(){
  const version=++token;
  const id=name.value,echo=echoes.includes(id);
  setStage(Number(growth.value)||3);
  const level=echo?Number(growth.value):0;
  real=!echo&&hub.value==='real';
  lookX=lookY=0;
  const world=echo?(echoes.indexOf(id)<3?id:'elar'):hub.value;
  growth.parentNode.hidden=mood.parentNode.hidden=!echo;hub.parentNode.hidden=echo;
  root.dataset.model=id+(level||'');root.dataset.actor=id;root.dataset.world=world;
  root.dataset.ready='false';
  retry.hidden=true;
  const room=get('.pt-distance');
  room.style.backgroundImage=`url("play/petting/${world}.webp")`;
  api.before(shots[id]||'A142');
  beforeTitle.textContent=echo?'Unreal · Petting example':id==='freddy'?'Unreal · Freddy in hub':'Unreal';
  document.getElementById('oldImg').classList.add(id==='freddy'?'pt-hub':'pt-before');
  describe();
  setRunning(!real);
  remember();
  try{
   await (boot||=api.petScene());
   if(!active||token!==version)return;
   scene||=window.lunorisPetScene(get('canvas'));
   await scene.show(id,level,world);
   if(!active||token!==version)return;
   scene.render(.016,{x:.36,y:.2,running,real,happy:0,strength:0,hand:false,pressure:0,roll:0,touching:false});
   const start=scene.crown();
   updateCursor(start.x-.042,padClamp(start.y-.012,.067,.5),false);
   latest=performance.now();root.dataset.ready='true';
  }catch(err){
   if(token!==version)return;
   if(!window.lunorisPetScene)boot=null;
   console.error(err);retry.hidden=false;
  }
 }
 retry.onclick=refresh;
 function step(sel,d){
  sel.selectedIndex=(sel.selectedIndex+d+sel.length)%sel.length;
  sel.onchange();
 }
 for(const sel of [name,growth,hub,mood]){
  sel.onchange=()=>{
   if(sel===name)growth.value='3';
   api.focus();
   if(sel===mood){describe();remember()}else refresh();
  };
  for(const b of sel.parentNode.querySelectorAll('button'))b.onclick=()=>step(sel,Number(b.dataset.step));
 }
 function key(e){
  const k=e.key;
  if(k.toLowerCase()==='m'&&!mood.parentNode.hidden){if(!e.repeat)step(mood,1);return true}
  if(k==='ArrowLeft'||k==='ArrowRight')step(name,k==='ArrowLeft'?-1:1);
  else if(k==='ArrowUp'||k==='ArrowDown')step(growth.parentNode.hidden?hub:growth,k==='ArrowUp'?1:-1);
  else if(k==='Escape'&&!real&&running)setRunning(false);
  else if(k==='Enter'&&(real||!running))real?delight():setRunning(true);
  else return false;
  return true;
 }
 function analog(p,t){
  const dt=padClamp((t-latestPad)/1000,0,.065);latestPad=t;
  if(!p){if(pressed)touchHand(false);pressed=false;return}
  const a=p.axes;
  const axis=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.14)/.86;
  if(real){
   lookX=padClamp(lookX+dt*1.72*axis(a[2]||0),-1,1);
   lookY=padClamp(lookY-dt*1.72*axis(a[3]||0),-1,1);
   return;
  }
  if(!running)return;
  const dx=axis(a[0]||0)+axis(a[2]||0),dy=axis(a[1]||0)+axis(a[3]||0);
  const trigger=p.buttons[7]?.pressed||p.buttons[7]?.value>.23;
  if(dx||dy||pressed||trigger)updateCursor(padClamp(x+dx*dt*.36),padClamp(y+dy*dt*.64),trigger);
  pressed=trigger;
 }
 let latestPad=0;
 return {
  select(id,level,world){
   name.value=id;setStage(level||3);
   hub.value=world==='real'?'real':'dream';
  },
  enter(){
   active=true;tools.hidden=false;document.getElementById('compare').classList.add('petting');
   refresh();tick=requestAnimationFrame(animate);
  },
  leave(){
   active=false;++token;cancel();cancelAnimationFrame(tick);
   tools.hidden=true;beforeTitle.textContent='Unreal';

   document.getElementById('compare').classList.remove('petting');
   document.querySelectorAll('#oldImg,#original img').forEach(im=>im.classList.remove('pt-before','pt-hub'));
   scene?.clear();
  },
  device:hints,key,analog,
  pad(i){
   if(i===7)return true;
   const k=({0:'Enter',1:'Escape',2:'m',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'})[i];
   return k?key({key:k}):false;
  }
 };
};
