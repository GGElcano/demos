/* La red de La Gatera en 3D: los pueblos están en su sitio real (coordenadas de su mapa de cobertura) */
const cont=document.querySelector('[data-red]'),sec=document.querySelector('.red'),pasos=[...document.querySelectorAll('[data-paso]')],caja=document.querySelector('[data-nombres]');
const QUIETO=document.documentElement.classList.contains('quieto');
const prog=()=>{const r=sec.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))};
const etapa=p=>p<.16?0:p<.42?1:p<.7?2:3;
let act=0;const textos=()=>{const e=etapa(prog());if(e!==act){pasos[act].classList.remove('activo');pasos[act=e].classList.add('activo')}};
if(!QUIETO){addEventListener('scroll',textos,{passive:true});textos()}
try{
const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
const MOV=matchMedia('(pointer:coarse)').matches||innerWidth<820;
const ren=new T.WebGLRenderer({antialias:!MOV,alpha:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,MOV?1.5:1.75));cont.appendChild(ren.domElement);
const esc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,300);esc.fog=new T.Fog('#0E1440',50,150);
const K=110,X=lo=>(lo-.04)*.752*K,Z=la=>-(la-41.22)*K;
let sem=11;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
const relieve=(x,z)=>.5*Math.sin(x*.35+z*.2)+.35*Math.sin(x*.18-z*.41+2)+.2*Math.sin(x*.9+z*.7);
const V=(x,y,z)=>new T.Vector3(x,y,z);
/* nombre, lon, lat, casas, radio, desplazamiento de la etiqueta en px */
const PU=[['Fabara',.16928,41.17696,MOV?90:130,2.5,0,-1],['Caspe',-.04082,41.2344,MOV?80:110,2.1,1,1],['Chiprana',-.12669,41.26259,24,1,0,1],['Nonaspe',.2461,41.20794,34,1.2,0,-1],['Playas de Chacón',-.09045,41.27015,14,.8,0,-1],['El Dique',-.05285,41.24937,8,.5,1,-1],['Zaragoceta',.01048,41.15764,8,.7,0,-1],['Miraflores',.02538,41.19171,10,.7,0,-1]].map(p=>({n:p[0],x:X(p[1]),z:Z(p[2]),c:p[3],r:p[4],lx:p[5],ly:p[6]}));
const llano=(x,z)=>{let k=1;for(const p of PU){const d=Math.hypot(x-p.x,z-p.z);k=Math.min(k,T.MathUtils.smoothstep(d,p.r*1.05,p.r*2.4))}return k};
const alto=(x,z)=>relieve(x,z)*llano(x,z)*1.05;
{ const g=new T.PlaneGeometry(130,110,MOV?90:150,MOV?80:130);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,alto(a.getX(i),a.getZ(i)));g.computeVertexNormals();
  esc.add(new T.Mesh(g,new T.MeshLambertMaterial({color:'#232E78'})));
  const pg=new T.PlaneGeometry(130,110,MOV?150:240,MOV?130:200);pg.rotateX(-Math.PI/2);const b=pg.attributes.position;for(let i=0;i<b.count;i++)b.setY(i,alto(b.getX(i),b.getZ(i))+.03);
  esc.add(new T.Points(pg,new T.PointsMaterial({color:'#6F86E8',size:.055,transparent:true,opacity:.55}))); }
esc.add(new T.HemisphereLight('#9FB4FF','#1A1F55',1.5));const luna=new T.DirectionalLight('#C9D6FF',1.7);luna.position.set(-14,18,10);esc.add(luna);
/* Casas: cuerpo, tejado y ventanas que se encienden al llegar internet */
const NC=PU.reduce((s,p)=>s+p.c,0),cu=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:'#A9B4DF'}),NC),te=new T.InstancedMesh(new T.CylinderGeometry(0,.74,1,4,1).rotateY(Math.PI/4),new T.MeshLambertMaterial({color:'#C46A4C',flatShading:true}),NC),ve=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#fff',fog:false}),NC*4);
const casas=[];{const m=new T.Matrix4(),q=new T.Quaternion(),Y=V(0,1,0),apaga=new T.Color('#3A437E');let k=0;
 PU.forEach((p,ip)=>{const puestas=[];let v=0;while(puestas.length<p.c&&v++<6000){const a=rnd()*6.283,r=Math.sqrt(rnd())*p.r,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r*.8,gi=Math.round(rnd()*1)*Math.PI/2+.25+ip*.4;if(r<.42||puestas.some(o=>Math.hypot(o.x-x,o.z-z)<.31))continue;
  const w=.2+rnd()*.09,h=.17+rnd()*.17,l=.2+rnd()*.1,y=alto(x,z);puestas.push({x,z});q.setFromAxisAngle(Y,gi);
  cu.setMatrixAt(k,m.compose(V(x,y+h/2,z),q,V(w,h,l)));te.setMatrixAt(k,m.compose(V(x,y+h+.055,z),q,V(w*1.08,.11,l*1.08)));
  for(let j=0;j<4;j++){const s=j*Math.PI/2,q2=new T.Quaternion().setFromAxisAngle(Y,gi+s),fz=(j%2?w:l)/2+.004,o=V((rnd()-.5)*.08,0,fz).applyQuaternion(q2);ve.setMatrixAt(k*4+j,m.compose(V(x+o.x,y+h*.52,z+o.z),q2,V(.055,.07,1)));ve.setColorAt(k*4+j,apaga)}
  casas.push({x,z,y:y+h*.4,ip,d:r/p.r,on:-1});k++}});
 cu.count=te.count=k;ve.count=k*4;esc.add(cu,te,ve)}
/* Cables con pulsos de luz */
const uT={value:0},cable=(pts,rad,col,fuerza,seg=60,vel=.35,n=3)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,rad,5);
 const mt=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:uT,f:fuerza,o:{value:rnd()},c:{value:new T.Color(col)},v:{value:vel},n:{value:n}},vertexShader:'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float u;uniform float t,o,v,n;uniform vec2 f;uniform vec3 c;void main(){if(u>f.x)discard;float p=fract(u*n-t*v*n+o);float g=pow(p,9.);gl_FragColor=vec4(mix(c,vec3(1.),g*.7),(.22+g)*f.y);}'});
 const me=new T.Mesh(g,mt);me.frustumCulled=false;esc.add(me);return me};
const F=PU[0],fFib={value:new T.Vector2(1,1)},fCasa={value:new T.Vector2(0,1)},fWi={value:new T.Vector2(0,1)};
/* el haz de fibras que entra al pueblo */
for(let i=0;i<(MOV?9:16);i++){const a=i*2.4,e=.05+.05*Math.sqrt(i),dx=Math.cos(a)*e,dy=Math.abs(Math.sin(a))*e*1.1,ab=Math.pow(Math.sin(i*1.7),3)*1.1;
 cable([V(F.x+4+dx*9+ab,.5+dy*8,F.z+13),V(F.x+3+dx*6+ab,.35+dy*5,F.z+9),V(F.x+2.4+dx*2,.16+dy*2,F.z+5.4),V(F.x+1+dx,.12+dy,F.z+2.6),V(F.x+dx*.4,.1+dy*.5,F.z)],.014,['#5FB0E3','#8FD0FF','#FFC24B','#7F8CF0'][i%4],fFib,90,.3,2)}
/* del nodo a cada casa de Fabara */
casas.filter(c=>c.ip===0).filter((c,i)=>i%(MOV?4:3)===0).forEach(c=>{const mx=rnd()<.5;cable([V(F.x,.06,F.z),mx?V(c.x,.05,F.z+(c.z-F.z)*.12):V(F.x+(c.x-F.x)*.12,.05,c.z),V(c.x,.05,c.z),V(c.x,c.y,c.z)],.014,'#8FD0FF',fCasa,34,.6,1)});
/* antena */
const ant=new T.Group();{const mt=new T.MeshBasicMaterial({color:'#DCE4FF'});for(let i=0;i<4;i++){const s=i*Math.PI/2+.785,b=new T.Mesh(new T.CylinderGeometry(.012,.018,2.1,5),mt);b.position.set(Math.cos(s)*.09,1.05,Math.sin(s)*.09);b.rotation.set(Math.sin(s)*-.075,0,Math.cos(s)*.075);ant.add(b)}for(let i=1;i<7;i++){const w=.23-i*.026,b=new T.Mesh(new T.BoxGeometry(w,.014,w),mt);b.position.y=i*.3;ant.add(b)}const pu=new T.Mesh(new T.SphereGeometry(.07,12,8),new T.MeshBasicMaterial({color:'#FFC24B'}));pu.position.y=2.14;ant.add(pu);ant.position.set(F.x,0,F.z);esc.add(ant)}
/* ondas WiMAX a los otros pueblos */
const aros=[];PU.slice(1).forEach((p,i)=>{const D=Math.hypot(p.x-F.x,p.z-F.z);cable([V(F.x,2.14,F.z),V(F.x+(p.x-F.x)*.3,2.2+D*.12,F.z+(p.z-F.z)*.3),V(F.x+(p.x-F.x)*.7,1.6+D*.11,F.z+(p.z-F.z)*.7),V(p.x,.5,p.z)],.03,'#FFC24B',fWi,70,.35,2);
 for(let j=0;j<2;j++){const a=new T.Mesh(new T.RingGeometry(.96,1,56).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#FFC24B',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));a.position.set(p.x,.14,p.z);esc.add(a);aros.push({a,o:j/2+i*.13,r:p.r*1.7})}});
/* zona de sensores: el contorno es el de su mapa */
const BO=[[.299,41.245],[.31,41.269],[.301,41.303],[.271,41.326],[.221,41.357],[.123,41.355],[.101,41.336],[.082,41.332],[.073,41.325],[.058,41.31],[.037,41.297],[.024,41.301],[.014,41.296],[0,41.31],[-.015,41.319],[-.058,41.318],[-.08,41.315],[-.114,41.298],[-.154,41.294],[-.183,41.291],[-.203,41.286],[-.214,41.269],[-.215,41.252],[-.185,41.229],[-.165,41.21],[-.109,41.204],[-.053,41.184],[-.006,41.142],[.046,41.126],[.112,41.123],[.155,41.131],[.2,41.147],[.231,41.164],[.283,41.192],[.287,41.211],[.289,41.23]].map(c=>[X(c[0]),Z(c[1])]);
const mZ=new T.MeshBasicMaterial({color:'#5FE0C0',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});{const cu2=new T.CatmullRomCurve3(BO.map(b=>V(b[0],alto(b[0],b[1])+.25,b[1])),true);esc.add(new T.Mesh(new T.TubeGeometry(cu2,260,.05,5,true),mZ))}
const dentro=(x,z)=>{let s=false;for(let i=0,j=BO.length-1;i<BO.length;j=i++){const a=BO[i],b=BO[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
const NS=MOV?70:120,se=new T.InstancedMesh(new T.SphereGeometry(.1,8,6),new T.MeshBasicMaterial({color:'#5FE0C0',fog:false}),NS),hi=new T.InstancedMesh(new T.CylinderGeometry(.012,.012,1,4),new T.MeshBasicMaterial({color:'#5FE0C0',transparent:true,opacity:.6}),NS),sen=[];
{let v=0;while(sen.length<NS&&v++<9000){const x=(rnd()-.5)*46+2,z=(rnd()-.5)*32;if(dentro(x,z)&&llano(x,z)>.85&&!sen.some(s=>Math.hypot(s.x-x,s.z-z)<1.3))sen.push({x,z,y:alto(x,z),o:rnd()*6.28,d:Math.hypot(x-F.x,z-F.z)/34})}se.count=hi.count=sen.length;se.frustumCulled=hi.frustumCulled=false;esc.add(se,hi)}
/* etiquetas */
PU.forEach(p=>{p.el=document.createElement('span');p.el.textContent=p.n;caja.appendChild(p.el)});
/* cámara por etapas: posición y punto al que mira */
let W=1,H=1,vert=false;const med=()=>{W=cont.clientWidth;H=cont.clientHeight;vert=W/H<.95;ren.setSize(W,H,false);cam.aspect=W/H;cam.fov=vert?50:38;
 if(vert)cam.setViewOffset(W,H,0,H*.2,W,H);else cam.setViewOffset(W,H,-W*.17,0,W,H);cam.updateProjectionMatrix()};med();addEventListener('resize',med);
const GD=[[0,V(5.6,4.4,12.5),V(0,.2,.4)],[.12,V(4.6,3.9,11),V(0,.2,.2)],[.3,V(-2.6,4.2,9),V(-.2,.45,0)],[.4,V(-3.8,4.8,9),V(-.2,.45,0)],[.58,V(-6,18,28),V(-9.5,0,-3)],[.68,V(-10,19,27),V(-9.8,0,-3)],[.86,V(-9,34,27),V(-8.6,0,-3.6)],[1,V(-6,35,25),V(-8.6,0,-3.6)]];
const GM=[...GD.slice(0,4),[.58,V(13,33,7),V(-10,0,-2)],[.68,V(12,34,7),V(-10,0,-2)],[.86,V(12,39,7),V(-10,0,-2)],[1,V(11,40,7),V(-10,0,-2)]];
const pos=V(0,0,0),mir=V(0,0,0),bl=new T.Color('#FFD48A'),no=new T.Color('#3A437E'),cc=new T.Color(),ss=T.MathUtils.smoothstep,M4=new T.Matrix4(),Q0=new T.Quaternion(),pv=V(0,0,0);
let pr=prog(),mx=0,my=0,vis=true,sx=0,sy=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
function pinta(t){uT.value=t;const G=vert?GM:GD;let i=0;while(i<G.length-2&&pr>G[i+1][0])i++;const k=ss(pr,G[i][0],G[i+1][0]);pos.lerpVectors(G[i][1],G[i+1][1],k);mir.lerpVectors(G[i][2],G[i+1][2],k);
 const lejos=vert?1.1:1+.5*ss(pr,.42,.58);sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
 cam.position.set(F.x+mir.x+(pos.x-mir.x)*lejos+sx*1.3,pos.y*lejos-sy*.9,F.z+mir.z+(pos.z-mir.z)*lejos);cam.lookAt(F.x+mir.x,mir.y,F.z+mir.z);cam.updateMatrixWorld();
 fCasa.value.x=.25+.75*ss(pr,.1,.3);fCasa.value.y=1-.5*ss(pr,.45,.6);fWi.value.x=ss(pr,.42,.6);fWi.value.y=1-.65*ss(pr,.72,.84);fFib.value.y=1-.7*ss(pr,.42,.56);
 let cam2=false;casas.forEach((c,j)=>{const on=c.ip===0?(c.d<.3?1:ss(pr,.06+c.d*.16,.12+c.d*.16)*.999):ss(pr,.52+c.ip*.012,.58+c.ip*.012);if(Math.abs(on-c.on)>.004){c.on=on;cam2=true;cc.copy(no).lerp(bl,on);for(let q=0;q<4;q++)ve.setColorAt(j*4+q,cc)}});if(cam2)ve.instanceColor.needsUpdate=true;
 const wi=ss(pr,.54,.62)*(1-.75*ss(pr,.72,.84));aros.forEach(o=>{const f=(t*.32+o.o)%1;o.a.scale.setScalar(.25+f*o.r);o.a.material.opacity=(1-f)*.9*wi;o.a.visible=wi>.01});
 const zo=ss(pr,.7,.82);mZ.opacity=zo;se.visible=hi.visible=zo>.01;if(zo>.01){sen.forEach((s,j)=>{const a=ss(zo,s.d*.75,s.d*.75+.25),b=(.8+.55*Math.pow(.5+.5*Math.sin(t*1.7+s.o),6))*a;se.setMatrixAt(j,M4.compose(pv.set(s.x,s.y+.75*a+.05,s.z),Q0,V(b,b,b)));hi.setMatrixAt(j,M4.compose(pv.set(s.x,s.y+.375*a,s.z),Q0,V(a,.75*a+.001,a)))});se.instanceMatrix.needsUpdate=hi.instanceMatrix.needsUpdate=true}
 ren.render(esc,cam);
 const nom=ss(pr,.5,.6),nf=ss(pr,.14,.24);PU.forEach((p,j)=>{pv.set(p.x,j?.5:2.4,p.z).project(cam);const x=(pv.x+1)*W/2,y=(1-pv.y)*H/2,w=p.el.offsetWidth;p.el.style.opacity=(j?nom:Math.max(nf,nom))>.5&&y>104&&x>w/2&&x<W-w/2?1:0;p.el.style.transform=`translate(${(x+(p.lx?12:-w/2)).toFixed(1)}px,${(y+(p.ly>0?6:-28)).toFixed(1)}px)`});
}
if(QUIETO){pr=.66;pinta(3)}else{
 new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(sec);let ult=0;
 (function bucle(ms){requestAnimationFrame(bucle);if(!vis||document.hidden)return;const dt=Math.min(.05,(ms-ult)/1000||.016);ult=ms;pr+=(prog()-pr)*(1-Math.exp(-dt*7));pinta(ms/1000)})(0);
}
}catch(e){document.querySelector('.red-pin').classList.add('sin3d');console.warn('Sin 3D en este navegador',e&&e.message)}
