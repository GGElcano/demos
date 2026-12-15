(function () {
  const T = window.GGT, D = window.PILOTO, raiz = document.querySelector('[data-piloto]');
  if (!raiz || !D || !T) return;
  const $ = (s) => raiz.querySelector(s);
  const eur = (n) => (Math.round(n * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const tabs = $('[data-gy-tabs]'), lista = $('[data-gy-lista]'), lineas = $('[data-gy-lineas]'), total = $('[data-gy-total]'), nota = $('[data-gy-nota]'), btn = $('[data-gy-cesta]'), esc = $('[data-gy-escena]');
  const sel = {}; let act = D.slots[0].k;
  const slot = (k) => D.slots.find((s) => s.k === k);
  const pintaTabs = () => { tabs.innerHTML = D.slots.map((s) => `<button type="button" role="tab" data-k="${s.k}" aria-selected="${s.k === act}" class="${sel[s.k] ? 'hecho' : ''}">${s.n}</button>`).join(''); };
  const pintaLista = () => {
    const s = slot(act), cur = sel[act];
    lista.innerHTML = s.prods.map((p) => `<button type="button" class="gy-card" data-s="${p.s}" aria-pressed="${!!(cur && cur.p.s === p.s)}"><img src="${p.img}" alt="" loading="lazy"><b>${p.n}</b><span>${p.a ? `<s>${eur(p.a)}</s>` : ''}${eur(p.p)}</span></button>`).join('');
    if (cur && cur.p.t.length) lista.insertAdjacentHTML('afterend', '');
  };
  const pintaEscena = () => {
    esc.querySelectorAll('.gy-pieza').forEach((el) => {
      const k = el.dataset.slot, cur = sel[k], img = el.querySelector('img');
      el.classList.toggle('activa', k === act);
      if (cur) {
        if (!img || img.getAttribute('src') !== cur.p.img) { el.insertAdjacentHTML('afterbegin', `<img src="${cur.p.img}" alt="${cur.p.n}">`); if (img) img.remove(); const n = el.querySelector('img'); if (!T.quieto() && n.animate) n.animate([{ opacity: 0, translate: '0 -60px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.3,1.4,.5,1)' }); }
        el.classList.add('on');
      } else { if (img) img.remove(); el.classList.remove('on'); }
    });
  };
  const pintaResumen = () => {
    let t = 0, falta = [];
    const filas = D.slots.filter((s) => sel[s.k]).map((s) => {
      const c = sel[s.k]; t += c.p.p;
      if (c.p.t.length && !c.talla) falta.push(s.n.toLowerCase());
      const tallas = c.p.t.length ? `<div class="gy-tallas" data-k="${s.k}">${c.p.t.map((x) => `<button type="button" data-t="${x}" aria-pressed="${c.talla === x}">${x}</button>`).join('')}</div>` : '';
      return `<li><span><b>${s.n}:</b> ${c.p.n}${c.talla ? ' · talla ' + c.talla : ''}${tallas}</span><b>${eur(c.p.p)}</b></li>`;
    });
    lineas.innerHTML = filas.join('') || '<li><span>Elige una pieza de cada tipo.</span></li>';
    total.textContent = eur(t);
    nota.textContent = falta.length ? 'Elige la talla de: ' + falta.join(', ') + '.' : (filas.length ? 'Listo para añadir.' : '');
    btn.disabled = !filas.length || falta.length > 0;
  };
  const todo = () => { pintaTabs(); pintaLista(); pintaEscena(); pintaResumen(); };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; act = b.dataset.k; todo(); });
  esc.addEventListener('click', (e) => { const z = e.target.closest('.gy-pieza'); if (!z) return; act = z.dataset.slot; todo(); });
  lista.addEventListener('click', (e) => { const c = e.target.closest('.gy-card'); if (!c) return; const p = slot(act).prods.find((x) => x.s === c.dataset.s); sel[act] = { p, talla: (sel[act] && sel[act].p.s === p.s) ? sel[act].talla : (p.t.length === 1 ? p.t[0] : '') }; todo(); });
  lineas.addEventListener('click', (e) => { const b = e.target.closest('.gy-tallas button'); if (!b) return; const k = b.parentNode.dataset.k; sel[k].talla = b.dataset.t; todo(); });
  btn.addEventListener('click', () => {
    D.slots.forEach((s) => { const c = sel[s.k]; if (!c) return; T.add({ id: c.p.s + '::' + (c.talla || 'unica'), nombre: c.p.n + (c.talla ? ' · ' + c.talla : ''), img: c.p.img, precio: T.txtPrecio(c.p.p), cant: 1 }, btn); delete sel[s.k]; });
    todo();
  });
  if (matchMedia('(pointer:fine)').matches && !T.quieto()) {
    esc.addEventListener('pointermove', (e) => { const r = esc.getBoundingClientRect(); esc.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 18) + 'deg'); esc.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 8) + 'deg'); });
    esc.addEventListener('pointerleave', () => { esc.style.setProperty('--ry', '0deg'); esc.style.setProperty('--rx', '0deg'); });
  }
  todo();
})();
