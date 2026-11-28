/* Bubble ShopBCN · personalizador con sus opciones reales: iniciales (2 o 3 según el bolso, gratis), 9 colores de hilo y
   correa étnica (+12 €, o incluida) solo en los bolsos que la ofrecen. Lo elegido va a la línea del carrito. Datos: bb-datos.js. */
(function () {
  var D = window.BB_DATOS; if (!D) return;
  var CLAVE = 'cesta-bubbleshop';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var eur = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var precioTxt = function (v) { return v.toFixed(2).replace('.', ','); };
  var porSlug = {}; D.p.forEach(function (p) { porSlug[p.s] = p; });
  var enFicha = /\/producto\//.test(location.pathname);
  var pref = enFicha ? '../' : '';

  function leerCesta() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardarCesta(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { /* sin almacenamiento */ }
    var n = c.reduce(function (s, x) { return s + (x.cant || 1); }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cesta-n]'), function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); });
  }

  /* Monta el personalizador en `caja` para el bolso `p`; `foto` es el contenedor de la imagen donde se borda. */
  function montar(caja, p, foto) {
    var e = { ini: true, letras: '', hilo: D.hilos[0].n, correa: p.c === 'gratis', diseno: null, x: .5, y: .56 };
    var uid = 'bb' + Math.random().toString(36).slice(2, 7);
    caja.innerHTML =
      '<div class="bb-paso"><p class="bb-p">¿Quieres que te bordemos tus iniciales?</p><div class="bb-chips" role="radiogroup">' +
        '<button type="button" role="radio" data-ini="no">No, lo prefiero liso</button><button type="button" role="radio" data-ini="si">Sí, con mis iniciales (gratis)</button></div></div>' +
      '<div class="bb-paso" data-bb-si><label class="bb-p" for="' + uid + '">Escribe hasta ' + p.m + ' iniciales</label>' +
        '<input id="' + uid + '" class="bb-letras" type="text" maxlength="' + p.m + '" autocomplete="off" placeholder="' + (p.m === 2 ? 'AB' : 'ABC') + '" data-bb-letras>' +
        '<p class="bb-p">Color del hilo: <b data-bb-hilo-n></b></p><div class="bb-hilos" role="radiogroup" aria-label="Color del hilo">' +
        D.hilos.map(function (h) { return '<button type="button" role="radio" aria-label="' + esc(h.n) + '" title="' + esc(h.n) + '" data-hilo="' + esc(h.n) + '" style="--h:' + h.c + '"></button>'; }).join('') + '</div></div>' +
      (p.c === 'no' ? '' :
        '<div class="bb-paso"><p class="bb-p">' + (p.c === 'gratis' ? 'Correa étnica incluida: elige el diseño' : '¿Quieres añadir una correa étnica para cambiar el look?') + '</p>' +
        (p.c === 'gratis' ? '' : '<div class="bb-chips" role="radiogroup"><button type="button" role="radio" data-correa="no">No, solo la de piel (incluida)</button><button type="button" role="radio" data-correa="si">Sí, sumar correa étnica (+' + eur(D.extra) + ')</button></div>') +
        '<div data-bb-correas><p class="bb-nota">Pulsa sobre una correa para verla en grande y ver sus tonos.</p><div class="bb-correas">' +
        D.correas.map(function (c) { return '<button type="button" data-diseno="' + esc(c.n) + '" title="' + esc(c.n + ': ' + c.t) + '"><img src="' + pref + esc(c.i) + '" alt="Correa étnica ' + esc(c.n + ', ' + c.t) + '" loading="lazy" width="120" height="120"><span>' + esc(c.n) + '</span></button>'; }).join('') +
        '</div><figure class="bb-correa-grande" data-bb-grande hidden><img alt=""><figcaption></figcaption></figure></div></div>') +
      '<div class="bb-total"><span>Total</span><b data-bb-total></b></div>' +
      (enFicha ? '' : '<div class="bb-acciones"><button type="button" class="btn-carrito" data-bb-anadir>Añadir al carrito</button><a href="producto/' + esc(p.s) + '.html" class="bb-ver">Ver el bolso</a></div>') +
      '<p class="bb-aviso" data-bb-aviso aria-live="polite"></p>';
    var q = function (s) { return caja.querySelector(s); }, qa = function (s) { return caja.querySelectorAll(s); };
    /* el bordado sobre la foto */
    var bord = document.createElement('span'); bord.className = 'bb-bordado'; bord.setAttribute('aria-hidden', 'true');
    foto.classList.add('bb-lienzo'); var viejo = foto.querySelector('.bb-bordado'); if (viejo) viejo.remove(); foto.appendChild(bord);
    var pista = foto.querySelector('.bb-pista'); if (!pista) { pista = document.createElement('span'); pista.className = 'bb-pista'; pista.textContent = 'Arrastra las iniciales para colocarlas'; foto.appendChild(pista); }
    function pintar() {
      Array.prototype.forEach.call(qa('[data-ini]'), function (b) { b.setAttribute('aria-checked', String((b.dataset.ini === 'si') === e.ini)); });
      q('[data-bb-si]').hidden = !e.ini;
      Array.prototype.forEach.call(qa('[data-hilo]'), function (b) { b.setAttribute('aria-checked', String(b.dataset.hilo === e.hilo)); });
      q('[data-bb-hilo-n]').textContent = e.hilo;
      var h = D.hilos.filter(function (x) { return x.n === e.hilo; })[0];
      bord.textContent = e.ini ? (e.letras || (p.m === 2 ? 'AB' : 'ABC')) : '';
      bord.classList.toggle('bb-ejemplo', !e.letras);
      bord.style.color = h.c; bord.style.left = (e.x * 100) + '%'; bord.style.top = (e.y * 100) + '%';
      pista.hidden = !e.ini;
      if (p.c !== 'no') {
        Array.prototype.forEach.call(qa('[data-correa]'), function (b) { b.setAttribute('aria-checked', String((b.dataset.correa === 'si') === e.correa)); });
        q('[data-bb-correas]').hidden = !e.correa;
        Array.prototype.forEach.call(qa('[data-diseno]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.diseno === e.diseno)); });
      }
      q('[data-bb-total]').textContent = eur(total());
      var pe = enFicha && document.querySelector('[data-precio]'); if (pe) pe.textContent = precioTxt(total());
    }
    function total() { return p.p + (e.correa && p.c === 'opcion' ? D.extra : 0); }
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.ini) e.ini = b.dataset.ini === 'si';
      else if (b.dataset.hilo) e.hilo = b.dataset.hilo;
      else if (b.dataset.correa) { e.correa = b.dataset.correa === 'si'; if (!e.correa) e.diseno = null; }
      else if (b.dataset.diseno) {
        e.diseno = b.dataset.diseno; var c = D.correas.filter(function (x) { return x.n === e.diseno; })[0];
        var g = q('[data-bb-grande]'); g.hidden = false; g.querySelector('img').src = pref + c.i; g.querySelector('img').alt = 'Correa étnica ' + c.n; g.querySelector('figcaption').textContent = 'Correa ' + c.n + ': ' + c.t;
      } else if (b.hasAttribute('data-bb-anadir')) { anadir(); return; }
      else return;
      pintar();
    });
    q('[data-bb-letras]').addEventListener('input', function () {
      var v = this.value.toUpperCase().replace(/[^A-ZÑÇÁÉÍÓÚÜ]/g, '').slice(0, p.m); if (v !== this.value) this.value = v; e.letras = v; pintar();
    });
    /* arrastrar las iniciales sobre la foto */
    var arr = false;
    bord.addEventListener('pointerdown', function (ev) { arr = true; bord.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    bord.addEventListener('pointermove', function (ev) {
      if (!arr) return; var r = foto.getBoundingClientRect();
      e.x = Math.min(.92, Math.max(.08, (ev.clientX - r.left) / r.width)); e.y = Math.min(.95, Math.max(.05, (ev.clientY - r.top) / r.height)); pintar();
    });
    bord.addEventListener('pointerup', function () { arr = false; });
    function validar() {
      if (e.ini && !e.letras) return 'Escribe tus iniciales o elige «No, lo prefiero liso».';
      if (e.correa && !e.diseno) return 'Elige el diseño de la correa étnica.';
      return '';
    }
    function anadir() {
      var aviso = q('[data-bb-aviso]'), falta = validar();
      if (falta) { aviso.textContent = falta; aviso.classList.add('bb-mal'); return false; }
      var partes = [e.ini ? 'Iniciales «' + e.letras + '» en hilo ' + e.hilo : 'Sin iniciales'];
      if (e.correa) partes.push('Correa étnica ' + e.diseno + (p.c === 'gratis' ? ' (incluida)' : ' (+' + eur(D.extra) + ')'));
      var cantEl = enFicha && document.querySelector('[data-cant]'); var n = Math.max(1, +(cantEl && cantEl.value) || 1);
      var c = leerCesta(), id = p.s + '::' + partes.join('::');
      var ya = c.filter(function (x) { return x.id === id; })[0];
      if (ya) ya.cant += n; else c.push({ id: id, nombre: p.n + ' · ' + partes.join(' · '), img: p.i, precio: precioTxt(total()), cant: n });
      guardarCesta(c); aviso.classList.remove('bb-mal');
      var ok = 'Añadido al carrito. <a href="' + pref + 'cesta.html">Ver el carrito</a>';
      var av2 = document.querySelector('[data-aviso-cesta]');
      if (enFicha && av2) { aviso.textContent = ''; av2.innerHTML = ok; } else aviso.innerHTML = ok;
      return true;
    }
    pintar();
    return { anadir: anadir };
  }

  /* ── Portada: elegir bolso + personalizador ── */
  var lista = document.querySelector('[data-bb-lista]'), cajaP = document.querySelector('[data-bb-portada]');
  if (lista && cajaP) {
    var orden = D.p.slice().sort(function (a, b) { return (b.c !== 'no') - (a.c !== 'no') || b.nov - a.nov; });
    lista.innerHTML = orden.map(function (p, i) { return '<button type="button" data-s="' + esc(p.s) + '" aria-pressed="' + (i ? 'false' : 'true') + '" title="' + esc(p.n) + '"><img src="' + esc(p.i) + '" alt="' + esc(p.n) + '" loading="lazy" width="96" height="96"></button>'; }).join('');
    cajaP.innerHTML = '<div class="bb-escena"><div class="bb-foto"><img alt="" data-bb-img></div><p class="bb-nombre" data-bb-nombre></p></div><div class="bb-mandos"></div>';
    var elegir = function (s) {
      var p = porSlug[s];
      Array.prototype.forEach.call(lista.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === s)); });
      var img = cajaP.querySelector('[data-bb-img]'); img.src = p.i; img.alt = p.n;
      cajaP.querySelector('[data-bb-nombre]').innerHTML = esc(p.n) + ' · ' + (p.a ? '<s>' + eur(p.a) + '</s> ' : '') + '<b>' + eur(p.p) + '</b>';
      montar(cajaP.querySelector('.bb-mandos'), p, cajaP.querySelector('.bb-foto'));
    };
    lista.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) elegir(b.dataset.s); });
    elegir(orden[0].s);
  }

  /* ── Ficha de un bolso personalizable: mismo personalizador, bordado sobre la foto de la ficha ── */
  var cajaF = document.querySelector('[data-bb-ficha]');
  if (cajaF && porSlug[cajaF.dataset.bbFicha]) {
    var fotoF = document.querySelector('[data-ficha-img]').parentNode;
    var api = montar(cajaF, porSlug[cajaF.dataset.bbFicha], fotoF);
    var btn = document.querySelector('[data-anadir]');
    /* el botón de siempre añade CON la personalización (se adelanta al manejador general) */
    if (btn) btn.addEventListener('click', function (ev) { ev.stopImmediatePropagation(); var ok = api.anadir(); if (!ok) { var a = document.querySelector('[data-aviso-cesta]'); if (a) a.textContent = cajaF.querySelector('[data-bb-aviso]').textContent; } }, true);
  }
})();
