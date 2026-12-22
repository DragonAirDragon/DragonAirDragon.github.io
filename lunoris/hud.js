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
 const poolBounds=[38,6,248,248];
 const stage=document.createElement('div');
 stage.className='essence';
 find('.mist').after(stage);
 stage.innerHTML=`
 <div class="instrument" aria-hidden="true">
 <canvas class="clarityStream"></canvas>
 <canvas class="glass"></canvas>
 <svg class="bezel" viewBox="0 0 1600 900">
 <defs>
  <linearGradient id="beatLight" x2="1" y2="0">
   <stop offset=".24" stop-color="#ffe2cb" stop-opacity="0"/>
   <stop offset=".44" stop-color="#ffe2cb"/>
   <stop offset=".56" stop-color="#ffe2cb"/>
   <stop offset=".76" stop-color="#ffe2cb" stop-opacity="0"/>
  </linearGradient>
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
 // Clarity • Figma 4:145. Work in the component's own coordinate system,
 // including glow past its edges. The diamonds pivot at the centres of their facets.
 const canvas=find('.glass'),stream=find('.clarityStream');
 function createStream(){
  const output=stream.getContext('2d');
  const radians=Math.PI/180,scale=2,pad=23,width=804,height=257;
  const gems=[[239,98.4,11.57],[342.669,118.486,9.071],[447.072,132.147,2.484],
              [551.096,130.257,-6.194],[654.884,113.213,-13.418]];
  const base='play/clarity/';
  let ribbon,gem,partial,assetsReady=false,lastLevel=-1,lastTime=-1;
  function layer(w,h){
   const el=document.createElement('canvas');
   el.width=w*scale;el.height=h*scale;
   const ctx=el.getContext('2d');
   ctx.scale(scale,scale);
   return ctx;
  }
  function stamp(ctx,img,x,y,w,h,angle=0,mirror=false){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle*radians);
   if(mirror)ctx.scale(1,-1);
   ctx.drawImage(img,-w/2,-h/2,w,h);
   ctx.restore();
  }
  function load(file){
   const img=new Image();
   img.src=base+file;
   return img.decode().then(()=>img);
  }
  // Rasterize the original layered SVGs once. No filters or parsing in the animation loop.
  Promise.all(['stream.svg','halo.svg','mist.png','start.svg','end.svg','rays.svg',
    'facet.svg','core.svg','light.svg','vein.svg'].map(load)).then(images=>{
   const [line,halo,mist,start,end,rays,facet,core,light,vein]=images;
   const r=layer(width,height);
   r.translate(pad,0);
   // Unlike the Figma frame, the offscreen buffer is transparent. Neutralise
   // the line's chroma here to retain its luminosity over the changing scene.
   r.save();r.filter='saturate(.12) brightness(1.18)';
   stamp(r,line,374.553,109.138,748.749,49.8,.437);
   r.restore();
   for(let i=0;i<2;i++)stamp(r,halo,379.349,111.125,803.149,104.2,.437);
   r.save();r.translate(372.508,128.4);r.rotate(15*radians);
   r.beginPath();r.rect(-264.13,-62.156,528.26,124.312);r.clip();
   r.globalCompositeOperation='overlay';r.globalAlpha=.1;
   r.drawImage(mist,-204.33,-186.866,1012.25,1012.25);
   r.restore();
   stamp(r,start,220.186,95.305,29.577,58.657,-79.665,true);
   stamp(r,end,681.056,108.075,29.577,58.657,71.781,true);
   ribbon=r.canvas;
   const g=layer(160,144);
   g.translate(80,72);
   stamp(g,rays,-1.278,0,39.731,34.081,-64.618);
   stamp(g,facet,-4,0,122.4,148.4,-90,true);
   stamp(g,core,0,-.564,87.464,69.464);
   stamp(g,light,-4,0,116.4,136.4,-90,true);
   g.globalAlpha=.06;g.globalCompositeOperation='difference';
   stamp(g,vein,-1.5,0,35.082,22.055);
   gem=g.canvas;
   partial=layer(160,144);
   stream.width=width*scale;stream.height=height*scale;
   output.scale(scale,scale);
   assetsReady=true;
  }).catch(error=>console.error('Clarity artwork',error));
  // Displace each column of the ribbon by the same travelling wave used for
  // the centres and tangents of the stones. The stones themselves stay rigid.
  function offset(x,time){
   if(!time)return 0;
   return 8.6*Math.sin(x*.0087-time*1.12)+2.4*Math.sin(x*.015+time*.71);
  }
  return (level,time)=>{
   if(!assetsReady||lastLevel===level&&lastTime===time)return;
   lastLevel=level;lastTime=time;
   output.clearRect(0,0,width,height);
   if(!time)output.drawImage(ribbon,0,0,width,height);
   else{
    // Interpolate between shared endpoints, rather than snapping each strip
    // to the nearest pixel when the crest passes at low speed.
    output.save();
    let y=offset(-pad,time);
    for(let x=0;x<width;x+=12){
     const next=offset(x+12-pad,time);
     output.setTransform(scale,(next-y)*scale/12,0,scale,x*scale,y*scale);
     output.drawImage(ribbon,x*scale,0,12*scale,height*scale,0,0,12,height);
     y=next;
    }
    output.restore();
   }
   for(const [i,[x,y,angle]] of gems.entries()){
    const fill=bounds(level*5-(4-i));
    const slope=(offset(x+1,time)-offset(x-1,time))/2;
    output.save();
    output.translate(x+pad,y+offset(x,time));
    output.rotate(angle*radians+Math.atan(slope));
    // A dim facet holds the place of a spent segment. A partial segment drains
    // left to right, so 80% reproduces the four lit facets in the Figma frame.
    if(fill>0&&fill<1){
     // Keep a soft edge in the glow, even between whole segments.
     const edge=80+29-58*fill;
     const mask=partial.createLinearGradient(edge-6,0,edge+6,0);
     mask.addColorStop(0,'rgba(0,0,0,.18)');mask.addColorStop(1,'#000');
     partial.globalCompositeOperation='copy';
     partial.drawImage(gem,0,0,160,144);
     partial.globalCompositeOperation='destination-in';
     partial.fillStyle=mask;partial.fillRect(0,0,160,144);
     output.drawImage(partial.canvas,-80,-72,160,144);
    }else{
     output.globalAlpha=fill?1:.18;
     output.drawImage(gem,-80,-72,160,144);
    }
    output.restore();
   }
   if(!stream.dataset.ready)stream.dataset.ready='true';
  };
 }
 const paintStream=createStream();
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
  if(chosen===2&&draw===undefined){
   try{draw=createVessel(canvas)}catch(err){draw=null;console.warn(err)}
  }
  const noPool=chosen===2&&!draw;
  get('.renderNotice').hidden=!noPool;
  if(noPool)chosen=1;
  root.dataset.design=styles[chosen];
  root.dataset.shape=shape;
  shapes.forEach(b=>b.hidden=chosen!==0);
  pressed(shapes,shape==='eyes'?1:0);
  // No delayed break when returning to Classic from a different preview.
  if(chosen)resetCrystals();
  lifeRows.hidden=chosen!==0;
  canvas.hidden=chosen!==2;
  stream.hidden=chosen!==1;
  place(positions[chosen]);
  find('.mount').style.display=chosen===2?'':'none';

  pressed(buttons,chosen);
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));

 const monitor=find('.pulseTrace'),trace=find('.cardiogram'),light=find('.pulseLight');
 const leads=[
  {x:66,y:112,width:300,height:24},
  {x:55,y:122,width:453,height:25},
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
 let stressBand;
 function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.min(.09,(now-previous)/1000);previous=now;
  if(document.hidden||root.hidden||!root.offsetWidth)return;
  const quiet=reduced.matches||!!root.closest('.reduceFlashes,.reduceMotion');
  if(!quiet)clock+=dt;
  for(let i=0;i<3;i++){
   const delta=target[i]-value[i];
   const rate=i===2?(delta<0?22:47):playing?33:92;
   value[i]+=reduced.matches?delta:bounds(delta,-rate*dt,rate*dt);
  }
  const [c,stress,h]=value.map(v=>v/100);
  const s=root.classList.contains('day')?0:stress;
  const band=Math.min(3,Math.floor(s*4));
  if(!quiet&&chosen===1&&stressBand!==undefined&&band>stressBand){
   stream.animate?.([{opacity:1},{opacity:1-band*.16},{opacity:1}],{duration:285,iterations:band===3?2:1});
  }
  stressBand=band;
  find('.pathGlow').classList.toggle('open',target[2]===100&&h>.985&&!root.classList.contains('day'));
  if(positions[chosen]!=='bar'){
   grow(h);
   garden.classList.toggle('fading',target[2]<value[2]);
   garden.classList.toggle('ripe',h>.98);
  }
  drawPulse(s,dt,quiet);
  if(chosen===0){paintClassic();return}
  if(chosen===1)paintStream(c,quiet?0:clock);
  else if(draw)draw(2,poolBounds,clock,c,s);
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
