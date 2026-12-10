(() => {
  'use strict';
  const T = window.GGT, D = window.RV; if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, quieto } = T;

  const ep = $('.esc-precio');
  if (ep) {
    const pon = () => { const a = D.a[($('.esc-t1').textContent + '|' + $('.esc-t2').textContent).trim()]; if (a && !$('s', ep)) ep.insertAdjacentHTML('beforeend', ` <s>${euro(a)}</s>`); };
    new MutationObserver(pon).observe(ep, { childList: true }); pon();
  }

  const caja = $('[data-rv-marcas]');
  if (caja && matchMedia('(hover:hover)').matches) {
    const f = document.createElement('figure'); f.className = 'rv-mf'; f.innerHTML = '<img alt="">'; document.body.appendChild(f);
    const im = $('img', f);
    caja.addEventListener('pointermove', e => {
      const a = e.target.closest('a[data-f]');
      f.classList.toggle('on', !!a); if (!a) return;
      const s = ruta(a.dataset.f); if (im.getAttribute('src') !== s) im.src = s;
      f.style.transform = `translate(${Math.min(innerWidth - 240, e.clientX + 60)}px, ${Math.max(10, Math.min(innerHeight - 290, e.clientY - 130))}px) rotate(-3deg)`;
    });
    caja.addEventListener('pointerleave', () => f.classList.remove('on'));
  }

  const cont = $('[data-rv-tiempo]'); if (!cont) return;
  const W = [
    { k: 'frio', n: 'Frío', t: 'Hoy hiela.', s: 'Parka con capucha y a la calle.', i: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>' },
    { k: 'lluvia', n: 'Lluvia', t: 'Hoy llueve.', s: 'Encerados y tejido engomado.', i: '<path d="M7 15a4.5 4.5 0 0 1 .4-9 5.5 5.5 0 0 1 10.5 1.600A3.8 3.8 0 0 1 17.5 15M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>' },
    { k: 'fresco', n: 'Fresco', t: 'Hoy refresca.', s: 'Una cazadora corta y listo.', i: '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14Zm0 0 7-7"/>' },
    { k: 'moto', n: 'En moto', t: 'Hoy, en moto.', s: 'Las de toda la vida sobre dos ruedas.', i: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 9 10h6l3.5 6M9 10 8 7.500H5.500M15 10l-1.5-3H17M9 10l3 6h6.5"/>' },
  ];
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const st = { w: 0, j: 0, c: -1 };
  const lista = () => D.j[W[st.w].k], jac = () => lista()[st.j], cam = () => D.c[st.c];
  const paso = (n, t, c) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span></h3>${c}</div>`;
  const op = (p, a, k) => `<button type="button" class="rv-op" data-${a}="${k}" aria-pressed="false"><span class="rv-opf"><img src="${esc(ruta(p.r))}" alt="" loading="lazy"></span><b>${esc(p.m)}</b><em>${esc(p.o)}</em><small>${euro(p.pr)}</small></button>`;
  cont.innerHTML = `<div class="pz-in rv-in">
    <div class="pz-escenario-col"><div class="rv-esc" data-t="frio">
      ${W.map(w => `<i class="rv-cielo" data-c="${w.k}"></i>`).join('')}
      <p class="rv-fr" aria-live="polite"><strong></strong><span></span></p>
      <div class="rv-prenda"><img class="cam" alt="" hidden><img class="jac" alt="" draggable="false"></div>
      <canvas aria-hidden="true"></canvas>
      <button type="button" class="rv-fl prev" aria-label="Chaqueta anterior">${ICO.izq}</button><button type="button" class="rv-fl next" aria-label="Chaqueta siguiente">${ICO.der}</button>
      <div class="rv-pie"><div><b></b><span></span></div><p class="rv-pr"><s></s><strong></strong></p></div>
    </div></div>
    <div class="pz-pasos">
      ${paso(1, '¿Qué día hace?', `<div class="rv-dias" role="group" aria-label="El tiempo">${W.map((w, k) => `<button type="button" data-w="${k}" aria-pressed="false">${svg(w.i)}<span>${w.n}</span></button>`).join('')}</div>`)}
      ${paso(2, 'La chaqueta', '<div class="rv-ops" data-js role="group" aria-label="La chaqueta"></div>')}
      ${paso(3, 'Debajo', `<div class="rv-ops" role="group" aria-label="La camisa">${D.c.map((p, k) => op(p, 'c', k)).join('')}<button type="button" class="rv-op rv-sin" data-c="-1" aria-pressed="true"><span class="rv-opf">${ICO.x}</span><b>Solo la chaqueta</b></button></div>`)}
      <div class="resumen"><ul class="res-lineas"></ul><p class="res-total"><span>Total <small class="rv-gratis">con envío gratis a la península</small></span><strong></strong></p><button type="button" class="btn acento ancho" data-add>${ICO.bolsa}<span>Añadir a la cesta</span></button>
      <a class="btn borde ancho" data-talla target="_blank" rel="noopener">${ICO.wa}<span>Preguntar mi talla</span></a></div>
    </div></div>`;
  const escn = $('.rv-esc', cont), JI = $('.jac', cont), CI = $('.cam', cont), pr = $('.rv-prenda', cont);

  const pinta = () => {
    const p = jac(), c = cam(), w = W[st.w];
    escn.dataset.t = w.k;
    $('.rv-fr strong', cont).textContent = w.t; $('.rv-fr span', cont).textContent = w.s;
    $('.rv-pie b', cont).textContent = p.m; $('.rv-pie span', cont).textContent = p.o;
    $('.rv-pr s', cont).textContent = p.a ? euro(p.a) : ''; $('.rv-pr strong', cont).textContent = euro(p.pr);
    $('[data-js]', cont).innerHTML = lista().map((x, k) => op(x, 'j', k)).join('');
    $$('[data-w]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === st.w));
    $$('[data-j]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.j === st.j));
    $$('[data-c].rv-op', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === st.c));
    CI.hidden = !c; pr.classList.toggle('con', !!c); if (c) { CI.src = ruta(c.r); CI.alt = c.n; }
    const l = [p, c].filter(Boolean);
    $('.res-lineas', cont).innerHTML = l.map(x => `<li><span>${esc(x.n)}</span><span>${euro(x.pr)}</span></li>`).join('');
    $('.res-total strong', cont).textContent = euro(l.reduce((s, x) => s + x.pr, 0));
    $('[data-talla]', cont).href = T.waUrl(`Hola, quiero saber qué talla me va en ${l.map(x => x.n).join(' y ')}.`);
  };
  const cambia = () => {
    const p = jac(); perfil = null; nieve = null;
    const pon = () => { JI.src = ruta(p.r); JI.alt = p.n; pr.classList.remove('sale'); };
    if (quieto()) pon(); else { pr.classList.add('sale'); setTimeout(pon, 260); }
    pinta();
  };
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, n = lista().length;
    if (d.w != null) { if (+d.w === st.w) return; st.w = +d.w; st.j = 0; tocado = 1; cambia(); }
    else if (d.j != null) { st.j = +d.j; cambia(); }
    else if (d.c != null) { st.c = +d.c; pinta(); }
    else if (b.classList.contains('rv-fl')) { st.j = (st.j + (b.classList.contains('next') ? 1 : n - 1)) % n; cambia(); }
    else if ('add' in d) [[jac(), JI], [cam(), CI]].filter(x => x[0]).forEach(([p, im], k) => setTimeout(() => add(linea(p, { v: null, x: [] }, 1), im), k * 320));
  });
  let x0 = null;
  escn.addEventListener('pointerdown', e => { x0 = e.target.closest('button') ? null : e.clientX; });
  escn.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) < 45) return; const n = lista().length; st.j = (st.j + (dx < 0 ? 1 : n - 1)) % n; cambia(); });

  const cv = $('canvas', cont), g = cv.getContext('2d');
  let CW = 0, CH = 0, perfil = null, nieve = null, P = [], chis = [], tipo = '', ve = false, tocado = 0, ult = 0, ajust = 0;
  const azar = (a, b) => a + Math.random() * (b - a);
  const medir = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); CW = r.width; CH = r.height; cv.width = CW * d; cv.height = CH * d; g.setTransform(d, 0, 0, d, 0, 0); perfil = null; P = []; };
  const sacaPerfil = () => {
    if (!JI.complete || !JI.naturalWidth || pr.classList.contains('sale')) return;
    try {
      const n = 160, a = document.createElement('canvas'); a.width = n; const h = a.height = Math.round(n * JI.naturalHeight / JI.naturalWidth);
      const c = a.getContext('2d', { willReadFrequently: true }); c.drawImage(JI, 0, 0, n, h);
      const px = c.getImageData(0, 0, n, h).data, t = [];
      for (let x = 0; x < n; x++) { let y = 0; while (y < h && px[(y * n + x) * 4 + 3] < 90) y++; t.push(y < h ? y / h : null); }
      const r = JI.getBoundingClientRect(), s = escn.getBoundingClientRect();
      const e = Math.min(r.width / JI.naturalWidth, r.height / JI.naturalHeight), w = JI.naturalWidth * e, al = JI.naturalHeight * e;
      perfil = { t, n, x: r.left - s.left + (r.width - w) / 2, y: r.top - s.top + (r.height - al) / 2, w, h: al };
      if (!nieve) nieve = new Float32Array(n);
    } catch (e) { perfil = { t: [], n: 1, x: -9, y: 0, w: 1, h: 1 }; }
  };
  const col = x => (perfil && x >= perfil.x && x < perfil.x + perfil.w ? Math.floor((x - perfil.x) / perfil.w * perfil.n) : -1);
  const techo = x => { const c = col(x); return c < 0 || perfil.t[c] == null ? Infinity : perfil.y + perfil.t[c] * perfil.h; };
  const cuantos = { frio: 110, lluvia: 170, fresco: 16, moto: 46 };
  const nueva = (k, alto) => {
    const p = { x: azar(-40, CW + 40), y: alto ? azar(-CH, CH) : azar(-60, -5), z: azar(.45, 1), f: azar(0, 6.3) };
    if (k === 'moto') { p.x = alto ? azar(0, CW) : CW + azar(10, 300); p.y = azar(CH * .1, CH * .76); }
    return p;
  };
  const HOJAS = ['#a8552a', '#c98a3a', '#7d6a33', '#b5672f'];
  const tic = t => {
    if (!ve) return; requestAnimationFrame(tic);
    const dt = Math.min(50, t - ult || 16) / 16; ult = t;
    if (!CW) return;
    const k = W[st.w].k; if (k !== tipo) { tipo = k; P = []; chis = []; nieve = null; }
    if (!P.length) P = Array.from({ length: Math.round(cuantos[k] * Math.min(1, CW / 620)) }, () => nueva(k, true));
    if (!perfil || t - ajust > 900) { ajust = t; sacaPerfil(); }
    g.clearRect(0, 0, CW, CH);
    if (k === 'lluvia') {
      g.strokeStyle = 'rgba(236,243,250,.62)'; g.lineWidth = 1.2; g.beginPath();
      P.forEach((p, i) => {
        p.y += 15 * p.z * dt; p.x -= 2.2 * p.z * dt; const y = techo(p.x);
        if (p.y > y && p.y < y + 60) { if (chis.length < 120) for (let q = 0; q < 3; q++) chis.push({ x: p.x, y, vx: azar(-1.6, 1.6), vy: azar(-2.6, -.8), v: 1 }); P[i] = nueva(k); return; }
        if (p.y > CH || (y < Infinity && p.y > y)) { P[i] = nueva(k); return; }
        g.moveTo(p.x, p.y); g.lineTo(p.x + 2.5 * p.z, p.y - 17 * p.z);
      });
      g.stroke(); g.fillStyle = 'rgba(244,249,255,.85)';
      chis = chis.filter(c => { c.vy += .22 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.v -= .05 * dt; if (c.v <= 0) return false; g.globalAlpha = c.v; g.fillRect(c.x, c.y, 1.9, 1.9); return true; }); g.globalAlpha = 1;
    } else if (k === 'frio') {
      g.fillStyle = '#fff';
      P.forEach((p, i) => {
        p.f += .025 * dt; p.y += (.7 + p.z) * dt; p.x += Math.sin(p.f) * .6 * dt; const y = techo(p.x);
        if (p.y > y - 2 && p.y < y + 8) { const c = col(p.x); if (nieve) for (let q = -3; q <= 3; q++) if (nieve[c + q] != null) nieve[c + q] = Math.min(9, nieve[c + q] + .9 - Math.abs(q) * .2); P[i] = nueva(k); return; }
        if (p.y > CH + 8) { P[i] = nueva(k); return; }
        g.globalAlpha = .45 + p.z * .5; g.beginPath(); g.arc(p.x, p.y, 1.1 + p.z * 2, 0, 7); g.fill();
      });
      g.globalAlpha = .95;
      if (perfil && nieve) {
        const a = perfil.w / perfil.n, N = perfil.n, t = perfil.t, X = c => perfil.x + (c + .5) * a, Y = c => perfil.y + t[c] * perfil.h;
        const alto = c => { let v = 0, n = 0; for (let q = -2; q <= 2; q++) if (nieve[c + q] != null) { v += nieve[c + q]; n++; } const i = t[Math.max(0, c - 2)], d = t[Math.min(N - 1, c + 2)], m = i == null || d == null ? 1 : Math.abs(d - i) * perfil.h / (4 * a); return v / n * Math.max(0, 1 - m * .62); };
        let c = 0;
        while (c < N) {
          if (t[c] == null) { c++; continue; }
          let f = c; while (f + 1 < N && t[f + 1] != null && Math.abs(t[f + 1] - t[f]) * perfil.h < a * 4) f++;
          if (f - c > 2) { g.beginPath(); g.moveTo(X(c), Y(c) + 2); for (let q = c; q <= f; q++) g.lineTo(X(q), Y(q) - alto(q) * .9); for (let q = f; q >= c; q--) g.lineTo(X(q), Y(q) + 1 + alto(q) * .7); g.closePath(); g.fill(); }
          c = f + 1;
        }
      }
      g.globalAlpha = 1;
    } else if (k === 'fresco') {
      P.forEach((p, i) => {
        p.f += .03 * dt; p.y += (.8 + p.z) * dt; p.x += (1.3 + Math.sin(p.f)) * p.z * dt; if (p.y > CH + 14 || p.x > CW + 60) { P[i] = nueva(k); return; }
        g.save(); g.translate(p.x, p.y); g.rotate(p.f); g.scale(1, .45 + Math.abs(Math.sin(p.f * 1.4)) * .55); g.fillStyle = HOJAS[i % 4]; g.globalAlpha = .85; const r = 5 + p.z * 6; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .9, r, 0); g.quadraticCurveTo(0, r * .9, -r, 0); g.fill(); g.restore();
      });
    } else {
      g.fillStyle = '#fff'; P.forEach((p, i) => { p.x -= 24 * p.z * dt; if (p.x < -200) { P[i] = nueva(k); return; } g.globalAlpha = .12 + p.z * .22; g.fillRect(p.x, p.y, 60 + 120 * p.z, 1.4); });
      const y = CH * .835, paso = 240, off = (t * .9) % paso; g.globalAlpha = .85; g.fillStyle = '#f4e3b4';
      for (let x = -off - paso; x < CW + paso; x += paso) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 130, y); g.lineTo(x + 118, y + 7); g.lineTo(x - 12, y + 7); g.fill(); }
      g.globalAlpha = 1;
    }
  };
  const anda = v => { const e = ve; ve = v && !quieto(); if (ve && !e) { ult = 0; requestAnimationFrame(tic); } };
  JI.addEventListener('load', () => { perfil = null; });
  JI.src = ruta(jac().r); JI.alt = jac().n; pinta(); medir();
  addEventListener('resize', medir);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => anda(es[0].isIntersecting), { threshold: .1 }).observe(escn); else anda(true);
  const q = $('[data-quieto]'); if (q) q.addEventListener('click', () => setTimeout(() => { if (quieto()) { ve = false; g.clearRect(0, 0, CW, CH); } else { medir(); anda(true); } }, 0));
})();
