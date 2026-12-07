(() => {
  'use strict';
  const T = window.GGT, A = window.ALVA;
  if (!T || !A) return;
  const { G, $, $$, euro, esc, ruta, clamp, ICO, add, linea } = T;
  const cont = $('[data-alva-conf]');
  if (!cont) return;
  const P = A.P, TALLAS = A.tallas;
  const LS = 'alva-pedido-mes';
  const tallaDe = n => { const m = /(?:^|\s|talla\s*)(XXL|XL|XS|S|M|L)\b/i.exec(n || ''); return m ? m[1].toUpperCase() : null; };
  const opsTalla = p => (p.v && /talla/i.test(p.v.t)) ? p.v.o.map((o, k) => ({ k, t: tallaDe(o.n), st: o.st !== false })).filter(o => o.t) : [];

  let st = { sec: 0, n: 1, tallas: ['M'], cada: false, cant: {}, extra: {}, quita: {} };
  try { const g = JSON.parse(localStorage.getItem(LS) || 'null'); if (g && A.sectores[g.sec]) st.guardado = g; } catch (e) { }

  const sec = () => A.sectores[st.sec];
  const paso = (nm, tit, val, cuerpo) => `<div class="paso"><h3><b>${nm}</b><span class="paso-tit">${esc(tit)}</span>${val != null ? `<span class="paso-val" data-val>${esc(val)}</span>` : ''}</h3>${cuerpo}</div>`;

  cont.innerHTML = `<div class="pz-in al-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario pz-esc al-esc">
        <div class="al-cab"><p class="al-num"><b data-al-n>1</b> <span data-al-u>gabinete</span></p><p class="al-sec" data-al-sec></p></div>
        <div class="caja"><span class="caja-fondo"></span><ul class="caja-items" data-caja></ul></div>
        <div class="envio-barra" data-barra><p></p><span><i></i></span></div>
      </div>
      <div class="al-pack" data-pack></div>
    </div>
    <div class="pz-pasos">
      <div class="al-guardado" data-guardado hidden></div>
      ${paso(1, '¿Qué negocio tienes?', null, `<div class="chips" data-secs>${A.sectores.map((s, k) => `<button type="button" class="chip${k === 0 ? ' on' : ''}" aria-pressed="${k === 0}" data-k="${k}">${esc(s.n)}</button>`).join('')}</div>`)}
      ${paso(2, '¿Cuántos tienes?', '', `<div class="al-n"><div class="cant" data-cant-n><button type="button" data-d="-1" aria-label="Uno menos">&minus;</button><input value="1" inputmode="numeric" aria-label="Número de gabinetes o puestos"><button type="button" data-d="1" aria-label="Uno más">+</button></div><span class="al-n-txt" data-n-txt></span></div>`)}
      ${paso(3, 'Talla de guantes de tu equipo', '', `<div class="chips" data-tallas role="group" aria-label="Tallas de guantes">${TALLAS.map(t => `<button type="button" class="chip" aria-pressed="false" data-t="${t}">${t}</button>`).join('')}</div><p class="al-ayuda">Marca varias si tu equipo usa tallas distintas: las cajas se reparten entre ellas.</p>`)}
      ${paso(4, 'Tu pedido', '', `<ul class="al-lineas" data-lineas></ul><p class="al-ayuda" data-base></p><p class="al-mas-t">Añade más de la tienda</p><div class="al-extras" data-extras></div>`)}
      ${paso(5, '¿Cada cuánto?', null, `<div class="chips" data-cada><button type="button" class="chip on" aria-pressed="true" data-c="0">Solo esta vez</button><button type="button" class="chip" aria-pressed="false" data-c="1">Cada mes</button></div><p class="al-ayuda" data-cada-txt>Pide hoy y listo.</p>`)}
      <div class="resumen">
        <p class="res-total"><span>Total del pedido</span><strong data-total>0,00 €</strong></p>
        <p class="res-nota" data-nota></p>
        <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Pasar el pedido a la cesta</button>
      </div>
    </div></div>`;

  const lineas = () => {
    const s = sec(), out = [];
    s.lineas.forEach((l, i) => {
      const p = P[l.s]; if (!p) return;
      const base = l.por === 'g' ? l.c * st.n : l.c;
      const id = 'b' + i;
      const ops = opsTalla(p);
      if (ops.length) {
        const cands = [l.s, ...(l.alt || [])].map(s => P[s]).filter(Boolean);
        const usar = [], agotadas = [];
        st.tallas.forEach(t => {
          let hit = null;
          for (const q of cands) { const o = opsTalla(q).find(o => o.t === t && o.st); if (o) { hit = { q, o }; break; } }
          if (hit) usar.push(hit); else agotadas.push(t);
        });
        if (!usar.length) { const o = ops.find(o => o.st); if (o) usar.push({ q: p, o }); }
        const porT = Math.ceil(base / Math.max(1, usar.length));
        usar.forEach(({ q, o }) => {
          const k = id + ':' + o.t;
          if (st.quita[k]) return;
          out.push({ k, p: q, v: o.k, talla: o.t, g: l.g, cant: st.cant[k] != null ? st.cant[k] : porT });
        });
        if (agotadas.length) out.push({ k: id + ':aviso', aviso: `${p.n}: talla ${agotadas.join(' y ')} agotada en la tienda`, g: l.g, cant: 1 });
      } else {
        if (st.quita[id]) return;
        out.push({ k: id, p, v: p.v ? 0 : null, g: l.g, cant: st.cant[id] != null ? st.cant[id] : base });
      }
    });
    Object.keys(st.extra).forEach(sl => { if (P[sl] && st.extra[sl] > 0) out.push({ k: 'x:' + sl, p: P[sl], v: P[sl].v ? 0 : null, g: 'Añadido', cant: st.extra[sl], extra: true }); });
    return out.filter(x => x.cant > 0);
  };
  const reales = L => L.filter(x => !x.aviso);
  const precio = x => (x.v != null && x.p.v && x.p.v.o[x.v].p != null ? x.p.v.o[x.v].p : x.p.pr) || 0;

  const pintar = () => {
    const s = sec(), T0 = lineas(), L = reales(T0);
    const tot = L.reduce((a, x) => a + precio(x) * x.cant, 0);
    $('[data-al-n]', cont).textContent = st.n;
    $('[data-al-u]', cont).textContent = st.n === 1 ? s.u1 : s.un;
    $('[data-al-sec]', cont).textContent = s.n;
    $('[data-cant-n] input', cont).value = st.n;
    $('[data-cant-n] input', cont).setAttribute('aria-label', 'Número de ' + s.un);
    const p2 = $('[data-cant-n]', cont).closest('.paso');
    $('.paso-tit', p2).textContent = s.pregunta;
    $('[data-val]', p2).textContent = st.n + ' ' + (st.n === 1 ? s.u1 : s.un);
    $('[data-n-txt]', cont).textContent = s.ayuda_n;
    const p3 = $('[data-tallas]', cont).closest('.paso');
    $('[data-val]', p3).textContent = st.tallas.join(', ');
    $$('[data-tallas] .chip', cont).forEach(b => { const on = st.tallas.includes(b.dataset.t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    let h = '', gAnt = '';
    T0.forEach(x => {
      if (x.g !== gAnt) { h += `<li class="al-g">${esc(x.g)}</li>`; gAnt = x.g; }
      if (x.aviso) { h += `<li class="al-aviso">${esc(x.aviso)}</li>`; return; }
      h += `<li class="al-l" data-k="${esc(x.k)}"><img src="${esc(ruta(x.p.img))}" alt="" loading="lazy"><span class="al-l-n"><a href="${esc(ruta(x.p.u))}">${esc(x.p.n)}</a>${x.talla ? ` <em>Talla ${esc(x.talla)}</em>` : ''}<small>${euro(precio(x))} / ud.</small></span>
        <span class="cant sm"><button type="button" data-d="-1" aria-label="Una menos de ${esc(x.p.n)}">&minus;</button><input value="${x.cant}" inputmode="numeric" aria-label="Cantidad de ${esc(x.p.n)}"><button type="button" data-d="1" aria-label="Una más de ${esc(x.p.n)}">+</button></span>
        <b>${euro(precio(x) * x.cant)}</b></li>`;
    });
    $('[data-lineas]', cont).innerHTML = h || '<li class="al-vacio">Tu pedido está vacío: añade algo de abajo.</li>';
    $('[data-base]', cont).textContent = s.base;
    const p4 = $('[data-lineas]', cont).closest('.paso');
    $('[data-val]', p4).textContent = L.reduce((a, x) => a + x.cant, 0) + ' uds.';
    $('[data-extras]', cont).innerHTML = s.extras.filter(sl => P[sl]).map(sl => `<button type="button" class="al-x${st.extra[sl] ? ' dentro' : ''}" data-x="${esc(sl)}" aria-label="Añadir ${esc(P[sl].n)}"><img src="${esc(ruta(P[sl].img))}" alt="" loading="lazy"><span>${esc(P[sl].n)}</span><b>${euro(P[sl].v && P[sl].v.o[0].p != null ? P[sl].v.o[0].p : P[sl].pr)}</b><i aria-hidden="true">${st.extra[sl] || '+'}</i></button>`).join('');
    const u = []; L.forEach(x => { for (let j = 0; j < Math.min(x.cant, 2) && u.length < 12; j++) u.push(x.p); });
    $('[data-caja]', cont).innerHTML = u.map(p => `<li class="${p.r ? '' : 'foto'}"><img src="${esc(ruta(p.r ? p.r.src : p.img))}" alt=""></li>`).join('');
    $('[data-total]', cont).textContent = euro(tot);
    const gratis = tot >= A.gratis;
    $('[data-nota]', cont).textContent = `${G.iva || 'IVA incluido'} · Envío ${gratis ? 'gratis' : euro(A.envio) + ' (gratis desde ' + euro(A.gratis) + ')'}`;
    const b = $('[data-barra]', cont), f = A.gratis - tot;
    $('p', b).innerHTML = f > 0 ? `Te faltan <b>${euro(f)}</b> para el envío gratis` : '<b>Tu pedido va con envío gratis</b>';
    $('i', b).style.width = clamp(tot / A.gratis * 100, 0, 100) + '%';
    $('[data-add]', cont).disabled = !L.length;
    $('[data-add]', cont).innerHTML = ICO.bolsa + (st.cada ? 'Guardar y pasar a la cesta' : 'Pasar el pedido a la cesta');
    $('[data-cada-txt]', cont).textContent = st.cada
      ? 'Lo guardamos como tu pedido del mes: el mes que viene lo repites desde aquí con un toque, con las mismas tallas.'
      : 'Pide hoy y listo.';
    const pk = s.pack && P[s.pack.s];
    $('[data-pack]', cont).innerHTML = pk ? `<img src="${esc(ruta(pk.img))}" alt="" loading="lazy"><div><p class="al-pack-k">O el pack de tu sector, ya hecho</p><h3><a href="${esc(ruta(pk.u))}">${esc(pk.n)}</a></h3><p class="al-pack-d">${esc(s.pack.txt)}</p>
      <p class="al-pack-p"><b>${euro(pk.pr)}</b>${pk.x ? `<span>Guantes talla ${esc(st.tallas[0])}</span>` : ''}</p><button type="button" class="btn borde sm" data-add-pack>${ICO.bolsa}Añadir el pack</button></div>` : '';
    const bp = $('[data-add-pack]', cont);
    if (bp) bp.onclick = () => add(linea(pk, { v: null, x: pk.x ? [st.tallas[0]] : [] }, 1), $('.al-pack img', cont));
    const gd = $('[data-guardado]', cont);
    if (st.guardado) {
      const g = st.guardado;
      gd.hidden = false;
      gd.innerHTML = `<p><b>Tu pedido del mes</b> · ${esc(A.sectores[g.sec].n)}, ${g.n} ${esc(g.n === 1 ? A.sectores[g.sec].u1 : A.sectores[g.sec].un)} · ${esc(g.total)}</p><button type="button" class="btn acento sm" data-repetir>Repetir mi pedido</button>`;
      $('[data-repetir]', gd).onclick = () => { Object.assign(st, JSON.parse(JSON.stringify(g.st))); marcarSec(); pintar(); pasar(); };
    } else gd.hidden = true;
  };

  const marcarSec = () => $$('[data-secs] .chip', cont).forEach(b => { const on = +b.dataset.k === st.sec; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('[data-secs]', cont).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; st.sec = +b.dataset.k; st.cant = {}; st.extra = {}; st.quita = {}; marcarSec(); pintar(); });
  const nCont = $('[data-cant-n]', cont), nInp = $('input', nCont);
  const ponerN = v => { st.n = clamp(v, 1, 30); st.cant = {}; pintar(); };
  $$('[data-d]', nCont).forEach(b => b.addEventListener('click', () => ponerN((parseInt(nInp.value, 10) || 1) + +b.dataset.d)));
  nInp.addEventListener('change', () => ponerN(parseInt(nInp.value, 10) || 1));
  $('[data-tallas]', cont).addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const t = b.dataset.t, i = st.tallas.indexOf(t);
    if (i >= 0) { if (st.tallas.length > 1) st.tallas.splice(i, 1); } else st.tallas.push(t);
    st.tallas.sort((a, c) => TALLAS.indexOf(a) - TALLAS.indexOf(c));
    Object.keys(st.cant).forEach(k => { if (k.includes(':')) delete st.cant[k]; });
    pintar();
  });
  $('[data-lineas]', cont).addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const li = b.closest('[data-k]'), k = li.dataset.k, inp = $('input', li);
    const v = clamp((parseInt(inp.value, 10) || 0) + +b.dataset.d, 0, 999);
    if (k.startsWith('x:')) { st.extra[k.slice(2)] = v; } else if (v === 0) { st.quita[k] = true; } else st.cant[k] = v;
    pintar();
  });
  $('[data-lineas]', cont).addEventListener('change', e => {
    const inp = e.target.closest('input'); if (!inp) return;
    const k = inp.closest('[data-k]').dataset.k, v = clamp(parseInt(inp.value, 10) || 0, 0, 999);
    if (k.startsWith('x:')) st.extra[k.slice(2)] = v; else if (v === 0) st.quita[k] = true; else st.cant[k] = v;
    pintar();
  });
  $('[data-extras]', cont).addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; st.extra[b.dataset.x] = (st.extra[b.dataset.x] || 0) + 1; pintar(); });
  $('[data-cada]', cont).addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st.cada = b.dataset.c === '1';
    $$('.chip', b.parentNode).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    pintar();
  });
  const pasar = () => {
    const L = reales(lineas()), caja = $('.caja', cont);
    L.forEach((x, k) => setTimeout(() => add(linea(x.p, { v: x.v, x: [] }, x.cant), caja), k * 200));
  };
  $('[data-add]', cont).addEventListener('click', () => {
    if (st.cada) {
      const g = { sec: st.sec, n: st.n, total: $('[data-total]', cont).textContent, st: { sec: st.sec, n: st.n, tallas: st.tallas.slice(), cada: true, cant: st.cant, extra: st.extra, quita: st.quita } };
      try { localStorage.setItem(LS, JSON.stringify(g)); } catch (e) { }
      st.guardado = g;
    }
    pasar();
    pintar();
  });
  const desdeHash = () => { const m = /^#pieza-(\w+)/.exec(location.hash); if (!m) return; const k = A.sectores.findIndex(s => s.k === m[1]); if (k >= 0) { st.sec = k; st.cant = {}; st.extra = {}; st.quita = {}; marcarSec(); pintar(); } };
  addEventListener('hashchange', desdeHash);
  pintar(); desdeHash();
})();
