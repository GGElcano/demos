/* Teledesayunos (1-dic-2026): «Prepara tu sorpresa» (portada), «¿Llega a tiempo?» y extras en las fichas de desayuno,
   precio por combinación en las fichas y la entrega en el carrito. Datos: window.TD (td-datos.js), sacados de su web. */
(function () {
  var D = window.TD; if (!D) return;
  var PREF = /\/producto\//.test(location.pathname) ? '../' : '';
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function pt(v) { return v.toFixed(2).replace('.', ','); }
  function num(s) { var v = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var POR_SLUG = {}; D.des.concat(D.ext).forEach(function (p) { POR_SLUG[p.slug] = p; });

  /* ── carrito (la misma clave que tienda.js) ── */
  function leer() { try { return JSON.parse(localStorage.getItem(D.clave) || '[]'); } catch (e) { return []; } }
  function guardar(c) {
    try { localStorage.setItem(D.clave, JSON.stringify(c)); } catch (e) { /* sin almacenamiento */ }
    var n = c.reduce(function (a, x) { return a + x.cant; }, 0);
    $$('[data-cesta-n]').forEach(function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
  }
  function meter(lineas) {
    var c = leer();
    lineas.forEach(function (l) {
      var ya = c.filter(function (x) { return x.id === l.id; })[0];
      if (ya) ya.cant += l.cant; else c.push({ id: l.id, nombre: l.nombre, img: l.img, precio: pt(l.precio), cant: l.cant });
    });
    guardar(c);
  }
  function leerEntrega() { try { return JSON.parse(localStorage.getItem('td-entrega') || '{}'); } catch (e) { return {}; } }
  function guardarEntrega(e) { try { localStorage.setItem('td-entrega', JSON.stringify(e)); } catch (x) { /* nada */ } }

  /* ── precio de una opción elegida ── */
  function precioDe(p, sel) {
    if (!p.g.length) return p.precio;
    if (sel.length < p.g.length || sel.some(function (s) { return !s; })) return null;
    var k = sel.join('|');
    return Object.prototype.hasOwnProperty.call(p.c, k) ? p.c[k] : null;
  }
  function existe(p, i, val, sel) {
    /* ¿hay alguna variación con este valor y lo ya elegido en los grupos anteriores? */
    return Object.keys(p.c).some(function (k) {
      var a = k.split('|'); if (a[i] !== val) return false;
      for (var j = 0; j < i; j++) if (sel[j] && a[j] !== sel[j]) return false;
      return true;
    });
  }

  /* ── entrega: tarifas, días y hora de corte de su web ── */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fechaDe(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2], 12, 0, 0); }
  function franjasDe(zona, s) { var z = D.zonas[zona]; if (!z || !s) return []; var dw = fechaDe(s).getDay(); return dw === 0 ? z['do'] : dw === 6 ? z.sa : z.lv; }
  function corteDe(s) { var d = fechaDe(s); do { d.setDate(d.getDate() - 1); } while (d.getDay() === 0 || d.getDay() === 6); d.setHours(D.corte, 0, 0, 0); return d; }
  function bonitaFecha(s, corta) { var d = fechaDe(s); return corta ? DIAS_C[d.getDay()] + ' ' + d.getDate() : DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function proximos(zona, n) {
    var out = [], d = new Date(), ahora = new Date(); d.setHours(12, 0, 0, 0);
    for (var i = 0; i < 40 && out.length < n; i++) {
      var s = iso(d);
      if (franjasDe(zona, s).length && corteDe(s) > ahora) out.push(s);
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  function precioEnvio(f, sub) { if (!f) return null; return (f[5] && sub >= D.gratis) ? 0 : f[3]; }

  /* pinta el selector de entrega dentro de `caja`; `sub()` da el subtotal; `cambio()` avisa al que lo usa */
  function selectorEntrega(caja, sub, cambio, compacto) {
    var e = leerEntrega();
    if (!e.zona) e.zona = 'pen';
    function franjaActual() { return franjasDe(e.zona, e.fecha).filter(function (f) { return f[0] === e.franja; })[0] || null; }
    function pintar() {
      var html = '<div class="td-fila"><label class="td-campo"><span>¿A dónde va?</span><select data-zona>'
        + '<option value="pen">Península</option><option value="bal">Baleares</option><option value="mlg">Málaga capital</option><option value="no">Canarias, Ceuta, Melilla o Andorra</option></select></label>';
      if (e.zona !== 'no') html += '<label class="td-campo"><span>Otro día</span><input type="date" data-fecha></label>';
      html += '</div>';
      if (e.zona === 'no') {
        html += '<p class="td-aviso">No se realizan entregas en las Islas Canarias, Ceuta, Melilla y Andorra.</p>';
      } else {
        var px = proximos(e.zona, compacto ? 5 : 7);
        if (!e.fecha || px.indexOf(e.fecha) < 0 && !(franjasDe(e.zona, e.fecha).length && corteDe(e.fecha) > new Date())) { e.fecha = px[0]; }
        html += '<div class="td-dias" role="group" aria-label="Próximos días de entrega">' + px.map(function (s, i) {
          return '<button type="button" data-dia="' + s + '" aria-pressed="' + (s === e.fecha) + '">' + DIAS_C[fechaDe(s).getDay()] + '<small>' + fechaDe(s).getDate() + ' ' + MESES[fechaDe(s).getMonth()].slice(0, 3) + '</small></button>';
        }).join('') + '</div>';
        var fr = franjasDe(e.zona, e.fecha), s = sub();
        if (!fr.some(function (f) { return f[0] === e.franja; })) e.franja = (fr.filter(function (f) { return f[0] === 'dia'; })[0] || fr[0] || [])[0];
        html += '<p class="td-aviso ok">Para el ' + bonitaFecha(e.fecha) + ' hay que pedir antes del ' + bonitaFecha(iso(corteDe(e.fecha))) + ' a las ' + D.corte + ':00.</p>';
        html += '<div class="td-franjas" role="group" aria-label="Franja de entrega">' + fr.map(function (f) {
          var pr = precioEnvio(f, s);
          return '<button type="button" class="td-franja-op" data-franja="' + f[0] + '" aria-pressed="' + (f[0] === e.franja) + '"><b>' + esc(f[1]) + '</b><em class="' + (pr === 0 ? 'gratis' : '') + '">' + (pr === 0 ? 'Gratis' : eur(pr)) + '</em><span>' + esc(f[2]) + '</span>' + (f[4] && !compacto ? '<small>' + esc(f[4]) + '</small>' : '') + '</button>';
        }).join('') + '</div>';
        var dia = fr.filter(function (f) { return f[0] === 'dia'; })[0];
        if (dia && dia[5] && s < D.gratis) html += '<p class="td-meta">Con entrega a lo largo del día, el envío es gratis a partir de ' + D.gratis + ' €.</p>';
      }
      caja.innerHTML = html;
      var zs = $('[data-zona]', caja); zs.value = e.zona;
      zs.addEventListener('change', function () { e.zona = zs.value; e.fecha = ''; guardarEntrega(e); pintar(); });
      var fi = $('[data-fecha]', caja);
      if (fi) {
        var px2 = proximos(e.zona, 1); if (px2[0]) fi.min = px2[0];
        var mx = new Date(); mx.setDate(mx.getDate() + 90); fi.max = iso(mx);
        fi.value = e.fecha || '';
        fi.addEventListener('change', function () {
          var v = fi.value; if (!v) return;
          var av = caja.querySelector('[data-aviso-fecha]'); if (av) av.remove();
          var msg = '';
          if (!franjasDe(e.zona, v).length) msg = 'El ' + bonitaFecha(v) + ' no hay entregas en ' + D.zonas[e.zona].n + (fechaDe(v).getDay() === 0 ? ' (los domingos solo se entrega en Málaga capital).' : '.');
          else if (corteDe(v) <= new Date()) msg = 'Para el ' + bonitaFecha(v) + ' había que pedir antes del ' + bonitaFecha(iso(corteDe(v))) + ' a las ' + D.corte + ':00.';
          if (msg) { var p = document.createElement('p'); p.className = 'td-aviso'; p.setAttribute('data-aviso-fecha', ''); p.textContent = msg; caja.appendChild(p); return; }
          e.fecha = v; guardarEntrega(e); pintar();
        });
      }
      $$('[data-dia]', caja).forEach(function (b) { b.addEventListener('click', function () { e.fecha = b.dataset.dia; guardarEntrega(e); pintar(); }); });
      $$('[data-franja]', caja).forEach(function (b) { b.addEventListener('click', function () { e.franja = b.dataset.franja; guardarEntrega(e); pintar(); }); });
      guardarEntrega(e);
      if (cambio) cambio(e, franjaActual());
    }
    pintar();
    return { repintar: pintar, actual: function () { return { e: e, f: franjaActual() }; } };
  }

  /* ── ficha: precio exacto de cada combinación (personas, cava, termo...) ── */
  var combos = $('[data-td-combos]');
  if (combos) {
    var C = JSON.parse(combos.textContent), precioEl = $('[data-precio]'), aviso = $('[data-aviso-cesta]'), btn = $('[data-anadir]');
    var ajustar = function () {
      var a = $('[data-variantes] [aria-pressed="true"]'); if (!a) return;
      var sel = [a.dataset.nombre], falta = false;
      $$('[data-variantes-extra]').forEach(function (g) { var s = $('[aria-pressed="true"]', g); if (s) sel.push(s.dataset.nombre); else falta = true; });
      if (falta) return;
      var k = sel.join('|');
      if (C[k]) { precioEl.textContent = C[k]; if (btn) btn.disabled = false; if (aviso && /no está disponible/.test(aviso.textContent)) aviso.textContent = ''; }
      else { if (btn) btn.disabled = true; if (aviso) aviso.textContent = 'Esa combinación no está disponible ahora mismo.'; }
    };
    $$('[data-variantes] .gg-variante, [data-variantes-extra] .gg-variante').forEach(function (b) { b.addEventListener('click', function () { setTimeout(ajustar, 0); }); });
    /* la primera opción de cada grupo ya marcada, como en su web (sus valores por defecto) */
    $$('[data-variantes-extra]').forEach(function (g) { var b = $('.gg-variante', g); if (b && !$('[aria-pressed="true"]', g)) b.click(); });
    ajustar();
  }

  /* ── ficha de desayuno: ¿llega a tiempo? + lo que más se añade ── */
  var fe = $('[data-td-ficha-extra]');
  if (fe) {
    var av2 = $('[data-aviso-cesta]'); if (av2 && av2.parentNode) av2.parentNode.insertBefore(fe, av2.nextSibling);
    var slugFicha = (location.pathname.split('/').pop() || '').replace('.html', '');
    fe.innerHTML = '<div class="td-caja"><h3>¿Llega a tiempo?</h3><div data-td-ficha-entrega></div></div>'
      + '<div class="td-caja"><h3>Añade a tu desayuno: los más pedidos</h3><div class="td-mini" data-td-mini></div></div>';
    var precioFicha = function () { var p = $('[data-precio]'); return p ? num(p.textContent) : 0; };
    selectorEntrega($('[data-td-ficha-entrega]', fe), precioFicha, null, true);
    var mini = $('[data-td-mini]', fe);
    mini.innerHTML = D.dem.filter(function (s) { return s !== slugFicha && POR_SLUG[s]; }).map(function (s) {
      var x = POR_SLUG[s];
      var sel = x.g.length ? '<select data-mini-op aria-label="' + esc(x.g[0].t) + '">' + x.g[0].o.map(function (o) { var pr = x.c[o]; return '<option value="' + esc(o) + '">' + esc(o) + (pr ? ' · ' + eur(pr) : '') + '</option>'; }).join('') + '</select>' : '';
      return '<div class="td-mini-fila" data-slug="' + s + '"><img src="' + PREF + x.img + '" alt="" width="48" height="48" loading="lazy"><div><b>' + esc(x.nombre) + '</b><small data-mini-precio>' + (x.g.length ? 'desde ' : '') + eur(x.precio) + '</small>' + sel + '</div><button type="button" class="td-btn" data-mini-add>Añadir</button></div>';
    }).join('');
    $$('.td-mini-fila', mini).forEach(function (f) {
      var x = POR_SLUG[f.dataset.slug], s = $('[data-mini-op]', f);
      $('[data-mini-add]', f).addEventListener('click', function () {
        var op = s ? s.value : '', pr = op ? x.c[op] : x.precio;
        meter([{ id: x.slug + (op ? '::' + op : ''), nombre: x.nombre + (op ? ' · ' + op : ''), img: x.img, precio: pr, cant: 1 }]);
        this.textContent = 'Añadido ✓'; var b = this; setTimeout(function () { b.textContent = 'Añadir otro'; }, 1400);
      });
    });
  }

  /* ── carrito: la entrega y el envío antes de pagar ── */
  var tot = $('[data-cesta-tot]');
  if (tot && $('[data-cesta-filas]')) {
    var caja = document.createElement('section'); caja.className = 'td-cesta-entrega';
    caja.innerHTML = '<h2>¿Dónde y cuándo lo entregamos?</h2><div data-td-cesta-ent></div>'
      + '<label class="td-campo"><span>Dedicatoria para la tarjeta</span><textarea rows="3" maxlength="300" data-td-cesta-dedi placeholder="Escribe aquí tu mensaje"></textarea></label>';
    tot.parentNode.insertBefore(caja, tot);
    var subCesta = function () { return leer().reduce(function (a, x) { return a + num(x.precio) * x.cant; }, 0); };
    var poner = function (e, f) {
      var s = subCesta(), pr = precioEnvio(f, s);
      var envio = $('[data-envio]'), total = $('[data-total]');
      if (!envio || !total) return;
      if (e.zona === 'no' || pr === null) { envio.textContent = 'Elige zona, día y franja'; total.textContent = eur(s) + ' + envío'; return; }
      envio.textContent = (pr === 0 ? 'Gratis' : eur(pr)) + ' · ' + f[1] + ', ' + bonitaFecha(e.fecha);
      total.textContent = eur(s + pr);
    };
    var sel = selectorEntrega($('[data-td-cesta-ent]', caja), subCesta, poner, false);
    var dd = $('[data-td-cesta-dedi]', caja), en = leerEntrega(); dd.value = en.dedicatoria || '';
    dd.addEventListener('input', function () { var x = leerEntrega(); x.dedicatoria = dd.value; guardarEntrega(x); });
    var vigilar = function () { caja.hidden = !leer().length; sel.repintar(); };
    new MutationObserver(vigilar).observe($('[data-cesta-filas]'), { childList: true });
    vigilar();
  }

  /* ── portada: «Prepara tu sorpresa» ── */
  var arma = $('[data-td-arma]');
  if (!arma) return;
  var est = { oc: '', tipo: '', des: null, sel: [], ext: [], grupo: 'dem' };
  var OC_OP = { cumple: 'Cumpleaños', gracias: 'Gracias', sin: 'Sin gluten' };
  var ocB = $('[data-td-oc]'), desB = $('[data-td-des]'), eleB = $('[data-td-elegido]'), grB = $('[data-td-grupos]'), extB = $('[data-td-ext]'), res = $('[data-td-resumen]');
  ocB.innerHTML = '<button type="button" data-v="" aria-pressed="true">Todo</button>' + D.oc.filter(function (o) { return D.des.some(function (d) { return d.oc.indexOf(o.id) >= 0; }); }).map(function (o) { return '<button type="button" data-v="' + o.id + '" aria-pressed="false">' + esc(o.t) + '</button>'; }).join('');
  function chips(box, v) { $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); }
  function pintarDes() {
    var l = D.des.filter(function (d) { return (!est.oc || d.oc.indexOf(est.oc) >= 0) && (!est.tipo || d.tipo === est.tipo); });
    var total = l.length, corto = !est.todos && total > 8;
    if (corto) l = l.slice(0, 8);
    desB.innerHTML = (l.length ? l.map(function (d) {
      return '<button type="button" class="td-des-card" data-slug="' + d.slug + '" aria-pressed="' + (est.des && est.des.slug === d.slug) + '"><img src="' + d.img + '" alt="" width="640" height="480" loading="lazy"><b>' + esc(d.nombre) + '</b><small>' + (Object.keys(d.c).length > 1 && new Set(Object.keys(d.c).map(function (k) { return d.c[k]; })).size > 1 ? 'desde ' : '') + eur(d.precio) + '</small><i>' + (d.tipo === 'caja' ? 'En caja' : 'En cesta') + '</i></button>';
    }).join('') : '<p class="td-vacio">No hay desayunos de ese tipo para esta ocasión. Prueba con «En cesta y en caja».</p>')
      + (corto ? '<button type="button" class="td-btn td-ver-todos" data-ver-todos>Ver los ' + total + ' desayunos</button>' : '');
    var vt = $('[data-ver-todos]', desB); if (vt) vt.addEventListener('click', function () { est.todos = true; pintarDes(); });
    $$('.td-des-card', desB).forEach(function (b) { b.addEventListener('click', function () { elegir(POR_SLUG[b.dataset.slug]); }); });
  }
  function elegir(d) {
    est.des = d; est.sel = d.g.map(function (g) { return g.o[0]; });
    var pre = OC_OP[est.oc];
    if (pre) d.g.forEach(function (g, i) { if (g.o.indexOf(pre) >= 0) est.sel[i] = pre; });
    /* que la primera combinación elegida exista */
    d.g.forEach(function (g, i) { if (!existe(d, i, est.sel[i], est.sel)) { var ok = g.o.filter(function (v) { return existe(d, i, v, est.sel); })[0]; if (ok) est.sel[i] = ok; } });
    pintarDes(); pintarElegido(); resumen();
    if (window.innerWidth < 900) eleB.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function pintarElegido() {
    var d = est.des; if (!d) { eleB.hidden = true; return; }
    var pr = precioDe(d, est.sel);
    eleB.hidden = false;
    eleB.innerHTML = '<img src="' + d.img + '" alt="' + esc(d.nombre) + '" width="640" height="480"><div><h4>' + esc(d.nombre) + '</h4>' + (d.corta ? '<p>' + esc(d.corta) + '</p>' : '')
      + d.g.map(function (g, i) {
        return '<div class="td-opc"><span>' + esc(g.t) + '</span><div class="td-chips td-chips-sm">' + g.o.map(function (v) {
          var hay = existe(d, i, v, est.sel);
          return '<button type="button" data-g="' + i + '" data-v="' + esc(v) + '" aria-pressed="' + (est.sel[i] === v) + '"' + (hay ? '' : ' disabled') + '>' + esc(v) + '</button>';
        }).join('') + '</div></div>';
      }).join('')
      + '<div class="td-precio">' + (pr === null ? 'Elige una opción' : eur(pr)) + '<small>IVA incluido</small></div>'
      + (d.lleva.length ? '<details><summary>Qué lleva</summary><ul>' + d.lleva.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>' : '')
      + '<p style="margin-top:10px"><a href="producto/' + d.slug + '.html" style="text-decoration:underline">Ver la ficha completa</a></p></div>';
    $$('[data-g]', eleB).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.g; est.sel[i] = b.dataset.v;
        for (var j = i + 1; j < d.g.length; j++) if (!existe(d, j, est.sel[j], est.sel)) { est.sel[j] = d.g[j].o.filter(function (v) { return existe(d, j, v, est.sel); })[0] || est.sel[j]; }
        pintarElegido(); resumen();
      });
    });
  }
  function sugeridos() { return est.oc ? D.ext.filter(function (x) { return x.oc.indexOf(est.oc) >= 0; }) : []; }
  function pintarGrupos() {
    var g = [{ id: 'dem', t: 'Los más pedidos' }];
    var ocT = est.oc && D.oc.filter(function (o) { return o.id === est.oc; })[0];
    if (sugeridos().length) g.push({ id: 'oc', t: 'Para ' + ocT.t.toLowerCase() });
    g = g.concat(D.grupos.filter(function (x) { return D.ext.some(function (e) { return e.grupo === x.id; }); }));
    if (!g.some(function (x) { return x.id === est.grupo; })) est.grupo = 'dem';
    grB.innerHTML = g.map(function (x) { return '<button type="button" data-v="' + x.id + '" aria-pressed="' + (x.id === est.grupo) + '">' + esc(x.t) + '</button>'; }).join('');
    $$('button', grB).forEach(function (b) { b.addEventListener('click', function () { est.grupo = b.dataset.v; pintarGrupos(); pintarExt(); }); });
  }
  function enCesta(slug, op) { return est.ext.filter(function (x) { return x.slug === slug && x.op === op; })[0]; }
  function pintarExt() {
    var l = est.grupo === 'dem' ? D.dem.map(function (s) { return POR_SLUG[s]; }).filter(Boolean) : est.grupo === 'oc' ? sugeridos() : D.ext.filter(function (x) { return x.grupo === est.grupo; });
    $('[data-td-nota-taza]').hidden = est.grupo !== 'tazas';
    extB.innerHTML = l.map(function (x) {
      var sel = x.g.length ? '<select data-op aria-label="' + esc(x.g[0].t) + '">' + x.g[0].o.filter(function (o) { return x.c[o] !== undefined; }).map(function (o) { return '<option value="' + esc(o) + '">' + esc(x.g[0].t) + ': ' + esc(o) + ' · ' + eur(x.c[o]) + '</option>'; }).join('') + '</select>' : '';
      return '<div class="td-ext-card" data-slug="' + x.slug + '"><img src="' + x.img + '" alt="" width="640" height="480" loading="lazy"><b>' + esc(x.nombre) + '</b><small>' + (x.g.length ? 'desde ' : '') + eur(x.precio) + '</small>' + sel + '<div data-ctl></div></div>';
    }).join('');
    $$('.td-ext-card', extB).forEach(function (card) {
      var x = POR_SLUG[card.dataset.slug], s = $('[data-op]', card), ctl = $('[data-ctl]', card);
      var op = function () { return s ? s.value : ''; };
      var pintarCtl = function () {
        var e = enCesta(x.slug, op());
        card.classList.toggle('on', !!e);
        ctl.innerHTML = e ? '<div class="td-cant"><button type="button" data-m aria-label="Quitar uno">−</button><b>' + e.cant + '</b><button type="button" data-p aria-label="Añadir otro">+</button></div>' : '<button type="button" class="td-btn" data-a style="width:100%">Añadir</button>';
        var a = $('[data-a]', ctl), m = $('[data-m]', ctl), p = $('[data-p]', ctl);
        if (a) a.addEventListener('click', function () { est.ext.push({ slug: x.slug, op: op(), cant: 1 }); pintarCtl(); resumen(); });
        if (p) p.addEventListener('click', function () { e.cant++; pintarCtl(); resumen(); });
        if (m) m.addEventListener('click', function () { e.cant--; if (!e.cant) est.ext.splice(est.ext.indexOf(e), 1); pintarCtl(); resumen(); });
      };
      if (s) s.addEventListener('change', pintarCtl);
      pintarCtl();
    });
  }
  function lineasExt() { return est.ext.map(function (e) { var x = POR_SLUG[e.slug]; return { x: x, op: e.op, cant: e.cant, precio: e.op ? x.c[e.op] : x.precio, e: e }; }); }
  function subtotal() {
    var s = 0; if (est.des) { var p = precioDe(est.des, est.sel); if (p) s += p; }
    lineasExt().forEach(function (l) { s += l.precio * l.cant; }); return s;
  }
  var ent = selectorEntrega($('[data-td-entrega]'), subtotal, function () { if (res.dataset.listo) resumen(true); }, false);
  function resumen(sinRepintarEntrega) {
    if (!sinRepintarEntrega) { res.dataset.listo = ''; ent.repintar(); }
    res.dataset.listo = '1';
    var d = est.des, pd = d ? precioDe(d, est.sel) : null, s = subtotal(), a = ent.actual(), f = a.f, pe = a.e.zona === 'no' ? null : precioEnvio(f, s);
    var h = '<h3>Tu sorpresa</h3>';
    if (d) h += '<div class="td-linea"><img src="' + d.img + '" alt=""><div><b>' + esc(d.nombre) + '</b><small>' + esc(est.sel.join(' · ')) + '</small></div><span>' + (pd === null ? '' : eur(pd)) + '</span></div>';
    else h += '<p class="td-vacio">Elige un desayuno para empezar.</p>';
    lineasExt().forEach(function (l, i) { h += '<div class="td-linea"><img src="' + l.x.img + '" alt=""><div><b>' + (l.cant > 1 ? l.cant + ' × ' : '') + esc(l.x.nombre) + '</b><small>' + (l.op ? esc(l.x.g[0].t + ': ' + l.op) : '') + ' <button type="button" class="td-quitar" data-q="' + i + '">Quitar</button></small></div><span>' + eur(l.precio * l.cant) + '</span></div>'; });
    h += '<div class="td-sep"></div><div class="td-tot"><span>Productos</span><b>' + eur(s) + '</b></div>';
    h += '<div class="td-tot"><span>Envío' + (f && a.e.zona !== 'no' ? ' · ' + esc(f[1].toLowerCase()) + ', ' + bonitaFecha(a.e.fecha, true) : '') + '</span><b>' + (pe === null ? '…' : pe === 0 ? 'Gratis' : eur(pe)) + '</b></div>';
    var dia = a.e.zona !== 'no' && franjasDe(a.e.zona, a.e.fecha).filter(function (x) { return x[5]; })[0];
    if (dia) {
      var falta = D.gratis - s;
      h += '<div class="td-barra" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(s / D.gratis * 100)) + '%"></i></div>'
        + '<p class="td-meta">' + (falta > 0 ? 'Te faltan ' + eur(falta) + ' para el envío gratis con entrega a lo largo del día.' : (pe === 0 ? 'Envío gratis con entrega a lo largo del día.' : 'Con entrega a lo largo del día, el envío te saldría gratis.')) + '</p>';
    }
    h += '<div class="td-tot grande"><span>Total</span><span>' + eur(s + (pe || 0)) + '</span></div>';
    h += '<button type="button" class="td-btn td-btn-lleno" data-td-llevar' + (d && pd !== null && a.e.zona !== 'no' ? '' : ' disabled') + '>Llevar todo al carrito</button><p class="td-ok" data-td-ok aria-live="polite"></p>';
    res.innerHTML = h;
    $$('[data-q]', res).forEach(function (b) { b.addEventListener('click', function () { est.ext.splice(+b.dataset.q, 1); pintarExt(); resumen(); }); });
    $('[data-td-llevar]', res).addEventListener('click', function () {
      var l = [{ id: d.slug + (est.sel.length ? '::' + est.sel.join('::') : ''), nombre: d.nombre + (est.sel.length ? ' · ' + est.sel.join(' · ') : ''), img: d.img, precio: pd, cant: 1 }];
      lineasExt().forEach(function (x) { l.push({ id: x.x.slug + (x.op ? '::' + x.op : ''), nombre: x.x.nombre + (x.op ? ' · ' + x.op : ''), img: x.x.img, precio: x.precio, cant: x.cant }); });
      meter(l);
      var en = leerEntrega(); en.dedicatoria = $('[data-td-dedi]').value + ($('[data-td-firma]').value ? '\n' + $('[data-td-firma]').value : ''); guardarEntrega(en);
      $('[data-td-ok]', res).innerHTML = 'Añadido al carrito con la entrega y la tarjeta. <a href="cesta.html">Ver el carrito</a>';
    });
    pasos();
  }
  function pasos() {
    var hecho = [!!est.des, est.ext.length > 0, !!(ent.actual().f), !!$('[data-td-dedi]').value.trim()];
    var primero = hecho.indexOf(false);
    $$('[data-td-pasos] li').forEach(function (li, i) { li.classList.toggle('hecho', hecho[i]); li.classList.toggle('on', i === primero); });
  }
  $$('[data-td-pasos] li').forEach(function (li) {
    li.tabIndex = 0;
    var ir = function () { var b = $('[data-bloque="' + li.dataset.paso + '"]'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    li.addEventListener('click', ir); li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } });
  });
  $$('button', ocB).forEach(function (b) { b.addEventListener('click', function () { est.oc = b.dataset.v; est.todos = false; chips(ocB, est.oc); if (est.oc && sugeridos().length) est.grupo = 'oc'; pintarDes(); pintarGrupos(); pintarExt(); }); });
  $$('[data-td-tipo] button').forEach(function (b) { b.addEventListener('click', function () { est.tipo = b.dataset.v; chips($('[data-td-tipo]'), est.tipo); pintarDes(); }); });
  var dedi = $('[data-td-dedi]'), firma = $('[data-td-firma]');
  var carta = function () { $('[data-td-carta-txt]').textContent = dedi.value || 'Tu mensaje aparecerá aquí.'; $('[data-td-carta-firma]').textContent = firma.value; pasos(); };
  dedi.addEventListener('input', carta); firma.addEventListener('input', carta);
  pintarDes(); pintarGrupos(); pintarExt(); resumen();
})();
