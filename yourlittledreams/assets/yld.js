(() => {
  'use strict';
  const T = window.GGT, Y = window.YL;
  if (!T || !Y) return;
  const { G, $, $$, euro, esc, ruta, ICO, add, waUrl } = T;
  const COLOR = 'el color del nombre';
  const gota = n => Y.muestras[n] || '#ccc';

  const nombreDe = el => {
    const r = el.closest('[data-rapida-in]'); if (r) return ($('#rapidaTitulo', r) || {}).textContent || '';
    const e = el.closest('#escEscena'); if (e && G.esc) return (G.esc.items[(parseInt($('.esc-num', e).textContent, 10) || 1) - 1] || {}).n || '';
    if (el.closest('#obEscena') && G.orbita && G.orbita.base) return G.orbita.base.n;
    const h = $('.ficha-txt h1'); return h ? h.textContent : '';
  };

  const caja = (titulo, nombre, alCambiar) => {
    const c = Y.campos[titulo];
    const d = document.createElement('div');
    d.className = 'yl-campo';
    const id = 'yl-' + Math.random().toString(36).slice(2, 8);
    d.innerHTML = `<input id="${id}" class="yl-inp" type="text" maxlength="140" autocomplete="off" aria-label="${esc(c.e)}" placeholder="${esc(Y.ph[nombre] || c.ph)}"><small>Se graba tal como lo escribas: revisa las tildes.</small>`;
    const i = $('input', d);
    i.addEventListener('input', () => alCambiar(i.value.trim() ? `${c.c}: ${i.value.trim()}` : ''));
    ['keydown', 'keyup'].forEach(t => i.addEventListener(t, e => { if (e.key !== 'Escape') e.stopPropagation(); }));
    return d;
  };

  const filtrarColor = (botones, nombre, madera, marcado, quitar) => {
    const lista = (Y.colores[nombre] || {})[madera];
    if (!lista) return;
    botones.forEach(b => {
      const vale = lista.includes(marcado(b));
      b.hidden = !vale;
      if (!vale) quitar(b);
    });
  };

  $$('[data-variantes-extra]').forEach(g => {
    const t = g.dataset.variantesExtra, nombre = nombreDe(g);
    const tit = g.parentNode.querySelector('.op-titulo');
    if (t === COLOR) {
      if (tit) tit.textContent = 'Color del nombre';
      const bs = $$('.gg-variante', g);
      bs.forEach(b => b.insertAdjacentHTML('afterbegin', `<i class="gg-variante-bola" style="background:${gota(b.dataset.nombre)}" aria-hidden="true"></i>`));
      const vars = $('[data-variantes]');
      const pintar = () => {
        const v = vars && $('[aria-pressed="true"]', vars);
        if (v) filtrarColor(bs, nombre, v.dataset.nombre, b => b.dataset.nombre, b => b.setAttribute('aria-pressed', 'false'));
      };
      if (vars) vars.addEventListener('click', pintar);
      pintar();
      return;
    }
    if (!Y.campos[t]) return;
    if (tit) tit.textContent = Y.campos[t].e;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gg-variante'; b.hidden = true; b.tabIndex = -1;
    b.dataset.nombre = ''; b.setAttribute('aria-pressed', 'false');
    g.appendChild(caja(t, nombre, v => { b.dataset.nombre = v; b.setAttribute('aria-pressed', v ? 'true' : 'false'); }));
    g.appendChild(b);
  });
  const slug = ($('[data-anadir]') || {}).dataset;
  const minimo = slug && Y.minimo[slug.slug];
  if (minimo) {
    const cant = $('[data-cant]');
    const poner = () => { if ((+cant.value || 0) < minimo) cant.value = minimo; };
    cant.min = minimo; cant.value = minimo;
    cant.addEventListener('change', poner);
    $$('[data-menos]').forEach(x => x.addEventListener('click', poner));
  }
  const aviso = $('[data-aviso-cesta]');
  const escribe = el => { if (/^Elige (el nombre|los |el texto|las? |una palabra|vuestros)/.test(el.textContent) && !/^Elige el color/.test(el.textContent)) el.textContent = el.textContent.replace(/^Elige/, 'Escribe'); };
  if (aviso) new MutationObserver(() => escribe(aviso)).observe(aviso, { childList: true, characterData: true, subtree: true });

  const mirar = () => {
    $$('[data-g]').forEach(g => {
      if (g.dataset.yl || g.dataset.g === 'v') return;
      const t = g.getAttribute('aria-label');
      const et = g.parentNode.querySelector('.op-et');
      if (t === COLOR) {
        g.dataset.yl = '1';
        if (et) et.textContent = 'Color del nombre';
        const bs = $$('button', g), cont = g.parentNode.parentNode;
        bs.forEach(b => b.insertAdjacentHTML('afterbegin', `<i style="background:${gota(b.dataset.x)}" aria-hidden="true"></i>`));
        const gv = cont.querySelector('[data-g="v"]');
        const pintar = () => {
          const v = gv && $('button.on', gv);
          if (v) filtrarColor(bs, nombreDe(g), v.textContent.trim(), b => b.dataset.x, b => {
            if (b.classList.contains('on')) { b.dataset.x0 = b.dataset.x; b.dataset.x = ''; b.click(); b.dataset.x = b.dataset.x0; b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); }
          });
        };
        if (gv) gv.addEventListener('click', () => setTimeout(pintar, 0));
        pintar();
        return;
      }
      if (!Y.campos[t]) return;
      g.dataset.yl = '1';
      if (et) et.textContent = Y.campos[t].e;
      const b = document.createElement('button');
      b.type = 'button'; b.hidden = true; b.tabIndex = -1; b.dataset.x = '';
      g.appendChild(caja(t, nombreDe(g), v => { b.dataset.x = v; b.click(); }));
      g.appendChild(b);
    });
    $$('[data-rf],[data-ef],[data-of]').forEach(escribe);
  };
  new MutationObserver(mirar).observe(document.body, { childList: true, subtree: true });
  mirar();

  const raiz = $('#yl-taller'), D = Y.taller;
  if (!raiz || !D) return;
  const MAX = 8;
  const MADERA = { madera: '#b98650', blanca: '#f6f4ef', clarita: '#e5cda2' };
  let dis = 0, mad = 'madera', enColor = true, activa = 0;
  let filas = D.ejemplo.map(([n, c]) => ({ n: '', ej: n, c }));

  const chips = (lista, on) => lista.map(([k, n]) => `<button type="button" class="chip${k === on ? ' on' : ''}" data-k="${k}" aria-pressed="${k === on}">${esc(n)}</button>`).join('');
  const marcar = (g, b) => $$('.chip', g).forEach(x => { const s = x === b; x.classList.toggle('on', s); x.setAttribute('aria-pressed', s); });
  const paso = (num, tit, cuerpo, val) => `<div class="paso"><h3><b>${num}</b><span class="paso-tit">${tit}</span><span class="paso-val" data-v="${num}">${val || ''}</span></h3>${cuerpo}</div>`;

  raiz.innerHTML = `<div class="pz-in">
    <div class="pz-escenario-col">
      <div class="yl-escena"><span class="yl-barra" aria-hidden="true"></span><ul class="yl-colgadas" data-colgadas></ul>
        <div class="envio-barra" data-barra><p></p><span><i></i></span></div></div>
      <p class="pz-ayuda">Vista previa sobre las fotos de sus bolas. La letra y el tono final son los del taller.</p>
    </div>
    <div class="pz-pasos">
      ${paso(1, 'Elige la bola', `<div class="yl-disenos" data-disenos>${D.disenos.map((d, k) => `<button type="button" data-k="${k}" aria-pressed="${!k}" class="${k ? '' : 'on'}"><img src="${esc(ruta(d.mini))}" alt="" loading="lazy"><span>${esc(d.n)}</span></button>`).join('')}</div>`)}
      ${paso(2, 'La madera y el nombre', `<div class="chips" data-maderas>${chips(D.maderas, mad)}</div><div class="chips" data-tipo style="margin-top:8px">${chips([['color', `Nombre en color · ${euro(D.precioColor)}`], ['madera', `Nombre en madera · ${euro(D.precioMadera)}`]], 'color')}</div>`)}
      ${paso(3, 'Sus nombres', `<ol class="yl-filas" data-filas></ol><button type="button" class="btn borde sm" data-otra>Añadir otra bola</button><div class="yl-gotas" data-gotas></div>`)}
      <div class="resumen"><ul class="res-lineas" data-lineas></ul><p class="res-total"><span>Total</span><strong data-total></strong></p><p class="res-nota" data-nota></p>
        <p class="aviso-cesta" data-yl-aviso aria-live="polite"></p>
        <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir a la cesta</button><a class="btn borde ancho" data-wa href="#" target="_blank" rel="noopener">${ICO.wa}Pedirlo por WhatsApp</a></div>
    </div></div>`;

  const colgadas = $('[data-colgadas]', raiz), lFilas = $('[data-filas]', raiz), gotas = $('[data-gotas]', raiz);
  const bolaDe = () => D.disenos[dis].bolas[mad];
  const listaColores = () => D.disenos[dis].colores[mad] || [];
  const conPack = () => enColor && D.pack.modelos.includes(D.disenos[dis].clave) && D.pack.maderas.includes(mad);
  const esPack = () => filas.length === 4 && conPack();
  const total = () => (esPack() ? D.pack.precio : filas.length * (enColor ? D.precioColor : D.precioMadera));

  const pintarFilas = () => {
    lFilas.innerHTML = filas.map((f, k) => `<li class="${k === activa ? 'activa' : ''}"><i style="background:${enColor ? gota(f.c) : MADERA[mad]}" aria-hidden="true"></i>
      <input class="yl-inp" data-i="${k}" maxlength="12" value="${esc(f.n)}" placeholder="${esc(f.ej)}" aria-label="Nombre de la bola ${k + 1}" autocomplete="off">
      ${filas.length > 1 ? `<button type="button" class="yl-quitar" data-quitar="${k}" aria-label="Quitar la bola ${k + 1}">${ICO.x}</button>` : ''}</li>`).join('');
    $('[data-otra]', raiz).hidden = filas.length >= MAX;
  };
  const pintarGotas = () => {
    gotas.hidden = !enColor;
    if (!enColor) return;
    const f = filas[activa];
    gotas.innerHTML = `<p>Color del nombre ${activa + 1}: <b>${esc(f.c)}</b></p><div class="swatches">${listaColores().map(c => `<button type="button" class="sw${c === f.c ? ' on' : ''}" data-c="${esc(c)}" style="--c:${gota(c)}" aria-label="${esc(c)}" title="${esc(c)}" aria-pressed="${c === f.c}"></button>`).join('')}</div>`;
  };
  const ajustarNombre = li => {
    const s = $('.yl-nombre', li), hueco = $('.yl-bola', li).clientWidth * bolaDe().r * 1.9;
    s.style.fontSize = '40px';
    const w = s.scrollWidth || 1;
    s.style.fontSize = Math.min(40 * hueco / w, hueco * 0.44) + 'px';
  };
  const pintarBolas = () => {
    const b = bolaDe();
    colgadas.style.setProperty('--n', filas.length);
    colgadas.dataset.n = filas.length;
    colgadas.innerHTML = filas.map((f, k) => {
      const color = enColor ? gota(f.c) : MADERA[mad];
      const clara = /#(fff|f6f4ef|f7f4ee|ffffff|f4d21f|e5cda2|e2c59b)/i.test(color);
      return `<li style="--k:${k}"><div class="yl-bola${f.n ? '' : ' ejemplo'}" style="aspect-ratio:${b.w}/${b.h}"><img src="${esc(ruta(b.src))}" alt="Bola ${esc(D.disenos[dis].n)} con el nombre ${esc(f.n || f.ej)}">
        <span class="yl-nombre${clara ? ' clara' : ''}" style="left:${b.cx * 100}%;top:${b.cy * 100}%;color:${color}">${esc(f.n || f.ej)}</span></div></li>`;
    }).join('');
    $$('li', colgadas).forEach(ajustarNombre);
  };
  const detalle = () => filas.map(f => `${f.n || '(sin nombre)'}${enColor ? ' en ' + f.c.toLowerCase() : ''}`).join(', ');
  const nMadera = () => D.maderas.find(x => x[0] === mad)[1];
  const pintarResumen = () => {
    const d = D.disenos[dis], unit = enColor ? D.precioColor : D.precioMadera, t = total();
    const l = esPack()
      ? `<li><span>Pack Familia, 4 bolas ${esc(d.n.toLowerCase())}</span><span>${euro(D.pack.precio)}</span></li><li><span>Sueltas serían</span><span><s>${euro(unit * 4)}</s></span></li>`
      : `<li><span>${filas.length} × Bola ${esc(d.n.toLowerCase())}, ${esc(nMadera().toLowerCase())}</span><span>${euro(t)}</span></li>`;
    $('[data-lineas]', raiz).innerHTML = l;
    $('[data-total]', raiz).textContent = euro(t);
    $('[data-nota]', raiz).textContent = esPack() ? 'Con estas 4 se aplica el Pack Familia.' : (conPack() && filas.length < 4 ? `Con 4 bolas de este modelo entra el Pack Familia: ${euro(D.pack.precio)}.` : (G.iva || ''));
    const bar = $('[data-barra]', raiz), falta = D.envio - t;
    $('p', bar).innerHTML = falta > 0 ? `Te faltan <b>${euro(falta)}</b> para el envío gratis en península` : '<b>Con esto, el envío en península te sale gratis</b>';
    $('i', bar).style.width = Math.min(100, t / D.envio * 100) + '%';
    $('[data-v="1"]', raiz).textContent = d.n;
    $('[data-v="3"]', raiz).textContent = filas.length === 1 ? '1 bola' : `${filas.length} bolas`;
    $('[data-wa]', raiz).href = waUrl(`Hola, quiero ${esPack() ? 'el Pack Familia' : filas.length + (filas.length === 1 ? ' bola' : ' bolas')} modelo ${d.n}, ${nMadera().toLowerCase()}, ${enColor ? 'nombre en color' : 'nombre en madera'}. Nombres: ${detalle()}.`);
  };
  const pintar = () => { pintarFilas(); pintarGotas(); pintarBolas(); pintarResumen(); };
  const ajustarColores = () => { const l = listaColores(); filas.forEach(f => { if (l.length && !l.includes(f.c)) f.c = l[0]; }); };

  $('[data-disenos]', raiz).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    dis = +b.dataset.k; $$('[data-disenos] button', raiz).forEach(x => { const s = x === b; x.classList.toggle('on', s); x.setAttribute('aria-pressed', s); });
    ajustarColores(); pintar();
  });
  $('[data-maderas]', raiz).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(b.parentNode, b); mad = b.dataset.k; ajustarColores(); pintar(); });
  $('[data-tipo]', raiz).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; marcar(b.parentNode, b); enColor = b.dataset.k === 'color'; pintar(); });
  lFilas.addEventListener('focusin', e => { const i = e.target.closest('input'); if (!i) return; activa = +i.dataset.i; $$('li', lFilas).forEach((li, k) => li.classList.toggle('activa', k === activa)); pintarGotas(); });
  lFilas.addEventListener('input', e => { const i = e.target.closest('input'); if (!i) return; filas[+i.dataset.i].n = i.value; $('[data-yl-aviso]', raiz).textContent = ''; pintarBolas(); pintarResumen(); });
  lFilas.addEventListener('click', e => { const q = e.target.closest('[data-quitar]'); if (!q) return; filas.splice(+q.dataset.quitar, 1); activa = Math.min(activa, filas.length - 1); pintar(); });
  gotas.addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; filas[activa].c = b.dataset.c; pintarGotas(); pintarBolas(); pintarResumen(); $$('li > i', lFilas)[activa].style.background = gota(b.dataset.c); });
  $('[data-otra]', raiz).addEventListener('click', () => {
    if (filas.length >= MAX) return;
    const l = listaColores();
    filas.push({ n: '', ej: D.masEjemplos[(filas.length) % D.masEjemplos.length], c: l[filas.length % (l.length || 1)] || 'Rojo' });
    activa = filas.length - 1; pintar();
  });
  $('[data-add]', raiz).addEventListener('click', () => {
    const vacia = filas.findIndex(f => !f.n.trim());
    if (vacia >= 0) { $('[data-yl-aviso]', raiz).textContent = `Escribe el nombre de la bola ${vacia + 1} antes de añadirlo.`; $(`[data-i="${vacia}"]`, lFilas).focus(); return; }
    const d = D.disenos[dis], origen = $('.yl-bola img', colgadas);
    if (esPack()) {
      add({ id: 'pack-familia::' + d.clave + '::' + mad + '::' + detalle(), nombre: `Pack Familia ${d.n}, ${nMadera().toLowerCase()}: ${detalle()}`, img: bolaDe().src, precio: T.txtPrecio(D.pack.precio), cant: 1 }, origen);
    } else {
      filas.forEach((f, k) => setTimeout(() => add({ id: 'bola::' + d.clave + '::' + mad + '::' + (enColor ? f.c : 'madera') + '::' + f.n, nombre: `Bola ${d.n}, ${nMadera().toLowerCase()} · ${f.n}${enColor ? ' en ' + f.c.toLowerCase() : ''}`, img: bolaDe().src, precio: T.txtPrecio(enColor ? D.precioColor : D.precioMadera), cant: 1 }, $$('.yl-bola img', colgadas)[k]), k * 220));
    }
  });
  pintar();
  let ancho = raiz.clientWidth;
  addEventListener('resize', () => { if (raiz.clientWidth !== ancho) { ancho = raiz.clientWidth; $$('li', colgadas).forEach(ajustarNombre); } });
  if (document.fonts) document.fonts.ready.then(() => $$('li', colgadas).forEach(ajustarNombre));
  addEventListener('load', () => $$('li', colgadas).forEach(ajustarNombre));
})();
