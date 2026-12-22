const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],path=k=>'frames/'+k+'.webp';
const screens=all('nav a').map(a=>a.hash.slice(1));
let mode='menu',choice=0,tab=0,sel=[0,0,0,0],empty=false,save=false,day=false,readMode=false;
function inspect(v){for(const s of ['.choices','.logo','#menu .keyline','.shade'])$(s).hidden=v}
let side=false, controller=false, count=0, flashTimer;
const hudStudy=mountDreamHUD($('#hud'),$('.hudPanel'),true);
const quests=[
 {title:'The Backyard Well',group:'Main Quests',feather:'feather.svg',art:path('W001'),goal:'Find the Stillness Echo Light.',description:'A glimmer of Stillness lingers near the old well. Follow its glow through the backyard.'},
 {title:'Matchi Matchi',group:'Side Quests',feather:'silver-quill.svg',art:'play/match/front.webp',goal:'Follow the light to the stall.',description:'A warm lantern shines between the cherry trees. The merchant has something brewing for me.'}
];
const questTab=3;
function showTrackedQuest(){
 const button=$('#trackedQuest'),q=quests[Number(side)];
 button.textContent=q.goal;
 button.classList.toggle('is-side',side);
 button.setAttribute('aria-label',q.goal+' Open Quests');
}
showTrackedQuest();
function track(v){
 side=v;if(mode==='hud')hudWorld.track(side,day);
 showTrackedQuest();
}
function openQuests(){
 tab=questTab;sel[tab]=Number(side);
 location.hash='journal';
}
$('#trackedQuest').onclick=openQuests;
function showOrbs(total=count,gain=0){
 clearTimeout(flashTimer);
 $('#balance').textContent=total;
 $('#gain').textContent=gain?'+'+gain:'';
 $('.orb').classList.toggle('gain',gain>0);
 if(gain)flashTimer=setTimeout(()=>showOrbs(total),2500);
}
$('.orb').onclick=()=>showOrbs(++count,1);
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
function questRecord(){
 const i=sel[tab],q=quests[i];
 $('#painting').className='';
 $('#painting').style.backgroundImage='url('+q.art+')';
 $('#list').innerHTML=quests.map((row,j)=>'<h3>'+row.group+'</h3><button aria-pressed="'+(j===i)+'" aria-current="'+(j===Number(side))+'" class="'+(j===i?'selected':'')+'"><img alt="" src="'+row.feather+'">'+row.title+'</button>').join('');
 all('#list button').forEach((b,j)=>b.onclick=()=>{sel[tab]=j;journal();$('#stage').focus({preventScroll:true})});
 $('#record').innerHTML='<small class="'+(i?'is-side':'')+'">'+(i?'Side quest':'Main quest')+'</small><h2>'+q.title+'</h2><p>'+q.description+'</p><p class="objective'+(i?' is-side':'')+'">'+q.goal+'</p>';
 $('#record').scrollTop=0;
 $('#read').hidden=false;
 $('#read').disabled=i===Number(side);
 journalKeys();
}
function journal(read=false){
 readMode=read;$('#journal').classList.toggle('reading',read);
 $('#journal').classList.toggle('quests',tab===questTab);
 before([empty?'W002':'W005','W007','W004','W005'][tab]);
 all('.tabs button').forEach((b,j)=>b.classList.toggle('active',tab===j));
 if(tab===questTab)return questRecord();
 $('#read').disabled=false;
 const i=sel[tab],rows=pages[tab],f=empty?0:7,need=n=>!tab&&3*(n+1)>f,locked=need(i)||rows[i][0]==='???';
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
 $('#record').scrollTop=0;$('#read').hidden=locked;journalKeys();
 const el=$('#list .selected');if(el&&!read)$('#list').scrollTop=el.offsetTop-$('#list').firstElementChild.offsetTop-$('#list').clientHeight*.45;
}
all('.tabs button').forEach((b,j)=>b.onclick=()=>{tab=j;journal();$('#stage').focus({preventScroll:true})});
$('#read').onclick=()=>{
 if(tab!==questTab)return journal(!readMode);
 track(sel[tab]===1);
 journal();
 $('#stage').focus({preventScroll:true});
};
$('#back').onclick=()=>readMode?journal():restoreScene(bookReturn);
function journalAction(){
 return tab===questTab?($('#read').disabled?'Tracked':'Track'):readMode?'List':'Read';
}
function changeJournal(k,step){
 if(step&&readMode)$('#record').scrollBy(0,step*60);
 else if(step){const n=(tab===questTab?quests:pages[tab]).length;sel[tab]=(sel[tab]+step+n)%n;journal()}
 if(k==='ArrowRight'||k==='ArrowLeft'){
  const n=all('.tabs button').length;
  tab=(tab+(k==='ArrowRight'?1:-1)+n)%n;journal()
 }
 if(k==='Enter'&&!$('#read').hidden)$('#read').click();
 if(k==='Escape')$('#back').click();
}

// The menu uses the four camera poses authored for the original 3D scene.
const menuItems=['gamemode','hud','saves','settings','gallery','library','quit'];
const wrapMenu=i=>(i+menuItems.length)%menuItems.length;
const aimMenu=i=>window.aimAt?.([0,1,1,2,2,2,3][i]);
function choose(i){
 if(i===1&&!save)return;
 choice=i;
 all('.choices button').forEach((el,j)=>{el.classList.toggle('selected',i===j);el.setAttribute('aria-pressed',String(i===j))});
 aimMenu(i);
 if(mode==='menu')before(['E004','E001','E001','E007','E007','E007','E006'][i]);
}
const library=(()=>{
 const menu=$('#menu'),choices=$('.choices');
 choices.children[1].insertAdjacentHTML('afterend','<button>Load Save</button>');
 choices.lastElementChild.insertAdjacentHTML('beforebegin','<button>Backgrounds</button><button>Music Library</button>');
 const music=new Audio(),background=document.createElement('div'),drawer=document.createElement('section');
 background.className='ml-bg';drawer.className='ml-library';drawer.hidden=true;
 menu.insertBefore(background,$('#menu .shade'));menu.append(drawer);
 const worlds=[
  ['Moonlight',''],['Real Hub','story/title.webp'],['Dream Hub','story/dream.webp'],['Nightmare','story/nightmare.webp'],['ELAR','petting/elar.webp']
 ];
 const titles=['Dream Waltz','Days Gone By'];
 const libraryNames={saves:'Load Save',gallery:'Backgrounds',library:'Music Library'};
 let section=null,index=0,bg=0,track=-1,completed=false,chapter=false,audioError=false;
 const art=n=>'play/collections/cover'+(n+1)+'.webp';
 const locked=i=>section==='library'?i>=titles.length:section==='gallery'?i>1&&!save:false;
 function setScene(i){
  background.style.backgroundImage=i?'url(play/'+worlds[i][1]+')':'';
  background.classList.toggle('active',i>0);
 }
 function labels(){
  if(section==='gallery')return worlds.map(([title])=>title);
  if(section==='library')return Array.from({length:8},(_,n)=>titles[n]||'Undiscovered');
  return chapter?['Prologue','Chapter I']:['Slot 01','Chapter Select'];
 }
 function saveChanged(){
  if(!save){
   completed=false;
   if(chapter){chapter=false;index=1}
   if(bg>1){bg=0;setScene(bg)}
  }
  render();
 }
 function close(){
  if(!section)return;
  music.pause();music.removeAttribute('src');music.load();
  section=null;drawer.hidden=true;drawer.replaceChildren();
  choices.inert=false;menu.classList.remove('has-library');
  track=-1;setScene(bg);
 }
 function render(){
  if(!section)return;
  const vinyl=section==='library',gallery=section==='gallery',blocked=locked(index);
  const title=labels()[index];
  let preview,verb='Select',help='';
  if(vinyl){
   const playing=track===index&&!music.paused;
   verb=playing?'Pause':'Play';
   preview='<div class="ml-sleeve'+(playing?' playing':'')+'">'+
     '<div class="ml-disc"></div>'+(blocked?'<i>✧</i>':'<img alt="" src="'+art(index)+'">')+'</div>';
   help=blocked?'Find this record in a dream.':audioError?'Audio unavailable':playing?'Now playing · Lunora':'Lunora';
  }else if(gallery){
   setScene(blocked?bg:index);
   verb=index===bg?'Selected':'Apply';
   preview='';
   help=blocked?'Visit this place to reveal its sky.':index===bg?'Current background':'';
  }else{
   const hasSave=save||completed;
   verb=chapter?'Start':index?'Open':'Load';
   help=chapter?'New Game Plus':index?(completed?'New Game Plus':'Complete the story to unlock.'):(hasSave?'Chapter I  ·  The First Path':'No save found');
   preview='<div class="ml-save" style="background-image:url('+(chapter&&index===0?'play/story/road.webp':'frames/W001.webp')+')"></div>';
  }
  const disabled=blocked||section==='saves'&&!chapter&&(index===1?!completed:!save);
  drawer.innerHTML='<header><h2>'+(chapter?'Chapter Select':libraryNames[section])+'</h2></header>'+
   '<div class="ml-entries">'+labels().map((t,i)=>'<button data-entry="'+i+'" aria-pressed="'+(i===index)+'" class="'+(locked(i)?'ml-locked':'')+'">'+
    (vinyl?'<small>'+String(i+1).padStart(2,'0')+'</small>':'')+t+(gallery&&bg===i?' ✧':'')+'</button>').join('')+'</div>'+
   '<div class="ml-preview">'+preview+'<h3>'+(blocked?'':title)+'</h3><p>'+help+'</p></div>'+
   '<div class="keyline"><span>'+promptIcon(['ArrowUp','ArrowDown'],'vertical')+' Move</span>'+
   (disabled?'':'<button data-ml="Enter">'+promptIcon('Enter',0)+verb+'</button>')+
   (section==='saves'&&!chapter?'<button data-ml="r">'+promptIcon('R',2)+(completed?'First visit':save?'Story complete':'Sample save')+'</button>':'')+
   '<button data-ml="Escape">'+promptIcon('Esc',1)+' Back</button></div>';
 }
 function open(name){
  section=name;chapter=false;index=section==='gallery'?bg:0;
  if(!save)completed=false;
  choices.inert=true;menu.classList.add('has-library');drawer.hidden=false;
  uiFocus();render();
 }
 function key(k){
  if(k==='Escape'){
   if(chapter){chapter=false;index=1;render()}else close();
   return true;
  }
  if(k==='r'||k==='R'){
   if(section==='saves'&&!chapter){
    if(completed){completed=false;$('#save').click();choose(2)}
    else if(save)completed=true;
    else setSave();
    render();
   }
   return true;
  }
  if(/^Arrow/.test(k)){
   const n=labels().length;
   index=(index+(/Up|Left/.test(k)?-1:1)+n)%n;render();return true;
  }
  if(k!=='Enter'&&k!==' ')return false;
  if(locked(index))return true;
  if(section==='gallery'){bg=index;setScene(bg);render()}
  else if(section==='library'){
   audioError=false;
   if(track!==index){
    music.src='play/collections/vinyl'+(index+1)+'.mp3';
    track=index;
   }else if(!music.paused){music.pause();render();return true}
   const prefs=window.lunorisSettings.values;
   music.volume=prefs.Muted?0:prefs.MasterVolume*prefs.MusicVolume/10000;
   music.play().then(render,()=>{audioError=true;render()});
  }else if(chapter){
   const chapterId=index;close();
   if(chapterId===0){views.story.select('chapter');openView('story')}else openView('hud');
  }else if(index===1&&completed){chapter=true;index=0;render()}
  else if(index===0&&save){close();openView('hud')}
  return true;
 }
 drawer.onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.entry!==undefined){index=+btn.dataset.entry;render();key('Enter')}
  else key(btn.dataset.ml);
  uiFocus();
 };
 drawer.onpointermove=e=>{
  const btn=e.target.closest('[data-entry]');
  if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&btn&&+btn.dataset.entry!==index){
   index=+btn.dataset.entry;render();
  }
 };
 music.onended=render;
 return {open,close,key,saveChanged,get active(){return !!section},device:render,
 pad:i=>key(({0:'Enter',1:'Escape',2:'r',9:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'})[i]||'')};
})();

let previewPad=false,detectedPad='Xbox';
const icons=window.LunorisKeys;
function promptIcon(key,button){
 if(controller)return icons.pad(button,views.settings.style());
 return Array.isArray(key)?'<span class="lk-sequence">'+key.map(icons.key).join('')+'</span>':icons.key(key);
}
function moves(){
 const binding=action=>views.settings.bindingRaw(controller,action);
 const walk=promptIcon(['Move forward','Move left','Move back','Move right'].map(binding),'LS');
 const mapped=['Retro Pulse',controller?'Sprint (toggle)':'Sprint (hold)','Jump','Dodge','Attack'].map(binding);
 const art=[walk,...mapped.map(value=>promptIcon(value,value))];
 $('#moves').innerHTML=['Move','Pulse','Sprint','Jump','Dodge','Combat'].map((a,i)=>'<span>'+art[i]+' '+a+'</span>').join('');
}
function journalKeys(){
 const keys=[promptIcon(['ArrowLeft','ArrowRight'],'horizontal'),promptIcon(['ArrowUp','ArrowDown'],'vertical'),promptIcon('Enter',0),promptIcon('Esc',1)];
 const labels=['Section','Select',journalAction(),'Back'];
 if($('#read').disabled)keys[2]='';
 all('#journal .keyline > *').forEach((el,i)=>el.innerHTML=keys[i]+' '+labels[i]);
}
function usePad(active,force=false){
 if(!force&&active===controller)return;
 controller=active;setToggle('pad',active);
 if(mode==='hud'){moves();hudWorld.device()}
 if(mode==='menu'){menuKeys();library.device()}
 if(mode==='journal')journalKeys();
 views[mode]?.device?.(active);
}
function uiFocus(){ $('#stage').focus({preventScroll:true}) }
function action(k){
 const step=k==='ArrowUp'?-1:k==='ArrowDown'?1:0;
 if(mode==='menu'){
  if(library.active)return library.key(k);
  if(step){inspect(false);let i=wrapMenu(choice+step);choose(i===1&&!save?wrapMenu(i+step):i)}
  if(k==='Enter')$('.choices').hidden?inspect(false):selectMenu(choice);
  if(k===' ')inspect(!$('.choices').hidden);
  if(k==='Escape')inspect(false);
 }
 if(mode==='journal')changeJournal(k,step);
 if(mode==='hud'){
  if(k==='Escape'||k==='p'||k==='P')return openView('pause');
  if(k==='j'||k==='J')return openView('journal');
  hudStudy.handle(k);if(k==='Enter')openQuests();
 }
}
function inWorld(scene=mode){return ['hud','events','combat','exploration'].includes(scene)}
let viewHold=null;
function cancelViewHold(){viewHold=null}
function heldView(pressed,t){
 if(!viewHold)return;
 if(mode!==viewHold.scene||document.hidden||original.open||guide.open){cancelViewHold();return}
 if(t-viewHold.start>=460){
  cancelViewHold();window.openEchoJournal(mode==='events'?views.events.echoEntry?.():null);
 }else if(!pressed){cancelViewHold();openMap()}
}
window.addEventListener('blur',cancelViewHold);
window.addEventListener('keydown',e=>{
 if(original.open||guide.open||e.defaultPrevented)return;
 if(transitioning){e.preventDefault();return}
 if((e.altKey||e.ctrlKey||e.metaKey)&&!(mode==='minigames'&&e.ctrlKey&&!e.altKey&&!e.metaKey&&['Control','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Shift',' '].includes(e.key))){
  if((mode==='settings'||mode==='lucid-rush')&&['Control','Alt','Meta'].includes(e.key)&&views[mode].key(e))e.preventDefault();
  return;
 }
 const k=e.key;
 if(e.target.closest('#petTools select,#companionTools select')&&!['Escape','Tab'].includes(k))return;
 if(e.target.closest('header,.meta,#pauseLooks,.hudPanel,#matchTools,#petTools,#companionTools,#combatTools,#exploreTools,#collectionTools,#miniTools,#eventTools,#storyTools,#voidTools')&&(k==='Enter'||k===' '))return;
 if(e.target.closest('.hudPanel input')&&k!=='Escape')return;
 if(e.repeat&&['Enter','Escape',' '].includes(k))return e.preventDefault();
 if(!previewPad)usePad(false);
 if(mode==='menu'&&library.active){if(library.key(k))e.preventDefault();return}
 if(inWorld()&&['m','j','p'].includes(k.toLowerCase())){
  e.preventDefault();if(e.repeat)return;
  if(k.toLowerCase()==='m')return openMap();
  if(k.toLowerCase()==='p')return openView('pause');
  return window.openEchoJournal(mode==='events'?views.events.echoEntry?.():null);
 }
 if(mode==='journal'&&k.toLowerCase()==='j'){e.preventDefault();if(!e.repeat)restoreScene(bookReturn);return}
 if(mode==='journal'&&tab===questTab&&['PageUp','PageDown'].includes(k)){
  e.preventDefault();
  const record=$('#record');
  record.scrollBy(0,record.clientHeight*(k==='PageUp'?-.8:.8));
  return;
 }
 if(mode==='hud'&&hudWorld.key(e)){e.preventDefault();return}
 if(views[mode]){
  if(views[mode].key(e)){e.preventDefault();if(k.startsWith('Arrow'))uiFocus()}
  return;
 }
 if(k==='Enter'&&e.target.closest('a,button,input')&&!e.target.closest('.choices'))return;
 if(mode==='hud'&&e.repeat&&k.toLowerCase()==='c')return;
 if(mode==='hud'&&(/^[123hHcCpPjJ]$/.test(k)||k===' '&&!e.target.closest('button,input,a'))){
  e.preventDefault();action(k);return;
 }
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','Escape'].includes(k)||(mode==='menu'&&k===' ')){
  e.preventDefault();if(k.startsWith('Arrow'))uiFocus();action(k);
 }
});
$('#stage').addEventListener('pointermove',e=>{
 if(!previewPad&&controller&&(e.movementX||e.movementY)&&e.pointerType==='mouse')usePad(false);
});
function onPress(i){
 if(transitioning)return;
 if(original.open){if([0,1,9].includes(i))original.close();return}
 if(guide.open){
  if(i===1||i===9)guide.close();
  if(i===0)document.activeElement?.click();
  if(i>=12&&i<=15)pickDevice(i===12||i===14?-1:1);
  return;
 }
 usePad(true);
 if(inWorld()&&i===9){cancelViewHold();return openView('pause')}
 if(inWorld()&&i===8){viewHold={scene:mode,start:performance.now()};return}
 if(mode==='journal'&&i===9)return openView('pause');
 if(mode==='journal'&&i===8)return restoreScene(bookReturn);
 if(mode==='menu'&&library.active){library.pad(i);return}
 if(mode==='hud'&&hudWorld.pad(i))return;
 if(views[mode]?.pad(i))return;
 if(i===9){
  if(mode==='hud')openView('pause');
  else if(mode==='settings'||mode==='gamemode')views[mode].pad(1);
  else if(mode==='menu')action(' ');
  return;
 }
 if(i===4||i===5){openView(screens[(screens.indexOf(mode)+(i===4?-1:1)+screens.length)%screens.length]);return}
 if(i===8){
  if(mode==='hud')$('#tune').click();
  else solo(!wide);
  return;
 }
 if(i===3){solo(!wide);return}
 if(mode==='menu'&&i===1){action(' ');return}
 if(mode==='hud'){
  if(i===6||i===7)hudStudy.changeHope(i===6?-1:1);
  if(i===10)hudStudy.changeShape();
 }
 if(i===2){document.querySelector('#actions button:not([hidden])')?.click();return}
 const k=({0:'Enter',1:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'})[i];
 if(k)action(k);
}
let last=[],held=[];
function pad(t){
 requestAnimationFrame(pad);
 if(document.hidden||!document.hasFocus()||!navigator.getGamepads)return;
 const p=[...navigator.getGamepads()].find(Boolean);
 if(!p){cancelViewHold();views[mode]?.analog?.(null,t);last=[];return}
 const style=/dualsense|dualshock|playstation|054c|wireless controller/i.test(p.id||'')?'PlayStation':'Xbox';
 if(detectedPad!==style){
  detectedPad=style;
  views.settings.refreshStyle();
  if(controller)usePad(true,true);
 }
 const cur=Array.from({length:17},(_,i)=>!!p.buttons[i]?.pressed);
 if(!guide.open&&!original.open){
  const x=p.axes[2]||0,y=p.axes[3]||0;
  if(mode==='journal'&&tab===questTab&&Math.abs(y)>.35)$('#record').scrollBy(0,8*y);
  views[mode]?.stick?.(x,y);
  if(mode==='hud'){
   cur[18]=x<-.65;cur[19]=x>.65;cur[20]=y<-.65&&Math.abs(x)<.65;cur[21]=y>.65&&Math.abs(x)<.65;
  }
 }
 if(style==='PlayStation'&&p.buttons[17]?.pressed)cur[8]=true;
 heldView(cur[8],t);
 if(views[mode]?.analog){
  if(p.axes.some(x=>Math.abs(x)>.18))usePad(true);
  views[mode].analog(guide.open||original.open?null:p,t);
 }else [-p.axes[1],p.axes[1],-p.axes[0],p.axes[0]].forEach((v,i)=>cur[i+12]||=v>.65);
 cur.forEach((v,i)=>{
  if(!v)return;
  if(!last[i]){onPress(i);held[i]=t+420}
  else if(i>=12&&i<=15&&t>=held[i]&&mode==='settings'){
   held[i]=t+105;
   if(!original.open&&!$('#settings .ls-overlay:not([hidden])'))onPress(i);
  }
 });
 last=cur;
}
requestAnimationFrame(pad);

let loaded=false,tuning=true;
const stage=$('#stage');
const original=$('#original');
const guide=$('#guide');
let wide=false,source='unreal',lastFrame='E004',lastRoute='menu',pauseProgress=true,settingsReturn='menu';
const unityMap={D004:'U067',E003:'U006',E001:'U009',E004:'U009',E007:'U009',E006:'U009',F002:'U015',F006:'U036',F012:'U036',F007:'U052',R002:'U076'};
Object.assign(unityMap,{W006:'U027','mm-toast':'U032',F025:'U060'});
const prefabs={F035:'U069',A202:'U096',F034:'U075',F030:'U013','focus-hope':'U013',F024:'U112',A137:'U112',A138:'U112','feed-hud':'U116','feed-hope':'U116','feed-joy':'U116','feed-stillness':'U116'};
Object.assign(unityMap,prefabs);
Object.assign(unityMap,{F010:'U026',F022:'U058',A169:'U138',A170:'U138',A171:'U138'});
Object.assign(unityMap,{F020:'U019',F023:'U091',A123:'U038'});
for(const id of ['unreal','unity'])$('#'+id).onclick=()=>{source=id;before(lastFrame)};
function before(key){
 lastFrame=key;
 const unity=mode==='hud'&&key==='F025'?'U061':unityMap[key];
 const useUnity=!!unity&&source==='unity';
 $('#unity').textContent=prefabs[key]||['W006','F025','mm-toast','A123','F020','F023'].includes(key)?'Unity prefab':'Unity';
 $('#unreal').textContent=key==='U136'?'Unity · legacy prefab':mode==='journal'&&tab===questTab?'Unreal · Journal overview':key==='pet-field'?'Unreal · Field view':key==='focus-hope'?'Unreal · Echo focus':'Unreal';
 if(mode==='journal')$('#empty').hidden=tab!==0;
 $('#unity').hidden=!unity;
 $('#unreal').disabled=!unity;
 setToggle('unity',useUnity);setToggle('unreal',!useUnity);
 if(useUnity)key=unity;
 const shot=$('#oldImg');
 if(shot.getAttribute('src')===path(key))return;
 shot.src=path(key);
 shot.className=['A137','A138','focus-hope','feed-hud'].includes(key)?'cp-viewport':useUnity||key==='U136'||key==='A037'||key.startsWith('mm-')||key.startsWith('feed-')||key==='pet-field'?'day':key.startsWith('E')?'home':key==='W008'?'photo':'';
 shot.alt=$('#original img').alt=key==='U136'?'Unity · legacy prefab':useUnity?'Unity UI preview':'Unreal capture';
}
function solo(value){
 wide=value;
 $('#compare').classList.toggle('solo',wide);
 const button=$('#solo');
 button.title=wide?'Compare side by side':'Expand concept';
 button.setAttribute('aria-label',button.title);
 setToggle('solo',wide);
}
$('#solo').onclick=()=>{solo(!wide);uiFocus()};
$('#openOld').onclick=$('#old').onclick=()=>{
 const shot=$('#oldImg'),zoom=$('#original img');
 zoom.className=shot.className;zoom.src=shot.src;
 original.showModal();
};
original.onclick=()=>original.close();
const loadScript=src=>new Promise((resolve,reject)=>{
 const tag=document.createElement('script');
 tag.src=src.split('?')[0]+'?v=32';tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
});
let assetsPromise,dreamReady,transitioning=false;
function assets(){
 return assetsPromise ||= loadScript('scene-assets.js').then(()=>window.LUNORA);
}
function loadDream(){
 return dreamReady ||= prepareDream();
}
async function prepareDream(){
 loaded=true;
 try{
  await assets();
  $('.load').style.backgroundImage='url('+window.LUNORA.sky+')';
  await loadScript('dream.bundle.js');
  if(!window.aimAt)throw Error('WebGL unavailable');
  aimMenu(choice);
 }catch{
  $('.load').classList.add('still');
 }
}
async function titleToMenu(){
 if(transitioning)return;
 transitioning=true;
 const menu=$('#menu');
 menu.hidden=false;menu.classList.add('incoming');
 menuKeys();inspect(false);choose(save?1:0);
 const live=()=>mode==='story'&&$('#story').dataset.scene==='title';
 try{
  await loadDream();
  const canvas=$('#cosmos');
  if(live()&&!canvas.dataset.presented&&!$('.load').classList.contains('still')){
   await new Promise(resolve=>{
    const done=()=>{clearTimeout(timer);canvas.removeEventListener('firstframe',done);resolve()};
    const timer=setTimeout(done,3800);
    canvas.addEventListener('firstframe',done);
   });
  }
  if(!live())return;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(!live())return;
  const duration=views.settings.getValue('AntiMotionSickness')||matchMedia('(prefers-reduced-motion: reduce)').matches?100:760;
  await menu.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in-out'}).finished;
  if(live())openView('menu');
 }finally{
  transitioning=false;menu.classList.remove('incoming');
  if(mode!=='menu'&&location.hash!=='#menu')menu.hidden=true;
 }
}
function setToggle(id,on){$('#'+id).setAttribute('aria-pressed',String(on))}
$('#save').onclick=()=>{
 if(mode==='pause'){
  pauseProgress=!pauseProgress;setToggle('save',pauseProgress);
  views.pause.progress();return;
 }
 save=!save;setToggle('save',save);
 $('.choices button:nth-child(2)').disabled=!save;inspect(false);choose(save?1:0);
 library.saveChanged();
};
$('#day').onclick=()=>{day=!day;setToggle('day',day);backgrounds();hudWorld.track(side,day)};
$('#pad').onclick=()=>{previewPad=!controller;usePad(previewPad);uiFocus()};
function pickDevice(delta){
 const options=all('#devices button');
 const i=options.indexOf(document.activeElement);
 options[(i+delta+options.length)%options.length].focus();
}
function openGuide(){
 if(!$('#devices').children.length){
  const rows=[
   ['Esc',...Array.from({length:12},(_,i)=>'F'+(i+1)),'PrintScreen','ScrollLock','Pause'],
   ['Tilde',...'1234567890','Minus','Equals','Backspace','Insert','Home','PageUp'],
   ['Tab',...'QWERTYUIOP','BracketLeft','BracketRight','Backslash','Delete','End','PageDown'],
   ['CapsLock',...'ASDFGHJKL','Semicolon','Quote','Enter'],
   ['Shift',...'ZXCVBNM','Comma','Period','Slash','ArrowUp'],
   ['Ctrl','Meta','Alt','Space','ArrowLeft','ArrowDown','ArrowRight'],
   ['NumLock',...Array.from({length:10},(_,i)=>'Numpad'+i),'NumpadDivide','NumpadMultiply','NumpadSubtract','NumpadAdd','NumpadEnter','NumpadDecimal'],
   ['Mouse 1','Mouse 2','Mouse 3','Mouse 4','Mouse 5','Wheel','Wheel Up','Wheel Down']
  ];
  const inputs=rows.map(row=>'<span>'+row.map(icons.key).join('')+'</span>').join('');
  const buttons=[0,1,2,3,4,5,6,7,8,9,12,13,14,15,'horizontal','vertical','LS','RS',10,11];
  $('#devices').innerHTML=['Keyboard & mouse','Xbox','PlayStation'].map((name,i)=>{
   const symbols=i?'<span>'+buttons.map(n=>icons.pad(n,name)).join('')+'</span>':inputs;
   return '<button aria-label="'+name+'"><b>'+name+'</b>'+symbols+'</button>';
  }).join('');
  all('#devices button').forEach((b,i)=>b.onclick=()=>{
   if(i)views.settings.setStyle(i===1?'Xbox':'PlayStation');
   previewPad=i>0;usePad(previewPad,true);
   guide.close();uiFocus();
  });
 }
 const devices=all('#devices button'),index=controller?(views.settings.style()==='PlayStation'?2:1):0;
 devices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 guide.showModal();devices[index].focus({preventScroll:true});guide.scrollTop=0;
}
$('#keys').setAttribute('aria-haspopup','dialog');
$('#keys').onclick=openGuide;
$('#closeGuide').onclick=()=>guide.close();
guide.onclick=e=>{if(e.target===guide)guide.close()};
guide.onkeydown=e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pickDevice(e.key==='ArrowDown'?1:-1)}
};
$('#empty').onclick=()=>{empty=!empty;setToggle('empty',empty);tab=0;sel[0]=0;journal()};
function controls(){
 const show=mode==='hud'&&tuning;
 $('.hudPanel').hidden=!show;
 document.querySelector('main').classList.toggle('editing',show);
 $('#compare').classList.toggle('pausing',mode==='pause');
 setToggle('tune',show);
}
$('#tune').onclick=()=>{tuning=!tuning;controls()};
$('#full').onclick=async()=>{
 // Browsers force the fullscreen element to fill the viewport. Fit the scene inside it.
 const player=stage.parentElement;
 if(!document.body.classList.contains('expanded')&&player.requestFullscreen){
  try{await player.requestFullscreen();uiFocus();return}catch{}
 }
 document.body.classList.toggle('expanded');
 uiFocus();
};
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||(!document.fullscreenElement&&!document.body.classList.contains('expanded')))return;
 e.preventDefault();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 document.body.classList.remove('expanded');
});
function changed(name,value){
 if(name==='AntiMotionSickness')stage.classList.toggle('reduceMotion',value);
 if(name==='CompanionLabels')views['pet-status'].labels(value);
 if(name==='Brightness')stage.style.setProperty('--brightness',.4+value*1.2);
 if(name==='HUDScale')stage.style.setProperty('--hudScale',value);
 if(name==='SubtitleSize'){
  $('.bark').style.fontSize=({Small:'1.28cqw',Medium:'',Large:'2cqw'})[value];
  $('#dialogue').style.setProperty('--mm-type',({Small:.84,Medium:1,Large:1.23})[value]);
 }
 if(name==='SubtitleBackground')for(const el of all('.bark,#dialogue'))el.classList.toggle('unshaded',!value);
 if(name==='ReduceFlashes')stage.classList.toggle('reduceFlashes',value);
}
function setSave(){
 save=true;$('.choices button:nth-child(2)').disabled=false;setToggle('save',true);
}
let pauseReturn='hud',mapReturn=null,bookReturn='hud',returning=false;
// Keep the original Collection list, with the pickup shown only on a direct link.
const echoEntry=pages[2][0];
window.openEchoJournal=entry=>{
 if(entry&&['Stillness','Hope','Joy'].includes(entry.emotion)){
  tab=2;sel[tab]=0;
  const count=entry.emotion==='Stillness'?' '+entry.count+' of 3':'';
  pages[2][0]=[echoEntry[0],echoEntry[1],entry.emotion+' Echo Light'+count,...echoEntry.slice(2)];
 }
 openView('journal');
};
function dreamLocation(scene){
 if(scene==='pause')return views.pause.dreamLocation();
 if(scene==='combat')return false;
 if(scene==='events')return !$('#events').classList.contains('ev-night');
 if(scene==='exploration')return views.exploration.dreamLocation();
 return day;
}
function restoreScene(name){
 returning=true;openView(name);
}
function openMap(){
 if(mode==='exploration')return views.exploration.toggleMap();
 mapReturn=mode;
 views.exploration.select('map',dreamLocation(mode)?0:1);
 openView('exploration');
}
function closeMap(){
 if(!mapReturn)return false;
 const from=mapReturn;mapReturn=null;restoreScene(from);return true;
}
function openView(name){
 if(name==='resume')return restoreScene(pauseReturn);
 if(name==='pause'&&inWorld())pauseReturn=mode;
 if(name==='pause'&&mode==='journal'&&inWorld(bookReturn))pauseReturn=bookReturn;
 if(name==='journal')bookReturn=mode;
 if(name==='quit'){views.story.select('title');name='story'}
 if(name==='respawn'){hudStudy.respawn();name='hud'}
 if(name==='hud')setSave();
 location.hash=name;
}
function start(id){
 $('#hud').classList.toggle('immersive',id==='immersive');
 count=0;showOrbs();views.combat.resetRewards();track(false);day=false;
 views.story.newGame();openView('story');
}
let petModule;
function petScene(){
 return petModule||=loadScript('play/petting/scene.js?v=10').catch(err=>{petModule=null;throw err});
}
const shared={before,padMode:()=>controller,assets,prompt:promptIcon,autoStyle:()=>detectedPad,petScene,closeMap,toMenu:titleToMenu,holdMode:()=>views.settings.holdMode()};
const hudWorld=window.createHudWorld($('#hud'),$('.hudPanel'),shared);
const views={
 void:window.createVoid($('#void'),$('#voidTools'),{...shared,focus:uiFocus,go:openView,loadScript}),
 story:window.createStory($('#story'),$('#storyTools'),{...shared,focus:uiFocus,go:openView,loadScript,settings:()=>views.settings}),
 events:window.createEvents($('#events'),$('#eventTools'),{...shared,focus:uiFocus,go:openView,loadScript,
   binding:(pad,action)=>views.settings.bindingRaw(pad,action),hud:()=>hudStudy.encounter()}),
 collections:window.createCollections($('#collections'),$('#collectionTools'),{...shared,focus:uiFocus,go:openView,loadScript}),
 minigames:window.createMiniGames($('#minigames'),$('#miniTools'),{...shared,focus:uiFocus,go:openView,loadScript}),
 exploration:window.createExploration($('#exploration'),$('#exploreTools'),{...shared,focus:uiFocus,go:openView,loadScript,
   binding:(pad,action)=>views.settings.bindingRaw(pad,action),
   hud:()=>hudStudy.encounter()}),
 combat:window.createCombat($('#combat'),$('#combatTools'),{...shared,focus:uiFocus,loadScript,
   previewOrb:gain=>showOrbs(count+gain,gain),
   binding:(pad,action,group)=>views.settings.bindingRaw(pad,action,group),
   toggleHold:()=>views.settings.holdMode()==='Toggle',
   hud:()=>hudStudy.encounter(),rush:()=>hudWorld.encounter()}),
 petting:window.createPetting($('#petting'),$('#petTools'),{...shared,loadScript,focus:uiFocus}),
 ...window.createCompanions($('#companionTools'),{...shared,focus:uiFocus,
   previous:()=>openView(screens[screens.indexOf(mode)-1]),
   binding:(pad,action,group)=>views.settings.bindingRaw(pad,action,group),
   pet:(animal,level,hub)=>{views.petting.select(animal,level,hub);openView('petting')}}),
 ...window.createShowcases($('#matchTools'),{...shared,loadScript,
   binding:(pad,group,action)=>views.settings.bindingRaw(pad,action,group)}),
 pause:window.createPause($('#pause'),{...shared,go:openView,photo:()=>{views.collections.select("photo");openView("collections")},progress:()=>({day:dreamLocation(pauseReturn),orbs:count,show:pauseProgress})},$('#pauseLooks')),
 gamemode:window.createGameMode($('#gamemode'),{...shared,back:()=>openView('menu'),start}),
 settings:window.createSettings($('#settings'),{...shared,back:()=>openView(settingsReturn),changed})
};
function selectMenu(i){
 if(transitioning||i===1&&!save)return;
 choose(i);
 const item=menuItems[i];
 if(['library','gallery','saves'].includes(item))return library.open(item);
 openView(item);
}
all('.choices button').forEach((el,i)=>{
 for(const e of ['pointerenter','focus'])el.addEventListener(e,()=>choose(i));
 el.onclick=()=>selectMenu(i);
});
$('#cosmos').onclick=()=>inspect(!$('.choices').hidden);
function menuKeys(){
 $('#menu .keyline').innerHTML='<span>'+promptIcon(['ArrowUp','ArrowDown'],'vertical')+' Move</span><span>'+promptIcon('Enter',0)+' Select</span><button>'+promptIcon('Space',1)+' Camera</button>';
 $('#menu .keyline button').onclick=()=>inspect(true);
}
function route(){
 window.scrollTo(0,0);
 lastRoute=mode;
 cancelViewHold();
 if(mode==='journal')pages[2][0]=echoEntry;
 if(mode==='menu')library.close();
 if(mode==='exploration'&&!['#pause','#journal'].includes(location.hash))mapReturn=null;
 if(mode==='hud')hudWorld.leave();
 views[mode]?.leave();
 mode=location.hash.slice(1);
 if(mode==='matchi'){
  const url=new URL(location.href),p=url.searchParams;
  const targets={approach:'hud',dialogue:'dialogue',reward:'item-collect',centric:'hud',return:'hud',rush:'lucid-rush'};
  const moment=p.get('moment')||'dialogue';
  mode=Object.hasOwn(targets,moment)?targets[moment]:'dialogue';
  if(mode==='hud')track(moment!=='centric');
  if(mode!=='dialogue')p.delete('line');
  p.delete('moment');url.hash=mode;
  if(url.protocol!=='file:')history.replaceState(null,'',url);
 }
 if(!screens.includes(mode))mode='menu';
 if(mode==='exploration'&&!returning&&mapReturn!==lastRoute)mapReturn=null;
 for(const name of screens)$('#'+name).hidden=name!==mode;
 for(const link of all('nav a')){
  const active=link.hash==='#'+mode;
  link.classList.toggle('active',active);
  if(active)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 for(const id of ['day','tune'])$('#'+id).hidden=mode!=='hud';
 $('#save').hidden=mode!=='menu'&&mode!=='pause';
 $('#save').title=mode==='pause'?'Level progress':'Sample save';
 $('#save').setAttribute('aria-label',$('#save').title);
 $('#empty').hidden=mode!=='journal';
 setToggle('save',mode==='pause'?pauseProgress:save);setToggle('day',day);setToggle('pad',controller);setToggle('empty',empty);
 controls();
 if(mode!=='hud')hudStudy.stop();
 if(mode==='menu'){
  menuKeys();inspect(false);choose(lastRoute==='story'?(save?1:0):lastRoute==='pause'&&save?1:choice);loadDream();
 }
 if(mode==='hud'){backgrounds();moves();hudWorld.enter();hudWorld.track(side,day)}
 if(mode==='journal'){
  if(inWorld(lastRoute)||lastRoute==='pause')bookReturn=lastRoute;
  else bookReturn='hud';
  journal();
 }
 if(mode==='pause'&&inWorld(lastRoute))pauseReturn=lastRoute;
 else if(mode==='pause'&&!['collections','journal','settings'].includes(lastRoute))pauseReturn='hud';
 if(mode==='settings')settingsReturn=['pause','story'].includes(lastRoute)?lastRoute:'menu';
 if(returning)views[mode]?.resume?.();
 returning=false;
 views[mode]?.enter(lastRoute);
 stage.focus({preventScroll:true});
}
window.addEventListener('hashchange',route);
solo(false);
route();
