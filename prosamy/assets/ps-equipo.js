(() => {
  'use strict';
  const T = window.GGT, D = window.PSEQ;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, precioDe, opciones, faltaExtra, rapida, abrirCesta } = T;
  const cont = $('[data-ps-eq]');
  if (!cont) return;
  const P = D.P, Z = D.zonas;
  const st = { n: 1, z: 0, sub: '', sel: {} };
  const FIG = `<svg class="ps-fig" viewBox="0 0 200 420" aria-hidden="true">
    <defs><linearGradient id="psg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9dde0"/></linearGradient></defs>
    <g fill="url(#psg)" stroke="#b9c0c5" stroke-width="1.5" stroke-linejoin="round">
      <path d="M62 92 L46 160 L40 226" fill="none" stroke="#c9cfd3" stroke-width="21" stroke-linecap="round"/>
      <path d="M138 92 L154 160 L160 226" fill="none" stroke="#c9cfd3" stroke-width="21" stroke-linecap="round"/>
      <path d="M88 206 L84 310 L80 396" fill="none" stroke="#c9cfd3" stroke-width="27" stroke-linecap="round"/>
      <path d="M112 206 L116 310 L120 396" fill="none" stroke="#c9cfd3" stroke-width="27" stroke-linecap="round"/>
      <path d="M64 80 Q100 70 136 80 Q142 84 140 100 L131 206 Q100 214 69 206 L60 100 Q58 84 64 80 Z"/>
      <rect x="91" y="58" width="18" height="18" rx="6"/>
      <ellipse cx="100" cy="38" rx="23" ry="27"/>
      <ellipse cx="74" cy="404" rx="18" ry="9"/><ellipse cx="126" cy="404" rx="18" ry="9"/>
    </g></svg>`;

  cont.innerHTML = `<div class="pz-in ps-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario ps-esc" data-esc>
        <div class="ps-cuerpo">${FIG}${Z.map((z, i) => `<button type="button" class="ps-pt" style="left:${z.px}%;top:${z.py}%" data-zi="${i}" aria-label="${esc(z.n)}"><b>${i + 1}</b></button>`).join('')}</div>
        ${Z.map((z, i) => `<button type="button" class="ps-slot ps-${z.lado}" style="top:${z.y}%" data-zi="${i}"><span class="ps-slot-img" data-img></span><span class="ps-slot-txt"><b>${i + 1}. ${esc(z.n)}</b><small data-p>Sin elegir</small></span></button><i class="ps-linea ps-${z.lado}" data-linea="${i}" aria-hidden="true"></i>`).join('')}
        <div class="envio-barra" data-barra hidden><p></p><span><i></i></span></div>
      </div>
      <p class="pz-ayuda">Toca una zona del cuerpo o elígela en los pasos. Lo que pongas sale a su lado, con su foto.</p>
    </div>
    <div class="pz-pasos">
      <div class="paso"><h3><b>1</b><span class="paso-tit">¿Para cuántas personas?</span></h3>
        <div class="ps-n"><div class="cant"><button type="button" data-dn="-1" aria-label="Una persona menos">&minus;</button><input value="1" inputmode="numeric" aria-label="Personas" data-n><button type="button" data-dn="1" aria-label="Una persona más">+</button></div><span>Una unidad (o un paquete) de cada cosa por persona.</span></div>
      </div>
      <div class="paso"><h3><b>2</b><span class="paso-tit">De la cabeza a los pies</span><span class="paso-val" data-val></span></h3>
        <div class="chips ps-zonas" role="group" aria-label="Zona" data-zonas></div>
        <div class="chips ps-subs" role="group" aria-label="Tipo" data-subs></div>
        <div class="pz-prods ps-prods" data-prods></div>
        <div class="ps-elegido" data-elegido hidden></div>
      </div>
      <div class="resumen">
        <ul class="res-lineas" data-lineas></ul>
        <p class="ps-pp" data-pp></p>
        <p class="res-total"><span data-tt>Total</span><strong data-total>0,00 €</strong></p>
        <p class="res-nota" data-nota></p>
        <div class="ps-btns">
          <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadirlo todo a la cesta</button>
          <a class="btn borde ancho" data-mail>Pedir presupuesto por correo</a>
        </div>
      </div>
    </div></div>`;

  const imgDe = (p, s) => {
    const o = p.v && s && s.v != null ? p.v.o[s.v] : null;
    if (o && o.img) return { src: o.img, rec: false };
    if (p.r) return { src: p.r.src, rec: true };
    return { src: p.img, rec: false };
  };
  const zona = () => Z[st.z];

  const pintarZonas = () => {
    $('[data-zonas]', cont).innerHTML = Z.map((z, i) => `<button type="button" class="chip${i === st.z ? ' on' : ''}${st.sel[z.k] ? ' hecho' : ''}" aria-pressed="${i === st.z}" data-zi="${i}">${st.sel[z.k] ? '<i aria-hidden="true">&#10003;</i>' : ''}${esc(z.n)}</button>`).join('');
    $$('.ps-pt', cont).forEach(b => b.classList.toggle('on', +b.dataset.zi === st.z));
    $$('.ps-slot', cont).forEach(b => b.classList.toggle('on', +b.dataset.zi === st.z));
    const z = zona();
    const subs = z.subs.filter(s => z.p.some(k => P[k].sub === s[0]));
    $('[data-subs]', cont).innerHTML = subs.length > 1 ? [['', 'Todo'], ...subs].map(s => `<button type="button" class="chip${st.sub === s[0] ? ' on' : ''}" aria-pressed="${st.sub === s[0]}" data-sub="${esc(s[0])}">${esc(s[1])}</button>`).join('') : '';
    $('[data-val]', cont).textContent = `${Object.keys(st.sel).length} de ${Z.length} zonas`;
  };
  const pintarProds = () => {
    const z = zona(), elegido = st.sel[z.k];
    const ks = z.p.filter(k => !st.sub || P[k].sub === st.sub);
    $('[data-prods]', cont).innerHTML = ks.map(k => {
      const p = P[k], dentro = elegido && elegido.s === k;
      return `<button type="button" class="pz-prod${dentro ? ' dentro' : ''}" data-s="${esc(k)}" aria-pressed="${!!dentro}"><img src="${esc(ruta(p.img))}" alt="" loading="lazy" width="120" height="90"><span>${esc(p.n)}</span><b>${esc(p.pt)}</b><i class="mas" aria-hidden="true">${dentro ? '&#10003;' : '+'}</i></button>`;
    }).join('');
  };
  const pintarElegido = () => {
    const z = zona(), e = st.sel[z.k], box = $('[data-elegido]', cont);
    if (!e) { box.hidden = true; box.innerHTML = ''; return; }
    const p = P[e.s];
    box.hidden = false;
    const ops = opciones(p, e, () => { pintarEscena(); pintarResumen(); pintarPrecio(); });
    box.innerHTML = `<div class="ps-el-cab"><p><b>${esc(z.n)}:</b> ${esc(p.n)}</p><span class="ps-el-pr" data-elpr></span></div>
      <div class="ps-el-ops">${ops.h}</div>
      <div class="ps-el-acc"><button type="button" class="enlace" data-ficha>Ver la ficha${ICO.flecha}</button><button type="button" class="enlace ps-quitar" data-quitar>Quitar de ${esc(z.n.toLowerCase())}</button></div>`;
    ops.montar(box);
    pintarPrecio();
  };
  const pintarPrecio = () => {
    const z = zona(), e = st.sel[z.k], el = $('[data-elpr]', cont);
    if (e && el) el.textContent = euro(precioDe(P[e.s], e));
  };
  const pintarEscena = () => {
    Z.forEach((z, i) => {
      const slot = $(`.ps-slot[data-zi="${i}"]`, cont), e = st.sel[z.k];
      const im = $('[data-img]', slot), tx = $('[data-p]', slot);
      slot.classList.toggle('lleno', !!e);
      $(`.ps-pt[data-zi="${i}"]`, cont).classList.toggle('lleno', !!e);
      if (!e) { im.innerHTML = `<span class="ps-mas">${ICO.mas}</span>`; tx.textContent = 'Sin elegir'; return; }
      const p = P[e.s], f = imgDe(p, e);
      const actual = $('img', im);
      const o = p.v && e.v != null ? p.v.o[e.v] : null;
      if (!actual || actual.getAttribute('src') !== ruta(f.src)) im.innerHTML = `<img src="${esc(ruta(f.src))}" alt="" class="${f.rec ? 'rec' : ''}">`;
      const dot = $('.ps-dot', im), m = o && !o.img && o.m ? o.m : '';
      if (m) { if (dot) dot.style.background = m; else im.insertAdjacentHTML('beforeend', `<i class="ps-dot" style="background:${esc(m)}" aria-hidden="true"></i>`); }
      else if (dot) dot.remove();
      tx.textContent = p.n + (o ? ' · ' + o.n : '');
    });
    lineas();
  };
  const pintarResumen = () => {
    const ls = Z.filter(z => st.sel[z.k]).map(z => {
      const e = st.sel[z.k], p = P[e.s], o = p.v && e.v != null ? p.v.o[e.v] : null;
      const extra = (e.x || []).filter(Boolean);
      return { z, p, e, txt: [p.n, o ? o.n : '', ...extra].filter(Boolean).join(' · '), pr: precioDe(p, e) };
    });
    const pp = ls.reduce((s, l) => s + (l.pr || 0), 0), tot = pp * st.n;
    $('[data-lineas]', cont).innerHTML = ls.length ? ls.map(l => `<li><span><b>${esc(l.z.n)}</b> ${esc(l.txt)}</span><span>${euro(l.pr || 0)}</span></li>`).join('') : '<li class="ps-vacio">Aún no has elegido nada. Empieza por la cabeza o por donde quieras.</li>';
    $('[data-pp]', cont).innerHTML = ls.length ? `Por persona <b>${euro(pp)}</b>` : '';
    $('[data-tt]', cont).textContent = st.n > 1 ? `Total para ${st.n} personas` : 'Total';
    $('[data-total]', cont).textContent = euro(tot);
    const g = D.gratis, falta = g - tot, nota = $('[data-nota]', cont);
    nota.innerHTML = !ls.length ? `Envío gratis en pedidos de más de ${euro(g)}.` : falta > 0 ? `Te faltan <b>${euro(falta)}</b> para el envío gratis.` : '<b>Tu pedido va con envío gratis.</b>';
    const barra = $('[data-barra]', cont);
    barra.hidden = !ls.length;
    $('p', barra).innerHTML = falta > 0 ? `${st.n} ${st.n === 1 ? 'persona' : 'personas'} · faltan <b>${euro(falta)}</b> para el envío gratis` : `${st.n} ${st.n === 1 ? 'persona' : 'personas'} · <b>envío gratis</b>`;
    $('i', barra).style.width = Math.min(100, tot / g * 100) + '%';
    $('[data-add]', cont).disabled = !ls.length;
    const cuerpo = ['Hola, queremos equipar a ' + st.n + (st.n === 1 ? ' persona' : ' personas') + ' con esto (una unidad por persona):', ...ls.map(l => `- ${l.z.n}: ${l.txt} (${euro(l.pr || 0)})`), `Total: ${euro(tot)}`];
    const m = $('[data-mail]', cont);
    m.href = `mailto:${D.mail}?subject=${encodeURIComponent('Presupuesto para equipar a ' + st.n + (st.n === 1 ? ' persona' : ' personas'))}&body=${encodeURIComponent(cuerpo.join('\n'))}`;
    m.toggleAttribute('hidden', !ls.length);
  };
  const lineas = () => {
    const esc0 = $('[data-esc]', cont).getBoundingClientRect();
    Z.forEach((z, i) => {
      const s = $(`.ps-slot[data-zi="${i}"]`, cont).getBoundingClientRect(), pt = $(`.ps-pt[data-zi="${i}"]`, cont).getBoundingClientRect(), l = $(`[data-linea="${i}"]`, cont);
      const y = pt.top + pt.height / 2 - esc0.top;
      const x1 = z.lado === 'i' ? s.right - esc0.left : pt.left + pt.width / 2 - esc0.left;
      const x2 = z.lado === 'i' ? pt.left + pt.width / 2 - esc0.left : s.left - esc0.left;
      const sy = s.top + s.height / 2 - esc0.top;
      const w = Math.max(0, x2 - x1), h = sy - y;
      l.style.left = x1 + 'px'; l.style.top = Math.min(y, sy) + 'px'; l.style.width = w + 'px'; l.style.height = Math.max(1, Math.abs(h)) + 'px';
      l.classList.toggle('baja', (z.lado === 'i') === (h < 0));
    });
  };
  const todo = () => { pintarZonas(); pintarProds(); pintarElegido(); pintarEscena(); pintarResumen(); };
  const irZona = i => { st.z = i; st.sub = ''; todo(); };

  cont.addEventListener('click', e => {
    const zb = e.target.closest('[data-zi]');
    if (zb) {
      irZona(+zb.dataset.zi);
      if (zb.closest('[data-esc]') && window.innerWidth < 1000) $('[data-zonas]', cont).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const sb = e.target.closest('[data-sub]');
    if (sb) { st.sub = sb.dataset.sub; pintarZonas(); pintarProds(); return; }
    const pb = e.target.closest('[data-s]');
    if (pb) {
      const k = pb.dataset.s, p = P[k], z = zona();
      if (!st.sel[z.k] || st.sel[z.k].s !== k) st.sel[z.k] = { s: k, v: p.v ? Math.max(0, p.v.o.findIndex(x => x.st !== false)) : null, x: [] };
      todo();
      return;
    }
    if (e.target.closest('[data-quitar]')) { delete st.sel[zona().k]; todo(); return; }
    if (e.target.closest('[data-ficha]')) { const s = st.sel[zona().k]; if (s) rapida(P[s.s], e.target.closest('[data-ficha]')); return; }
    const dn = e.target.closest('[data-dn]');
    if (dn) { st.n = Math.max(1, Math.min(500, st.n + +dn.dataset.dn)); $('[data-n]', cont).value = st.n; pintarResumen(); return; }
    if (e.target.closest('[data-add]')) {
      const elegidos = Z.filter(z => st.sel[z.k]);
      for (const z of elegidos) {
        const s = st.sel[z.k], f = faltaExtra(P[s.s], s);
        if (f >= 0) {
          irZona(Z.indexOf(z));
          const nota = $('[data-nota]', cont);
          nota.innerHTML = `<b class="ps-falta">Elige ${esc(P[s.s].x[f].t.toLowerCase())} en ${esc(z.n.toLowerCase())} antes de añadir.</b>`;
          $('[data-elegido]', cont).scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
      elegidos.forEach((z, k) => {
        const s = st.sel[z.k];
        setTimeout(() => add(linea(P[s.s], s, st.n), $(`.ps-slot[data-zi="${Z.indexOf(z)}"] img`, cont)), k * 160);
      });
    }
  });
  $('[data-n]', cont).addEventListener('change', e => { st.n = Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)); e.target.value = st.n; pintarResumen(); });
  window.addEventListener('resize', lineas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lineas);
  (D.inicio || []).forEach(([zk, k, on]) => {
    const p = P[k]; if (!p) return;
    const i = p.v && on ? p.v.o.findIndex(x => x.n === on) : -1;
    st.sel[zk] = { s: k, v: p.v ? (i >= 0 ? i : Math.max(0, p.v.o.findIndex(x => x.st !== false))) : null, x: [] };
  });
  todo();
  setTimeout(lineas, 300);
})();
