window.createMiniGames=function(root,tools,api){
 const names=['race','race-results','falcon','falcon-results'];
 const labels=['Car Level','Car Results','Falcon','Falcon Results'];
 const folder='play/mini/',qs=new URLSearchParams(location.search);
 const $=q=>root.querySelector(q),clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const fmt=v=>Math.round(v).toLocaleString('en-US'),time=t=>Math.floor(Math.ceil(t)/60)+':'+String(Math.ceil(t)%60).padStart(2,'0');
 const prompt=api.prompt,button=(op,label,key,pad)=>'<button data-op="'+op+'">'+prompt(key,pad)+label+'</button>';
 const hint=(label,key,pad)=>'<span>'+prompt(key,pad)+label+'</span>';
 const titleImg=(name,alt)=>'<img src="'+folder+name+'-text.png" alt="'+alt+'">';
 const s={id:'race',phase:'intro',elapsed:0,reduce:false,assist:false,choice:0,sound:true};
 root.innerHTML='<canvas aria-hidden="true"></canvas><div class="mg-veil"></div><div class="mg-ui"></div><div class="mg-load" role="status">✧</div>';
 const canvas=$('canvas'),ui=$('.mg-ui'),loading=$('.mg-load');
 let active=false,ready=false,world,module,token=0,frame,last,which=0,reference='',repeat=0;
 const down=new Set(),touch=new Set();
 let controller=null;
 const sounds=Object.fromEntries(['music','wind','engine','wings'].map((name,i)=>{
  const a=new Audio();a.preload='none';a.src=folder+name+'.mp3';a.loop=i!==3;a.volume=[.29,.17,.14,.45][i];return [name,a];
 }));
 function audio(a,on){
  if(on&&s.sound&&active&&!document.hidden){if(a.paused)a.play().catch(()=>{})}else a.pause();
 }
 function mix(){
  const moving=ready&&(s.phase==='run'||s.phase==='count');
  audio(sounds.music,moving&&s.id==='race');audio(sounds.engine,moving&&s.id==='race');
  audio(sounds.wind,moving&&s.id==='falcon');
  if(!moving||!s.sound)sounds.wings.pause();
 }
 const race=()=>({x:0,dist:0,time:90,speed:0,boost:0,tilt:false,view:false,flash:false,brake:false,steer:0,slide:0,drift:0,chain:1,
   xp:0,chases:0,spins:0,spin:0,wheels:0,near:0,boosts:0,kiss:0,combo:0,chase:0,slow:0,wrong:0,seq:0,qte:null,cool:0,warning:false,items:[],message:'',pulse:0});
 const flight=()=>({x:0,y:32,z:39,yaw:.069,pitch:-.015,bank:0,speed:18,index:0,time:120,hits:0,combo:0,charges:3,cool:0,flap:0,dive:false,
   ringPoints:0,nearPoints:0,divePoints:0,sights:0,pulse:0,message:'',nudge:0});
 const racing=()=>s.id==='race';
 const playing=()=>s.phase==='run';
 function score(){
  if(racing()){
   const r=s.race;return Math.max(0,1000+Math.round(r.xp)+50*r.near+200*r.boosts+100*r.kiss-300*r.chases);
  }
  const f=s.flight;return f.ringPoints+f.nearPoints+Math.round(f.divePoints)+f.sights;
 }
 function ref(id){
  if(reference!==id){reference=id;api.before(id)}
 }
 function clearInput(){down.clear();touch.clear();controller=null;repeat=0}
 function result(reason,preview=false){
  clearInput();s.phase='result';s.choice=0;s.outcome=reason;s.preview=preview;
  const r=s.race,f=s.flight;
  if(preview){
   if(racing())Object.assign(r,{dist:reason==='win'?5000:3240,near:6,kiss:2,boosts:3,xp:1260,spins:2,chases:1,time:reason==='timeout'?0:13});
   else Object.assign(f,{hits:24,index:28,ringPoints:7500,nearPoints:150,divePoints:122,sights:750,time:reason==='timeout'?0:37,x:-8,y:8,z:-297,yaw:-1.3});
  }
  s.bonus=reason==='win'?(racing()?Math.round(r.time*10):Math.round(f.time)*50):0;
  s.total=score()+s.bonus;
  const key='lunoris.arcade.'+s.id+'.best';
  const recordable=!preview&&(!racing()||reason==='win');
  s.best=0;
  try{s.best=Number(localStorage.getItem(key))||0;if(recordable&&s.total>s.best)localStorage.setItem(key,String(s.total))}catch{}
  s.record=recordable&&s.total>s.best;
  if(s.record)s.best=s.total;
  if(!preview)which=racing()?1:3;
  if(ready){render();mix()}
 }
 function cars(r){
  const lanes=[-4.2,0,4.2];
  const sequence=[0,2,1,2,0,1,0,2,1,0,2,0,1,2,1];
  while(r.items.length<6){
   const n=r.seq++,wall=n%5===3;
   r.items.push({x:lanes[sequence[n%sequence.length]],gap:(r.items.at(-1)?.gap??18)+56+(n*31%29),wall,
    pace:wall?0:12+n%4*3,passed:false,side:n%2?1:-1});
  }
 }
 async function select(index,why){
  clearInput();which=index;const epoch=++token;
  s.id=index<2?'race':'falcon';
  s.phase='intro';s.choice=0;s.elapsed=0;s.preview=false;s.outcome='';
  s.race=race();s.flight=flight();cars(s.race);
  ready=false;root.dataset.ready='false';loading.hidden=false;loading.textContent='✧';
  if(index===1||index===3)result(why||'win',true);
  render();mix();api.focus();
  try{
   module??=Promise.all(['course.js','world.js'].map(x=>api.loadScript(folder+x+'?v=2'))).then(()=>window.lunorisMiniRenderer(canvas));
   world=await module;if(epoch!==token||!active)return;
   const scene=await world.prepare(s.id);if(epoch!==token||!active)return;
   world.use(scene);s.reduce=root.closest('#stage').classList.contains('reduceFlashes');
   if(scene.sand)$('.mg-veil').style.setProperty('--falcon-sand','url("'+scene.sand.image.src+'")');
   world.draw(s,0);ready=true;root.dataset.ready='true';loading.hidden=true;render();mix();
  }catch(err){
   if(epoch===token){loading.textContent='Unable to load the mini-game. Check WebGL and reload.';console.error(err)}
  }
 }
 function start(){
  if(!ready)return;
  s.phase=racing()?'count':'run';s.count=3;s.elapsed=0;s.go=0;s.choice=0;
  render();mix();
 }
 function pause(){
  if(s.phase==='pause'){s.phase=s.pausedPhase}
  else if(['count','run'].includes(s.phase)){s.pausedPhase=s.phase;s.phase='pause'}
  else return;
  s.choice=0;clearInput();render();mix();
 }
 function notice(r,text){r.message=text;r.pulse=1.5}
 function challenge(r){
  if(r.cool>0||r.qte)return;
  r.qte={key:(r.near+r.boosts)%3,time:2};r.cool=3;
 }
 function quick(index){
  const r=s.race;
  if(!r.qte)return;
  if(r.qte.key===index){r.boost=5;r.boosts++;notice(r,'Boost  +200')}
  else notice(r,'Missed');
  r.qte=null;render();
 }
 function runCar(input,dt){
  const r=s.race,oldQte=r.qte;
  r.time=Math.max(0,r.time-dt);r.cool-=dt;r.pulse-=dt;r.boost=Math.max(0,r.boost-dt);
  if(r.qte&&(r.qte.time-=dt)<=0){r.qte=null;notice(r,'Missed')}
  const drift=input.drift&&r.speed>18&&Math.abs(input.x)>.15;
  r.tilt=r.speed>45?(r.wheels||Number(input.tilt)||0):0;r.flash=input.flash;r.brake=input.brake>.1;
  r.steer+=(input.x-r.steer)*(1-Math.exp(-7*dt));
  r.slide+=((drift?input.x:0)-r.slide)*(1-Math.exp(-6*dt));
  const top=r.boost?335:244;
  if(r.brake)r.speed=Math.max(-48,r.speed-dt*input.brake*(r.speed>0?142:43));
  else if(input.gas>.05)r.speed+=((top*.91-r.speed*.76)*.56*input.gas+(r.boost?42:0))*dt;
  else r.speed=Math.sign(r.speed)*Math.max(0,Math.abs(r.speed)-dt*(r.boost?1:13));
  r.speed=clamp(r.speed,-48,top);
  if(drift){
   r.drift+=dt;r.chain=Math.min(5,1+Math.floor(r.drift/2)*.5);
   r.xp+=dt*(Math.abs(input.x)>.85?200:100)*r.chain;
   if(r.drift>.65)challenge(r);
   if(r.drift>1.3&&!r.spin){r.spin=Math.sign(input.x);r.spins++;notice(r,'360 spin')}
  }else if(r.drift){r.drift=0;r.chain=1}
  if(r.spin)r.spin=Math.sign(r.spin)*Math.max(0,Math.abs(r.spin)-dt*1.35);
  r.x+=r.steer*clamp(r.speed/12,-5,9)*dt;
  if(Math.abs(r.x)>5.92){r.x=clamp(r.x,-5.92,5.92);r.speed*=Math.exp(-dt*.47)}
  r.dist=clamp(r.dist+r.speed/3.6*dt,0,5000);
  r.wrong=r.speed< -2?r.wrong+dt:0;
  if(r.speed<120)r.escaped=false;
  if(r.speed>120&&r.speed<=240&&!r.chase&&!r.escaped){r.chase=66;r.chases++;notice(r,'Pursuit  -300')}
  if(r.chase){
   r.chase=clamp(r.chase+(r.speed-185)*dt*.12,3,101);
   if(r.chase>100){r.chase=0;r.escaped=true;notice(r,'Escaped')}
  }
  r.slow=r.chase&&r.chase<=20&&r.speed<30?r.slow+dt:0;
  r.warning=false;
  for(const item of r.items){
   item.gap-=(r.speed/3.6-item.pace)*dt;
   const dx=Math.abs(item.x-r.x);
   if(item.wall&&item.gap>0&&item.gap<110&&dx<3.12)r.warning=true;
   if(item.passed)continue;
   if(!item.wall&&r.flash&&item.gap<110&&item.gap>10&&dx<3.12){
    if(!item.yielding)item.yielding=Math.abs(item.x)>3?-Math.sign(item.x):Math.sign(item.x-r.x)||item.side;
    item.x=clamp(item.x+item.yielding*dt*5,-5.5,5.5);
   }
   const edge=(item.wall?2.7:2.04)-(r.tilt?.36:0);
   if(item.gap<(item.wall?2.25:4.58)&&item.gap>0&&dx<edge){
    if(item.wall||r.speed-item.pace*3.6>20){result('crash');return}
    r.speed=item.pace*3.6;r.kiss++;item.passed=true;notice(r,'Kiss  +100');
   }
   if(item.gap<0){
    item.passed=true;
    if(dx<edge+1.23&&r.speed>36){r.near++;notice(r,'Near miss  +50');challenge(r)}
   }
  }
  r.items=r.items.filter(o=>o.gap> -14).sort((a,b)=>a.gap-b.gap);cars(r);
  if(r.dist>=5000)return result('win');
  if(r.slow>=5||r.wrong>=3)return result('arrest');
  if(!r.time)return result('timeout');
  if(!!oldQte!==!!r.qte)render();
  sounds.engine.playbackRate=.62+Math.abs(r.speed)%51/54+Math.abs(r.speed)/510;
 }
 function flap(){
  const f=s.flight;
  if(f.charges>0&&f.flap<.34){f.flap=.74;f.charges--;f.cool=0;f.speed+=6.5;sounds.wings.currentTime=0;audio(sounds.wings,true)}
 }
 function runFlight(input,dt){
  const f=s.flight;f.pulse-=dt;f.nudge=input.nudge;world.flight(s,input,dt);
  if(f.index===window.LunorisCourse.rings.length)return result('win');
  if(f.time<=0)return result('timeout');
 }
 function bar(){
  const options=which===1?['win','crash','arrest','timeout']:which===3?['win','timeout']:[];
  tools.innerHTML=labels.map((n,i)=>'<button data-view="'+i+'" aria-pressed="'+(i===which)+'">'+n+'</button>').join('')+
   (options.length?'<span class="mg-variants">'+(s.preview?'<small>Preview</small>':'')+options.map(k=>'<button data-outcome="'+k+'" aria-pressed="'+(s.outcome===k)+'">'+({win:which===3?'Finish':'Win',crash:'Crash',arrest:'Arrest',timeout:'Time up'})[k]+'</button>').join('')+'</span>':'')+
   (which===2?'<button data-op="assist">Guidance '+(s.assist?'on':'off')+'</button>':'')+
   (s.phase==='run'||s.phase==='count'?'<button data-op="pause">Pause</button>':'')+
   '<button data-op="sound">Sound '+(s.sound?'on':'off')+'</button>';
 }
 const options=()=>s.phase==='pause'?['Resume','Restart','Return to world']:['Retry','Return to world'];
 function menu(){
  return '<div class="mg-choices">'+options().map((n,i)=>'<button data-choose="'+i+'" aria-pressed="'+(i===s.choice)+'">'+n+'</button>').join('')+'</div>';
 }
 function breakdown(rows){
  return '<div class="mg-breakdown">'+rows.map(([n,v])=>'<div><span>'+n+'</span><b>'+fmt(v)+'</b></div>').join('')+'</div>';
 }
 function endCard(){
  const win=s.outcome==='win',r=s.race,f=s.flight;
  const best=s.record?'New personal best':'Personal best　'+fmt(s.preview?Math.max(s.best,s.total):s.best);
  if(!racing()){
   const rows=[['Rings　'+f.hits+' / 28',f.ringPoints],['Near misses',f.nearPoints],['Dive streak',f.divePoints],['Sights',f.sights],['Time bonus',s.bonus]];
   return '<section class="mg-summary mg-flight-end"><div class="mg-emblem"></div>'+
    '<h2>'+(win?'Flight complete':'Time’s up')+'</h2>'+
    '<div class="mg-result"><div class="mg-total"><span>Score</span>'+fmt(s.total)+'</div>'+
    breakdown(rows)+'<div class="mg-best">'+best+'</div>'+menu()+'</div></section>';
  }
  const title=s.outcome==='timeout'?'<h2>Time’s up</h2>':titleImg(s.outcome==='arrest'?'arrested':s.outcome,s.outcome==='arrest'?'Arrested':win?'You win':'You crashed');
  const grade=s.total>=7000?'S':s.total>=5000?'A':s.total>=3000?'B':s.total>=1500?'C':'–';
  const rows=[['Base score',1000],['Time bonus',s.bonus],['Near misses  ×'+r.near,r.near*50],['Boosts  ×'+r.boosts,r.boosts*200],['Kisses  ×'+r.kiss,r.kiss*100],['Drift & spin  ×'+r.spins,r.xp],['Police  ×'+r.chases,r.chases?-300*r.chases:0]];
  return '<section class="mg-summary">'+title+'<div class="mg-result">'+
   (win?'<div class="mg-total"><span>Score</span><strong data-grade="'+grade+'">'+grade+'</strong>'+fmt(s.total)+'</div>'+breakdown(rows):'')+
   '<div class="mg-best">'+(win?best:fmt(r.dist)+' / 5,000 m')+'</div>'+menu()+'</div></section>';
 }
 function raceHud(){
  const q=s.race.qte;
  return '<div class="mg-distance"><b></b><div class="mg-track"><i></i></div></div>'+
   '<div class="mg-timer"></div><div class="mg-multiplier"><b></b></div><div class="mg-score"><span>Score</span><b></b></div>'+
   '<div class="mg-feed"><span></span><b></b></div><div class="mg-lights"></div>'+
   '<div class="mg-speed"><i></i><b></b><span></span><small>KM/H</small></div><div class="mg-warning"></div>'+
   (q?'<button class="mg-qte" data-op="qte">'+prompt(['J','K','E'][q.key],[2,1,5][q.key])+' Boost<i></i></button>':'');
 }
 function flightHud(){
  return '<div class="mg-points"><span></span><b></b><small></small></div><div class="mg-timer"></div>'+
    '<div class="mg-charges">'+[0,1,2].map(()=>'<i></i>').join('')+'</div>'+
    '<div class="mg-guide">➤</div><div class="mg-bonus"></div>';
 }
 function render(){
  bar();root.dataset.game=s.id;root.dataset.phase=s.phase;root.dataset.outcome=s.outcome||'';
  const accept=button('accept','Select','Enter',0);
  let html='',keys='';
  if(s.phase==='result'){
   ref(!racing()?'B006':({win:'A030',crash:'A029',arrest:'C001',timeout:'A029'})[s.outcome]);
   html=endCard();keys=hint('Choose',['ArrowLeft','ArrowRight'],'horizontal')+accept;
  }else if(s.phase==='pause'){
   ref(racing()?'A028':'G014');html='<section class="mg-pause">'+(racing()?titleImg('paused','Paused'):'<h2>Paused</h2>')+menu()+'</section>';
   keys=hint('Choose',['ArrowUp','ArrowDown'],'vertical')+accept;
  }else if(s.phase==='intro'){
   ref(racing()?'R003':'R005');
   html='<div class="mg-intro"><h2>'+(racing()?'Car Level':'Falcon')+'</h2><p>'+(racing()?'Cover 5 km in 90 seconds.':'Fly through 28 rings in two minutes.')+'</p>'+
    '<button data-op="accept">'+prompt('Enter',0)+(racing()?'Start race':'Take flight')+'</button></div>';
   if(racing())html+=raceHud();
   keys=racing()?hint('Accelerate','W',7)+hint('Brake','S',6)+hint('Steer',['A','D'],'LS')+hint('Drift','Space',1):
    hint('Steer',['W','A','S','D'],'LS')+hint('Flap','Space',0)+hint('Dive','C',1)+hint('Sharp turn','Shift',6);
  }else{
   ref(racing()?'R010':'G014');html=racing()?raceHud():flightHud();
   html+='<div class="mg-count"></div>';
   keys=racing()?hint('Drift','Space',1)+'<span>'+prompt('Q',4)+prompt('E',5)+'Two wheels</span>'+hint('Flash','L',3)+button('view','View','V',11):
     button('flap','Flap','Space',0)+hint('Dive','C',1)+hint('Turn','Shift',6)+button('assist',s.assist?'Guidance on':'Guidance off','G',3);
  }
  ui.innerHTML=html+'<div class="keyline">'+keys+'</div>';
  if(ready)paint();
 }
 function write(sel,v){const el=$(sel);if(el&&el.textContent!==v)el.textContent=v}
 // Use the two native number strips, including the leading colon on the large strip.
 function digits(sel,text,big=true){
  const el=$(sel);
  if(el.textContent===text)return;
  const zeros=big?0:Math.min(text.length-1,text.match(/^0*/)[0].length);
  el.innerHTML=Array.from(text,(c,i)=>{
   const cell=c===':'?0:Number(c)+(big?1:0);
   return '<i style="'+(i<zeros?'opacity:.48;':'')+'background-position:'+cell*100/(big?10:9)+'% 0">'+c+'</i>';
  }).join('');
 }
 function paint(){
  if(!playing()&&s.phase!=='count'&&!(racing()&&s.phase==='intro'))return;
  const r=s.race,f=s.flight;
  write('.mg-count',s.phase==='count'?String(Math.ceil(s.count)):s.go>0?'GO!':'');
  if(racing()){
   digits('.mg-timer',time(r.time));
   write('.mg-distance b',r.dist>=4900?Math.ceil(5000-r.dist)+' m left':((5000-r.dist)/1000).toFixed(1)+' km left');
   $('.mg-track i').style.width=(5000-r.dist)/50+'%';
   digits('.mg-score b',String(score()).padStart(6,'0'),false);write('.mg-multiplier b','×'+r.chain.toFixed(1));
   digits('.mg-speed b',String(Math.round(Math.abs(r.speed))));
   write('.mg-speed span',r.speed<0?'R':r.speed<1?'N':String(Math.min(6,1+Math.floor(r.speed/50))));
   $('.mg-speed>i').style.setProperty('--rpm',Math.round(139*Math.min(1,Math.abs(r.speed)/400))+'deg');
   $('.mg-lights').classList.toggle('on',r.flash);
   write('.mg-feed span',r.pulse>0?r.message:r.drift?'Drift  +'+fmt(r.xp):'');
   write('.mg-feed b',r.boost>0?'BOOST  '+r.boost.toFixed(1):r.chase?'Police  '+Math.round(r.chase)+' m':'');
   const warning=r.wrong?'Wrong way':r.slow?'Arrest in '+Math.ceil(5-r.slow):r.warning?'Barrier ahead':'';
   write('.mg-warning',warning);
   $('.mg-warning').classList.toggle('wrong',r.wrong>0);
   if(r.qte&&$('.mg-qte i'))$('.mg-qte i').style.width=50*r.qte.time+'%';
   ref(r.wrong?'R014':r.warning?'R009':r.qte?'R011':'R010');
  }else{
   write('.mg-timer',time(f.time));
   write('.mg-points b',fmt(score()));write('.mg-points span','×'+Math.max(1,f.combo));
   write('.mg-points small',f.hits+' / 28 rings');
   root.querySelectorAll('.mg-charges i').forEach((el,i)=>el.classList.toggle('active',i<f.charges));
   const arrow=$('.mg-guide');arrow.hidden=!f.arrow;
   if(f.arrow){arrow.style.left=f.hx+'%';arrow.style.top=f.hy+'%';arrow.style.transform='translate(-50%,-50%) rotate('+f.angle+'rad)'}
   write('.mg-bonus',f.pulse>0?f.message:'');
   ref(f.index>=11?'G022':f.index>3?'R006':'G014');
  }
 }

 function choose(i){
  s.choice=(i+options().length)%options().length;
  ui.querySelectorAll('[data-choose]').forEach((el,j)=>el.setAttribute('aria-pressed',j===s.choice));
 }
 function action(op){
  if(op==='sound'){s.sound=!s.sound;mix();bar();return true}
  if(op==='assist'){s.assist=!s.assist;render();return true}
  if(op==='back'){
   if(playing()||s.phase==='count'||s.phase==='pause')pause();
   else api.go('hud');
   return true;
  }
  if(op==='next'||op==='prev'){
   if(['pause','result'].includes(s.phase))choose(s.choice+(op==='prev'?-1:1));
   return true;
  }
  if(!ready)return !!op;
  if(op==='pause')pause();
  else if(op==='view'&&racing())s.race.view=!s.race.view;
  else if(op==='flap'&&playing()&&!racing())flap();
  else if(op==='qte'&&s.race.qte)quick(s.race.qte.key);
  else if(op==='accept'){
   if(s.phase==='intro')start();
   else if(s.phase==='count'){s.phase='run';s.go=.55;render()}
   else if(playing()){if(!racing())flap()}
   else{
    const selected=options()[s.choice];
    if(selected==='Resume')pause();else if(selected==='Return to world')api.go('hud');else select(racing()?0:2);
   }
  }else return false;
  return true;
 }
 function wheels(side){
  const r=s.race;
  r.wheels=r.wheels===side?0:side;
 }
 function key(e){
  const k=e.key.toLowerCase();
  if(/^[1-4]$/.test(k)){if(!e.repeat)select(+k-1);return true}
  if(k==='pageup'||k==='pagedown'){if(!e.repeat)select((which+(k==='pageup'?3:1))%4);return true}
  if(k==='escape'||k==='p'){if(!e.repeat)action('back');return true}
  if(!playing()&&s.phase!=='count'){
   const op=({enter:'accept',' ':'accept',arrowup:'prev',arrowdown:'next',arrowleft:'prev',arrowright:'next',w:'prev',s:'next',a:'prev',d:'next',g:s.id==='falcon'?'assist':null})[k];
   return op?(e.repeat||action(op)):false;
  }
  if(!['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown','shift','control','c',' ','q','l','v','j','k','e','g','enter'].includes(k))return false;
  if(e.repeat)return true;
  down.add(k);
  if(k==='enter')action('accept');
  if(racing()){
   if(k==='v')action('view');
   if(s.race.qte&&['j','k','e'].includes(k))quick(['j','k','e'].indexOf(k));
   else if(k==='q'||k==='e')wheels(k==='q'?1:-1);
  }else{
   if(k===' ')flap();
   if(k==='g')action('assist');
  }
  return true;
 }
 function pad(i){
  if(playing()||s.phase==='count'){
   if(i===9)return action('pause');
   if(i===8)return false;
   if(i===0)return action('accept');
   if(racing()){
    if(i===11)action('view');
    if(s.race.qte&&[2,1,5].includes(i))quick([2,1,5].indexOf(i));
    else if(i===4||i===5)wheels(i===4?1:-1);
   }else if(i===3)action('assist');
   return true;
  }
  if(i===8)return false;
  if(i===4||i===5){select((which+(i===4?3:1))%4);return true}
  if(i===3&&s.id==='falcon'&&s.phase==='intro')return action('assist');
  return action(({0:'accept',1:'back',9:'back',12:'prev',13:'next',14:'prev',15:'next'})[i])||i===2||i===3;
 }
 function analog(p){
  controller=p;
  if(!p||playing()||s.phase==='count')return;
  const [x,y]=p.axes,v=Math.abs(x)>Math.abs(y)?x:y,n=Math.abs(v)>.6?Math.sign(v):0;
  if(n&&n!==repeat)action(n>0?'next':'prev');
  repeat=n;
 }
 function input(){
  const axis=i=>Math.abs(controller?.axes[i]||0)>.16?controller.axes[i]:0;
  const btn=i=>controller?.buttons[i]?.value||0;
  const held=(...keys)=>Number(keys.some(k=>down.has(k)||touch.has(k)));
  return {x:axis(0)||held('d','arrowright')-held('a','arrowleft')||btn(15)-btn(14),y:-axis(1)||held('s','arrowdown')-held('w','arrowup'),
   gas:held('w','arrowup')||btn(7),brake:held('s','arrowdown')||btn(6),flash:held('l')||btn(3),
   drift:held(' ')||btn(1),dive:held('control','c')||btn(1),turn:held('shift')||btn(6),nudge:axis(2)};
 }
 function tick(t){
  if(!active)return;
  frame=requestAnimationFrame(tick);
  const dt=clamp((t-last)/1000,0,.15);last=t;
  if(!ready||document.hidden||s.phase==='pause')return;
  s.elapsed+=dt;
  if(s.phase==='count'&&(s.count-=dt)<=0){s.phase='run';s.go=.64;render()}
  if(playing()){
   s.go-=dt;
   const control=input();
   for(let left=dt;left>0&&playing();left-=1/60){
    const step=Math.min(left,1/60);
    if(racing())runCar(control,step);else runFlight(control,step);
   }
  }
  world.draw(s,dt);paint();
 }
 tools.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.view!=null)select(+b.dataset.view);
  else if(b.dataset.outcome)select(which,b.dataset.outcome);
  else action(b.dataset.op);api.focus();
 };
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.choose!=null){choose(+b.dataset.choose);action('accept')}
  else action(b.dataset.op);
  api.focus();
 };
 root.onpointermove=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.choose!=null)choose(+b.dataset.choose);
 };
 function steer(e){
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;touch.clear();
  if(x<.4)touch.add('a');if(x>.6)touch.add('d');
  if(racing())touch.add(y>.8?'s':'w');
  else if(y<.37||y>.63)touch.add(y<.37?'s':'w');
 }
 canvas.onpointerdown=e=>{
  if(!playing()&&s.phase!=='count')return;
  canvas.setPointerCapture(e.pointerId);steer(e);
 };
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))steer(e)};
 canvas.onlostpointercapture=()=>touch.clear();
 window.addEventListener('keyup',e=>down.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>{if(active){clearInput();if(playing()||s.phase==='count')pause()}});
 document.addEventListener('visibilitychange',()=>{if(active)mix()});
 return {key,pad,analog,device:()=>{if(active)render()},
  enter(){
   active=true;tools.hidden=false;reference='';last=performance.now();
   const i=names.indexOf(qs.get('scene')),why=qs.get('result');
   select(i<0?0:i,why==='timeout'||i===1&&['crash','arrest'].includes(why)?why:'win');
   frame=requestAnimationFrame(tick);
  },
  leave(){active=false;++token;cancelAnimationFrame(frame);tools.hidden=true;clearInput();mix()}
 };
};
