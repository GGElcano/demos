(function(){
  'use strict';
  var CLAVE='bolsa-'+(document.body.getAttribute('data-id')||'demo');
  var leer=function(){try{return JSON.parse(localStorage.getItem(CLAVE))||[]}catch(e){return []}};
  var guardar=function(b){try{localStorage.setItem(CLAVE,JSON.stringify(b))}catch(e){}pintar()};
  var euro=function(n){var p=n.toFixed(2).split('.'),e=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return e+(p[1]!=='00'?','+p[1]:'')+' €'};
  var pref=document.body.getAttribute('data-pref')||'';
  var TU=((document.querySelector('.bolsa[aria-label]')||document.body).getAttribute('aria-label')||'Tu bolsa');TU=TU.charAt(0).toLowerCase()+TU.slice(1); // «tu bolsa», «tu reserva»…
  function pintar(){
    var b=leer(),n=b.reduce(function(a,x){return a+x.c},0),t=b.reduce(function(a,x){return a+x.c*x.p},0);
    document.querySelectorAll('[data-n-bolsa]').forEach(function(e){e.textContent=n});
    var l=document.querySelector('[data-bolsa-lista]'); if(!l){return}
    l.innerHTML=b.length?b.map(function(x,i){return '<div class="bolsa-item"><img src="'+(x.img.indexOf('data:')===0?x.img:pref+x.img)+'" alt=""><div>'+x.n+'<br><span style="color:#5d6063">'+x.c+' × '+euro(x.p)+'</span></div><button type="button" data-quitar="'+i+'" aria-label="Quitar '+x.n+'">Quitar</button></div>'}).join(''):'<p style="color:#5d6063">Todavía no hay nada en '+TU+'.</p>';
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
  function anadir(it){var c=Math.max(1,Math.min(99,parseInt(it.c,10)||1)),b=leer(),ya=b.find(function(y){return y.s===it.s});if(ya)ya.c=Math.min(+it.m||99,ya.c+c);else b.push({s:it.s,n:it.n,p:+it.p,img:it.img,c:c});guardar(b);aviso(c>1?'Añadidas '+c+' '+(it.u||'unidades')+' a '+TU:'Añadido a '+TU)}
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
    if((x=e.target.closest('[data-anadir]'))){e.preventDefault();var cv=x.closest('.ficha-info');var q=cv&&cv.querySelector('[data-cant-v]');anadir({s:x.dataset.s,n:x.dataset.n,p:x.dataset.p,img:x.dataset.img,c:q?q.value:1,m:x.dataset.max,u:x.dataset.u});return}
    if((x=e.target.closest('[data-quieto]'))){var q=!document.documentElement.classList.contains('quieto');document.documentElement.classList.toggle('quieto',q);try{localStorage.setItem('gg-quieto',q?'1':'')}catch(_){}x.textContent=q?'Activar animaciones':'Reducir animaciones';return}
    if((x=e.target.closest('[data-filtro]'))){
      document.querySelectorAll('[data-filtro]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});
      cambia(function(){filtrar(x.dataset.filtro)});
      if(!max&&history.replaceState)history.replaceState(null,'',x.dataset.filtro?'#'+x.dataset.filtro:location.pathname);
    }
  });
  // elegir día (cursos y talleres): el día va con el producto a la bolsa y al WhatsApp, y no se piden más plazas de las que quedan
  document.querySelectorAll('[data-fechas]').forEach(function(f){
    var caja=f.closest('.ficha-info'),btn=caja.querySelector('[data-anadir]'),wa=caja.querySelector('.ficha-botones a[href*="wa.me"]'),cv=caja.querySelector('[data-cant-v]'),el=f.querySelector('[data-elegida]'),hs=f.querySelector('[data-horas-dia]');
    var s0=btn&&btn.dataset.s,n0=btn&&btn.dataset.n,w0=wa&&wa.href,h=new Date(),hoy=h.getFullYear()+'-'+('0'+(h.getMonth()+1)).slice(-2)+'-'+('0'+h.getDate()).slice(-2);
    var dias=[].filter.call(f.querySelectorAll('.fechas-dias .dia'),function(d){if(d.querySelector('input').value<=hoy){d.remove();return false}return true}),bm=[].filter.call(f.querySelectorAll('[data-ir-mes]'),function(b){var q=dias.some(function(d){return d.dataset.mes===b.dataset.irMes});if(!q)b.remove();return q});
    if(!dias.length){f.remove();return}
    function mes(m,suave){bm.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.irMes===m)});dias.forEach(function(d,i){var v=d.dataset.mes===m;d.hidden=!v;d.classList.toggle('entra',!!suave&&v)})}
    function tope(){if(!cv)return;var c=f.querySelector('input:checked'),t=c?+c.dataset.libres:99,v=Math.max(1,Math.min(t,parseInt(cv.value,10)||1));if(String(v)!==cv.value)cv.value=v}
    function hora(i){if(!hs)return '';var L=(i.dataset.horas||'').split(',').filter(Boolean),v='';hs.hidden=!L.length;[].forEach.call(hs.querySelectorAll('.hora'),function(x){var r=x.querySelector('input'),ok=L.indexOf(r.value)>=0;r.disabled=!ok;if(!ok)r.checked=false;if(r.checked)v=r.value});if(!v&&L.length){v=L[0];[].forEach.call(hs.querySelectorAll('input'),function(r){r.checked=r.value===v})}return v}
    function elige(i){i.checked=true;var t=i.dataset.t,l=+i.dataset.libres,hh=hora(i);if(hh)t+=' a las '+hh;el.textContent=t.charAt(0).toUpperCase()+t.slice(1)+(l===1?', queda 1 plaza':', quedan '+l+' plazas');
      if(btn){btn.dataset.s=s0+'@'+i.value+(hh?'T'+hh:'');btn.dataset.n=n0+', '+t;btn.dataset.max=hs&&!cv?1:l;btn.dataset.u=hs?'sesiones':'plazas'}if(wa)wa.href=w0+encodeURIComponent(', el '+t);tope()}
    f.addEventListener('change',function(e){if(e.target.name==='dia')elige(e.target);if(e.target.name==='hora')elige(f.querySelector('input[name=dia]:checked'))});
    f.addEventListener('click',function(e){var b=e.target.closest('[data-ir-mes]');if(b)mes(b.dataset.irMes,true)});
    caja.addEventListener('click',function(e){if(e.target.closest('[data-cant-d]'))setTimeout(tope,0)});if(cv)cv.addEventListener('change',tope);
    var p=dias.map(function(d){return d.querySelector('input')}).find(function(i){return !i.disabled});
    mes(p?p.value.slice(0,7):dias[0].dataset.mes);if(p)elige(p);else if(btn)btn.disabled=true;
  });
  // pedir día y cuántos son sin enseñar plazas (salidas, visitas, clases): va escrito en el WhatsApp
  document.querySelectorAll('[data-pide]').forEach(function(f){
    var caja=f.closest('.ficha-info'),wa=caja.querySelector('.ficha-botones a[href*="wa.me"]'),cv=f.querySelector('[data-cant-v]'),tit=f.querySelector('[data-pide-t]'),rej2=f.querySelector('[data-pide-d]'),bm=f.querySelectorAll('[data-pide-m]');
    if(!wa){f.remove();return}
    var M='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),D='domingo lunes martes miércoles jueves viernes sábado'.split(' ');
    var w0=wa.href.split('?')[0],h=new Date(),man=new Date(h.getFullYear(),h.getMonth(),h.getDate()+1),mes=new Date(man.getFullYear(),man.getMonth(),1),tope=new Date(man.getFullYear(),man.getMonth()+11,1),sel=null;
    function dice(d){return D[d.getDay()]+' '+d.getDate()+' de '+M[d.getMonth()]}
    function escribe(){var n=Math.max(1,Math.min(99,parseInt(cv.value,10)||1)),q=n===1?'1 persona':n+' personas';wa.href=w0+'?text='+encodeURIComponent(f.dataset.txt+'. Para '+q+(sel?', el '+dice(sel)+'.':'. ¿Qué días hay?'))}
    function pinta(suave){
      tit.textContent=M[mes.getMonth()].charAt(0).toUpperCase()+M[mes.getMonth()].slice(1)+' de '+mes.getFullYear();bm[0].disabled=+mes<=+new Date(man.getFullYear(),man.getMonth(),1);bm[1].disabled=+mes>=+tope;
      var s='LMXJVSD'.split('').map(function(x){return '<i aria-hidden="true">'+x+'</i>'}).join(''),v=(mes.getDay()+6)%7,u=new Date(mes.getFullYear(),mes.getMonth()+1,0).getDate(),i;
      for(i=0;i<v;i++)s+='<span></span>';
      for(i=1;i<=u;i++){var d=new Date(mes.getFullYear(),mes.getMonth(),i);s+='<button type="button" data-pide-dia="'+i+'" aria-label="'+dice(d)+'" aria-pressed="'+(!!sel&&+sel===+d)+'"'+(d<man?' disabled':'')+'>'+i+'</button>'}
      rej2.innerHTML=s;rej2.classList.remove('entra');if(suave){void rej2.offsetWidth;rej2.classList.add('entra')}
    }
    f.addEventListener('click',function(e){var b;
      if((b=e.target.closest('[data-pide-m]'))){mes=new Date(mes.getFullYear(),mes.getMonth()+(+b.dataset.pideM),1);pinta(true);return}
      if((b=e.target.closest('[data-pide-dia]'))){var a=rej2.querySelector('[aria-pressed=true]');if(a)a.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');sel=new Date(mes.getFullYear(),mes.getMonth(),+b.dataset.pideDia);escribe();return}
      if(e.target.closest('[data-cant-d]'))setTimeout(escribe,0)});
    cv.addEventListener('input',escribe);cv.addEventListener('change',function(){cv.value=Math.max(1,Math.min(99,parseInt(cv.value,10)||1));escribe()});
    pinta();escribe();
  });
  // la columna de la ficha, si es más alta que la pantalla, se pega por abajo: se llega al botón y al texto sin tener que pasar antes todas las fotos
  var col=document.querySelector('.ficha-info');
  if(col){var alto0=parseFloat(getComputedStyle(col).top)||110,pega=function(){col.style.top=Math.min(alto0,innerHeight-col.offsetHeight-24)+'px'};pega();addEventListener('resize',pega);if(window.ResizeObserver)new ResizeObserver(pega).observe(col)}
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
