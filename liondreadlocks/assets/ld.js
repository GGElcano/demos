(function () {
  var btn = document.querySelector('[data-anadir]');
  if (!btn) return;
  var compra = document.querySelector('.gg-compra');
  var bloques = Array.prototype.slice.call(document.querySelectorAll('[data-ld-mover]'));
  bloques.forEach(function (b) { if (compra) compra.parentNode.insertBefore(b, compra); });
  var datos = document.querySelector('[data-ld-precios]');
  var tabla = datos ? JSON.parse(datos.textContent) : null;
  var precioEl = document.querySelector('[data-precio]');
  var base = btn.dataset.nombre, baseSlug = btn.dataset.slug;
  function eur(n) { return n.toFixed(2).replace('.', ','); }
  function elegido(titulo) {
    var g = document.querySelector('[data-ld-grupo="' + titulo + '"]') || (tabla && tabla.principal === titulo ? document.querySelector('[data-variantes]') : null);
    if (!g) return null;
    var b = g.querySelector('[aria-pressed="true"]');
    return b ? b.dataset.nombre : null;
  }
  function recalcula() {
    if (!tabla || !precioEl) return;
    var clave = tabla.grupos.map(elegido).join('|');
    var p = tabla.precios[clave];
    if (p == null) {
      p = tabla.base;
      tabla.grupos.forEach(function (t) { var d = (tabla.difs[t] || {})[elegido(t)]; if (d) p += d; });
    }
    precioEl.textContent = eur(p);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-ld-grupo]'), function (g) {
    Array.prototype.forEach.call(g.querySelectorAll('.gg-variante'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(g.querySelectorAll('.gg-variante'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var t = g.querySelector('[data-ld-elegido]'); if (t) t.textContent = b.dataset.nombre;
        recalcula();
      });
    });
  });
  var vp = document.querySelector('[data-variantes]');
  if (vp) {
    Array.prototype.forEach.call(vp.querySelectorAll('.gg-variante'), function (b) {
      b.addEventListener('click', function () { var t = document.querySelector('[data-ld-principal]'); if (t) t.textContent = b.dataset.nombre; setTimeout(recalcula, 0); });
    });
  }
  recalcula();
  Array.prototype.forEach.call(document.querySelectorAll('[data-ld-pers] .gg-variante'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(b.parentNode.querySelectorAll('.gg-variante'), function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
    });
  });
  btn.addEventListener('click', function (ev) {
    var aviso = document.querySelector('[data-aviso-cesta]');
    var partes = [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-ld-grupo]'), function (g) {
      var b = g.querySelector('[aria-pressed="true"]'); if (b) partes.push(b.dataset.nombre);
    });
    var falta = null;
    Array.prototype.forEach.call(document.querySelectorAll('[data-ld-pers]'), function (p) {
      var titulo = p.dataset.ldPers, v = '';
      var b = p.querySelector('[aria-pressed="true"]'), i = p.querySelector('input,textarea');
      if (b) v = b.dataset.nombre; else if (i) v = i.value.trim();
      if (v) partes.push(titulo + ': ' + v); else if (p.hasAttribute('data-obligatorio') && !falta) falta = p;
    });
    if (falta) {
      ev.stopImmediatePropagation(); ev.preventDefault();
      if (aviso) aviso.textContent = 'Falta un dato: ' + falta.dataset.ldPers.toLowerCase() + '.';
      var foco = falta.querySelector('input,textarea,button'); if (foco) foco.focus();
      return;
    }
    btn.dataset.nombre = base + (partes.length ? ' · ' + partes.join(' · ') : '');
    btn.dataset.slug = baseSlug + (partes.length ? '::' + partes.join('::') : '');   }, true);
})();
(function () {
  var sub = document.querySelector('[data-subtotal]'), tabla = document.querySelector('[data-cesta-tabla]');
  if (!sub || !tabla) return;
  var caja = document.createElement('div'); caja.className = 'ld-envio'; caja.setAttribute('aria-live', 'polite');
  tabla.parentNode.insertBefore(caja, tabla);
  function eur(n) { return n.toFixed(2).replace('.', ',') + ' €'; }
  function pinta() {
    var t = parseFloat(sub.textContent.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
    caja.hidden = tabla.hidden;
    var falta = 50 - t;
    caja.innerHTML = (falta > 0 ? 'Te faltan <b>' + eur(falta) + '</b> para el envío gratis (Península y Baleares).' : '<b>Tu pedido va con envío gratis</b> (Península y Baleares).') +
      '<div class="ld-envio-barra"><i style="width:' + Math.min(100, t * 2) + '%"></i></div>';
  }
  pinta();
  new MutationObserver(pinta).observe(sub, { childList: true, characterData: true, subtree: true });
  new MutationObserver(pinta).observe(tabla, { attributes: true, attributeFilter: ['hidden'] });
})();
