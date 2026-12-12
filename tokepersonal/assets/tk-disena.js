(() => {
  'use strict';
  const T = window.GGT, D = window.TK;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, clamp, ICO, add, waUrl } = T;
  const cont = $('[data-tk]');
  if (!cont) return;
  const P = D.P;
  const FU = [['ac', 'Toke', "'Aclonica',sans-serif", 400], ['po', 'Gorda', "'Poppins',sans-serif", 800], ['in', 'Clásica', "'Instrument Serif',serif", 400], ['ca', 'A mano', "'Caveat',cursive", 700]];
  const CO = ['#111111', '#ffffff', '#c915bd', '#e2231a', '#f4b400', '#1a8f4c', '#1657c4', '#7a7a7a'];
  const st = { p: 0, v: 0, sel: 'texto', tallas: {}, cant: 1,
    texto: { on: true, t: 'Dale voz\na tus ideas', f: 'ac', c: '#ffffff', tam: 46, r: -6, x: 0.5, y: 0.36 },
    foto: { on: false, src: '', img: null, tam: 60, r: 0, x: 0.5, y: 0.5 } };
  const pr = () => P[st.p];
  const col = () => (pr().c.length ? pr().c[st.v] : null);
  const fotoP = () => ruta((col() && col().img) || pr().img);
  const paso = (n, tit, cuerpo, val) => `<div class="paso" data-paso="${val || ''}"><h3><b>${n}</b><span class="paso-tit">${tit}</span><span class="paso-val" data-v="${val || ''}"></span></h3>${cuerpo}</div>`;

  cont.innerHTML = `<div class="pz-in tk-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario tk-esc">
        <div class="tk-lienzo" data-lienzo><img data-foto alt="" draggable="false"><div class="tk-zona" data-zona>
          <div class="tk-capa tk-capa-f" data-c="foto" tabindex="0" role="button" aria-label="Tu imagen: arrástrala para colocarla" hidden><img alt="" draggable="false"></div>
          <div class="tk-capa tk-capa-t" data-c="texto" tabindex="0" role="button" aria-label="Tu texto: arrástralo para colocarlo"></div>
        </div></div>
        <div class="pz-etq"><span class="pz-pildora" data-pild><i></i><span data-colnom></span></span><span class="pz-info" data-info></span></div>
      </div>
      <p class="pz-ayuda">Arrastra tu texto o tu imagen para colocarlos. Es una vista previa: la tienda revisa el diseño antes de hacerlo.</p>
    </div>
    <div class="pz-pasos">
      ${paso(1, '¿Qué personalizas?', `<div class="tk-prods" data-prods>${P.map((p, k) => `<button type="button" class="tk-prod" data-k="${k}" aria-pressed="false"><span><img src="${esc(ruta(p.mini))}" alt="" loading="lazy"></span>${esc(p.t)}</button>`).join('')}</div>`, 'prod')}
      ${paso(2, 'Color', '<div class="swatches" role="radiogroup" aria-label="Color" data-sw></div>', 'color')}
      ${paso(3, 'Tu diseño', `<div class="tk-tabs" role="group" aria-label="Qué quieres poner"><button type="button" class="chip on" data-tab="texto" aria-pressed="true">Texto</button><button type="button" class="chip" data-tab="foto" aria-pressed="false">Imagen o logo</button></div>
        <div data-panel="texto">
          <label class="sr" for="tkTexto">Tu texto</label><textarea id="tkTexto" class="inp" rows="2" maxlength="60" placeholder="Escribe tu texto"></textarea>
          <div class="chips tk-fu" data-fu>${FU.map(([k, n, f, w]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="false" style="font-family:${f};font-weight:${w}">${n}</button>`).join('')}</div>
          <div class="swatches tk-co" data-co role="group" aria-label="Color del texto">${CO.map(c => `<button type="button" class="sw" data-c="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
        </div>
        <div data-panel="foto" hidden><label class="btn borde sm subir tk-subir">Elegir una imagen<input type="file" accept="image/png,image/jpeg,image/webp" data-subir></label> <button type="button" class="link" data-quitar hidden>Quitar la imagen</button><p class="pz-ayuda">Tu imagen no se sube a ningún sitio hasta que la mandes por WhatsApp.</p></div>
        <div class="tk-rangos"><label class="rango"><span>Tamaño</span><input type="range" min="14" max="100" data-tam></label><label class="rango"><span>Girar</span><input type="range" min="-45" max="45" data-giro></label></div>`, 'dis')}
      ${paso(4, '<span data-tit4>Tallas y unidades</span>', '<div data-tallas></div><div class="tk-tramos" data-tramos></div>', 'uds')}
      <div class="resumen"><ul class="res-lineas" data-lineas></ul><p class="res-total"><span>Total</span><strong data-total></strong></p><p class="res-nota" data-nota></p>
        <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir a la cesta</button>
        <a class="btn borde ancho" data-wa href="#" target="_blank" rel="noopener">${ICO.wa}Enviar el diseño por WhatsApp</a></div>
    </div></div>`;

  const lienzo = $('[data-lienzo]', cont), zona = $('[data-zona]', cont), foto = $('[data-foto]', cont);
  const capaT = $('[data-c="texto"]', cont), capaF = $('[data-c="foto"]', cont), imgF = $('img', capaF);
  const ta = $('#tkTexto'), tam = $('[data-tam]', cont), giro = $('[data-giro]', cont);
  const val = k => $(`[data-v="${k}"]`, cont);
  const oscuro = hex => { const m = /^#(..)(..)(..)$/.exec(hex || ''); if (!m) return false; const [r, g, b] = m.slice(1).map(x => parseInt(x, 16)); return (r * 299 + g * 587 + b * 114) / 1000 < 140; };
  const uds = () => (pr().x.length ? Object.values(st.tallas).reduce((a, b) => a + b, 0) : st.cant);
  const unidad = () => { const p = pr(), n = uds(); let d = 0; p.q.forEach(([desde, dto]) => { if (n >= desde) d = dto; }); return p.pr - d; };

  const capas = () => {
    const a = st.texto, f = FU.find(x => x[0] === a.f);
    capaT.hidden = !a.t.trim();
    capaT.textContent = a.t;
    Object.assign(capaT.style, { left: a.x * 100 + '%', top: a.y * 100 + '%', color: a.c, fontFamily: f[2], fontWeight: f[3], fontSize: a.tam * 0.36 + 'cqw' });
    capaT.style.setProperty('--r', a.r + 'deg');
    const b = st.foto;
    capaF.hidden = !b.src;
    if (b.src) { if (imgF.getAttribute('src') !== b.src) imgF.src = b.src; Object.assign(capaF.style, { left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.tam + '%' }); capaF.style.setProperty('--r', b.r + 'deg'); }
    const s = st[st.sel];
    tam.value = s.tam; giro.value = s.r;
    capaT.classList.toggle('sel', st.sel === 'texto'); capaF.classList.toggle('sel', st.sel === 'foto');
    $$('[data-fu] .chip', cont).forEach(x => { const on = x.dataset.k === a.f; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    $$('[data-co] .sw', cont).forEach(x => x.classList.toggle('on', x.dataset.c === a.c));
    val('dis').textContent = [a.t.trim() ? 'Con texto' : '', b.src ? 'con imagen' : ''].filter(Boolean).join(' y ');
  };
  const pintarFoto = () => {
    const src = fotoP();
    if (foto.getAttribute('src') !== src) {
      foto.classList.add('cambia');
      const n = new Image(); n.onload = n.onerror = () => { foto.src = src; requestAnimationFrame(() => foto.classList.remove('cambia')); }; n.src = src;
    }
    const c = col();
    foto.alt = pr().n + (c ? ', ' + c.n : '');
    $('[data-pild]', cont).hidden = !c;
    if (c) { $('[data-pild] i', cont).style.background = c.m; $('[data-colnom]', cont).textContent = c.n; }
    $('[data-info]', cont).textContent = pr().n;
    val('color').textContent = c ? c.n : '';
  };
  const pintarProd = () => {
    const p = pr();
    lienzo.style.aspectRatio = p.a;
    lienzo.classList.toggle('mul', !!p.mul);
    Object.assign(zona.style, { left: p.z[0] * 100 + '%', top: p.z[1] * 100 + '%', width: p.z[2] * 100 + '%', height: p.z[3] * 100 + '%' });
    $$('.tk-prod', cont).forEach((b, k) => { b.classList.toggle('on', k === st.p); b.setAttribute('aria-pressed', k === st.p); });
    val('prod').textContent = p.t;
    const pc = $('[data-paso="color"]', cont); pc.hidden = !p.c.length;
    $$('.pz-pasos .paso', cont).filter(x => !x.hidden).forEach((x, k) => { $('h3 b', x).textContent = k + 1; });
    $('[data-sw]', cont).innerHTML = p.c.map((x, k) => `<button type="button" role="radio" class="sw${k === st.v ? ' on' : ''}" aria-checked="${k === st.v}" data-k="${k}" style="--c:${esc(x.m)}" aria-label="${esc(x.n)}" title="${esc(x.n)}"></button>`).join('');
    $('[data-tit4]', cont).textContent = p.x.length ? 'Tallas y unidades' : 'Unidades';
    $('[data-tallas]', cont).innerHTML = p.x.length
      ? `<div class="tk-tallas">${p.x.map(t => `<div class="tk-talla${st.tallas[t] ? ' con' : ''}" data-t="${esc(t)}"><span>${esc(t)}</span><button type="button" data-d="-1" aria-label="Una menos de la ${esc(t)}">&minus;</button><input inputmode="numeric" value="${st.tallas[t] || 0}" aria-label="Unidades de la talla ${esc(t)}"><button type="button" data-d="1" aria-label="Una más de la ${esc(t)}">+</button></div>`).join('')}</div>`
      : `<div class="cant"><button type="button" data-d="-1" aria-label="Una menos">&minus;</button><input value="${st.cant}" inputmode="numeric" aria-label="Unidades"><button type="button" data-d="1" aria-label="Una más">+</button></div>`;
    pintarFoto(); totales();
  };
  const totales = () => {
    const p = pr(), n = uds(), u = unidad();
    val('uds').textContent = n === 1 ? '1 unidad' : n + ' unidades';
    $('[data-lineas]', cont).innerHTML = `<li><span>${esc(p.n)}${col() ? ' · ' + esc(col().n) : ''}</span><span>${n} × ${euro(u)}</span></li>${u < p.pr ? `<li class="tk-ahorro"><span>Descuento por cantidad</span><span>ahorras ${euro((p.pr - u) * n)}</span></li>` : ''}`;
    $('[data-total]', cont).textContent = euro(u * n);
    $('[data-nota]', cont).textContent = `IVA incluido (${euro(u * n / 1.21)} sin IVA)${p.conf ? '' : '. Es el precio de la prenda: el estampado te lo confirma la tienda'}`;
    $('[data-add]', cont).disabled = !n;
    const tr = $('[data-tramos]', cont);
    tr.innerHTML = p.q.length ? [[1, 0], ...p.q].map(([desde, dto], k, arr) => { const hasta = arr[k + 1] ? arr[k + 1][0] - 1 : null; const on = n >= desde && (hasta == null || n <= hasta); return `<button type="button" class="${on ? 'on' : ''}" data-n="${desde}"><span>${hasta == null ? desde + ' o más' : desde === hasta ? desde + ' unidad' : 'De ' + desde + ' a ' + hasta}</span><b>${euro(p.pr - dto)}</b></button>`; }).join('') : '';
    const w = [`Hola, quiero personalizar: ${p.n}${col() ? ' en ' + col().n.toLowerCase() : ''}.`];
    if (st.texto.t.trim()) w.push(`Texto: ${st.texto.t.replace(/\n/g, ' ')}`);
    if (st.foto.src) w.push('Os mando mi imagen por aquí.');
    w.push(p.x.length ? 'Tallas: ' + Object.entries(st.tallas).filter(x => x[1]).map(([t, k]) => `${k} de la ${t}`).join(', ') : `Unidades: ${st.cant}`);
    $('[data-wa]', cont).href = waUrl(w.join('\n'));
  };
  const elegir = k => {
    st.p = k; const p = pr();
    st.v = Math.max(0, p.v0 || 0);
    st.tallas = {}; if (p.x.length) st.tallas[p.x.includes('M') ? 'M' : p.x[Math.floor(p.x.length / 2)]] = 1;
    st.cant = 1;
    autoColor(); pintarProd(); capas();
  };
  let tocado = false;
  const autoColor = () => { if (tocado) return; const c = col(); st.texto.c = c && oscuro(c.m) ? '#ffffff' : '#c915bd'; };

  $('[data-prods]', cont).addEventListener('click', e => { const b = e.target.closest('.tk-prod'); if (b) elegir(+b.dataset.k); });
  $('[data-sw]', cont).addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; st.v = +b.dataset.k; $$('[data-sw] .sw', cont).forEach((x, k) => { x.classList.toggle('on', k === st.v); x.setAttribute('aria-checked', k === st.v); }); autoColor(); pintarFoto(); capas(); totales(); });
  const tab = k => { st.sel = k; $$('[data-tab]', cont).forEach(b => { const on = b.dataset.tab === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $$('[data-panel]', cont).forEach(x => { x.hidden = x.dataset.panel !== k; }); capas(); };
  $$('[data-tab]', cont).forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  ta.value = st.texto.t;
  ta.addEventListener('input', () => { st.texto.t = ta.value.slice(0, 60); capas(); totales(); });
  $('[data-fu]', cont).addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { st.texto.f = b.dataset.k; capas(); } });
  $('[data-co]', cont).addEventListener('click', e => { const b = e.target.closest('.sw'); if (b) { tocado = true; st.texto.c = b.dataset.c; capas(); } });
  tam.addEventListener('input', () => { st[st.sel].tam = +tam.value; capas(); });
  giro.addEventListener('input', () => { st[st.sel].r = +giro.value; capas(); });
  $('[data-subir]', cont).addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f || !/^image\//.test(f.type) || f.size > 10 * 1024 * 1024) return;
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { st.foto.src = r.result; st.foto.img = im; $('[data-quitar]', cont).hidden = false; tab('foto'); totales(); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
  $('[data-quitar]', cont).addEventListener('click', e => { st.foto.src = ''; st.foto.img = null; e.target.hidden = true; capas(); totales(); });
  $('[data-tallas]', cont).addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const f = b.closest('.tk-talla');
    if (f) { const t = f.dataset.t; st.tallas[t] = clamp((st.tallas[t] || 0) + +b.dataset.d, 0, 99); $('input', f).value = st.tallas[t]; f.classList.toggle('con', st.tallas[t] > 0); }
    else { st.cant = clamp(st.cant + +b.dataset.d, 1, 99); $('[data-tallas] input', cont).value = st.cant; }
    totales();
  });
  $('[data-tallas]', cont).addEventListener('change', e => {
    const n = parseInt(e.target.value, 10) || 0, f = e.target.closest('.tk-talla');
    if (f) { st.tallas[f.dataset.t] = clamp(n, 0, 99); e.target.value = st.tallas[f.dataset.t]; f.classList.toggle('con', n > 0); } else { st.cant = clamp(n, 1, 99); e.target.value = st.cant; }
    totales();
  });
  $('[data-tramos]', cont).addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; st.cant = +b.dataset.n; $('[data-tallas] input', cont).value = st.cant; totales(); });

  [capaT, capaF].forEach(el => {
    const k = el.dataset.c; let a = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (st.sel !== k) tab(k); const r = zona.getBoundingClientRect(); a = { x: e.clientX, y: e.clientY, cx: st[k].x, cy: st[k].y, W: r.width, H: r.height }; try { el.setPointerCapture(e.pointerId); } catch (x) { } });
    el.addEventListener('pointermove', e => { if (!a) return; st[k].x = clamp(a.cx + (e.clientX - a.x) / a.W, 0.02, 0.98); st[k].y = clamp(a.cy + (e.clientY - a.y) / a.H, 0.02, 0.98); capas(); });
    ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { a = null; }));
    el.addEventListener('keydown', e => { const m = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]; if (!m) return; e.preventDefault(); st[k].x = clamp(st[k].x + m[0], 0.02, 0.98); st[k].y = clamp(st[k].y + m[1], 0.02, 0.98); capas(); });
  });

  const miniatura = () => {
    try {
      const W = 300, p = pr(), [aw, ah] = p.a.split('/').map(Number), H = Math.round(W * ah / aw);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      const esc2 = Math.min(W / foto.naturalWidth, H / foto.naturalHeight), w = foto.naturalWidth * esc2, h = foto.naturalHeight * esc2;
      x.drawImage(foto, (W - w) / 2, (H - h) / 2, w, h);
      const [zx, zy, zw, zh] = [p.z[0] * W, p.z[1] * H, p.z[2] * W, p.z[3] * H];
      x.beginPath(); x.rect(zx, zy, zw, zh); x.clip();
      if (st.foto.img) { const f = st.foto, iw = zw * f.tam / 100, ih = iw * f.img.naturalHeight / f.img.naturalWidth; x.save(); x.translate(zx + zw * f.x, zy + zh * f.y); x.rotate(f.r * Math.PI / 180); x.drawImage(f.img, -iw / 2, -ih / 2, iw, ih); x.restore(); }
      const a = st.texto;
      if (a.t.trim()) { const f = FU.find(q => q[0] === a.f), px = zw * a.tam * 0.36 / 100; x.save(); x.translate(zx + zw * a.x, zy + zh * a.y); x.rotate(a.r * Math.PI / 180); x.font = `${f[3]} ${px}px ${f[2]}`; x.fillStyle = a.c; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = a.t.split('\n'); L.forEach((l, j) => x.fillText(l, 0, (j - (L.length - 1) / 2) * px * 1.1)); x.restore(); }
      return c.toDataURL('image/jpeg', 0.82);
    } catch (e) { return (col() && col().img) || pr().img; }
  };
  $('[data-add]', cont).addEventListener('click', () => {
    const p = pr(), u = unidad().toFixed(2).replace('.', ','), mini = miniatura(), ref = Date.now();
    const det = [col() ? col().n : '', st.texto.t.trim() ? `"${st.texto.t.trim().replace(/\n/g, ' ')}"` : '', st.foto.src ? 'con tu imagen' : ''].filter(Boolean).join(' · ');
    const lineas = p.x.length ? Object.entries(st.tallas).filter(x => x[1]) : [['', st.cant]];
    lineas.forEach(([t, n], k) => setTimeout(() => add({ id: `${p.s}::dis::${ref}::${t}`, nombre: [p.n, det, t ? 'Talla ' + t : ''].filter(Boolean).join(' · '), img: mini, precio: u, cant: n }, k ? null : foto), k * 200));
  });
  const q = new URLSearchParams(location.search).get('disena');
  const k0 = P.findIndex(p => p.s === q);
  elegir(k0 >= 0 ? k0 : 0);
})();
