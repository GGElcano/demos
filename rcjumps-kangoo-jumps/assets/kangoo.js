/* RCJUMPS · piezas propias de la muestra:
   1) «¿Qué Kangoo te va?»: peso + qué buscas + número de pie → su pack real, comparado con los de su peso, al carrito con la talla.
   2) «Recambios de tu bota»: eliges modelo y salen solo las piezas que su ficha dice que le valen.
   3) En las fichas con color y talla: precio y existencias exactos de cada combinación (sus variaciones).
   Datos en la página (#rc-datos y [data-rc-combos]). Sin dependencias. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var pt = function (v) { return v.toFixed(2).replace('.', ','); };

  /* aviso de la ficha: el tema dice «Elige la …»; aquí con su artículo */
  var aviso = document.querySelector('[data-aviso-cesta]');
  if (aviso && window.MutationObserver) {
    var ART = { 'talla de bota': 'la talla de bota', 'tu peso': 'tu peso', 'dureza': 'la dureza', 'longitud': 'la longitud', 'para tu bota': 'para qué bota la quieres', 'color': 'el color', 'pack': 'el pack' };
    new MutationObserver(function () {
      var m = /^Elige la (.+) antes de añadirla al carrito\.$/.exec(aviso.textContent);
      if (m && ART[m[1]]) aviso.textContent = 'Elige ' + ART[m[1]] + ' antes de añadirlo al carrito.';
    }).observe(aviso, { childList: true, characterData: true, subtree: true });
  }

  /* ── 3) ficha: combinación color + talla ── */
  var cb = document.querySelector('[data-rc-combos]');
  if (cb) {
    var C = null;
    try { C = JSON.parse(cb.textContent); } catch (e) { C = null; }
    var vb = document.querySelector('[data-variantes]');
    var ex = C && document.querySelector('[data-variantes-extra="' + C.extra + '"]');
    var pe = document.querySelector('[data-precio]');
    var av = document.querySelector('[data-aviso-cesta]');
    var agotado = '';
    var elegido = function (g) { var b = g && g.querySelector('[aria-pressed="true"]'); return b ? b.dataset.nombre : null; };
    var ajustar = function () {
      var a = elegido(vb), b = elegido(ex);
      agotado = '';
      if (!a || !b) return;
      var k = C.c[a + '|' + b];
      if (!k) agotado = 'Ese color no viene en ' + b + '.';
      else { if (pe) pe.textContent = k.p; if (!k.s) agotado = 'Agotado ahora en ' + a + ' y ' + b + '.'; }
      if (av) av.textContent = agotado;
    };
    if (C && vb && ex) {
      [vb, ex].forEach(function (g) { g.addEventListener('click', function () { setTimeout(ajustar, 0); }); });
      document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-anadir]');
        if (b && agotado) { e.stopImmediatePropagation(); e.preventDefault(); if (av) av.textContent = agotado + ' Elige otra opción.'; }
      }, true);
    }
  }

  var datosEl = document.getElementById('rc-datos');
  if (!datosEl) return;
  var D;
  try { D = JSON.parse(datosEl.textContent); } catch (e) { return; }

  function alCarrito(l) {
    var c = [];
    try { c = JSON.parse(localStorage.getItem(D.clave) || '[]'); } catch (e) { c = []; }
    var ya = c.filter(function (x) { return x.id === l.id; })[0];
    if (ya) ya.cant += 1; else c.push({ id: l.id, nombre: l.nombre, img: l.img, precio: l.precio, cant: 1 });
    try { localStorage.setItem(D.clave, JSON.stringify(c)); } catch (e) { /* sin almacenamiento: el aviso sale igual */ }
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; el.removeAttribute('hidden'); });
  }
  function chips(el, lista, actual) {
    el.innerHTML = lista.map(function (o) {
      return '<button type="button" data-v="' + esc(o.v) + '" aria-pressed="' + (String(o.v) === String(actual)) + '">' + o.t + '</button>';
    }).join('');
  }
  function grupo(el, fn) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      fn(b.dataset.v);
      var nb = el.querySelector('[data-v="' + b.dataset.v + '"]'); if (nb) nb.focus();
    });
  }

  /* ── 1) ¿Qué Kangoo te va? ── */
  var Q = document.querySelector('[data-rc-quiz]');
  if (Q) {
    var $ = function (s) { return Q.querySelector(s); };
    var S = { peso: 'h70', tipo: 'iniciacion', pie: null };
    var comp = document.querySelector('[data-rc-compara]');
    var tallasDe = function () { return S.peso === 'nino' ? D.botas.ps.tallas : S.peso === 'm90' ? D.botas.pro7.tallas : D.tallas; };
    var tallaPie = function () {
      if (!S.pie) return null;
      return tallasDe().filter(function (t) { return t.r && S.pie >= t.r[0] && S.pie <= t.r[1]; })[0] || null;
    };
    var bandaPacks = function () { return D.packs.filter(function (p) { return p.banda === S.peso; }).sort(function (a, b) { return a.precio - b.precio; }); };

    function pintarPasos() {
      chips($('[data-rc-peso]'), [{ v: 'nino', t: 'Niño o niña <small>18 a 40 kg</small>' }, { v: 'h70', t: 'Hasta 70 kg' }, { v: 'h90', t: 'De 70 a 90 kg' }, { v: 'm90', t: 'Más de 90 kg' }], S.peso);
      var hayPacks = S.peso === 'h70' || S.peso === 'h90';
      $('[data-rc-paso-tipo]').hidden = !hayPacks;
      if (hayPacks) {
        var tipos = D.tipos.filter(function (t) { return bandaPacks().some(function (p) { return p.tipo === t.id; }); });
        if (!tipos.some(function (t) { return t.id === S.tipo; })) S.tipo = tipos[0].id;
        chips($('[data-rc-tipo]'), tipos.map(function (t) { return { v: t.id, t: esc(t.txt) }; }), S.tipo);
      }
      var ts = tallasDe(), min = 99, max = 0;
      ts.forEach(function (t) { if (t.r) { min = Math.min(min, t.r[0]); max = Math.max(max, t.r[1]); } });
      if (S.pie && (S.pie < min || S.pie > max)) S.pie = null;
      var nums = []; for (var n = min; n <= max; n++) nums.push({ v: n, t: String(n) });
      chips($('[data-rc-pie]'), nums, S.pie);
      var t = tallaPie();
      $('[data-rc-talla]').innerHTML = t ? 'Tu talla de bota: <b>' + esc(t.n) + '</b>' + (t.stock === false ? ' <span class="rc-agot">agotada ahora</span>' : '') : 'Con tu número te decimos la talla de bota.';
    }
    function tarjetaBota(b, extra) {
      var t = tallaPie();
      return '<article class="rc-card"><a class="rc-card-foto" href="producto/' + esc(b.slug) + '.html"><img src="' + esc(b.img) + '" alt="Botas Kangoo Jumps ' + esc(b.nombre) + '" width="320" height="320" loading="lazy"></a>' +
        '<div class="rc-card-txt"><p class="rc-card-eti">Tu bota</p><h3>' + esc(b.nombre) + '</h3><p>' + esc(b.texto) + '</p>' +
        '<p class="rc-precio">desde <b>' + eur(b.precio) + '</b>' + (b.antes && b.antes > b.precio ? ' <s>' + eur(b.antes) + '</s>' : '') + '</p>' +
        (t ? '<p class="rc-tu-talla">Tu talla: <b>' + esc(t.n) + '</b>' + (t.stock === false ? ' · agotada ahora' : '') + '</p>' : '') +
        '<a class="rc-btn" href="producto/' + esc(b.slug) + '.html">Elegir color y talla</a>' + (extra || '') + '</div></article>';
    }
    function pintarRes() {
      var res = $('[data-rc-res]');
      if (S.peso === 'nino') {
        res.innerHTML = tarjetaBota(D.botas.ps, '<p class="rc-mini">Tallas ' + D.botas.ps.tallas.map(function (t) { return esc(t.n); }).join(' y ') + '. ' + D.botas.ps.tallas.filter(function (t) { return !t.stock; }).map(function (t) { return 'La ' + esc(t.n.split(' ')[0]) + ' está agotada ahora.'; }).join(' ') + '</p>');
        comp.innerHTML = ''; return;
      }
      if (S.peso === 'm90') {
        res.innerHTML = tarjetaBota(D.botas.pro7, '<p class="rc-mini">Para más de 90 kg también: <a href="producto/' + esc(D.xh) + '.html">Shell PRO XH</a> · desde 120 kg, <a href="producto/' + esc(D.coil) + '.html">Coil Spring</a>.</p>');
        comp.innerHTML = ''; return;
      }
      var p = bandaPacks().filter(function (x) { return x.tipo === S.tipo; })[0];
      var t = tallaPie();
      res.innerHTML = '<article class="rc-card rc-card-pack"><a class="rc-card-foto" href="producto/' + esc(p.slug) + '.html"><img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '" width="320" height="320" loading="lazy"></a>' +
        '<div class="rc-card-txt"><p class="rc-card-eti">Tu pack</p><h3>' + esc(p.nombre) + '</h3>' + (p.frase ? '<p>' + esc(p.frase) + '.</p>' : '') +
        '<ul class="rc-incl">' + p.incluye.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
        '<p class="rc-precio"><b>' + eur(p.precio) + '</b> <s>' + eur(p.antes) + '</s> <span class="rc-dto">-' + p.dto + ' %</span></p>' +
        '<p class="rc-tu-talla">' + (t ? 'Talla de bota: <b>' + esc(t.n) + '</b>' : 'Sin número de pie: te llaman después de la compra para saber tu talla.') + '</p>' +
        '<button type="button" class="rc-btn" data-rc-poner>Añadir al carrito' + (t ? ' con la talla ' + esc(t.n.split(' ')[0]) : '') + '</button> <a class="rc-link" href="producto/' + esc(p.slug) + '.html">Ver el pack</a>' +
        '<p class="rc-ok" data-rc-ok aria-live="polite"></p></div></article>';
      res.querySelector('[data-rc-poner]').addEventListener('click', function () {
        alCarrito({ id: p.slug + (t ? '::' + t.n : ''), nombre: p.nombre + (t ? ' · Talla ' + t.n : ''), img: p.img, precio: pt(p.precio) });
        res.querySelector('[data-rc-ok]').innerHTML = 'Añadido al carrito. <a href="cesta.html">Ver el carrito</a>';
      });
      var bp = bandaPacks();
      comp.innerHTML = '<h3 class="rc-comp-tit">Los packs ' + (S.peso === 'h70' ? 'hasta 70 kg' : 'de 70 a 90 kg') + ', lado a lado</h3><div class="rc-tabla-env" tabindex="0" role="region" aria-label="Comparativa de packs"><table class="rc-tabla"><thead><tr><th scope="col"><span class="rc-oculto">Qué trae</span></th>' +
        bp.map(function (x) { return '<th scope="col"' + (x === p ? ' class="rc-sel"' : '') + '>' + esc(x.corto) + '<small>' + eur(x.precio) + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
        D.filas.map(function (f) {
          if (!bp.some(function (x) { return x.filas[f]; })) return '';
          return '<tr><th scope="row">' + esc(f) + '</th>' + bp.map(function (x) {
            var v = x.filas[f];
            return '<td' + (x === p ? ' class="rc-sel"' : '') + '>' + (v ? '<span class="rc-si" title="' + esc(v) + '">✓</span><span class="rc-oculto">' + esc(v) + '</span>' : '<span class="rc-no">No</span>') + '</td>';
          }).join('') + '</tr>';
        }).join('') +
        '<tr><th scope="row">Ahorro</th>' + bp.map(function (x) { return '<td' + (x === p ? ' class="rc-sel"' : '') + '>' + eur(x.antes - x.precio) + '</td>'; }).join('') + '</tr>' +
        '<tr><th scope="row"><span class="rc-oculto">Elegir</span></th>' + bp.map(function (x) { return '<td' + (x === p ? ' class="rc-sel"' : '') + '>' + (x === p ? '<b>Elegido</b>' : '<button type="button" class="rc-elegir" data-tipo="' + esc(x.tipo) + '">Elegir</button>') + '</td>'; }).join('') + '</tr>' +
        '</tbody></table></div><p class="rc-desliza">Desliza la tabla para ver todos los packs.</p><p class="rc-mini">Textos y precios de cada pack, tal cual en su tienda. Y para estrenarlas: <a href="producto/' + esc(D.clases) + '.html">clases online gratis</a>.</p>';
    }
    function todo() { pintarPasos(); pintarRes(); }
    grupo($('[data-rc-peso]'), function (v) { S.peso = v; todo(); });
    grupo($('[data-rc-tipo]'), function (v) { S.tipo = v; todo(); });
    grupo($('[data-rc-pie]'), function (v) { S.pie = S.pie === +v ? null : +v; todo(); });
    comp.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tipo]'); if (!b) return;
      S.tipo = b.dataset.tipo; todo();
      var r = Q.querySelector('[data-rc-res]'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
    });
    todo();
  }

  /* ── 2) Recambios de tu bota ── */
  var M = document.querySelector('[data-rc-modelo]'), R = document.querySelector('[data-rc-rec]');
  if (M && R) {
    var modelo = 'xr3';
    var ORDEN = ['tspring', 'shell', 'sole', 'liner', 'piezas', 'todas', 'llevar'];
    function pintarRec() {
      chips(M, [{ v: 'xr3', t: 'KJ-XR3' }, { v: 'pro7', t: 'KJ-PRO7' }, { v: 'ps', t: 'KJ-Power Shoe <small>niños</small>' }], modelo);
      var vale = D.recambios.filter(function (r) { return r.modelos.indexOf(modelo) >= 0 || r.modelos.indexOf('todas') >= 0; });
      R.innerHTML = ORDEN.map(function (g) {
        var l = vale.filter(function (r) { return r.grupo === g; });
        if (!l.length) return '';
        return '<div class="rc-rec-grupo"><h3>' + esc(D.grupos[g]) + ' <span>' + l.length + '</span></h3><div class="rc-rec-lista">' + l.map(function (r) {
          var accion = !r.stock ? '<span class="rc-agot">Agotado ahora</span>' : r.variable ? '<a class="rc-btn rc-btn-s" href="producto/' + esc(r.slug) + '.html">Elegir opción</a>'
            : '<button type="button" class="rc-btn rc-btn-s" data-rc-add="' + esc(r.slug) + '">Añadir</button>';
          return '<article class="rc-pieza"><a href="producto/' + esc(r.slug) + '.html" class="rc-pieza-foto"><img src="' + esc(r.img) + '" alt="' + esc(r.nombre) + '" width="160" height="160" loading="lazy"></a>' +
            '<div><h4><a href="producto/' + esc(r.slug) + '.html">' + esc(r.nombre) + '</a></h4><p>' + esc(r.nota) + '</p>' +
            '<div class="rc-pieza-pie"><b>' + (r.precio != null ? (r.desde ? 'desde ' : '') + eur(r.precio) : '') + '</b>' + accion + '</div></div></article>';
        }).join('') + '</div></div>';
      }).join('');
    }
    grupo(M, function (v) { modelo = v; pintarRec(); });
    R.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rc-add]'); if (!b) return;
      var r = D.recambios.filter(function (x) { return x.slug === b.dataset.rcAdd; })[0];
      alCarrito({ id: r.slug, nombre: r.nombre, img: r.img, precio: pt(r.precio) });
      b.textContent = 'Añadido ✓';
      setTimeout(function () { b.textContent = 'Añadir'; }, 1600);
    });
    pintarRec();
  }
})();
