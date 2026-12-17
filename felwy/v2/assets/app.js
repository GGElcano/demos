'use strict';
(function () {
  const QUIETO = document.documentElement.classList.contains('quieto');
  const HAY_LIBS = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  const FINO = matchMedia('(pointer: fine)').matches && matchMedia('(any-hover: hover)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euros = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €';

  /* ── Productos reales de felwy.com ── */
  const PRODUCTOS = [
    { id: 'pack-basico', cat: 'Pack', nombre: 'Pack básico FELWY', precio: 243, img: 'assets/r-pack-basico-felwy-fhu-1st-ed-camara-interior.webp', w: 543, h: 414, txt: 'Home Unit 1st Edition y una cámara de interior FOSCAM C5M. Incluye 2 carteles disuasorios de aluminio.' },
    { id: 'fhu-1st', cat: 'Home Unit', nombre: 'Home Unit 1st Edition', precio: 189, img: 'assets/r-fhu-1st-edition.webp', w: 567, h: 259, txt: 'Raspberry Pi 5 de 4 GB y microSD de 128 GB. Para pisos y áticos: hasta 3 cámaras de interior.' },
    { id: 'fhu-plus', cat: 'Home Unit', nombre: 'Home Unit 1st Edition PLUS', precio: 369, img: 'assets/r-felwy-home-unit-1st-edition-plus.webp', w: 493, h: 193, txt: 'Raspberry Pi 5 de 8 GB y aceleradora de IA de 13 TOPS. Para casas con jardín: 3 o 4 cámaras de exterior.' },
    { id: 'cam-int', cat: 'Cámara', nombre: 'Cámara interior FOSCAM C5M', precio: 54, img: 'assets/r-felwy-camara-interior-foscam-c5m.webp', w: 334, h: 566, txt: 'Con Ethernet y sin salida a internet: se da de alta en tu red sin la app del fabricante.' },
    { id: 'cam-ext', cat: 'Cámara', nombre: 'Cámara exterior FOSCAM V5P', precio: 89, img: 'assets/r-felwy-camara-exterior-foscam-v5p.webp', w: 261, h: 511, txt: 'Con sirena incorporada y sin salida a internet, para que no gaste tu ancho de banda.' },
    { id: 'caja', cat: 'Accesorio', nombre: 'Caja estanca FOSCAM FABV5', precio: 29, img: 'assets/r-caja-estanca-foscam-fabv5.webp', w: 555, h: 496, txt: 'Aluminio inoxidable: cables ocultos y protegidos para la cámara de exterior.' },
    { id: 'cartel', cat: 'Accesorio', nombre: 'Cartel disuasorio FELWY', precio: 1, img: 'assets/r-felwy-cartel-disuasorio.webp', w: 411, h: 564, txt: 'Aluminio para exterior con tiras adhesivas. Los packs ya lo incluyen.' },
  ];
  const porId = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]));
  window.FELWY_PRODUCTOS = porId;

  /* ── Cesta ── */
  const CLAVE = 'cesta-felwy-v2';
  let cesta = [];
  try { cesta = JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { cesta = []; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(cesta)); } catch (e) {} };
  const cuentaEl = $('[data-cuenta-cesta]'), lineasEl = $('[data-cesta-lineas]'), totalEl = $('[data-cesta-total]');
  function pintarCesta() {
    const n = cesta.reduce((a, l) => a + l.cant, 0);
    cuentaEl.textContent = n ? n : '';
    if (!cesta.length) { lineasEl.innerHTML = '<li class="cesta__vacia">Tu cesta está vacía. Monta tu FELWY o elige en la tienda.</li>'; }
    else lineasEl.innerHTML = cesta.map((l, i) => `<li><img src="${l.img}" alt=""><div><b>${l.nombre}</b><small>${euros(l.precio)}</small></div><div class="contador"><button type="button" data-l="${i}" data-d="-1" aria-label="Quitar una unidad de ${l.nombre}">-</button><output>${l.cant}</output><button type="button" data-l="${i}" data-d="1" aria-label="Añadir una unidad de ${l.nombre}">+</button></div></li>`).join('');
    const tot = cesta.reduce((a, l) => a + l.precio * l.cant, 0);
    totalEl.textContent = euros(tot);
    const txt = 'Hola FELWY, quiero hacer este pedido:\n' + cesta.map((l) => `- ${l.cant} x ${l.nombre} (${euros(l.precio)})`).join('\n') + `\nTotal: ${euros(tot)}`;
    $('[data-cesta-wa]').href = 'https://wa.me/34672587529?text=' + encodeURIComponent(txt);
  }
  lineasEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    const l = cesta[+b.dataset.l]; l.cant += +b.dataset.d; if (l.cant <= 0) cesta.splice(+b.dataset.l, 1);
    guardar(); pintarCesta();
  });
  const velo = $('[data-velo]'), cajon = $('[data-cesta]');
  let focoAntes = null;
  function abrirCesta() { focoAntes = document.activeElement; velo.classList.add('visto'); cajon.classList.add('visto'); cajon.setAttribute('aria-hidden', 'false'); $('[data-cerrar-cesta]').focus(); if (window.lenis) window.lenis.stop(); }
  function cerrarCesta() { velo.classList.remove('visto'); cajon.classList.remove('visto'); cajon.setAttribute('aria-hidden', 'true'); $('[data-cesta-msg]').classList.remove('visto'); if (window.lenis) window.lenis.start(); if (focoAntes) focoAntes.focus(); }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-abrir-cesta]')) { ocultarToast(); abrirCesta(); } });
  $('[data-cerrar-cesta]').addEventListener('click', cerrarCesta); velo.addEventListener('click', cerrarCesta);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && cajon.classList.contains('visto')) cerrarCesta(); });
  $('[data-pagar]').addEventListener('click', () => $('[data-cesta-msg]').classList.add('visto'));
  const toast = $('[data-toast]'); let tT = 0;
  function ocultarToast() { toast.classList.remove('visto'); }
  function avisar(txt) { $('[data-toast-txt]').textContent = txt; toast.classList.add('visto'); clearTimeout(tT); tT = setTimeout(ocultarToast, 3600); }
  function volar(desde, img) {
    if (QUIETO || !desde) return;
    const a = desde.getBoundingClientRect(), b = $('.cab__cesta').getBoundingClientRect();
    const v = document.createElement('img'); v.src = img; v.className = 'vuela'; v.alt = ''; document.body.appendChild(v);
    v.animate([
      { transform: `translate(${a.left + a.width / 2 - 35}px,${a.top + a.height / 2 - 35}px) scale(1)`, opacity: 1 },
      { transform: `translate(${(a.left + b.left) / 2}px,${Math.min(a.top, b.top) - 120}px) scale(.8)`, opacity: 1, offset: .55 },
      { transform: `translate(${b.left + b.width / 2 - 35}px,${b.top + b.height / 2 - 35}px) scale(.2)`, opacity: .4 },
    ], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { v.remove(); const c = $('.cab__cesta'); c.classList.remove('bota'); void c.offsetWidth; c.classList.add('bota'); };
  }
  window.GGCesta = {
    anadir(lineas, desde) {
      lineas.forEach(({ id, cant }) => {
        const p = porId[id]; if (!p || cant <= 0) return;
        const l = cesta.find((x) => x.id === id);
        if (l) l.cant += cant; else cesta.push({ id, nombre: p.nombre, img: p.img, precio: p.precio, cant });
      });
      guardar(); pintarCesta();
      volar(desde, porId[lineas[0].id].img);
      const n = lineas.reduce((a, l) => a + l.cant, 0);
      avisar(n > 1 ? `${n} productos añadidos a la cesta` : 'Añadido a la cesta');
    },
  };
  pintarCesta();

  /* ── Tienda: carril ── */
  const carril = $('[data-carril]');
  carril.innerHTML = PRODUCTOS.map((p) => `<article class="prod"><div class="prod__foto" data-tilt><img src="${p.img}" alt="${p.nombre}" width="${p.w}" height="${p.h}" loading="lazy"></div><p class="kicker prod__cat">${p.cat}</p><h3>${p.nombre}</h3><p>${p.txt}</p><div class="prod__pie"><span class="prod__precio">${euros(p.precio)}</span><button class="btn btn--osc" type="button" data-anadir="${p.id}">Añadir</button></div></article>`).join('');
  carril.addEventListener('click', (e) => { const b = e.target.closest('[data-anadir]'); if (b) window.GGCesta.anadir([{ id: b.dataset.anadir, cant: 1 }], b.closest('.prod').querySelector('img')); });
  const prev = $('[data-carril-prev]'), next = $('[data-carril-next]'), num = $('[data-carril-num]');
  const tarjetas = $$('.prod', carril);
  const paso = () => tarjetas[1].offsetLeft - tarjetas[0].offsetLeft;
  function estadoCarril() {
    const i = Math.round(carril.scrollLeft / paso());
    num.textContent = String(Math.min(tarjetas.length, i + 1)).padStart(2, '0') + '/' + String(tarjetas.length).padStart(2, '0');
    prev.disabled = carril.scrollLeft < 4; next.disabled = carril.scrollLeft > carril.scrollWidth - carril.clientWidth - 4;
  }
  prev.addEventListener('click', () => carril.scrollBy({ left: -paso(), behavior: 'smooth' }));
  next.addEventListener('click', () => carril.scrollBy({ left: paso(), behavior: 'smooth' }));
  carril.addEventListener('scroll', estadoCarril, { passive: true }); addEventListener('resize', estadoCarril); estadoCarril();
  { let arr = false, x0 = 0, s0 = 0, mov = false;
    carril.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; arr = true; mov = false; x0 = e.clientX; s0 = carril.scrollLeft; carril.style.scrollSnapType = 'none'; });
    addEventListener('pointermove', (e) => { if (!arr) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) mov = true; carril.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!arr) return; arr = false; carril.style.scrollSnapType = ''; const i = Math.round(carril.scrollLeft / paso()); carril.scrollTo({ left: i * paso(), behavior: 'smooth' }); });
    carril.addEventListener('click', (e) => { if (mov) { e.stopPropagation(); e.preventDefault(); mov = false; } }, true); }
  if (FINO && !QUIETO) $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* ── Formulario a WhatsApp ── */
  $('[data-form-wa]').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = `Hola FELWY. Mi casa es: ${$('#f-casa').value.toLowerCase()}. ${$('#f-msg').value.trim() ? 'Quiero proteger: ' + $('#f-msg').value.trim() + '.' : ''} ¿Qué equipo me recomendáis?`;
    window.open('https://wa.me/34672587529?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  /* ── Ojos de Jackie ── */
  { const cara = $('[data-jackie]'), pups = $$('[data-pupila]', cara); let mx = innerWidth / 2, my = innerHeight / 2, pend = false;
    const mirar = () => {
      pend = false; const r = cara.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      pups.forEach((p) => {
        const cx = r.left + parseFloat(p.style.left) / 100 * r.width, cy = r.top + parseFloat(p.style.top) / 100 * r.height;
        const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * r.width * .0105;
        p.style.transform = `translate(${(dx / d * k).toFixed(2)}px,${(dy / d * k).toFixed(2)}px)`;
      });
    };
    const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(mirar); } };
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; pedir(); }, { passive: true });
    addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { mx = t.clientX; my = t.clientY; pedir(); } }, { passive: true });
    addEventListener('scroll', pedir, { passive: true });
    if (!FINO && !QUIETO) { let a = 0; setInterval(() => { const r = cara.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; a += 1.3; mx = r.left + r.width / 2 + Math.cos(a) * 300; my = r.top + r.height * .2 + Math.sin(a * .7) * 200; pedir(); }, 1400); }
  }

  /* ── Botón Reducir animaciones ── */
  { const b = $('[data-quietud]'); b.textContent = QUIETO ? 'Activar animaciones' : 'Reducir animaciones';
    b.addEventListener('click', () => { try { localStorage.setItem('felwy-quieto', QUIETO ? '0' : '1'); } catch (e) {} location.reload(); }); }

  /* ── Cabecera sólida ── */
  const cab = $('.cab'); const solida = () => cab.classList.toggle('solida', scrollY > 60);
  addEventListener('scroll', solida, { passive: true }); solida();

  if (QUIETO || !HAY_LIBS) {
    const p = $('.preloader'); if (p) p.style.display = 'none';
    $$('[data-cuenta]').forEach((el) => { el.textContent = (+el.dataset.cuenta).toLocaleString('es-ES'); });
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); el.scrollIntoView(); } }));
    return;
  }

  /* ══ Animado ══ */
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ autoRaf: false });
  window.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const el = id.length > 1 && document.querySelector(id);
    if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: id === '#inicio' ? 0 : -70, duration: 1.4 }); }
  }));

  /* preloader */
  { const numEl = $('.preloader__num'), o = { v: 0 };
    const tl = gsap.timeline();
    tl.to(o, { v: 100, duration: 1.5, ease: 'steps(14)', onUpdate: () => { numEl.innerHTML = Math.round(o.v) + '<i>%</i>'; } })
      .to('.preloader__marca', { yPercent: -30, autoAlpha: 0, duration: .5, ease: 'expo.in' })
      .to('.preloader__cortina', { clipPath: 'inset(0 0 100% 0)', duration: 1.0, ease: 'expo.inOut' }, '-=.1')
      .set('.preloader', { display: 'none' })
      .from('.hero__txt > *', { y: 50, autoAlpha: 0, duration: 1, stagger: .09, ease: 'expo.out' }, '-=.55')
      .from('.hero__acc > *', { y: 30, autoAlpha: 0, duration: .8, stagger: .08, ease: 'expo.out' }, '<.25')
      .add(() => lenis.start());
  }

  /* cursor */
  if (FINO) { const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    const dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    let visto = false;
    addEventListener('pointermove', (e) => { if (!visto) { gsap.to([dot, ring], { opacity: 1, duration: .4 }); visto = true; } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', (e) => { if (e.target.closest('a,button,input,select,textarea,summary,canvas')) gsap.to(ring, { scale: 1.8, duration: .35 }); });
    document.addEventListener('pointerout', (e) => { if (e.target.closest('a,button,input,select,textarea,summary,canvas')) gsap.to(ring, { scale: 1, duration: .35 }); });
  }

  /* magnético */
  if (FINO) $$('[data-magnetico]').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .35); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { gsap.to(b, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.35)' }); });
  });

  /* barra de progreso */
  gsap.to('.progreso span', { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  /* reveals y cuentas al entrar en pantalla */
  const alVer = (els, fn) => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); els.forEach((el) => io.observe(el)); };
  const reveals = $$('[data-reveal]');
  gsap.set(reveals, { y: 46, autoAlpha: 0 });
  alVer(reveals, (el) => gsap.to(el, { y: 0, autoAlpha: 1, duration: 1.05, ease: 'expo.out' }));
  $$('[data-cuenta]').forEach((el) => { el.textContent = '0'; });
  alVer($$('[data-cuenta]'), (el) => { const fin = +el.dataset.cuenta, o = { v: 0 }; gsap.to(o, { v: fin, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('es-ES'); } }); });
  const refrescar = () => ScrollTrigger.refresh();
  addEventListener('load', refrescar); if (document.fonts) document.fonts.ready.then(refrescar);

  /* pilares: marquesina viva */
  { const pista = $('.pilares__pista'); const marq = gsap.to(pista, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    marq.totalTime(38 * 1000);
    let dir = 1;
    ScrollTrigger.create({ onUpdate: (s) => { const v = s.getVelocity(); if (v) dir = v > 0 ? 1 : -1; gsap.to(marq, { timeScale: dir * (1 + Math.min(4, Math.abs(v) / 900)), duration: .3, overwrite: true }); gsap.to(marq, { timeScale: dir, duration: 1.2, delay: .3 }); } }); }

  /* salón: la foto se abre */
  gsap.to('[data-salon]', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.salon', start: 'top 85%', end: 'center 45%', scrub: .6 } });
  gsap.fromTo('[data-salon] img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.salon', start: 'top bottom', end: 'bottom top', scrub: .6 } });
})();
