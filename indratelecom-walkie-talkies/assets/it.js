(function () {
  'use strict';
  var CLAVE = 'cesta-indratelecom';
  var leer = function () { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } };
  var guardar = function (c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { return false; }
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
    return true;
  };
  var num = function (s) { var v = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  var eur = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var enCesta = function () { return leer().reduce(function (a, x) { return a + num(x.precio) * x.cant; }, 0); };

  var gal = document.querySelector('[data-it-galeria]'), fotoFicha = document.querySelector('[data-ficha-img]');
  if (gal && fotoFicha) {
    gal.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      fotoFicha.src = b.dataset.src;
      Array.prototype.forEach.call(gal.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  }

  var barra = document.querySelector('[data-it-envio]'), tablaCesta = document.querySelector('[data-cesta-filas]');
  if (!barra && tablaCesta) {
    barra = document.createElement('div');
    barra.className = 'it-envio it-envio-cesta-in'; barra.setAttribute('data-it-envio', '750'); barra.setAttribute('aria-live', 'polite');
    barra.innerHTML = '<p><span></span></p><div class="it-envio-barra"><i></i></div>';
    var t0 = document.querySelector('[data-cesta-tabla]') || tablaCesta.closest('table');
    if (t0 && t0.parentNode) t0.parentNode.insertBefore(barra, t0); else barra = null;
  }
  if (barra) {
    var UMBRAL = +barra.dataset.itEnvio || 750;
    var pintarBarra = function () {
      var t = enCesta(), falta = UMBRAL - t;
      barra.querySelector('i').style.width = Math.min(100, t / UMBRAL * 100) + '%';
      barra.querySelector('span').innerHTML = t <= 0 ? 'Envío gratis en pedidos de más de ' + UMBRAL + ' €.' :
        (falta >= 0 ? 'Te faltan <b>' + eur(Math.max(0.01, falta)) + '</b> para el envío gratis (pedidos de más de ' + UMBRAL + ' €).' : '<b>Tu pedido tiene el envío gratis.</b>');
    };
    pintarBarra();
    document.addEventListener('click', function () { setTimeout(pintarBarra, 30); });
  }

  var caja = document.querySelector('[data-it-elegidor]'), datosEl = document.getElementById('it-datos');
  if (!caja || !datosEl) return;
  var D = JSON.parse(datosEl.textContent);
  var R = { uso: '', con: 'radio', banda: 'no', agua: 'igual', orden: 'precio', n: 2 };
  var res = caja.querySelector('[data-it-res]'), aviso = caja.querySelector('[data-it-aviso]'), cuenta = caja.querySelector('[data-it-cuenta]');
  var elegido = null, recien = false;

  var marcar = function () {
    Array.prototype.forEach.call(caja.querySelectorAll('[data-q]'), function (b) {
      b.setAttribute('aria-pressed', String(R[b.dataset.q]) === b.dataset.v ? 'true' : 'false');
    });
    caja.querySelector('[data-it-paso="banda"]').hidden = R.con === 'poc';
    caja.querySelector('[data-it-n]').textContent = R.n;
    var u = D.usos.filter(function (x) { return x.id === R.uso; })[0];
    caja.querySelector('[data-it-uso-nota]').textContent = u && u.nota ? u.nota : '';
  };

  var encaja = function (p) {
    if (R.con === 'radio' && p.con === 'poc') return false;
    if (R.con === 'poc' && p.con === 'radio') return false;
    if (R.con === 'ambas' && p.con !== 'ambas') return false;
    if (R.con !== 'poc' && (R.banda === 'uhf' || R.banda === 'vhf') && p.banda.indexOf(R.banda) < 0) return false;
    return true;
  };
  var ordenar = function (a, b) {
    if (R.orden === 'bateria') return (b.bat || -1) - (a.bat || -1) || a.p - b.p;
    return a.p - b.p;
  };
  var porque = function (p) {
    var l = [];
    if (p.con === 'poc') l.push('PoC: habla por la red de datos con una plataforma Push to Talk');
    if (p.con === 'ambas') l.push('PoC y radio UHF en el mismo equipo');
    if (p.agua) l.push('En nuestra categoría de resistentes al agua');
    if (R.banda === 'uhf' && p.banda.indexOf('uhf') >= 0) l.push('UHF, como tus equipos');
    if (R.banda === 'vhf' && p.banda.indexOf('vhf') >= 0) l.push('VHF, como tus equipos');
    return l;
  };
  var tarjeta = function (p, k) {
    var datos = p.datos.slice(0, 4).map(function (d) { return '<li><span>' + esc(d[0]) + '</span><b>' + esc(d[1]) + '</b></li>'; }).join('');
    var pq = porque(p).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var sel = elegido === p.s;
    return '<article class="it-mod' + (k === 0 ? ' it-mod-1' : '') + (sel ? ' it-mod-sel' : '') + '" data-s="' + esc(p.s) + '">' +
      (k === 0 ? '<p class="it-mod-eti">' + (R.orden === 'bateria' ? 'El de más batería publicada' : 'El que mejor encaja por precio') + '</p>' : '') +
      '<a class="it-mod-foto" href="producto/' + esc(p.s) + '.html"><img src="' + esc(p.img) + '" alt="' + esc(p.n) + '" width="160" height="160" loading="lazy"></a>' +
      '<div class="it-mod-txt"><p class="it-mod-cat">' + esc(p.catn) + '</p><h3><a href="producto/' + esc(p.s) + '.html">' + esc(p.n) + '</a></h3>' +
      '<p class="it-mod-precio"><b>' + eur(p.p) + '</b>' + (p.antes ? ' <s>' + eur(p.antes) + '</s>' : '') + ' <small>IVA incluido · la unidad</small></p>' +
      (pq ? '<ul class="it-mod-pq">' + pq + '</ul>' : '') + '<ul class="it-mod-datos">' + datos + '</ul>' +
      '<div class="it-mod-acc"><button type="button" class="it-btn" data-it-add="' + esc(p.s) + '">Añadir ' + R.n + ' al carrito · ' + eur(p.p * R.n) + '</button>' +
      '<a class="it-link" href="producto/' + esc(p.s) + '.html">Ver la ficha</a></div></div></article>';
  };

  var pintar = function () {
    marcar(); recien = false;
    var todos = D.productos.filter(encaja);
    var sinAgua = false, lista = todos;
    if (R.agua === 'si') {
      lista = todos.filter(function (p) { return p.agua; });
      if (!lista.length) { lista = todos; sinAgua = true; }
    }
    lista = lista.slice().sort(ordenar);
    var sinBanda = (R.con !== 'poc' && (R.banda === 'uhf' || R.banda === 'vhf')) ?
      D.productos.filter(function (p) { return p.con !== 'poc' && !p.banda.length && (R.con !== 'ambas' || p.con === 'ambas') && (R.agua !== 'si' || sinAgua || p.agua); }).length : 0;
    var notas = [];
    if (sinAgua) notas.push('Ninguno de estos modelos está en nuestra categoría de resistentes al agua. Te enseñamos los que encajan en lo demás: pregúntanos por su protección antes de comprar.');
    if (sinBanda) notas.push(sinBanda + (sinBanda === 1 ? ' modelo no tiene' : ' modelos no tienen') + ' la banda publicada en su ficha y no salen aquí: si quieres, te lo confirmamos.');
    if (R.banda === 'nose' && R.con !== 'poc') notas.push('Antes de comprar, mándanos el modelo de tus equipos y te decimos cuál es compatible.');
    if (!lista.length) {
      res.innerHTML = '<p class="it-vacio">Con estas respuestas no tenemos un modelo publicado. Cuéntanos tu caso y te ayudamos a elegir.</p>';
      cuenta.textContent = '0 modelos';
    } else {
      if (!elegido || !lista.some(function (p) { return p.s === elegido; })) elegido = lista[0].s;
      var top = lista.slice(0, 3);
      var resto = lista.slice(3);
      res.innerHTML = top.map(tarjeta).join('') +
        (resto.length ? '<details class="it-mas"><summary>Ver los otros ' + resto.length + ' que también encajan</summary><div class="it-mas-in">' +
          resto.map(function (p) { return '<a href="producto/' + esc(p.s) + '.html"><img src="' + esc(p.img) + '" alt="" width="64" height="64" loading="lazy"><span>' + esc(p.n) + '</span><b>' + eur(p.p) + '</b></a>'; }).join('') + '</div></details>' : '');
      cuenta.textContent = lista.length + (lista.length === 1 ? ' modelo encaja' : ' modelos encajan');
    }
    var ir = caja.querySelector('[data-it-ir]');
    if (ir) ir.textContent = lista.length ? 'Ver tus modelos (' + lista.length + ')' : 'Ver qué te proponemos';
    caja.querySelector('[data-it-notas]').innerHTML = notas.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    envio();
  };

  var envio = function () {
    var p = D.productos.filter(function (x) { return x.s === elegido; })[0];
    var t = enCesta() + (p && !recien ? p.p * R.n : 0), falta = D.envio_gratis - t;
    var el = caja.querySelector('[data-it-envio-txt]');
    caja.querySelector('[data-it-envio-bar]').style.width = Math.min(100, t / D.envio_gratis * 100) + '%';
    if (recien) { el.innerHTML = 'En tu carrito: ' + eur(t) + '. ' + (falta >= 0 ? 'Te faltan <b>' + eur(Math.max(0.01, falta)) + '</b> para el envío gratis.' : '<b>Tu pedido tiene el envío gratis.</b>'); return; }
    caja.querySelector('[data-it-envio-bar]').style.width = Math.min(100, t / D.envio_gratis * 100) + '%';
    el.innerHTML = !p ? 'Envío gratis en pedidos de más de ' + D.envio_gratis + ' €.' : (falta >= 0 ?
      'Con ' + R.n + ' × ' + esc(p.n) + (enCesta() ? ' y lo que ya tienes en el carrito' : '') + ': ' + eur(t) + '. Te faltan <b>' + eur(Math.max(0.01, falta)) + '</b> para el envío gratis.' :
      'Con ' + R.n + ' × ' + esc(p.n) + (enCesta() ? ' y lo que ya tienes en el carrito' : '') + ': ' + eur(t) + '. <b>Envío gratis.</b>');
  };

  var mensaje = function () {
    var u = D.usos.filter(function (x) { return x.id === R.uso; })[0];
    var p = D.productos.filter(function (x) { return x.s === elegido; })[0];
    var t = { radio: 'radio directa (cerca, sin red de datos)', poc: 'PoC por la red de datos (lejos o en varios sitios)', ambas: 'las dos (PoC y radio)' };
    var b = { no: 'no, empiezo de cero', uhf: 'sí, en UHF', vhf: 'sí, en VHF', nose: 'sí, pero no sé la banda (os paso el modelo)' };
    return 'Hola, quiero ayuda para elegir walkies.\n' +
      '- Uso previsto: ' + (u ? u.n : 'sin decir') + '\n' +
      '- Cómo se van a hablar: ' + t[R.con] + '\n' +
      (R.con !== 'poc' ? '- Equipos que ya tengo: ' + b[R.banda] + '\n' : '') +
      '- Se van a mojar: ' + (R.agua === 'si' ? 'sí' : 'no importa') + '\n' +
      '- Cuántos equipos: ' + R.n + '\n' +
      (p ? '- Me interesa: ' + p.n + ' (' + eur(p.p) + ' la unidad)\n' : '');
  };

  caja.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]');
    if (b) {
      var q = b.dataset.q, v = b.dataset.v;
      R[q] = v;
      if (q === 'uso') {
        var u = D.usos.filter(function (x) { return x.id === v; })[0];
        if (u && u.con) R.con = u.con;
        if (u && u.agua) R.agua = u.agua;
      }
      elegido = null; aviso.textContent = '';
      pintar(); return;
    }
    if (e.target.closest('[data-it-menos]')) { R.n = Math.max(1, R.n - 1); pintar(); return; }
    if (e.target.closest('[data-it-mas]')) { R.n = Math.min(50, R.n + 1); pintar(); return; }
    var add = e.target.closest('[data-it-add]');
    if (add) {
      var p = D.productos.filter(function (x) { return x.s === add.dataset.itAdd; })[0];
      var c = leer(), ya = c.filter(function (x) { return x.id === p.s; })[0];
      if (ya) ya.cant += R.n; else c.push({ id: p.s, nombre: p.n, img: p.img, precio: p.p.toFixed(2).replace('.', ','), cant: R.n });
      aviso.innerHTML = guardar(c) ? 'Añadidos ' + R.n + ' × ' + esc(p.n) + ' al carrito. <a href="cesta.html">Ver el carrito</a>' : 'Tu navegador no deja guardar el carrito.';
      elegido = p.s; recien = true; envio(); return;
    }
    var art = e.target.closest('.it-mod');
    if (art && !e.target.closest('a')) {
      elegido = art.dataset.s;
      Array.prototype.forEach.call(caja.querySelectorAll('.it-mod'), function (x) { x.classList.toggle('it-mod-sel', x === art); });
      recien = false; envio(); return;
    }
    if (e.target.closest('[data-it-wa]')) { window.open('https://wa.me/' + D.wa + '?text=' + encodeURIComponent(mensaje()), '_blank', 'noopener'); return; }
    if (e.target.closest('[data-it-mail]')) { location.href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent('Ayuda para elegir walkies') + '&body=' + encodeURIComponent(mensaje()); }
  });
  pintar();
})();
