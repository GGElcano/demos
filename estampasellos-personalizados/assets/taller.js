/* Estampasellos (30-nov-2026) · «Pruébalo antes de pedirlo»: el cliente escribe los nombres y la fecha y ve al momento
   cómo quedan en la etiqueta del sello, en el nombre de madera (sus tres acabados) o en la tapa de la caja de las copas.
   Lo escrito va a la línea del carrito. El resto de productos con «Nombre»/«Fecha» llevan esos campos en la ficha.
   Datos: es-datos.js (sale de su web). Sin almacenamiento salvo la cesta de la muestra. */
(function () {
  var D = window.ES_DATOS; if (!D) return;
  var CLAVE = 'cesta-estampasellos';
  var NS = 'http://www.w3.org/2000/svg';
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var enFicha = /\/producto\//.test(location.pathname);
  var pref = enFicha ? '../' : '';
  var por = {}; ['sellos', 'madera', 'copas'].forEach(function (k) { D[k].forEach(function (x) { x.k = k; por[x.s] = x; }); });
  var n = 0; var uid = function () { n += 1; return 'es' + n; };

  function fechaTxt(v) { if (!v) return ''; var p = v.split('-'); return (+p[2]) + ' ' + MESES[+p[1] - 1] + ' ' + p[0]; }
  function leerCesta() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardarCesta(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { /* sin almacenamiento: la cesta no se guarda */ }
    var t = c.reduce(function (s, x) { return s + (x.cant || 1); }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = t; if (t) el.removeAttribute('hidden'); });
  }
  /* encoge el texto SVG hasta que quepa en `ancho` */
  function encaja(t, base, ancho) {
    t.setAttribute('font-size', base);
    try { var w = t.getComputedTextLength(); if (w > ancho) t.setAttribute('font-size', Math.max(12, base * ancho / w)); } catch (e) { /* aún sin pintar */ }
  }
  function festoneado(cx, cy, r, ondas, amp) {
    var d = '', pasos = ondas * 8;
    for (var i = 0; i <= pasos; i += 1) {
      var a = i / pasos * Math.PI * 2, rr = r + amp * Math.abs(Math.sin(a * ondas / 2));
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  var CORAZON = 'M0,8 C-14,-6 -26,4 -18,16 L0,34 L18,16 C26,4 14,-6 0,8Z';

  /* ── vistas ── */
  var VISTA = {
    sello: function (id, x) {
      var sub = x.c === 'comunion' ? 'Mi Primera Comunión' : (x.c === 'bautizo' ? 'Mi Bautizo' : '');
      return '<svg class="es-svg" viewBox="0 0 400 400" role="img" aria-label="Vista previa de la etiqueta con tu sello">' +
        '<defs><filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.8"/></filter>' +
        '<filter id="' + id + 's"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-opacity=".35"/></filter></defs>' +
        '<path d="' + festoneado(200, 200, 176, 22, 12) + '" fill="#F4EEE2" filter="url(#' + id + 's)"/><circle cx="200" cy="40" r="6" fill="#2a2a2a" opacity=".85"/>' +
        '<g filter="url(#' + id + 'f)" fill="#2b2b2b" stroke="none">' +
          '<circle cx="200" cy="205" r="138" fill="none" stroke="#2b2b2b" stroke-width="2.6"/>' +
          '<circle cx="200" cy="205" r="127" fill="none" stroke="#2b2b2b" stroke-width="3.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>' +
          (sub ? '<text x="200" y="134" text-anchor="middle" font-family="Great Vibes,cursive" font-size="22">' + sub + '</text>' : '') +
          (x.dos
            ? '<text data-v="n1" x="200" y="172" text-anchor="middle" font-family="Great Vibes,cursive"></text><text x="200" y="210" text-anchor="middle" font-family="Great Vibes,cursive" font-size="34">&amp;</text><text data-v="n2" x="200" y="256" text-anchor="middle" font-family="Great Vibes,cursive"></text>'
            : '<text data-v="n1" x="200" y="222" text-anchor="middle" font-family="Great Vibes,cursive"></text>') +
          '<text data-v="f" x="200" y="' + (x.dos ? 296 : 284) + '" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="600" font-size="15" letter-spacing="2.2"></text>' +
        '</g></svg>';
    },
    madera: function (id, x) {
      var prof = x.a === 'grueso' ? 10 : (x.a === 'neon' ? 5 : 4), capas = '';
      for (var i = prof; i > 0; i -= 1) capas += '<use href="#' + id + 'b" x="' + (i * .7) + '" y="' + i + '" fill="#9C774A" stroke="#9C774A"/>';
      var base = x.a === 'neon' ? 'stroke-width="30" stroke-linejoin="round"' : 'stroke-width="3" stroke-linejoin="round"';
      var color = x.a === 'grueso' ? '#E7CDA0' : '#DDBB8C';
      return '<svg class="es-svg es-svg--madera" viewBox="0 0 640 280" role="img" aria-label="Vista previa del nombre de madera">' +
        '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="' + color + '"/><stop offset=".5" stop-color="#EBD3A8"/><stop offset="1" stop-color="' + color + '"/></linearGradient>' +
        '<filter id="' + id + 's"><feDropShadow dx="4" dy="12" stdDeviation="9" flood-opacity=".45"/></filter>' +
        '</defs><g opacity="0"><text id="' + id + 'b" data-v="n1" x="320" y="185" text-anchor="middle" font-family="Pacifico,cursive" ' + base + '></text></g>' +
        '<g filter="url(#' + id + 's)">' + capas + '<use href="#' + id + 'b" fill="url(#' + id + 'g)" stroke="url(#' + id + 'g)"/>' +
        (x.a === 'neon' ? '<use href="#' + id + 'b" fill="#A3195B" stroke="none" stroke-width="0"/>' : '') + '</g></svg>';
    },
    copas: function (id) {
      var vetas = ''; for (var i = 0; i < 16; i += 1) vetas += '<path d="M20,' + (30 + i * 19) + ' C160,' + (24 + i * 19 + (i % 3) * 6) + ' 360,' + (36 + i * 19 - (i % 2) * 7) + ' 500,' + (28 + i * 19) + '" stroke="#B08A5A" stroke-width="' + (i % 4 ? .8 : 1.6) + '" fill="none" opacity=".35"/>';
      return '<svg class="es-svg" viewBox="0 0 520 360" role="img" aria-label="Vista previa de la tapa de la caja grabada">' +
        '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAD3AE"/><stop offset=".55" stop-color="#E2C59A"/><stop offset="1" stop-color="#D5B486"/></linearGradient>' +
        '<filter id="' + id + 'q"><feGaussianBlur stdDeviation=".35"/></filter><filter id="' + id + 's"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-opacity=".4"/></filter></defs>' +
        '<g filter="url(#' + id + 's)"><rect x="14" y="14" width="492" height="332" rx="6" fill="url(#' + id + 'g)"/></g>' + vetas +
        '<rect x="14" y="14" width="492" height="332" rx="6" fill="none" stroke="#BE9A6A" stroke-width="2"/><circle cx="260" cy="38" r="9" fill="#7A5A35" opacity=".55"/>' +
        '<g fill="#6A3F1D" filter="url(#' + id + 'q)">' +
          '<text data-v="nn" x="260" y="122" text-anchor="middle" font-family="Great Vibes,cursive"></text>' +
          '<g transform="translate(236 150) scale(1.5)" fill="none" stroke="#6A3F1D" stroke-width="2.6"><path d="' + CORAZON + '"/></g>' +
          '<g transform="translate(284 156) scale(1.5)" fill="none" stroke="#6A3F1D" stroke-width="2.6"><path d="' + CORAZON + '"/></g>' +
          '<text data-v="f" x="260" y="286" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="600" font-size="22" letter-spacing="1.5"></text>' +
        '</g></svg>';
    }
  };
  var EJ = { n1: 'Laura', n2: 'José', nn: 'Laura y José', f: '2026-07-18' };

  /* ── campos que pide cada cosa ── */
  function camposDe(x) {
    if (x.k === 'sello') return (x.dos ? [['n1', 'Nombre de uno', 14], ['n2', 'Nombre del otro', 14]] : [['n1', 'Nombre', 16]]).concat(x.f ? [['f', 'Fecha', 0]] : []);
    if (x.k === 'madera') return [['n1', 'Nombre', 12]];
    return [['n1', 'Nombre de uno', 14], ['n2', 'Nombre del otro', 14], ['f', 'Fecha', 0]];
  }

  /* Monta la vista y los mandos de `x` en `caja`. `lista` = otros modelos para elegir (solo en la portada). */
  function montar(caja, x, lista) {
    if (x.k === 'sellos') x.k = 'sello';
    var id = uid(), e = {};
    var campos = camposDe(x);
    caja.innerHTML =
      '<div class="es-escena es-escena--' + x.k + (x.k === 'madera' ? ' es-escena--' + x.a : '') + '">' + VISTA[x.k](id, x) +
        (x.k === 'sello' ? '<figure class="es-modelo"><img src="' + pref + esc(x.i) + '" alt="' + esc(x.n) + '" width="96" height="96"><figcaption>Tu modelo</figcaption></figure>' : '') + '</div>' +
      '<div class="es-mandos">' + (lista || '') +
        '<p class="es-prod"><b>' + esc(x.n) + '</b><span>' + eur(x.p) + '</span></p>' +
        campos.map(function (c) {
          return '<label class="es-campo"><span>' + c[1] + '</span>' + (c[2]
            ? '<input type="text" maxlength="' + c[2] + '" autocomplete="off" data-c="' + c[0] + '" placeholder="' + (c[0] === 'n2' ? 'José' : 'Laura') + '">'
            : '<input type="date" data-c="' + c[0] + '">') + '</label>';
        }).join('') +
        (x.k === 'sello' ? '<p class="es-nota">El dibujo es el de tu modelo, como en la foto. Aquí ves cómo quedan tus nombres y la fecha.</p>' : '') +
        (enFicha ? '' : '<div class="es-acciones"><button type="button" class="btn-carrito" data-es-anadir>Añadir al carrito</button><a class="es-ver" href="producto/' + esc(x.s) + '.html">Ver la ficha</a></div>') +
        '<p class="es-aviso" data-es-aviso aria-live="polite"></p></div>';
    var svg = caja.querySelector('svg'), q = function (s) { return caja.querySelector(s); };
    function pintar() {
      var t = function (k) { return svg.querySelector('[data-v="' + k + '"]'); };
      var v = function (k) { return e[k] || EJ[k]; };
      var ej = !campos.some(function (c) { return e[c[0]]; });
      svg.classList.toggle('es-ejemplo', ej);
      if (x.k === 'sello') {
        encaja(t('n1'), x.dos ? 50 : 60, 210);
        t('n1').textContent = v('n1'); encaja(t('n1'), x.dos ? 50 : 60, 210);
        if (x.dos) { t('n2').textContent = v('n2'); encaja(t('n2'), 50, 210); }
        t('f').textContent = x.f ? fechaTxt(v('f')).toUpperCase() : '';
      } else if (x.k === 'madera') {
        t('n1').textContent = v('n1'); encaja(t('n1'), x.a === 'grueso' ? 150 : 130, 560);
      } else {
        t('nn').textContent = e.n1 || e.n2 ? (e.n1 || '…') + ' y ' + (e.n2 || '…') : EJ.nn; encaja(t('nn'), 60, 400);
        t('f').textContent = fechaTxt(v('f'));
      }
    }
    caja.addEventListener('input', function (ev) { var c = ev.target.dataset.c; if (c) { e[c] = ev.target.value.trim(); pintar(); } });
    function anadir() {
      var aviso = q('[data-es-aviso]');
      var falta = campos.filter(function (c) { return !e[c[0]]; }).map(function (c) { return c[1].toLowerCase(); });
      if (falta.length) { aviso.textContent = 'Te falta: ' + falta.join(', ') + '.'; aviso.classList.add('es-mal'); return false; }
      var partes = [];
      if (x.k === 'madera') partes.push('Nombre «' + e.n1 + '»');
      else partes.push((e.n2 ? 'Nombres «' + e.n1 + (x.k === 'copas' ? ' y ' : ' & ') + e.n2 + '»' : 'Nombre «' + e.n1 + '»'));
      if (e.f) partes.push('Fecha ' + fechaTxt(e.f));
      var cantEl = enFicha && document.querySelector('[data-cant]'); var cant = Math.max(1, +(cantEl && cantEl.value) || 1);
      var c = leerCesta(), lid = x.s + '::' + partes.join('::'), ya = c.filter(function (l) { return l.id === lid; })[0];
      if (ya) ya.cant += cant; else c.push({ id: lid, nombre: x.n + ' · ' + partes.join(' · '), img: x.i, precio: x.p.toFixed(2).replace('.', ','), cant: cant });
      guardarCesta(c); aviso.classList.remove('es-mal');
      var ok = 'Añadido al carrito. <a href="' + pref + 'cesta.html">Ver el carrito</a>', av2 = document.querySelector('[data-aviso-cesta]');
      if (enFicha && av2) { aviso.textContent = ''; av2.innerHTML = ok; } else aviso.innerHTML = ok;
      return true;
    }
    var b = q('[data-es-anadir]'); if (b) b.addEventListener('click', anadir);
    pintar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pintar);
    return { anadir: anadir };
  }

  /* Campos sueltos (tazas, perchas, llaveros…): lo mismo que pide su web, pero llega entero al carrito. */
  function montarCampos(caja, s, nombres) {
    caja.innerHTML = nombres.map(function (c, i) {
      return '<label class="es-campo"><span>' + esc(c) + '</span>' + (c === 'Fecha' ? '<input type="date" data-i="' + i + '">' : '<input type="text" maxlength="40" autocomplete="off" data-i="' + i + '">') + '</label>';
    }).join('') + '<p class="es-aviso" data-es-aviso aria-live="polite"></p>';
    return {
      anadir: function () {
        var v = Array.prototype.map.call(caja.querySelectorAll('input'), function (el) { return el.value.trim(); });
        var aviso = caja.querySelector('[data-es-aviso]');
        var falta = nombres.filter(function (c, i) { return !v[i]; });
        if (falta.length) { aviso.textContent = 'Te falta: ' + falta.join(', ').toLowerCase() + '.'; aviso.classList.add('es-mal'); return false; }
        var partes = nombres.map(function (c, i) { return c === 'Fecha' ? 'Fecha ' + fechaTxt(v[i]) : c + ' «' + v[i] + '»'; });
        var btn = document.querySelector('[data-anadir]'), cantEl = document.querySelector('[data-cant]'), cant = Math.max(1, +(cantEl && cantEl.value) || 1);
        var c = leerCesta(), lid = s + '::' + partes.join('::'), ya = c.filter(function (l) { return l.id === lid; })[0];
        if (ya) ya.cant += cant; else c.push({ id: lid, nombre: btn.dataset.nombre + ' · ' + partes.join(' · '), img: btn.dataset.img, precio: btn.dataset.precio, cant: cant });
        guardarCesta(c); aviso.textContent = ''; aviso.classList.remove('es-mal');
        var av2 = document.querySelector('[data-aviso-cesta]'); if (av2) av2.innerHTML = 'Añadido al carrito. <a href="../cesta.html">Ver el carrito</a>';
        return true;
      }
    };
  }

  /* ── Portada: pestañas + elegir modelo ── */
  var panel = document.querySelector('[data-es-portada]');
  if (panel) {
    var tab = 'sello';
    var lista = function (k, sel) {
      var xs = k === 'sello' ? D.sellos : D[k];
      return '<div class="es-elige es-elige--' + k + '" role="group" aria-label="Elige el modelo">' + xs.map(function (x) {
        var et = k === 'madera' ? (x.a === 'neon' ? 'Tipo neón' : (x.a === 'grueso' ? 'Grueso' : 'Fino')) : (k === 'copas' ? x.n.replace('Copas ', '') : '');
        return '<button type="button" data-s="' + esc(x.s) + '" aria-pressed="' + (x.s === sel) + '" title="' + esc(x.n) + '"><img src="' + esc(x.i) + '" alt="' + esc(x.n) + '" loading="lazy" width="84" height="84">' + (et ? '<span>' + esc(et) + ' · <b>' + eur(x.p) + '</b></span>' : '') + '</button>';
      }).join('') + '</div>';
    };
    var elegir = function (s) {
      var x = por[s];
      montar(panel, x, lista(x.k === 'sellos' ? 'sello' : x.k, s));
      var sel = panel.querySelector('.es-elige [aria-pressed="true"]'); if (sel && sel.scrollIntoView && panel.dataset.listo) sel.scrollIntoView({ block: 'nearest', inline: 'center' });
      panel.dataset.listo = '1';
    };
    var abrir = function (t) {
      tab = t;
      Array.prototype.forEach.call(document.querySelectorAll('.es-pestanas [data-tab]'), function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); if (b.dataset.tab === t) panel.setAttribute('aria-labelledby', b.id); });
      elegir((t === 'sello' ? D.sellos : D[t])[0].s);
    };
    document.querySelector('.es-pestanas').addEventListener('click', function (ev) { var b = ev.target.closest('[data-tab]'); if (b) abrir(b.dataset.tab); });
    panel.addEventListener('click', function (ev) { var b = ev.target.closest('.es-elige button'); if (b) elegir(b.dataset.s); });
    abrir('sello');
  }

  /* ── Ficha: la misma vista sobre la ficha del producto; el botón de siempre añade CON lo escrito ── */
  var cajaF = document.querySelector('[data-es-ficha]');
  if (cajaF) {
    var s = cajaF.dataset.s, api = null;
    if (cajaF.dataset.esFicha === 'campos' && D.campos[s]) api = montarCampos(cajaF, s, D.campos[s]);
    else if (por[s]) { cajaF.classList.add('es-ficha--vista'); api = montar(cajaF, por[s], ''); }
    var btn = document.querySelector('[data-anadir]');
    if (api && btn) btn.addEventListener('click', function (ev) { ev.stopImmediatePropagation(); var ok = api.anadir(); if (!ok) { var a = document.querySelector('[data-aviso-cesta]'); if (a) a.textContent = (cajaF.querySelector('[data-es-aviso]') || {}).textContent || ''; } }, true);
  }
})();
