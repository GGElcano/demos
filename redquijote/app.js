(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const quieto = raiz.classList.contains('quieto');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const euros = n => n ? miles(n) + ' €' : 'Consultar';

  let familias = [], cursos = [], fichas = {};
  const estado = { q: '', tipo: '', fam: '', ver: 12 };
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
    pintarFamilias();
    pintar();
    pintarRio();
  }).catch(() => { $('#recuento').textContent = 'No se ha podido cargar el catálogo. Recarga la página.'; });

  function buscar(q, tipo, fam) {
    const palabras = norm(q).split(/\s+/).filter(Boolean);
    const frase = palabras.join(' ');
    const res = cursos.filter(c =>
      (tipo === '' || c.b === +tipo) && (fam === '' || c.f === +fam) && palabras.every(p => c.k.includes(p)));
    const nota = c => (fichas[c.i] ? 0 : 10) + (!frase ? 0 : c.k.startsWith(frase) ? 0 : (' ' + c.k).includes(' ' + frase) ? 1 : 2) + (c.b ? 0 : .5);
    return res.sort((a, b) => nota(a) - nota(b) || a.n.localeCompare(b.n, 'es'));
  }

  function tarjeta(c) {
    const f = fichas[c.i];
    const li = document.createElement('li');
    li.className = 'curso';
    li.innerHTML =
      `<button type="button" class="curso-abrir" data-abrir="${c.i}">` +
      (f ? `<span class="foto"><img src="assets/${f.img}" alt="" loading="lazy" width="640" height="360"></span>`
         : `<span class="tapa tapa-${c.f % 5}">${esc(familias[c.f])}</span>`) +
      `<span class="curso-txt">${f ? `<span class="curso-fam">${esc(familias[c.f])}</span>` : ''}<span class="nombre">${esc(c.n)}</span>` +
      (c.b ? '<span class="sello-b">Bonificable</span>' : '') + `</span></button>` +
      `<div class="curso-pie"><span class="curso-precio">${euros(c.p)}${f && f.h ? `<small>${f.h} h</small>` : ''}</span>` +
      botonAnadir(c) + `</div>`;
    return li;
  }
  const botonAnadir = c => c.p
    ? `<button type="button" class="anadir${carro.has(c.i) ? ' dentro' : ''}" data-anadir="${c.i}">${carro.has(c.i) ? 'En el carrito' : 'Añadir'}</button>`
    : '';

  function pintar() {
    const res = buscar(estado.q, estado.tipo, estado.fam);
    const lista = $('#lista');
    lista.textContent = '';
    res.slice(0, estado.ver).forEach(c => lista.append(tarjeta(c)));
    if (!res.length) lista.innerHTML = '<li class="vacio">No hay ningún curso con esas palabras. Prueba con otra o quita los filtros.</li>';
    $('#recuento').textContent = `${miles(res.length)} ${res.length === 1 ? 'curso' : 'cursos'} ` +
      (estado.fam !== '' ? `en ${familias[estado.fam]}` : estado.q || estado.tipo !== '' ? 'encontrados' : 'en este buscador');
    $('#mas').hidden = res.length <= estado.ver;
  }

  function pintarFamilias() {
    const cuenta = familias.map(() => 0);
    let total = 0;
    cursos.forEach(c => { if (estado.tipo === '' || c.b === +estado.tipo) { cuenta[c.f]++; total++; } });
    if (estado.fam !== '' && !cuenta[estado.fam]) estado.fam = '';
    const filas = [['', 'Todas las familias', total], ...familias.map((f, i) => [i, f, cuenta[i]]).filter(f => f[2])];
    $('#familias').innerHTML = filas.map(([v, n, k]) =>
      `<button type="button" data-fam-i="${v}" aria-pressed="${String(v) === String(estado.fam)}"><span>${esc(n)}</span><small>${miles(k)}</small></button>`).join('');
    $('#fam-movil').innerHTML = filas.map(([v, n, k]) =>
      `<option value="${v}"${String(v) === String(estado.fam) ? ' selected' : ''}>${esc(n)} (${miles(k)})</option>`).join('');
  }

  function filtrar(cambios) {
    Object.assign(estado, cambios, { ver: 12 });
    $$('.tipos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === estado.tipo));
    $('#q').value = estado.q;
    pintarFamilias();
    pintar();
  }
  const irACursos = () => $('#cursos').scrollIntoView();

  $('#familias').addEventListener('click', e => {
    const b = e.target.closest('[data-fam-i]');
    if (!b) return;
    filtrar({ fam: b.dataset.famI });
    if ($('#cursos').getBoundingClientRect().top < -200) irACursos();
  });
  $('#fam-movil').addEventListener('change', e => filtrar({ fam: e.target.value }));
  $$('.tipos button').forEach(b => b.addEventListener('click', () => filtrar({ tipo: b.dataset.t })));
  let espera;
  $('#q').addEventListener('input', e => {
    clearTimeout(espera);
    espera = setTimeout(() => filtrar({ q: e.target.value }), 120);
  });
  $('#mas').addEventListener('click', () => { estado.ver += 12; pintar(); });
  $$('.tesela').forEach(t => t.addEventListener('click', e => {
    e.preventDefault();
    listo.then(() => { filtrar({ fam: String(familias.indexOf(t.dataset.fam)), tipo: '', q: '' }); irACursos(); });
  }));
  $$('a[data-tipo]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    listo.then(() => { filtrar({ tipo: a.dataset.tipo, q: '', fam: '' }); irACursos(); });
  }));

  /* Buscador de portada */
  const qp = $('#q-portada'), sug = $('#sugerencias');
  function sugerir() {
    const q = qp.value.trim();
    if (q.length < 2 || !cursos.length) { sug.hidden = true; return; }
    const res = buscar(q, '', '');
    sug.innerHTML = res.length
      ? res.slice(0, 6).map(c => `<button type="button" data-abrir="${c.i}"><span>${esc(c.n)}</span><small>${euros(c.p)}</small></button>`).join('') +
        (res.length > 6 ? `<button type="button" class="todos" data-todos>Ver los ${miles(res.length)} cursos</button>` : '')
      : '<p>No hay ningún curso con esas palabras.</p>';
    sug.hidden = false;
  }
  const verResultados = () => {
    sug.hidden = true;
    listo.then(() => { filtrar({ q: qp.value.trim(), tipo: '', fam: '' }); irACursos(); });
  };
  qp.addEventListener('input', sugerir);
  qp.addEventListener('focus', sugerir);
  $('#buscador-portada').addEventListener('submit', e => { e.preventDefault(); qp.blur(); verResultados(); });
  sug.addEventListener('click', e => { if (e.target.closest('[data-todos]')) verResultados(); });
  document.addEventListener('click', e => { if (!e.target.closest('#buscador-portada')) sug.hidden = true; });
  $$('.atajos button').forEach(b => b.addEventListener('click', () => { qp.value = b.dataset.q; verResultados(); }));

  /* Río de títulos */
  function pintarRio() {
    const paso = Math.floor(cursos.length / 36);
    const cortos = cursos.filter(c => c.n.length < 46);
    [['#rio-1', 7], ['#rio-2', 61]].forEach(([id, ini]) => {
      let h = '';
      for (let i = 0; i < 18; i++) h += `<span>${esc(cortos[(ini + i * paso * 2) % cortos.length].n)}</span>`;
      $(id).innerHTML = h + h;
    });
  }

  /* Paneles */
  const velo = $('#velo');
  let abierto = null, volver = null, enFicha = null;
  function abrirPanel(p) {
    if (abierto) abierto.hidden = true; else volver = document.activeElement;
    abierto = p;
    p.hidden = false;
    velo.hidden = false;
    document.body.classList.add('fijo');
    $('.cerrar', p).focus();
  }
  function cerrar() {
    if (!abierto) return;
    abierto.hidden = true;
    abierto = null;
    velo.hidden = true;
    document.body.classList.remove('fijo');
    if (volver && volver.isConnected) volver.focus({ preventScroll: true });
  }
  velo.addEventListener('click', cerrar);
  $$('[data-cerrar]').forEach(b => b.addEventListener('click', cerrar));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { cerrar(); sug.hidden = true; cerrarMenu(); }
    if (e.key === 'Tab' && abierto) {
      const f = $$('button,a[href],input,summary', abierto).filter(x => x.offsetParent);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  function abrirFicha(i) {
    const c = cursos[i], f = fichas[i];
    if (!c) return;
    enFicha = c;
    let h = f ? `<figure class="f-foto"><img src="assets/${f.img}" alt="" width="640" height="320"></figure>` : '';
    h += `<div class="f-cuerpo${f ? '' : ' sin-foto'}">` +
      (c.b ? '<span class="sello-b">Bonificable</span>' : '') +
      `<h2 id="f-titulo">${esc(c.n)}</h2><div class="f-datos">` +
      (f && f.h ? `<span>${f.h} horas</span>` : '') + `<span>100% online</span><span>${esc(familias[c.f])}</span></div>` +
      (c.b ? '<p>Sin coste para trabajadores a través de la Formación Programada.</p>' : '');
    if (f) {
      if (f.o.length) h += '<h3>Objetivos</h3><ul class="f-obj">' + f.o.map(o => `<li>${esc(o)}</li>`).join('') + '</ul>';
      if (f.u.length) h += '<h3>Temario</h3>' + f.u.map(([t, l]) => l.length
        ? `<details><summary>${esc(t)}</summary><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`
        : `<p class="modulo">${esc(t)}</p>`).join('');
    }
    h += '<h3>Cómo se estudia</h3><p class="nota">' + (c.b
        ? 'En el campus virtual, a tu ritmo, con contenidos ordenados, ejercicios de autoevaluación y un formador especializado que te asesora.'
        : 'En el campus virtual, con manual en PDF, contenido interactivo, videoclases, vídeos prácticos, evaluaciones y biblioteca.') + '</p>' +
      (f ? '' : '<p class="nota">Muestra: la ficha completa con objetivos y temario está en los cursos que llevan foto.</p>') +
      `<button type="button" class="btn btn-linea-oscura f-preguntar" data-preguntar="${c.i}">Preguntar por este curso</button></div>`;
    const cuerpo = $('#ficha-cuerpo');
    cuerpo.innerHTML = h;
    $('#f-precio').innerHTML = euros(c.p) + (c.b && c.p ? '<small>0 € con el cupón de bonificación</small>' : '');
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
    if (carro.has(enFicha.i)) { abrirPanel($('#panel-carro')); return; }
    anadir(enFicha.i);
    botonFicha();
  });

  /* Carrito */
  function anadir(i) {
    carro.add(i);
    pintarCarro();
    const b = $('#abrir-carro');
    b.classList.remove('salta');
    void b.offsetWidth;
    b.classList.add('salta');
    $$(`[data-anadir="${i}"]`).forEach(x => { x.classList.add('dentro'); x.textContent = 'En el carrito'; });
  }
  function pintarCarro() {
    const it = [...carro].map(i => cursos[i]);
    const sub = it.reduce((s, c) => s + c.p, 0);
    const desc = cupon ? it.reduce((s, c) => s + (c.b ? c.p : 0), 0) : 0;
    const importe = n => miles(n) + ' €';
    $('#c-lista').innerHTML = it.map(c =>
      `<li><span><b>${esc(c.n)}</b><small>${c.b ? 'Bonificable' : 'Curso propio'}</small></span><span>${importe(c.p)}</span><button type="button" data-quitar="${c.i}" aria-label="Quitar">×</button></li>`).join('');
    $('#c-vacio').hidden = it.length > 0;
    $('#c-sub').textContent = importe(sub);
    $('#c-desc-fila').hidden = !desc;
    $('#c-desc').textContent = '-' + importe(desc);
    $('#c-total').textContent = importe(sub - desc);
    $('#carro-n').hidden = !it.length;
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
    pintar();
  });
  $('#cupon').addEventListener('submit', e => {
    e.preventDefault();
    const v = norm($('#cupon-in').value.trim()), r = $('#cupon-res');
    cupon = v === 'f-bonificada';
    r.classList.toggle('mal', !cupon);
    r.textContent = cupon ? 'Cupón aplicado a los cursos bonificables. RedQuijote se encarga de la tramitación.' : 'Ese cupón no es válido. Prueba con f-bonificada.';
    pintarCarro();
  });
  $('#c-fin').addEventListener('click', () => { $('#c-res').hidden = false; });

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-abrir]');
    if (a) { sug.hidden = true; abrirFicha(+a.dataset.abrir); return; }
    const m = e.target.closest('[data-anadir]');
    if (m) {
      const i = +m.dataset.anadir;
      if (carro.has(i)) { pintarCarro(); abrirPanel($('#panel-carro')); } else anadir(i);
      return;
    }
    const p = e.target.closest('[data-preguntar]');
    if (p) {
      $('#asunto').value = 'Información sobre el curso ' + cursos[+p.dataset.preguntar].n;
      cerrar();
      $('#contacto').scrollIntoView();
    }
  });
  $$('a[data-asunto]').forEach(a => a.addEventListener('click', () => { $('#asunto').value = a.dataset.asunto; }));

  /* Montaje de portada */
  const planos = $$('.plano'), puntos = $$('.puntos i');
  let turno = 0;
  const cursoDe = nombre => cursos.find(c => c.n === nombre && fichas[c.i]);
  const datos = { 'Manipulador de Alimentos': '50 horas · 77 €', 'PRL para Operarios de Carretillas Elevadoras': '100 horas · 155 €', 'Inglés para Hostelería': '75 horas · 115 €', 'Primeros Auxilios': '75 horas · 115 €', 'Protección de Datos y Garantía de los Derechos Digitales': '50 horas · 75 €' };
  function mostrar(n) {
    planos[turno].classList.remove('activo');
    puntos[turno].classList.remove('on');
    turno = n % planos.length;
    planos[turno].classList.add('activo');
    puntos[turno].classList.add('on');
    const nombre = planos[turno].dataset.nombre;
    $('#ff-nombre').textContent = nombre;
    $('#ff-datos').textContent = datos[nombre];
  }
  if (!quieto) {
    let parado = false;
    const m = $('#montaje');
    m.addEventListener('pointerenter', () => { parado = true; });
    m.addEventListener('pointerleave', () => { parado = false; });
    setInterval(() => { if (!parado && !document.hidden && !abierto) mostrar(turno + 1); }, 3200);
  }
  $('#ficha-flotante').addEventListener('click', () => listo.then(() => {
    const c = cursoDe(planos[turno].dataset.nombre);
    if (c) abrirFicha(c.i);
  }));

  /* Reparto de horas */
  const ejemplos = [
    [400, 'Por ejemplo: cuatro cursos de 100 horas, como el de PRL para carretillas.'],
    [200, 'Por ejemplo: Excel 2016, Inglés para Hostelería y Manipulador de Alimentos.'],
    [125, 'Por ejemplo: Excel 2016 (75\u00a0h) y Manipulador de Alimentos (50\u00a0h).'],
    [100, 'Por ejemplo: Excel 2016 (75\u00a0h) y Transformación Digital (25\u00a0h).'],
    [75, 'Por ejemplo: un curso de Primeros Auxilios (75\u00a0h).'],
    [50, 'Por ejemplo: un curso de Manipulador de Alimentos (50\u00a0h).'],
    [25, 'Por ejemplo: un curso de Transformación Digital (25\u00a0h).'],
    [0, 'Para cursos cortos, de 10 o 20 horas.']
  ];
  $('#personas').addEventListener('input', e => {
    const n = +e.target.value, h = Math.floor(10000 / n);
    $('#personas-n').textContent = n;
    $('#horas-n').textContent = miles(h);
    $('#reparto-ej').textContent = ejemplos.find(x => h >= x[0])[1];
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
    a.hidden = false;
    clearTimeout(reloj);
    reloj = setTimeout(() => { a.hidden = true; }, 3500);
  }));
  const bq = $('#quieto');
  bq.setAttribute('aria-pressed', String(quieto));
  if (quieto) bq.textContent = 'Activar animaciones';
  bq.addEventListener('click', () => {
    try { localStorage.setItem('rq-quieto', quieto ? '0' : '1'); } catch (e) {}
    location.reload();
  });

  /* Entradas al hacer scroll */
  if (!quieto && 'IntersectionObserver' in window) {
    const ver = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      x.target.classList.add('visto');
      ver.unobserve(x.target);
      const n = $('[data-cuenta]', x.target);
      if (n) {
        const fin = +n.dataset.cuenta, ini = performance.now();
        const paso = t => {
          const k = Math.min(1, (t - ini) / 1100);
          n.textContent = miles(Math.round(fin * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
      }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(el => ver.observe(el));
  } else {
    $$('.rv').forEach(el => el.classList.add('visto'));
  }
})();
