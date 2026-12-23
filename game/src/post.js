// film finish: soft glow, sun shafts through the trees, gentle sharpening, warm grade and vignette
import {THREE,G,V3,S} from './core.js';
let rt,qa,qb,sc,cam,mesh,mB,mL,mC,w=0,h=0;export const post={on:false};
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function initPost(ren){if(S.q==='low'||!ren.capabilities.isWebGL2)return;const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false};
  // the scene is written exactly as it would be on screen (tone mapped, display colours), so every material stays the same
  rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:S.q==='high'?4:2});rt.isXRRenderTarget=true;rt.texture.colorSpace=THREE.SRGBColorSpace;rt.texture.internalFormat='RGBA8';
  qa=new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false});qb=qa.clone();
  const M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
  mB=M({t:{value:rt.texture},p:{value:new THREE.Vector2()}},'varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=(texture2D(t,v+p*vec2(-1.,-1.)).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb+texture2D(t,v+p).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.70,1.,l),smoothstep(.62,.95,dot(c,vec3(.3,.55,.15))));}');
  mL=M({t:{value:null},p:{value:new THREE.Vector2()}},'varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec4 c=texture2D(t,v)*.204;c+=(texture2D(t,v+p*1.4)+texture2D(t,v-p*1.4))*.304;c+=(texture2D(t,v+p*3.3)+texture2D(t,v-p*3.3))*.094;gl_FragColor=c;}');
  mC=M({t:{value:rt.texture},b:{value:qa.texture},p:{value:new THREE.Vector2()},s:{value:V3()},sc:{value:G.uSunCol.value},uNight:G.uNight,uTime:G.uTime},`varying vec2 v;uniform sampler2D t,b;uniform vec2 p;uniform vec3 s,sc;uniform float uNight,uTime;
   void main(){vec3 c=texture2D(t,v).rgb;vec3 n=texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb;
    vec3 d=c-n*.25;c+=clamp(d*.42,-.05,.05);
    c+=texture2D(b,v).rgb*mix(.20,.62,uNight);
    if(s.z>.01){vec2 q=v,st=(s.xy-v)*.075;float a=0.,w=1.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));q+=st*j;for(int i=0;i<10;i++){a+=texture2D(b,q).a*w;w*=.90;q+=st;}float f=max(0.,1.-length((s.xy-v)*vec2(1.5,1.))*.85);c+=vec3(1.,.80,.50)*a*.034*s.z*f*(1.-c*.75);}
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c,c*c*(3.-2.*c),.13);c*=mix(vec3(1.),vec3(1.03,1.,.955),1.-uNight);
    vec2 e=(v-.5)*vec2(1.05,1.);c*=1.-smoothstep(.16,.70,dot(e,e)*1.25)*.40;
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uTime)*43758.5)-.5)/210.;gl_FragColor=vec4(c,1.);}`);
  sc=new THREE.Scene();cam=new THREE.Camera();mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mB);mesh.frustumCulled=false;sc.add(mesh);post.on=true;const v=document.getElementById('vig');if(v)v.style.display='none'}
const _s=new THREE.Vector2(),_p=V3(),_f=V3();
const pass=(ren,m,to)=>{mesh.material=m;ren.setRenderTarget(to);ren.render(sc,cam)};
export function draw(ren,scene,camera){if(!post.on)return ren.render(scene,camera);ren.getDrawingBufferSize(_s);if(_s.x!==w||_s.y!==h){w=_s.x;h=_s.y;rt.setSize(w,h);qa.setSize(w>>2,h>>2);qb.setSize(w>>2,h>>2)}
  ren.setRenderTarget(rt);ren.render(scene,camera);const inf=ren.info.render,ca=inf.calls,tr=inf.triangles;const sm=ren.shadowMap.enabled;
  mB.uniforms.p.value.set(1/w,1/h);pass(ren,mB,qb);mL.uniforms.t.value=qb.texture;mL.uniforms.p.value.set(4/w,0);pass(ren,mL,qa);mL.uniforms.t.value=qa.texture;mL.uniforms.p.value.set(0,4/h);pass(ren,mL,qb);mC.uniforms.b.value=qb.texture;
  _p.copy(camera.position).addScaledVector(G.uSun.value,500).project(camera);camera.getWorldDirection(_f);const k=_f.dot(G.uSun.value);mC.uniforms.s.value.set(_p.x*.5+.5,_p.y*.5+.5,G.uNight.value>.5?0:Math.max(0,Math.min(1,(k-.25)*1.8))*(1-G.uWet.value*.8));mC.uniforms.p.value.set(1/w,1/h);
  pass(ren,mC,null);inf.calls=ca;inf.triangles=tr}
export function stopPost(){post.on=false;const v=document.getElementById('vig');if(v)v.style.display=''}
