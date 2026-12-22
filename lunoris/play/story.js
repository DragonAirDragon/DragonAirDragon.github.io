window.createStory=function(root,tools,api){
 const list={warning:['First Launch','F035'],title:['Press Any Button','E002'],brightness:['Brightness','F009'],
  loading:['Loading','F015'],chapter:['Chapter & Cinematics','A185'],home:['DayHome','A044'],ending:['Final Title','E002']};
 const names=Object.keys(list),folder='play/story/';
 const $=q=>root.querySelector(q),stage=root.closest('#stage'),clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
 const prompt=api.prompt,prefs=()=>api.settings(),get=name=>prefs().getValue(name);
 const bind=(action,pad=api.padMode())=>prefs().bindingRaw(pad,action);
 const tips=["Brightness can be calibrated again in Settings > Graphics.","Every action can be rebound in Settings > Controls.","Settings > Controls lets you choose Xbox or PlayStation button icons.","HUD scale and subtitle size are in Settings > Accessibility.","Three echo orbs of one feeling fill its Echo Light.","Lunora's House is one button away in the pause menu."];
 // The original Prologue subtitle track, in seconds from the media clock.
 const cues=[
  [2.85,4.95,"dad","Taxi for a little bug!"],
  [8.65,10.45,"dad","Good party?"],
  [11.25,13.45,"lunora","I don't want to talk about it."],
  [16.45,19,"dad","Did you show anyone your paintings?"],
  [20.8,23.55,"lunora","They all laughed at me."],
  [23.6,25.4,"lunora","I'm done painting."],
  [26.65,30.35,"dad","Don't say that. We love painting together."],
  [31.6,33.55,"lunora","I don't care anymore."],
  [33.6,38.1,"dad","Come on, little bug. I hate seeing you upset."],
  [39.2,41.5,"lunora","I told you I don't want to talk about it."],
  [41.55,43.75,"dad","Look, I understand, but you'll feel—"],
  [43.8,45.9,"lunora","Just leave me alone."],
  [45.95,49,"lunora","I finally understand why Mom left."],
  [49.75,52,"dad","How could you say that to me?"],
  [52.85,54.6,"lunora","Watch out!"],
  [70.9,74.2,"lunora","Dad? Dad, are you okay?"],
  [78.85,80.4,"lunora","Dad?"],
  [81.95,83.95,"paramedic","Ma'am, are you hurt?"],
  [84.75,88.1,"lunora","I'm okay. Please, check on my dad."],
  [92.6,93.65,"paramedic","I'm sorry."],
  [93.7,94.75,"lunora","No."],
  [94.8,96.65,"paramedic","Is there anyone else at home?"],
  [96.7,99.9,"lunora","No. No one."]
 ];
 const query=new URLSearchParams(location.search);
 const loads={slides:'Slideshow',glass:'Shattered Glass',void:'Dream Door',nightmare:'Nightmare'};
 const loadNames=Object.keys(loads);
 let previewLoad=loadNames.includes(query.get('loading'))?query.get('loading'):'slides';
 let showTips=false;
 let name=names.includes(query.get('scene'))?query.get('scene'):'warning';
 let s,active=false,frame,last,house,pending,worldError,calibrated=false,flow=false,sound=true;
 let tipIndex=0,runNext=false,stepNo=0,pausedByPage=false;
 const down=new Set(),sticks={x:0,y:0,walk:0,nav:0},sounds=new Set();
 const pick=(action,text,glyph='')=>'<button data-op="'+action+'">'+glyph+text+'</button>';
 const line='<i class="st-rule" aria-hidden="true"><i></i></i>';
 const moon='<svg class="st-moon" aria-hidden="true" viewBox="0 0 160 110" fill="none"><path d="M56 19A42 42 0 1 0 117 68A37 37 0 0 1 56 19Z" fill="currentColor"/><path d="M18 53C62 81 147 40 136 34C128 30 117 35 108 38M31 38A50 50 0 0 0 113 95" stroke="currentColor" stroke-width="1"/><path d="M88 7Q90 30 107 32Q90 34 88 57Q86 34 69 32Q86 30 88 7M119 12L121 18 126 20 121 22 119 28 117 22 112 20 117 18Z" fill="currentColor"/></svg>';
 root.innerHTML=`
 <div class="st-stars" aria-hidden="true"></div>
 <div class="st-panel st-ending" hidden><img src="logo.png" alt="Lunoris"><h2>Piece of Mind</h2></div>
 <div class="st-panel st-warning" hidden>
  ${moon}
  <h1>Photosensitivity &amp; Motion Sickness Warning</h1>
  <p>This game utilizes pulsing lights, rapid screen darkening, and intense camera effects (such as screen shake and motion blur). These visual effects are set to full intensity by default and may trigger discomfort, motion sickness, or epileptic seizures in susceptible individuals, even those with no prior medical history.</p>
  <p>If you experience dizziness, altered vision, eye or muscle twitching, or disorientation, stop playing immediately and consult a doctor.</p>
  <div class="st-actions">${pick('continue','Continue')}${pick('adjust','Adjust Settings')}</div>
 </div>
 <button class="st-panel st-title" data-op="enter" hidden>
  <video class="st-backdrop" playsinline muted loop preload="none"></video>
  <img src="logo.png" alt="Lunoris">
  <video class="st-nebula" aria-hidden="true" playsinline muted loop preload="none"></video>
  <span class="st-any"></span>
 </button>
 <div class="st-panel st-brightness" hidden>
  <h1>Brightness</h1>
  <p>Move the slider until the left logo is barely visible and the right one is bright.</p>
  <div class="st-logos">${['Barely visible','Balanced','Bright'].map(t=>'<div><img src="logo.png" alt="Lunoris"><span>'+t+'</span></div>').join('')}</div>
  <div class="st-slider">${pick('less','‹')}<input type="range" min="0" max="100" step="1" value="50" aria-label="Brightness">${pick('more','›')}<output>50%</output></div>
  <div class="st-actions"><button class="chosen" data-op="confirm">Confirm</button></div>
 </div>
 <div class="st-panel st-loading" hidden>
  <div class="st-skies"></div>
  <video class="st-travel" aria-hidden="true" playsinline muted loop preload="none" hidden></video>
  <div class="st-copy" hidden><span>Loading...</span><p class="st-tip"></p></div>
 </div>
 <div class="st-panel st-chapter" hidden>
  <video playsinline preload="none"></video>
  <div class="st-sub" role="status"></div><button class="st-resume" data-op="play"></button>
  <button class="st-skip" data-op="skip"></button>
 </div>
 <div class="st-panel st-home" hidden>
  <canvas aria-label="Lunora’s house"></canvas><div class="st-shadows"></div>
  <div class="st-dream" hidden><div class="st-memory" aria-hidden="true"></div></div>
  <div class="task st-goal" role="status"><button class="tracked-quest" disabled>It’s late. Go to bed.</button></div>
  <button class="ev-context st-lesson" data-op="lesson"></button>
  <button class="ev-marker near st-sleep" data-op="sleep"></button>
 </div>
 <div class="st-black"></div>
 <div class="st-chaptername"><span>Chapter 1</span>${line}<h1>Dream Realm</h1></div>
 <div class="st-key keyline"></div><div class="st-busy" aria-label="Loading"></div>`;
 const stars=$('.st-stars'),title=$('.st-backdrop'),nebula=$('.st-nebula'),travel=$('.st-travel');
 const film=$('.st-chapter video'),captions=$('.st-sub'),skip=$('.st-skip'),resume=$('.st-resume');
 const lesson=$('.st-lesson'),task=$('.st-goal'),sleep=$('.st-sleep'),keys=$('.st-key'),card=$('.st-chaptername'),black=$('.st-black'),busy=$('.st-busy');
 const slider=$('.st-slider input'),warning=[...root.querySelectorAll('.st-warning button')];
 const skies=$('.st-skies'),canvas=$('canvas'),dream=$('.st-dream');
 const choice=()=>warning.forEach((b,i)=>b.classList.toggle('chosen',i===s.choice));
 const option=(op,text)=>pick(op,text);
 const mod=(v,n)=>(v+n)%n;
 const volume=()=>get('Muted')||!sound?0:get('MasterVolume')*.01;
 for(let i=1;i<=82;i++){
  const dust=document.createElement('i');
  dust.style.cssText='left:'+((i*73.227)%100)+'%;top:'+((i*25.167+i*i*3.35)%100)+'%;opacity:'+(.16+.48*Math.sin(i*12)**2)+';scale:'+(.45+.87*Math.cos(i*13.72)**2);
  stars.append(dust);
 }
 function mute(){
  film.volume=volume()*get('VoiceVolume')*.01;
  travel.volume=volume()*get('SFXVolume')*.0065;
  for(const a of sounds)a.volume=volume()*get('SFXVolume')*.01*a.gain;
 }
 function silence(){for(const a of sounds)a.pause();sounds.clear()}
 function playSound(key,amount=.42){
  if(!active||!volume()||document.hidden)return;
  const a=new Audio(folder+key+'.mp3');a.gain=amount;a.volume=volume()*get('SFXVolume')*.01*amount;
  sounds.add(a);a.onended=()=>sounds.delete(a);a.play().catch(()=>sounds.delete(a));
 }
 function toolbar(){
  let extra='';
  if(name==='loading'&&!flow){
   extra=loadNames.map(id=>'<button data-op="'+id+'" aria-pressed="'+(s.load===id)+'">'+loads[id]+'</button>').join('');
   if(s.load==='slides')extra+=option('slide','Next image')+option('tips',showTips?'Hide text':'Show text');
   if(s.load==='slides'&&showTips)extra+=option('tip','Next tip');
   if(s.ready)extra+=option('continue','Continue');
  }
  if(name==='chapter'&&s.phase==='film')extra=option('play',film.paused?'Play':'Pause')+option('card','Chapter card');
  if(name==='home'&&!['sleep','dream','bed'].includes(s.phase))extra=option('walk',s.auto?'Stop':'Walk to bed')+option('bed','By the bed');
  if(name==='brightness')extra=option('resetValue','Default');
  const enableAudio=name==='loading'&&s.load==='glass'&&travel.hasAttribute('src')&&travel.muted&&sound;
  tools.innerHTML=names.map(id=>'<button data-scene="'+id+'" aria-pressed="'+(id===name)+'">'+list[id][0]+'</button>').join('')+
   '<div>'+extra+option('restart','Restart')+(enableAudio?option('unmute','Enable sound'):option('sound',sound?'Sound on':'Sound off'))+'</div>';
 }
 function show(el,a){el.hidden=a<=0;if(a>0)el.style.opacity=clamp(a)}
 function phase(p){
  s.phase=root.dataset.phase=p;s.phaseAt=s.time;controls();
 }
 function controls(){
  if(!active||!s)return;
  let html='';
  const action=(op,label,k='Enter',p=0)=>pick(op,label,prompt(k,p));
  if(name==='warning'){
   choice();if(s.ready)html=action('accept','Select');
  }else if(name==='ending'){
   html=action('replay','Replay');
  }else if(name==='title'){
   $('.st-any').innerHTML=api.padMode()?'Press any button':'Press any key';
  }else if(name==='brightness'){
   html='<span>'+prompt(['ArrowLeft','ArrowRight'],'horizontal')+'Adjust</span>'+action('resetValue','Default','R',2)+action('confirm','Select');
  }else if(name==='chapter'){
   if(film.muted&&sound&&s.phase==='film')html=action('unmute','Enable sound','M',3);
   skip.innerHTML='<span>'+prompt('R',2)+'</span>Skip';
   resume.innerHTML=prompt('Enter',0)+(s.played?'Resume':'Play prologue');
  }else if(name==='home'){
   task.firstElementChild.textContent=s.phase==='dream'?'Explore Lunora’s room.':'It’s late. Go to bed.';
   if(s.phase==='look'){
    const mouse='<svg class="st-mouse" aria-hidden="true" viewBox="0 0 86 48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"><rect x="28" y="3" width="30" height="42" rx="14"/><path d="M43 3V19M29 19H57M19 24H4L11 17M4 24L11 31M67 24H82L75 17M82 24L75 31"/></svg>';
    lesson.innerHTML=(api.padMode()?prompt('', 'RS'):mouse)+'<span>Look around</span>';
   }else if(s.phase==='move'){
    lesson.innerHTML=prompt(['Move forward','Move left','Move back','Move right'].map(a=>bind(a,false)),'LS')+'<span>Move</span>';
   }else if(s.phase==='bed'){
    sleep.innerHTML='<span>'+prompt(bind('Interact',false),bind('Interact',true))+'Sleep</span>';
   }else if(s.phase==='dream'){
    lesson.innerHTML=prompt(bind('Retro Pulse',false),bind('Retro Pulse',true))+'<span>Retro Pulse</span>';
    html=action('finish','Continue');
   }
  }
  keys.innerHTML=html;toolbar();
 }
 function brightness(v){
  s.light=clamp(Math.round(v),0,100);slider.value=s.light;
  slider.style.setProperty('--pos',s.light+'%');$('.st-slider output').textContent=s.light+'%';
  const levels=prefs().logoLevels(s.light);
  root.querySelectorAll('.st-logos img').forEach((img,i)=>img.style.opacity=levels[i]);
 }
 function selectTip(i){
  tipIndex=mod(i,tips.length);$('.st-tip').textContent=tips[tipIndex];
 }
 function releaseVideo(video){
  video.pause();
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
 }
 function startLoop(video){
  if(!video.hasAttribute('src')||blocked())return;
  const src=video.src;
  video.play().catch(err=>{
   if(err.name!=='NotAllowedError'||video.muted||video.src!==src||blocked())return;
   video.muted=true;
   video.play().catch(()=>{});
   toolbar();
  });
 }
 function loop(video,key){
  releaseVideo(video);
  video.poster=folder+key+'.webp';
  if(s.reduce)return;
  video.muted=key!=='glass'||!sound;
  if(video===travel)mute();
  video.src=folder+key+'.mp4';
  startLoop(video);
 }
 function setLoading(id){
  if(!flow)previewLoad=id;
  s.load=root.dataset.loading=id;
  s.slideStart=s.time;s.slide=0;
  skies.hidden=id!=='slides';
  travel.hidden=!skies.hidden;
  $('.st-copy').hidden=skies.hidden||!showTips;
  if(id==='slides'){
   releaseVideo(travel);
   if(!skies.children.length)skies.innerHTML=[1,2,3].map(n=>'<img alt="" src="'+folder+'mist'+n+'.webp">').join('');
   selectTip(tipIndex);drawSlides();
  }else loop(travel,id);
  toolbar();
 }
 function prepareHouse(){
  if(house||pending)return;
  worldError=false;
  pending=api.loadScript(folder+'world.js?v=1').then(()=>window.createStoryHouse(canvas))
   .then(value=>{house=value})
   .catch(err=>{pending=null;worldError=true;console.error(err)});
 }
 function blocked(){return document.hidden||document.querySelector('dialog[open]')}
 function startFilm(){
  if(!active||name!=='chapter'||blocked())return;
  const before=s;
  mute();s.trying=true;
  film.play().then(()=>{
   if(s!==before||!active)return;
   s.played=true;s.trying=false;resume.hidden=true;toolbar();
  }).catch(err=>{
   if(s!==before||!active)return;
   s.trying=false;
   // A physical controller may be the only input on a fresh page. The browser
   // can require a DOM click or key before it grants permission to play audio.
   if(err.name==='NotAllowedError'&&!film.muted){
    film.muted=true;controls();startFilm();return;
   }
   resume.hidden=false;toolbar();
  });
 }
 function toggleFilm(){
  if(s.ending||s.phase==='card')return;
  if(film.paused)startFilm();else{film.pause();resume.hidden=false;toolbar()}
 }
 function endFilm(){
  if(!active||name!=='chapter'||s.ending)return;
  s.ending=true;s.endAt=s.time;film.pause();s.hold=0;s.holding=false;resume.hidden=true;skip.hidden=true;
 }
 function startCard(){
  film.pause();phase('card');api.before('A180');
  $('.st-chapter').hidden=true;$('.st-home').hidden=false;
  show(black,1);show(card,0);prepareHouse();
 }
 function clearInput(){
  down.clear();Object.assign(sticks,{walk:0,x:0,y:0,nav:0});
  if(s){s.holding=false;s.hold=0;s.pressed=false}
 }
 function choose(id){
  clearInput();silence();film.pause();pausedByPage=false;
  for(const video of [title,nebula,travel])releaseVideo(video);
  delete root.dataset.loading;
  name=id;root.dataset.scene=id;root.dataset.ready='false';
  const reduce=get('AntiMotionSickness')||get('ReduceFlashes')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.toggle('st-still',reduce);
  s={time:0,phase:'',ready:false,choice:0,light:get('Brightness'),reduce,holding:false,hold:0,played:false,
   distance:0,stride:0,pan:0,tilt:0,look:0,reset:true,auto:false,step:0,clock:0,slide:0};
  for(const k of names)$('.st-'+k).hidden=k!==id;
  for(const el of [captions,skip,resume,card,busy,black,task,lesson,sleep,dream])el.hidden=true;
  keys.innerHTML='';stars.hidden=id!=='warning';api.before(list[id][1]);
  if(id==='warning'){
   warning.forEach(b=>b.disabled=true);phase('warning');
  }else if(id==='title'){
   loop(title,'title');loop(nebula,'nebula');
   $('.st-title').disabled=true;phase('title');
  }else if(id==='brightness'){
   brightness(s.light);phase('brightness');
  }else if(id==='loading'){
   setLoading(flow?'slides':previewLoad);prepareHouse();
   film.preload='auto';if(!film.src)film.src=folder+'prologue.mp4';
   phase('loading');
  }else if(id==='ending'){
   phase('ending');ready();
  }else if(id==='chapter'){
   prepareHouse();if(!film.src)film.src=folder+'prologue.mp4';
   film.muted=false;film.currentTime=0;film.poster=folder+'road.webp';
   captions.style.setProperty('--sub',({Small:.83,Medium:1,Large:1.25})[get('SubtitleSize')]);
   captions.classList.toggle('plain',!get('SubtitleBackground'));
   phase('film');show(black,1);
  }else{
   prepareHouse();phase('look');
  }
  if(id!=='chapter'&&id!=='loading')releaseVideo(film);
  toolbar();
 }
 function ready(){
  if(s.ready)return;
  s.ready=true;root.dataset.ready='true';controls();
 }
 function look(dx,dy){
  if(name!=='home'||['sleep','dream'].includes(s.phase)||!house)return;
  const rate=api.padMode()?get('GamepadSensitivity'):get('MouseSensitivity');
  s.pan=clamp(s.pan+dx*rate/100,-1.03,1.03);s.tilt=clamp(s.tilt+dy*(get('InvertY')?-1:1)*rate/100,-.86,1.2);
  s.look+=Math.hypot(dx,dy);
  if(s.phase==='look'&&s.look>.18)phase('move');
 }
 function walkInput(){
  if(s.auto||s.pressed)return 1;
  if(sticks.walk)return sticks.walk;
  return Number(down.has('forward')||down.has('left')||down.has('right'))-Number(down.has('backward'));
 }
 function goToBed(){
  if(!house)return;
  s.distance=house.length;s.auto=false;s.pan=s.tilt=0;s.reset=true;
  phase('bed');api.before('A044');
 }
 function home(dt){
  const elapsed=s.time-s.phaseAt;
  if(!house)return;
  if(s.phase==='sleep'||s.phase==='dream'){
   const awake=s.phase==='dream';
   sleep.hidden=true;
   show(task,awake?(elapsed-.68)/.34:0);
   show(lesson,awake&&!s.scanned?(elapsed-1.22)/.32:0);
   dream.classList.toggle('scanned',!!s.scanned);
   if(!awake&&elapsed>=1.06){phase('dream');playSound('dream',.64);return}
   show(black,awake?1-elapsed/1.26:elapsed/1.02);
   dream.hidden=!awake;return;
  }
  if(Math.abs(sticks.x)+Math.abs(sticks.y)>.05)look(sticks.x*dt*1.9,sticks.y*dt*1.55);
  const input=s.phase==='look'?0:walkInput();
  if(input&&s.phase==='move'){phase('walk');api.before('A044')}
  const old=s.distance;
  s.distance=clamp(old+input*dt*1.8,0,house.length);
  s.stride=Math.sign(s.distance-old);
  if(s.stride){
   s.step+=Math.abs(s.distance-old);
   if(s.step>.59){playSound('step'+(stepNo++%4+1),.45);s.step=0}
   if(!sticks.x&&!sticks.y){s.pan*=Math.exp(-dt*3.1);s.tilt*=Math.exp(-dt*3.1)}
  }
  if(s.phase==='walk'&&s.distance>house.length-1.08){phase('bed')}
  if(s.phase==='bed'&&s.distance<=house.length-1.08)phase('walk');
  if(s.distance>=house.length&&s.auto){s.auto=false;toolbar()}
  const [x,y]=house.frame(s,dt);
  show(lesson,['look','move'].includes(s.phase)?(s.time-s.phaseAt)/.3:0);
  // Keep the objective steady when the player enters or leaves interaction range.
  if(['walk','bed'].includes(s.phase))s.goalAt??=s.time;
  show(task,s.goalAt==null?0:(s.time-s.goalAt)/.3);
  show(sleep,s.phase==='bed'?(s.time-s.phaseAt)/.27:0);
  sleep.style.left=x+'%';sleep.style.top=y+'%';
 }
 function drawSlides(){
  const time=s.time-s.slideStart+s.slide*5.5;
  const cur=Math.floor(time/5.5)%3,blend=s.reduce?0:clamp((time%5.5-4)/1.5);
  // Keep the incoming slide opaque behind the fading one, including 3 -> 1.
  [...skies.children].forEach((el,i)=>{
   el.style.zIndex=i===cur?1:0;
   el.style.opacity=i===cur?1-blend:i===(cur+1)%3?1:0;
  });
 }
 function loadScreen(){
  if(s.load==='slides')drawSlides();
  const done=house&&film.readyState>=2&&s.time>=3.4;
  if(done&&!s.ready){ready();s.loaded=s.time}
  if(s.ready&&flow&&s.time>s.loaded+1.6){tipIndex=mod(tipIndex+1,tips.length);choose('chapter')}
 }
 function cinematic(dt){
  if(s.phase==='card'){
   if(!house)return;
   const t=s.clock+=dt;
   if(t>=3)house.frame(s,dt);
   show(black,4-t);show(card,Math.min(t/2,8-t));
   if(t>=8){flow=false;choose('home')}
   return;
  }
  if(s.ending){
   show(black,(s.time-s.endAt)/.35);
   if(s.time-s.endAt>=.35)startCard();
   return;
  }
  if(!s.requested&&s.time>=1){
   s.requested=true;startFilm();
  }
  show(black,(1.1-s.time)*10);
  if(film.readyState>=2)ready();
  const t=film.currentTime;
  const cue=cues.find(([from,to])=>t>=from&&t<to);
  if(cue!==s.cue){
   s.cue=cue;captions.hidden=!cue;
   if(cue){
    const who=cue[2];
    captions.dataset.who=who;captions.innerHTML='<b>'+who[0].toUpperCase()+who.slice(1)+'</b><span></span>';
    captions.lastElementChild.textContent=cue[3];
   }
  }
  skip.hidden=t<1.5;
  s.hold=s.holding&&!skip.hidden?s.hold+dt:0;
  skip.style.setProperty('--arc',clamp(s.hold)*360+'deg');
  if(s.hold>=1)endFilm();
 }
 function update(t){
  if(!active)return;
  frame=requestAnimationFrame(update);
  const dt=Math.max(0,Math.min(.15,(t-last)/1000));
  if(dt<.012)return;last=t;
  if(blocked())return;
  s.time+=dt;
  const needsHome=name==='home'||name==='chapter'&&s.phase==='card';
  busy.hidden=!needsHome||!!house;
  if(!house&&worldError&&(needsHome||name==='loading')){
   busy.hidden=false;busy.innerHTML=pick('retry','Reload DayHome');return;
  }
  switch(name){
   case 'warning':
    if(!s.ready&&s.time>=1.5){warning.forEach(b=>b.disabled=false);ready()}
    break;
   case 'title':
    if(!s.ready&&s.time>=2.25){$('.st-title').disabled=false;ready()}
    break;
   case 'brightness':ready();break;
   case 'loading':loadScreen();break;
   case 'chapter':cinematic(dt);break;
   case 'home':if(house){ready();home(dt)}break;
  }
 }
 function direct(next){flow=false;choose(next)}
 function command(op){
  if(op==='prev'||op==='next')return direct(names[mod(names.indexOf(name)+(op==='prev'?-1:1),names.length)]);
  if(op==='restart')return direct(name);
  if(op==='retry'){busy.replaceChildren();prepareHouse();return}
  if(op==='sound'||op==='unmute'){
   sound=op==='unmute'||!sound;
   if(sound)film.muted=false;
   if(name==='loading'&&s.load==='glass')travel.muted=!sound;
   mute();controls();return;
  }
  if(name==='title'){
   if(s.ready){flow=true;api.toMenu()}return;
  }
  if(op==='back'){
   if(name==='warning'||name==='brightness'&&flow)return;
   flow=false;api.go('menu');return;
  }
  const ok=op==='accept',dir=op==='left'||op==='up'?-1:op==='right'||op==='down'?1:0;
  if(name==='ending'&&(ok||op==='replay'))return direct('ending');
  if(name==='warning'&&s.ready){
   if(dir){s.choice=1-s.choice;choice();return}
   if(ok)op=s.choice?'adjust':'continue';
   if(op==='adjust')api.go('settings');
   if(op==='continue'){flow=true;choose('title')}
  }else if(name==='brightness'){
   if(dir)brightness(s.light+dir*5);
   if(op==='more'||op==='less')brightness(s.light+(op==='more'?5:-5));
   if(op==='resetValue'||op==='extra')brightness(50);
   if(ok||op==='confirm'){prefs().setBrightness(s.light);calibrated=true;choose('loading')}
  }else if(name==='loading'){
   if(!flow){
    if(loadNames.includes(op))setLoading(op);
    if(dir)setLoading(loadNames[mod(loadNames.indexOf(s.load)+dir,loadNames.length)]);
    if(op==='tips'){showTips=!showTips;$('.st-copy').hidden=!showTips;toolbar()}
    if(op==='tip')selectTip(tipIndex+1);
    if(op==='slide'||op==='extra'){s.slide++;s.slideStart=s.time}
   }
   if((ok||op==='continue')&&s.ready){tipIndex=mod(tipIndex+1,tips.length);choose('chapter')}
  }else if(name==='chapter'){
   if(s.phase==='card'){if(ok&&house&&s.clock>=1)direct('home');return}
   if(op==='card')endFilm();
   if(ok||op==='play'){s.requested=true;s.time=Math.max(s.time,1.1);toggleFilm()}
  }else if(name==='home'){
   if(!house)return;
   if(op==='bed'){goToBed();return}
   if(op==='walk'||ok&&['walk','move'].includes(s.phase)){
    if(s.phase==='look')look(.27,0);
    s.auto=!s.auto;toolbar();return;
   }
   if((op==='lesson'||ok)&&s.phase==='look')look(.31,0);
   else if(op==='lesson'&&s.phase==='move'){s.auto=true;toolbar()}
   else if((op==='sleep'||ok||op==='interact')&&s.phase==='bed'){s.auto=false;phase('sleep');api.before('D003')}
   else if(s.phase==='dream'&&op==='lesson')s.scanned=true;
   else if(s.phase==='dream'&&(ok||op==='finish'))api.go('hud');
  }
 }
 function skipDown(){
  if(name!=='chapter'||s.phase!=='film'||skip.hidden||s.ending)return;
  s.holding=true;
 }
 function motion(code){
  const a=['Move forward','Move back','Move left','Move right'].findIndex(action=>bind(action,false)===code);
  return ['forward','backward','left','right'][a];
 }
 function key(e){
  const k=e.key.toLowerCase(),code=window.LunorisKeys.fromCode(e.code);
  if(!e.repeat&&/^[1-7]$/.test(k)){direct(names[+k-1]);return true}
  if(name==='title'&&!['pageup','pagedown','tab','f11','f12'].includes(k)){
   if(!e.repeat)command('enter');return true;
  }
  if((name==='chapter'||name==='loading'&&s.load==='glass')&&code==='M'){if(!e.repeat)command('unmute');return true}
  if(name==='chapter'&&code==='R'){if(!e.repeat)skipDown();return true}
  if(name==='home'){
   if(s.phase==='dream'&&code===bind('Retro Pulse',false)){if(!e.repeat)command('lesson');return true}
   const move=motion(code);
   if(move){down.add(move);return true}
   if(code===bind('Interact',false)){if(!e.repeat)command('interact');return true}
   if(k.startsWith('arrow')){look(k==='arrowleft'?-.26:k==='arrowright'?.26:0,k==='arrowup'?-.26:k==='arrowdown'?.26:0);return true}
  }
  const op=({pageup:'prev',pagedown:'next',escape:'back',enter:'accept',' ':'accept',r:'extra',arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down'})[k];
  if(!op)return false;
  if(!e.repeat||name==='brightness'&&['left','right'].includes(op))command(op);
  return true;
 }
 function pad(i){
  if(i===4||i===5){command(i===4?'prev':'next');return true}
  if(name==='title'){command('enter');return true}
  if(i===3&&(name==='chapter'&&film.muted||name==='loading'&&s.load==='glass'&&travel.muted)){command('unmute');return true}
  if(name==='chapter'&&i===2){skipDown();return true}
  if(name==='home'&&s.phase==='dream'&&i===bind('Retro Pulse',true)){command('lesson');return true}
  const op=name==='home'&&s.phase!=='dream'&&i===bind('Interact',true)?'interact':({0:'accept',1:'back',2:'extra',12:'up',13:'down',14:'left',15:'right'})[i];
  if(op){command(op);return true}
  return i!==8;
 }
 function analog(p,t){
  const axis=i=>Math.abs(p?.axes[i]||0)>.23?p.axes[i]:0;
  const x=axis(0),y=axis(1);
  sticks.x=axis(2);sticks.y=axis(3);
  sticks.walk=Math.abs(y)>=Math.abs(x)?-y:Math.abs(x);
  if(name==='chapter'&&!p?.buttons[2]?.pressed&&s.padHold){s.holding=false;s.padHold=false}
  if(name==='chapter'&&p?.buttons[2]?.pressed)s.padHold=true;
  if(name!=='warning'&&name!=='brightness'&&name!=='loading')return;
  const v=Math.abs(x)>Math.abs(y)?x:y;
  if(Math.abs(v)<.4)sticks.nav=0;
  else if(!sticks.nav||name==='brightness'&&t>sticks.nav){command(v>0?'right':'left');sticks.nav=t+210}
 }
 root.oninput=e=>{if(e.target===slider)brightness(+slider.value)};
 root.onpointerover=e=>{
  const i=warning.indexOf(e.target.closest('button'));
  if(i!==-1&&s.ready&&e.pointerType==='mouse'){s.choice=i;choice()}
 };
 root.onpointermove=e=>{
  if(name==='home'&&e.pointerType==='mouse'&&stage.contains(e.target)&&!e.target.closest('button')){
   const size=Math.max(320,root.clientWidth);look(clamp(e.movementX*2.5/size,-.31,.31),clamp(e.movementY*2.5/size,-.28,.28));
  }
  if(s?.touch&&e.pointerType!=='mouse'){
   look((e.clientX-s.touch.x)*.012,(e.clientY-s.touch.y)*.012);
   s.touch={x:e.clientX,y:e.clientY};
  }
 };
 root.onpointerdown=e=>{
  if(e.target.closest('.st-skip')){skip.setPointerCapture(e.pointerId);skipDown();return}
  if(name==='home'&&e.pointerType!=='mouse')s.touch={x:e.clientX,y:e.clientY};
  if(name==='home'&&e.target===canvas&&['move','walk'].includes(s.phase)){s.pressed=true;canvas.setPointerCapture(e.pointerId)}
 };
 function released(){if(active){s.holding=false;s.pressed=false;s.touch=null}}
 window.addEventListener('pointerup',released);
 window.addEventListener('pointercancel',released);
 window.addEventListener('keyup',e=>{
  if(!active)return;
  const code=window.LunorisKeys.fromCode(e.code);
  if(code==='R')s.holding=false;
  if(name==='home')down.delete(motion(code));
 });
 window.addEventListener('blur',()=>{if(active)clearInput()});
 function click(e){
  const b=e.target.closest('button');if(!active||!b||b.disabled)return;
  if(b.dataset.scene)direct(b.dataset.scene);
  else if(b.dataset.op)command(b.dataset.op);
  api.focus();
 }
 root.onclick=tools.onclick=click;
 film.onended=endFilm;
 film.onclick=toggleFilm;
 function playback(){
  if(!active)return;
  if(blocked()){
   clearInput();
   if(!film.paused){pausedByPage=true;film.pause()}
   for(const v of [title,nebula,travel])v.pause();
   for(const a of sounds)a.pause();
  }else{
   for(const v of [title,nebula,travel])startLoop(v);
   if(pausedByPage){pausedByPage=false;startFilm()}
   for(const a of sounds)a.play().catch(()=>sounds.delete(a));
  }
 }
 for(const modal of document.querySelectorAll('dialog'))new MutationObserver(playback).observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',playback);
 function enter(from){
  active=true;tools.hidden=false;last=performance.now();
  flow=runNext;runNext=false;
  choose(name);
  if(from==='settings'&&name==='warning')s.time=1.5;
  frame=requestAnimationFrame(update);
 }
 function leave(){
  active=false;cancelAnimationFrame(frame);tools.hidden=true;clearInput();silence();
  for(const video of [title,nebula,travel,film])releaseVideo(video);
 }
 return {enter,leave,key,pad,analog,cues,device:controls,select:id=>{name=id},
  newGame(){name=calibrated?'loading':'brightness';runNext=true}};
};
