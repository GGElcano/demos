/* Diverty Sex (30-nov-2026): «Mi pedido» para tiendas. Catálogo real de divertysex.com (nombre, referencia, pack y foto).
   Sin precios porque su web no los enseña: la tienda arma la lista con cantidades y se la manda a Víctor por WhatsApp o correo.
   Guarda en la misma clave que el carrito del constructor (cesta-divertysex), así el contador de la cabecera cuenta bien. */
(function () {
  'use strict';
  var D = window.DV_DATOS; if (!D) return;
  var CLAVE = 'cesta-divertysex', HAB = 'divertysex-pedido-habitual', TIENDA = 'divertysex-mi-tienda';
  var $ = function (id) { return document.getElementById(id); };
  var quitar = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var leer = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
  var escribir = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var P = D.productos, porSlug = {};
  P.forEach(function (p) { porSlug[p.s] = p; p.q = quitar(p.n + ' ' + p.k + ' ' + (D.cats[p.c] || '')); });
  var enPagina = /\/producto\//.test(location.pathname), pref = enPagina ? '../' : '';

  function pedido() { var o = {}; leer(CLAVE, '[]').forEach(function (x) { if (porSlug[x.id] && x.cant > 0) o[x.id] = x.cant; }); return o; }
  function guardar(o) {
    var c = Object.keys(o).map(function (s) { var p = porSlug[s]; return { id: s, nombre: p.n, img: p.i, precio: '0,00', cant: o[s] }; });
    var ok = escribir(CLAVE, c);
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
    return ok;
  }
  // la cabecera dice «Mi pedido» en vez de «Carrito»
  Array.prototype.forEach.call(document.querySelectorAll('a[href$="cesta.html"]'), function (a) {
    a.childNodes.forEach(function (t) { if (t.nodeType === 3 && /Carrito/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace('Carrito', 'Mi pedido'); });
  });

  /* ---------- en la ficha: cantidad + «Añadir a mi pedido» ---------- */
  var cta = document.querySelector('a.btn-carrito[href*="cesta.html#"]');
  if (cta) {
    var slug = decodeURIComponent(cta.getAttribute('href').split('#')[1] || ''), p0 = porSlug[slug];
    if (p0) {
      var caja = document.createElement('div'); caja.className = 'dv-ficha-pedir';
      caja.innerHTML = '<div class="dv-cant"><button type="button" aria-label="Quitar uno">−</button><input type="number" min="1" max="9999" value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" aria-label="Añadir uno">+</button></div>';
      cta.parentNode.parentNode.insertBefore(caja, cta.parentNode); caja.appendChild(cta.parentNode);
      var inp = caja.querySelector('input'), bb = caja.querySelectorAll('button');
      bb[0].addEventListener('click', function () { inp.value = Math.max(1, (+inp.value || 1) - 1); });
      bb[1].addEventListener('click', function () { inp.value = Math.min(9999, (+inp.value || 0) + 1); });
      var aviso = document.createElement('p'); aviso.className = 'dv-aviso'; aviso.setAttribute('aria-live', 'polite'); caja.appendChild(aviso);
      cta.addEventListener('click', function (e) {
        e.preventDefault();
        var o = pedido(), n = Math.max(1, Math.min(9999, +inp.value || 1));
        o[slug] = (o[slug] || 0) + n;
        aviso.innerHTML = guardar(o) ? 'Añadido: llevas ' + o[slug] + ' en tu pedido. <a href="' + pref + 'cesta.html">Ver mi pedido</a>' : 'Este navegador no deja guardar la lista.';
      });
    }
  }

  /* ---------- página «Mi pedido» ---------- */
  var filas = $('dvFilas');
  if (!filas) return;
  var ped = pedido(), cat = '', texto = '', limite = 40;
  var h0 = decodeURIComponent((location.hash || '').slice(1));
  if (h0 && porSlug[h0]) { if (!ped[h0]) ped[h0] = 1; guardar(ped); history.replaceState(null, '', location.pathname); }

  var chips = $('dvCats');
  [['', 'Todo']].concat(D.orden.map(function (k) { return [k, D.cats[k]]; })).forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.dataset.c = x[0];
    b.setAttribute('aria-pressed', x[0] === '' ? 'true' : 'false');
    b.addEventListener('click', function () { cat = x[0]; limite = 40; Array.prototype.forEach.call(chips.children, function (y) { y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); lista(); });
    chips.appendChild(b);
  });

  function fila(p) {
    var li = document.createElement('li'); li.className = 'dv-fila';
    var n = ped[p.s] || 0;
    li.innerHTML = '<a href="producto/' + p.s + '.html" class="dv-f-img"><img src="' + p.i + '" alt="" width="64" height="64" loading="lazy"></a>' +
      '<div class="dv-f-txt"><b>' + p.n + '</b><small>Ref. ' + p.k + (p.pk ? ' · ' + p.pk : '') + ' · ' + D.cats[p.c] + '</small></div>' +
      '<div class="dv-cant"><button type="button" aria-label="Quitar uno">−</button><input type="number" min="0" max="9999" inputmode="numeric" value="' + (n || '') + '" placeholder="0" aria-label="Cantidad de ' + p.n.replace(/"/g, '') + '"><button type="button" aria-label="Añadir uno">+</button></div>';
    var inp = li.querySelector('input'), bs = li.querySelectorAll('button');
    var poner = function (v) { v = Math.max(0, Math.min(9999, v | 0)); if (v) ped[p.s] = v; else delete ped[p.s]; inp.value = v || ''; li.classList.toggle('dv-con', !!v); guardar(ped); resumen(); };
    bs[0].addEventListener('click', function () { poner((ped[p.s] || 0) - 1); });
    bs[1].addEventListener('click', function () { poner((ped[p.s] || 0) + 1); });
    inp.addEventListener('change', function () { poner(+inp.value); });
    if (n) li.classList.add('dv-con');
    return li;
  }
  function lista() {
    var partes = quitar(texto.trim()).split(/\s+/).filter(Boolean);
    var r = P.filter(function (p) { return (!cat || p.c === cat) && partes.every(function (w) { return p.q.indexOf(w) >= 0; }); });
    filas.innerHTML = '';
    r.slice(0, limite).forEach(function (p) { filas.appendChild(fila(p)); });
    $('dvCuenta').textContent = r.length ? r.length + (r.length === 1 ? ' producto' : ' productos') : 'No encontramos nada con «' + texto + '». Prueba con otra palabra o con la referencia.';
    $('dvMas').hidden = r.length <= limite;
  }
  $('dvMas').addEventListener('click', function () { limite += 40; lista(); });
  var tm; $('dvBuscar').addEventListener('input', function (e) { clearTimeout(tm); tm = setTimeout(function () { texto = e.target.value; limite = 40; lista(); }, 150); });

  var tienda = $('dvTienda'); tienda.value = leer(TIENDA, '""');
  tienda.addEventListener('change', function () { escribir(TIENDA, tienda.value.trim()); resumen(); });

  function texto_pedido() {
    var ks = Object.keys(ped), t = tienda.value.trim();
    return 'Hola Víctor, ' + (t ? 'soy de ' + t + '. ' : '') + 'Quiero hacer este pedido:\n' +
      ks.map(function (s) { var p = porSlug[s]; return '- ' + ped[s] + ' x ' + p.n + ' (ref. ' + p.k + ')'; }).join('\n') +
      '\nTotal: ' + ks.reduce(function (a, s) { return a + ped[s]; }, 0) + ' unidades';
  }
  function resumen() {
    var ks = Object.keys(ped), uds = 0, ul = $('dvLineas');
    ul.innerHTML = '';
    ks.forEach(function (s) {
      var p = porSlug[s], n = ped[s]; uds += n;
      var li = document.createElement('li');
      li.innerHTML = '<span><b>' + n + ' ×</b> ' + p.n + '</span><button type="button" aria-label="Quitar ' + p.n.replace(/"/g, '') + '">×</button>';
      li.querySelector('button').addEventListener('click', function () { delete ped[s]; guardar(ped); lista(); resumen(); });
      ul.appendChild(li);
    });
    if (!ks.length) ul.innerHTML = '<li class="dv-vacio">Aún no has añadido nada. Busca arriba o pulsa + en cualquier producto.</li>';
    $('dvNum').textContent = ks.length + (ks.length === 1 ? ' referencia' : ' referencias') + ' · ' + uds + ' uds.';
    $('dvGuardar').disabled = !ks.length;
    $('dvBarra').hidden = !ks.length; $('dvBarraN').textContent = uds + ' uds.';
    var wa = $('dvWa'), ml = $('dvMail');
    if (ks.length) {
      wa.href = 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent(texto_pedido()); wa.removeAttribute('aria-disabled');
      ml.href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent('Pedido' + (tienda.value.trim() ? ' de ' + tienda.value.trim() : '')) + '&body=' + encodeURIComponent(texto_pedido()); ml.removeAttribute('aria-disabled');
    } else { [wa, ml].forEach(function (a) { a.href = '#'; a.setAttribute('aria-disabled', 'true'); }); }
    $('dvAviso').textContent = '';
  }
  [$('dvWa'), $('dvMail')].forEach(function (a) { a.addEventListener('click', function (e) { if (this.getAttribute('aria-disabled')) e.preventDefault(); }); });
  $('dvGuardar').addEventListener('click', function () {
    if (!escribir(HAB, ped)) return;
    $('dvHabitual').hidden = false;
    $('dvAviso').textContent = 'Guardado. La próxima vez pulsa «Repetir mi pedido de siempre».';
  });
  $('dvRepetir').addEventListener('click', function () {
    var h = leer(HAB, '{}'); ped = {};
    Object.keys(h).forEach(function (s) { if (porSlug[s]) ped[s] = h[s]; });
    guardar(ped); lista(); resumen();
  });
  $('dvVaciar').addEventListener('click', function () { ped = {}; guardar(ped); lista(); resumen(); });
  if (Object.keys(leer(HAB, '{}')).length) $('dvHabitual').hidden = false;
  lista(); resumen();
})();
