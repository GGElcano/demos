/* Paso suave entre hojas. Sergio, 28-dic-2026: «las transiciones entre hojas tiene que ser más smooth, eso siempre».
   Va en la cabecera, antes de pintar. Se para con html.quieto (botón «Reducir animaciones»), nunca con la preferencia del sistema. */
(function(){
  'use strict';
  var H=document.documentElement,BASE=(document.currentScript.src||'').replace(/paso\.js.*$/,''),K='gg-paso';
  var nativo='onpagereveal' in window&&!!document.startViewTransition,lenis=null,anim=0,puesta=null,cola=[];
  function quieto(){return H.classList.contains('quieto')}
  function limpia(u){u=new URL(u,location.href);return u.origin+u.pathname.replace(/index\.html$/,'')}
  function esFicha(u){return /\/producto\/[^\/]+\.html$/.test(limpia(u))}
  function aLaVista(e){if(!e)return null;var r=e.getBoundingClientRect();return r.width>0&&r.bottom>60&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?e:null}
  function tarjeta(u){ // la foto de la tarjeta que lleva a esa ficha, si se está viendo
    var t=limpia(u),l=document.querySelectorAll('.pieza:not([hidden]) a[href]');
    for(var i=0;i<l.length;i++)if(limpia(l[i].href)===t){var f=aLaVista(l[i].querySelector('.pieza-fotos img'));if(f)return f}
    return null}
  function entera(){ // ¿las tarjetas enseñan la foto entera (contain) o recortada (cover)? El viaje se hace igual, para que no se vean dos productos a la vez
    var d=document.createElement('div'),r;d.className='pieza';d.style.display='none';d.innerHTML='<img alt="">';document.body.appendChild(d);
    r=getComputedStyle(d.firstChild).objectFit==='contain';d.remove();return r}
  function principal(){return aLaVista(document.querySelector('.ficha-fotos img'))}
  function nombra(e,vt){if(puesta)puesta.style.viewTransitionName='';puesta=e;if(!e)return;e.style.viewTransitionName='foto';
    var fin=function(){e.style.viewTransitionName='';if(puesta===e)puesta=null};vt.finished.then(fin,fin)}

  function salta(vt){vt.ready.catch(function(){});vt.skipTransition()}

  // Lo que cuesta arrancar (la escena 3D) espera a que acabe el paso, para no frenarlo
  function suelta(){var c=cola;cola=null;if(c)c.forEach(function(f){f()})}
  window.trasPaso=function(f){if(cola)cola.push(f);else f()};
  addEventListener('load',function(){setTimeout(suelta,1500)});

  // 1. De una hoja a otra: fundido, y la foto de la tarjeta crece hasta ser la foto de la ficha (y al volver, al revés)
  if(nativo){
    addEventListener('pageswap',function(e){var vt=e.viewTransition;if(!vt)return;if(quieto()){salta(vt);return}
      var a=e.activation&&e.activation.entry&&e.activation.entry.url;if(!a)return;
      nombra((esFicha(a)&&tarjeta(a))||(esFicha(location.href)?principal():null),vt)});
    addEventListener('pagereveal',function(e){var vt=e.viewTransition;if(!vt){suelta();return}if(quieto()){salta(vt);suelta();return}vt.finished.then(suelta,suelta);
      var n=window.navigation&&navigation.activation,de=n&&n.from&&n.from.url;H.classList.add('con-paso');H.classList.toggle('paso-entera',entera());
      nombra(esFicha(location.href)?principal():(de&&esFicha(de)?tarjeta(de):null),vt)});
  }else{ // navegadores que no lo traen: fundido corto de salida y de entrada, sin destello blanco
    try{if(sessionStorage.getItem(K)){sessionStorage.removeItem(K);if(!quieto())H.classList.add('entra','con-paso')}}catch(_){}
    if(H.classList.contains('entra'))setTimeout(suelta,520);else suelta();
    addEventListener('pageshow',function(e){if(e.persisted)H.classList.remove('sale')});
  }

  // 2. Bajar suave hasta un sitio de la misma hoja, en vez de recargarla
  function suave(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
  function alto(e){var y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y}
  function bajar(y){
    y=Math.max(0,Math.min(y,H.scrollHeight-innerHeight));cancelAnimationFrame(anim);
    if(quieto()){scrollTo({top:y,behavior:'instant'});return}
    if(lenis){lenis.scrollTo(y,{duration:1.15,easing:suave});return}
    var y0=scrollY,d=y-y0,t0=0,ms=Math.min(1150,450+Math.abs(d)*.22);
    anim=requestAnimationFrame(function paso(t){t0=t0||t;var k=Math.min(1,(t-t0)/ms);scrollTo({top:y0+d*suave(k),behavior:'instant'});if(k<1)anim=requestAnimationFrame(paso)});
  }
  ['wheel','touchstart'].forEach(function(n){addEventListener(n,function(){cancelAnimationFrame(anim)},{passive:true})});
  addEventListener('click',function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download')||a.getAttribute('href')==='#')return;
    var u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
    var n=window.navigation&&navigation.canGoBack&&navigation.activation,de=n&&n.from&&n.from.url;
    if(a.classList.contains('volver')&&de&&limpia(de)===limpia(u)){e.preventDefault();history.back();return} // «Volver» deja la tienda por donde ibas
    if(limpia(u)===limpia(location.href)){
      var h=decodeURIComponent(u.hash.slice(1)),el=h?document.getElementById(h):null,f=h&&!el?document.querySelector('[data-filtro="'+CSS.escape(h)+'"]'):null;
      if(h&&!el&&!f)return;
      e.preventDefault();if(f){f.click();el=document.getElementById('tienda')}
      else if(h&&history.pushState)history.pushState(null,'','#'+h);
      bajar(el?alto(el):0);if(el&&!e.detail){el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}
      return;
    }
    if(nativo||quieto()||!/(\.html|\/)$/.test(u.pathname))return;
    e.preventDefault();try{sessionStorage.setItem(K,'1')}catch(_){}H.classList.add('sale');setTimeout(function(){location.href=a.href},220);
  });

  // 3. La hoja siguiente se va pidiendo al acercar el ratón o el dedo. Solo se descarga: si se ejecutara, contaría visitas que no son.
  var pedidas={};
  function pide(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a||navigator.connection&&navigator.connection.saveData)return;
    var u=new URL(a.href,location.href),c=limpia(u);if(u.origin!==location.origin||!/(\.html|\/)$/.test(u.pathname)||c===limpia(location.href)||pedidas[c]||Object.keys(pedidas).length>24)return;
    pedidas[c]=1;var l=document.createElement('link');l.rel='prefetch';l.href=u.href.split('#')[0];document.head.appendChild(l);
  }
  addEventListener('pointerover',pide,{passive:true});addEventListener('touchstart',pide,{passive:true});

  // 4. La rueda del ratón, sin saltos. En el móvil el dedo ya va suave de fábrica.
  addEventListener('load',function(){
    if(quieto()||window.__paso||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    var s=document.createElement('script');s.src=BASE+'lenis.min.js';
    s.onload=function(){try{lenis=new window.Lenis({autoRaf:true,lerp:.115,prevent:function(n){return !!(n.closest&&n.closest('.bolsa'))}})}catch(_){lenis=null}};document.head.appendChild(s);
  });
  addEventListener('click',function(e){if(lenis&&e.target.closest&&e.target.closest('[data-quieto]')&&quieto()){lenis.destroy();lenis=null}});
})();
