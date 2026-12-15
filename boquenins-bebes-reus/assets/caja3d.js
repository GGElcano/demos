(function () {
  const T = window.GGT, D = window.CAJA3D; if (!T || !D) return;
  const raiz = document.querySelector('[data-caja3d]'); if (!raiz) return;
  const $ = (s, c) => (c || raiz).querySelector(s);
  const eur = n => (Math.round(n * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  document.documentElement.style.setProperty('--cj-carton', D.carton || '#e9d7b8');
  const est = {};                 // clave -> {p, o, n}
  D.prods.forEach(p => { est[p.s] = { o: 0, n: 0 }; });
  const lista = $('[data-cj-lista]');
  lista.innerHTML = D.prods.map(p => `<div class="cj-fila" data-s="${p.s}">
      <img src="${p.img}" alt="" loading="lazy">
      <div><b>${p.n}</b><small data-pr>${eur(p.opts[0].p)}</small>
      ${p.opts.length > 1 ? `<div class="cj-tam" role="group" aria-label="Tamaño">${p.opts.map((o, k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}">${o.n}</button>`).join('')}</div>` : `<div class="cj-tam"><small>${p.opts[0].n}</small></div>`}</div>
      <div class="cj-cant"><button type="button" data-m aria-label="Quitar uno" disabled>−</button><span data-c>0</span><button type="button" data-a aria-label="Añadir uno">+</button></div></div>`).join('');
  const cubo = $('.cj-dentro'), res = $('[data-cj-lineas]'), tot = $('[data-cj-total]'), barra = $('[data-cj-barra]'), env = $('[data-cj-env]'), btn = $('[data-cj-cesta]');
  const pos = [[6, 2, -8], [92, 30, 12], [50, 14, -3], [10, 40, 9], [94, 2, -14], [50, 46, 5], [2, 22, 14], [96, 16, -9], [28, 0, 6], [70, 44, -12], [30, 30, -6], [68, 4, 10]];
  const unidades = () => { const u = []; D.prods.forEach(p => { for (let i = 0; i < est[p.s].n; i++) u.push(p); }); return u; };
  let pintar = function (nuevo) {
    const u = unidades(); let total = 0; const filas = [];
    D.prods.forEach(p => { const e = est[p.s]; if (!e.n) return; const o = p.opts[e.o]; total += o.p * e.n; filas.push(`<li><span>${e.n} × ${p.n}${p.opts.length > 1 ? ' · ' + o.n.split(' · ')[0] : ''}</span><b>${eur(o.p * e.n)}</b></li>`); });
    res.innerHTML = filas.join('') || '<li><span>La caja está vacía. Elige tus cachopos.</span></li>';
    tot.textContent = eur(total);
    const f = D.envio ? Math.min(total / D.envio, 1) : 0; barra.style.width = (f * 100) + '%'; barra.parentNode.hidden = !D.envio;
    env.innerHTML = !D.envio ? (D.nota || '') : total >= D.envio ? '<b>Envío gratis a la Península conseguido.</b>' : `Te faltan <b>${eur(D.envio - total)}</b> para el envío gratis a la Península (compras de más de ${D.envio} €).`;
    btn.disabled = !u.length;
    // caja 3D: una miniatura por unidad (hasta 12)
    const ya = cubo.children.length, ver = u.slice(0, 12);
    if (nuevo && ver.length > ya) {
      const p = ver[ver.length - 1], im = document.createElement('img'); im.className = 'cj-it'; im.src = p.img; im.alt = '';
      const [x, y, r] = pos[(ver.length - 1) % pos.length]; im.style.left = x + 'px'; im.style.top = y + 'px'; im.style.transform = `rotateZ(${r}deg)`;
      cubo.appendChild(im);
      if (!T.quieto() && im.animate) im.animate([{ transform: `translateZ(190px) rotateZ(${r}deg)`, opacity: 0 }, { transform: `translateZ(0) rotateZ(${r}deg)`, opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.3,1.35,.5,1)' });
    }
    while (cubo.children.length > ver.length) cubo.removeChild(cubo.lastChild);
  };
  lista.addEventListener('click', e => {
    const fila = e.target.closest('.cj-fila'); if (!fila) return; const s = fila.dataset.s, p = D.prods.find(x => x.s === s), e0 = est[s];
    const t = e.target.closest('.cj-tam button'), a = e.target.closest('[data-a]'), m = e.target.closest('[data-m]');
    if (t) { e0.o = +t.dataset.k; fila.querySelectorAll('.cj-tam button').forEach(b => b.setAttribute('aria-pressed', b === t)); fila.querySelector('[data-pr]').textContent = eur(p.opts[e0.o].p); pintar(false); return; }
    if (a) { e0.n = Math.min(e0.n + 1, 9); pintar(true); } else if (m) { e0.n = Math.max(e0.n - 1, 0); pintar(false); } else return;
    fila.querySelector('[data-c]').textContent = e0.n; fila.classList.toggle('on', e0.n > 0); fila.querySelector('[data-m]').disabled = !e0.n;
  });
  btn.addEventListener('click', () => {
    D.prods.forEach(p => { const e = est[p.s]; if (!e.n) return; const o = p.opts[e.o];
      T.add({ id: p.s + '::' + o.n, nombre: p.n + (p.opts.length > 1 ? ' · ' + o.n : ''), img: p.img, precio: T.txtPrecio(o.p), cant: e.n }, btn);
      e.n = 0; const fila = lista.querySelector(`[data-s="${p.s}"]`); fila.querySelector('[data-c]').textContent = 0; fila.classList.remove('on'); fila.querySelector('[data-m]').disabled = true; });
    pintar(false);
  });
  // la caja se gira con el dedo o el ratón
  const caja = $('.cj-caja'), cu = $('.cj-cubo'); let ry = -26, rx = -52, x0 = null, y0 = 0;
  const aplica = () => { cu.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
  caja.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; caja.setPointerCapture(e.pointerId); });
  caja.addEventListener('pointermove', e => { if (x0 === null) return; ry += (e.clientX - x0) * .6; rx = Math.max(-70, Math.min(-12, rx - (e.clientY - y0) * .35)); x0 = e.clientX; y0 = e.clientY; aplica(); });
  ['pointerup', 'pointercancel'].forEach(ev => caja.addEventListener(ev, () => { x0 = null; }));
  if (!T.quieto() && !matchMedia('(pointer:coarse)').matches) { let t0 = 0; const gira = ts => { if (x0 === null) { ry += .12; aplica(); } requestAnimationFrame(gira); }; requestAnimationFrame(gira); }

  if (D.wa) {
    const acc = $('.cj-acc'), a = document.createElement('a');
    a.className = 'btn'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = D.wa_texto || 'Enviar por WhatsApp'; acc.appendChild(a);
    const monta = () => {
      const ls = []; let t = 0;
      D.prods.forEach((p) => { const e = est[p.s]; if (!e.n) return; const o = p.opts[e.o]; t += o.p * e.n; ls.push('- ' + e.n + ' x ' + p.n + (p.opts.length > 1 ? ' (' + o.n + ')' : '') + ': ' + eur(o.p * e.n)); });
      a.href = 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent((D.wa_saludo || 'Hola, quiero esto:') + '\n' + (ls.join('\n') || '(aún sin elegir)') + '\nTotal: ' + eur(t));
    };
    const pintar0 = pintar; pintar = function (n) { pintar0(n); monta(); }; monta();
  }
  pintar(false);
})();
