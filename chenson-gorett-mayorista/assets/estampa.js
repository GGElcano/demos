(function () {
  var R = document.querySelector('[data-estampa]'), D = window.ESTAMPA; if (!R || !D) return;
  var q = function (s) { return R.querySelector(s); }, quieto = document.documentElement.classList.contains('quieto');
  var E = { b: 0, c: 0, acab: 'oro', pos: 0, texto: 'Tu tienda', logo: null };
  var POS = [['Centro', 50, 50], ['Arriba, en el centro', 50, 8], ['Abajo a la izquierda', 17, 92], ['Abajo, en el centro', 50, 92], ['Abajo a la derecha', 83, 92]];
  var ACAB = { oro: 'placa dorada', plata: 'placa plateada', fuego: 'grabado a fuego' };
  var bolso = q('[data-es-bolso]'), capas = q('[data-es-capas]'), marca = q('[data-es-marca]'), vista = q('[data-es-vista]');
  function boton(cont, et, html, fn) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', et); b.innerHTML = html || ''; b.onclick = fn; cont.appendChild(b); return b; }
  function marcar(cont, i) { [].forEach.call(cont.children, function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
  POS.forEach(function (p, i) { var b = boton(q('[data-es-pos]'), p[0], '', function () { E.pos = i; pinta(); }); b.style.left = p[1] + '%'; b.style.top = (20 + p[2] * .62) + '%'; });
  D.bolsos.forEach(function (b, i) { boton(q('[data-es-mods]'), b.n, '<img src="' + b.c[0].i + '" alt="" loading="lazy">', function () { E.b = i; E.c = 0; colores(); foto(); pinta(); }); });
  function colores() { var C = q('[data-es-cols]'); C.innerHTML = ''; D.bolsos[E.b].c.forEach(function (c, i) { boton(C, c.n, '', function () { E.c = i; foto(); pinta(); }).style.setProperty('--c', c.m); }); }
  function foto() {   // varias copias separadas en profundidad: el bolso tiene canto al girarlo
    var src = D.bolsos[E.b].c[E.c].i, n = 9, h = ''; for (var i = 0; i < n; i++) h += '<img src="' + src + '" alt="' + (i ? '' : D.bolsos[E.b].n + ' en ' + D.bolsos[E.b].c[E.c].n.toLowerCase()) + '" draggable="false" style="transform:translateZ(' + (i * 2 - 8) + 'px)' + (i < n - 1 ? ';filter:brightness(' + (.5 + i * .035) + ')' : '') + '">'; capas.innerHTML = h;
    capas.firstChild.onload = talla;
  }
  function talla() { var f0 = capas.firstChild; if (f0 && f0.naturalWidth) bolso.style.height = Math.min(vista.clientHeight * .74, 480, vista.clientWidth * .8 * f0.naturalHeight / f0.naturalWidth) + 'px'; var b = D.bolsos[E.b], w = bolso.offsetWidth, an = w * b.z[2] / 100 * (E.pos === 2 || E.pos === 4 ? .34 : .5), f = E.acab === 'fuego'; if (!w) return;
    if (E.logo) { var r = E.logo.width / E.logo.height, W = Math.min(an, w * .13 * Math.sqrt(r) * 1.6); var c = marca.querySelector('canvas'); if (c) { c.style.width = W + 'px'; c.style.height = W / r + 'px'; } }
    else { marca.style.setProperty('--t', '40px'); var t = marca.querySelector('b'); if (!t) return; var m = t.offsetWidth; marca.style.setProperty('--t', Math.max(8, Math.min(w * .085, 40 * an / m * (f ? 1 : .8))) + 'px'); } }
  function pinta() {
    var b = D.bolsos[E.b], p = POS[E.pos], z = b.z; marca.className = 'es-marca ' + (E.acab === 'fuego' ? 'fuego' : 'placa ' + E.acab);
    marca.style.left = z[0] + z[2] * p[1] / 100 + '%'; marca.style.top = z[1] + z[3] * p[2] / 100 + '%'; marca.innerHTML = '';
    if (E.logo) { var c = document.createElement('canvas'); c.width = E.logo.width; c.height = E.logo.height; var x = c.getContext('2d'); x.drawImage(E.logo, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = getComputedStyle(marca).color; x.fillRect(0, 0, c.width, c.height); marca.appendChild(c); }
    else { var t = document.createElement('b'); t.textContent = E.texto || 'Tu tienda'; marca.appendChild(t); }
    marcar(q('[data-es-pos]'), E.pos); marcar(q('[data-es-mods]'), E.b); marcar(q('[data-es-cols]'), E.c); q('[data-es-color]').textContent = b.c[E.c].n.toLowerCase();
    [].forEach.call(q('[data-es-acabado]').children, function (k) { k.setAttribute('aria-pressed', k.dataset.v === E.acab); });
    q('[data-es-wa]').href = 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent('Hola, quiero presupuesto para bolsos con mi logo.\nModelo: ' + b.n + ' (ref. ' + b.ref + '), ' + b.c[E.c].n.toLowerCase() + '\nAcabado: ' + ACAB[E.acab] + '\nPosición: ' + p[0].toLowerCase() + '\n' + (E.logo ? 'Os envío el logo en PDF.' : 'Texto: ' + (E.texto || 'por decidir')));
    talla();
  }
  q('[data-es-acabado]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { E.acab = b.dataset.v; pinta(); } });
  q('[data-es-texto]').addEventListener('input', function (e) { E.texto = e.target.value.trim(); E.logo = null; q('[data-es-logo-t]').textContent = 'Subir mi logo'; pinta(); });
  // el logo se queda en el navegador: se pasa a silueta (lo oscuro o lo opaco) para la placa o el grabado
  q('[data-es-logo]').addEventListener('change', function (e) { var f = e.target.files[0]; if (!f) return; var u = URL.createObjectURL(f), im = new Image(); im.onerror = function () { q('[data-es-logo-t]').textContent = 'No se puede leer. Prueba con un PNG'; }; im.onload = function () {
    var k = Math.min(1, 500 / Math.max(im.width || 500, im.height || 500)), c = document.createElement('canvas'); c.width = Math.max(1, (im.width || 500) * k); c.height = Math.max(1, (im.height || 500) * k); var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); var d = x.getImageData(0, 0, c.width, c.height), a = d.data, tr = 0, i; for (i = 3; i < a.length; i += 4) if (a[i] < 20) tr++;
    var con = tr > a.length / 4 * .04, e0 = (a[0] + a[1] + a[2]) / 3, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (i = 0; i < a.length; i += 4) { if (!con) { var l = (a[i] + a[i + 1] + a[i + 2]) / 3; a[i + 3] = Math.max(0, Math.min(255, (Math.abs(l - e0) - 18) * 3)); } if (a[i + 3] > 40) { var px = i / 4 % c.width, py = Math.floor(i / 4 / c.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
    URL.revokeObjectURL(u); if (x1 <= x0) { q('[data-es-logo-t]').textContent = 'No se ve el logo. Prueba con otro'; return; } x.putImageData(d, 0, 0); var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); E.logo = o; q('[data-es-logo-t]').textContent = 'Cambiar logo'; pinta(); }; im.src = u; });
  var gx = 0, gy = 0, mx = 0, my = 0, ap = null, vis = false, an = false;
  vista.addEventListener('pointermove', function (e) { var r = vista.getBoundingClientRect(); if (ap || e.pointerType === 'mouse') { mx = ((e.clientX - r.left) / r.width - .5) * 64; my = -((e.clientY - r.top) / r.height - .5) * 22; } });
  vista.addEventListener('pointerdown', function () { ap = 1; }); addEventListener('pointerup', function () { ap = null; }); addEventListener('pointercancel', function () { ap = null; }); vista.addEventListener('pointerleave', function () { mx = my = 0; });
  function paso(t) { var v = (mx || my || quieto) ? 0 : Math.sin(t / 1900) * 15; gx += (mx + v - gx) * .07; gy += (my - gy) * .07; bolso.style.transform = 'rotateX(' + gy.toFixed(2) + 'deg) rotateY(' + gx.toFixed(2) + 'deg)'; marca.style.setProperty('--b', (45 + gx * 1.3).toFixed(1) + '%'); if (vis) requestAnimationFrame(paso); else an = false; }
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !an) { an = true; requestAnimationFrame(paso); } }).observe(vista); addEventListener('resize', talla);
  colores(); foto(); pinta(); if (document.fonts) document.fonts.ready.then(talla);
})();
