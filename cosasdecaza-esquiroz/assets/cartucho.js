/* Cosas de Caza · «¿Qué cartucho llevo?»: filtra sus cartuchos por calibre, por lo que se va a cazar y por número de
   perdigón, con lo que dice cada ficha de su tienda. Los datos van en la página (#cc-datos). Sin dependencias. */
(function () {
  'use strict';
  var caja = document.getElementById('cc-cartucho');
  var datos = document.getElementById('cc-datos');
  if (!caja || !datos) return;
  var L = [];
  try { L = JSON.parse(datos.textContent); } catch (e) { return; }
  var lista = caja.querySelector('[data-cc-lista]'), cuenta = caja.querySelector('[data-cc-n]'), mas = caja.querySelector('[data-cc-mas]');
  var sel = { cal: '', uso: '', perd: '' }, tope = 8;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };

  function vale(x) {
    if (sel.cal && x.cal !== sel.cal) return false;
    if (sel.uso && x.usos.indexOf(sel.uso) < 0) return false;
    if (sel.perd && x.perd.indexOf(sel.perd) < 0) return false;
    return true;
  }
  function pintar() {
    var r = L.filter(vale).sort(function (a, b) { return a.precio - b.precio; });
    cuenta.textContent = r.length === 1 ? '1 cartucho de la tienda' : r.length + ' cartuchos de la tienda';
    if (!r.length) {
      lista.innerHTML = '<p class="cc-vacio">Con esa combinación no hay ninguno en la tienda. Prueba otro número de perdigón o llama al maestro armero: <a href="tel:948346747">948 346 747</a>.</p>';
      mas.hidden = true; return;
    }
    lista.innerHTML = r.slice(0, tope).map(function (x) {
      var datos = [x.g ? x.g + ' g' : '', x.cal_txt, x.taco].filter(Boolean).join(' · ');
      return '<a class="cc-c" href="producto/' + esc(x.slug) + '.html">' +
        '<span class="cc-c-foto"><img src="' + esc(x.img) + '" alt="" width="200" height="200" loading="lazy"></span>' +
        '<span class="cc-c-txt"><b>' + esc(x.nombre) + '</b>' +
        (datos ? '<small>' + esc(datos) + '</small>' : '') +
        (x.perd.length ? '<small>Perdigón: nº ' + esc(x.perd.join(', ')) + '</small>' : '') +
        (x.para ? '<small class="cc-c-para">Su ficha dice: ' + esc(x.para) + '</small>' : '') +
        '<span class="cc-c-pie"><strong>' + eur(x.precio) + '</strong>' + (x.stock ? '<em>En stock</em>' : '<em class="cc-no">Bajo pedido</em>') + '</span></span></a>';
    }).join('');
    mas.hidden = r.length <= tope;
    mas.textContent = 'Ver los ' + r.length;
  }
  function grupo(nombre, clave) {
    var g = caja.querySelector('[data-cc-grupo="' + nombre + '"]');
    if (!g) return;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true'); sel[clave] = b.dataset.v; tope = 8; pintar();
    });
  }
  grupo('cal', 'cal'); grupo('uso', 'uso');
  var perd = caja.querySelector('[data-cc-perd]');
  if (perd) perd.addEventListener('change', function () { sel.perd = perd.value; tope = 8; pintar(); });
  mas.addEventListener('click', function () { tope = 999; pintar(); });
  pintar();
})();
