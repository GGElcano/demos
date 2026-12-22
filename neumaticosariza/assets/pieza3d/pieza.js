// Estantería de un taller de neumáticos ordenada por altura. Los productos son las fotos reales de la tienda;
// solo se modela el taller. El medidor marca el diámetro que resulta de cada medida, y la foto se escala a ese diámetro.
const FR = 'Firestone Roadhawk';
const RUEDAS = [
  // [ficha, nombre, foto, ancho, perfil, llanta, índice, precio]
  ['firestone-185-60-r14-82t-roadhawk', FR, 'roadhawk', 185, 60, 14, '82T'],
  ['firestone-175-65-r14-82t-roadhawk', FR, 'roadhawk', 175, 65, 14, '82T'],
  ['firestone-185-60-r15-84t-roadhawk', FR, 'roadhawk', 185, 60, 15, '84T'],
  ['185-65-r15-88h-altimax-one', 'General Altimax One', 'altimax', 185, 65, 15, '88H', '56 €, IVA y ecotasas incluidos'],
  ['firestone-185-65-r15-88h-roadhawk', FR, 'roadhawk', 185, 65, 15, '88H'],
  ['dunlop-205-55-16-91v-bluresponse', 'Dunlop BluResponse', 'dunlop', 205, 55, 16, '91V'],
  ['firestone-205-55-r16-91v-roadhawk', FR, 'roadhawk', 205, 55, 16, '91V'],
  ['225-45r17-general-by-c0ntinental', 'General Altimax One S', 'general', 225, 45, 17, ''],
  ['firestone-225-45-r17-91y-roadhawk', FR, 'roadhawk', 225, 45, 17, '91Y'],
  ['firestone-195-65-r15-91h-roadhawk-2', FR, 'roadhawk', 195, 65, 15, '91H'],
  ['firestone-205-50-r17-93w-roadhawk', FR, 'roadhawk', 205, 50, 17, '93W'],
  ['firestone-215-50-r17-95w-roadhawk', FR, 'roadhawk', 215, 50, 17, '95W'],
  ['firestone-215-55-r17-94w-roadhawk', FR, 'roadhawk', 215, 55, 17, '94W']
].map(([ficha, nombre, foto, an, pe, ll, ind, precio]) => ({ ficha, nombre, foto, an, pe, ll, ind, precio, diam: Math.round(ll * 25.4 + 2 * an * pe / 100), medida: `${an}/${pe} R${ll}${ind ? ' ' + ind : ''}` }));
// balda de arriba: [foto, ficha, alto en metros, unidades]
const ARRIBA = [
  ['r-michelin', 'neumaticos-michelin', .65, 1], ['c-repsol10', 'aceite-repsol-elite-evolution-10w40', .31, 2], ['r-pirelli', 'neumaticos-pirelli', .65, 1],
  ['c-bat74', 'bateria-ultrax-74ah', .22, 2], ['r-continental', 'neumaticos-continental', .65, 1], ['c-castrol', 'aceite-castrol-edge-titanium-fst-5w30-5l', .32, 2],
  ['r-michelin', 'neumaticos-michelin', .65, 1], ['c-total', 'aceite-0w30-total-quartz-ineo-first-c1-5l', .32, 2], ['r-pirelli', 'neumaticos-pirelli', .65, 1],
  ['c-repsol5', 'aceite-repsol-elite-5w30-507-504', .32, 2], ['r-continental', 'neumaticos-continental', .65, 1], ['c-bat60', 'bateria-ultrax-60ah', .23, 2],
  ['r-michelin', 'neumaticos-michelin', .65, 1]
];
const CARGA = { 82: 475, 84: 500, 88: 560, 91: 615, 93: 650, 94: 670, 95: 690 }, VELOCIDAD = { T: 190, H: 210, V: 240, W: 270, Y: 300 };
const raiz = document.querySelector('[data-es]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const N = RUEDAS.length, P = .84, INICIO = 3;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const tope = i => Math.max(0, Math.min(N - 1, i));
let actual = -1, destino = INICIO, irA = i => { destino = tope(i); pintaFicha(destino); };

const sel = q$('[data-es-medida]');
RUEDAS.forEach((r, i) => sel.add(new Option(`${r.medida}, ${r.nombre}`, i)));
function pintaFicha(i) {
  i = tope(i); if (i === actual) return; actual = i;
  const r = RUEDAS[i], filas = [['Ancho', r.an + ' mm'], ['Perfil', `${r.pe} % del ancho, ${Math.round(r.an * r.pe / 100)} mm`], ['Llanta', r.ll + ' pulgadas']];
  if (r.ind) filas.push(['Aguanta', `${CARGA[parseInt(r.ind)]} kg por rueda, hasta ${VELOCIDAD[r.ind.slice(-1)]} km/h`]);
  q$('[data-es-nombre]').textContent = r.nombre; q$('[data-es-num]').textContent = r.medida;
  q$('[data-es-datos]').replaceChildren(...filas.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
  q$('[data-es-precio]').textContent = r.precio || 'Precio por WhatsApp desde su ficha';
  q$('[data-es-ver]').href = 'producto/' + r.ficha + '.html'; sel.value = i;
  raiz.querySelectorAll('[data-es-paso]').forEach(b => { b.style.opacity = tope(i + +b.dataset.esPaso) === i ? .4 : 1; });
}
pintaFicha(INICIO);
sel.addEventListener('change', () => irA(+sel.value));
raiz.querySelectorAll('[data-es-paso]').forEach(b => b.addEventListener('click', () => irA(destino + +b.dataset.esPaso)));
escena.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { irA(destino + d); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q$('[data-es-foto]').hidden = false;
  q$('[data-es-intro]').textContent = 'Es el número grande que lleva tu rueda en el lateral. Elígelo aquí o pasa de una a otra con los botones.';
  irA = i => { destino = tope(i); pintaFicha(destino); };
}
const hayWebgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const suave = t => t * t * (3 - 2 * t), LETRA = "'Orbitron',system-ui,sans-serif";

async function montar(T) {
  await Promise.race([document.fonts.load(`800 80px Orbitron`), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#e4e7ea');
  const cam = new T.PerspectiveCamera(32, 1, .1, 40);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const L = (N - 1) * P, XC = L / 2, LARGO = L + 9;

  // reflejos del taller para el metal y el suelo: una nave con fluorescentes y una puerta abierta
  {
    const E = new T.Scene(), b = (c, k, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); E.add(m); };
    b('#8d9299', 1, 14, 8, 14, 0, 2, 0);
    for (const x of [-4, -1.3, 1.3, 4]) b('#ffffff', 9, .5, .1, 8, x, 5.4, 0);
    b('#dcebff', 4, .1, 4, 5, 6.8, 2.2, 2); b('#5a5f66', 1, 14, .1, 14, 0, -1.8, 0);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose();
  }
  S.add(new T.HemisphereLight('#ffffff', '#8f949b', .9));
  const sol = new T.DirectionalLight('#fff4e4', 2.5); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.6, right: 3.6, top: 2.6, bottom: -2.2, near: 1, far: 12 });
  sol.shadow.bias = -.0005; sol.shadow.normalBias = .012; sol.shadow.radius = 6; S.add(sol, sol.target);

  const sombraSi = (m, c = true, d = true) => { m.castShadow = c; m.receiveShadow = d; return m; };
  // pared de azulejo de taller, con la franja roja y el nombre
  const azul = lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#c3c7cb'; g.fillRect(0, 0, w, w);
    for (let f = 0; f < 8; f++) for (let c = -1; c < 4; c++) { const k = 236 + azar() * 12; g.fillStyle = `rgb(${k},${k + 1},${k + 2})`; g.beginPath(); g.roundRect(c * 256 + (f % 2) * 128 + 4, f * 128 + 4, 248, 120, 7); g.fill(); }
  });
  const relieve = lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, w);
    for (let f = 0; f < 8; f++) for (let c = -1; c < 4; c++) for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(255,255,255,${.3})`; g.beginPath(); g.roundRect(c * 256 + (f % 2) * 128 + 3 + k, f * 128 + 3 + k, 250 - 2 * k, 122 - 2 * k, 8); g.fill(); }
  });
  const ZP = -1.25, pared = sombraSi(new T.Mesh(new T.PlaneGeometry(LARGO, 2.3), new T.MeshStandardMaterial({ map: tex(azul, LARGO / .8, 2.3 / .8), bumpMap: tex(relieve, LARGO / .8, 2.3 / .8, false), bumpScale: 1.6, roughness: .3 })), false);
  pared.position.set(XC, 1.15, ZP); S.add(pared);
  const franja = sombraSi(new T.Mesh(new T.PlaneGeometry(LARGO, .4), new T.MeshStandardMaterial({ color: '#d8dbdf', roughness: .5 })), false);
  franja.position.set(XC, 2.5, ZP); S.add(franja);
  const alta = sombraSi(new T.Mesh(new T.PlaneGeometry(LARGO, 2), new T.MeshStandardMaterial({ color: '#eceef0', roughness: .9 })), false); alta.position.set(XC, 3.7, ZP); S.add(alta);

  // suelo de hormigón pulido
  const horm = lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#9b9fa4'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const x = azar() * w, y = azar() * w, s = 60 + azar() * 190, d = g.createRadialGradient(x, y, 0, x, y, s), c = azar() > .5 ? '255,255,255' : '60,66,74'; d.addColorStop(0, `rgba(${c},.055)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; for (const a of [-w, 0, w]) for (const b of [-w, 0, w]) { g.setTransform(1, 0, 0, 1, a, b); g.fillRect(x - s, y - s, 2 * s, 2 * s); } g.setTransform(1, 0, 0, 1, 0, 0); }
    for (let i = 0; i < 15000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(30,34,40,.09)'; const s = .8 + azar() * 1.6; g.fillRect(azar() * w, azar() * w, s, s); }
  });
  const suelo = sombraSi(new T.Mesh(new T.PlaneGeometry(LARGO, 8), new T.MeshStandardMaterial({ map: tex(horm, LARGO / 3, 8 / 3), roughness: .34, metalness: 0 })), false);
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(XC, 0, ZP + 4); S.add(suelo);
  const ZR = 1.3;
  for (const [z, a, c] of [[ZR + .36, .07, '#e01712'], [ZR - .5, .02, '#e8eaec']]) { const l = sombraSi(new T.Mesh(new T.PlaneGeometry(LARGO, a), new T.MeshStandardMaterial({ color: c, roughness: .45 })), false); l.rotation.x = -Math.PI / 2; l.position.set(XC, .002, z); S.add(l); }

  // estantería: montantes con taladros, largueros rojos y tubos donde apoyan las ruedas
  const YB = .2, YA = 1.17, ZA = -.12, ZD = -.72, ZM = (ZA + ZD) / 2;
  const acero = new T.MeshStandardMaterial({ color: '#c6cbd1', roughness: .3, metalness: .9 }), rojo = new T.MeshStandardMaterial({ color: '#d51410', roughness: .36, metalness: .15 }), goma = new T.MeshStandardMaterial({ color: '#1a1c1f', roughness: .75 });
  const chapa = tex(lienzo(64, 256, (g, w, h) => { g.fillStyle = '#3a4048'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#14171a'; g.beginPath(); g.roundRect(24, i * 64 + 14, 16, 34, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; g.stroke(); } }), 1, 6);
  const mMont = new T.MeshStandardMaterial({ map: chapa, roughness: .42, metalness: .35 });
  const X0 = -P * .5 - P, X1 = L + P * 1.5, mont = [];
  for (let x = X0; x <= X1 + .01; x += P * 2) mont.push(x);
  const gM = new T.BoxGeometry(.06, 2.02, .05), gPie = new T.BoxGeometry(.12, .012, .1), O = new T.Object3D();
  const inst = (g, m, lista) => { const i = sombraSi(new T.InstancedMesh(g, m, lista.length)); lista.forEach((p, k) => { O.position.set(p[0], p[1], p[2]); O.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); O.updateMatrix(); i.setMatrixAt(k, O.matrix); }); i.frustumCulled = false; S.add(i); return i; };
  inst(gM, mMont, mont.flatMap(x => [[x, 1.01, ZA], [x, 1.01, ZD]]));
  inst(gPie, acero, mont.flatMap(x => [[x, .006, ZA], [x, .006, ZD]]));
  const diag = Math.hypot(ZA - ZD, .8); inst(new T.BoxGeometry(.016, diag, .02), acero, mont.flatMap(x => [[x, .6, ZM, Math.atan2(ZA - ZD, .8)], [x, 1.45, ZM, -Math.atan2(ZA - ZD, .8)]]));
  const largo = X1 - X0, barra = (g, m, y, z, rx = 0, rz = 0) => { const b = sombraSi(new T.Mesh(g, m)); b.position.set((X0 + X1) / 2, y, z); b.rotation.set(rx, 0, rz); S.add(b); };
  const gL = new T.BoxGeometry(largo, .085, .036); for (const z of [ZA + .03, ZD - .03]) { barra(gL, rojo, YA - .05, z); barra(gL, rojo, YB - .06, z); }
  // el nombre del taller rotulado en el larguero, como en las estanterías de almacén
  const rotulo = tex(lienzo(1024, 96, (g, w, h) => { g.fillStyle = '#fff'; g.font = `800 62px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEUMÁTICOS ARIZA', w / 2, h / 2 + 4); }));
  const mRot = new T.MeshBasicMaterial({ map: rotulo, transparent: true, depthWrite: false, toneMapped: false });
  mont.slice(0, -1).forEach(x => { const m = new T.Mesh(new T.PlaneGeometry(.85, .08), mRot); m.position.set(x + P, YA - .05, ZA + .0495); S.add(m); });
  const gT = new T.CylinderGeometry(.021, .021, largo, 20); for (const z of [ZM - .15, ZM + .15]) barra(gT, acero, YB - .005, z, 0, Math.PI / 2);
  barra(new T.BoxGeometry(largo, .014, ZA - ZD), new T.MeshStandardMaterial({ color: '#aab0b7', roughness: .5, metalness: .5 }), YA, ZM);
  inst(new T.CylinderGeometry(.009, .009, .04, 6), acero, mont.flatMap(x => [YA - .05, YB - .06].flatMap(y => [[x - .05, y, ZA + .04, Math.PI / 2], [x + .05, y, ZA + .04, Math.PI / 2]])));

  // fotos reales
  const carga = new T.TextureLoader(), nombres = [...new Set([...RUEDAS.map(x => 'r-' + x.foto), ...ARRIBA.map(x => x[0])])], fotos = {};
  await Promise.all(nombres.map(async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; fotos[n] = t; }));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(8,10,14,.8)'); d.addColorStop(.5, 'rgba(8,10,14,.36)'); d.addColorStop(1, 'rgba(8,10,14,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const matS = new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false });
  const tocables = [];
  function foto(n, alto, enlace) {
    const t = fotos[n], ancho = alto * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, alto); g.translate(0, alto / 2, 0);
    const m = sombraSi(new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false })), true, false);
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.12, ancho * .5), matS); s.rotation.x = -Math.PI / 2; s.renderOrder = -1;
    Object.assign(m.userData, enlace); tocables.push(m); S.add(m, s); return { m, s, ancho, alto };
  }
  const ruedas = RUEDAS.map((x, i) => {
    const f = foto('r-' + x.foto, x.diam / 1000, { i }), rf = new T.Mesh(f.m.geometry, new T.MeshBasicMaterial({ map: fotos['r-' + x.foto], transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
    rf.scale.y = -1; rf.renderOrder = -2; S.add(rf); return Object.assign(f, { rf });
  });
  const arriba = [];
  ARRIBA.forEach(([n, ficha, alto, u], i) => { for (let k = 0; k < u; k++) { const f = foto(n, alto, { ficha }); f.x = i * P + (k - (u - 1) / 2) * f.ancho * 1.06; f.m.position.set(f.x, YA + .008, ZM + .06 + k * .02); f.s.position.set(f.x, YA + .012, ZM + .08); f.m.material.color.set('#e9ebee'); arriba.push(f); } });

  // medidor: regla con marcas cada centímetro y un brazo que baja hasta tocar la goma
  const med = new T.Group(); S.add(med); const HM = .86;
  const base = sombraSi(new T.Mesh(new T.CylinderGeometry(.085, .095, .03, 40), goma)); base.position.y = .015; med.add(base);
  const regla = lienzo(192, 2064, (g, w, h) => {
    g.fillStyle = '#f4f5f6'; g.fillRect(0, 0, w, h); g.fillStyle = '#15171a'; g.textAlign = 'right'; g.textBaseline = 'middle'; const e = h / 860;
    for (let mm = 10; mm < 855; mm += 10) { const y = h - mm * e, l = mm % 100 ? (mm % 50 ? 40 : 62) : 92; g.fillRect(0, y - 2, l, mm % 100 ? 3.4 : 6); if (mm % 100 === 0) { g.font = `800 46px ${LETRA}`; g.fillText(mm / 10, w - 8, y); } }
  });
  const gR = new T.BoxGeometry(.08, HM, .016), blancoM = new T.MeshStandardMaterial({ color: '#d5d9dd', roughness: .35, metalness: .6 });
  const cinta = sombraSi(new T.Mesh(gR, [blancoM, blancoM, blancoM, blancoM, new T.MeshStandardMaterial({ map: tex(regla), roughness: .45 }), blancoM])); cinta.position.y = HM / 2; med.add(cinta);
  const brazo = new T.Group(); med.add(brazo);
  const pieza = (g, m, x, y, z) => { const b = sombraSi(new T.Mesh(g, m)); b.position.set(x, y, z); brazo.add(b); return b; };
  pieza(new T.BoxGeometry(.5, .014, .05), rojo, -.26, .007, 0); pieza(new T.BoxGeometry(.1, .06, .04), rojo, 0, .03, 0);
  const pomo = pieza(new T.CylinderGeometry(.016, .016, .03, 24), goma, .06, .03, 0); pomo.rotation.z = Math.PI / 2;
  const cPlaca = lienzo(768, 256, () => {}), tPlaca = tex(cPlaca), gP = cPlaca.getContext('2d'); let enPlaca = 0;
  const placa = new T.Mesh(new T.PlaneGeometry(.3, .1), new T.MeshBasicMaterial({ map: tPlaca, transparent: true, toneMapped: false })); placa.position.set(.02, .125, .03); brazo.add(placa);
  const rotula = mm => { if (mm === enPlaca) return; enPlaca = mm; gP.clearRect(0, 0, 768, 256); gP.fillStyle = '#15171a'; gP.beginPath(); gP.roundRect(0, 0, 768, 256, 40); gP.fill(); gP.fillStyle = '#fff'; gP.textAlign = 'center'; gP.textBaseline = 'middle'; gP.font = `800 122px ${LETRA}`; gP.fillText(mm + ' mm', 384, 136); tPlaca.needsUpdate = true; };

  let pos = quieto() ? INICIO : 0, meta = destino, arrastra = false, visible = false, pide = 0, antes = 0, movil = false, px = 0, pxm = 0, dirSombra = NaN;
  const gris = new T.Color('#cfd3d8'), blanco = new T.Color('#ffffff');
  function coloca() {
    const x = pos * P; cam.position.x = x + px * .32 + (movil ? .06 : .12); cam.lookAt(x + (movil ? .06 : .12), movil ? .62 : .8, 0);
    sol.position.set(x + 2.4, 4.7, 4.6); sol.target.position.set(x, .7, 0);
    ruedas.forEach((f, i) => {
      const o = suave(Math.max(0, 1 - Math.abs(i - pos) / .92)), z = ZM + (ZR - ZM) * o, y = YB * (1 - o) + Math.sin(o * Math.PI) * .05 - .004 * (1 - o), xr = i * P;
      f.m.position.set(xr, y + .003, z); f.m.rotation.y = Math.atan2(cam.position.x - xr, cam.position.z - z) * .8;
      f.m.material.color.copy(gris).lerp(blanco, o);
      f.s.position.set(xr, o > .6 ? .006 : YB - .03, z); f.s.visible = o > .82; 
      f.rf.position.set(xr, -.002, z); f.rf.rotation.y = f.m.rotation.y; f.rf.material.opacity = Math.max(0, o - .75) * .72; f.rf.visible = o > .76;
    });
    for (const f of arriba) f.m.rotation.y = Math.atan2(cam.position.x - f.x, cam.position.z - ZM) * .6;
    // al pasar de una rueda a otra el brazo sube, y baja al llegar
    const i = tope(Math.round(pos)), lejos = Math.min(1, Math.abs(pos - i) * 2.6), h = RUEDAS[i].diam / 1000;
    med.position.set(x + .4, 0, ZR + .015); brazo.position.y = h + .003 + (.8 - h) * suave(lejos); rotula(RUEDAS[i].diam);
    pintaFicha(i);
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    movil = innerWidth <= 860; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = movil ? 25 : 27; cam.position.set(0, movil ? 1.2 : 1.32, movil ? 5.4 : 5.7);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  const despierta = () => { if (!pide && visible) pide = requestAnimationFrame(cuadro); };
  // Si el equipo va justo baja algo la resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan: ahí se cargan fotos y luces.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(); if (antes) mideRitmo(real); antes = ms;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 5.5))); if (Math.abs(meta - pos) < .0006) pos = meta;
    if (q) pxm = 0; px += (pxm - px) * (q ? 1 : 1 - Math.exp(-dt * 4)); if (Math.abs(pxm - px) < .002) px = pxm;
    coloca(); if (dirSombra !== pos) { r.shadowMap.needsUpdate = true; dirSombra = pos; }
    r.render(S, cam);
    if (pos !== meta || px !== pxm || arrastra) despierta(); else antes = 0;
  }
  irA = i => { destino = tope(i); meta = destino; despierta(); };

  // arrastre con ratón y dedo; un toque trae la rueda o abre la ficha
  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; m0 = meta = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !quieto()) { const b = escena.getBoundingClientRect(); pxm = (e.clientX - b.left) / b.width * 2 - 1; despierta(); }
    if (!arrastra) return; meta = Math.max(-.3, Math.min(N - .7, m0 - (e.clientX - x0) / (movil ? 170 : 235))); despierta();
  });
  escena.addEventListener('pointerleave', () => { pxm = 0; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const d = meta - m0;
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(tocables)[0], u = t && t.object.userData;
      if (u && u.ficha) { location.href = 'producto/' + u.ficha + '.html'; return; }
      if (u && u.i === tope(Math.round(m0))) { location.href = 'producto/' + RUEDAS[u.i].ficha + '.html'; return; }
      irA(u ? u.i : Math.round(m0)); return;
    }
    // con un cuarto de recorrido ya pasa a la siguiente
    irA(Math.abs(d) < .25 ? Math.round(m0) : d > 0 ? Math.max(Math.ceil(m0 + d - .25), Math.round(m0)) : Math.min(Math.floor(m0 + d + .25), Math.round(m0)));
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; if (visible) { r.shadowMap.needsUpdate = true; despierta(); } }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
