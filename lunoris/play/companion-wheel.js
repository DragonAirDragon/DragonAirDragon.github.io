// Angles start at twelve o'clock as in PetWheelLayout.
window.companionWheel=function(root,ui,tools,kit){
 const {label,glyph,binding,action,again,button,selector}=kit;
 const ids=['freddy','fareeda','kurtam'];
 const choices=[['all','All companions'],['one','Dream I'],['two','Dream II'],['away','Dream Hub'],['boss','Boss fight']];
 const art=[
  `<path d="M22 83Q33 74 33 60C18 62 12 51 18 40C23 29 32 19 43 19Q66 12 73 36L87 41Q91 47 84 54C81 58 76 60 66 59L62 69L64 80Q49 92 22 83"/>
   <path class="cw-ink" d="M43 23Q57 28 52 46C46 68 18 68 19 51Q24 29 43 23M57 37Q64 31 68 39Q62 44 57 37M79 40Q85 38 90 43L85 49Q77 48 79 40M69 51Q76 55 84 51Q76 58 69 51"/>
   <path d="M24 50Q26 34 39 30Q28 40 29 55Z"/>
   <path class="cw-ink" d="M33 62Q50 70 65 61L65 67Q46 77 30 68Z"/>
   <path d="M59 68L73 65Q77 73 72 80L59 75L47 79L48 65Z"/>`,
  `<path d="M12 47Q13 37 21 32L19 17Q30 12 44 25Q59 23 68 25Q81 14 89 17L83 38Q91 57 78 68Q60 87 49 87Q41 81 28 76Q10 69 12 47"/>
   <path class="cw-ink" d="M18 45Q28 43 35 50Q26 56 18 45M51 51Q58 41 72 43Q66 56 51 51M37 57Q42 55 48 57L42 62ZM24 23L35 28L24 35ZM77 34L69 30L83 22ZM39 25L43 36L47 25L53 24L50 40L42 35L37 41L32 24ZM25 69Q45 80 75 69Q53 85 43 82Z"/>
   <path d="M30 56Q9 51 1 57Q12 54 30 58M31 61Q12 59 4 67Q17 62 31 63M56 59Q85 51 98 57Q78 56 56 61M55 64Q80 58 94 68Q82 64 55 66"/>
   <circle cx="45" cy="82" r="5"/>`,
  `<path d="M8 36Q21 39 29 35C15 12 30 8 40 22Q50 19 60 22C70 8 85 12 71 35Q78 39 92 36C91 51 84 54 81 70Q70 66 59 72C56 83 68 83 74 79C67 95 43 90 44 72Q31 66 19 70C17 53 10 50 8 36Z"/>
   <path class="cw-ink" d="M12 41Q29 39 42 65Q30 56 24 61ZM88 41Q71 39 58 65Q70 56 76 61ZM43 20H57L50 40ZM45 47Q50 45 55 47L50 52ZM26 19Q36 20 33 32Q24 29 26 19M74 19Q64 20 67 32Q76 29 74 19"/>
   <g class="cw-ink"><circle cx="38" cy="38" r="7"/><circle cx="62" cy="38" r="7"/></g>
   <circle cx="40" cy="36" r="2"/><circle cx="64" cy="36" r="2"/>`
 ];
 const point=(a,r)=>[250+r*Math.sin(a*Math.PI/180),250-r*Math.cos(a*Math.PI/180)];
 const arc=(a,b,r)=>'M'+point(a,r)+'A'+r+' '+r+' 0 '+Number(b-a>180)+' 1 '+point(b,r);
 function emblem(i,a,span){
  const [x,y]=point(a,158), edge=span/2-1;
  const from=a-edge,to=a+edge;
  const panel=arc(from,to,212)+'L'+point(to,103)+'A103 103 0 0 0 '+point(from,103)+'Z';
  return `<g class="cw-arc" role="button" aria-label="${label(ids[i])}" aria-disabled="${!allowed(i)}" data-do="pick${i}" data-index="${i}">
   <path class="cw-segment" d="${panel}"/>
   <path class="cw-rim" d="${arc(a-35,a+35,211)}"/>
   <g transform="translate(${x} ${y})">
    <g class="cw-figure"><g transform="translate(-45 -45) scale(.9)">${art[i]}</g></g>
    <circle class="cw-active" cy="43" r="5"/>
   </g>
  </g>`;
 }
 const params=kit.param('wheel',['all','one','two','first','away','boss'],'all');
 let mode=params,opened,target=0,selected=-1,companion='',held=null,downAt=0,gliding=false,success=false,stickDown=false;
 const guide=()=>mode==='first'&&!success;
 const count=()=>mode==='first'?target+1:mode==='one'?1:mode==='two'?2:3;
 const blocked=()=>mode==='away'||mode==='boss';
 const allowed=i=>!blocked()&&i>=0&&i<count()&&(!guide()||i===target);
 const called=i=>i===2?gliding:companion===ids[i];
 const verb=i=>i===2?(gliding?'Stop gliding help':'Glide with Kurtam'):called(i)?'Send back':'Call';
 const human=()=>label(ids[target]);
 const key=()=>binding('Pets menu');
 function layout(){
  const n=count(),span=360/Math.max(2,n);
  const angles=n===1?[270]:n===2?[270,90]:[300,60,180];
  return `<svg class="cw-ring" viewBox="0 0 500 500" aria-label="Companions">
   <defs>
    <radialGradient id="cw-base">
     <stop stop-color="#110f22" stop-opacity=".85"/>
     <stop offset=".62" stop-color="#181529" stop-opacity=".6"/>
     <stop offset="1" stop-color="#190f24" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cw-light" gradientUnits="userSpaceOnUse" cx="250" cy="250" r="212">
     <stop offset=".45" stop-color="#1e434e" stop-opacity=".74"/>
     <stop offset="1" stop-color="#367473" stop-opacity=".9"/>
    </radialGradient>
   </defs>
   <circle cx="250" cy="250" r="234" fill="url(#cw-base)"/>
   ${n===1?'<path class="cw-segment" pointer-events="none" opacity=".58" d="M253 38A212 212 0 0 1 253 462L253 353A103 103 0 0 0 253 147Z"/>':''}
   ${angles.map((a,i)=>emblem(i,a,span)).join('')}
  </svg>`;
 }
 function center(){
  const text=ui.querySelector('.cw-center');
  if(!text)return;
  const i=selected;
  text.innerHTML=blocked()?`<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M7 14V9a7 7 0 0 1 14 0v5"/><rect x="3" y="13" width="22" height="16" rx="4"/></svg><span>${mode==='boss'?'Companions stay away from this fight':"Companions can’t come here"}</span>`:
    allowed(i)||guide()?`<strong>${allowed(i)?label(ids[i]):human()}</strong>`:'<strong>Choose a<br>companion</strong>';
  ui.querySelectorAll('.cw-arc').forEach((el,j)=>{
   el.classList.toggle('picked',i===j&&allowed(j));
   el.classList.toggle('called',called(j));
   el.classList.toggle('guided',guide()&&j===target);
   el.setAttribute('aria-pressed',String(i===j&&allowed(j)));
  });
  const confirm=held!==null?key():glyph('Mouse 1',0);
  const instruction=allowed(i)?verb(i):'Select';
  const prompt=held!==null?'Release to '+instruction[0].toLowerCase()+instruction.slice(1):instruction;
  ui.querySelector('.keyline').innerHTML=(blocked()?'':guide()?
    (allowed(i)?action('accept',confirm,(held!==null?'Release to call ':'Call ')+human()):`<span>${apiStick()} ${kit.padMode()?'Tilt towards':'Point at'} ${human()}</span>`):
    action('accept',confirm,prompt))+
    action('close',glyph('Esc',1),guide()?'Cancel':'Close');
 }
 function apiStick(){return kit.padMode()?glyph(null,'RS'):glyph(['ArrowLeft','ArrowRight'],'RS')}
 function paint(){
  root.dataset.state=opened?'open':'closed';
  root.dataset.active=companion||(gliding?'kurtam':'');
  root.dataset.glide=gliding;
  const first=mode==='first';
  tools.innerHTML=button('free','Free choice',!first)+button('first','First summon',first)+
   (first?selector('target','companion',ids,ids[target]):selector('world','location',choices,mode))+again;
  kit.before(first?opened?'A138':'A137':'F024');
  if(opened){
   ui.innerHTML='<div class="cw-disc">'+layout()+'<div class="cw-center" aria-live="polite"></div></div><div class="keyline"></div>';
   center();
  }else{
   const hint=guide()?`<button class="cw-lesson" data-do="open">${human()} wants to help. Hold ${key()} to open the companion wheel.</button>`:
     `<div class="keyline">${action('open',key(),'Companions')}</div>`;
   ui.innerHTML=(companion||gliding?`<div class="cw-result">${companion?label(companion):'Kurtam'}<span>${companion?'Following':'Glide ready'}</span>${companion&&gliding?'<em>Glide ready</em>':''}</div>`:'')+hint;
  }
 }
 function change(i){
  if(selected===i)return;
  selected=i;center();
 }
 function pick(x,y){
  let degree=(Math.atan2(x,-y)*180/Math.PI+360)%360;
  const n=count(),idx=(1+Math.floor(degree*n/360))%n;
  change(n===1&&x>=0?-1:idx);
 }
 function open(value=null){
  held=value;downAt=performance.now();opened=true;stickDown=false;selected=-1;paint();
 }
 function close(commit){
  if(!opened)return;
  if(commit&&allowed(selected)){
   if(selected===2)gliding=!gliding;
   else companion=called(selected)?'':ids[selected];
   success=true;
   if(companion||gliding){
    const showId=companion||'kurtam';
    kit.show(showId,0,'field',()=>({fly:showId==='kurtam'}));
   }else kit.clear();
  }
  held=null;opened=false;paint();
 }
 function reset(){
  companion='';gliding=success=false;selected=-1;held=null;opened=mode!=='first';kit.clear();paint();
 }
 function act(a,v){
  if(a==='first'||a==='free'||a==='world'||a==='target'||a==='reset'){
   if(a==='target')target=ids.indexOf(v);
   if(a==='first')mode='first';
   if(a==='free')mode='all';
   if(a==='world')mode=v;
   kit.remember('wheel',mode);reset();return;
  }
  if(a==='close')close(false);
  if(a==='open')open();
  if(a.startsWith('pick'))change(Number(a.slice(-1)));
  if((a.startsWith('pick')||a==='accept')&&allowed(selected))close(true);
 }
 function release(){
  held=null;
  if(performance.now()-downAt>250)close(true);
  else center();
 }
 function input(v,p,up){
  if(up){
   if(v===held&&held!==null)release();
   return false;
  }
  if(v!=null&&v===kit.raw(p,'Pets menu')){
   if(opened){held=v;downAt=performance.now();center()}else open(v);
  }else if(v===(p?3:'T'))act(mode==='first'?'free':'first');
  else if(v===(p?10:'R'))reset();
  else if(v===(p?11:'Tab')){
   if(mode==='first')act('target',ids[(target+1)%3]);
   else act('world',choices[(choices.findIndex(([a])=>a===mode)+1)%choices.length][0]);
  }else if(!opened){
   if(v===(p?0:'Enter'))open();else return false;
  }else if(v===(p?1:'Escape'))close(false);
  else if(v===(p?0:'Enter')||v==='Mouse 1'){if(allowed(selected))close(true)}
  else if(v===(p?14:'ArrowLeft'))change(0);
  else if(v===(p?15:'ArrowRight'))change(count()>1?1:-1);
  else if(v===(p?13:'ArrowDown'))change(count()>2?2:-1);
  else if(!p&&v==='ArrowUp')change(-1);
  else return false;
  return true;
 }
 function stick(x,y,lx,ly){
  if(!opened)return;
  if(Math.hypot(x,y)<.28){x=lx;y=ly}
  if(Math.hypot(x,y)>.43){stickDown=true;pick(x,y)}
  else if(stickDown){stickDown=false;change(-1)}
 }
 function aim(x,y,e){
  if(!opened||e.target.closest('.keyline'))return;
  x=(x-.5)*16/9;y-=.465;
  if(Math.hypot(x,y)>.105)pick(x,y);else change(-1);
 }
 const blur=()=>{if(held!==null)close(false)};
 return {enter:reset,do:act,input,stick,aim,paint,blur,disconnect(){if(typeof held==='number')blur()}};
};
