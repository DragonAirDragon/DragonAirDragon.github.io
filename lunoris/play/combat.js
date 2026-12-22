// Six independently reviewable moments share one combat encounter and the real Moonlight HUD.
window.createCombat=function(root,tools,api){
 const $=sel=>root.querySelector(sel),hud=document.getElementById('hud');
 const stage=root.parentElement;
 const scenes={fight:['Combat HUD','F021'],enemy:['Enemy HUD','A123'],boss:['Boss Fight','F020'],
               wheel:['Weapon Select','F026'],escape:['Escape QTE','A079'],xp:['Experience','F023']};
 const names=['Stillness','Breaker Sword'],ids=['stillness','breaker'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const rim=`<svg viewBox="0 0 100 100" class="cb-ring" aria-hidden="true">
  <circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="1" class="cb-fill"/></svg>`;
 const lock=`<svg class="cb-lock" viewBox="0 0 36 56" aria-label="Locked target" role="img">
   <path d="M18 1l4 5-4 5-4-5zM14 15h8v6h-8zM14 25h8v6l10-4-14 25L4 27l10 4Z"/>
   <path class="cb-tip" d="M18 34l9-3-9 16-9-16z"/></svg>`;
 const meter=label=>`<div role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" class="cb-meter"><i></i><b></b></div>`;
 const bars=Array.from({length:2},(_,i)=>`<div class="cb-mob" hidden>${meter('Stalker '+(i+1))}</div>`).join('');
 root.innerHTML=`<canvas class="cb-world" aria-label="Lunora in the clearing"></canvas><div class="cb-tint"></div>
 <div class="cb-boss" hidden><div>Fractured FearClaw</div>${meter('Fractured FearClaw')}</div>
 ${bars}<div class="cb-marker" hidden>${lock}</div>
 <div class="cb-stun" hidden>${meter('Mimic stun')}<span></span></div>
 <div class="cb-lesson"></div>
 <div class="cb-aim">
  <svg viewBox="-35 -35 70 70" fill="none" stroke="currentColor" aria-hidden="true">
   <circle r="2.7" fill="currentColor" stroke="none"/>
   <path class="cb-prongs" d="M-21 0H-11M11 0H21"/>
   <circle class="cb-load" r="28" pathLength="1"/>
  </svg></div>
 <div class="cb-damage" aria-hidden="true"></div>
 <div class="cb-rhythm" role="group" aria-label="Lucid Rush" hidden><div></div><i></i></div>
 <div class="cb-kit"><button class="cb-equip" data-op="wheel">
  <svg class="cb-pistol" viewBox="0 0 96 60" aria-hidden="true" fill="currentColor">
   <path d="M25 10Q25 6 30 6H49V4H57V14H25ZM33 16H49V19H33ZM18 20H23V39H18ZM16 23V37H9Q2 36 2 30Q2 24 9 23Z"/>
   <path fill-rule="evenodd" d="M26 21H56Q62 12 74 13Q89 14 92 27Q91 30 84 30Q75 30 78 36L88 52Q89 54 86 55L76 58L66 43H52Q45 43 43 35H26Z
    M48 34Q48 40 54 40H64L60 34Z M32 26V29H50V26Z M75 16a8 8 0 1 0 .01 0Z"/>
   <circle cx="75" cy="24" r="5.6"/>
  </svg>
  <svg class="cb-sword" viewBox="0 0 96 60" aria-hidden="true" fill="currentColor">
   <g transform="translate(48 30) rotate(-30)">
    <path d="M-50 0L-45 -3L-41 -2H-20V2H-41L-45 3ZM-27 -12Q-18 -9 -12 -10Q-16 -5 -16 0Q-16 5 -12 10Q-18 9 -27 12Q-16 1 -27 -12Z"/>
    <path fill-rule="evenodd" d="M-13 -6L40 -5L52 0L40 5L-13 6Q-16 0 -13 -6M12 -3a3 3 0 1 0 .01 0Z"/>
   </g>
  </svg>
 </button>
  <div class="cb-ammo"></div>
  <div class="cb-power" role="meter" aria-label="Sword power" aria-valuemin="0" aria-valuemax="100"></div>
 </div>
 <div class="cb-wheel" hidden role="group" aria-label="Choose a weapon">
  <div class="cb-picker">
   ${names.map((n,i)=>`<button class="cb-choice" data-pick="${i}"><canvas class="cb-model" width="520" height="382"></canvas><span>${n}</span><small></small></button>`).join('')}
  </div>
 </div>
 <div class="cb-grab" hidden><button data-op="press">${rim}<i></i></button><span></span></div>
 <div class="cb-outcome" role="status" hidden></div>
 <div class="cb-input keyline"></div>`;
 tools.innerHTML=`<div role="group" aria-label="Combat screens">${Object.entries(scenes).map(([id,[label]])=>'<button data-scene="'+id+'">'+label+'</button>').join('')}</div>
 <div role="group" aria-label="Encounter controls">
  <button data-do="lesson" title="T / L3">First dodge</button><button data-do="stun" title="T / L3">Mimic stun</button>
  <button data-do="hurt">Take a hit</button><button data-do="rush">Lucid Rush</button><button data-do="reset">Restart</button>
 </div>`;
 const mobs=[...root.querySelectorAll('.cb-mob')],choices=[...root.querySelectorAll('.cb-choice')];
 const bar=$('.cb-input');
 const search=new URLSearchParams(location.search);
 let scenario=Object.hasOwn(scenes,search.get('scene'))?search.get('scene'):'fight';
 let s,active=false,hp,rush,arena,pending,frame,stamp=0,holder=null,lastStick=0;
 let snapshot,markerPositions=[],sceneClock=0,resuming=false;
 const marker=$('.cb-marker'),stun=$('.cb-stun'),lesson=$('.cb-lesson'),cue=window.LunorisDodgePrompt;
 const lessonSeconds=2.8;
 const clamp=(n,max=100)=>Math.min(max,Math.max(0,n));
 const quiet=()=>reduced.matches||stage.classList.contains('reduceFlashes');
 const binding=(action,key,button)=>[api.binding(false,action)??key,api.binding(true,action)??button];
 const modes=Object.keys(scenes);
 function makeState(weapon=0){
  return {weapon,pick:weapon,mode:'fight',field:'fight',ammo:8,reserve:884,power:100,reload:0,charging:0,
   target:0,locked:false,aiming:false,delay:0,grace:0,enemyTimer:0,life:81,stress:53,charge:2,lesson:0,stun:0,
   hp:[100,100],fall:[0,0],level:2,progress:72,combo:0,escape:'ready',presses:0,time:0,result:'',rhythm:null};
 }
 function meterValue(node,n){
  node.setAttribute('aria-valuenow',Math.round(n));
  node.style.setProperty('--health',n+'%');
 }
 function meterAt(i){return s.field==='boss'?$('.cb-boss .cb-meter'):mobs[i].querySelector('.cb-meter')}
 function state(){
  Object.assign(root.dataset,{scene:s.mode,weapon:ids[s.weapon],ammo:s.ammo,power:s.power,escape:s.escape,
    locked:s.locked,aim:s.aiming,reload:s.reload>0,field:s.field,health:s.hp[s.target],result:s.result,charge:s.charge});
 }
 function resource(){
  state();
  const blade=s.weapon===1;
  const plate=blade&&s.field==='fight'?'breaker':s.field+(blade&&['enemy','boss'].includes(s.field)?'-blade':'');
  root.style.setProperty('--plate','url(combat/'+plate+'.jpg)');
  $('.cb-equip').setAttribute('aria-label',names[s.weapon]+' · Choose a weapon');
  $('.cb-ammo').hidden=blade;
  $('.cb-power').hidden=!blade;
  $('.cb-power').setAttribute('aria-valuenow',s.power);
  $('.cb-sword').style.setProperty('--fragments',s.power+'%');
  $('.cb-ammo').innerHTML=`<b>${s.ammo}</b><span>/</span>${s.reserve}`;
  choose(s.pick);
 }
 function choose(i){
  s.pick=i;
  choices.forEach((b,j)=>{
   b.setAttribute('aria-pressed',j===i);b.classList.toggle('worn',j===s.weapon);
   const status=j?(s.power===100?'':s.power+'%'):s.ammo+' / '+s.reserve;
   b.querySelector('small').textContent=j===s.weapon?'Equipped':status;
  });
 }
 function inputList(){
  const {mode,weapon:w}=s;
  if(s.lesson)return [['dodge','Dodge',...binding('Dodge','Q',1)],['cancel','Cancel','Esc',10]];
  if(s.rhythm)return [['cancel','Cancel','Esc',1]];
  if(mode==='wheel')return [['left','Stillness','ArrowLeft',14],['right','Breaker Sword','ArrowRight',15],['confirm','Equip','Enter',0],['cancel','Back','Esc',1]];
  if(s.result||mode==='xp'||mode==='escape'&&['success','failed'].includes(s.escape))return [
   ['reset','Replay','R',3],['fight','Combat','Enter',0],
   ...(s.result?[['wheel','Weapons',...binding('Weapon select','H',2)]]:[])];
  if(mode==='escape')return [['press','Break free',...binding('Interact','E',3)],['fight','Back','Esc',1]];
  return [
   ['attack',w?'Strike':'Fire',...binding('Attack','Mouse 1',7)],
   ...(w?[['special',s.power===100?'Power strike':'Charging','R',3]]:[['aim',s.aiming?'Release aim':'Aim','Mouse 2',6],['special',s.reload?'Reloading':'Reload','R',3]]),
   ['lock',s.locked?'Unlock':'Lock on',...binding('Lock on','Mouse 3',11)],
   ['dodge',s.charge===3?'Lucid Rush':'Dodge',...binding('Dodge','Q',1)],
   ['wheel','Weapons',...binding('Weapon select','H',2)]
  ];
 }
 function hints(){
  drawRhythm();
  lesson.innerHTML=s.lesson?cue.html(api.prompt(...binding('Dodge','Q',1))):'';
  const tag=([id,text,key,pad])=>`<button data-op="${id}"${id==='special'&&(s.weapon?s.power<100:s.reload||s.ammo===8||!s.reserve)?' disabled':''}>${api.prompt(key,pad)} ${text}</button>`;
  const prompts=inputList().filter(([id])=>!(s.lesson&&id==='dodge')&&!['left','right','press'].includes(id)
   &&(id!=='special'||s.weapon||s.ammo<8&&s.reserve));
  const selectHint=s.mode==='wheel'?`<button data-op="swap">${api.prompt(['ArrowLeft','ArrowRight'],'RS')} Choose</button>`:'';
  bar.innerHTML=selectHint+prompts.map(tag).join('');
  $('.cb-grab i').innerHTML=api.prompt(...binding('Interact','E',3));
 }
 function refresh(){
  const {mode:m,field,escape,weapon}=s;
  const wheel=m==='wheel',grab=m==='escape',end=!!s.result;
  $('.cb-wheel').hidden=!wheel;$('.cb-grab').hidden=!grab||escape==='success'||escape==='failed';
  $('.cb-boss').hidden=wheel||field!=='boss'||end;
  $('.cb-kit').hidden=wheel||grab||m==='xp'||end;
  $('.cb-aim').hidden=wheel||grab||m==='xp'||end||!!s.rhythm||!!s.lesson||weapon===1&&!s.locked;
  marker.hidden=!s.locked||wheel||grab||m==='xp'||end;
  stun.hidden=!s.stun||wheel||end;
  if(!stun.hidden){
   meterValue(stun.querySelector('.cb-meter'),s.stun);
   stun.querySelector('span').textContent=s.stun===100?'Stunned':'Mimic';
  }
  $('.cb-outcome').hidden=!end&&escape!=='success'&&escape!=='failed';
  $('.cb-outcome').textContent=s.result||(escape==='success'?'Escaped':escape==='failed'?'Caught':'');
  if(grab)$('.cb-grab > span').textContent=api.toggleHold()?'Tap to break free':'Tap or hold to break free';
  hud.hidden=wheel||grab;
  hud.classList.toggle('cb-vs',field==='boss');
  tools.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===m));
  tools.querySelectorAll('[data-do]').forEach(b=>{
   const op=b.dataset.do;
   b.hidden=op==='lesson'&&m!=='fight'||op==='stun'&&m!=='enemy';
   b.disabled=op!=='reset'&&(wheel||grab||end||m==='xp'||!!s.rhythm||!!s.lesson);
   if(op==='stun')b.setAttribute('aria-pressed',String(!!s.stun));
  });
  api.before(m==='fight'&&weapon?'A128':m==='fight'&&!s.aiming?'A129':scenes[m][1]);
  hp.levels(s.life,s.stress,86);
  rush.charge(s.charge);
  for(let i=0;i<2;i++){
   mobs[i].hidden=true;
   mobs[i].classList.toggle('cb-selected',s.locked&&i===s.target);
   if(!i||field!=='boss')meterValue(meterAt(i),s.hp[i]);
  }
  resource();hints();
 }
 function restart(m){
  if(m==='wheel'){openWheel();return}
  const weapon=s.weapon;
  s=makeState(weapon);s.mode=s.field=m;
  if(m==='boss'){s.hp[0]=84;s.stress=72}
  if(m==='enemy'){s.hp=[68,92]}
  if(m==='escape'){s.stress=95;s.escape='ready';$('.cb-grab').classList.remove('danger')}
  dismissReward();api.previewOrb(m==='xp'?1:0);
  if(m==='xp'){s.life=89;s.stress=12;reward(40+orbXP)}
  $('.cb-grab').style.setProperty('--p',0);
  $('.cb-damage').replaceChildren();holder=null;
  arena?.event('reset');
  hp.levels(s.life,s.stress,86,true);
  refresh();
 }
 function openWheel(){
  if(s.mode==='wheel')return choose(s.weapon);
  s.returnTo=s.mode;s.mode='wheel';s.pick=s.weapon;holder=null;
  refresh();
 }
 function closeWheel(commit){
  if(commit&&s.pick!==s.weapon){s.weapon=s.pick;s.reload=0;s.aiming=false}
  s.mode=s.returnTo;s.pick=s.weapon;
  if(commit&&(s.result||['escape','xp'].includes(s.mode)))return restart('fight');
  refresh();
 }
 // One reward line for both views. The sample encounter never writes to the exploration save.
 const xp=document.createElement('div');
 xp.className='cb-xp';xp.hidden=true;
 xp.innerHTML='<div>Level <span></span></div><b></b><i></i>';
 hud.append(xp);
 const orbXP=5;
 let exploration={level:2,progress:72},xpFrame=0,xpStart=0,amount=0;
 function dismissReward(){
  cancelAnimationFrame(xpFrame);xp.hidden=true;amount=0;
 }
 function resetRewards(){
  dismissReward();exploration={level:2,progress:72};
 }
 hud.querySelector('.orb').addEventListener('click',()=>{
  if(!active)reward(orbXP,exploration);
 });
 function reward(n,player=s){
  const now=performance.now();
  const recent=!xp.hidden&&now-xpStart<2500;
  amount=recent?amount+n:n;
  const previous=player.level,from=player.progress;
  player.level+=Math.floor((from+n)/100);
  player.progress=(from+n)%100;
  const up=previous!==player.level;
  const highlight=recent&&xp.classList.contains('cb-up');
  xp.querySelector('b').textContent='+'+amount+' XP';
  xp.hidden=false;
  xpStart=now;
  cancelAnimationFrame(xpFrame);
  function paint(time){
   const elapsed=Math.max(0,time-xpStart);
   if(elapsed>=4000)return dismissReward();
   const crossed=up&&(quiet()||elapsed>=660);
   const a=crossed?0:from,b=up&&!crossed?100:player.progress;
   const t=quiet()?1:Math.min(1,(elapsed-(crossed?660:0))/580);
   xp.style.setProperty('--p',(a+(b-a)*(1-(1-t)**3))/100);
   xp.style.opacity=quiet()?1:Math.min(1,(4000-elapsed)/400);
   xp.querySelector('span').textContent=crossed?player.level:previous;
   xp.classList.toggle('cb-up',crossed||highlight);
   xpFrame=requestAnimationFrame(paint);
  }
  paint(now);
 }
 function place(el,p){
  el.style.left=p[0]+'%';el.style.top=p[1]+'%';
 }
 function flash(el,keyframes,ms){
  if(!quiet())el.animate?.(keyframes,{duration:ms,easing:'ease-out'});
 }
 function damage(n,i,heavy){
  const at=markerPositions[i]?.heart||[50,50],num=document.createElement('span');
  num.className=heavy?'strong':'';num.textContent=n;
  place(num,[at[0]+(s.combo%2?4:-5),at[1]-7]);
  $('.cb-damage').append(num);
  if(num.animate)num.animate(quiet()?[{opacity:1},{opacity:0}]:
    [{opacity:0,transform:'scale(.72)'},{offset:.13,opacity:1,transform:'scale(1.16) translateY(-.35em)'},{offset:.48,opacity:1,transform:'translateY(-1em)'},{opacity:0,transform:'translateY(-2em)'}],{duration:940}).onfinish=()=>num.remove();
  else setTimeout(()=>num.remove(),940);
 }
 function reload(){
  if(!s.weapon&&!s.reload&&s.ammo<8&&s.reserve){s.reload=1.5;state();hints()}
 }
 function target(i){
  if(!s.hp[i])return;
  s.target=i;s.locked=true;
  refresh();
 }
 function hurt(){
  if(s.grace>0||s.result)return;
  s.life=clamp(s.life-14);s.stress=clamp(s.stress+13);s.grace=.6;
  arena?.event('hurt');
  flash($('.cb-tint'),[{boxShadow:'inset 0 0 10cqw #f134547c'},{boxShadow:'inset 0 0 2cqw #f1345400'}],490);
  if(!s.life)s.result='Clarity lost';
  refresh();
 }
 function strike(special=false,rushing=false){
  if((s.delay>0||s.reload>0)&&!rushing||s.result)return;
  if(!s.weapon&&!s.ammo&&!rushing)return reload();
  if(special&&s.power<100)return;
  const idx=s.target,heavy=special||rushing||s.combo%4===3;
  const n=rushing?126:special?78:s.weapon?(heavy?48:30):(heavy?32:18);
  if(!rushing){
   if(s.weapon===0)s.ammo--;
   if(special){s.power=0;s.charging=0}
  }
  s.delay=rushing?.7:s.weapon?.48:.17;
  s.combo++;
  const boss=s.field==='boss';
  s.hp[idx]=clamp(s.hp[idx]-n/(boss?4:s.field==='fight'?2:1));
  arena?.event('hit',idx,heavy);
  damage(n,idx,heavy);
  flash($('.cb-prongs'),[{transform:'scale(1.59)'},{transform:'scale(1)'}],240);
  if(!s.hp[idx]){
   s.fall[idx]=1;
   reward(boss?80:35);
   if(s.field==='enemy'&&s.hp[1-idx])s.target=1-idx;
   else s.result=boss?'FearClaw defeated':'Encounter complete';
  }
  if(!s.result&&s.combo%3===0)s.enemyTimer=.78;
  refresh();
  if(!s.ammo&&!s.result)reload();
 }
 function escape(){
  if(s.escape==='failed'||s.escape==='success')return;
  if(!s.presses){s.escape='active';s.time=5}
  s.presses++;
  $('.cb-grab').style.setProperty('--p',s.presses/6);
  flash($('.cb-grab button'),[{scale:1.13},{scale:1}],160);
  if(s.presses>=6){s.escape='success';s.time=0;refresh()}
  state();
 }
 // As in the original, answer one, two or three keys within one second per key.
 const directions=['Left','Right','Down','Up'];
 const rushKey=(n,pad)=>api.binding(pad,directions[n],'Lucid Rush');
 function drawRhythm(){
  const prompt=$('.cb-rhythm'),r=s.rhythm;
  prompt.hidden=!r;
  if(!r)return;
  prompt.querySelector('div').innerHTML=r.pattern.map((n,i)=>
   '<button data-beat="'+n+'" class="'+(i===r.index?'current':i<r.index?'done':'')+'">'+
    api.prompt(rushKey(n,false),rushKey(n,true))+'</button>').join('');
  prompt.style.setProperty('--remaining',r.left/r.pattern.length);
 }
 function finishRush(success){
  const finisher=success&&s.charge===3;
  s.rhythm=null;
  if(success!==null)s.charge=success&&!finisher?s.charge+1:0;
  if(finisher){
   strike(false,true);
   rush.charge(0,true);
  }else refresh();
 }
 function beat(n){
  const r=s.rhythm;
  if(!r)return;
  if(r.pattern[r.index]!==n)return finishRush(false);
  if(++r.index===r.pattern.length)return finishRush(true);
  drawRhythm();
 }
 function rhythmInput(key,pad){
  const n=directions.findIndex((_,i)=>rushKey(i,pad)===key);
  if(n>=0)beat(n);
  else if(key===(pad?1:'Esc')||key===9)finishRush(null);
  return true;
 }
 function command(id){
  if(!active)return;
  if(id==='reset')return restart(s.mode);
  if(s.lesson){
   if(!['cancel','dodge'].includes(id))return;
   const passed=id==='dodge'&&cue.within(1-s.lesson/lessonSeconds);
   s.lesson=0;
   if(passed)return command('rush');
   if(id==='dodge')arena?.event('dodge');
   return refresh();
  }
  if(s.rhythm){if(id==='cancel')finishRush(null);return}
  if(id==='fight')return restart('fight');
  if(s.mode==='wheel'){
   if(id==='swap')return choose(1-s.pick);
   if(id==='left'||id==='right')choose(+(id==='right'));
   if(id==='cancel'||id==='confirm'||id==='wheel')closeWheel(id!=='cancel');
   return;
  }
  if(s.mode==='escape'&&id==='press')return escape();
  if(id==='wheel')return openWheel();
  if(s.result||s.mode==='escape'||s.mode==='xp')return;
  if(id==='draw'){openWheel();choose(1-s.weapon);return closeWheel(true)}
  if(id==='lesson'&&s.mode==='fight'){
   s.lesson=lessonSeconds;s.enemyTimer=0;s.charge=0;s.aiming=false;
   return refresh();
  }
  // Preview only: swap the bar above the selected target without simulating enemy AI.
  if(id==='stun'&&s.mode==='enemy'){
   s.stun=s.stun===0?62:s.stun===62?100:0;
   return refresh();
  }
  if(id==='hurt')return hurt();
  if(id==='attack')return strike();
  if(id==='special')return s.weapon?strike(true):reload();
  if(id==='lock'){s.locked=!s.locked;refresh()}
  if(id==='aim'&&!s.weapon){s.aiming=!s.aiming;refresh()}
  if(id==='dodge'||id==='rush'){
   s.grace=.82;arena?.event('dodge');
   if(id==='rush'||s.charge===3||s.enemyTimer>0&&s.enemyTimer<.48){
    const pattern=[0,s.combo%2?2:1,0].slice(0,s.charge+1);
    s.rhythm={index:0,pattern,left:pattern.length};
    s.enemyTimer=0;refresh();
   }
  }
 }
 function trigger(id,source){
  command(id);
  if(!api.toggleHold()&&['wheel','press','aim'].includes(id)){
   holder={id,source,t:0,step:0};
  }
 }
 function release(source){
  if(!holder||holder.source!==source)return;
  if(holder.id==='wheel'&&holder.t>.27&&s.mode==='wheel'&&s.pick!==s.weapon)closeWheel(true);
  if(holder.id==='aim'&&holder.t>.23&&s.aiming){s.aiming=false;refresh()}
  holder=null;
 }
 function tick(dt){
  if(holder){
   holder.t+=dt;
   if(holder.id==='press'&&s.escape==='active'&&holder.t>.32+holder.step*.22){holder.step++;escape()}
  }
  if(s.mode==='wheel')return;
  if(s.lesson){
   if(!root.dataset.ready)return;
   s.lesson=Math.max(0,s.lesson-dt);
   if(!s.lesson)refresh();
   else cue.paint(lesson.firstElementChild,1-s.lesson/lessonSeconds);
   return;
  }
  if(s.rhythm){
   s.rhythm.left-=dt;
   root.classList.remove('cb-danger');
   if(s.rhythm.left<=0)finishRush(false);
   else $('.cb-rhythm').style.setProperty('--remaining',s.rhythm.left/s.rhythm.pattern.length);
   return;
  }
  for(const key of ['delay','grace'])s[key]=Math.max(0,s[key]-dt);
  for(let i=0;i<2;i++)s.fall[i]=Math.max(0,s.fall[i]-dt*1.72);
  if(s.enemyTimer>0&&(s.enemyTimer-=dt)<=0)hurt();
  root.classList.toggle('cb-danger',s.enemyTimer>0&&s.enemyTimer<.48&&!s.result);
  if(s.power<100&&(s.charging+=dt)>=1.5){
   s.charging-=1.5;s.power=Math.min(100,s.power+15);resource();hints();
  }
  if(s.reload>0){
   s.reload=Math.max(0,s.reload-dt);
   $('.cb-load').style.strokeDashoffset=s.reload/1.5;
   if(!s.reload){
    const n=Math.min(8-s.ammo,s.reserve);s.ammo+=n;s.reserve-=n;
    resource();hints();
   }
  }

  if(s.time>0){
   s.time=Math.max(0,s.time-dt);
   $('.cb-grab').classList.toggle('danger',s.time<1.6);
   if(!s.time){s.escape='failed';refresh()}
  }
 }
 function loop(now){
  if(!active)return;
  frame=requestAnimationFrame(loop);
  const dt=Math.max(0,Math.min(.18,(now-stamp)/1000));
  stamp=now;
  if(document.hidden||document.querySelector('dialog[open]'))return;
  tick(dt);
  if(s.mode!=='wheel')sceneClock+=dt;
  const marks=arena?.draw(s,s.mode==='wheel'?0:dt,sceneClock,quiet())||
   (s.field==='boss'?[{head:[52,22],heart:[52,48]}]:[{head:[51,33],heart:[51,56]},{head:[74,39],heart:[74,54]}]);
  markerPositions=marks;
  if(s.mode==='wheel')return;
  const head=marks[s.target]?.head;
  if(head){
   const boss=s.field==='boss';
   if(!stun.hidden)place(stun,head);
   if(!marker.hidden)place(marker,[head[0],Math.max(boss?30:10,head[1]-(boss?.3:2.1))]);
  }
  for(let i=0;i<2;i++){
   const el=mobs[i],mark=marks[i];
   el.hidden=!mark||!s.hp[i]||s.field==='boss'||s.mode==='escape'||s.mode==='xp'||i===1&&s.field!=='enemy'||!!s.stun&&s.target===i;
   if(!el.hidden)place(el,mark.head);
  }
  if(!$('.cb-aim').hidden)place($('.cb-aim'),marks[s.target]?.heart||[50,50]);
 }
 function select(id){
  if(s.rhythm)finishRush(null);
  scenario=id;
  if(id==='wheel')openWheel();
  else restart(id);
  api.focus();
 }
 function advance(direction){
  select(modes[(modes.indexOf(s.mode)+modes.length+direction)%modes.length]);
 }
 function findOp(key,pad){
  const op=inputList().find(row=>row[pad?3:2]===key)?.[0];
  if(op)return op;
  if(key!=null&&key===api.binding(pad,'Draw or sheathe'))return 'draw';
  if(s.mode==='fight'&&key===(pad?10:'T'))return 'lesson';
  if(s.mode==='enemy'&&key===(pad?10:'T'))return 'stun';
 }
 function key(e){
  if(s.rhythm){
   if(!e.repeat)rhythmInput(e.key==='Escape'?'Esc':window.LunorisKeys.fromCode(e.code),false);
   return true;
  }
  if(e.code==='Escape'){
   if(s.lesson)command('cancel');
   else if(s.mode==='wheel')closeWheel(false);
   else if(s.mode!=='fight'||s.result)restart('fight');
   else return false;
   e.stopImmediatePropagation();return true;
  }
  if(e.code==='PageDown'||e.code==='PageUp'){
   if(!e.repeat)advance(e.code==='PageDown'?1:-1);return true;
  }
  const key=window.LunorisKeys.fromCode(e.code);
  if(s.mode==='enemy'&&!s.result&&['ArrowLeft','ArrowRight'].includes(key)){
   target(+(key==='ArrowRight'));return true;
  }
  const op=findOp(key,false);
  if(op&&!e.repeat)trigger(op,e.code);
  return !!op;
 }
 function pad(i){
  if(i===8||i===9)return false;
  if(s.rhythm)return rhythmInput(i,true);
  if(i===13){advance(1);return true}
  const op=findOp(i,true);
  if(op){trigger(op,'pad'+i);return true}
  if(s.mode==='wheel'&&i===2){closeWheel(true);return true}
  return false;
 }
 function analog(p){
  if(!active||s.rhythm)return;
  if(!p){lastStick=0;if(holder?.source.startsWith('pad'))holder=null;return}
  if(holder?.source.startsWith('pad')&&!p.buttons[+holder.source.slice(3)]?.pressed)release(holder.source);
  const axis=[p.axes[2],s.mode==='wheel'?p.axes[0]:0].find(v=>Math.abs(v)>.56)||0;
  if(axis&&Math.sign(axis)!==lastStick){
   if(s.mode==='wheel')choose(+(axis>0));
   else if(s.mode==='enemy'&&s.locked&&!s.result)target(+(axis>0));
  }
  lastStick=Math.sign(axis);
 }
 tools.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.scene)select(b.dataset.scene);
  else {command(b.dataset.do);api.focus()}
 };
 choices.forEach((b,i)=>{
  b.onpointerenter=()=>choose(i);
  b.onclick=()=>{choose(i);closeWheel(true);api.focus()};
 });
 root.oncontextmenu=e=>e.preventDefault();
 root.onclick=e=>{
  const prompt=e.target.closest('[data-beat]');
  if(prompt)return beat(+prompt.dataset.beat);
  const b=e.target.closest('[data-op]');
  if(b&&(b.dataset.op!=='press'||e.detail===0)){command(b.dataset.op);api.focus()}
 };
 root.onpointermove=e=>{
  if(s.mode==='wheel'&&holder?.id==='wheel'&&e.pointerType==='mouse'){
   const rect=root.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width-.5;
   if(Math.abs(x)>.05)choose(+(x>0));
  }
 };
 root.onpointerdown=e=>{
  if(s.rhythm&&!e.target.closest('button'))return void rhythmInput(window.LunorisKeys.mouseButton(e.button),false);
  if(e.target.closest('[data-op="press"]')){
   e.preventDefault();trigger('press','pointer');return;
  }
  if(e.target.closest('button')||s.mode==='wheel')return;
  if(e.button===0&&s.field==='enemy'){
   const box=root.getBoundingClientRect();
   const x=(e.clientX-box.left)*100/box.width;
   const hit=markerPositions.findIndex((v,i)=>s.hp[i]&&v&&Math.abs(v.heart[0]-x)<7);
   if(hit>=0)s.target=hit;
  }
  const op=findOp(window.LunorisKeys.mouseButton(e.button),false);
  if(op){e.preventDefault();trigger(op,'pointer');api.focus()}
 };
 const up=e=>release(e.code||'pointer');
 const blur=()=>{holder=null;lastStick=0};
 function enter(){
  active=true;tools.hidden=false;hud.hidden=false;lastStick=0;
  stage.classList.add('in-combat');
  hud.inert=true;snapshot=hud.classList.contains('day');hud.classList.remove('day');
  hp=api.hud();rush=api.rush();
  if(resuming&&s)refresh();
  else{
   s=makeState(search.get('weapon')==='breaker'?1:0);
   restart(scenario==='wheel'?'fight':scenario);
   if(scenario==='wheel')openWheel();
  }
  resuming=false;
  window.addEventListener('keyup',up);window.addEventListener('pointerup',up);
  window.addEventListener('pointercancel',blur);window.addEventListener('blur',blur);
  if(!window.WebGL2RenderingContext)root.dataset.ready='fallback';
  else pending??=api.loadScript('play/combat/arena.js?v=1').then(()=>window.makeCombatScene(root)).then(a=>{
   arena=a;root.dataset.ready='true';
  }).catch(err=>{root.dataset.ready='fallback';console.warn('Combat still preview',err)});
  stamp=performance.now();frame=requestAnimationFrame(loop);
 }
 function leave(){
  active=false;tools.hidden=true;holder=null;cancelAnimationFrame(frame);
  window.removeEventListener('keyup',up);window.removeEventListener('pointerup',up);
  window.removeEventListener('pointercancel',blur);window.removeEventListener('blur',blur);
  stage.classList.remove('in-combat');
  dismissReward();api.previewOrb(0);
  hud.classList.remove('cb-vs');hud.inert=false;
  hud.classList.toggle('day',snapshot);hp.restore();rush.restore();
 }
 return {enter,leave,key,pad,analog,resetRewards,resume(){resuming=true},device:()=>{if(active)hints()}};
};
