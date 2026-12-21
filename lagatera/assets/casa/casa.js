(function(){
'use strict';
var d=document,R=d.documentElement,$=function(s){return d.querySelector(s)},quieto=R.classList.contains('quieto');
var cab=$('.cab');function fija(){var r=$('.red').getBoundingClientRect();cab.classList.toggle('fija',r.bottom<90)}addEventListener('scroll',fija,{passive:true});fija();
/* Tarifas publicadas en lagatera.es: nombre, precio, MB, GB, fijo, qué lleva */
var P=[['Pack GatInicio',27.95,100,40,0,['Fibra de 100 MB','Móvil con 40 GB','Llamadas ilimitadas']],['Pack GatPro',29.95,300,100,0,['Fibra de 300 MB','Móvil con 100 GB','Llamadas ilimitadas']],['Pack GatPremium',39.95,300,300,0,['Fibra de 300 MB','Móvil con 300 GB','Llamadas ilimitadas']],['Pack Lemon Duo LemInicio',33.90,600,100,0,['Fibra de 600 MB','Móvil con 100 GB','Llamadas ilimitadas']],['Pack Trio GatInicio',33.95,100,40,1,['Fibra de 100 MB','Móvil ilimitado con 40 GB','Teléfono fijo']],['Pack Trio GatPro',36.24,300,100,1,['Fibra de 300 MB','Móvil ilimitado con 100 GB','Teléfono fijo']],['Pack Trio GatPremium',46.61,300,300,1,['Fibra de 300 MB','Móvil ilimitado con 300 GB','Teléfono fijo']],['Fibra 100MB Mini',22.95,100,0,0,['Fibra de 100 MB']],['Fibra 300MB Básica',25.95,300,0,0,['Fibra de 300 MB']],['Fibra Lemon 600MB',25.95,600,0,0,['Fibra simétrica de 600 MB']],['40GB + Voz Ilimitada',7.90,0,40,0,['Móvil con 40 GB','Llamadas ilimitadas']],['Lemon TPV 130GB',7.90,0,130,0,['Móvil con 130 GB','Llamadas ilimitadas']],['Lemon TPV 400GB',14.90,0,400,0,['Móvil con 400 GB','Llamadas ilimitadas']],['Solo Fijo',12.10,0,0,1,['Llamadas ilimitadas a fijos nacionales']]];
var f=$('[data-busca]'),sale=$('[data-sale]'),antes=0,raf=0;
function wa(t){return 'https://wa.me/34601603667?text='+encodeURIComponent(t)}
function busca(){
 var v=new FormData(f),a=+v.get('f'),g=+v.get('g'),t=+v.get('t');
 if(!a&&!g&&!t){sale.innerHTML='<h3>Marca al menos una cosa</h3><p class="frase">Internet, móvil o fijo, lo que uses en casa.</p>';antes=0;return}
 var c=P.filter(function(p){return p[2]>=a&&p[3]>=g&&p[4]>=t&&(!a||p[2])}).sort(function(x,y){return x[1]-y[1]||y[2]-x[2]})[0];
 if(!c){var q=[];if(a)q.push('fibra de '+a+' MB');if(g)q.push('móvil con '+g+' GB');if(t)q.push('fijo');q=q.join(', ').replace(/, ([^,]*)$/,' y $1');
  sale.innerHTML='<h3>Esta combinación se prepara a medida</h3><p class="frase"></p><a class="btn btn-sol" target="_blank" rel="noopener">Pedir precio por WhatsApp</a>';sale.querySelector('.frase').textContent=q[0].toUpperCase()+q.slice(1);sale.querySelector('a').href=wa('Hola, quiero '+q+'. ¿Qué precio me hacéis?');antes=0;return}
 sale.innerHTML='<h3>'+c[0]+'</h3><ul>'+c[5].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><p class="cifra"><span></span><small>€ al mes</small></p><a class="btn btn-sol" target="_blank" rel="noopener">Pedirla por WhatsApp</a>';
 sale.querySelector('a').href=wa('Hola, me interesa '+c[0]+' ('+c[1].toFixed(2).replace('.',',')+' € al mes)');
 var s=sale.querySelector('.cifra span'),de=antes||c[1],t0=performance.now();antes=c[1];cancelAnimationFrame(raf);
 var pon=function(n){s.textContent=n.toFixed(2).replace('.',',')};pon(c[1]);if(R.classList.contains('quieto')||de===c[1])return;
 (function paso(n){var k=Math.min(1,Math.max(0,(n-t0)/380));k=1-Math.pow(1-k,3);pon(de+(c[1]-de)*k);if(k<1)raf=requestAnimationFrame(paso)})(t0);
}
f.addEventListener('change',busca);f.addEventListener('submit',function(e){e.preventDefault()});busca();
d.querySelectorAll('.puntos').forEach(function(p){for(var i=0;i<+p.dataset.n;i++){var x=d.createElement('i');x.style.setProperty('--i',i);p.appendChild(x)}});
if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){e[0].target.classList.add('visto');o.disconnect()}},{threshold:.35}).observe($('[data-casos]'));else $('[data-casos]').classList.add('visto');
/* El tambor gira con el scroll */
var tam=$('[data-tambor]'),lv=$('[data-lava]');if(!quieto)addEventListener('scroll',function(){var r=lv.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)tam.style.transform='rotate('+((innerHeight-r.top)*.42).toFixed(1)+'deg)'},{passive:true});
var k=$('[data-inclina]');if(!quieto&&matchMedia('(hover:hover)').matches){k.parentNode.addEventListener('pointermove',function(e){var r=k.getBoundingClientRect();k.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*18).toFixed(1)+'deg');k.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*10).toFixed(1)+'deg')})}
var b=$('[data-quieto]');if(quieto)b.textContent='Activar animaciones';b.addEventListener('click',function(){try{localStorage.setItem('gg-quieto',quieto?'':'1')}catch(e){}location.reload()});
})();
