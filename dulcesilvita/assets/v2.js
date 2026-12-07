/* Tienda v2 · lo común a todas las páginas: avisos que rotan, menú, cesta en cajón lateral (misma cesta que
   cesta.html, guardada en el navegador), ventana rápida de producto, aviso flotante con el producto que vuela a la
   cesta, ficha, listado con filtros, formulario a WhatsApp, chat y ventana de salida. Sin dependencias. */
(() => {
  'use strict';
  const G = window.GG || {};
  const pref = G.pref || '';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const quieto = () => html.classList.contains('quieto');
  const num = v => (typeof v === 'number' ? v : (parseFloat(String(v || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0));
  const euro = v => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
  const txtPrecio = v => (v == null ? '' : v.toFixed(2).replace('.', ','));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const ruta = s => (!s ? '' : /^(https?:|\/|data:|blob:)/.test(s) ? s : pref + s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ICO = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bolsa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.4-.3Z"/></svg>',
    izq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    der: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico-flecha"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sale: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico-sale"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
  };
  const waNumero = () => { const m = /wa\.me\/(\d+)/.exec(G.wa || '') || /phone=(\d+)/.exec(G.wa || ''); return m ? m[1] : ''; };
  const waUrl = t => { const n = waNumero(); return n ? `https://wa.me/${n}?text=${encodeURIComponent(t)}` : (G.wa || '#'); };

  // ---------- año y Reducir animaciones ----------
  $$('[data-anio]').forEach(e => { e.textContent = new Date().getFullYear(); });
  $$('[data-quieto]').forEach(b => {
    const pinta = () => { b.textContent = quieto() ? 'Activar animaciones' : 'Reducir animaciones'; b.setAttribute('aria-pressed', quieto()); };
    pinta();
    b.addEventListener('click', () => { html.classList.toggle('quieto'); try { localStorage.setItem('gg-quieto', quieto() ? '1' : '0'); } catch (e) { } pinta(); });
  });

  // ---------- ventanas con el foco dentro ----------
  const abiertas = [];
  const focables = el => $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(x => x.offsetParent !== null || x === document.activeElement);
  const abrirVentana = (el, { fondo = null, foco = null, alCerrar = null } = {}) => {
    const previo = document.activeElement;
    const av = $('[data-aviso]'); if (av) av.hidden = true;
    el.hidden = false; if (fondo) fondo.hidden = false;
    document.body.style.overflow = 'hidden';
    abiertas.push({ el, fondo, previo, alCerrar });
    requestAnimationFrame(() => (foco || focables(el)[0] || el).focus({ preventScroll: true }));
  };
  const cerrarVentana = el => {
    const i = abiertas.findIndex(v => v.el === el); if (i < 0) return;
    const [v] = abiertas.splice(i, 1);
    el.hidden = true; if (v.fondo) v.fondo.hidden = true;
    if (!abiertas.length) document.body.style.overflow = '';
    if (v.alCerrar) v.alCerrar();
    if (v.previo && document.contains(v.previo)) v.previo.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', e => {
    const v = abiertas[abiertas.length - 1]; if (!v) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrarVentana(v.el); return; }
    if (e.key === 'Tab') {
      const f = focables(v.el); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // ---------- aviso flotante ----------
  const avisoEl = $('[data-aviso]'); let avisoT;
  const aviso = (txt, accion, fn) => {
    if (!avisoEl) return;
    clearTimeout(avisoT);
    avisoEl.innerHTML = `<span>${esc(txt)}</span>${accion ? `<button type="button">${esc(accion)}</button>` : ''}`;
    avisoEl.hidden = false;
    if (accion) $('button', avisoEl).onclick = () => { avisoEl.hidden = true; fn(); };
    avisoT = setTimeout(() => { avisoEl.hidden = true; }, 4200);
  };

  // ---------- avisos de arriba (uno cada vez) ----------
  const msgs = $$('.topbar-msg span'); let im = 0;
  if (msgs.length > 1) setInterval(() => { if (quieto()) return; msgs[im].classList.remove('on'); im = (im + 1) % msgs.length; msgs[im].classList.add('on'); }, 4000);

  // ---------- menú del móvil ----------
  const menu = $('#menu'), velo = $('[data-velo]'), abrirM = $('[data-abrir-menu]');
  if (menu && abrirM) {
    const cerrarMenu = () => { menu.classList.remove('abierto'); if (velo) velo.hidden = true; abrirM.setAttribute('aria-expanded', 'false'); if (!abiertas.length) document.body.style.overflow = ''; };
    abrirM.addEventListener('click', () => { menu.classList.add('abierto'); if (velo) velo.hidden = false; abrirM.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; const c = $('[data-cerrar-menu]'); if (c) c.focus(); });
    $$('[data-cerrar-menu]').forEach(b => b.addEventListener('click', () => { cerrarMenu(); abrirM.focus(); }));
    if (velo) velo.addEventListener('click', cerrarMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrarMenu(); abrirM.focus(); } });
    $$('a', menu).forEach(a => a.addEventListener('click', cerrarMenu));
  }
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0 && $('#q')) $('#q').value = q0;

  // =====================================================================
  // CESTA (misma clave y formato que cesta.html: {id, nombre, img, precio, cant})
  // =====================================================================
  const KEY = G.clave || 'cesta';
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const guardar = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } contador(); };
  const unidades = c => c.reduce((s, x) => s + (x.cant || 1), 0);
  const subtotal = c => c.reduce((s, x) => s + num(x.precio) * (x.cant || 1), 0);
  const contador = () => {
    const n = unidades(leer());
    $$('[data-cesta-n]').forEach(el => { el.textContent = n; el.hidden = !n; });
    $$('[data-abrir-cesta]').forEach(b => b.setAttribute('aria-label', n ? `Abrir la cesta (${n} ${n === 1 ? 'producto' : 'productos'})` : 'Abrir la cesta'));
  };
  const envioDe = sub => (G.envio_gratis && sub >= G.envio_gratis ? 'Gratis' : (G.envio_txt || ''));
  const barraEnvio = (cont, sub) => {
    if (!cont) return;
    if (!G.envio_gratis) { cont.hidden = true; return; }
    cont.hidden = false;
    const falta = G.envio_gratis - sub;
    $('p', cont).innerHTML = falta > 0 ? `Te faltan <b>${euro(falta)}</b> para el envío gratis` : '<b>Tu pedido va con envío gratis</b>';
    $('i', cont).style.width = clamp(sub / G.envio_gratis * 100, 0, 100) + '%';
  };
  const textoPedido = c => {
    const l = c.map((x, k) => `${k + 1}) ${x.nombre} · ${x.cant} ud. · ${num(x.precio) ? euro(num(x.precio) * x.cant) : 'a consultar'}`);
    return ['Hola, quiero hacer este pedido:', ...l, `Subtotal: ${euro(subtotal(c))}`, `Envío: ${envioDe(subtotal(c))}`].join('\n');
  };
  const cajon = $('#cesta'), fondoCapa = $('[data-capa-fondo]');
  const pintarCajon = () => {
    if (!cajon) return;
    const c = leer(), cuerpo = $('[data-cesta-cuerpo]', cajon), pie = $('[data-cesta-pie]', cajon);
    if (!c.length) {
      cuerpo.innerHTML = `<div class="cesta-vacia">${ICO.bolsa}<p>Tu cesta está vacía.</p><a class="btn acento sm" href="${pref}tienda.html">Ver la tienda</a></div>`;
      pie.innerHTML = ''; pie.hidden = true; return;
    }
    pie.hidden = false;
    cuerpo.innerHTML = c.map((x, k) => `<div class="c-item" data-k="${k}">
      <img src="${esc(ruta(x.img))}" alt="">
      <div><h3>${esc(x.nombre)}</h3>
        <div class="c-fila"><div class="cant sm"><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="${x.cant}" inputmode="numeric" aria-label="Cantidad de ${esc(x.nombre)}"><button type="button" data-d="1" aria-label="Una más">+</button></div>
        <span class="c-precio">${num(x.precio) ? euro(num(x.precio) * x.cant) : esc(G.sin_precio || 'Consultar')}</span></div>
        <button type="button" class="c-quitar">Quitar</button></div></div>`).join('');
    const sub = subtotal(c), env = envioDe(sub);
    pie.innerHTML = `<div class="envio-barra" data-barra hidden><p></p><span><i></i></span></div>
      <div class="c-tot"><p><span>Subtotal</span><span>${euro(sub)}</span></p><p><span>Envío</span><span>${esc(env)}</span></p>
      <p class="grande"><span>Total${G.iva ? ` <small>(${esc(G.iva)})</small>` : ''}</span><strong>${euro(sub)}${env === 'Gratis' ? '' : ' <small>+ envío</small>'}</strong></p></div>
      <a class="btn acento ancho" href="${pref}cesta.html">Ver la cesta y tramitar</a>
      ${G.wa ? `<a class="btn borde ancho" href="${esc(waUrl(textoPedido(c)))}" target="_blank" rel="noopener">${ICO.wa}Enviar el pedido por WhatsApp</a>` : ''}
      ${G.nota_cesta ? `<p class="c-aviso">${esc(G.nota_cesta)}</p>` : ''}`;
    barraEnvio($('[data-barra]', pie), sub);
    $$('.c-item', cuerpo).forEach(row => {
      const k = +row.dataset.k, inp = $('input', row);
      const poner = v => { const cc = leer(); if (!cc[k]) return; cc[k].cant = clamp(v, 1, 99); guardar(cc); pintarCajon(); pintarPagina(); };
      $$('[data-d]', row).forEach(b => b.addEventListener('click', () => poner((parseInt(inp.value, 10) || 1) + +b.dataset.d)));
      inp.addEventListener('change', () => poner(parseInt(inp.value, 10) || 1));
      $('.c-quitar', row).addEventListener('click', () => { const cc = leer(); cc.splice(k, 1); guardar(cc); pintarCajon(); pintarPagina(); });
    });
  };
  const abrirCesta = () => { if (!cajon) { location.href = pref + 'cesta.html'; return; } pintarCajon(); $$('[data-abrir-cesta]').forEach(b => b.setAttribute('aria-expanded', 'true')); abrirVentana(cajon, { fondo: fondoCapa, alCerrar: () => $$('[data-abrir-cesta]').forEach(b => b.setAttribute('aria-expanded', 'false')) }); };
  $$('[data-abrir-cesta]').forEach(b => b.addEventListener('click', abrirCesta));
  if (fondoCapa) fondoCapa.addEventListener('click', () => { if (cajon && !cajon.hidden) cerrarVentana(cajon); });
  if (cajon) cajon.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) cerrarVentana(cajon); });
  const bote = () => $$('.herr-cesta').forEach(b => { b.classList.remove('bote'); void b.offsetWidth; b.classList.add('bote'); });
  const volar = (src, origen) => {
    const boton = $('.herr-cesta');
    if (quieto() || !origen || !src || !boton) return bote();
    const r0 = origen.getBoundingClientRect(), d = boton.getBoundingClientRect();
    if (r0.bottom < 0 || r0.top > innerHeight || !r0.width) return bote();
    const s = clamp(Math.min(r0.width, r0.height) * 0.6, 60, 220);
    const x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
    const v = new Image(); v.src = src; v.className = 'vuela'; v.alt = '';
    Object.assign(v.style, { left: x0 - s / 2 + 'px', top: y0 - s / 2 + 'px', width: s + 'px', height: s + 'px' });
    document.body.appendChild(v);
    const dx = d.left + d.width / 2 - x0, dy = d.top + d.height / 2 - y0;
    const a = v.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 90}px) scale(.62) rotate(-8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px,${dy}px) scale(.1) rotate(10deg)`, opacity: 0.5 },
    ], { duration: 850, easing: 'cubic-bezier(.45,0,.55,1)' });
    a.onfinish = () => { v.remove(); bote(); };
  };
  const add = (it, origen) => {
    const c = leer();
    const ya = c.find(x => x.id === it.id);
    if (ya) ya.cant += it.cant || 1; else c.push({ id: it.id, nombre: it.nombre, img: it.img, precio: it.precio, cant: it.cant || 1 });
    guardar(c);
    volar(ruta(it.img), origen);
    aviso(`Añadido a la cesta: ${it.nombre}`, 'Ver cesta', abrirCesta);
    pintarPagina();
  };
  contador();

  // línea de cesta a partir de un producto y lo elegido (variante + extras)
  const linea = (p, sel, cant) => {
    const v = p.v && sel.v != null ? p.v.o[sel.v] : null;
    const partes = [v ? v.n : null, ...(sel.x || [])].filter(Boolean);
    const precio = v && v.p != null ? v.p : p.pr;
    return { id: p.s + (partes.length ? '::' + partes.join('::') : ''), nombre: p.n + (partes.length ? ' · ' + partes.join(' · ') : ''), img: (v && v.img) || p.img, precio: txtPrecio(precio), cant: cant || 1 };
  };
  const precioDe = (p, sel) => { const v = p.v && sel.v != null ? p.v.o[sel.v] : null; return v && v.p != null ? v.p : p.pr; };

  // pinta los selectores de un producto (variante con bolitas o botones + extras como la talla)
  const opciones = (p, sel, alCambiar, clase = 'opcs') => {
    let h = '';
    if (p.v) {
      h += `<div><p class="op-et">${esc(p.v.t)}</p><div class="${clase}" role="radiogroup" aria-label="${esc(p.v.t)}" data-g="v">` + p.v.o.map((x, k) => `<button type="button" role="radio" aria-checked="${k === sel.v}" class="${k === sel.v ? 'on' : ''}" data-k="${k}"${x.st === false ? ' disabled' : ''}>${x.m ? `<i style="background:${esc(x.m)}"></i>` : ''}${esc(x.n)}</button>`).join('') + '</div></div>';
    }
    (p.x || []).forEach((g, gi) => {
      h += `<div><p class="op-et">${esc(g.t)}</p><div class="${clase}" role="radiogroup" aria-label="${esc(g.t)}" data-g="${gi}">` + g.o.map(x => `<button type="button" role="radio" aria-checked="${sel.x[gi] === x}" class="${sel.x[gi] === x ? 'on' : ''}" data-x="${esc(x)}">${esc(x)}</button>`).join('') + '</div></div>';
    });
    const montar = cont => {
      $$('[data-g]', cont).forEach(gr => gr.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        $$('button', gr).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        if (gr.dataset.g === 'v') sel.v = +b.dataset.k; else sel.x[+gr.dataset.g] = b.dataset.x;
        alCambiar();
      }));
    };
    return { h, montar };
  };
  const faltaExtra = (p, sel) => (p.x || []).findIndex((g, gi) => !sel.x[gi]);

  // =====================================================================
  // VENTANA RÁPIDA DE PRODUCTO
  // =====================================================================
  const rapidaEl = $('#rapida');
  const rapida = (pp, origenFoco) => {
    const p = typeof pp === 'string' ? (G.P || {})[pp] : pp;
    if (!p || !rapidaEl) { if (p && p.u) location.href = pref + p.u; return; }
    const cont = $('[data-rapida-in]', rapidaEl);
    const sel = { v: p.v ? Math.max(0, p.v.o.findIndex(x => x.st !== false)) : null, x: [] };
    let cant = 1;
    const fotos = [p.img, ...((p.v && p.v.o.map(x => x.img).filter(Boolean)) || [])].filter((f, i, a) => a.indexOf(f) === i).slice(0, 8);
    const ops = opciones(p, sel, () => pintar());
    const compra = p.c && p.pr != null;
    cont.innerHTML = `<div class="rap">
      <button type="button" class="ico-btn modal-x" data-cerrar aria-label="Cerrar">${ICO.x}</button>
      <div class="rap-gal"><div class="rap-foto"><img src="${esc(ruta(fotos[0]))}" alt="${esc(p.n)}"></div>${fotos.length > 1 ? `<div class="rap-minis">${fotos.map((f, i) => `<button type="button" class="${i ? '' : 'on'}" data-f="${esc(f)}" aria-label="Ver foto ${i + 1}"><img src="${esc(ruta(f))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>
      <div class="rap-txt">
        ${p.et || p.cat ? `<p class="rap-etq">${esc(p.et || p.cat)}</p>` : ''}
        <h2 id="rapidaTitulo">${esc(p.n)}</h2>
        <p class="rap-precio"><span data-rp></span>${G.iva && p.pr != null ? ` <small>${esc(G.iva)}</small>` : ''}</p>
        ${p.d ? `<p class="rap-desc">${esc(p.d)}</p>` : ''}
        ${ops.h}
        ${compra ? `<div class="cant"><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div>
        <p class="rap-total"><span>Total</span><strong data-rt></strong></p>` : ''}
        <p class="aviso-cesta" data-rf aria-live="polite"></p>
        <div class="rap-btns">
          ${compra ? `<button type="button" class="btn acento ancho" data-radd>${ICO.bolsa}Añadir a la cesta</button>` : ''}
          <a class="btn borde ancho" href="${esc(pref + p.u)}">Ver la ficha completa</a>
          ${G.wa ? `<a class="btn borde ancho" href="${esc(waUrl('Hola, me interesa: ' + p.n))}" target="_blank" rel="noopener">${ICO.wa}Preguntar por WhatsApp</a>` : ''}
        </div>
      </div></div>`;
    ops.montar(cont);
    const foto = $('.rap-foto img', cont);
    $$('.rap-minis button', cont).forEach(b => b.addEventListener('click', () => { foto.src = ruta(b.dataset.f); $$('.rap-minis button', cont).forEach(x => x.classList.toggle('on', x === b)); }));
    const inp = $('.cant input', cont);
    if (inp) $$('.cant [data-d]', cont).forEach(b => b.addEventListener('click', () => { cant = clamp((parseInt(inp.value, 10) || 1) + +b.dataset.d, 1, 99); inp.value = cant; pintar(); }));
    if (inp) inp.addEventListener('change', () => { cant = clamp(parseInt(inp.value, 10) || 1, 1, 99); inp.value = cant; pintar(); });
    function pintar() {
      const pr = precioDe(p, sel);
      $('[data-rp]', cont).textContent = pr != null ? euro(pr) : (p.pt || G.sin_precio || 'Consultar');
      const t = $('[data-rt]', cont); if (t) t.textContent = pr != null ? euro(pr * cant) : '';
      const v = p.v && sel.v != null ? p.v.o[sel.v] : null; if (v && v.img) foto.src = ruta(v.img);
    }
    pintar();
    const badd = $('[data-radd]', cont);
    if (badd) badd.addEventListener('click', () => {
      const f = faltaExtra(p, sel);
      if (f >= 0) { $('[data-rf]', cont).textContent = `Elige ${p.x[f].t.toLowerCase()} antes de añadirlo.`; return; }
      add(linea(p, sel, cant), foto); cerrarVentana(rapidaEl);
    });
    abrirVentana(rapidaEl, { foco: $('.modal-x', cont) });
    cont.scrollTop = 0;
  };
  if (rapidaEl) rapidaEl.addEventListener('click', e => { if (e.target === rapidaEl || e.target.closest('[data-cerrar]')) cerrarVentana(rapidaEl); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rapida]'); if (b) { e.preventDefault(); rapida(b.dataset.rapida); return; }
    const a = e.target.closest('[data-anadir-rapido]');
    if (a) { e.preventDefault(); const tj = a.closest('.tarjeta'); add({ id: a.dataset.anadirRapido, nombre: a.dataset.nombre, img: a.dataset.img, precio: a.dataset.precio, cant: 1 }, tj ? $('img', tj) : a); }
  });

  // =====================================================================
  // PORTADA: carril con pestañas, formulario a WhatsApp, galería
  // =====================================================================
  const carril = $('#carril');
  if (carril) {
    const tarj = $$('.tarjeta', carril), tabs = $$('.pestanas [data-tab]');
    const filtrar = t => { tabs.forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); tarj.forEach(c => { c.hidden = !c.dataset.tabs.split(' ').includes(t); }); carril.scrollLeft = 0; };
    tabs.forEach(b => b.addEventListener('click', () => filtrar(b.dataset.tab)));
    if (tabs[0]) filtrar(tabs[0].dataset.tab);
    $$('[data-carril]').forEach(b => b.addEventListener('click', () => carril.scrollBy({ left: carril.clientWidth * 0.8 * +b.dataset.carril, behavior: quieto() ? 'auto' : 'smooth' })));
  }
  $$('[data-form-wa]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => (f.elements[n] ? f.elements[n].value.trim() : ''), err = $('[data-f-err]', f);
    if (!v('nombre')) { if (err) err.hidden = false; f.elements.nombre.focus(); return; }
    if (err) err.hidden = true;
    const t = [`Hola, soy ${v('nombre')}.`, v('tema') ? `Os escribo por: ${v('tema')}.` : '', v('msg')].filter(Boolean).join('\n');
    window.open(waUrl(t), '_blank', 'noopener');
  }));
  (() => {
    const items = $$('.ga-item'), chips = $$('[data-gcat]').filter(x => x.tagName === 'BUTTON' && x.classList.contains('chip'));
    chips.forEach(c => c.addEventListener('click', () => { chips.forEach(x => { const on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); items.forEach(it => { it.hidden = !!c.dataset.gcat && it.dataset.gcat !== c.dataset.gcat; }); }));
    const visor = $('#visor'); if (!visor || !G.galeria) return;
    const cont = $('[data-visor-in]', visor); let t, k;
    const pintar = () => { $('.vis-fig img', cont).src = ruta(t.f[k]); $('.vis-cont', cont).textContent = t.f.length > 1 ? `${k + 1} de ${t.f.length}` : ''; };
    $$('[data-galeria]').forEach(b => b.addEventListener('click', () => {
      t = G.galeria[+b.dataset.galeria]; k = 0; const varias = t.f.length > 1;
      cont.innerHTML = `<button type="button" class="ico-btn modal-x" data-cerrar aria-label="Cerrar">${ICO.x}</button><figure class="vis-fig"><img src="" alt="${esc(t.t)}">${varias ? `<button type="button" class="vis-nav prev" aria-label="Foto anterior">${ICO.izq}</button><button type="button" class="vis-nav next" aria-label="Foto siguiente">${ICO.der}</button>` : ''}</figure><div class="vis-txt"><span class="vis-cont"></span><h2 id="visorTitulo">${esc(t.t)}</h2>${t.d ? `<p>${esc(t.d)}</p>` : ''}</div>`;
      if (varias) { $('.vis-nav.prev', cont).onclick = () => { k = (k - 1 + t.f.length) % t.f.length; pintar(); }; $('.vis-nav.next', cont).onclick = () => { k = (k + 1) % t.f.length; pintar(); }; }
      pintar(); abrirVentana(visor, { foco: $('.modal-x', cont) });
    }));
    visor.addEventListener('click', e => { if (e.target === visor || e.target.closest('[data-cerrar]')) cerrarVentana(visor); });
  })();

  // =====================================================================
  // FICHA DE PRODUCTO (mismos ganchos que la plantilla vieja: data-anadir, data-variantes, data-cant…)
  // =====================================================================
  const btnAnadir = $('[data-anadir]');
  if (btnAnadir) {
    const cant = $('[data-cant]');
    const menos = $('[data-menos]'), mas = $('[data-mas]');
    if (menos) menos.addEventListener('click', () => { cant.value = Math.max(1, (+cant.value || 1) - 1); });
    if (mas) mas.addEventListener('click', () => { cant.value = Math.min(99, (+cant.value || 1) + 1); });
    const variantes = $('[data-variantes]'), precioEl = $('[data-precio]'), foto = $('[data-ficha-img]'), nomV = $('[data-variante-nombre]');
    let actual = null, imgCesta = btnAnadir.dataset.img;
    const ponerFoto = b => { if (b.dataset.img && foto) { foto.src = b.dataset.img; imgCesta = b.dataset.imgCesta || imgCesta; } };
    if (variantes) {
      const elegir = b => {
        $$('.gg-variante', variantes).forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true'); actual = b.dataset.nombre;
        if (precioEl && b.dataset.precio) precioEl.textContent = b.dataset.precio;
        if (nomV) nomV.textContent = b.dataset.nombre;
        ponerFoto(b);
      };
      const p0 = $('.gg-variante[aria-pressed="true"]', variantes); if (p0) elegir(p0);
      $$('.gg-variante', variantes).forEach(b => b.addEventListener('click', () => elegir(b)));
      const busc = $('[data-variantes-buscar]');
      if (busc) busc.addEventListener('input', () => { const t = busc.value.toLowerCase().trim(); $$('.gg-variante', variantes).forEach(b => { b.hidden = t && !b.dataset.nombre.toLowerCase().includes(t); }); });
    }
    const extras = $$('[data-variantes-extra]');
    extras.forEach(g => $$('.gg-variante', g).forEach(b => b.addEventListener('click', () => { $$('.gg-variante', g).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); })));
    $$('[data-mini]').forEach(b => b.addEventListener('click', () => { if (foto) foto.src = b.dataset.mini; $$('[data-mini]').forEach(x => x.classList.toggle('on', x === b)); }));
    btnAnadir.addEventListener('click', () => {
      const av = $('[data-aviso-cesta]');
      const elegidos = []; let falta = null;
      extras.forEach(g => { const s = $('[aria-pressed="true"]', g); if (s) elegidos.push(s.dataset.nombre); else if (!falta) falta = g.dataset.variantesExtra; });
      if (falta) { if (av) av.textContent = 'Elige ' + falta.toLowerCase() + ' antes de añadirlo a la cesta.'; return; }
      const partes = (actual ? [actual] : []).concat(elegidos);
      add({ id: btnAnadir.dataset.slug + (partes.length ? '::' + partes.join('::') : ''), nombre: btnAnadir.dataset.nombre + (partes.length ? ' · ' + partes.join(' · ') : ''),
        img: imgCesta, precio: precioEl ? precioEl.textContent : btnAnadir.dataset.precio, cant: Math.max(1, +cant.value || 1) }, foto);
      if (av) av.innerHTML = `Añadido a la cesta. <a href="${pref}cesta.html">Ver la cesta</a>`;
    });
  }
  $$('[data-wa-producto]').forEach(a => a.addEventListener('click', () => {
    const v = $('[data-variantes] [aria-pressed="true"]');
    a.href = waUrl(`Hola, me interesa: ${a.dataset.waProducto}${v ? ' (' + v.dataset.nombre + ')' : ''}`);
  }));

  // =====================================================================
  // PÁGINA DE LA CESTA (tabla con los mismos ganchos de siempre)
  // =====================================================================
  const filas = $('[data-cesta-filas]');
  function pintarPagina() {
    if (!filas) return;
    const c = leer();
    const vacia = $('[data-cesta-vacia]'), tabla = $('[data-cesta-tabla]'), tot = $('[data-cesta-tot]');
    if (!c.length) { vacia.hidden = false; tabla.hidden = true; tot.hidden = true; filas.innerHTML = ''; return; }
    vacia.hidden = true; tabla.hidden = false; tot.hidden = false;
    filas.innerHTML = '';
    let sub = 0;
    c.forEach((x, i) => {
      const p = num(x.precio), t = p * x.cant; sub += t;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><div class="gg-cesta-prod"><img src="${esc(ruta(x.img))}" alt=""><b>${esc(x.nombre)}</b></div></td><td>${p ? euro(p) : esc(G.sin_precio || 'Consultar')}</td>
        <td><div class="cant sm"><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="${x.cant}" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div></td>
        <td>${p ? euro(t) : ''}</td><td><button type="button" class="gg-cesta-quitar" data-quitar="${i}">Quitar</button></td>`;
      filas.appendChild(tr);
      const inp = $('input', tr);
      const poner = v => { const cc = leer(); cc[i].cant = clamp(v, 1, 99); guardar(cc); pintarPagina(); };
      $$('[data-d]', tr).forEach(b => b.addEventListener('click', () => poner((parseInt(inp.value, 10) || 1) + +b.dataset.d)));
      inp.addEventListener('change', () => poner(parseInt(inp.value, 10) || 1));
    });
    const envio = envioDe(sub);
    $('[data-subtotal]').textContent = euro(sub);
    $('[data-envio]').textContent = envio;
    $('[data-total]').textContent = euro(sub) + (envio === 'Gratis' ? '' : ' + envío');
    barraEnvio($('[data-envio-barra]'), sub);
    $$('[data-quitar]', filas).forEach(b => b.addEventListener('click', () => { const cc = leer(); cc.splice(+b.dataset.quitar, 1); guardar(cc); pintarPagina(); }));
  }
  pintarPagina();

  // =====================================================================
  // LISTADO: chips por categoría + búsqueda (?q=) + #categoria
  // =====================================================================
  const rejilla = $('[data-rejilla]');
  if (rejilla) {
    const tarjetas = $$('.tarjeta', rejilla), chips = $('[data-chips]');
    const nEl = $('[data-listado-n]'), vacio = $('[data-vacio]'), tit = $('[data-listado-titulo]');
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const q = norm((new URLSearchParams(location.search).get('q') || '').trim());
    const pal = q.split(/[^a-z0-9ñ]+/).filter(w => w.length > 1).map(w => (w.length > 4 ? w.replace(/(es|s)$/, '') : w));
    let cat = decodeURIComponent((location.hash || '').replace('#', ''));
    const aplicar = () => {
      let n = 0;
      tarjetas.forEach(t => {
        const nom = norm(t.dataset.nombre);
        const ok = (!cat || (' ' + t.dataset.cats + ' ').includes(' ' + cat + ' ')) && (!pal.length || pal.every(w => nom.includes(w)));
        t.hidden = !ok; if (ok) n++;
      });
      if (nEl) nEl.textContent = n;
      if (vacio) vacio.hidden = !!n;
      if (chips) $$('.chip', chips).forEach(ch => { const on = ch.dataset.cat === cat; ch.classList.toggle('on', on); ch.setAttribute('aria-pressed', on); });
      if (tit && q) tit.textContent = 'Resultados: ' + (new URLSearchParams(location.search).get('q') || '').trim();
      const activa = chips && $('.chip.on', chips);
      if (activa && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = Math.max(0, activa.offsetLeft - (chips.clientWidth - activa.offsetWidth) / 2);
    };
    if (chips) chips.addEventListener('click', e => { const ch = e.target.closest('.chip'); if (!ch) return; cat = ch.dataset.cat; history.replaceState(null, '', cat ? '#' + cat : location.pathname + location.search); aplicar(); });
    addEventListener('hashchange', () => { cat = decodeURIComponent((location.hash || '').replace('#', '')); aplicar(); });
    aplicar();
  }

  // =====================================================================
  // CHAT con el dependiente (solo si la tienda lo lleva)
  // =====================================================================
  const panel = $('.chat');
  if (panel) {
    const LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const API = LOCAL ? panel.dataset.chatLocal : panel.dataset.chatApi;
    const msgsEl = $('[data-chat-msgs]', panel), form = $('[data-chat-form]', panel), input = $('[data-chat-input]', panel), enviar = $('[data-chat-enviar]', panel);
    const btnFlot = $('.chat-btn');
    const hist = []; let ocupado = false, saludado = false;
    const formatear = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s)<]+)/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 44)}</a>`);
    const pintar = (rol, texto, extra) => { const el = document.createElement('div'); el.className = 'msg msg--' + rol + (extra ? ' ' + extra : ''); el.innerHTML = rol === 'yo' ? esc(texto) : formatear(texto); msgsEl.appendChild(el); msgsEl.scrollTop = msgsEl.scrollHeight; return el; };
    const abrir = () => { panel.classList.add('abierto'); panel.setAttribute('aria-hidden', 'false'); if (btnFlot) btnFlot.style.display = 'none'; if (!saludado) { saludado = true; pintar('bot', panel.dataset.chatSaludo); } setTimeout(() => input.focus(), 350); };
    const cerrar = () => { panel.classList.remove('abierto'); panel.setAttribute('aria-hidden', 'true'); if (btnFlot) btnFlot.style.display = ''; };
    const preguntar = texto => {
      texto = (texto || '').trim(); if (!texto || ocupado) return;
      abrir(); pintar('yo', texto); hist.push({ role: 'user', content: texto }); input.value = ''; ocupado = true; enviar.disabled = true;
      const pensando = pintar('bot', 'Un momento, lo miro…', 'msg--pensando');
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist }) })
        .then(r => r.json()).then(d => { const r = d.reply || d.error || panel.dataset.chatFallback; pensando.remove(); pintar('bot', r); hist.push({ role: 'assistant', content: r }); })
        .catch(() => { pensando.remove(); pintar('bot', panel.dataset.chatFallback); })
        .then(() => { ocupado = false; enviar.disabled = false; input.focus(); });
    };
    $$('[data-chat-abrir]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); abrir(); }));
    $$('[data-chat-cerrar]').forEach(b => b.addEventListener('click', cerrar));
    $$('[data-chat-pregunta]').forEach(b => b.addEventListener('click', () => preguntar(b.dataset.chatPregunta)));
    form.addEventListener('submit', e => { e.preventDefault(); preguntar(input.value); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('abierto')) cerrar(); });
  }

  // ventana de salida con el descuento del dueño (si la tienda lo tiene): una vez por visita, en la demo no envía nada
  const caja = $('[data-salida]');
  if (caja) {
    let vista = false; try { vista = !!sessionStorage.getItem('gg-salida-vista'); } catch (e) { }
    const abrir = () => { if (vista) return; vista = true; try { sessionStorage.setItem('gg-salida-vista', '1'); } catch (e) { } caja.hidden = false; document.body.style.overflow = 'hidden'; };
    const cerrar = () => { caja.hidden = true; document.body.style.overflow = ''; };
    document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 8) abrir(); });
    if (matchMedia('(max-width: 860px)').matches) setTimeout(abrir, 35000);
    caja.addEventListener('click', e => { if (e.target === caja || e.target.closest('[data-salida-cerrar]')) cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !caja.hidden) cerrar(); });
    const f = $('[data-salida-form]', caja);
    if (f) f.addEventListener('submit', e => { e.preventDefault(); f.hidden = true; const ok = $('[data-salida-ok]', caja); if (ok) ok.hidden = false; setTimeout(cerrar, 2600); });
  }

  // en los escenarios se arrastra el escenario, no la foto
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('#escEscena, #exEscena, #anEscena, #obEscena, .pieza-in')) e.preventDefault(); });

  // lo que usan piezas.js y configurador.js
  const cargar = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  window.GGT = { G, $, $$, euro, esc, ruta, clamp, num, txtPrecio, ICO, quieto, add, linea, precioDe, opciones, faltaExtra, rapida, abrirCesta, waUrl, cargar };
})();
