/* La portada pisa arena: playa en WebGL con las huellas de un adulto y un niño que van apareciendo */
(function(){
var sec=document.querySelector('.portada');if(!sec)return;
var cv=document.createElement('canvas');cv.className='playa';cv.setAttribute('aria-hidden','true');sec.insertBefore(cv,sec.firstChild);
var gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl){cv.remove();return}
var quieto=document.documentElement.classList.contains('quieto');
var X0=-3,X1=2.2,Z0=.6,Z1=5.8,N=2048,PU=N/(X1-X0);
var hc=document.createElement('canvas');hc.width=hc.height=N;var h=hc.getContext('2d');h.fillStyle='rgb(128,128,128)';h.fillRect(0,0,N,N);
/* un pie descalzo visto desde arriba, dedos hacia -y, largo 1 */
function pie(c){c.beginPath();c.moveTo(-.02,.5);c.bezierCurveTo(-.17,.5,-.19,.3,-.15,.14);c.bezierCurveTo(-.12,.02,-.2,-.08,-.2,-.2);c.bezierCurveTo(-.2,-.33,-.06,-.34,.05,-.31);c.bezierCurveTo(.19,-.27,.22,-.14,.18,0);c.bezierCurveTo(.15,.13,.16,.2,.15,.32);c.bezierCurveTo(.14,.44,.08,.5,-.02,.5);c.closePath();c.fill();
 [[-.14,-.47,.078,.1],[-.012,-.485,.05,.07],[.085,-.45,.045,.062],[.168,-.395,.041,.055],[.236,-.325,.037,.048]].forEach(function(d){c.beginPath();c.ellipse(d[0],d[1],d[2],d[3],.15,0,7);c.fill()})}
function huella(x,z,ang,largo,izq){var px=(x-X0)*PU,py=(z-Z0)*PU,e=largo*PU;h.save();h.translate(px,py);h.rotate(ang);h.scale(e*(izq?-1:1),e);
 h.filter='blur('+(e*.045).toFixed(1)+'px)';h.save();h.scale(1.15,1.08);h.fillStyle='rgba(186,186,186,.7)';pie(h);h.restore();
 h.filter='blur('+(e*.013).toFixed(1)+'px)';h.fillStyle='rgba(38,38,38,1)';pie(h);h.restore();sucia=true}
var sucia=true,VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
FS='precision highp float;uniform vec2 r;uniform float t,hz;uniform vec2 m;uniform vec3 b;uniform sampler2D a;\n'+
'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 q=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.545);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}\n'+
'float hu(vec2 w){vec2 u=(w-vec2(-3.,.6))/5.2;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return texture2D(a,u).r-.502;}\n'+
'float al(vec2 w,float z){float d=n2(w*vec2(1.6,2.6))*.10+n2(w*6.+4.)*.030+.016*sin(w.y*17.+n2(w*2.2)*7.);float g=1./(1.+z*z*.5);return d+(n2(w*34.)*.0045+n2(w*140.)*.0032)*g+hu(w)*.085;}\n'+
'vec3 cielo(float y){vec3 c=mix(vec3(1.,.86,.76),vec3(.76,.875,.93),smoothstep(0.,.62,y));return c;}\n'+
'void main(){vec2 u=gl_FragCoord.xy/r;float y=1.-u.y,as=r.x/r.y;vec3 c;float sx=(u.x-.16)*as;\n'+
' vec3 ci=cielo((hz-y)/hz);ci+=vec3(1.,.60,.40)*.24*exp(-(sx*sx*1.5+pow((hz-y)*2.6,2.)));\n'+
' float nu=n2(vec2(u.x*as*2.2+t*.012,(hz-y)*9.))*.6+n2(vec2(u.x*as*5.+t*.02,(hz-y)*20.))*.4;ci=mix(ci,vec3(1.,.97,.93),smoothstep(.52,.86,nu)*.55*smoothstep(.02,.2,hz-y));\n'+
' if(y<hz){c=ci;}else{float d=max(y-hz,.0008),z=.35/d;vec2 w=vec2((u.x-.5)*as*z,z);\n'+
'  float ola=.16*sin(w.x*1.1+t*.35)+.10*sin(w.x*2.7-t*.27)+.22*sin(t*.42),or=4.5+ola;\n'+
'  float e=.0045*z+.0012;float h0=al(w,z),hx=al(w+vec2(e,0.),z),hy=al(w+vec2(0.,e),z);vec3 nn=normalize(vec3(-(hx-h0)/e,1.,-(hy-h0)/e));\n'+
'  vec3 L=normalize(vec3(-.74+m.x*.55,.52,.42+m.y*.3));float di=max(dot(nn,L),0.);\n'+
'  vec3 ar=mix(vec3(.93,.80,.635),vec3(.985,.885,.745),n2(w*3.1));ar*=.95+.05*n2(w*90.)+.05*n2(gl_FragCoord.xy*.75);\n'+
'  c=ar*(vec3(.50,.50,.56)+vec3(.98,.86,.68)*di*.86);c*=1.+hu(w)*1.15;\n'+
'  float bx=(u.x-b.x)/b.z,by=(y-b.y)*r.y/r.x/b.z;float som=.72*exp(-pow(abs(bx)*1.02,4.)-pow(by*7.5,2.))+.50*exp(-pow(abs(bx-1.05)*.72,3.)-pow((by-.03-(bx-.3)*.07)*6.5,2.))*smoothstep(-.4,.4,bx);c*=mix(vec3(1.),vec3(.34,.29,.33),clamp(som,0.,.9));\n'+
'  float hum=smoothstep(1.25,.05,or-z);c=mix(c,c*vec3(.70,.66,.64)+ci*.10,hum*.75);\n'+
'  if(z>or){float p=z-or;float on=n2(vec2(w.x*3.,z*2.4-t*.35))*.5+n2(vec2(w.x*9.+t*.2,z*7.-t*.7))*.5;vec3 ma=mix(vec3(.45,.72,.73),vec3(.21,.50,.60),smoothstep(0.,9.,p));ma=mix(ma,cielo(.05),.22+.30*smoothstep(8.,60.,z));ma+=(on-.5)*.16/(1.+z*.03);ma+=vec3(1.,.8,.55)*pow(on,5.)*1.3*exp(-sx*sx*3.);c=mix(c,ma,smoothstep(0.,.5,p));\n'+
'   float o2=smoothstep(.10,.0,abs(fract(p*.42-t*.05+n2(vec2(w.x*.9,t*.1))*.5)-.5)-.02)*smoothstep(7.,1.,p)*smoothstep(.4,.7,n2(vec2(w.x*4.,p*3.+t*.3)));c=mix(c,vec3(1.,.985,.96),o2*.65);}\n'+
'  float es=smoothstep(.17,.0,abs(z-or-.03)-.05*n2(vec2(w.x*9.,t*.5)))*(.55+.45*n2(vec2(w.x*22.,z*20.+t)));c=mix(c,vec3(1.,.985,.96),es*.92);\n'+
'  c=mix(c,ci,smoothstep(.012,.0,d)*.8);}\n'+
' c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}';
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
try{var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error('enlace')}catch(e){console.warn('Portada sin playa animada',e.message);cv.remove();return}
gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var q=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1])});
var U={};['r','t','hz','m','b'].forEach(function(n){U[n]=gl.getUniformLocation(P,n)});
var W,H,HZ=.5,movil;function mide(){W=sec.clientWidth;H=sec.clientHeight;movil=W/H<.8;var k=Math.min(devicePixelRatio||1,movil?1.5:1.25);cv.width=Math.round(W*k);cv.height=Math.round(H*k);gl.viewport(0,0,cv.width,cv.height);var fi=sec.querySelector('.figura img');bota=[fi.offsetParent.offsetLeft-fi.offsetWidth/2,fi.offsetParent.offsetTop,fi.offsetWidth,fi.offsetHeight];bota=[(bota[0]+bota[2]*.61)/W,(bota[1]+bota[3]*.975)/H,bota[2]*.385/W]}var bota;mide();addEventListener('load',mide);
/* pasos: el adulto y, por dentro, el niño */
var A=movil?[[-.55,4.0],[-.52,2.7],[-.36,1.8],[-.12,1.2]]:[[-2.15,4.05],[-1.75,2.7],[-1.15,1.72],[-.30,1.0]],pasos=[];
function cur(t){var a=A,b=1-t;return [b*b*b*a[0][0]+3*b*b*t*a[1][0]+3*b*t*t*a[2][0]+t*t*t*a[3][0],b*b*b*a[0][1]+3*b*b*t*a[1][1]+3*b*t*t*a[2][1]+t*t*t*a[3][1]]}
function camino(largo,paso,sep,lado,fin){var L=0,u=cur(0),sig=0,k=0;for(var i=1;i<=600;i++){var t=i/600*fin,v=cur(t),dx=v[0]-u[0],dz=v[1]-u[1],s=Math.hypot(dx,dz);L+=s;if(L>=sig){sig+=paso;k++;var nx=-dz/s,nz=dx/s,o=lado+(k%2?sep:-sep);pasos.push({x:v[0]+nx*o,z:v[1]+nz*o,a:Math.atan2(dx,-dz)+(k%2?.13:-.13),l:largo,i:k%2===0,t:t})}u=v}}
var g=movil?.8:1;camino(.27*g,.36*g,.085*g,0,1);camino(.155*g,.225*g,.05*g,movil?.2:.36,.9);pasos.sort(function(a,b){return a.t-b.t});
var n=0;function pon(){var p=pasos[n++];huella(p.x,p.z,p.a,p.l,p.i)}
var mx=0,my=0,sx=0,sy=0,vis=true;
function pinta(t){if(sucia){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,hc);sucia=false}gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,t);gl.uniform1f(U.hz,HZ);gl.uniform3f(U.b,bota[0],bota[1],bota[2]);sx+=(mx-sx)*.05;sy+=(my-sy)*.05;gl.uniform2f(U.m,sx,sy);gl.drawArrays(gl.TRIANGLES,0,3)}
sec.classList.add('con-playa');addEventListener('resize',function(){mide();if(quieto)pinta(3)});
if(quieto){while(n<pasos.length)pon();pinta(3);return}
addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
/* tocar la arena deja otra huella */
var alt=false;sec.addEventListener('click',function(e){if(e.target.closest('a,button'))return;var r=sec.getBoundingClientRect(),y=(e.clientY-r.top)/r.height-HZ;if(y<.09)return;var z=.35/y,x=((e.clientX-r.left)/r.width-.5)*(W/H)*z;huella(x,z,.35,.2,alt=!alt)});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(sec);
var t0=0,sig=.5;(function bucle(ms){requestAnimationFrame(bucle);if(!vis||document.hidden)return;if(!t0)t0=ms;var t=(ms-t0)/1000;if(n<pasos.length&&t>sig){pon();sig=t+.13}pinta(t+3)})(0);
})();
