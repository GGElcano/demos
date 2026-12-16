/* Jorge's (16-dic-2026): las filas de productos y las secciones de la portada, en carruseles 3D (coverflow).
   Giran solos despacio, se arrastran con el dedo o el ratón, flechas y teclado. Al pulsar un producto de un lado, se pone delante;
   al pulsar el de delante, abre su ficha. Botón «Reducir animaciones» en el pie (no depende de prefers-reduced-motion). */
(function () {
  var html = document.documentElement;
  try { if (localStorage.getItem('jb-quieto') === '1') html.classList.add('quieto'); } catch (e) {}
  if (!document.querySelector('.hero')) return;   // solo en la portada
  var carriles = [].slice.call(document.querySelectorAll('.gg-colecciones .gg-carril, .gg-prendas-fila .gg-carril'));
  if (!carriles.length) return;
  var movil = function () { return window.innerWidth < 700; };

  carriles.forEach(function (carril, fila) {
    var items = [].slice.call(carril.children);
    if (items.length < 4) return;
    var reales = items.length;
    if (reales < 7) {   // pocas piezas: se repiten para que la rueda no quede hueca (nunca se ven dos iguales a la vez)
      items = items.concat(items.map(function (it) { var c = it.cloneNode(true); c.classList.add('j3d-copia'); carril.appendChild(c); return c; }));
    }
    var n = items.length;
    var sec = carril.closest('.gg-bloque');
    sec.classList.add('j3d-sec');
    carril.classList.add('j3d');
    carril.setAttribute('tabindex', '0');
    carril.setAttribute('role', 'region');
    carril.setAttribute('aria-roledescription', 'carrusel');
    var h2 = sec.querySelector('h2');
    if (h2) carril.setAttribute('aria-label', h2.firstChild ? h2.firstChild.textContent : h2.textContent);
    var escenario = document.createElement('div'); escenario.className = 'j3d-escenario';
    items.forEach(function (it) { it.classList.add('j3d-item'); escenario.appendChild(it); });
    carril.appendChild(escenario);
    var suelo = document.createElement('div'); suelo.className = 'j3d-suelo'; carril.appendChild(suelo);
    var ant = document.createElement('button'), sig = document.createElement('button');
    ant.className = 'j3d-flecha j3d-ant'; sig.className = 'j3d-flecha j3d-sig';
    ant.type = sig.type = 'button'; ant.setAttribute('aria-label', 'Anterior'); sig.setAttribute('aria-label', 'Siguiente');
    ant.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    sig.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    carril.appendChild(ant); carril.appendChild(sig);
    var puntos = document.createElement('div'); puntos.className = 'j3d-puntos';
    var dots = items.slice(0, reales).map(function (_, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir al ' + (i + 1) + ' de ' + reales);
      b.addEventListener('click', function () { irA(i); parar(4000); }); puntos.appendChild(b); return b;
    });
    carril.parentNode.insertBefore(puntos, carril.nextSibling);

    var actual = 0, objetivo = 0, W = 260, visto = false, encima = false, arrastrando = false, pausaHasta = 0, ultimoAuto = performance.now() + fila * 450;

    function medir() {
      var m = movil();
      W = m ? Math.min(window.innerWidth * 0.62, 300) : Math.max(210, Math.min(270, window.innerWidth * 0.2));
      items.forEach(function (it) { it.style.width = W + 'px'; it.style.marginLeft = (-W / 2) + 'px'; });
      var alto = 0;
      items.forEach(function (it) { alto = Math.max(alto, it.offsetHeight); });
      escenario.style.height = (alto + 10) + 'px';
    }
    function envolver(d) { while (d > n / 2) d -= n; while (d < -n / 2) d += n; return d; }
    function pintar() {
      var m = movil(), paso = W * (m ? 0.58 : 0.7), paso2 = W * (m ? 0.3 : 0.42);
      items.forEach(function (it, i) {
        var d = envolver(i - actual), a = Math.abs(d), s = d < 0 ? -1 : 1;
        var x = s * (Math.min(a, 1) * paso + Math.max(a - 1, 0) * paso2);
        var z = -Math.min(a, 4) * (m ? 120 : 150);
        var ry = -s * Math.min(a, 1.6) * (m ? 34 : 30);
        var op = a > 3.4 ? 0 : a > 2.6 ? 1 - (a - 2.6) / 0.8 : 1;
        it.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg)';
        it.style.opacity = op.toFixed(3);
        it.style.zIndex = String(100 - Math.round(a * 10));
        it.style.setProperty('--j3d-luz', (Math.min(a, 2.6) * 0.17).toFixed(3));
        it.style.setProperty('--j3d-d', Math.max(-2, Math.min(2, d)).toFixed(3));
        it.classList.toggle('j3d-delante', a < 0.5);
        it.style.pointerEvents = a > 2.6 ? 'none' : '';
        it.setAttribute('aria-hidden', a < 0.5 ? 'false' : 'true');
        [].forEach.call(it.querySelectorAll('a,button'), function (el) { el.tabIndex = a < 0.5 ? 0 : -1; });
      });
      var c = ((Math.round(actual) % n) + n) % n % reales;
      dots.forEach(function (b, i) { b.classList.toggle('on', i === c); });
    }
    function irA(i) { objetivo = objetivo + envolver(i - objetivo); }
    function mover(k) { objetivo = Math.round(objetivo) + k; }
    function parar(ms) { pausaHasta = performance.now() + ms; }

    ant.addEventListener('click', function () { mover(-1); parar(5000); });
    sig.addEventListener('click', function () { mover(1); parar(5000); });
    carril.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { mover(-1); parar(5000); e.preventDefault(); }
      if (e.key === 'ArrowRight') { mover(1); parar(5000); e.preventDefault(); }
    });
    carril.addEventListener('mouseenter', function () { encima = true; });
    carril.addEventListener('mouseleave', function () { encima = false; });
    carril.addEventListener('focusin', function () { encima = true; });
    carril.addEventListener('focusout', function () { encima = false; });

    // pulsar un producto de un lado lo trae delante (no abre la ficha)
    items.forEach(function (it, i) {
      it.addEventListener('click', function (e) {
        if (movido) { e.preventDefault(); e.stopPropagation(); return; }
        if (Math.abs(envolver(i - actual)) > 0.5) { e.preventDefault(); e.stopPropagation(); irA(i); parar(5000); }
      }, true);
    });

    // arrastrar
    var x0 = 0, y0 = 0, base = 0, movido = false, pid = null, vel = 0, tAnt = 0, xAnt = 0, decidido = false;
    escenario.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      pid = e.pointerId; x0 = xAnt = e.clientX; y0 = e.clientY; base = actual; movido = false; decidido = false; vel = 0; tAnt = performance.now();
    });
    escenario.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!decidido) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
        decidido = true;
        if (Math.abs(dy) > Math.abs(dx)) { pid = null; return; }   // scroll vertical: no es nuestro
        movido = true; arrastrando = true; escenario.setPointerCapture(e.pointerId); carril.classList.add('j3d-agarrado');
      }
      var t = performance.now();
      vel = (e.clientX - xAnt) / Math.max(1, t - tAnt); xAnt = e.clientX; tAnt = t;
      actual = objetivo = base - dx / (W * (movil() ? 0.58 : 0.7));
      e.preventDefault();
    });
    function soltar(e) {
      if (pid !== e.pointerId) return;
      pid = null;
      if (arrastrando) {
        arrastrando = false; carril.classList.remove('j3d-agarrado');
        objetivo = Math.round(actual - vel * 3.2);
        parar(5000);
        setTimeout(function () { movido = false; }, 0);
      }
    }
    escenario.addEventListener('pointerup', soltar);
    escenario.addEventListener('pointercancel', soltar);
    escenario.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // trackpad: desplazamiento horizontal
    var acum = 0, tRueda = 0;
    carril.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); acum += e.deltaX;
      var t = performance.now();
      if (Math.abs(acum) > 60 && t - tRueda > 260) { mover(acum > 0 ? 1 : -1); acum = 0; tRueda = t; parar(5000); }
    }, { passive: false });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visto = es[0].isIntersecting; }, { threshold: 0.35 }).observe(carril);
    } else visto = true;

    medir(); pintar();
    if ('ResizeObserver' in window) {
      var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(medir, 60); }).observe(items[0]);
    }
    window.addEventListener('resize', function () { medir(); pintar(); });

    function bucle(t) {
      if (!arrastrando) {
        if (visto && !encima && t > pausaHasta && !html.classList.contains('quieto') && t - ultimoAuto > 3400) { objetivo = Math.round(objetivo) + 1; ultimoAuto = t; }
        if (encima || t <= pausaHasta) ultimoAuto = Math.max(ultimoAuto, t - 1800);
        var dif = objetivo - actual;
        if (Math.abs(dif) > 0.0005) { actual += dif * (html.classList.contains('quieto') ? 1 : 0.09); pintar(); }
        else if (actual !== objetivo) { actual = objetivo; pintar(); }
      }
      requestAnimationFrame(bucle);
    }
    requestAnimationFrame(bucle);
  });

  // botón «Reducir animaciones» en el pie
  var pie = document.querySelector('footer');
  if (pie) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'j3d-quieto';
    var txt = function () { b.textContent = html.classList.contains('quieto') ? 'Activar animaciones' : 'Reducir animaciones'; };
    txt();
    b.addEventListener('click', function () {
      html.classList.toggle('quieto');
      try { localStorage.setItem('jb-quieto', html.classList.contains('quieto') ? '1' : '0'); } catch (e) {}
      txt();
    });
    pie.appendChild(b);
  }
})();
