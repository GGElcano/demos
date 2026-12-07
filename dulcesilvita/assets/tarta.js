(() => {
  'use strict';
  const T = window.GGT, D = window.TARTA;
  if (!T || !D) return;
  const { $, $$, euro, esc, ruta, clamp, ICO, add } = T;
  const cont = $('[data-tarta]');
  if (!cont) return;
  const P = D.P;
  const forma = k => D.formas.find(f => f.k === k);
  const color = n => D.colores.find(c => c.n === n) || D.colores[0];

  const st = { forma: D.formas[0].k, pisos: 1, base: D.formas[0].def, col: [D.col_def, D.col_def, D.col_def], piso: -1, deco: new Set(D.deco_def || []), grupo: 0, util: {}, cant: {}, quita: {} };
  D.utiles.forEach(u => { st.util[u.s] = !!u.on; });
  const cadena = (f, base, n) => {
    const t = [base];
    for (let i = 1; i < n; i++) {
      const ant = t[i - 1];
      const ok = f.tam.map(x => x.d).filter(d => d <= ant - 4 && d >= ant - 10).sort((a, b) => b - a);
      if (!ok.length) return null;
      t.push(ok[0]);
    }
    return t;
  };
  const basesPosibles = (f, n) => f.tam.filter(x => x.mostrar !== false && cadena(f, x.d, n)).map(x => x.d);
  const tam = (f, d) => f.tam.find(x => x.d === d);
  const pisosDe = () => cadena(forma(st.forma), st.base, st.pisos) || [st.base];
  const gramos = (f, d) => {
    const L = d + 2 * f.h + 4;
    const area = f.k === 'redonda' ? Math.PI * (L / 2) ** 2 : (f.k === 'corazon' ? 0.85 * L * L : L * L);
    return Math.ceil(area * 0.3 * 1.5 / 10) * 10;
  };
  const packs = (c, g) => {
    const ps = c.packs.filter(p => P[p.s] && P[p.s].ok !== false);
    if (!ps.length) return [];
    let mejor = null;
    const prueba = (i, rest, usado, coste) => {
      if (rest <= 0) { if (!mejor || coste < mejor.coste - 1e-6) mejor = { coste, usado: usado.slice() }; return; }
      if (i >= ps.length) return;
      const p = ps[i], max = Math.ceil(rest / p.g);
      for (let k = max; k >= 0; k--) { usado.push([p, k]); prueba(i + 1, rest - k * p.g, usado, coste + k * P[p.s].pr); usado.pop(); }
    };
    prueba(0, g, [], 0);
    return mejor ? mejor.usado.filter(([, k]) => k > 0).map(([p, k]) => ({ s: p.s, cant: k })) : [];
  };
  const lineas = () => {
    const f = forma(st.forma), ts = pisosDe(), out = [];
    const meter = (g, s, cant, extra = {}) => {
      if (!s || !P[s] || cant <= 0) return;
      const ya = out.find(x => x.s === s);
      if (ya) { ya.cant += cant; return; }
      out.push(Object.assign({ g, s, cant }, extra));
    };
    ts.forEach(d => meter('Moldes', (tam(f, d) || {}).molde, 1));
    ts.forEach((d, i) => { const t = tam(f, d) || {}; meter('Bases y pilares', i === 0 ? (t.drum || t.base) : t.base, 1); });
    if (ts.length > 1) meter('Bases y pilares', D.pilares, ts.length - 1, { nota: 'un juego de 4 por cada piso de arriba' });
    const porColor = {};
    ts.forEach((d, i) => { const n = st.col[i]; porColor[n] = (porColor[n] || 0) + gramos(f, d); });
    Object.keys(porColor).forEach(n => packs(color(n), porColor[n]).forEach(p => meter('Fondant', p.s, p.cant, { nota: `${porColor[n]} g para ${ts.filter((d, i) => st.col[i] === n).length > 1 ? 'los pisos' : 'el piso'} en ${n.toLowerCase()}` })));
    st.deco.forEach(s => meter('Decoración', s, 1));
    D.utiles.forEach(u => { if (st.util[u.s]) meter(u.g || 'Utensilios', u.s, u.por_piso ? Math.ceil(ts.length * u.por_piso) : 1); });
    return out.filter(x => !st.quita[x.s]).map(x => Object.assign(x, { cant: st.cant[x.s] != null ? st.cant[x.s] : x.cant })).filter(x => x.cant > 0);
  };
  const mezcla = (h, t, w = '#ffffff') => {
    const a = parseInt(h.slice(1), 16), b = parseInt(w.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  };
  const corazon = (cx, cy, w, k) => {
    const s = w / 2, h = w * k;
    const y = v => cy + v * h;
    return `M${cx},${y(.62)} C${cx - s * .55},${y(.3)} ${cx - s * 1.08},${y(.05)} ${cx - s * .98},${y(-.3)} C${cx - s * .9},${y(-.62)} ${cx - s * .35},${y(-.7)} ${cx},${y(-.38)} C${cx + s * .35},${y(-.7)} ${cx + s * .9},${y(-.62)} ${cx + s * .98},${y(-.3)} C${cx + s * 1.08},${y(.05)} ${cx + s * .55},${y(.3)} ${cx},${y(.62)} Z`;
  };
  let semilla = 7;
  const azar = () => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
  const dibujar = () => {
    const f = forma(st.forma), ts = pisosDe();
    const W = 420, H0 = 400, K = 0.17;
    const t0 = tam(f, ts[0]) || {};
    const dDrum = t0.drum_d || ts[0] + 8;
    const esc_ = Math.min(300 / dDrum, 11);
    const hP = f.h * esc_ * 1.25;
    const altoTotal = ts.length * hP;
    let y = Math.min(H0 - 40, 140 + altoTotal + (ts.length === 1 ? 30 : 0));
    const cx = W / 2;
    let svg = `<defs><linearGradient id="tz-lado" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
      <radialGradient id="tz-sombra"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
    const wD = dDrum * esc_;
    svg += `<ellipse cx="${cx}" cy="${y + 16}" rx="${wD * .62}" ry="${wD * .12}" fill="url(#tz-sombra)"/>`;
    const plato = '#d9d6d0', platoTop = '#efede9';
    if (f.k === 'redonda') svg += `<path d="M${cx - wD / 2},${y} v7 a${wD / 2},${wD * K} 0 0 0 ${wD},0 v-7 Z" fill="${plato}"/><ellipse cx="${cx}" cy="${y}" rx="${wD / 2}" ry="${wD * K}" fill="${platoTop}"/>`;
    else if (f.k === 'cuadrada') svg += `<rect x="${cx - wD / 2}" y="${y + wD * K}" width="${wD}" height="7" fill="${plato}"/><rect x="${cx - wD / 2}" y="${y - wD * K}" width="${wD}" height="${wD * K * 2}" fill="${platoTop}"/>`;
    else { for (let k = 7; k > 0; k--) svg += `<path d="${corazon(cx, y + k, wD, K * 2)}" fill="${plato}"/>`; svg += `<path d="${corazon(cx, y, wD, K * 2)}" fill="${platoTop}"/>`; }
    const tops = [];
    ts.forEach((d, i) => {
      const w = d * esc_, c = color(st.col[i]).hex, cTop = mezcla(c, .14), cBor = mezcla(c, .25, '#000000');
      const yb = y, yt = y - hP;
      if (f.k === 'redonda') {
        const rx = w / 2, ry = w * K;
        svg += `<path d="M${cx - rx},${yt} V${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} V${yt} Z" fill="${c}"/><path d="M${cx - rx},${yt} V${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} V${yt} Z" fill="url(#tz-lado)"/>`;
        svg += `<ellipse cx="${cx}" cy="${yt}" rx="${rx}" ry="${ry}" fill="${cTop}"/><path d="M${cx - rx},${yt} A${rx},${ry} 0 0 0 ${cx + rx},${yt}" fill="none" stroke="${cBor}" stroke-opacity=".25" stroke-width="1.2"/>`;
        tops.push({ y: yt, w, ry, yb, rx });
      } else if (f.k === 'cuadrada') {
        const ry = w * K;
        svg += `<rect x="${cx - w / 2}" y="${yt + ry}" width="${w}" height="${hP}" fill="${c}"/><rect x="${cx - w / 2}" y="${yt + ry}" width="${w}" height="${hP}" fill="url(#tz-lado)"/>`;
        svg += `<rect x="${cx - w / 2}" y="${yt - ry}" width="${w}" height="${ry * 2}" fill="${cTop}"/><line x1="${cx - w / 2}" x2="${cx + w / 2}" y1="${yt + ry}" y2="${yt + ry}" stroke="${cBor}" stroke-opacity=".3"/>`;
        tops.push({ y: yt, w, ry, yb: yb + ry, rx: w / 2, recta: true });
      } else {
        for (let k = Math.round(hP); k > 0; k -= 2) svg += `<path d="${corazon(cx, yt + k, w, K * 2)}" fill="${mezcla(c, .08 + .1 * (k / hP), '#000000')}"/>`;
        svg += `<path d="${corazon(cx, yt, w, K * 2)}" fill="${cTop}"/>`;
        tops.push({ y: yt, w, ry: w * K, yb, rx: w / 2 });
      }
      y = yt;
    });
    const dec = [...st.deco].map(s => ({ s, p: P[s] })).filter(x => x.p);
    semilla = 7;
    dec.filter(x => x.p.t === 'perlas').forEach((x, j) => {
      const col = x.p.hex || '#f4f1ea';
      tops.forEach(tp => {
        const n = Math.max(10, Math.round(tp.w / 11));
        for (let k = 0; k <= n; k++) {
          const a = Math.PI * k / n;
          const px = tp.recta ? cx - tp.rx + (2 * tp.rx) * (k / n) : cx - tp.rx * Math.cos(a);
          const py = tp.recta ? tp.yb - 3 - j * 7 : tp.yb + tp.ry * Math.sin(a) - 3 - j * 7;
          svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.6" fill="${col}" stroke="#000" stroke-opacity=".12"/>`;
        }
      });
    });
    const sprink = dec.filter(x => x.p.t === 'sprinkles');
    if (sprink.length) {
      const pal = sprink.flatMap(x => x.p.pal || ['#f48fb1', '#fff59d', '#81d4fa', '#ffffff', '#a5d6a7']);
      tops.forEach(tp => {
        for (let k = 0; k < Math.round(tp.w / 5); k++) {
          const a = azar() * Math.PI * 2, r = Math.sqrt(azar()) * .86;
          const px = cx + Math.cos(a) * tp.rx * r, py = tp.y + Math.sin(a) * tp.ry * r;
          svg += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="5" height="2" rx="1" fill="${pal[k % pal.length]}" transform="rotate(${Math.round(azar() * 180)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
        }
      });
    }
    if (dec.some(x => x.p.t === 'purpurina')) {
      tops.forEach(tp => { for (let k = 0; k < Math.round(tp.w / 9); k++) { const px = cx - tp.rx + azar() * tp.rx * 2, py = tp.y + azar() * (tp.yb - tp.y); svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.8 + azar() * 1.4).toFixed(1)}" fill="#fff" opacity=".85"/>`; } });
    }
    const arriba = tops[tops.length - 1];
    const fotos = dec.filter(x => ['topper', 'flores', 'figura', 'velas'].includes(x.p.t) && x.p.r);
    const sitio = { topper: [0, 1.0], figura: [0.42, 0.62], flores: [-0.46, 0.5], velas: [0.18, 0.42] };
    const usados = {};
    fotos.forEach(x => {
      const [dx, hh] = sitio[x.p.t];
      const n = usados[x.p.t] = (usados[x.p.t] || 0) + 1;
      const alto = Math.min(150, arriba.w * hh + 30);
      const ancho = alto * x.p.r.w / x.p.r.h;
      const px = cx + dx * arriba.rx + (n - 1) * 26 * (dx <= 0 ? -1 : 1) - ancho / 2;
      const py = arriba.y - alto + arriba.ry * (x.p.t === 'flores' ? .9 : .35);
      svg += `<image href="${esc(ruta(x.p.r.src))}" x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${ancho.toFixed(1)}" height="${alto.toFixed(1)}" preserveAspectRatio="xMidYMax meet"/>`;
    });
    const minY = Math.min(arriba.y - 170, 10);
    return `<svg viewBox="0 ${minY} ${W} ${H0 - minY + 10}" role="img" aria-label="Así queda tu tarta" class="tz-svg">${svg}</svg>`;
  };
  const paso = (n, tit, cuerpo) => `<div class="paso"><h3><b>${n}</b><span class="paso-tit">${esc(tit)}</span><span class="paso-val" data-val="${n}"></span></h3>${cuerpo}</div>`;
  const icoForma = k => k === 'redonda' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="8" rx="8" ry="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
    : k === 'cuadrada' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v12H4zM4 7l3-3h16l-3 3M20 19l3-3V4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  cont.innerHTML = `<div class="pz-in tz-in">
    <div class="pz-escenario-col">
      <div class="pz-escenario tz-esc">
        <div class="tz-dibujo" data-dibujo></div>
        <div class="pz-etq"><span class="pz-pildora" data-pildora></span><span class="pz-info" data-gramos></span></div>
      </div>
      <p class="pz-ayuda">${esc(D.nota_fondant)}</p>
    </div>
    <div class="pz-pasos">
      ${paso(1, 'Forma', `<div class="chips" data-formas>${D.formas.map(f => `<button type="button" class="chip tz-forma" data-k="${f.k}" aria-pressed="false">${icoForma(f.k)}${esc(f.n)}</button>`).join('')}</div>`)}
      ${paso(2, 'Pisos y tamaño', `<div class="chips" data-pisos role="group" aria-label="Número de pisos">${[1, 2, 3].map(n => `<button type="button" class="chip" data-n="${n}" aria-pressed="false">${n} ${n === 1 ? 'piso' : 'pisos'}</button>`).join('')}</div>
        <p class="tz-sub">Medida del piso de abajo</p><div class="chips" data-bases role="group" aria-label="Medida del piso de abajo"></div>`)}
      ${paso(3, 'Colores del fondant', `<div class="chips tz-pisos-col" data-piso-col role="group" aria-label="Qué piso pintas"></div>
        <div class="tz-carta" data-carta role="group" aria-label="Colores de fondant de la tienda">${D.colores.map(c => `<button type="button" class="tz-col" data-c="${esc(c.n)}" style="--c:${c.hex}" aria-pressed="false" title="${esc(c.n)}"><i></i><span>${esc(c.n)}</span></button>`).join('')}</div>
        <p class="tz-sub" data-col-txt></p>`)}
      ${paso(4, 'Decoración', `<div class="chips" data-grupos>${D.deco.map((g, k) => `<button type="button" class="chip" data-g="${k}" aria-pressed="${k === 0}">${esc(g.g)}</button>`).join('')}</div><div class="pz-prods tz-prods" data-deco></div>`)}
      ${paso(5, 'Lo que te falta para hacerla', `<ul class="tz-utiles" data-utiles></ul>`)}
      <div class="resumen">
        <p class="tz-res-t">Tu cesta para esta tarta</p>
        <ul class="tz-lineas" data-lineas></ul>
        <div class="envio-barra" data-barra><p></p><span><i></i></span></div>
        <p class="res-total"><span>Total</span><strong data-total>0,00 €</strong></p>
        <button type="button" class="btn acento ancho" data-add>${ICO.bolsa}Añadir todo a la cesta</button>
        <p class="res-nota">${esc(D.nota_cesta)}</p>
      </div>
    </div></div>`;

  const pintar = () => {
    const f = forma(st.forma);
    $$('[data-formas] .chip', cont).forEach(b => { const on = b.dataset.k === st.forma; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-pisos] .chip', cont).forEach(b => { const n = +b.dataset.n, ok = n <= f.max && basesPosibles(f, n).length > 0; b.disabled = !ok; const on = n === st.pisos; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const bs = basesPosibles(f, st.pisos);
    if (!bs.includes(st.base)) st.base = bs.includes(f.def) ? f.def : bs[Math.floor(bs.length / 2)];
    $('[data-bases]', cont).innerHTML = bs.map(d => `<button type="button" class="chip${d === st.base ? ' on' : ''}" data-d="${d}" aria-pressed="${d === st.base}">${f.k === 'cuadrada' ? `${String(d).replace('.', ',')} x ${String(d).replace('.', ',')} cm` : `Ø ${String(d).replace('.', ',')} cm`}</button>`).join('');
    const ts = pisosDe();
    const medidas = ts.map(d => String(d).replace('.', ',')).join(', ').replace(/, ([^,]*)$/, ' y $1');
    $('[data-val="1"]', cont).textContent = f.n;
    $('[data-val="2"]', cont).textContent = `${ts.length} ${ts.length === 1 ? 'piso' : 'pisos'} · ${medidas} cm`;
    if (st.piso >= ts.length) st.piso = -1;
    const nomPiso = i => ts.length === 1 ? 'La tarta' : (i === 0 ? 'Piso de abajo' : (i === ts.length - 1 ? 'Piso de arriba' : 'Piso del medio'));
    $('[data-piso-col]', cont).innerHTML = ts.length > 1 ? [`<button type="button" class="chip${st.piso === -1 ? ' on' : ''}" data-p="-1" aria-pressed="${st.piso === -1}">Todos los pisos</button>`, ...ts.map((d, i) => `<button type="button" class="chip${st.piso === i ? ' on' : ''}" data-p="${i}" aria-pressed="${st.piso === i}"><i style="background:${color(st.col[i]).hex}"></i>${nomPiso(i)}</button>`)].join('') : '';
    const actual = st.piso === -1 ? st.col[0] : st.col[st.piso];
    $$('[data-carta] .tz-col', cont).forEach(b => { const on = b.dataset.c === actual && (st.piso !== -1 || ts.every((d, i) => st.col[i] === actual)); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const usados = [...new Set(ts.map((d, i) => st.col[i]))];
    $('[data-val="3"]', cont).textContent = usados.join(' y ');
    $('[data-col-txt]', cont).textContent = `${D.colores.length} colores de fondant ${D.marca_fondant} de la tienda, en ${D.formatos_txt}.`;
    const g = D.deco[st.grupo];
    $$('[data-grupos] .chip', cont).forEach(b => { const on = +b.dataset.g === st.grupo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('[data-deco]', cont).innerHTML = g.items.map(s => { const p = P[s]; if (!p) return ''; const on = st.deco.has(s); return `<button type="button" class="pz-prod${on ? ' dentro' : ''}" data-s="${esc(s)}" aria-pressed="${on}"><span class="mas" aria-hidden="true">${on ? '&#10003;' : '+'}</span><img src="${esc(ruta(p.img))}" alt="" loading="lazy"><span>${esc(p.n)}</span><b>${euro(p.pr)}</b></button>`; }).join('');
    $('[data-val="4"]', cont).textContent = st.deco.size ? `${st.deco.size} ${st.deco.size === 1 ? 'elegida' : 'elegidas'}` : 'Sin decoración';
    $('[data-utiles]', cont).innerHTML = D.utiles.map(u => { const p = P[u.s]; if (!p) return ''; return `<li><label><input type="checkbox" data-u="${esc(u.s)}"${st.util[u.s] ? ' checked' : ''}><img src="${esc(ruta(p.img))}" alt="" loading="lazy"><span><b>${esc(p.n)}</b><small>${esc(u.nota || '')}</small></span><em>${euro(p.pr)}</em></label></li>`; }).join('');
    $('[data-dibujo]', cont).innerHTML = dibujar();
    $('[data-pildora]', cont).innerHTML = `<i style="background:${color(st.col[0]).hex}"></i>${esc(f.n)} · ${ts.length} ${ts.length === 1 ? 'piso' : 'pisos'}`;
    const gt = ts.reduce((s, d) => s + gramos(f, d), 0);
    $('[data-gramos]', cont).textContent = `${gt.toLocaleString('es-ES')} g de fondant`;
    const L = lineas();
    let grupoAnt = '';
    $('[data-lineas]', cont).innerHTML = L.map(x => {
      const p = P[x.s];
      const cab = x.g !== grupoAnt ? `<li class="tz-g">${esc(x.g)}</li>` : '';
      grupoAnt = x.g;
      return `${cab}<li class="tz-l" data-s="${esc(x.s)}"><img src="${esc(ruta(p.img))}" alt=""><span class="tz-l-n"><a href="${esc(ruta(p.u))}">${esc(p.n)}</a>${x.nota ? `<small>${esc(x.nota)}</small>` : ''}</span>
        <span class="cant sm"><button type="button" data-d="-1" aria-label="Una menos de ${esc(p.n)}">&minus;</button><input value="${x.cant}" inputmode="numeric" aria-label="Cantidad de ${esc(p.n)}"><button type="button" data-d="1" aria-label="Una más de ${esc(p.n)}">+</button></span>
        <b>${euro(p.pr * x.cant)}</b><button type="button" class="tz-quitar" aria-label="Quitar ${esc(p.n)}">${ICO.x}</button></li>`;
    }).join('') || '<li class="tz-vacio">Tu lista está vacía.</li>';
    const tot = L.reduce((s, x) => s + P[x.s].pr * x.cant, 0);
    $('[data-total]', cont).textContent = euro(tot);
    const barra = $('[data-barra]', cont), falta = D.gratis - tot;
    $('p', barra).innerHTML = falta > 0 ? `Te faltan <b>${euro(falta)}</b> para el envío gratis` : '<b>Tu tarta va con envío gratis</b>';
    $('i', barra).style.width = clamp(tot / D.gratis * 100, 0, 100) + '%';
    $('[data-add]', cont).disabled = !L.length;
  };

  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !cont.contains(b)) return;
    if (b.closest('[data-formas]')) { st.forma = b.dataset.k; const f = forma(st.forma); if (st.pisos > f.max) st.pisos = f.max; st.base = f.def; st.cant = {}; st.quita = {}; }
    else if (b.closest('[data-pisos]')) { st.pisos = +b.dataset.n; st.cant = {}; st.quita = {}; }
    else if (b.closest('[data-bases]')) { st.base = +b.dataset.d; st.cant = {}; st.quita = {}; }
    else if (b.closest('[data-piso-col]')) st.piso = +b.dataset.p;
    else if (b.closest('[data-carta]')) { const c = b.dataset.c; if (st.piso === -1) st.col = st.col.map(() => c); else st.col[st.piso] = c; st.cant = {}; }
    else if (b.closest('[data-grupos]')) st.grupo = +b.dataset.g;
    else if (b.closest('[data-deco]')) { const s = b.dataset.s; if (st.deco.has(s)) st.deco.delete(s); else { st.deco.add(s); delete st.quita[s]; } }
    else if (b.closest('.tz-l')) {
      const li = b.closest('.tz-l'), s = li.dataset.s, inp = $('input', li);
      if (b.classList.contains('tz-quitar')) { st.quita[s] = true; if (st.deco.has(s)) st.deco.delete(s); if (s in st.util) st.util[s] = false; }
      else if (b.dataset.d) st.cant[s] = clamp((parseInt(inp.value, 10) || 0) + +b.dataset.d, 0, 99);
    }
    else if (b.hasAttribute('data-add')) {
      const L = lineas(), dib = $('[data-dibujo]', cont);
      L.forEach((x, k) => { const p = P[x.s]; setTimeout(() => add({ id: p.id || x.s, nombre: p.cn || p.n, img: p.img, precio: p.pr.toFixed(2).replace('.', ','), cant: x.cant }, dib), k * 90); });
      return;
    }
    else return;
    pintar();
  });
  cont.addEventListener('change', e => {
    const i = e.target;
    if (i.matches('[data-u]')) { st.util[i.dataset.u] = i.checked; if (i.checked) delete st.quita[i.dataset.u]; pintar(); }
    else if (i.closest('.tz-l')) { st.cant[i.closest('.tz-l').dataset.s] = clamp(parseInt(i.value, 10) || 0, 0, 99); pintar(); }
  });
  pintar();
})();
