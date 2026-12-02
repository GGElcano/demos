/* DEBRAMEDIX (2-dic-2026): «Tu medidor y sus tiras» (portada), «Pedido profesional» (su página), galería de la ficha y
   el envío incluido en el carrito. Datos de su web, puestos por generar_config.py en los <script type="application/json">. */
(function () {
  'use strict';
  var CLAVE = 'cesta-debramedix';
  var leer = function () { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } };
  var guardar = function (c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { return false; }
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
    return true;
  };
  var eur = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var alCarrito = function (lineas) {           // lineas: [{s, n, f, img, p, cant}]
    var c = leer();
    lineas.forEach(function (l) {
      var id = l.s + (l.f ? '::' + l.f : ''), nombre = l.n + (l.f ? ' · ' + l.f : '');
      var ya = c.filter(function (x) { return x.id === id; })[0];
      if (ya) ya.cant += l.cant; else c.push({ id: id, nombre: nombre, img: l.img, precio: l.p.toFixed(2).replace('.', ','), cant: l.cant });
    });
    return guardar(c);
  };
  var textoLista = function (lineas) {
    return lineas.map(function (l) { return '- ' + (l.ref ? 'Ref. ' + l.ref + ' · ' : '') + l.n + (l.f ? ' · ' + l.f : '') + ' · x ' + l.cant; }).join('\n');
  };

  /* ── ficha: galería ── */
  var gal = document.querySelector('[data-dx-galeria]'), fotoFicha = document.querySelector('[data-ficha-img]');
  if (gal && fotoFicha) {
    gal.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      fotoFicha.src = b.dataset.src;
      Array.prototype.forEach.call(gal.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  }

  /* ── carrito: el envío va incluido en sus precios ── */
  var envio = document.querySelector('[data-envio]');
  if (envio) {
    var fijar = function () {
      if (envio.textContent !== 'Incluido en el precio') envio.textContent = 'Incluido en el precio';
      var t = document.querySelector('[data-total]'); if (t && / \+ envío$/.test(t.textContent)) t.textContent = t.textContent.replace(/ \+ envío$/, '');
    };
    fijar();
    new MutationObserver(fijar).observe(envio, { childList: true, characterData: true, subtree: true });
  }

  /* ── Tu medidor y sus tiras ── */
  var caja = document.querySelector('[data-dx-buscador]'), datosEl = document.getElementById('dx-datos');
  if (caja && datosEl) {
    var D = JSON.parse(datosEl.textContent), med = D.medidores[0], cant = {}, formato = {}, conMedidor = false;
    var lista = caja.querySelector('[data-dx-lista]'), res = caja.querySelector('[data-dx-res]'), tot = caja.querySelector('[data-dx-tot]'), aviso = caja.querySelector('[data-dx-aviso]');
    var fila = function (it, grupo) {
      var k = it.s, f = formato[k] || 0, op = it.ops[f], q = cant[k] || 0;
      var ops = it.ops.length > 1 ? '<div class="dx-ops" role="group" aria-label="Formato">' + it.ops.map(function (o, i) { return '<button type="button" data-op="' + i + '" aria-pressed="' + (i === f ? 'true' : 'false') + '">' + esc(o.f) + '</button>'; }).join('') + '</div>' : '';
      return '<div class="dx-it' + (q ? ' dx-it-on' : '') + '" data-k="' + esc(k) + '">' +
        '<a class="dx-it-foto" href="producto/' + esc(it.s) + '.html"><img src="' + esc(it.img) + '" alt="" width="72" height="72" loading="lazy"></a>' +
        '<div class="dx-it-txt">' + (it.para ? '<small>' + esc(it.para) + '</small>' : '') + '<a href="producto/' + esc(it.s) + '.html">' + esc(it.n) + '</a>' +
        (op.ref ? '<span class="dx-ref">Ref. ' + esc(op.ref) + '</span>' : '') + ops + '</div>' +
        '<div class="dx-it-der"><b>' + eur(op.p) + '</b><div class="dx-cant"><button type="button" data-mas="-1" aria-label="Quitar uno">−</button><span aria-live="polite">' + q + '</span><button type="button" data-mas="1" aria-label="Añadir uno">+</button></div></div></div>';
    };
    var todos = function () { var a = []; med.grupos.forEach(function (g) { a = a.concat(g.items); }); return a; };
    var lineas = function () {
      var l = [];
      if (conMedidor) { var m = med.m, o = m.ops[0]; l.push({ s: m.s, n: m.n, f: '', ref: o.ref, img: m.img, p: o.p, cant: 1 }); }
      todos().forEach(function (it) { var q = cant[it.s] || 0; if (!q) return; var o = it.ops[formato[it.s] || 0]; l.push({ s: it.s, n: it.n, f: it.ops.length > 1 ? o.f : '', ref: o.ref, img: it.img, p: o.p, cant: q }); });
      return l;
    };
    var resumen = function () {
      var l = lineas(), t = 0;
      res.innerHTML = l.length ? l.map(function (x) { t += x.p * x.cant; return '<p><span>' + x.cant + ' × ' + esc(x.n) + (x.f ? ' · ' + esc(x.f) : '') + '</span><b>' + eur(x.p * x.cant) + '</b></p>'; }).join('') : '<p class="dx-vacio">Marca con + lo que necesitas.</p>';
      tot.innerHTML = l.length ? '<span>Total</span><b>' + eur(t) + '</b><small>IVA y envío incluidos</small>' : '';
    };
    var pintar = function () {
      var m = med.m, o = m.ops[0];
      var h = '<div class="dx-med-cab"><img src="' + esc(m.img) + '" alt="" width="96" height="96"><div><h3><a href="producto/' + esc(m.s) + '.html">' + esc(m.n) + '</a></h3>' +
        (med.aviso ? '<p class="dx-aviso-med">' + esc(med.aviso) + '</p>' : '') + '<p>' + esc(med.incluye) + '</p>' +
        '<label class="dx-con"><input type="checkbox" data-dx-con' + (conMedidor ? ' checked' : '') + '> Añadir también el medidor (' + eur(o.p) + ')</label></div></div>';
      med.grupos.forEach(function (g) {
        h += '<div class="dx-grupo"><h4>' + esc(g.t) + '</h4><p class="dx-cita">' + esc(g.cita) + '</p>' + g.items.map(function (it) { return fila(it, g); }).join('') + '</div>';
      });
      if (med.ojo) h += '<p class="dx-ojo">' + esc(med.ojo) + '</p>';
      if (med.pregunta) h += '<p class="dx-preg">' + esc(med.pregunta) + ' <a href="https://wa.me/' + D.wa + '?text=' + encodeURIComponent('Hola, tengo un ' + med.n + ' y quería preguntar por sus tiras y recambios.') + '" target="_blank" rel="noopener">Preguntar por WhatsApp</a></p>';
      lista.innerHTML = h; resumen();
    };
    caja.querySelector('.dx-meds').addEventListener('click', function (e) {
      var b = e.target.closest('[data-med]'); if (!b) return;
      med = D.medidores.filter(function (m) { return m.id === b.dataset.med; })[0];
      Array.prototype.forEach.call(caja.querySelectorAll('[data-med]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      aviso.textContent = ''; pintar();
    });
    lista.addEventListener('click', function (e) {
      var it = e.target.closest('[data-k]'); if (!it) return;
      var k = it.dataset.k, b;
      if ((b = e.target.closest('[data-mas]'))) { cant[k] = Math.max(0, Math.min(99, (cant[k] || 0) + (+b.dataset.mas))); if (+b.dataset.mas > 0 && !cant[k]) cant[k] = 1; }
      else if ((b = e.target.closest('[data-op]'))) { formato[k] = +b.dataset.op; if (!cant[k]) cant[k] = 1; }
      else return;
      aviso.textContent = '';
      var foco = b.hasAttribute('data-mas') ? '[data-k="' + k + '"] [data-mas="' + b.dataset.mas + '"]' : '[data-k="' + k + '"] [data-op="' + b.dataset.op + '"]';
      pintar(); var f = lista.querySelector(foco); if (f) f.focus();
    });
    lista.addEventListener('change', function (e) { if (e.target.matches('[data-dx-con]')) { conMedidor = e.target.checked; resumen(); } });
    caja.querySelector('[data-dx-anadir]').addEventListener('click', function () {
      var l = lineas();
      if (!l.length) { aviso.textContent = 'Marca antes la cantidad de lo que necesitas.'; return; }
      var n = l.reduce(function (a, x) { return a + x.cant; }, 0);
      aviso.innerHTML = alCarrito(l) ? (n === 1 ? 'Añadido 1 producto' : 'Añadidos ' + n + ' productos') + ' al carrito. <a href="cesta.html">Ver el carrito</a>' : 'Tu navegador no deja guardar el carrito.';
    });
    caja.querySelector('[data-dx-pedidos]').addEventListener('click', function () {
      var l = lineas();
      if (!l.length) { aviso.textContent = 'Marca antes la cantidad de lo que necesitas.'; return; }
      location.href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent('Código de precio para farmacias / profesionales') + '&body=' + encodeURIComponent('Hola, querría mi código de precio para farmacias / profesionales para este pedido (' + med.n + '):\n\n' + textoLista(l) + '\n\nNombre y apellidos:\nEmpresa:\nTeléfono:\n');
    });
    pintar();
  }

  /* ── Pedido profesional ── */
  var ped = document.querySelector('[data-dx-pedido]'), pdEl = document.getElementById('dx-pedido-datos');
  if (ped && pdEl) {
    var PD = JSON.parse(pdEl.textContent), F = PD.filas, Q = {};
    var cont = ped.querySelector('[data-dx-filas]'), qIn = ped.querySelector('[data-dx-q]'), resP = ped.querySelector('[data-dx-res]'), totP = ped.querySelector('[data-dx-tot]'), avP = ped.querySelector('[data-dx-aviso]');
    var clave = function (r, i) { return r.ref || ('fila' + i); };
    var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var cat = '';
    cont.innerHTML = F.map(function (r, i) {
      var cab = r.c !== cat ? '<p class="dx-ped-cat">' + esc(r.c) + '</p>' : ''; cat = r.c;
      return cab + '<div class="dx-ped-fila" data-i="' + i + '" data-busca="' + esc(norm(r.ref + ' ' + r.n + ' ' + r.f + ' ' + r.c)) + '">' +
        '<img src="' + esc(r.img) + '" alt="" width="48" height="48" loading="lazy">' +
        '<div class="dx-ped-n"><span class="dx-ref">' + (r.ref ? 'Ref. ' + esc(r.ref) : 'Sin referencia en su web') + '</span><a href="producto/' + esc(r.s) + '.html">' + esc(r.n) + '</a>' + (r.f ? '<small>' + esc(r.f) + '</small>' : '') + '</div>' +
        '<b class="dx-ped-p">' + eur(r.p) + '</b>' +
        '<label class="dx-ped-c"><span class="dx-sr">Cantidad de ' + esc(r.n + (r.f ? ' ' + r.f : '')) + '</span><input type="number" inputmode="numeric" min="0" max="999" step="1" value="" placeholder="0" data-cant-i="' + i + '"></label></div>';
    }).join('') + '<p class="dx-ped-nada" data-dx-nada hidden>No hay ninguna referencia con eso. Prueba con otra palabra o pregúntanos.</p>';
    var lineasP = function () {
      var l = [];
      F.forEach(function (r, i) { var q = Q[clave(r, i)] || 0; if (q > 0) l.push({ s: r.s, n: r.n, f: r.f, ref: r.ref, img: r.img, p: r.p, cant: q }); });
      return l;
    };
    var resumenP = function () {
      var l = lineasP(), t = 0;
      resP.innerHTML = l.length ? l.map(function (x) { t += x.p * x.cant; return '<p><span>' + x.cant + ' × ' + (x.ref ? esc(x.ref) + ' · ' : '') + esc(x.n) + (x.f ? ' · ' + esc(x.f) : '') + '</span><b>' + eur(x.p * x.cant) + '</b></p>'; }).join('') : '<p class="dx-vacio">Escribe cantidades en la lista.</p>';
      totP.innerHTML = l.length ? '<span>Total a precio de tienda</span><b>' + eur(t) + '</b><small>IVA y envío incluidos. Tu precio profesional te lo da Pedidos.</small>' : '';
      Array.prototype.forEach.call(cont.querySelectorAll('.dx-ped-fila'), function (el) { var i = +el.dataset.i; el.classList.toggle('dx-it-on', (Q[clave(F[i], i)] || 0) > 0); });
    };
    cont.addEventListener('input', function (e) {
      var inp = e.target.closest('[data-cant-i]'); if (!inp) return;
      var i = +inp.dataset.cantI, v = Math.max(0, Math.min(999, parseInt(inp.value, 10) || 0));
      Q[clave(F[i], i)] = v; avP.textContent = ''; resumenP();
    });
    qIn.addEventListener('input', function () {
      var q = norm(qIn.value.trim()), vis = 0;
      Array.prototype.forEach.call(cont.querySelectorAll('.dx-ped-fila'), function (el) { var ok = !q || el.dataset.busca.indexOf(q) >= 0; el.hidden = !ok; if (ok) vis++; });
      Array.prototype.forEach.call(cont.querySelectorAll('.dx-ped-cat'), function (el) { el.hidden = !!q; });
      cont.querySelector('[data-dx-nada]').hidden = vis > 0;
    });
    ped.querySelector('[data-dx-aplicar]').addEventListener('click', function () {
      var txt = ped.querySelector('[data-dx-pegar]').value, ok = 0, mal = [];
      txt.split(/\n+/).forEach(function (ln) {
        ln = ln.trim(); if (!ln) return;
        var m = ln.match(/^([A-Za-z0-9-]+)\s*[x×:;,\s]\s*(\d+)\s*$/i) || ln.match(/^([A-Za-z0-9-]+)\s*$/);
        var ref = m ? m[1].toUpperCase() : '', n = m && m[2] ? +m[2] : 1;
        var i = -1; F.forEach(function (r, k) { if (r.ref && r.ref.toUpperCase() === ref) i = k; });
        if (i < 0) { mal.push(ln); return; }
        Q[clave(F[i], i)] = n; cont.querySelector('[data-cant-i="' + i + '"]').value = n; ok++;
      });
      ped.querySelector('[data-dx-pegar-res]').textContent = (ok ? ok + (ok === 1 ? ' referencia rellenada.' : ' referencias rellenadas.') : '') + (mal.length ? ' No encontramos: ' + mal.join(', ') + '.' : '');
      resumenP();
    });
    var datos = function () {
      return Array.prototype.map.call(ped.querySelectorAll('[data-dx-campo]'), function (el) { return el.dataset.dxCampo + ': ' + el.value.trim(); }).join('\n');
    };
    var cuerpo = function (l) { return 'Hola, os envío mi pedido y querría mi código de precio para farmacias / profesionales:\n\n' + textoLista(l) + '\n\n' + datos() + '\n'; };
    var hay = function () { var l = lineasP(); if (!l.length) { avP.textContent = 'Escribe antes alguna cantidad.'; return null; } return l; };
    ped.querySelector('[data-dx-mail]').addEventListener('click', function () { var l = hay(); if (!l) return; location.href = 'mailto:' + PD.mail + '?subject=' + encodeURIComponent('Pedido profesional desde la web') + '&body=' + encodeURIComponent(cuerpo(l)); });
    ped.querySelector('[data-dx-wa]').addEventListener('click', function () { var l = hay(); if (!l) return; window.open('https://wa.me/' + PD.wa + '?text=' + encodeURIComponent(cuerpo(l)), '_blank', 'noopener'); });
    ped.querySelector('[data-dx-anadir]').addEventListener('click', function () {
      var l = hay(); if (!l) return; var n = l.reduce(function (a, x) { return a + x.cant; }, 0);
      avP.innerHTML = alCarrito(l) ? (n === 1 ? 'Añadido 1 producto' : 'Añadidos ' + n + ' productos') + ' al carrito. <a href="cesta.html">Ver el carrito</a>' : 'Tu navegador no deja guardar el carrito.';
    });
    ped.querySelector('[data-dx-copiar]').addEventListener('click', function () {
      var l = hay(); if (!l) return; var t = cuerpo(l);
      var hecho = function () { avP.textContent = 'Lista copiada. Pégala en tu correo o en WhatsApp.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(hecho, function () { avP.textContent = 'No se pudo copiar: usa «Enviar a Pedidos por correo».'; });
      else avP.textContent = 'No se pudo copiar: usa «Enviar a Pedidos por correo».';
    });
    resumenP();
  }
})();
