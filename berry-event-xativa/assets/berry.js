(function () {
  const T = window.GGT, D = window.LOTES;
  const raiz = document.querySelector('[data-be-lotes]');
  if (!raiz || !D || !T) return;
  const rej = raiz.querySelector('[data-be-rejilla]'), rango = raiz.querySelector('[data-be-rango]'), out = raiz.querySelector('[data-be-out]');
  const eur = (n) => (Math.round(n * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  rej.innerHTML = D.map((l) => `<article class="be-lote" data-p="${l.p}" data-s="${l.s}"><div class="be-tilt"><div class="be-giro">
    <div class="be-cara be-frente"><img src="${l.img}" alt="${l.n}" loading="lazy"><div class="be-pie"><b>${l.n}</b><span>${eur(l.p)} + IVA</span></div><button type="button" class="be-ver">Ver qué lleva</button></div>
    <div class="be-cara be-dorso"><b>${l.n}</b><ul>${l.items.map((i) => `<li>${i}</li>`).join('')}</ul><div class="be-acc"><button type="button" class="btn acento be-add">Añadir · ${eur(l.p)}</button><button type="button" class="be-volver">Volver</button></div></div>
  </div></div></article>`).join('');
  const act = () => {
    const v = +rango.value;
    out.textContent = 'hasta ' + v + ' €';
    rej.querySelectorAll('.be-lote').forEach((a) => a.classList.toggle('fuera', +a.dataset.p > v));
  };
  rango.addEventListener('input', act); act();
  rej.addEventListener('click', (e) => {
    const lote = e.target.closest('.be-lote'); if (!lote) return;
    const giro = lote.querySelector('.be-giro');
    if (e.target.closest('.be-ver')) giro.classList.add('vuelta');
    else if (e.target.closest('.be-volver')) giro.classList.remove('vuelta');
    else if (e.target.closest('.be-add')) {
      const l = D.find((x) => x.s === lote.dataset.s);
      T.add({ id: l.s, nombre: l.n, img: l.img, precio: T.txtPrecio(l.p), cant: 1 }, e.target.closest('.be-add'));
    }
  });
  if (matchMedia('(pointer:fine)').matches && !T.quieto()) {
    rej.querySelectorAll('.be-lote').forEach((a) => {
      const t = a.querySelector('.be-tilt');
      a.addEventListener('pointermove', (e) => { const r = a.getBoundingClientRect(); t.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 10) + 'deg'); t.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7) + 'deg'); });
      a.addEventListener('pointerleave', () => { t.style.setProperty('--ry', '0deg'); t.style.setProperty('--rx', '0deg'); });
    });
  }
})();
