(() => {
  'use strict';
  const T = window.GGT; if (!T) return;
  const { $, $$, euro, esc, ruta, ICO, add } = T;

  const vars = $('[data-variantes]');
  if (vars) {
    const sl = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const poner = () => { const h = decodeURIComponent(location.hash.slice(1)); if (!h) return; const b = $$('.gg-variante', vars).find(x => sl(x.dataset.nombre) === h); if (b) b.click(); };
    poner(); addEventListener('hashchange', poner);
  }

  const cont = $('[data-cye-lote]'), D = window.CYE;
  if (!cont || !D) return;
  const txt = v => v.toFixed(2).replace('.', ',');
  const P = Object.fromEntries(D.P.map(p => [p.k, p]));
  const pedido = +new URLSearchParams(location.search).get('lote');
  const st = { n: D.lotes.some(l => l.n === pedido) ? pedido : 3, talla: '', g: '', sel: [] };
  const lote = () => D.lotes.find(l => l.n === st.n);
  const tallas = [...new Set(D.P.flatMap(p => p.t))].sort();
  const paso = (n, t, c, v) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span>${v ? `<span class="paso-val" ${v}></span>` : ''}</h3>${c}</div>`;
  cont.innerHTML = `<div class="pz-in cye-in">
    <div class="pz-escenario-col"><div class="cye-esc">
      <div class="cye-esc-cab"><p class="cye-k" data-k></p><p class="cye-pr"><strong data-pr></strong><span data-cada></span></p></div>
      <ol class="cye-huecos" data-huecos></ol>
      <p class="cye-ahorro" data-ahorro aria-live="polite"></p>
      <div class="resumen"><p class="res-total"><span data-rt></span><strong data-total></strong></p><p class="res-nota" data-falta aria-live="polite"></p><button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir el lote a la cesta</button></div>
    </div></div>
    <div class="pz-pasos">
      ${paso(1, '¿Cuántos pantalones?', `<div class="cye-ns" data-ns role="group" aria-label="Cuántos pantalones">${D.lotes.map(l => `<button type="button" data-n="${l.n}"><b>${l.n}</b><span>${txt(l.p)} €</span><small>${txt(l.p / l.n)} € cada uno</small></button>`).join('')}</div>`)}
      ${paso(2, 'Tu talla', `<div class="chips" data-tallas role="group" aria-label="Tu talla">${tallas.map(t => `<button type="button" class="chip" aria-pressed="false" data-t="${t}">${t}</button>`).join('')}</div>`)}
      ${paso(3, 'Toca los que te gusten', `<div class="chips cye-gr" data-gr role="group" aria-label="Tipo de pantalón"><button type="button" class="chip on" aria-pressed="true" data-g="">Todos</button>${D.grupos.map(([k, v]) => `<button type="button" class="chip" aria-pressed="false" data-g="${k}">${esc(v)}</button>`).join('')}</div><div class="cye-lista" data-lista></div>`, 'data-van')}
    </div></div>`;
  const huecos = $('[data-huecos]', cont), lista = $('[data-lista]', cont), bAdd = $('[data-add]', cont), falta = $('[data-falta]', cont);
  const FANT = [2, 21, 10, 3, 6, 17];
  const listo = () => st.sel.length === st.n && st.sel.every(x => x.t);

  const pintarHuecos = nuevo => {
    huecos.dataset.n = st.n;
    huecos.innerHTML = Array.from({ length: st.n }, (_, i) => {
      const x = st.sel[i];
      if (!x) return `<li class="cye-hueco"><img src="${esc(ruta(D.P[FANT[i]].r))}" alt=""><span>Pantalón ${i + 1}</span></li>`;
      const p = P[x.k];
      return `<li class="cye-hueco lleno${i === nuevo ? ' cae' : ''}"><img src="${esc(ruta(p.r))}" alt=""><div class="cye-pie"><span class="cye-nom"><b>${esc(p.c)}</b>${esc(p.n)}</span><label><span class="sr">Talla de ${esc(p.n)} ${esc(p.c)}</span><select data-ts="${i}"${x.t ? '' : ' class="pend"'}><option value="">Talla</option>${p.t.map(t => `<option${t === x.t ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><button type="button" class="cye-x" data-x="${i}" aria-label="Quitar ${esc(p.n)} ${esc(p.c)}">${ICO.x}</button></li>`;
    }).join('');
  };
  const pintarLista = () => {
    lista.innerHTML = D.P.filter(p => !st.g || p.g === st.g).map(p => {
      const c = st.sel.filter(x => x.k === p.k).length;
      return `<button type="button" class="cye-p${c ? ' dentro' : ''}" data-k="${p.k}" aria-label="Añadir ${esc(p.n)} ${esc(p.c)} al lote"><span class="cye-pf"><img src="${esc(ruta(p.img))}" alt="" loading="lazy">${c ? `<i>${c}</i>` : ''}</span><b>${esc(p.c)}</b><small>${esc(p.n)}</small></button>`;
    }).join('');
  };
  const pintarTotales = () => {
    const l = lote(), v = st.sel.length, sueltos = st.sel.reduce((s, x) => s + P[x.k].p, 0);
    $('[data-k]', cont).textContent = `Lote de ${st.n} pantalones`;
    $('[data-pr]', cont).textContent = `${txt(l.p)} €`;
    $('[data-cada]', cont).textContent = `${txt(l.p / l.n)} € cada uno`;
    $('[data-rt]', cont).textContent = `Lote de ${st.n}`;
    $('[data-total]', cont).textContent = euro(l.p);
    $('[data-van]', cont).textContent = `${v} de ${st.n}`;
    $('[data-ahorro]', cont).innerHTML = v === st.n ? `Sueltos serían ${euro(sueltos)}. <b>Con el lote ahorras ${euro(sueltos - l.p)}</b>` : 'Envío gratis en península';
    const q = st.n - v, sin = st.sel.filter(x => !x.t).length;
    falta.textContent = q > 0 ? `Te ${q === 1 ? 'falta 1 pantalón' : `faltan ${q} pantalones`} para completar el lote.` : sin ? 'Elige la talla de cada pantalón.' : 'Lote completo, con IVA y envío gratis en península.';
    bAdd.classList.toggle('apagado', !listo());
    $$('[data-n]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === st.n));
    $$('[data-t]', cont).forEach(b => { const on = b.dataset.t === st.talla; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-g]', cont).forEach(b => { const on = b.dataset.g === st.g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  const todo = nuevo => { pintarHuecos(nuevo); pintarLista(); pintarTotales(); };

  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.n) { st.n = +d.n; st.sel = st.sel.slice(0, st.n); todo(); }
    else if (d.t) { st.talla = d.t; st.sel.forEach(x => { x.t = P[x.k].t.includes(d.t) ? d.t : ''; }); pintarHuecos(); pintarTotales(); }
    else if (d.g != null) { st.g = d.g; pintarLista(); pintarTotales(); lista.scrollTop = 0; }
    else if (d.k) {
      if (st.sel.length >= st.n) { falta.textContent = `El lote de ${st.n} ya está completo. Quita uno o pasa a un lote mayor.`; return; }
      const y = lista.scrollTop, x = lista.scrollLeft;
      st.sel.push({ k: d.k, t: P[d.k].t.includes(st.talla) ? st.talla : '' });
      todo(st.sel.length - 1); lista.scrollTop = y; lista.scrollLeft = x;
      const otra = $(`[data-k="${d.k}"]`, lista); if (otra) otra.focus({ preventScroll: true });
    }
    else if (d.x) { st.sel.splice(+d.x, 1); todo(); }
    else if (b === bAdd) {
      if (!listo()) { const s = $('select.pend', cont); if (st.sel.length === st.n && s) s.focus(); falta.classList.remove('salta'); void falta.offsetWidth; falta.classList.add('salta'); return; }
      const l = lote(), partes = st.sel.map(x => `${P[x.k].n} ${P[x.k].c} (${x.t})`);
      add({ id: `lote-de-${st.n}-pantalones::` + st.sel.map(x => x.k + x.t).join('+'), nombre: `Lote de ${st.n} pantalones: ${partes.join(', ')}`, img: l.img, precio: txt(l.p), cant: 1 }, huecos);
      st.sel = []; todo();
    }
  });
  cont.addEventListener('change', e => { const s = e.target.closest('[data-ts]'); if (!s) return; st.sel[+s.dataset.ts].t = s.value; s.classList.toggle('pend', !s.value); pintarTotales(); });
  todo();
})();
