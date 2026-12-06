(function () {
  var D = window.MC_DATOS; if (!D) return;
  var CLAVE = 'cesta-micco';
  var enFicha = /\/producto\//.test(location.pathname), pref = enFicha ? '../' : '';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var dec = function (v) { return v.toFixed(2).replace('.', ','); };
  var eur = function (v) { return dec(v) + ' €'; };
  var A = function (l) { return Array.prototype.slice.call(l); };

  function leerCesta() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  function guardarCesta(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { }
    var n = c.reduce(function (s, x) { return s + (x.cant || 1); }, 0);
    A(document.querySelectorAll('[data-cesta-n]')).forEach(function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); });
  }

  function montar(caja, p, escena, img, galeria, prefierePers) {
    var nd = p.dims.length, sel = [], kPers = -1, txt = '', pos = { x: .5, y: .5 };
    p.dims.forEach(function (d, k) { if (d.t === 'Personalización') kPers = k; });
    var uid = 'mc' + Math.random().toString(36).slice(2, 7);
    var casa = function (v, hasta, saltar) { for (var k = 0; k < hasta; k++) if (k !== saltar && v.o[k] !== sel[k]) return false; return true; };
    var disponibles = function (k) { var out = []; p.v.forEach(function (v) { if (casa(v, k) && out.indexOf(v.o[k]) < 0) out.push(v.o[k]); }); return out; };
    function ajustar() {
      for (var k = 0; k < nd; k++) {
        var av = disponibles(k);
        if (av.indexOf(sel[k]) < 0) {
          var bueno = av.filter(function (val) { return p.v.some(function (v) { return casa(v, k) && v.o[k] === val && v.d; }); });
          if (k === kPers && prefierePers && bueno.indexOf('Personalizado') >= 0) sel[k] = 'Personalizado';
          else sel[k] = (bueno[0] !== undefined ? bueno[0] : av[0]);
        }
      }
    }
    var actual = function () { return p.v.filter(function (v) { return casa(v, nd); })[0]; };
    var lleva = function () { return p.pers === 'siempre' || (kPers >= 0 && sel[kPers] === 'Personalizado'); };

    caja.innerHTML = p.dims.map(function (d, k) {
      return '<div class="mc-dim" data-k="' + k + '"><p class="mc-dim-t">' + esc(d.t) + ': <b data-mc-val></b></p><div class="mc-botones" role="radiogroup" aria-label="' + esc(d.t) + '">' +
        d.o.map(function (val) { return val ? '<button type="button" role="radio" data-val="' + esc(val) + '"><span class="mc-mini" hidden><img alt="" width="44" height="44" loading="lazy"></span><span class="mc-txt">' + esc(val) + '</span></button>' : ''; }).join('') +
        '</div></div>';
    }).join('') +
      (p.pers !== 'no' ? '<div class="mc-pers" data-mc-pers><label class="mc-dim-t" for="' + uid + '">Nombre o inicial</label>' +
        '<input id="' + uid + '" class="mc-letras" type="text" maxlength="12" autocomplete="off" placeholder="Ej.: Lucía o L" data-mc-texto>' +
        '<p class="mc-nota">Lo ves sobre la foto (puedes moverlo). Vista orientativa: el bordado lo hace Micco.</p></div>' : '') +
      '<div class="mc-total"><span data-mc-estado></span><b data-mc-precio></b></div>' +
      (enFicha ? '' : '<div class="mc-acciones"><button type="button" class="btn-carrito" data-mc-anadir>Añadir al carrito</button><a class="mc-ver" href="producto/' + esc(p.s) + '.html">Ver la ficha</a></div>') +
      '<p class="mc-aviso" data-mc-aviso aria-live="polite"></p>';
    var q = function (s) { return caja.querySelector(s); };

    var bord = null;
    if (p.pers !== 'no' && escena) {
      escena.classList.add('mc-lienzo');
      A(escena.querySelectorAll('.mc-bordado')).forEach(function (x) { x.remove(); });
      bord = document.createElement('span'); bord.className = 'mc-bordado'; bord.setAttribute('aria-hidden', 'true'); escena.appendChild(bord);
      var arr = false;
      bord.addEventListener('pointerdown', function (ev) { arr = true; bord.setPointerCapture(ev.pointerId); ev.preventDefault(); });
      bord.addEventListener('pointermove', function (ev) {
        if (!arr) return; var r = escena.getBoundingClientRect();
        pos.x = Math.min(.9, Math.max(.1, (ev.clientX - r.left) / r.width)); pos.y = Math.min(.94, Math.max(.06, (ev.clientY - r.top) / r.height)); pintar();
      });
      bord.addEventListener('pointerup', function () { arr = false; });
    }

    function ponerFotos(v) {
      if (!v || !img) return;
      img.src = pref + v.f[0]; img.alt = p.n + (nd ? ' · ' + v.o.filter(Boolean).join(' · ') : '');
      if (galeria) {
        galeria.hidden = v.f.length < 2;
        galeria.innerHTML = v.f.map(function (f, i) { return '<button type="button" data-src="' + esc(pref + f) + '" aria-pressed="' + (i ? 'false' : 'true') + '" aria-label="Foto ' + (i + 1) + ' de ' + v.f.length + '"><img src="' + esc(pref + f) + '" alt="" width="72" height="72" loading="lazy"></button>'; }).join('');
      }
    }
    function pintar(cambioFoto) {
      ajustar();
      var v = actual();
      A(caja.querySelectorAll('.mc-dim')).forEach(function (el) {
        var k = +el.dataset.k, av = disponibles(k);
        el.hidden = !av.some(Boolean);
        el.querySelector('[data-mc-val]').textContent = sel[k] || '';
        A(el.querySelectorAll('[data-val]')).forEach(function (b) {
          var val = b.dataset.val, esta = av.indexOf(val) >= 0;
          b.hidden = !esta;
          b.setAttribute('aria-checked', String(val === sel[k]));
          if (!esta) return;
          var exacto = p.v.filter(function (x) { return x.o[k] === val && p.dims.every(function (_, j) { return j === k || x.o[j] === sel[j]; }); });
          var hay = exacto.length ? exacto.some(function (x) { return x.d; }) : p.v.some(function (x) { return x.o[k] === val && casa(x, k) && x.d; });
          b.classList.toggle('mc-agotado', !hay);
          b.title = hay ? '' : 'Agotado';
          if (p.dims[k].t === 'Color' || p.dims[k].t === 'Tejido' || p.dims[k].t === 'Estampado') {
            var m = p.v.filter(function (x) { return x.o[k] === val && casa(x, k); })[0];
            var mini = b.querySelector('.mc-mini');
            var unica = m && !p.v.some(function (x) { return x.o[k] !== val && x.f[0] === m.f[0]; });
            mini.hidden = !unica; b.classList.toggle('mc-con-foto', !!unica);
            if (unica) mini.firstChild.src = pref + m.f[0];
          }
        });
      });
      if (cambioFoto !== false) ponerFotos(v);
      var dsc = enFicha && v && v.ds && document.querySelector('.gg-ficha-desc'); if (dsc) dsc.textContent = v.ds;
      var precio = q('[data-mc-precio]'), estado = q('[data-mc-estado]');
      precio.innerHTML = v ? (v.a ? '<s>' + eur(v.a) + '</s> ' : '') + eur(v.p) : '';
      estado.textContent = v && !v.d ? 'Agotado en esta opción' : 'Total';
      var pe = enFicha && document.querySelector('[data-precio]'); if (pe && v) pe.textContent = dec(v.p);
      var btn = enFicha ? document.querySelector('[data-anadir]') : q('[data-mc-anadir]');
      if (btn) { btn.disabled = !!(v && !v.d); btn.textContent = v && !v.d ? 'Agotado' : 'Añadir al carrito'; }
      var pz = q('[data-mc-pers]'); if (pz) pz.hidden = !lleva();
      if (bord) {
        bord.textContent = lleva() ? (txt || 'Lucía') : '';
        bord.classList.toggle('mc-ejemplo', !txt);
        bord.style.left = (pos.x * 100) + '%'; bord.style.top = (pos.y * 100) + '%';
      }
    }
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.val !== undefined) { var k = +b.closest('.mc-dim').dataset.k; sel[k] = b.dataset.val; pintar(); }
      else if (b.hasAttribute('data-mc-anadir')) anadir();
    });
    if (galeria) galeria.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      img.src = b.dataset.src; A(galeria.querySelectorAll('button')).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
    var inp = q('[data-mc-texto]');
    if (inp) inp.addEventListener('input', function () { txt = this.value.replace(/[<>]/g, '').trim(); pintar(false); });

    function anadir() {
      var aviso = q('[data-mc-aviso]'), v = actual();
      if (!v || !v.d) { aviso.textContent = 'Esta opción está agotada: elige otra.'; aviso.classList.add('mc-mal'); return false; }
      if (lleva() && !txt) { aviso.textContent = 'Escribe el nombre o la inicial que quieres.'; aviso.classList.add('mc-mal'); if (inp) inp.focus(); return false; }
      var partes = v.o.filter(Boolean);
      if (lleva()) partes.push('Nombre: ' + txt);
      var cantEl = enFicha && document.querySelector('[data-cant]'); var n = Math.max(1, +(cantEl && cantEl.value) || 1);
      var c = leerCesta(), id = p.s + '::' + partes.join('::');
      var ya = c.filter(function (x) { return x.id === id; })[0];
      if (ya) ya.cant += n; else c.push({ id: id, nombre: p.n + (partes.length ? ' · ' + partes.join(' · ') : ''), img: v.f[0], precio: dec(v.p), cant: n });
      guardarCesta(c); aviso.classList.remove('mc-mal');
      var ok = 'Añadido al carrito. <a href="' + pref + 'cesta.html">Ver el carrito</a>';
      var av2 = document.querySelector('[data-aviso-cesta]');
      if (enFicha && av2) { aviso.textContent = ''; av2.innerHTML = ok; } else aviso.innerHTML = ok;
      return true;
    }
    pintar();
    return { anadir: anadir };
  }

  var cajaF = document.querySelector('[data-mc-ficha]');
  if (cajaF && D.p[cajaF.dataset.mcFicha]) {
    var p = D.p[cajaF.dataset.mcFicha]; p.s = cajaF.dataset.mcFicha;
    var img = document.querySelector('[data-ficha-img]'), escena = img.parentNode;
    var col = document.createElement('div'); col.className = 'mc-col-foto';
    escena.parentNode.insertBefore(col, escena); col.appendChild(escena);
    var gal = document.createElement('div'); gal.className = 'mc-galeria'; gal.setAttribute('aria-label', 'Más fotos'); col.appendChild(gal);
    var api = montar(cajaF, p, escena, img, gal, false);
    var btn = document.querySelector('[data-anadir]');
    if (btn) btn.addEventListener('click', function (ev) {
      ev.stopImmediatePropagation();
      if (!api.anadir()) { var a = document.querySelector('[data-aviso-cesta]'); if (a) a.textContent = cajaF.querySelector('[data-mc-aviso]').textContent; }
      else cajaF.querySelector('[data-mc-aviso]').textContent = '';
    }, true);
  }

  var lista = document.querySelector('[data-mc-lista]'), taller = document.querySelector('[data-mc-taller]');
  if (lista && taller && D.taller) {
    lista.innerHTML = D.taller.map(function (s, i) {
      var x = D.p[s]; return '<button type="button" data-s="' + esc(s) + '" aria-pressed="' + (i ? 'false' : 'true') + '" title="' + esc(x.n) + '"><img src="' + esc(x.img) + '" alt="' + esc(x.n) + '" loading="lazy" width="96" height="96"></button>';
    }).join('');
    taller.innerHTML = '<div class="mc-escena"><div class="mc-foto"><img alt="" width="600" height="600" data-mc-img></div><p class="mc-nombre" data-mc-nombre></p></div><div class="mc-mandos"></div>';
    var elegir = function (s) {
      var x = D.p[s]; x.s = s;
      A(lista.querySelectorAll('button')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === s)); });
      taller.querySelector('[data-mc-nombre]').textContent = x.n;
      montar(taller.querySelector('.mc-mandos'), x, taller.querySelector('.mc-foto'), taller.querySelector('[data-mc-img]'), null, true);
    };
    lista.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) elegir(b.dataset.s); });
    elegir(D.taller[0]);
  }

  var sub = document.querySelector('[data-subtotal]'), tabla = document.querySelector('[data-cesta-tabla]');
  if (sub && tabla) {
    var cajaE = document.createElement('div'); cajaE.className = 'mc-envio'; cajaE.setAttribute('aria-live', 'polite');
    tabla.parentNode.insertBefore(cajaE, tabla);
    var pintaE = function () {
      var t = parseFloat(sub.textContent.replace(/[^\d,]/g, '').replace(',', '.')) || 0, falta = D.envio - t;
      cajaE.hidden = tabla.hidden;
      cajaE.innerHTML = (falta > 0 ? 'Te faltan <b>' + eur(falta) + '</b> para el envío gratis.' : '<b>Tu pedido va con envío gratis.</b>') +
        '<div class="mc-envio-barra"><i style="width:' + Math.min(100, t / D.envio * 100) + '%"></i></div>';
    };
    pintaE();
    new MutationObserver(pintaE).observe(sub, { childList: true, characterData: true, subtree: true });
    new MutationObserver(pintaE).observe(tabla, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
