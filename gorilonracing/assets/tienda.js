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
      filtrar(x.dataset.filtro);
      if(!max&&history.replaceState)history.replaceState(null,'',x.dataset.filtro?'#'+x.dataset.filtro:location.pathname);
    }
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bolsa)bolsa.classList.remove('abierta')});
  function porHash(){var h=location.hash.slice(1),bt=h&&document.querySelector('[data-filtro="'+h+'"]');if(bt){bt.click();var c=document.getElementById('tienda');if(c)c.scrollIntoView();}}
  addEventListener('hashchange',porHash);
  if(rej){var h0=location.hash.slice(1);if(h0&&document.querySelector('[data-filtro="'+h0+'"]'))porHash();else filtrar('')}
  var bq=document.querySelector('[data-quieto]');if(bq&&document.documentElement.classList.contains('quieto'))bq.textContent='Activar animaciones';
  // el producto de la portada sigue un poco al ratón
  if(matchMedia('(hover:hover)').matches){
    document.querySelectorAll('.portada,.fiesta').forEach(function(sec){
      var fig=sec.querySelector('.figura');if(!fig)return;
      sec.addEventListener('pointermove',function(e){if(document.documentElement.classList.contains('quieto'))return;var r=sec.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;fig.style.setProperty('--ry',(x*10).toFixed(2)+'deg');fig.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')});
      sec.addEventListener('pointerleave',function(){fig.style.setProperty('--ry','0deg');fig.style.setProperty('--rx','0deg')});
    });
  }
  pintar();
})();
// Talla en la ficha: como en su tienda, se elige antes de añadir a la bolsa.
(function(){
  'use strict';
  var bt=document.querySelector('.ficha-info [data-anadir]'); if(!bt)return;
  var base=bt.dataset.s,nombre=bt.dataset.n,f=document.createElement('fieldset');f.className='tallas';
  f.innerHTML='<legend>Talla</legend>'+[['S',1],['M',1],['L',1],['XL',0],['XXL',1],['XXXL',0]].map(function(t){return '<label><input type="radio" name="talla" value="'+t[0]+'"'+(t[0]==='M'?' checked':'')+(t[1]?'':' disabled')+'><span'+(t[1]?'':' title="Agotada"')+'>'+t[0]+'</span></label>'}).join('');
  function pon(){var t=f.querySelector(':checked').value;bt.dataset.s=base+'-'+t;bt.dataset.n=nombre+', talla '+t}
  f.addEventListener('change',pon);bt.closest('.ficha-info').insertBefore(f,document.querySelector('.ficha-info .cant'));pon();
})();
