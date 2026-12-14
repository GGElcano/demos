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

  // ---------- monta tu pedido: cajas de 24 sin tope + pack pequeño para probar ----------
  const caja = $('.tp-caja');
  if (caja) {
    const S = TP.sabores, CAJA = 48;
    const dto = n => (n >= 3 ? 0.075 : n === 2 ? 0.04 : 0);
    const precioCajas = n => Math.round(CAJA * n * (1 - dto(n)) * 100) / 100;
    const est = S.map(() => ({ cajas: 0, pack: 0 }));
    const resumen = $('[data-tp-resumen]', caja), boton = $('[data-tp-add]', caja);
    const pintar = () => {
      let n = 0, total = 0, sinDto = 0, filas = '';
      S.forEach((s, i) => {
        const e = est[i], li = $(`.tp-sabor[data-i="${i}"]`, caja);
        $('[data-tp-cajas]', li).textContent = e.cajas;
        $('[data-menos]', li).disabled = !e.cajas;
        $$('[data-pack]', li).forEach(b => { const on = +b.dataset.pack === e.pack; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        const d = dto(e.cajas);
        $('[data-tp-precio]', li).textContent = e.cajas ? `${eur(precioCajas(e.cajas))} · la lata a ${eur(CAJA * (1 - d) / 24)}${d ? ` (${String(d * 100).replace('.', ',')}% menos)` : ''}` : '48 € la caja de 24';
        li.classList.toggle('lleno', !!(e.cajas || e.pack));
        if (e.cajas) {
          const p = precioCajas(e.cajas); n += e.cajas * 24; total += p; sinDto += CAJA * e.cajas;
          filas += `<li><span>${esc(s.corto)} · ${e.cajas} ${e.cajas === 1 ? 'caja' : 'cajas'} (${e.cajas * 24} latas)</span><b>${eur(p)}</b></li>`;
        }
        if (e.pack) {
          const p = e.pack * 2; n += e.pack; total += p; sinDto += p;
          filas += `<li><span>${esc(s.corto)} · pack de ${e.pack} latas</span><b>${eur(p)}</b></li>`;
        }
      });
      resumen.innerHTML = filas || '<li class="tp-vacio">Aún no has elegido nada. Suma cajas con el + de cada sabor.</li>';
      $('[data-tp-n]', caja).textContent = n;
      $('[data-tp-lata]', caja).textContent = n ? eur(total / n) : eur(0);
      $('[data-tp-ahorro]', caja).textContent = eur(sinDto - total);
      $('[data-tp-total]', caja).textContent = eur(total);
      const i = est.findIndex(e => e.cajas === 1 || e.cajas === 2);
      let pista = '';
      if (i >= 0) {
        const c = est[i].cajas, sig = c + 1;
        pista = `Con ${c === 1 ? 'una segunda' : 'una tercera'} caja de ${S[i].corto.toLowerCase()} la lata baja a ${eur(CAJA * (1 - dto(sig)) / 24)} y te ahorras ${eur(CAJA * sig - precioCajas(sig))}.`;
      }
      $('[data-tp-pista]', caja).textContent = pista;
      boton.disabled = !n;
    };
    $$('.tp-sabor', caja).forEach(li => {
      const e = est[+li.dataset.i];
      $('[data-mas]', li).addEventListener('click', () => { e.cajas++; pintar(); });
      $('[data-menos]', li).addEventListener('click', () => { e.cajas = Math.max(0, e.cajas - 1); pintar(); });
      $$('[data-pack]', li).forEach(b => b.addEventListener('click', () => { const v = +b.dataset.pack; e.pack = e.pack === v ? 0 : v; pintar(); }));
    });
    boton.addEventListener('click', () => {
      S.forEach((s, i) => {
        const e = est[i];
        if (e.cajas) add({ id: `${s.slug}::cajas${e.cajas}`, nombre: `${s.nombre} · ${e.cajas} ${e.cajas === 1 ? 'caja' : 'cajas'} de 24`, img: s.img, precio: txtPrecio(precioCajas(e.cajas)), cant: 1 }, resumen);
        if (e.pack) add({ id: `${s.slug}::pack${e.pack}`, nombre: `${s.nombre} · ${e.pack} latas`, img: s.img, precio: txtPrecio(e.pack * 2), cant: 1 }, resumen);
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

    // mapa de verdad (OpenStreetMap) con un punto por sitio
    let mapa = null, puntos = [], yo = null;
    if (window.L) {
      mapa = L.map(plano, { preferCanvas: true, scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      mapa.attributionControl.setPrefix(false);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(mapa);
      puntos = P.map((p, i) => L.circleMarker([p[2], p[3]], { radius: 7, weight: 2, color: '#0f3d1e', fillColor: '#c8f26a', fillOpacity: 1 })
        .bindTooltip(esc(p[0] || p[1]), { direction: 'top', offset: [0, -6] })
        .on('click', () => { elegido = i; tope = 6; pintar(); lista.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'nearest' }); })
        .addTo(mapa));
      mapa.fitBounds(L.latLngBounds(P.map(p => [p[2], p[3]])), { padding: [20, 20] });
      plano.addEventListener('click', () => mapa.scrollWheelZoom.enable(), { once: true });
    } else {
      plano.innerHTML = '<p class="tp-sinmapa">El mapa no ha cargado. Usa el buscador o los barrios.</p>';
    }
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
      if (mapa) {
        const si = new Set(visibles), cercanos = new Set(origen ? visibles.slice(0, 12) : []);
        puntos.forEach((m, i) => {
          const on = i === elegido, cerca = cercanos.has(i), dentro = si.has(i);
          m.setStyle({ radius: on ? 12 : cerca ? 9 : 7, fillColor: on ? '#ff7ac0' : cerca ? '#ffffff' : '#c8f26a', fillOpacity: dentro ? 1 : 0.15, opacity: dentro ? 1 : 0.2 });
          if (on || cerca) m.bringToFront();
        });
        if (origen) {
          if (!yo) yo = L.circleMarker(origen, { radius: 10, weight: 4, color: '#fff', fillColor: '#ff7ac0', fillOpacity: 1 }).addTo(mapa);
          yo.setLatLng(origen).bringToFront();
        } else if (yo) { yo.remove(); yo = null; }
      }
    };
    const marcarChip = b => chips.forEach(c => { const on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    q.addEventListener('input', () => { tope = 6; elegido = -1; pintar(); });
    chips.forEach(b => b.addEventListener('click', () => {
      const quitar = b.classList.contains('on');
      marcarChip(quitar ? null : b);
      origen = quitar ? null : [+b.dataset.lat, +b.dataset.lon];
      etiqueta = quitar ? '' : 'desde ' + b.dataset.barrio;
      tope = 6; elegido = -1; q.value = ''; pintar();
      if (mapa) { if (origen) mapa.flyTo(origen, 15, { animate: !quieto() }); else mapa.fitBounds(L.latLngBounds(P.map(p => [p[2], p[3]])), { padding: [20, 20] }); }
    }));
    cerca.addEventListener('click', () => {
      if (!navigator.geolocation) { cuenta.textContent = 'Este navegador no da la ubicación. Elige un barrio.'; return; }
      cuenta.textContent = 'Buscando dónde estás…';
      navigator.geolocation.getCurrentPosition(pos => {
        origen = [pos.coords.latitude, pos.coords.longitude];
        etiqueta = 'desde donde estás'; marcarChip(null); tope = 6; elegido = -1; q.value = ''; pintar();
        if (mapa) mapa.flyTo(origen, 15, { animate: !quieto() });
      }, () => { cuenta.textContent = 'No hemos podido saber dónde estás. Elige un barrio o escribe tu calle.'; }, { timeout: 8000 });
    });
    mas.addEventListener('click', () => { tope += 12; pintar(); });
    lista.addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li || e.target.closest('a')) return;
      elegido = +li.dataset.i; pintar();
      if (mapa) mapa.flyTo([P[elegido][2], P[elegido][3]], 16, { animate: !quieto() });
    });
    pintar();
  }
})();
