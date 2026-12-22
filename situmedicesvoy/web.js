// Interacción de la web. El 3D va aparte en mundo.js y solo se carga si el navegador puede con él.
import { D } from './datos.js?v=623f504b';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, quieto = () => raiz.classList.contains('quieto');
const base = document.body.dataset.base || '';
const hay3d = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const raton = matchMedia('(hover:hover) and (pointer:fine)').matches;
const mundo = () => import('./mundo.js?v=623f504b');
const num = s => D.findIndex(d => d.slug === s);

/* ---------- la barra se oscurece cuando pasa por encima de algo oscuro ---------- */
const barra = () => { let si = false; for (const x of $$('[data-noche]')) { const b = x.getBoundingClientRect(); if (b.top < 46 && b.bottom > 46) { si = true; break; } } if (raiz.classList.contains('de-noche') !== si) raiz.classList.toggle('de-noche', si); };
{ let r = 0; addEventListener('scroll', () => { if (!r) r = requestAnimationFrame(() => { r = 0; barra(); }); }, { passive: true }); addEventListener('resize', barra); barra(); }

/* ---------- portada y globo ---------- */
let M = null;
const viaje = $('.viaje');
if (viaje) (function portada() {
  const escena = $('.escena'), por = $('.portada'), glo = $('.globo'), agarre = $('.agarre'), oscuro = $('.oscuro'), hilo = $('.hilo path'), hueco = $('.hueco');
  const ini = num('tanzania');
  const gira6 = ['tanzania', 'indonesia', 'polinesia-francesa', 'sudafrica', 'costa-rica', 'bhutan'].map(num);
  let tocado = false, turno = 0, actual = ini;
  const fic = $('.ficha-m');
  function pinta(i) {
    const d = D[i]; actual = i;
    $$('[data-nombre]', viaje).forEach(x => x.textContent = d.nombre);
    $$('[data-epoca]', viaje).forEach(x => x.textContent = d.epoca);
    $$('[data-ir]', viaje).forEach(x => { x.href = 'destino/' + d.slug + '.html'; });
    $$('[data-pide]').forEach(x => { x.dataset.destino = d.slug; });
    $$('.voy image').forEach(x => x.setAttribute('href', 'img/d/' + d.slug + '.webp'));
    const caja = $('.fo', fic), im = new Image(); im.alt = d.nombre; im.decoding = 'async'; im.src = 'img/d/' + d.slug + '.webp'; im.style.opacity = 0;
    im.onload = () => { im.style.opacity = 1; const v = $$('img', caja); setTimeout(() => v.slice(0, -1).forEach(x => x.remove()), 520); }; caja.append(im);
    if (tocado) document.dispatchEvent(new CustomEvent('destino', { detail: d.slug }));
  }
  function anclas(w, h) {
    const P = por.getBoundingClientRect(), Q = glo.getBoundingClientRect(), c = s => { const b = $(s).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.bottom - P.top, h: b.height, w: b.width, l: b.left, r: b.right, m: b.top + b.height / 2 - P.top }; };
    const v = c('.voy-v'), o = c('.voy-o'), y = c('.voy-y'), movil = w <= 860, H = v.h, cen = (v.l + y.r) / 2;
    if (movil) { v.c = -.52; v.w = 2.15; y.c = .52; y.w = 2.15; v.z = -.5; y.z = .75; } else { v.c = (v.x - cen) / H; y.c = (y.x - cen) / H; v.w = y.w = (y.r - v.l) / H; }
    const g = hueco.getBoundingClientRect();
    return { A: { v, y, o: { x: o.x, y: o.m, r: o.w / 2 }, alto: P.height }, B: { x: g.left + g.width / 2, y: g.top + g.height / 2 - Q.top, r: g.width / 2 } };
  }
  const progreso = () => lim(-viaje.getBoundingClientRect().top / por.offsetHeight, 0, 1);
  let ultR = 0;
  function trasPintar(s) {
    const a = lim((s.ps - .06) / .66, 0, 1), f = s.r * .96 + a * a * (3 - 2 * a) * Math.hypot(s.w, s.h) * .78;
    oscuro.style.opacity = s.ps > .01 ? 1 : 0; oscuro.style.clipPath = a >= 1 ? 'none' : `circle(${f.toFixed(1)}px at ${s.cx.toFixed(1)}px ${s.cy.toFixed(1)}px)`;
    viaje.style.setProperty('--sale', lim(1 - s.ps * 3.6, 0, 1).toFixed(3)); viaje.style.setProperty('--entra', lim((s.ps - .52) * 3.2, 0, 1).toFixed(3));
    por.inert = s.ps > .5;
    viaje.toggleAttribute('data-noche', s.ps > .24); barra();
    const R = s.r * 1.12; if (Math.abs(R - ultR) > .5) { ultR = R; agarre.style.width = agarre.style.height = (R * 2).toFixed(1) + 'px'; } agarre.style.transform = `translate(${(s.cx - R).toFixed(1)}px,${(s.cy - R).toFixed(1)}px)`;
    const o = s.pos[s.sel]; let v = 0;
    if (s.w > 860 && s.k > .9 && o.v) { const b = fic.getBoundingClientRect(), t = escena.getBoundingClientRect().top, x2 = b.left - 14, y2 = b.top - t + 46, x1 = o.x + o.s * 1.02, mx = Math.max(x1 + 20, x2 - 90); hilo.setAttribute('d', `M${x1.toFixed(1)} ${o.y.toFixed(1)}L${mx.toFixed(1)} ${y2.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`); v = (s.k - .9) * 10; }
    hilo.style.opacity = v;
  }
  const giraBt = $('[data-girar]');
  const op = {
    lienzo: $('.escena canvas'), escena, D, letras: true, inicio: ini, foto: d => 'img/d/' + d.slug + '.webp', anclas, progreso, agarre, trasPintar,
    medallon: innerWidth <= 860 ? .083 : .071,
    alElegir: pinta, alTocar: () => { tocado = true; },
    alGirar: g => { giraBt.textContent = g ? (innerWidth <= 860 ? 'Páralo' : 'Páralo con el dedo') : 'Girar el globo'; giraBt.classList.toggle('sol', !g); giraBt.classList.toggle('hueca', g); },
    sin3d: () => { M = null; escena.classList.remove('hay3d'); por.classList.remove('hay3d'); raiz.classList.add('sin3d'); por.inert = false; oscuro.style.opacity = hilo.style.opacity = 0; viaje.removeAttribute('data-noche'); glo.setAttribute('data-noche', ''); $('h2', glo).textContent = '¿Y si decide el azar?'; $('.globo-txt p').textContent = 'Cada vez sale uno de los 44 destinos. Si eliges un mes, solo salen los que están en su mejor época.'; giraBt.textContent = 'Otro destino'; barra(); }
  };
  pinta(ini);
  if (hay3d()) mundo().then(m => { M = m.crearMundo(op); window.__M = M; const mira = () => { if (escena.classList.contains('hay3d')) por.classList.add('hay3d'); }; mira(); new MutationObserver(mira).observe(escena, { attributes: true }); ronda(); }).catch(e => { console.warn(e); op.sin3d(); });
  else op.sin3d();
  function ronda() { // sus seis propuestas, una detrás de otra, hasta que alguien toca
    if (quieto()) return;
    M.foto(gira6[1]);
    setInterval(() => { if (!M || tocado || document.hidden || M.progreso > .25 || $('dialog[open]')) return; turno = (turno + 1) % gira6.length; M.elige(gira6[turno]); M.foto(gira6[(turno + 1) % gira6.length]); }, 5600);
  }
  const elige = i => { tocado = true; M ? M.elige(i) : pinta(i); };
  giraBt.addEventListener('click', () => { tocado = true; if (!M) { const ok = D.map((d, i) => i).filter(i => i !== actual && (!mesSel || D[i].meses.includes(mesSel))); pinta(ok[Math.floor(Math.random() * ok.length)]); return; } M.girando ? M.para() : M.gira(); });
  let mesSel = 0;
  $$('[data-paso]', viaje).forEach(b => b.addEventListener('click', () => {
    tocado = true; if (M) return M.paso(+b.dataset.paso);
    const ok = D.map((d, i) => i).filter(i => !mesSel || D[i].meses.includes(mesSel)); pinta(ok[(ok.indexOf(actual) + +b.dataset.paso + ok.length) % ok.length]);
  }));
  $$('.meses button', viaje).forEach(b => b.addEventListener('click', () => {
    tocado = true; const m = mesSel = +b.dataset.mes; $$('.meses button', viaje).forEach(x => x.setAttribute('aria-pressed', x === b)); if (M) M.mes(m); else if (m && !D[actual].meses.includes(m)) pinta(D.findIndex(d => d.meses.includes(m)));
    const n = D.filter(d => !m || d.meses.includes(m)).length; $('[data-cuantos]').textContent = m ? `${n} destinos en su mejor época en ${b.dataset.largo}` : '¿Cuándo te vas? Elige el mes y se quedan los destinos en su mejor época';
    const t = b.parentElement; t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto() ? 'auto' : 'smooth' });
  }));
  // la lista con los 44
  const lista = $('#lista'), busca = $('input', lista), nada = $('.nada', lista);
  $$('[data-abre-lista]').forEach(b => b.addEventListener('click', () => { tocado = true; busca.value = ''; filtra(); lista.showModal(); if (raton) busca.focus(); else $('.cierra', lista).focus(); }));
  function filtra() { const q = llano(busca.value); let n = 0; $$('section', lista).forEach(s => { let k = 0; $$('li', s).forEach(li => { const si = !q || llano(li.textContent).includes(q); li.hidden = !si; k += si; }); s.hidden = !k; n += k; }); nada.hidden = n > 0; $('b', nada).textContent = busca.value; }
  busca.addEventListener('input', filtra);
  busca.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('section:not([hidden]) li:not([hidden]) button', lista); if (b) b.click(); } });
  lista.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { lista.close(); elige(+b.dataset.i); } });
})();
function llano(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }

/* ---------- ventanas: menú y lista ---------- */
$$('[data-menu]').forEach(b => b.addEventListener('click', () => $('#menu').showModal()));
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.cierra') || (d.id === 'menu' && e.target.closest('a'))) d.close(); }));

/* ---------- las fotos se inclinan con el ratón ---------- */
if (raton && !quieto()) $$('.lugar').forEach(c => {
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; const s = c.style; s.setProperty('--x', x.toFixed(3)); s.setProperty('--y', y.toFixed(3)); c.classList.add('viva'); });
  c.addEventListener('pointerleave', () => { c.classList.remove('viva'); c.style.setProperty('--x', 0); c.style.setProperty('--y', 0); });
});
// la foto que se pulsa se convierte en la portada de la página siguiente
document.addEventListener('click', e => { const l = e.target.closest('a.lugar'); if (l && !quieto() && !e.ctrlKey && !e.metaKey) { $$('.lugar img').forEach(i => i.style.viewTransitionName = ''); $('img', l).style.viewTransitionName = 'foto'; } });
addEventListener('pageshow', () => $$('.lugar img').forEach(i => i.style.viewTransitionName = ''));

/* ---------- pestañas de destinos ---------- */
$$('.pest[data-paneles]').forEach(t => t.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const cambia = () => { $$('button', t).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.panel').forEach(p => p.hidden = p.id !== 'p-' + b.dataset.p); };
  if (document.startViewTransition && !quieto()) document.startViewTransition(cambia); else cambia();
  t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto() ? 'auto' : 'smooth' });
}));

/* ---------- el avión que baja con las frases ---------- */
const rut = $('.ruta-v');
if (rut) (function () {
  const sec = rut.closest('section'), hecho = $('.hecho', rut), av = $('.ruta-avion'), caja = rut.parentElement; let raf = 0, L = 0;
  function forma() { const w = rut.clientWidth, h = rut.clientHeight, n = 5, m = w / 2, a = w * .42; let d = `M${m} 0`; for (let i = 0; i < n; i++) { const y0 = h * i / n, y1 = h * (i + 1) / n, x = i % 2 ? m - a : m + a; d += `C${x} ${y0 + (y1 - y0) * .33} ${x} ${y0 + (y1 - y0) * .67} ${m} ${y1}`; } rut.setAttribute('viewBox', `0 0 ${w} ${h}`); $$('path', rut).forEach(p => p.setAttribute('d', d)); L = hecho.getTotalLength(); hecho.style.strokeDasharray = L; pon(); }
  function pon() { raf = 0; if (!L) return; const b = caja.getBoundingClientRect(), p = quieto() ? 1 : lim((innerHeight * .62 - b.top) / b.height, 0, 1), s = L * p, A = hecho.getPointAtLength(s), B = hecho.getPointAtLength(Math.min(L, s + 2)), C = hecho.getPointAtLength(Math.max(0, s - 2)); hecho.style.strokeDashoffset = L - s; av.style.transform = `translate(${A.x}px,${A.y}px) translate(-50%,-50%) rotate(${Math.atan2(B.y - C.y, B.x - C.x) * 180 / Math.PI + 90}deg)`; $$('.dicho', sec).forEach((x, i) => x.classList.toggle('ya', p > (i + .18) / 5)); }
  new ResizeObserver(forma).observe(rut); addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pon); }, { passive: true });
})();

/* ---------- carriles que se pasan con el dedo ---------- */
function carril(c, { alMover, centro } = {}) {
  const caja = c.closest('[data-carril]'), P = [...c.children], ant = $('[data-p="-1"]', caja), sig = $('[data-p="1"]', caja); let raf = 0, cual = 0;
  const donde = i => { const li = P[i]; return centro ? li.offsetLeft + li.offsetWidth / 2 - c.clientWidth / 2 : li.offsetLeft - parseFloat(getComputedStyle(c).scrollPaddingLeft || 0); };
  const ve = i => c.scrollTo({ left: donde(lim(i, 0, P.length - 1)), behavior: quieto() ? 'auto' : 'smooth' });
  function pon() { raf = 0; let m = 0, md = 1e9; P.forEach((li, i) => { const d = Math.abs(donde(i) - c.scrollLeft); if (d < md) { md = d; m = i; } }); cual = m; const fin = c.scrollLeft >= c.scrollWidth - c.clientWidth - 2; if (ant) { ant.disabled = c.scrollLeft < 4; sig.disabled = fin; } alMover && alMover(m, P); }
  c.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pon); }, { passive: true }); new ResizeObserver(pon).observe(c);
  if (ant) { ant.addEventListener('click', () => ve(cual - 1)); sig.addEventListener('click', () => ve(cual + 1)); }
  let g = null; // con ratón también se arrastra
  c.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button) return; g = { x: e.clientX, s: c.scrollLeft, m: 0, u: e.clientX, v: 0 }; });
  addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(d)); if (g.m > 5) { c.classList.add('arrastra'); c.scrollLeft = g.s - d; g.v = e.clientX - g.u; g.u = e.clientX; } });
  addEventListener('pointerup', () => { if (!g) return; const f = g; g = null; if (f.m > 5) { const n = lim(cual + (Math.abs(f.v) > 6 ? -Math.sign(f.v) : 0), 0, P.length - 1); ve(n); setTimeout(() => c.classList.remove('arrastra'), quieto() ? 0 : 420); c.dataset.arrastrado = 1; setTimeout(() => delete c.dataset.arrastrado, 60); } });
  c.addEventListener('dragstart', e => e.preventDefault());
  pon(); return { ve, get cual() { return cual; } };
}
$$('.fotos').forEach(c => carril(c));

/* ---------- postales que se dan la vuelta ---------- */
const pos = $('.postales .carril');
if (pos) (function () {
  const sec = $('.postales'); let cen = -1, vista = false, tim = 0;
  const vuelve = i => { clearTimeout(tim); if (vista && !quieto()) tim = setTimeout(() => { const li = pos.children[i]; if (li && cen === i) li.classList.add('vuelta'); }, 700); };
  const c = carril(pos, { centro: true, alMover(m, P) {
    const w = P[0].offsetWidth, x = pos.scrollLeft + pos.clientWidth / 2;
    P.forEach(li => { const d = (li.offsetLeft + li.offsetWidth / 2 - x) / w; li.style.setProperty('--d', lim(d, -2, 2).toFixed(3)); li.style.zIndex = 30 - Math.round(Math.abs(d) * 5); });
    if (m !== cen) { cen = m; sec.style.setProperty('--pf', P[m].dataset.h); P.forEach((li, i) => { if (i !== m) li.classList.remove('vuelta'); }); vuelve(m); }
  } });
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !vista) { vista = true; vuelve(cen); } }, { threshold: .55 }).observe(pos);
  pos.addEventListener('click', e => { if (pos.dataset.arrastrado) return; const li = e.target.closest('.postal'); if (!li) return; const i = [...pos.children].indexOf(li); if (i !== cen) c.ve(i); else { clearTimeout(tim); li.classList.toggle('vuelta'); } });
})();
$$('.postal.sola').forEach(p => { p.addEventListener('click', () => p.classList.toggle('vuelta')); if (!quieto()) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => p.classList.add('vuelta'), 800); } }, { threshold: .7 }).observe(p); });

/* ---------- presupuesto y tarjeta de embarque ---------- */
const F = $('#pedir');
if (F) (function () {
  const sec = $('.presu'), bil = $('.billete'), c = F.elements, med = document.createElement('span'); med.className = 'mide'; F.append(med);
  const ajusta = s => { if (CSS.supports('field-sizing', 'content')) return; med.style.font = getComputedStyle(s).font; med.style.letterSpacing = getComputedStyle(s).letterSpacing; med.textContent = s.options[s.selectedIndex].text; s.style.width = Math.ceil(med.offsetWidth + parseFloat(getComputedStyle(s).paddingRight) + 2) + 'px'; };
  const pon = (k, v) => { const e = $(`[data-b="${k}"]`, bil); $$(`[data-b="${k}"]`, bil).forEach(x => { if (x.textContent !== v) { x.textContent = v; if (!quieto()) { x.classList.remove('cae'); void x.offsetWidth; x.classList.add('cae'); } } }); return e; };
  const may = s => s.charAt(0).toUpperCase() + s.slice(1);
  let antes = '';
  function pinta() {
    const o = c.destino.selectedOptions[0], d = D.find(x => x.slug === c.destino.value), m = c.cuando.value;
    pon('destino', d ? d.nombre : o.dataset.corto); pon('cuando', m ? may(c.cuando.selectedOptions[0].dataset.corto) : d ? d.epoca : 'En la mejor fecha'); pon('personas', may(c.personas.value)); pon('presupuesto', c.presupuesto.selectedOptions[0].dataset.corto); pon('nombre', c.nombre.value.trim() || 'Tu nombre');
    const s = d ? d.slug : 'mauricio'; if (s !== antes) { antes = s; const nuevo = new Image(); nuevo.alt = ''; nuevo.decoding = 'async'; nuevo.src = 'img/d/' + s + '.webp'; nuevo.onload = () => { const f = $('.presu .fondo'), v = $$('img', f); f.append(nuevo); requestAnimationFrame(() => nuevo.classList.add('ya')); setTimeout(() => v.forEach(x => x.remove()), quieto() ? 0 : 900); }; $('.bi-fo img', bil).src = 'img/c/' + s + '.webp'; }
    [c.destino, c.cuando, c.personas, c.presupuesto].forEach(ajusta);
  }
  const pide = s => { if ([...c.destino.options].some(o => o.value === s)) { c.destino.value = s; pinta(); } };
  F.addEventListener('input', pinta); F.addEventListener('change', pinta);
  document.addEventListener('destino', e => pide(e.detail));
  document.addEventListener('click', e => { const a = e.target.closest('[data-pide]'); if (a && a.dataset.destino) pide(a.dataset.destino); });
  const q = new URLSearchParams(location.search).get('destino'); if (q) pide(q); 
  pinta(); document.fonts && document.fonts.ready.then(pinta);
  F.addEventListener('submit', e => {
    e.preventDefault(); const por = e.submitter && e.submitter.value, nom = c.nombre.value.trim(), a = c.destino.selectedOptions[0].dataset.a, pr = c.presupuesto.selectedOptions[0].dataset.frase, det = c.detalles.value.trim();
    const m = c.cuando.value ? c.cuando.selectedOptions[0].text : 'en la mejor época'; const t = `Hola, Marta y Francisco. ${a}, ${m}, para ${c.personas.value}. ${pr}${det ? `\n\n${det}` : ''}\n\nSoy ${nom}. Si tú me dices, voy.`;
    if (!quieto()) { bil.classList.add('corta'); setTimeout(() => bil.classList.remove('corta'), 2600); }
    if (por === 'correo') location.href = 'mailto:hola@situmedicesvoy.com?subject=' + encodeURIComponent('Presupuesto de viaje: ' + $('[data-b="destino"]', bil).textContent) + '&body=' + encodeURIComponent(t);
    else window.open('https://wa.me/34616184876?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  // la tarjeta se mece y sigue al ratón
  if (!quieto()) { let x = 0, y = 0, X = 0, Y = 0, raf = 0, ve = false; if (raton) sec.addEventListener('pointermove', e => { const b = bil.getBoundingClientRect(); X = lim((e.clientX - b.left - b.width / 2) / innerWidth, -1, 1); Y = lim((e.clientY - b.top - b.height / 2) / innerHeight, -1, 1); });
    const f = t => { raf = 0; x += (X - x) * .07; y += (Y - y) * .07; bil.style.transform = `rotateX(${(8 - y * 26 + Math.sin(t / 1900) * 1.6).toFixed(2)}deg) rotateY(${(-13 + x * 34 + Math.cos(t / 2300) * 2.2).toFixed(2)}deg) rotateZ(${(-2.4 + Math.sin(t / 2700) * .7).toFixed(2)}deg)`; if (ve) raf = requestAnimationFrame(f); };
    new IntersectionObserver(es => { ve = es[0].isIntersecting; if (ve && !raf) raf = requestAnimationFrame(f); }).observe(bil); }
})();

/* ---------- globo pequeño (destinos y página de cada destino) ---------- */
const chico = $('.globito');
if (chico) (function () {
  const ini = num(chico.dataset.destino || 'tanzania'), let_ = $('[data-globito]'), ir = $('[data-globito-ir]');
  const alElegir = i => { const d = D[i]; if (let_) let_.textContent = d.al || 'a ' + d.nombre; if (ir) { const otro = 'catalogo' in chico.dataset || chico.dataset.destino !== d.slug; ir.hidden = !otro; ir.href = base + 'destino/' + d.slug + '.html'; ir.textContent = 'Ver ' + d.nombre; } };
  const op = { lienzo: $('canvas', chico), escena: chico, D, base, letras: false, inicio: ini, noche: 1, avion: .30, medallon: chico.dataset.medallon ? +chico.dataset.medallon : .078, agarre: $('.agarre', chico),
    anclas: (w, h) => ({ B: { x: w / 2, y: h / 2, r: Math.min(w, h) * .43 } }), alElegir, trasPintar: s => { const R = s.r * 1.1, a = op.agarre.style; if (op._r !== R) { op._r = R; a.width = a.height = R * 2 + 'px'; a.transform = `translate(${s.cx - R}px,${s.cy - R}px)`; } },
    sin3d: () => { chico.classList.remove('hay3d'); chico.classList.add('sin3d'); M = null; } };
  if (!hay3d()) return op.sin3d();
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); mundo().then(m => { M = m.crearMundo(op); window.__M = M; document.dispatchEvent(new Event('globito')); }).catch(e => { console.warn(e); op.sin3d(); }); }, { rootMargin: '300px' }).observe(chico);
})();

/* ---------- catálogo con filtros ---------- */
const cat = $('.catalogo');
if (cat) (function () {
  const C = $$('.lugar', cat), cuenta = $('[data-cuenta]'), busca = $('#busca'), q = new URLSearchParams(location.search); let reg = '', mes = 0, txt = '';
  const nReg = Object.fromEntries($$('[data-reg]').map(b => [b.dataset.reg, b.dataset.de]));
  const cumple = d => (!reg || d.r === reg) && (!mes || d.meses.includes(mes)) && (!txt || llano(d.nombre).includes(txt));
  function aplica(anima) {
    const antes = new Map(); if (anima) C.forEach(c => { if (!c.hidden) antes.set(c, c.getBoundingClientRect()); });
    let n = 0; C.forEach(c => { const si = cumple(D[+c.dataset.i]); c.hidden = !si; n += si; });
    if (anima) C.forEach(c => { if (c.hidden) return; const b = c.getBoundingClientRect(), a = antes.get(c); if (b.top > innerHeight * 1.4) return; if (a) { if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 2) c.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.22,.7,.2,1)' }); } else c.animate([{ transform: 'perspective(900px) rotateY(-70deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.22,.7,.2,1)' }); });
    const m = mes && $(`[data-mes="${mes}"]`).dataset.largo; cuenta.textContent = n ? `${n} ${n === 1 ? 'destino' : 'destinos'}${reg ? ' ' + nReg[reg] : ''}${m ? ` en su mejor época en ${m}` : ''}` : 'No hay ninguno con esos filtros. Quita uno o cuéntanos adónde quieres ir.';
    $$('[data-reg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.reg === reg)); $$('[data-mes]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.mes === mes));
    if (M && n) M.filtra(reg || mes || txt ? cumple : null);
    const u = new URLSearchParams(); if (reg) u.set('region', reg); if (mes) u.set('mes', mes); history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash);
  }
  $$('[data-reg]').forEach(b => b.addEventListener('click', () => { reg = b.dataset.reg; aplica(!quieto()); })); $$('[data-mes]').forEach(b => b.addEventListener('click', () => { mes = +b.dataset.mes; aplica(!quieto()); const t = b.parentElement; t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto() ? 'auto' : 'smooth' }); }));
  busca.addEventListener('input', () => { txt = llano(busca.value); aplica(!quieto()); });
  if (nReg[q.get('region')]) reg = q.get('region'); if (+q.get('mes') > 0 && +q.get('mes') < 13) mes = +q.get('mes'); aplica(false);
  document.addEventListener('globito', () => aplica(false));
})();

/* ---------- reducir animaciones ---------- */
$$('[data-quieto]').forEach(b => { b.textContent = quieto() ? 'Activar animaciones' : 'Reducir animaciones'; b.addEventListener('click', () => { try { localStorage.setItem('gg-quieto', quieto() ? '0' : '1'); } catch (e) {} location.reload(); }); });
