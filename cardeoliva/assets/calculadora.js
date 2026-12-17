/* CardeOliva · ¿Cuánto aceite gastáis en casa? Recomienda el formato que mejor encaja y cuánto dura cada uno.
   Productos, fotos y precios reales del catálogo. Consumo orientativo. */
(() => {
  'use strict';
  const T = window.GGT; if (!T) return;
  const { G, $, $$, euro, esc, ruta, add, linea } = T;
  const cont = document.getElementById('calcAceite'); if (!cont) return;
  const F = [
    { s: 'aceite-de-oliva-virgen-extra-2l', l: 2, et: 'Garrafa 2 L' },
    { s: 'aceite-de-oliva-virgen-extra', l: 5, et: 'Garrafa 5 L' },
    { s: 'caja-12l', l: 12, et: 'Caja 12 L' },
    { s: 'caja-15l', l: 15, et: 'Caja 15 L' },
  ].filter(f => G.P[f.s]).map(f => ({ ...f, p: G.P[f.s] }));
  if (!F.length) return;
  const USOS = [['poco', 'Ensaladas y tostadas', 0.4], ['normal', 'Guisos y algo de fritura', 0.7], ['mucho', 'Freímos a menudo', 1.1]];
  let pers = 3, uso = 'normal';
  const chip = (k, n, on, attr) => `<button type="button" class="chip${on ? ' on' : ''}" data-${attr}="${k}" aria-pressed="${on}">${esc(n)}</button>`;
  cont.innerHTML = `<div class="ca">
    <div class="ca-form">
      <div class="ca-paso"><h3><b>1</b> ¿Cuántos sois en casa?</h3><div class="ca-chips" data-g="p">${[1, 2, 3, 4, 5, 6].map(n => chip(n, n === 6 ? '6 o más' : String(n), n === pers, 'p')).join('')}</div></div>
      <div class="ca-paso"><h3><b>2</b> ¿Cómo cocináis?</h3><div class="ca-chips" data-g="u">${USOS.map(([k, n]) => chip(k, n, k === uso, 'u')).join('')}</div></div>
      <div class="ca-res" aria-live="polite"><p class="ca-gasto"></p><p class="ca-rec"></p><button type="button" class="btn acento ancho ca-add"></button><p class="ca-nota">Cálculo orientativo. Si tienes dudas, escríbenos por WhatsApp y te aconsejamos.</p></div>
    </div>
    <ul class="ca-formatos">${F.map((f, i) => `<li class="ca-f" data-i="${i}"><a href="${esc(f.p.u)}" class="ca-img"><img src="${esc(ruta(f.p.img))}" alt="${esc(f.p.n)}" loading="lazy"></a>
      <div class="ca-f-txt"><span class="ca-et">${esc(f.et)}</span><span class="ca-pr">${esc(f.p.pt)}</span></div>
      <div class="ca-barra"><i></i></div><span class="ca-dura"></span><span class="ca-sello">Para vosotros</span></li>`).join('')}</ul>
  </div>`;
  const mesesTxt = m => m < 1 ? 'menos de un mes' : m < 1.5 ? 'cerca de un mes' : m >= 12 ? 'más de un año' : `unos ${Math.round(m)} meses`;
  function pintar() {
    const lm = pers * USOS.find(u => u[0] === uso)[2];
    // el que dure entre 2 y 6 meses; si ninguno, el más grande o el más pequeño
    let r = F.findIndex(f => f.l / lm >= 2.5); if (r < 0) r = F.length - 1;
    $('.ca-gasto', cont).innerHTML = `Gastáis unos <b>${lm.toFixed(1).replace('.', ',')} litros al mes</b>.`;
    $('.ca-rec', cont).innerHTML = `Os encaja la <b>${esc(F[r].et.replace(/^./, c => c.toLowerCase()))}</b>: os dura ${mesesTxt(F[r].l / lm)} y no os quedáis sin aceite a mitad de mes.`;
    const b = $('.ca-add', cont); b.textContent = `Añadir ${F[r].et.replace(/^./, c => c.toLowerCase())} · ${F[r].p.pt}`; b.dataset.i = r;
    const max = Math.max(...F.map(f => f.l / lm), 6);
    $$('.ca-f', cont).forEach((li, i) => {
      const m = F[i].l / lm; li.classList.toggle('rec', i === r);
      $('.ca-barra i', li).style.width = `${Math.min(100, (m / max) * 100)}%`;
      $('.ca-dura', li).textContent = `Os dura ${mesesTxt(m)}`;
    });
  }
  cont.addEventListener('click', e => {
    const c = e.target.closest('.chip'); 
    if (c) { if (c.dataset.p) pers = +c.dataset.p; if (c.dataset.u) uso = c.dataset.u;
      $$('.chip', c.parentNode).forEach(x => { const s = x === c; x.classList.toggle('on', s); x.setAttribute('aria-pressed', s); }); pintar(); return; }
    const b = e.target.closest('.ca-add'); if (b) { const f = F[+b.dataset.i]; add(linea(f.p, { v: null, x: [] }, 1), $(`.ca-f[data-i="${b.dataset.i}"] img`, cont)); }
  });
  pintar();
})();
