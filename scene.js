import {materials,frames,defaults} from './config.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sub=(a,b)=>a.map((v,i)=>v-b[i]);const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function view(eye,target){const z=unit(sub(eye,target)),x=unit(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function perspective(fov,aspect,n,f){const t=1/Math.tan(fov/2);return [t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function multiply(a,b){const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c}
// Rounded cuboid: generate six subdivided faces, then project edge vertices onto a rounded box.
function box(out,center,size,r,color,kind=0){const half=size.map(v=>v/2);r=Math.min(r,...half);const core=half.map(v=>v-r);const coordinates=h=>{const c=h-r;return [-h,-c-r*.7071,-c,0,c,c+r*.7071,h]};
 const vertex=(axis,sign,u,v)=>{const p=[0,0,0];p[axis]=half[axis]*sign;p[(axis+1)%3]=u;p[(axis+2)%3]=v;const q=p.map((x,i)=>clamp(x,-core[i],core[i]));const n=unit(sub(p,q));const pos=q.map((x,i)=>x+n[i]*r+center[i]);return [...pos,...n,...color,kind]};
 for(let a=0;a<3;a++)for(const sign of [-1,1]){const us=coordinates(half[(a+1)%3]),vs=coordinates(half[(a+2)%3]);for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){const p=vertex(a,sign,us[i],vs[j]),q=vertex(a,sign,us[i+1],vs[j]),s=vertex(a,sign,us[i],vs[j+1]),t=vertex(a,sign,us[i+1],vs[j+1]);out.push(...p,...q,...t,...p,...t,...s)}}}
function model(s){const out=[],w=s.width/100,d=.7,wood=materials.find(m=>m.id===s.material).rgb,metal=frames.find(f=>f.id===s.frame).rgb,black=[.075,.077,.072];const b=(p,z,r,c=metal,k=0)=>box(out,p,z,r,c,k);b([0,.745,0],[w,.048,d],.014,wood,s.material==='white'?0:1);b([0,.698,-.12],[w-.16,.063,.115],.007);b([0,.672,.15],[w-.2,.044,.052],.005);
 for(const sign of [-1,1]){const x=sign*(w/2-.14);b([x,.033,0],[.108,.043,.64],.012);b([x,.28,-.035],[.077,.48,.10],.008);b([x,.54,-.035],[.061,.30,.078],.007);b([x,.695,-.01],[.13,.036,.48],.006);for(const z of [-.245,.245])b([x,.008,z],[.085,.016,.083],.006,black)}
 // understated cable channel and a control paddle under the front edge
 b([0,.645,-.23],[w*.55,.05,.14],.008,metal);b([w/2-.21,.693,.326],[.105,.026,.036],.006,black);b([w/2-.21,.693,.345],[.022,.009,.003],.001,[.62,.72,.45]);
 if(s.drawer){const x=w/2-.34;b([x,.625,.14],[.35,.11,.35],.012,metal);b([x,.63,.32],[.36,.102,.025],.008,metal);b([x,.648,.336],[.12,.012,.012],.003,black)}if(s.light)b([0,.705,-.27],[w-.28,.012,.016],.003,[1,.79,.38],2);return new Float32Array(out)}
const VERT=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec3 aColor;attribute float aKind;uniform mat4 uVP;varying vec3 vPos,vNormal,vColor;varying float vKind;void main(){vPos=aPos;vNormal=aNormal;vColor=aColor;vKind=aKind;gl_Position=uVP*vec4(aPos,1.);}`;
const FRAG=`precision mediump float;varying vec3 vPos,vNormal,vColor;varying float vKind;uniform vec3 uEye;uniform float uWidth;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){if(vKind>2.5){vec2 p=vec2(vPos.x/(uWidth*.58+.28),vPos.z/.50);float a=exp(-dot(p,p)*3.4)*.30;gl_FragColor=vec4(.22,.25,.19,a);return;}vec3 n=normalize(vNormal);vec3 c=vColor;if(vKind>.5&&vKind<1.5){float grain=sin(vPos.z*260.+sin(vPos.x*12.)*1.9+sin(vPos.x*33.+vPos.z*17.)*.5);float wide=sin(vPos.z*49.+sin(vPos.x*6.)*1.6);float fine=sin(vPos.z*1200.+vPos.x*9.);c*=1.+grain*.055+wide*.09+fine*.018;}if(vKind>1.5){gl_FragColor=vec4(c,1.);return;}vec3 key=normalize(vec3(-.7,1.2,1.));vec3 fill=normalize(vec3(.9,.4,-.8));float lit=.52+.42*max(dot(n,key),0.)+.16*max(dot(n,fill),0.);vec3 halfv=normalize(key+normalize(uEye-vPos));float spec=pow(max(dot(n,halfv),0.),32.)*.105;float ao=mix(.80,1.,clamp(vPos.y/.45,0.,1.));vec3 final=c*lit*ao+spec;gl_FragColor=vec4(final,1.);}`;
export function createScene(canvas,fallback){const api={update(){},view(){},zoom(){},onOrbit:null};let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unavailable');}catch{return createSoftwareScene(canvas,fallback)}
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch{const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);return createSoftwareScene(replacement,fallback)}
 canvas.dataset.renderer='webgl';const buffer=gl.createBuffer(),shadow=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,shadow);const sv=[];for(const [x,z] of [[-2,-1.5],[2,-1.5],[2,1.5],[-2,-1.5],[2,1.5],[-2,1.5]])sv.push(x,-.004,z,0,1,0,0,0,0,3);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sv),gl.STATIC_DRAW);const attrs=[['aPos',3,0],['aNormal',3,12],['aColor',3,24],['aKind',1,36]].map(([name,size,offset])=>({loc:gl.getAttribLocation(program,name),size,offset}));const vp=gl.getUniformLocation(program,'uVP'),eyeLoc=gl.getUniformLocation(program,'uEye'),widthLoc=gl.getUniformLocation(program,'uWidth');let state={...defaults},count=0,az=.69,el=.44,distance=3.05,scheduled=false,lost=false;
 function bind(buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const a of attrs){gl.enableVertexAttribArray(a.loc);gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,40,a.offset)}}
 function render(){scheduled=false;if(lost)return;const rect=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,1.8);const width=Math.max(1,Math.round(rect.width*scale)),height=Math.max(1,Math.round(rect.height*scale));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);const aspect=width/height;const target=[0,.38,0];const dist=distance*Math.max(1,1.15/aspect)*(state.width/140);const eye=[Math.sin(az)*Math.cos(el)*dist,target[1]+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist];gl.uniformMatrix4fv(vp,false,multiply(perspective(.64,aspect,.03,20),view(eye,target)));gl.uniform3fv(eyeLoc,eye);gl.uniform1f(widthLoc,state.width/100);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);bind(shadow);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);bind(buffer);gl.drawArrays(gl.TRIANGLES,0,count)}
 function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
 api.update=s=>{state={...s};const vertices=model(state);count=vertices.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);request()};api.view=v=>{[az,el,distance]=v==='front'?[0,.12,3.05]:v==='top'?[0,1.48,3.05]:[.69,.44,3.05];request()};api.zoom=f=>{distance=clamp(distance*f,2.15,4.8);request()};
 bindCameraInput(canvas,api,(dx,dy)=>{az-=dx;el=clamp(el+dy,.04,1.48);request()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;fallback.hidden=false;canvas.hidden=true});new ResizeObserver(request).observe(canvas);api.update(state);return api;
}

// Software fallback: the same rounded 3D meshes, perspective camera and lighting,
// rendered through Canvas 2D when WebGL is unavailable. No static preview images.
function createSoftwareScene(canvas,fallback){
 const ctx=canvas.getContext('2d');const api={update(){},view(){},zoom(){},onOrbit:null};if(!ctx){fallback.hidden=false;canvas.hidden=true;return api}canvas.dataset.renderer='canvas3d';fallback.hidden=true;
 let state={...defaults},vertices=model(state),az=.69,el=.44,distance=3.05,scheduled=false;
 const key=unit([-.7,1.2,1]),fill=unit([.9,.4,-.8]);
 function render(){scheduled=false;const r=canvas.getBoundingClientRect(),dpi=Math.min(devicePixelRatio||1,1.5,1100/Math.max(r.width,1)),w=Math.max(1,Math.round(r.width*dpi)),h=Math.max(1,Math.round(r.height*dpi));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.clearRect(0,0,w,h);
  const target=[0,.38,0],dist=distance*Math.max(1,1.15/(w/h))*(state.width/140);const eye=[Math.sin(az)*Math.cos(el)*dist,target[1]+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist];const z=unit(sub(eye,target)),x=unit(cross([0,1,0],z)),y=cross(z,x),f=h/(2*Math.tan(.32));
  function project(p){const q=sub(p,eye),d=-dot(z,q);return [w/2+f*dot(x,q)/d,h/2-f*dot(y,q)/d,d]}
  // A soft projected ground shadow; no baked assets.
  ctx.save();const center=project([0,0,0]),left=project([-state.width/200-.12,0,0]),right=project([state.width/200+.12,0,0]),back=project([0,0,-.48]),front=project([0,0,.48]);const rx=Math.max(10,Math.hypot(right[0]-left[0],right[1]-left[1])*.56),ry=Math.max(5,Math.hypot(front[0]-back[0],front[1]-back[1])*.32);ctx.translate(center[0],center[1]);ctx.rotate(Math.atan2(right[1]-left[1],right[0]-left[0]));ctx.scale(rx,ry);const gradient=ctx.createRadialGradient(0,0,0,0,0,1);gradient.addColorStop(0,'rgba(35,40,29,.24)');gradient.addColorStop(.5,'rgba(35,40,29,.15)');gradient.addColorStop(1,'rgba(35,40,29,0)');ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
  const image=ctx.getImageData(0,0,w,h),data=image.data,depth=new Float32Array(w*h);depth.fill(Infinity);
  // Perspective-correct depth per pixel prevents geometry behind the surface from
  // appearing through the desktop. Render only outward-facing triangles.
  for(let i=0;i<vertices.length;i+=30){
   const a=Array.from(vertices.subarray(i,i+3)),b=Array.from(vertices.subarray(i+10,i+13)),c=Array.from(vertices.subarray(i+20,i+23));const mid=a.map((v,j)=>(v+b[j]+c[j])/3),n=unit([0,1,2].map(j=>vertices[i+3+j]+vertices[i+13+j]+vertices[i+23+j]));const toward=unit(sub(eye,mid));if(dot(n,toward)<=0)continue;
   const A=project(a),B=project(b),C=project(c);if(Math.min(A[2],B[2],C[2])<.04)continue;
   const den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<.00001)continue;
   const minX=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),maxX=Math.min(w-1,Math.ceil(Math.max(A[0],B[0],C[0]))),minY=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),maxY=Math.min(h-1,Math.ceil(Math.max(A[1],B[1],C[1])));
   const ia=1/A[2],ib=1/B[2],ic=1/C[2],kind=vertices[i+9];const lit=kind===2?1:(.65+.34*Math.max(dot(n,key),0)+.16*Math.max(dot(n,fill),0))*(.83+.17*clamp(mid[1]/.45,0,1));const spec=kind===2?0:Math.pow(Math.max(dot(n,unit(key.map((v,j)=>v+toward[j]))),0),25)*.10;
   const color=[0,1,2].map(j=>(vertices[i+6+j]*lit+spec)*255);
   for(let py=minY;py<=maxY;py++)for(let px=minX;px<=maxX;px++){
    const X=px+.5,Y=py+.5,u=((B[1]-C[1])*(X-C[0])+(C[0]-B[0])*(Y-C[1]))/den,v=((C[1]-A[1])*(X-C[0])+(A[0]-C[0])*(Y-C[1]))/den,t=1-u-v;if(u<-.000001||v<-.000001||t<-.000001)continue;
    const inverse=u*ia+v*ib+t*ic,d=1/inverse,idx=py*w+px;if(d>=depth[idx])continue;depth[idx]=d;let grain=1;if(kind===1){const gx=(u*ia*a[0]+v*ib*b[0]+t*ic*c[0])*d,gz=(u*ia*a[2]+v*ib*b[2]+t*ic*c[2])*d;grain+=Math.sin(gz*260+Math.sin(gx*12)*1.9+Math.sin(gx*33+gz*17)*.5)*.055+Math.sin(gz*49+Math.sin(gx*6)*1.6)*.09+Math.sin(gz*1200+gx*9)*.018;}
    const off=idx*4;data[off]=color[0]*grain;data[off+1]=color[1]*grain;data[off+2]=color[2]*grain;data[off+3]=255;
   }
  }ctx.putImageData(image,0,0);
 }
 function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}api.update=s=>{state={...s};vertices=model(state);request()};api.view=v=>{[az,el,distance]=v==='front'?[0,.12,3.05]:v==='top'?[0,1.48,3.05]:[.69,.44,3.05];request()};api.zoom=f=>{distance=clamp(distance*f,2.15,4.8);request()};
 bindCameraInput(canvas,api,(dx,dy)=>{az-=dx;el=clamp(el+dy,.04,1.48);request()});new ResizeObserver(request).observe(canvas);api.update(state);return api;
}

// Share pointer and keyboard behavior between both renderers. Two fingers zoom;
// lifting one finger resumes orbit from its current position without a jump.
function bindCameraInput(canvas,api,orbit){
 const pointers=new Map();
 const span=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointers.size>=2)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{const old=pointers.get(e.pointerId);if(!old)return;const before=span();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const after=span();if(before>8&&after>8)api.zoom(before/after)}else{orbit((e.clientX-old.x)*.009,(e.clientY-old.y)*.008);api.onOrbit?.()}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>pointers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{e.preventDefault();api.zoom(Math.exp(e.deltaY*.001))},{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')orbit(-.12,0);else if(e.key==='ArrowRight')orbit(.12,0);else if(e.key==='ArrowUp')orbit(0,.1);else if(e.key==='ArrowDown')orbit(0,-.1);else{api.zoom(e.key==='-'?1.12:.89);return}api.onOrbit?.()});
}
