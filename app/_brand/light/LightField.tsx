"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { LightSpec } from "./presets";

/*
 * One Light: rooms of coloured light, drawn live in WebGL.
 *   room  - a wall, a floor seam, one lit opening with a crisp edge, bloom on the wall, a pool on the floor
 *   aura  - free fields of light mixed in OKLab (no grey midpoints)
 *   bands - a lit ellipse that steps down in soft bands (pin 45)
 * Colours are mixed in OKLab; grain is added last. Pass animate to let the light breathe.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform int uMode;
uniform vec3 uC[8];
uniform vec4 uP[6];
uniform vec4 uA;
uniform vec4 uK;
uniform vec4 uK2;
uniform vec4 uK3;

vec3 ok(vec3 c){
  float l=0.4122214708*c.r+0.5363325363*c.g+0.0514459929*c.b;
  float m=0.2119034982*c.r+0.6806995451*c.g+0.1073969566*c.b;
  float s=0.0883024619*c.r+0.2817188376*c.g+0.6299787005*c.b;
  l=pow(max(l,0.),1./3.);m=pow(max(m,0.),1./3.);s=pow(max(s,0.),1./3.);
  return vec3(0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s);
}
vec3 lin(vec3 c){
  float l=c.x+0.3963377774*c.y+0.2158037573*c.z;
  float m=c.x-0.1055613458*c.y-0.0638541728*c.z;
  float s=c.x-0.0894841775*c.y-1.2914855480*c.z;
  l=l*l*l;m=m*m*m;s=s*s*s;
  return vec3(4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s);
}
vec3 mixOk(vec3 a,vec3 b,float t){return lin(mix(ok(a),ok(b),clamp(t,0.,1.)));}
vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-0.055,step(0.0031308,c));}
float hash(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float sdBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float steps(float g,float n){if(n<1.)return g;float t=g*n;return (floor(t)+smoothstep(0.,0.18,fract(t)))/n;}

void main(){
  vec2 uv=vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y);
  float asp=uRes.x/uRes.y;
  vec2 p=vec2((uv.x-.5)*asp,uv.y);
  float px=1./uRes.y;
  float br=1.+uK2.w*sin(uTime*.55);
  vec3 col;

  if(uMode==0){
    float hz=uK.x;
    float soft=max(uK3.w,px*1.2);
    float sw=.07+uK3.w*1.2;
    vec3 wall=mixOk(uC[0],uC[1],smoothstep(0.,hz+.1,uv.y));
    vec3 flo=mixOk(uC[2],uC[3],smoothstep(hz-.1,1.,uv.y));
    col=mixOk(wall,flo,smoothstep(hz-sw,hz+sw,uv.y));
    vec2 c=uA.xy;
    float d=sdBox(p-c,uA.zw,uK2.x);
    float dd=max(d,0.);
    float bloom=uK.z*br*(.3*exp(-dd/(uK.y*.5))+.7*exp(-dd/(uK.y*1.7)));
    vec2 w=(p-c)/vec2(uA.z*2.8+.35,uA.w*6.+.3);
    float wash=.28*uK.z*br*exp(-dot(w,w));
    float fy=uv.y-hz;
    vec2 q=vec2((p.x-c.x)/(uA.z*1.7+.2),fy/(.22+uA.w));
    float pool=uK.w*br*exp(-dot(q,q)*1.2)*smoothstep(-.08,.12,fy);
    float g=steps(clamp(bloom+wash+pool,0.,1.),uK2.z);
    col=mixOk(col,uC[5],g*.68);
    float inside=1.-smoothstep(-soft,soft,d);
    float deep=smoothstep(-soft,uA.w*.9,-d);
    vec3 light=mixOk(uC[5],uC[4],.08+.5*deep);
    col=mixOk(col,light,inside);
    if(uK3.x>0.){
      float x1=c.x+uA.z;
      float t=(p.x-x1)/uK3.x;
      float y0=c.y-uA.w-t*uK3.y;
      float y1=c.y+uA.w-t*uK3.y;
      float inX=smoothstep(-px,px,p.x-x1)*(1.-smoothstep(-px,px,p.x-x1-uK3.x));
      float inY=smoothstep(-px,px,uv.y-y0)*(1.-smoothstep(-px,px,uv.y-y1));
      vec3 sideCol=mixOk(uC[5],uC[1],.2);
      col=mix(col,sideCol,inX*inY);
    }
  } else if(uMode==1){
    vec3 acc=ok(uC[0])*uK.x;
    float ws=uK.x;
    for(int i=0;i<6;i++){
      vec4 pt=uP[i];
      if(pt.w<=0.)continue;
      float fi=float(i);
      vec2 o=uK2.w*vec2(sin(uTime*.11+fi*1.9),cos(uTime*.09+fi*2.7))*.08;
      vec2 q=(p-pt.xy-o)/pt.z;
      float wt=exp(-dot(q,q)*1.6)*pt.w;
      acc+=ok(uC[i+1])*wt;ws+=wt;
    }
    col=lin(acc/ws);
  } else {
    vec2 c=uA.xy;
    vec2 q=p-c;
    float an=uK.y;
    q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
    float e=length(q/uA.zw);
    q+=uK3.xy*(1.-clamp(e,0.,1.));
    e=length(q/uA.zw);
    float n=max(uK2.z,1.);
    float t=clamp(e,0.,1.)*n;
    float k=floor(t);
    float f=fract(t);
    float st=(k+smoothstep(0.,.1,f))/n;
    vec3 band=mixOk(uC[2],uC[1],pow(st,1.25));
    band=mixOk(band,uC[3],(1.-f)*.12);
    float edge=smoothstep(1.+px*2.,1.,e);
    float halo=exp(-(max(e-1.,0.))*uK.z)*.55*br;
    vec3 field=mixOk(uC[0],uC[1],halo);
    col=mix(field,band,edge);
  }

  vec3 s=srgb(col);
  float gr=hash(gl_FragCoord.xy+floor(uTime*12.)*vec2(17.,31.))-.5;
  s+=gr*uK2.y;
  s*=1.-uK3.z*pow(length(uv-.5)*1.25,2.2);
  gl_FragColor=vec4(s,1.);
}`;

const hexToLin = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)];
};

function uniforms(spec: LightSpec) {
  const C = new Float32Array(24);
  const P = new Float32Array(24);
  const A = [0, 0.47, 0.5, 0.08];
  const K = [0.58, 0.18, 0.85, 0.6];
  const K2 = [0.06, spec.grain ?? 0.03, spec.steps ?? 0, 0.06];
  const K3 = [0, 0, spec.vignette ?? 0.12, 0];
  if (spec.mode === "room") {
    K3[3] = spec.soft ?? 0.012;
    K3[0] = spec.depth?.[0] ?? 0;
    K3[1] = spec.depth?.[1] ?? 0;
  }
  let mode = 0;
  const put = (i: number, hex: string) => C.set(hexToLin(hex), i * 3);
  if (spec.mode === "room") {
    [spec.wallTop, spec.wallMid, spec.floorFar, spec.floorNear, spec.core, spec.rim].forEach((h, i) => put(i, h));
    const a = spec.aperture ?? {};
    A.splice(0, 4, a.x ?? 0, a.y ?? 0.47, (a.w ?? 0.92) / 2, (a.h ?? 0.16) / 2);
    K.splice(0, 4, spec.horizon ?? 0.58, spec.bloom ?? 0.16, spec.glow ?? 0.85, spec.pool ?? 0.55);
    K2[0] = a.r ?? 0.06;
  } else if (spec.mode === "aura") {
    mode = 1;
    put(0, spec.base);
    spec.points.slice(0, 6).forEach((pt, i) => {
      put(i + 1, pt.c);
      P.set([pt.x, pt.y, pt.r, pt.w ?? 1], i * 4);
    });
    K[0] = spec.baseWeight ?? 0.35;
  } else {
    mode = 2;
    [spec.field, spec.outer, spec.inner, spec.shade ?? spec.field].forEach((h, i) => put(i, h));
    A.splice(0, 4, spec.x ?? 0.15, spec.y ?? 0.45, spec.a ?? 0.75, spec.b ?? 0.42);
    K[1] = spec.angle ?? -0.6;
    K[2] = spec.halo ?? 9;
    K2[2] = spec.steps ?? 4;
    K3[0] = spec.drift?.[0] ?? 0.12;
    K3[1] = spec.drift?.[1] ?? -0.1;
  }
  return { C, P, A, K, K2, K3, mode };
}

export function LightField({
  spec,
  animate = false,
  className,
  style,
  label,
}: {
  spec: LightSpec;
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = uniforms(spec);
    gl.uniform3fv(u("uC"), U.C);
    gl.uniform4fv(u("uP"), U.P);
    gl.uniform4fv(u("uA"), U.A);
    gl.uniform4fv(u("uK"), U.K);
    gl.uniform4fv(u("uK2"), U.K2);
    gl.uniform4fv(u("uK3"), U.K3);
    gl.uniform1i(u("uMode"), U.mode);
    const uRes = u("uRes");
    const uTime = u("uTime");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const live = animate && !reduce;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const draw = () => {
      gl.uniform1f(uTime, live ? (performance.now() - t0) / 1000 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw();
    };
    const loop = () => {
      if (visible) draw();
      raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    size();
    if (live) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, [spec, animate]);

  return (
    <canvas
      ref={ref}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: "block", width: "100%", height: "100%", background: fallback(spec), ...style }}
    />
  );
}

function fallback(spec: LightSpec) {
  if (spec.mode === "room") return `linear-gradient(${spec.wallTop}, ${spec.wallMid} 58%, ${spec.floorNear})`;
  if (spec.mode === "aura") return spec.base;
  return spec.field;
}
