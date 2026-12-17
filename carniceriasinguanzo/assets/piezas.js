/* Tienda v2 · las escenas de la portada:
   ESCAPARATE (fila en perspectiva, el de delante grande y los demás de canto),
   EXPOSITOR (sala, tarjetas de cristal a los lados, barra abajo y barrido de luz),
   ANILLO (tres vistas, anillo 3D, pasarela y fila, con el panel de lo que lleva cada colección),
   ÓRBITA (productos flotando en órbita; al tocar uno se queda solo y en grande).
   Todo con las fotos REALES de la tienda (recortadas cuando tienen el fondo liso). */
(() => {
  'use strict';
  const T = window.GGT; if (!T) return;
  const { G, $, $$, euro, esc, ruta, ICO, quieto, add, linea, precioDe, opciones, faltaExtra, rapida } = T;
  const dos = k => String(k + 1).padStart(2, '0');
  const precioTxt = (p, sel) => { const pr = sel ? precioDe(p, sel) : p.pr; return pr != null ? euro(pr) + (p.un && !sel ? ' / ' + p.un : '') : (p.pt || G.sin_precio || 'Consultar'); };
  const comprable = p => p.c && p.pr != null;
  const arrastre = (esc_, ir, ignorar) => {
    let x0 = null;
    esc_.addEventListener('pointerdown', e => { if (e.target.closest(ignorar)) return; x0 = e.clientX; });
    esc_.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) < 45) return; esc_.dataset.arrastre = '1'; setTimeout(() => delete esc_.dataset.arrastre, 80); ir(dx < 0 ? 1 : -1); });
    esc_.addEventListener('click', e => { if (esc_.dataset.arrastre) { e.stopPropagation(); e.preventDefault(); } }, true);
  };
  const visible = (el, fn, th = 0.15) => { if ('IntersectionObserver' in window) new IntersectionObserver(es => fn(es[0].isIntersecting), { threshold: th }).observe(el); else fn(true); };

  // ================= ESCAPARATE =================
  (() => {
    const escn = document.getElementById('escEscena'); if (!escn || !G.esc) return;
    const D = G.esc, P = D.items, n = P.length, area = $('.esc-area', escn), ul = $('.esc-items', escn);
    if (D.modo === 'tarjeta') ul.innerHTML = P.map((p, k) => `<li class="esc-item tarjeta"><button type="button" aria-label="Ver ${esc(p.n)}"><img src="${esc(ruta(p.img))}" alt="${esc(p.n)}"${k ? ' loading="lazy"' : ''}></button></li>`).join('');
    const items = $$('.esc-item', escn), balda = $('.esc-balda', escn), det = $('.esc-detalle', escn);
    let i = 0, modo = 'fila', tocado = 0;
    const sel = P.map(p => ({ v: p.v ? Math.max(0, p.v.o.findIndex(x => x.st !== false)) : null, x: [] }));
    const S = [1, 0.66, 0.55, 0.47, 0.41, 0.36, 0.32, 0.29], PEND = 0.18;
    const aspecto = k => (D.modo === 'tarjeta' ? 0.8 : (P[k].r ? P[k].r.w / P[k].r.h : 1));
    function colocar() {
      const W = area.clientWidth, H = area.clientHeight, movil = W < 820;
      const base = H * (movil ? 0.9 : 0.86), hx = W * (movil ? 0.3 : 0.23);
      const tope = movil ? W * 1.05 : W * 0.6;
      // alto de cada producto: lo que pide el escenario, sin pasarse de ancho (las fotos apaisadas no se comen la escena)
      const alto = (k, hMax, wMax) => Math.min(hMax, wMax / aspecto(k));
      const pos = {};
      let xPrev = hx, wPrev = 0;
      for (let q = 0; q < n; q++) {
        const k = (i + q) % n, s = S[Math.min(q, S.length - 1)];
        const h = alto(k, H * (movil ? 0.6 : 0.56), W * (movil ? 0.5 : 0.28));
        const w = h * aspecto(k) * s;
        const x = q ? xPrev + wPrev * (q === 1 ? 0.36 : 0.22) + w * 0.26 : hx;
        pos[k] = { q, h, s, x, w };
        xPrev = x; wPrev = w;
      }
      let ultimo = hx;
      items.forEach((el, k) => {
        const { q, h: h0, s: s0, x: x0, w } = pos[k];
        let x = x0, y = base - (x0 - hx) * PEND, s = s0, ry = q ? 24 : 0, op = 1, z = 30 - q, h = h0;
        if (modo === 'detalle') {
          if (q === 0) { x = W * (movil ? 0.5 : 0.3); y = base; s = 1; h = alto(k, H * (movil ? 0.7 : 0.74), W * (movil ? 0.8 : 0.42)); ry = 0; }
          else { x = W * 0.85; y = base; s = 0.4; op = 0; }
        } else if (q === n - 1 && el.dataset.sale) { x = hx - W * 0.28; y = base + W * 0.02; s = 1.05; op = 0; ry = 0; }
        else if (q > 7 || x + w / 2 > tope) op = 0;
        else ultimo = Math.max(ultimo, x + w * 0.4);
        el.style.height = h + 'px';
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${s}) perspective(1000px) rotateY(${ry}deg)`;
        el.style.opacity = op; el.style.zIndex = z;
        el.classList.toggle('delante', q === 0);
        el.style.pointerEvents = op > 0.2 && (q === 0 || modo === 'fila') ? 'auto' : 'none';
        $('button', el).tabIndex = q === 0 ? 0 : -1;
      });
      if (modo === 'detalle') { balda.style.transform = `translate(0px, ${base}px) rotate(0deg)`; balda.style.width = (movil ? W : W * 0.56) + 'px'; }
      else { const x0 = hx - pos[i].w * 0.5, largo = (ultimo - x0) / Math.cos(Math.atan(PEND)); balda.style.transform = `translate(${x0}px, ${base + (hx - x0) * PEND}px) rotate(${-Math.atan(PEND) * 180 / Math.PI}deg)`; balda.style.width = largo + 'px'; }
      escn.dataset.modo = modo;
    }
    function textos() {
      const p = P[i];
      $('.esc-num', escn).textContent = dos(i);
      $('.esc-cat', escn).textContent = p.cat ? ' · ' + p.cat : '';
      $('.esc-t1', escn).textContent = p.t1; $('.esc-t2', escn).textContent = p.t2 || '';
      $('.esc-desc', escn).textContent = p.d ? (p.d.length > 125 ? p.d.slice(0, 120).replace(/\s+\S*$/, '') + '…' : p.d) : '';
      $('.esc-precio', escn).textContent = precioTxt(p, sel[i]);
      $('.esc-indice b', escn).textContent = dos(i);
      if (modo === 'detalle') detalle();
    }
    function detalle() {
      const p = P[i], s = sel[i];
      const ops = opciones(p, s, () => { $('.esc-precio', escn).textContent = precioTxt(p, s); });
      const notas = [[p.d ? 'Descripción' : null, p.d], ...((G.notas || []))].filter(x => x[0] && x[1]);
      det.innerHTML = ops.h + (comprable(p) ? `<button type="button" class="esc-add">${ICO.bolsa}Añadir a la cesta</button><p class="aviso-cesta" data-ef aria-live="polite"></p>` : '')
        + `<a class="esc-mas" href="${esc(ruta(p.u))}">Ver la ficha completa</a>`
        + (notas.length ? `<div class="acordeon">${notas.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}</div>` : '');
      ops.montar(det);
      const b = $('.esc-add', det);
      if (b) b.addEventListener('click', () => { const f = faltaExtra(p, s); if (f >= 0) { $('[data-ef]', det).textContent = `Elige ${p.x[f].t.toLowerCase()} antes de añadirlo.`; return; } add(linea(p, s, 1), $('img', items[i])); });
    }
    function ir(k) { const antes = i; items.forEach(el => delete el.dataset.sale); i = ((k % n) + n) % n; if (i === (antes + 1) % n) items[antes].dataset.sale = '1'; colocar(); textos(); }
    function abrir(v) {
      modo = v ? 'detalle' : 'fila'; det.hidden = !v; escn.closest('section').classList.toggle('detalle', v); $('.esc-ver', escn).hidden = v; $('.esc-volver', escn).hidden = !v;
      colocar(); textos();
      if (v) $('.esc-volver', escn).focus({ preventScroll: true }); else $('.esc-ver', escn).focus({ preventScroll: true });
    }
    items.forEach((el, k) => $('button', el).addEventListener('click', () => { if (escn.dataset.arrastre) return; tocado = Date.now(); const q = ((k - i) % n + n) % n; if (q === 0 && modo === 'fila') abrir(true); else if (q) ir(k); }));
    $('.esc-ver', escn).addEventListener('click', () => { tocado = Date.now(); abrir(true); });
    $('.esc-volver', escn).addEventListener('click', () => abrir(false));
    $('.esc-prev', escn).addEventListener('click', () => { tocado = Date.now(); if (modo === 'detalle') abrir(false); ir(i - 1); });
    $('.esc-next', escn).addEventListener('click', () => { tocado = Date.now(); if (modo === 'detalle') abrir(false); ir(i + 1); });
    arrastre(escn, d => { tocado = Date.now(); if (modo === 'detalle') abrir(false); ir(i + d); }, '.esc-txt, .esc-ctl, .esc-volver');
    escn.addEventListener('keydown', e => { if (e.target.closest('.opcs, input')) return; if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); else if (e.key === 'Escape' && modo === 'detalle') abrir(false); });
    addEventListener('resize', colocar);
    let ve = true; visible(escn, v => { ve = v; });
    setInterval(() => { if (ve && modo === 'fila' && !quieto() && Date.now() - tocado > 9000 && !document.hidden) ir(i + 1); }, 4800);
    colocar(); textos();
  })();

  // ================= EXPOSITOR =================
  (() => {
    const escn = document.getElementById('exEscena'); if (!escn || !G.expo) return;
    const D = G.expo, items = D.items, n = items.length;
    const tabs = D.tabs.length > 1 ? `<div class="ex-tabs" role="tablist" aria-label="Secciones">${D.tabs.map((t, k) => `<button type="button" role="tab" data-tab="${esc(t)}" aria-selected="${!k}"${k ? '' : ' class="on"'}>${esc(t)}</button>`).join('')}</div>` : '';
    escn.insertAdjacentHTML('beforeend', `${tabs}
      <button type="button" class="ex-fl prev" aria-label="Producto anterior">${ICO.izq}</button>
      <ul class="ex-cartas">${items.map(p => `<li><button type="button" class="ex-carta" aria-pressed="false" aria-label="${esc(p.n)}"><img src="${esc(ruta(p.r.src))}" alt="" loading="lazy"><strong>${esc(p.n)}</strong><span>${esc(precioTxt(p))}</span></button></li>`).join('')}</ul>
      <span class="ex-peana" aria-hidden="true"></span>
      <div class="ex-modelo"><img class="on" alt=""><img alt=""><span class="ex-barrido"></span><span class="ex-sombra"></span></div>
      <button type="button" class="ex-fl next" aria-label="Producto siguiente">${ICO.der}</button>
      <div class="ex-barra"><img class="ex-b-img" alt="" width="96" height="96"><p class="ex-b-txt" aria-live="polite"><strong></strong><span></span><em></em></p><div class="ex-opcs" role="radiogroup"></div><span class="ex-accion"></span></div>`);
    const cartas = $$('.ex-carta', escn), btabs = $$('.ex-tabs button', escn), fotos = $$('.ex-modelo img', escn), barrido = $('.ex-barrido', escn);
    let i = 0, frente = 0, turno = 0;
    const sel = items.map(p => ({ v: p.v ? Math.max(0, p.v.o.findIndex(x => x.st !== false)) : null, x: [] }));
    function colocar() {
      const W = escn.clientWidth, movil = W < 760;
      const cw = cartas[0].offsetWidth, mw = $('.ex-modelo', escn).offsetWidth;
      const hueco = (movil ? mw * 0.42 : mw * 0.46) + cw * 0.5 + (movil ? 4 : 22), paso = cw + (movil ? 10 : 18);
      cartas.forEach((c, k) => {
        let o = k - i; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        const a = Math.abs(o), vis = movil ? 2 : 3;
        const x = o === 0 ? 0 : Math.sign(o) * (hueco + (a - 1) * paso);
        c.style.transform = `translate(-50%, -50%) translateX(${x}px) scale(${o === 0 ? 0.7 : a === 1 ? 1 : a === 2 ? 0.92 : 0.84})`;
        c.style.opacity = o === 0 ? 0 : a <= vis - 1 ? 1 : a === vis ? 0.45 : 0;
        c.style.pointerEvents = o === 0 || a > vis ? 'none' : 'auto';
        c.tabIndex = o === 0 || a > vis ? -1 : 0;
        c.setAttribute('aria-pressed', o === 0);
      });
    }
    function barra() {
      const p = items[i], s = sel[i], v = p.v && s.v != null ? p.v.o[s.v] : null;
      $('.ex-b-img', escn).src = ruta(p.r.src);
      $('.ex-b-txt strong', escn).textContent = p.n;
      $('.ex-b-txt span', escn).textContent = [p.cat, v ? v.n : ''].filter(Boolean).join(' · ');
      $('.ex-b-txt em', escn).textContent = precioTxt(p, s);
      const opc = $('.ex-opcs', escn);
      opc.innerHTML = p.v && p.v.o.length > 1 ? p.v.o.slice(0, 10).map((x, k) => `<button type="button" role="radio" aria-checked="${k === s.v}" class="${k === s.v ? 'on' : ''}" data-k="${k}"${x.st === false ? ' disabled' : ''}>${x.m ? `<i style="background:${esc(x.m)}"></i>` : ''}${esc(x.n)}</button>`).join('') : '';
      opc.hidden = !opc.innerHTML;
      opc.setAttribute('aria-label', p.v ? p.v.t : '');
      $$('button', opc).forEach(b => b.addEventListener('click', () => { s.v = +b.dataset.k; barra(); }));
      const acc = $('.ex-accion', escn);
      acc.innerHTML = comprable(p) && !p.x ? `<button type="button" class="ex-add">${ICO.bolsa}Añadir a la cesta</button>` : `<button type="button" class="ex-add" data-rapida-ex>${comprable(p) ? 'Elegir y añadir' : 'Ver el producto'}</button>`;
      const b = $('button', acc);
      b.addEventListener('click', () => { if (b.hasAttribute('data-rapida-ex')) { if (comprable(p)) rapida(p); else location.href = ruta(p.u); return; } add(linea(p, s, 1), fotos[frente]); });
      btabs.forEach(t => { const on = t.dataset.tab === p.tab; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    }
    async function vestir() {
      const p = items[i], src = ruta(p.r.src), actual = fotos[frente];
      if (actual.getAttribute('src') === src) return;
      const t = ++turno;
      try { await T.cargar(src); } catch (e) { }
      if (t !== turno) return;
      const sig = fotos[1 - frente];
      sig.src = src; sig.alt = p.n;
      sig.classList.add('on'); actual.classList.remove('on'); actual.alt = ''; frente = 1 - frente;
      if (!quieto()) { barrido.style.setProperty('--mo', `url("${src}")`); barrido.classList.remove('va'); void barrido.offsetWidth; barrido.classList.add('va'); }
    }
    function ir(k) { i = ((k % n) + n) % n; colocar(); barra(); vestir(); }
    cartas.forEach((c, k) => c.addEventListener('click', () => ir(k)));
    btabs.forEach(t => t.addEventListener('click', () => ir(items.findIndex(x => x.tab === t.dataset.tab))));
    $('.ex-fl.prev', escn).addEventListener('click', () => ir(i - 1));
    $('.ex-fl.next', escn).addEventListener('click', () => ir(i + 1));
    escn.addEventListener('keydown', e => { if (e.target.closest('.ex-opcs')) return; if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); });
    arrastre(escn, d => ir(i + d), 'button, a');
    addEventListener('resize', colocar);
    visible(escn, v => { if (v) colocar(); }, 0.05);
    $('.ex-modelo img', escn).src = ruta(items[0].r.src); $('.ex-modelo img', escn).alt = items[0].n;
    colocar(); barra();
  })();

  // ================= ANILLO DE COLECCIONES =================
  (() => {
    const escn = document.getElementById('anEscena'); if (!escn || !G.anillo) return;
    const sec = escn.closest('section'), L = G.anillo, n = L.length;
    escn.innerHTML = `<ul class="an-items">${L.map((a, k) => `<li class="an-item"><button type="button" class="an-foto${a.contain ? ' contain' : ''}" aria-label="Colección ${k + 1}: ${esc(a.t)}">${a.contain && a.p.length >= 4 ? `<span class="an-mosaico">${a.p.slice(0, 4).map(p => `<img src="${esc(ruta(p.img))}" alt="" loading="lazy">`).join('')}</span>` : `<img src="${esc(ruta(a.foto))}" alt="" loading="lazy">`}</button>
        <span class="an-nombre">${esc(a.t)}${a.p.length ? `<small>${a.p.length} productos</small>` : ''}</span>
        ${(a.pines || []).map((pn, j) => `<button type="button" class="an-pin" style="left:${+pn.x}%;top:${+pn.y}%" data-pieza="${j}" aria-label="Ver ${esc((a.p[j] || {}).n || '')}"><b>${j + 1}</b><span>${esc(pn.texto || (a.p[j] || {}).n || '')}</span></button>`).join('')}</li>`).join('')}</ul>
      <aside class="an-panel" aria-label="Lo que lleva esta colección" hidden></aside>
      <div class="an-pie"><p class="an-idx" aria-live="polite"><b></b><span></span></p><span class="an-barra" aria-hidden="true"><i></i></span>
        <span class="an-nums">${L.map((a, k) => `<button type="button" class="an-num" aria-label="Ir a ${esc(a.t)}">${dos(k)}</button>`).join('')}</span>
        <span class="an-ctl"><button type="button" data-an-play aria-pressed="false" aria-label="Poner en marcha">${ICO.play}</button><button type="button" data-an-prev aria-label="Anterior">${ICO.izq}</button><button type="button" data-an-next aria-label="Siguiente">${ICO.der}</button></span></div>`;
    const modelos = $$('.an-item', escn), panel = $('.an-panel', escn), nums = $$('.an-num', escn), movilCont = $('[data-an-movil]', sec);
    let i = 0, estilo = 'anillo', abierto = false, auto = null, tocado = 0, ve = false;
    function colocar() {
      const W = escn.clientWidth, H = escn.clientHeight - 64, movil = W < 760;
      const hM = Math.min(H * (movil ? 0.92 : 0.9), (movil ? W * 0.66 : W * 0.24) / 0.75), cw = hM * 0.75;
      modelos.forEach((m, k) => {
        let o = k - i; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        const a = Math.abs(o), q = ((k - i) % n + n) % n;
        let x = 0, y = 0, s = 1, bl = 0, op = 1, z = 10;
        if (abierto) { x = movil ? 0 : -W * 0.17; s = o === 0 ? 1 : 0.85; op = o === 0 ? 1 : 0; bl = o === 0 ? 0 : 10; z = o === 0 ? 20 : 1; }
        else if (estilo === 'anillo') {
          if (a === 1) { x = o * cw * (movil ? 0.92 : 1.08); s = 0.84; bl = movil ? 3 : 2.4; z = 15; }
          else if (a === 2) { x = Math.sign(o) * cw * (movil ? 1.8 : 2.02); s = 0.74; bl = 6.5; op = movil ? 0 : 0.85; z = 12; }
          else if (a >= 3) { s = 0.6; op = 0; bl = 10; z = 1; }
          else z = 20;
        } else if (estilo === 'pasarela') {
          const Pp = movil ? [[0.12, 1], [-0.2, 0.72], [-0.4, 0.56]] : [[0.18, 1], [0.02, 0.74], [-0.11, 0.6], [-0.21, 0.5], [-0.29, 0.42]];
          if (q < Pp.length) { x = W * Pp[q][0]; s = Pp[q][1]; y = -q * H * 0.02; bl = q > 2 ? 1.5 : 0; z = 20 - q; }
          else if (q === n - 1) { x = W * 0.42; s = 1.16; op = 0; bl = 14; z = 21; }
          else { x = -W * 0.38; s = 0.36; op = 0; z = 1; }
        } else {
          const x0 = -W * (movil ? 0.18 : 0.28);
          if (q === 0) { x = x0; z = 20; }
          else { x = x0 + cw * 0.5 + (movil ? 20 : 40) + cw * 0.3 + (q - 1) * cw * (movil ? 0.62 : 0.66); s = 0.6; y = -H * 0.02; op = x > W * 0.5 ? 0 : 1; z = 20 - q; }
        }
        m.style.height = hM + 'px';
        m.style.transform = `translateX(-50%) translate(${x}px, ${y}px) scale(${s})`;
        m.style.filter = bl ? `blur(${bl.toFixed(1)}px)` : 'none';
        m.style.opacity = op; m.style.zIndex = z;
        const del = k === i; m.classList.toggle('delante', del);
        m.style.pointerEvents = op < 0.2 ? 'none' : 'auto';
        $$('.an-pin', m).forEach(p => { p.tabIndex = del ? 0 : -1; });
        $('.an-foto', m).tabIndex = op < 0.2 ? -1 : 0;
      });
    }
    const fila = (p, k) => {
      const directo = comprable(p) && !p.v && !p.x;
      const acc = directo ? `<button type="button" class="an-mas" data-pz="${k}" aria-label="Añadir ${esc(p.n)} a la cesta">${ICO.mas}</button>` : `<button type="button" class="an-mas" data-ver="${k}" aria-label="Ver ${esc(p.n)}">${ICO.der}</button>`;
      return `<li class="an-pieza"><b>${k + 1}</b><span class="an-pz"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"></span><span class="an-pt"><small>${esc(p.cat || '')}</small><strong>${esc(p.n)}</strong><em>${esc(precioTxt(p))}</em></span>${acc}</li>`;
    };
    function piezas() {
      const a = L[i], directos = a.p.filter(p => comprable(p) && !p.v && !p.x), total = directos.reduce((s, p) => s + p.pr, 0);
      const cuenta = a.p.length ? `${a.p.length} productos` : '';
      const lista = a.p.length ? `<ul class="an-lista">${a.p.map(fila).join('')}</ul>` : '';
      const pie = `<div class="an-completo">${directos.length > 1 ? `<p><strong>Llévate ${directos.length === a.p.length ? 'los ' + directos.length : directos.length + ' de ellos'}</strong><span>${euro(total)} en total, a precio de la tienda</span></p><button type="button" class="an-todo">Añadir a la cesta ${ICO.der}</button>` : ''}<a class="enlace" href="${esc(ruta(a.u))}">Ver toda la colección${ICO.flecha}</a></div>`;
      panel.innerHTML = `<button type="button" class="an-cerrar" aria-label="Cerrar">${ICO.x}</button><p class="an-ph"><span>En esta colección</span><span>${cuenta}</span></p><h3>${esc(a.t)}</h3>${lista}${pie}`;
      if (movilCont) movilCont.innerHTML = `<p class="an-ph"><strong>${esc(a.t)}</strong><span>${cuenta}</span></p>${lista}${pie}`;
      for (const cont of [panel, movilCont].filter(Boolean)) {
        $$('[data-pz]', cont).forEach(b => b.addEventListener('click', () => add(linea(a.p[+b.dataset.pz], { v: null, x: [] }, 1), b.closest('li').querySelector('img'))));
        $$('[data-ver]', cont).forEach(b => b.addEventListener('click', () => { const p = a.p[+b.dataset.ver]; if (comprable(p)) rapida(p); else location.href = ruta(p.u); }));
        const todo = $('.an-todo', cont); if (todo) todo.addEventListener('click', () => directos.forEach((p, k) => setTimeout(() => add(linea(p, { v: null, x: [] }, 1), $('.an-item.delante .an-foto img', escn)), k * 260)));
        const x = $('.an-cerrar', cont); if (x) x.addEventListener('click', () => { abrir(false); $('.an-item.delante .an-foto', escn).focus(); });
      }
    }
    function pie() {
      $('.an-idx b', escn).textContent = dos(i); $('.an-idx span', escn).textContent = L[i].t;
      nums.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      $('.an-barra i', escn).style.width = ((i + 1) / n * 100) + '%';
    }
    function ir(k, us) { if (us) tocado = Date.now(); i = ((k % n) + n) % n; colocar(); pie(); piezas(); }
    function abrir(v) {
      if (v && escn.clientWidth < 760) { tocado = Date.now(); if (movilCont) movilCont.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'nearest' }); return; }
      abierto = v; panel.hidden = !v; colocar(); if (v) { tocado = Date.now(); $('.an-cerrar', panel).focus({ preventScroll: true }); }
    }
    modelos.forEach((m, k) => {
      $('.an-foto', m).addEventListener('click', () => { if (k !== i) { abrir(false); ir(k, true); } else abrir(!abierto); });
      $$('.an-pin', m).forEach(p => p.addEventListener('click', e => { e.stopPropagation(); if (k !== i) return ir(k, true); abrir(true); const f = $$('.an-pieza', panel)[+p.dataset.pieza]; if (f) { f.classList.remove('marca'); void f.offsetWidth; f.classList.add('marca'); } }));
    });
    $('[data-an-prev]', escn).addEventListener('click', () => ir(i - 1, true));
    $('[data-an-next]', escn).addEventListener('click', () => ir(i + 1, true));
    nums.forEach((b, k) => b.addEventListener('click', () => ir(k, true)));
    $$('.an-estilos button', sec).forEach(b => b.addEventListener('click', () => {
      estilo = b.dataset.estilo; tocado = Date.now(); abrir(false);
      $$('.an-estilos button', sec).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      escn.dataset.estilo = estilo; colocar();
    }));
    const play = $('[data-an-play]', escn);
    const marcha = v => { clearInterval(auto); auto = null; play.setAttribute('aria-pressed', v); play.setAttribute('aria-label', v ? 'Parar' : 'Poner en marcha'); play.innerHTML = v ? ICO.pausa : ICO.play; if (v) auto = setInterval(() => { if (!abierto && ve && !quieto() && Date.now() - tocado > 5000) ir(i + 1); }, 3400); };
    play.addEventListener('click', () => marcha(!auto));
    visible(escn, v => { ve = v; if (v) colocar(); }, 0.3);
    arrastre(escn, d => { abrir(false); ir(i + d, true); }, '.an-panel, .an-pie, .an-pin');
    escn.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(i + 1, true); else if (e.key === 'ArrowLeft') ir(i - 1, true); else if (e.key === 'Escape' && abierto) abrir(false); });
    addEventListener('resize', colocar);
    ir(0); marcha(true);
  })();

  // ================= ÓRBITA =================
  (() => {
    const escn = document.getElementById('obEscena'); if (!escn || !G.orbita) return;
    const O = G.orbita, its = O.items, n = its.length, base = O.base, varModo = O.modo === 'variantes';
    const tit = k => (varModo ? `${base.t1} ${its[k].n}` : its[k].n);
    const sub = k => (varModo ? base.n : (its[k].cat || ''));
    const prc = k => { const pr = varModo ? (its[k].p != null ? its[k].p : base.pr) : its[k].pr; return pr != null ? euro(pr) + (!varModo && its[k].un ? ' / ' + its[k].un : '') : (varModo ? base.pt : its[k].pt) || G.sin_precio || 'Consultar'; };
    escn.innerHTML = `<div class="ob-txt"><p class="ob-n"></p><p class="ob-titulo" aria-live="polite"></p><p class="ob-precio"></p><button type="button" class="ob-ver">Ver detalles ${ICO.flecha}</button></div>
      <ul class="ob-items">${its.map((x, k) => `<li class="ob-item"><button type="button" aria-label="${esc(tit(k))}"><img src="${esc(ruta(x.r.src))}" alt="${esc(tit(k))}" loading="lazy"></button></li>`).join('')}</ul>
      <div class="ob-foco" hidden><button type="button" class="ob-cerrar" aria-label="Volver a la órbita">${ICO.x}</button><h3 class="ob-f-titulo"></h3><p class="ob-f-precio"></p><div class="ob-ops"></div><button type="button" class="ob-add">${ICO.bolsa}Añadir a la cesta</button><p class="aviso-cesta" data-of aria-live="polite"></p><a class="ob-ficha" href="#">Ver la ficha completa</a></div>
      <div class="ob-pie" hidden><div class="ob-minis">${its.map((x, k) => `<button type="button" aria-label="${esc(tit(k))}"><img src="${esc(ruta(x.r.src))}" alt="" loading="lazy"></button>`).join('')}</div><div class="ob-nav"><button type="button" class="ob-prev" aria-label="Anterior">${ICO.izq}</button><span class="ob-cuenta"></span><button type="button" class="ob-next" aria-label="Siguiente">${ICO.der}</button></div></div>
      <div class="ob-scrub" aria-hidden="true"><i></i></div>`;
    const items = $$('.ob-item', escn), minis = $$('.ob-minis button', escn), foco = $('.ob-foco', escn);
    let i = 0, modo = 'orbita', tocado = 0, ve = false;
    const sels = its.map(x => ({ v: varModo ? null : (x.v ? Math.max(0, x.v.o.findIndex(y => y.st !== false)) : null), x: [] }));
    function colocar() {
      const W = escn.clientWidth, H = escn.clientHeight, movil = W < 820;
      items.forEach((el, k) => {
        const q = ((k - i) % n + n) % n;
        let x, y, s, rot, op = 1, z;
        if (modo === 'foco') {
          if (q === 0) { x = W * (movil ? 0.5 : 0.36); y = H * (movil ? 0.26 : 0.47); s = movil ? 1 : 1.25; rot = -5; z = 30; }
          else { x = W * (movil ? 0.5 : 0.36) + (q <= n / 2 ? 1 : -1) * W * 0.5; y = H * 0.4; s = 0.5; rot = 0; op = 0; z = 1; }
        } else {
          const a = q / n * Math.PI * 2 + Math.PI / 2;
          const cx = W * (movil ? 0.5 : 0.66), cy = H * (movil ? 0.58 : 0.47), rx = W * (movil ? 0.34 : 0.22), ry = H * (movil ? 0.13 : 0.19);
          const prof = (Math.sin(a) + 1) / 2;
          x = cx + Math.cos(a) * rx; y = cy + Math.sin(a) * ry;
          s = 0.34 + Math.pow(prof, 2.2) * (movil ? 0.86 : 0.8); rot = -10 + Math.cos(a) * 13; z = Math.round(prof * 20) + 2;
        }
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`;
        el.style.opacity = op; el.style.zIndex = z;
        el.classList.toggle('delante', q === 0);
        el.style.pointerEvents = op < 0.2 ? 'none' : 'auto';
        $('button', el).tabIndex = op < 0.2 ? -1 : 0;
      });
      escn.dataset.modo = modo;
    }
    function textos() {
      $('.ob-n', escn).textContent = `${dos(i)} / ${dos(n - 1)}${sub(i) ? ' · ' + sub(i) : ''}`;
      const ti = $('.ob-titulo', escn); ti.textContent = tit(i); ti.dataset.largo = tit(i).length > 46 ? '2' : tit(i).length > 24 ? '1' : '0';
      $('.ob-precio', escn).textContent = prc(i);
      $('.ob-f-titulo', escn).textContent = tit(i);
      $('.ob-cuenta', escn).textContent = `${dos(i)} / ${dos(n - 1)}`;
      $('.ob-scrub i', escn).style.transform = `translateX(${i * 100}%)`;
      minis.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      if (modo === 'foco') pintarFoco();
    }
    function pintarFoco() {
      const p = varModo ? base : its[i], s = varModo ? { v: base.v ? base.v.o.findIndex(o => o.n === its[i].n) : null, x: sels[i].x } : sels[i];
      if (varModo) sels[i].v = s.v;
      const ops = varModo ? opciones({ ...base, v: null }, s, () => { }) : opciones(p, s, () => { $('.ob-f-precio', escn).textContent = precioTxt(p, s); });
      $('.ob-ops', escn).innerHTML = ops.h; ops.montar($('.ob-ops', escn));
      $('.ob-f-precio', escn).textContent = varModo ? prc(i) : precioTxt(p, s);
      $('.ob-ficha', escn).href = ruta(p.u);
      $('.ob-add', escn).hidden = !comprable(p);
      $('[data-of]', escn).textContent = '';
    }
    function ir(k) { i = ((k % n) + n) % n; colocar(); textos(); }
    function abrir(v) { modo = v ? 'foco' : 'orbita'; foco.hidden = !v; $('.ob-pie', escn).hidden = !v; colocar(); textos(); if (v) $('.ob-cerrar', escn).focus({ preventScroll: true }); }
    items.forEach((el, k) => $('button', el).addEventListener('click', () => { if (escn.dataset.arrastre) return; tocado = Date.now(); if (k !== i) ir(k); else abrir(modo !== 'foco'); }));
    $('.ob-ver', escn).addEventListener('click', () => { tocado = Date.now(); abrir(true); });
    $('.ob-cerrar', escn).addEventListener('click', () => { abrir(false); $('.ob-ver', escn).focus({ preventScroll: true }); });
    minis.forEach((b, k) => b.addEventListener('click', () => ir(k)));
    $('.ob-prev', escn).addEventListener('click', () => ir(i - 1));
    $('.ob-next', escn).addEventListener('click', () => ir(i + 1));
    $('.ob-add', escn).addEventListener('click', () => {
      const p = varModo ? base : its[i], s = varModo ? sels[i] : sels[i];
      const f = faltaExtra(p, s); if (f >= 0) { $('[data-of]', escn).textContent = `Elige ${p.x[f].t.toLowerCase()} antes de añadirlo.`; return; }
      add(linea(p, s, 1), $('img', items[i]));
    });
    $('.ob-scrub', escn).addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); ir(Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n))); });
    arrastre(escn, d => { tocado = Date.now(); ir(i + d); }, '.ob-foco, .ob-pie, .ob-txt, .ob-scrub');
    escn.addEventListener('keydown', e => { if (e.target.closest('.opcs')) return; if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); else if (e.key === 'Escape' && modo === 'foco') abrir(false); });
    addEventListener('resize', colocar);
    visible(escn, v => { ve = v; if (v) colocar(); }, 0.1);
    setInterval(() => { if (ve && modo === 'orbita' && !quieto() && Date.now() - tocado > 8000 && !document.hidden) ir(i + 1); }, 3600);
    colocar(); textos();
  })();
})();
