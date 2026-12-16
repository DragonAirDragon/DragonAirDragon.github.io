const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],path=k=>'frames/'+k+'.webp';
const screens=['menu','hud','journal'];
let mode='menu',choice=0,tab=0,sel=[0,0,0],empty=false,save=false,day=false,readMode=false;
function choose(i){if(i===1&&!save)return;choice=i;all('.choices button').forEach((el,j)=>el.classList.toggle('selected',i===j));window.aimAt?.(i);if(mode==='menu')before(['E004','E001','E007','E006'][i])}
function inspect(v){for(const s of ['.choices','.logo','#menu .keyline','.shade'])$(s).hidden=v}
all('.choices button').forEach((el,i)=>{for(const e of ['pointerenter','focus'])el.addEventListener(e,()=>choose(i));el.onclick=()=>{choose(i);inspect(true);$('#stage').focus({preventScroll:true})}});
$('#cosmos').onclick=()=>inspect(false);

let side=false, controller=false, count=0, flashTimer;
const hudStudy=mountDreamHUD($('#hud'),$('.hudPanel'),true);
function track(v){
 side=v;
 for(const [button,active] of [[$('#optional'),v],[$('#primary'),!v]])button.setAttribute('aria-pressed',String(active))
}
$('#primary').onclick=()=>track(false);$('#optional').onclick=()=>track(true);
$('.orb').onclick=()=>{
 $('#balance').textContent=++count;$('#gain').textContent='+1';$('.orb').classList.add('gain');
 clearTimeout(flashTimer);flashTimer=setTimeout(()=>{$('.orb').classList.remove('gain');$('#gain').textContent=''},850)
};
function moves(){
 const keys=controller?['LS','D-pad →','L3','A','B','RT']:['W A S D','X','Shift','Space','Q','LMB'];
 $('#moves').innerHTML=['Move','Pulse','Sprint','Jump','Dodge','Combat'].map((a,i)=>'<span><kbd>'+keys[i]+'</kbd> '+a+'</span>').join('')
}
function backgrounds(){
 before(day?'A037':'W006');$('#world').src=path(day?'A037':'W001');$('#hud').classList.toggle('day',day);
 $('#world').className='world'+(day?' day':'');
}
const pages=[
 [['The First Path','A037','White walls, warm sand, light so bright I had to squint. I followed the sound of footsteps until it stopped just around the corner.','I paused by the wall. The shadow of a palm crept across the road, crossing two sets of tracks. The small ones were almost my size. The others pressed a little deeper into the sand.','When I close my eyes I can still hear the sand shift. I used to count my steps to the end of the street, then start again. This time I want to see where the path leads.'],
 ['A Trace in the Sand','A038','I saw a glint on the ground. At first I thought it was water. Then the wind pushed a few grains of sand aside and I saw a tiny link.','It weighed almost nothing in my palm. I turned it to the light. For a moment I could hear my own breathing. Even the leaves had gone still.','I tried to remember the last time I had seen it. No date came to mind, no place. Just the warmth of a hand and the soft sound of a chain slipping between two fingers.','I tucked it into my pocket. Now when the wind lifts the sand, I look down. Perhaps there is something else here that I have forgotten.'],['Memory III'],['Memory IV']],
 ['Lunora','Dad','???','???','Freddy','Kurtam','Fareeda','Centric'].map((n,i)=>[n,['Lunoris','Dad','','','Freddy','Kurtam','Fareeda','Centric'][i],['Lunora travels through dreams, piecing together her memories.','A familiar figure in the memories Lunora is trying to recover.','Meet this character to unlock the entry.','Meet this character to unlock the entry.','A companion with a blue bandana.','A small companion with a long, striped tail.','A grey cat with bright, watchful eyes.','Centric warns Lunora when danger is near.'][i]]),
 [['Echo Lights','EchoShard.webp','Gather these lights to open paths through dreams.'],['Vinyl Records','ArtForVinyl.webp','Play the records you find at a turntable.'],['Pearl Necklace','A038','A necklace left behind by the guide.'],['???',null,'Find this item to unlock the entry.']]];
$('#journal').style.setProperty('--night','url('+path('W001')+')');
function moons(total){
 const pieces=['M4 35A30 30 0 0 1 43 4L27 17 30 27Z','M5 38L31 30 43 59A30 30 0 0 1 5 38Z','M46 6A30 30 0 0 1 46 58L34 29 31 18Z'];
 return '<div class="measure" aria-hidden="true">'+Array.from({length:4},(_,j)=>'<svg viewBox="0 0 68 64" class="'+(total>=3*j+3?'whole':'')+'">'+pieces.map((p,i)=>'<path d="'+p+'" class="'+(total>3*j+i?'lit':'')+'"/>').join('')+(total>=3*j+3?'<path class="shadow" d="M37 4Q6 28 39 60Q8 62 4 34Q4 6 37 4Z"/>':'')+'</svg>').join('')+'</div>'
}
function journal(read=false){
 readMode=read;$('#journal').classList.toggle('reading',read);before([empty?'W002':'W005','W007','W004'][tab]);
 const i=sel[tab],rows=pages[tab],f=empty?0:7,need=n=>!tab&&3*(n+1)>f,locked=need(i)||rows[i][0]==='???';
 all('.tabs button').forEach((b,j)=>b.classList.toggle('active',tab===j));
 const paint=$('#painting');
 const picture=rows[i][1];
 const isolated=tab===1||picture?.endsWith('.webp');
 paint.className=(isolated?'isolated ':'')+(locked?'veiled':'');
 paint.style.backgroundImage=locked?'none':'url('+(tab===1?'Portrait_'+picture+'.webp':isolated?picture:path(picture))+')';
 const progress=$('#progress');
 progress.innerHTML=tab?['','6 of 8 met','Items found'][tab]:moons(f)+'<b>'+f+' / 12</b> fragments　·　'+(empty?3:2)+' more to unlock';
 $('#list').innerHTML=rows.map(([t],j)=>{
 const sealed=need(j)||t==='???';
 const icon=sealed?'<span class="lock"></span>':'<span class="ordinal">'+(j+1).toString().padStart(2,'0')+'</span>';
 return '<button aria-pressed="'+(j===i)+'" class="'+(j===i?'selected ':'')+(sealed?'locked':'')+'">'+icon+(need(j)?'Requires '+3*(j+1)+' fragments':t)+'</button>'
 }).join('');
 all('#list button').forEach((b,j)=>b.onclick=()=>{sel[tab]=j;journal()});
 let [t,,...ps]=rows[i];
 $('#record').innerHTML=locked?'<h2>Locked</h2><p>'+(need(i)?'Collect '+(3*(i+1)-f)+' more fragments.':ps[0])+'</p>':'<small>'+['Memory','Character','Collection'][tab]+'　'+(i+1).toString().padStart(2,'0')+'</small><h2>'+t+'</h2>'+(read?ps:ps.slice(0,1)).map(p=>'<p>'+p+'</p>').join('');
 $('#record').scrollTop=0;$('#read').hidden=locked;$('#read').innerHTML='<kbd>Enter</kbd> '+(read?'List':'Read');
 const el=$('#list .selected');if(el&&!read)$('#list').scrollTop=el.offsetTop-$('#list').firstElementChild.offsetTop-$('#list').clientHeight*.45;
}
all('.tabs button').forEach((b,j)=>b.onclick=()=>{tab=j;journal()});
$('#read').onclick=()=>journal(!readMode);
$('#back').onclick=()=>readMode?journal():location.hash='hud';

function action(k){
 if(original.open){if(k==='Escape'||k==='Enter')original.close();return}
 const step=k==='ArrowUp'?-1:k==='ArrowDown'?1:0;
 if(mode==='menu'){
 if(step){inspect(false);let i=(choice+step+4)%4;choose(i===1&&!save?i+step:i)}
 if(k==='Enter')inspect(!$('.choices').hidden);if(k==='Escape')inspect(false)}
 if(mode==='journal'){
 if(step&&readMode)$('#record').scrollBy(0,step*60);
 else if(step){const n=pages[tab].length;sel[tab]=(sel[tab]+step+n)%n;journal()}
 if(k==='ArrowRight'||k==='ArrowLeft'){tab=(tab+(k==='ArrowRight'?1:2))%3;journal()}
 if(k==='Enter'&&!$('#read').hidden)$('#read').click();if(k==='Escape')$('#back').click()}
 if(mode==='hud'){hudStudy.handle(k);if(k==='Enter')track(!side);if(k==='Escape')track(false)}
}
window.addEventListener('keydown',e=>{
 if(original.open)return;
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input[type=range]'))return;
 if(mode==='hud'&&e.key.toLowerCase()==='c'&&e.repeat)return;
 if(mode==='hud'&&(/^[123hHcC]$/.test(e.key)||(e.key===' '&&!e.target.closest('button,input,a')))){e.preventDefault();hudStudy.handle(e.key);return}
 if(e.key==='Enter'&&e.target.closest('a,button,input')&&!e.target.closest('.choices'))return;
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','Escape','?'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))$('#stage').focus({preventScroll:true});action(e.key)}
});
let last=[];
function pad(){requestAnimationFrame(pad);if(document.hidden||!document.hasFocus()||!navigator.getGamepads)return;const p=[...navigator.getGamepads()].find(Boolean);if(!p)return;
 const cur=[12,13,14,15,0,1,4,5,3,2,6,7,11,10,8].map(n=>p.buttons[n]?.pressed);[ -p.axes[1],p.axes[1],-p.axes[0],p.axes[0]].forEach((v,i)=>cur[i]||=v>.65);
 cur.forEach((v,i)=>{
  if(!v||last[i])return;
  if(i<6)action(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'][i]);
  if(i===6||i===7){location.hash=screens[(screens.indexOf(mode)+(i===6?2:1))%3]}
  if(i===8)solo(!wide);if(i===14&&mode==='hud')$('#tune').click();
  if(i===9)document.querySelector('#actions button:not([hidden])')?.click();
  if(mode==='hud'&&(i===10||i===11))hudStudy.changeHope(i===10?-1:1);
  if(mode==='hud'&&i===12)hudStudy.takeHit();
  if(mode==='hud'&&i===13)hudStudy.changeShape();
 });last=cur}
requestAnimationFrame(pad);

let loaded=false,tuning=true;
const stage=$('#stage');
const original=$('#original');
let wide=false;
function before(key){
 const shot=$('#oldImg');
 if(shot.getAttribute('src')===path(key))return;
 shot.src=path(key);
 shot.className=mode==='menu'?'home':mode==='hud'&&day?'day':'';
}
function solo(value){
 wide=value;
 $('#compare').classList.toggle('solo',wide);
 const button=$('#solo');
 button.title=wide?'Compare side by side':'Expand concept';
 button.setAttribute('aria-label',button.title);
 setToggle('solo',wide);
}
$('#solo').onclick=()=>solo(!wide);
$('#openOld').onclick=$('#old').onclick=()=>{
 const shot=$('#oldImg'),zoom=$('#original img');
 zoom.className=shot.className;zoom.src=shot.src;
 original.showModal();
};
original.onclick=()=>original.close();
const loadScript=src=>new Promise((resolve,reject)=>{
 const tag=document.createElement('script');
 tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
});
async function loadDream(){
 if(loaded)return;
 loaded=true;
 try{
  await loadScript('scene-assets.js');
  $('.load').style.backgroundImage='url('+window.LUNORA.sky+')';
  await loadScript('dream.bundle.js');
  if(!window.aimAt)throw Error('WebGL unavailable');
  window.aimAt(choice);
 }catch{
  $('.load').classList.add('still');
 }
}
function setToggle(id,on){$('#'+id).setAttribute('aria-pressed',String(on))}
$('#save').onclick=()=>{
 save=!save;setToggle('save',save);
 $('.choices button:nth-child(2)').disabled=!save;inspect(false);choose(save?1:0);
};
$('#day').onclick=()=>{day=!day;setToggle('day',day);backgrounds()};
$('#pad').onclick=()=>{controller=!controller;setToggle('pad',controller);moves()};
$('#empty').onclick=()=>{empty=!empty;setToggle('empty',empty);tab=0;sel[0]=0;journal()};
function controls(){
 const show=mode==='hud'&&tuning;
 $('.hudPanel').hidden=!show;
 document.querySelector('main').classList.toggle('editing',show);
 setToggle('tune',show);
}
$('#tune').onclick=()=>{tuning=!tuning;controls()};
$('#full').onclick=async()=>{
 if(stage.requestFullscreen){
  try{await stage.requestFullscreen();return}catch{}
 }
 document.body.classList.toggle('expanded');
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.body.classList.remove('expanded');
});
function route(){
 window.scrollTo(0,0);
 mode=location.hash.slice(1);
 if(!screens.includes(mode))mode='menu';
 for(const name of screens)$('#'+name).hidden=name!==mode;
 for(const link of all('nav a')){
  const active=link.hash==='#'+mode;
  link.classList.toggle('active',active);
  if(active)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 for(const id of ['day','pad','tune'])$('#'+id).hidden=mode!=='hud';
 $('#save').hidden=mode!=='menu';
 $('#empty').hidden=mode!=='journal';
 setToggle('save',save);setToggle('day',day);setToggle('pad',controller);setToggle('empty',empty);
 controls();
 if(mode!=='hud')hudStudy.stop();
 if(mode==='menu'){inspect(false);choose(choice);loadDream()}
 if(mode==='hud'){backgrounds();moves()}
 if(mode==='journal')journal();
}
window.addEventListener('hashchange',route);
solo(false);
route();
