(function () {
  var sub = document.querySelector('[data-subtotal]'), tabla = document.querySelector('[data-cesta-tabla]');
  if (!sub || !tabla) return;
  var DESDE = 55;
  var caja = document.createElement('div'); caja.className = 'tg-envio'; caja.setAttribute('aria-live', 'polite');
  tabla.parentNode.insertBefore(caja, tabla);
  function eur(n) { return n.toFixed(2).replace('.', ',') + ' €'; }
  function pinta() {
    var t = parseFloat(sub.textContent.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
    caja.hidden = tabla.hidden;
    var falta = DESDE - t;
    caja.innerHTML = (falta > 0 ? 'Te faltan <b>' + eur(falta) + '</b> para el envío gratis.' : '<b>Tu pedido va con envío gratis.</b>') +
      '<div class="tg-envio-barra"><i style="width:' + Math.min(100, t / DESDE * 100) + '%"></i></div>';
  }
  pinta();
  new MutationObserver(pinta).observe(sub, { childList: true, characterData: true, subtree: true });
  new MutationObserver(pinta).observe(tabla, { attributes: true, attributeFilter: ['hidden'] });
})();
