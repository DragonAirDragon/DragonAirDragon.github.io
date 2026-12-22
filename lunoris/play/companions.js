// The four demos share one camera and renderer. Game actions belong to their own views.
window.createCompanions=function(tools,api){
 const echo=['hope','joy','stillness','wonder','sadness','serenity'];
 const friends=['freddy','fareeda','kurtam','centric'];
 const stages=['Cocoon','Pre-Hatch','Hatched','Young Adult'];
 const label=id=>id.charAt(0).toUpperCase()+id.slice(1);
 const byId=id=>document.getElementById(id);
 const glyph=api.prompt;
 const binding=(action,group)=>glyph(api.binding(false,action,group),api.binding(true,action,group));
 const keys=window.LunorisKeys,marks=window.LunorisCompanionMarks;
 const art={
  talk:'M7 23C4 21 3 18 3 15 3 8 10 4 17 4S30 8 30 15 24 26 17 26L12 25 6 29ZM10 15h.2M16 15h.2M22 15h.2',
  redo:'M6 12a11 11 0 1 1 0 9M6 4v8h8',
  step:'M12 7l9 9-9 9'
 };
 const sign=k=>k==='pet'?marks.pet:`<svg class="cp-icon" aria-hidden="true" viewBox="0 0 32 32"><path d="${art[k]}"/></svg>`;
 const action=(id,key,text)=>`<button type="button" data-do="${id}">${key} ${text}</button>`;
 const button=(id,text,on=false)=>`<button type="button" data-do="${id}" aria-pressed="${on}">${text}</button>`;
 const again='<button type="button" data-do="reset" title="Replay" aria-label="Replay">'+sign('redo')+'</button>';
 function selector(id,title,items,chosen){
  const options=items.map(x=>{
   const [val,txt]=Array.isArray(x)?x:[x,label(x)];
   return `<option value="${val}" ${val===chosen?'selected':''}>${txt}</option>`;
  }).join('');
  return `<div class="cp-choice"><button data-step="-1" aria-label="Previous ${title}">${sign('step')}</button><select data-select="${id}" aria-label="${title}">${options}</select><button data-step="1" aria-label="Next ${title}">${sign('step')}</button></div>`;
 }
 const wrap=(i,n)=>(i%n+n)%n;
 const param=(name,list,defaultValue)=>{
  const v=new URLSearchParams(location.search).get(name);
  return list.includes(v)?v:defaultValue;
 };
 function remember(key,value){
  if(location.protocol==='file:')return;
  const u=new URL(location.href);
  if(value)u.searchParams.set(key,value);else u.searchParams.delete(key);
  history.replaceState(null,'',u);
 }
 let current,active,scene,serial=0,request,last,previous=0,loop=0;
 const canvas=document.createElement('canvas');
 canvas.className='cp-model';
 const board=document.createElement('div');
 board.className='cp-world';
 board.innerHTML='<div class="cp-sky"></div><div class="cp-haze"></div>';
 board.append(canvas);
 const shared={...api,sign,action,button,again,label,selector,wrap,glyph,binding,raw:api.binding,param,remember,show,clear,board};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const aim={x:.4,y:.32},eye={x:0,y:0};
 let renderState=null;
 function clear(){
  ++serial;renderState=null;scene?.clear();board.hidden=true;
  active.dataset.ready='false';
 }
 async function show(id,level,kind,read,hub='dream'){
  clear();
  const ticket=serial,root=active;
  const world=kind==='field'?'field':level?echo.indexOf(id)<3?id:'elar':hub;
  board.hidden=false;board.dataset.world=world;board.dataset.actor=id;
  board.firstElementChild.style.backgroundImage='url("play/petting/'+(world==='field'?'elar':world)+'.webp")';
  root.dataset.model=id+(level||'');
  root.querySelector('.cp-retry').hidden=true;
  aim.x=.39;aim.y=.32;eye.x=eye.y=0;
  try{
   const [,assets]=await Promise.all([api.petScene(),kind==='feed'||kind==='field'?api.assets():null]);
   if(ticket!==serial)return;
   scene||=window.lunorisPetScene(canvas);
   await scene.show(id,level,world,kind,assets?.character);
   if(ticket!==serial)return;
   renderState=read;
   draw(.016);root.dataset.ready='true';
  }catch(error){
   if(ticket!==serial)return;
   console.error(error);
   const retry=root.querySelector('.cp-retry');retry.hidden=false;
   retry.onclick=()=>show(id,level,kind,read,hub);
  }
 }
 function draw(dt){
  const s=renderState();
  const k=reduced.matches?0:1-Math.exp(-dt*5);
  eye.x+=(aim.x-.5-eye.x)*k;eye.y+=(aim.y-.5-eye.y)*k;
  scene.render(dt,{running:true,x:aim.x,y:aim.y,happy:0,strength:0,lookX:eye.x,lookY:eye.y,...s});
  const anchor=scene.anchor();
  active.style.setProperty('--pin-x',anchor.x+'%');
  active.style.setProperty('--pin-y',Math.max(4,anchor.y)+'%');
 }
 function animate(now,epoch){
  if(epoch!==loop||!current)return;
  const dt=Math.max(0,Math.min((now-last)/1000,.25));last=now;
  if(!byId('original').open&&!byId('guide').open&&!document.hidden){
   current.tick?.(dt);
   if(renderState)draw(dt);
  }
  request=requestAnimationFrame(t=>animate(t,epoch));
 }
 function dispatch(act,value){
  if(!active)return;
  api.focus();current.do(act,value);
 }
 tools.onchange=e=>dispatch(e.target.dataset.select,e.target.value);
 tools.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.step){
   const el=b.parentNode.querySelector('select');
   el.selectedIndex=wrap(el.selectedIndex+Number(b.dataset.step),el.length);
   dispatch(el.dataset.select,el.value);
  }else dispatch(b.dataset.do);
 };
 function section(id,make){
  const root=byId(id);
  root.classList.add('cp');
  root.innerHTML='<div class="cp-shade"></div><div class="cp-ui"></div><button hidden class="cp-retry" type="button">Try again</button>';
  const ui=root.querySelector('.cp-ui');
  const view=make(root,ui,tools,shared);
  const press=(value,pad,release=false)=>view.input(value,pad,release);
  root.addEventListener('pointermove',e=>{
   const box=root.getBoundingClientRect();
   aim.x=(e.clientX-box.left)/box.width;aim.y=(e.clientY-box.top)/box.height;
   view.aim?.(aim.x,aim.y,e);
  });
  root.addEventListener('pointerleave',()=>{aim.x=.4;aim.y=.32});
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-do]');
   if(b&&!b.disabled)dispatch(b.dataset.do);
  });
  root.addEventListener('pointerdown',e=>{
   if(e.target.closest('button,[data-do]'))return;
   if(press(keys.mouseButton(e.button),false))e.preventDefault();
  });
  root.addEventListener('contextmenu',e=>e.preventDefault());
  root.addEventListener('wheel',e=>{
   const k=e.deltaY<0?'Wheel Up':'Wheel Down';
   if(press(k,false)){e.preventDefault();press(k,false,true)}
  },{passive:false});
  let previousKeys=[],side=0;
  return {
   enter(){
    active=root;current=view;tools.hidden=false;tools.innerHTML='';
    byId('compare').classList.add('companions');
    root.prepend(board);board.hidden=true;
    previousKeys=[];side=0;
    view.enter();last=performance.now();
    const epoch=++loop;
    request=requestAnimationFrame(t=>animate(t,epoch));
   },
   leave(){
    loop++;cancelAnimationFrame(request);view.leave?.();clear();current=active=null;
    tools.hidden=true;byId('compare').classList.remove('companions');
   },
   key(e){return e.repeat||press(keys.fromCode(e.code),false)},
   pad(i){return press(i,true)},
   analog(p,t){
    const arrows=p?.axes||[];
    if(!p)view.disconnect?.();
    previousKeys.forEach((v,i)=>{if(v&&!p?.buttons[i]?.pressed)press(i,true,true)});
    previousKeys=p?p.buttons.map(b=>b.pressed):[];
    if(!p)return;
    const [x,y,rx=0,ry=0]=arrows;
    if(view.stick)view.stick(rx,ry,x,y);
    else{
     const direction=Math.max(Math.abs(x),Math.abs(y))<.6?0:Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13);
     if(direction&&direction!==side&&t-previous>130){press(direction,true);previous=t}
     side=direction;
     if(Math.abs(rx)+Math.abs(ry)>.15){aim.x=.5+.46*rx;aim.y=.5+.46*ry}
    }
   },
   device(){view.paint()},
   labels(value){view.labels?.(value)}
  };
 }
 window.addEventListener('keyup',e=>current?.input(keys.fromCode(e.code),false,true));
 window.addEventListener('pointerup',e=>current?.input(keys.mouseButton(e.button),false,true));
 window.addEventListener('blur',()=>current?.blur?.());
 const match=(v,p,a,g)=>v!=null&&v===api.binding(p,a,g);
 const isBack=(v,p)=>v===(p?1:'Escape');
 const isOK=(v,p)=>v===(p?0:'Enter');
 const direction=(v,p)=>p?[12,15,13,14].indexOf(v):['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(v);
 const step=(arr,item,d)=>arr[wrap(arr.indexOf(item)+d,arr.length)];
 const branch='<svg class="cp-branch" viewBox="0 0 210 14" aria-hidden="true"><path d="M0 9Q105 6 174 8Q191 8 207 2Q196 10 174 10Z M169 9Q179 -1 191 1Q182 8 169 9M181 9Q191 9 196 14Q187 14 181 9"/></svg>';
 function focus(root,ui){
  const lines={
   freddy:"Thanks for guarding the apartment, Freddy.",
   fareeda:"I can tell you see something, Fareeda. What is it?",
   kurtam:"Don't look at me like that, Kurtam. I feel bad enough.",
   centric:"Hi, Centric. Dad thought it was fun to call you Eccentric. Or did I just make that up? I think I need more sleep."
  };
  const all=[...friends,...echo];
  let actor='fareeda',near=true,state,was,choice=0,spoken=false,bumperAt=null;
  const isEcho=()=>echo.includes(actor);
  const level=()=>isEcho()?window.LunorisGrowthLimit(actor):0;
  function paint(){
   root.dataset.state=state;
   tools.innerHTML=selector('animal','animal',all,actor)+button('range',near?'In reach':'Out of reach',near)+again;
   const name=label(actor),talk=!isEcho()&&!spoken;
   if(state==='talk'){
    ui.innerHTML=`<div class="cp-line"><b>Lunora</b><span>${lines[actor]}</span></div><div class="keyline">${action('end',glyph('Enter',0),'Continue')}</div>`;
    return;
   }
   const rows=(talk?['Talk','Pet']:['Pet']).map((item,i)=>
    `<button data-do="${item}" aria-pressed="${choice===i}" ${!near?'disabled':''}>${sign(item.toLowerCase())}<span>${item}</span>${binding(item,'Animal Focus')}</button>`).join('');
   ui.innerHTML=state==='open'?
    `<div class="cp-focus"><h2>${name}</h2>${branch}${rows}${!near?'<em>Move closer</em>':''}</div>
    <div class="keyline">${action('end',glyph('Esc',1),'Back')}</div>`:
    `<button class="cp-target" data-do="open">${binding('Focus an animal')}${name}</button>`;
  }
  function load(){
   spoken=false;state='open';choice=0;near=true;was=bumperAt=null;
   api.before(isEcho()?'focus-hope':'F030');
   paint();
   show(actor,level(),'focus',()=>({away:!near,happy:state==='talk'?.6:0,strength:state==='talk'?.3:0}));
  }
  function act(a,v){
   if(a==='animal'||a==='reset'){if(v)actor=v;load();return}
   if(a==='range')near=!near;
   if(a==='end'){
    if(state==='talk'){spoken=true;choice=0;state='open'}else state='closed';
    was=null;
   }
   if(a==='open')state='open';
   if(a==='Talk'&&near&&!isEcho()&&!spoken)state='talk';
   if(a==='Pet'&&near)api.pet(actor,level(),'dream');
   paint();
  }
  function input(v,p,up){
   if(up){
    if(was===v){
     was=null;
     // A tap on the open menu navigates the gallery. Holding LB/L1 focuses the animal.
     if(bumperAt!==null&&performance.now()-bumperAt<250&&state==='open')api.previous();
     else if(state==='open')act('end');
     bumperAt=null;
    }
    return false;
   }
   if(state==='talk'){
    if(isOK(v,p)||isBack(v,p))act('end');else return false;
   }else if(match(v,p,'Focus an animal')){
    bumperAt=p&&v===4&&state==='open'?performance.now():null;
    was=v;act('open');
   }else if(isBack(v,p))act('end');
   else if(state==='open'&&match(v,p,'Talk','Animal Focus'))act('Talk');
   else if(state==='open'&&match(v,p,'Pet','Animal Focus'))act('Pet');
   else if(isOK(v,p))act(state==='closed'?'open':!choice&&!spoken&&!isEcho()?'Talk':'Pet');
   else if(v===(p?3:'R'))act('range');
   else{
    const d=direction(v,p);if(d<0)return false;
    if(d%2)act('animal',step(all,actor,d===1?1:-1));
    else if(!spoken&&!isEcho()){choice=1-choice;paint()}
   }
   return true;
  }
  return {enter:load,paint,do:act,input};
 }
 function feeding(root,ui){
  let actor='stillness',level=3,original=0,state,time=0,held=null,presence=0,after=0,near;
  const limit=()=>window.LunorisGrowthLimit(actor);
  const done=()=>level===limit();
  function rangeInput(pad){
   const activeButton=done()?api.binding(pad,'Pet','Animal Focus'):api.binding(pad,'Interact');
   return pad?(activeButton===2?11:2):(activeButton==='R'?'F':'R');
  }
  const defaultMethod=()=>Number(window.lunorisSettings?.values?.LightFeedingToggle===false);
  const fraction=()=>Math.min(time/5,1);
  const hold=()=>original===1;
  function paint(){
   root.dataset.state=state;
   tools.innerHTML=selector('echo','Echo Creature',echo,actor)+
    selector('growth','growth stage',stages.slice(0,limit()).map((s,i)=>[i+1,s]),level)+
    selector('method','interaction',[['tap','Tap · Unreal'],['hold','Hold · Unity']],hold()?'hold':'tap')+again;
   const feeding=state==='feeding',pet=done();
   const text=feeding?(hold()?'Feeding':'Stop feeding'):pet?'Pet':hold()?'Hold to feed':'Feed light';
   const mark=pet?binding('Pet','Animal Focus'):binding('Interact');
   ui.innerHTML=`<div class="cp-lightburst"></div>
    <button class="cp-target cp-feed" data-do="feed" ${!near?'disabled':''}>
     <span>${text}</span>${pet?'':'<small>Requires fruit</small>'}<i>${mark}<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle pathLength="1" cx="32" cy="32" r="29"/></svg></i>
    </button>
    <div class="keyline">${feeding?action('stop',glyph('Esc',1),'Cancel'):''}
      ${action('range',glyph(rangeInput(false),rangeInput(true)),near?'Step back':'Move closer')}</div>`;
   if(hold()&&!pet&&near){
    const target=ui.querySelector('.cp-feed');
    target.onpointerdown=e=>{
     if(e.button!==0)return;
     e.preventDefault();api.focus();start('pointer');
    };
   }
  }
  function load(grew=false){
   near=true;state=grew?'grown':'idle';time=presence=0;held=null;after=grew?2.45:0;
   api.before(['hope','joy','stillness'].includes(actor)?'feed-'+actor:'feed-hud');
   paint();
   show(actor,level,'feed',()=>({
    progress:state==='feeding'?fraction():-1,
    away:!near,happy:Math.min(1,after*.85),strength:after>0?.6:state==='feeding'?.17+.42*fraction():0
   }));
  }
  function stop(){
   if(state!=='feeding')return;
   time=0;held=null;state='idle';paint();
  }
  function start(value){
   if(state==='feeding'&&!hold()){stop();return}
   if(root.dataset.ready!=='true'||!near||state==='feeding')return;
   if(done()){api.pet(actor,level,'dream');return}
   time=0;after=0;held=hold()?value:null;state='feeding';ui.style.setProperty('--fed',0);paint();
  }
  function act(a,v){
   if(a==='feed'){if(!hold()||done())start('click');return}
   if(a==='range'){stop();near=!near;paint();return}
   if(a==='stop'){stop();return}
   if(a==='echo'){actor=v;level=Math.min(level,limit())}
   if(a==='growth')level=Number(v);
   if(a==='method'){stop();original=+(v==='hold');paint();return}
   if(a==='reset'){level=limit()-1;original=defaultMethod()}
   load();
  }
  function input(v,p,up){
   if(up){
    if(held!==null&&(v===held||(held==='pointer'&&v==='Mouse 1')))stop();
    return false;
   }
   if((!done()&&match(v,p,'Interact'))||(done()&&match(v,p,'Pet','Animal Focus'))||isOK(v,p))start(v);
   else if(v===rangeInput(p))act('range');
   else if(isBack(v,p))stop();
   else if(v===(p?10:'T'))act('method',hold()?'tap':'hold');
   else{
    const d=direction(v,p);if(d<0)return false;
    if(d%2)act('echo',step(echo,actor,d===1?1:-1));
    else act('growth',wrap(level-1+(d===0?1:-1),limit())+1);
   }
   return true;
  }
  function tick(dt){
   if(root.dataset.ready!=='true')return;
   if(after>0){
    after=Math.max(0,after-dt);
    if(!after){state='idle';paint()}
   }
   if(!near||done())return;
   if(state==='feeding'){
    time+=dt;
    ui.style.setProperty('--fed',fraction());
   }else presence+=dt;
   if(time>=5||presence>=60){level++;load(true)}
  }
  window.addEventListener('pointercancel',()=>{if(active===root&&held==='pointer')stop()});
  return {enter(){original=defaultMethod();load()},do:act,input,tick,paint,blur:stop,disconnect(){if(typeof held==='number')stop()}};
 }
 function status(root,ui){
  const actions=marks.statuses;
  const brief={'Found something':3,'Danger':2.5,'Chased off':2.5,'Soothing':8};
  const next={'Found something':'This way',Danger:'Defending','Chased off':'On guard',Soothing:'Following'};
  let actor='fareeda',index=0,distance=6,dialogue=false,timer,elapsed=0,move=0;
  let visible=true;
  const name=()=>actions[actor][index];
  function paint(){
   const str=name(),perk=str==='Soothing',key=actor+'/'+str;
   root.dataset.state=str;
   tools.innerHTML=selector('animal','companion',friends,actor)+
    selector('status','status',actions[actor],str)+
    selector('distance','distance',[[6,'6 m'],[27,'27 m'],[31,'31 m']],distance)+
    button('labels','Labels',visible)+button('dialogue','Dialogue',dialogue)+again;
   if(ui.dataset.statusKey!==key){
    ui.dataset.statusKey=key;
    ui.innerHTML=`<div class="cp-label" role="status"><div>${marks.status(actor,str)}${str}</div>${perk?'<span>Stress −20%</span>':''}<i></i></div>`;
   }
   root.classList.toggle('cp-dialogue',dialogue);
   ui.style.setProperty('--alpha',visible&&!dialogue?Math.min(1,Math.max(0,(30-distance)/5)):0);
   ui.style.setProperty('--small',distance>6?.81:1);
  }
  function change(n){
   index=n;timer=brief[name()]||0;elapsed=0;
   paint();
  }
  function load(){
   distance=6;move=0;dialogue=false;
   api.before('pet-field');
   change(0);
   show(actor,0,'field',()=>({
    move,fly:name()==='Gliding',away:distance>6,
    y:/Found|Grooming|Resting|Scratching/.test(name())?.89:/Danger|Watching|guard|Marked/.test(name())?.02:aim.y,
    happy:elapsed<1.6&&/Soothing|Chased off|Found/.test(name())?.64:0,
    strength:/Soothing|Resting|Grooming|Sitting/.test(name())?.51:0
   }));
  }
  function act(a,v){
   if(a==='animal'){actor=v;load();return}
   if(a==='reset'){visible=true;load();return}
   if(a==='status'){change(actions[actor].indexOf(v));return}
   if(a==='distance')distance=Number(v);
   if(a==='labels')visible=!visible;
   if(a==='dialogue')dialogue=!dialogue;
   paint();
  }
  function input(v,p,up){
   if(up)return false;
   const d=direction(v,p);
   if(d===1||d===3)act('animal',step(friends,actor,d===1?1:-1));
   else if(d===0||d===2)change(wrap(index+(d===0?-1:1),actions[actor].length));
   else if(isOK(v,p))act('reset');
   else if(v===(p?2:'H'))act('labels');
   else if(v===(p?3:'D'))act('dialogue');
   else if(v===(p?7:'R'))act('distance',step([6,27,31],distance,1));
   else return false;
   return true;
  }
  function tick(dt){
   if(root.dataset.ready!=='true')return;
   elapsed+=dt;
   move+=((reduced.matches?0:.45*Math.sin(elapsed*.95))*Number(/Gliding|This way|Following/.test(name()))-move)*(1-Math.exp(-dt*3));
   if(timer>0&&(timer-=dt)<=0)change(actions[actor].indexOf(next[name()]));
  }
  return {enter:load,paint,do:act,input,tick,labels(value){visible=value}};
 }
 return {
  'animal-focus':section('animal-focus',focus),
  'companion-wheel':section('companion-wheel',window.companionWheel),
  feeding:section('feeding',feeding),
  'pet-status':section('pet-status',status)
 };
};
