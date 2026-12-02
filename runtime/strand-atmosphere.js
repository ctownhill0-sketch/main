/** Direct Strand shader/geometry transfer; native lifecycle, matrix bindings and
 * bounded performance adaptation. See docs/four-template/INSPECTION_STRAND.md.
 * 19 Nov 2026: continuous motion (as in the source), denser tiers, persisted pause,
 * still frame under reduced motion and back/forward-cache remount.
 * No Framer, React, Three or Lottie runtime is imported. */
const R = 2;
export const strandVertexShader = String.raw`
        precision highp float;

        #define OCTAVES ${R}

        attribute vec4 random;

        varying vec4 vRandom;
        varying vec3 vPosition;
        varying vec3 vNormal;
        varying vec3 vColor;
        varying float vFactor;
        varying float vBlur;

        uniform float uTime;
        uniform float uGridSize;
        uniform float uPointSize;
        uniform sampler2D uDispersionMap;

        uniform float uDispersionOffset; // 0.8, row into the dispersion (color) map
        uniform float uNoiseFrequency;   // starting coordinate scale for octave 0
        uniform float uWaveHeightScale;  // 0.1 — also used as fbm's output amplitude
        uniform float uAmpWeight;        // fbm per-octave amplitude falloff, 0.5
        uniform float uNoiseLayerSpread; // how far apart each layer slices the field
        uniform vec3 uNoiseOffset;       // direction the noise drifts through over time

        uniform float uIntensity; // 2.0

        uniform float uFocalDistance;
        uniform float uFocalRange;
        uniform float uBlurStrength;

        uniform vec2 uMouse;
        uniform float uMouseScale;

        // --- fbm noise (gradient noise, 3D) ---

        vec3 rand(in vec3 p) {
            p = fract(p * vec3(443.897, 441.423, 437.195));
            p += dot(p, p.yxz + 19.19);
            return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
        }

        vec3 quintic(const in vec3 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

        float perlin(in vec3 xyz) {
            vec3 gridUV = fract(xyz);
            vec3 gridID = floor(xyz);
            vec3 c000=vec3(0,0,0); vec3 c100=vec3(1,0,0);
            vec3 c010=vec3(0,1,0); vec3 c110=vec3(1,1,0);
            vec3 c001=vec3(0,0,1); vec3 c101=vec3(1,0,1);
            vec3 c011=vec3(0,1,1); vec3 c111=vec3(1,1,1);
            float r000=dot(gridUV-c000,rand(gridID+c000)); float r100=dot(gridUV-c100,rand(gridID+c100));
            float r010=dot(gridUV-c010,rand(gridID+c010)); float r110=dot(gridUV-c110,rand(gridID+c110));
            float r001=dot(gridUV-c001,rand(gridID+c001)); float r101=dot(gridUV-c101,rand(gridID+c101));
            float r011=dot(gridUV-c011,rand(gridID+c011)); float r111=dot(gridUV-c111,rand(gridID+c111));
            vec3 f=quintic(gridUV);
            float x0=mix(r000,r100,f.x); float x1=mix(r010,r110,f.x);
            float x2=mix(r001,r101,f.x); float x3=mix(r011,r111,f.x);
            float y0=mix(x0,x1,f.y); float y1=mix(x2,x3,f.y);
            return mix(y0,y1,f.z)*2.0;
        }

        // fbm: samples xyz across OCTAVES, each octave drifting through
        // the noise field as t advances.
        //
        // - ampWeight: fbm per-octave amplitude falloff.
        // - frequency: starting coordinate scale for octave 0. Each further
        //   octave samples at half that scale, layering broader variation
        //   underneath the base octave.
        // - offset: direction the noise drifts through as t increases.
        // - t: current time.
        float fractalBrownian(
            const in vec3 xyz,
            const in float ampWeight,
            const in float frequency,
            const in vec3 offset,
            in float t
        ) {
            float result=0.0; float amp=1.0; float freq = 1.0; float maxAmp=0.0;
            for(int i=0;i<OCTAVES;i++){
                result += amp * perlin(xyz * freq * frequency + offset * t);
                maxAmp += amp;
                amp *= ampWeight;
                freq *= 2.0;
            }
            return result / maxAmp;
        }
        

        const float NOISE_EPS = 0.015; // tangent-plane sample offset, world units

        void main() {
            vRandom = random;
            vPosition = position;

            vec2 uv = position.xz / uGridSize * 2.0;
            float factor = clamp(1.0 - distance(uv, vec2(0.0)), 0.0, 1.0);
            vFactor = factor * factor;

            vec2 planeXZ = position.xz - vec2(uMouse.x * uMouseScale, 0.0);

            // Static per-layer separation — each of the layers samples a
            // different point along the noise field's z axis, independent
            // of the time-based drift below.
            float layerSlice = random.w * uNoiseLayerSpread;

            vec3 baseCoord = vec3(planeXZ, layerSlice);
            vec3 coordT = vec3(planeXZ + vec2(NOISE_EPS, 0.0), layerSlice);
            vec3 coordB = vec3(planeXZ + vec2(0.0, NOISE_EPS), layerSlice);

            // Exactly 3 fbm samples total: 1 for displacement, 2 for the
            // tangent-plane normal (see the chat writeup for why 3, not 6).
            // uWaveHeightScale is now fbm's amplitude, so h/hT/hB come back
            // already scaled — no separate multiply needed below.
            float h  = fractalBrownian(baseCoord, uAmpWeight, uNoiseFrequency, uNoiseOffset, uTime) * uWaveHeightScale;
            float hT = fractalBrownian(coordT, uAmpWeight, uNoiseFrequency, uNoiseOffset, uTime) * uWaveHeightScale;
            float hB = fractalBrownian(coordB, uAmpWeight, uNoiseFrequency, uNoiseOffset, uTime) * uWaveHeightScale;

            float dhdx = (hT - h) / NOISE_EPS;
            float dhdz = (hB - h) / NOISE_EPS;

            // Standard heightfield normal: N = normalize(-dy/dx, 1, -dy/dz).
            // Only the edge falloff (factor) still needs applying here —
            // the amplitude is already baked into dhdx/dhdz via fbm.
            vNormal = normalize(vec3(-dhdx * factor, 1.0, -dhdz * factor));

            vec3 dispPosition = position + vec3(0.0, h * factor, 0.0);

            vec2 dispersionUV = vec2((random.w * 0.7 + 1.0) / 2.0, uDispersionOffset);
            vColor = texture2D(uDispersionMap, dispersionUV).xyz;

            vec4 mvPosition = modelViewMatrix * vec4(dispPosition, 1.0);

            float cameraDist = length(mvPosition.xyz);
            float focalDelta = abs(cameraDist - uFocalDistance);
            float blur = clamp(focalDelta / uFocalRange, 0.0, 1.0);
            vBlur = blur;

            gl_PointSize = uPointSize * (1.0 + blur * uBlurStrength) * (1.0 / -mvPosition.z); // perspective scale
            gl_Position = projectionMatrix * mvPosition;
        }
    `;
export const strandFragmentShader = String.raw`
        varying vec4 vRandom;
        varying vec3 vPosition;
        varying vec3 vNormal;
        varying vec3 vColor;
        varying float vFactor;
        varying float vBlur;

        uniform float uTime;
        uniform float uNumLayers;

        uniform float uIntensity; // 2.0

        uniform float uFocalDistance;
        uniform float uFocalRange;
        uniform float uBlurStrength;

        uniform vec3 uLightDirection;

        void main() {
            // gl_PointCoord is the UV across the quad (0..1)
            // This draws a circle by discarding corners
            vec2 quadUV = gl_PointCoord - 0.5;
            if (length(quadUV) > 0.5) discard;

            vec3 col = vColor;
            vec3 normal = normalize(vNormal);

            float alpha = clamp((dot(normal, normalize(uLightDirection))) * vFactor, 0.0, 1.0);
            float randomOpacity = mix(1.0, 1.0, sin(vRandom.y * 3.14 * 2.0 + uTime * 0.5) * 0.5 + 0.5);  
            alpha *= randomOpacity;

            // Physically motivated dimming — energy spreads as point grows
            float enlargedSize = 1.0 + vBlur * uBlurStrength;
            float energyFactor = 1.3 / (enlargedSize * enlargedSize);
            alpha *= energyFactor;

            alpha = clamp(alpha / uNumLayers * uIntensity, 0.0, 1.0);

            gl_FragColor = vec4(col * alpha, alpha);
        }
    `;
// Exact original grid builder; only its caller's sampling density is reduced.
function f(e,t,n){let r=t*t,i=r*n,a=new Float32Array(i*3),o=new Float32Array(i*4),s=new Float32Array(r*3),c=e/2,l=e/(t-1);for(let e=0;e<n;e++){let i=n>1?-1+2*e/(n-1):0,d=0;for(let n=0;n<t;n++)for(let f=0;f<t;f++){let t=e*r+d,m=t*3,h=t*4;a[m+0]=-c+n*l,a[m+1]=0,a[m+2]=-c+f*l,e===0&&(s[d*3+0]=Math.random(),s[d*3+1]=Math.random(),s[d*3+2]=Math.random()),o[h+0]=s[d*3+0],o[h+1]=s[d*3+1],o[h+2]=s[d*3+2],o[h+3]=i,d++}}return{positions:a,random:o,count:i}}
const identity = () => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b){const result=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)result[c*4+r]+=a[k*4+r]*b[c*4+k];return result;}
function rotation(axis,angle){const a=identity(),c=Math.cos(angle),s=Math.sin(angle);if(axis===0){a[5]=c;a[6]=s;a[9]=-s;a[10]=c;}if(axis===1){a[0]=c;a[2]=-s;a[8]=s;a[10]=c;}if(axis===2){a[0]=c;a[1]=s;a[4]=-s;a[5]=c;}return a;}
// Source camera; portrait frames sit the surface lower so it fills the space beneath stacked content.
function viewMatrix(aspect=2){const translation=identity();translation[12]=1;translation[13]=aspect<.8?-.7:aspect<1.1?-.5:-.4;translation[14]=-1.3;return multiply(multiply(multiply(rotation(2,-.1),rotation(1,.5)),rotation(0,.1)),translation);}
// Portrait frames widen the view so narrow screens see the surface, not a sliver of it.
function projection(aspect){const f=1/Math.tan(30*Math.PI/360)*Math.max(.5,Math.min(1,aspect/1.3)),near=.1,far=100;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);}
const playIcon='<path d="M5.5 3.75 12 8l-6.5 4.25z" fill="currentColor"/>';
const pauseIcon='<path d="M5.5 3.5v9m5-9v9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>';
// Per-visit preference: a pause holds across navigation, Meridian and page restoration within
// the browsing session; a new visit autoplays again so the hero never looks permanently inactive.
const MOTION_KEY='stoneward:background-motion';
function motionPaused(){try{return sessionStorage.getItem(MOTION_KEY)==='paused';}catch{return false;}}
function rememberPaused(paused){try{if(paused)sessionStorage.setItem(MOTION_KEY,'paused');else sessionStorage.removeItem(MOTION_KEY);}catch{}}
// Density tiers. The source renders 256 divisions × 3 layers; these stay well below that
// while restoring enough points for the field to read as a surface rather than a few specks.
function densityTier(width){
  const modest=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
  if(width<600)return{divisions:modest?96:112,layers:2,pointSize:2.5};
  if(width<1100||modest)return{divisions:128,layers:3,pointSize:3};
  return{divisions:160,layers:3,pointSize:3};
}
// Noise time accumulates continuously; when the field is unseen and has run for an hour it
// is rewound so shader float precision never degrades (the rewind is never visible).
const REWIND_AFTER_MS=60*60*1000;

export function createStrandAtmosphere(root){
  const mount=root.querySelector('[data-strand-mount]'),button=root.querySelector('[data-strand-toggle]'),status=root.querySelector('[data-strand-status]');
  if(!mount||!status)return null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let destroyed=false,gl=null,canvas=null,program=null,texture=null,positionBuffer=null,randomBuffer=null,vertex=null,fragment=null,resizeObserver=null,intersectionObserver=null,frame=0,last=0,lastDraw=0,elapsed=0,visible=false,ready=false,generation=0,draws=0,quality=1,slowFrames=0;
  // 1 Dec 2026 (owner): continuous motion with no pause control. Only prefers-reduced-motion stops it;
  // any pause stored earlier in the visit is cleared. The toggle code below stays inert without a button.
  rememberPaused(false);
  let wantsMotion=root.dataset.strandAutoplay!=='false';
  let mouse=0,mouseTarget=0;
  const locations=new Map();
  const diagnostics={frames:0,pointCount:0,geometryBytes:0,bufferWidth:0,bufferHeight:0,drawCpuMs:0,maxDrawCpuMs:0,quality:1,state:'poster'};
  root.strandAtmosphereDiagnostics=diagnostics;
  const uniform=name=>{if(!locations.has(name))locations.set(name,gl.getUniformLocation(program,name));return locations.get(name);};
  const float=(name,value)=>gl.uniform1f(uniform(name),value);
  const vector=(name,...values)=>values.length===2?gl.uniform2f(uniform(name),...values):gl.uniform3f(uniform(name),...values);
  function state(value,message=''){
    diagnostics.state=value;root.dataset.strandState=value;if(status.textContent!==message)status.textContent=message;
    // Constant accessible name; aria-pressed reports whether the visitor has paused motion.
    if(button){button.setAttribute('aria-pressed',String(!wantsMotion));button.title=wantsMotion?'Pause background motion':'Resume background motion';
    button.querySelector('svg').innerHTML=wantsMotion?pauseIcon:playIcon;}
  }
  function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;lastDraw=0;}
  function releaseGPU(){
    generation++;cancel();resizeObserver?.disconnect();resizeObserver=null;intersectionObserver?.disconnect();intersectionObserver=null;
    if(canvas){canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored);}
    if(gl&&!gl.isContextLost()){if(positionBuffer)gl.deleteBuffer(positionBuffer);if(randomBuffer)gl.deleteBuffer(randomBuffer);if(texture)gl.deleteTexture(texture);if(program)gl.deleteProgram(program);if(vertex)gl.deleteShader(vertex);if(fragment)gl.deleteShader(fragment);gl.getExtension('WEBGL_lose_context')?.loseContext();}
    canvas?.remove();canvas=null;gl=null;program=null;texture=null;positionBuffer=null;randomBuffer=null;vertex=null;fragment=null;ready=false;locations.clear();delete root.dataset.strandRendered;
  }
  function fallback(message='Still artwork shown.'){releaseGPU();if(button)button.hidden=true;state(reduced.matches?'reduced':'fallback',message);}
  function compile(type,source){const shader=gl.createShader(type);if(!shader)throw Error('Shader allocation unavailable');gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw Error('Shader compilation unavailable');}return shader;}
  function resize(){
    if(!gl||!canvas||destroyed)return;
    const box=mount.getBoundingClientRect();if(box.width<1||box.height<1)return;
    const small=box.width<600,ratio=Math.min(window.devicePixelRatio||1,small?1:1.5,1600/box.width,900/box.height)*quality;
    canvas.width=Math.max(1,Math.round(box.width*ratio));canvas.height=Math.max(1,Math.round(box.height*ratio));gl.viewport(0,0,canvas.width,canvas.height);
    diagnostics.bufferWidth=canvas.width;diagnostics.bufferHeight=canvas.height;
    gl.uniformMatrix4fv(uniform('projectionMatrix'),false,projection(box.width/box.height));gl.uniformMatrix4fv(uniform('modelViewMatrix'),false,viewMatrix(box.width/box.height));
    if(ready&&!frame)draw(0);
  }
  function draw(delta){
    if(!gl||!program||!ready||destroyed)return;
    if(gl.isContextLost())return;
    const start=performance.now();mouse+=(mouseTarget-mouse)*(1-Math.exp(-delta*.01));
    float('uTime',elapsed*.001*.05);vector('uMouse',mouse,1);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,diagnostics.pointCount);
    draws++;diagnostics.frames=draws;
    const cpu=performance.now()-start;diagnostics.drawCpuMs=cpu;diagnostics.maxDrawCpuMs=Math.max(diagnostics.maxDrawCpuMs,cpu);
  }
  // Sustained frame intervals far beyond the 30fps budget lower the drawing-buffer
  // resolution (never the motion itself), down to 60% of the base ratio.
  function adapt(interval){
    if(interval>55)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
    if(slowFrames>45&&quality>.6){quality=Math.max(.6,quality*.8);diagnostics.quality=quality;slowFrames=0;resize();}
  }
  function tick(now){
    frame=0;if(!ready||destroyed||!wantsMotion||!visible||document.visibilityState!=='visible'||reduced.matches)return;
    if(!lastDraw||now-lastDraw>=1000/30-1){const delta=last?Math.min(now-last,100):0;if(last)adapt(now-last);last=now;lastDraw=now;elapsed+=delta;draw(delta);}
    frame=requestAnimationFrame(tick);
  }
  function reconcile(){
    cancel();if(destroyed||!ready)return;
    if(reduced.matches){if(button)button.hidden=true;state('reduced','Still artwork shown. Reduced motion is enabled.');return;}
    if(button)button.hidden=false;
    if(wantsMotion&&visible&&document.visibilityState==='visible'){state('moving');frame=requestAnimationFrame(tick);return;}
    if(elapsed>REWIND_AFTER_MS)elapsed=0;
    state(wantsMotion?'idle':'paused',wantsMotion?'':'Background motion paused.');
  }
  function contextLost(event){event.preventDefault();cancel();ready=false;button.hidden=true;delete root.dataset.strandRendered;state('fallback','Still artwork shown.');}
  function contextRestored(){if(destroyed)return;releaseGPU();initialize();}
  function visibility(){reconcile();}
  function pointer(event){if(ready&&visible&&wantsMotion&&event.pointerType!=='touch')mouseTarget+=Math.max(-100,Math.min(100,event.movementX||0))*.001;}
  function toggle(){if(!ready||reduced.matches)return;wantsMotion=!wantsMotion;rememberPaused(!wantsMotion);reconcile();}
  function preference(){if(destroyed)return;if(!gl)initialize();else{if(!reduced.matches)wantsMotion=root.dataset.strandAutoplay!=='false';reconcile();}}
  async function initialize(){
    if(destroyed||gl)return;
    const session=++generation;
    if(navigator.connection?.saveData){button.hidden=true;state('fallback','Still artwork shown.');return;}
    try{
      canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.dataset.strandField='';
      gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});
      if(!gl||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1)throw Error('WebGL unavailable');
      vertex=compile(gl.VERTEX_SHADER,'uniform mat4 projectionMatrix;uniform mat4 modelViewMatrix;attribute vec3 position;\n'+strandVertexShader);
      fragment=compile(gl.FRAGMENT_SHADER,'precision highp float;\n'+strandFragmentShader);
      program=gl.createProgram();if(!program)throw Error('Program allocation unavailable');gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader linking unavailable');gl.useProgram(program);
      const tier=densityTier(mount.getBoundingClientRect().width),grid=f(5,tier.divisions,tier.layers);
      diagnostics.pointCount=grid.count;diagnostics.geometryBytes=grid.positions.byteLength+grid.random.byteLength;
      positionBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);gl.bufferData(gl.ARRAY_BUFFER,grid.positions,gl.STATIC_DRAW);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
      randomBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,randomBuffer);gl.bufferData(gl.ARRAY_BUFFER,grid.random,gl.STATIC_DRAW);const random=gl.getAttribLocation(program,'random');gl.enableVertexAttribArray(random);gl.vertexAttribPointer(random,4,gl.FLOAT,false,0,0);
      texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(uniform('uDispersionMap'),0);
      float('uGridSize',5);float('uPointSize',tier.pointSize);float('uNumLayers',tier.layers);float('uDispersionOffset',.8);float('uNoiseFrequency',2);float('uWaveHeightScale',.1);float('uAmpWeight',.5);float('uNoiseLayerSpread',.005);float('uIntensity',10);float('uFocalDistance',1.6);float('uFocalRange',.54);float('uBlurStrength',5);float('uMouseScale',.1);vector('uNoiseOffset',1.97,0,0);vector('uLightDirection',1,.2,0);gl.uniformMatrix4fv(uniform('modelViewMatrix'),false,viewMatrix());
      gl.clearColor(0,0,0,0);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);
      mount.append(canvas);canvas.addEventListener('webglcontextlost',contextLost);canvas.addEventListener('webglcontextrestored',contextRestored);
      const image=new Image();image.decoding='async';image.src='/__four-asset/strand/60295035.png';await image.decode();if(destroyed||!gl||session!==generation)return;
      const palette=document.createElement('canvas');palette.width=image.naturalWidth;palette.height=image.naturalHeight;const context=palette.getContext('2d',{willReadFrequently:true});if(!context)throw Error('Palette unavailable');context.drawImage(image,0,0);const pixels=context.getImageData(0,0,palette.width,palette.height);for(let i=0;i<pixels.data.length;i+=4){const luminance=Math.round(.2126*pixels.data[i]+.7152*pixels.data[i+1]+.0722*pixels.data[i+2]);pixels.data[i]=luminance;pixels.data[i+1]=luminance;pixels.data[i+2]=luminance;}context.putImageData(pixels,0,0);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,palette);palette.width=palette.height=1;
      // Reduced motion receives one still frame of the same field rather than an absent atmosphere.
      ready=true;root.dataset.strandRendered='true';resize();draw(0);
      resizeObserver=new ResizeObserver(resize);resizeObserver.observe(mount);
      intersectionObserver=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting===true;reconcile();},{threshold:0});intersectionObserver.observe(root);
      reconcile();
    }catch(error){if(!destroyed&&session===generation){diagnostics.reason=String(error?.message||error);fallback('Still artwork shown.');}}
  }
  button?.addEventListener('click',toggle);root.addEventListener('pointermove',pointer,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
  root.dataset.strandReady='true';state(diagnostics.state);initialize();
  return {destroy(){if(destroyed)return;destroyed=true;releaseGPU();if(button){button.hidden=true;button.removeEventListener('click',toggle);}root.removeEventListener('pointermove',pointer);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);delete root.dataset.strandReady;state('disposed');},diagnostics};
}

const mounted=new Map();
let observer=null;
function mountAvailable(){
  for(const [root,instance] of mounted)if(!root.isConnected){instance.destroy();mounted.delete(root);}
  for(const root of document.querySelectorAll('[data-strand-atmosphere]'))if(!mounted.has(root)){const instance=createStrandAtmosphere(root);if(instance)mounted.set(root,instance);}
}
function start(){if(observer)return;observer=new MutationObserver(mountAvailable);observer.observe(document.documentElement,{childList:true,subtree:true});mountAvailable();}
function stop(){observer?.disconnect();observer=null;for(const instance of mounted.values())instance.destroy();mounted.clear();}
if(typeof document!=='undefined'){
  // GPU resources are released whenever the page is hidden for navigation; a page restored
  // from the back/forward cache mounts fresh instances instead of showing a dead canvas.
  start();
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',event=>{if(event.persisted)start();});
}
