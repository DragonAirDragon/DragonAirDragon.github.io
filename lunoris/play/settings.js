// The demo keeps the settings profile in memory. Preview changes never touch the host OS.
window.createSettings = function (root, api) {
  const tabs = ['Graphics','Accessibility','Audio','Controls','Camera','Language']
  const frames = ['F032','F001','F002','F006','F003','F007']
  const values = {}
  window.lunorisSettings = {values}
  const displayValue = (r,v) => r.format ? r.format(v) : r.decimal ? (v/100).toFixed(2) : v+'%'
  const row = (id,label,initial,help,extra = {}) => {
    values[id] = initial
    return {id,label,initial,help,...extra}
  }
  const choice = (id,label,items,i,help) => row(id,label,items[i],help,{items})
  const scalar = (id,label,initial,help,min=0,max=100,step=5,decimal=false) =>
    row(id,label,initial,help,{min,max,step,decimal})
  const sensitivity = (id,label,help,mouse=false) =>
    scalar(id,label,100,help,mouse?10:25,mouse?300:200,5,true)
  const quality = ['Low','Medium','High','Epic']
  const details = [
    ['ViewDistance','View distance','How far away objects remain visible.'],
    ['Shadows','Shadows','How clearly branches and grass cast shadows.'],
    ['GlobalIllumination','Global illumination','Light reflected from nearby surfaces.'],
    ['Reflections','Reflections','Detail in water and polished surfaces.'],
    ['PostProcessing','Post-processing','The quality of bloom and lens effects.'],
    ['Textures','Textures','Surface detail on characters and scenery.'],
    ['Effects','Effects','Detail in smoke, sparks and spells.'],
    ['Foliage','Foliage','The density of grass and small plants.'],
    ['Shading','Shading','How materials respond to light.']
  ].map(([id,label,help])=>choice(id,label,quality,3,help))
  const graphics = [
    choice('WindowMode','Window mode',['Fullscreen','Borderless','Windowed'],1,'Borderless uses the full desktop resolution.'),
    choice('Resolution','Resolution',['1280 × 720','1600 × 900','1920 × 1080','2560 × 1440','3840 × 2160'],2,'Choose Fullscreen or Windowed to change the resolution.'),
    row('VSync','VSync',false,'Match frames to the display to reduce tearing.'),
    choice('FrameRateLimit','Frame rate limit',['30','60','120','144','Unlimited'],4,'Limit the number of frames drawn each second.'),
    choice('OverallQuality','Overall quality',[...quality,'Custom'],3,'Set all nine detail levels together. Changing one creates a custom preset.'),
    row('AutoDetect','Auto-detect','Review','Preview the recommended graphics preset.'),
    choice('AntiAliasing','Anti-aliasing',['Off','FXAA','TAA','TSR'],3,'Smooth rough edges on branches and distant objects.'),
    scalar('ResolutionScale','Resolution scale',100,'Lower the internal resolution to improve performance.',50),
    ...details,
    row('VolumetricFog','Volumetric fog',true,'Let light pass through layers of mist.'),
    row('MotionBlur','Motion blur',true,'Soften the scene as the camera moves.'),
    scalar('Brightness','Brightness',50,'Adjust the light in the darkest parts of the scene.',0,100,1),
    row('Calibrate','Brightness calibration','Start','Adjust brightness until the left logo is barely visible.')
  ]
  const accessibility = [
    scalar('ScreenFXIntensity','Screen effects',100,'Adjust flashes, darkening and camera shake.',0,100,5,true),
    scalar('FearPulseIntensity','Fear pulse',100,'Adjust the pulse at the edges of the screen when fear rises.'),
    row('AntiMotionSickness','Reduce motion',false,'Reduce camera movement and motion effects.'),
    row('CompanionLabels','Companion labels',false,'Show the names of nearby companions.'),
    scalar('HUDScale','HUD scale',100,'Resize the indicators shown during play.',75,125),
    choice('SubtitleSize','Subtitle size',['Small','Medium','Large'],1,'Change the size of dialogue subtitles.'),
    row('SubtitleBackground','Subtitle background',true,'Add a dark wash behind dialogue.'),
    choice('HoldMode','Hold mode',['Hold','Toggle'],0,'Hold the button or press once to start and again to stop.'),
    row('ReduceFlashes','Reduce flashes',false,'Soften sudden changes in light.'),
    row('LightFeedingToggle','Toggle light feeding',true,'Press once to begin feeding and again to stop.'),
    row('AttunementVisual','Visual attunement',true,'Follow the rhythm of the light during Harmonic Attunement.'),
    scalar('CameraShake','Camera shake',100,'Adjust the strength of camera shake.'),
    scalar('FovLimit','Field of view shift',100,'Limit how far the field of view can change during an effect.'),
    choice('NightmareFilter','Nightmare effects',['Full','Reduced','Minimal'],0,'Soften pulses and distortion in the Nightmare.'),
    choice('SprintMode','Sprint input',['Hold','Toggle'],1,'Hold the sprint button or tap once to start running.')
  ]
  const audio = [
    scalar('MasterVolume','Master volume',100,'Adjust all sound together.'),
    scalar('SFXVolume','Effects volume',100,'Footsteps, wildlife and combat sounds.'),
    scalar('MusicVolume','Music volume',100,'The score during exploration and combat.'),
    scalar('UIVolume','Interface volume',100,'Sounds when moving through menus.'),
    scalar('VoiceVolume','Voice volume',100,'Dialogue and character voices.'),
    {...scalar('VoiceBoost','Speech boost',0,'Make dialogue easier to hear above the music.',0,6,1),format:v=>'+'+v+' dB'},
    {...row('FlinchDetection','Flinch detection',false,'Test a sudden sound without using your microphone.'),section:'Voice input'},
    {...scalar('MicSensitivity','Mic sensitivity',5,'Adjust the test signal until it crosses the gold line. Your microphone stays off.',1,10,1),format:v=>v+' / 10'},
    choice('AcousticWindow','Timing tolerance',['Standard','Extended','Relaxed'],0,'Allow more time to match a sound.'),
    choice('VoiceAlternative','Voice alternative',['Button','Hold','Off'],0,'Choose an alternative to vocal input.'),
    row('Muted','Mute',false,'Silence all game audio.'),
    row('MuteInBackground','Mute in background',false,'Silence the game when another window has focus.'),
    row('Vibration','Vibration',true,'Feel impacts through the controller.')
  ]
  const camera = [
    scalar('CameraHeight','Camera height',50,'How high the camera sits above Lunora.'),
    scalar('CameraSide','Camera side',50,'Move the camera from shoulder to shoulder.'),
    sensitivity('CameraYawSensitivity','Horizontal sensitivity','How fast the camera turns left and right.'),
    sensitivity('CameraPitchSensitivity','Vertical sensitivity','How fast the camera tilts up and down.'),
    sensitivity('AimYawSensitivity','Horizontal aim','Horizontal sensitivity while aiming.'),
    sensitivity('AimPitchSensitivity','Vertical aim','Vertical sensitivity while aiming.'),
    {...choice('PhotoSaveLocation','Save location',['Pictures','Videos','Desktop','Documents','Game data','Custom'],0,'Where Photo Mode stores pictures.'),section:'Photo Mode'},
    row('PhotoBrowseFolder','Custom folder','Browse','Choose a folder for Photo Mode.'),
    row('PhotoOpenFolder','Saved photos','View','Preview the current album.')
  ]
  const languages = [row('Language','Text language','English','English is the only language in this build.')]

  // Tools/UI/setup_rebind.py groups conflicts by device and gameplay context.
  const bindings = {
    Gameplay:[
      ['Move forward','W'],['Move back','S'],['Move left','A'],['Move right','D'],
      ['Jump','Space',0],['Dodge','Q',1],['Attack','Mouse 1',7],['Block','G',5],
      ['Interact','E',3],['Lock on','Mouse 3',11],['Draw or sheathe','4',14],
      ['Focus an animal','Z',4],['Pets menu','V',12],['Weapon select','H',2],
      ['Sprint (hold)','Shift'],['Sprint (toggle)',null,10],['Swim up','Space',0],
      ['Swim down','C',6],['Retro Pulse','X',15]
    ],
    'Animal Focus':[['Talk','1',12],['Pet','2',2]],
    'Lucid Rush':[['Left','B',14],['Right','E',15],['Down','T',13],['Up','X',12]],
    Menus:[['Confirm','Enter',0],['Back','Esc',1],['Previous tab','Q',4],['Next tab','E',5],['Secondary','R',3]]
  }
  const invert = row('InvertY','Invert Y axis',false,'Reverse vertical camera movement.')
  const devices = [
    [sensitivity('MouseSensitivity','Mouse sensitivity','How fast the mouse turns the camera.',true),invert],
    [sensitivity('GamepadSensitivity','Controller sensitivity','How fast the stick turns the camera.'),invert,
      choice('GlyphStyle','Button icons',['Auto','Xbox','PlayStation'],0,'Choose the symbols shown on controller prompts.')]
  ]
  devices.forEach((list,d)=>{
    for (const [group,actions] of Object.entries(bindings)) {
      actions.filter(a=>a[d+1]!=null).forEach(([label,k,p],i)=>{
        list.push(row(d+'_'+group+'_'+label,label,d?p:k,group,{bind:true,group,section:i===0?group:null}))
      })
    }
  })
  const $ = sel=>root.querySelector(sel)
  const wrap = (x,n)=>(x%n+n)%n
  const clamp = (x,a,b)=>Math.max(a,Math.min(x,b))
  let page=0, deviceIndex=0, index=0, isPad=false, modal=null, timer, custom='Dreams'
  function list(){return [graphics,accessibility,audio,devices[deviceIndex],camera,languages][page]}
  function current(){return list()[index]}
  function locked(r){return (r.id==='Resolution' && values.WindowMode==='Borderless') || r.id==='Language'}
  function put(r,v){
    values[r.id]=v
    api.changed(r.id,r.step?v/100:v)
  }
  function preset(level){
    put(graphics[4],level)
    if(level!=='Custom') details.forEach(r=>put(r,level))
  }
  const keys=window.LunorisKeys
  const style=()=>values.GlyphStyle==='Auto'?(api.autoStyle?.()||'Xbox'):values.GlyphStyle
  function setStyle(value){
    const row=devices[1].find(r=>r.id==='GlyphStyle')
    if(!row.items.includes(value)) return
    if(values.GlyphStyle!==value) put(row,value)
    if(!root.hidden){
      if(modal){
        prompts()
        // Preserve the active confirmation and its countdown while updating bindings.
        if(page===3) refreshList()
        modal.refresh?.()
      }else draw()
    }
  }
  const bindingRaw=(pad,action,group='Gameplay')=>values[Number(pad)+'_'+group+'_'+action]
  function icon(value){
    return typeof value==='number'?keys.pad(value,style()):keys.key(value)
  }
  function hint(key,pad){return icon(isPad?pad:key)}
  function button(action,name){return `<button data-action="${action}">${name}</button>`}
  function prompts(){
    $('.ls-tabs').innerHTML=button('prev',hint('Q',4))+tabs.map((name,i)=>
      `<button data-page="${i}" aria-pressed="${page===i}">${name}</button>`).join('')+button('next',hint('E',5))
    $('.ls-devices').hidden=page!==3
    $('.ls-devices').innerHTML=hint('Tab',2)+['Keyboard & mouse','Controller'].map((name,i)=>
      `<button data-device="${i}" aria-pressed="${i===deviceIndex}">${name}</button>`).join('')
    $('.ls-help').innerHTML=(page===5?'':button('accept',hint('Enter',0)+' Select')+button('reset',hint('R',3)+' Reset page'))+
      button('back',hint('Esc',1)+' Back')
  }
  function control(r){
    const v=values[r.id]
    if(r.bind) return icon(v)
    if(r.step) return `<input type="range" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" aria-label="${r.label}" style="--pct:${100*(v-r.min)/(r.max-r.min)}%"><span>${displayValue(r,v)}</span>`
    if(typeof v==='boolean') return `<span>${v?'On':'Off'}</span><i class="ls-switch" data-on="${v}"></i>`
    if(r.items) return `<i data-step="-1"></i><span>${v}</span><i data-step="1"></i>`
    return v
  }
  function refreshList(){
    const area=$('.ls-list')
    area.innerHTML=list().map((r,i)=>(r.section?`<div class="ls-group">${r.section}</div>`:'')+
      `<div class="ls-row" data-row="${i}" aria-disabled="${locked(r)}" role="${r.step?'group':'button'}">
        <span>${r.label}</span><div class="ls-value">${control(r)}</div></div>`).join('')
    focus(index)
  }
  function draw(){
    prompts()
    refreshList()
    api.before(page===3 && deviceIndex?'F012':frames[page])
  }
  function focus(i,scroll=true){
    index=i
    $('.ls-row.ls-focus')?.classList.remove('ls-focus')
    const el=$('[data-row="'+index+'"]')
    el.classList.add('ls-focus')
    if(scroll){
      const box=$('.ls-list')
      if(i===0) box.scrollTop=0
      else if(el.offsetTop<box.scrollTop) box.scrollTop=el.offsetTop
      else if(el.offsetTop+el.offsetHeight>box.scrollTop+box.clientHeight)
        box.scrollTop=el.offsetTop+el.offsetHeight-box.clientHeight
    }
    preview()
  }
  function open(p,d=isPad?1:0){
    page=wrap(p,tabs.length)
    deviceIndex=d
    index=0
    draw()
  }
  function controller(active){
    // Swap the left stick and directional pad on a symmetrical PlayStation layout.
    const ps=style()==='PlayStation'
    const [x,y]=ps?[87,112]:[132,165]
    const positions=[
      [265,142,30],[295,112,30],[235,112,30],[265,82,30],
      [87,52,42,28],[265,52,42,28],[87,20,40,32],[265,20,40,32],
      ps?[176,93,76,38]:[143,95,24],ps?[230,81,18,24]:[209,95,24],
      ps?[132,165,48,42]:[87,112,48,42],[220,165,48,42],
      [x,y-21,21],[x,y+21,21],[x-21,y,21],[x+21,y,21]
    ]
    const marks=positions.map(([cx,cy,w,h=w],i)=>{
      const svg=keys.padSVG(i,style(),true).replace('<svg ',`<svg x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" `)
      return `<g class="${active===i?'ls-lit':''}">${svg}</g>`
    }).join('')
    return `<svg class="ls-map" viewBox="0 0 352 256" aria-hidden="true">
      <defs><linearGradient id="ls-pad-fill" x2="0" y2="1"><stop stop-color="#394766"/><stop offset="1" stop-color="#171c34"/></linearGradient></defs>
      <path d="M47 61Q65 44 117 57Q176 66 235 57Q287 44 305 61C329 87 349 199 338 230Q325 258 297 237L251 194Q230 207 205 198H147Q122 207 101 194L55 237Q27 258 14 230C3 199 23 87 47 61Z" fill="url(#ls-pad-fill)" stroke="#b3c9df" stroke-width="1.5"/>
      <path d="M29 232Q33 180 62 159M323 232Q319 180 290 159" stroke="#7186a8" stroke-linecap="round" fill="none"/>
      ${ps?'':'<path d="M180 78A13 13 0 1 0 189 95Q169 97 180 78" fill="#ffeac5"/>'}
      ${marks}</svg>`
  }
  function keyboard(active){
    const rows=[['Esc',...'1234567890'],[...'QWERTYUIOP'],[...'ASDFGHJKL','Enter'],
      ['Shift',...'ZXCVBNM','Ctrl'],['Space','Mouse 1','Mouse 3','Mouse 2']]
    if(active && !rows.some(row=>row.includes(active))) rows[4].push(active)
    return '<div class="ls-keys" aria-hidden="true">'+rows.map(row=>'<div>'+row.map(k=>
      `<span class="${active===k?'ls-lit':''}">${icon(k)}</span>`).join('')+'</div>').join('')+'</div>'
  }
  // The meter is a deterministic UI sample. It never requests a recording device.
  const voiceSample=id=>id==='MicSensitivity'||id==='FlinchDetection'
  function testSignal(id){
    const peak=values.MicSensitivity*10, threshold=45
    const status=id==='FlinchDetection'&&!values.FlinchDetection?'Detection off':
      peak<threshold?'Below threshold':id==='FlinchDetection'?'Flinch detected':'Above threshold'
    return `<div class="ls-signal" style="--peak:${peak}%;--threshold:${threshold}%"><span>Test signal</span>
      <div class="ls-level" role="meter" aria-label="Test signal" aria-valuenow="${peak}" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <b role="status">${status}</b></div>`
  }
  function motionAllowed(){
    return !values.AntiMotionSickness&&!values.ReduceFlashes&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  function testLabel(id){
    if(voiceSample(id))return 'Test signal'
    if(values[id]===0||values[id]==='Minimal')return ''
    if(['CameraShake','FovLimit','ScreenFXIntensity','NightmareFilter'].includes(id)&&motionAllowed())return 'Preview'
    return ''
  }
  function replay(){
    const scene=$('.ls-preview .ls-scene')
    if(!scene||!testLabel(current().id))return
    const level=scene.querySelector('.ls-level')
    if(level)scene.querySelector('.ls-signal span').textContent='Peak '+level.getAttribute('aria-valuenow')+'%'
    scene.classList.remove('ls-playing')
    void scene.offsetWidth
    scene.classList.add('ls-playing')
  }
  function scene(r){
    const v=values, id=r.id, level=Number((details.includes(r)?quality.indexOf(v[id]):quality.indexOf(v.OverallQuality)))
    const blur=page===0?((100-v.ResolutionScale)/120 + (level<0?0:(3-level)*.083) + (id==='MotionBlur'&&v.MotionBlur ? .15 : 0)):0
    const x=page===4?(50-v.CameraSide)*.22:0, y=page===4?(v.CameraHeight-50)*.18:0
    const scale=page===4?1.32:id==='FovLimit'?1+v.FovLimit*.0024:1
    const style=`transform:translate(${x}%,${y}%) scale(${scale});filter:brightness(${.4+v.Brightness*.012}) blur(${blur}cqw)`
    let overlay=''
    let amount=0
    if(page===1){
      if(id.startsWith('Subtitle')) overlay=`<span class="ls-sub" style="font-size:${{Small:1.15,Medium:1.45,Large:1.8}[v.SubtitleSize]}cqw;background:${v.SubtitleBackground?'#060919cf':'transparent'}">Follow the moonlight.</span>`
      else if(id==='HUDScale') overlay=`<span class="ls-mini" style="font-size:${v.HUDScale/50}cqw">${'<i></i>'.repeat(6)}</span>`
      else if(id==='CompanionLabels'&&v.CompanionLabels) overlay='<span class="ls-companion">Companion</span>'
      else if(id==='HoldMode') overlay=`<span class="ls-sub">${icon(bindingRaw(isPad,'Interact'))} ${v.HoldMode==='Hold'?'Hold to interact':'Interact'}</span>`
      else if(id==='FearPulseIntensity') overlay=`<span class="ls-fear" style="opacity:${v[id]/100}"></span>`
      else if(id==='AttunementVisual'&&v[id])overlay=`<span class="ls-attune ${motionAllowed()?'ls-beat':''}"><img src="ColleactableOrb.webp" alt=""></span>`
      else if(id==='NightmareFilter'){
        amount={Full:1,Reduced:.45,Minimal:0}[v[id]]
        overlay='<span class="ls-night"></span>'
      }else if(id==='CameraShake'||id==='ScreenFXIntensity'||id==='FovLimit'){
        amount=v[id]/100
        if(id==='ScreenFXIntensity')overlay='<span class="ls-effects"></span>'
        if(id==='CameraShake')overlay='<span class="ls-shake"></span>'
      }
      else if(id==='ReduceFlashes'&&v.ReduceFlashes) overlay='<span class="ls-dim"></span>'
    }
    if(page===0&&id==='VolumetricFog'&&v.VolumetricFog) overlay='<span class="ls-fog"></span>'
    if(voiceSample(id))overlay=testSignal(id)
    else if(page===2){
      const volume=id==='VoiceBoost'?.45+v.VoiceBoost/12:v.Muted?0:v.MasterVolume/100*(r.step&&id!=='MasterVolume'?v[id]/100:1)
      overlay='<div class="ls-wave">'+Array.from({length:59},(_,i)=>
        `<i style="height:${2+volume*(10+70*Math.sin(i*.27)**2*Math.cos(i*.72)**2)}%"></i>`).join('')+'</div>'
    }
    if(page===5) overlay='<span class="ls-sub">Follow the moonlight.</span>'
    return `<div class="ls-scene ${page===0&&v.WindowMode==='Windowed'?'ls-window':''}" data-effect="${id}" style="--amount:${amount}"><div style="${style}"></div>${overlay}</div>`
  }
  function folder(){
    return values.PhotoSaveLocation==='Custom'?custom:values.PhotoSaveLocation+' / Lunoris'
  }
  function preview(){
    const r=current(), active=r.bind?values[r.id]:deviceIndex?11:null
    const content=page===3?(deviceIndex?controller(active):keyboard(active)):scene(r)
    const help=r.bind?r.group+'  ·  '+icon(active):r.id.startsWith('Photo')?folder():
      r.id==='WindowMode'?({Fullscreen:'Fill the display at the selected resolution.',Borderless:r.help,Windowed:'Play in a resizable window.'})[values.WindowMode]:r.help
    const test=testLabel(r.id)
    $('.ls-preview').innerHTML=`${content}<div class="ls-title">${r.label}</div><div>${help}</div>`+
      (test?button('test',hint('T',2)+' '+test):'')
  }
  function close(){
    clearInterval(timer)
    modal=null
    $('.ls-overlay').hidden=true
    draw()
  }
  function choose(i){
    const {resolve}=modal
    close()
    resolve(i)
  }
  function ask(title,body,options,resolve,selected=0){
    modal={resolve,options,selected}
    const overlay=$('.ls-overlay')
    overlay.hidden=false
    overlay.innerHTML=`<div class="ls-title">${title}</div><div class="ls-message">${body}</div>
      <div class="ls-options">${options.map((name,i)=>`<button data-option="${i}">${name}</button>`).join('')}</div>`
    selectOption(selected)
  }
  function selectOption(i){
    modal.selected=wrap(i,modal.options.length)
    root.querySelectorAll('[data-option]').forEach((el,j)=>el.classList.toggle('ls-focus',j===modal.selected))
  }
  function confirmDisplay(old){
    const end=Date.now()+15000
    function revert(){
      put(graphics[0],old.WindowMode)
      put(graphics[1],old.Resolution)
    }
    ask('Keep display settings?',values.WindowMode+'  ·  '+values.Resolution+'<br>Reverting in <span class="ls-seconds">15</span> s',
      ['Keep','Revert'],answer=>{if(answer!==0){revert();draw()}},1)
    modal.undo=revert
    timer=setInterval(()=>{
      const left=Math.ceil((end-Date.now())/1000)
      if(left<=0) choose(-1)
      else $('.ls-seconds').textContent=left
    },250)
  }
  function displayState(){return {WindowMode:values.WindowMode,Resolution:values.Resolution}}
  function reset(){
    const name=page===3?(deviceIndex?'controller':'keyboard and mouse'):tabs[page].toLowerCase()
    ask('Restore defaults?',`Reset all ${name} settings?`,['Reset','Cancel'],answer=>{
      if(answer!==0) return
      const old=displayState()
      list().forEach(r=>put(r,r.initial))
      if(page===4) custom='Dreams'
      draw()
      if(old.WindowMode!==values.WindowMode||old.Resolution!==values.Resolution) confirmDisplay(old)
    },1)
  }
  function capture(v){
    const r=current(), old=values[r.id]
    close()
    if(old===v) return
    const conflicts=list().filter(other=>other.bind && other.group===r.group && values[other.id]===v)
    if(!conflicts.length){put(r,v);draw();return}
    api.before('R002')
    const message=()=>`${icon(v)} is already assigned to ${conflicts.map(c=>c.label).join(' and ')}.`
    ask(r.label,message(),['Swap','Replace','Cancel'],answer=>{
      if(answer!==0&&answer!==1) return
      conflicts.forEach(c=>put(c,answer===0?old:null))
      put(r,v)
      draw()
    })
    modal.refresh=()=>{$('.ls-message').innerHTML=message()}
  }
  // Match LunorisDisplay::LogoGrey on first launch and in Settings > Graphics.
  function logoLevels(value){
    const gamma=.4+.012*value
    return [.06,.4,1].map(level=>Math.pow(level,1/gamma))
  }
  function calibrate(delta){
    modal.light=clamp(modal.light+delta,0,100)
    const levels=logoLevels(modal.light)
    const keys=['--low','--mid','--high']
    keys.forEach((key,i)=>$('.ls-sky').style.setProperty(key,levels[i]))
    $('.ls-percent').textContent=modal.light+'%'
    $('.ls-light').value=modal.light
    $('.ls-light').style.setProperty('--pct',modal.light+'%')
    modal.onLight(modal.light)
  }
  function adjust(step){
    const r=current(), id=r.id, v=values[id]
    if(locked(r)) return
    if(r.bind){
      api.before('R008')
      const input=deviceIndex?'Press a controller button.':'Press a key or mouse button, or scroll.'
      const cancel=()=>icon(deviceIndex?8:'Esc')+' Cancel'
      ask(r.label,input,[cancel()],()=>{})
      modal.refresh=()=>{$('[data-option="0"]').innerHTML=cancel()}
      modal.capture=true
    }else if(id==='AutoDetect'){
      ask('Recommended preset','High  ·  100% resolution scale  ·  TSR',['Apply','Cancel'],i=>{
        if(i===0){preset('High');put(graphics[6],'TSR');put(graphics[7],100);draw()}
      })
    }else if(id==='Calibrate'){
      api.before('F009')
      ask('Brightness','The left logo should be barely visible and the right one bright.<div class="ls-sky"><i></i><i></i><i></i></div>'+
        button('darker','‹')+'<input type="range" min="0" max="100" aria-label="Brightness" class="ls-light">'+button('lighter','›')+'<span class="ls-percent"></span>', ['Apply','Cancel'],i=>{
          if(i===0){put(graphics.find(r=>r.id==='Brightness'),light);draw()}
        })
      let light=values.Brightness
      modal.onLight=v=>{light=v}
      modal.light=values.Brightness
      calibrate(0)
    }else if(id==='PhotoBrowseFolder'){
      const albums=['Dreams','Landscapes','Portraits']
      ask('Custom folder','Pictures / Lunoris',albums.concat('Cancel'),i=>{
        if(albums[i]){custom=albums[i];put(camera[6],'Custom');draw()}
      })
    }else if(id==='PhotoOpenFolder'){
      ask(folder(),scene(r),['Back'],()=>{})
    }else{
      const old=displayState()
      const next=r.items?r.items[wrap(r.items.indexOf(v)+step,r.items.length)]:
        r.step?clamp(v+r.step*step,r.min,r.max):!v
      if(id==='OverallQuality') preset(next)
      else put(r,next)
      if(details.includes(r)) put(graphics[4],details.every(d=>values[d.id]===next)?next:'Custom')
      if(id==='WindowMode'&&next==='Borderless') put(graphics[1],graphics[1].initial)
      draw()
      if(id in old) confirmDisplay(old)
    }
  }
  function act(action){
    if(modal){
      if(action==='back') choose(-1)
      else if(action==='accept') choose(modal.selected)
      else if(modal.onLight&&['left','right','darker','lighter'].includes(action)){
        calibrate(action==='left'||action==='darker'?-5:5)
      }else if(['up','down','left','right'].includes(action)) selectOption(modal.selected+(['up','left'].includes(action)?-1:1))
      return
    }
    switch(action){
      case 'prev': case 'next': open(page+(action==='next'?1:-1));break
      case 'device': if(page===3)open(3,1-deviceIndex);break
      case 'test': replay();break
      case 'up': case 'down': focus(wrap(index+(action==='up'?-1:1),list().length));break
      case 'accept':case 'left': case 'right':adjust(action==='left'?-1:1);break
      case 'reset': if(page!==5)reset();break
      case 'back': api.back();break
    }
  }
  function key(e){
    if(modal?.capture){
      if(e.repeat) return true
      if(e.key==='Escape') choose(-1)
      else if(!deviceIndex && /^[a-zA-Z0-9]+$/.test(e.code))
        capture(keys.fromCode(e.code))
      return true
    }
    const action=({KeyQ:'prev',KeyE:'next',Tab:'device',KeyT:'test',KeyR:'reset',Escape:'back',ArrowUp:'up',ArrowDown:'down',
      ArrowLeft:'left',ArrowRight:'right',Enter:'accept',Space:'accept'})[e.code]
    if(!action||action==='device'&&page!==3||action==='test'&&!testLabel(current().id))return false
    if(!e.repeat||action==='up'||action==='down'||(!modal&&current().step&&['left','right'].includes(action))) act(action)
    return true
  }
  function pad(i){
    if(modal?.capture){
      if(i===8||(!deviceIndex&&i===1))choose(-1)
      else if(deviceIndex&&i>=0&&i!==9&&i<16)capture(i)
      return i!==9
    }
    const action=['accept','back',testLabel(current().id)?'test':'device','reset','prev','next',,,,,,,'up','down','left','right'][i]
    if(!action)return false
    act(action)
    return true
  }
  root.innerHTML=`<div class="ls-tabs"></div><div class="ls-devices" hidden></div>
    <div class="ls-list"></div><div class="ls-preview"></div><div class="ls-help"></div>
    <div class="ls-overlay" role="dialog" aria-modal="true" hidden></div>`
  root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('wheel',e=>{
    if(!modal?.capture||deviceIndex||!e.deltaY||e.ctrlKey)return
    e.preventDefault()
    capture(e.deltaY<0?'Wheel Up':'Wheel Down')
  },{passive:false})
  root.addEventListener('auxclick',e=>{
    if(!modal?.capture||deviceIndex||![1,2,3,4].includes(e.button))return
    e.preventDefault()
    capture(keys.mouseButton(e.button))
  })
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button')?.dataset, el=e.target.closest('[data-row]')
    if(modal){
      if(btn?.option!=null)choose(+btn.option)
      else if(btn?.action)act(btn.action)
      else if(modal.capture&&!deviceIndex)capture('Mouse 1')
    }else if(btn?.page!=null)open(+btn.page)
    else if(btn?.device!=null)open(3,+btn.device)
    else if(btn?.action)act(btn.action)
    else if(el){
      focus(+el.dataset.row,false)
      if(!current().step)adjust(Number(e.target.dataset.step)||1)
    }
  })
  root.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons||(!e.movementX&&!e.movementY)) return
    const el=e.target.closest('[data-row]'), opt=e.target.closest('[data-option]')
    if(modal&&opt)selectOption(+opt.dataset.option)
    else if(!modal&&el&&index!==+el.dataset.row)focus(+el.dataset.row,false)
  })
  root.addEventListener('input',e=>{
    if(modal?.onLight){calibrate(+e.target.value-modal.light);return}
    const el=e.target.closest('[data-row]')
    if(!el||modal)return
    const slider=e.target, v=+slider.value
    focus(+el.dataset.row,false)
    const r=current()
    put(r,v)
    slider.style.setProperty('--pct',100*(v-r.min)/(r.max-r.min)+'%')
    slider.nextElementSibling.textContent=displayValue(r,v)
    preview()
  })
  return {
    key,pad,
    style,setStyle,bindingRaw,holdMode:()=>values.HoldMode,
    logoLevels,getValue:name=>values[name],
    setBrightness(value){put(graphics.find(r=>r.id==='Brightness'),clamp(value,0,100))},
    refreshStyle(){if(values.GlyphStyle==='Auto')setStyle('Auto')},
    device(p){isPad=p;prompts();if(page===1||page===2)preview()},
    enter(from){isPad=api.padMode();open(from==='story'?1:0)},
    leave(){clearInterval(timer);modal?.undo?.();modal=null;$('.ls-overlay').hidden=true}
  }
}
