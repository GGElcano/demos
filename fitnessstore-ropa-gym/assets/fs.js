/* FITNESSSTORE · piezas propias de la muestra:
   1) «Monta tu conjunto»: MR GYM (hombre) o GYM LINE (mujer) → arriba + abajo (+ accesorio) → talla de cada una →
      total con sus rebajas, lo que te ahorras y la barra del envío gratis (desde 60 €) → todo al carrito.
   2) Ficha: miniaturas de sus fotos (cambian la foto grande).
   3) Carrito: lo que falta para el envío gratis.
   Datos en la página (#fs-datos). Sin dependencias. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; };
  var num = function (s) { var v = parseFloat(String(s).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  var CLAVE = 'cesta-fitnessstore', GRATIS = 60;
  var leer = function () { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } };
  var guardar = function (c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { return false; }
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
    return true;
  };

  /* ── 2) ficha: galería de miniaturas ── */
  var gal = document.querySelector('[data-fs-galeria]'), grande = document.querySelector('[data-ficha-img]');
  if (gal && grande) {
    gal.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      grande.src = b.dataset.src;
      Array.prototype.forEach.call(gal.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  }

  /* ── 3) carrito: lo que falta para el envío gratis ── */
  var filas = document.querySelector('[data-cesta-filas]');
  if (filas) {
    var caja = document.createElement('div'); caja.className = 'fs-barra fs-barra-cesta';
    caja.innerHTML = '<div class="fs-barra-txt"></div><div class="fs-barra-fondo"><i></i></div>';
    var tot = document.querySelector('[data-cesta-tot]');
    if (tot && tot.parentNode) tot.parentNode.insertBefore(caja, tot);
    var pintar = function () {
      var sub = leer().reduce(function (a, x) { return a + num(x.precio) * x.cant; }, 0);
      if (!sub) { caja.hidden = true; return; }
      caja.hidden = false;
      caja.querySelector('i').style.width = Math.min(100, sub / GRATIS * 100) + '%';
      caja.querySelector('.fs-barra-txt').innerHTML = sub >= GRATIS ? '<b>Tienes el envío gratis</b> a toda España.' : 'Te faltan <b>' + eur(GRATIS - sub) + '</b> para el envío gratis.';
    };
    pintar();
    filas.addEventListener('click', function () { setTimeout(pintar, 0); });
  }

  /* ── 1) Monta tu conjunto ── */
  var raiz = document.querySelector('[data-fs-conj]'), datosEl = document.getElementById('fs-datos');
  if (!raiz || !datosEl) return;
  var D; try { D = JSON.parse(datosEl.textContent); } catch (e) { return; }
  GRATIS = D.gratis || GRATIS;
  var linea = 'hombre', filtro = { arriba: '', abajo: '', extra: '' }, elegido = { arriba: null, abajo: null, extra: null }, talla = {};
  var NOM_PASO = { arriba: 'Arriba', abajo: 'Abajo', extra: 'Accesorio' };
  var lista = raiz.querySelector('[data-fs-lista]'), totEl = raiz.querySelector('[data-fs-tot]'), barraTxt = raiz.querySelector('[data-fs-barra-txt]'),
      barraI = raiz.querySelector('[data-fs-barra-i]'), aviso = raiz.querySelector('[data-fs-aviso]'), btn = raiz.querySelector('[data-fs-anadir]');
  var nomGrupo = function (paso, g) { return paso === 'extra' ? (D.acc[g] || g) : ((D.grupos[linea] || {})[g] || g); };
  var buscar = function (paso, s) { return (D.conj[linea][paso] || []).filter(function (x) { return x.s === s; })[0] || null; };

  function pintarPaso(paso) {
    var caja = raiz.querySelector('[data-fs-paso="' + paso + '"]');
    var items = D.conj[linea][paso] || [];
    var grupos = []; items.forEach(function (x) { if (grupos.indexOf(x.g) < 0) grupos.push(x.g); });
    var chips = caja.querySelector('[data-fs-chips]');
    chips.innerHTML = '<button type="button" data-g="" aria-pressed="' + (!filtro[paso]) + '">Todo</button>' + grupos.map(function (g) {
      return '<button type="button" data-g="' + esc(g) + '" aria-pressed="' + (filtro[paso] === g) + '">' + esc(nomGrupo(paso, g)) + '</button>';
    }).join('');
    var carril = caja.querySelector('[data-fs-carril]');
    var vis = items.filter(function (x) { return !filtro[paso] || x.g === filtro[paso]; });
    carril.innerHTML = vis.map(function (x) {
      var on = elegido[paso] === x.s;
      return '<button type="button" class="fs-t" data-s="' + esc(x.s) + '" aria-pressed="' + on + '">' +
        '<span class="fs-t-foto"><img src="' + esc(x.img) + '" alt="" width="160" height="200" loading="lazy">' + (x.a ? '<i>-' + Math.round((1 - x.p / x.a) * 100) + ' %</i>' : '') + '</span>' +
        '<span class="fs-t-n">' + esc(x.n) + '</span><span class="fs-t-p">' + eur(x.p) + (x.a ? ' <s>' + eur(x.a) + '</s>' : '') + '</span>' +
        (x.u ? '<span class="fs-t-u">Últimas unidades</span>' : '') + '</button>';
    }).join('');
  }

  function pintarResumen() {
    var sub = 0, antes = 0, filasH = '';
    ['arriba', 'abajo', 'extra'].forEach(function (paso) {
      var x = elegido[paso] ? buscar(paso, elegido[paso]) : null;
      if (!x) {
        filasH += '<div class="fs-r fs-r-vacio"><span class="fs-r-hueco">' + NOM_PASO[paso] + '</span><span>' + (paso === 'extra' ? 'Opcional' : 'Elige una prenda') + '</span></div>';
        return;
      }
      sub += x.p; antes += x.a || x.p;
      var tallas = (x.t || []).map(function (t) { return '<button type="button" data-paso="' + paso + '" data-t="' + esc(t) + '" aria-pressed="' + (talla[paso] === t) + '">' + esc(t) + '</button>'; }).join('');
      filasH += '<div class="fs-r"><img src="' + esc(x.img) + '" alt="" width="56" height="70"><div class="fs-r-txt"><span class="fs-r-eti">' + NOM_PASO[paso] + '</span>' +
        '<a href="producto/' + esc(x.s) + '.html">' + esc(x.n) + '</a><b>' + eur(x.p) + '</b>' +
        (tallas ? '<div class="fs-r-tallas" role="group" aria-label="Talla">' + tallas + '</div>' : '') + (x.gt ? '<a class="fs-r-guia" href="' + esc(x.gt) + '" target="_blank" rel="noopener">Guía de tallas</a>' : '') + '</div>' +
        '<button type="button" class="fs-r-quitar" data-quitar="' + paso + '" aria-label="Quitar">×</button></div>';
    });
    lista.innerHTML = filasH;
    if (!sub) { totEl.innerHTML = '<span>Total</span><b>0,00 €</b>'; }
    else totEl.innerHTML = '<span>Total</span><b>' + eur(sub) + '</b>' + (antes > sub + 0.004 ? '<small>Antes ' + eur(antes) + ' · te ahorras <b>' + eur(antes - sub) + '</b></small>' : '');
    var falta = GRATIS - sub;
    barraI.style.width = Math.min(100, sub / GRATIS * 100) + '%';
    barraTxt.innerHTML = !sub ? 'Envío gratis a toda España desde ' + eur(GRATIS) + '.' : falta <= 0 ? '<b>Con este conjunto tienes el envío gratis.</b>' : 'Te faltan <b>' + eur(falta) + '</b> para el envío gratis.';
    btn.disabled = !(elegido.arriba || elegido.abajo || elegido.extra);
  }

  function todo() { ['arriba', 'abajo', 'extra'].forEach(pintarPaso); pintarResumen(); }

  Array.prototype.forEach.call(raiz.querySelectorAll('.fs-linea button'), function (b) {
    b.addEventListener('click', function () {
      if (linea === b.dataset.v) return;
      linea = b.dataset.v;
      Array.prototype.forEach.call(raiz.querySelectorAll('.fs-linea button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      filtro = { arriba: '', abajo: '', extra: '' }; elegido = { arriba: null, abajo: null, extra: null }; talla = {}; aviso.textContent = '';
      todo();
    });
  });
  raiz.addEventListener('click', function (e) {
    var paso = e.target.closest('[data-fs-paso]'); paso = paso && paso.dataset.fsPaso;
    var chip = e.target.closest('[data-fs-chips] button');
    if (chip && paso) { filtro[paso] = chip.dataset.g; pintarPaso(paso); return; }
    var t = e.target.closest('.fs-t');
    if (t && paso) {
      elegido[paso] = elegido[paso] === t.dataset.s ? null : t.dataset.s; delete talla[paso];
      var x = elegido[paso] && buscar(paso, elegido[paso]);
      if (x && x.t && x.t.length === 1) talla[paso] = x.t[0];
      aviso.textContent = ''; pintarPaso(paso); pintarResumen(); return;
    }
    var tb = e.target.closest('.fs-r-tallas button');
    if (tb) { talla[tb.dataset.paso] = tb.dataset.t; aviso.textContent = ''; pintarResumen(); return; }
    var q = e.target.closest('[data-quitar]');
    if (q && q.closest('[data-fs-lista]')) { elegido[q.dataset.quitar] = null; delete talla[q.dataset.quitar]; pintarPaso(q.dataset.quitar); pintarResumen(); }
  });
  btn.addEventListener('click', function () {
    var faltan = [];
    ['arriba', 'abajo', 'extra'].forEach(function (p) { var x = elegido[p] && buscar(p, elegido[p]); if (x && x.t && x.t.length && !talla[p]) faltan.push(NOM_PASO[p].toLowerCase()); });
    if (faltan.length) { aviso.textContent = 'Elige la talla de: ' + faltan.join(' y ') + '.'; return; }
    var c = leer(), n = 0;
    ['arriba', 'abajo', 'extra'].forEach(function (p) {
      var x = elegido[p] && buscar(p, elegido[p]); if (!x) return;
      var id = x.s + (talla[p] ? '::' + talla[p] : ''), nom = x.n + (talla[p] ? ' · ' + talla[p] : '');
      var ya = c.filter(function (y) { return y.id === id; })[0];
      if (ya) ya.cant += 1; else c.push({ id: id, nombre: nom, img: x.img, precio: x.p.toFixed(2).replace('.', ','), cant: 1 });
      n++;
    });
    if (!guardar(c)) { aviso.textContent = 'Tu navegador no deja guardar el carrito (¿modo privado?).'; return; }
    aviso.innerHTML = (n === 1 ? 'Añadida 1 prenda' : 'Añadidas ' + n + ' prendas') + ' al carrito. <a href="cesta.html">Ver el carrito</a>';
  });
  todo();
})();
