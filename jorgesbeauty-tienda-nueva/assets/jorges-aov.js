/* Jorge's (15-dic-2026): piezas para subir el pedido medio. Solo precios y productos reales; sin descuentos inventados.
   Ficha: cuánto falta para el envío gratis contando este producto + «Complétalo» con 3 productos de su sección.
   Carrito: «Llega al envío gratis» con productos cuyo precio cubre lo que falta.
   Datos en window.JB_AOV (jorges-aov-datos.js). La cesta es la misma de tienda.js (localStorage, mismo formato). */
(function () {
  var D = window.JB_AOV; if (!D) return;
  var CLAVE = 'cesta-' + D.id;
  var enFicha = /\/producto\//.test(location.pathname), pref = enFicha ? '../' : '';
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardar(c) { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) {} contador(); }
  function num(s) { var v = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; }
  function eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function subtotal() { return leer().reduce(function (a, x) { return a + num(x.precio) * x.cant; }, 0); }
  function contador() {
    var n = leer().reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
  }
  function anadir(p) {
    var c = leer(), ya = c.filter(function (x) { return x.id === p.s; })[0];
    if (ya) ya.cant += 1; else c.push({ id: p.s, nombre: p.n, img: p.i, precio: p.p, cant: 1 });
    guardar(c);
  }
  function tarjeta(p, boton) {
    return '<div class="jb-mini"><a href="' + pref + 'producto/' + p.s + '.html" class="jb-mini-foto"><img src="' + pref + p.i + '" alt="" width="80" height="80" loading="lazy"></a>' +
      '<div class="jb-mini-txt"><a href="' + pref + 'producto/' + p.s + '.html">' + esc(p.n) + '</a><b>' + p.p + ' €</b></div>' +
      '<button type="button" class="jb-mini-btn" data-jb-add="' + p.s + '">' + boton + '</button></div>';
  }
  function barra(falta) {
    var pc = Math.max(0, Math.min(100, (D.envio - falta) / D.envio * 100));
    return '<div class="jb-envio-barra"><i style="width:' + pc + '%"></i></div>';
  }
  var porSlug = {}; Object.keys(D.pools).forEach(function (k) { D.pools[k].forEach(function (p) { porSlug[p.s] = p; }); }); (D.cubre || []).forEach(function (p) { porSlug[p.s] = p; });

  /* ── FICHA ── */
  var btn = document.querySelector('[data-anadir]');
  if (btn && enFicha) {
    var slug = btn.dataset.slug, cat = D.cat[slug], precioEl = document.querySelector('[data-precio]');
    var caja = document.createElement('div'); caja.className = 'jb-aov';
    var compra = document.querySelector('.gg-compra'); var aviso = document.querySelector('[data-aviso-cesta]');
    (aviso || compra).insertAdjacentElement('afterend', caja);
    var sug = (D.pools[D.complementa[cat] || cat] || []).filter(function (p) { return p.s !== slug; }).slice(0, 3);
    var pinta = function () {
      var yaEnCesta = leer().some(function (x) { return x.id === slug || x.id.indexOf(slug + '::') === 0; });
      var este = yaEnCesta ? 0 : num(precioEl ? precioEl.textContent : btn.dataset.precio);
      var falta = D.envio - subtotal() - este;
      var html = '<div class="jb-envio">' + (falta > 0 ? (yaEnCesta ? 'Te faltan ' : 'Con este producto, te faltan ') + '<b>' + eur(falta) + '</b> para el envío gratis.' : '<b>' + (yaEnCesta ? 'Tu pedido' : 'Con este producto, tu pedido') + ' va con envío gratis.</b>') + barra(Math.max(0, falta)) + '</div>';
      if (sug.length) {
        var suma = sug.reduce(function (a, p) { return a + num(p.p); }, 0);
        html += '<div class="jb-completa"><p class="jb-completa-tit">Complétalo con</p>' + sug.map(function (p) { return tarjeta(p, '+ Añadir'); }).join('') +
          '<button type="button" class="jb-completa-todo" data-jb-todo>Añadir los ' + sug.length + ' al carrito · ' + eur(suma) + '</button></div>';
      }
      caja.innerHTML = html;
    };
    pinta();
    caja.addEventListener('click', function (e) {
      var b = e.target.closest('[data-jb-add]');
      if (b) { anadir(porSlug[b.dataset.jbAdd]); b.textContent = 'Añadido ✓'; b.disabled = true; setTimeout(pinta, 900); return; }
      if (e.target.closest('[data-jb-todo]')) { sug.forEach(anadir); pinta(); var t = caja.querySelector('[data-jb-todo]'); if (t) { t.textContent = 'Añadidos al carrito ✓'; t.disabled = true; } }
    });
    btn.addEventListener('click', function () { setTimeout(pinta, 50); });
    var vars = document.querySelector('[data-variantes]'); if (vars) vars.addEventListener('click', function () { setTimeout(pinta, 50); });
  }

  /* ── CARRITO ── */
  var tabla = document.querySelector('[data-cesta-tabla]');
  if (tabla && !enFicha) {
    var zona = document.createElement('section'); zona.className = 'jb-llega';
    var tot = document.querySelector('[data-cesta-tot]'); (tot || tabla).insertAdjacentElement('afterend', zona);
    var pintaC = function () {
      var c = leer(); if (!c.length) { zona.innerHTML = ''; return; }
      var dentro = {}; c.forEach(function (x) { dentro[x.id.split('::')[0]] = 1; });
      var falta = D.envio - subtotal();
      var cats = {}; c.forEach(function (x) { var k = D.cat[x.id.split('::')[0]]; if (k) cats[k] = 1; });
      var mismaSec = function (p) { return cats[D.cat[p.s]] ? 0 : 1; };
      var libre = function (p) { return !dentro[p.s]; };
      var comp = []; Object.keys(cats).forEach(function (k) { (D.pools[D.complementa[k] || k] || []).forEach(function (p) { if (libre(p) && comp.indexOf(p) < 0) comp.push(p); }); });
      var lista, titulo, texto;
      if (falta > 0) {
        // los que ya cubren lo que falta: primero de las secciones que tiene en el carrito, y de ahí el más barato
        var cubren = (D.cubre || []).concat(comp).filter(function (p) { return libre(p) && num(p.p) >= falta; })
          .sort(function (a, b) { return mismaSec(a) - mismaSec(b) || num(a.p) - num(b.p); });
        if (cubren.length) { lista = cubren.slice(0, 4); titulo = 'Te faltan ' + eur(falta) + ' para el envío gratis'; texto = 'Con cualquiera de estos tu pedido ya va con envío gratis.'; }
        else { lista = comp.slice(0, 4); titulo = 'Te faltan ' + eur(falta) + ' para el envío gratis'; texto = 'Estos te acercan: suelen ir con lo que llevas.'; }
      } else {
        lista = comp.filter(function (p) { return num(p.p) <= 10; }).slice(0, 4); titulo = 'Para la próxima reposición'; texto = 'Pequeños que suelen ir con lo que llevas.';
      }
      if (!lista.length) { zona.innerHTML = ''; return; }
      zona.innerHTML = '<h2>' + titulo + '</h2><p>' + texto + '</p><div class="jb-llega-fila">' + lista.map(function (p) { return tarjeta(p, 'Añadir'); }).join('') + '</div>';
    };
    pintaC();
    zona.addEventListener('click', function (e) {
      var b = e.target.closest('[data-jb-add]'); if (!b) return;
      anadir(porSlug[b.dataset.jbAdd]); location.reload();   // tienda.js repinta la cesta al cargar
    });
    document.addEventListener('click', function (e) { if (e.target.closest('[data-quitar]')) setTimeout(pintaC, 60); });
  }
})();
