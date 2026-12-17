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
    var l=document.querySelector('[data-bolsa-lista]'); if(!l) return;
    l.innerHTML=b.length?b.map(function(x,i){return '<div class="bolsa-item"><img src="'+pref+x.img+'" alt=""><div>'+x.n+'<br><span style="color:#5d6063">'+x.c+' × '+euro(x.p)+'</span></div><button type="button" data-quitar="'+i+'" aria-label="Quitar '+x.n+'">Quitar</button></div>'}).join(''):'<p style="color:#5d6063">Tu bolsa está vacía.</p>';
    document.querySelector('[data-bolsa-total]').textContent=euro(t);
  }
  function aviso(txt){var a=document.querySelector('.aviso');a.textContent=txt;a.classList.add('ver');clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.classList.remove('ver')},2200)}
  var bolsa=document.querySelector('.bolsa');
  document.addEventListener('click',function(e){
    var x;
    if((x=e.target.closest('[data-abrir-bolsa]'))){e.preventDefault();bolsa.classList.add('abierta');pintar();return}
    if((x=e.target.closest('[data-cerrar-bolsa]'))){bolsa.classList.remove('abierta');return}
    if((x=e.target.closest('[data-quitar]'))){var b=leer();b.splice(+x.dataset.quitar,1);guardar(b);return}
    if((x=e.target.closest('[data-anadir]'))){var b2=leer(),ya=b2.find(function(y){return y.s===x.dataset.s});if(ya)ya.c++;else b2.push({s:x.dataset.s,n:x.dataset.n,p:+x.dataset.p,img:x.dataset.img,c:1});guardar(b2);aviso('Añadido a tu bolsa');return}
    if((x=e.target.closest('[data-filtro]'))){
      document.querySelectorAll('[data-filtro]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});
      var f=x.dataset.filtro;
      document.querySelectorAll('.pieza').forEach(function(p){p.hidden=!!f&&(' '+p.dataset.cats+' ').indexOf(' '+f+' ')<0});
      if(history.replaceState)history.replaceState(null,'',f?'#'+f:'#tienda');
    }
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')bolsa.classList.remove('abierta')});
  function porHash(){var h=location.hash.slice(1),bt=h&&document.querySelector('[data-filtro="'+h+'"]');if(bt){bt.click();var c=document.getElementById('tienda');if(c)c.scrollIntoView();}}
  addEventListener('hashchange',porHash);
  var h=location.hash.slice(1),bt=h&&document.querySelector('[data-filtro="'+h+'"]');if(bt){bt.click();var c=document.getElementById('tienda');if(c)c.scrollIntoView();}
  pintar();
})();
