(() => {
  'use strict';
  const T = window.GGT, D = window.GPREC;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, waUrl, opciones } = T;
  const cont = $('[data-gp-rec]');
  if (!cont) return;
  const P = D.P;
  const nm = n => String(n == null || n === '' ? '' : n).padStart(2, '0');
  const primero = D.modelos.findIndex(m => m.piezas.length >= 8);
  const st = { m: primero < 0 ? 0 : primero, i: 0, v: null, cant: 1 };
  const varias = D.marcas.length > 1;
  const paso = (n, tit, cuerpo, val) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${esc(tit)}</span>${val ? `<span class="paso-val" ${val}></span>` : ''}</h3>${cuerpo}</div>`;

  cont.innerHTML = `<div class="pz-in gp-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario gp-esc">
        <div class="gp-esc-cab"><p class="gp-k" data-k></p><p class="gp-num" aria-hidden="true"><span>N.º</span><b data-num></b></p></div>
        <div class="pz-foto gp-foto"><img data-foto alt="" width="600" height="600"></div>
        <div class="gp-esc-pie"><p class="gp-t" data-t></p><p class="gp-pr" data-pr></p></div>
      </div>
      <p class="gp-tira-t" data-tira-t></p>
      <ol class="gp-tira" data-tira></ol>
    </div>
    <div class="pz-pasos">
      ${varias ? paso(1, 'Marca del filtro', `<div class="chips" data-marcas role="group" aria-label="Marca del filtro">${D.marcas.map(m => `<button type="button" class="chip" aria-pressed="false" data-marca="${esc(m)}">${esc(m)}</button>`).join('')}</div>`) : ''}
      ${paso(varias ? 2 : 1, 'Modelo', `<div class="chips gp-modelos" data-modelos role="group" aria-label="Modelo de filtro"></div>`, 'data-val-m')}
      ${paso(varias ? 3 : 2, 'Pieza', `<ol class="gp-lista" data-lista aria-label="Piezas del despiece"></ol>`, 'data-val-p')}
      <div class="resumen">
        <div class="gp-opc" data-opc></div>
        <div class="gp-cant" data-cant-fila><span>Cantidad</span><div class="cant"><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="1" inputmode="numeric" aria-label="Cantidad" data-cant><button type="button" data-d="1" aria-label="Una más">+</button></div></div>
        <p class="res-total"><span data-res-t>Total</span><strong data-total></strong></p>
        <p class="res-nota" data-nota></p>
        <div class="gp-btns">
          <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir a la cesta</button>
          <a class="btn borde ancho" data-wa target="_blank" rel="noopener">${ICO.wa}Preguntar por WhatsApp</a>
        </div>
        <a class="enlace gp-ficha" data-ficha>Ver la ficha de la pieza${ICO.flecha}</a>
      </div>
    </div></div>`;

  const foto = $('[data-foto]', cont), lista = $('[data-lista]', cont), tira = $('[data-tira]', cont);
  const modelo = () => D.modelos[st.m];
  const pieza = () => modelo().piezas[st.i];
  const prod = () => P[pieza().s];
  const precio = () => {
    const p = prod();
    if (p.v && st.v != null) { const o = p.v.o[st.v]; return o && o.st !== false ? o.p : null; }
    return p.pr;
  };
  const sePuede = () => prod().c && precio() != null;
  const imgDe = () => {
    const p = prod(), o = p.v && st.v != null ? p.v.o[st.v] : null;
    const r = o ? (o.r || (o.img ? null : p.r)) : p.r;
    return r ? r.src : ((o && o.img) || p.img);
  };

  const ponFoto = anim => {
    const nueva = ruta(imgDe()), rec = /\/v2\/r-/.test(nueva);
    const poner = () => { foto.src = nueva; foto.classList.toggle('rec', rec); };
    if (anim && foto.getAttribute('src') !== nueva) {
      foto.classList.add('cambia');
      setTimeout(() => { poner(); foto.onload = () => foto.classList.remove('cambia'); setTimeout(() => foto.classList.remove('cambia'), 400); }, 180);
    } else poner();
  };
  const pintarMarcas = () => {
    $$('[data-marca]', cont).forEach(b => { const on = b.dataset.marca === modelo().marca; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  const pintarModelos = () => {
    const mk = modelo().marca;
    $('[data-modelos]', cont).innerHTML = D.modelos.map((m, k) => m.marca !== mk ? '' :
      `<button type="button" class="chip${k === st.m ? ' on' : ''}" aria-pressed="${k === st.m}" data-m="${k}">${esc(m.m)}</button>`).join('');
    $('[data-val-m]', cont).textContent = `${modelo().piezas.length} piezas`;
  };
  const pintarLista = () => {
    const m = modelo();
    lista.innerHTML = m.piezas.map((x, i) => {
      const p = P[x.s];
      const pr = p.v && x.vi != null ? p.v.o[x.vi].p : p.pr;
      const txt = p.c && pr != null ? euro(pr) : (p.et || 'Consultar');
      return `<li><button type="button" class="gp-fila" data-i="${i}" aria-pressed="false"><b class="gp-n">${esc(nm(x.pos)) || '&middot;'}</b><img src="${esc(ruta(p.img))}" alt="" loading="lazy" width="48" height="48"><span class="gp-fn">${esc(x.n)}</span><span class="gp-fp${p.c && pr != null ? '' : ' no'}">${esc(txt)}</span></button></li>`;
    }).join('');
    tira.innerHTML = m.piezas.map((x, i) => `<li><button type="button" data-i="${i}" aria-label="Pieza ${esc(x.pos)}: ${esc(x.n)}"><img src="${esc(ruta(P[x.s].img))}" alt="" loading="lazy" width="64" height="64"><b>${esc(nm(x.pos)) || '&middot;'}</b></button></li>`).join('');
    $('[data-tira-t]', cont).textContent = `Despiece del filtro ${m.marca} ${m.m}`;
  };
  const pintarPieza = (anim) => {
    const m = modelo(), x = pieza(), p = prod();
    $$('[data-i]', cont).forEach(b => { const on = +b.dataset.i === st.i; b.classList.toggle('on', on); if (b.classList.contains('gp-fila')) b.setAttribute('aria-pressed', on); });
    ponFoto(anim);
    foto.alt = p.n;
    $('[data-k]', cont).textContent = `${m.marca} · ${m.m} · ${nm(st.i + 1)} / ${nm(m.piezas.length)}`;
    $('[data-num]', cont).textContent = nm(x.pos) || '·';
    $('[data-t]', cont).textContent = x.n;
    $('[data-val-p]', cont).textContent = x.pos ? `N.º ${x.pos}` : '';
    const op = $('[data-opc]', cont);
    if (p.v && p.v.o.length > 1) {
      const sel = { v: st.v, x: [] };
      const o = opciones(p, sel, () => { st.v = sel.v; pintarPrecio(); ponFoto(true); });
      op.innerHTML = o.h; o.montar(op);
    } else op.innerHTML = '';
    $('[data-ficha]', cont).href = ruta(p.u);
    pintarPrecio();
    // la fila elegida a la vista dentro de su lista, sin mover la página
    [[lista, $('.gp-fila.on', lista)], [tira, $('button.on', tira)]].forEach(([c, el]) => {
      if (!el) return;
      const li = el.parentElement;
      if (c === lista) { if (li.offsetTop < c.scrollTop || li.offsetTop + li.offsetHeight > c.scrollTop + c.clientHeight) c.scrollTop = li.offsetTop - 8; }
      else if (li.offsetLeft < c.scrollLeft || li.offsetLeft + li.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollLeft = li.offsetLeft - 8;
    });
  };
  const pintarPrecio = () => {
    const m = modelo(), x = pieza(), p = prod(), pr = precio(), ok = sePuede();
    $('[data-pr]', cont).textContent = ok ? euro(pr) : (p.et && p.et !== 'Consultar' ? p.et : 'Consultar precio');
    $('[data-total]', cont).textContent = ok ? euro(pr * st.cant) : 'Consultar';
    $('[data-res-t]', cont).textContent = ok ? `Total (${st.cant} ${st.cant === 1 ? 'unidad' : 'unidades'})` : 'Precio';
    $('[data-cant-fila]', cont).hidden = !ok;
    $('[data-add]', cont).hidden = !ok;
    const wa = $('[data-wa]', cont);
    wa.classList.toggle('acento', !ok); wa.classList.toggle('borde', ok);
    wa.innerHTML = `${ICO.wa}${ok ? 'Preguntar por WhatsApp' : 'Pedir precio y plazo por WhatsApp'}`;
    const vtxt = p.v && st.v != null ? ` (${p.v.t.toLowerCase()} ${p.v.o[st.v].n})` : '';
    wa.href = waUrl(`Hola, busco la pieza${x.pos ? ' n.º ' + x.pos : ''} del filtro ${m.marca} ${m.m}: ${x.n}${vtxt}.`);
    $('[data-nota]', cont).textContent = ok ? 'IVA incluido. Plazo indicativo de 3 a 6 días.' : (p.et === 'Sin stock' ? 'Ahora mismo sin stock: pregúntanos el plazo.' : 'Esta pieza no se vende online ahora mismo: pídenos precio y plazo.');
  };
  const elegir = (i, anim = true) => {
    st.i = i; st.cant = 1; $('[data-cant]', cont).value = 1;
    const p = prod(), x = pieza();
    st.v = p.v ? (x.vi != null ? x.vi : p.v.o.findIndex(o => o.st !== false)) : null;
    if (st.v === -1) st.v = 0;
    pintarPieza(anim);
  };
  const ponModelo = k => { st.m = k; pintarMarcas(); pintarModelos(); pintarLista(); elegir(0, true); };

  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !cont.contains(b)) return;
    if (b.dataset.marca) { const k = D.modelos.findIndex(m => m.marca === b.dataset.marca); if (k >= 0 && k !== st.m) ponModelo(k); }
    else if (b.dataset.m != null) { if (+b.dataset.m !== st.m) ponModelo(+b.dataset.m); }
    else if (b.dataset.i != null) elegir(+b.dataset.i);
    else if (b.dataset.d) { st.cant = Math.max(1, Math.min(99, st.cant + +b.dataset.d)); $('[data-cant]', cont).value = st.cant; pintarPrecio(); }
    else if (b.hasAttribute('data-add')) {
      if (!sePuede()) return;
      const p = prod();
      add(linea(p, { v: st.v, x: [] }, st.cant), foto);
    }
  });
  $('[data-cant]', cont).addEventListener('input', e => {
    const v = parseInt(e.target.value, 10);
    st.cant = isNaN(v) ? 1 : Math.max(1, Math.min(99, v)); pintarPrecio();
  });
  cont.addEventListener('keydown', e => {
    if (!e.target.closest('[data-lista],[data-tira]')) return;
    const n = modelo().piezas.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); elegir((st.i + 1) % n); $(`[data-i="${st.i}"]`, e.target.closest('ol')).focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); elegir((st.i - 1 + n) % n); $(`[data-i="${st.i}"]`, e.target.closest('ol')).focus(); }
  });
  pintarMarcas(); pintarModelos(); pintarLista(); elegir(0, false);
})();
