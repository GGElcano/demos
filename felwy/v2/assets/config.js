const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const euros = (n) => n.toLocaleString('es-ES') + ' €';
const P = window.FELWY_PRODUCTOS || {};

let motor = null;
try {
  const m = await import('./felwy3d.js');
  try { m.montarHistoria($('#como-funciona')); } catch (e) { console.warn('historia 3D', e); }
  try { motor = m.montarConfigurador($('[data-config3d]')); } catch (e) { console.warn('configurador 3D', e); }
} catch (e) { console.warn('3D no disponible', e); }

/* ── Configurador ── */
const est = { vivienda: 'piso', int: 1, ext: 0, caja: false, mutual: false };
const LIM = { piso: { int: 5, ext: 1 }, casa: { int: 5, ext: 4 } };
const ui = {
  viv: $$('[data-vivienda] button'), contInt: $('[data-cont="int"]'), contExt: $('[data-cont="ext"]'), caja: $('[data-caja]'),
  fImg: $('[data-fhu-img]'), fN: $('[data-fhu-n]'), fPor: $('[data-fhu-por]'), fP: $('[data-fhu-p]'),
  lineas: $('[data-lineas]'), total: $('[data-total]'), pack: $('[data-pack]'), cuota: $('[data-cuota]'), mutual: $('[data-mutual]'), wa: $('[data-wa-config]'),
};
function fhu() {
  const plus = est.vivienda === 'casa' ? est.ext >= 1 || est.int > 3 : est.int > 3 || est.ext > 1;
  return plus
    ? { id: 'fhu-plus', por: est.vivienda === 'casa' && est.ext >= 1 ? 'Con cámaras de exterior y vegetación, la aceleradora de IA evita falsas alarmas. Recomendada hasta 4 de exterior y 5 de interior.' : 'Más de 3 cámaras de interior: la PLUS tiene 8 GB y aceleradora de IA. Recomendada hasta 5 de interior.' }
    : { id: 'fhu-1st', por: est.vivienda === 'casa' ? 'Sin cámaras de exterior, te basta la 1st Edition: hasta 3 cámaras de interior.' : 'Para pisos y áticos: hasta 3 cámaras de interior y 1 de exterior con poco movimiento.' };
}
function lineasPedido() {
  const f = fhu(), l = [{ id: f.id, cant: 1 }];
  if (est.int) l.push({ id: 'cam-int', cant: est.int });
  if (est.ext) l.push({ id: 'cam-ext', cant: est.ext });
  if (est.ext && est.caja) l.push({ id: 'caja', cant: est.ext });
  return l;
}
function pintar() {
  ui.viv.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === est.vivienda)));
  const lim = LIM[est.vivienda];
  [[ui.contInt, 'int', 0], [ui.contExt, 'ext', 0]].forEach(([c, k, min]) => {
    $('output', c).textContent = est[k];
    $('[data-menos]', c).disabled = est[k] <= min; $('[data-mas]', c).disabled = est[k] >= lim[k];
  });
  ui.caja.disabled = !est.ext; ui.caja.closest('label').style.opacity = est.ext ? 1 : .5;
  const f = fhu(), pf = P[f.id];
  ui.fImg.src = pf.img; ui.fN.textContent = pf.nombre.replace('Home Unit', 'Home Unit'); ui.fPor.textContent = f.por; ui.fP.textContent = euros(pf.precio);
  const ls = lineasPedido();
  ui.lineas.innerHTML = ls.map((l) => `<li><span>${l.cant} x ${P[l.id].nombre}</span><span>${euros(P[l.id].precio * l.cant)}</span></li>`).join('');
  const tot = ls.reduce((a, l) => a + P[l.id].precio * l.cant, 0);
  ui.total.textContent = euros(tot);
  ui.pack.classList.toggle('visto', f.id === 'fhu-1st' && est.int === 1 && est.ext === 0);
  ui.cuota.textContent = est.mutual ? '9 €' : '12 €';
  const txt = `Hola FELWY, he montado mi equipo en vuestra web:\nVivienda: ${est.vivienda === 'casa' ? 'casa con jardín' : 'piso, ático o apartamento'}\n` + ls.map((l) => `- ${l.cant} x ${P[l.id].nombre}`).join('\n') + `\nTotal equipos: ${euros(tot)}\nServicio: ${est.mutual ? '9 € al mes (Mutual-care)' : '12 € al mes'}`;
  ui.wa.href = 'https://wa.me/34672587529?text=' + encodeURIComponent(txt);
  const nv = $('[data-viento-nota]'), bV = $('[data-evento="viento"]');
  const okV = est.vivienda === 'casa' && est.ext > 0; bV.disabled = !okV; nv.textContent = okV ? 'Las ramas del árbol se mueven' : 'Solo con cámara de exterior en el jardín';
  if (motor) motor.poner({ vivienda: est.vivienda, int: est.int, ext: est.ext });
}
ui.viv.forEach((b) => b.addEventListener('click', () => {
  est.vivienda = b.dataset.v; const lim = LIM[est.vivienda];
  est.int = Math.min(est.int, lim.int); est.ext = Math.min(est.ext, lim.ext);
  if (est.vivienda === 'casa' && est.ext === 0) est.ext = 1;
  pintar();
}));
[[ui.contInt, 'int'], [ui.contExt, 'ext']].forEach(([c, k]) => {
  $('[data-menos]', c).addEventListener('click', () => { est[k] = Math.max(0, est[k] - 1); pintar(); });
  $('[data-mas]', c).addEventListener('click', () => { est[k] = Math.min(LIM[est.vivienda][k], est[k] + 1); pintar(); });
});
ui.caja.addEventListener('change', () => { est.caja = ui.caja.checked; pintar(); });
ui.mutual.addEventListener('change', () => { est.mutual = ui.mutual.checked; pintar(); });
$('[data-anadir-config]').addEventListener('click', (e) => window.GGCesta && window.GGCesta.anadir(lineasPedido(), e.currentTarget));

/* pestañas */
const tabs = $$('[role="tab"]');
function irTab(id) {
  tabs.forEach((t) => { const on = t.id === id; t.setAttribute('aria-selected', String(on)); $('#' + t.getAttribute('aria-controls')).hidden = !on; });
  if (id === 'tab-prueba') mostrarMovil(true);
}
tabs.forEach((t) => t.addEventListener('click', () => irTab(t.id)));
tabs.forEach((t, i) => t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = tabs[(i + 1) % 2]; o.focus(); irTab(o.id); } }));

/* ── Móvil con WhatsApp ── */
const movil = $('[data-movil]'), chat = $('[data-chat]'), llamada = $('[data-llamada]'), avisoEsc = $('[data-aviso-escena]');
function mostrarMovil(v) { movil.classList.toggle('visto', v); if (motor && motor.desplazar) motor.desplazar(v); }
$('[data-movil-toggle]').addEventListener('click', () => mostrarMovil(true));
$('[data-movil-cerrar]').addEventListener('click', () => mostrarMovil(false));
const hora = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
function burbuja(html, tipo = '') { const d = document.createElement('div'); d.className = 'burbuja ' + tipo; d.innerHTML = html + (tipo === 'burbuja--sis' ? '' : `<small>${hora()}</small>`); chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
let avisoT = 0;
const escena3d = $('[data-config3d]');
function aviso(t) { avisoEsc.textContent = t; avisoEsc.classList.add('visto'); escena3d.classList.add('con-aviso'); clearTimeout(avisoT); avisoT = setTimeout(() => { avisoEsc.classList.remove('visto'); escena3d.classList.remove('con-aviso'); }, 4200); }

let armada = true, temporizadores = [], circuloActivo = false;
const bArmar = $('[data-armar]'), armadaTxt = $('[data-armada-txt]');
function ponerArmada(v, quien) {
  armada = v; bArmar.setAttribute('aria-checked', String(v)); bArmar.setAttribute('aria-label', v ? 'Alarma armada' : 'Alarma desarmada');
  armadaTxt.textContent = v ? 'Casa armada' : 'Casa desarmada';
  if (quien) burbuja(v ? 'Casa armada por ti. Se lo he dicho al resto de usuarios principales.' : 'Casa desarmada por ti. Se lo he dicho al resto de usuarios principales.');
}
function limpiar() { temporizadores.forEach(clearTimeout); temporizadores = []; llamada.classList.remove('visto'); circuloActivo = false; }
const luego = (ms, f) => temporizadores.push(setTimeout(f, ms));
bArmar.addEventListener('click', () => { mostrarMovil(true); burbuja(armada ? 'Desarmar' : 'Armar', 'burbuja--yo'); luego(500, () => ponerArmada(!armada, true)); });

$$('[data-cmds] button').forEach((b) => b.addEventListener('click', () => {
  const c = b.textContent; mostrarMovil(true); burbuja(c, 'burbuja--yo');
  if (c === 'Armar') luego(600, () => ponerArmada(true, true));
  if (c === 'Desarmar') { if (circuloActivo) { limpiar(); luego(600, () => { ponerArmada(false, true); burbuja('Aviso cancelado: tu Círculo de Confianza ya no recibe la alerta.', 'burbuja--sis'); }); } else luego(600, () => ponerArmada(false, true)); }
  if (c === 'Parcial') luego(600, () => { armada = true; bArmar.setAttribute('aria-checked', 'true'); armadaTxt.textContent = 'Casa armada en parcial'; burbuja('Casa armada en modo parcial por ti. Se lo he dicho al resto de usuarios principales.'); });
  if (c === 'Ver cámara') luego(600, () => { const f = motor ? motor.foto() : ''; burbuja((f ? `<img src="${f}" alt="Imagen de tus cámaras">` : '') + 'Aquí tienes tu enlace seguro para ver las cámaras en directo desde cualquier sitio.'); });
}));

$$('[data-evento]').forEach((b) => b.addEventListener('click', () => {
  limpiar();
  const tipo = b.dataset.evento;
  if (window.lenis && innerWidth < 1024) window.lenis.scrollTo($('[data-config3d]'), { offset: -80, duration: 1 });
  if (!motor) { aviso('La vista 3D no está disponible en este navegador.'); return; }
  const r = motor.simular(tipo, armada);
  if (tipo === 'perro') { aviso('Jackie corre por casa: la IA ve un perro y no avisa a nadie.'); return; }
  if (tipo === 'viento') { aviso('Se mueven las ramas: hay movimiento, pero ninguna persona. Sin aviso.'); return; }
  if (r.sinCamaras) { aviso('Sin cámaras no hay ojos: añade al menos una en el paso 2.'); return; }
  if (!r.alerta) { aviso('Hay una persona, pero la casa está desarmada: no salta nada.'); return; }
  aviso(`Persona detectada en la cámara ${r.camara}. FELWY te avisa.`);
  mostrarMovil(true);
  luego(r.retraso, () => llamada.classList.add('visto'));
  luego(r.retraso + 2600, () => {
    llamada.classList.remove('visto');
    const f = motor.foto();
    burbuja((f ? `<img src="${f}" alt="Lo que ha visto la cámara">` : '') + `<b>Alerta en tu casa.</b> Persona detectada en la cámara ${r.camara} con la casa armada. Responde Ver cámara para verlo en directo o Desarmar si eres tú.`);
  });
  luego(r.retraso + 6200, () => {
    circuloActivo = true;
    const d = burbuja('Nadie de casa ha contestado. Aviso a tu Círculo de Confianza por llamada y WhatsApp, en el orden que elegiste:<div class="circulo-av"><span>Familia</span><span>Amigos</span><span>Vecinos</span></div>', 'burbuja--sis');
    $$('.circulo-av span', d).forEach((s, i) => luego(900 + i * 1300, () => { if (circuloActivo) { s.classList.add('on'); chat.scrollTop = chat.scrollHeight; } }));
    luego(900 + 3 * 1300 + 600, () => { if (circuloActivo) burbuja('Tu gente ya puede ver lo ocurrido, sin apps ni contraseñas, y decidir si hace falta llamar a la policía.', 'burbuja--sis'); circuloActivo = false; });
  });
}));

pintar();
