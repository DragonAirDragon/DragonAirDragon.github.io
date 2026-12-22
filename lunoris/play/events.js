window.createEvents=function(root,tools,api){
 const scenes={
  interaction:['Interaction','A031'],speech:['Companion Speech','F019'],echo:['Echo Light','A106'],
  discovery:['Location Discovery','A202'],hints:['Context Hints','F034'],pockets:['Nightmare Pockets','U136']
 };
 const ids=Object.keys(scenes),emotions=['Hope','Joy','Stillness'];
 const lines=[
  [12,'This was not always a nightmarescape. It used to be beautiful.',5.53],
  [13,'Perhaps you can restore beauty to it?',3.52],
  [11,'Careful with your next steps.',2.16],
  [9,'Beware, you’re not alone.',3.09]
 ];
 const $=q=>root.querySelector(q),stage=root.closest('#stage'),hud=document.getElementById('hud');
 const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n)),ease=x=>x*x*(3-2*x);
 const prompt=api.prompt,binding=name=>prompt(api.binding(false,name),api.binding(true,name));
 const button=(op,label,glyph)=>'<button data-op="'+op+'">'+glyph+label+'</button>';
 const option=(op,label)=>'<button data-op="'+op+'">'+label+'</button>';
 const params=new URLSearchParams(location.search),folder='play/events/';
 let id=ids.includes(params.get('scene'))?params.get('scene'):ids[0];
 let world,loading,active=false,ready=false,health,wasDay,last,frame,first=true;
 const held=new Set(),playing=new Set();
 let s,voice,stick=0,sound=true,discovered=false,visited=false,resuming=false;
 const counts=[0,0,0];
 const lessons=[
  ['Move','Move forward'],
  ['Jump','Jump'],
  ['Double jump','Jump','Jump again in the air.'],
  ['Draw weapon','Draw or sheathe'],
  ['Clarity',null,'Keep your Clarity to stay in the dream.'],
  ['Stress',null,'The red pulse tracks Stress in nightmares.'],
  ['Hope',null,'As you endure Stress, Hope blooms.']
 ];
 function lesson(index){
  if(index<0||index>=lessons.length)return show('hints');
  s.lesson=index;s.motion='Idle';s.dest=null;s.night=index>=3;
  root.classList.toggle('ev-night',s.night);
  root.dataset.lesson=String(index);
  health.levels(...(index<3?[96,0,56]:index===4?[48,20,20]:index===5?[67,77,34]:index===6?[86,25,100]:[85,17,14]));
  phase('lesson');controls();
 }
 function lessonKey(v,pad){
  if(s.phase!=='lesson')return false;
  const action=lessons[s.lesson][1];
  if(action&&v===api.binding(pad,action)){
   lesson(s.lesson+1);return true;
  }
  return false;
 }
 root.innerHTML=`
 <div class="ev-sky"></div><canvas aria-hidden="true"></canvas><div class="ev-vignette"></div>
 <div class="ev-title" role="status"></div>
 <div class="ev-speech" role="status"></div>
 <div class="cp-label" hidden><div>${window.LunorisCompanionMarks.status('centric','Watching')}Watching</div><i></i></div>
 <button class="ev-marker" data-op="primary"></button>
 <div class="ev-echo" role="status"></div><div class="ev-combo" role="status"></div>
 <div class="ev-orbs" role="status"></div><div class="ev-context" role="status"></div>
 <div class="keyline"></div><div class="ev-loading" role="status">✧</div>`;
 const status=$('.cp-label'),canvas=$('canvas'),sky=$('.ev-sky'),notice=$('.ev-title'),speech=$('.ev-speech'),mark=$('.ev-marker'),
  echo=$('.ev-echo'),combo=$('.ev-combo'),orbs=$('.ev-orbs'),hint=$('.ev-context'),keys=$('.keyline'),spinner=$('.ev-loading');
 function stop(a){if(a){a.pause();playing.delete(a)}}
 function silence(){for(const a of playing)stop(a);voice=null}
 function play(name,volume=.72,offset=0){
  if(!active||!sound||document.hidden)return;
  const prefs=window.lunorisSettings.values;
  const speech=name.startsWith('cen')||name==='joy-first';
  const level=speech?prefs.VoiceVolume*10**(prefs.VoiceBoost/20):prefs.SFXVolume;
  const a=new Audio(folder+name+'.mp3');
  a.volume=prefs.Muted?0:Math.min(1,volume*prefs.MasterVolume*level/10000);
  a.currentTime=offset;playing.add(a);a.onended=()=>playing.delete(a);
  a.play().catch(()=>playing.delete(a));return a;
 }
 function toolbar(){
  let options='';
  if(id==='echo'){
   options=emotions.map((name,i)=>'<button data-type="'+i+'" aria-pressed="'+(s.emotion===i)+'">'+name+'</button>').join('');
   options+=option('combo1','Combo II')+option('combo2','Combo III');
  }
  if(id==='speech')options=option('repeat','Replay line');
  if(id==='discovery')options=option('first','First visit')+option('again','Return');
  if(id==='interaction'||id==='hints')options=['near','far'].includes(s.phase)?option('range',s.phase==='near'?'Step away':'Approach'):'';
  if(id==='hints')options+=s.phase==='lesson'?option('end-lesson','Canvas'):option('teach','First steps');
  if(id==='pockets')options=s.total<12?option('auto',s.auto?'Stop':'Collect trail'):'';
  tools.innerHTML=ids.map(k=>'<button data-scene="'+k+'" aria-pressed="'+(id===k)+'">'+scenes[k][0]+'</button>').join('')+
   '<div>'+options+option('reset','Restart')+option('sound',sound?'Sound on':'Sound off')+'</div>';
 }
 function phase(value){
  if(s.phase===value)return;
  s.phase=root.dataset.phase=value;s.phaseAt=s.time;controls();
 }
 function controls(){
  if(!active||!s)return;
  const {phase:p}=s;
  const primary=label=>button('primary',label,prompt('Enter',0)),extra=label=>button('extra',label,prompt('R',2));
  const move='<span>'+prompt([api.binding(false,'Move forward'),api.binding(false,'Move back')],'LS')+'Move</span>';
  const switcher=label=>button('right',label,prompt(['ArrowLeft','ArrowRight'],'horizontal'));
  const close=label=>button('back',label,prompt('Esc',1));
  let html='',context='';
  mark.hidden=true;
  if(id==='interaction'){
   if(p==='near'||p==='far'){
    const near=p==='near';
    mark.hidden=false;mark.className='ev-marker'+(near?' near':'');
    const glyph=binding('Interact');
    if(glyph!==mark.dataset.glyph||!mark.querySelector('span')){
     mark.dataset.glyph=glyph;mark.innerHTML='<i></i><span>'+glyph+'Sit</span>';
    }
    mark.setAttribute('aria-label',near?'Sit':'Approach the cat');
    html=move+(near?'':primary('Approach'));
   }else if(p==='seated')html=close('Stand up');
  }
  if(id==='speech')html=extra(s.away?'Find Centric':'Look away')+button('urgent','Warning',binding('Interact'))+primary('Next line');
  if(id==='echo'){
   const full=s.counts[s.emotion]===3;
   if(echoEntry())renderEcho();
   html=switcher(emotions[s.emotion])+extra('New combo')+primary(s.counts.every(n=>n===3)?'Replay':full?'Next emotion':'Collect');
  }
  if(id==='discovery')html=primary(s.first?'Return':'First visit');
  if(id==='hints'){
   if(p==='lesson'){
    const [label,action,text]=lessons[s.lesson];
    const glyph=!s.lesson?prompt(['Move forward','Move left','Move back','Move right'].map(a=>api.binding(false,a)),'LS'):action?binding(action):'';
    html=switcher('Hint')+close('Close');
    context='<button class="ev-teach" data-op="primary"><span>'+label+'</span>'+glyph+'</button>'+
     (text?'<small>'+text+'</small>':'');
   }else if(p==='inspect')html=switcher('Painting')+close('Step back');
   else{
    html=move+(p==='far'?primary('Approach'):'')+button('teach','First steps',prompt('T',10));
    if(p==='near')context='<button data-op="primary">Inspect the canvas'+binding('Interact')+'</button>';
    else if(s.revealed>s.time)context='A painting is nearby';
    else context='<button data-op="pulse">Retro Pulse'+binding('Retro Pulse')+'</button>';
   }
  }
  if(id==='pockets')html=s.total===12?primary('Replay'):move+primary('Collect');
  keys.innerHTML=html;hint.innerHTML=context;hint.hidden=!context;
  toolbar();
 }
 function title(name,sub,delay=0){
  s.titleAt=s.time+delay;
  notice.innerHTML='<div>'+name+'</div>'+(sub?'<small>'+sub+'</small>':'<i></i>');
 }
 function greet(firstVisit){
  visited=true;s.first=firstVisit;title('The World That Answers',firstVisit?'Discovered!':'',.25);controls();
 }
 function speak(i,offset=0){
  stop(voice);
  const [file,text,duration]=lines[i];
  s.line=i;s.spoken=s.time-offset;s.end=s.spoken+duration+.9;
  speech.innerHTML='<b>Centric</b><span>'+text+'</span>';
  if(offset<duration)voice=play('cen'+file,.95,offset);
 }
 function echoEntry(){
  if(!active||id!=='echo'||!s||s.time-s.echoAt>=5||!s.counts[s.emotion])return null;
  return {emotion:emotions[s.emotion],count:s.counts[s.emotion]};
 }
 function renderEcho(){
  const i=s.emotion;
  echo.innerHTML='<span class="ev-light"><span class="pv-echo"><img alt="" src="ColleactableOrb.webp"></span></span>'+
   '<div>Journal has been updated<b>'+emotions[i]+' Echo Light'+(i===2?' '+s.counts[i]+' of 3':'')+'</b>'+
   '<button data-op="journal">'+prompt('J',8)+(api.padMode()?'Hold to read':'Read entry')+'</button></div>';
  echo.style.setProperty('--tone',['#ffdf95','#ff9eb9','#a3f6ff'][i]);
 }
 function unlock(tier){
  s.comboAt=s.time;s.tier=tier;
  combo.innerHTML='<img src="'+folder+'combo'+tier+'.png" alt="Combo '+(tier+1)+'"><span>New combo unlocked</span>';
 }
 function emotion(i){
  stop(voice);
  s.emotion=(i+3)%3;s.collect=-50;s.echoAt=s.spoken=-50;
  controls();
 }
 function collect(){
  if(s.time-s.collect<.36)return;
  if(s.counts[s.emotion]===3){
   if(s.counts.every(n=>n===3)){counts.fill(0);emotion(0);return}
   let next=s.emotion;do{next=(next+1)%3}while(s.counts[next]===3);
   emotion(next);return;
  }
  s.collect=s.echoAt=s.time;s.counts[s.emotion]++;play('echo',.5);
  api.onEcho?.(echoEntry());
  // LunoraEchoOrb.cpp queues EchoLight_Joy_First. FMOD LUN014 uses take 004.
  if(s.emotion===1&&s.counts[1]===1){
   s.spoken=s.time;
   voice=play('joy-first',.95);
   speech.textContent="I’m finally figuring this place out. Feels good.";
  }
  controls();
 }
 function pocket(advance=true){
  if(s.total===12)return;
  if(s.time-s.gainAt>1.6)s.gain=0;
  s.taken[s.total]=s.time;s.gain++;s.gainAt=s.time;
  play('orb'+(s.total%4+1),.6);s.total++;
  orbs.innerHTML='<img src="ColleactableOrb.webp" alt="Lucid Orbs"><b>'+(s.base+s.total)+'</b><span>+'+s.gain+'</span>';
  // Manual movement stays continuous, only the one-tap and autoplay controls move to a target.
  if(advance)s.dest=4.1-s.total*1.55;
  if(s.total===12){s.auto=false;controls()}
 }
 function range(near){
  if(!['near','far'].includes(s.phase))return;
  s.dest=near?1.87:5.22;
 }
 function command(op){
  if(op==='prev'||op==='next')return show(ids[(ids.indexOf(id)+(op==='next'?1:5))%6]);
  if(op==='sound'){
   sound=!sound;if(!sound)silence();else if(id==='speech')speak(s.line);
   toolbar();return;
  }
  if(op==='reset'){
   if(id==='interaction')discovered=false;
   if(id==='discovery')visited=false;
   if(id==='echo')counts.fill(0);
   return show(id);
  }
  if(op==='back'){
   if(s.phase==='lesson')return show('hints');
   if(id==='interaction'&&['sitting','seated'].includes(s.phase)){phase('standing');s.motion='Stand';s.titleAt=-50;return}
   if(s.phase==='inspect'){phase('near');return}
   api.go('hud');return;
  }
  if(!ready)return;
  if(op==='range')return range(s.phase==='far');
  const use=op==='primary'||op==='interact',dir=op==='left'?-1:op==='right'?1:0;
  if(id==='interaction'&&use){
   if(s.phase==='far')range(true);
   else if(s.phase==='near'){s.dest=null;phase('sitting');s.start=s.z;play('cat',.47)}
   else if(s.phase==='seated')command('back');
  }
  if(id==='speech'){
   if(op==='repeat')speak(s.line);
   if(op==='extra'){s.away=!s.away;controls();if(s.time>=s.end-.4)speak(s.line)}
   if(op==='urgent'||op==='interact'){
    if(s.line!==3&&s.end-s.time>1.1)s.interrupted=[s.line,s.time-s.spoken];
    speak(3);
   }
   if(op==='primary'||dir){s.interrupted=null;speak((s.line+(dir||1)+lines.length)%lines.length)}
  }
  if(id==='echo'){
   if(op==='journal'&&echoEntry())return window.openEchoJournal(echoEntry());
   if(use)collect();
   if(dir)emotion(s.emotion+dir);
   if(op==='extra'||op.startsWith('combo'))unlock(op==='combo1'?1:op==='combo2'?2:s.tier===1?2:1);
  }
  if(id==='discovery'&&(use||op==='first'||op==='again'))greet(use?!s.first:op==='first');
  if(id==='hints'){
   if(op==='teach')return lesson(0);
   if(op==='end-lesson')return show('hints');
   if(s.phase==='lesson'){
    if(dir||use)lesson((s.lesson+(dir||1)+lessons.length)%lessons.length);
    return;
   }
   if(s.phase==='inspect'){if(dir||use)s.art=(s.art+(dir||1)+4)%4;return}
   if(op==='pulse'||op==='extra'){s.pulse=s.time;s.hintAt=-50;s.revealed=s.time+2.7;controls()}
   if(use){
    if(s.phase==='far')range(true);
    else{s.dest=null;s.motion='Idle';phase('inspect');play('art',.36)}
   }
  }
  if(id==='pockets'){
   if(op==='auto'){s.auto=!s.auto;toolbar()}
   if(use){if(s.total===12)show(id);else pocket()}
  }
 }
 function show(scene){
  silence();held.clear();stick=0;id=scene;first=true;mark.style.opacity=1;
  const night=id==='pockets'||id==='speech',far=id==='hints';
  s={id,night,time:0,reduce:stage.classList.contains('reduceFlashes')||matchMedia('(prefers-reduced-motion: reduce)').matches,
   phase:'',phaseAt:0,x:-.73,z:far?5.15:id==='pockets'?4.1:1.88,yaw:2.79,motion:'Idle',close:0,away:false,dest:null,
   titleAt:-50,spoken:-50,end:-50,echoAt:-50,comboAt:-50,hintAt:0,collect:-50,emotion:0,counts,tier:0,
   pulse:-50,revealed:-50,art:3,base:24,taken:[],gain:0,gainAt:-50,total:0,auto:false};
  delete root.dataset.lesson;
  root.dataset.scene=id;root.classList.toggle('ev-night',night);root.classList.toggle('ev-reduced',s.reduce);
  health.levels(...(night?[66,42,38]:[96,0,56]),true);
  api.before(scenes[id][1]);
  for(const node of [speech,notice,echo,combo,orbs,hint]){
   node.style.opacity=0;node.textContent='';node.hidden=true;
  }
  status.hidden=true;
  orbs.hidden=id!=='pockets';
  if(!orbs.hidden){orbs.innerHTML='<img src="ColleactableOrb.webp" alt="Lucid Orbs"><b>'+s.base+'</b>';orbs.style.opacity=1}
  phase(far?'far':id==='interaction'?'near':'idle');
  if(id==='discovery')greet(!visited);
  if(id==='speech'&&ready)speak(0);
  toolbar();
 }
 function walk(dt){
  if(!['interaction','hints','pockets'].includes(id)||['inspect','lesson'].includes(s.phase))return;
  const since=s.time-s.phaseAt;
  if(id==='interaction'){
   if(s.phase==='sitting'){
    s.close=ease(clamp(since/.48));s.z=s.start*(1-s.close)+.05*s.close;
    s.x=-.73+.43*s.close;s.motion=since<.41?'Walk':'Sit';s.yaw=2.76+s.close*.24;
    if(since>=1.52){phase('seated');s.motion='Rest'}
    return;
   }
   if(s.phase==='seated'){
    if(!discovered&&since>=2.5){title('The Quiet Ridge','Discovered');discovered=true}
    return;
   }
   if(s.phase==='standing'){
    s.close=1-ease(clamp((since-1.11)/.55));s.z=1.88-1.83*s.close;s.x=-.73+.43*s.close;
    if(since>=1.66){s.motion='Idle';phase('near')}
    return;
   }
  }
  const axis=stick||Number(held.has('in'))-Number(held.has('out')),trail=id==='pockets';
  let delta=0;
  if(axis){delta=-axis*dt*2.85;s.dest=null;if(s.auto){s.auto=false;toolbar()}}
  else if(s.dest!==null){
   delta=clamp(s.dest-s.z,-dt*3.7,dt*3.7);
   if(Math.abs(s.z+delta-s.dest)<.02)s.dest=null;
  }
  const before=s.z;
  s.z=clamp(s.z+delta,trail?-14.6:1.25,trail?5.4:8.5);
  s.motion=Math.abs(s.z-before)>.001?'Walk':'Idle';
  s.yaw=delta>0?5.96:trail?Math.PI:2.99;
  if(trail){
   s.x=-.48+.12*Math.cos(s.z*.94);
   if(s.auto&&s.time-s.gainAt>.6)pocket();
   else if(s.z<=3.12-s.total*1.55)pocket(false);
   return;
  }
  const next=Math.hypot(s.z,1.36)<=2.5?'near':'far';
  if(s.phase!==next){if(next==='far')s.hintAt=-50;phase(next)}
 }
 function display(node,opacity){
  node.hidden=opacity<=0;
  if(!node.hidden)node.style.opacity=clamp(opacity);
 }
 function place(node,x,y){
  node.style.left=x+'%';node.style.top=y+'%';
 }
 function fade(t,enter,hold,exit=enter){
  return Math.min(clamp(t/enter),clamp((enter+hold+exit-t)/exit));
 }
 function pop(node,elapsed,hold){
  const a=fade(elapsed,.45,hold);
  display(node,a);node.style.translate=s.reduce?'none':(1-a)**3*12+'cqw 0';
 }
 function render(dt){
  walk(dt);
  const a=world(s,dt),t=s.time;
  sky.style.bottom=(100-a.horizon-6)+'%';
  sky.style.translate=(s.reduce?0:a.pan*4)+'% 0';
  if(id==='interaction'){
   place(mark,...a.cat);
   mark.style.opacity=clamp((8.5-Math.hypot(s.z,1.36))/3);
  }
  if(id==='discovery'||id==='interaction'){
   const k=id==='discovery'?fade(t-s.titleAt,1,3):fade(t-s.titleAt,.6,3.5,1);
   display(notice,k);notice.style.transform=s.reduce?'none':'translateY('+(k-1)*.86+'cqw)';
  }
  if(id==='speech'){
   if(t>=s.end&&s.interrupted){speak(...s.interrupted);s.interrupted=null}
   const [x,y]=a.speech,off=x>98;
   const edge=100-19*(Number(getComputedStyle(stage).getPropertyValue('--hudScale'))||1);
   place(speech,clamp(x,22,edge),clamp(y,29,68));
   place(status,x,y);status.hidden=off||t<s.end;
   speech.classList.toggle('edge',off);
   display(speech,Math.min((t-s.spoken)/.22,(s.end-t)/.46));
  }
  if(id==='echo'){
   pop(echo,t-s.echoAt,4.1);pop(combo,t-s.comboAt,4);
   display(speech,fade(t-s.spoken,.24,3.75));
  }
  if(s.phase==='lesson')display(hint,1);
  else if(id==='hints'){
   const near=s.phase==='near',scan=s.revealed>t;
   if(s.phase!=='inspect')display(hint,near?clamp((t-s.phaseAt)/.2):scan?fade(t-s.pulse,.22,2.2,.28):fade(t-s.hintAt,.3,2.5));
   if(scan&&!near&&s.phase!=='inspect'){
    if(mark.hidden){mark.className='ev-marker scan';mark.hidden=false;mark.innerHTML='<i></i>';mark.setAttribute('aria-label','Approach the painting')}place(mark,...a.art);
   }else mark.hidden=true;
  }
  if(id==='pockets'&&s.total){
   const elapsed=t-s.gainAt;
   const gain=orbs.querySelector('span');gain.style.opacity=clamp((1.95-elapsed)/.35);
   gain.hidden=elapsed>=1.95;
   orbs.querySelector('b').style.scale=s.reduce?1:1+.16*Math.sin(Math.PI*clamp(elapsed/.25));
  }
 }
 function tick(t){
  if(!active)return;
  frame=requestAnimationFrame(tick);
  if(!ready||document.hidden||document.querySelector('dialog[open]')){last=t;return}
  const dt=first?0:Math.min(.13,(t-last)/1000);
  if(!first&&dt<.015)return;
  first=false;last=t;s.time+=dt;
  render(dt);root.dataset.ready='true';spinner.hidden=true;
 }
 function enter(){
  active=true;wasDay=hud.classList.contains('day');hud.classList.remove('day');hud.hidden=false;hud.inert=true;
  stage.classList.add('in-events');health=api.hud();tools.hidden=false;
  root.dataset.ready='false';
  if(resuming&&s){
   health.levels(...(s.night?[66,42,38]:[96,0,56]),true);
   api.before(scenes[id][1]);if(s.phase==='lesson')lesson(s.lesson);else controls();
   if(id==='speech'&&s.time<s.end)speak(s.line,s.time-s.spoken);
   if(id==='echo'&&s.emotion===1&&s.time-s.spoken<4)voice=play('joy-first',.95,s.time-s.spoken);
  }else show(id);
  resuming=false;
  if(!world){
   spinner.hidden=false;
   loading??=api.loadScript(folder+'world.js?v=1').then(()=>window.createEventWorld(canvas));
   loading.then(renderWorld=>{
    if(world)return;
    world=renderWorld;ready=true;
    if(active&&id==='speech')speak(0);
   }).catch(err=>{
    loading=null;spinner.textContent='Could not load scene';console.error(err);
   });
  }
  last=performance.now();frame=requestAnimationFrame(tick);
 }
 function leave(){
  active=false;cancelAnimationFrame(frame);tools.hidden=true;hud.inert=false;
  stage.classList.remove('in-events');hud.classList.toggle('day',wasDay);health.restore();silence();
 }
 function operation(e){
  const code=window.LunorisKeys.fromCode(e.code);
  if(id==='hints'&&code===api.binding(false,'Retro Pulse'))return 'pulse';
  if(code===api.binding(false,'Interact'))return 'interact';
  if(code===api.binding(false,'Move forward'))return 'in';
  if(code===api.binding(false,'Move back'))return 'out';
  return ({enter:'primary',' ':'primary',r:'extra',escape:'back',pageup:'prev',pagedown:'next',
   arrowleft:'left',arrowright:'right',arrowup:'in',arrowdown:'out'})[e.key.toLowerCase()];
 }
 function key(e){
  if(!e.repeat&&lessonKey(window.LunorisKeys.fromCode(e.code),false))return true;
  if(id==='hints'&&e.code==='KeyT'){if(!e.repeat)lesson(s.phase==='lesson'?-1:0);return true}
  if(e.code==='KeyJ'&&echoEntry()){if(!e.repeat)command('journal');return true}
  const op=operation(e);
  if(op==='in'||op==='out'){held.add(op);return true}
  if(!op&&/^[1-6]$/.test(e.key)){if(!e.repeat)show(ids[+e.key-1]);return true}
  if(!op)return false;
  if(!e.repeat)command(op);return true;
 }
 window.addEventListener('keyup',e=>{if(active)held.delete(operation(e))});
 window.addEventListener('blur',()=>{held.clear();stick=0});
 function pad(i){
  if(lessonKey(i,true))return true;
  if(id==='hints'&&i===10){lesson(s.phase==='lesson'?-1:0);return true}
  const op=id==='hints'&&s.phase!=='lesson'&&i===api.binding(true,'Retro Pulse')?'pulse':i===api.binding(true,'Interact')?'interact':
   ({0:'primary',1:'back',2:'extra',4:'prev',5:'next',14:'left',15:'right'})[i];
  if(!op)return false;command(op);return true;
 }
 function analog(p){
  const axis=p?.axes[1]||0;stick=Math.abs(axis)>.24?-axis:0;
  if(s.phase==='lesson'&&!s.lesson&&Math.hypot(p?.axes[0]||0,axis)>.54)lesson(1);
 }
 tools.onclick=root.onclick=e=>{
  const b=e.target.closest('button');if(!b||!active)return;
  if(b.dataset.scene)show(b.dataset.scene);
  else if(b.dataset.type!==undefined)emotion(+b.dataset.type);
  else if(b.dataset.op)command(b.dataset.op);
  api.focus();
 };
 function syncAudio(){
  if(document.hidden||document.querySelector('dialog[open]')){held.clear();stick=0;for(const a of playing)a.pause()}
  else if(active&&sound)for(const a of playing)a.play().catch(()=>playing.delete(a));
 }
 for(const modal of document.querySelectorAll('dialog'))new MutationObserver(syncAudio).observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',syncAudio);
 return {enter,leave,key,pad,analog,device:controls,echoEntry,resume(){resuming=true}};
};
