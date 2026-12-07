(() => {
  'use strict';
  const T = window.GGT, IX = window.DS_INDICE;
  if (!T || !IX) return;
  const { $, $$, esc, ruta } = T;
  const pref = (window.GG || {}).pref || '';
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const palabras = q => norm(q).split(/[^a-z0-9ñ]+/).filter(w => w.length > 1).map(w => (w.length > 4 ? w.replace(/(es|s)$/, '') : w));
  const VACIAS = new Set(['de', 'del', 'la', 'el', 'para', 'con', 'en', 'y', 'los', 'las']);
  const nombres = IX.map(x => norm(x[1]));
  const puntos = (i, pal) => {
    const n = nombres[i];
    if (!pal.every(w => n.includes(w))) return null;
    const pal0 = n.split(/[^a-z0-9ñ]+/).filter(w => w && !VACIAS.has(w));
    const p = pal[0];
    let s = pal0[0] && pal0[0].startsWith(p) ? 0 : (pal0.slice(0, 3).some(w => w.startsWith(p)) ? 1 : 2);
    if (/\bpara\b/.test(n.split(p)[0])) s = 3;
    return s * 100000 + i;
  };
  const buscar = q => {
    const pal = palabras(q);
    if (!pal.length) return [];
    const r = [];
    IX.forEach((x, i) => { const s = puntos(i, pal); if (s != null) r.push([s, i]); });
    return r.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  const form = $('form.buscar'), inp = form && $('input', form);
  if (form && inp) {
    const ul = document.createElement('ul');
    ul.className = 'bs-lista'; ul.id = 'bs-lista'; ul.hidden = true; ul.setAttribute('role', 'listbox');
    form.appendChild(ul);
    inp.setAttribute('aria-controls', 'bs-lista'); inp.setAttribute('aria-autocomplete', 'list');
    let sel = -1;
    const pintar = () => {
      const q = inp.value.trim();
      const res = q.length > 1 ? buscar(q) : [];
      sel = -1;
      if (!res.length) { ul.hidden = true; ul.innerHTML = ''; inp.setAttribute('aria-expanded', 'false'); return; }
      ul.innerHTML = res.slice(0, 7).map(i => { const x = IX[i]; return `<li role="option"><a href="${pref}producto/${esc(x[0])}.html"><img src="${esc(ruta(x[3]))}" alt=""><span>${esc(x[1])}<small>${esc(x[4])}</small></span><b>${esc(x[2])}</b></a></li>`; }).join('')
        + `<li><a class="bs-todo" href="${pref}tienda.html?q=${encodeURIComponent(q)}">Ver los ${res.length} resultados</a></li>`;
      ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
    };
    inp.addEventListener('input', pintar);
    inp.addEventListener('focus', () => { if (inp.value.trim().length > 1) pintar(); });
    inp.addEventListener('keydown', e => {
      const as = $$('a', ul);
      if (ul.hidden || !as.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
        as.forEach((a, k) => a.classList.toggle('on', k === sel));
      } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); location.href = as[sel].href; }
      else if (e.key === 'Escape') { ul.hidden = true; }
    });
    document.addEventListener('click', e => { if (!form.contains(e.target)) ul.hidden = true; });
  }
  const rej = $('[data-rejilla]');
  const q = new URLSearchParams(location.search).get('q');
  if (rej && q) {
    const pos = {};
    buscar(q).forEach((i, k) => { pos[IX[i][0]] = k; });
    const ts = $$('.tarjeta', rej);
    ts.sort((a, b) => (pos[a.dataset.slug] ?? 1e9) - (pos[b.dataset.slug] ?? 1e9)).forEach(t => rej.appendChild(t));
  }
})();
