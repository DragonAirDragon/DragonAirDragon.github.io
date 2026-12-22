window.createPause = function(root,api,bar) {
  const designs=['Dream Veil','Moon Garden','Stillness'];
  const slugs=['veil','garden','stillness'];
  const actions=['Resume','Settings','Respawn','Quit to Menu','Quit Game'];
  const ask=['','','Return to the last checkpoint?','Return to the main menu?','Quit the game?'];
  const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
  let index=0, variant=Math.max(0,slugs.indexOf(new URLSearchParams(location.search).get('pause'))), confirm=-1, photo=false, hidden=false;
  const mist=Array.from({length:42},(_,i)=>{
    const x=(i*41.82)%97, y=12+(i*29.31)%88, r=.1+(i%7)*.035;
    return `<i style="left:${x}%;top:${y}%;width:${r}cqw;animation-delay:-${(i*2.7)%9}s;animation-duration:${6+i%7}s"></i>`;
  }).join('');
  // A bough with paired leaves, buds and hanging bell flowers. Reuse it at different scales.
  const garden=`<svg class="pv-garden" viewBox="0 0 1600 900" aria-hidden="true">
    <defs>
      <linearGradient id="pv-leaf" x2=".8" y2="1"><stop stop-color="#f7edb3"/><stop offset=".45" stop-color="#60cec1"/><stop offset="1" stop-color="#103c4a"/></linearGradient>
      <linearGradient id="pv-bell" x2=".3" y2=".95"><stop stop-color="#69b7ad"/><stop offset=".55" stop-color="#fff5c9"/><stop offset="1" stop-color="#ffe692"/></linearGradient>
      <radialGradient id="pv-sheen"><stop stop-color="#fbdd78" stop-opacity=".85"/><stop offset=".35" stop-color="#f1c673" stop-opacity=".32"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient>
      <g id="pv-sprig">
        <path fill="url(#pv-leaf)" d="M0 0C-35-16-26-52-43-67-11-55 13-38 0 0Z"/>
        <path fill="none" stroke="#154745" opacity=".58" stroke-width="1.7" d="M0 0Q-3-30-31-54"/>
      </g>
      <g id="pv-drop">
        <circle cy="39" r="52" fill="url(#pv-sheen)"/>
        <path fill="url(#pv-bell)" d="M0 0C-19 10-7 32-19 37Q-4 36 0 44Q6 36 19 37C8 28 16 11 0 0Z"/>
        <path fill="none" stroke="#fff9cc" stroke-width="2.3" d="M0 38v18M6 38l4 14"/><circle cy="55" r="3" fill="#fff3ac"/>
      </g>
      <g id="pv-bough">
        <path fill="none" stroke="#8ac4af" stroke-width="3" d="M-19 340Q23 88 196 65C375 42 423 118 629-15M103 99Q67 148 72 211M128 85Q219 37 248 145M312 64Q398 90 470 57"/>
        <path fill="none" stroke="#f6db87" stroke-width="1.5" d="M-19 295Q24 133 146 84T410 53M161 73Q76 123 119 165M335 68Q379 95 370 135M60 177Q29 263 68 281"/>
        <use href="#pv-sprig" transform="translate(22 218) rotate(-150)"/>
        <use href="#pv-sprig" transform="translate(48 163) rotate(-112) scale(.8)"/>
        <use href="#pv-sprig" transform="translate(67 141) rotate(25)"/>
        <use href="#pv-sprig" transform="translate(115 93) rotate(-20)"/>
        <use href="#pv-sprig" transform="translate(166 72) rotate(-119) scale(.85)"/>
        <use href="#pv-sprig" transform="translate(202 65) rotate(42) scale(.75)"/>
        <use href="#pv-sprig" transform="translate(229 94) rotate(-171) scale(.62)"/>
        <use href="#pv-sprig" transform="translate(258 60) rotate(-112) scale(.88)"/>
        <use href="#pv-sprig" transform="translate(318 65) rotate(35) scale(.8)"/>
        <use href="#pv-sprig" transform="translate(353 84) rotate(-124) scale(.6)"/>
        <use href="#pv-sprig" transform="translate(410 72) rotate(-95) scale(.69)"/>
        <use href="#pv-sprig" transform="translate(450 55) rotate(67) scale(.8)"/>
        <use href="#pv-sprig" transform="translate(521 37) rotate(-121) scale(.54)"/>
        <use href="#pv-drop" x="72" y="211"/>
        <use href="#pv-drop" transform="translate(119 165) rotate(-12) scale(.74)"/>
        <use href="#pv-drop" transform="translate(247 139) scale(.83)"/>
        <use href="#pv-drop" transform="translate(370 132) scale(.69)"/>
        <use href="#pv-drop" transform="translate(68 281) scale(.46)"/>
      </g>
    </defs>
    <use href="#pv-bough" transform="translate(0 -14)"/>
    <use href="#pv-bough" transform="translate(1600 -22) scale(-.5 .48)"/>
    <use href="#pv-bough" transform="translate(-57 938) scale(.92 -.97)" opacity=".69"/>
    <use href="#pv-bough" transform="translate(1640 927) scale(-.47 -.54)" opacity=".66"/>
  </svg>`;
  const mystery=`<svg viewBox="0 0 56 56" aria-hidden="true"><path fill="#ffeac1" d="M26 35C25 27 35 24 35 16Q35 7 28 7C22 7 20 11 22 15C24 22 13 22 14 15C15 7 22 4 29 4C38 4 43 9 43 16C43 26 29 26 29 35Q28 39 26 35Z"/><circle fill="#fff3d4" cx="27.5" cy="46" r="4.3"/></svg>`;
  const orb='<img src="ColleactableOrb.webp" alt="">';
  const metrics=[['Lucid Orbs',orb],['Echo Lights','<span class="pv-echo">'+orb+'</span>'],['Mysteries',mystery]];
  // Both screens present the same categories and use the same artwork and type.
  window.lunorisProgressRows=counts=>metrics.map(([label,art],i)=>{
    const [have,total]=counts[i];
    if(!total)return '';
    return `<div aria-label="${label} ${have} / ${total}"><i>${art}</i><span>${label}</span><b>${have}<em> / ${total}</em></b></div>`;
  }).join('');
  root.innerHTML=`<img class="pv-world" alt=""><div class="pv-scene">
    <div class="pv-shade"></div><div class="pv-haze"></div>${garden}
    <div class="pv-motes">${mist}</div>
    <div class="pv-body">
      <div class="pv-mark"><img src="logo.png" alt="Lunoris"><div class="pv-shards" role="img" aria-label="Lunoris"></div><span>Chapter I</span></div>
      <div class="pv-list">${actions.map(a=>`<button>${a}</button>`).join('')}</div>
      <section class="pv-progress" aria-label="Level progress">
        <div class="pv-moon" hidden aria-hidden="true"><canvas width="288" height="288"></canvas></div><h2></h2>
        <div class="pv-metrics"></div>
      </section>
      <div class="keyline pv-keys"></div>
    </div>
    <div class="pv-confirm" role="dialog" aria-modal="true" aria-labelledby="pv-question" hidden>
      <h2 id="pv-question"></h2><div><button>Cancel</button><button></button></div>
    </div>
  </div>
  <div class="pv-photo" hidden><div class="pv-composition"></div><div class="keyline"></div></div>`;
  bar.innerHTML=designs.map((d,i)=>`<button title="${i+1}">${d}</button>`).join('');
  const variants=[...bar.children],buttons=$$('.pv-list button'),options=$$('.pv-confirm button');
  const world=$('.pv-world'),scene=$('.pv-scene'), shot=$('.pv-photo');
  // Use the original gaps in the uploaded wordmark as the fragment boundaries.
  for(const [i,[x,y,w,h,src]] of (window.lunorisFracture||[]).entries()){
    const piece=new Image();
    piece.alt='';piece.src='data:image/png;base64,'+src;
    const angle=i*2.39996;
    piece.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%;--dx:${Math.cos(angle)*.095}cqw;--dy:${Math.sin(angle)*.13}cqw;animation-duration:${3.2+i%8*.36}s;animation-delay:-${i%13*.47}s`;
    $('.pv-shards').append(piece);
  }
  const worlds=['Dream','Nightmare','ELAR','Gardens'];
  const headings=['The First Path','Nightmare Pockets','ELAR','Gardens'];
  const moon=$('.pv-moon'), progressCard=$('.pv-progress');
  let sky=worlds.findIndex(n=>n.toLowerCase()===new URLSearchParams(location.search).get('moon'));
  let enabled=sky>=0, drawMoon;
  const controls=document.createElement('div');
  controls.className='pv-controls';
  controls.innerHTML=`<button title="Toggle moon (M / L3)" aria-label="Show moon"></button>`+
    worlds.map(n=>`<button title="Moon world (N / R3)">${n}</button>`).join('');
  bar.append(controls);
  const [toggle,...presets]=controls.children;
  const locationIndex=()=>sky<0?(api.progress().day?0:1):sky;
  function displayMoon(){
    const active=enabled&&!progressCard.hidden&&!photo&&!root.hidden;
    moon.hidden=!active;
    const level=locationIndex();
    root.classList.toggle('pv-nightmare',level===1&&!!window.lunorisFracture);
    $('.pv-progress h2').textContent=headings[level];
    toggle.textContent=enabled?'Moon on':'Moon off';
    toggle.setAttribute('aria-pressed',String(enabled));
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)));
    if(active){
      moon.dataset.sky=worlds[level];
      drawMoon??=window.createPauseMoon?.($('canvas'))||(()=>{});
    }
    drawMoon?.(active?level:-1);
  }
  function chooseMoon(i){
    if(confirm>=0||photo)return;
    enabled=i>=0;
    if(enabled)sky=i;
    if(progressCard.hidden)document.getElementById('save').click();
    else displayMoon();
    look(variant);
    root.parentElement.focus({preventScroll:true});
  }
  toggle.onclick=()=>chooseMoon(enabled?-1:sky>=0?sky:api.progress().day?0:1);
  presets.forEach((b,i)=>b.onclick=()=>chooseMoon(i));
  const filters=[['Original','none'],['Moonlight','saturate(.55) hue-rotate(-22deg) brightness(1.2)'],['Ember','sepia(.7) saturate(1.55)'],['Silver','grayscale(1) contrast(1.15)']];
  let lens=0, zoom=1, x=0, y=0, drag;
  function compose(){
    const d=(zoom-1)*48;
    x=Math.max(-d,Math.min(d,x));y=Math.max(-d,Math.min(d,y));
    world.style.transform=`translate(${x}%,${y}%) scale(${zoom})`;
    world.style.filter=filters[lens][1];
    shot.hidden=hidden;
    prompts();
  }
  function prompts(){
    const key=(a,b,t,op)=>`<button data-op="${op}">${api.prompt(a,b)} ${t}</button>`;
    $('.pv-keys').innerHTML=key('J',3,'Journal','journal')+key('F',2,'Photo Mode','photo')+key('Enter',0,'Select','select')+key('Esc',1,'Resume','resume');
    if(photo) $('.pv-photo .keyline').innerHTML=key('−',6,'Out','out')+key('+',7,'In','in')+
      key('F',2,filters[lens][0],'filter')+key('Enter',0,'Free camera','free')+key('H',3,'Hide UI','hide')+key('Esc',1,'Back','resume');
  }
  function frame(on){
    photo=on;hidden=false;drag=null;scene.hidden=on;shot.hidden=!on;
    root.classList.toggle('is-photo',on);bar.hidden=on;
    displayMoon();
    api.before(on?'W008':'D004');
    if(on){lens=x=y=0;zoom=1;compose()}
    else {world.style.transform='';world.style.filter=''}
  }
  function photoAction(op){
    if(op==='free'||op==='select')return api.photo();
    if(op==='resume')return frame(false);
    if(op==='filter')lens=(lens+1)%filters.length;
    if(op==='in'||op==='out')zoom=Math.max(1,Math.min(2.4,zoom+(op==='in' ? .15 : -.15)));
    if(op==='hide')hidden=!hidden;
    if(['up','down','right','left'].includes(op)){
      zoom=Math.max(1.1,zoom);x+=op==='right'?-2:op==='left'?2:0;y+=op==='down'?-2:op==='up'?2:0;
    }
    compose();
  }
  function look(n){
    variant=(n+3)%3;
    root.dataset.look=variant;
    variants.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===variant)));
    if(location.protocol!=='file:'&&location.hash==='#pause'){
      const url=new URL(location.href);
      if(variant)url.searchParams.set('pause',slugs[variant]);
      else url.searchParams.delete('pause');
      if(enabled)url.searchParams.set('moon',worlds[locationIndex()].toLowerCase());
      else url.searchParams.delete('moon');
      if(url.href!==location.href)history.replaceState(null,'',url);
    }
  }
  function highlight(i){
    index=(i+buttons.length)%buttons.length;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)));
  }
  function dialog(i){
    confirm=i;
    $('.pv-confirm').hidden=i<0;
    $('.pv-body').inert=i>=0;
    root.classList.toggle('is-asking',i>=0);
    bar.inert=i>=0;
    $('#pv-question').textContent=ask[index];
    options[1].textContent=actions[index];
    options.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  }
  function act(){
    if(confirm>=0){
      const okay=confirm===1;dialog(-1);
      if(okay)api.go(['','','respawn','menu','quit'][index]);
    }else if(ask[index])dialog(0);
    else api.go(index===0?'resume':'settings');
  }
  function input(op) {
    if(!op)return false;
    if(photo)photoAction(op);
    else if(op==='select')act();
    else if(op==='resume')confirm>=0?dialog(-1):api.go('resume');
    else if(confirm>=0){if(['left','right','up','down'].includes(op))dialog(1-confirm)}
    else if(op==='photo'||op==='filter')frame(true);
    else if(op==='journal'||op==='hide')api.go('journal');
    else if(op==='moon')toggle.click();
    else if(op==='sky')chooseMoon((sky+1)%worlds.length);
    else if(op==='up'||op==='down')highlight(index+(op==='up'?-1:1));
    else if(op==='left'||op==='right')look(variant+(op==='left'?-1:1));
    else if(/^[123]$/.test(op))look(+op-1);
    return true;
  }
  function bind(nodes,move,click){
    nodes.forEach((b,i)=>{
      b.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))move(i)};
      b.onfocus=()=>move(i);
      b.onclick=()=>{move(i);click()};
    });
  }
  bind(buttons,highlight,act);bind(options,dialog,act);
  variants.forEach((b,i)=>b.onclick=()=>look(i));
  root.onclick=e=>{
    const op=e.target.closest('button[data-op]')?.dataset.op;
    if(op)input(op);
    else if(photo&&!drag?.moved&&e.target.closest('.pv-photo,.pv-world'))photoAction('hide');
  };
  root.onpointerdown=e=>{
    if(!photo||e.target.closest('button'))return;
    drag={a:e.clientX,b:e.clientY,x,y,moved:false};
    root.setPointerCapture(e.pointerId);
  };
  root.onpointermove=e=>{
    if(!photo||!drag||!e.buttons||!root.hasPointerCapture(e.pointerId))return;
    const dx=e.clientX-drag.a,dy=e.clientY-drag.b;
    if(Math.hypot(dx,dy)<4)return;
    drag.moved=true;zoom=Math.max(1.2,zoom);
    x=drag.x+100*dx/root.clientWidth;y=drag.y+100*dy/root.clientHeight;
    compose();
  };
  root.onwheel=e=>{if(photo){e.preventDefault();photoAction(e.deltaY<0?'in':'out')}};
  function progress(){
    const {day,orbs,show}=api.progress();
    world.src=day?'frames/A037.webp':'frames/W001.webp';
    root.classList.toggle('is-day',day);
    progressCard.hidden=!show;
    controls.hidden=!show;
    displayMoon();
    $('.pv-metrics').innerHTML=window.lunorisProgressRows([[orbs,Math.max(24,orbs)],[2,5],[1,3]]);
  }
  return {
    dreamLocation:()=>locationIndex()!==1,
    enter(previous){
      if(['combat','exploration','events','hud'].includes(previous))sky=-1;
      highlight(previous==='settings'?1:0);dialog(-1);
      frame(false);progress();look(variant);prompts();
    },
    leave(){bar.hidden=true;drag=null;drawMoon?.(-1)},
    device:prompts,
    progress,
    key(e){
      const k=e.key.toLowerCase();
      const op=({arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right',enter:'select',' ':'select',escape:'resume',
        '1':'1','2':'2','3':'3',m:'moon',n:'sky',j:photo?null:'journal',f:'filter',h:photo?'hide':null,'+':'in','=':'in','-':'out'})[k];
      if(e.repeat&&['select','resume','hide','filter','moon','sky'].includes(op))return true;
      return input(op);
    },
    pad(i){
      return input(({0:'select',1:'resume',2:'filter',3:'hide',6:photo?'out':'left',7:photo?'in':'right',9:'resume',10:'moon',11:'sky',12:'up',13:'down',14:'left',15:'right'})[i]);
    }
  };
};
