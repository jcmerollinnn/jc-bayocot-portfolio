(() => {
'use strict';
const canvas = document.querySelector('.blue-hour');
const gl = canvas.getContext('webgl2', {alpha:false, antialias:false});
if (!gl) return;
const fragment = `#version 300 es
precision highp float;
uniform vec2 res;
uniform float t,dpr;

uniform vec3 stops[6];
out vec4 color;
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y)*2.-1.;
}
float cloud(vec2 p){float n=0.,a=.59;for(int i=0;i<4;i++){n+=a*noise(p);p=mat2(1.74,1.21,-1.21,1.74)*p+7.;a*=.435;}return n;}
vec3 paint(float h){
 float x=clamp(h,0.,.99999)*5.;int i=int(x);
 vec3 c=mix(stops[i],stops[i+1],fract(x));
 vec3 a=mat3(1.,1.,1.,.39633778,-.10556135,-.08948418,.21580376,-.06385417,-1.29148555)*c;
 vec3 rgb=mat3(4.07674166,-1.268438,.00419609,-3.30771159,2.6097574,-.7034186,.23096993,-.3413194,1.7076147)*(a*a*a);
 return mix(rgb*12.92,1.055*pow(max(rgb,0.),vec3(1./2.4))-.055,step(.0031308,rgb));
}
void main(){
 vec2 pix=gl_FragCoord.xy;
 vec2 uv=pix/res;float x=uv.x,y=1.-uv.y;
 uvec2 cell=uvec2(floor(pix/dpr));
 uint seed=cell.x*1973u+cell.y*9277u;
 seed=(seed^(seed>>16u))*2246822519u;
 seed=(seed^(seed>>13u))*3266489917u;
 float grain=float(seed>>9u)/8388608.-.5;

 // A moving off-edge light behind fixed, cylindrical flutes.
 float pitch = 45. * dpr;
 float rib = fract(pix.x / pitch);
 float normal = 2. * rib - 1.;
 float bend = normal * (.56 + .36 * normal * normal);
 vec2 lens = vec2(bend * pitch / res.x, .066 * bend);
 vec2 center = vec2(1.035 + .088 * cos(t), .12 + .20 * sin(t));
 vec2 delta = (vec2(x,y) + lens - center) * vec2(1.16,.64);
 float h = 1.025 - 1.35 * length(delta);
 float transmission = 1. - .33 * pow(rib, 3.) - .07 * exp(-rib*10.);
 float rim = .22 * exp(-rib * 38.) + .055 * exp(-rib*6.);
 float glint = exp(-25. * pow(abs(x - .76 - .19*sin(t)),2.));
 float reveal = smoothstep(.32,.71,x);
 if(res.x/dpr < 540.) reveal *= .42 + .58*smoothstep(.62,.84,x);
 vec3 glass = paint(h + grain*.0014) * transmission + rim * (.55 + glint);
 color = vec4(clamp(mix(paint(0.),glass,reveal),0.,1.),1.);
}
`;
function lab(hex){
 const [r,g,b]=hex.match(/../g).map(s=>{const v=parseInt(s,16)/255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4});
 const l=Math.cbrt(.41222147*r+.53633253*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);
 return [.21045426*l+.79361779*m-.00407205*s,1.9779985*l-2.4285922*m+.4505937*s,.025904*l+.78277177*m-.80867577*s];
}
const palette = new Float32Array('07080F 1F4BFF FFF0DC FF8F2B E8382C 07080F'.split(' ').flatMap(lab));
const mq=matchMedia('(prefers-reduced-motion: reduce)');
let program;
if(gl){
 program=gl.createProgram();
 function attach(kind,source){const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 attach(gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
 attach(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
}

const uniform = key => gl.getUniformLocation(program,key);
const phase = uniform('t');
gl.uniform3fv(uniform('stops'),palette);
let seconds = 0, last = 0, frame = 0, visible = false;
function draw() {
  gl.uniform1f(phase, seconds * Math.PI / 8 + .35);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (w*h)));
  canvas.width = Math.round(w*ratio);
  canvas.height = Math.round(h*ratio);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform2f(uniform('res'),canvas.width,canvas.height);
  gl.uniform1f(uniform('dpr'),ratio);
  draw();
}
function animate(now) {
  if (now-last >= 33) {
    if (last) seconds += (now-last)/1000;
    last = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(frame);
  last = 0;
  if (visible && !document.hidden && !mq.matches) frame = requestAnimationFrame(animate);
}
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(canvas);
mq.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
})();
