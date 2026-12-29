// Personalizador de camisetas en 3D. La prenda es nuestra (patrón cosido y caído con física de tela); las UV son centímetros del patrón,
// así que el ancho que se elige es el ancho de verdad sobre la camiseta.
const V = new URL(import.meta.url).search;
const B = new URL('./', import.meta.url).href;
const raiz = document.querySelector('[data-pz]');
const $ = n => raiz.querySelector(`[data-pz-${n}]`);
const escena = $('escena');
const quieto = () => document.documentElement.classList.contains('quieto');

const COLORES = [['Blanca', '#f3f3f1'], ['Gris vigoré', '#b4b6ba', 1], ['Negra', '#19171c'], ['Índigo', '#444371'], ['Azul', '#0c7fa8'], ['Verde', '#35a936'], ['Rosa', '#f3bcc4'], ['Roja', '#cf1a26']];
const TINTAS = [['Blanco', '#ffffff'], ['Negro', '#17151a'], ['Amarillo', '#f8d21c'], ['Rosa', '#e4007c'], ['Rojo', '#e4322b'], ['Azul', '#4aa9ba'], ['Verde', '#6cb63f']];
const LETRAS = [['Rotulador', "'Permanent Marker'"], ['A mano', "'Kaushan Script'"], ['Cartel', "'Bebas Neue'"], ['Limpia', "'Manrope'", 700]];
const DIBUJOS = [['boca-de-la-isla', 'Boca de la Isla'], ['canailla-pop', 'Cañaílla Pop'], ['mojarra-pop', 'Mojarra Pop', 1], ['erizo-de-cadiz-pop', 'Erizo de Cádiz Pop'], ['caracol-pop', 'Caracol Pop'],
  ['langostino-pop', 'Langostino Pop'], ['boquerones-pop', 'Boquerones Pop'], ['cadiz-es-mi-sitio', 'Cádiz es mi sitio', 1], ['retinta-pop', 'Retinta Pop', 1], ['abeja-sierra-de-cadiz', 'Sierra de Cádiz'],
  ['pez-globo-con-orgullo', 'Cádiz con Orgullo'], ['cadiz-enamora', 'Cádiz enamora', 1], ['amor-de-langostino', 'Amor de Langostino'], ['acedia-pop', 'Acedía Pop'], ['nam-nam-marca', 'Ñam Ñam', 1]];
const PECHO = 0.455; // altura del centro del pecho en el patrón, en metros
const NOMBRE = { dibujo: 'Dibujo', imagen: 'Mi imagen', texto: 'Texto' };

const nuevo = () => ({ color: 3, cara: 'delante', sel: 'dibujo', delante: {}, espalda: {} });
let E = nuevo(), pinta3d = () => {}, giraA = () => {}, foto = null;
const claro = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) > 150; };
const imagenes = {};
const trae = id => imagenes[id] || (imagenes[id] = new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imagenes[id]; mal(); }; i.src = B + 'd/' + id + '.webp' + V; }));

/* ---------- lo que va impreso ---------- */
function lienzoTexto(t, letra, tinta) {
  const [, fam, peso] = LETRAS[letra], f = `${peso || 400} 200px ${fam}, sans-serif`, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  g.font = f; const m = g.measureText(t), w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 24, a = Math.ceil(m.actualBoundingBoxAscent) + 12, h = a + Math.ceil(m.actualBoundingBoxDescent) + 12;
  c.width = Math.max(8, w); c.height = Math.max(8, h); g.font = f; g.fillStyle = tinta; g.fillText(t, m.actualBoundingBoxLeft + 12, a);
  return c;
}
function tenido(img, color) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c;
}
function sinFondo(c) { // quita el fondo liso desde los bordes hacia dentro
  const w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true }), I = g.getImageData(0, 0, w, h), d = I.data;
  const esq = [0, w - 1, (h - 1) * w, h * w - 1].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]]);
  if (esq.some(e => e[3] < 200)) return 'transparente';
  const m = [0, 1, 2].map(k => esq.reduce((s, e) => s + e[k], 0) / 4);
  if (esq.some(e => Math.hypot(e[0] - m[0], e[1] - m[1], e[2] - m[2]) > 26)) return 'dibujado';
  const dist = i => Math.hypot(d[i * 4] - m[0], d[i * 4 + 1] - m[1], d[i * 4 + 2] - m[2]);
  const visto = new Uint8Array(w * h), pila = [];
  const mete = i => { if (!visto[i] && dist(i) < 42) { visto[i] = 1; pila.push(i); } };
  for (let x = 0; x < w; x++) { mete(x); mete((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { mete(y * w); mete(y * w + w - 1); }
  while (pila.length) { const i = pila.pop(), x = i % w; if (x) mete(i - 1); if (x < w - 1) mete(i + 1); if (i >= w) mete(i - w); if (i < w * (h - 1)) mete(i + w); }
  for (let i = 0; i < w * h; i++) if (visto[i]) d[i * 4 + 3] = 0;
    else if ((i % w && visto[i - 1]) || visto[i + 1] || visto[i - w] || visto[i + w]) d[i * 4 + 3] = Math.min(255, Math.max(0, (dist(i) - 20) * 3));
  g.putImageData(I, 0, 0); return 'quitado';
}
const piezas = cara => ['dibujo', 'imagen', 'texto'].filter(k => E[cara][k]);
const elegida = () => E[E.cara][E.sel];
function dibuja(p) { return p.id === 'nam-nam-marca' ? (p.teñido?.c === E.color ? p.teñido.i : (p.teñido = { c: E.color, i: tenido(p.img, claro(COLORES[E.color][1]) ? '#cf1a26' : '#ffffff') }).i) : p.img; }

/* ---------- panel ---------- */
const boton = (cont, etiqueta, clic) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', etiqueta); b.title = etiqueta; b.onclick = clic; cont.append(b); return b; };
COLORES.forEach(([n, c], i) => { boton($('colores'), n, () => { E.color = i; todo(); }).style.background = c; });
DIBUJOS.forEach(([id, n, oscuro]) => {
  const b = boton($('dibujos'), n, () => ponDibujo(id, n)); b.dataset.id = id; if (oscuro) b.className = 'oscuro';
  const i = new Image(); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = B + 'd/' + id + '.webp' + V; b.append(i);
});
let letra = 0, tinta = 2, pedido = 0;
LETRAS.forEach(([n, f, p], i) => { const b = boton($('letras'), n, () => { letra = i; ponTexto(); }); b.textContent = 'Cádiz'; b.style.fontFamily = f + ',sans-serif'; if (p) b.style.fontWeight = p; });
TINTAS.forEach(([n, c], i) => { boton($('tintas'), 'Letras en ' + n.toLowerCase(), () => { tinta = i; ponTexto(); }).style.background = c; });

const anchoDe = (r, max = 28, alto = 34) => Math.round(Math.min(max, alto * r) * 2) / 2;
async function ponDibujo(id, n) {
  const c = E.cara, a = E[c].dibujo;
  if (a && a.id === id) { delete E[c].dibujo; todo(); return; }
  const yo = ++pedido; let img; try { img = await trae(id); } catch (e) { $('aviso').textContent = 'Ese dibujo no se ha cargado. Prueba otra vez.'; return; }
  if (yo !== pedido) return; $('aviso').textContent = '';
  const r = img.width / img.height, cm = anchoDe(r);
  E[c].dibujo = { id, n, img, r, cm, x: a ? a.x : 0, y: a ? a.y : PECHO - .01, giro: a ? a.giro : 0 }; E.sel = 'dibujo'; todo(); giraA(c);
}
async function ponTexto() {
  const t = $('texto').value.trim(), c = E.cara, a = E[c].texto;
  if (!t) { delete E[c].texto; todo(); return; }
  try { await document.fonts.load(`${LETRAS[letra][2] || 400} 60px ${LETRAS[letra][1]}`, t); } catch (e) {}
  if (t !== $('texto').value.trim() || c !== E.cara) return;
  const img = lienzoTexto(t, letra, TINTAS[tinta][1]), r = img.width / img.height, alto = a ? a.alto : 6;
  const nueva = { t, letra, tinta, img, r, alto, cm: Math.round(Math.min(28, Math.max(4, r * alto)) * 2) / 2, x: a ? a.x : 0, y: a ? a.y : (E[c].dibujo || E[c].imagen ? .2 : PECHO), giro: a ? a.giro : 0 };
  if (a && a.t === t && a.letra === letra) nueva.cm = a.cm; // solo cambia la tinta
  E[c].texto = nueva; E.sel = 'texto'; todo();
}
$('texto').addEventListener('input', () => { ponTexto(); giraA(E.cara); });
let original = null;
function ponImagen() {
  const c = document.createElement('canvas'); c.width = original.width; c.height = original.height; c.getContext('2d').drawImage(original, 0, 0);
  const que = $('fondo').checked ? sinFondo(c) : 'no'; $('fondo-caja').hidden = que === 'transparente' || que === 'dibujado';
  const k = E.cara, a = E[k].imagen, r = c.width / c.height;
  E[k].imagen = { img: c, r, cm: a ? a.cm : anchoDe(r, 24, 28), x: a ? a.x : 0, y: a ? a.y : PECHO - .01, giro: a ? a.giro : 0 }; E.sel = 'imagen'; todo(); giraA(k);
}
async function recibe(f) {
  if (!f) return; $('aviso').textContent = '';
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { $('aviso').textContent = 'Usa una imagen JPG, PNG o WebP.'; return; }
  try {
    const b = await createImageBitmap(f), e = Math.min(1, 1200 / Math.max(b.width, b.height)); original = document.createElement('canvas');
    original.width = Math.max(1, Math.round(b.width * e)); original.height = Math.max(1, Math.round(b.height * e)); original.getContext('2d').drawImage(b, 0, 0, original.width, original.height);
    delete E[E.cara].imagen; $('fondo').checked = true; ponImagen();
  } catch (e) { $('aviso').textContent = 'No hemos podido abrir esa imagen. Prueba con otra.'; }
}
$('archivo').addEventListener('change', e => { recibe(e.target.files[0]); e.target.value = ''; });
$('fondo').addEventListener('change', () => { if (original && elegidaImagen()) ponImagen(); });
const elegidaImagen = () => E[E.cara].imagen;
escena.addEventListener('dragover', e => e.preventDefault());
escena.addEventListener('drop', e => { e.preventDefault(); recibe(e.dataTransfer.files[0]); });

$('ancho').addEventListener('input', e => { const p = elegida(); if (p) { p.cm = +e.target.value; p.alto = p.cm / p.r; mandos(); pinta3d(); } });
$('giro').addEventListener('input', e => { const p = elegida(); if (p) { p.giro = +e.target.value; mandos(); pinta3d(); } });
$('centrar').onclick = () => { const p = elegida(); if (p) { p.x = 0; p.giro = 0; todo(); } };
$('quitar').onclick = () => { delete E[E.cara][E.sel]; if (E.sel === 'texto') $('texto').value = ''; todo(); };
$('pasar').onclick = () => { const p = elegida(), o = E.cara === 'delante' ? 'espalda' : 'delante'; if (!p) return; E[o][E.sel] = p; delete E[E.cara][E.sel]; cambiaCara(o, E.sel); };
raiz.querySelectorAll('[data-pz-cara]').forEach(b => b.onclick = () => cambiaCara(b.dataset.pzCara));
function cambiaCara(c, sel) { E.cara = c; E.sel = sel || piezas(c)[0] || 'dibujo'; const t = E[c].texto; $('texto').value = t ? t.t : ''; if (t) { letra = t.letra; tinta = t.tinta; } todo(); giraA(c); }
$('cero').onclick = () => { const c = E.color; E = nuevo(); E.color = c; $('texto').value = ''; $('aviso').textContent = ''; $('fondo-caja').hidden = true; original = null; todo(); giraA('delante'); };
$('guardar').onclick = () => { if (foto) foto(); };

const cmTxt = v => String(v).replace('.', ',') + ' cm';
function mandos() {
  const p = elegida(); $('mandos').hidden = !p; if (!p) return;
  $('ancho').value = p.cm; $('ancho-v').textContent = cmTxt(Math.round(p.cm * 2) / 2); $('giro').value = p.giro; $('giro-v').textContent = Math.round(p.giro) + '°';
  $('pasar').textContent = E.cara === 'delante' ? 'Pasar a la espalda' : 'Pasar delante';
}
function todo() {
  if (!elegida()) E.sel = piezas(E.cara)[0] || E.sel;
  const marca = (c, f) => [...c.children].forEach((b, i) => b.setAttribute('aria-pressed', f(b, i)));
  marca($('colores'), (b, i) => i === E.color); $('nombre-color').textContent = COLORES[E.color][0];
  const d = E[E.cara].dibujo; marca($('dibujos'), b => !!d && b.dataset.id === d.id); $('nombre-dibujo').textContent = d ? d.n : '';
  marca($('letras'), (b, i) => i === letra); marca($('tintas'), (b, i) => i === tinta);
  raiz.querySelectorAll('[data-pz-cara]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pzCara === E.cara));
  const z = $('piezas'); z.textContent = ''; const l = piezas(E.cara);
  if (!l.length) { const p = document.createElement('p'); p.textContent = 'Este lado está vacío. Pon un dibujo, una imagen o un texto.'; z.append(p); }
  l.forEach(k => { const b = boton(z, NOMBRE[k], () => { E.sel = k; todo(); }); b.textContent = NOMBRE[k]; b.removeAttribute('title'); b.setAttribute('aria-pressed', k === E.sel); });
  mandos(); pinta3d();
}

/* ---------- la camiseta ---------- */
function falla() { $('carga').textContent = 'Este navegador no puede enseñar la camiseta en 3D. Ábrela en otro móvil u ordenador.'; escena.classList.remove('lista'); $('guardar').hidden = true; }
async function monta() {
  const [T, meta, bin] = await Promise.all([import('../pieza3d/three.module.min.js'), fetch(B + 'camiseta.json' + V).then(r => { if (!r.ok) throw 0; return r.json(); }), fetch(B + 'camiseta.bin' + V).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })]);
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const movil = matchMedia('(max-width:900px)').matches || matchMedia('(pointer:coarse)').matches;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; escena.prepend(r.domElement);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 20), G = new T.Group(); S.add(G);

  // luz: sol de tarde por la izquierda, cielo de relleno
  const estudio = new T.Scene(), luzCaja = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  estudio.background = new T.Color('#c9cdd0'); luzCaja('#fff4e0', 5, -4, 3, 3, 4, 4); luzCaja('#f4f8fb', 2.6, 4, 2, 2, 3, 5); luzCaja('#ffffff', 2.2, 0, 5, 0, 6, 6); luzCaja('#eef3f5', 1.6, 0, 1, -5, 6, 4);
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(estudio, .035).texture; S.environmentIntensity = .72; pm.dispose();
  const sol = new T.DirectionalLight('#fffaf3', 1.75); sol.position.set(-1.5, 2.1, 2.3); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -.6, right: .6, top: .65, bottom: -.65, near: 1.5, far: 5.5 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .004; sol.shadow.radius = 5; S.add(sol);
  const contra = new T.DirectionalLight('#f3f8fb', .7); contra.position.set(2, 1.2, -2); S.add(contra);

  // geometría
  const { v, i: ni, lo, hi, ulo, uhi, grupos } = meta, P = new Uint16Array(bin, 0, v * 4), U = new Uint16Array(bin, v * 8, v * 2), N = new Int8Array(bin, v * 12, v * 4), I = new Uint16Array(bin, v * 16, ni);
  const po = new Float32Array(v * 3), uv = new Float32Array(v * 2), no = new Float32Array(v * 3), co = new Float32Array(v * 3), cy = (lo[1] + hi[1]) / 2;
  for (let k = 0; k < v; k++) {
    for (let j = 0; j < 3; j++) { po[k * 3 + j] = lo[j] + P[k * 4 + j] / 65535 * (hi[j] - lo[j]) - (j === 1 ? cy : 0); no[k * 3 + j] = N[k * 4 + j] / 127; co[k * 3 + j] = .42 + .58 * Math.pow(Math.max(0, N[k * 4 + 3]) / 127, 1.25); }
    for (let j = 0; j < 2; j++) uv[k * 2 + j] = ulo[j] + U[k * 2 + j] / 65535 * (uhi[j] - ulo[j]);
  }
  const at = { position: new T.BufferAttribute(po, 3), normal: new T.BufferAttribute(no, 3), uv: new T.BufferAttribute(uv, 2), color: new T.BufferAttribute(co, 3) };
  const parte = n => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); const gs = grupos.filter(x => x[0] === n), l = []; gs.forEach(x => l.push(...I.subarray(x[1], x[1] + x[2]))); g.setIndex(new T.BufferAttribute(new Uint16Array(l), 1)); g.computeBoundingSphere(); return g; };

  // punto de algodón y canalé
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const lien = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const rep = (c, x, y) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = ani; return t; };
  const punto = lien(128, 128, (g, w) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, w); g.lineCap = 'round'; for (let y = -1; y < 9; y++) for (let x = 0; x < 8; x++) { const a = x * 16 + 8, b = y * 16; g.lineWidth = 6; g.strokeStyle = `rgb(${200 + Math.random() * 40 | 0},0,0)`.replace(/(\d+),0,0/, '$1,$1,$1'); g.beginPath(); g.moveTo(a - 5, b + 2); g.lineTo(a - 1, b + 15); g.moveTo(a + 5, b + 2); g.lineTo(a + 1, b + 15); g.stroke(); } });
  const canale = lien(64, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#222'); q.addColorStop(.5, '#fff'); q.addColorStop(1, '#222'); g.fillStyle = q; g.fillRect(0, 0, w, h); });

  const uT = { value: 0 }, uA = { value: 0 }; // el levante: el bajo se mueve un poco
  const viento = m => { m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uA = uA; s.vertexShader = 'uniform float uT,uA;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float lv=smoothstep(.16,-.36,position.y);transformed.z+=uA*lv*(sin(position.x*8.+position.y*7.-uT*1.9)+.5*sin(position.x*15.-uT*3.1))*.0065;transformed.x+=uA*lv*sin(position.y*6.-uT*1.3)*.006;`); }; return m; };
  const W = movil ? 1536 : 2048, H = Math.round(W * .74 / .82), PX = W / .82; // píxeles por metro
  const tela = {}, lz = {};
  const base = o => viento(new T.MeshPhysicalMaterial(Object.assign({ roughness: .94, vertexColors: true, sheen: .35, sheenRoughness: .7, envMapIntensity: 1 }, o)));
  for (const c of ['delante', 'espalda']) {
    lz[c] = document.createElement('canvas'); lz[c].width = W; lz[c].height = H; const t = tela[c] = new T.CanvasTexture(lz[c]); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const g = parte(c), m = new T.Mesh(g, base({ map: t, bumpMap: rep(punto, 66, 60), bumpScale: .55 })); m.name = c; m.castShadow = m.receiveShadow = true; G.add(m);
    const d = new T.Mesh(g, base({ side: T.BackSide, color: '#fff' })); d.name = 'dentro'; d.receiveShadow = true; G.add(d);
  }
  const cuello = new T.Mesh(parte('cuello'), base({ side: T.DoubleSide, bumpMap: rep(canale, 34, 1), bumpScale: 2.4 })); cuello.castShadow = cuello.receiveShadow = true; G.add(cuello);
  const dobla = new T.Mesh(parte('dobla'), base({ side: T.DoubleSide })); dobla.receiveShadow = true; G.add(dobla);
  const suelo = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: new T.CanvasTexture(lien(256, 256, (g, w) => { const q = g.createRadialGradient(128, 128, 4, 128, 128, 120); q.addColorStop(0, 'rgba(18,42,66,.42)'); q.addColorStop(.45, 'rgba(18,42,66,.16)'); q.addColorStop(1, 'rgba(18,42,66,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); })) }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.47; suelo.scale.set(.32, .2, 1); S.add(suelo);

  const moteado = lien(512, 512, (g, w) => { for (let k = 0; k < 5200; k++) { g.strokeStyle = Math.random() > .5 ? 'rgba(255,255,255,.20)' : 'rgba(60,62,70,.17)'; g.lineWidth = .8 + Math.random(); const x = Math.random() * w, y = Math.random() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3 + Math.random() * 12, y + (Math.random() - .5) * 3); g.stroke(); } });
  const aX = x => (x + .41) * PX, aY = y => H - y * PX;
  let marco = 0;
  function pintaCara(c, limpio) {
    const g = lz[c].getContext('2d'), [, col, mota] = COLORES[E.color], os = claro(col) ? 'rgba(20,20,40,' : (col === '#19171c' ? 'rgba(255,255,255,' : 'rgba(0,0,0,');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, 0, W, H);
    if (mota) { g.fillStyle = g.createPattern(moteado, 'repeat'); g.fillRect(0, 0, W, H); }
    // pespuntes: bajo, puños y sisa
    const raya = (pts, a, dash, w) => { g.strokeStyle = os + a + ')'; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(aX(p[0]), aY(p[1])) : g.moveTo(aX(p[0]), aY(p[1]))); g.stroke(); g.setLineDash([]); };
    for (const y of [.021, .0245]) raya([[-.3, y], [.3, y]], .3, [6, 3], 1.6);
    for (const s of [-1, 1]) {
      for (const k of [.021, .0245]) { const ux = -.865 * k, uy = .502 * k; raya([[s * (.408 + ux), .574 + uy], [s * (.311 + ux), .407 + uy]], .3, [6, 3], 1.6); }
      const sisa = []; for (let q = 0; q <= 12; q++) { const t = q / 12; sisa.push([s * ((1 - t) ** 2 * .218 + 2 * t * (1 - t) * .176 + t * t * .263), (1 - t) ** 2 * .683 + 2 * t * (1 - t) * .56 + t * t * .452]); }
      raya(sisa, .34, [], 2.4); raya(sisa.map(p => [p[0] - s * .004, p[1]]), .13, [], 5);
    }
    for (const k of piezas(c)) {
      const p = E[c][k], w = p.cm / 100 * PX, h = w / p.r; g.save(); g.translate(aX(p.x), aY(p.y)); g.rotate(p.giro * Math.PI / 180); g.imageSmoothingQuality = 'high'; g.drawImage(dibuja(p), -w / 2, -h / 2, w, h);
      if (!limpio && marco && c === E.cara && k === E.sel) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); g.strokeStyle = '#2b2c80'; g.lineWidth = 3; g.setLineDash([16, 10]); g.strokeRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); }
      g.restore();
    }
    tela[c].needsUpdate = true;
  }
  let sucio = true; const col = new T.Color();
  function pinta(limpio) { sucio = false; pintaCara('delante', limpio === true); pintaCara('espalda', limpio === true); col.set(COLORES[E.color][1]); G.children.forEach(m => { if (!m.material.map) { m.material.color.copy(col); if (m.name === 'dentro') m.material.color.multiplyScalar(.82); } }); }
  pinta3d = () => { sucio = true; pide(); };

  // girar y mover
  let giro = quieto() ? 0 : -2.6, meta_ = 0, vel = 0, incl = 0, tIncl = 0, zoom = 1;
  giraA = c => { const b = c === 'espalda' ? Math.PI : 0; meta_ = b + Math.round((giro - b) / (2 * Math.PI)) * 2 * Math.PI; if (quieto()) giro = meta_; vel = 0; pide(); };
  const ray = new T.Raycaster(), pt = new T.Vector2();
  const toca = e => { const q = r.domElement.getBoundingClientRect(); pt.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(G.children.filter(m => m.name === 'delante' || m.name === 'espalda'), false)[0]; return h ? { c: h.object.name, x: h.uv.x * .82 - .41, y: h.uv.y * .74 } : null; };
  const sobre = h => { if (!h) return null; const l = piezas(h.c); if (h.c === E.cara && l.includes(E.sel)) { l.splice(l.indexOf(E.sel), 1); l.push(E.sel); } for (const k of l.reverse()) { const p = E[h.c][k], a = p.giro * Math.PI / 180, dx = h.x - p.x, dy = -(h.y - p.y), x = dx * Math.cos(a) + dy * Math.sin(a), y = -dx * Math.sin(a) + dy * Math.cos(a), w = p.cm / 200; if (Math.abs(x) < w + .008 && Math.abs(y) < w / p.r + .008) return k; } return null; };
  const dedos = new Map(); let mueve = null, pinza = null; const cv = r.domElement;
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) { const [a, b] = [...dedos.values()], p = elegida(); mueve = null; pinza = p && { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), cm: p.cm, giro: p.giro }; return; }
    const h = toca(e), k = sobre(h);
    if (k) { if (h.c !== E.cara) cambiaCara(h.c, k); else if (k !== E.sel) { E.sel = k; todo(); } const p = E[h.c][k]; mueve = { c: h.c, p, dx: p.x - h.x, dy: p.y - h.y }; marco = 1; vel = 0; pinta3d(); }
    escena.classList.add('agarra');
  });
  cv.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId);
    if (!d) { if (e.pointerType === 'mouse') escena.classList.toggle('encima', !!sobre(toca(e))); return; }
    const mx = e.clientX - d.x, my = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    if (dedos.size === 2 && pinza) { const [a, b] = [...dedos.values()], p = elegida(); if (!p) return; p.cm = Math.min(38, Math.max(4, pinza.cm * Math.hypot(a.x - b.x, a.y - b.y) / pinza.d)); p.alto = p.cm / p.r; let g = pinza.giro + (Math.atan2(b.y - a.y, b.x - a.x) - pinza.a) * 180 / Math.PI; g = ((g + 540) % 360) - 180; p.giro = Math.abs(g) < 4 ? 0 : g; mandos(); pinta3d(); return; }
    if (dedos.size > 1) return;
    if (mueve) { const h = toca(e); if (!h || h.c !== mueve.c) return; const p = mueve.p; p.x = Math.max(-.24, Math.min(.24, h.x + mueve.dx)); p.y = Math.max(.05, Math.min(.64, h.y + mueve.dy)); if (Math.abs(p.x) < .007) p.x = 0; pinta3d(); return; }
    const k = Math.PI * 1.15 / Math.max(320, Math.min(cv.clientWidth, 900)); giro += mx * k; meta_ = giro; vel = mx * k; tIncl = Math.max(-.16, Math.min(.3, tIncl + my * .003)); pide();
  });
  const suelta = e => {
    if (!dedos.delete(e.pointerId)) return; if (dedos.size < 2) pinza = null;
    if (!dedos.size) { escena.classList.remove('agarra'); if (marco) { marco = 0; pinta3d(); } else if (!mueve) { if (!quieto()) meta_ = giro + vel * 9; const v = Math.cos(meta_) >= 0 ? 'delante' : 'espalda'; if (v !== E.cara) { E.cara = v; E.sel = piezas(v)[0] || 'dibujo'; const t = E[v].texto; $('texto').value = t ? t.t : ''; todo(); } } mueve = null; }
  };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  escena.addEventListener('keydown', e => { if (e.target !== escena) return; const d = { ArrowLeft: -.4, ArrowRight: .4 }[e.key]; if (d) { meta_ += d; if (quieto()) giro = meta_; pide(); e.preventDefault(); } });

  let an = 0, al = 0;
  function mide() { const w = escena.clientWidth, h = escena.clientHeight; if (w === an && h === al) return; an = w; al = h; r.setSize(w, h, false); encuadra(cam, w, h); pide(); }
  function encuadra(c, w, h) { const estrecho = w < 700; c.aspect = w / h; const util = estrecho ? h - 158 : h - 190, alto = .80 * h / Math.max(160, util), ancho = .86 / c.aspect, f = Math.max(alto, ancho); c.position.set(0, .06, f / 2 / Math.tan(c.fov * Math.PI / 360)); c.lookAt(0, 0, 0); c.setViewOffset(w, h, 0, estrecho ? -18 : -8, w, h); c.updateProjectionMatrix(); }
  new ResizeObserver(mide).observe(escena);
  let vivo = true, pedida = 0, antes = 0;
  new IntersectionObserver(x => { vivo = x[0].isIntersecting; pide(); }).observe(escena); document.addEventListener('visibilitychange', pide);
  function pide() { if (!pedida && vivo && !document.hidden) pedida = requestAnimationFrame(cuadro); }
  function cuadro(t) {
    pedida = 0; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
    if (sucio) pinta();
    const q = quieto(), s = q ? 1 : 1 - Math.exp(-dt * 6); giro += (meta_ - giro) * s; incl += (tIncl - incl) * s; if (!dedos.size) tIncl *= .97;
    if (!q) uT.value += dt; uA.value = q ? 0 : 1;
    G.rotation.y = giro + (q || mueve ? 0 : Math.sin(uT.value * .55) * .035); G.rotation.x = incl; r.render(S, cam);
    if (!q || Math.abs(meta_ - giro) > .001) pide();
  }
  addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-quieto]')) setTimeout(pide, 50); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); falla(); });

  foto = () => {
    const L = 1100, c = lien(L * 2, L, (g, w, h) => { const q = g.createRadialGradient(w / 2, h * .35, 80, w / 2, h * .4, w * .62); q.addColorStop(0, '#eef7f9'); q.addColorStop(1, '#a9d6e0'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), g = c.getContext('2d');
    const pr = r.getPixelRatio(), k = new T.PerspectiveCamera(24, 1, .1, 20); k.position.set(0, .06, 2.05); k.lookAt(0, 0, 0); pinta(true); r.setPixelRatio(1); r.setSize(L, L, false); uA.value = 0; G.rotation.x = 0;
    [.12, Math.PI + .12].forEach((a, i) => { G.rotation.y = a; r.render(S, k); g.drawImage(cv, i * L, 0); });
    r.setPixelRatio(pr); r.setSize(an, al, false); sucio = true; pide();
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-camiseta-nam-nam.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  };
  mide(); pinta(); await r.compileAsync(S, cam); cuadro(performance.now()); escena.classList.add('lista'); pide();
}
todo();
trae('cadiz-es-mi-sitio').then(img => { if (!piezas('delante').length && !pedido) { E.delante.dibujo = { id: 'cadiz-es-mi-sitio', n: 'Cádiz es mi sitio', img, r: img.width / img.height, cm: 30, x: 0, y: PECHO - .01, giro: 0 }; todo(); } }).catch(() => {});
monta().catch(e => { console.error(e); falla(); });
