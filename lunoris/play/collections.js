window.createCollections=function(root,tools,api){
 const scenes={vinyl:'Vinyl Station',memory:'Memory Vision',painting:'Painting Quest',photo:'Photo Mode'};
 const ids=['vinyl','photo'],base='play/collections/',titles=['Dream Waltz','Days Gone By'];
 const lines=['Dad? Are you in there?', "Not now, Little Bug. I'm painting.",'How come you never talk about her?', "I'm usually the one asking questions.",'What are you painting?', "It's a secret.", "You're terrible at keeping secrets."];
 const script=["There's nothing scarier than a blank canvas.","Ah! You're a natural!","Don't tell me what it is, Little Bug. I want to guess.","This masterpiece is going in my study. Once the artist adds her signature.",'It’s signed… “Lunora”. I painted this?','I remember this day. Dad played the violin until I fell asleep.'];
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 const camera=()=>({x:0,y:1.26,z:3.26,pitch:-.116,yaw:0,roll:0,fov:41,speed:1});
 const query=new URLSearchParams(location.search).get('scene');
 const s={id:Object.hasOwn(scenes,query)?query:'vinyl',track:0,loaded:-1,volume:.56,deck:false,empty:false,time:0,ratio:0,playing:false,
  line:-1,reveal:false,collected:0,step:-1,door:false,cam:camera(),grid:false,frozen:true,hide:false};
 const music=new Audio(),voice=new Audio();
 music.volume=s.volume;
 const $=sel=>root.querySelector(sel);
 root.innerHTML=`<div class="co-room"></div><canvas></canvas><div class="co-shade"></div>
 <div class="co-ui"></div><div class="co-status" role="status"></div><div class="co-load">✧</div>`;
 const canvas=$('canvas'),ui=$('.co-ui'),load=$('.co-load'),status=$('.co-status');
 const icon=api.prompt,btn=(key,pad,label,op)=>'<button data-op="'+op+'">'+icon(key,pad)+label+'</button>';
 const caption=(speaker,text)=>'<button class="mm-dialogue" data-op="accept" data-speaker="'+speaker+'">'+window.lunorisDialogueLine(speaker,text)+'</button>';
 function cameraKeys(){
  const controls=[
   [['W','A','S','D'],'LS','Move'],
   ['Mouse 1','RS',api.padMode()?'Look':'Drag to look'],
   [['Q','E'],'vertical','Height'],
   [['Z','C'],'horizontal','Tilt'],
   ['Wheel',[6,7],'Zoom']
  ];
  if(!api.padMode())controls.push(['Shift',null,'Fast']);
  return controls.map(([key,pad,label])=>{
   const glyph=api.padMode()&&Array.isArray(pad)?'<span class="lk-sequence">'+pad.map(i=>icon(null,i)).join('')+'</span>':icon(key,pad);
   return '<span>'+glyph+label+'</span>';
  }).join('');
 }
 const held=new Set();
 let world,loading,active=false,ready=false,epoch=0,raf,last,rec,recordStart=0,timer,drag,stick=0,returnTo='pause';
 const is=id=>s.id===id;
 function notice(text){
  status.textContent=text;clearTimeout(timer);timer=setTimeout(()=>status.textContent='',2100);
 }
 function say(file){
  voice.pause();if(!file)return;
  voice.src=base+file+'.mp3';voice.play().catch(e=>{if(e.name!=='AbortError')notice('Voice unavailable')});
 }
 function reset(){
  stopRecording();music.pause();voice.pause();held.clear();drag=null;
  Object.assign(s,{loaded:-1,deck:false,playing:false,empty:false,time:0,ratio:0,line:-1,reveal:false,step:-1,door:false,complete:false,collected:0,cam:camera(),grid:false,hide:false,frozen:true});
  notice('');
 }
 async function start(){
  const token=++epoch;
  ready=false;root.dataset.scene=s.id;root.dataset.ready='false';
  load.hidden=false;load.textContent='✧';render();
  try{
   loading??=api.loadScript(base+'world.js?v=1').then(()=>window.createCollectionWorld(canvas));
   world=await loading;
   if(!active||token!==epoch)return;
   const scene=await world.prepare(s.id);
   if(!active||token!==epoch)return;
   world.use(scene);s.reduce=!!root.closest('.reduceFlashes');world.frame(s,.016);
   ready=true;root.dataset.ready='true';load.hidden=true;
  }catch(err){
   if(token===epoch){load.textContent='3D scene unavailable';console.error(err)}
  }
 }
 function select(id){
  if(!Object.hasOwn(scenes,id))return;
  reset();s.id=id;
  if(active){api.focus();start()}
 }
 function render(){
  if(!active)return;
  api.before(is('vinyl')?'A234':is('memory')?s.line===7?'A112':s.reveal?'A116':'A115':is('painting')?'G00'+(4+Math.min(s.collected,3)):'W008');
  const inWorld=!ids.includes(s.id);
  root.classList.toggle('sample',inWorld);
  root.dataset.phase=inWorld&&(s.line>=0||s.step>=0)?'dialogue':'';
  tools.innerHTML=(inWorld?'<button data-id="vinyl">Collections</button>':ids.map(id=>'<button data-id="'+id+'" aria-pressed="'+is(id)+'">'+scenes[id]+'</button>').join(''))+
   (is('painting')&&s.step<0&&s.collected<4?'<button data-op="door">'+(s.door?'Canvas':'Door')+'</button>':'')+
   (is('vinyl')?'<button data-op="empty">'+(s.empty?'Restore records':'Empty collection')+'</button>':'')+
   '<button data-op="reset">Reset</button>';
  root.classList.toggle('co-hidden',s.hide);
  root.classList.toggle('co-deck',s.deck);
  let html='',keys='';
  const back=btn('Esc',1,'Back','back');
  if(is('vinyl')){
   const i=s.track,loaded=s.loaded>=0;
   html='<div class="co-vinyl"><em>Vinyl collection</em>';
   if(s.empty)html+='<h2>No records yet</h2><p>Find a record to play it here.</p>';
   else{
    html+='<div class="co-sleeves">'+titles.map((title,j)=>'<button class="'+(i===j?'chosen':'')+'" data-op="track'+j+'" aria-label="'+title+'"><img alt="" src="'+base+'cover'+(j+1)+'.webp"></button>').join('')+'</div>'+
     '<div class="co-track"><button data-op="prev" aria-label="Previous">‹</button><div><h2>'+titles[i]+'</h2><p>Lunora</p></div><button data-op="next" aria-label="Next">›</button></div>';
    if(loaded)html+='<div class="co-audio"><button data-op="play" aria-label="Play or pause">'+(s.playing?'Ⅱ':'▶')+'</button><input type="range" min="0" max="1000" value="'+Math.round(s.ratio*1000)+'" aria-label="Track position"><small></small></div>';
   }
   html+='</div>';
   if(loaded)html+='<div class="co-volume"><span>'+(s.playing?'Playing':'On the platter')+' · '+titles[s.loaded]+'</span><label>Volume <input type="range" aria-label="Volume" value="'+Math.round(s.volume*100)+'"><small></small></label></div>';
   if(s.empty)keys=btn('X',2,'Restore records','empty');
   else{
    if(!s.deck)keys+=btn(['ArrowLeft','ArrowRight'],'horizontal','Browse','next');
    else keys+=btn(['ArrowLeft','ArrowRight'],'RS','Seek','forward')+btn(['ArrowDown','ArrowUp'],'vertical','Volume','louder');
    keys+=btn('Enter',0,s.deck?s.playing?'Lift arm':'Lower arm':s.loaded===i?'Remove':'Place record','accept');
    if(loaded)keys+=btn('Tab',3,s.deck?'Records':'Turntable','deck');
   }
  }else if(is('memory')){
   if(s.reveal)html=caption(s.line%2?'Dad':'Young Lunora',lines[s.line]);
   else if(s.line===7)html=caption('Guide',"It won't be easy, but you can do anything, young one. Keep going.");
   keys=(s.reveal?btn('X',2,'Skip','skip'):'')+btn('Enter',0,s.line===7?'Replay':s.reveal?'Next':'Take','accept');
  }else if(is('painting')){
   if(s.step>=0)html=caption(s.step<4?'Dad':'Lunora',script[s.step]);
   if(s.door)html='<div class="co-door">'+s.collected+' / 4</div>';
   if(!s.complete)keys=btn('Enter',0,s.door?'Return':s.step>=0?s.step===5?'Finish':'Next':s.collected===4?'Touch the painting':'Take','accept');
  }else{
   html=(s.grid?'<div class="co-grid"></div>':'')+'<div class="co-photo"><em>Photo mode</em><span>'+(s.frozen?'World frozen':'World live')+'</span></div>'+
    '<div class="co-lens"></div><div class="keyline co-camera">'+cameraKeys()+'</div>';
   if(rec)html+='<div class="co-rec"></div>';
   keys=btn('P',0,'Take photo','shot')+btn('V',2,rec?'Stop':'Record','record')+btn('T',11,s.frozen?'Unfreeze':'Freeze','freeze')+
    btn('G',9,'Grid','grid')+btn('R',10,'Reset','reset')+btn('H',3,'Hide UI','hide');
  }
  if(inWorld){
   ui.innerHTML='<div class="mm-ui">'+html+'</div><div class="mm-actions">'+keys+'</div>';
   return;
  }
  ui.innerHTML=html+'<div class="keyline co-actions">'+keys+back+'</div><div class="co-next">'+
   '<button data-op="previous" title="Page Up · LB" aria-label="Previous scene">'+(api.padMode()?icon('PageUp',4):'‹')+'</button>'+
   '<i>'+ids.map(id=>'<button data-op="scene-'+id+'" class="'+(is(id)?'lit':'')+'" aria-label="'+scenes[id]+'"></button>').join('')+'</i>'+
   '<button data-op="scene" title="Page Down · RB" aria-label="Next scene">'+(api.padMode()?icon('PageDown',5):'›')+'</button></div>';
  telemetry();
 }
 function telemetry(){
  if(is('vinyl')&&s.loaded>=0){
   const el=$('.co-audio input');
   if(!el)return;
   el.value=s.ratio*1000;el.nextElementSibling.textContent=clock(s.time)+' / '+clock(music.duration||0);
   const v=$('.co-volume input');v.value=s.volume*100;v.nextElementSibling.textContent=Math.round(s.volume*100)+'%';
  }
  if(is('photo')){
   const c=s.cam;
   $('.co-lens').textContent='FOV '+Math.round(c.fov)+'°　 Speed ×'+c.speed+'　 Tilt '+Math.round(c.roll*180/Math.PI)+'°';
   if(rec&&$('.co-rec'))$('.co-rec').textContent='●  REC  '+clock((performance.now()-recordStart)/1000);
  }
 }
 function place(){
  music.pause();s.playing=false;s.time=s.ratio=0;
  if(s.loaded===s.track){s.loaded=-1;s.deck=false}
  else{ s.loaded=s.track;music.src=base+'vinyl'+(s.loaded+1)+'.mp3';music.load() }
 }
 function play(){
  if(s.empty)return;
  if(s.loaded<0)place();
  s.track=s.loaded;s.deck=true;
  if(s.playing){music.pause();s.playing=false}
  else{ s.playing=true;music.play().catch(e=>{if(e.name!=='AbortError'){s.playing=false;notice('Audio unavailable');render()}}) }
 }
 music.onended=()=>{s.playing=false;render()};
 function volume(v){music.volume=s.volume=clamp(v,0,1);telemetry()}
 function seek(v){if(s.loaded>=0&&music.duration)music.currentTime=clamp(v,0,music.duration)}
 function nextLine(line){
  s.line=line;s.reveal=line<7;say(line===1?null:line===7?'guide':'line'+line);
 }
 function painting(){
  if(s.step===5){s.step=-1;s.complete=true;say();notice('Painting collected');return}
  if(s.step>=0&&s.step<4){s.collected++;s.step=-1;say();return}
  s.step=s.step===4?5:s.collected;say(s.step<4?'dad'+(s.step+1):'final'+(s.step-3));
 }
 function download(blob,ext){
  if(!blob?.size)return notice('Capture unavailable');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Lunoris-'+Date.now()+'.'+ext;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);if(active&&is('photo'))notice(ext==='png'?'Photo captured':'Recording saved');
 }
 function stopRecording(){
  if(!rec)return;
  if(rec.state!=='inactive')rec.stop();
  rec=null;
 }
 function record(){
  if(rec)return stopRecording();
  if(!window.MediaRecorder||!canvas.captureStream)return notice('Recording unavailable');
  const stream=canvas.captureStream(30),chunks=[];
  try{
   const r=new MediaRecorder(stream,{videoBitsPerSecond:9000000});
   r.ondataavailable=e=>chunks.push(e.data);
   r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());download(new Blob(chunks,{type:r.mimeType}),r.mimeType.includes('mp4')?'mp4':'webm')};
   r.start(1000);rec=r;recordStart=performance.now();
  }catch{stream.getTracks().forEach(t=>t.stop());notice('Recording unavailable')}
 }
 function action(op){
  if(!op)return false;
  if(op.startsWith('scene-')){select(op.slice(6));return true}
  if(op==='scene'||op==='previous'){select(is('vinyl')?'photo':'vinyl');return true}
  if(op==='back'){
   if(s.hide)s.hide=false;
   else if(s.deck)s.deck=false;
   else if(s.door)s.door=false;
   else if(s.reveal)nextLine(7);
   else{api.go(returnTo);return true}
  }else if(op==='reset'){
   if(is('photo'))s.cam=camera();else reset();
  }else if(is('vinyl')){
   if(op==='empty'){const empty=!s.empty;reset();s.empty=empty}
   else if(!s.empty){
    if(op==='play'||op==='arm'||op==='accept'&&s.deck)play();
    else if(op==='accept')place();
    else if(op==='deck'&&s.loaded>=0){s.deck=!s.deck;s.track=s.loaded}
    else if(op==='louder'||op==='softer')volume(s.volume+(op==='louder'?.05:-.05));
    else if(op==='forward'||op==='rewind')seek(music.currentTime+(op==='forward'?5:-5));
    else if(op.startsWith('track')){s.deck=false;const n=+op.slice(-1);if(n===s.track)place();else s.track=n}
    else if(op==='prev'||op==='next'){
     if(s.deck)seek(music.currentTime+(op==='prev'?-5:5));else s.track=1-s.track;
    }
   }
  }else if(is('memory')){
   if(op==='skip')nextLine(7);
   if(op==='accept')nextLine(s.line===7?0:s.line+1);
  }else if(is('painting')){
   if(s.complete&&op==='accept')reset();
   else if(s.door&&op==='accept')s.door=false;
   else if(op==='door'&&s.step<0&&s.collected<4)s.door=!s.door;
   else if(op==='accept')painting();
  }else{
   if(op==='hide')s.hide=!s.hide;
   if(op==='freeze')s.frozen=!s.frozen;
   if(op==='grid')s.grid=!s.grid;
   if(op==='shot'&&ready)canvas.toBlob(b=>download(b,'png'));
   if(op==='record'&&ready)record();
  }
  render();return true;
 }
 function tick(t){
  if(!active)return;
  raf=requestAnimationFrame(tick);
  const dt=Math.min(.1,(t-last)/1000);last=t;
  if(!ready)return;
  if(is('vinyl')&&s.loaded>=0){s.time=music.currentTime;s.ratio=s.time/(music.duration||1)}
  if(is('photo')){
   const axis=(a,b)=>Number(held.has(a))-Number(held.has(b));
   if(held.size)move(dt,axis('d','a'),axis('w','s'),axis('e','q'),axis('arrowright','arrowleft'),axis('arrowdown','arrowup'),axis('c','z'),axis('-','='),held.has('shift')?2:1);
  }
  telemetry();world.frame(s,dt);
 }
 function move(dt,right,forward,up,h,v,roll,zoom,speed=1){
  const c=s.cam;c.speed=speed;const m=dt*1.6*speed;
  c.yaw=clamp(c.yaw-h*dt,-.86,.86);c.pitch=clamp(c.pitch-v*dt,-.72,.52);
  c.x=clamp(c.x+m*(right*Math.cos(c.yaw)-forward*Math.sin(c.yaw)),-2.5,2.5);
  c.y=clamp(c.y+m*up,.17,3.8);c.z=clamp(c.z-m*(forward*Math.cos(c.yaw)+right*Math.sin(c.yaw)),.52,6);
  c.fov=clamp(c.fov+dt*zoom*32,18,80);c.roll=clamp(c.roll+roll*dt,-1.57,1.57);
 }
 function key(e){
  const k=e.key.toLowerCase();
  if(/^[124]$/.test(k)){if(!e.repeat)select(k==='1'?'vinyl':'photo');return true}
  if(is('photo')&&['w','a','s','d','q','e','z','c','shift','arrowleft','arrowright','arrowup','arrowdown','-','='].includes(k)){
   held.add(k);return true;
  }
  const op=({pageup:'previous',pagedown:'scene',escape:'back',enter:is('photo')?'shot':'accept',' ':'accept',r:'reset',
   ...(is('vinyl')?{arrowleft:'prev',arrowright:'next',arrowup:'louder',arrowdown:'softer',tab:'deck',x:'empty',' ':'play'}:{}),
   ...(is('memory')?{x:'skip'}:{}),...(is('painting')?{d:'door'}:{}),...(is('photo')?{p:'shot',v:'record',t:'freeze',g:'grid',h:'hide',o:'back'}:{})})[k];
  if(e.repeat&&!['prev','next','louder','softer'].includes(op))return !!op;
  return action(op);
 }
 window.addEventListener('keyup',e=>{held.delete(e.key.toLowerCase());if(e.key==='Shift')s.cam.speed=1});
 window.addEventListener('blur',()=>{held.clear();drag=null});
 function pad(i){
  if(i===4||i===5)return action(i===4?'previous':'scene');
  if(is('photo')&&i>=6&&i!==8&&i!==9&&i!==10&&i!==11)return true;
  return action(({0:is('photo')?'shot':'accept',1:'back',9:is('photo')?'grid':'back',
   ...(is('vinyl')?{2:s.empty?'empty':'play',3:'deck',6:'softer',7:'louder',12:'louder',13:'softer',14:'prev',15:'next'}:{}),
   ...(is('memory')?{2:'skip'}:{}),...(is('painting')?{3:'door',11:'reset'}:{}),...(is('photo')?{2:'record',3:'hide',10:'reset',11:'freeze'}:{})})[i]);
 }
 let padTime=0;
 function analog(p,t){
  const dt=clamp((t-padTime)/1000,0,.08);padTime=t;
  if(!p){stick=0;return}
  const a=i=>Math.abs(p.axes[i])>.19?p.axes[i]:0,b=i=>p.buttons[i]?.value||0;
  if(is('photo')){
   if(!held.size)move(dt,a(0),-a(1),b(12)-b(13),a(2),a(3),b(15)-b(14),b(6)-b(7));
  }else if(is('vinyl')){
   const n=Math.abs(a(0))>.55?Math.sign(a(0)):0;
   if(n&&n!==stick)action(n===1?'next':'prev');stick=n;
   if(a(2))seek(music.currentTime+a(2)*dt*22);
  }
 }
 tools.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.id)select(b.dataset.id);else action(b.dataset.op);api.focus();
 };
 root.onclick=e=>{const b=e.target.closest('[data-op]');if(b){action(b.dataset.op);api.focus()}};
 root.oninput=e=>{if(e.target.closest('.co-audio'))seek(music.duration*e.target.value/1000);else volume(+e.target.value/100)};
 root.onwheel=e=>{
  if(is('vinyl'))volume(s.volume-.05*Math.sign(e.deltaY));
  else if(is('photo'))move(.1,0,0,0,0,0,0,Math.sign(e.deltaY));
  else return;
  e.preventDefault();
 };
 root.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(!ready)return;
  const r=canvas.getBoundingClientRect();
  const part=is('vinyl')?world.hit(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height):'';
  drag={x:e.clientX,y:e.clientY,moved:0,part,button:e.button};canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
  if(!drag||!e.buttons)return;
  const dx=(e.clientX-drag.x)/canvas.clientWidth,dy=(e.clientY-drag.y)/canvas.clientHeight;
  drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);
  if(is('photo'))move(1,0,0,0,dx*1.7,dy,0,0);
  if(drag.part==='seek'&&music.duration&&s.loaded>=0)seek(music.currentTime+dx*music.duration);
  if(drag.part==='volume')volume(s.volume+dx-dy);
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=()=>{
  if(!drag)return;
  const {moved,part,button}=drag;drag=null;
  if(moved>.008){if(part==='arm')action('play');return}
  if(is('photo'))action(['shot','freeze','record'][button]);
  else if(is('vinyl')){if(part)action('play')}
  else action('accept');
 };
 return {select,key,pad,analog,device:render,
  enter(previous){active=true;returnTo=previous==='hud'?'hud':'pause';tools.hidden=false;start();last=performance.now();raf=requestAnimationFrame(tick)},
  leave(){active=false;++epoch;cancelAnimationFrame(raf);tools.hidden=true;reset();if(!ids.includes(s.id))s.id='vinyl'}
 };
};
