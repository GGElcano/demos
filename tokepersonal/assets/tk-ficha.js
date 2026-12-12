(() => {
  'use strict';
  const p = document.querySelector('.ficha-precio [data-precio]'), i = document.querySelector('[data-tk-iva]');
  if (!p || !i) return;
  const pon = () => { const v = parseFloat(p.textContent.replace(/\./g, '').replace(',', '.')); if (v) i.textContent = (v / 1.21).toFixed(2).replace('.', ',') + ' € sin IVA'; };
  new MutationObserver(pon).observe(p, { childList: true, characterData: true, subtree: true });
  pon();
})();
