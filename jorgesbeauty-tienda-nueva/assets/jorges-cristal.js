/* Jorge's (16-dic-2026): las tarjetas de cristal se inclinan un poco hacia el ratón y un brillo sigue al puntero (solo con ratón). */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var html = document.documentElement;
  function inclina(el, max) {
    el.addEventListener('pointermove', function (e) {
      if (html.classList.contains('quieto')) return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--cr-ry', ((x - 0.5) * max).toFixed(2) + 'deg');
      el.style.setProperty('--cr-rx', ((0.5 - y) * max).toFixed(2) + 'deg');
      el.style.setProperty('--cr-mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--cr-my', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--cr-ry', '0deg'); el.style.setProperty('--cr-rx', '0deg');
    });
  }
  [].forEach.call(document.querySelectorAll('.gg-rejilla .gg-prenda'), function (el) { inclina(el, 9); });
  [].forEach.call(document.querySelectorAll('.gg-mitad'), function (el) {
    el.style.transform = 'perspective(900px) rotateX(var(--cr-rx,0deg)) rotateY(var(--cr-ry,0deg))';
    inclina(el, 10);
  });
})();
