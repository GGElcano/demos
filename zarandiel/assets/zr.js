(() => {
  'use strict';
  const T = window.GGT, D = window.ZR;
  if (!T || !D) return;
  const { $, $$, euro, esc, add, linea } = T;

  const kilos = g => (g < 1000 ? g + ' g' : (g / 1000).toFixed(2).replace(/0$/, '').replace(/\.0$/, '').replace('.', ',') + ' kg');
  const tarifa = (g, z) => D.tarifas[z][g <= 2000 ? 0 : g <= 10000 ? 1 : 2];

  // El envío que le toca a la cesta, según su peso (cajón de la cesta y página de la cesta)
  const envioCesta = () => {
    let c = [];
    try { c = JSON.parse(localStorage.getItem((window.GG || {}).clave) || '[]'); } catch (e) { return; }
    if (!c.length || c.some(x => !D.pesos[x.id])) return;
    const g = c.reduce((s, x) => s + D.pesos[x.id] * (x.cant || 1), 0);
    const txt = 'hasta ' + euro(tarifa(g, 'p')) + ' (Península, ' + kilos(g) + ')';
    $$('[data-envio], [data-cesta-pie] .c-tot p:nth-child(2) span:last-child').forEach(el => { if (el.textContent !== txt) el.textContent = txt; });
  };
  new MutationObserver(envioCesta).observe(document.body, { childList: true, subtree: true });
  envioCesta();

  const raiz = $('[data-zr]');
  if (!raiz) return;
  const F = D.formatos, tabla = $('[data-zr-piezas]', raiz), vacia = $('.zr-vacia', raiz);
  let puesto = D.inicio.slice(), zona = 'p';

  const encajar = () => {
    const n = puesto.length;
    let k = Math.min(1.9, Math.sqrt(7 / Math.max(n, 1)) * 1.3);
    const caja = tabla.parentElement;
    for (let i = 0; i < 34; i++) {
      tabla.style.setProperty('--k', k.toFixed(3));
      if (tabla.scrollHeight <= caja.clientHeight - 16) break;
      k *= 0.95;
    }
  };

  const totales = () => {
    const sub = puesto.reduce((s, id) => s + F[id].pr, 0), g = puesto.reduce((s, id) => s + F[id].g, 0);
    const env = g ? tarifa(g, zona) : 0;
    $('[data-zr-chapa]', raiz).textContent = puesto.length ? puesto.length + (puesto.length === 1 ? ' queso · ' : ' quesos · ') + kilos(g) : 'Tabla vacía';
    $('[data-zr-sub]', raiz).textContent = euro(sub);
    $('[data-zr-env]', raiz).textContent = g ? euro(env) : euro(0);
    $('[data-zr-total]', raiz).textContent = euro(sub + env);
    const tope = g <= 2000 ? 2000 : g <= 10000 ? 10000 : 0;
    $('[data-zr-falta]', raiz).innerHTML = !g ? 'Pon el primer queso y te decimos el envío.'
      : tope ? 'Te caben <b>' + kilos(tope - g) + '</b> más por el mismo envío.' : 'Ya estás en el último tramo: añadir más no sube el envío.';
    $('[data-zr-barra]', raiz).style.width = Math.min(100, g <= 2000 ? g / 2000 * 60 : 60 + (g - 2000) / 8000 * 40) + '%';
    $('[data-zr-anadir]', raiz).disabled = !puesto.length;
    const n = {};
    puesto.forEach(id => { n[id] = (n[id] || 0) + 1; });
    $$('[data-zr-add]', raiz).forEach(b => { const c = n[b.dataset.zrAdd] || 0; b.classList.toggle('on', !!c); $('i', b).textContent = c ? '×' + c : '+'; });
  };

  const ficha = (id, i) => {
    const f = F[id], li = document.createElement('li');
    li.style.setProperty('--w', f.ancho);
    li.innerHTML = '<button type="button" aria-label="Quitar ' + esc(f.n) + ' de la tabla"><img src="' + esc(f.rec) + '" alt="" width="' + f.w + '" height="' + f.h + '"><span>' + esc(f.corto) + '</span></button>';
    li.firstChild.addEventListener('click', () => { puesto.splice(puesto.indexOf(id), 1); li.remove(); vacia.hidden = !!puesto.length; totales(); encajar(); });
    $('img', li).addEventListener('load', encajar);
    return li;
  };

  const pintar = () => {
    tabla.innerHTML = '';
    puesto.forEach(id => tabla.appendChild(ficha(id)));
    vacia.hidden = !!puesto.length;
    totales();
    encajar();
  };

  $$('[data-zr-add]', raiz).forEach(b => b.addEventListener('click', () => {
    if (puesto.length >= 16) return;
    const id = b.dataset.zrAdd, li = ficha(id);
    li.className = 'cae';
    puesto.push(id);
    tabla.appendChild(li);
    vacia.hidden = true;
    totales();
    encajar();
  }));
  $$('[data-zr-combo]', raiz).forEach(b => b.addEventListener('click', () => {
    puesto = (D.combos[b.dataset.zrCombo] || []).slice();
    pintar();
    $$('li', tabla).forEach((li, i) => { li.className = 'cae'; li.style.animationDelay = i * 90 + 'ms'; });
  }));
  $$('[data-zr-zona]', raiz).forEach(b => b.addEventListener('click', () => {
    zona = b.dataset.zrZona;
    $$('[data-zr-zona]', raiz).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    totales();
  }));

  const alCarro = (id, cant, origen) => {
    const f = F[id];
    const p = { s: f.s, n: f.nombre, img: f.img, pr: f.pr, v: f.v ? { o: [{ n: f.v, p: f.pr, img: f.img }] } : null };
    add(linea(p, { v: f.v ? 0 : null, x: [] }, cant), origen);
  };
  $('[data-zr-anadir]', raiz).addEventListener('click', () => {
    const n = {};
    puesto.forEach(id => { n[id] = (n[id] || 0) + 1; });
    Object.keys(n).forEach((id, k) => setTimeout(() => alCarro(id, n[id], $$('img', tabla)[puesto.indexOf(id)]), k * 260));
  });
  const lote = $('[data-zr-lote]', raiz);
  if (lote) lote.addEventListener('click', () => alCarro(lote.dataset.zrLote, 1, $('.zr-lote img', raiz)));

  addEventListener('resize', encajar);
  pintar();
})();
