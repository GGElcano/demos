(function () {
  var g = document.querySelector('[data-gc-galeria]'), foto = document.querySelector('[data-ficha-img]');
  if (g && foto) {
    var caja = foto.parentNode, col = document.createElement('div');
    caja.parentNode.insertBefore(col, caja); col.appendChild(caja); col.appendChild(g); g.hidden = false;
    Array.prototype.forEach.call(g.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        foto.src = b.dataset.src;
        Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.gg-variante[data-img]'), function (v) {
      v.addEventListener('click', function () { Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); }); });
    });
  }
  var antes = document.querySelector('[data-gc-antes]'), precio = document.querySelector('.gg-ficha-precio');
  if (antes && precio) { precio.parentNode.insertBefore(antes, precio.nextSibling); antes.hidden = false; }
  var tabla = document.querySelector('[data-cesta-tabla]');
  if (tabla) {
    var caja = document.createElement('div'); caja.className = 'gc-envio';
    caja.innerHTML = '<b>El envío estándar va de nuestra cuenta</b> si la entrega es en la España peninsular (de 5 a 10 días).';
    tabla.parentNode.insertBefore(caja, tabla);
    var pinta = function () { caja.hidden = tabla.hidden; };
    pinta(); new MutationObserver(pinta).observe(tabla, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
