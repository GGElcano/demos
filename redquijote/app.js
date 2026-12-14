(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const quieto = document.documentElement.classList.contains('quieto');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const euros = n => n ? miles(n) + ' €' : 'Consultar';

  const DESTACADOS = ['Excel 2016', 'Manipulador de Alimentos', 'Primeros Auxilios', 'PRL para Operarios de Carretillas Elevadoras', 'Inglés para Hostelería', 'Estrategias de Marketing Digital'];
  let familias = [], cursos = [], fichas = {};
  const estado = { q: '', tipo: '', fam: '', todos: false, ver: 8 };
  const carro = new Set();
  let cupon = false;

  /* Catálogo */
  const listo = Promise.all([
    fetch('assets/catalogo.json').then(r => r.json()),
    fetch('assets/fichas.json').then(r => r.json())
  ]).then(([cat, fic]) => {
    familias = cat.f.map(f => f[0]);
    cursos = cat.c.map((c, i) => ({ i, n: c[0], f: c[1], b: c[2], p: c[3], k: norm(c[0]) }));
    fichas = fic;
    $('#fam').innerHTML = '<option value="">Todas las áreas</option>' +
      familias.map((f, i) => `<option value="${i}">${esc(f)}</option>`).join('');
    pintar();
  }).catch(() => { $('#lista').innerHTML = '<li class="vacio">No se ha podido cargar el catálogo. Recarga la página</li>'; });

  const destacado = n => cursos.find(c => c.n === n && fichas[c.i]);

  function buscar(q, tipo, fam) {
    const palabras = norm(q).split(/\s+/).filter(Boolean);
    const frase = palabras.join(' ');
    const res = cursos.filter(c =>
      (tipo === '' || c.b === +tipo) && (fam === '' || c.f === +fam) && palabras.every(p => c.k.includes(p)));
    const nota = c => (fichas[c.i] ? 0 : 10) + (!frase ? 0 : c.k.startsWith(frase) ? 0 : (' ' + c.k).includes(' ' + frase) ? 1 : 2) + (c.b ? 0 : .5);
    return res.sort((a, b) => nota(a) - nota(b) || a.n.localeCompare(b.n, 'es'));
  }

  const tarjeta = c => {
    const f = fichas[c.i];
    return `<li class="tarjeta"><button type="button" data-abrir="${c.i}">` +
      `<span class="foto"><img src="assets/${f.img}" alt="" loading="lazy" width="640" height="320"></span>` +
      `<span class="nombre">${esc(c.n)}</span><span class="meta"><span>${f.h} h</span><b>${euros(c.p)}</b></span></button></li>`;
  };
  const fila = c => `<li class="fila"><button type="button" data-abrir="${c.i}"><span class="nombre">${esc(c.n)}</span>` +
    `<span>${c.b ? 'Bonificable' : ''}</span><b>${euros(c.p)}</b></button></li>`;

  function pintar() {
    const lista = $('#lista'), mas = $('#mas');
    const portada = !estado.todos && !estado.q && estado.tipo === '' && estado.fam === '';
    lista.className = portada ? 'rejilla' : 'filas';
    if (portada) {
      lista.innerHTML = DESTACADOS.map(destacado).filter(Boolean).map(tarjeta).join('');
      mas.textContent = 'Ver todos los cursos';
      mas.hidden = false;
      return;
    }
    const res = buscar(estado.q, estado.tipo, estado.fam);
    lista.innerHTML = res.length ? res.slice(0, estado.ver).map(fila).join('') : '<li class="vacio">No hay cursos con esas palabras</li>';
    mas.textContent = 'Ver más cursos';
    mas.hidden = res.length <= estado.ver;
  }

  function filtrar(cambios) {
    Object.assign(estado, { ver: 8 }, cambios);
    $$('.tipos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === estado.tipo));
    $('#q').value = estado.q;
    $('#fam').value = estado.fam;
    pintar();
  }

  $('#fam').addEventListener('change', e => filtrar({ fam: e.target.value }));
  $$('.tipos button').forEach(b => b.addEventListener('click', () => filtrar({ tipo: b.dataset.t, todos: false })));
  let espera;
  $('#q').addEventListener('input', e => {
    clearTimeout(espera);
    espera = setTimeout(() => filtrar({ q: e.target.value, todos: false }), 120);
  });
  $('#mas').addEventListener('click', () => {
    if ($('#lista').className === 'rejilla') filtrar({ todos: true });
    else { estado.ver += 8; pintar(); }
  });

  /* Buscador de portada */
  const qp = $('#q-portada'), sug = $('#sugerencias');
  function sugerir() {
    const q = qp.value.trim();
    if (q.length < 2 || !cursos.length) { sug.hidden = true; return; }
    const res = buscar(q, '', '');
    sug.innerHTML = res.length
      ? res.slice(0, 5).map(c => `<button type="button" data-abrir="${c.i}"><span>${esc(c.n)}</span><small>${euros(c.p)}</small></button>`).join('') +
        (res.length > 5 ? '<button type="button" class="todos" data-todos>Ver todos los resultados</button>' : '')
      : '<p>No hay cursos con esas palabras</p>';
    sug.hidden = false;
  }
  const verResultados = () => {
    sug.hidden = true;
    listo.then(() => { filtrar({ q: qp.value.trim(), tipo: '', fam: '', todos: true }); $('#cursos').scrollIntoView(); });
  };
  qp.addEventListener('input', sugerir);
  qp.addEventListener('focus', sugerir);
  $('#buscador-portada').addEventListener('submit', e => { e.preventDefault(); qp.blur(); verResultados(); });
  sug.addEventListener('click', e => { if (e.target.closest('[data-todos]')) verResultados(); });
  document.addEventListener('click', e => { if (!e.target.closest('#buscador-portada')) sug.hidden = true; });

  /* Paneles */
  const velo = $('#velo');
  let abierto = null, volver = null, enFicha = null;
  $$('.panel').forEach(p => { p.inert = true; });
  function abrirPanel(p) {
    if (abierto) { abierto.classList.remove('abierto'); abierto.inert = true; } else volver = document.activeElement;
    abierto = p;
    p.inert = false;
    p.classList.add('abierto');
    velo.classList.add('abierto');
    document.body.classList.add('fijo');
    $('.cerrar', p).focus({ preventScroll: true });
  }
  function cerrar() {
    if (!abierto) return;
    abierto.classList.remove('abierto');
    abierto.inert = true;
    abierto = null;
    velo.classList.remove('abierto');
    document.body.classList.remove('fijo');
    if (volver && volver.isConnected) volver.focus({ preventScroll: true });
  }
  velo.addEventListener('click', cerrar);
  $$('[data-cerrar]').forEach(b => b.addEventListener('click', cerrar));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { cerrar(); sug.hidden = true; cerrarMenu(); }
    if (e.key === 'Tab' && abierto) {
      const f = $$('button:not(:disabled),a[href],input,summary', abierto).filter(x => x.offsetParent);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  const bloque = (titulo, cuerpo) => `<details><summary>${titulo}</summary>${cuerpo}</details>`;
  function abrirFicha(i) {
    const c = cursos[i], f = fichas[i];
    if (!c) return;
    enFicha = c;
    const datos = [f && f.h ? f.h + ' horas' : '', '100% online', c.b ? 'Bonificable' : ''].filter(Boolean).join(' · ');
    let h = f ? `<img class="f-foto" src="assets/${f.img}" alt="" width="640" height="320">` : '';
    h += `<div class="f-cuerpo${f ? '' : ' sin-foto'}"><h2 id="f-titulo">${esc(c.n)}</h2><p class="f-datos">${datos}</p>` +
      (c.b ? '<p class="f-coste">Sin coste para trabajadores a través de la Formación Programada</p>' : '');
    if (f && f.o.length) h += bloque('Objetivos', '<ul>' + f.o.map(o => `<li>${esc(o)}</li>`).join('') + '</ul>');
    if (f && f.u.length) h += bloque('Temario', '<div>' + f.u.map(([t, l]) => l.length
      ? bloque(esc(t), '<ul>' + l.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>')
      : `<p class="modulo">${esc(t)}</p>`).join('') + '</div>');
    h += bloque('Cómo se estudia', '<div>' + (c.b
      ? 'En el campus virtual, a tu ritmo, con ejercicios de autoevaluación y un formador especializado'
      : 'En el campus virtual, con manual en PDF, videoclases, vídeos prácticos y evaluaciones') + '</div>');
    h += (f ? '' : '<p class="f-nota">En esta muestra, el temario está en los cursos con foto</p>') +
      `<button type="button" class="f-preguntar" data-preguntar="${c.i}">Preguntar por este curso</button></div>`;
    const cuerpo = $('#ficha-cuerpo');
    cuerpo.innerHTML = h;
    $('#f-precio').textContent = euros(c.p);
    botonFicha();
    abrirPanel($('#panel-ficha'));
    cuerpo.scrollTop = 0;
  }
  function botonFicha() {
    const b = $('#f-anadir');
    b.hidden = !enFicha.p;
    b.textContent = carro.has(enFicha.i) ? 'Ver el carrito' : 'Añadir al carrito';
  }
  $('#f-anadir').addEventListener('click', () => {
    if (!carro.has(enFicha.i)) { carro.add(enFicha.i); pintarCarro(); botonFicha(); }
    else abrirPanel($('#panel-carro'));
  });

  /* Carrito */
  function pintarCarro() {
    const it = [...carro].map(i => cursos[i]);
    const sub = it.reduce((s, c) => s + c.p, 0);
    const desc = cupon ? it.reduce((s, c) => s + (c.b ? c.p : 0), 0) : 0;
    const importe = n => miles(n) + ' €';
    $('#c-lista').innerHTML = it.map(c =>
      `<li><span>${esc(c.n)}</span><span>${importe(c.p)}</span><button type="button" data-quitar="${c.i}">Quitar</button></li>`).join('');
    $('#c-vacio').hidden = it.length > 0;
    $('#c-desc-fila').hidden = !desc;
    $('#c-desc').textContent = '-' + importe(desc);
    $('#c-total').textContent = importe(sub - desc);
    $('#abrir-carro').hidden = !it.length;
    $('#carro-n').textContent = it.length;
    $('#c-fin').disabled = !it.length;
    $('#c-res').hidden = true;
  }
  $('#abrir-carro').addEventListener('click', () => { pintarCarro(); abrirPanel($('#panel-carro')); });
  $('#c-lista').addEventListener('click', e => {
    const b = e.target.closest('[data-quitar]');
    if (!b) return;
    carro.delete(+b.dataset.quitar);
    pintarCarro();
    $('#panel-carro .cerrar').focus({ preventScroll: true });
  });
  $('#cupon').addEventListener('submit', e => {
    e.preventDefault();
    const r = $('#cupon-res');
    cupon = norm($('#cupon-in').value.trim()) === 'f-bonificada';
    r.classList.toggle('mal', !cupon);
    r.textContent = cupon ? 'Descontados los cursos bonificables' : 'Cupón no válido. Prueba con f-bonificada';
    pintarCarro();
  });
  $('#c-fin').addEventListener('click', () => { $('#c-res').hidden = false; });

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-abrir]');
    if (a) { sug.hidden = true; abrirFicha(+a.dataset.abrir); return; }
    const p = e.target.closest('[data-preguntar]');
    if (p) {
      $('#mensaje').value = 'Quiero información sobre el curso ' + cursos[+p.dataset.preguntar].n;
      cerrar();
      $('#contacto').scrollIntoView();
    }
  });
  $$('a[data-mensaje]').forEach(a => a.addEventListener('click', () => { $('#mensaje').value = a.dataset.mensaje; }));

  /* Montaje de portada */
  const planos = $$('.plano');
  const datos = { 'Manipulador de Alimentos': '50 h · 77 €', 'PRL para Operarios de Carretillas Elevadoras': '100 h · 155 €', 'Primeros Auxilios': '75 h · 115 €', 'Inglés para Hostelería': '75 h · 115 €' };
  let turno = 0, parado = false;
  if (!quieto) {
    const m = $('#montaje');
    ['pointerenter', 'focusin'].forEach(t => m.addEventListener(t, () => { parado = true; }));
    ['pointerleave', 'focusout'].forEach(t => m.addEventListener(t, () => { parado = false; }));
    setInterval(() => {
      if (parado || abierto || document.hidden) return;
      planos[turno].classList.remove('activo');
      turno = (turno + 1) % planos.length;
      planos[turno].classList.add('activo');
      const n = planos[turno].dataset.nombre;
      $('#pieza-nombre').textContent = n;
      $('#pieza-datos').textContent = datos[n];
    }, 5000);
  }
  $('#pieza').addEventListener('click', () => listo.then(() => {
    const c = destacado(planos[turno].dataset.nombre);
    if (c) abrirFicha(c.i);
  }));

  /* Reparto de horas */
  $('#personas').addEventListener('input', e => {
    const n = +e.target.value;
    $('#personas-n').textContent = n;
    $('#horas-n').textContent = miles(Math.floor(10000 / n));
  });

  /* Formulario, menú y avisos */
  $('#formulario').addEventListener('submit', e => { e.preventDefault(); $('#form-res').hidden = false; });
  const menu = $('#menu'), hamb = $('#abrir-menu');
  function cerrarMenu() { menu.classList.remove('abierto'); hamb.setAttribute('aria-expanded', 'false'); }
  hamb.addEventListener('click', () => hamb.setAttribute('aria-expanded', String(menu.classList.toggle('abierto'))));
  menu.addEventListener('click', cerrarMenu);
  let reloj;
  $$('[data-aviso]').forEach(b => b.addEventListener('click', () => {
    const a = $('#aviso');
    a.textContent = b.dataset.aviso;
    a.classList.add('visto');
    clearTimeout(reloj);
    reloj = setTimeout(() => a.classList.remove('visto'), 3500);
  }));
  const bq = $('#quieto');
  if (quieto) bq.textContent = 'Activar animaciones';
  bq.addEventListener('click', () => {
    try { localStorage.setItem('rq-quieto', quieto ? '0' : '1'); } catch (e) {}
    location.reload();
  });
})();
