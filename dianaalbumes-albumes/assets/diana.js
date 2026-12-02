/* DIANA ÁLBUMES · propuesta de diseño (2-dic-2026). Sin dependencias.
   - Apariciones suaves al bajar (solo portada) y horario con el día de hoy.
   - «Accede o regístrate»: su mismo registro básico (los mismos campos que su web); en la muestra no crea cuentas.
   - Configurador de álbum (ficha y página «Taller»): materiales con su foto (los 12 que su web enseña de entrada +
     «ver todos»), tamaño y orientación si su texto los da, lienzos 10-60 y papel seda lustre o silk si su texto lo dice.
   - Carrito propio: sin precios (su web los enseña al acceder), con la configuración de cada álbum. */
(function () {
  'use strict';
  var D = document, CLAVE = 'cesta-dianaalbumes';
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var RAIZ = (D.querySelector('link[href$="assets/tienda.css"]').getAttribute('href') || '').replace('assets/tienda.css', '');
  var MAT = window.DN_MAT || [];
  var logoPie = $('.foot-brand img'); if (logoPie) logoPie.src = RAIZ + 'assets/f/logo-pie.png';

  /* ── apariciones ── */
  var rv = $$('.dn-rv');
  if (rv.length && 'IntersectionObserver' in window && !D.documentElement.classList.contains('quieto')) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dn-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('dn-in'); });

  /* ── franja de materiales: se duplica para que gire sin fin ── */
  $$('.dn-mat__pista').forEach(function (p) { p.innerHTML += p.innerHTML; });

  /* ── horario: hoy ── */
  var hoy = new Date().getDay();
  $$('[data-dias]').forEach(function (tr) { if (tr.dataset.dias.split(',').indexOf(String(hoy)) >= 0) tr.classList.add('dn-hoy'); });


  /* ── Listado: el título sigue a la línea elegida ── */
  var titL = $('[data-listado-titulo]');
  if (titL && !/[?&]q=/.test(location.search)) {
    var ponTit = function () { setTimeout(function () { var on = $('.gg-chip-on'); titL.textContent = on && on.dataset.cat ? on.textContent : 'Todos los modelos'; }, 0); };
    window.addEventListener('hashchange', ponTit); var chs = $('[data-chips]'); if (chs) chs.addEventListener('click', ponTit); ponTit();
  }

  /* ── cesta: contador ── */
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardar(c) { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { /* navegador sin almacenamiento */ } contador(); }
  function contador() { var n = leer().reduce(function (a, x) { return a + x.cant; }, 0); $$('[data-cesta-n]').forEach(function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); }); }

  /* ── Accede o regístrate (su registro básico) ── */
  var PROV = ['A Coruña', 'Araba/Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Baleares', 'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ceuta', 'Ciudad Real', 'Córdoba', 'Cuenca', 'Girona', 'Granada', 'Guadalajara', 'Gipuzkoa', 'Huelva', 'Huesca', 'Jaén', 'La Rioja', 'Las Palmas', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga', 'Melilla', 'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Bizkaia', 'Zamora', 'Zaragoza'];
  var acceso = null, ultimoFoco = null;
  function crearAcceso() {
    acceso = D.createElement('div');
    acceso.className = 'dn-capa dn-capa--centro'; acceso.hidden = true;
    acceso.innerHTML = '<div class="dn-acceso" role="dialog" aria-modal="true" aria-labelledby="dnAccTit">' +
      '<button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button>' +
      '<span class="dn-eti">Área profesional</span><h3 id="dnAccTit">Accede o regístrate</h3>' +
      '<p>Es necesario iniciar sesión para poder visualizar los precios. Inicia sesión si ya estás registrado o regístrate de forma rápida y sencilla.</p>' +
      '<div class="dn-pestanas" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="a">Acceder</button><button type="button" role="tab" aria-selected="false" data-tab="r">Registrarse</button></div>' +
      '<form class="dn-form" data-f="a"><label>Dirección de correo electrónico<input type="email" required autocomplete="email"></label><label>Contraseña<input type="password" required autocomplete="current-password"></label><button class="dn-btn" type="submit">Acceder</button></form>' +
      '<form class="dn-form" data-f="r" hidden><label>Nombre / Nombre comercio<input required autocomplete="name"></label><label>Teléfono<input type="tel" required autocomplete="tel"></label><label>Empresa (Nombre Comercial)<input required autocomplete="organization"></label><label>Provincia<select required><option value="">Elige una opción…</option>' + PROV.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></label><label>Dirección de correo electrónico<input type="email" required autocomplete="email"></label><label>Contraseña<input type="password" required autocomplete="new-password"></label><button class="dn-btn dn-btn--cobre" type="submit">Registrarse</button></form>' +
      '<p class="dn-ok" data-ok hidden>Esto es una muestra de diseño: aquí no se crea ninguna cuenta ni se envían datos. En su tienda, este paso es el mismo de siempre.</p></div>';
    D.body.appendChild(acceso);
    acceso.addEventListener('click', function (e) {
      if (e.target === acceso || e.target.closest('[data-cerrar]')) cerrarAcceso();
      var t = e.target.closest('[data-tab]');
      if (t) { $$('[data-tab]', acceso).forEach(function (b) { b.setAttribute('aria-selected', b === t ? 'true' : 'false'); }); $$('form', acceso).forEach(function (f) { f.hidden = f.dataset.f !== t.dataset.tab; }); $('[data-ok]', acceso).hidden = true; }
    });
    $$('form', acceso).forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); $('[data-ok]', acceso).hidden = false; }); });
  }
  function abrirAcceso(tab) {
    if (!acceso) crearAcceso();
    ultimoFoco = D.activeElement; acceso.hidden = false; D.body.style.overflow = 'hidden';
    var b = $('[data-tab="' + (tab || 'a') + '"]', acceso); if (b) b.click();
    setTimeout(function () { var i = $('form:not([hidden]) input', acceso); if (i) i.focus(); }, 60);
  }
  function cerrarAcceso() { acceso.hidden = true; D.body.style.overflow = ''; if (ultimoFoco) ultimoFoco.focus(); }
  D.addEventListener('click', function (e) {
    var a = e.target.closest('[data-acceder], a[href="#acceder"], a[href="#registro"]');
    if (a) { e.preventDefault(); abrirAcceso(a.getAttribute('href') === '#registro' || a.dataset.acceder === 'r' ? 'r' : 'a'); }
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (acceso && !acceso.hidden) cerrarAcceso(); if (panel && !panel.hidden) cerrarPanel(); } });

  /* ── Panel «todos los materiales» ── */
  var panel = null, panelCb = null;
  function familia(n) { return n.split(' ')[0].replace(/^./, function (c) { return c.toUpperCase(); }); }
  function abrirPanel(titulo, ids, elegido, cb) {
    if (!panel) {
      panel = D.createElement('div'); panel.className = 'dn-capa'; panel.hidden = true;
      panel.innerHTML = '<div class="dn-panel" role="dialog" aria-modal="true" aria-labelledby="dnPanTit"><div class="dn-panel__cab" style="position:relative"><span class="dn-eti">Materiales</span><h3 id="dnPanTit"></h3><button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button><input class="dn-buscar" type="search" placeholder="Busca un material (Becerro, Lino, Lugano…)" aria-label="Buscar material"><div class="dn-familias" data-fam></div></div><div class="dn-panel__cuerpo"><div class="dn-sw" data-lista></div></div><div class="dn-panel__pie"><span data-n></span><button type="button" class="dn-btn" data-cerrar>Listo</button></div></div>';
      D.body.appendChild(panel);
      panel.addEventListener('click', function (e) {
        if (e.target === panel || e.target.closest('[data-cerrar]')) return cerrarPanel();
        var f = e.target.closest('[data-f]'); if (f) { $$('[data-f]', panel).forEach(function (b) { b.setAttribute('aria-pressed', b === f ? 'true' : 'false'); }); filtrar(); return; }
        var m = e.target.closest('[data-m]'); if (m) { $$('[data-m]', panel).forEach(function (b) { b.setAttribute('aria-pressed', b === m ? 'true' : 'false'); }); if (panelCb) panelCb(+m.dataset.m); }
      });
      $('.dn-buscar', panel).addEventListener('input', filtrar);
    }
    $('#dnPanTit', panel).textContent = titulo;
    var fams = []; ids.forEach(function (i) { var f = familia(MAT[i].n); if (fams.indexOf(f) < 0) fams.push(f); });
    $('[data-fam]', panel).innerHTML = '<button type="button" data-f="" aria-pressed="true">Todos</button>' + fams.map(function (f) { return '<button type="button" data-f="' + esc(f) + '" aria-pressed="false">' + esc(f) + '</button>'; }).join('');
    $('[data-lista]', panel).innerHTML = ids.map(function (i) { return '<button type="button" data-m="' + i + '" data-nom="' + esc(MAT[i].n.toLowerCase()) + '" data-fa="' + esc(familia(MAT[i].n)) + '" aria-pressed="' + (i === elegido) + '"><img src="' + RAIZ + MAT[i].i + '" alt="" loading="lazy" width="140" height="140"><span>' + esc(MAT[i].n) + '</span></button>'; }).join('');
    $('.dn-buscar', panel).value = '';
    panelCb = cb; filtrar();
    panel.hidden = false; D.body.style.overflow = 'hidden';
    setTimeout(function () { $('.dn-buscar', panel).focus(); }, 60);
  }
  function filtrar() {
    var q = $('.dn-buscar', panel).value.toLowerCase().trim(), f = ($('[data-f][aria-pressed="true"]', panel) || {}).dataset || {}, n = 0;
    $$('[data-m]', panel).forEach(function (b) { var ok = (!q || b.dataset.nom.indexOf(q) >= 0) && (!f.f || b.dataset.fa === f.f); b.hidden = !ok; if (ok) n++; });
    $('[data-n]', panel).textContent = n + (n === 1 ? ' material' : ' materiales');
  }
  function cerrarPanel() { panel.hidden = true; D.body.style.overflow = ''; }

  /* ── Configurador ── */
  function Config(cont, P, alCambiar) {
    var limpio = cont.cloneNode(false); cont.parentNode.replaceChild(limpio, cont); cont = limpio;   /* sin los oyentes del modelo anterior */
    var st = { mat: {}, op: {}, ori: null, lienzos: P.lienzos ? P.lienzos[0] : null, papel: null };
    var h = '';
    P.mats.forEach(function (g, k) {
      h += '<div class="dn-grupo" data-g="' + k + '"><div class="dn-grupo__cab"><b>' + esc(g.t) + '</b><span data-sel>Elige un material</span></div><div class="dn-sw" data-dest></div>' +
        (g.ids.length > 12 ? '<button type="button" class="dn-todos" data-todos>Ver los ' + g.ids.length + ' materiales posibles</button>' : '') + '</div>';
    });
    P.ops.forEach(function (g, k) {
      h += '<div class="dn-grupo"><div class="dn-grupo__cab"><b>' + esc(g.t) + '</b><span data-op-sel="' + k + '">' + (g.v.length === 1 ? esc(g.v[0]) : 'Elige una opción') + '</span></div><div class="dn-op" data-op="' + k + '">' + g.v.map(function (t) { return '<button type="button" aria-pressed="' + (g.v.length === 1) + '" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';
      if (g.v.length === 1) st.op[k] = g.v[0];
    });
    if (P.orientaciones.length > 1) h += '<div class="dn-grupo"><div class="dn-grupo__cab"><b>Orientación</b><span data-ori-sel>Elige una</span></div><div class="dn-op" data-ori>' + P.orientaciones.map(function (t) { return '<button type="button" aria-pressed="false" data-v="' + esc(t) + '">' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '</button>'; }).join('') + '</div><p class="dn-nota">Para tamaños diferentes, contacta con Diana Álbumes.</p></div>';
    if (P.lienzos) h += '<div class="dn-grupo"><div class="dn-grupo__cab"><b>Lienzos</b><span>de ' + P.lienzos[0] + ' a ' + P.lienzos[1] + '</span></div><div class="dn-lienzos"><input type="range" min="' + P.lienzos[0] + '" max="' + P.lienzos[1] + '" step="1" value="' + P.lienzos[0] + '" aria-label="Número de lienzos" data-lz><output data-lz-v>' + P.lienzos[0] + '</output></div></div>';
    if (P.papeles.length) h += '<div class="dn-grupo"><div class="dn-grupo__cab"><b>Papel</b><span data-pap-sel>Elige el papel</span></div><div class="dn-op" data-pap>' + P.papeles.map(function (t) { return '<button type="button" aria-pressed="false" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';
    cont.innerHTML = h;
    function pintaSw(k) {
      var g = P.mats[k], box = $('[data-g="' + k + '"]', cont), sel = st.mat[k];
      var vis = g.ids.slice(0, 12); if (sel != null && vis.indexOf(sel) < 0) vis = [sel].concat(vis.slice(0, 11));
      $('[data-dest]', box).innerHTML = vis.map(function (i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === sel) + '" title="' + esc(MAT[i].n) + '" aria-label="' + esc(MAT[i].n) + '"><img src="' + RAIZ + MAT[i].i + '" alt="" loading="lazy" width="120" height="120"></button>'; }).join('');
      $('[data-sel]', box).textContent = sel != null ? MAT[sel].n : 'Elige un material';
    }
    P.mats.forEach(function (g, k) { pintaSw(k); });
    cont.addEventListener('click', function (e) {
      var m = e.target.closest('[data-m]'), b;
      if (m) { var k = +m.closest('[data-g]').dataset.g; st.mat[k] = +m.dataset.m; pintaSw(k); return cambio(); }
      var t = e.target.closest('[data-todos]');
      if (t) { var kk = +t.closest('[data-g]').dataset.g; return abrirPanel(P.mats[kk].t + ' · ' + P.nombre, P.mats[kk].ids, st.mat[kk], function (i) { st.mat[kk] = i; pintaSw(kk); cambio(); }); }
      if ((b = e.target.closest('[data-op] button'))) { var ko = +b.parentNode.dataset.op; st.op[ko] = b.dataset.v; marca(b); $('[data-op-sel="' + ko + '"]', cont).textContent = st.op[ko]; return cambio(); }
      if ((b = e.target.closest('[data-ori] button'))) { st.ori = b.dataset.v; marca(b); $('[data-ori-sel]', cont).textContent = b.textContent; return cambio(); }
      if ((b = e.target.closest('[data-pap] button'))) { st.papel = b.dataset.v; marca(b); $('[data-pap-sel]', cont).textContent = st.papel; return cambio(); }
    });
    var lz = $('[data-lz]', cont);
    if (lz) lz.addEventListener('input', function () { st.lienzos = +lz.value; $('[data-lz-v]', cont).textContent = lz.value; cambio(); });
    function marca(b) { $$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }
    function cambio() { if (alCambiar) alCambiar(api); }
    var api = {
      st: st, P: P,
      partes: function () {
        var p = [];
        P.mats.forEach(function (g, k) { if (st.mat[k] != null) p.push((P.mats.length > 1 ? g.t + ': ' : '') + MAT[st.mat[k]].n); });
        P.ops.forEach(function (g, k) { if (st.op[k] != null) p.push(g.t + ': ' + st.op[k]); });
        if (st.ori) p.push(st.ori);
        if (P.lienzos) p.push(st.lienzos + ' lienzos'); if (st.papel) p.push('papel ' + st.papel.toLowerCase());
        return p;
      },
      falta: function () {
        for (var k = 0; k < P.mats.length; k++) if (st.mat[k] == null) return 'Elige ' + (P.mats.length > 1 ? 'el ' + P.mats[k].t.toLowerCase() : 'el material') + '.';
        for (var j = 0; j < P.ops.length; j++) if (st.op[j] == null) return 'Elige: ' + P.ops[j].t.toLowerCase() + '.';
        if (P.orientaciones.length > 1 && !st.ori) return 'Elige la orientación.';
        if (P.papeles.length && !st.papel) return 'Elige el papel.';
        return '';
      },
      resumen: function () {
        var r = [];
        P.mats.forEach(function (g, k) { r.push([P.mats.length > 1 ? g.t : 'Material', st.mat[k] != null ? MAT[st.mat[k]].n : '·']); });
        P.ops.forEach(function (g, k) { r.push([g.t, st.op[k] != null ? st.op[k] : '·']); });
        if (P.orientaciones.length > 1) r.push(['Orientación', st.ori || '·']);
        if (P.lienzos) r.push(['Lienzos', String(st.lienzos)]);
        if (P.papeles.length) r.push(['Papel', st.papel || '·']);
        return r;
      }
    };
    return api;
  }
  window.DN_CONFIG = Config;

  /* ── Ficha: galería + configurador sobre el botón del carrito ── */
  var datosFicha = $('#dn-p');
  var precioFicha = $('.gg-ficha-precio');
  if (precioFicha && !$('[data-precio]', precioFicha)) {
    precioFicha.innerHTML = '<svg class="dn-candado" viewBox="0 0 9 11" aria-hidden="true"><path fill="currentColor" d="M1.5 5V3.5a3 3 0 016 0V5H9v6H0V5zm1.5 0h3V3.5a1.5 1.5 0 00-3 0z"/></svg><span>Precio profesional: <button type="button" class="dn-ver-precio" data-acceder>accede</button> o <button type="button" class="dn-ver-precio" data-acceder="r">regístrate</button> para verlo</span>';
  }
  if (datosFicha) {
    var P = JSON.parse(datosFicha.textContent);
    var fotoFicha = $('[data-ficha-img]');
    $$('.dn-galeria button').forEach(function (b) { b.addEventListener('click', function () { fotoFicha.src = b.dataset.src; $$('.dn-galeria button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); });
    var btn = $('[data-anadir]'), base = btn ? btn.dataset.nombre : '';
    var cont = $('[data-dn-conf]'), cfg = null;
    if (cont && (P.mats.length || P.ops.length || P.lienzos || P.papeles.length || P.orientaciones.length > 1)) {
      cfg = Config(cont, P, function (c) { if (btn) btn.dataset.nombre = base + (c.partes().length ? ' · ' + c.partes().join(' · ') : ''); var f = $('[data-falta]'); if (f) f.textContent = ''; });
    }
    D.addEventListener('click', function (e) {
      if (!e.target.closest('[data-anadir]') || !cfg) return;
      var falta = cfg.falta();
      if (falta) { e.stopPropagation(); e.preventDefault(); var f = $('[data-falta]'); if (f) f.textContent = falta; }
    }, true);
  }

  /* ── Taller: modelo → material → formato → interior ── */
  var taller = $('#dn-taller');
  if (taller) {
    var T = JSON.parse($('#dn-t').textContent), actual = null, cfgT = null;
    var lineas = $('[data-lineas]'), modelos = $('[data-modelos]'), confT = $('[data-conf-t]');
    var vFoto = $('[data-v-foto]'), vMini = $('[data-v-mini]'), vMats = $$('[data-v-mat]');
    var resTit = $('[data-r-tit]'), resDl = $('[data-r-dl]'), resFalta = $('[data-r-falta]'), resLink = $('[data-r-ficha]');
    function pintaModelos(lin) {
      $$('button', lineas).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lin ? 'true' : 'false'); });
      modelos.innerHTML = T.filter(function (p) { return p.k === lin; }).map(function (p) { return '<button type="button" data-p="' + p.id + '" aria-pressed="' + (actual && actual.id === p.id) + '"><img src="' + RAIZ + p.img + '" alt="" loading="lazy" width="200" height="200"><span>' + esc(p.corto) + '</span></button>'; }).join('');
    }
    function elegir(id) {
      actual = T.filter(function (p) { return p.id === id; })[0];
      $$('button', modelos).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.p === id ? 'true' : 'false'); });
      vFoto.style.opacity = 0; setTimeout(function () { vFoto.src = RAIZ + actual.galeria[0]; vFoto.alt = actual.nombre; vFoto.style.opacity = 1; }, 180);
      vMini.innerHTML = actual.galeria.map(function (g, i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Foto ' + (i + 1) + '"><img src="' + RAIZ + g + '" alt="" width="64" height="64"></button>'; }).join('');
      cfgT = Config($('[data-conf-t]'), actual, resumen);
      resLink.href = RAIZ + 'producto/' + actual.slug + '.html';
      resumen();
    }
    function resumen() {
      if (!actual) return;
      resTit.textContent = actual.nombre;
      resDl.innerHTML = cfgT.resumen().map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
      vMats.forEach(function (v, k) { var i = cfgT.st.mat[k]; if (i != null && actual.mats[k]) { v.hidden = false; $('img', v).src = RAIZ + MAT[i].i; $('span', v).textContent = (actual.mats.length > 1 ? actual.mats[k].t + ': ' : '') + MAT[i].n; } else v.hidden = true; });
      resFalta.textContent = '';
    }
    lineas.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { pintaModelos(b.dataset.l); var pr = T.filter(function (p) { return p.k === b.dataset.l; })[0]; if (pr) elegir(pr.id); } });
    modelos.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) elegir(+b.dataset.p); });
    vMini.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; vFoto.src = RAIZ + actual.galeria[+b.dataset.g]; $$('button', vMini).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
    $('[data-r-anadir]').addEventListener('click', function () {
      var f = cfgT.falta(); if (f) { resFalta.textContent = f; return; }
      var partes = cfgT.partes(), c = leer(), id = actual.slug + '::' + partes.join('::');
      var ya = c.filter(function (x) { return x.id === id; })[0];
      if (ya) ya.cant += 1; else c.push({ id: id, nombre: actual.nombre + ' · ' + partes.join(' · '), img: actual.img, precio: '', cant: 1 });
      guardar(c);
      resFalta.innerHTML = 'Añadido al pedido. <a href="' + RAIZ + 'cesta.html" style="text-decoration:underline">Ver el carrito</a>';
    });
    var ini = (location.hash || '').replace('#', '');
    var porSlug = T.filter(function (p) { return p.slug === ini; })[0] || T[0];
    pintaModelos(porSlug.k); elegir(porSlug.id);
  }

  /* ── Carrito propio (sin precios: su web los enseña al acceder) ── */
  var cc = $('[data-dn-cesta]');
  if (cc) {
    var pinta = function () {
      var c = leer(), lista = $('[data-dn-lineas]'), vacia = $('[data-dn-vacia]'), lado = $('[data-dn-lado]');
      contador();
      if (!c.length) { vacia.hidden = false; lista.innerHTML = ''; lado.hidden = true; return; }
      vacia.hidden = true; lado.hidden = false;
      lista.innerHTML = c.map(function (x, i) {
        var tr = x.nombre.split(' · '), nom = tr.shift();
        return '<li class="dn-linea-c"><img src="' + esc(x.img) + '" alt="" width="96" height="96"><div><b>' + esc(nom) + '</b>' + (tr.length ? '<small>' + esc(tr.join(' · ')) + '</small>' : '') + '<span class="dn-sinprecio">Precio profesional al acceder</span></div><div class="dn-cant-c"><button type="button" data-q="-1" data-i="' + i + '" aria-label="Menos">−</button><span>' + x.cant + '</span><button type="button" data-q="1" data-i="' + i + '" aria-label="Más">+</button></div><button type="button" class="dn-quitar" data-quitar="' + i + '">Quitar</button></li>';
      }).join('');
      $('[data-dn-n]').textContent = c.reduce(function (a, x) { return a + x.cant; }, 0);
    };
    cc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'), q = e.target.closest('[data-quitar]'), c = leer();
      if (b) { var x = c[+b.dataset.i]; x.cant = Math.max(1, Math.min(99, x.cant + (+b.dataset.q))); guardar(c); pinta(); }
      if (q) { c.splice(+q.dataset.quitar, 1); guardar(c); pinta(); }
    });
    pinta();
  }
})();
