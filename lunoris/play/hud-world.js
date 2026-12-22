// The tracker owns the two quills. These targets are projected onto the HUD's camera plates.
window.createHudWorld = function(hud,panel,api){
 const layer=document.createElement('div');
 layer.className='hw-world';
 const marker='<svg viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" d="M50 14.5 85.5 50 50 85.5 14.5 50ZM50 20 20 50 50 80 80 50Z"/><path d="M50 39.5 60.5 50 50 60.5 39.5 50Z"/></svg>';
 // Four curved blades follow the diagonal axes of the original Lucid Rush emblem.
 const bloom=`<svg viewBox="-25 -25 50 50" aria-hidden="true" fill="currentColor">
   ${[0,90,180,270].map(angle=>`<g transform="rotate(${angle})">
    <path d="M1.1 -3.2C.5 -13.1 8.8 -19.2 19.2 -19.2C17.9 -10.6 14.1 -1.6 3.1 -1.2Q13.4 -6.4 15 -15.1Q7.1 -13.2 1.1 -3.2Z"/>
    <path class="hw-flame" d="M3 -3Q4 -8.7 12.6 -12.7Q10.6 -5.3 3 -3Z"/>
    <path class="hw-rim" d="M1.1 -3.2C.5 -13.1 8.8 -19.2 19.2 -19.2Q5 -15.7 1.1 -3.2Z"/>
   </g>`).join('')}
   <path class="hw-heart" d="M0 -12C1.5 -2.4 2.4 -1.5 12 0C2.4 1.5 1.5 2.4 0 12C-1.5 2.4 -2.4 1.5 -12 0C-2.4 -1.5 -1.5 -2.4 0 -12"/>
 </svg>`;
 layer.innerHTML=`<div class="hw-goal">${marker}</div><div class="hw-goal hw-side">${marker}</div>
  <div class="hw-rush" role="meter" aria-label="Lucid Rush" aria-valuemin="0" aria-valuemax="3">
    ${('<i>'+bloom+'</i>').repeat(3)}
  </div>`;
 hud.querySelector('.task').before(layer);
 const meter=layer.querySelector('.hw-rush');
 const fear=document.createElement('span');
 fear.className='hw-fear-eye';
 fear.setAttribute('role','img');fear.setAttribute('aria-label','Fear');
 fear.innerHTML=`<svg viewBox="0 0 52 46" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
  <path d="M3 23Q24 -2 49 23Q28 48 3 23Z" fill="#260d25"/><path d="M26 13Q18 22 26 33Q34 22 26 13Z" fill="currentColor"/>
  <path d="M24 7L26 1L28 7M11 11L7 5M41 11L45 5M37 34L42 40M15 34L10 40M26 38V45"/>
 </svg>`;
 layer.append(fear);
 const signs=Array.from(meter.children);
 const controls=document.createElement('div');
 controls.className='hw-controls';
 controls.innerHTML=`<div class="hw-steps" role="group" aria-label="Lucid Rush charge">
  <b>Lucid Rush</b>
  ${[0,1,2,3].map(n=>`<button type="button" aria-label="${n} of 3" data-charge="${n}">${n}</button>`).join('')}
 </div>
 <button class="hw-cycle" type="button"></button>
 <div class="hw-moods" role="group" aria-label="HUD preview">
  <button class="hw-fear" type="button" aria-pressed="false"></button>
  <button class="hw-calm" type="button" aria-pressed="false"></button>
 </div>`;
 panel.append(controls);
 const fearButton=controls.querySelector('.hw-fear'),calmButton=controls.querySelector('.hw-calm');
 function hesitate(on){
  fearButton.setAttribute('aria-pressed',String(on));
  fear.classList.toggle('visible',on);
 }
 function serenity(on){
  calmButton.setAttribute('aria-pressed',String(on));
  hud.classList.toggle('hw-serene',on);
 }
 fearButton.onclick=()=>hesitate(!fear.classList.contains('visible'));
 calmButton.onclick=()=>serenity(!hud.classList.contains('hw-serene'));
 new MutationObserver(()=>{
  calmButton.disabled=hud.dataset.design!=='moonlight';
  if(calmButton.disabled)serenity(false);
 }).observe(hud,{attributes:true,attributeFilter:['data-design']});
 const choices=controls.querySelectorAll('[data-charge]'),run=controls.querySelector('.hw-cycle');
 const initial=new URLSearchParams(location.search).get('charge');
 let count=/^[1-3]$/.test(initial)?Number(initial):0;
 let active=false,day=false,timer=0;
 function compare(){
  if(active)api.before(count?'F025':day?'A037':'W006');
 }
 function track(side,bright){
  day=bright;
  layer.classList.toggle('is-side',side);
  compare();
 }
 function device(){
  const pad=api.padMode();
  fearButton.innerHTML=api.prompt('F','RS')+(pad?' ↓':'')+' Fear';
  calmButton.innerHTML=(pad?'':api.prompt('B','RS'))+' Serenity';
  calmButton.disabled=hud.dataset.design!=='moonlight';
  controls.querySelector('b').innerHTML=api.prompt('R','RS')+(pad?' ↔':'')+' Lucid Rush';
  run.innerHTML=api.prompt('T','RS')+(pad?' ↑':'')+(timer?' Stop':' Play cycle');
  run.setAttribute('aria-pressed',String(!!timer));
 }
 function paint(n,spent=false){
  const old=count;
  count=n;
  meter.setAttribute('aria-valuenow',String(n));
  meter.classList.toggle('is-spent',spent);
  meter.classList.toggle('is-ready',n===3);
  signs.forEach((sign,i)=>{
   sign.classList.toggle('lit',i<n);
   sign.classList.toggle('bloom',i>=old&&i<n);
  });
  choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
  compare();
 }
 function stop(){
  if(!timer)return;
  clearTimeout(timer);
  timer=0;
  device();
 }
 function set(n,spent=false){
  stop();
  paint(n,spent);
  if(!active||location.hash!=='#hud'||location.protocol==='file:')return;
  const url=new URL(location.href);
  if(n)url.searchParams.set('charge',n);
  else url.searchParams.delete('charge');
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 function cycle(){
  if(timer)return stop();
  set(0);
  function advance(){
   if(document.hidden||document.querySelector('dialog[open]')){
    timer=setTimeout(advance,250);
    return;
   }
   if(count===3)return set(0,true);
   set(count+1);
   timer=setTimeout(advance,count===3?2300:1500);
   device();
  }
  timer=setTimeout(advance,480);
  device();
 }
 function step(forward){
  if(forward&&count===3)set(0,true);
  else set(Math.max(0,count+(forward?1:-1)));
 }
 choices.forEach((button,n)=>button.onclick=()=>set(n));
 run.onclick=cycle;
 return {
  enter(){active=true;device();paint(count)},
  leave(){active=false;stop();hesitate(false);serenity(false)},
  encounter(){
   const saved=count;
   stop();
   return {charge:paint,restore(){paint(saved)}};
  },
  track,device,
  key(e){
   if(e.code==='KeyW'||e.code==='ArrowUp')hesitate(false);
   if(e.code==='KeyF'||e.code==='KeyB'){
    if(!e.repeat)(e.code==='KeyF'?fearButton:calmButton).click();
    return true;
   }
   if(e.code!=='KeyR'&&e.code!=='KeyT')return false;
   if(!e.repeat)e.code==='KeyR'?step(!e.shiftKey):cycle();
   return true;
  },
  pad(i){
   if(i===18||i===19)step(i===19);
   else if(i===20)cycle();
   else if(i===21){
    if(fear.classList.contains('visible')){hesitate(false);if(!calmButton.disabled)serenity(true)}
    else if(hud.classList.contains('hw-serene'))serenity(false);
    else hesitate(true);
   }
   else if(i===12){hesitate(false);return false}
   else return false;
   return true;
  }
 };
};
