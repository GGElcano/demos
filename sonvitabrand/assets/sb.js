(() => {
  'use strict';
  const T = window.GGT, D = window.SB; if (!T || !D) return;
  const { $, $$, esc, ruta, ICO, add, quieto } = T, euro = v => T.euro(v).replace(' ', '\u00a0');

  const antesDe = n => D.antes[n];
  const ep = $('.esc-precio');
  if (ep) {
    const pon = () => { const n = ($('.esc-t1').textContent + ' ' + $('.esc-t2').textContent).trim(); for (const k in D.antes) if ((D.partes[k] || k) === n && !$('s', ep)) ep.insertAdjacentHTML('beforeend', ` <s>${euro(antesDe(k))}</s>`); };
    new MutationObserver(pon).observe(ep, { childList: true }); pon();
  }

  const nombreDe = el => {
    const r = el.closest('#rapida'); if (r) return $('#rapidaTitulo', r) && $('#rapidaTitulo', r).textContent;
    const e = el.closest('.esc-escena'); if (e) { const n = ($('.esc-t1', e).textContent + ' ' + $('.esc-t2', e).textContent).trim(); return Object.keys(D.partes).find(k => D.partes[k] === n) || n; }
    const f = el.closest('.ficha'); if (f) return $('h1', f).textContent;
    const o = el.closest('.ob-escena'); if (o) return 'Gorro ochos';
    return null;
  };
  const revisa = (caja, color, botones) => {
    const s = D.stock[nombreDe(caja)]; if (!s || !s[color]) return;
    botones.forEach(b => {
      const t = b.dataset.x || b.dataset.nombre, hay = s[color].includes(t);
      b.disabled = !hay; b.title = hay ? '' : 'No queda en este color';
      if (!hay && (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true')) {
        b.classList.remove('on'); if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
        const otro = botones.find(x => s[color].includes(x.dataset.x || x.dataset.nombre)); if (otro) otro.click();
      }
    });
  };
  const mira = () => {
    $$('[data-g="v"]').forEach(g => {
      const caja = g.closest('.esc-detalle, .rap-txt, .ob-ops') || g.parentElement.parentElement, tg = $('[data-g="0"]', caja), on = $('button.on', g);
      if (tg && on) revisa(g, on.textContent.trim(), $$('button', tg));
    });
    const ob = $('.ob-ops [data-g="0"]'), tit = $('.ob-f-titulo');
    if (ob && tit) { const s = D.stock['Gorro ochos']; const c = Object.keys(s).find(k => tit.textContent.includes(k)); if (c) revisa(ob, c, $$('button', ob)); }
    const fv = $('.ficha [data-variantes]'), fx = $('.ficha [data-variantes-extra]');
    if (fv && fx) { const on = $('[aria-pressed="true"]', fv); if (on) revisa(fv, on.dataset.nombre, $$('.gg-variante', fx)); }
  };
  let cola = 0; const luego = () => { if (cola) return; cola = setTimeout(() => { cola = 0; mira(); }, 30); };
  document.addEventListener('click', luego); mira();

  const barra = $('.sb-barra-w');
  if (barra) {
    const perchas = $$('.sb-percha', barra); let ult = 0, vel = 0, raf = 0, x0 = null, s0 = 0, movido = 0;
    const anima = () => {
      vel *= .93; perchas.forEach((p, k) => { p.style.setProperty('--g', quieto() ? '0deg' : (vel * (k % 2 ? .9 : 1.1)).toFixed(2) + 'deg'); });
      raf = Math.abs(vel) > .05 ? requestAnimationFrame(anima) : 0;
    };
    barra.addEventListener('scroll', () => { const d = barra.scrollLeft - ult; ult = barra.scrollLeft; vel = Math.max(-11, Math.min(11, vel * .7 + d * .22)); if (!raf) raf = requestAnimationFrame(anima); }, { passive: true });
    barra.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = barra.scrollLeft; movido = 0; });
    addEventListener('pointermove', e => { if (x0 == null) return; movido = Math.abs(e.clientX - x0); if (movido > 5) { barra.classList.add('coge'); barra.scrollLeft = s0 - (e.clientX - x0); } });
    addEventListener('pointerup', () => { x0 = null; setTimeout(() => barra.classList.remove('coge'), 60); });
    barra.addEventListener('click', e => { if (movido > 6) e.preventDefault(); }, true);
    barra.addEventListener('dragstart', e => e.preventDefault());
  }

  const cc = $('[data-sb-cuellos]');
  if (cc && D.cu.length) {
    const cf = $('.sb-cf', cc), cd = $('.sb-cd', cc), cm = $('.sb-cm', cc); let i = 0, toco = 0;
    cf.innerHTML = `<img alt=""><img alt=""><button type="button" class="sb-fl prev" aria-label="Cuello anterior">${ICO.izq}</button><button type="button" class="sb-fl next" aria-label="Cuello siguiente">${ICO.der}</button>`;
    cm.innerHTML = D.cu.map((c, k) => `<button type="button" data-k="${k}" aria-label="${esc(c[1])}" aria-pressed="false"><img src="${esc(ruta(c[3]))}" alt="" loading="lazy"></button>`).join('');
    const fotos = $$('img', cf); let frente = 0;
    const ve = k => {
      i = (k + D.cu.length) % D.cu.length; const c = D.cu[i]; frente = 1 - frente;
      fotos[frente].src = ruta(c[3]); fotos[frente].alt = c[1]; fotos.forEach((f, n) => f.classList.toggle('on', n === frente));
      cd.innerHTML = `<p><b>${esc(c[1])}</b><span>${euro(c[2])}</span></p><div><button type="button" class="btn acento" data-add>${ICO.bolsa}Añadir a la cesta</button><a class="btn borde" href="producto/${esc(c[0])}.html">Ver la ficha</a></div>`;
      $$('button', cm).forEach((b, n) => { b.setAttribute('aria-pressed', n === i); });
      const b = $$('button', cm)[i]; cm.scrollTo({ left: b.offsetLeft - cm.clientWidth / 2 + 30, behavior: quieto() ? 'auto' : 'smooth' });
      $('[data-add]', cd).onclick = () => add({ id: c[0], nombre: c[1], img: c[3], precio: c[2].toFixed(2).replace('.', ','), cant: 1 }, fotos[frente]);
    };
    cm.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { toco = 1; ve(+b.dataset.k); } });
    $('.prev', cf).onclick = () => { toco = 1; ve(i - 1); }; $('.next', cf).onclick = () => { toco = 1; ve(i + 1); };
    ve(0);
    let visto = false; new IntersectionObserver(es => { visto = es[0].isIntersecting; }, { threshold: .4 }).observe(cf);
    setInterval(() => { if (visto && !toco && !quieto() && !document.hidden) ve(i + 1); }, 2600);
  }

  const cont = $('[data-sb-viste]'); if (!cont) return;
  const PZ = D.pz, NOM = { cabeza: 'En la cabeza', cuello: 'Cuello', cuerpo: 'La prenda', piernas: 'Encima o debajo', pies: 'En los pies' };
  const st = { ta: 2, c: 0, e: {} };
  const hay = (p, c, t) => p.k.includes(D.col[c][0]) && p.t[D.ta[t][0]];
  const de = sl => PZ.filter(p => p.sl === sl && hay(p, st.c, st.ta));
  const valeColor = (c, t) => PZ.some(p => hay(p, c, t) && (p.sl === 'cuerpo' || p.sl === 'piernas'));
  const propone = () => {
    st.e = {}; ['cabeza', 'cuello', 'cuerpo', 'pies'].forEach(s => { const l = de(s); if (l.length) st.e[s] = l[0]; });
    const jer = de('cuerpo').find(p => !p.e); if (jer && de('piernas').length) st.e.cuerpo = jer;
    if (!st.e.cuerpo || !st.e.cuerpo.e) { const l = de('piernas'); if (l.length) st.e.piernas = l[0]; }
  };
  const paso = (n, t, c) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span></h3>${c}</div>`;
  cont.innerHTML = `<div class="pz-in sb-in"><div class="pz-escenario-col"><div class="sb-mesa"><div class="sb-tela" aria-hidden="true"></div><p class="sb-fr" aria-live="polite"><strong></strong><span></span></p><div class="sb-piezas"></div></div></div>
    <div class="pz-pasos">
      ${paso(1, '¿Qué tiempo tiene?', `<div class="sb-tallas" role="group" aria-label="Talla">${D.ta.map((t, k) => `<button type="button" data-t="${k}" aria-pressed="false">${t[1]}</button>`).join('')}</div>`)}
      ${paso(2, 'El color', `<div class="sb-cols" role="group" aria-label="Color">${D.col.map((c, k) => `<button type="button" data-c="${k}" aria-pressed="false"><i style="background:${c[2]}"></i><span>${c[1]}</span></button>`).join('')}</div>`)}
      ${paso(3, 'Lo que va a juego', '<div class="sb-lista"></div>')}
      <div class="resumen"><div class="envio-barra" data-barra><p></p><span><i></i></span></div><p class="res-total"><span>El conjunto <small data-n></small></span><strong></strong></p><button type="button" class="btn acento ancho" data-add>${ICO.bolsa}<span>Añadir el conjunto a la cesta</span></button></div>
    </div></div>`;
  const mesa = $('.sb-mesa', cont), piezas = $('.sb-piezas', cont), lista = $('.sb-lista', cont);
  const clave = p => p.s + '|' + p.c;
  const orden = ['cabeza', 'cuello', 'cuerpo', 'piernas', 'pies'];
  const pintaMesa = () => {
    const W = mesa.clientWidth, H = mesa.clientHeight, e = st.e, dos = e.cuerpo && e.piernas, grande = !e.cuerpo && e.piernas;
    const cubre = e.piernas && /cubre/.test(e.piernas.s), est = W < 520;
    const pos = {
      cabeza: { x: est ? .64 : .57, y: est ? .18 : .19, h: .22, w: est ? .36 : .3 },
      cuello: { x: est ? .24 : .19, y: est ? .33 : .36, h: .13, w: est ? .31 : .27, r: -9 },
      cuerpo: dos ? { x: .55, y: cubre ? .52 : .46, h: .34, w: .58 } : e.cuerpo && e.cuerpo.f ? { x: est ? .5 : .56, y: .63, h: .54, w: est ? .6 : .5 } : { x: .56, y: .63, h: .56, w: .58 },
      piernas: grande ? { x: .55, y: .63, h: .56, w: .5 } : { x: .55, y: cubre ? .8 : .735, h: cubre ? .25 : .42, w: .46 },
      pies: { x: est ? .83 : .85, y: .79, h: .25, w: est ? .25 : .22, r: 7 },
    };
    const quedan = new Set();
    orden.forEach((s, n) => {
      const p = e[s]; if (!p) return; const id = s + clave(p); quedan.add(id);
      let el = $$('.sb-pz', piezas).find(x => x.dataset.id === id); const q = pos[s];
      const k = Math.min(q.h * H / p.h, q.w * W / p.w), w = p.w * k, h = p.h * k;
      if (!el) {
        el = document.createElement('div'); el.className = 'sb-pz sb-' + s + (p.f ? ' foto' : ''); el.dataset.id = id;
        el.innerHTML = `<img src="${esc(ruta(p.i))}" alt="${esc(p.n)}" draggable="false"><em>${euro(p.p)}</em>`;
        el.style.setProperty('--d', n * 90 + 'ms'); piezas.appendChild(el); arrastra(el);
      }
      el.style.cssText += `;width:${w}px;height:${h}px;left:${q.x * W - w / 2}px;top:${q.y * H - h / 2}px;z-index:${{ piernas: 4, cuello: 7 }[s] || n + 1}`;
      el.style.setProperty('--r', (q.r || (p.f ? -2.5 : 0)) + 'deg');
    });
    $$('.sb-pz', piezas).forEach(x => { if (!quedan.has(x.dataset.id) && !x.classList.contains('va')) { x.classList.add('va'); setTimeout(() => x.remove(), quieto() ? 0 : 380); } });
  };
  function arrastra(el) {
    let x0, y0, dx = 0, dy = 0, bx, by;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; y0 = e.clientY; bx = dx; by = dy; el.setPointerCapture(e.pointerId); el.classList.add('coge'); });
    el.addEventListener('pointermove', e => { if (x0 == null) return; dx = bx + e.clientX - x0; dy = by + e.clientY - y0; el.style.translate = `${dx}px ${dy}px`; });
    const suelta = () => { x0 = null; el.classList.remove('coge'); };
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
  }
  const pinta = () => {
    const c = D.col[st.c], t = D.ta[st.ta];
    mesa.style.setProperty('--f', c[3]); mesa.style.setProperty('--m', c[2]);
    $('.sb-fr strong', mesa).textContent = c[1]; $('.sb-fr span', mesa).textContent = 'De ' + t[1];
    $$('[data-t]', cont).forEach((b, k) => b.setAttribute('aria-pressed', k === st.ta));
    $$('[data-c]', cont).forEach((b, k) => { b.setAttribute('aria-pressed', k === st.c); const v = valeColor(k, st.ta); b.disabled = !v; b.title = v ? '' : 'No queda en esta talla'; });
    lista.innerHTML = orden.map(s => { const l = de(s); return l.length ? `<div class="sb-gr"><p>${NOM[s]}</p><div>${l.map(p => `<button type="button" data-s="${s}" data-id="${esc(clave(p))}" aria-pressed="${st.e[s] === p}"><span><img src="${esc(ruta(p.i))}" alt="" class="${p.f ? 'foto' : ''}"></span><b>${esc(p.n)}${s === 'cuello' ? ', ' + esc(p.c.toLowerCase()) : ''}</b><small>${esc(p.t[t[0]])} · ${euro(p.p)}</small></button>`).join('')}</div></div>` : ''; }).join('');
    const l = orden.map(s => st.e[s]).filter(Boolean), tot = l.reduce((a, p) => a + p.p, 0);
    $('.res-total strong', cont).textContent = euro(tot); $('[data-n]', cont).textContent = l.length === 1 ? '1 prenda' : l.length + ' prendas';
    $('[data-add]', cont).disabled = !l.length;
    const f = D.gratis - tot, b = $('[data-barra]', cont); $('p', b).innerHTML = f > 0 ? `Con este conjunto te faltan <b>${euro(f)}</b> para el envío gratis` : '<b>Este conjunto va con envío gratis</b>'; $('i', b).style.width = Math.min(100, tot / D.gratis * 100) + '%';
    pintaMesa();
  };
  const ajusta = () => { if (!valeColor(st.c, st.ta)) { const k = D.col.findIndex((_, n) => valeColor(n, st.ta)); if (k >= 0) st.c = k; } propone(); pinta(); };
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.t) { st.ta = +b.dataset.t; ajusta(); }
    else if (b.dataset.c) { st.c = +b.dataset.c; ajusta(); }
    else if (b.dataset.s) {
      const s = b.dataset.s, p = de(s).find(x => clave(x) === b.dataset.id);
      if (st.e[s] === p) delete st.e[s]; else {
        st.e[s] = p;
        if (s === 'cuerpo' && p.e) delete st.e.piernas;
        if (s === 'piernas' && st.e.cuerpo && st.e.cuerpo.e) { const o = de('cuerpo').find(x => !x.e); if (o) st.e.cuerpo = o; else delete st.e.cuerpo; }
      }
      pinta();
    } else if ('add' in b.dataset) {
      const t = D.ta[st.ta][0];
      orden.map(s => [s, st.e[s]]).filter(x => x[1]).forEach(([s, p], n) => setTimeout(() => {
        const el = $$('.sb-pz', piezas).find(x => x.dataset.id === s + clave(p)), partes = [p.c, p.t[t]].filter(Boolean);
        add({ id: p.s + '::' + partes.join('::'), nombre: p.n + ' · ' + partes.join(' · '), img: p.i, precio: p.p.toFixed(2).replace('.', ','), cant: 1 }, el && $('img', el));
      }, quieto() ? 0 : n * 260));
    }
  });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(pintaMesa, 120); });
  propone(); pinta();
})();
