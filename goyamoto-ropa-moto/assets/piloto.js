(function () {
  const T = window.GGT, D = window.PILOTO, raiz = document.querySelector('[data-piloto]');
  if (!raiz || !D || !T) return;
  const $ = (s) => raiz.querySelector(s);
  const eur = (n) => (Math.round(n * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const tabs = $('[data-gy-tabs]'), lista = $('[data-gy-lista]'), lineas = $('[data-gy-lineas]'), total = $('[data-gy-total]'), nota = $('[data-gy-nota]'), btn = $('[data-gy-cesta]'), esc = $('[data-gy-escena]');
  const sel = {}; let act = D.slots[0].k; const ultimoF = {};
  const ORD = ['2XS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', 'XXL', '3XL', '4XL', '5XL', '6XL'];
  const factor = (talla) => {                      /* la prenda se ensancha o se estrecha según la talla */
    if (!talla) return 1;
    const tk = String(talla).split(/[ \-(]/)[0].toUpperCase();
    const i = ORD.indexOf(tk);
    if (i >= 0) return 1 + (i - 4) * 0.04;
    const n = parseFloat(tk);
    if (n >= 30 && n <= 50) return 1 + (n - 41) * 0.012;   /* botas: número */
    return 1;
  };
  const espejo = (el) => el.classList.contains('gy-guante-d') || el.classList.contains('gy-bota-d');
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
        const f = factor(cur.talla), sx = f, sy = 1 + (f - 1) * 0.4, sg = espejo(el) ? -1 : 1;
        let n = img;
        if (!img || img.getAttribute('src') !== cur.p.img) {
          if (img) img.remove();
          el.insertAdjacentHTML('afterbegin', `<img src="${cur.p.img}" alt="${cur.p.n}">`); n = el.querySelector('img');
          if (!T.quieto() && n.animate) n.animate([{ opacity: 0, transform: `translateY(-190px) scale(${sx * 1.5 * sg},${sy * 1.5}) rotate(-10deg)` }, { opacity: 1, transform: `translateY(0) scale(${sx * 0.9 * sg},${sy * 0.96}) rotate(2deg)`, offset: .62 }, { opacity: 1, transform: `scale(${sx * sg},${sy})` }], { duration: 900, easing: 'cubic-bezier(.3,1.3,.5,1)' });
        } else if (!T.quieto() && n.animate && ultimoF[k] !== undefined && Math.abs(ultimoF[k] - f) > 0.001) {
          /* cambia la talla: la prenda se estira o se encoge hasta ajustarse */
          const a = ultimoF[k];
          n.animate([{ transform: `scale(${a * sg},${1 + (a - 1) * 0.4})` }, { transform: `scale(${f * (f > a ? 1.07 : 0.94) * sg},${sy})`, offset: .55 }, { transform: `scale(${sx * sg},${sy})` }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' });
        }
        n.style.setProperty('--sx', sx); n.style.setProperty('--sy', sy); ultimoF[k] = f;
        el.classList.add('on');
      } else { if (img) img.remove(); el.classList.remove('on'); delete ultimoF[k]; }
    });
  };

  /* La persona se «viste» de verdad: según las prendas puestas, se borran de la foto su ropa y su piel de esa zona
     (efecto maniquí fantasma) y la prenda ocupa su sitio. Las zonas son % de la figura. */
  const fig = esc.querySelector('.gy-fig'), foto = esc.querySelector('.gy-persona');
  const lienzo = document.createElement('canvas'); lienzo.className = 'gy-lienzo'; lienzo.setAttribute('aria-hidden', 'true');
  const ZONAS = { casco: [[14, -2, 72, 17.5]], chaqueta: [[-2, 16.8, 104, 32.2]], pantalon: [[1, 48.8, 98, 42.2]], guantes: [[-2, 48.8, 21, 10.5], [81, 48.8, 21, 10.5]], botas: [[-3, 90, 106, 11]] };
  const dibujaPersona = () => {
    if (!foto.complete || !foto.naturalWidth) return;
    const w = fig.clientWidth, h = fig.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (lienzo.width !== Math.round(w * d)) { lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d); }
    const c = lienzo.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.drawImage(foto, 0, 0, w, h);
    c.globalCompositeOperation = 'destination-out';
    Object.keys(sel).forEach((k) => (ZONAS[k] || []).forEach(([x, y, ww, hh]) => c.fillRect(w * x / 100, h * y / 100, w * ww / 100, h * hh / 100)));
    c.globalCompositeOperation = 'source-over';
    /* queda un reflejo tenue del cuerpo bajo cada prenda, para que la persona siga ahí */
    c.save(); c.globalAlpha = 0.16;
    Object.keys(sel).forEach((k) => (ZONAS[k] || []).forEach(([x, y, ww, hh]) => { c.save(); c.beginPath(); c.rect(w * x / 100, h * y / 100, w * ww / 100, h * hh / 100); c.clip(); c.drawImage(foto, 0, 0, w, h); c.restore(); }));
    c.restore();
    foto.style.visibility = 'hidden'; if (!lienzo.parentNode) fig.insertBefore(lienzo, foto.nextSibling);
  };
  if (foto.complete) dibujaPersona(); else foto.addEventListener('load', dibujaPersona);
  addEventListener('resize', dibujaPersona);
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
  const todo = () => { pintaTabs(); pintaLista(); pintaEscena(); dibujaPersona(); pintaResumen(); };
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
