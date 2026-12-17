/* Tienda v2 · la pieza única de cada tienda, por pasos:
   a la izquierda el escenario que cambia en directo; a la derecha los pasos numerados (1, 2, 3) y el resumen con el total.
   Tipos: carta (carta de colores o tonos), pack (monta tu pedido en una caja, con lo que falta para el envío gratis),
   guiado (buscador por pasos con lo que hay en la tienda) y personalizar (texto o imagen sobre la foto real;
   SOLO si la tienda ya personaliza). Todo con productos, fotos y precios REALES del catálogo. */
(() => {
  'use strict';
  const T = window.GGT; if (!T) return;
  const { G, $, $$, euro, esc, ruta, clamp, ICO, add, linea } = T;
  const cont = $('.pieza-in[data-pieza]'); if (!cont || !G.pieza) return;
  const D = G.pieza;
  const cantHTML = (id = '') => `<div class="cant"${id ? ` data-cant-id="${id}"` : ''}><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div>`;
  const montarCant = (c, fn) => { const inp = $('input', c); $$('[data-d]', c).forEach(b => b.addEventListener('click', () => { inp.value = clamp((parseInt(inp.value, 10) || 1) + +b.dataset.d, 1, 99); fn(+inp.value); })); inp.addEventListener('change', () => { inp.value = clamp(parseInt(inp.value, 10) || 1, 1, 99); fn(+inp.value); }); };
  const chips = (lista, on, attr = 'data-k') => lista.map(([k, n]) => `<button type="button" class="chip${k === on ? ' on' : ''}" ${attr}="${esc(k)}" aria-pressed="${k === on}">${esc(n)}</button>`).join('');
  const marcar = (grupo, b) => $$('.chip', grupo).forEach(x => { const s = x === b; x.classList.toggle('on', s); x.setAttribute('aria-pressed', s); });
  const paso = (nm, tit, val, cuerpo) => `<div class="paso"><h3><b>${nm}</b><span class="paso-tit">${esc(tit)}</span>${val != null ? `<span class="paso-val" data-val>${esc(val)}</span>` : ''}</h3>${cuerpo}</div>`;
  const cambiaFoto = (img, src) => { if (img.getAttribute('src') === src) return; img.classList.add('cambia'); const n = new Image(); n.onload = n.onerror = () => { img.src = src; requestAnimationFrame(() => img.classList.remove('cambia')); }; n.src = src; };

  // ================= CARTA DE COLORES =================
  if (D.tipo === 'carta') {
    const P = D.prods; let pi = 0, vi = 0, cant = 1;
    const vOk = p => Math.max(0, p.v.o.findIndex(x => x.st !== false));
    vi = vOk(P[0]);
    cont.innerHTML = `<div class="pz-in">
      <div class="pz-escenario-col"><div class="pz-escenario"><div class="pz-foto"><img alt=""></div><div class="pz-etq"><span class="pz-pildora"><i></i><span data-nom></span></span><span class="pz-info" data-pinfo></span></div></div><p class="pz-ayuda">Cada tono con su foto. Pulsa uno y lo ves aquí en grande.</p></div>
      <div class="pz-pasos">
        ${P.length > 1 ? paso(1, 'Producto', null, `<div class="chips" data-prods>${chips(P.map((p, k) => [String(k), p.t1 + (p.t2 && p.t1.length < 14 ? ' ' + p.t2.split(' ').slice(0, 2).join(' ') : '')]), '0')}</div>`) : ''}
        ${paso(P.length > 1 ? 2 : 1, '', '', `<input type="search" class="op-buscar" data-buscar placeholder="Buscar" aria-label="Buscar" hidden><div class="swatches" role="radiogroup" data-sw></div>`)}
        ${paso(P.length > 1 ? 3 : 2, 'Cantidad', null, cantHTML())}
        <div class="resumen"><ul class="res-lineas" data-lineas></ul><p class="res-total"><span>Total</span><strong data-total></strong></p>${G.iva ? `<p class="res-nota">${esc(G.iva)}</p>` : ''}
          <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir a la cesta</button><a class="btn borde ancho" data-ficha href="#">Ver la ficha del producto</a></div>
      </div></div>`;
    const img = $('.pz-foto img', cont), sw = $('[data-sw]', cont), buscar = $('[data-buscar]', cont);
    const pasoTono = sw.closest('.paso');
    const pintarSw = () => {
      const p = P[pi];
      $('.paso-tit', pasoTono).textContent = p.v.t.split(/\s*[(:]/)[0];
      sw.setAttribute('aria-label', p.v.t);
      buscar.hidden = p.v.o.length < 25; buscar.placeholder = 'Buscar ' + p.v.t.toLowerCase();
      sw.innerHTML = p.v.o.map((x, k) => `<button type="button" role="radio" class="sw${k === vi ? ' on' : ''}" aria-checked="${k === vi}" data-k="${k}" style="--c:${esc(x.m || '#ddd')}" aria-label="${esc(x.n)}" title="${esc(x.n)}"${x.st === false ? ' disabled' : ''}>${!x.m && x.img ? `<img src="${esc(ruta(x.img))}" alt="" loading="lazy">` : ''}</button>`).join('');
    };
    const pintar = () => {
      const p = P[pi], v = p.v.o[vi], pr = v.p != null ? v.p : p.pr;
      cambiaFoto(img, ruta(v.img || p.img)); img.alt = `${p.n}, ${v.n}`;
      $('.pz-pildora i', cont).style.background = v.m || 'transparent'; $('.pz-pildora i', cont).hidden = !v.m;
      $('[data-nom]', cont).textContent = v.n; $('[data-pinfo]', cont).textContent = p.t1;
      $('[data-val]', pasoTono).textContent = v.n;
      $('[data-lineas]', cont).innerHTML = `<li><span>${esc(p.n)} · ${esc(v.n)}</span><span>${pr != null ? euro(pr) : esc(p.pt)}</span></li>${cant > 1 ? `<li><span>Cantidad</span><span>× ${cant}</span></li>` : ''}`;
      $('[data-total]', cont).textContent = pr != null ? euro(pr * cant) : (p.pt || G.sin_precio || '');
      $('[data-add]', cont).hidden = !(p.c && pr != null);
      $('[data-ficha]', cont).href = ruta(p.u);
      $$('.sw', sw).forEach(b => { const on = +b.dataset.k === vi; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    };
    sw.addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b || b.disabled) return; vi = +b.dataset.k; pintar(); });
    buscar.addEventListener('input', () => { const t = buscar.value.toLowerCase().trim(); $$('.sw', sw).forEach(b => { b.hidden = t && !b.getAttribute('aria-label').toLowerCase().includes(t); }); });
    const gp = $('[data-prods]', cont);
    if (gp) gp.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(gp, b); pi = +b.dataset.k; vi = vOk(P[pi]); buscar.value = ''; pintarSw(); pintar(); });
    montarCant($('.cant', cont), v => { cant = v; pintar(); });
    $('[data-add]', cont).addEventListener('click', () => add(linea(P[pi], { v: vi, x: [] }, cant), img));
    pintarSw(); pintar();
  }

  // ================= MONTA TU PEDIDO (la caja) =================
  if (D.tipo === 'pack') {
    const Gs = D.grupos; let g = 0;
    const dentro = new Map();
    cont.innerHTML = `<div class="pz-in">
      <div class="pz-escenario-col"><div class="pz-escenario pz-esc"><div class="caja"><span class="caja-fondo"></span><ul class="caja-items" data-caja></ul><p class="caja-vacia" data-vacia>Tu caja está vacía. Añade productos de la derecha y míralos caer aquí.</p></div>
        <div class="envio-barra" data-barra hidden><p></p><span><i></i></span></div></div><p class="pz-ayuda">Los precios son los de la tienda. Puedes quitar cualquier cosa antes de pasarla a la cesta.</p></div>
      <div class="pz-pasos">
        ${paso(1, 'Elige una sección', null, `<div class="chips" data-grupos>${chips(Gs.map((x, k) => [String(k), x.n]), '0')}</div>`)}
        ${paso(2, 'Añade productos', '', '<div class="pz-prods" data-prods></div>')}
        <div class="resumen"><h3 class="sr">Tu caja</h3><ul class="res-lineas" data-lineas></ul><p class="res-total"><span>Total</span><strong data-total>0,00 €</strong></p>${G.iva ? `<p class="res-nota">${esc(G.iva)}${G.envio_txt ? ' · Envío: ' + esc(G.envio_txt) : ''}</p>` : ''}
          <button type="button" class="btn acento ancho" data-add disabled>${ICO.bolsa}Pasar la caja a la cesta</button></div>
      </div></div>`;
    const prods = $('[data-prods]', cont), caja = $('[data-caja]', cont);
    const total = () => [...dentro.values()].reduce((s, x) => s + x.p.pr * x.cant, 0);
    const pintarProds = () => {
      prods.innerHTML = Gs[g].p.map((p, k) => `<button type="button" class="pz-prod${dentro.has(p.s) ? ' dentro' : ''}" data-k="${k}" aria-label="Añadir ${esc(p.n)}"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"><span>${esc(p.n)}</span><b>${esc(euro(p.pr))}</b><i class="mas" aria-hidden="true">${dentro.has(p.s) ? dentro.get(p.s).cant : '+'}</i></button>`).join('');
      $('[data-val]', prods.closest('.paso')).textContent = Gs[g].n;
    };
    const pintarCaja = () => {
      const lista = [...dentro.values()];
      const u = []; lista.forEach(x => { for (let j = 0; j < x.cant && u.length < 12; j++) u.push(x.p); });
      caja.innerHTML = u.map(p => `<li class="${p.r ? '' : 'foto'}"><img src="${esc(ruta(p.r ? p.r.src : p.img))}" alt=""></li>`).join('');
      $('[data-vacia]', cont).hidden = !!lista.length;
      $('[data-lineas]', cont).innerHTML = lista.map(x => `<li><span>${esc(x.p.n)} × ${x.cant}<button type="button" data-quitar="${esc(x.p.s)}">Quitar</button></span><span>${euro(x.p.pr * x.cant)}</span></li>`).join('');
      $('[data-total]', cont).textContent = euro(total());
      $('[data-add]', cont).disabled = !lista.length;
      const b = $('[data-barra]', cont);
      if (G.envio_gratis) {
        b.hidden = false; const t = total(), f = G.envio_gratis - t;
        $('p', b).innerHTML = f > 0 ? `Te faltan <b>${euro(f)}</b> para el envío gratis` : '<b>Con esto, el envío te sale gratis</b>';
        $('i', b).style.width = clamp(t / G.envio_gratis * 100, 0, 100) + '%';
      }
      $$('[data-quitar]', cont).forEach(q => q.addEventListener('click', () => { dentro.delete(q.dataset.quitar); pintarCaja(); pintarProds(); }));
    };
    $('[data-grupos]', cont).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(b.parentNode, b); g = +b.dataset.k; pintarProds(); });
    prods.addEventListener('click', e => { const b = e.target.closest('.pz-prod'); if (!b) return; const p = Gs[g].p[+b.dataset.k]; const x = dentro.get(p.s) || { p, cant: 0 }; x.cant = Math.min(99, x.cant + 1); dentro.set(p.s, x); pintarCaja(); pintarProds(); });
    $('[data-add]', cont).addEventListener('click', () => { [...dentro.values()].forEach((x, k) => setTimeout(() => add(linea(x.p, { v: null, x: [] }, x.cant), caja), k * 220)); });
    pintarProds(); pintarCaja();
  }

  // ================= BUSCADOR GUIADO =================
  if (D.tipo === 'guiado') {
    const P = D.prods, [q1, q2] = D.tramos; let cat = '', tramo = '', orden = 'pop';
    const tramos = [['', 'Me da igual'], ['a', `Hasta ${q1} €`], ['b', `De ${q1} a ${q2} €`], ['c', `Más de ${q2} €`]];
    cont.innerHTML = `<div class="pz-in">
      <div class="pz-escenario-col"><div class="pz-escenario"><p class="pz-cuenta" aria-live="polite" data-cuenta></p><ul class="pz-res" data-res></ul></div><p class="pz-ayuda">Son productos de la tienda, con su precio de hoy. Toca uno para ver su ficha.</p></div>
      <div class="pz-pasos">
        ${paso(1, '¿Qué buscas?', null, `<div class="chips" data-cats>${chips([['', 'De todo'], ...D.cats], '')}</div>`)}
        ${paso(2, '¿Cuánto quieres gastar?', null, `<div class="chips" data-tramos>${chips(tramos, '')}</div>`)}
        ${paso(3, '¿Cómo te los enseño?', null, `<div class="chips" data-orden>${chips([['pop', 'Destacados primero'], ['asc', 'Precio más bajo'], ['desc', 'Precio más alto']], 'pop')}</div>`)}
        <div class="resumen"><p class="res-total"><span>Para ti</span><strong data-n></strong></p><a class="btn acento ancho" data-ver href="tienda.html">Ver los resultados en la tienda</a></div>
      </div></div>`;
    const pintar = () => {
      let r = P.filter(p => (!cat || p.cats.includes(cat)) && (!tramo || (tramo === 'a' ? p.pr <= q1 : tramo === 'b' ? p.pr > q1 && p.pr <= q2 : p.pr > q2)));
      if (orden !== 'pop') r = r.slice().sort((a, b) => (orden === 'asc' ? a.pr - b.pr : b.pr - a.pr));
      $('[data-cuenta]', cont).textContent = r.length === 1 ? '1 producto' : `${r.length} productos`;
      $('[data-n]', cont).textContent = r.length;
      $('[data-res]', cont).innerHTML = r.slice(0, 6).map((p, k) => `<li><a href="${esc(ruta('producto/' + p.s + '.html'))}" style="animation-delay:${k * 40}ms"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"><span>${esc(p.n)}</span><b>${esc(p.pt)}</b></a></li>`).join('') || '<li class="vacio">Con eso no hay nada. Prueba con otro precio.</li>';
      $('[data-ver]', cont).href = 'tienda.html' + (cat ? '#' + cat : '');
    };
    const grupo = (sel, fn) => $(sel, cont).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(b.parentNode, b); fn(b.dataset.k); pintar(); });
    grupo('[data-cats]', k => { cat = k; }); grupo('[data-tramos]', k => { tramo = k; }); grupo('[data-orden]', k => { orden = k; });
    pintar();
  }

  // ================= PERSONALIZADOR (solo si la tienda personaliza) =================
  if (D.tipo === 'personalizar') {
    const P = D.prods, Z = D.zona; let pi = 0, cant = 1;
    const st = { texto: '', fuente: 'fd', color: '#111111', tam: 50, giro: 0, img: null, cx: 0.5, cy: 0.5 };
    const FUENTES = [['fd', 'Moderna', 'var(--fd)'], ['fe', 'Clásica', 'var(--fe)'], ['fb', 'Sencilla', 'var(--fb)']];
    const COLORES = ['#111111', '#ffffff', getComputedStyle(document.documentElement).getPropertyValue('--acento').trim() || '#c00', '#c9a227', '#7a7a7a'];
    cont.innerHTML = `<div class="pz-in">
      <div class="pz-escenario-col"><div class="pz-escenario"><div class="pz-foto"><img alt=""><div class="pz-zona" style="left:${Z[0] * 100}%;top:${Z[1] * 100}%;width:${Z[2] * 100}%;height:${Z[3] * 100}%"><div class="pz-capa" data-capa tabindex="0" role="button" aria-label="Tu diseño: arrástralo para moverlo"></div></div></div></div><p class="pz-ayuda">Arrastra tu texto o tu imagen para colocarlo. Es una vista previa: la tienda revisa el diseño antes de hacerlo.</p></div>
      <div class="pz-pasos">
        ${P.length > 1 ? paso(1, 'Producto', null, `<div class="chips" data-prods>${chips(P.map((p, k) => [String(k), p.t1]), '0')}</div>`) : ''}
        ${paso(P.length > 1 ? 2 : 1, 'Tu diseño', null, `<label class="sr" for="pzTexto">Tu texto</label><input id="pzTexto" class="inp" maxlength="40" placeholder="Escribe tu texto" autocomplete="off">
          <div class="chips" data-fuentes style="margin-top:10px">${FUENTES.map(([k, n, f], j) => `<button type="button" class="chip${j ? '' : ' on'}" data-k="${k}" aria-pressed="${!j}" style="font-family:${f}">${n}</button>`).join('')}</div>
          <div class="swatches" data-colores style="margin-top:10px">${COLORES.map((c, j) => `<button type="button" class="sw${j ? '' : ' on'}" data-c="${esc(c)}" style="--c:${esc(c)}" aria-label="Color ${j + 1}"></button>`).join('')}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><label class="btn borde sm subir">Subir una imagen<input type="file" accept="image/png,image/jpeg,image/webp" data-subir></label><button type="button" class="link" data-quitar hidden>Quitar la imagen</button></div>
          <label class="rango" style="margin-top:12px"><span>Tamaño</span><input type="range" min="10" max="100" value="50" data-tam></label>
          <label class="rango"><span>Girar</span><input type="range" min="-45" max="45" value="0" data-giro></label>`)}
        ${paso(P.length > 1 ? 3 : 2, 'Cantidad', null, cantHTML())}
        <div class="resumen"><ul class="res-lineas" data-lineas></ul><p class="res-total"><span>Total</span><strong data-total></strong></p>${D.nota ? `<p class="res-nota">${esc(D.nota)}</p>` : ''}
          <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir a la cesta</button>${G.wa ? `<a class="btn borde ancho" data-wa href="#" target="_blank" rel="noopener">${ICO.wa}Enviar el diseño por WhatsApp</a>` : ''}</div>
      </div></div>`;
    const img = $('.pz-foto img', cont), capa = $('[data-capa]', cont), zona = $('.pz-zona', cont);
    const unidad = () => { const p = P[pi]; return p.pr == null ? null : p.pr + (D.suplemento && (st.texto || st.img) ? D.suplemento : 0); };
    const pintar = () => {
      const p = P[pi];
      if (img.getAttribute('src') !== ruta(p.img)) { img.src = ruta(p.img); img.alt = p.n; }
      capa.innerHTML = st.img ? `<img src="${st.img}" alt="">` : esc(st.texto || 'Tu texto');
      Object.assign(capa.style, { left: st.cx * 100 + '%', top: st.cy * 100 + '%', color: st.color, fontFamily: `var(--${st.fuente})`, fontWeight: st.fuente === 'fd' ? 800 : 400, fontSize: (st.tam * 0.32) + 'cqw', width: st.img ? st.tam + '%' : 'auto', opacity: st.texto || st.img ? 1 : 0.45 });
      capa.style.setProperty('--r', st.giro + 'deg');
      const u = unidad();
      $('[data-lineas]', cont).innerHTML = `<li><span>${esc(p.n)}</span><span>${p.pr != null ? euro(p.pr) : esc(p.pt)}</span></li>${D.suplemento && (st.texto || st.img) ? `<li><span>Personalización</span><span>+${euro(D.suplemento)}</span></li>` : ''}${cant > 1 ? `<li><span>Cantidad</span><span>× ${cant}</span></li>` : ''}`;
      $('[data-total]', cont).textContent = u != null ? euro(u * cant) : (p.pt || '');
      $('[data-add]', cont).hidden = !(p.c && u != null);
      const w = $('[data-wa]', cont); if (w) w.href = T.waUrl(`Hola, quiero personalizar: ${p.n}${st.texto ? ` con el texto: ${st.texto}` : ''}${st.img ? ' (os mando mi imagen por aquí)' : ''}. Cantidad: ${cant}.`);
    };
    $('#pzTexto').addEventListener('input', e => { st.texto = e.target.value.slice(0, 40); pintar(); });
    $('[data-fuentes]', cont).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(b.parentNode, b); st.fuente = b.dataset.k; pintar(); });
    $('[data-colores]', cont).addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; $$('.sw', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); st.color = b.dataset.c; pintar(); });
    $('[data-tam]', cont).addEventListener('input', e => { st.tam = +e.target.value; pintar(); });
    $('[data-giro]', cont).addEventListener('input', e => { st.giro = +e.target.value; pintar(); });
    $('[data-subir]', cont).addEventListener('change', e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f || !/^image\//.test(f.type) || f.size > 10 * 1024 * 1024) return;
      const r = new FileReader(); r.onload = () => { st.img = r.result; $('[data-quitar]', cont).hidden = false; pintar(); }; r.readAsDataURL(f);
    });
    $('[data-quitar]', cont).addEventListener('click', () => { st.img = null; $('[data-quitar]', cont).hidden = true; pintar(); });
    const gp = $('[data-prods]', cont); if (gp) gp.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(gp, b); pi = +b.dataset.k; pintar(); });
    montarCant($('.cant', cont), v => { cant = v; pintar(); });
    let arr = null;
    capa.addEventListener('pointerdown', e => { e.preventDefault(); const r = zona.getBoundingClientRect(); arr = { x: e.clientX, y: e.clientY, cx: st.cx, cy: st.cy, W: r.width, H: r.height }; try { capa.setPointerCapture(e.pointerId); } catch (x) { } });
    capa.addEventListener('pointermove', e => { if (!arr) return; st.cx = clamp(arr.cx + (e.clientX - arr.x) / arr.W, 0.05, 0.95); st.cy = clamp(arr.cy + (e.clientY - arr.y) / arr.H, 0.05, 0.95); pintar(); });
    capa.addEventListener('pointerup', () => { arr = null; });
    capa.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]; if (!k) return; e.preventDefault(); st.cx = clamp(st.cx + k[0], 0.05, 0.95); st.cy = clamp(st.cy + k[1], 0.05, 0.95); pintar(); });
    $('[data-add]', cont).addEventListener('click', () => {
      const p = P[pi], u = unidad(); if (u == null) return;
      const det = [st.texto ? 'Texto: ' + st.texto : '', st.img ? 'Con imagen' : ''].filter(Boolean).join(' · ');
      add({ id: p.s + '::pers::' + Date.now(), nombre: p.n + (det ? ' · ' + det : ''), img: p.img, precio: T.txtPrecio(u), cant }, img);
    });
    pintar();
  }
})();
