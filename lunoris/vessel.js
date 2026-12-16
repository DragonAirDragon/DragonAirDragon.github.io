// Coordinates are in the local drawing bounds of each instrument, in a 1600 x 900 composition.
function createVessel(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false});
 if(!gl) return null;
 const vert=`#version 300 es
 out vec2 uv;
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
 }`;
 const frag=`#version 300 es
 precision highp float;
 in vec2 uv;
 out vec4 outColor;
 uniform vec2 size;
 uniform float time,life,heat;
 uniform int shape;
 // Local coordinates use the same units as the vector artwork.
 float softDisc(vec2 p,float r){return 1.-smoothstep(r-.8,r+.8,length(p));}
 float wave(float x,float t){
  return 3.2*sin(x*.047+t*1.14)+1.85*sin(x*.078-t*.85);
 }
 float gleam(vec2 p,vec2 c,vec2 r,float a){
  float x=cos(a), y=sin(a);
  return softDisc(mat2(x,-y,y,x)*(p-c)/r*10.,10.);
 }
 void main(){
  bool pool=shape==2;
  vec2 p=uv*size;
  vec2 q=p-(pool?vec2(124.):vec2(size.x*.5,71.));
  float t=time;
  float d=pool?length(q)-80.:length(vec2(max(0.,abs(q.x)-170.),q.y))-9.;
  if(d>45.){outColor=vec4(0.);return;}
  float alpha=1.-smoothstep(-.55,.55,d);
  float heading=pool?q.x:q.y;
  float ripple=wave(heading,t)*smoothstep(.0,.08,min(life,1.-life));
  float edge=pool?q.y+160.*life-80.+ripple:358.*life-q.x-179.;
  float wet=smoothstep(-1.,1.,edge)*step(.001,life);
  float depth=pool?clamp((q.y+80.)/160.,0.,1.):clamp((q.y+9.)/18.,0.,1.);
  vec3 water=mix(vec3(.255,.736,.807),vec3(.067,.277,.536),depth);
  // Two broad translucent bands drift past each other under a quiet surface.
  float drift=q.y+wave(q.x*.62,t*.68)*(pool?1.35:.52);
  float back=pool?edge+wave(q.x*1.14,-t*.77)+2.5:edge+sin(q.y*.19+t)*3.5+2.;
  float wash=smoothstep(-1.,2.,back);
  vec3 sky=mix(vec3(.09,.112,.205),vec3(.186,.282,.416),.45+.40*sin(q.y*.03+t*.32));
  vec3 col=mix(sky,vec3(.40,.673,.78),wash*.77);
  float focus=exp(-abs(edge)*.055);
  float veil=sin(.071*q.x+.017*drift+.4*t+sin(.034*q.x-t*.63));
  water+=vec3(.07,.08,.05)*(1.-smoothstep(-10.,10.,drift-(pool?16.:1.)));
  water+=vec3(.11,.14,.12)*focus*(.8+.2*veil);
  water+=vec3(.08,.14,.18)*exp(-abs(d)*.089);
  water+=vec3(.10,.16,.15)*pow(max(0.,veil),3.)*exp(-abs(edge)*.024);
  water+=vec3(.05,.085,.12)*exp(-abs(drift+12.+sin(q.x*.06+t)*5.)*.17);
  // Small rising beads remain tucked below the waterline.
  if(pool){
   for(int i=0;i<5;i++){
    float f=float(i);
    vec2 b=vec2(sin(f*4.+.72)*52.+3.*sin(t+f),78.-mod(34.*f+t*(7.+mod(f,3.)),151.));
    float sizeB=1.2+.8*(1.+cos(2.45*f));
    float light=softDisc(q-b,sizeB)-.66*softDisc(q-b-vec2(.5,.8),sizeB*.72);
    water+=light*vec3(.42,.36,.28)*smoothstep(4.,15.,edge);
   }
  }
  col=mix(col,water,wet);
  col=mix(col,vec3(.85,.96,1.),.78*(1.-smoothstep(.8,2.1,abs(edge)))*step(.001,life));
  // Apricot light draws a rounded, wavering burn front, with a few soft embers.
  float hot=heat*smoothstep(.001,.06,life);
  float flare=smoothstep(.6,1.,heat);
  float outside=0.;
  if(hot>0.){
   float span=pool?0.:abs(edge-3.);
   float x=pool?q.x:edge;
   float up=pool?-edge:-q.y;
   float curl=sin(x*.157+t*2.7)+.63*cos(x*.27-t*2.1);
   float tips=(8.+5.*curl+4.*sin(x*.084+t*2.2))*(.36+.84*hot);
   float base=pool?0.:6.;
   float reach=1.-smoothstep(4.,15.+hot*15.,span);
   float throat=(1.-smoothstep(base+tips-3.,base+tips+1.,up))*reach*smoothstep(pool?-13.:-19.,pool?-3.:-7.,up);
   float distanceToFire=pool?abs(edge):abs(edge-2.);
   float warmth=exp(-distanceToFire/(6.+5.*heat));
   float power=hot*(.25+.75*flare)*(.92+.08*cos(t*2.3));
   vec3 fire=mix(vec3(.81,.256,.218),vec3(.99,.672,.355),warmth);
   fire=mix(fire,vec3(1.,.904,.648),smoothstep(.66,1.,warmth)*.8);
   float weight=clamp(warmth*.95+throat*.97,0.,1.);
   col=mix(col,fire,weight*sqrt(power));
   if(!pool)outside=throat*sqrt(power)*flare;
   for(int i=0;i<4;i++){
    float f=float(i);
    float phase=fract(.253*f+t*.42);
    vec2 diff=vec2(x-8.*sin(t*1.43+f*3.1)-(pool?34.:9.)*cos(f*2.3),up-base-9.-phase*29.);
    float dust=softDisc(diff,2.8-phase)*sin(phase*3.14159)*power*flare;
    col=mix(col,vec3(1.,.91,.56),dust);
    if(!pool)outside+=dust;
   }
  }
  if(pool){
   float r=length(q)/80.;
   col=mix(col,vec3(.77,.85,.96),.31*pow(clamp(r,0.,1.),5.));
   col+=vec3(.065,.092,.10)*(1.-smoothstep(-60.,-12.,q.y+.22*q.x));
   float shine=gleam(q,vec2(-36.,-49.),vec2(16.,3.7),-.62)+softDisc(q-vec2(-54.,-32.),2.5);
   shine+=.61*gleam(q,vec2(44.,48.),vec2(12.,3.),-.77);
   col=mix(col,vec3(1.,1.,.96),.73*shine);
  }
  if(d>0.&&!pool)col=mix(vec3(.88,.33,.23),vec3(1.,.94,.64),outside);
  outColor=vec4(col,max(alpha,clamp(outside,0.,1.)));
 }`;

 const program=gl.createProgram();
 function attach(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
  gl.deleteShader(shader);
 }
 attach(gl.VERTEX_SHADER,vert);
 attach(gl.FRAGMENT_SHADER,frag);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=name=>gl.getUniformLocation(program,name);
 const uniforms=['time','life','heat','shape','size'].map(loc);
 let last=0;
 return function draw(mode,box,time,life,heat){
  if(last!==mode){
   const [x,y,w,h]=box;
   Object.assign(canvas.style,{left:x/16+'%',top:y/9+'%',width:w/16+'%',height:h/9+'%'});
   canvas.width=w*2;canvas.height=h*2;
   gl.viewport(0,0,w*2,h*2);
   gl.uniform2f(uniforms[4],w,h);
   gl.uniform1i(uniforms[3],mode);
   last=mode;
  }
  gl.uniform1f(uniforms[0],time);
  gl.uniform1f(uniforms[1],life);
  gl.uniform1f(uniforms[2],heat);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
