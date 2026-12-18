// Matcha_Seller_Greeting (Matcha.yarn), L_Matcha.json and Centric's LucidRushHint.
// The chapter after the door is a playable timing study, outside the shop.
window.createMatchi=function(root,tools,api){
 const $=s=>root.querySelector(s),hud=document.getElementById('hud');
 const lines=[
  ["Merchant","I'm a friend of Centric's. He said you looked thirsty.",'two','talk2'],
  ['Lunora',"You're selling? Here? In a place like this?",'lunora','talk4'],
  ['Merchant',"Matchi Matchi. It's good for you. And delicious. I borrowed the recipe from one of your other pets.",'merchant3','talk6'],
  ['Lunora',"And what would that cost me?",'over','talk4'],
  ['Merchant',"Just give me a good review on the Nightmare Realm forums and we'll call it even.",'talkclean','talk6']
 ];
 const hints=['The Matchi Matchi has sharpened your reflexes.','Dodge a strike at the very last moment to unleash a Lucid Rush.','It is a counterattack that grows stronger with every perfect dodge.'];
 const steps=['Approach','Dialogue','Reward','Centric','Return','Lucid Rush'],looks=['Veil','Cinema','Ink'];
 const slugs=['approach','dialogue','reward','centric','return','rush'];
 const params=new URLSearchParams(location.search);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const slow=()=>reduce.matches||root.parentElement.classList.contains('reduceFlashes');
 const inRange=(v,limit)=>Math.max(0,Math.min(limit-1,Math.trunc(v)||0));
 let look=Math.max(0,looks.findIndex(l=>l.toLowerCase()===params.get('look'))),scene,loading;
 let step=0,line=0,mode='idle',auto=false,elapsed=0,raf=0,then=0;
 let level=0,sequence=[],hit=0,windowMs=0,failed='',slowTrial=params.get('pace')==='slow';
 const keys=['Left','Right','Down','Up'];
 const phase=()=>step===5?mode:slugs[step];
 const badge=`<svg viewBox="0 0 62 44" class="mm-bloom" aria-hidden="true"><path d="M31 38C15 26 26 9 31 4c5 5 16 22 0 34M27 39C10 38 6 23 5 16c6 0 21 5 22 23M35 39c17-1 21-16 22-23-6 0-21 5-22 23" fill="currentColor"/><path d="M23 41C12 42 5 39 1 32M39 41c11 1 18-2 22-9" stroke="currentColor" fill="none" stroke-width="2"/></svg>`;
 const scroll=`<svg viewBox="0 0 128 22" aria-hidden="true"><path fill="currentColor" d="M0 11 Q40 8 108 11 Q33 13 0 11M69 10Q85 10 101 2Q96 10 69 10M90 13Q106 13 113 20Q101 20 90 13M110 10Q111 1 126 2Q121 11 110 10"/></svg>`;
 const accent=s=>s.replace(/Matchi Matchi|Lucid Rush|very last moment/g,'<strong>$&</strong>');
 const back=n=>n==='night'?'frames/W001.webp':'play/match/'+n+'.webp';
 const bound=(name,group='Gameplay')=>[api.binding(false,group,name),api.binding(true,group,name)];
 const prompt=(a,b)=>api.prompt(a,b);
 const icon=(name,group)=>prompt(...bound(name,group));
 const button=(action,art,label,cls='')=>`<button type="button" class="${cls}" data-mm="${action}">${art}<span>${label}</span></button>`;
 const next=(title='Next')=>button('next',prompt('Enter',0),title);
 const prev=()=>button('prev',prompt('Esc',1),'Back');
 const place=`<span class="mm-feather"><i></i><img alt="" src="silver-quill.svg"></span>`;
 const quest=goal=>`<div class="mm-objective"><img alt="" src="silver-quill.svg"><div><b>Matchi Matchi</b><span>${goal}</span></div></div>`;
 const split=`<span class="mm-divide">${scroll}<i></i>${scroll}</span>`;
 const assets={};
 function prepare(){
  for(const name of ['front','mid','two','lunora','merchant3','over','talkclean','toastclean','hintclean','lunora2','side','night']){
   if(!assets[name]){assets[name]=new Image();assets[name].src=back(name)}
  }
  if(loading||scene||!window.WebGL2RenderingContext)return;
  loading=api.loadScript('play/match/scene.js?v=5').then(()=>{
   scene=window.makeMatchScene($('.mm-gl'),(n,ok=true)=>{
    root.classList.toggle('has-'+n,ok);
    if(!root.hidden&&mode==='walking'&&n==='walk'&&ok){elapsed=0;then=performance.now()}
   });
   root.classList.add('has-cup');showScene();
  }).catch(()=>{root.classList.add('simple')});
 }
 function showScene(){
  const kind=root.hidden?'off':mode==='walking'&&!slow()?'walk':
   step===2?(look===1?'toast':'cup'):step===3?'bird':'off';
  scene?.show(kind,slow());
 }
 root.innerHTML=`<div class="mm-plate"></div><div class="mm-veil"></div><div class="mm-dust" aria-hidden="true"></div>
  <div class="mm-aura" aria-hidden="true"></div><canvas class="mm-gl" aria-hidden="true" hidden></canvas>
  <div class="mm-ui"></div><div class="mm-actions"></div><div class="mm-live" aria-live="polite"></div>`;
 $('.mm-dust').innerHTML=Array.from({length:44},(_,i)=>`<i style="--x:${i*47%103}%;--t:${7+(i*19%14)}s;--d:-${(i*7.19%19).toFixed(2)}s;--s:${(.14+(i%6)*.057).toFixed(2)}cqw"></i>`).join('');
 tools.innerHTML=`<div class="mm-progress" role="group" aria-label="Matchi Matchi scenes">
  ${steps.map((s,i)=>`<button data-jump="${i}">${s}</button>`).join('')}</div>
  <div class="mm-switch"><div role="group" aria-label="Presentation">
  ${looks.map((s,i)=>`<button data-look="${i}">${s}</button>`).join('')}</div>
  <button data-mm="slow" hidden>Slow motion</button>
  <button data-mm="reset" title="Restart" aria-label="Restart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10a8 8 0 1 1 2 7M4 3v7h7"/></svg></button>
  <button data-mm="auto"></button></div>`;
 function sync(){
  root.dataset.look=looks[look];root.dataset.phase=phase();root.dataset.mode=mode;
  tools.querySelectorAll('[data-jump]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
  tools.querySelectorAll('[data-look]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===look)));
  const play=tools.querySelector('[data-mm=auto]'),pace=tools.querySelector('[data-mm=slow]');
  play.innerHTML=auto?'Ⅱ&ensp;Pause':'▶&ensp;Play';
  play.setAttribute('aria-pressed',String(auto));
  play.hidden=step===5;
  pace.hidden=step!==5;pace.setAttribute('aria-pressed',String(slowTrial));pace.disabled=timed();
  if(root.hidden||location.hash!=='#matchi'||location.protocol==='file:')return;
  const url=new URL(location.href);
  for(const [key,val] of Object.entries({moment:step?slugs[step]:'',look:look?looks[look].toLowerCase():'',line:line?line+1:'',pace:slowTrial?'slow':''})){
   if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
  }
  history.replaceState(null,'',url);
 }
 function hintsBar(){
  let menu='';
  if(step===0)menu=mode==='walking'?button('next',prompt('Enter',0),'Skip'):button('next',prompt(bound('Move forward')[0],'LS'),'Approach');
  if(step===1)menu=button('skip',prompt('R',2),'Skip')+next(line===4?'Finish':'Next');
  if(step===2)menu=button('rotate',prompt(['ArrowLeft','ArrowRight'],'RS'),'Rotate')+next('Take');
  if(step===3)menu=next(line===2?'Continue':'Next');
  if(step===4)menu='';
  if(step===5){
   menu=mode==='ready'?prev()+next('Practice'):mode==='won'?button('again',prompt('R',2),'Retry')+next('Return to HUD'):
     timed()?button('abort',prompt('Esc',9),'Cancel'):next(mode==='lost'?'Try again':'Next strike');
  }
  $('.mm-actions').innerHTML=menu;
 }
 function timed(){return mode==='dodge'||mode==='keys'}
 function rush(){
  const lit=Array.from({length:3},(_,i)=>`<i class="${i<level?'filled':''}"></i>`).join('');
  const meter=`<div class="mm-combo" aria-label="${level} of 3">${lit}</div>`;
  if(mode==='dodge'){
   return `${meter}<button class="mm-dodge" data-mm="dodge"><svg viewBox="0 0 100 100"><circle class="mm-base" cx="50" cy="50" r="44"/><circle class="mm-window" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="19 81" stroke-dashoffset="-75"/><circle class="mm-hand" cx="50" cy="6" r="3.9"/></svg>${icon('Dodge')}<span>Dodge</span></button>`;
  }
  if(mode==='keys'){
   return `${meter}<div class="mm-sequence">${sequence.map((n,i)=>button('hit'+n,icon(keys[n],'Lucid Rush'),'',i<hit?'struck':i===hit?'target':'')).join('')}</div><div class="mm-timer"><i></i></div>`;
  }
  const [title,sub]=({
   ready:['Lucid Rush','Dodge as the light reaches gold, then match the keys.'],
   lost:[failed,'The rhythm broke. Try another dodge.'],
   round:level===3?['Finisher ready','Dodge once more to unleash the ultimate strike.']:['Perfect dodge','Follow the rhythm.'],
   won:['Ultimate strike','Lucid Rush']
  })[mode];
  return `${meter}<div class="mm-trial"><h2>${title}</h2>${split}<p>${sub}</p></div>`;
 }
 function layout(){
  let art='',name='startclean',before='mm-start',live='',sub='';
  const playHud=step===0&&mode==='idle'||step===4;
  hud.hidden=!playHud;
  hud.classList.toggle('mm-hud',playHud);
  if(playHud)api.moveHints();
  hud.classList.toggle('mm-return',step===4);
  if(step===0){
   if(mode==='walking')name='front';
   else art=quest('Say hello at the Matchi Matchi stall.')+`<button class="mm-mark" data-mm="next" aria-label="Approach the stall">${place}</button>`;
  }else if(step===1){
   const [speaker,text,angle,cap]=lines[line];
   before='mm-'+cap;name=angle;live=speaker+'. '+text;
   if(look===2)name=['talkclean','over','two','over','talkclean'][line];
   sub=`<span class="mm-name">${scroll}<b>${speaker}</b>${scroll}</span><span class="mm-words">${accent(text)}</span><i class="mm-next"></i>`;
   art=`<button class="mm-dialogue" data-mm="next" data-speaker="${speaker}">${sub}</button>`;
  }else if(step===2){
   name=look===1?'toastclean':'side';before='mm-toast';live='Matchi Matchi. Reflexes sharpened.';
   art=`<div class="mm-gift"><span class="mm-label">Item received</span><h2>Matchi Matchi</h2>${split}<p>Reflexes sharpened.</p></div>
     <div class="mm-cup" aria-label="Rotate Matchi Matchi" role="img"><i></i><i></i><i></i><span>${badge}</span></div>`;
  }else if(step===3){
   name='toastclean';before=line?'mm-hint3':'mm-hint';live='Centric. '+hints[line];
   art=`<button class="mm-comment" data-mm="next"><b>Centric</b><span>${accent(hints[line])}</span></button>`;
  }else if(step===4){
   name='lunora2';before='mm-toast';
   art=quest('Take the door back to the Nightmare.')+`<button class="mm-exit" data-mm="next">${place}<span>${icon('Interact')} Leave</span></button>`;
  }else{
   before='F025';name='night';art=rush();
  }
  const plate=$('.mm-plate');
  if(plate.dataset.shot!==name){
   plate.dataset.shot=name;
   plate.style.backgroundImage='url("'+back(name)+'")';
   if(!slow())plate.animate?.([{opacity:.48},{opacity:1}],{duration:280,easing:'ease-out'});
  }
  $('.mm-ui').innerHTML=art;
  api.before(before);
  $('.mm-live').textContent=live;
  sync();hintsBar();showScene();
 }
 function begin(n,index=0,action='idle'){
  step=n;line=index;mode=action;elapsed=0;then=performance.now();
  if(step===5)auto=false;
  if(mode==='ready'){level=0;hit=0}
  if(mode==='dodge')windowMs=slowTrial?3800:1950;
  if(mode==='keys'){
   hit=0;sequence=[0,Math.random()<.5?1:2,0].slice(0,level+1);
   windowMs=sequence.length*(slowTrial?2500:1000);
  }
  layout();
 }
 function jump(n,i=0){begin(n,i,n===5?'ready':'idle')}
 function lose(reason){level=0;failed=reason;begin(5,0,'lost')}
 function dodge(){
  const p=elapsed/windowMs;
  if(p<.75)return lose('Too early');
  if(p>.94)return lose('Too late');
  begin(5,0,'keys');
 }
 function input(n){
  if(elapsed>windowMs)return lose('Time’s up');
  if(sequence[hit]!==n)return lose('Missed beat');
  const buttons=root.querySelectorAll('.mm-sequence button');
  buttons[hit++].className='struck';
  if(hit<sequence.length)buttons[hit].className='target';
  else if(level===3){level=0;begin(5,0,'won')}
  else {level++;begin(5,0,'round')}
 }
 function nextStep(){
  if(step===0&&mode!=='walking'&&!slow())return begin(0,0,'walking');
  if(step===1&&line<4||step===3&&line<2)return begin(step,line+1);
  if(step<5)return jump(step+1);
  if(mode==='won')return api.go('hud');
  if(!timed())begin(5,0,'dodge');
 }
 function previous(){
  auto=false;
  if(timed())return jump(5);
  if(line)return jump(step,line-1);
  if(step===0&&mode==='idle')return api.go('hud');
  jump(mode==='walking'?0:step-1);
 }
 document.addEventListener('visibilitychange',()=>{then=performance.now()});
 function update(ms){
  if(root.hidden)return;
  const dt=Math.max(0,ms-then);then=ms;
  if(!document.hidden&&!document.querySelector('dialog[open]')){
   elapsed+=dt;
   if(mode==='walking'&&elapsed>2450)jump(1);
   else if(mode==='dodge'){
    const p=elapsed/windowMs;
    $('.mm-hand').style.transform='rotate('+(p*360)+'deg)';
    $('.mm-dodge').classList.toggle('in-time',p>=.75&&p<=.94);
    if(p>=1)lose('Too late');
   }else if(mode==='keys'){
    $('.mm-timer i').style.transform='scaleX('+Math.max(0,1-elapsed/windowMs)+')';
    if(elapsed>=windowMs)lose('Time’s up');
   }else if(auto&&elapsed>[2900,Math.max(3400,((lines[line]?.[1]||'').length*54)+1200),3500,line?4800:4050,3100][step])nextStep();
  }
  raf=requestAnimationFrame(update);
 }
 let yaw=0;
 function spin(n){yaw+=n*.28;scene?.point(yaw,0)}
 function perform(op){
  if(op==='auto'){auto=!auto;elapsed=0;sync();return}
  if(op==='slow'){slowTrial=!slowTrial;sync();return}
  if(op==='rotate'){spin(1);return}
  if(op==='prev')return previous();
  if(op==='skip')jump(2);
  if(op==='reset'){auto=false;jump(0)}
  if(op==='again'||op==='abort')jump(5);
  if(op==='next')nextStep();
  if(op==='dodge'&&mode==='dodge')dodge();
  if(op.startsWith('hit')&&mode==='keys')input(+op.slice(3));
 }
 function click(e){
  const b=e.target.closest('button');
  if(b){
   if(b.dataset.jump!==undefined){auto=false;jump(+b.dataset.jump)}
   if(b.dataset.look!==undefined){look=+b.dataset.look;layout()}
   if(b.dataset.mm)perform(b.dataset.mm);
   root.parentElement.focus({preventScroll:true});
  }else if(root.contains(e.target)&&!e.target.closest('.mm-cup')&&!timed()&&step!==5)nextStep();
 }
 tools.addEventListener('click',click);root.addEventListener('click',click);
 root.addEventListener('pointermove',e=>{
  if(step!==2&&step!==3)return;
  const rect=root.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  yaw=(x-(look===1 ? .715 : .35))*2;scene?.point(yaw,.5-y);
 });
 function control(value,pad){
  const is=(key,i)=>pad?value===i:value===key;
  const mapped=(name,group)=>value===bound(name,group)[+pad];
  if(is('Escape',9)){previous();return true}
  if(mode==='dodge'){
   if(mapped('Dodge'))dodge();
   return true;
  }
  if(mode==='keys'){
   const n=keys.findIndex(name=>mapped(name,'Lucid Rush'));
   if(n>=0)input(n);
   return true;
  }
  if(pad&&value===1){previous();return true}
  if(is('R',2)&&step===1){jump(2);return true}
  if(is('R',2)&&step===5){jump(5);return true}
  if(step===2&&(is('ArrowLeft',14)||is('ArrowRight',15))){spin(is('ArrowLeft',14)?-1:1);return true}
  if(is('Enter',0)||is('Space',0)||step===0&&(mapped('Move forward')||is('ArrowUp',12))||step===4&&mapped('Interact')){
   nextStep();return true;
  }
  if(is('ArrowRight',15)||is('ArrowLeft',14)){
   auto=false;jump((step+(is('ArrowLeft',14)?5:1))%6);return true;
  }
  if(is('V',3)){look=(look+1)%3;layout();return true}
  return false;
 }
 return {
  enter(){
   tools.hidden=false;document.getElementById('compare').classList.add('matching');
   const p=new URLSearchParams(location.search);
   const n=Math.max(0,slugs.indexOf(p.get('moment')));
   jump(n,inRange(+p.get('line')-1,n===1?5:n===3?3:1));
   prepare();raf=requestAnimationFrame(update);
  },
  leave(){
   auto=false;tools.hidden=true;hud.classList.remove('mm-hud','mm-return');
   document.getElementById('compare').classList.remove('matching');
   cancelAnimationFrame(raf);scene?.show('off',false);
  },
  device(){
   if(root.hidden)return;
   if(timed()||step===4)layout();else {hintsBar();if(!hud.hidden)api.moveHints()}
  },
  key(e){
   if(e.repeat)return true;
   return control(e.code.replace(/^(Key|Digit)/,''),false);
  },
  pad:i=>control(i,true),
  stick(x,y){if(step===2&&Math.abs(x)+Math.abs(y)>.15){yaw+=x*.018;scene?.point(yaw,y)}}
 };
};
