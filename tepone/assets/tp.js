(() => {
  'use strict';
  const TP = window.TP, T = window.GGT;
  if (!TP || !T) return;
  const { $, $$, esc, add, ruta, quieto, txtPrecio } = T;
  const eur = v => (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(2).replace('.', ',')) + ' €';

  // ---------- mayores de 18 ----------
  let visto = false;
  try { visto = localStorage.getItem('tp-18') === '1'; } catch (e) { }
  if (!visto) {
    const d = document.createElement('div');
    d.className = 'tp-edad';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'tp-edad-t');
    d.innerHTML = `<div class="tp-edad-caja"><img src="${esc(ruta('assets/logo.webp'))}" alt="TéPone"><h2 id="tp-edad-t">¿Eres mayor de 18?</h2><p>Para entrar en esta página tienes que confirmar que eres mayor de edad.</p><button type="button" class="btn acento ancho">Sí, soy mayor de 18</button><a class="enlace" href="https://www.google.com">No, salir</a></div>`;
    document.body.appendChild(d);
    document.body.classList.add('tp-tapado');
    const si = $('button', d), no = $('a', d);
    si.addEventListener('click', () => { try { localStorage.setItem('tp-18', '1'); } catch (e) { } d.remove(); document.body.classList.remove('tp-tapado'); });
    d.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === si ? no : si).focus(); } });
    si.focus({ preventScroll: true });
  }

  // ---------- el anillo aquí son fotos, no colecciones ----------
  const fotos = $('#colecciones');
  if (fotos) {
    const rotular = () => {
      $$('.an-ph span', fotos).forEach(e => { if (e.textContent === 'En esta colección') e.textContent = 'En esta foto'; });
      $$('.an-completo .enlace', fotos).forEach(a => { const t = a.firstChild; if (t && t.nodeType === 3 && t.textContent !== 'Ver los tres sabores') t.textContent = 'Ver los tres sabores'; });
      $$('.an-foto[aria-label^="Colección"]', fotos).forEach(b => b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Colección', 'Foto')));
    };
    new MutationObserver(rotular).observe(fotos, { childList: true, subtree: true });
    rotular();
  }

  // ---------- monta tu pedido ----------
  const caja = $('.tp-caja');
  if (caja) {
    const S = TP.sabores, sel = [2, 1, -1];
    const latas = $('[data-tp-latas]', caja), boton = $('[data-tp-add]', caja);
    const lata = s => `<i class="tp-lata tp-${s}"></i>`;
    const pintar = () => {
      let n = 0, total = 0, sinDto = 0, grupos = '';
      S.forEach((s, i) => {
        const f = sel[i] >= 0 ? s.f[sel[i]] : null;
        $$(`.tp-sabor[data-i="${i}"] button`, caja).forEach(b => { const on = +b.dataset.f === sel[i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        if (!f) return;
        n += f.latas; total += f.p; sinDto += f.cajas > 1 ? s.f[2].p * f.cajas : f.p;
        let fila = '';
        for (let k = 0; k < f.latas; k++) fila += lata(s.slug === 'mix' ? 'mix' : s.slug);
        grupos += `<div class="tp-grupo"><p><strong>${esc(s.corto)}</strong><span>${f.latas} latas</span></p><div class="tp-fila">${fila}</div></div>`;
      });
      latas.innerHTML = grupos || '<p class="tp-vacio">Elige un sabor y verás cómo se llena.</p>';
      $('[data-tp-n]', caja).textContent = n;
      $('[data-tp-lata]', caja).textContent = n ? eur(total / n) : eur(0);
      $('[data-tp-ahorro]', caja).textContent = eur(sinDto - total);
      $('[data-tp-total]', caja).textContent = eur(total);
      // lo que ganas con la siguiente caja, con sus precios
      const i = sel.findIndex((k, j) => k >= 0 && S[j].f[k].cajas >= 1 && S[j].f[k].cajas < 3);
      let pista = '';
      if (i >= 0) {
        const s = S[i], c = s.f[sel[i]].cajas, sig = s.f[sel[i] + 1];
        pista = `Con ${c === 1 ? 'una segunda' : 'una tercera'} caja de ${s.corto.toLowerCase()} la lata baja a ${eur(sig.p / sig.latas)} y te ahorras ${eur(s.f[2].p * sig.cajas - sig.p)}.`;
      }
      $('[data-tp-pista]', caja).textContent = pista;
      boton.disabled = !n;
    };
    $$('.tp-sabor button', caja).forEach(b => b.addEventListener('click', () => { sel[+b.closest('.tp-sabor').dataset.i] = +b.dataset.f; pintar(); }));
    boton.addEventListener('click', () => {
      S.forEach((s, i) => {
        if (sel[i] < 0) return;
        const f = s.f[sel[i]];
        add({ id: `${s.slug}::${f.n}`, nombre: `${s.nombre} · ${f.n}`, img: s.img, precio: txtPrecio(f.p), cant: 1 }, latas);
      });
    });
    pintar();
  }

  // ---------- puntos de venta ----------
  const donde = $('#donde');
  if (donde) {
    const P = TP.puntos;
    const q = $('#tp-q'), lista = $('[data-tp-lista]', donde), cuenta = $('[data-tp-cuenta]', donde), mas = $('[data-tp-mas]', donde);
    const chips = $$('[data-barrio]', donde), cerca = $('[data-tp-cerca]', donde), plano = $('[data-tp-plano]', donde);
    const limpio = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const texto = P.map(p => limpio(p[0] + ' ' + p[1]));
    const km = (a, b, c, d) => { const x = (d - b) * Math.cos((a + c) * Math.PI / 360), y = c - a; return Math.sqrt(x * x + y * y) * 111.2; };
    let origen = null, etiqueta = '', tope = 6, elegido = -1, visibles = P.map((p, i) => i);

    // plano de puntos: solo sus coordenadas, sin mapa de fondo
    const LON0 = 2.104, LON1 = 2.224, LAT0 = 41.366, LAT1 = 41.418, K = Math.cos(41.39 * Math.PI / 180);
    const W = 1000, H = Math.round(W * (LAT1 - LAT0) / ((LON1 - LON0) * K));
    const X = lon => (lon - LON0) / (LON1 - LON0) * W, Y = lat => (LAT1 - lat) / (LAT1 - LAT0) * H;
    const dentro = p => p[3] >= LON0 && p[3] <= LON1 && p[2] >= LAT0 && p[2] <= LAT1;
    plano.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Plano de los sitios">`
      + P.map((p, i) => dentro(p) ? `<circle data-i="${i}" cx="${X(p[3]).toFixed(1)}" cy="${Y(p[2]).toFixed(1)}" r="8"></circle>` : '').join('')
      + chips.map(c => `<text x="${X(+c.dataset.lon).toFixed(1)}" y="${Y(+c.dataset.lat).toFixed(1)}">${esc(c.dataset.barrio)}</text>`).join('')
      + '<circle class="tp-yo" r="13" hidden></circle></svg>';
    const circulos = $$('circle[data-i]', plano), yo = $('.tp-yo', plano);

    const fila = i => {
      const p = P[i];
      const dist = origen ? km(origen[0], origen[1], p[2], p[3]) : null;
      const d = dist == null ? '' : `<em>${dist < 1 ? Math.round(dist * 100) * 10 + ' m' : dist.toFixed(1).replace('.', ',') + ' km'}</em>`;
      return `<li class="${i === elegido ? 'on' : ''}" data-i="${i}"><button type="button"><strong>${esc(p[0] || p[1])}</strong>${p[0] && p[1] ? `<span>${esc(p[1])}</span>` : ''}</button>${d}<a href="https://www.google.com/maps/dir/?api=1&amp;destination=${p[2]},${p[3]}" target="_blank" rel="noopener">Cómo llegar</a></li>`;
    };
    const pintar = () => {
      const palabras = limpio(q.value).split(/\s+/).filter(Boolean);
      visibles = P.map((p, i) => i).filter(i => palabras.every(w => texto[i].includes(w)));
      if (origen) visibles.sort((a, b) => km(origen[0], origen[1], P[a][2], P[a][3]) - km(origen[0], origen[1], P[b][2], P[b][3]));
      const orden = elegido >= 0 ? [elegido, ...visibles.filter(i => i !== elegido)] : visibles;
      lista.innerHTML = orden.slice(0, tope).map(fila).join('');
      cuenta.textContent = !visibles.length ? 'No hay ningún sitio con ese nombre. Prueba solo con la calle.'
        : `${visibles.length} ${visibles.length === 1 ? 'sitio' : 'sitios'}${etiqueta ? ', del más cercano al más lejano ' + etiqueta : ''}`;
      mas.hidden = orden.length <= tope;
      const si = new Set(visibles), cercanos = new Set(origen ? visibles.slice(0, 12) : []);
      circulos.forEach(c => {
        const i = +c.dataset.i;
        c.classList.toggle('fuera', !si.has(i));
        c.classList.toggle('cerca', cercanos.has(i));
        c.classList.toggle('on', i === elegido);
      });
      if (origen && origen[1] >= LON0 && origen[1] <= LON1 && origen[0] >= LAT0 && origen[0] <= LAT1) { yo.removeAttribute('hidden'); yo.setAttribute('cx', X(origen[1])); yo.setAttribute('cy', Y(origen[0])); }
      else yo.setAttribute('hidden', '');
    };
    const marcarChip = b => chips.forEach(c => { const on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    q.addEventListener('input', () => { tope = 6; elegido = -1; pintar(); });
    chips.forEach(b => b.addEventListener('click', () => {
      const quitar = b.classList.contains('on');
      marcarChip(quitar ? null : b);
      origen = quitar ? null : [+b.dataset.lat, +b.dataset.lon];
      etiqueta = quitar ? '' : 'desde ' + b.dataset.barrio;
      tope = 6; elegido = -1; q.value = ''; pintar();
    }));
    cerca.addEventListener('click', () => {
      if (!navigator.geolocation) { cuenta.textContent = 'Este navegador no da la ubicación. Elige un barrio.'; return; }
      cuenta.textContent = 'Buscando dónde estás…';
      navigator.geolocation.getCurrentPosition(pos => {
        origen = [pos.coords.latitude, pos.coords.longitude];
        etiqueta = 'desde donde estás'; marcarChip(null); tope = 6; elegido = -1; q.value = ''; pintar();
      }, () => { cuenta.textContent = 'No hemos podido saber dónde estás. Elige un barrio o escribe tu calle.'; }, { timeout: 8000 });
    });
    mas.addEventListener('click', () => { tope += 12; pintar(); });
    lista.addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li || e.target.closest('a')) return;
      elegido = +li.dataset.i; pintar();
    });
    plano.addEventListener('click', e => {
      const c = e.target.closest('circle[data-i]'); if (!c) return;
      elegido = +c.dataset.i; tope = 6; pintar();
      lista.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'nearest' });
    });
    pintar();
  }
})();
