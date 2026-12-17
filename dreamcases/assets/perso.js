/* Personalizador de fundas sobre FOTO REAL de un móvil (17-dic-2026, Sergio: «tiene que ser una foto de un teléfono real»).
   La foto del cliente se imprime en la trasera; encima se pone la luz y las sombras de la foto real y, al final,
   las cámaras reales recortadas de la misma foto. La foto del cliente no sale del navegador. */
(function(){
  'use strict';
  var cv=document.querySelector('[data-perso-canvas]'); if(!cv) return;
  var sel=document.querySelector('[data-perso-modelo]'),fot=document.querySelector('[data-perso-foto]'),zoom=document.querySelector('[data-perso-zoom]'),pre=document.querySelector('[data-perso-precio]');
  var CFG=JSON.parse(document.querySelector('[data-perso-cfg]').textContent);
  var base={},user=null,ox=0,oy=0;
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function prepara(clave,cb){
    if(base[clave]) return cb(base[clave]);
    var f=CFG.fotos[clave],im=new Image();
    im.onload=function(){
      var W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.drawImage(im,0,0);
      var d=x.getImageData(0,0,W,H),p=d.data,i0=f.interior,ys=[];
      // brillo medio de la trasera para normalizar la luz
      for(var k=0;k<3000;k++){var X=Math.floor(W*(i0[0]+.1+Math.random()*(i0[2]-.2))),Y=Math.floor(H*(f.modulo[1]+f.modulo[3]+.05+Math.random()*.6));var j=(Y*W+X)*4;ys.push((p[j]+p[j+1]+p[j+2])/3)}
      ys.sort(function(a,b){return a-b});var med=ys[ys.length>>1]||128;
      var sh=x.createImageData(W,H),hi=x.createImageData(W,H),s=sh.data,h=hi.data;
      for(var j=0;j<p.length;j+=4){var l=(p[j]+p[j+1]+p[j+2])/3,v=Math.min(255,l/med*235);s[j]=s[j+1]=s[j+2]=v;s[j+3]=p[j+3];var e=Math.max(0,l-med)*2.2;h[j]=h[j+1]=h[j+2]=e;h[j+3]=p[j+3]}
      var cs=document.createElement('canvas');cs.width=W;cs.height=H;cs.getContext('2d').putImageData(sh,0,0);
      var ch=document.createElement('canvas');ch.width=W;ch.height=H;ch.getContext('2d').putImageData(hi,0,0);
      base[clave]={im:im,W:W,H:H,sombra:cs,brillo:ch,f:f};cb(base[clave]);
    };
    im.src=f.img;
  }
  function dibuja(){
    var o=sel.options[sel.selectedIndex];
    prepara(o.dataset.foto||'ip',function(b){
      var W=b.W,H=b.H,f=b.f,c=cv.getContext('2d');cv.width=W;cv.height=H;
      c.clearRect(0,0,W,H);c.drawImage(b.im,0,0);
      var i=f.interior,X=W*i[0],Y=H*i[1],w=W*i[2],h=H*i[3],r=W*i[4];
      c.save();rr(c,X,Y,w,h,r);c.clip();
      if(user){var z=zoom.value/100,s=Math.max(w/user.width,h/user.height)*z,dw=user.width*s,dh=user.height*s;
        c.drawImage(user,X+(w-dw)/2+ox*W,Y+(h-dh)/2+oy*H,dw,dh);
        c.globalCompositeOperation='multiply';c.drawImage(b.sombra,0,0);
        c.globalCompositeOperation='screen';c.globalAlpha=.55;c.drawImage(b.brillo,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
      c.restore();
      // las cámaras reales, encima de la foto
      var m=f.modulo,mx=W*m[0],my=H*m[1],mw=W*m[2],mh=H*m[3],mr=W*m[4];
      c.save();rr(c,mx,my,mw,mh,mr);c.clip();c.drawImage(b.im,0,0);c.restore();
      var p=+o.dataset.precio;pre.textContent=o.dataset.nombre+', '+p.toFixed(2).replace('.',',').replace(',00','')+' €';
    });
  }
  fot.addEventListener('change',function(){var f=fot.files&&fot.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){user=i;ox=oy=0;dibuja()};i.src=r.result};r.readAsDataURL(f)});
  zoom.addEventListener('input',dibuja);sel.addEventListener('change',function(){ox=oy=0;dibuja()});
  var arr=null;
  cv.addEventListener('pointerdown',function(e){if(!user)return;arr={x:e.clientX,y:e.clientY,ox:ox,oy:oy};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',function(e){if(!arr)return;var R=cv.getBoundingClientRect();ox=arr.ox+(e.clientX-arr.x)/R.width;oy=arr.oy+(e.clientY-arr.y)/R.height;dibuja()});
  cv.addEventListener('pointerup',function(){arr=null;cv.style.cursor='grab'});
  document.querySelector('[data-perso-anadir]').addEventListener('click',function(){
    var o=sel.options[sel.selectedIndex],mini='';
    try{var t=document.createElement('canvas');t.width=72;t.height=Math.round(72*cv.height/cv.width);t.getContext('2d').drawImage(cv,0,0,t.width,t.height);mini=t.toDataURL('image/jpeg',.75)}catch(_){}
    window.GGanadir({s:'funda-'+o.value+(user?'-foto':''),n:'Funda personalizada para '+o.dataset.nombre+(user?', con tu foto':''),p:o.dataset.precio,img:mini||sel.getAttribute('data-img')||''});
  });
  dibuja();
})();
