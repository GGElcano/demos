/* PELOSYSTEMS · piezas propias de la muestra:
   1) «Encuentra la tuya»: para quién + qué buscas (+ largo, montura y talla en las pelucas de fibra) → sus productos reales
      con precio, los colores que hay ahora y la montura explicada; prótesis comparadas en una tabla.
   2) En cada ficha: qué colores hay ahora (los agotados se ven pero no se compran), y el precio de cada largo.
   Datos en la página (#ps-datos y [data-ps-combos]). Sin dependencias. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eur = function (v) { var t = v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return t.replace(/,00$/, '') + ' €'; };
  var waUrl = function (num, txt) { return 'https://wa.me/' + num + '?text=' + encodeURIComponent(txt); };

  /* aviso de la ficha: el tema dice «Elige la …»; aquí con su artículo */
  var aviso = document.querySelector('[data-aviso-cesta]');
  if (aviso && window.MutationObserver) {
    var ART = { 'largo': 'el largo', 'densidad': 'la densidad', 'tamaño de la base': 'el tamaño de la base' };
    new MutationObserver(function () {
      var m = /^Elige la (.+) antes de añadirla al carrito\.$/.exec(aviso.textContent);
      if (m && ART[m[1]]) aviso.textContent = 'Elige ' + ART[m[1]] + ' antes de añadirlo al carrito.';
    }).observe(aviso, { childList: true, characterData: true, subtree: true });
  }

  /* ── 2) ficha: colores agotados y precio por largo ── */
  var cb = document.querySelector('[data-ps-combos]');
  if (cb) {
    var C = null;
    try { C = JSON.parse(cb.textContent); } catch (e) { C = null; }
    var vb = document.querySelector('[data-variantes]');
    var ex = C && C.extra ? document.querySelector('[data-variantes-extra="' + C.extra + '"]') : null;
    var pe = document.querySelector('[data-precio]');
    var av = document.querySelector('[data-aviso-cesta]');
    var waNum = '34669246410';
    var titulo = (document.querySelector('.gg-ficha h1') || {}).textContent || '';
    var bloqueo = '';
    var elegido = function (g) { var b = g && g.querySelector('[aria-pressed="true"]'); return b ? b.dataset.nombre : null; };
    var agot = {}; (C && C.agotados || []).forEach(function (n) { agot[n] = 1; });
    if (vb) {
      Array.prototype.forEach.call(vb.querySelectorAll('.gg-variante'), function (b) {
        if (agot[b.dataset.nombre]) { b.classList.add('ps-agot'); b.setAttribute('title', b.dataset.nombre + ': agotado ahora'); }
      });
      var n = vb.querySelectorAll('.gg-variante').length, ag = vb.querySelectorAll('.ps-agot').length;
      var tit = vb.parentNode.querySelector('.gg-variantes-tit');
      if (tit && n > 1) tit.innerHTML = 'Color <small class="ps-hay">' + (n - ag ? (n - ag) + ' de ' + n + ' disponibles ahora' : 'todos agotados ahora') + '</small>';
    }
    var ajustar = function () {
      var a = elegido(vb), b = ex ? elegido(ex) : null;
      bloqueo = '';
      var nomCol = vb ? vb.parentNode.querySelector('.ps-col-nombre') : null;
      if (vb && a) {
        if (!nomCol) { nomCol = document.createElement('p'); nomCol.className = 'ps-col-nombre'; vb.parentNode.appendChild(nomCol); }
        nomCol.innerHTML = 'Color elegido: <b>' + esc(a) + '</b>' + (agot[a] ? ' · <span>agotado ahora</span>' : '');
      }
      if (C && C.c && a && b) {
        var k = C.c[a + '|' + b];
        if (!k) bloqueo = 'Ese color no viene en ' + b + '.';
        else { if (pe) pe.textContent = k.p; if (!k.s) bloqueo = a + ' en ' + b + ' está agotado ahora.'; }
      } else if (a && agot[a]) bloqueo = 'El color ' + a + ' está agotado ahora.';
      if (av) av.textContent = '';
    };
    [vb, ex].forEach(function (g) { if (g) g.addEventListener('click', function () { setTimeout(ajustar, 0); }); });
    setTimeout(ajustar, 0);
    var ff = document.querySelector('[data-ficha-img]');
    if (ff && C && C.foto) ff.src = C.foto;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-anadir]');
      if (b && bloqueo) {
        e.stopImmediatePropagation(); e.preventDefault();
        if (av) av.innerHTML = esc(bloqueo) + ' <a href="' + esc(waUrl(waNum, 'Hola, quería saber cuándo tendréis ' + titulo + ' en ' + (elegido(vb) || '') + (ex && elegido(ex) ? ' (' + elegido(ex) + ')' : '') + '.')) + '" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a> y te decimos cuándo vuelve.';
      }
    }, true);
  }

  /* ── 1) Encuentra la tuya ── */
  var datosEl = document.getElementById('ps-datos');
  var Q = document.querySelector('[data-ps-busca]');
  if (!datosEl || !Q) return;
  var D;
  try { D = JSON.parse(datosEl.textContent); } catch (e) { return; }
  var $ = function (s) { return Q.querySelector(s); };
  var S = { quien: 'mujer', que: 'fibra', largo: '', montura: '', talla: '', calor: false, tipo: '', ya: false };

  function grupo(el, clave) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      S[clave] = b.dataset.v; S.todo = false;
      Array.prototype.forEach.call(el.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      pintar();
    });
  }
  /* monturas: solo las que existen en sus pelucas de fibra */
  var mont = $('[data-ps-montura]');
  var hay = {}; D.fibra.forEach(function (p) { if (p.montura) hay[p.montura] = 1; });
  mont.innerHTML = '<button type="button" data-v="" aria-pressed="true">Me da igual</button>' + ['raya', 'coronilla', 'superior', 'mano', 'maquina'].filter(function (k) { return hay[k]; }).map(function (k) {
    return '<button type="button" data-v="' + k + '" aria-pressed="false">' + esc(D.monturas[k].t) + '</button>';
  }).join('');
  grupo($('[data-ps-quien]'), 'quien'); grupo($('[data-ps-que]'), 'que'); grupo($('[data-ps-largo]'), 'largo');
  grupo(mont, 'montura'); grupo($('[data-ps-talla]'), 'talla'); grupo($('[data-ps-tipo]'), 'tipo');
  $('[data-ps-calor]').addEventListener('change', function (e) { S.calor = e.target.checked; S.todo = false; pintar(); });
  $('[data-ps-ya]').addEventListener('change', function (e) { S.ya = e.target.checked; S.todo = false; pintar(); });

  function swatches(p) {
    if (!p.colores || !p.colores.length) return '';
    var max = 9, cs = p.colores.slice(0, max);
    return '<div class="ps-cols" aria-label="Colores">' + cs.map(function (c) {
      return '<span class="ps-col' + (c.s ? '' : ' ps-col-no') + '" title="' + esc(c.n + (c.s ? '' : ' · agotado ahora')) + '">' + (c.m ? '<img src="' + esc(c.m) + '" alt="" width="34" height="34" loading="lazy">' : '') + '</span>';
    }).join('') + (p.colores.length > max ? '<span class="ps-col-mas">+' + (p.colores.length - max) + '</span>' : '') + '</div>';
  }
  function dispo(p) {
    if (!p.stock) return '<p class="ps-disp ps-disp-no">Agotada ahora</p>';
    if (p.tn > 1) return '<p class="ps-disp">' + p.sn + ' de ' + p.tn + ' colores disponibles ahora</p>';
    return '<p class="ps-disp">Disponible ahora</p>';
  }
  function tarjeta(p, etiquetas) {
    var precio = p.precio ? (p.desde ? 'desde ' : '') + eur(p.precio) : 'Consultar';
    return '<article class="ps-card' + (p.stock ? '' : ' ps-card-no') + '"><a class="ps-card-foto" href="producto/' + esc(p.slug) + '.html"><img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '" width="300" height="375" loading="lazy"></a>' +
      '<div class="ps-card-txt"><h3><a href="producto/' + esc(p.slug) + '.html">' + esc(p.nombre) + '</a></h3>' +
      (etiquetas && etiquetas.length ? '<p class="ps-etis">' + etiquetas.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' : '') +
      '<p class="ps-precio">' + precio + '</p>' + dispo(p) + swatches(p) +
      (p.stock ? '<a class="ps-btn ps-btn-s" href="producto/' + esc(p.slug) + '.html">Elegir color</a>'
               : '<a class="ps-btn ps-btn-s ps-btn-2" href="' + esc(waUrl(D.wa, 'Hola, quería preguntar por: ' + p.nombre)) + '" target="_blank" rel="noopener">Preguntar por WhatsApp</a>') +
      '</div></article>';
  }
  var LARGO = { corto: 'Pelo corto', largo: 'Pelo largo' };
  function pintar() {
    var mujer = S.quien === 'mujer';
    $('[data-ps-paso-que]').hidden = !mujer;
    $('[data-ps-paso-fibra]').hidden = !(mujer && S.que === 'fibra');
    $('[data-ps-paso-pan]').hidden = !(mujer && S.que === 'panuelos');
    var mt = $('[data-ps-montura-txt]');
    mt.textContent = S.montura ? D.monturas[S.montura].x : 'La montura es la base de la peluca: cambia cómo se ve la raya o la coronilla y lo ligera que es.';
    var res = $('[data-ps-res]'), cab = $('[data-ps-cab]');
    if (!mujer) return tabla(D.hombre, 'hombre', res, cab);
    if (S.que === 'pmujer') return tabla(D.pmujer, 'pmujer', res, cab);
    var L, eti;
    if (S.que === 'fibra') {
      L = D.fibra.filter(function (p) {
        return (!S.largo || p.largo === S.largo) && (!S.montura || p.montura === S.montura) && (!S.talla || p.talla === S.talla) && (!S.calor || p.calor);
      });
      eti = function (p) { return [LARGO[p.largo], p.montura && D.monturas[p.montura].t, p.talla === 'large' ? '56-58 cm (Large)' : '54-56 cm'].filter(Boolean); };
    } else if (S.que === 'natural') {
      L = D.natural; eti = function (p) { return ['Cabello 100 % natural', p.montura && D.monturas[p.montura].t].filter(Boolean); };
    } else {
      L = D.panuelos.filter(function (p) { return !S.tipo || p.tipo === S.tipo; });
      eti = function (p) { return [p.tipo === 'turbante' ? 'Turbante' : 'Pañuelo']; };
    }
    var total = L.length;
    if (S.ya) L = L.filter(function (p) { return p.stock; });
    var ahora = L.filter(function (p) { return p.stock; }).length;
    cab.textContent = L.length ? (L.length === 1 ? '1 modelo' : L.length + ' modelos') + (S.ya ? ' disponibles ahora' : (ahora < L.length ? ' · ' + ahora + ' disponibles ahora' : '')) : '';
    if (!L.length) {
      res.innerHTML = '<div class="ps-vacio"><p>' + (total ? 'Ahora mismo no tenemos ninguno así disponible.' : 'No tenemos ninguno con todo eso a la vez.') + ' Prueba a quitar algún filtro, o cuéntanos qué buscas y te ayudamos.</p>' +
        '<a class="ps-btn" href="' + esc(waUrl(D.wa, 'Hola, estoy buscando una peluca y quería que me aconsejarais.')) + '" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></div>';
      return;
    }
    var corta = !S.todo && L.length > 6;
    res.innerHTML = '<div class="ps-grid">' + L.slice(0, corta ? 6 : L.length).map(function (p) { return tarjeta(p, eti(p)); }).join('') + '</div>' +
      (corta ? '<p class="ps-mas"><button type="button" class="ps-btn ps-btn-2" data-ps-todo>Ver los ' + L.length + ' modelos</button></p>' : '') +
      (S.que === 'fibra' || S.que === 'natural' ? '<p class="ps-nota">Todas nuestras pelucas se envían con un precinto especial: si se quita, no se admite el cambio ni la devolución. Si dudas con el color o la talla, mejor pregúntanos antes.</p>' : '');
  }
  Q.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ps-todo]');
    if (b) { S.todo = true; pintar(); var g = Q.querySelectorAll('.ps-card')[6]; if (g) { var a = g.querySelector('a'); if (a) a.focus({ preventScroll: true }); } }
  });
  function tabla(L, tipo, res, cab) {
    if (S.ya) L = L.filter(function (p) { return p.stock; });
    cab.textContent = L.length + ' prótesis de cabello natural' + (tipo === 'hombre' ? ' para hombre' : ' para mujer') + ', con lo que dice la ficha de cada una';
    var filas = tipo === 'hombre'
      ? [['Base', 'base'], ['Cabello', 'cabello'], ['Densidad', 'dens'], ['Duración', 'dura'], ['Tamaño de la base', 'tam']]
      : [['Largos', 'largos'], ['Densidad', 'densidad'], ['Duración', 'dura']];
    res.innerHTML = '<div class="ps-grid ps-grid-tec">' + L.map(function (p) {
      var precio = tipo === 'pmujer' ? (p.min === p.max ? eur(p.min) : 'de ' + eur(p.min) + ' a ' + eur(p.max)) : eur(p.precio);
      return '<article class="ps-card ps-card-tec' + (p.stock ? '' : ' ps-card-no') + '"><a class="ps-card-foto" href="producto/' + esc(p.slug) + '.html"><img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '" width="300" height="375" loading="lazy"></a>' +
        '<div class="ps-card-txt"><h3><a href="producto/' + esc(p.slug) + '.html">' + esc(p.nombre) + '</a></h3><p class="ps-precio">' + precio + '</p>' +
        '<dl class="ps-dl">' + filas.map(function (f) { var v = p[f[1]]; if (Array.isArray(v)) v = v.join(', '); return v ? '<dt>' + f[0] + '</dt><dd>' + esc(v) + '</dd>' : ''; }).join('') +
        '<dt>Colores</dt><dd>' + (p.stock ? p.sn + ' de ' + p.tn + ' disponibles ahora' : '<span class="ps-disp-no">Agotada ahora</span>') + '</dd></dl>' +
        '<a class="ps-btn ps-btn-s" href="producto/' + esc(p.slug) + '.html">Ver la prótesis</a></div></article>';
    }).join('') + '</div>' +
      '<p class="ps-nota">' + (tipo === 'hombre' ? 'Base, cabello, densidad y duración salen de la ficha de cada prótesis.' : 'El precio cambia con el largo; densidad y duración salen de la ficha de cada prótesis.') +
      ' Para una prótesis a medida, <a href="' + esc(D.cita) + '" target="_blank" rel="noopener">pide cita</a> y la vemos contigo en el centro.</p>';
  }
  pintar();
})();
