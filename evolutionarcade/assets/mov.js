/* Profundidad suave: la palabra gigante de la portada y del bloque oscuro se mueve un poco más despacio que la página. */
(function(){
  'use strict';
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var secs=[].slice.call(document.querySelectorAll('.portada,.fiesta'));
  if(!secs.length)return;
  var raf=0;
  function paso(){
    raf=0;
    var quieto=document.documentElement.classList.contains('quieto'),h=innerHeight;
    secs.forEach(function(s){
      var m=s.querySelector('.marca');if(!m)return;
      if(quieto){m.style.removeProperty('--py');return}
      var r=s.getBoundingClientRect();if(r.bottom<0||r.top>h)return;
      m.style.setProperty('--py',((h/2-(r.top+r.height/2))*.14).toFixed(1)+'px');
    });
  }
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(paso)},{passive:true});
  addEventListener('resize',function(){if(!raf)raf=requestAnimationFrame(paso)});
  paso();
})();
