(() => {
  'use strict';
  const T = window.GGT, D = window.GK; if (!T || !D) return;
  const { $, $$, euro, esc, ruta, ICO, add, linea, quieto } = T;

  const antes = D.antes || {}, fp = $('.ficha-precio'), filaV = $('[data-variantes]');
  const bAdd = $('[data-anadir][data-slug]');
  if (bAdd && antes[bAdd.dataset.slug] && fp && filaV) {
    const lista = antes[bAdd.dataset.slug];
    const pon = k => { let s = $('s', fp); if (!s) { s = document.createElement('s'); fp.insertBefore(s, $('small', fp)); } s.textContent = lista[k] ? euro(lista[k]).replace(',00', '') : ''; };
    pon(0);
    filaV.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pon($$('button', filaV).indexOf(b)); });
  }

  const cont = $('[data-gk-ruta]'); if (!cont) return;
  const RAYO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 5 14h6l-1 8 9-13h-6z" fill="currentColor"/></svg>';
  const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const PLAN = [[1, 'Cada noche'], [3, 'Cada tres días'], [5, 'Una vez entre semana']];
  const st = { t: 0, km: 20, pl: 1, sel: null };
  const paso = (n, t, v, c) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${t}</span>${v}</h3>${c}</div>`;
  cont.innerHTML = `<div class="pz-in gk-in">
    <div class="pz-escenario-col"><div class="gk-esc">
      <div class="gk-cab"><p class="gk-nom"></p><p class="gk-dato"></p></div>
      <div class="gk-via" aria-hidden="true"><i class="gk-sol"></i><i class="gk-pal lejos"></i><i class="gk-pal"></i><i class="gk-suelo"></i><i class="gk-raya"></i><div class="gk-moto"><img alt=""></div></div>
      <div class="gk-semana"><p class="gk-frase" aria-live="polite"></p><ol class="gk-dias">${DIAS.map((d, i) => `<li><span class="gk-bat"><i></i><em>${RAYO}</em></span><b aria-hidden="true">${d}</b><span class="sr">${LARGO[i]}</span></li>`).join('')}</ol></div>
    </div></div>
    <div class="pz-pasos">
      ${paso(1, 'Qué te apetece llevar', '', `<div class="gk-tipos" role="group" aria-label="Tipo de vehículo">${D.tipos.map((t, k) => `<button type="button" class="gk-tipo" data-t="${k}" aria-pressed="false"><img src="${esc(ruta(t.img))}" alt="" loading="lazy"><b>${esc(t.n)}</b></button>`).join('')}</div>`)}
      ${paso(2, 'Tus kilómetros de cada día', '<span class="paso-val gk-km"></span>', '<input type="range" class="gk-rango" min="5" max="60" step="5" aria-label="Kilómetros al día">')}
      ${paso(3, 'Cuándo quieres enchufarla', '', `<div class="gk-plan" role="group" aria-label="Cuándo quieres enchufarla">${PLAN.map((p, k) => `<button type="button" data-pl="${k}" aria-pressed="false">${p[1]}</button>`).join('')}</div>`)}
      <p class="gk-n" aria-live="polite"></p><ul class="gk-res"></ul>
      <div class="resumen gk-resumen"><p class="res-total"><span></span><strong></strong></p><div class="gk-btns"><button type="button" class="btn acento" data-add>${ICO.bolsa}Añadir a la cesta</button><a class="btn borde">Ver la ficha</a></div><p class="res-nota">La autonomía es la máxima que da cada ficha. Con cuestas, frío, peso o más asistencia, baja.</p></div>
    </div></div>`;
  const R = $('.gk-rango', cont), moto = $('.gk-moto', cont), im = $('img', moto), via = $('.gk-via', cont);
  const dias = p => Math.floor(p.km / st.km);
  let lista = [];
  const semana = p => {
    let q = p.km, d0 = [];
    for (let i = 0; i < 7; i++) { let ray = false; if (q < st.km && st.km <= p.km) { q = p.km; ray = true; } q = Math.max(0, q - st.km); d0.push([q / p.km, ray]); }
    $$('.gk-dias li', cont).forEach((li, i) => {
      const [c, ray] = d0[i]; li.classList.toggle('carga', ray); li.classList.toggle('baja', c < 0.2);
      $('i', li).style.transform = `scaleY(${Math.max(0.04, c)})`; $('i', li).style.transitionDelay = quieto() ? '0s' : i * 70 + 'ms';
    });
    const n = dias(p);
    $('.gk-frase', cont).innerHTML = n >= 7 ? '<strong>Toda la semana</strong> con una carga' : n < 1 ? '<strong>No llega</strong> a tu recorrido con una carga' : `<strong>${n} ${n === 1 ? 'día' : 'días'}</strong> con una carga`;
  };
  const pintaVeh = entra => {
    const p = lista.find(x => x.s === st.sel) || lista[0]; if (!p) return; st.sel = p.s;
    $('.gk-nom', cont).textContent = p.n; $('.gk-dato', cont).textContent = [`Hasta ${p.km} km`, p.kg, p.bat].filter(Boolean).join(' · ');
    $('.gk-resumen .res-total span', cont).textContent = p.n; $('.gk-resumen .res-total strong', cont).textContent = (p.desde ? 'desde ' : '') + euro(p.pr);
    $('.gk-btns a', cont).href = p.u;
    $$('[data-s]', cont).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === p.s));
    via.classList.toggle('rueda', dias(p) >= 1);
    semana(p);
    if (im.dataset.s === p.s) return;
    const poner = () => { im.src = ruta(p.r); im.alt = p.n; im.dataset.s = p.s; moto.dataset.t = st.t; moto.classList.remove('sale'); if (!quieto()) { moto.classList.remove('entra'); void moto.offsetWidth; moto.classList.add('entra'); } };
    if (!entra || quieto()) poner(); else { moto.classList.add('sale'); setTimeout(poner, 380); }
  };
  const calcula = () => {
    const todos = D.v.filter(p => p.t === st.t), pide = PLAN[st.pl][0];
    let ok = todos.filter(p => dias(p) >= pide).sort((a, b) => a.pr - b.pr);
    const hay = ok.length;
    if (!hay) ok = [...todos].sort((a, b) => b.km - a.km).slice(0, 3);
    lista = ok;
    if (!lista.some(p => p.s === st.sel)) st.sel = lista[0].s;
    $('.gk-n', cont).textContent = hay ? (hay === 1 ? 'Solo una aguanta ese plan' : `${hay} aguantan ese plan, de menos a más precio`) : 'Ninguna aguanta tanto. Estas son las que más se acercan:';
    $('.gk-res', cont).innerHTML = lista.map(p => `<li><button type="button" data-s="${esc(p.s)}" aria-pressed="false"><span class="gk-rf"><img src="${esc(ruta(p.img))}" alt="" loading="lazy"></span><b>${esc(p.n)}</b><small>${p.km} km · ${euro(p.pr).replace(',00', '')}</small></button></li>`).join('');
    $('.gk-res', cont).scrollLeft = 0;
    $('.gk-km', cont).textContent = st.km + ' km'; R.value = st.km; R.style.setProperty('--p', (st.km - 5) / 55 * 100 + '%');
    via.style.setProperty('--vel', (3.4 - st.km / 60 * 2) + 's');
    $$('[data-t]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === st.t));
    $$('[data-pl]', cont).forEach(b => b.setAttribute('aria-pressed', +b.dataset.pl === st.pl));
    pintaVeh(true);
  };
  R.addEventListener('input', () => { st.km = +R.value; calcula(); });
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('gk-tipo')) { st.t = +b.dataset.t; st.sel = null; calcula(); }
    else if (b.dataset.pl != null) { st.pl = +b.dataset.pl; calcula(); }
    else if (b.dataset.s) { st.sel = b.dataset.s; pintaVeh(true); }
    else if (b.hasAttribute('data-add')) {
      const p = D.v.find(x => x.s === st.sel); if (!p) return;
      if (p.op) location.href = p.u; else add(linea({ s: p.s, n: p.n, img: p.img, pr: p.pr }, { v: null, x: [] }, 1), im);
    }
  });
  calcula();
})();
