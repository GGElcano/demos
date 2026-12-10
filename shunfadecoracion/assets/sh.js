(() => {
  'use strict';
  const T = window.GGT, D = window.SH;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, waUrl, txtPrecio, quieto, clamp } = T;
  const cont = $('[data-sh-pared]');
  if (!cont) return;
  const PX = D.piezas, K = Object.fromEntries(PX.map(p => [p.k, p]));
  const movil = () => cont.clientWidth < 760;
  const st = { c: movil() ? 2 : 3, r: 2, col: D.ej[0].col, items: [], ej: 0, sel: null, grupo: D.grupos[0], visto: false };
  let nid = 1;
  const pan = () => D.paneles[st.col];
  const W = () => st.c * 120, H = () => st.r * 120;
  const m = cm => (cm / 100).toFixed(2).replace('.', ',');
  const num = n => (n % 1 ? n.toFixed(2) : String(n)).replace('.', ',');

  cont.innerHTML = `<div class="sh-sala" data-sala>
      <div class="sh-suelo" aria-hidden="true"></div>
      <div class="sh-cota sh-cota-x" aria-hidden="true"><span data-cx></span></div>
      <div class="sh-cota sh-cota-y" aria-hidden="true"><span data-cy></span></div>
      <div class="sh-muro" data-muro><div class="sh-paneles" data-paneles aria-hidden="true"></div><div class="sh-items" data-items></div></div>
      <img class="sh-man" data-man src="${esc(ruta(D.man.img))}" alt="" loading="lazy">
      <p class="sh-vacio" data-vacio hidden>Toca un accesorio de abajo y se cuelga aquí.</p>
      <div class="sh-cristal sh-ej" role="group" aria-label="Empieza con un ejemplo">${D.ej.map((e, i) => `<button type="button" data-ej="${i}" aria-pressed="false">${esc(e.n)}</button>`).join('')}<button type="button" data-ej="-1" aria-pressed="false">Vacía</button></div>
    </div>
    <div class="sh-abajo">
      <div class="sh-mandos">
        <div class="sh-paso"><h3><b>1</b>Tu pared<span class="sh-val" data-val-m></span></h3>
          <div class="sh-med"><div class="sh-ctl"><span>Ancho</span><button type="button" data-c="-1" aria-label="Un panel menos de ancho">&minus;</button><strong data-anc></strong><button type="button" data-c="1" aria-label="Un panel más de ancho">+</button></div>
          <div class="sh-ctl"><span>Alto</span><button type="button" class="sh-alto" data-r="1">1,20 m</button><button type="button" class="sh-alto" data-r="2">2,40 m</button></div></div></div>
        <div class="sh-paso"><h3><b>2</b>El color<span class="sh-val" data-val-c></span></h3>
          <div class="sh-cols" role="group" aria-label="Color del panel">${D.paneles.map((p, i) => `<button type="button" data-col="${i}"${p.st ? '' : ' class="no"'} aria-label="${esc(p.n)}${p.st ? '' : ', sin stock ahora'}" title="${esc(p.n)}${p.st ? '' : ' (sin stock ahora)'}" aria-pressed="false"><i style="${p.tex ? `background:url(${esc(ruta(p.tex))}) center/cover` : `background:${p.hex}`}"></i></button>`).join('')}</div></div>
        <div class="sh-paso"><h3><b>3</b>Cuelga lo que necesites</h3>
          <div class="chips sh-grupos" role="group" aria-label="Tipo de accesorio">${D.grupos.map(g => `<button type="button" class="chip" data-grupo="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>
          <ul class="sh-pal" data-pal></ul></div>
      </div>
      <div class="sh-res resumen"><h3>Tu pared</h3>
        <ul class="res-lineas" data-lineas></ul>
        <p class="res-total"><span>Total<small>sin IVA</small></span><strong data-total></strong></p>
        <p class="res-nota">${esc(D.nota)}</p>
        <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir la pared a la cesta</button>
        <a class="btn borde ancho" data-wa target="_blank" rel="noopener">${ICO.wa}Pedir presupuesto por WhatsApp</a>
      </div>
    </div>`;

  const sala = $('[data-sala]', cont), muro = $('[data-muro]', cont), pans = $('[data-paneles]', cont), cajaI = $('[data-items]', cont), man = $('[data-man]', cont), cx = $('.sh-cota-x', cont), cy = $('.sh-cota-y', cont);
  let S = 1, x0 = 0;
  const ranuras = () => { const g = pan().g, o = []; for (let k = 0; k < st.r; k++) g.forEach(y => o.push(k * 120 + y * 120)); return o; };
  const cerca = y => ranuras().reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
  const alto = p => p.w * p.rh;

  const medir = () => {
    const aw = sala.clientWidth, ah = sala.clientHeight, mv = movil();
    const suelo = mv ? 46 : 78, arriba = mv ? 76 : 88;
    const hueco = mv ? 0 : D.man.w + 40;
    S = Math.min((aw - (mv ? 48 : 130)) / (W() + hueco), (ah - suelo - arriba) / 240);
    const w = W() * S, h = H() * S, mh = D.man.h * S, mw = D.man.w * S;
    x0 = mv ? (aw - w) / 2 : (aw - w - (D.man.w + 40) * S) / 2 + 20;
    const yb = suelo + (st.r === 1 ? 70 * S : 12 * S) + (mv ? 14 : 10);
    Object.assign(muro.style, { left: x0 + 'px', bottom: yb + 'px', width: w + 'px', height: h + 'px' });
    man.hidden = mv;
    Object.assign(man.style, { left: x0 + w + 34 * S + 'px', bottom: suelo * .45 + 'px', height: mh + 'px', width: mw + 'px' });
    sala.style.setProperty('--suelo', suelo + 'px');
    Object.assign(cx.style, { left: x0 + 'px', width: w + 'px', bottom: yb - 18 + 'px' });
    Object.assign(cy.style, { left: x0 - (mv ? 14 : 22) + 'px', height: h + 'px', bottom: yb + 'px' });
    $('[data-cx]', cont).textContent = m(W()) + ' m'; $('[data-cy]', cont).textContent = m(H()) + ' m';
    cajaI.querySelectorAll('.sh-item').forEach(colocar);
  };
  const colocar = el => {
    const it = st.items.find(x => x.id === +el.dataset.id); if (!it) return;
    const p = K[it.k], w = p.w * S, h = w * p.rh;
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.transform = `translate(${it.x * S - w * .5}px,${it.y * S - h * p.ay}px)`;
    el.style.zIndex = 10 + Math.round(it.y / 10) + (it.id === st.sel ? 500 : 0);
  };
  const pintarPaneles = anim => {
    const p = pan(), n = st.c * st.r;
    pans.style.gridTemplateColumns = `repeat(${st.c},1fr)`;
    const h = Array.from({ length: n }, (_, i) => `<div class="sh-panel${p.claro ? ' claro' : ''}" style="--d:${((i % st.c) + Math.floor(i / st.c)) * 70}ms;${p.tex ? `background:url(${ruta(p.tex)}) 0 0/100% 13%` : `background-color:${p.hex}`}">${p.g.map(y => `<i style="top:${y * 100}%"></i>`).join('')}</div>`).join('');
    pans.innerHTML = h;
    pans.classList.toggle('gira', !!anim && !quieto());
  };
  const crear = (it, cae, d = 0) => {
    const p = K[it.k], b = document.createElement('button');
    b.type = 'button'; b.className = 'sh-item' + (cae && !quieto() ? ' cae' : ''); b.dataset.id = it.id;
    b.style.setProperty('--d', d + 'ms'); b.style.setProperty('--ay', p.ay * 100 + '%');
    b.setAttribute('aria-label', `${p.n}. Muévelo con las flechas o quítalo con Suprimir`);
    b.innerHTML = `<img src="${esc(ruta(p.img))}" alt="" draggable="false"><span class="sh-x" data-x aria-hidden="true">&times;</span>`;
    cajaI.appendChild(b); colocar(b);
  };
  const pintarItems = cae => { cajaI.innerHTML = ''; st.items.forEach((it, i) => crear(it, cae, Math.min(i * 28, 900))); };
  const ejemplo = (i, color) => {
    st.ej = i; st.sel = null; st.items = [];
    if (i >= 0) {
      const e = D.ej[i]; if (color) st.col = e.col;
      e.f.forEach(([yb, k, n]) => {
        const y = H() - yb; if (y < 4 || !K[k]) return;
        const tot = Math.max(1, Math.round(n * st.c)), paso = W() / tot;
        for (let j = 0; j < tot; j++) st.items.push({ id: nid++, k, x: paso * (j + .5), y: cerca(y) });
      });
    }
  };
  const libre = k => {
    const p = K[k], h = alto(p), R = ranuras();
    const oc = st.items.map(it => { const q = K[it.k], hh = alto(q); return [it.x - q.w / 2, it.x + q.w / 2, it.y - hh * q.ay, it.y + hh * (1 - q.ay)]; });
    for (const y of R.slice(1).concat(R[0])) {
      if (y + h * (1 - p.ay) > H() + 8) continue;
      for (let x = p.w / 2 + 3; x <= W() - p.w / 2; x += 4) {
        const a = [x - p.w / 2, x + p.w / 2, y - h * p.ay, y + h * (1 - p.ay)];
        if (!oc.some(b => a[0] < b[1] + 2 && a[1] > b[0] - 2 && a[2] < b[3] && a[3] > b[2])) return { x, y };
      }
    }
    return { x: W() * (.2 + Math.random() * .6), y: R[Math.floor(R.length / 2)] };
  };

  const lineas = () => {
    const l = [{ p: D.panel, v: st.col, n: st.c * st.r, pr: pan().pr, t: `Panel ${pan().n.toLowerCase()} 120 × 120 cm`, id: `${D.panel.s}::${pan().n}`, nom: `${D.panel.n} · ${pan().n}`, img: pan().img }];
    const c = {}; st.items.forEach(it => { c[it.k] = (c[it.k] || 0) + 1; });
    Object.keys(c).forEach(k => { const p = K[k]; l.push({ k, n: c[k], pr: p.pr, t: p.n, id: p.id, nom: p.nom, img: p.foto }); });
    return l;
  };
  const pintarResumen = () => {
    const l = lineas(), tot = l.reduce((s, x) => s + x.n * x.pr, 0);
    $('[data-lineas]', cont).innerHTML = l.map(x => `<li><span>${x.n} × ${esc(x.t)}</span><span>${euro(x.n * x.pr)}</span></li>`).join('');
    $('[data-total]', cont).textContent = euro(tot);
    $('[data-vacio]', cont).hidden = st.items.length > 0;
    $('[data-val-m]', cont).textContent = `${st.c * st.r} ${st.c * st.r === 1 ? 'panel' : 'paneles'} · ${num(W() * H() / 10000)} m²`;
    $('[data-val-c]', cont).textContent = pan().n + (pan().st ? '' : ' · sin stock ahora');
    $('[data-add]', cont).hidden = !pan().st;
    const bw = $('[data-wa]', cont); bw.classList.toggle('acento', !pan().st); bw.classList.toggle('borde', !!pan().st);
    $('[data-anc]', cont).textContent = m(W()) + ' m';
    $$('[data-r]', cont).forEach(b => b.classList.toggle('on', +b.dataset.r === st.r));
    $$('[data-col]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.col === st.col));
    $$('[data-ej]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.ej === st.ej));
    const t = ['Hola, he montado esta pared de lamas en vuestra web:', `Pared de ${m(W())} × ${m(H())} m en ${pan().n.toLowerCase()}`, ...l.map(x => `- ${x.n} × ${x.t}`), `Total: ${euro(tot)} sin IVA`, '¿Me decís cuánto sale con el envío?'].join('\n');
    $('[data-wa]', cont).href = waUrl(t);
    const cu = {}; st.items.forEach(it => { cu[it.k] = (cu[it.k] || 0) + 1; });
    $$('[data-pz]', cont).forEach(b => { const n = cu[b.dataset.pz] || 0, e = $('.sh-n', b); e.textContent = n; e.hidden = !n; });
  };
  const pintarPal = () => {
    $$('[data-grupo]', cont).forEach(b => b.setAttribute('aria-pressed', b.dataset.grupo === st.grupo));
    $('[data-pal]', cont).innerHTML = PX.filter(p => p.g === st.grupo).map(p => `<li><button type="button" data-pz="${esc(p.k)}" aria-label="Colgar ${esc(p.n)}, ${euro(p.pr)}"><span class="sh-pi"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"></span><span class="sh-pn">${esc(p.n)}</span><b>${euro(p.pr)}</b><em class="sh-n" hidden></em></button></li>`).join('');
  };
  const todo = (o = {}) => { pintarPaneles(o.gira); pintarItems(o.cae); medir(); pintarResumen(); };
  const marcar = id => { st.sel = id; $$('.sh-item', cajaI).forEach(e => { e.classList.toggle('sel', +e.dataset.id === id); colocar(e); }); };
  const quitar = id => {
    const el = $(`.sh-item[data-id="${id}"]`, cajaI), it = st.items.find(x => x.id === id); if (!it) return;
    st.items = st.items.filter(x => x.id !== id); st.ej = -2; st.sel = null;
    if (el && !quieto() && el.animate) {
      const t = el.style.transform; el.style.pointerEvents = 'none';
      el.animate([{ transform: t, opacity: 1 }, { transform: `${t} translateY(${Math.max(60, (H() - it.y) * S)}px) rotate(16deg)`, opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.5,0,.9,.4)' }).onfinish = () => el.remove();
    } else if (el) el.remove();
    pintarResumen();
  };

  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('sh-item')) return;
    const d = b.dataset;
    if (d.c) { const n = clamp(st.c + +d.c, 1, 5); if (n === st.c) return; st.c = n; if (st.ej >= 0) ejemplo(st.ej); else st.items = st.items.filter(it => it.x < W() + 10).map(it => ({ ...it, x: Math.min(it.x, W() - 6) })); todo(); }
    else if (d.r) { const n = +d.r; if (n === st.r) return; const dif = (n - st.r) * 120; st.r = n; if (st.ej >= 0) ejemplo(st.ej); else st.items = st.items.map(it => ({ ...it, y: it.y + dif })).filter(it => it.y > 4).map(it => ({ ...it, y: cerca(it.y) })); todo(); }
    else if (d.col) { if (+d.col === st.col) return; st.col = +d.col; st.items.forEach(it => { it.y = cerca(it.y); }); pintarPaneles(true); $$('.sh-item', cajaI).forEach(colocar); pintarResumen(); }
    else if (d.grupo) { st.grupo = d.grupo; pintarPal(); pintarResumen(); }
    else if (d.ej) { ejemplo(+d.ej, true); todo({ gira: true, cae: true }); }
    else if (d.pz) {
      const it = { id: nid++, k: d.pz, ...libre(d.pz) }; st.items.push(it); st.ej = -2; crear(it, true); marcar(it.id); pintarResumen();
      if (movil()) { const r = sala.getBoundingClientRect(); if (r.bottom < 120) sala.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'center' }); }
    }
    else if ('add' in d) { lineas().forEach((x, i) => add({ id: x.id, nombre: x.nom, img: x.img, precio: txtPrecio(x.pr), cant: x.n }, i ? null : pans)); }
  });
  let g = null;
  cajaI.addEventListener('pointerdown', e => {
    const el = e.target.closest('.sh-item'); if (!el) return;
    const id = +el.dataset.id;
    if (e.target.closest('[data-x]') && st.sel === id) { quitar(id); return; }
    const it = st.items.find(x => x.id === id);
    marcar(id); el.classList.remove('cae'); el.focus({ preventScroll: true });
    g = { el, it, id, px: e.clientX, py: e.clientY, x: it.x, y: it.y, mov: false };
    el.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cajaI.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = (e.clientX - g.px) / S, dy = (e.clientY - g.py) / S;
    if (!g.mov && Math.hypot(dx, dy) * S < 4) return;
    g.mov = true; g.el.classList.add('arr');
    const x = g.x + dx, y = g.y + dy, f = x < -30 || x > W() + 30 || y < -30 || y > H() + 30;
    g.el.classList.toggle('fuera', f); g.f = f;
    g.it.x = f ? x : clamp(x, 2, W() - 2); g.it.y = f ? y : cerca(y);
    colocar(g.el);
  });
  const soltar = () => {
    if (!g) return; const q = g; g = null; q.el.classList.remove('arr', 'fuera');
    if (q.f) quitar(q.id); else if (q.mov) { st.ej = -2; pintarResumen(); }
  };
  cajaI.addEventListener('pointerup', soltar); cajaI.addEventListener('pointercancel', soltar);
  sala.addEventListener('pointerdown', e => { if (!e.target.closest('.sh-item')) marcar(null); });
  cajaI.addEventListener('keydown', e => {
    const el = e.target.closest('.sh-item'); if (!el) return;
    const it = st.items.find(x => x.id === +el.dataset.id); if (!it) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quitar(it.id); return; }
    const R = ranuras(), i = R.indexOf(cerca(it.y));
    if (e.key === 'ArrowLeft') it.x = clamp(it.x - 5, 2, W() - 2); else if (e.key === 'ArrowRight') it.x = clamp(it.x + 5, 2, W() - 2);
    else if (e.key === 'ArrowUp') it.y = R[Math.max(0, i - 1)]; else if (e.key === 'ArrowDown') it.y = R[Math.min(R.length - 1, i + 1)]; else return;
    e.preventDefault(); st.ej = -2; marcar(it.id); pintarResumen();
  });

  pintarPal(); ejemplo(0, true); todo();
  new ResizeObserver(medir).observe(sala);
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { o.disconnect(); if (!st.visto) { st.visto = true; todo({ gira: true, cae: true }); } } }, { threshold: .35 }).observe(sala);
})();
(() => {
  'use strict';
  const T = window.GGT; if (!T) return;
  const { $, $$, euro, num } = T;
  const el = $('[data-sh-iva]'), pr = $('[data-precio]');
  if (el && pr && !pr.matches('button')) {
    const pinta = () => { const v = num(pr.textContent); if (v) el.textContent = euro(v * 1.21) + ' con IVA'; };
    new MutationObserver(pinta).observe(pr, { childList: true, characterData: true, subtree: true });
  }
  const leer = () => { try { return JSON.parse(localStorage.getItem(T.G.clave) || '[]'); } catch (e) { return []; } };
  const linea = (caja, tras, cls) => {
    if (!caja) return;
    const pinta = () => {
      const a = $(tras, caja), t = leer().reduce((s, x) => s + num(x.precio) * (x.cant || 1), 0) * 1.21, v = euro(t);
      if (!a) return; let p = $('.sh-coniva', caja);
      if (!p) { p = document.createElement(cls); p.className = 'sh-coniva'; a.after(p); }
      const h = `<span>Con IVA (21 %)</span><span>${v}</span>`; if (p.innerHTML !== h) p.innerHTML = h;
    };
    new MutationObserver(pinta).observe(caja, { childList: true, subtree: true, characterData: true }); pinta();
  };
  linea($('[data-cesta-pie]'), '.grande', 'p');
  linea($('[data-cesta-tot]'), '.total', 'div');
})();
