/* Calzados Rivera · «Black Week en tu talla»: filtra el catálogo por la talla que sale en cada ficha de su web,
   guarda la talla elegida y la marca sola en cada zapato y en la tienda. Datos: cr-datos.js (window.CR_DATOS). */
(function () {
  var D = window.CR_DATOS; if (!D) return;
  var CLAVE = 'cr-mi-talla';
  var leer = function () { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
  var guardar = function (v) { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: sigue funcionando sin recordar */ } };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var num = function (t) { var n = parseFloat(String(t).replace(',', '.')); return isNaN(n) ? 999 : n; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var pref = /\/producto\//.test(location.pathname) ? '../' : '';
  var mia = leer();

  /* ── Portada: el buscador por talla ── */
  var caja = document.querySelector('[data-cr-quien]');
  if (caja) {
    var cajaT = document.querySelector('[data-cr-tallas]'), cajaTipo = document.querySelector('[data-cr-tipo]');
    var res = document.querySelector('[data-cr-res]'), rej = document.querySelector('[data-cr-rejilla]'), mas = document.querySelector('[data-cr-mas]');
    var todo = document.querySelector('[data-cr-todo]');
    var estado = { q: (mia && mia.q) || 'mujer', t: mia && mia.t, tipo: '' }, cuantos = 8;
    var conTalla = function (p) { return (p.ta || []).some(function (t) { return num(t) < 999; }); };
    var chip = function (val, txt, on) { return '<button type="button" role="radio" aria-checked="' + (on ? 'true' : 'false') + '" data-v="' + esc(val) + '">' + esc(txt) + '</button>'; };
    function tallasDe(q) {
      var s = {}; D.p.forEach(function (p) { if (p.q.indexOf(q) >= 0) (p.ta || []).forEach(function (t) { if (num(t) < 999) s[t] = 1; }); });
      return Object.keys(s).sort(function (a, b) { return num(a) - num(b); });
    }
    function pintar() {
      caja.innerHTML = Object.keys(D.quien).map(function (k) { return chip(k, D.quien[k], k === estado.q); }).join('');
      var ts = tallasDe(estado.q);
      if (ts.indexOf(estado.t) < 0) estado.t = null;
      cajaT.innerHTML = ts.map(function (t) { return chip(t, t, t === estado.t); }).join('');
      var lista = D.p.filter(function (p) { return p.q.indexOf(estado.q) >= 0 && conTalla(p) && (!estado.t || p.ta.indexOf(estado.t) >= 0); });
      var tipos = {}; lista.forEach(function (p) { tipos[p.t] = (tipos[p.t] || 0) + 1; });
      if (estado.tipo && !tipos[estado.tipo]) estado.tipo = '';
      cajaTipo.innerHTML = chip('', 'Todo (' + lista.length + ')', !estado.tipo) + Object.keys(D.tipo).filter(function (k) { return tipos[k]; })
        .map(function (k) { return chip(k, D.tipo[k] + ' (' + tipos[k] + ')', k === estado.tipo); }).join('');
      if (estado.tipo) lista = lista.filter(function (p) { return p.t === estado.tipo; });
      lista.sort(function (a, b) { return ((b.a ? (b.a - b.p) / b.a : 0) - (a.a ? (a.a - a.p) / a.a : 0)); });
      res.innerHTML = estado.t
        ? '<b>' + lista.length + (lista.length === 1 ? ' modelo' : ' modelos') + '</b> de ' + esc(D.quien[estado.q].toLowerCase()) + ' en la talla <b>' + esc(estado.t) + '</b>' + (lista.length ? ', primero los más rebajados.' : '. Prueba con otro tipo o escríbenos y te decimos cuándo llega.')
        : 'Elige tu talla para ver solo los modelos que la tienen. Ahora: <b>' + lista.length + ' modelos</b> de ' + esc(D.quien[estado.q].toLowerCase()) + '.';
      todo.href = 'tienda.html#' + (estado.tipo || estado.q);
      rej.innerHTML = lista.slice(0, cuantos).map(function (p) {
        var dto = p.a ? '<span class="cr-dto">−' + Math.round((p.a - p.p) / p.a * 100) + ' %</span>' : '';
        return '<a class="cr-tarjeta" href="producto/' + esc(p.s) + '.html"><span class="cr-foto">' + dto + '<img src="' + esc(p.i) + '" alt="' + esc(p.n) + '" loading="lazy" width="600" height="600"></span>'
          + '<span class="cr-nom">' + esc(p.n) + '</span><span class="cr-precio">' + (p.a ? '<s>' + eur(p.a) + '</s> ' : '') + '<b>' + eur(p.p) + '</b></span>'
          + '<span class="cr-tallas-mini">Tallas: ' + esc(p.ta.join(' · ')) + '</span></a>';
      }).join('');
      mas.hidden = lista.length <= cuantos;
    }
    caja.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estado.q = b.dataset.v; estado.tipo = ''; cuantos = 8; guardar({ q: estado.q, t: estado.t }); pintar(); });
    cajaT.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estado.t = b.dataset.v; cuantos = 8; guardar({ q: estado.q, t: estado.t }); pintar(); });
    cajaTipo.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estado.tipo = b.dataset.v; cuantos = 8; pintar(); });
    mas.addEventListener('click', function () { cuantos += 12; pintar(); });
    pintar();
  }

  /* ── Ficha: marca sola la talla guardada, o avisa si este modelo no la tiene ── */
  var grupo = document.querySelector('[data-variantes-extra="Talla"]');
  if (grupo && mia && mia.t) {
    var aviso = document.createElement('p'); aviso.className = 'cr-aviso-talla';
    var b = grupo.querySelector('.gg-variante[data-nombre="' + mia.t.replace(/"/g, '') + '"]');
    if (b) { b.click(); aviso.innerHTML = 'Hemos marcado <b>tu talla, la ' + esc(mia.t) + '</b>. Está disponible en este modelo.'; aviso.classList.add('cr-ok'); }
    else aviso.innerHTML = 'Este modelo no está en <b>tu talla (' + esc(mia.t) + ')</b>. <a href="' + pref + 'index.html#talla">Ver los que sí la tienen</a>';
    grupo.parentNode.appendChild(aviso);
  }
  if (grupo) grupo.addEventListener('click', function (e) {
    var b = e.target.closest('.gg-variante'); if (!b) return;
    var m = leer() || {}; m.t = b.dataset.nombre; guardar(m);
  });

  /* ── Tienda: «Solo mi talla» ── */
  var rejilla = document.querySelector('[data-rejilla]');
  var chips = document.querySelector('[data-chips]');
  if (rejilla && chips && mia && mia.t) {
    var porSlug = {}; D.p.forEach(function (p) { porSlug[p.s] = p; });
    var barra = document.createElement('label'); barra.className = 'cr-solo-talla';
    barra.innerHTML = '<input type="checkbox" data-cr-solo> Solo los que hay en mi talla (' + esc(mia.t) + ')';
    chips.parentNode.insertBefore(barra, chips.nextSibling);
    var caj = barra.querySelector('input');
    var nEl = document.querySelector('[data-listado-n]');
    function filtrar() {
      var n = 0;
      Array.prototype.forEach.call(rejilla.querySelectorAll('.gg-prenda'), function (t) {
        var a = t.querySelector('a'); var s = a ? a.getAttribute('href').replace(/^.*producto\//, '').replace('.html', '') : '';
        var p = porSlug[s]; var fuera = caj.checked && !(p && p.ta.indexOf(mia.t) >= 0);
        t.classList.toggle('cr-fuera', fuera);
        if (!fuera && !t.hasAttribute('hidden')) n++;
      });
      if (nEl) nEl.textContent = n;
    }
    caj.addEventListener('change', filtrar);
    chips.addEventListener('click', function () { setTimeout(filtrar, 0); });
    window.addEventListener('hashchange', function () { setTimeout(filtrar, 0); });
  }
})();
