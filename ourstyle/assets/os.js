(() => {
  'use strict';
  const T = window.GGT, D = window.OS; if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, quieto } = T;
  const GIRA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const minis = $('.os-minis'), gal = $('.ficha-gal');
  if (minis && gal) gal.appendChild(minis);

  $$('.tarjeta[data-slug]').forEach(t => {
    const c = D.caras[t.dataset.slug], img = $('.tarjeta-img img', t); if (!c || !img) return;
    const b = document.createElement('button'); let k = 0;
    b.type = 'button'; b.className = 'os-mini'; b.innerHTML = GIRA; b.setAttribute('aria-label', 'Ver la otra cara de ' + t.querySelector('h3').textContent);
    b.addEventListener('click', () => {
      k = 1 - k; img.classList.add('os-canto');
      setTimeout(() => { img.src = ruta(c[k]); img.classList.remove('os-canto'); }, quieto() ? 0 : 220);
    });
    t.appendChild(b);
  });

  const cont = $('[data-os-look]'); if (!cont) return;
  const st = { p: 0, g: 0, ang: 0 };
  const paso = (n, t, c) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span></h3>${c}</div>`;
  const opc = (p, a, k) => `<button type="button" class="os-op" data-${a}="${k}" aria-pressed="false"><span class="os-opf"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"></span><b>${esc(p.n.replace(/^(Camiseta|Sudadera|Gorra) (oversize |orgánica |cropped )?/, ''))}</b><small>${euro(p.pr)}</small></button>`;
  cont.innerHTML = `<div class="pz-in os-in">
    <div class="pz-escenario-col"><div class="os-esc">
      <div class="os-gorra"><img alt=""></div>
      <div class="os-giro"><div class="os-cuerpo"><img class="a" alt="" draggable="false"><img class="b" alt="" draggable="false"></div></div>
      <div class="os-pie"><p class="os-cara" aria-live="polite"></p><button type="button" class="os-vuelta">${GIRA}<span>Dale la vuelta</span></button></div>
    </div></div>
    <div class="pz-pasos">
      ${paso(1, 'La prenda', `<div class="os-ops" role="group" aria-label="La prenda">${D.prendas.map((p, k) => opc(p, 'p', k)).join('')}</div>`)}
      ${paso(2, 'La gorra', `<div class="os-ops" role="group" aria-label="La gorra">${D.gorras.map((p, k) => opc(p, 'g', k)).join('')}<button type="button" class="os-op os-sin" data-g="-1" aria-pressed="false"><span class="os-opf">${ICO.x}</span><b>Sin gorra</b></button></div>`)}
      <div class="resumen"><ul class="res-lineas"></ul><p class="res-total"><span>Tu look</span><strong></strong></p><button type="button" class="btn acento ancho" data-add>${ICO.bolsa}<span></span></button></div>
    </div></div>`;
  const giro = $('.os-giro', cont), cuerpo = $('.os-cuerpo', cont), A = $('img.a', cont), B = $('img.b', cont), gor = $('.os-gorra', cont), gi = $('img', gor);
  const prenda = () => D.prendas[st.p], gorra = () => D.gorras[st.g];
  const girar = (a, seco) => { st.ang = a; cuerpo.style.transition = seco ? 'none' : ''; cuerpo.style.transform = `rotateY(${a}deg)`; if (!seco) cara(); };
  const cara = () => { const atras = (Math.round(st.ang / 180) % 2) === 0; $('.os-cara', cont).textContent = !prenda().b ? 'Por delante' : atras ? 'Por detrás' : 'Por delante'; };
  const cargaPrenda = () => {
    const p = prenda(); A.src = ruta(p.img); A.alt = p.n; B.src = ruta(p.b || p.img); B.alt = p.n + ', la otra cara';
    $('.os-vuelta', cont).hidden = !p.b; giro.classList.toggle('fija', !p.b);
  };
  const totales = () => {
    const l = [prenda(), gorra()].filter(Boolean), t = l.reduce((s, p) => s + p.pr, 0);
    $('.res-lineas', cont).innerHTML = l.map(p => `<li><span>${esc(p.n)}</span><span>${euro(p.pr)}</span></li>`).join('');
    $('.res-total strong', cont).textContent = euro(t);
    $('[data-add] span', cont).textContent = l.length > 1 ? 'Añadir el look a la cesta' : 'Añadir a la cesta';
    $$('[data-p]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === st.p));
    $$('[data-g]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === st.g));
  };
  const ponGorra = () => {
    const p = gorra(); gor.classList.toggle('fuera', !p);
    if (p) { gi.src = ruta(p.img); gi.alt = p.n; gor.classList.remove('cae'); void gor.offsetWidth; gor.classList.add('cae'); }
  };
  const ponPrenda = () => {
    const base = Math.round(st.ang / 360) * 360;
    if (quieto()) { cargaPrenda(); girar(base); return; }
    girar(base + 360); setTimeout(cargaPrenda, 330);
    if (!prenda().b) setTimeout(cara, 340);
  };
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p != null) { if (+b.dataset.p !== st.p) { st.p = +b.dataset.p; ponPrenda(); totales(); } }
    else if (b.dataset.g != null) { st.g = +b.dataset.g; ponGorra(); totales(); }
    else if (b.classList.contains('os-vuelta')) girar(Math.round(st.ang / 180) * 180 + 180);
    else if (b.hasAttribute('data-add')) [[prenda(), A], [gorra(), gi]].filter(x => x[0]).forEach(([p, im], k) => setTimeout(() => add(linea(p, { v: null, x: [] }, 1), im), k * 320));
  });
  let x0 = null, a0 = 0;
  giro.addEventListener('pointerdown', e => { if (!prenda().b) return; x0 = e.clientX; a0 = st.ang; giro.setPointerCapture(e.pointerId); });
  giro.addEventListener('pointermove', e => { if (x0 != null) girar(a0 + (e.clientX - x0) * 0.7, true); });
  const fin = () => { if (x0 == null) return; x0 = null; girar(Math.round(st.ang / 180) * 180); };
  giro.addEventListener('pointerup', fin); giro.addEventListener('pointercancel', fin);
  st.p = Math.max(0, D.prendas.findIndex(p => p.s === 'vivir-en-cholas'));
  cargaPrenda(); ponGorra(); girar(0); totales();
  if ('IntersectionObserver' in window && !quieto()) {
    const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(() => { if (st.ang === 0 && x0 == null) { girar(180); setTimeout(() => { if (st.ang === 180 && x0 == null) girar(360); }, 1700); } }, 700); }, { threshold: .5 });
    o.observe(giro);
  }
})();
