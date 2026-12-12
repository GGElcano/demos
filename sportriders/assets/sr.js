(() => {
  'use strict';
  const T = window.GGT, D = window.SR; if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, quieto, waUrl } = T;
  const cont = $('[data-sr-busca]'); if (!cont) return;
  const st = { m: 0, k: 0, t: '', sel: null };
  const paso = (n, t, v, c) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span>${v}</h3>${c}</div>`;
  cont.innerHTML = `<div class="pz-in sr-in">
    <div class="pz-escenario-col"><div class="pz-escenario sr-esc">
      <p class="sr-mod" aria-live="polite"><span class="sr-mod-m"></span><b class="sr-mod-n"></b></p>
      <div class="pz-foto sr-foto"><img alt="" width="600" height="600"></div>
      <div class="pz-etq"><span class="pz-pildora sr-pil"></span><span class="pz-info sr-pr"></span></div>
    </div></div>
    <div class="pz-pasos">
      ${paso(1, 'La marca de tu patinete', '', `<div class="chips sr-marcas" role="group" aria-label="Marca">${D.marcas.map((m, i) => `<button type="button" class="chip" data-m="${i}" aria-pressed="false">${esc(m.n)}</button>`).join('')}</div>`)}
      ${paso(2, 'El modelo', '<span class="paso-val sr-cuenta"></span>', '<div class="chips sr-modelos" role="group" aria-label="Modelo"></div>')}
      ${paso(3, 'Qué pieza buscas', '', '<div class="chips sr-tipos" role="group" aria-label="Tipo de pieza"></div><ul class="sr-res"></ul>')}
      <div class="resumen sr-resumen"><p class="res-total"><span></span><strong></strong></p>
        <div class="sr-btns"><button type="button" class="btn acento" data-add>${ICO.bolsa}Añadir a la cesta</button><a class="btn borde" data-ficha>Ver la ficha</a></div>
        <p class="res-nota">Son las piezas de la sección de repuestos de ese modelo en la tienda. ¿No está tu modelo o dudas? <a data-wa target="_blank" rel="noopener">Mándanos una foto por WhatsApp</a>.</p></div>
    </div></div>`;
  const im = $('.sr-foto img', cont);
  const modelo = () => D.marcas[st.m].modelos[st.k];
  const lista = () => modelo().p.map(s => D.p[s]).filter(p => p && (!st.t || p.t === st.t));
  const pintaSel = cambia => {
    const p = D.p[st.sel]; if (!p) return;
    $('.sr-pil', cont).textContent = p.n; $('.sr-pr', cont).textContent = p.pt;
    $('.sr-resumen .res-total span', cont).textContent = p.n; $('.sr-resumen .res-total strong', cont).textContent = p.pt;
    $('[data-ficha]', cont).href = ruta(p.u);
    $('[data-add]', cont).innerHTML = p.op ? 'Elegir opciones' : ICO.bolsa + 'Añadir a la cesta';
    $$('.sr-res button', cont).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === st.sel));
    if (im.dataset.s === st.sel) return;
    const poner = () => { im.src = ruta(p.img); im.alt = p.n; im.dataset.s = st.sel; im.classList.remove('cambia'); };
    if (!cambia || quieto() || !im.src) poner(); else { im.classList.add('cambia'); setTimeout(poner, 260); }
  };
  const pintaRes = () => {
    const L = lista();
    $('.sr-res', cont).innerHTML = L.map(p => `<li><button type="button" data-s="${esc(p.s)}" aria-pressed="false"><span class="sr-rf"><img src="${esc(ruta(p.img))}" alt="" loading="lazy" width="120" height="120"></span><span class="sr-rn">${esc(p.n)}</span><b>${esc(p.pt)}</b></button></li>`).join('');
    $('.sr-res', cont).scrollTop = 0;
    if (!L.some(p => p.s === st.sel)) st.sel = L.length ? L[0].s : null;
    pintaSel(true);
  };
  const pintaTipos = () => {
    const todos = modelo().p.map(s => D.p[s]).filter(Boolean), n = {};
    todos.forEach(p => { n[p.t] = (n[p.t] || 0) + 1; });
    if (st.t && !n[st.t]) st.t = '';
    $('.sr-tipos', cont).innerHTML = `<button type="button" class="chip" data-t="" aria-pressed="${!st.t}">Todas <small>${todos.length}</small></button>` +
      D.tipos.filter(([k]) => n[k]).map(([k, v]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${st.t === k}">${esc(v)} <small>${n[k]}</small></button>`).join('');
    $('.sr-cuenta', cont).textContent = todos.length + (todos.length === 1 ? ' pieza' : ' piezas');
    pintaRes();
  };
  const pintaModelos = () => {
    const m = D.marcas[st.m];
    $$('.sr-marcas button', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === st.m));
    $('.sr-modelos', cont).innerHTML = m.modelos.map((x, i) => `<button type="button" class="chip" data-k="${i}" aria-pressed="${i === st.k}">${esc(x.n)}</button>`).join('');
    $('.sr-mod-m', cont).textContent = m.n; $('.sr-mod-n', cont).textContent = modelo().n;
    $('[data-wa]', cont).href = waUrl(`Hola, busco una pieza para mi patinete ${m.n} ${modelo().n}`);
    pintaTipos();
  };
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m != null) { st.m = +b.dataset.m; st.k = 0; st.t = ''; pintaModelos(); }
    else if (b.dataset.k != null) { st.k = +b.dataset.k; st.t = ''; pintaModelos(); }
    else if (b.dataset.t != null) { st.t = b.dataset.t; pintaTipos(); }
    else if (b.dataset.s) { st.sel = b.dataset.s; pintaSel(true); }
    else if (b.hasAttribute('data-add')) {
      const p = D.p[st.sel]; if (!p) return;
      if (p.op) location.href = ruta(p.u); else add(linea({ s: p.s, n: p.n, img: p.img, pr: p.pr }, { v: null, x: [] }, 1), im);
    }
  });
  pintaModelos();
})();
