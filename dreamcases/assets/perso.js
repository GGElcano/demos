/* Personalizador de fundas (17-dic-2026): eliges el móvil, subes tu foto (no sale del navegador), la colocas y la añades a la bolsa. */
(function(){
  'use strict';
  var svg=document.querySelector('[data-perso-svg]'); if(!svg) return;
  var sel=document.querySelector('[data-perso-modelo]'),fot=document.querySelector('[data-perso-foto]'),zoom=document.querySelector('[data-perso-zoom]'),pre=document.querySelector('[data-perso-precio]');
  var NS='http://www.w3.org/2000/svg',img=null,ox=0,oy=0,iw=0,ih=0;
  // alto de la funda (ancho 200) y módulo de cámara de cada forma
  var F={
    'ip-doble':{h:410,mod:[14,14,70,70,20],len:[[32,32,13],[32,66,13]],fl:[66,32,5]},
    'ip-triple':{h:410,mod:[14,14,78,78,22],len:[[34,34,13],[34,72,13],[70,53,13]],fl:[72,30,5]},
    'ip-x':{h:410,mod:[16,16,34,74,17],len:[[33,33,11],[33,73,11]],fl:[33,53,4]},
    'ip-uno':{h:400,mod:[16,16,40,40,14],len:[[36,36,12]],fl:[60,30,4]},
    'ip-7':{h:390,mod:[18,18,30,30,15],len:[[33,33,10]],fl:[58,28,4]},
    'ip-plus':{h:395,mod:[16,16,70,32,16],len:[[32,32,11],[64,32,11]],fl:[92,32,4]},
    'sam-rect':{h:420,mod:[14,14,48,98,14],len:[[38,36,12],[38,64,12],[38,92,12]],fl:[38,118,4]},
    'sam-s21':{h:418,mod:[4,14,58,100,18],len:[[33,40,12],[33,68,12],[33,96,12]],fl:[66,22,4]},
    'xiaomi':{h:420,mod:[14,14,60,90,16],len:[[34,36,12],[34,64,12],[34,92,10],[60,36,6]],fl:[60,62,4]},
    'lg':{h:410,mod:[62,16,76,32,16],len:[[80,32,10],[100,32,10],[120,32,10]],fl:[150,32,4]},
    'realme':{h:415,mod:[14,14,64,64,16],len:[[32,32,11],[60,32,11],[32,60,8]],fl:[60,60,4]}
  };
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
  function opc(){return sel.options[sel.selectedIndex]}
  function dibuja(){
    var o=opc(),f=F[o.dataset.forma]||F['ip-doble'],H=f.h;
    svg.setAttribute('viewBox','0 0 200 '+H);svg.innerHTML='';
    var defs=el('defs',{}),cp=el('clipPath',{id:'pz-clip'});cp.appendChild(el('rect',{x:8,y:8,width:184,height:H-16,rx:30}));defs.appendChild(cp);
    var gr=el('linearGradient',{id:'pz-brillo',x1:0,y1:0,x2:1,y2:1});gr.appendChild(el('stop',{offset:'0','stop-color':'#fff','stop-opacity':'.38'}));gr.appendChild(el('stop',{offset:'.45','stop-color':'#fff','stop-opacity':'0'}));defs.appendChild(gr);svg.appendChild(defs);
    svg.appendChild(el('rect',{x:2,y:2,width:196,height:H-4,rx:36,fill:'#f4f4f5',stroke:'#cfd0d4','stroke-width':2}));
    var g=el('g',{'clip-path':'url(#pz-clip)'});
    if(img){var z=zoom.value/100,w=184*z,h=w*ih/iw;if(h<(H-16)*z){h=(H-16)*z;w=h*iw/ih}
      g.appendChild(el('image',{href:img,x:100-w/2+ox,y:H/2-h/2+oy,width:w,height:h,preserveAspectRatio:'none'}));}
    else{var l=el('linearGradient',{id:'pz-vacio',x1:0,y1:0,x2:0,y2:1});l.appendChild(el('stop',{offset:'0','stop-color':'#e9e9ec'}));l.appendChild(el('stop',{offset:'1','stop-color':'#d6d7db'}));defs.appendChild(l);
      g.appendChild(el('rect',{x:0,y:0,width:200,height:H,fill:'url(#pz-vacio)'}));
      var t=el('text',{x:100,y:H/2+70,'text-anchor':'middle','font-size':13,fill:'#6b6e74','font-family':'system-ui,sans-serif'});t.textContent='Tu foto aquí';g.appendChild(t);}
    svg.appendChild(g);
    svg.appendChild(el('rect',{x:8,y:8,width:184,height:H-16,rx:30,fill:'url(#pz-brillo)','pointer-events':'none'}));
    var m=f.mod;svg.appendChild(el('rect',{x:m[0]-3,y:m[1]-3,width:m[2]+6,height:m[3]+6,rx:m[4]+3,fill:'#f4f4f5',stroke:'#cfd0d4','stroke-width':1.5}));
    svg.appendChild(el('rect',{x:m[0],y:m[1],width:m[2],height:m[3],rx:m[4],fill:'#1c1d20'}));
    f.len.forEach(function(c){svg.appendChild(el('circle',{cx:c[0],cy:c[1],r:c[2],fill:'#0b0b0d',stroke:'#3a3c42','stroke-width':2.5}));svg.appendChild(el('circle',{cx:c[0]-c[2]*.3,cy:c[1]-c[2]*.3,r:c[2]*.25,fill:'#5a6a8a',opacity:.6}))});
    svg.appendChild(el('circle',{cx:f.fl[0],cy:f.fl[1],r:f.fl[2],fill:'#e8e0c8'}));
    var p=+o.dataset.precio;pre.textContent=o.dataset.nombre+', '+p.toFixed(2).replace('.',',').replace(',00','')+' €';
  }
  fot.addEventListener('change',function(){var f=fot.files&&fot.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){iw=i.width;ih=i.height;img=r.result;ox=oy=0;dibuja()};i.src=r.result};r.readAsDataURL(f)});
  zoom.addEventListener('input',dibuja);sel.addEventListener('change',function(){ox=oy=0;dibuja()});
  var arr=null;
  svg.addEventListener('pointerdown',function(e){if(!img)return;arr={x:e.clientX,y:e.clientY,ox:ox,oy:oy};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing'});
  svg.addEventListener('pointermove',function(e){if(!arr)return;var k=200/svg.getBoundingClientRect().width;ox=arr.ox+(e.clientX-arr.x)*k;oy=arr.oy+(e.clientY-arr.y)*k;dibuja()});
  svg.addEventListener('pointerup',function(){arr=null;svg.style.cursor='grab'});
  document.querySelector('[data-perso-anadir]').addEventListener('click',function(){
    var o=opc(),mini='';
    if(img){try{var c=document.createElement('canvas'),i=new Image();c.width=72;c.height=96;i.src=img;var x=c.getContext('2d');var s=Math.max(72/iw,96/ih);x.drawImage(i,(72-iw*s)/2,(96-ih*s)/2,iw*s,ih*s);mini=c.toDataURL('image/jpeg',.7)}catch(_){}}
    window.GGanadir({s:'funda-'+o.value+(img?'-foto':''),n:'Funda personalizada para '+o.dataset.nombre+(img?', con tu foto':''),p:o.dataset.precio,img:mini||sel.getAttribute('data-img')||''});
  });
  dibuja();
})();
