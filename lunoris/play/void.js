// Standalone visual sample. The selected manifestations only live in this view.
window.createVoid=function(root,tools,api){
 const stations=[
  {label:'Weapon',names:['Breaker','Stillness'],notes:['Sword','Sidearm']},
  {label:'Jewelry',names:['Earrings','Ring','Watch'],notes:['Falcon wings','A familiar wedding band','Dad’s watch']}
 ];
 const display=[0,0],equipped=[0,0];
 let focus=0,active=false,timer;
 const reduced=()=>window.lunorisSettings?.values?.AntiMotionSickness||matchMedia('(prefers-reduced-motion: reduce)').matches;
 // The three jewelry illustrations follow Lunora's descriptions in the script.
 const wing=`<path d="M42 25C27 26 17 20 7 11Q12 40 34 48Q24 47 15 39Q20 59 34 65L26 61Q29 73 41 80Q49 63 45 45Z"/>
   <path d="M13 21Q30 38 41 38M24 49L40 58M36 29Q44 51 41 76" fill="none" stroke="#794222" stroke-width="1.1"/>
   <path fill="url(#vd-stone)" d="M40 43Q29 53 41 61Q47 55 40 43Z"/>
   <path d="M41 25Q54 11 45 9Q38 7 39 15" fill="none" stroke-width="2.3"/>
   <circle cx="41" cy="27" r="5" fill="url(#vd-stone)"/>`;
 function jewelry(i){
  const design=[
   `<g transform="translate(-1 4)">${wing}</g><g transform="translate(101 10) scale(-1 1)">${wing}</g>`,
   `<g transform="rotate(-32 50 50)">
    <ellipse cx="50" cy="43" rx="39" ry="17" stroke="url(#vd-gold)" stroke-width="9" fill="none"/>
    <path d="M7 43C7 69 93 69 93 43V58C93 86 7 86 7 58Z"/>
    <path d="M10 55C13 77 87 77 90 55" stroke="#763c23" stroke-width="1.5" fill="none"/>
    <path d="M45 67L51 58L57 67L51 76Z" fill="url(#vd-stone)"/>
    <circle cx="36" cy="66" r="1.9"/><circle cx="66" cy="66" r="1.9"/></g>`,
   `<g transform="rotate(18 50 50)">
    <path d="M34 4H66L69 96H31Z" fill="#57384a" stroke-width="2"/>
    <path d="M38 5V95M62 5V95" fill="none" stroke-dasharray="2 2"/>
    <rect x="81" y="46" width="7" height="9" rx="2"/>
    <circle cx="50" cy="50" r="35"/><circle cx="50" cy="50" r="30" fill="#211935" stroke="#8c511e" stroke-width="2"/>
    ${Array.from({length:12},(_,k)=>`<path transform="rotate(${k*30} 50 50)" d="M50 22V${k%3?25:28}" stroke-width="1.8"/>`).join('')}
    <path d="M35 42L50 50L66 34" stroke-width="2.5" fill="none"/><circle cx="50" cy="50" r="3" fill="url(#vd-stone)"/></g>`
  ][i];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
   <defs>
    <linearGradient id="vd-gold" x1="0" x2="1" y1="0" y2=".6">
     <stop stop-color="#f8c569"/><stop offset=".18" stop-color="#fff5c3"/><stop offset=".38" stop-color="#965528"/><stop offset=".61" stop-color="#f1bc69"/><stop offset=".75" stop-color="#fff8d2"/><stop offset="1" stop-color="#b46535"/>
    </linearGradient>
    <radialGradient id="vd-stone" cx=".35" cy=".2" r=".75"><stop stop-color="#fff"/><stop offset=".44" stop-color="#b8e3ff"/><stop offset="1" stop-color="#7265bb"/></radialGradient>
   </defs>
   <g fill="url(#vd-gold)" stroke="#ffedb9" stroke-width=".8" stroke-linejoin="round">${design}</g>
  </svg>`;
 }
 root.innerHTML=`<video muted playsinline loop preload="none" poster="play/story/void.webp"></video>
  <div class="vd-shade"></div>
  ${stations.map(({label},i)=>`<div class="vd-station" data-station="${i}" role="group" aria-label="${label}">
    <button class="vd-object" data-act="focus" aria-label="Approach ${label.toLowerCase()} station">
     <span class="vd-orbit"></span><span class="vd-icon"></span><span class="vd-ground"></span>
    </button>
    <span class="vd-label">${label}</span>
    <div class="vd-choice"><button data-act="prev" aria-label="Previous ${label.toLowerCase()}"></button>
     <button class="vd-name" data-act="focus"></button>
     <button data-act="next" aria-label="Next ${label.toLowerCase()}"></button></div>
    <div class="vd-slots"></div>
    <span class="vd-note"></span>
   </div>`).join('')}<div class="keyline"></div>`;
 const groups=Array.from(root.querySelectorAll('.vd-station')),video=root.querySelector('video');
 const hints=root.querySelector('.keyline');
 function describe(){
  const {prompt:p}=api;
  hints.innerHTML=`<button data-act="station">${p(['ArrowLeft','ArrowRight'],'horizontal')} Station</button>
  <button data-act="item">${p(['ArrowUp','ArrowDown'],'vertical')} Browse</button>
  <button data-act="back">${p('Esc',1)} Back</button>`;
  tools.innerHTML=stations.map(({label,names},i)=>`<button data-slot="${i}" aria-pressed="${focus===i}">${label} · ${names[equipped[i]]}</button>`).join('')+'<button data-reset>Reset</button>';
 }
 function paint(){
  groups.forEach((g,i)=>{
   const station=stations[i],n=display[i],name=station.names[n];
   g.classList.toggle('focused',i===focus);
   g.classList.toggle('settling',n!==equipped[i]);
   if(g.dataset.item!==name){
    g.dataset.item=name;
    g.querySelector('.vd-icon').innerHTML=i?jewelry(n):`<img alt="" src="play/combat/${name.toLowerCase()}.webp">`;
    g.querySelector('.vd-name').textContent=name;
    g.querySelector('.vd-note').textContent=station.notes[n];
    g.querySelector('.vd-slots').innerHTML=station.names.map((s,k)=>`<button data-act="${k}" aria-label="${s}" aria-pressed="${k===n}"></button>`).join('');
   }
  });
  describe();
 }
 function choose(i,n){
  clearTimeout(timer);
  display[focus]=equipped[focus];
  focus=i;
  if(n!==undefined){
   const count=stations[i].names.length;
   display[i]=(n+count)%count;
  }
  paint();
  if(display[i]!==equipped[i])timer=setTimeout(()=>{
   equipped[i]=display[i];
   paint();
  },650);
 }
 function act(a){
  if(a==='station')choose(1-focus);
  else if(a==='back')api.go('exploration');
  else if(a==='item'||a==='prev')choose(focus,display[focus]+(a==='item'?1:-1));
  else if(a==='reset'){equipped.fill(0);display.fill(0);choose(0)}
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||!active)return;
  api.focus();
  const a=b.dataset.act,g=b.closest('.vd-station');
  if(!g)return act(a);
  const i=+g.dataset.station;
  if(a==='focus')choose(i,i===focus?display[i]+1:undefined);
  else choose(i,a==='next'?display[i]+1:a==='prev'?display[i]-1:Number(a));
 };
 tools.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||!active)return;
  api.focus();
  if(b.hasAttribute('data-reset'))act('reset');else choose(+b.dataset.slot);
 };
 const commands={ArrowLeft:'station',ArrowRight:'station',ArrowUp:'prev',ArrowDown:'item',Enter:'item',Escape:'back',r:'reset',R:'reset'};
 return {
  enter(){
   active=true;tools.hidden=false;api.before('F015');
   root.classList.toggle('vd-quiet',reduced());
   if(!reduced()){
    if(!video.hasAttribute('src'))video.src='play/story/void.mp4';
    video.muted=true;video.play().catch(()=>{});
   }
   choose(focus);
  },
  leave(){active=false;clearTimeout(timer);video.pause();tools.hidden=true},
  device:describe,
  key(e){const a=commands[e.key];if(!a)return false;if(!e.repeat)act(a);return true},
  pad(i){const a=({14:'station',15:'station',12:'prev',13:'item',0:'item',1:'back',10:'reset'})[i];if(!a)return false;act(a);return true}
 };
};
