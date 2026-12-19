/* Monta tu arcade: modelo + opciones reales de evolutionarcade.es con sus suplementos, total en vivo,
   mueble 3D que cambia de color (vista orientativa) y pedido por WhatsApp. Sin dependencias salvo Three.js. */
(function(){
'use strict';
var root=document.querySelector('[data-monta]');
if(!root)return;
var CFG=JSON.parse(root.querySelector('[data-monta-cfg]').textContent);
var T=window.THREE;
var $=function(s,r){return (r||root).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||root).querySelectorAll(s))};
var euro=function(n){var s=Math.round(n*100)/100,p=Math.abs(s).toFixed(2).split('.'),e=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return (s<0?'-':'')+e+(p[1]!=='00'?','+p[1]:'')+' €'};
var mas=function(n){return n>0?'+'+euro(n):(n<0?euro(n):'')};
var quieto=function(){return document.documentElement.classList.contains('quieto')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};

/* ---------- estado ---------- */
var mi=0,gi=0,sel={},ral='';
function porDefecto(m){var s={};m.grupos.forEach(function(g){if(g.tipo==='varios')s[g.id]=[];else{var d=g.opciones.filter(function(o){return o.def})[0]||g.opciones[0];s[g.id]=d.id}});return s}
CFG.modelos.forEach(function(m){sel[m.id]=porDefecto(m)});
function modelo(){return CFG.modelos[mi]}
function elegidas(m,g){var s=sel[m.id][g.id];return g.opciones.filter(function(o){return g.tipo==='varios'?s.indexOf(o.id)>=0:s===o.id})}
function total(){var m=modelo(),t=m.base;m.grupos.forEach(function(g){elegidas(m,g).forEach(function(o){t+=o.precio})});return t}
function clave(g){var m=modelo(),e=elegidas(m,g)[0];return e?e.k:''}

/* ---------- interfaz ---------- */
var elModelos=$('[data-monta-modelos]'),elGrupos=$('[data-monta-grupos]'),elOpc=$('[data-monta-opciones]'),elRes=$('[data-monta-resumen]'),elTots=$$('[data-monta-total]'),elWa=$('[data-monta-wa]'),elNombre=$('[data-monta-nombre]'),elLema=$('[data-monta-lema]'),elFoto=$('[data-monta-foto]'),elFotoBtn=$('[data-monta-vista]');
function pintarModelos(){
  elModelos.innerHTML=CFG.modelos.map(function(m,i){return '<button type="button" data-m="'+i+'" aria-pressed="'+(i===mi)+'">'+m.nombre+'<small>desde '+euro(m.base)+'</small></button>'}).join('');
}
function pintarGrupos(){
  var m=modelo();if(gi>=m.grupos.length)gi=0;
  elGrupos.innerHTML=m.grupos.map(function(g,i){return '<button type="button" data-g="'+i+'" aria-pressed="'+(i===gi)+'">'+g.corto+'</button>'}).join('');
}
function chip(g,o,on){
  var vis=o.hex?'<span class="sw" style="background:'+o.hex+'"></span>':(o.ral?'<span class="sw ral"></span>':(o.img?'<img src="'+o.img+'" alt="" width="44" height="44" loading="lazy" onerror="this.remove()">':''));
  return '<button type="button" class="op'+(o.hex||o.ral?' op-color':'')+'" data-o="'+o.id+'" aria-pressed="'+on+'">'+vis+'<span class="op-t"><b>'+o.nombre+'</b>'+(o.precio?'<em>'+mas(o.precio)+'</em>':'<em>Incluido</em>')+'</span></button>';
}
function pintarOpciones(){
  var m=modelo(),g=m.grupos[gi],s=sel[m.id][g.id];
  var h='<p class="op-aviso">'+g.ayuda+'</p><div class="op-lista'+(g.id==='color'?' op-colores':'')+'">'+g.opciones.map(function(o){return chip(g,o,g.tipo==='varios'?s.indexOf(o.id)>=0:s===o.id)}).join('')+'</div>';
  if(g.id==='color'&&elegidas(m,g)[0]&&elegidas(m,g)[0].ral)h+='<label class="op-ral">Tu color RAL, si ya lo tienes pensado<input type="text" data-ral value="'+ral.replace(/"/g,'')+'" maxlength="24" placeholder="Por ejemplo, RAL 5015" autocomplete="off"></label>';
  elOpc.innerHTML=h;
}
var tw=0,mostrado=0;
function setTot(txt){elTots.forEach(function(e){e.textContent=txt})}
function pintarTotal(animar){
  var t=total();cancelAnimationFrame(tw);
  if(!animar||quieto()){mostrado=t;setTot(euro(t));return}
  var a=mostrado,b=t,t0=performance.now();
  (function paso(n){var k=Math.min(1,(n-t0)/420),e=1-Math.pow(1-k,3);mostrado=a+(b-a)*e;setTot(euro(Math.round(mostrado)));if(k<1)tw=requestAnimationFrame(paso);else{mostrado=b;setTot(euro(b))}})(t0);
}
function pintarResumen(){
  var m=modelo(),l='<li><span>'+m.nombre+'</span><span>'+euro(m.base)+'</span></li>';
  m.grupos.forEach(function(g){elegidas(m,g).forEach(function(o){if(o.precio!==0)l+='<li><span>'+g.corto+': '+o.nombre+'</span><span>'+mas(o.precio)+'</span></li>'})});
  elRes.innerHTML=l;
}
function mensaje(){
  var m=modelo(),t=total(),l=['Hola, quiero montar mi '+m.nombre+' a mi gusto:'];
  m.grupos.forEach(function(g){
    var e=elegidas(m,g);
    if(g.tipo==='varios'){if(e.length)l.push('- '+g.corto+': '+e.map(function(o){return o.nombre+(o.precio?' ('+mas(o.precio)+')':'')}).join(', '))}
    else if(e[0]){var o=e[0];if(o.ral&&ral)l.push('- '+g.corto+': '+o.nombre+' ('+ral+', '+mas(o.precio)+')');else if(!(o.def&&o.precio===0&&g.id==='negocio'))l.push('- '+g.corto+': '+o.nombre+(o.precio?' ('+mas(o.precio)+')':''))}
  });
  l.push('Total según vuestra web: '+euro(t)+'.');l.push('¿Me confirmáis plazo de entrega y envío?');
  return l.join('\n');
}
function pintarWa(){elWa.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(mensaje())}
function pintarCabecera(){var m=modelo();elNombre.textContent=m.nombre;elLema.textContent=m.lema;if(elFoto){elFoto.src=m.foto;elFoto.alt='Foto real de la '+m.nombre}}
function refrescar(animar){pintarModelos();pintarGrupos();pintarOpciones();pintarResumen();pintarTotal(animar);pintarWa();pintarCabecera();aplicar3D()}

root.addEventListener('click',function(e){
  var x;
  if((x=e.target.closest('[data-m]'))){var n=+x.dataset.m;if(n!==mi){var col=elegidas(modelo(),modelo().grupos[0])[0];mi=n;gi=0;
    // mantener el color si el modelo nuevo lo ofrece
    if(col&&!col.ral){var gm=modelo().grupos[0],o=gm.opciones.filter(function(q){return q.nombre===col.nombre})[0];if(o)sel[modelo().id][gm.id]=o.id}
    entrada=1;refrescar(true)}return}
  if((x=e.target.closest('[data-g]'))){gi=+x.dataset.g;pintarGrupos();pintarOpciones();return}
  if((x=e.target.closest('[data-o]'))){
    var m=modelo(),g=m.grupos[gi],id=x.dataset.o,s=sel[m.id];
    if(g.tipo==='varios'){var k=s[g.id].indexOf(id);if(k>=0)s[g.id].splice(k,1);else s[g.id].push(id)}else s[g.id]=id;
    pintarGrupos();pintarOpciones();pintarResumen();pintarTotal(true);pintarWa();aplicar3D();
    var inp=$('[data-ral]');if(inp&&g.id==='color')inp.focus({preventScroll:true});return}
  if((x=e.target.closest('[data-monta-vista]'))){var f=elFoto.hidden;elFoto.hidden=!f;$('[data-monta-canvas]').style.visibility=f?'hidden':'';x.textContent=f?'Ver en 3D':'Ver foto real';return}
});
root.addEventListener('input',function(e){if(e.target.matches('[data-ral]')){ral=e.target.value.trim();pintarWa()}});

/* ---------- 3D ---------- */
var R=null,escena,cam,sol,suelo,pared,dueno,pieza=null,mats={},partes={},yaw=.62,pitch=.14,pitchObj=.14,yaw0=.62,objYaw=.62,arrastre=false,ultimo=0,pausaGiro=0,entrada=1,vis=false,raf=0,sucio=true,hue=0,tgtColor=T?new T.Color(0xffffff):null,colorBase=null;
var canvas=$('[data-monta-canvas]'),escenario=$('.monta-escena');
function ok3D(){return !!R}
function crearPantalla(){
  var c=document.createElement('canvas');c.width=256;c.height=192;var x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  var est=[];for(var i=0;i<46;i++)est.push([Math.random()*256,Math.random()*192,.4+Math.random()*1.6]);
  function dibuja(t){
    var g=x.createLinearGradient(0,0,0,192);g.addColorStop(0,'#050615');g.addColorStop(1,'#14123a');x.fillStyle=g;x.fillRect(0,0,256,192);
    est.forEach(function(s){var y=(s[1]+t*18*s[2])%192;x.fillStyle='rgba(255,255,255,'+(.3+s[2]*.3)+')';x.fillRect(s[0],y,s[2]>1.2?2:1,s[2]>1.2?2:1)});
    x.fillStyle='#e90001';x.fillRect(24,60,208,3);x.fillRect(24,128,208,3);
    x.fillStyle='#f4f4f4';x.font='bold 30px "Courier New",monospace';x.textAlign='center';x.fillText('EVOLUTION',128,98);x.font='bold 22px "Courier New",monospace';x.fillStyle='#f3da0b';x.fillText('ARCADE',128,122);
    x.fillStyle='rgba(0,0,0,.18)';for(var y2=0;y2<192;y2+=3)x.fillRect(0,y2,256,1);
    tex.needsUpdate=true;
  }
  dibuja(0);return {tex:tex,dibuja:dibuja};
}
function crearRotulo(){
  var c=document.createElement('canvas');c.width=512;c.height=256;var x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  function base(){x.fillStyle='#f7f7f5';x.fillRect(0,0,512,256)}base();
  var im=new Image();im.onload=function(){base();var r=Math.min(480/im.width,230/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(512-w)/2,(256-h)/2,w,h);tex.needsUpdate=true;sucio=true};im.src=CFG.logo;
  tex.needsUpdate=true;return tex;
}
function texVinilo(clase,col){
  var c=document.createElement('canvas');c.width=512;c.height=512;var x=c.getContext('2d');
  var oscuro=col.getHSL({h:0,s:0,l:0}).l<.28,a=oscuro?'#e90001':'#17181a',b=oscuro?'#f4f4f4':'#e90001',d=oscuro?'#f3da0b':'#f3da0b';
  x.clearRect(0,0,512,512);
  if(clase==='clasico'){for(var i=0;i<6;i++){x.fillStyle=i%2?b:a;x.fillRect(0,40+i*26,512,12)}}
  else{x.save();x.translate(256,256);x.rotate(-.5);x.translate(-420,-420);x.fillStyle=a;x.fillRect(0,300,840,150);x.fillStyle=b;x.fillRect(0,470,840,60);x.fillStyle=d;x.fillRect(0,550,840,26);x.restore();
    if(clase==='gusto'){x.fillStyle=oscuro?'#f4f4f4':'#17181a';x.font='bold 54px Montserrat,Arial,sans-serif';x.textAlign='center';x.fillText('TU DISEÑO',256,110)}}
  var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function texBanda(col){
  var c=document.createElement('canvas');c.width=1024;c.height=64;var x=c.getContext('2d');
  var oscuro=col.getHSL({h:0,s:0,l:0}).l<.28,a=oscuro?'#e90001':'#17181a',b=oscuro?'#f4f4f4':'#e90001';
  x.fillStyle=a;x.fillRect(0,0,1024,22);x.fillStyle=b;x.fillRect(0,22,1024,22);x.fillStyle='#f3da0b';x.fillRect(0,44,1024,20);
  var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function luzGlow(){
  var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function iniciar3D(){
  try{R=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){R=null;return false}
  if(!R||!R.getContext()){R=null;return false}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  escena=new T.Scene();cam=new T.PerspectiveCamera(27,1,.1,60);
  // entorno de estudio: cajas de luz suaves
  var es=new T.Scene();es.background=new T.Color(0x24262b);
  function caja(w,h,x,y,z,i){var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
  caja(7,3,0,6,3,6);caja(3,6,-6,2,2,5);caja(3,6,6,2,1,3.2);caja(9,2.5,0,2,-6,4.5);caja(12,12,0,-4,0,.7);
  var pm=new T.PMREMGenerator(R);escena.environment=pm.fromScene(es,.03).texture;pm.dispose();
  sol=new T.DirectionalLight(0xffffff,1.6);sol.position.set(2.4,4.2,3.2);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);
  var sc=sol.shadow.camera;sc.left=-2.4;sc.right=2.4;sc.top=3;sc.bottom=-1.2;sc.near=1;sc.far=12;sol.shadow.radius=7;sol.shadow.bias=-.0005;escena.add(sol);
  suelo=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.34}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;escena.add(suelo);
  pared=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.3}));pared.position.set(0,2,-.004);pared.receiveShadow=true;pared.visible=false;escena.add(pared);
  dueno=new T.Group();escena.add(dueno);
  mats.cuerpo=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.4,metalness:0,clearcoat:.4,clearcoatRoughness:.3});
  mats.negro=new T.MeshStandardMaterial({color:0x0d0d0f,roughness:.5,metalness:.15});
  mats.cromo=new T.MeshStandardMaterial({color:0xdfe2e6,metalness:1,roughness:.16});
  mats.rejilla=new T.MeshStandardMaterial({color:0x17171a,roughness:.85,metalness:.2});
  mats.pant=crearPantalla();mats.pantalla=new T.MeshBasicMaterial({map:mats.pant.tex,toneMapped:false});
  mats.rotulo=new T.MeshBasicMaterial({map:crearRotulo(),toneMapped:false});
  glowTex=luzGlow();
  colorBase=mats.cuerpo.color;
  ajustar();
  if('ResizeObserver' in window)new ResizeObserver(ajustar).observe(escenario);else addEventListener('resize',ajustar);
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)bucle()},{threshold:.01}).observe(escenario);else{vis=true}
  canvas.addEventListener('pointerdown',function(e){arrastre=true;ultimo=e.clientX;pausaGiro=performance.now()+4000;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
  canvas.addEventListener('pointermove',function(e){if(!arrastre)return;var dx=e.clientX-ultimo;ultimo=e.clientX;yaw+=dx*.009;if(partes.tipo==='eva')yaw=Math.max(-1.15,Math.min(1.15,yaw));objYaw=yaw;sucio=true;pausaGiro=performance.now()+4000;if(quieto())bucle()});
  var fin=function(){arrastre=false};canvas.addEventListener('pointerup',fin);canvas.addEventListener('pointercancel',fin);
  canvas.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){yaw-=.12;objYaw=yaw;sucio=true;bucle()}if(e.key==='ArrowRight'){yaw+=.12;objYaw=yaw;sucio=true;bucle()}});
  return true;
}
var glowTex;
function ajustar(){
  if(!R)return;var w=escenario.clientWidth,h=escenario.clientHeight;if(!w||!h)return;
  R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();sucio=true;bucle();
}
/* geometría: perfil lateral extruido a lo ancho, con bordes redondeados */
function cuerpoPerfil(pts,ancho,bisel){
  var s=new T.Shape();pts.forEach(function(p,i){if(i)s.lineTo(p[0],p[1]);else s.moveTo(p[0],p[1])});s.closePath();
  var g=new T.ExtrudeGeometry(s,{depth:ancho,bevelEnabled:true,bevelThickness:bisel,bevelSize:bisel,bevelSegments:5,curveSegments:1});
  g.translate(0,0,-ancho/2);g.rotateY(-Math.PI/2);
  return {g:g,shape:s};
}
function lamina(s,mat,lado,hw){ // vinilo sobre la cara lateral
  var g=new T.ShapeGeometry(s),p=g.attributes.position,uv=g.attributes.uv,mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
  for(var i=0;i<p.count;i++){mnx=Math.min(mnx,p.getX(i));mxx=Math.max(mxx,p.getX(i));mny=Math.min(mny,p.getY(i));mxy=Math.max(mxy,p.getY(i))}
  for(i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-mnx)/(mxx-mnx),(p.getY(i)-mny)/(mxy-mny));
  g.rotateY(-Math.PI/2);if(lado>0)g.applyMatrix4(new T.Matrix4().makeScale(-1,1,1));
  var m=new T.Mesh(g,mat);m.position.x=lado*hw;return m;
}
function plano(w,h,mat,x,y,z,rx,ry){var m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(ry)m.rotation.y=ry;return m}
var JOY={generico:{f:'bola',c:[0xe90001,0x2271b3]},espanol:{f:'bate',c:[0x101012,0xe90001]},americano:{f:'bate',c:[0x101012,0x101012]},mexicano:{f:'bate',c:[0xf3da0b,0x2271b3]},euro:{f:'bate',c:[0xe90001,0x2271b3]},euro_bate:{f:'bate',c:[0xe90001,0x2271b3]},euro_bola:{f:'bola',c:[0xe90001,0x2271b3]}};
function joystick(tipo,x,z,lado){
  var d=JOY[tipo]||JOY.generico,g=new T.Group();
  g.add(new T.Mesh(new T.CylinderGeometry(.05,.055,.012,28),mats.negro));
  var asta=new T.Mesh(new T.CylinderGeometry(.008,.008,.08,12),mats.cromo);asta.position.y=.046;g.add(asta);
  var cm=new T.MeshStandardMaterial({color:d.c[lado],roughness:.22,metalness:.1}),top;
  if(d.f==='bate'){top=new T.Mesh(new T.CapsuleGeometry(.0135,.06,6,16),cm);top.position.y=.115}
  else{top=new T.Mesh(new T.SphereGeometry(.03,24,18),cm);top.position.y=.105}
  top.castShadow=true;g.add(top);g.position.set(x,.006,z);return g;
}
var PAL=[0xe90001,0xf3da0b,0x4d963e,0x2271b3,0xf4f4f4,0x101012];
function boton(tipo,i,x,z,leds){
  var g=new T.Group(),cm,alto=.016,ra=.024;
  g.add(new T.Mesh(new T.CylinderGeometry(.03,.03,.007,24),mats.negro));
  if(tipo==='metalizado')cm=new T.MeshStandardMaterial({color:[0xd7a84a,0xc9ced6,0xd0354a,0x4aa0d8][i%4],metalness:1,roughness:.14});
  else if(tipo==='traslucido')cm=new T.MeshPhysicalMaterial({color:PAL[i%PAL.length],roughness:.08,transparent:true,opacity:.72,emissive:PAL[i%PAL.length],emissiveIntensity:.25});
  else if(tipo==='led'){cm=new T.MeshStandardMaterial({color:0x222222,emissive:0x00e5ff,emissiveIntensity:1.6,roughness:.3});leds.push(cm)}
  else if(tipo==='americano'||tipo==='americano_premium'){cm=new T.MeshStandardMaterial({color:PAL[i%PAL.length],roughness:.2,metalness:.05});alto=.022;ra=.021}
  else cm=new T.MeshStandardMaterial({color:PAL[(i+1)%PAL.length],roughness:.2,metalness:.05});
  var c=new T.Mesh(new T.CylinderGeometry(ra,ra+.002,alto,24),cm);c.position.y=.004+alto/2;c.castShadow=true;g.add(c);
  if(tipo==='americano_premium'){var r=new T.Mesh(new T.TorusGeometry(.028,.003,8,24),mats.cromo);r.rotation.x=Math.PI/2;r.position.y=.007;g.add(r)}
  g.position.set(x,.004,z);return g;
}
function controles(grupo,ancho,cols,est,leds,cabina){
  var bt=est.bot,n=0,xj=ancho*(cabina?.40:.41),paso=.066,k=cabina&&ancho<.8?ancho/.84:1;
  var cont=new T.Group();cont.scale.setScalar(k);grupo.add(cont);xj/=k;
  [-1,1].forEach(function(s,idx){
    cont.add(joystick(est.joy,s*xj,0,idx));
    for(var r=0;r<2;r++)for(var c=0;c<cols;c++){cont.add(boton(bt,n++,s*(xj-.15-c*paso),(r?.034:-.034)+.012,leds))}
  });
  if(!cabina){[-1,1].forEach(function(s){var sm=new T.Mesh(new T.CylinderGeometry(.016,.016,.01,16),mats.negro);sm.position.set(s*.11,.008,-.12);cont.add(sm)})}
}
function limpiar(o){while(o.children.length){var c=o.children[0];o.remove(c);c.traverse&&c.traverse(function(q){if(q.geometry)q.geometry.dispose()})}}
var ESPEC={
  panel:{W:1.5,bisel:.02,perfil:[[0,0],[.5,0],[.5,.05],[0,.105]],cols:4,cab:false,deck:{z:.25,y:.0775,a:Math.atan(.055/.5)},cz:-.25,cam:{dist:4.6,yc:.06},pitch:.62,suelo:true},
  eva:{W:.61,bisel:.016,perfil:[[0,.62],[.27,.62],[.27,.93],[.43,.97],[.43,1.02],[.24,1.09],[.14,1.09],[.12,1.58],[.14,1.6],[.14,1.84],[0,1.84]],cols:3,cab:true,deck:{z:.335,y:1.055,a:Math.atan(.07/.19)},pant:[[.14,1.09],[.12,1.58]],head:{y:1.71,z:.14,h:.14},cz:-.2,cam:{dist:5.1,yc:1.2},pared:true},
  neo:{W:.84,bisel:.022,perfil:[[0,0],[.7,0],[.7,.74],[.86,.78],[.86,.86],[.6,.95],[.52,.95],[.46,1.5],[.54,1.54],[.54,1.92],[.04,1.92],[0,1.88]],cols:3,cab:true,deck:{z:.73,y:.905,a:Math.atan(.09/.26)},pant:[[.52,.95],[.46,1.5]],head:{y:1.73,z:.54,h:.34},cz:-.43,cam:{dist:6.5,yc:.95},suelo:true}
};
function construir(m,est){
  limpiar(dueno);partes={leds:[],vinilos:[],glow:[]};
  var tipo=m.id==='panel-hdmi'?'panel':(m.id==='eva-arcade'?'eva':'neo'),E=ESPEC[tipo],W=E.W,g=new T.Group();
  var c=cuerpoPerfil(E.perfil,W,E.bisel),b=new T.Mesh(c.g,mats.cuerpo);b.castShadow=b.receiveShadow=true;g.add(b);
  var dk=new T.Group();dk.position.set(0,E.deck.y,E.deck.z);dk.rotation.x=E.deck.a;g.add(dk);controles(dk,W,E.cols,est,partes.leds,E.cab);
  if(E.pant){
    var p0=E.pant[0],p1=E.pant[1],ang=Math.atan2(p0[0]-p1[0],p1[1]-p0[1]),L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),mz=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2;
    var OFF=E.bisel+.006; // el bisel del mueble adelanta la cara unos milímetros: lo que va encima se separa más
    var marco=plano(W-(tipo==='eva'?.07:.12),L-.04,mats.negro,0,my,mz+OFF);marco.rotation.x=-ang;g.add(marco);
    var pant=plano(W-(tipo==='eva'?.14:.2),L-.14,mats.pantalla,0,my,mz+OFF+.004);pant.rotation.x=-ang;g.add(pant);
    var H=E.head;g.add(plano(W-(tipo==='eva'?.3:.34),H.h,mats.rotulo,0,H.y,H.z+OFF));
    var rr=tipo==='neo'?.055:.036;
    [-1,1].forEach(function(s){var sp=new T.Mesh(new T.CircleGeometry(rr,28),mats.rejilla);sp.position.set(s*(W/2-(tipo==='eva'?.075:.1)),H.y,H.z+OFF);g.add(sp);var ar=new T.Mesh(new T.TorusGeometry(rr,.004,8,28),mats.cromo);ar.position.copy(sp.position);ar.position.z+=.002;g.add(ar)});
  }
  g.position.z=E.cz;partes.shape=c.shape;partes.hw=W/2+E.bisel;partes.W=W;
  partes.vin=new T.MeshStandardMaterial({transparent:true,roughness:.35,metalness:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  [-1,1].forEach(function(s){var v=lamina(partes.shape,partes.vin,s,partes.hw+.0008);v.visible=false;g.add(v);partes.vinilos.push(v)});
  partes.frente=null;
  if(tipo==='panel'){partes.vinF=new T.MeshStandardMaterial({transparent:true,roughness:.35,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    var fr=plano(W-.1,.042,partes.vinF,0,.026,.5+E.bisel+.0015);fr.visible=false;g.add(fr);partes.frente=fr}
  partes.glowMat=new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0x00e5ff,opacity:0});
  var gw=plano(tipo==='panel'?3.4:2.8,tipo==='panel'?1.8:2.8,partes.glowMat,0,.02,-E.cz,-Math.PI/2);g.add(gw);
  var gb=plano(tipo==='panel'?2.6:2.3,tipo==='panel'?1.3:2.6,partes.glowMat,0,E.cam.yc,-E.cz-.03);g.add(gb);
  partes.glow=[gw,gb];partes.tipo=tipo;
  dueno.add(g);pieza=g;pitchObj=E.pitch||.14;if(quieto())pitch=pitchObj;cam.userData={dist:E.cam.dist,yc:E.cam.yc,tipo:tipo};
  suelo.visible=!!E.suelo;pared.visible=!!E.pared;pared.position.z=E.cz-.004;
}
function estado3D(){
  var m=modelo(),e={joy:'bola',bot:'japones',vin:'sin',led:false,col:'#ffffff',ral:false};
  m.grupos.forEach(function(g){var o=elegidas(m,g);
    if(g.id==='color'&&o[0]){e.col=o[0].hex||'#7b8490';e.ral=!!o[0].ral}
    if(g.id==='joystick'&&o[0])e.joy=o[0].k;
    if(g.id==='botones'&&o[0])e.bot=o[0].k;
    if(g.id==='vinilo'&&o[0])e.vin=o[0].k;
    if(g.id==='extras')e.led=o.some(function(q){return q.k==='led_trasero'});
  });
  var bt=e.bot;e.bot=/^led/.test(bt)?'led':bt;e.botTodos=bt;
  return e;
}
var firma='';
function aplicar3D(){
  if(!ok3D())return;
  var m=modelo(),e=estado3D(),f=m.id+'|'+e.joy+'|'+e.bot;
  if(f!==firma||!pieza){firma=f;construir(m,e);if(entrada){pieza.scale.setScalar(.9);}}
  // color del mueble
  var hex=e.col.toLowerCase()==='#000000'?'#16171a':e.col;tgtColor.set(hex);
  if(quieto()||!firmaColor){mats.cuerpo.color.copy(tgtColor)}firmaColor=1;
  // vinilo
  var k=e.vin;partes.vinilos.forEach(function(v){v.visible=k!=='sin';if(k!=='sin'){if(partes.vin.map)partes.vin.map.dispose();partes.vin.map=texVinilo(k,tgtColor);partes.vin.needsUpdate=true}});
  if(partes.frente){partes.frente.visible=k!=='sin';if(k!=='sin'){if(partes.vinF.map)partes.vinF.map.dispose();partes.vinF.map=texBanda(tgtColor);partes.vinF.needsUpdate=true}}
  // led trasero
  partes.led=e.led;if(!e.led)partes.glowMat.opacity=0;
  sucio=true;bucle();
}
var firmaColor=0;
var reloj=0;
function dibujar(t){
  // cámara
  var d=cam.userData,asp=cam.aspect,dist=d.dist*(asp<1?1+(1-asp)*.55:1);
  pitch+=(pitchObj-pitch)*(quieto()?1:.09);
  cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,d.yc+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(0,d.yc,0);
  if(entrada&&pieza){var k=Math.min(1,pieza.scale.x+.06);pieza.scale.setScalar(k);if(k>=1)entrada=0}
  // color en transición
  if(!mats.cuerpo.color.equals(tgtColor)){mats.cuerpo.color.lerp(tgtColor,quieto()?1:.14);if(Math.abs(mats.cuerpo.color.r-tgtColor.r)+Math.abs(mats.cuerpo.color.g-tgtColor.g)+Math.abs(mats.cuerpo.color.b-tgtColor.b)<.004)mats.cuerpo.color.copy(tgtColor)}
  // luces LED
  if(partes.leds&&partes.leds.length){var hc=new T.Color().setHSL((t*.12)%1,.9,.55);partes.leds.forEach(function(m,i){m.emissive.setHSL((t*.12+i*.04)%1,.95,.5)})}
  if(partes.led){hue=(t*.1)%1;partes.glowMat.color.setHSL(hue,.95,.55);partes.glowMat.opacity=.85}
  mats.pant.dibuja(t);
  R.render(escena,cam);
}
function bucle(){
  if(!ok3D()||!vis&&!sucio)return;
  if(raf)return;
  raf=requestAnimationFrame(function paso(n){
    raf=0;if(!vis&&!sucio)return;
    var t=n/1000,anim=!quieto();
    if(anim&&!arrastre&&n>pausaGiro){objYaw=yaw0+Math.sin(t*.45)*.55;yaw+=(objYaw-yaw)*.04}
    dibujar(t);
    var colorEnCurso=!mats.cuerpo.color.equals(tgtColor)||entrada;
    sucio=colorEnCurso&&true;
    if(anim&&vis){raf=requestAnimationFrame(paso)}else if(sucio){raf=requestAnimationFrame(paso)}
  });
}
/* ---------- arranque ---------- */
var con3D=T?iniciar3D():false;
if(con3D&&window.MutationObserver)new MutationObserver(function(){sucio=true;bucle()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
if(!con3D){root.classList.add('sin-3d');if(elFoto)elFoto.hidden=false;if(elFotoBtn)elFotoBtn.remove()}
else{root.classList.add('con-3d')}
refrescar(false);
if(con3D){vis=true;sucio=true;bucle()}
// el hash puede traer el modelo: #monta=eva-arcade
function porHash(){var h=location.hash.match(/monta=([a-z0-9-]+)/);if(h){var i=CFG.modelos.findIndex(function(m){return m.id===h[1]});if(i>=0&&i!==mi){mi=i;gi=0;entrada=1;refrescar(false)}}}
porHash();addEventListener('hashchange',porHash);
if(/monta=/.test(location.hash))setTimeout(function(){root.scrollIntoView()},60);
})();
