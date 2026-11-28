/* Pro Elite · «Viste tu pala»: eliges protector (modelo y color) y overgrip (gama, acabado, color y caja) de su catálogo,
   la pala dibujada se pinta con lo elegido, ves cuánto te sale cada overgrip según la caja y lo metes todo en el carrito.
   Datos en la página (#pe-datos). También corrige el aviso de la ficha («Elige el color»). Sin dependencias. */
(function () {
  'use strict';
  /* aviso de la ficha: el tema dice «Elige la …»; aquí con su artículo */
  var aviso = document.querySelector('[data-aviso-cesta]');
  if (aviso && window.MutationObserver) {
    var ART = { 'color': 'el color', 'acabado': 'el acabado', 'bandera': 'la bandera', 'talla': 'la talla', 'talla de la camiseta': 'la talla de la camiseta', 'talla del pantalón': 'la talla del pantalón' };
    new MutationObserver(function () {
      var m = /^Elige la (.+) antes de añadirla al carrito\.$/.exec(aviso.textContent);
      if (m && ART[m[1]]) aviso.textContent = 'Elige ' + ART[m[1]] + ' antes de añadirlo al carrito.';
    }).observe(aviso, { childList: true, characterData: true, subtree: true });
  }

  var caja = document.getElementById('pe-pala');
  var datosEl = document.getElementById('pe-datos');
  if (!caja || !datosEl) return;
  var D;
  try { D = JSON.parse(datosEl.textContent); } catch (e) { return; }
  var COL = D.colores;
  var sel = { prot: D.protectores[0].id, pcol: D.protectores[0].colores[0], gama: 'confort', acab: 'LISO', gcol: 'BLANCO', caja: '' };
  var $ = function (s) { return caja.querySelector(s); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bonito = function (s) { return s.charAt(0) + s.slice(1).toLowerCase().replace(/ fluor$/, ' flúor'); };
  var prot = function () { return D.protectores.filter(function (p) { return p.id === sel.prot; })[0]; };
  var gama = function () { return D.overgrips[sel.gama]; };

  function chips(sitio, valores, actual, nombre, pinta) {
    var el = $(sitio);
    el.innerHTML = valores.map(function (v) {
      var c = COL[v];
      return '<button type="button" data-v="' + esc(v) + '" aria-pressed="' + (v === actual) + '">' +
        (pinta ? '<i class="pe-bola" style="background:' + (c || '#ccc') + '" aria-hidden="true"></i>' : '') + esc(nombre(v)) + '</button>';
    }).join('');
  }
  function pintarControles() {
    chips('[data-pe-prot]', D.protectores.map(function (p) { return p.id; }), sel.prot, function (v) { return D.protectores.filter(function (p) { return p.id === v; })[0].nombre; });
    var p = prot();
    if (p.colores.indexOf(sel.pcol) < 0) sel.pcol = p.colores[0];
    chips('[data-pe-pcol]', p.colores, sel.pcol, bonito, true);
    chips('[data-pe-gama]', ['confort', 'premium'], sel.gama, function (v) { return D.overgrips[v].nombre; });
    var g = gama();
    if (g.acabados.indexOf(sel.acab) < 0) sel.acab = g.acabados[0];
    chips('[data-pe-acab]', g.acabados, sel.acab, bonito);
    if (g.colores.indexOf(sel.gcol) < 0) sel.gcol = g.colores[0];
    chips('[data-pe-gcol]', g.colores, sel.gcol, bonito, true);
    if (!sel.caja || !g.cajas.some(function (c) { return c.slug === sel.caja; })) sel.caja = g.cajas[Math.min(1, g.cajas.length - 1)].slug;
    var mejor = g.cajas.reduce(function (a, c) { return c.unidad < a.unidad ? c : a; });
    $('[data-pe-cajas]').innerHTML = g.cajas.map(function (c) {
      return '<button type="button" data-v="' + esc(c.slug) + '" aria-pressed="' + (c.slug === sel.caja) + '"><b>' + c.n + (c.n === 1 ? ' overgrip' : ' overgrips') + '</b><span>' + eur(c.precio) + '</span><small>' + eur(c.unidad) + ' cada uno' + (c === mejor ? ' · el más barato' : '') + '</small></button>';
    }).join('');
  }
  function pintarPala() {
    var p = prot(), c = COL[sel.pcol] || '#ccc';
    var prot1 = $('#pe-prot-trazo');
    var paint = sel.pcol === 'COMIC' ? 'url(#pe-comic)' : sel.pcol === 'MIXTO' || sel.pcol === 'MIXTOS' ? 'url(#pe-mixto)' : p.id === 'f1' ? 'url(#pe-f1)' : c;
    prot1.setAttribute('stroke', paint);
    prot1.setAttribute('stroke-width', p.ancho);
    prot1.setAttribute('stroke-opacity', sel.pcol === 'TRANSPARENTE' ? '.35' : '1');
    $('#pe-prot-dientes').style.display = p.id === 'dentado' ? '' : 'none';
    $('#pe-f1-logo').setAttribute('fill', c);
    $('#pe-f1-logo').style.display = p.id === 'f1' ? '' : 'none';
    var gc = COL[sel.gcol] || '#fff';
    var mix = sel.gcol === 'MIXTO' || sel.gcol === 'MIXTOS';
    $('#pe-grip').setAttribute('fill', mix ? 'url(#pe-mixto-v)' : gc);
    $('#pe-perfo').style.display = sel.acab === 'PERFORADO' ? '' : 'none';
  }
  function pintarResumen() {
    var p = prot(), g = gama();
    var c = g.cajas.filter(function (x) { return x.slug === sel.caja; })[0];
    var total = p.precio + c.precio;
    $('[data-pe-res]').innerHTML = '<li><span>Protector ' + esc(p.nombre.toLowerCase()) + ' · ' + esc(bonito(sel.pcol)) + '</span><b>' + eur(p.precio) + '</b></li>' +
      '<li><span>' + c.n + ' overgrip' + (c.n > 1 ? 's ' : ' ') + esc(g.nombre.toLowerCase()) + ' · ' + esc(bonito(sel.acab)) + ' · ' + esc(bonito(sel.gcol)) + '</span><b>' + eur(c.precio) + '</b></li>';
    $('[data-pe-total]').textContent = eur(total);
    var falta = Math.max(0, D.envio_gratis - total);
    $('[data-pe-envio]').textContent = falta > 0 ? 'Te faltan ' + eur(falta) + ' para el envío gratis (desde ' + D.envio_gratis + ' €).' : 'Con esto ya tienes el envío gratis.';
  }
  function todo() { pintarControles(); pintarPala(); pintarResumen(); }
  function grupo(sitio, clave) {
    $(sitio).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      sel[clave] = b.dataset.v; todo();
      var nb = $(sitio).querySelector('[data-v="' + b.dataset.v.replace(/"/g, '\\"') + '"]'); if (nb) nb.focus();
    });
  }
  grupo('[data-pe-prot]', 'prot'); grupo('[data-pe-pcol]', 'pcol'); grupo('[data-pe-gama]', 'gama'); grupo('[data-pe-acab]', 'acab'); grupo('[data-pe-gcol]', 'gcol'); grupo('[data-pe-cajas]', 'caja');

  $('[data-pe-poner]').addEventListener('click', function () {
    var p = prot(), g = gama(), c = g.cajas.filter(function (x) { return x.slug === sel.caja; })[0];
    var lineas = [
      { id: p.slug + '::' + sel.pcol, nombre: p.nombre_ficha + ' · ' + bonito(sel.pcol), img: p.img, precio: p.precio_txt },
      { id: c.slug + '::' + sel.acab + '::' + sel.gcol, nombre: c.nombre + ' · ' + bonito(sel.acab) + ' · ' + bonito(sel.gcol), img: c.img, precio: c.precio_txt }];
    var cesta = [];
    try { cesta = JSON.parse(localStorage.getItem(D.clave) || '[]'); } catch (e) { cesta = []; }
    lineas.forEach(function (l) {
      var ya = cesta.filter(function (x) { return x.id === l.id; })[0];
      if (ya) ya.cant += 1; else cesta.push({ id: l.id, nombre: l.nombre, img: l.img, precio: l.precio, cant: 1 });
    });
    try { localStorage.setItem(D.clave, JSON.stringify(cesta)); } catch (e) { /* sin almacenamiento: el aviso lo dice igual */ }
    var n = cesta.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; el.removeAttribute('hidden'); });
    $('[data-pe-ok]').innerHTML = 'Añadido al carrito. <a href="cesta.html">Ver el carrito</a>';
  });
  todo();
})();
