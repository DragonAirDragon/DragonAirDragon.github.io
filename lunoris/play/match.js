// The same timing cue is used by the first-encounter tutorial and repeatable Practice.
window.LunorisDodgePrompt={
 html(glyph){
  return `<button type="button" class="mm-dodge" data-mm="dodge" data-op="dodge">
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="mm-base" cx="50" cy="50" r="43"/>
    <circle class="mm-window" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="19 81" stroke-dashoffset="-75"/>
    <circle class="mm-hand" cx="50" cy="7" r="5"/></svg>${glyph}<span>Dodge</span></button>`;
 },
 within:p=>p>=.75&&p<=.94,
 paint(node,p){
  node.querySelector('.mm-hand').style.transform='rotate('+(p*360)+'deg)';
  node.classList.toggle('in-time',this.within(p));
 }
};
// Separate views share the presentation controls, never a progression state.
window.createShowcases=function(tools,api){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>reduced.matches||document.getElementById('stage').classList.contains('reduceFlashes');
 const looks=['Veil','Cinema','Ink'];
 const params=()=>new URLSearchParams(location.search);
 const prompt=api.prompt;
 const button=(op,art,label,cls='')=>`<button type="button" class="${cls}" data-mm="${op}">${art}<span>${label}</span></button>`;
 const next=title=>button('next',prompt('Enter',0),title);
 const replay=()=>next('Replay');
 const bind=(action,group='Gameplay')=>[api.binding(false,group,action),api.binding(true,group,action)];
 const icon=(action,group)=>prompt(...bind(action,group));
 const inDialog=()=>!!document.querySelector('dialog[open]');
 function updateUrl(values){
  if(location.protocol==='file:')return;
  const url=new URL(location.href);
  for(const [key,value] of Object.entries(values)){
   if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
  }
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 // The two flourishes meet in a curled stem, with a leaf and a fine taper at the tail.
 const flourish=`<svg viewBox="0 0 170 34" fill="currentColor" aria-hidden="true">
  <path d="M1 22C35 24 61 10 92 14C115 17 130 29 144 25C151 23 153 15 147 12C142 10 137 14 140 18C139 15 144 13 145 17C147 23 135 22 137 14C139 6 153 8 154 17C156 32 134 32 118 24C87 9 68 20 34 22Q15 24 1 22Z"/>
  <path d="M53 19C94 20 101 29 119 11C128 2 136 3 141 5C124 2 124 23 104 24C91 25 77 19 53 19Z"/>
  <path d="M105 16C110 9 110 6 121 4C117 6 115 15 105 16M153 24C157 17 160 14 169 14C163 16 162 25 153 24M72 21C79 25 92 29 100 27C91 32 78 28 72 21"/>
 </svg>`;
 window.lunorisDialogueLine=(speaker,text)=>`<span class="mm-name">${flourish}<b>${speaker}</b>${flourish}</span>
    <span class="mm-words">${text}</span><i class="mm-next"></i>`;
 const ornament=`<span class="mm-divide" aria-hidden="true">${flourish}<i></i>${flourish}</span>`;
 const divider='<span class="mm-divide" aria-hidden="true"><i></i></span>';
 function makeFrame(id){
  const root=document.getElementById(id);
  root.classList.add('sample');
  root.innerHTML=`<div class="mm-plate"></div><div class="mm-veil"></div><div class="mm-dust" aria-hidden="true"></div>
   <div class="mm-ui"></div><div class="mm-actions"></div><div class="mm-live" aria-live="polite"></div>`;
  const $=s=>root.querySelector(s);
  $('.mm-dust').innerHTML=Array.from({length:34},(_,i)=>`<i style="--x:${i*47%103}%;--t:${7+(i*19%14)}s;--d:-${(i*7.19%19).toFixed(2)}s;--s:${(.14+(i%6)*.057).toFixed(2)}cqw"></i>`).join('');
  function display(phase,image,before,html,live=''){
   root.dataset.phase=phase;
   const plate=$('.mm-plate');
   if(plate.dataset.shot!==image){
    plate.dataset.shot=image;
    plate.style.backgroundImage='url("'+(image==='night'?'frames/W001.webp':'play/match/'+image+'.webp')+'")';
    if(!still())plate.animate?.([{opacity:.55},{opacity:1}],{duration:260,easing:'ease-out'});
   }
   $('.mm-ui').innerHTML=html;
   $('.mm-live').textContent=live;
   api.before(before);
  }
  let view,look=0;
  const actions=html=>{$('.mm-actions').innerHTML=html};
  const styled=id!=='lucid-rush';
  const reset='<button data-mm="reset" title="Replay" aria-label="Replay from start"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10a8 8 0 1 1 2 7M4 3v7h7"/></svg></button>';
  function controls(extra){
   tools.innerHTML=`<div class="mm-options">${extra}</div><div class="mm-switch">
    ${styled?`<div role="group" aria-label="Presentation">${looks.map((n,i)=>`<button data-look="${i}">${n}</button>`).join('')}</div>`:''}${reset}</div>`;
  }
  function changeLook(i){
   look=(i+3)%3;
   root.dataset.look=looks[look];
   tools.querySelectorAll('[data-look]').forEach((el,j)=>el.setAttribute('aria-pressed',String(look===j)));
   updateUrl({look:look?looks[look].toLowerCase():''});
  }
  function click(e){
   const b=e.target.closest('button');
   if(!b)return;
   if(b.dataset.look!==undefined){changeLook(+b.dataset.look);view.render()}
   else view.trigger(b.dataset.mm);
   root.parentElement.focus({preventScroll:true});
  }
  root.addEventListener('click',click);
  function input(value,pad){
   if(pad&&[4,5,8].includes(value)&&!view.boundDuringTrial?.(value,true))return false;
   if(styled&&(pad?value===3:value==='V')){changeLook(look+1);view.render();return true}
   return view.input(value,pad);
  }
  const methods={
   enter(){
    tools.hidden=false;
    tools.addEventListener('click',click);
    document.getElementById('compare').classList.add('matching');
    view.setup();
    if(styled)changeLook(Math.max(0,looks.findIndex(l=>l.toLowerCase()===params().get('look'))));
    view.render();
   },
   leave(){
    tools.hidden=true;tools.removeEventListener('click',click);
    document.getElementById('compare').classList.remove('matching');
    view.stop?.();
   },
   key(e){return e.repeat||input(window.LunorisKeys.fromCode(e.code),false)},
   pad:i=>input(i,true),
   device:()=>view.hints(),
   stick:(x,y)=>view.stick?.(x,y)
  };
  return {root,$,display,actions,controls,bindView(v){view=v;return methods}};
 }

 function cupPreview(root){
  const canvas=document.createElement('canvas');
  canvas.className='mm-gl';canvas.hidden=true;
  canvas.setAttribute('aria-hidden','true');
  root.insertBefore(canvas,root.querySelector('.mm-ui'));
  let current,loading,on=false,compact=false;
  const sync=()=>current?.show(on&&!root.hidden,compact,still());
  return {
   show(visible,mini=false){
    on=visible;compact=mini;
    if(!on||loading||!window.WebGL2RenderingContext)return sync();
    loading=api.loadScript('play/match/scene.js?v=6').then(()=>{
     current=window.makeMatchScene(canvas);root.classList.add('has-cup');sync();
    }).catch(()=>{loading=null;root.classList.add('simple')});
   },
   point:(yaw,tilt)=>current?.point(yaw,tilt)
  };
 }

 // The five greeting lines come from Matcha_Seller_Greeting. The vendor's VO
 // takes 022, 023 and 027 supply the alternating parting lines.
 function dialogue(){
  const {root,display,actions,controls,bindView}=makeFrame('dialogue');
  const lines=[
   ["Merchant","I'm a friend of Centric's. He said you looked thirsty.",'two','talk2'],
   ['Lunora',"You're selling? Here? In a place like this?",'lunora','talk4'],
   ['Merchant',"Matchi Matchi. It's good for you. And delicious. I borrowed the recipe from one of your other pets.",'merchant3','talk6'],
   ['Lunora',"And what would that cost me?",'over','talk4'],
   ['Merchant',"Just give me a good review on the Nightmare Realm forums and we'll call it even.",'talkclean','talk6']
  ];
  const cup=cupPreview(root);
  const goodbye=['Tell Centric I say hi!','Take care, Lunora. This world is a nightmare without you. Ha!','Tell them the Matchi Matchi man sent you!'];
  let line=0,auto=false,elapsed=0,raf=0,then=0,shop='',farewell=-1,rotation=0;
  const done=()=>line===lines.length;
  function hints(){
   if(shop==='goods')return actions(button('prev',prompt('Esc',1),'Leave')+next('Take'));
   if(shop==='bye')return actions(next('Close'));
   actions(done()?replay():button('skip',prompt('R',2),'Skip')+next(line===4?'View goods':'Next'));
  }
  function stop(){auto=false;cancelAnimationFrame(raf)}
  function showPlay(){
   const b=tools.querySelector('[data-mm=auto]');
   b.textContent=auto?'Ⅱ  Pause':'▶  Play';
   b.setAttribute('aria-pressed',String(auto));
  }
  function render(){
   tools.querySelector('[data-mm=goods]').setAttribute('aria-pressed',String(shop==='goods'));
   tools.querySelector('[data-mm=auto]').disabled=!!shop;
   cup.show(shop==='goods');
   if(shop){
    const goods=shop==='goods',text=goodbye[farewell];
    display(shop,goods?'side':'merchant3','mm-talk6',goods?
     `<div class="mm-cup" aria-hidden="true"><i></i><i></i><i></i><span>✦</span></div>
     <div class="mm-gift"><span class="mm-label">Merchant · First visit</span><h2>Matchi Matchi</h2>${ornament}
     <p>Sharpen your reflexes.<br>Unlock Lucid Rush.</p>
     <strong>First cup on the house</strong></div>`:
     `<button class="mm-dialogue" data-mm="next" data-speaker="Merchant">${window.lunorisDialogueLine('Merchant',text)}</button>`,
     goods?'Matchi Matchi. First cup on the house.':text);
    tools.querySelectorAll('.mm-lines button').forEach(b=>b.setAttribute('aria-pressed','false'));
    showPlay();hints();return;
   }
   const [speaker,text,angle,cap]=lines[Math.min(line,4)];
   const shot=root.dataset.look==='Ink'?['talkclean','over','two','over','talkclean'][Math.min(line,4)]:angle;
   const subtitle=window.lunorisDialogueLine(speaker,text.replace('Matchi Matchi','<strong>Matchi Matchi</strong>'));
   if(done())stop();
   display(done()?'end':'dialogue',shot,'mm-'+cap,done()?'':`<button class="mm-dialogue" data-mm="next" data-speaker="${speaker}">${subtitle}</button>`,done()?'':speaker+'. '+text);
   tools.querySelectorAll('.mm-lines button').forEach((b,i)=>b.setAttribute('aria-pressed',String(line===i)));
   showPlay();hints();updateUrl({line:line&&!done()?line+1:''});
  }
  function go(i){shop='';line=Math.max(0,Math.min(lines.length,i));elapsed=0;then=performance.now();render()}
  function goods(){stop();shop='goods';rotation=0;render()}
  function tick(t){
   if(!auto||root.hidden)return;
   if(!document.hidden&&!inDialog())elapsed+=Math.max(0,t-then);
   then=t;
   if(elapsed>Math.max(3400,lines[line][1].length*54+1200))line===4?goods():go(line+1);
   if(auto)raf=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{then=performance.now()});
  function trigger(op){
   if(op==='goods'||!shop&&line===4&&op==='next')return goods();
   if(shop&&['next','prev','skip'].includes(op)){
    if(shop==='bye')return go(lines.length);
    farewell=(farewell+1+Math.floor(Math.random()*(goodbye.length-1)))%goodbye.length;
    shop='bye';render();return;
   }
   if(op==='auto'){
    if(auto)stop();
    else {
     if(done())go(0);
     auto=true;then=performance.now();raf=requestAnimationFrame(tick);
    }
    showPlay();return;
   }
   stop();
   if(op==='skip')go(lines.length);
   if(op==='next')go(done()?0:line+1);
   if(op==='prev')go(line-1);
   if(op==='reset')go(0);
   if(op.startsWith('line'))go(+op.slice(4));
  }
  return bindView({setup(){
    line=Math.max(0,Math.min(4,Math.trunc(+params().get('line')-1)||0));elapsed=0;shop='';
    controls(`<div class="mm-lines" role="group" aria-label="Dialogue lines">${lines.map(([s],i)=>`<button data-mm="line${i}" aria-label="Line ${i+1}, ${s}">${i+1}</button>`).join('')}</div><button data-mm="goods">Shop</button><button data-mm="auto"></button>`);
   },render,hints,stop(){stop();cup.show(false)},trigger,input(v,pad){
    if(shop==='goods'&&(pad?[14,15]:['ArrowLeft','ArrowRight']).includes(v)){
     rotation+=(v===14||v==='ArrowLeft')?-.26:.26;cup.point(rotation,0);return true;
    }
    if(!pad&&v==='Space'&&shop){trigger('next');return true}
    const op=pad?({0:'next',1:'prev',2:'skip',10:'auto',14:'prev',15:'next'})[v]:
     ({ArrowLeft:'prev',Escape:'prev',ArrowRight:'next',Enter:'next',Space:'auto',R:'skip'})[v];
    if(op&&!(op==='auto'&&shop))trigger(op);return !!op;
   },stick(x,y){if(shop==='goods'&&Math.abs(x)+Math.abs(y)>.15){rotation+=x*.018;cup.point(rotation,y)}}});
 }

 function reward(){
  const {root,$,display,actions,controls,bindView}=makeFrame('item-collect');
  const current=cupPreview(root);
  let yaw=0,taken=false;
  const stamp=`<svg viewBox="0 0 62 44" class="mm-bloom" aria-hidden="true"><path d="M31 38C15 26 26 9 31 4c5 5 16 22 0 34M27 39C10 38 6 23 5 16c6 0 21 5 22 23M35 39c17-1 21-16 22-23-6 0-21 5-22 23" fill="currentColor"/><path d="M23 41C12 42 5 39 1 32M39 41c11 1 18-2 22-9" stroke="currentColor" fill="none" stroke-width="2"/></svg>`;
  function show(){
   current?.show(!root.hidden&&!taken,root.dataset.look==='Cinema',still());
  }
  function hints(){
   actions(taken?replay():button('rotate',prompt(['ArrowLeft','ArrowRight'],'RS'),'Rotate')+next('Take'));
  }
  function render(){
   const gift=`<div class="mm-gift"><span class="mm-label">Item received</span><h2>Matchi Matchi</h2>${ornament}<p>Reflexes sharpened.</p></div>
    <div class="mm-cup" aria-label="Rotate Matchi Matchi" role="img"><i></i><i></i><i></i><span>${stamp}</span></div>`;
   display(taken?'taken':'reward',taken||root.dataset.look==='Cinema'?'toastclean':'side','mm-toast',taken?'':gift,taken?'Item collected':'Matchi Matchi. Reflexes sharpened.');
   hints();show();
  }
  function spin(d,tilt=0){if(!taken){yaw+=d;current?.point(yaw,tilt)}}
  let drag;
  root.addEventListener('pointerdown',e=>{
   if(!e.target.closest('.mm-cup'))return;
   drag={x:e.clientX,y:e.clientY,yaw};root.setPointerCapture?.(e.pointerId);
  });
  root.addEventListener('lostpointercapture',()=>{drag=null});
  root.addEventListener('pointermove',e=>{
   if(taken)return;
   const box=root.getBoundingClientRect();
   if(drag){
    yaw=drag.yaw+(e.clientX-drag.x)/box.width*4;
    current?.point(yaw,(e.clientY-drag.y)/box.height*2);
   }else if(e.pointerType==='mouse'&&e.target.closest('.mm-cup')){
    const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    const compact=root.dataset.look==='Cinema';
    current?.point(yaw+(x-(compact ? .715:.35))*2,(compact ? .24:.48)-y);
   }
  });
  function trigger(op){
   if(op==='rotate'||op==='left')return spin(op==='rotate' ? .28:-.28);
   if(op==='next'||op==='reset'){
    taken=op==='next'&&!taken;yaw=0;
    current?.show(false);render();
   }
  }
  return bindView({setup(){controls('');taken=false;yaw=0},render,hints,trigger,stop(){drag=null;current.show(false)},
   input(v,pad){
    const op=pad?({0:'next',1:'reset',2:'reset',14:'left',15:'rotate'})[v]:
     ({ArrowLeft:'left',ArrowRight:'rotate',Enter:'next',Space:'next',R:'reset',Escape:'reset'})[v];
    if(op)trigger(op);return !!op;
   },stick(x,y){if(Math.abs(x)+Math.abs(y)>.15)spin(x*.018,y)}});
 }

 function rush(){
  const {root,$,display,actions,controls,bindView}=makeFrame('lucid-rush');
  const keys=['Left','Right','Down','Up'];
  let mode='ready',level=0,sequence=[],hit=0,windowMs=0,elapsed=0,then=0,raf=0,failed='',slow=false;
  const timed=()=>mode==='keys'||mode==='dodge';
  function hints(){
   actions(mode==='ready'?next('Practice'):mode==='won'?next('Retry'):
    timed()?button('abort',prompt('Esc',10),'Cancel'):
    button('abort',prompt('Esc',1),'Back')+next(mode==='lost'?'Try again':'Next strike'));
   if(timed())drawChallenge();
  }
  function drawChallenge(){
   if(mode==='dodge')$('.mm-ui').innerHTML=window.LunorisDodgePrompt.html(icon('Dodge'));
   else $('.mm-ui').innerHTML=`<div class="mm-sequence">${sequence.map((n,i)=>button('hit'+n,icon(keys[n],'Lucid Rush'),'',i<hit?'struck':i===hit?'target':'')).join('')}</div><div class="mm-timer"><i></i></div>`;
   paintClock();
  }
  function paintClock(){
   const p=Math.min(1,elapsed/windowMs);
   if(mode==='dodge'){
    window.LunorisDodgePrompt.paint($('.mm-dodge'),p);
   }else if(mode==='keys')$('.mm-timer i').style.transform='scaleX('+(1-p)+')';
  }
  function render(){
   const [title,sub]=({
    ready:['Lucid Rush','Dodge as the light reaches gold, then match the keys.'],
    lost:[failed,'The rhythm broke. Try another dodge.'],
    round:level===3?['Finisher ready','Dodge once more to unleash the ultimate strike.']:['Perfect dodge','Follow the rhythm.'],
    won:['Ultimate strike','Lucid Rush']
   })[mode]||[];
   const notice=timed()?'':`<div class="mm-trial"><h2>${title}</h2>${divider}<p>${sub}</p></div>`;
   display(mode,'night','F025',notice,timed()?'':title+'. '+sub);
   tools.querySelector('[data-mm=unlock]').setAttribute('aria-pressed',String(mode==='ready'));
   tools.querySelector('[data-mm=practice]').setAttribute('aria-pressed',String(mode!=='ready'));
   tools.querySelector('[data-mm=practice]').disabled=timed();
   const pace=tools.querySelector('[data-mm=slow]');
   pace.setAttribute('aria-pressed',String(slow));pace.disabled=timed();
   updateUrl({pace:slow?'slow':''});hints();
  }
  function stop(){cancelAnimationFrame(raf)}
  function begin(action){
   stop();mode=action;elapsed=0;then=performance.now();
   if(mode==='ready'||mode==='lost'||mode==='won')level=0;
   if(mode==='dodge')windowMs=slow?3800:1950;
   if(mode==='keys'){
    hit=0;sequence=[0,Math.random()<.5?1:2,0].slice(0,level+1);
    windowMs=sequence.length*(slow?2500:1000);
   }
   render();if(timed())raf=requestAnimationFrame(tick);
  }
  function lose(reason){failed=reason;begin('lost')}
  function tick(t){
   if(root.hidden||!timed())return;
   if(!document.hidden&&!inDialog())elapsed+=Math.max(0,t-then);
   then=t;
   if(elapsed>=windowMs)return lose(mode==='keys'?'Time’s up':'Too late');
   paintClock();raf=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{then=performance.now()});
  function dodge(){
   const p=elapsed/windowMs;
   if(p<.75)return lose('Too early');
   if(p>.94)return lose('Too late');
   begin('keys');
  }
  function hitKey(n){
   if(n!==sequence[hit])return lose('Missed beat');
   const buttons=root.querySelectorAll('.mm-sequence button');
   buttons[hit++].className='struck';
   if(hit<sequence.length)buttons[hit].className='target';
   else if(level===3)begin('won');
   else {level++;begin('round')}
  }
  function trigger(op){
   if(['abort','reset','unlock'].includes(op))return begin('ready');
   if(op==='slow'&&!timed()){slow=!slow;render();return}
   if(op==='practice'&&!timed()){level=0;return begin('dodge')}
   if(op==='next'&&!timed())return begin('dodge');
   if(op==='dodge'&&mode==='dodge')return dodge();
   if(op.startsWith('hit')&&mode==='keys')hitKey(+op.slice(3));
  }
  function trialKeys(pad){
   if(mode==='dodge')return [bind('Dodge')[+pad]];
   if(mode==='keys')return keys.map(name=>bind(name,'Lucid Rush')[+pad]);
   return [];
  }
  const boundDuringTrial=(value,pad)=>value!=null&&trialKeys(pad).includes(value);
  function playInput(value,pad){
   const index=trialKeys(pad).indexOf(value);
   if(index<0)return;
   if(mode==='dodge')dodge();
   else hitKey(index);
  }
  function mouse(e){
   if(!timed()||e.ctrlKey||e.target.closest('.mm-actions'))return;
   // A click directly on a prompt already triggers its own action.
   if(e.type==='click'&&e.target.closest('button'))return;
   const value=e.type==='wheel'?(e.deltaY<0?'Wheel Up':'Wheel Down'):window.LunorisKeys.mouseButton(e.button);
   if(!boundDuringTrial(value,false))return;
   e.preventDefault();
   playInput(value,false);
  }
  root.addEventListener('click',mouse);
  root.addEventListener('auxclick',mouse);
  root.addEventListener('contextmenu',e=>{if(boundDuringTrial('Mouse 2',false))e.preventDefault()});
  root.addEventListener('wheel',e=>{if(e.deltaY)mouse(e)},{passive:false});
  return bindView({boundDuringTrial,setup(){
    controls('<button data-mm="unlock">Unlock</button><button data-mm="practice">Practice</button><button data-mm="slow" title="S / Y / Triangle">Slow motion</button>');
    mode='ready';level=0;slow=params().get('pace')==='slow';
   },render,hints,trigger,stop,input(v,pad){
    const is=(k,i)=>pad?v===i:v===k;
    if(pad&&v===9)return false;
    if(is('Escape',10)&&!boundDuringTrial(v,pad)){trigger('abort');return true}
    if(timed()){playInput(v,pad);return true}
    if(is('S',3))trigger('slow');
    else if(is('Enter',0)||is('Space',0))trigger('next');
    else if(is('R',2)||pad&&v===1)trigger('reset');
    else return false;
    return true;
   }});
 }
 return {dialogue:dialogue(),'item-collect':reward(),'lucid-rush':rush()};
};
