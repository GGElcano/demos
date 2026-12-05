window.LZ_COCHES=[["c-bmw", "BMW", 125], ["c-mercedes-benz", "Mercedes-Benz", 57], ["c-audi", "Audi", 42], ["c-volkswagen", "Volkswagen", 37], ["c-ford", "Ford", 16], ["c-opel", "Opel", 13], ["c-porsche", "Porsche", 13], ["c-land-rover", "Land Rover", 11], ["c-cadillac", "Cadillac", 10], ["c-seat", "Seat", 9], ["c-hyundai", "Hyundai", 8], ["c-peugeot", "Peugeot", 7], ["c-honda", "Honda", 7], ["c-infiniti", "Infiniti", 6], ["c-mini", "Mini", 6], ["c-skoda", "Skoda", 6], ["c-volvo", "Volvo", 5], ["c-jaguar", "Jaguar", 5], ["c-renault", "Renault", 4], ["c-lexus", "Lexus", 4], ["c-citroen", "Citroën", 4], ["c-mazda", "Mazda", 4], ["c-nissan", "Nissan", 4], ["c-kia", "Kia", 4], ["c-toyota", "Toyota", 3], ["c-fiat", "Fiat", 3], ["c-acura", "Acura", 3], ["c-maserati", "Maserati", 2], ["c-lincoln", "Lincoln", 2], ["c-saab", "Saab", 2], ["c-chrysler", "Chrysler", 2], ["c-aston-martin", "Aston Martin", 2], ["c-buick", "Buick", 2], ["c-mercury", "Mercury", 2], ["c-mitsubishi", "Mitsubishi", 2], ["c-alfa-romeo", "Alfa Romeo", 2], ["c-chevrolet", "Chevrolet", 2]];
(function () {
  var chips = document.querySelector('[data-chips]'), tit = document.querySelector('[data-listado-titulo]');
  if (!chips || !window.LZ_COCHES) return;
  var caja = document.createElement('div'); caja.className = 'lz-coche';
  var opts = '<option value="">Todas las marcas</option>' + window.LZ_COCHES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + ' (' + c[2] + ')</option>'; }).join('');
  caja.innerHTML = '<label for="lzCoche">Tu coche</label><select id="lzCoche">' + opts + '</select>';
  chips.parentNode.insertBefore(caja, chips);
  var sel = caja.querySelector('select');
  var nombres = {};
  window.LZ_COCHES.forEach(function (c) { nombres[c[0]] = c[1]; });
  Array.prototype.forEach.call(chips.querySelectorAll('.gg-chip'), function (ch) { nombres[ch.dataset.cat] = ch.textContent; });
  var q = new URLSearchParams(location.search).get('q');
  function pinta() {
    var h = (location.hash || '').replace('#', '');
    sel.value = h.indexOf('c-') === 0 ? h : '';
    if (q) return;
    if (!tit) return;
    tit.textContent = !h ? 'Toda la tienda' : (h.indexOf('c-') === 0 ? 'Piezas para ' + (nombres[h] || '') : (nombres[h] || 'Toda la tienda'));
  }
  sel.addEventListener('change', function () { location.hash = sel.value || ''; if (!sel.value) { history.replaceState(null, '', location.pathname + location.search); window.dispatchEvent(new HashChangeEvent('hashchange')); } });
  window.addEventListener('hashchange', pinta);
  chips.addEventListener('click', function () { setTimeout(pinta, 0); });
  pinta();
})();
