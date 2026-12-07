(function () {
  'use strict';
  var COSMETICA = ["aceite-seco", "acondicionador-biotina-jason", "acondicionador-jojoba-ricino", "antiedad-cremosa", "antiedad-ligera", "arcilla-blanca", "arcilla-purpura", "brisa-oceanica", "brume-active", "champu-biotina-jason", "contorno-ojos", "crema-calmante-cattier", "crema-dia-redensificante", "dentargile-limon", "dentargile-propoleos", "dentifrico-camomila", "dentifrico-coco", "dentifrico-salvia", "desodorante-aloe-vera-jason", "desodorante-arbol-te-jason", "desodorante-lavanda-jason", "ducha-verbena", "exfoliante-arcilla", "exfoliante-corporal", "gel-champu-ss", "gel-de-ducha-champu-familiar-bio-cattier", "gel-matcha-yuzu", "gel-suave-cuidado-delicado", "hidratante-dia", "hidratante-noche", "jabon-acacia-sauco", "jabon-de-alepo-original-sapone-di-un-tempo", "jabon-de-marsella", "leche-corporal-modeladora", "leche-corporal-nutritiva", "leche-corporal-regeneradora", "leche-corporal-suavizante", "manteca-karite", "manteca-karite-ecologica", "mascarilla-arcilla-negra", "mascarilla-arcilla-rosa", "mascarilla-arcilla-verde", "mascarilla-hidratante", "micelar-calmante-cattier", "nutritiva-piel-seca", "ojos-labios-redensificante", "serum-calmante-suave", "serum-redensificante", "serum-sos", "sleeping-cream", "sleeping-cream-reconfortante", "sleeping-cream-redensificante", "vitamina-e-jason"];
  var filas = document.querySelector('[data-cesta-filas]');
  var tot = document.querySelector('[data-cesta-tot]');
  if (!filas || !tot) return;
  var caja = document.createElement('div');
  caja.className = 'eco-ticket';
  caja.setAttribute('aria-live', 'polite');
  var boton = tot.querySelector('.btn-carrito');
  tot.insertBefore(caja, boton);
  function num(s) { var v = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; }
  function eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function pintar() {
    var c = [];
    try { c = JSON.parse(localStorage.getItem('cesta-ecorigen') || '[]'); } catch (e) { c = []; }
    var si = 0, no = 0;
    c.forEach(function (x) {
      var slug = String(x.id).split('::')[0], t = num(x.precio) * x.cant;
      if (COSMETICA.indexOf(slug) >= 0) no += t; else si += t;
    });
    if (!c.length) { caja.innerHTML = ''; return; }
    caja.innerHTML = '<b>Monedero ECOrigen</b><span>Con Ticket Restaurant, Sodexo o Cheque Gourmet puedes pagar <strong>' + eur(si) + '</strong> de este pedido.</span>' +
      (no ? '<span class="eco-ticket-no">La cosmética (' + eur(no) + ') se paga con tarjeta, PayPal, Bizum o transferencia.</span>' : '') +
      '<a href="monedero.html">Cómo funciona</a>';
  }
  pintar();
  new MutationObserver(pintar).observe(filas, { childList: true });
})();
