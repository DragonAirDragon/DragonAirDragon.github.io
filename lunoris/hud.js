// Shared by the full catalogue and the compact HUD comparison.
function mountDreamHUD(root, panel, focused){
 const find=s=>root.querySelector(s), get=s=>panel.querySelector(s);
 const names=['Classic','Moonlight','Lunar Pool'];
 const meters=['Clarity','Stress','Hope'];
 const scenes=[
  ['Calm',96,0,0],['Stress rising',75,46,16],['Burning',43,100,26],
  ['Hope rising',66,0,71],['Bloom',88,0,100],['Both at once',28,100,100],['Withering',63,0,0]
 ];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Screen coordinates shared by the glass, silhouette, fracture and pulse.
 const moon={x:126,y:57,width:416,height:22,bevel:16,left:55};
 const moonSpan=moon.x+moon.width-moon.left;
 const boxes=[null,[moon.x,moon.y,moon.width,moon.height],[38,6,248,248]];
 const plate='M'+moon.bevel+' 0H'+(moon.width-moon.bevel)+'L'+moon.width+' '+moon.height+'H0Z';
 const stage=document.createElement('div');
 stage.className='essence';
 find('.mist').after(stage);
 stage.innerHTML=`
 <div class="instrument" aria-hidden="true" style="--join:${moon.x/16}cqw;--overhang:${(moon.x-moon.left)/moonSpan};--pulse-end:${moon.x+moon.width}px">
 <svg class="moonSocket" viewBox="0 0 1600 900">
  <path id="moonPlate" transform="translate(${moon.x} ${moon.y})" d="${plate}" fill="#10182f" fill-opacity=".72"/>
 </svg>
 <canvas class="glass"></canvas>
 <svg class="bezel" viewBox="0 0 1600 900">
 <defs>
  <linearGradient id="beatLight" x2="1" y2="0">
   <stop offset=".24" stop-color="#ffe2cb" stop-opacity="0"/>
   <stop offset=".44" stop-color="#ffe2cb"/>
   <stop offset=".56" stop-color="#ffe2cb"/>
   <stop offset=".76" stop-color="#ffe2cb" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="waterRim" x1="0" x2="0" y1="0" y2="1">
   <stop stop-color="#f0fcff"/><stop offset=".5" stop-color="#adc9f2"/><stop offset="1" stop-color="#81aee5"/>
  </linearGradient>
  <linearGradient id="moonSilver" x1=".2" y1="0" x2=".49" y2="1">
   <stop stop-color="#fffdf3"/><stop offset=".3" stop-color="#d5f1ff"/><stop offset=".67" stop-color="#80b1e9"/>
   <stop offset=".88" stop-color="#a8d7ff"/><stop offset="1" stop-color="#f1fbff"/>
  </linearGradient>
  <linearGradient id="moonShade" x1=".55" y1="0" x2=".2" y2="1">
   <stop stop-color="#e1faff"/><stop offset=".4" stop-color="#538ada"/><stop offset="1" stop-color="#3764b9" stop-opacity=".18"/>
  </linearGradient>
  <clipPath id="moonJoin">
   <path d="M0 0H160V57H142L126 79V105H0Z"/>
  </clipPath>
  <linearGradient id="iceSky" x2=".15" y2="1">
   <stop stop-color="#f5fdff"/><stop offset=".44" stop-color="#69dbff"/><stop offset="1" stop-color="#2876d5"/>
  </linearGradient>
  <pattern id="iceFacets" patternUnits="userSpaceOnUse" width="118" height="22">
   <rect width="118" height="22" fill="url(#iceSky)"/>
   <path fill="#307be0" d="M0 0L14 12L33 0ZM62 8L80 22L98 0Z"/>
   <path fill="#defbff" d="M14 12L33 0L53 8ZM62 8L80 0L98 0ZM104 12L118 0V12Z"/>
   <path fill="#3eceff" d="M14 12L53 8L36 22ZM80 22L104 12L118 22Z"/>
   <path fill="#264ba9" d="M0 11L14 12L0 22ZM36 22L53 8L68 22ZM80 22L98 0L104 12Z"/>
  </pattern>
  <linearGradient id="twig" x2=".21" y2="1">
   <stop stop-color="#f2d89e"/><stop offset="1" stop-color="#94a781"/>
  </linearGradient>
  <linearGradient id="edgeTint" x1="0" x2=".17" y2="1">
   <stop stop-color="#fff3cd"/><stop offset=".54" stop-color="#b39a79"/><stop offset="1" stop-color="#efdbb4"/>
  </linearGradient>
  <linearGradient id="bloomTint" x1=".45" y1="0" x2=".5" y2="1">
   <stop stop-color="#fff7d9"/><stop offset=".57" stop-color="#efcd87"/><stop offset="1" stop-color="#b07f47"/>
  </linearGradient>
  <g id="leaf">
   <path fill="#bcc996" d="M0 0C-3 -19 10 -25 28 -36C25 -17 23 -6 0 0"/>
   <path fill="#749781" d="M0 0Q17 -16 28 -36Q26 -8 0 0"/>
  </g>
  <linearGradient id="sage" x1="0" x2=".6" y2="1">
   <stop stop-color="#f2dfa4"/><stop offset=".46" stop-color="#a8c997"/><stop offset="1" stop-color="#618d79"/>
  </linearGradient>
  <g id="sprig">
   <path d="M0 0Q-2 -6 0 -12C5 -24 -2 -32 -6 -37C-6 -26 -17 -16 0 -9" fill="url(#sage)"/>
   <path d="M0 0Q-4 -14 -5 -26" fill="none" stroke="#bdd497" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g id="closedBud">
   <path d="M0 0Q-4 -7 0 -14" stroke="#adc294" stroke-width="2.7" fill="none" stroke-linecap="round"/>
   <path d="M0 -6C-11 -9 -6 -21 0 -29C8 -21 9 -10 0 -6" fill="url(#bloomTint)"/>
   <path d="M-1 -5Q-10 -7 -10 -19Q-3 -14 -1 -5M0 -5Q1 -14 10 -17Q8 -7 0 -5" fill="#b9c68d"/>
  </g>
  <g id="petal">
   <path d="M0 1C-5 -3 -17 -17 -5 -25Q0 -29 6 -26C17 -21 8 -6 0 1" fill="url(#bloomTint)"/>
   <path d="M0 -1Q-5 -11 -1 -20Q-2 -12 0 -1" fill="#ffefc0"/>
  </g>
  <g id="moonBloom">
   ${[0,72,144,216,288].map(a=>'<use href="#petal" transform="rotate('+a+')"/>').join('')}
   <circle r="6" fill="#e1a653"/><circle r="3.3" fill="#fff3cd"/>
  </g>
  <g id="goldFlower">
   <path fill="#be9154" d="M0 7Q-12 11 -23 2Q-8 5 0 2Q9 5 23 2Q12 11 0 7"/>
   <path fill="url(#bloomTint)" d="M0 4C-9 -6 -10 -15 0 -29C9 -16 9 -5 0 4M-2 5Q-21 4 -26 -15Q-8 -11 -2 5M2 5Q21 4 26 -15Q8 -11 2 5"/>
   <path fill="#fff0bd" d="M-1 5Q-16 -5 -15 -19Q-1 -13 -1 5M1 5Q15 -5 15 -19Q1 -13 1 5"/>
   <path fill="#fffae4" d="M0 0Q-5 -9 0 -19Q5 -9 0 0"/>
  </g>
 </defs>
 <g class="trim" fill="none" stroke="url(#edgeTint)" stroke-linecap="round">
  <g class="mount moonMount" stroke="none">
   <g transform="translate(${moon.x} ${moon.y})">
    <path class="moonFallback" fill="url(#iceFacets)"/>
    <path d="${plate}" stroke="url(#waterRim)" stroke-width="1.8" stroke-linejoin="round"/>
    <path class="moonCut" stroke="#d3fbff" stroke-width="2.1" stroke-linejoin="round"/>
    <path class="moonFissure" stroke="#ecffff" stroke-width="1.3" stroke-linejoin="round"/>
    <g class="moonFragments"/>
   </g>
   <g clip-path="url(#moonJoin)">
    <g class="crescent">
     <path fill="url(#moonSilver)" stroke="#ddf5ff" stroke-width="1.65" stroke-linejoin="round" d="M96 10A41 41 0 1 0 126 79L142 57A33 33 0 1 1 96 10Z"/>
     <path fill="url(#moonShade)" d="M96 10A36.4 36.4 0 1 0 142 57A33 33 0 1 1 96 10Z"/>
     <path fill="#f3fbff" opacity=".82" d="M82 17A37 37 0 0 0 100 87.8A38.5 38.5 0 0 1 82 17Z"/>
     <path fill="#f1fcff" opacity=".93" d="M71 40Q71 50 78 51Q71 52 71 62Q71 52 64 51Q71 50 71 40"/>
    </g>
   </g>
  </g>
  <g class="mount" transform="translate(162 130)">
   <circle r="81" stroke-width="2.6" stroke-opacity=".92"/>
   <path d="M-68 -5Q-69 -20 -61 -31M33 62Q47 56 56 44" opacity=".37" stroke-width="2"/>
  </g>
 </g>
 <g class="pulseTrace" opacity="0">
  <path class="cardiogram" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path class="pulseLight" fill="none" stroke="url(#beatLight)" stroke-width="1.8" stroke-linejoin="round"/>
 </g>
 </svg>
 </div>
 <svg class="botany" viewBox="0 0 1600 900" aria-hidden="true">
 <g class="pathGlow">
 <path class="road" pathLength="1" d="M744 807C939 734 671 676 803 637S879 539 839 494" stroke="#ffdfa1" stroke-width="1.35" stroke-linecap="round" fill="none"/>
 ${[[768,792,1.08],[805,748,.82],[765,692,.72],[803,637,.63],[857,600,.52],[866,553,.41],[838,500,.33]].map(([x,y,s],i)=>'<use href="#goldFlower" style="transition-delay:'+i*.11+'s" transform="translate('+x+' '+y+') scale('+s+')"/>').join('')}
 </g>
 <g class="garden"></g>
 <g class="cornerFlower" transform="translate(53 54)" opacity="0">
  <use href="#moonBloom"/>
 </g>
 </svg>`;
 const styles=['classic','moonlight','pool'];
 const lifeRows=find('.stats');
 let chosen=0,preset=-1,timer,draw,playing=false,previous=0,clock=0;
 const params=new URLSearchParams(location.search);
 let shape=params.get('shape')==='eyes'?'eyes':'hearts';
 const levels=params.get('levels')||'';
 const preview=focused&&/^\d{1,3}-\d{1,3}-\d{1,3}$/.test(levels)?levels.split('-').map(Number):null;
 const target=preview&&preview.every(n=>n<=100)?preview:focused?[80,40,70]:[100,40,60];
 const value=target.slice();
 const bounds=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));

 panel.innerHTML=`<div class="hud-bar"><div class="variants" role="group" aria-label="HUD designs">${names.map((n,i)=>'<button data-variant="'+i+'">'+n+'</button>').join('')}</div>
 <div class="shapePicker" role="group" aria-label="Classic Clarity shape">
  <button class="heartChoice" aria-label="Crystal hearts" title="Crystal hearts (C / L3)"><img src="lucid-heart.svg" alt=""><span>Hearts</span></button>
  <button class="shapeToggle" aria-label="Crystal eyes" title="Crystal eyes (C / L3)"><img src="lucid-eye.svg?v=23" alt=""><span>Eyes</span></button>
 </div>
 <div class="hope-options" role="group" aria-label="Hope placement"><span>Hope</span></div>
 <div class="encounterControls"><button class="takeHit">Take a hit</button><button class="runDream">▶ Play</button></div></div>
 <div class="samples" role="group" aria-label="Encounter moments">${scenes.map(([n])=>'<button>'+n+'</button>').join('')}</div>
 <div class="tune">${meters.map((name,i)=>'<label>'+name+' <input type="range" min="0" max="100" value="'+target[i]+'" aria-label="'+name+'"><output>'+target[i]+'</output></label>').join('')}</div>
 <p class="renderNotice" hidden>WebGL 2 is unavailable. Lunar Pool requires hardware acceleration.</p>`;
 const buttons=[...panel.querySelectorAll('.variants button')],moments=[...panel.querySelectorAll('.samples button')],sliders=[...panel.querySelectorAll('input')];
 const run=get('.runDream'),hit=get('.takeHit');
 const shapes=[get('.heartChoice'),get('.shapeToggle')];
 const pressed=(list,n)=>list.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 const rows=meters.map((name,i)=>{
  const b=document.createElement('button');
  b.dataset.row=name;
  // The shared monitor draws behind this transparent hit area in Classic.
  if(i!==1)b.innerHTML='<i></i>'.repeat(5);
  b.onclick=()=>{manual(i,target[i]>=100?0:(Math.floor(target[i]/20)+1)*20);remember()};
  return b;
 });
 lifeRows.replaceChildren(...rows);
 function sync(){
  pressed(moments,preset);
  hit.textContent=target[0]?'Take a hit':'Refill Clarity';
  sliders.forEach((el,i)=>{
   el.value=target[i];el.nextElementSibling.value=target[i];
   rows[i].setAttribute('aria-label',meters[i]+' '+target[i]+'%');
  });
 }
 // Each cut is a polyline in crystal-local percentages. Adjacent shards share
 // its vertices, so they reconstruct the exact part of the crystal just lost.
 function fault(fill){
  const bend=Math.min(1,fill*7,(1-fill)*7);
  return [0,-5,4,-3,6,0].map((dx,i)=>[fill*100+dx*bend,[0,24,41,56,73,100][i]]);
 }
 const polygon=points=>'polygon('+points.map(([x,y])=>x+'% '+y+'%').join(',')+')';
 // Impact point, crack endpoints around the rim, lateral kick and lift.
 const fractures=[
  [.44,43,[2,5,7,11,15,17],-6,32],
  [.64,36,[1,6,10,16],23,18],
  [.36,49,[1,3,6,8,11,14,16],-18,44],
  [.58,53,[2,4,7,12,15],10,26]
 ];
 let impacts=0;
 function shatter(icon,from,to,delay){
  const hit=impacts++,span=from-to;
  const [u,y,pattern,kick,lift]=fractures[hit%fractures.length];
  const left=fault(to),right=fault(from);
  const across=(f,y)=>[(to+f*span)*100,y];
  const rim=[left[0],across(.25,0),across(.5,0),across(.75,0),
   ...right,across(.75,100),across(.5,100),across(.25,100),...left.slice(1).reverse()];
  const cuts=span>.45?pattern:hit%2?[5,8,16]:[6,14,17];
  const x=left[2][0]*(1-u)+right[2][0]*u;
  // Both pieces on a fault use the same bend, so there are no gaps on impact.
  const bends=cuts.map((idx,j)=>{
   const [px,py]=rim[idx],k=(j%2?1:-1)*.12;
   return [x+.55*(px-x)+k*(py-y)*span,y+.55*(py-y)-k*(px-x)];
  });
  cuts.forEach((idx,j)=>{
   const next=(j+1)%cuts.length;
   const edge=rim.concat(rim).slice(idx,cuts[next]+(next?0:rim.length)+1);
   const points=[[x,y],bends[j],...edge,bends[next]];
   const a=bends[j],b=bends[next];
   const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
   const angle=Math.atan2(cy-y,(cx-x)/span);
   const spin=Math.sin(4.3*hit+2.7*j+.8);
   const dx=kick+Math.cos(angle)*(58+15*spin);
   const dy=Math.sin(angle)*36-lift;
   const turn=spin*112+(dx<0?-24:24);
   const piece=document.createElement('span');
   piece.className='iceShard';
   piece.style.clipPath=polygon(points);
   piece.style.transformOrigin=cx+'% '+cy+'%';
   icon.append(piece);
   const flight=piece.animate([
    {offset:0,opacity:1,transform:'none',filter:'brightness(1)'},
    {offset:.09,opacity:1,transform:'scale(.94)',filter:'brightness(1.72)'},
    {offset:.31,opacity:1,transform:'translate('+dx*.48+'%,'+dy*.82+'%) rotate('+turn*.31+'deg) scale(.97)',filter:'brightness(1.15)'},
    {offset:.55,opacity:.88,transform:'translate('+dx*.75+'%,'+(dy+11)+'%) rotate('+turn*.61+'deg) scale(.79)',filter:'brightness(1.45)'},
    {offset:.78,opacity:.42,transform:'translate('+dx*.91+'%,'+(dy+48)+'%) rotate('+turn*.84+'deg) scale(.53)',filter:'brightness(1.2)'},
    {offset:1,opacity:0,transform:'translate('+dx+'%,'+(dy+110)+'%) rotate('+turn+'deg) scale(.18)',filter:'brightness(1)'}
   ],{duration:590+spin*74+lift,delay:delay+Math.abs(spin)*32,fill:'both'});
   flight.onfinish=flight.oncancel=()=>piece.remove();
  });
 }
 const lastMeter=[],intact=[];
 function paintClassic(){
  rows.forEach((row,i)=>{
   // Lost material breaks off on impact. Recovery and the bud row fill gradually.
   const level=i===0?Math.min(value[i],target[i]):value[i];
   if(i===1||row.hidden||lastMeter[i]===level)return;
   const old=lastMeter[i]??level;
   lastMeter[i]=level;
   row.classList.toggle('maximum',level===100);
   [...row.children].forEach((icon,j)=>{
    const fill=bounds(level/20-j);
    if(i===2){icon.style.setProperty('--empty',(1-fill)*100+'%');return}
    const prev=bounds(old/20-j);
    const from=intact[j]??prev;
    if(fill>prev||reduced.matches||!icon.animate){
     icon.replaceChildren();
     intact[j]=fill;
    }else if(fill<prev){
     // Combine tiny slider steps before releasing a fragment.
     if(from-fill>=.14||fill===0){
      shatter(icon,from,fill,Math.max(0,Math.ceil(old/20)-1-j)*55);
      intact[j]=fill;
     }else intact[j]=from;
    }
    icon.style.setProperty('--face',polygon([[0,0],...fault(fill),[0,100]]));
   });
  });
 }
 // The end of the fill is a single seam. Reuse its points for the WebGL
 // clip, the SVG fallback, the fracture highlight and the flying pieces.
 const canvas=find('.glass'),facets=find('.moonFallback'),cut=find('.moonCut');
 const cracks=find('.moonFissure'),fragments=find('.moonFragments');
 const offsets=[[3,-6,5,-3,1],[-1,5,-5,2,-2],[1,-4,2,-7,4],[4,-1,-5,6,0]];
 const {width:barWidth,height:barHeight,bevel}=moon;
 const round=n=>Math.round(n*100)/100;
 const outline=points=>'M'+points.map(([x,y])=>round(x)+' '+round(y)).join('L');
 function seam(level,phase){
  const bend=bounds(Math.min(level,1-level)*19);
  return offsets[phase%offsets.length].map((offset,i)=>{
   const y=[0,7,10,16,barHeight][i], inset=bevel*(1-y/barHeight);
   return [inset+(barWidth-2*inset)*level+offset*bend,y];
  });
 }
 let fracture=0,displayLevel,originLevel,originEdge,flight=[];
 function settle(){
  fragments.replaceChildren();
  flight.length=0;
 }
 function shed(oldEdge,newEdge,loss){
  // Split the actual lost strip into irregular adjacent wedges. Long strips
  // release from right to left, with a different kick for each impact.
  const cells=Math.min(17,Math.max(1,Math.ceil(loss*barWidth/31)));
  const noise=k=>Math.sin(17.91*k+fracture*3.47);
  let left=newEdge;
  for(let i=1;i<=cells;i++){
   const right=i===cells?oldEdge:newEdge.map(([x,y],j)=>{
    const t=(i+noise(i*8+j)*.26)/cells;
    return [x+t*(oldEdge[j][0]-x),y];
   });
   const pivot=1+(i+fracture)%3;
   const pieces=[left.slice(0,pivot+1).concat(right.slice(0,5-pivot).reverse()),
    left.slice(pivot).concat(right.slice(4-pivot).reverse())];
   pieces.forEach((shape,j)=>{
    const k=2*i+j,spin=noise(k),x=(left[pivot][0]+right[4-pivot][0])*.5;
    const y=j?16:6, f=document.createElementNS('http://www.w3.org/2000/svg','path');
    f.setAttribute('d',outline(shape)+'Z');
    f.setAttribute('fill',j?'url(#iceSky)':'url(#iceFacets)');
    f.setAttribute('stroke','#c7f5ff');
    f.setAttribute('stroke-width','.9');
    fragments.append(f);
    flight.push({f,x,y,age:-.095*(1-i/cells),duration:.56+.11*spin,
     dx:34+spin*38,dy:(j?-34:-88)+31*noise(k+8),turn:spin*163});
   });
   left=right;
  }
 }
 function scatter(dt){
  for(let i=flight.length-1;i>=0;i--){
   const part=flight[i],{f,x,y,dx,dy,turn}=part;
   part.age+=dt;
   const t=Math.max(0,part.age/part.duration);
   if(t>=1){f.remove();flight.splice(i,1);continue}
   const px=x+dx*t,py=y+dy*t+95*t*t;
   f.setAttribute('transform','translate('+round(px)+' '+round(py)+') rotate('+round(turn*t)+') scale('+round(1-.84*t)+') translate('+(-x)+' '+(-y)+')');
   f.style.opacity=bounds((1-t)*1.8);
  }
 }
 function paintMoon(level,dt,quiet){
  if(quiet&&flight.length)settle();
  if(displayLevel!==level){
   const loss=(originLevel??level)-level;
   // Coalesce tiny slider deltas. Healing always clears an unfinished burst.
   const impact=!quiet&&loss>0&&(loss>=.025||level===0);
   if(level>displayLevel||impact)settle();
   if(impact)fracture++;
   const edge=seam(level,fracture);
   if(impact)shed(originEdge,edge,loss);
   if(!originEdge||impact||level>=displayLevel||quiet){
    originLevel=level;
    originEdge=edge;
   }
   displayLevel=level;
   const shape=[[bevel,0],...edge,[0,barHeight]];
   if(draw)canvas.style.clipPath=polygon(shape.map(([x,y])=>[x*100/barWidth,y*100/barHeight]));
   facets.setAttribute('d',!draw&&level>0?outline(shape)+'Z':'');
   const broken=level>0&&level<1;
   cut.setAttribute('d',broken?outline(edge):'');
   const idx=fracture%2?1:2;
   const [x,y]=edge[idx], span=Math.min(level*barWidth*.65,24);
   const hub=[x-span*.56,fracture%2?14:9];
   cracks.setAttribute('d',broken&&level>.035?outline([[x,y],hub,[x-span,fracture%2?11:barHeight]])+
    outline([hub,[x-span*.72,fracture%2?barHeight:0]]):'');
  }
  if(flight.length)scatter(dt);
 }
 function stop(){clearInterval(timer);playing=false;run.textContent='▶ Play'}
 function manual(i,n){stop();preset=-1;target[i]=n;sync()}
 function scene(n){
  preset=(n+scenes.length)%scenes.length;
  // Withering is a self-contained transition even if the previous state was empty.
  if(preset===6&&!reduced.matches)value[2]=100;
  target.splice(0,3,...scenes[preset].slice(1));sync();remember();
 }
 function step(n){stop();scene(preset<0?0:preset+n)}
 function play(){
  if(playing){stop();return}
  playing=true;run.textContent='Ⅱ Hold';
  scene(preset<0||preset===scenes.length-1?0:preset+1);
  timer=setInterval(()=>{if(preset===scenes.length-1)stop();else scene(preset+1)},4800);
 }
 sliders.forEach((s,i)=>{
  s.oninput=()=>manual(i,+s.value);
  s.onchange=remember;
 });
 moments.forEach((b,i)=>b.onclick=()=>{stop();scene(i)});
 function takeHit(){manual(0,target[0]?Math.max(0,target[0]-20):100);remember()}
 hit.onclick=takeHit;
 run.onclick=play;

 const gardens={
  ring:[['M81 174C114 242 230 232 249 156S211 42 160 42Q75 46 73 128',14]],
  edge:[['M41 765C9 704 72 634 42 561S23 438 44 380S14 245 41 185Q53 156 39 121',18]],
  // The corner grows out from a single flower. Each leaf has a fixed pose
  // along its own branch so the two ends follow the growing stem.
  corner:[
   ['M53 54C122 17 194 59 258 52S351 29 405 44',[
    [.065,18,.90],[.13,127,.77],[.23,64,.77],[.32,140,.9],
    [.43,53,.77],[.53,125,.78],[.63,36,.87],[.74,102,.8],[.87,59,.66]
   ]],
   ['M53 54C24 96 53 131 43 191S31 244 41 288',[
    [.085,223,.85],[.18,127,.9],[.31,215,.73],[.45,156,.85],
    [.58,208,.72],[.68,134,.86],[.81,223,.75],[.89,136,.62]
   ]]
  ]
 };
 const formats=[['bar','edge','corner'],['edge','corner'],['ring','edge','corner']];
 const labels={bar:'Buds',ring:'Around pool',edge:'Left edge',corner:'Top left'};
 const positions=['bar','corner','ring'];
 const garden=find('.garden');
 const cornerFlower=find('.cornerFlower');
 const corolla=find('.cornerFlower use');
 const locations=get('.hope-options');
 const options=Object.entries(labels).map(([id,label])=>{
  const btn=document.createElement('button');
  btn.textContent=label;
  btn.dataset.placement=id;
  btn.onclick=()=>place(id);
  locations.append(btn);
  return btn;
 });
 let vines=[],lastGrowth=-1;
 function vine([path,layout]){
  const corner=Array.isArray(layout);
  const node=document.createElementNS('http://www.w3.org/2000/svg','g');
  node.innerHTML='<path class="branch" fill="none" stroke="url(#twig)" stroke-width="2.9" stroke-linecap="round" pathLength="1" d="'+path+'"/><g/>';
  garden.append(node);
  const stem=node.firstChild,sprouts=node.lastChild;
  const length=stem.getTotalLength();
  const count=corner?layout.length+1:layout;
  const buds=Array.from({length:count-1},(_,i)=>{
   if(corner){
    const [at,tilt,sz]=layout[i];
    const p=stem.getPointAtLength(length*at);
    return {at, x:p.x, y:p.y, tilt, sz, flip:i%2?1:-1};
   }
   const at=(i+.28)/count, p=stem.getPointAtLength(length*at), next=stem.getPointAtLength(length*at-3);
   const flower=i%6===2&&i<count-3;
   const tilt=Math.atan2(p.y-next.y,p.x-next.x)*180/Math.PI+90;
   return {at, x:p.x, y:p.y, flower, tilt:flower?Math.sin(i*15)*25:tilt+(i%2?7:-9),
     sz:flower ? .71 : (.45+.21*Math.cos(i*7)**2),flip:i%2?1:-1};
  });
  sprouts.innerHTML=buds.map(b=>'<g transform="translate('+b.x+' '+b.y+')"><use href="#'+(corner?'sprig':b.flower?'goldFlower':'leaf')+'"/></g>').join('')+
    '<g transform="scale(0)"><use href="#'+(corner?'closedBud':'goldFlower')+'"/></g>';
  buds.forEach((b,i)=>b.obj=sprouts.children[i].firstChild);
  return {stem,buds,length,tip:sprouts.lastChild,corner};
 }
 function grow(h){
  if(lastGrowth===h)return;
  lastGrowth=h;
  const size=bounds(h*12),open=bounds((h-.90)*10);
  const cornerVisible=positions[chosen]==='corner';
  cornerFlower.style.opacity=cornerVisible?size:0;
  if(cornerVisible){
   const bloom=size*(.35+.31*h+.42*open);
   corolla.setAttribute('transform','rotate('+(-33+22*h)+') scale('+bloom+')');
  }
  for(const {stem,buds,length,tip,corner} of vines){
   stem.setAttribute('stroke-dasharray',h+' 1');
   stem.style.opacity=bounds(h*12);
   const point=stem.getPointAtLength(length*h);
   const prev=stem.getPointAtLength(Math.max(0,length*h-4));
   const angle=corner?90+Math.atan2(point.y-prev.y,point.x-prev.x)*180/Math.PI:Math.sin(h*11)*14;
   const scale=corner?size*(.68+.19*open):size*(.19+.78*open)+' '+size*(.51+.46*open);
   tip.setAttribute('transform','translate('+point.x+' '+point.y+') rotate('+angle+') scale('+scale+')');
   for(const b of buds){
    const f=bounds((h-b.at)/Math.min(.075,1-b.at));
    const scale=f*b.sz;
    b.obj.setAttribute('transform','rotate('+(b.tilt+(1-f)*76*b.flip)+') scale('+scale*b.flip+' '+scale+')');
    b.obj.style.opacity=f;
   }
  }
 }
 function place(id){
  if(!formats[chosen].includes(id))return;
  positions[chosen]=id;
  root.dataset.hope=id;
  for(const btn of options){
   const key=btn.dataset.placement;
   btn.hidden=!formats[chosen].includes(key);
   btn.setAttribute('aria-pressed',String(key===id));
  }
  rows[2].hidden=id!=='bar';
  garden.replaceChildren();
  vines=(gardens[id]||[]).map(vine);
  lastGrowth=-1;
  grow(value[2]/100);
  remember();
 }
 function resetCrystals(){
  lastMeter[0]=undefined;
  intact.length=0;
  for(const icon of rows[0].children)icon.replaceChildren();
 }
 function changeShape(next=shape==='eyes'?'hearts':'eyes'){
  if(chosen||next===shape)return;
  shape=next;
  resetCrystals();
  root.dataset.shape=shape;
  pressed(shapes,shape==='eyes'?1:0);
  paintClassic();
  remember();
 }
 shapes[0].onclick=()=>changeShape('hearts');
 shapes[1].onclick=()=>changeShape('eyes');
 function remember(){
  if(!focused||location.hash!=='#hud'||location.protocol==='file:')return;
  const url=new URL(location.href);
  url.searchParams.set('design',styles[chosen]);
  url.searchParams.set('hope',positions[chosen]);
  url.searchParams.set('levels',target.join('-'));
  url.searchParams.set('shape',shape);
  history.replaceState(null,'',url);
 }
 function changeHope(d=1){
  const choices=formats[chosen];
  place(choices[(choices.indexOf(positions[chosen])+d+choices.length)%choices.length]);
 }
 function select(n){
  chosen=(n+names.length)%names.length;
  if(chosen&&draw===undefined){
   try{draw=createVessel(canvas)}catch(err){draw=null;console.warn(err)}
  }
  const noPool=chosen===2&&!draw;
  get('.renderNotice').hidden=!noPool;
  if(noPool)chosen=1;
  settle();
  displayLevel=originEdge=originLevel=undefined;
  canvas.style.clipPath='none';
  root.dataset.design=styles[chosen];
  root.dataset.shape=shape;
  shapes.forEach(b=>b.hidden=chosen!==0);
  pressed(shapes,shape==='eyes'?1:0);
  // No delayed break when returning to Classic from a different preview.
  if(chosen)resetCrystals();
  lifeRows.hidden=chosen!==0;
  canvas.hidden=!chosen||!draw;
  place(positions[chosen]);
  stage.querySelectorAll('.mount').forEach((el,i)=>el.style.display=chosen===i+1?'':'none');

  pressed(buttons,chosen);
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));

 // Moonlight starts at the outer arc, including the crescent in the pulse span.
 const monitor=find('.pulseTrace'),trace=find('.cardiogram'),light=find('.pulseLight');
 const leads=[
  {x:66,y:112,width:300,height:24},
  {x:moon.left,y:moon.y+moon.height+39,width:moonSpan,height:28},
  {x:94,y:130,width:136,height:26}
 ];
 let beat=0, lastStress=-1, lastDesign=-1, lastReduced=false;
 function pulsePath({width},height){
  // One small rounded lead-in, one sharp complex and a wider recovery wave.
  // X depends only on the integer beat. All three waves rise in place.
  const n=Math.floor(beat),still=reduced.matches;
  const offset=still?0:.044*Math.sin(2.39*n-.83)+.012*Math.sin(1.11*n+1.3);
  const spread=still?0:.017*Math.sin(1.91*n+.79);
  const r=.49+offset, p=.258+.54*offset-spread, t=.736+.68*offset+spread;
  const w=Math.min(.052,10/width);
  const pt=(x,y)=>(width*x).toFixed(2)+' '+(y*height).toFixed(2);
  return 'M0 0 L'+pt(p-.094,0)
    +' C'+pt(p-.05,0)+' '+pt(p-.041,-.23)+' '+pt(p,-.23)
    +' C'+pt(p+.038,-.23)+' '+pt(p+.044,0)+' '+pt(p+.085,0)
    +' L'+pt(r-1.6*w,0)+' L'+pt(r-w,.22)
    +' L'+pt(r,-1)+' L'+pt(r+w,.57)+' L'+pt(r+1.85*w,0)
    +' L'+pt(t-.108,0)
    +' C'+pt(t-.055,0)+' '+pt(t-.052,-.38)+' '+pt(t,-.38)
    +' C'+pt(t+.054,-.38)+' '+pt(t+.059,0)+' '+pt(t+.118,0)
    +' L'+width+' 0';
 }
 function pulseStrength(phase){
  // Fast attack, a softer second thump, then complete rest.
  const ease=t=>t*t*(3-2*t);
  if(phase<=.15||phase>=.85)return 0;
  if(phase<.28)return ease((phase-.15)/.13);
  if(phase<.35)return 1-.05*ease((phase-.28)/.07);
  if(phase<.50)return .95-.55*ease((phase-.35)/.15);
  if(phase<.63)return .40+.30*ease((phase-.50)/.13);
  return .70*(1-ease((phase-.63)/.22));
 }
 function drawPulse(s,dt,quiet){
  const lead=leads[chosen];
  const changed=lastStress!==s||lastDesign!==chosen||lastReduced!==reduced.matches;
  if(!changed&&(!s||reduced.matches))return;
  if(changed){
   lastStress=s;lastDesign=chosen;lastReduced=reduced.matches;
   rows[1].hidden=!s;
   monitor.setAttribute('transform','translate('+lead.x+' '+lead.y+')');
   monitor.style.opacity=Math.pow(s,chosen===1?.4:.56);
   trace.setAttribute('stroke','rgb(255,'+Math.round(176-138*s)+','+Math.round(177-115*s)+')');
   root.classList.toggle('critical',s===1);
  }
  if(!s)beat=0;
  // Keep the frame on each side of a position change flat even on slow devices.
  else if(!quiet)beat+=Math.min(.15,dt*(.88+.48*s+1.12*s*s));
  const intensity=quiet?1:pulseStrength(beat%1);
  const height=lead.height*(.54+.46*s)*intensity;
  const path=pulsePath(lead,height);
  trace.setAttribute('stroke-width',(chosen===1?3.2+s:chosen===2?3.7:3.15)+intensity*1.25);
  trace.setAttribute('d',path);
  light.setAttribute('d',path);
  light.style.opacity=.66*intensity*intensity;
 }
 function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.min(.09,(now-previous)/1000);previous=now;
  if(document.hidden||root.hidden||!root.offsetWidth)return;
  const quiet=reduced.matches||root.parentElement?.classList.contains('reduceFlashes');
  if(!quiet)clock+=dt;
  for(let i=0;i<3;i++){
   const delta=target[i]-value[i];
   const rate=i===2?(delta<0?22:47):playing?33:92;
   value[i]+=reduced.matches?delta:bounds(delta,-rate*dt,rate*dt);
  }
  const [c,s,h]=value.map(v=>v/100);
  find('.pathGlow').classList.toggle('open',target[2]===100&&h>.985&&!root.classList.contains('day'));
  if(positions[chosen]!=='bar'){
   grow(h);
   garden.classList.toggle('fading',target[2]<value[2]);
   garden.classList.toggle('ripe',h>.98);
  }
  drawPulse(s,dt,quiet);
  if(chosen===0){paintClassic();return}
  const level=chosen===1?Math.min(c,target[0]/100):c;
  if(chosen===1)paintMoon(level,dt,quiet);
  if(draw)draw(chosen,boxes[chosen],clock,level,s);
 }
 const change=d=>select(chosen+d);
 const handle=key=>{
  if(/^[123]$/.test(key))select(+key-1);
  else if(key.toLowerCase()==='h')changeHope();
  else if(key.toLowerCase()==='c'&&!chosen)changeShape();
  else if(key==='ArrowLeft'||key==='ArrowRight')change(key==='ArrowLeft'?-1:1);
  else if(key==='ArrowDown'||key==='ArrowUp')step(key==='ArrowUp'?-1:1);
  else if(key===' ')play();
  else return false;
  return true;
 };
 const requested=styles.indexOf(params.get('design'));
 const first=focused&&requested>=0?requested:1;
 if(focused&&formats[first].includes(params.get('hope')))positions[first]=params.get('hope');
 sync();select(first);requestAnimationFrame(tick);
 // The combat preview borrows the actual HUD. Restore the viewer's design on exit.
 function encounter(){
  const saved={chosen,hope:positions[1],target:[...target],preset};
  stop();
  positions[1]='corner';
  select(1);
  function levels(c,s,h,instant=false){
   target.splice(0,3,c,s,h);
   if(instant){
    value.splice(0,3,...target);
    settle();
    displayLevel=originEdge=originLevel=undefined;
   }
  }
  return {levels,restore(){
   positions[1]=saved.hope;
   levels(...saved.target,true);
   preset=saved.preset;
   select(saved.chosen);
   sync();
  }};
 }
 return {handle,step,change,changeHope,changeShape,encounter,play,stop,takeHit,respawn(){manual(0,100);manual(1,0);remember()}};
}
