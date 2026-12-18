// Off-axis perspective keeps the lunar disc circular beside the menu. Both
// passes share the same camera. The surface is the disc photo used in dream.js.
window.createModeSky = function (canvas, assets) {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false});
  if (!gl) {
    // Keep the choices and both phases readable even with hardware acceleration off.
    const disc = document.createElement('div');
    disc.className = 'gm-still';
    const image = new Image();
    disc.append(image);
    canvas.replaceWith(disc);
    assets.then(data => {
      disc.parentNode.style.backgroundImage = `radial-gradient(circle at 73% 41%, #eac9d3, #403269 20%, #0a1028 60%), url("${data.sky}")`;
      disc.parentNode.style.backgroundBlendMode = 'screen';
      image.src = data.moon;
    });
    return {enter(){}, leave(){}, phase(i){disc.classList.toggle('crescent', !!i);}};
  }

  const uniforms = `#version 300 es
    precision highp float;
    uniform vec2 size;
    uniform vec3 camera;
    uniform float t, phase;
    const vec2 center = vec2(.732,.274);
    const vec3 moon = vec3(0.,1.24,0.);
    const float focal = 1.53;
  `;
  const fullscreen = `#version 300 es
    void main() {
      gl_Position=vec4(gl_VertexID==1 ? 3. : -1.,gl_VertexID==2 ? 3. : -1.,0.,1.);
    }`;
  const night = uniforms + `
    uniform sampler2D lunar, sky, grain;
    out vec4 color;

    // Bilinearly sampled noise. Skew alternate octaves to break up the grid.
    float noise(vec2 p) { return textureLod(grain,p/256.,0.).r; }
    float mist(vec2 p) {
      float f=0.;
      float a=.525;
      for (int i=0;i<5;i++) {
        f+=a*noise(p);
        p=mat2(1.6,1.21,-1.21,1.6)*p;
        a*=.5;
      }
      return f;
    }

    vec3 surface(vec3 n, vec3 ray, vec3 light, vec3 tint) {
      float angle=.21*phase+.05*sin(.037*t);
      n.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*n.xz;
      vec2 uv=vec2(.481,.505)+n.xy*vec2(.305,.407);
      float albedo=textureLod(lunar,uv,0.).r;
      float maria=smoothstep(.12,.95,albedo);
      float sun=smoothstep(-.15,.42,dot(n,light)+.12*(maria-.5));
      float rim=pow(1.-clamp(-dot(n,ray),0.,1.),3.);
      vec3 dark=vec3(.132,.12,.246)+maria*vec3(.155,.128,.18);
      vec3 bright=vec3(.345,.318,.476)+maria*tint*.71;
      return mix(dark,bright,sun)+rim*.21*tint;
    }

    vec3 ridges(vec3 c,vec2 p) {
      float x=p.x+camera.x*.07;
      for(int i=0;i<3;i++) {
        float layer=float(i);
        float peak=mist(vec2(7.*x+layer*31.,layer*8.+12.));
        float y=.025-layer*.021+(.072+.16*smoothstep(.1,.55,abs(x)))*peak;
        vec3 rocks=mix(vec3(.29,.26,.45),vec3(.08,.08,.2),layer*.45);
        rocks+=vec3(.33,.19,.16)*exp(-abs(x)*3.)*(1.-layer*.41)*(1.-phase);
        c=mix(c,rocks,1.-smoothstep(y-.002,y,p.y));
        x+=camera.x*.08;
      }
      return c;
    }

    void main() {
      vec2 uv=gl_FragCoord.xy/size;
      vec2 p=(uv-center)*vec2(size.x/size.y,1.);
      vec3 ray=normalize(vec3(p,-focal));
      vec3 oc=moon-camera;
      float b=dot(oc,ray);
      float d2=max(0.,dot(oc,oc)-b*b);
      float edge=sqrt(d2)-1.;
      vec3 light=normalize(vec3(.67,.46,.86-1.42*phase));
      vec3 tint=mix(vec3(1.,.89,.63),vec3(.67,.82,1.),phase);
      vec2 q=ray.xy+camera.xy*.018;
      float drift=t*.011;
      float n=mist(q*7.+vec2(0.,drift));
      float k=mist(q*vec2(14.,21.)+vec2(n*2.-drift,n));
      float band=exp(-abs(p.y-.38-.44*p.x+.31*(n-.5))*6.);
      vec3 c=mix(vec3(.034,.046,.128),vec3(.17,.142,.345),n*n);
      c+=band*(.22+2.7*k*k*k)*mix(vec3(.43,.21,.46),vec3(.17,.27,.54),phase);
      c+=texture(sky,fract(q*.68+vec2(.36,.185))).bgr*vec3(.38,.39,.61);
      c+=tint*(.35-.13*phase)*exp(-max(edge,0.)*2.);
      c+=vec3(.26,.17,.26)*exp(-abs(p.y)*5.);
      if(edge<.01) {
        vec3 normal=normalize((b-sqrt(max(0.,1.-d2)))*ray-oc);
        c=mix(surface(normal,ray,light,tint),c,smoothstep(-.003,.003,edge));
      }
      float cloud=mist(q*vec2(8.,39.)+vec2(n+drift,drift*.25));
      float veil=exp(-abs(p.y-.12+.08*p.x)*10.);
      c+=smoothstep(.41,.89,cloud)*tint*veil*.47;
      c=ridges(c,p);
      if (p.y<.0) {
        // Intersect a horizontal lake. Distant crests blend into the shore.
        vec3 hit=camera-ray*(camera.y/ray.y);
        vec2 st=hit.xz*vec2(5.,11.);
        float wave=noise(st+vec2(.21,-.37)*t);
        float crest=noise(st*2.7+vec2(-.46,.57)*t);
        float ripple=mix(wave,crest,.34)-.5;
        vec3 reflected=reflect(ray,normalize(vec3((wave-.5)*.09,1.,ripple*.34)));
        float r=length(cross(reflected,moon-hit));
        float path=abs(p.x+camera.x*focal/camera.z);
        float shine=exp(-path*6.);
        vec3 lake=vec3(.055,.058,.14)+vec3(.106,.08,.18)*wave;
        lake+=shine*vec3(.27,.18,.27);
        lake+=tint*(.9-.48*phase)*(1.-smoothstep(.8,1.1,r))*(.36+crest*.7);
        lake+=tint*shine*smoothstep(.06,.38,ripple)*.48;
        c=mix(c,lake,smoothstep(0.,.014,-p.y));
      }
      c+=(noise(gl_FragCoord.xy)-.5)*.017;
      color=vec4(c,1.);
    }`;

  const dust = uniforms + `
    out vec3 radiance;
    out float softness;
    float hash(float seed) {
      vec3 a=fract(vec3(seed)*vec3(.1031,.11369,.13787));
      a+=dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    void main() {
      float id=float(gl_VertexID);
      bool nearCamera=id<124.;
      float seed=hash(id+.3), intensity=hash(id+.73);
      float z=nearCamera ? 1.3+seed*3. : -4.-seed*25.;
      vec2 coord=vec2(hash(id+1.),hash(id+2.3));
      if (nearCamera) coord=fract(coord+vec2(.025*sin(t*.4+id),t*(.008+.017*seed)));
      vec3 pos=vec3((coord-vec2(.73,.2))*vec2(2.2,1.1)*(5.3-z)/focal,z);
      vec3 v=pos-camera;
      vec2 uv=center+v.xy/(-v.z)*focal*vec2(size.y/size.x,1.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
      float d=length(cross(normalize(v),moon-camera));
      float show=nearCamera ? 1. : smoothstep(1.,1.03,d)*smoothstep(.35,.52,uv.y);
      float power=intensity*intensity*intensity;
      float twinkle=.74+.25*sin(t*(.67+seed)+id);
      softness=nearCamera ? .74 : .22;
      gl_PointSize=1.5+size.y*(nearCamera ? .018 : .009)*(.14+power);
      vec3 light=nearCamera ? vec3(1.,.75,.41) : mix(vec3(.58,.68,1.),vec3(1.,.91,.73),seed);
      radiance=light*twinkle*show*(.16+1.57*power);
    }`;
  const spark = `#version 300 es
    precision highp float;
    in vec3 radiance;
    in float softness;
    out vec4 color;
    void main() {
      vec2 delta=gl_PointCoord-.5;
      float d=dot(delta,delta);
      color=vec4(radiance*(exp(-d*39./softness)+.26*exp(-d*16.)),1.);
    }`;

  function program(vertex, fragment) {
    const handle = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(handle,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(handle));
    const location = name => gl.getUniformLocation(handle,name);
    return {handle, location, size:location('size'), camera:location('camera'), phase:location('phase'), time:location('t')};
  }
  let world, stars;
  function prepare() {
    world = program(fullscreen,night);
    stars = program(dust,spark);
    gl.useProgram(world.handle);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    ['lunar','sky','grain'].forEach((name, i) => {
      const texture = gl.createTexture();
      gl.uniform1i(world.location(name),i);
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      if (i===2) {
        const noise = Uint8Array.from({length:65536}, () => Math.random()*256);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,noise);
        return;
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([i ? 0 : 177]));
      assets.then(data => {
        const image = new Image();
        image.onload = () => {
          if (!gl.isTexture(texture)) return;
          gl.activeTexture(gl.TEXTURE0+i);
          gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        };
        image.src = data[i ? 'sky' : 'moon'];
      });
    });
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let phase=0, target=0, x=0, y=0, aimX=0, aimY=0, time=0, last=0, request=0;
  function point(e) {
    const rect=canvas.getBoundingClientRect();
    const strength=canvas.hasPointerCapture(e.pointerId) ? 2 : 1;
    aimX=Math.max(-1,Math.min(1,((e.clientX-rect.left)/rect.width-.5)*strength));
    aimY=Math.max(-1,Math.min(1,((e.clientY-rect.top)/rect.height-.5)*strength));
  }
  canvas.onpointerdown = e => {canvas.setPointerCapture(e.pointerId); point(e);};
  canvas.onpointermove = point;
  canvas.onpointerleave = canvas.onlostpointercapture = () => {aimX=aimY=0;};
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', prepare);

  function draw(now) {
    request=requestAnimationFrame(draw);
    if (gl.isContextLost()) return;
    const dt=Math.min(.09,(now-last)/1000);
    last=now;
    const width=Math.max(1,Math.min(1728,Math.round(canvas.clientWidth*devicePixelRatio)));
    if (canvas.width!==width || canvas.height!==Math.round(width*9/16)) {
      canvas.width=width;
      canvas.height=Math.round(width*9/16);
      gl.viewport(0,0,width,canvas.height);
    }
    const step=reduced.matches ? 1 : 1-Math.exp(-dt*4.8);
    phase+=(target-phase)*step;
    x+=(aimX-x)*step;
    y+=(aimY-y)*step;
    if (!reduced.matches) time+=dt;
    function bind(p) {
      gl.useProgram(p.handle);
      gl.uniform2f(p.size,width,canvas.height);
      gl.uniform3f(p.camera,x*.29+.18*phase+.04*Math.sin(time*.19),.115+y*.09,5.55-.47*phase);
      gl.uniform1f(p.phase,phase);
      gl.uniform1f(p.time,time);
    }
    bind(world);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES,0,3);
    bind(stars);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,2400);
  }
  prepare();
  return {
    phase(i) {target=i;},
    enter() {
      if (request) return;
      last=performance.now();
      draw(last);
    },
    leave() {cancelAnimationFrame(request); request=0; aimX=aimY=0;}
  };
};
