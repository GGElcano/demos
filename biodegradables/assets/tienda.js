(function(){
  'use strict';
  var CLAVE='bolsa-'+(document.body.getAttribute('data-id')||'demo');
  var leer=function(){try{return JSON.parse(localStorage.getItem(CLAVE))||[]}catch(e){return []}};
  var guardar=function(b){try{localStorage.setItem(CLAVE,JSON.stringify(b))}catch(e){}pintar()};
  var euro=function(n){var p=n.toFixed(2).split('.'),e=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return e+(p[1]!=='00'?','+p[1]:'')+' €'};
  var pref=document.body.getAttribute('data-pref')||'';
  function pintar(){
    var b=leer(),n=b.reduce(function(a,x){return a+x.c},0),t=b.reduce(function(a,x){return a+x.c*x.p},0);
    document.querySelectorAll('[data-n-bolsa]').forEach(function(e){e.textContent=n});
    var l=document.querySelector('[data-bolsa-lista]'); if(!l){return}
    l.innerHTML=b.length?b.map(function(x,i){return '<div class="bolsa-item"><img src="'+(x.img.indexOf('data:')===0?x.img:pref+x.img)+'" alt=""><div>'+x.n+'<br><span style="color:#5d6063">'+x.c+' × '+euro(x.p)+'</span></div><button type="button" data-quitar="'+i+'" aria-label="Quitar '+x.n+'">Quitar</button></div>'}).join(''):'<p style="color:#5d6063">Tu bolsa está vacía.</p>';
    document.querySelector('[data-bolsa-total]').textContent=euro(t);
    meta(t,l);
  }
  var OBJ=null;try{var oj=document.querySelector('[data-objetivos]');if(oj)OBJ=JSON.parse(oj.textContent)}catch(_){}
  function regalo(t){
    var k=CLAVE+'-regalo',i=null;
    if(t<OBJ.regalo||!OBJ.regalos.length){return null}
    try{i=localStorage.getItem(k)}catch(_){}
    if(i===null||!OBJ.regalos[+i]){i=Math.floor(Math.random()*OBJ.regalos.length);try{localStorage.setItem(k,i)}catch(_){}}
    return OBJ.regalos[+i];
  }
  function metaHtml(t){
    var E1=OBJ.envio,E2=OBJ.regalo,tx;
    if(t<E1)tx='Te faltan <b>'+euro(E1-t)+'</b> para el envío gratis';
    else if(t<E2)tx='<b>Envío gratis conseguido.</b> Te faltan <b>'+euro(E2-t)+'</b> para un regalo sorpresa';
    else tx='<b>Envío gratis y regalo sorpresa conseguidos.</b> Te llevas un regalo al azar';
    return '<p class="meta-txt">'+tx+'</p><div class="meta-barra"><i style="width:'+Math.min(100,t/E2*100)+'%"></i><span class="hito'+(t>=E1?' ok':'')+'" style="left:'+(E1/E2*100)+'%"></span><span class="hito'+(t>=E2?' ok':'')+'" style="left:100%"></span><span class="hito-et fin" style="left:'+(E1/E2*100)+'%">Envío gratis '+euro(E1)+'</span><span class="hito-et fin" style="left:100%">Regalo '+euro(E2)+'</span></div>';
  }
  function meta(t,lista){
    if(!OBJ)return;
    document.querySelectorAll('[data-meta-viva]').forEach(function(v){v.innerHTML=metaHtml(t)});
    var m=document.querySelector('[data-bolsa-meta]');if(!m)return;
    if(!t){m.hidden=true;try{localStorage.removeItem(CLAVE+'-regalo')}catch(_){}return}
    m.hidden=false;var g=regalo(t);
    m.innerHTML=metaHtml(t);
    if(g&&lista)lista.insertAdjacentHTML('beforeend','<div class="bolsa-item regalo"><img src="'+pref+g.img+'" alt=""><div>Regalo sorpresa<br><span style="color:#5d6063">'+g.n+'</span></div><b>Gratis</b></div>');
  }
  function aviso(txt){var a=document.querySelector('.aviso');if(!a)return;a.textContent=txt;a.classList.add('ver');clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.classList.remove('ver')},2200)}
  function anadir(it){var c=Math.max(1,Math.min(99,parseInt(it.c,10)||1)),b=leer(),ya=b.find(function(y){return y.s===it.s});if(ya)ya.c+=c;else b.push({s:it.s,n:it.n,p:+it.p,img:it.img,c:c});guardar(b);aviso(c>1?'Añadidas '+c+' unidades a tu bolsa':'Añadido a tu bolsa')}
  window.GGanadir=anadir;
  var bolsa=document.querySelector('.bolsa');
  // filtro: en la portada se ven como mucho data-max piezas
  var rej=document.querySelector('.rejilla'),max=rej?+(rej.getAttribute('data-max')||0):0,mas=document.querySelector('[data-ver-todo]');
  function filtrar(f){
    var n=0,tot=0;
    document.querySelectorAll('.pieza').forEach(function(p){var ok=!f||(' '+p.dataset.cats+' ').indexOf(' '+f+' ')>=0;if(ok)tot++;var ver=ok&&(!max||n<max);if(ver)n++;p.hidden=!ver});
    if(mas){mas.href='tienda.html'+(f?'#'+f:'');mas.textContent=mas.getAttribute('data-txt').replace('{n}',tot)}
  }
  // 28-dic: al cambiar de apartado, las piezas se funden en vez de saltar (al cargar la página, no)
  var listo=false;
  function cambia(hacer){
    if(!listo||!rej||!rej.animate||document.documentElement.classList.contains('quieto')){hacer();return}
    if(cambia.a){cambia.a.onfinish=null;cambia.a.cancel()}
    var a=cambia.a=rej.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'});
    a.onfinish=function(){hacer();a.cancel();cambia.a=rej.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'})};
  }
  document.addEventListener('click',function(e){
    var x;
    if((x=e.target.closest('[data-abrir-bolsa]'))){e.preventDefault();if(bolsa){bolsa.classList.add('abierta');pintar()}return}
    if((x=e.target.closest('[data-cerrar-bolsa]'))){bolsa.classList.remove('abierta');return}
    if((x=e.target.closest('[data-quitar]'))){var b=leer();b.splice(+x.dataset.quitar,1);guardar(b);return}
    if((x=e.target.closest('[data-cant-d]'))){var iv=x.parentNode.querySelector('[data-cant-v]');iv.value=Math.max(1,Math.min(99,(parseInt(iv.value,10)||1)+(+x.dataset.cantD)));return}
    if((x=e.target.closest('[data-anadir]'))){e.preventDefault();var cv=x.closest('.ficha-info');var q=cv&&cv.querySelector('[data-cant-v]');anadir({s:x.dataset.s,n:x.dataset.n,p:x.dataset.p,img:x.dataset.img,c:q?q.value:1});return}
    if((x=e.target.closest('[data-quieto]'))){var q=!document.documentElement.classList.contains('quieto');document.documentElement.classList.toggle('quieto',q);try{localStorage.setItem('gg-quieto',q?'1':'')}catch(_){}x.textContent=q?'Activar animaciones':'Reducir animaciones';return}
    if((x=e.target.closest('[data-filtro]'))){
      document.querySelectorAll('[data-filtro]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});
      cambia(function(){filtrar(x.dataset.filtro)});
      if(!max&&history.replaceState)history.replaceState(null,'',x.dataset.filtro?'#'+x.dataset.filtro:location.pathname);
    }
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bolsa)bolsa.classList.remove('abierta')});
  function porHash(){var h=location.hash.slice(1),bt=h&&document.querySelector('[data-filtro="'+h+'"]');if(bt){bt.click();var c=document.getElementById('tienda');if(c)c.scrollIntoView();}}
  addEventListener('hashchange',porHash);
  if(rej){var h0=location.hash.slice(1);if(h0&&document.querySelector('[data-filtro="'+h0+'"]'))porHash();else filtrar('')}
  var bq=document.querySelector('[data-quieto]');if(bq&&document.documentElement.classList.contains('quieto'))bq.textContent='Activar animaciones';
  // El rótulo cabe siempre debajo de la barra y de los textos de arriba, sea cual sea la letra: si no, encoge y baja lo justo (28-dic-2026, en portátiles los pisaba)
  document.querySelectorAll('.portada,.fiesta').forEach(function(sec){
    var m=sec.querySelector('.marca');if(!m||!m.textContent.trim()||m.querySelector('img,svg'))return;
    var ctx=document.createElement('canvas').getContext('2d'),barra=sec.classList.contains('portada')&&document.querySelector('.barra');
    function tinta(){ // dónde empieza y acaba de verdad la letra pintada, que no es la caja del texto
      var c=getComputedStyle(m),r=document.createRange(),t=m.textContent.trim(),y=sec.getBoundingClientRect().top;r.selectNodeContents(m);r=r.getBoundingClientRect();
      if(c.textTransform==='uppercase')t=t.toUpperCase();ctx.font=c.fontStyle+' '+c.fontWeight+' '+c.fontSize+' '+c.fontFamily;
      var k=ctx.measureText(t),pie=r.top-y+k.fontBoundingBoxAscent,alto=k.fontBoundingBoxAscent+k.fontBoundingBoxDescent;
      return r.height>alto*1.5?null:{de:pie-k.actualBoundingBoxAscent,a:pie+Math.max(0,k.actualBoundingBoxDescent),iz:r.left,dr:r.right,f:parseFloat(c.fontSize)};
    }
    function encaja(){
      m.style.fontSize=m.style.translate='';if(innerWidth<=760)return;
      var t=tinta();if(!t)return; // en dos líneas lo coloca su propio CSS
      var y=sec.getBoundingClientRect().top,tope=barra?barra.offsetTop+barra.offsetHeight+10:0;
      sec.querySelectorAll('.e-ai,.e-ad').forEach(function(e){var b=e.getBoundingClientRect();if(b.width&&b.right>t.iz-8&&b.left<t.dr+8)tope=Math.max(tope,b.bottom-y+12)});
      if(t.de>=tope)return;
      m.style.fontSize=t.f*Math.max(.72,Math.min(1,(t.a-tope)/(t.a-t.de)))+'px';t=tinta();if(t)m.style.translate='0 '+(tope-t.de)+'px';
    }
    encaja();if(document.fonts)document.fonts.ready.then(encaja);addEventListener('resize',encaja);
  });
  // el producto de la portada sigue un poco al ratón
  if(matchMedia('(hover:hover)').matches){
    document.querySelectorAll('.portada,.fiesta').forEach(function(sec){
      var fig=sec.querySelector('.figura');if(!fig)return;
      sec.addEventListener('pointermove',function(e){if(document.documentElement.classList.contains('quieto'))return;var r=sec.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;fig.style.setProperty('--ry',(x*10).toFixed(2)+'deg');fig.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')});
      sec.addEventListener('pointerleave',function(){fig.style.setProperty('--ry','0deg');fig.style.setProperty('--rx','0deg')});
    });
  }
  pintar();listo=true;
})();
