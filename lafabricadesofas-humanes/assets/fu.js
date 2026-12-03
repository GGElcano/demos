(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eur(n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €'; }
  function guarda(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function lee(k) { try { var v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch (e) { return null; } }

  // Ficha: galería de fotos
  $$('[data-fu-galeria]').forEach(function (g) {
    var img = $('[data-ficha-img]');
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !img) return;
      img.src = b.getAttribute('data-src');
      $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });
  $$('[data-fu-desde]').forEach(function (a) { a.addEventListener('click', function () { guarda('fu-desde', a.getAttribute('data-fu-desde')); }); });

  var raiz = $('[data-fu-conf]'), datosEl = $('#fu-datos');
  if (!raiz || !datosEl) return;
  var D = JSON.parse(datosEl.textContent);
  var MOD = {}; D.modelos.forEach(function (m) { MOD[m.s] = m; });
  var E = { tipo: null, modelo: null, lado: null, hueco: null, tapiz: null, color: null, extras: [], medida: [] };
  var paso = function (n) { return $('[data-fu-paso="' + n + '"]', raiz); };

  function nom(m) { return m.n.charAt(0).toLowerCase() + m.n.slice(1); }
  function tipoN() { var t = D.tipos.filter(function (x) { return x.id === E.tipo; })[0]; return t ? t.n : ''; }
  function modelosDe(tipo) {
    if (tipo === 'conjunto') return [{ s: 'koke-3-2', art: 'El', n: 'Koke 3 + 2 plazas', p: MOD['sofa-koke-3-plazas'].p + MOD['sofa-koke-2-plazas'].p, img: MOD['sofa-koke-3-plazas'].img, colores: MOD['sofa-koke-3-plazas'].colores, incluye: [] }];
    return D.modelos.filter(function (m) { return m.tipo === tipo; });
  }
  function modeloSel() {
    if (!E.modelo || E.modelo === 'otro' || E.tipo === 'relax') return null;
    if (E.modelo === 'koke-3-2') return modelosDe('conjunto')[0];
    return MOD[E.modelo] || null;
  }
  function boton(q, v, html, pulsado, extra) {
    return '<button type="button" class="fu-op' + (extra || '') + '" data-q="' + q + '" data-v="' + esc(v) + '" aria-pressed="' + (pulsado ? 'true' : 'false') + '">' + html + '</button>';
  }

  function pintaModelos() {
    var cont = $('[data-fu-modelos]', raiz), tit = $('[data-fu-tit-modelo]', raiz);
    if (E.tipo === 'relax') {
      tit.textContent = '¿Qué sillón relax?';
      cont.innerHTML = D.relax.map(function (r) { return boton('modelo', r, esc(r), E.modelo === r); }).join('');
      return;
    }
    tit.textContent = E.tipo === 'rinconera' ? 'La rinconera la diseñamos contigo' : '¿De qué modelo partimos?';
    var ms = modelosDe(E.tipo);
    cont.innerHTML = ms.map(function (m) {
      return boton('modelo', m.s, '<img src="' + esc(m.img) + '" alt="" width="72" height="48" loading="lazy"><span>' + esc(m.n) + '<small>' + eur(m.p) + '</small></span>', E.modelo === m.s, ' fu-op-mod');
    }).join('') + boton('modelo', 'otro', '<span>' + (ms.length ? 'Otro de la exposición' : 'A partir de un modelo de la exposición') + '<small>o un diseño tuyo</small></span>', E.modelo === 'otro', ' fu-op-mod');
  }
  function pintaColores() {
    var m = modeloSel(), cont = $('[data-fu-colores]', raiz);
    var cs = (m && m.colores) || [];
    if (E.tapiz === 'Lo elijo en la exposición' || !E.tapiz) { cont.innerHTML = ''; return; }
    var lista = (E.tapiz === 'Tejido antimanchas' ? cs : []).concat(['Otro color: lo elijo en la tienda']);
    cont.innerHTML = '<p class="fu-paso-sub">Color:</p>' + lista.map(function (c) { return boton('color', c, esc(c), E.color === c); }).join('');
  }
  function pintaExtras() {
    var m = modeloSel(), inc = (m && m.incluye) || [];
    var xs = D.extras.filter(function (x) { return x.para.indexOf(E.tipo) >= 0; });
    $('[data-fu-extras]', raiz).innerHTML = xs.length ? xs.map(function (x) {
      var ya = inc.indexOf(x.id) >= 0;
      return boton('extras', x.n, esc(x.n) + (ya ? '<small>ya lo lleva</small>' : ''), ya || E.extras.indexOf(x.n) >= 0, ya ? ' fu-op-ya' : '');
    }).join('') : '<p class="fu-ayuda-txt">' + (E.tipo === 'relax' ? 'El sillón lo ajustamos a tu medida:' : 'El sofá cama lo ajustamos a tu medida:') + '</p>';
    $$('.fu-op-ya', raiz).forEach(function (b) { b.disabled = true; });
  }

  function muestra() {
    var t = E.tipo;
    paso('modelo').hidden = !t;
    paso('lado').hidden = !(t === 'chaise' || t === 'rinconera');
    $('[data-fu-tit-lado]', raiz).textContent = t === 'rinconera' ? '¿Hacia qué lado gira la rinconera?' : '¿A qué lado va la chaiselongue?';
    paso('hueco').hidden = !t || t === 'relax';
    paso('tapiz').hidden = !t;
    paso('extras').hidden = !t;
    $$('.fu-op[data-q="tapiz"]', raiz).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === E.tapiz ? 'true' : 'false'); });
    $$('.fu-op[data-q="lado"]', raiz).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === E.lado ? 'true' : 'false'); });
    $$('.fu-op[data-q="tipo"]', raiz).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === t ? 'true' : 'false'); });
    $$('.fu-op[data-q="medida"]', raiz).forEach(function (b) { b.setAttribute('aria-pressed', E.medida.indexOf(b.getAttribute('data-v')) >= 0 ? 'true' : 'false'); });
    if (t) { pintaModelos(); pintaColores(); pintaExtras(); }
    plano(); resumen();
  }

  // ── El plano: tu pared vista desde arriba, con el sofá dibujado a escala ──
  function el(n, a, txt) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }
  function plano() {
    var svg = $('[data-fu-plano]', raiz), txt = $('[data-fu-plano-txt]', raiz);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var t = E.tipo, m = modeloSel(), h = E.hueco;
    if (!t) { txt.textContent = 'Elige qué buscas y te dibujamos el sofá en tu pared.'; return; }
    if (t === 'relax') {
      svg.appendChild(el('rect', { x: 250, y: 60, width: 140, height: 150, rx: 22, class: 'fu-p-sofa' }));
      svg.appendChild(el('rect', { x: 268, y: 60, width: 104, height: 36, rx: 10, class: 'fu-p-resp' }));
      svg.appendChild(el('text', { x: 320, y: 250, class: 'fu-p-cota', 'text-anchor': 'middle' }, E.modelo || 'Sillón relax'));
      txt.textContent = 'Los sillones relax se prueban: ven a la exposición o pídenos precio del que te guste.';
      return;
    }
    var ancho = m && m.ancho ? m.ancho : null;
    var aMedida = !!(h && (!ancho || ancho > h));
    var sofa = ancho && !aMedida ? ancho : (h ? h - 10 : (t === 'sofa' ? 200 : t === 'cama' ? 170 : 260));
    var pared = h || Math.max(sofa + 40, 240);
    var fondo = (m && m.fondo) || 90;
    var chaise = (t === 'chaise' || t === 'rinconera');
    var fondoCh = (m && m.fondo_chaise) || (t === 'rinconera' ? 200 : 150);
    var conjunto = t === 'conjunto';
    var altoTotal = Math.max(chaise ? fondoCh : fondo, conjunto ? 175 : 0, t === 'cama' ? fondo + 95 : 0);
    var esc_ = Math.min(560 / pared, 220 / altoTotal);
    var x0 = (640 - pared * esc_) / 2, yP = 40;
    // la pared
    svg.appendChild(el('rect', { x: x0 - 6, y: yP - 14, width: pared * esc_ + 12, height: 14, class: 'fu-p-pared' }));
    svg.appendChild(el('text', { x: 320, y: yP - 20, class: 'fu-p-cota', 'text-anchor': 'middle' }, h ? 'Tu pared: ' + h + ' cm' : 'Tu pared'));
    var sx = x0 + (pared - sofa) * esc_ / 2, sw = sofa * esc_, sf = fondo * esc_;
    svg.appendChild(el('rect', { x: sx, y: yP + 2, width: sw, height: sf, rx: 8, class: 'fu-p-sofa' + (aMedida ? ' fu-p-medida' : '') }));
    svg.appendChild(el('rect', { x: sx + 4, y: yP + 6, width: sw - 8, height: sf * 0.3, rx: 5, class: 'fu-p-resp' }));
    if (chaise) {
      var cw = Math.min(sw * 0.42, 110 * esc_), cx = E.lado === 'izquierda' ? sx : sx + sw - cw;
      svg.appendChild(el('rect', { x: cx, y: yP + 2, width: cw, height: fondoCh * esc_, rx: 8, class: 'fu-p-sofa fu-p-chaise' + (aMedida ? ' fu-p-medida' : '') }));
      if (!E.lado) svg.appendChild(el('text', { x: sx + sw - cw / 2, y: yP + fondoCh * esc_ + 18, class: 'fu-p-nota', 'text-anchor': 'middle' }, '¿izquierda o derecha?'));
    }
    if (conjunto) {
      var w2 = Math.min(sw * 0.6, 150 * esc_);
      svg.appendChild(el('rect', { x: sx + (sw - w2) / 2, y: yP + 2 + 175 * esc_ - sf, width: w2, height: sf, rx: 8, class: 'fu-p-sofa' }));
      svg.appendChild(el('text', { x: 320, y: yP + 175 * esc_ - sf - 8, class: 'fu-p-nota', 'text-anchor': 'middle' }, 'el de 2 plazas, enfrente o al lado'));
    }
    if (t === 'cama' && m && m.s === 'sofa-cama-izan') {
      svg.appendChild(el('rect', { x: sx + 6, y: yP + 2 + sf, width: sw - 12, height: (180 - fondo) * esc_, rx: 4, class: 'fu-p-cama' }));
      svg.appendChild(el('text', { x: 320, y: yP + 2 + 180 * esc_ + 16, class: 'fu-p-nota', 'text-anchor': 'middle' }, 'abierta: 180 cm de largo'));
    }
    var lx = sx + sw / 2;
    if (chaise) { var cw2 = Math.min(sw * 0.42, 110 * esc_); lx = E.lado === 'izquierda' ? sx + cw2 + (sw - cw2) / 2 : sx + (sw - cw2) / 2; }
    svg.appendChild(el('text', { x: lx, y: yP + sf / 2 + 14, class: 'fu-p-cota fu-p-cota-in', 'text-anchor': 'middle' },
      ancho && !aMedida ? ancho + ' cm' : (aMedida ? 'a tu medida' : (m ? m.n.replace(/^(Sofá cama|Sofá|Chaiselongue) /, '') : tipoN()))));
    // lo que dice el plano
    if (!h) txt.textContent = ancho ? m.art + ' ' + nom(m) + ' mide ' + ancho + ' cm de ancho. Dinos cuánto mide tu pared y te decimos si cabe.' : 'Dinos cuánto mide tu pared y lo dibujamos a escala.';
    else if (ancho && ancho <= h) txt.innerHTML = '<b>Cabe.</b> ' + m.art + ' ' + esc(nom(m)) + ' mide ' + ancho + ' cm y te sobran ' + (h - ancho) + ' cm.';
    else if (ancho) txt.innerHTML = '<b>No cabe por ' + (ancho - h) + ' cm.</b> No pasa nada: te lo fabricamos a la medida de tu pared en nuestro taller.';
    else txt.innerHTML = 'Las medidas de este modelo te las confirmamos nosotros, o <b>te lo hacemos a la medida de tu pared</b> (' + h + ' cm).';
  }

  function lineas() {
    var m = modeloSel(), L = [];
    if (!E.tipo) return L;
    L.push(['Busco', tipoN()]);
    if (E.modelo) L.push([E.tipo === 'relax' ? 'Tipo' : 'Modelo', m ? m.n + ' (' + eur(m.p) + ' en la tienda)' : (E.tipo === 'relax' ? E.modelo : 'Uno de la exposición o un diseño mío')]);
    if (E.lado && (E.tipo === 'chaise' || E.tipo === 'rinconera')) L.push(['Chaiselongue', 'a la ' + E.lado]);
    if (E.hueco && E.tipo !== 'relax') {
      var a = m && m.ancho;
      L.push(['Mi pared', E.hueco + ' cm' + (a ? (a <= E.hueco ? ' (cabe el de ' + a + ' cm)' : ' (hay que hacerlo a medida)') : '')]);
    }
    if (E.tapiz) L.push(['Tapicería', E.tapiz + (E.color ? ', ' + E.color.toLowerCase() : '')]);
    var inc = (m && m.incluye) || [];
    var ya = D.extras.filter(function (x) { return inc.indexOf(x.id) >= 0; }).map(function (x) { return x.n.toLowerCase(); });
    if (E.extras.length || ya.length) L.push(['Extras', E.extras.join(', ').toLowerCase() + (ya.length ? (E.extras.length ? '; ' : '') + 'ya lleva ' + ya.join(' y ') : '')]);
    if (E.medida.length) L.push(['A mi medida', E.medida.join(', ').toLowerCase()]);
    return L;
  }
  function resumen() {
    var cont = $('[data-fu-resumen]', raiz), m = modeloSel(), L = lineas();
    if (!L.length) { cont.innerHTML = ''; return; }
    var cambios = E.extras.length || E.medida.length || (E.hueco && m && m.ancho && m.ancho > E.hueco) || (E.hueco && m && !m.ancho) || E.modelo === 'otro' || E.tipo === 'rinconera' || E.tapiz === 'Piel de fácil limpieza';
    var ficha = m && m.s !== 'koke-3-2' ? '<a class="fu-link" href="producto/' + esc(m.s) + '.html">Ver la ficha</a>' : '';
    cont.innerHTML = '<h3>' + (E.tipo === 'relax' ? 'Tu sillón' : 'Tu sofá') + '</h3><dl>' + L.map(function (l) { return '<div><dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (m ? '<p class="fu-precio"><b>' + eur(m.p) + '</b> el modelo de la tienda, IVA incluido' + (cambios ? '. <span>Los cambios a medida y los extras te los presupuestamos sin compromiso.</span>' : '.') + ' ' + ficha + '</p>'
         : '<p class="fu-precio"><span>Te damos el precio en cuanto nos lo mandes, sin compromiso.</span></p>');
  }

  raiz.addEventListener('click', function (ev) {
    var b = ev.target.closest('.fu-op'); if (!b || b.disabled) return;
    var q = b.getAttribute('data-q'), v = b.getAttribute('data-v');
    if (q === 'tipo') { if (E.tipo !== v) { E.tipo = v; E.modelo = null; E.lado = null; E.extras = []; E.color = null; var ms = v === 'relax' ? [] : modelosDe(v); if (ms.length === 0 && v === 'rinconera') E.modelo = 'otro'; } }
    else if (q === 'modelo') { E.modelo = v; E.color = null; }
    else if (q === 'lado') E.lado = v;
    else if (q === 'tapiz') { E.tapiz = v; E.color = null; }
    else if (q === 'color') E.color = v;
    else if (q === 'extras' || q === 'medida') { var a = E[q], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); }
    muestra();
  });
  var hueco = $('[data-fu-hueco]', raiz);
  hueco.addEventListener('input', function () { var n = parseInt(hueco.value, 10); E.hueco = n >= 80 && n <= 600 ? n : null; plano(); resumen(); });
  $('[data-fu-wa]', raiz).addEventListener('click', function () {
    var L = lineas();
    var t = 'Hola, he diseñado mi sofá en vuestra web:\n' + (L.length ? L.map(function (l) { return '· ' + l[0] + ': ' + l[1]; }).join('\n') : '· Aún no he elegido nada') + '\n¿Me decís el precio?';
    window.open('https://wa.me/' + D.wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  $('[data-fu-ir]', raiz).addEventListener('click', function (ev) { ev.preventDefault(); $('#fu-res').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  // viene de una ficha: el modelo ya marcado
  var desde = lee('fu-desde');
  if (desde && MOD[desde]) { E.tipo = MOD[desde].tipo; E.modelo = desde; }
  muestra();
})();
