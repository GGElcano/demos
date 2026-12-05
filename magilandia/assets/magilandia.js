(function () {
  var sub = document.querySelector('[data-subtotal]'), tabla = document.querySelector('[data-cesta-tabla]');
  if (!sub || !tabla) return;
  var caja = document.createElement('div'); caja.className = 'mg-envio'; caja.setAttribute('aria-live', 'polite');
  tabla.parentNode.insertBefore(caja, tabla);
  function eur(n) { return n.toFixed(2).replace('.', ',') + ' €'; }
  function pinta() {
    var t = parseFloat(sub.textContent.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
    caja.hidden = tabla.hidden;
    var falta = 65 - t;
    caja.innerHTML = (falta > 0 ? 'Te faltan <b>' + eur(falta) + '</b> para el envío gratis y para elegir tu primer regalo.' : '<b>Tu pedido va con envío gratis y ya puedes elegir tu regalo.</b>') +
      '<div class="mg-envio-barra"><i style="width:' + Math.min(100, t / 65 * 100) + '%"></i></div>';
  }
  pinta();
  new MutationObserver(pinta).observe(sub, { childList: true, characterData: true, subtree: true });
  new MutationObserver(pinta).observe(tabla, { attributes: true, attributeFilter: ['hidden'] });
})();
