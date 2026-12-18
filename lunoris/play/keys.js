// Prompts use a 32-unit grid, including the optical padding. All marks are paths.
// Keep a readable key name next to the art for assistive technology and rebinding.
window.LunorisKeys = (() => {
  const ink='var(--lk-ink,#171525)';
  const esc=s=>String(s).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
  const svg=(width,art)=>`<svg class="lk-svg" aria-hidden="true" focusable="false" viewBox="0 0 ${width} 32" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  const path=(d,fill='currentColor')=>`<path fill="${fill}" d="${d}"/>`;
  const line=(d,w=2.7,c=ink)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const group=(t,a)=>`<g transform="${t}">${a}</g>`;
  const disc=(x,y,r,c='currentColor')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const icon=(name,art)=>`<kbd class="lk" aria-label="${esc(name)}" title="${esc(name)}"><span class="lk-name">${esc(name)}</span>${art}</kbd>`;
  // Centreline lettering for small keycaps. Keeping the same strokes also avoids
  // a substituted system glyph when the interface font lacks a controller mark.
  const pen={
    A:'M0 14 5 0 10 14M2 9h6', B:'M0 0H6C11 0 11 7 6 7H0M6 7C12 7 11 14 6 14H0V0',
    C:'M10 2C7-1 0-1 0 7S7 15 10 12', D:'M0 0H3Q10 0 10 7T3 14H0Z',
    E:'M10 0H0V14H10M0 7H8', F:'M10 0H0V14M0 7H8',
    G:'M10 2C7-1 0-1 0 7S7 15 10 12V8H6', H:'M0 0V14M10 0V14M0 7H10',
    I:'M1 0H9M5 0V14M1 14H9', J:'M9 0V9Q9 14 5 14Q1 14 0 11', K:'M0 0V14M10 0 0 9M4.6 5 10 14',
    L:'M0 0V14H10', M:'M0 14V0L5 9 10 0V14', N:'M0 14V0L10 14V0',
    O:'M5 0Q0 0 0 7T5 14T10 7T5 0Z', P:'M0 14V0H6C11 0 11 8 6 8H0',
    Q:'M5 0Q0 0 0 7T5 14T10 7T5 0ZM6 10 11 15',
    R:'M0 14V0H6C11 0 11 7 6 7H0M5 7 10 14', S:'M9.5 2C6-2 0 0 0 3.5S10 6 10 10.5S3 15 0 12',
    T:'M0 0H10M5 0V14', U:'M0 0V9Q0 14 5 14T10 9V0', V:'M0 0 5 14 10 0',
    W:'M-1 0 1.5 14 5 4 8.5 14 11 0', X:'M0 0 10 14M10 0 0 14', Y:'M0 0 5 7 10 0M5 7V14', Z:'M0 0H10L0 14H10',
    0:'M5 0Q.5 0 .5 7T5 14T9.5 7T5 0Z',1:'M1.5 3 6 0V14M2 14H10',
    2:'M0 3C2-2 10-1 10 3Q10 6 6 9L0 14H10',3:'M0 1Q4-1 8 1C11 3 9 7 4 7C12 7 11 16 1 13',
    4:'M8 14V0L0 10H11',5:'M10 0H1L.5 7C9 3 13 10 7 13Q4 15 0 13',
    6:'M9 1Q1-2 0 8C-1 16 10 16 10 10Q10 4 1 7',7:'M0 0H10L3 14',
    8:'M5 7C-2 7-1 0 5 0S12 7 5 7C-2 7-2 14 5 14S12 7 5 7Z',
    9:'M1 13Q9 16 10 6C11-2 0-2 0 4Q0 10 9 7',
    '+':'M0 7H10M5 2V12','-':'M0 7H10','=':'M0 4H10M0 10H10','/':'M1 14 9 0','\\':'M1 0 9 14',
    '[':'M8 0H3V14H8',']':'M2 0H7V14H2',"'":'M5 0V4',';':'M5 4V4.5M5 10 4 14',',':'M5 11 3 15','.':'M5 13V13.3',
    '~':'M0 8Q1 4 5 7T10 6','`':'M3 0 6 4','*':'M5 2V12M0 4 10 10M0 10 10 4',
    '?':'M1 3C2-1 9-1 9 3S5 6 5 9M5 13V13.3'
  };
  function letters(str,x,y,scale=1){
    const w=15*str.length-5;
    return group(`translate(${x} ${y}) scale(${scale}) translate(${-w/2} -7)`,
      [...str].map((c,i)=>group('translate('+i*15+' 0)',line(pen[c]||pen['?'],scale<.91?2.75:2.5))).join(''));
  }
  const keyNames={
    Zero:'0',One:'1',Two:'2',Three:'3',Four:'4',Five:'5',Six:'6',Seven:'7',Eight:'8',Nine:'9',
    Add:'NumpadAdd',Subtract:'NumpadSubtract',Multiply:'NumpadMultiply',Divide:'NumpadDivide',Decimal:'NumpadDecimal',
    Escape:'Esc',Control:'Ctrl',SpaceBar:'Space',BackSpace:'Backspace',Hyphen:'Minus',Equal:'Equals',
    BracketLeft:'LeftBracket',BracketRight:'RightBracket',Quote:'Apostrophe',Backquote:'Tilde',OS:'Meta',Command:'Meta',
    Up:'ArrowUp',Down:'ArrowDown',Left:'ArrowLeft',Right:'ArrowRight','←':'ArrowLeft','↑':'ArrowUp','→':'ArrowRight','↓':'ArrowDown',
    '+':'Plus','=':'Equals','−':'Minus','-':'Minus',' ':'Space',LMB:'Mouse 1',RMB:'Mouse 2',MMB:'Mouse 3',
    LeftMouseButton:'Mouse 1',RightMouseButton:'Mouse 2',MiddleMouseButton:'Mouse 3',MouseScrollUp:'Wheel Up',
    MouseScrollDown:'Wheel Down',MouseWheelAxis:'Wheel',Mouse4:'Mouse 4',Mouse5:'Mouse 5',
    ThumbMouseButton:'Mouse 4',ThumbMouseButton2:'Mouse 5'
  };
  const names={
    Minus:'-',Plus:'+',Equals:'=',LeftBracket:'[',RightBracket:']',Slash:'/',Backslash:'\\',Apostrophe:"'",Tilde:'~',
    Period:'.',Comma:',',Semicolon:';',Delete:'DEL',Insert:'INS',PageUp:'PGU',PageDown:'PGD',CapsLock:'CAPS',
    NumLock:'NUM',ScrollLock:'SCR',PrintScreen:'PRT',ContextMenu:'MENU',Pause:'PAU',IntlBackslash:'\\',AltGraph:'ALT',
    NumpadAdd:'N+',NumpadSubtract:'N-',NumpadMultiply:'N*',NumpadDivide:'N/',NumpadDecimal:'N.',NumpadEqual:'N='
  };
  const signs={
    Enter:[43,'M33 8V17H10M16 11 10 17 16 23'],
    Shift:[42,'M21 6 10 17H16V23H26V17H32Z'],
    Tab:[42,'M10 9V21M32 9V21M14 15H28M23 10 28 15 23 20'],
    Backspace:[46,'M8 15 15 8H38V22H15ZM22 12 29 18M22 18 29 12'],
    Space:[65,'M10 13V19H55V13'],
    Meta:[36,'M14 10C14 3 6 5 8 10Q8 12 14 12H22Q28 12 28 9C28 4 22 4 22 10V20C22 26 29 25 28 20Q28 18 22 18H14Q8 18 8 21C8 26 14 26 14 20Z']
  };
  const arrow='M16 23V7M9 14 16 7 23 14';
  function mouse(name){
    const wheel=name.startsWith('Wheel'),side=name==='Mouse 4'||name==='Mouse 5';
    const left=name==='Mouse 1',right=name==='Mouse 2',middle=name==='Mouse 3'||wheel;
    const shell='M14 2Q3 2 3 13V19Q3 30 14 30T25 19V13Q25 2 14 2Z';
    let art=path(shell,ink)+line(shell,2.4,'currentColor');
    if(left||right)art+=group(right?'translate(28 0) scale(-1 1)':'translate(0 0)',path('M13 2V15H3V11Q3 2 13 2Z'));
    art+=line('M4 15H24M14 2V6',1.8,'currentColor');
    art+=`<rect x="10.6" y="5" width="6.8" height="11" rx="3.3" fill="${middle?'currentColor':ink}" stroke="${ink}" stroke-width="1.8"/>`;
    if(!middle)art+=line('M14 8V12',2.2,'currentColor');
    // Keep at least five units of air after the shell, including round stroke caps.
    if(wheel){
      art+=group(`translate(24 1) rotate(${name==='Wheel Down'?180:0} 16 15)`,line(name==='Wheel'?'M16 24V6M10 12 16 6 22 12M10 18 16 24 22 18':arrow,3,'currentColor'));
    }else if(side){
      art+=group('translate(33 9)',line(pen[name.slice(-1)],2.6,'currentColor'));
    }
    return svg(wheel?50:side?47:28,art);
  }
  function key(value){
    if(value==null||value==='')return icon('Unbound',svg(32,line('M8 16H24',2.8,'currentColor')));
    const raw=String(value).replace(/^(?:Key|Digit)([A-Z0-9])$/,'$1').replace(/^(?:Left|Right)(Shift|Control|Alt|Command)$/,'$1')
      .replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/,'$1');
    const name=Object.hasOwn(keyNames,raw)?keyNames[raw]:raw;
    if(/^(?:Mouse [1-5]|Wheel(?: Up| Down)?)$/.test(name))return icon(name,mouse(name));
    const turn=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(name);
    let w=32,mark;
    if(turn!==-1)mark=group(`rotate(${turn*90} 16 15)`,line(arrow,3));
    else if(Object.hasOwn(signs,name)||name==='NumpadEnter'){
      const [width,d]=signs[name==='NumpadEnter'?'Enter':name];
      w=width;mark=line(d,2.5);
      if(name==='NumpadEnter'){mark=letters('N',12,15,.8)+group('translate(14 3) scale(.8)',mark);w=48}
    }else{
      const text=(Object.hasOwn(names,name)?names[name]:name.replace(/^Numpad(\d)$/,'N$1')).toUpperCase().slice(0,5);
      const scale=text.length===1 ? 1.06 : text.length===2 ? .94 : .82;
      w=Math.max(w,Math.ceil((15*text.length-5)*scale+14));
      mark=letters(text,w/2,15,scale);
    }
    const cap=`M6 2H${w-6}Q${w-2} 2 ${w-2} 6V23Q${w-2} 27 ${w-6} 27H6Q2 27 2 23V6Q2 2 6 2Z`;
    const lip=`M2 24Q2 28 6 28H${w-6}Q${w-2} 28 ${w-2} 24V26Q${w-2} 31 ${w-6} 31H6Q2 31 2 26Z`;
    return icon(name,svg(w,path(cap)+`<g opacity=".66">${path(lip)}</g>`+mark));
  }
  const psMarks=['M10 10 22 22M10 22 22 10','M16 8.3A7.7 7.7 0 1 0 16 23.7A7.7 7.7 0 1 0 16 8.3Z','M9 9H23V23H9Z','M16 7.5 25 23H7Z'];
  const xbox=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3'];
  const ps=['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Touchpad','Options','L3','R3'];
  const direction=['Up','Down','Left','Right','Horizontal','Vertical','All'];
  function dpad(i,single){
    const angle=[0,180,-90,90];
    const on=n=>i===n||i===4&&n>=2||i===5&&n<2||i===6;
    if(single)return group(`rotate(${angle[i]} 16 16)`,path('M3 3H29V19L16 30 3 19Z')+path('M16 7 23 16H9Z',ink));
    return angle.map((a,n)=>group(`rotate(${a} 16 16)`,
      `<g opacity="${on(n)?1:.33}">${path('M10.7 1H21.3V10L16 14.5 10.7 10Z')}</g>`+
      (on(n)?path('M16 2.7 20 8.7H12Z',ink):''))).join('')+disc(16,16,2.7,ink);
  }
  function thumb(right,pressed,diagram){
    const side=right?'R':'L';
    if(diagram)return disc(19,16,15)+disc(19,16,12,ink)+disc(19,16,10.5)+letters(side,19,16,.91);
    if(pressed)return disc(19,19,12.7)+letters(side+'3',19,19,.67)+path('M11 0H27L19 6Z');
    return disc(19,16,11.3)+letters(side,19,16,.93)+
      [0,90,180,270].map(a=>group(`rotate(${a} 19 16)`,path('M19 0 23 4H15Z'))).join('');
  }
  function padSVG(i,style,diagram=false){
    const sony=style==='PlayStation',buttons=sony?ps:xbox;
    if(i>=0&&i<4)return svg(32,disc(16,16,15)+(sony?line(psMarks[i],2.65):letters(buttons[i],16,16,1.08)));
    if(i>=4&&i<=7){
      const trigger=i>5, right=i%2, w=trigger?40:48;
      const body=trigger?'M7 1H33Q38 1 38 6V14C38 25 25 30 8 31Q1 31 2.5 25Q5.5 14 3 6Q2 1 7 1Z':
        'M2 18Q2 8 13 7L42 4Q46 4 46 8V23Q46 27 42 27H6Q2 27 2 23Z';
      // The waist of the trigger is inset on the outer edge only. Centre the
      // upright label between the two walls at its x-height on each side.
      const cx=trigger?(right?19:21):w/2;
      return svg(w,group(right?`translate(${w} 0) scale(-1 1)`:'translate(0 0)',path(body))+
        letters(buttons[i],cx,trigger?14:16.5,trigger ? .84 : .93));
    }
    if(i===8&&sony)return svg(50,path('M3 5H47L44 27H6Z')+line('M10 22H40',1.9)+[13,21,29,37].map(x=>disc(x,13,1.35,ink)).join(''));
    if(i===8)return svg(32,disc(16,16,15)+line('M11 17H7V9H19V12M13 14H24V23H13Z',2.15));
    if(i===9&&sony)return svg(32,path('M11 12Q11 8 16 8T21 12V26Q21 31 16 31T11 26Z')+line('M16 2V5M6 5 9 8M26 5 23 8',2.4,'currentColor'));
    if(i===9)return svg(32,disc(16,16,15)+line('M9 11H23M9 16H23M9 21H23',2.35));
    if(i===10||i===11||i==='LS'||i==='RS')return svg(38,thumb(i===11||i==='RS',typeof i==='number',diagram));
    if(i===16)return svg(32,disc(16,16,15)+line('M7 16 16 8 25 16M10 15V23H22V15',2.5));
    const d=({horizontal:4,vertical:5,all:6})[i]??i-12;
    return svg(32,d>=0&&d<=6?dpad(d,diagram&&d<4):line('M8 16H24',2.8,'currentColor'));
  }
  function pad(i,style){
    if(i==null)return key(null);
    const name=(style==='PlayStation'?ps:xbox)[i]||({LS:'Left stick',RS:'Right stick',horizontal:'D-pad left and right',vertical:'D-pad up and down',all:'D-pad',16:'Home'})[i]||'D-pad '+direction[i-12];
    return icon(name,padSVG(i,style));
  }
  // Capture and gameplay must use the same names, including modifier keys and side buttons.
  const fromCode=code=>code.replace(/^(Key|Digit)/,'').replace(/^(Shift|Control|Alt)(Left|Right)$/,'$1').replace(/^Control$/,'Ctrl');
  const mouseButton=button=>['Mouse 1','Mouse 3','Mouse 2','Mouse 4','Mouse 5'][button];
  return {key,pad,padSVG,fromCode,mouseButton};
})();
