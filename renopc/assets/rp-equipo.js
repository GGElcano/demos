(() => {
  'use strict';
  const T = window.GGT, D = window.RPEQ;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, opciones } = T;
  const cont = $('[data-rp-eq]');
  if (!cont) return;
  const P = D.P, todos = D.lista.map(s => P[s]);
  const nm = n => String(n).padStart(2, '0');
  const F = [
    { k: 'tipo', t: 'Qué equipo buscas', o: [['', 'Todos']].concat(D.tipos), ok: (p, v) => p.tipo === v },
    { k: 'ram', t: 'Memoria RAM', o: [['', 'Da igual'], ['8', '8 GB o más'], ['16', '16 GB o más'], ['32', '32 GB o más']], ok: (p, v) => (p.ram || 0) >= +v },
    { k: 'disco', t: 'Disco SSD', o: [['', 'Da igual'], ['512', '512 GB o más'], ['1024', '1 TB o más'], ['2048', '2 TB o más']], ok: (p, v) => (p.disco || 0) >= +v },
    { k: 'pulg', t: 'Pantalla', o: [['', 'Da igual'], ['p', 'Hasta 14"'], ['m', '15 a 16"'], ['g', '17" o más']], ok: (p, v) => !!p.pulg && (v === 'p' ? p.pulg < 14.6 : v === 'm' ? p.pulg >= 14.6 && p.pulg < 17 : p.pulg >= 17) },
    { k: 'so', t: 'Sistema', o: [['', 'Da igual']].concat(D.sistemas.map(s => [s, s])), ok: (p, v) => p.so === v },
  ];
  const st = { tipo: '', ram: '', disco: '', pulg: '', so: '', max: D.maxPrecio, sel: null, v: null };
  const pasa = (p, salvo) => F.every(f => f.k === salvo || !st[f.k] || f.ok(p, st[f.k])) && (salvo === 'max' || p.pr <= st.max);
  const cuantos = (f, v) => todos.filter(p => pasa(p, f.k) && (!v || f.ok(p, v))).length;
  const paso = (n, tit, cuerpo, extra = '') => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${esc(tit)}</span>${extra}</h3>${cuerpo}</div>`;

  cont.innerHTML = `<div class="pz-in rp-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario rp-esc">
        <p class="rp-k" data-k></p>
        <div class="pz-foto rp-foto"><img data-foto alt="" width="600" height="600"></div>
        <p class="rp-t" data-t></p>
        <ul class="rp-specs" data-specs></ul>
        <div class="rp-opc" data-opc></div>
        <div class="rp-pie">
          <p class="rp-pr" data-pr></p>
          <div class="rp-btns">
            <button type="button" class="btn acento" data-add>${ICO.bolsa}Añadir a la cesta</button>
            <a class="enlace" data-ficha>Ver la ficha${ICO.flecha}</a>
          </div>
        </div>
        <p class="rp-aviso" data-aviso-eq aria-live="polite"></p>
      </div>
    </div>
    <div class="pz-pasos rp-pasos">
      ${F.map((f, i) => paso(i + 1, f.t, `<div class="chips" role="group" aria-label="${esc(f.t)}" data-f="${f.k}"></div>`)).join('')}
      ${paso(F.length + 1, 'Presupuesto', `<div class="rp-rango"><input type="range" min="${D.minPrecio}" max="${D.maxPrecio}" step="50" value="${D.maxPrecio}" aria-label="Precio máximo" data-max><output data-max-t></output></div>`)}
      <div class="resumen rp-res">
        <div class="rp-cuenta"><strong class="pz-cuenta" data-n></strong><span data-n-t></span><button type="button" class="enlace rp-limpiar" data-limpiar>Quitar filtros</button></div>
        <ol class="rp-lista" data-lista aria-label="Equipos que encajan"></ol>
        <p class="res-nota">Precios de su web con IVA. Características según el nombre de cada equipo en su tienda.</p>
      </div>
    </div></div>`;

  const foto = $('[data-foto]', cont), lista = $('[data-lista]', cont), rango = $('[data-max]', cont);
  const resultado = () => todos.filter(p => pasa(p)).sort((a, b) => a.pr - b.pr);

  const pintarChips = () => {
    F.forEach(f => {
      $(`[data-f="${f.k}"]`, cont).innerHTML = f.o.map(([v, t]) => {
        const n = cuantos(f, v), on = st[f.k] === v;
        return `<button type="button" class="chip${on ? ' on' : ''}" aria-pressed="${on}" data-v="${esc(v)}"${!n && !on ? ' disabled' : ''}>${esc(t)}<small>${n}</small></button>`;
      }).join('');
    });
    $('[data-max-t]', cont).textContent = st.max >= D.maxPrecio ? 'Sin límite' : 'Hasta ' + euro(st.max).replace(',00', '');
  };
  const spec = p => [p.cpu, p.ram && p.ram + ' GB de RAM', p.disco && (p.disco >= 1024 ? p.disco / 1024 + ' TB' : p.disco + ' GB') + ' SSD',
    p.pulg && String(p.pulg).replace('.', ',') + '"' + (p.tactil ? ' táctil' : ''), p.gpu, p.so].filter(Boolean);
  const pintarLista = res => {
    $('[data-n]', cont).textContent = res.length;
    $('[data-n-t]', cont).textContent = res.length === 1 ? 'equipo encaja' : 'equipos encajan';
    lista.innerHTML = res.length ? res.slice(0, 60).map(p => `<li><button type="button" class="rp-fila${st.sel === p.s ? ' on' : ''}" data-s="${esc(p.s)}" aria-pressed="${st.sel === p.s}">
      <img src="${esc(ruta(p.img))}" alt="" loading="lazy" width="56" height="56"><span class="rp-fn"><b>${esc(p.n)}</b><small>${esc(spec(p).slice(0, 3).join(' · '))}</small></span>
      <span class="rp-fp${p.ag ? ' no' : ''}">${p.ag ? 'Agotado' : esc(p.pt)}</span></button></li>`).join('')
      + (res.length > 60 ? `<li class="rp-mas">Y ${res.length - 60} más: afina con los filtros.</li>` : '')
      : '<li class="rp-vacio">Ninguno con todo eso. Quita un filtro o sube el presupuesto.</li>';
  };
  const ponFoto = p => {
    const v = p.v && st.v != null ? p.v.o[st.v] : null;
    const src = ruta(v && v.img ? v.img : (p.r ? p.r.src : p.img)), rec = /\/v2\/r-/.test(src);
    if (foto.getAttribute('src') === src) return;
    foto.classList.add('cambia');
    setTimeout(() => { foto.src = src; foto.classList.toggle('rec', rec); foto.alt = p.n; foto.onload = () => foto.classList.remove('cambia'); setTimeout(() => foto.classList.remove('cambia'), 400); }, 160);
  };
  const pintarEquipo = res => {
    const p = P[st.sel];
    if (!p) return;
    const i = res.findIndex(x => x.s === p.s);
    $('[data-k]', cont).textContent = `${p.sub} · ${i >= 0 ? nm(i + 1) + ' / ' + nm(res.length) : 'elegido'}`;
    $('[data-t]', cont).textContent = p.n;
    $('[data-specs]', cont).innerHTML = spec(p).map(x => `<li>${esc(x)}</li>`).join('');
    const op = $('[data-opc]', cont);
    if (p.v && p.v.o.length > 1) {
      const sel = { v: st.v, x: [] };
      const o = opciones(p, sel, () => { st.v = sel.v; ponFoto(p); pintarPrecio(); });
      op.innerHTML = o.h; o.montar(op);
    } else op.innerHTML = '';
    $('[data-ficha]', cont).href = ruta(p.u);
    ponFoto(p);
    pintarPrecio();
  };
  const pintarPrecio = () => {
    const p = P[st.sel], v = p.v && st.v != null ? p.v.o[st.v] : null;
    const ag = v ? v.st === false : p.ag;
    $('[data-pr]', cont).textContent = euro(v && v.p != null ? v.p : p.pr);
    const b = $('[data-add]', cont);
    b.disabled = ag || !p.c;
    b.innerHTML = ag ? 'Agotado en la tienda' : `${ICO.bolsa}Añadir a la cesta`;
    $('[data-aviso-eq]', cont).textContent = '';
  };
  const todo = () => {
    const res = resultado();
    if (!res.find(p => p.s === st.sel)) { const p = res.find(x => !x.ag) || res[0]; if (p) elegir(p.s, false); }
    pintarChips(); pintarLista(res); pintarEquipo(res);
  };
  const elegir = (s, repintar = true) => {
    st.sel = s;
    const p = P[s];
    st.v = p.v ? Math.max(0, p.v.o.findIndex(o => o.st !== false)) : null;
    if (repintar) {
      $$('.rp-fila', lista).forEach(x => { const on = x.dataset.s === s; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      pintarEquipo(resultado());
    }
  };

  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !cont.contains(b) || b.disabled) return;
    const g = b.closest('[data-f]');
    if (g) { st[g.dataset.f] = b.dataset.v; todo(); return; }
    if (b.dataset.s) { elegir(b.dataset.s); return; }
    if (b.hasAttribute('data-limpiar')) { F.forEach(f => { st[f.k] = ''; }); st.max = D.maxPrecio; rango.value = D.maxPrecio; todo(); return; }
    if (b.hasAttribute('data-add')) {
      const p = P[st.sel]; if (!p) return;
      add(linea(p, { v: st.v, x: [] }, 1), foto);
    }
  });
  rango.addEventListener('input', () => { st.max = +rango.value; todo(); });
  lista.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const bs = $$('.rp-fila', lista), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(bs.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
    elegir(bs[j].dataset.s); $$('.rp-fila', lista)[j].focus();
  });
  st.sel = D.inicio && P[D.inicio] ? D.inicio : D.lista[0];
  elegir(st.sel, false);
  todo();
})();
