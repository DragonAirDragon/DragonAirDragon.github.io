// One material, drawn only while the pause progress card is on screen.
window.createPauseMoon=function(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false});
  if(!gl)return;
  const vert=`#version 300 es
  out vec2 uv;
  void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
    uv=p;
    gl_Position=vec4(p,0.,1.);
  }`;
  const frag=`#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 colour;
  uniform float t;
  uniform int sky;
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float valueNoise(vec2 p){
    vec2 f=fract(p),a=f*f*(3.-2.*f),i=floor(p);
    return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
  }
  float cloud(vec2 q){
    float m=0.,w=.54;
    for(int i=0;i<5;i++){
      m+=w*valueNoise(q);
      q=mat2(1.63,-1.23,1.23,1.63)*q+11.7;
      w*=.48;
    }
    return m;
  }
  void main(){
    float r=dot(uv,uv);
    if(r>1.)discard;
    vec3 n=vec3(uv,sqrt(1.-r));
    // A continuous view of the visible hemisphere. Compress the clouds at the limb.
    vec2 q=1.65*n.xy/(.69+n.z);
    float relief=cloud(5.1*q+7.5);
    float warp=cloud(q*1.72+vec2(t*.012,9.7));
    float vapour=cloud(q*vec2(1.4,3.8)+warp*1.43+vec2(-.031*t,.04));
    vec3 light=vec3(.68,.56,.63);
    vec3 night,body,high,rim;
    float pattern,shine=0.;
    if(sky==0){
      night=vec3(.32,.33,.62); body=vec3(.60,.78,.96);
      high=vec3(1.,.98,.89); rim=vec3(1.,.83,.56);
      pattern=smoothstep(.18,.73,vapour*.74+relief*.26);
      shine=.22*smoothstep(.56,.8,vapour);
    }else if(sky==1){
      light=vec3(.88,.4,-.23);
      night=vec3(.067,.034,.17); body=vec3(.38,.09,.38);
      high=vec3(1.,.31,.27); rim=vec3(1.,.32,.23);
      float smoke=cloud(q*2.7+vapour*2.4+vec2(.02,t*.055));
      pattern=smoothstep(.42,.79,smoke);
      shine=.52*smoothstep(.51,.76,smoke)*(.74+.26*sin(t*.7+warp*8.));
    }else if(sky==2){
      light=vec3(-.72,.44,.47);
      night=vec3(.05,.18,.38); body=vec3(.07,.67,.71);
      high=vec3(.91,.99,1.); rim=vec3(.84,.98,1.);
      float wave=sin(q.y*13.+q.x*5.+warp*11.+vapour*4.+t*.22);
      pattern=smoothstep(.22,.85,.85*warp+.34*vapour+.15*wave);
      shine=.34*pow(.5+.5*wave,5.)*vapour;
    }else{
      light=vec3(.44,.67,.52);
      night=vec3(.035,.25,.23); body=vec3(.42,.76,.45);
      high=vec3(1.,.92,.49); rim=vec3(1.,.85,.44);
      // Leaf midrib and pairs of arcing veins through translucent green.
      float stem=q.x-.32*q.y-.17*sin(3.*q.y)+.08*(warp-.5);
      float d=abs(stem);
      float veins=sin(14.*(q.y-.8*d-.3*d*d)+warp*4.);
      pattern=smoothstep(.2,.8,.68*warp+.4*relief+.11*veins);
      shine=.53*exp(-42.*d)+.27*pow(.5+.5*veins,7.)*exp(-1.6*d);
    }
    float sun=dot(n,normalize(light));
    float lighting=smoothstep(-.44,.81,sun+(relief-.5)*.22);
    vec3 c=mix(night,mix(body,high,pattern),.12+.88*lighting);
    c+=rim*shine*(.68+.32*lighting);
    c+=.11*(relief-.42)+.026*(hash(gl_FragCoord.xy)-.5);
    c=mix(c,rim,pow(1.-n.z,2.7)*.9);
    colour=vec4(c,1.);
  }`;
  let program,time,world,frame=0,mode=-1,previous=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function prepare(){
    program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      console.warn('Moon fallback',gl.getProgramInfoLog(program));
      program=null;
      return;
    }
    gl.useProgram(program);
    time=gl.getUniformLocation(program,'t');
    world=gl.getUniformLocation(program,'sky');
  }
  function draw(now){
    frame=0;
    if(mode<0||document.hidden||!program)return;
    if(!previous||now-previous>=50){
      gl.uniform1i(world,mode);
      gl.uniform1f(time,now*.001);
      gl.drawArrays(gl.TRIANGLES,0,3);
      previous=now;
    }
    if(!reduced.matches&&!canvas.closest('.reduceFlashes'))frame=requestAnimationFrame(draw);
  }
  function setMode(i){
    mode=i;
    previous=0;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();program=null});
  canvas.addEventListener('webglcontextrestored',()=>{prepare();setMode(mode)});
  document.addEventListener('visibilitychange',()=>setMode(mode));
  reduced.addEventListener('change',()=>setMode(mode));
  prepare();
  return setMode;
};
