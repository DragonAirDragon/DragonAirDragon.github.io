// Exploration uses an isolated sample save. Replaying a deposit never awards it twice.
window.createExploration=function(root,tools,api){
 const stage=root.parentElement,hud=document.getElementById('hud');
 const $=sel=>root.querySelector(sel),quiet=()=>stage.classList.contains('reduceFlashes')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scenes={elar:['ELAR','A070'],map:['World Map','A110'],portals:['Portals','A169'],pulse:['Retro Pulse','A062'],camp:['Campfire','F010'],deposit:['Orb Deposit','F022']};
 const names=Object.keys(scenes),gardens=['Stillness','Hope','Joy'];
 const base='play/exploration/',orb='<img class="ex-orb" src="ColleactableOrb.webp" alt="">';
 const levels=[
  ['The World That Answers',113,['Hope','Stillness'],3],
  ['The Man in the Memory',88,['Joy','Stillness'],3],
  ['Breakthrough',150,[],1],["Lunora’s House"]
 ];
 const index=new URLSearchParams(location.search).get('scene');
 let mode=names.includes(index)?index:'elar',active=false,frame,renderer,loading,health,wasDay;
 let clock=0,start=0,last=0,phase='',timer=0,stick=0,drag=null;
 let sample=1,chapter=1,selected=0,door=0,choice=0,rested=false,levelReward=false,bank=184,held=32;
 let deposit=null,pulse=0,pulseTarget=0,prevWorld='',pointerMoved=false,painted='';
 // Positions in percent of the unobstructed 16:9 views captured in capture_world.py.
 const gardenPins=[[55.145,72.105],[30.424,9.856],[29.394,87.714]];
 const maps=[
  ['Dream I','The World That Answers','map.webp','Pick up the pearl necklace','Pearl necklace','Mystery',[[72.301,78.607],[64.316,75.24],[42.86,11.401]]],
  ['Nightmare','Nightmare Pockets','nightmare.png','Find the exit portal','Portal','Campfire',[[55,62],[67,37],[61,74]]],
  ['Dream Hub','Ground floor','lower.webp','Go upstairs','Stairs','Living room',[[48,53],[51,42],[30,57]]],
  ['Dream Hub','Upper floor','upper.webp','Return to the bedroom','Bedroom','Stairs',[[47,56],[68,39],[50,32]]]
 ];
 let region=0,pins=maps[0][6],focus=null,resuming=false,hudVisible=false,returnPhase='',returnChoice=0;
 function dreamLocation(){
  return mode==='map'?region!==1:mode==='deposit'?levelReward:mode!=='camp';
 }
 function refreshHealth(){
  if(!hud.hidden)health.levels(...(rested?[100,0,0]:[43,dreamLocation()?0:72,56]),true);
 }
 function toggleMap(){
  if(mode==='map')return command('map');
  if(phase==='flight'||phase==='travel')return;
  prevWorld=mode;returnPhase=phase;returnChoice=choice;
  region=mode==='elar'?4:mode==='pulse'||mode==='portals'&&door===3?2:dreamLocation()?0:1;
  show('map');
 }
 const gardensSeen=new Set();
 function mapView(){
  const [realm,name,image,goal,dest,second,points]=region===4?
   ['ELAR','Garden of '+gardens[selected],'elar.webp','Reach the garden','Garden','Archway',[[44,56],[57,38],[42,37]]]:maps[region];
  pins=points;
  picture(image);root.dataset.map=region;
  if(region===4){
   const [x,y]=gardenPins[selected];
   world.style.backgroundPosition=(x*5-50)/4+'% '+(y*5-50)/4+'%';
  }
  Object.assign(s,{panX:0,panY:0,zoom:region>=2&&region<=3?1:region===1?1.26:1.12,rise:0});
  content.innerHTML='<div class="ex-heading"><em>'+realm+'</em><h2>'+name+'</h2></div><div class="ex-legend">'+icon('goal')+goal+'</div>'+
   ['Lunora',dest,second].map((n,i)=>'<button data-pin="'+i+'" class="ex-pin ex-map-pin">'+icon(i===0?'arrow':i===2&&region===1?'fire':'goal')+'<span>'+n+'</span></button>').join('');
 }
 function select(id,variant=0){
  if(!names.includes(id))return;
  mode=s.mode=id;prevWorld='';region=clamp(variant,0,4);
  if(active)show(id);
 }
 const s={mode,panX:0,panY:0,zoom:1,pick:0,flight:0,rise:1,doorX:0,near:1};
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const ease=t=>t*t*(3-2*t);
 const icon=(name)=>{
  const path={
   lock:'M8 11V8a4 4 0 0 1 8 0v3M6 11h12v10H6zM12 15v2',
   goal:'M12 2 21 12 12 22 3 12ZM12 9l2 3-2 3-2-3Z',
   arrow:'M4 20 12 2l8 18-8-4Z',fire:'M12 2c1 6-5 7-5 11q-2-2-2-4c-6 16 21 17 13 0q1 4-2 5 2-7-4-12Z',
   globe:'M5 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0ZM8 18l-2 3h12l-2-3M12 6v8M8 10h8',
   door:'M5 21V4h14v17M6 5l10-2v18L6 19m6-7h1'
  }[name];
  return '<svg class="ex-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
 };
 const art=(file)=>'url("'+base+file+'")';
 root.innerHTML='<div class="ex-world"></div><canvas class="ex-model"></canvas><div class="ex-shade"></div><div class="ex-dust"></div><div class="ex-content"></div><div class="ex-deposit" hidden></div><div class="ex-note" role="status"></div><div class="keyline ex-keys"></div>';
 const world=$('.ex-world'),canvas=$('canvas'),content=$('.ex-content'),notice=$('.ex-note'),reward=$('.ex-deposit');
 $('.ex-dust').innerHTML=Array.from({length:46},(_,i)=>'<i style="left:'+(i*53%100)+'%;top:'+(i*37%100)+'%;animation-delay:-'+i*.62+'s"></i>').join('');
 tools.innerHTML='<div>'+names.map((id,i)=>'<button data-scene="'+id+'" title="'+(i+1)+'">'+scenes[id][0]+'</button>').join('')+'</div><div class="ex-tools"></div>';
 function say(text){notice.textContent=text;timer=clock+2.35}
 function picture(file){world.style.backgroundImage=file?art(file):'none'}
 function toolBar(){
  for(const b of tools.querySelectorAll('[data-scene]'))b.setAttribute('aria-pressed',String(b.dataset.scene===mode));
  const options={map:['Dream I','Nightmare','Ground floor','Upper floor','ELAR'],elar:['First visit','Two gardens','All gardens'],portals:['First visit','One complete','All complete'],deposit:['Campfire','Level clear']}[mode];
  const current=mode==='map'?region:mode==='elar'?sample:mode==='portals'?Math.min(2,chapter):+levelReward;
  tools.lastChild.innerHTML=(options?options.map((n,i)=>'<button data-sample="'+i+'" aria-pressed="'+(i===current)+'">'+n+'</button>').join(''):'')+'<button data-op="reset" title="Restart this preview">Restart</button>';
 }
 const bind=(action)=>api.binding(api.padMode(),action);
 function hints(){
  if(!active)return;
  const btn=(op,name,key,pad)=>'<button data-op="'+op+'">'+api.prompt(key,pad)+name+'</button>';
  const move=(vertical,label)=>'<span>'+api.prompt(vertical?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'],vertical?'vertical':'horizontal')+label+'</span>';
  const accept=label=>btn('ok',label,'Enter',0),back=(label='Back')=>btn('back',label,'Esc',1);
  const extra=label=>btn('extra',label,'R',2);
  let html='';
  if(phase==='flight')html=accept('Skip')+back('Cancel');
  else if(phase==='land')html=btn('map','Map','M',8)+back('Return to ELAR');
  else if(phase==='well')html=accept('Choose an island')+back('Exit');
  else if(phase==='visit')html=(door===0?btn('map','Map','M',8):'')+back('Return');
  else if(phase==='ground')html=btn('map','Map','M',8)+back('Exit');
  else if(phase==='closed')html=accept('Rest')+back('Exit');
  else if(phase==='travel')html=back('Cancel');
  else if(mode==='elar')html=move(false,'Choose')+accept(api.holdMode?.()==='Toggle'?'Focus':'Hold to focus')+extra('Progress')+back('Return');
  else if(mode==='map')html='<span>'+api.prompt(['W','A','S','D'],'LS')+' Pan</span>'+btn('out','Out','Q',6)+btn('in','In','E',7)+btn('layer','Area','Enter',0)+extra('Centre')+back('Close');
  else if(mode==='portals')html=move(false,'Door')+(locked()?'':accept(!s.near?'Approach':'Enter'))+extra('Progress')+back(s.near?'Step back':'Exit');
  else if(mode==='pulse')html=btn('scan','Retro Pulse',api.binding(false,'Retro Pulse'),api.binding(true,'Retro Pulse'))+(pulse?move(true,'Focus')+accept('Inspect'):'')+back();
  else if(mode==='camp')html=move(false,'Choose')+accept('Select')+back('Close');
  else html=accept('Replay')+extra(levelReward?'Campfire':'Level clear')+back();
  $('.ex-keys').innerHTML=html;
  tools.querySelector('.ex-next')?.remove();
  tools.lastChild.insertAdjacentHTML('beforeend','<button class="ex-next" data-op="next" title="Next preview">'+api.prompt('PageDown',3)+scenes[names[(names.indexOf(mode)+1)%6]][0]+'</button>');
 }
 function before(){
  let key=scenes[mode][1];
  if(mode==='portals')key=locked()?'A171':s.near?'A169':'A170';
  if(mode==='elar')key=phase==='flight'||phase==='land'?'A069':phase==='well'?'A071':'A070';
  api.before(key);
 }
 function prepareScene(){
  if(loading||!window.WebGL2RenderingContext)return;
  loading=api.loadScript(base+'world.js?v=2').then(()=>{
   renderer=window.makeExplorationScene(canvas);
  }).catch(err=>console.warn('Exploration still preview',err));
 }
 function show(id,from=''){
  clearFocus();delete root.dataset.map;delete root.dataset.door;mode=s.mode=id;phase=from;start=clock;timer=0;drag=null;pulse=0;deposit=null;painted='';
  root.dataset.scene=mode;root.dataset.phase=phase;
  root.classList.toggle('ex-quiet',quiet());
  content.innerHTML='';notice.textContent='';reward.hidden=true;canvas.hidden=true;
  world.style.transform='';world.style.backgroundPosition='';picture(null);
  hud.hidden=!['pulse','camp','deposit'].includes(mode);
  refreshHealth();
  if(mode==='portals'||mode==='camp')prepareScene();
  if(mode==='elar'){
   if(phase==='well')picture('Cancel_land.png');
   else if(phase==='land'){
    picture(gardens[selected]+'_land.png');
    content.innerHTML='<div class="ex-arrival"><em>ELAR</em>Garden of '+gardens[selected]+'</div>';
    if(!gardensSeen.has(selected)){
     content.firstChild.insertAdjacentHTML('beforeend','<small>Welcome to your garden</small>');
     gardensSeen.add(selected);
    }
   }else{
    s.pick=selected;s.flight=0;picture('elar.webp');islands();
   }
  }else if(mode==='map'){
   if(phase==='ground')picture(['diag_dl1_fragment.png','diag_np_arrival.png','diag_pulse_hub_snowball.png','diag_pulse_hub_snowball.png',gardens[selected]+'_land.png'][region]);
   else mapView();
  }else if(mode==='portals'){
   if(phase==='visit'){
    picture(['diag_dl1_fragment.png','diag_dl2_painting_portal.png','dl3_beacon_1_pulse.png','diag_pulse_hub_snowball.png'][door]);
    content.innerHTML='<div class="ex-arrival">'+levels[door][0]+'</div>';
   }else{
    s.doorX=door;s.near=phase==='far'?0:1;portal();
   }
  }else if(mode==='pulse'){
   picture('diag_pulse_hub_snowball.png');scan();
  }else if(mode==='camp'){
   picture('look_camp_start_b.png');
   s.tip=0;s.panel=null;
   if(!phase){
    choice=0;
    hud.hidden=true;
    content.innerHTML='<div class="ex-camp"><div class="ex-camp-title">Campfire</div><div class="ex-camp-list">'+['Restore emotions','Lunora’s House','Leave'].map((t,i)=>'<button data-choice="'+i+'">'+t+'</button>').join('')+'</div></div>';
    s.panel=$('.ex-camp');
    focusChoice(0);
    if(held){bank+=held;transfer(held,bank,false);held=0}
   }
  }else{
   picture(levelReward?'diag_pulse_hub_snowball.png':'diag_np_arrival.png');
   transfer(levelReward?47:32,levelReward?263:216,levelReward);
  }
  before();toolBar();hints();refresh();
 }
 function islands(){
  clearFocus();
  content.innerHTML='<div class="ex-title"><em>ELAR</em><h2>Choose an island</h2></div>'+gardens.map((n,i)=>
   '<button class="ex-island" data-garden="'+i+'" style="left:'+gardenPins[i][0]+'%;top:'+clamp(gardenPins[i][1],21,78)+'%" '+(i>sample?'disabled':'')+' aria-pressed="'+(i===selected)+'"><span>'+n+'</span>'+(i>sample?'<small>Locked</small>':'')+'</button>').join('');
  gardenPins.forEach(([x,y],i)=>{
   if(i>sample)content.insertAdjacentHTML('afterbegin','<i class="ex-fracture" style="left:'+x+'%;top:'+y+'%"></i>');
  });
 }
 function clearFocus(){
  focus=null;
  root.classList.remove('ex-focusing');
  root.style.removeProperty('--progress');
 }
 function hold(source){
  if(phase||mode!=='elar')return false;
  if(api.holdMode?.()==='Toggle')command('ok');
  else{
   focus={source,at:clock};
   root.classList.add('ex-focusing');
  }
  return true;
 }
 window.addEventListener('keyup',e=>{if(focus?.source===e.code)clearFocus()});
 window.addEventListener('blur',clearFocus);
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(focus?.source===e.pointerId)clearFocus()});
 function locked(){return door!==3&&door>chapter}
 function portal(){
  const [name,total,echoes,mysteries]=levels[door],home=door===3,done=door<chapter;
  const got=done?total:locked()?0:[42,28,12][door],state=home?'Return home':locked()?'Locked':done?'Completed':s.near?'Active':'Available';
  s.doorState=root.dataset.door=state;
  const need=locked()?'<p class="ex-need">Complete '+levels[door-1][0]+'</p>':'';
  const line=home?orb+bank+' secured':orb+got+' / '+total;
  const found=n=>done?n:locked()?0:Math.min(1,n);
  const info=!s.near||home?'<p class="ex-compact">'+line+'</p>':
   '<div class="pv-metrics">'+window.lunorisProgressRows([[got,total],[found(echoes.length),echoes.length],[found(mysteries),mysteries]])+'</div>';
  content.innerHTML='<div class="ex-door"><em>'+(locked()?icon('lock'):'')+state+'</em><h2>'+name+'</h2>'+info+need+'</div>'+
   (locked()?'':'<button data-op="ok" class="ex-knob" aria-label="'+(s.near?'Enter':'Approach')+'">'+icon('door')+'</button>')+
   '<div class="ex-pages">'+levels.map(([n],i)=>'<button data-door="'+i+'" aria-label="'+n+'" aria-pressed="'+(i===door)+'">'+(i===3?icon('door'):['I','II','III'][i])+'</button>').join('')+'</div>';
  before();hints();
 }
 function focusChoice(i){
  choice=(i+3)%3;
  for(const b of content.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String(+b.dataset.choice===choice));
 }
 function transfer(amount,end,level){
  const duration=clamp(amount*.045,.6,2.6);
  deposit={at:clock,duration,amount,end};reward.hidden=false;
  reward.setAttribute('aria-label',(level?'Level complete, ':'Campfire, ')+amount+' Lucid Orbs secured, '+end+' total');
  reward.innerHTML='<div class="ex-sum"><span>+'+amount+'</span>'+orb+'<strong></strong></div>';
  reward.classList.remove('ex-fade');roll();
 }
 function roll(){
  const {at,duration,amount,end}=deposit,t=clock-at,k=clamp((t-.65)/duration,0,1);
  const total=end-amount+Math.round(k*amount);
  reward.querySelector('strong').textContent=total;
  reward.classList.toggle('ex-banked',t>duration+1.15);
  reward.classList.toggle('ex-fade',t>duration+2.25);
  if(t>duration+2.7){reward.hidden=true;deposit=null}
 }
 const targets=[['Snow globe',40,62,'Ready'],['Door',65,53,'Locked'],['Balcony',86,49,'Completed']];
 function scan(){
  pulse=clock+.001;pulseTarget=0;
  content.innerHTML='<div class="ex-wave"></div>'+targets.map(([title,x,y,label],i)=>
   '<button class="ex-target" data-target="'+i+'" style="left:'+x+'%;top:'+y+'%;--delay:'+(quiet()?0:.24+i*.41)+'s">'+icon(['globe','lock','door'][i])+'<span>'+title+'<small>'+label+'</small></span></button>').join('');
  target(0);hints();
 }
 function target(i){
  pulseTarget=(i+targets.length)%targets.length;
  for(const b of content.querySelectorAll('[data-target]'))b.setAttribute('aria-pressed',String(+b.dataset.target===pulseTarget));
 }
 function pan(x,y){
  const limit=50*(1-1/s.zoom);
  s.panX=clamp(s.panX+x*3.35,-limit,limit);s.panY=clamp(s.panY+y*5.2,-limit,limit);
 }
 function zoom(delta){s.zoom=clamp(s.zoom+delta,1,2.4);pan(0,0)}
 function centre(i=0){
  s.zoom=Math.max(s.zoom,1.8);
  [s.panX,s.panY]=pins[i].map(n=>n-50);
  pan(0,0);
 }
 function sampleSet(i){
  if(mode==='elar'){sample=i;selected=Math.min(selected,i)}
  if(mode==='map')region=i;
  if(mode==='portals')chapter=i;
  if(mode==='deposit')levelReward=Boolean(i);
  show(mode);
 }
 function command(op){
  if(op==='next'||op==='prev'){
   prevWorld='';
   return show(names[(names.indexOf(mode)+(op==='next'?1:5))%6]);
  }
  if(op==='reset'){
   if(mode==='camp'){rested=false;bank=184;held=32}
   if(mode==='portals')door=0;
   if(mode==='elar'){selected=0;gardensSeen.clear()}
   return show(mode);
  }
  const d=op==='left'||op==='up'?-1:op==='right'||op==='down'?1:0;
  const ok=op==='ok',back=op==='back';
  if(phase==='flight'){if(ok||back)show('elar',back?'':'land');return}
  if(phase==='land'){if(op==='map')return toggleMap();if(back||ok)show('elar');return}
  if(phase==='well'||phase==='closed'||phase==='ground'){
   if(ok||op==='map')show(mode);else if(back)api.go('hud');return;
  }
  if(phase==='visit'){
   if(op==='map')toggleMap();
   else if(back||ok)show('portals');return;
  }
  if(phase==='travel'){if(back)show('camp');return}
  if(mode==='elar'){
   if(d){
    const order=[1,0,2].filter(i=>i<=sample);
    selected=order[(order.indexOf(selected)+d+order.length)%order.length];s.pick=selected;islands();refresh();
   }
   if(ok){
    if(quiet())return show('elar','land');
    start=clock;phase=root.dataset.phase='flight';content.innerHTML='';before();hints();
   }
   if(back)show('elar','well');
   if(op==='extra')sampleSet((sample+1)%3);
  }else if(mode==='map'){
   if(d)pan(op==='up'||op==='down'?0:d,op==='up'||op==='down'?d:0);
   if(op==='out'||op==='in')zoom(op==='out'?-.16:.16);
   if(op==='extra')centre();
   if(ok||op==='layer')sampleSet((region+1)%5);
   if(back||op==='map'){
    if(api.closeMap?.())return;
    if(prevWorld){
     const to=prevWorld;prevWorld='';show(to,returnPhase);
     if(to==='camp'&&!returnPhase)focusChoice(returnChoice);
    }
    else show('map','ground');
   }
  }else if(mode==='portals'){
   if(d){door=(door+d+4)%4;portal()}
   if(back){if(!s.near)return api.go('hud');s.near=0;portal()}
   if(ok){
    if(!s.near){s.near=1;portal()}
    else if(locked()){const el=$('.ex-need');el.animate([{opacity:.3},{opacity:1}],{duration:500})}
    else show('portals','visit');
   }
   if(op==='extra')sampleSet([1,3,3,0][chapter]);
  }else if(mode==='pulse'){
   if(op==='scan'||(!pulse&&ok))scan();
   else if(d&&pulse){target(pulseTarget+d);pulse=clock}
   else if(ok&&pulse){pulse=clock;say(['A tiny winter, caught in glass.','The door is locked. Find the key.','Balcony memory complete.'][pulseTarget])}
   else if(back){if(pulse){pulse=0;content.innerHTML='';hints()}else api.go('hud')}
  }else if(mode==='camp'){
   if(d)focusChoice(choice+d);
   if(back||(ok&&choice===2))show('camp','closed');
   else if(ok&&choice===0){
    if(!rested){hud.hidden=false;health.levels(43,72,56,true)}
    hud.hidden=false;health.levels(100,0,0);say(rested?'Already rested':'Emotions restored');rested=true;s.heal=clock;
   }else if(ok&&choice===1){
    start=clock;phase=root.dataset.phase='travel';content.innerHTML='';reward.hidden=true;deposit=null;
    say('Returning home…');hints();
   }
  }else if(ok)show('deposit');
  else if(op==='extra')sampleSet(!levelReward);
  else if(back)show(levelReward?'portals':'camp');
 }
 function refresh(){
  const elapsed=clock-start;
  if(focus){
   const progress=clamp((clock-focus.at)/.72,0,1);
   root.style.setProperty('--progress',progress);
   if(progress===1){clearFocus();command('ok');return}
  }
  if(phase==='flight'){
   s.flight=ease(clamp(elapsed/2.5,0,1));
   if(quiet()||elapsed>=2.5)return show('elar','land');
  }
  if(phase==='travel'&&elapsed>=1.5){door=3;return show('portals','visit')}
  if(pulse&&clock-pulse>6.5){pulse=0;content.innerHTML='';hints()}
  if(timer&&clock>=timer){timer=0;notice.textContent='';if(mode==='camp'&&!phase)hud.hidden=true}
  if(deposit)roll();
  if(mode==='camp'){
   s.time=clock;s.quiet=quiet();s.cue=Math.max(0,1-(clock-(s.heal??-10))*.75);
   if(renderer){
    canvas.hidden=false;
    if(!renderer(s))canvas.hidden=true;
   }
   return;
  }
  if(!['elar','map','portals'].includes(mode)||!['','flight','far'].includes(phase))return;
  s.rise=quiet()?1:ease(clamp(elapsed/.92,0,1));
  const paintKey=[mode,!!renderer,root.clientWidth,s.panX,s.panY,s.zoom,s.rise,s.doorX,s.near,s.doorState,s.flight].join(',');
  if(painted===paintKey)return;
  painted=paintKey;
  if(mode==='portals'){
   canvas.hidden=!renderer;
   picture(renderer?null:'portals.webp');
   if(renderer)renderer(s);
   return;
  }
  if(mode==='elar'){
   if(phase==='flight'){
    const [x,y]=gardenPins[s.pick],extra=s.flight*2.15;
    // Scale around the selected landing so even the outer islands keep the frame covered.
    world.style.transform='translate('+(50-x)*extra+'%,'+(50-y)*extra+'%) scale('+(1+extra)+')';
   }
   return;
  }
  const z=s.zoom+(1-s.rise)*.5;
  world.style.transform='translate('+(-s.panX*z)+'%,'+(-s.panY*z)+'%) scale('+z+')';
  content.querySelectorAll('.ex-pin').forEach((el,i)=>{
   const [x,y]=pins[i].map((n,j)=>50+(n-50-(j?s.panY:s.panX))*z);
   const minY=x<39?29:10;
   el.style.left=clamp(x,8,92)+'%';el.style.top=clamp(y,minY,81)+'%';
   el.classList.toggle('ex-edge',x<8||x>92||y<3||y>85);
  });
 }
 function tick(t){
  if(!active)return;
  frame=requestAnimationFrame(tick);
  const dt=Math.min(.1,(t-last)/1000);
  if(dt<.016)return;
  last=t;clock+=dt;
  const dx=door-s.doorX;
  if(Math.abs(dx)>.001)s.doorX=quiet()?door:door-dx*Math.exp(-dt*9);
  else s.doorX=door;
  refresh();
 }
 function key(e){
  const k=e.key.toLowerCase();
  if(!e.repeat&&/^[1-6]$/.test(k)){prevWorld='';show(names[+k-1]);return true}
  const scanKey=mode==='pulse'&&window.LunorisKeys.fromCode(e.code)===api.binding(false,'Retro Pulse');
  const op=scanKey?'scan':({pagedown:'next',pageup:'prev',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',enter:'ok',' ':'ok',escape:'back',r:'extra',m:'map',x:'scan',w:'up',s:'down',a:'left',d:'right',e:mode==='map'?'in':'ok',q:'out'})[k];
  if(!op)return false;
  if(op==='ok'&&!e.repeat&&hold(e.code))return true;
  if(op==='back')e.stopImmediatePropagation();
  if(!e.repeat||(mode==='map'&&['in','out'].includes(op))||['left','right','up','down'].includes(op))command(op);
  return true;
 }
 function pad(i){
  const op=mode==='pulse'&&i===bind('Retro Pulse')?'scan':({0:'ok',1:'back',2:'extra',3:'next',6:'out',7:'in',8:'map',12:'up',13:'down',14:'left',15:'right'})[i];
  if(!op||i===8&&mode!=='map'&&phase!=='visit'&&phase!=='land')return false;
  if(op==='ok'&&hold('pad'))return true;
  if(mode!=='map'||i!==6&&i!==7)command(op);
  return true;
 }
 let lastPad=0;
 function analog(p,t){
  const dt=clamp((t-lastPad)/1000,0,.06);lastPad=t;
  if(focus?.source==='pad'&&!p?.buttons[0]?.pressed)clearFocus();
  if(!p){stick=0;return}
  const [x,y]=p.axes;
  if(mode==='map'&&!phase){
   pan((Math.abs(x)>.18?x:0)*dt*9/s.zoom,(Math.abs(y)>.18?y:0)*dt*9/s.zoom);
   zoom(((p.buttons[7]?.value||0)-(p.buttons[6]?.value||0))*dt*1.1);return;
  }
  const v=Math.abs(x)>Math.abs(y)?x:y;
  if(Math.abs(v)<.35)stick=0;
  if(Math.abs(v)>.65&&Math.sign(v)!==stick){stick=Math.sign(v);command(v>0?'right':'left')}
 }
 tools.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.scene){prevWorld='';show(b.dataset.scene)}
  else if(b.dataset.sample!==undefined)sampleSet(mode==='portals'&&b.dataset.sample==='2'?3:+b.dataset.sample);
  else command(b.dataset.op);
  api.focus();
 };
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||pointerMoved)return;
  const data=b.dataset;
  if(mode==='elar'&&!phase&&(data.garden!==undefined||data.op==='ok')){if(!e.detail)command('ok')}
  else if(data.pin!==undefined)centre(+data.pin);
  else if(data.door!==undefined){door=+data.door;portal()}
  else if(data.target!==undefined){target(+data.target);command('ok')}
  else if(data.choice!==undefined){focusChoice(+data.choice);command('ok')}
  else command(data.op);
  api.focus();
 };
 root.onpointerover=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled||e.pointerType!=='mouse')return;
  if(b.dataset.choice!==undefined)focusChoice(+b.dataset.choice);
  if(!focus&&b.dataset.garden!==undefined&&selected!==+b.dataset.garden){
   selected=s.pick=+b.dataset.garden;
   content.querySelectorAll('[data-garden]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
  }
 };
 root.onpointerdown=e=>{
  pointerMoved=false;
  if(mode==='elar'&&!phase){
   const b=e.target.closest('button');
   if(!b||b.disabled||e.button!==0)return;
   if(b.dataset.garden!==undefined){
    selected=s.pick=+b.dataset.garden;
    content.querySelectorAll('[data-garden]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
   }
   if(b.dataset.garden!==undefined||b.dataset.op==='ok')hold(e.pointerId);
   return;
  }
  if(mode!=='map'||phase||e.target.closest('button'))return;
  drag=[e.clientX,e.clientY];root.setPointerCapture(e.pointerId);
 };
 root.onpointermove=e=>{
  if(mode==='camp')s.tip=clamp((e.clientX-root.getBoundingClientRect().left)/root.clientWidth*2-1,-1,1);
  if(!drag||!e.buttons)return;
  const k=29.85/root.clientWidth/s.zoom;
  pan((drag[0]-e.clientX)*k,(drag[1]-e.clientY)*k);drag=[e.clientX,e.clientY];pointerMoved=true;
 };
 root.onlostpointercapture=()=>{drag=null;pointerMoved=false};
 root.oncontextmenu=e=>e.preventDefault();
 root.onwheel=e=>{if(mode==='map'&&!phase){e.preventDefault();zoom(-Math.sign(e.deltaY)*.14)}};
 function enter(){
  active=true;stick=0;tools.hidden=false;wasDay=hud.classList.contains('day');hud.classList.remove('day');
  hud.inert=true;stage.classList.add('in-exploration');health=api.hud();
  last=performance.now();
  if(resuming){
   hud.hidden=!hudVisible;
   refreshHealth();
   painted='';before();toolBar();hints();refresh();
  }else{prevWorld='';show(mode)}
  resuming=false;frame=requestAnimationFrame(tick);
 }
 function leave(){
  hudVisible=!hud.hidden;drag=null;
  clearFocus();
  active=false;cancelAnimationFrame(frame);tools.hidden=true;hud.inert=false;
  stage.classList.remove('in-exploration');hud.classList.toggle('day',wasDay);health.restore();
 }
 return {enter,leave,key,pad,analog,select,device:hints,dreamLocation,toggleMap,resume(){resuming=true}};
};
