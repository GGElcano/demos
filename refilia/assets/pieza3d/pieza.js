// Un pasillo de almacén con una cinta métrica en el suelo: el carro lleva el rollo y los metros salen de donde lo dejas.
// Los rollos son las fotos reales de la tienda y los precios, los suyos por metro; solo el almacén está modelado.
const ROLLOS = [
  {"f": "plana", "s": "manguera-plana-rylaqua-hd-plus", "n": "Manguera plana Rylaqua HD Plus", "d": "Riego agrícola y bombas de agua", "m": 0, "v": [["25 mm", 1.92], ["30 mm", 2.25], ["40 mm", 3.73], ["45 mm", 3.78], ["50 mm", 3.92], ["60 mm", 5.04], ["70 mm", 6.04], ["76 mm", 5.88], ["90 mm", 8.06], ["102 mm", 9.66], ["110 mm", 9.44], ["127 mm", 11.12], ["152 mm", 15.58], ["204 mm", 20.15]], "img": "assets/p/8-0.webp"},
  {"f": "azul", "s": "manguera-alta-presion-para-fitosanitarios", "n": "Manguera Tress Nobel Azul, 40 bar", "d": "Tratamientos y abonos líquidos", "m": 1, "v": [["8 x 14,5 mm", 2.86], ["10 x 17 mm", 2.88], ["12 x 20 mm", 3.75], ["16 x 24 mm", 5.08], ["19 x 28 mm", 7.3]], "img": "assets/p/55-0.webp"},
  {"f": "tcf", "s": "manguera-multiusos", "n": "Manguera multiusos TCF", "d": "Agua, aire y uso alimentario", "m": 5, "v": [["6,3 x 11 mm", 0.87], ["8 x 13 mm", 1.21], ["10 x 15 mm", 1.44], ["12,5 x 18 mm", 1.64], ["16 x 22 mm", 1.98], ["19 x 26 mm", 2.61], ["25 x 33 mm", 3.7], ["30 x 40 mm", 3.56], ["38 x 47 mm", 6.68], ["50 x 60 mm", 13.42]], "img": "assets/p/7-0.webp"},
  {"f": "super", "s": "manguera-pulverizacion-80-bar", "n": "Manguera Super Tress-Nobel, 80 bar", "d": "Pulverización a alta presión", "m": 1, "v": [["8 x 16,5 mm", 4.57], ["12 x 22 mm", 6.76], ["16 x 26,5 mm", 6.16], ["19 x 30,5 mm", 12.3]], "img": "assets/p/47-0.webp"},
  {"f": "aire", "s": "manguera-de-aire-para-compresor", "n": "Manguera de aire Technobel", "d": "Aire comprimido y taller", "m": 2, "v": [["6 x 11 mm", 2.78], ["8 x 14 mm", 3.72], ["10 x 16 mm", 4.35], ["12,7 x 17,5 mm", 6.16], ["16 x 23,5 mm", 7.18], ["19 x 27,5 mm", 8.79], ["25 x 34,5 mm", 17.4], ["30 x 40,5 mm", 23.35], ["40 x 52 mm", 32.37], ["50 x 64 mm", 46.33]], "img": "assets/p/31-0.webp"}
];
const MAX = 50, U = .62; // U: lo que mide un metro en la escena
const raiz = document.querySelector('[data-mt]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const euro = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
let rollo = 0, metros = 8, medidas = ROLLOS.map(x => x.m), mueve = () => {}, alCambiar = () => {};

function pinta() {
  const b = ROLLOS[rollo], [, p] = b.v[medidas[rollo]], m = metros === 1 ? '1 metro' : metros + ' metros';
  q$('[data-mt-metros]').textContent = metros; q$('[data-mt-unidad]').textContent = metros === 1 ? 'metro' : 'metros';
  q$('[data-mt-cuenta]').textContent = metros + ' m'; q$('[data-mt-total]').textContent = euro(p * metros);
  q$('[data-mt-metro]').textContent = euro(p) + ' el metro'; q$('[data-mt-pon]').textContent = 'Añadir ' + m + ' a la bolsa';
}
function ponMetros(m) { m = lim(Math.round(m), 1, MAX); if (m !== metros) { metros = m; pinta(); } }
function ponRollo(i) {
  rollo = i; const b = ROLLOS[i]; q$('[data-mt-ver]').textContent = b.n; q$('[data-mt-ver]').href = 'producto/' + b.s + '.html'; q$('[data-mt-para]').textContent = b.d;
  q$('[data-mt-medida]').replaceChildren(...b.v.map(([t], k) => new Option(t, k, k === medidas[i], k === medidas[i])));
  raiz.querySelectorAll('[data-mt-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  if (!q$('[data-mt-foto]').hidden) { q$('[data-mt-img]').src = 'assets/pieza3d/r-' + b.f + '.webp'; q$('[data-mt-img]').alt = b.n; }
  pinta(); alCambiar();
}
raiz.querySelectorAll('[data-mt-ir]').forEach(b => b.addEventListener('click', () => ponRollo(+b.dataset.mtIr)));
raiz.querySelectorAll('[data-mt-paso]').forEach(b => b.addEventListener('click', () => { ponMetros(metros + +b.dataset.mtPaso); mueve(); }));
q$('[data-mt-medida]').addEventListener('change', e => { medidas[rollo] = +e.target.value; pinta(); });
q$('[data-mt-pon]').addEventListener('click', () => { const b = ROLLOS[rollo], [t, p] = b.v[medidas[rollo]]; window.GGanadir && window.GGanadir({ s: b.s + '@' + t, n: b.n + ', ' + t + ', por metros', p, img: b.img, c: metros, u: 'metros' }); });
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); ponMetros(metros + d); mueve(); } });
ponRollo(0);

function sinWebgl() { escena.style.display = 'none'; q$('[data-mt-foto]').hidden = false; q$('.mt-txt p').textContent = 'Elige la manguera, la medida y los metros. Se corta por metro y el precio se calcula solo.'; ponRollo(rollo); }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.localClippingEnabled = true;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); S.background = new T.Color('#1b1e22'); S.fog = new T.Fog('#1b1e22', 9, 19);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o), O = new T.Object3D();
  const caja = (w, h, d, m, x, y, z, padre, sombra = true) => { const c = new T.Mesh(new T.BoxGeometry(w, h, d), m); c.position.set(x, y, z); c.castShadow = sombra; c.receiveShadow = true; padre.add(c); return c; };
  // muchas piezas iguales de una vez: l = [x, y, z, giro, escala]
  const siembra = (g, m, l, sombra = true) => { const I = new T.InstancedMesh(g, m, l.length); l.forEach(([x, y, z, a = 0, e = 1], i) => { O.position.set(x, y, z); O.rotation.set(0, a, 0); O.scale.setScalar(e); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.castShadow = sombra; I.receiveShadow = true; I.frustumCulled = false; S.add(I); return I; };
  const X0 = -9, X1 = MAX * U + 8, LARGO = X1 - X0, MEDIO = (X0 + X1) / 2;

  // luz de claraboya por delante, relleno frío del techo y un foco cálido que sigue al carro
  S.add(new T.HemisphereLight('#e9f1ff', '#5a4a3a', 1.5));
  const sol = new T.DirectionalLight('#fff0da', 3); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3.5, near: 1, far: 18 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);

  await respira();
  // suelo de hormigón fratasado, con juntas y roces de ruedas
  const horm = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8d8a84'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, e = entre(60, 220), c = azar() > .5 ? '255,250,240' : '30,26,22'; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -e || x + ox > w + e || y + oy < -e || y + oy > h + e) continue; const d = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, e); d.addColorStop(0, `rgba(${c},.075)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x + ox - e, y + oy - e, e * 2, e * 2); } }
    for (let i = 0; i < 15000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.1)' : 'rgba(20,18,16,.13)'; const s = .6 + azar() * 1.7; g.fillRect(azar() * w, azar() * h, s, s); }
    for (let i = 0; i < 16; i++) { g.strokeStyle = 'rgba(24,22,20,.1)'; g.lineWidth = entre(2, 7); const y = azar() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + entre(-20, 20), w * .6, y + entre(-20, 20), w, y); g.stroke(); }
    g.fillStyle = 'rgba(20,18,16,.5)'; g.fillRect(0, 0, 3, h);
  });
  await respira();
  const suelo = new T.Mesh(new T.PlaneGeometry(LARGO, 12), new T.MeshLambertMaterial({ map: tex(horm, LARGO / 3.4, 12 / 3.4) })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(MEDIO, 0, 0); suelo.receiveShadow = true; suelo.renderOrder = 2; S.add(suelo);
  // rayas del pasillo, gastadas
  const raya = tex(lienzo(1024, 64, (g, w, h) => { g.fillStyle = '#e9b23a'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${azar() * .5})`; g.fillRect(azar() * w, azar() * h, entre(1, 16), entre(1, 4)); } }), LARGO / 4, 1);
  for (const z of [-1.5, 1.85]) { const p = new T.Mesh(new T.PlaneGeometry(LARGO, .09), std({ map: raya, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -1 })); p.rotation.x = -Math.PI / 2; p.position.set(MEDIO, .004, z); p.receiveShadow = true; S.add(p); }

  await respira();
  // pared de chapa al fondo
  const chapa = tex(lienzo(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { const d = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); d.addColorStop(0, '#4b5057'); d.addColorStop(.35, '#737981'); d.addColorStop(.5, '#666c74'); d.addColorStop(.85, '#3c4046'); d.addColorStop(1, '#4b5057'); g.fillStyle = d; g.fillRect(i * 32, 0, 32, h); } }), LARGO / 1.8, 1);
  const pared = new T.Mesh(new T.PlaneGeometry(LARGO, 7), new T.MeshLambertMaterial({ map: chapa })); pared.position.set(MEDIO, 3.5, -3.5); pared.receiveShadow = true; pared.renderOrder = 3; S.add(pared);

  await respira();
  // estanterías como las de su almacén: puntales azules y largueros naranjas
  const VANO = 2.75, nV = Math.ceil(LARGO / VANO), PISO = [.12, 1.42, 2.68], ZF = -1.85, ZT = -2.95;
  const azul = std({ color: '#ffffff', roughness: .5, metalness: .25, map: tex(lienzo(64, 128, (g, w, h) => { g.fillStyle = '#20488a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0c1c38'; for (const x of [20, 44]) for (const y of [20, 84]) { g.beginPath(); g.roundRect(x - 5, y, 10, 24, 5); g.fill(); } }), 1, 24) });
  const naranja = std({ color: '#d9541e', roughness: .5, metalness: .15 }), postes = [], largueros = [], tablas = [], riostras = [];
  for (let i = 0; i <= nV; i++) { const x = X0 + i * VANO; for (const z of [ZF, ZT]) postes.push([x, 2.1, z]); for (let k = 0; k < 4; k++) riostras.push([x, .5 + k * 1.05, (ZF + ZT) / 2]); if (i < nV) for (const y of PISO) { for (const z of [ZF, ZT]) largueros.push([x + VANO / 2, y, z]); tablas.push([x + VANO / 2, y + .055, (ZF + ZT) / 2]); } }
  siembra(new T.BoxGeometry(.1, 4.2, .09), azul, postes); siembra(new T.BoxGeometry(VANO - .1, .12, .06), naranja, largueros);
  const gR = new T.BoxGeometry(.035, .035, 1.35); gR.rotateX(.62); siembra(gR, azul, riostras, false);
  const veta = lienzo(512, 256, (g, w, h) => { const n = 6; for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${31 + azar() * 5},${34 + azar() * 10}%,${50 + azar() * 12}%)`; g.fillRect(0, i * h / n, w, h / n); for (let k = 0; k < 26; k++) { const y = (i + azar()) * h / n; g.strokeStyle = `rgba(60,34,14,${.05 + azar() * .16})`; g.lineWidth = .6 + azar() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + entre(-5, 5), w * .7, y + entre(-5, 5), w, y); g.stroke(); } g.fillStyle = 'rgba(30,16,6,.8)'; g.fillRect(0, i * h / n, w, 2.5); } });
  const madera = new T.MeshLambertMaterial({ map: tex(veta) }); siembra(new T.BoxGeometry(VANO - .12, .03, 1.08), madera, tablas);

  await respira();
  // cajas de cartón con su precinto
  const carton = [['#b98a56', 1], ['#c79a66', 1], ['#a87a48', 0]].map(([c, cinta]) => std({ roughness: .92, map: tex(lienzo(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,235,200,.09)' : 'rgba(60,30,8,.09)'; g.fillRect(azar() * w, azar() * h, entre(2, 12), 1); } if (cinta) { g.fillStyle = 'rgba(226,196,150,.75)'; g.fillRect(w * .43, 0, w * .14, h); } const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(255,240,215,.12)'); d.addColorStop(1, 'rgba(40,18,4,.25)'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); })) }));
  const gC = [new T.BoxGeometry(.62, .46, .6), new T.BoxGeometry(.46, .6, .56), new T.BoxGeometry(.78, .36, .64)], lC = [[], [], []], altoC = [.46, .6, .36], anchoC = [.62, .46, .78];
  const fondos = { naranja: [], amarilla: [], verde: [], azulf: [], goma: [], poli: [] }, deCara = ['amarilla', 'azulf', 'naranja'], tumbada = ['goma', 'poli', 'verde'];
  let turno = 0;
  for (let i = 0; i < nV; i++) PISO.forEach((y, p) => {
    const x = X0 + i * VANO, base = y + .07, conRollos = (i * 2 + p) % 3 !== 1;
    if (conRollos) { const abajo = p === 0 ? tumbada : deCara, k = abajo[(turno++) % 3], n = 3; for (let j = 0; j < n; j++) fondos[k].push([x + .5 + j * .87, base, ZF - .42 + (j % 2) * .1, entre(.93, 1.05)]); if (p === 0) for (let j = 0; j < 2; j++) fondos[k].push([x + .92 + j * .87, base + .42, ZF - .52, entre(.9, 1)]); }
    else { let c = x + .14; while (c < x + VANO - .75) { const t = azar() * 3 | 0; lC[t].push([c + anchoC[t] / 2, base + altoC[t] / 2, ZF - .5 + entre(-.05, .05), entre(-.05, .05)]); if (azar() > .35) lC[t].push([c + anchoC[t] / 2 + entre(-.03, .03), base + altoC[t] * 1.5, ZF - .52, entre(-.09, .09)]); c += anchoC[t] + entre(.04, .13); } }
  });
  gC.forEach((g, i) => siembra(g, carton[i], lC[i]));

  await respira();
  // rollos de los estantes: también fotos de su catálogo
  const carga = new T.TextureLoader(), trae = n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const nombres = Object.keys(fondos), [tE, tR] = await Promise.all([Promise.all(nombres.map(n => trae('e-' + n))), Promise.all(ROLLOS.map(b => trae('r-' + b.f)))]);
  nombres.forEach((n, i) => { const t = tE[i], a = .86, h = a * t.image.height / t.image.width, g = new T.PlaneGeometry(a, h); g.translate(0, h / 2, 0); const m = new T.MeshBasicMaterial({ map: t, alphaTest: .5, color: '#b9b4ad', side: T.DoubleSide }); if (!fondos[n].length) return; const I = siembra(g, m, fondos[n].map(([x, y, z, e]) => [x, y, z, 0, e])); I.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); });

  await respira();
  // lámparas del techo con su cono de luz
  const lam = []; for (let x = X0 + 2; x < X1; x += 4.1) lam.push([x, 4.02, -.9]);
  siembra(new T.CylinderGeometry(.07, .34, .22, 28, 1, true), std({ color: '#30353b', roughness: .5, metalness: .5, side: T.DoubleSide }), lam, false);
  siembra(new T.CylinderGeometry(.27, .27, .02, 24), new T.MeshBasicMaterial({ color: '#fff4dc', fog: false }), lam.map(([x, y, z]) => [x, y - .09, z]), false);
  await respira();
  // cinta métrica en el suelo: se ve hasta donde ha llegado el carro
  await Promise.race([document.fonts.load('900 100px Montserrat', '0123456789'), new Promise(f => setTimeout(f, 2500))]);
  const corte = new T.Plane(new T.Vector3(-1, 0, 0), 0), TR = 5, ZC = 1.28, AC = .46, ppm = 400;
  for (let k = 0; k < MAX / TR; k++) {
    const c = lienzo(ppm * TR, 360, (g, w, h) => {
      g.fillStyle = '#ffab21'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, w, h * .1); g.fillStyle = '#17191c';
      for (let i = 0; i <= TR * 10; i++) { const l = i % 10 === 0 ? 1 : i % 5 === 0 ? .3 : .17, a = i % 10 === 0 ? 9 : 5; g.fillRect(i * ppm / 10 - a / 2, 0, a, h * l); if (i % 10) g.fillRect(i * ppm / 10 - a / 2, h * (1 - l * .55), a, h * l * .55); }
      g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '900 150px Montserrat,Arial Black,sans-serif';
      for (let i = 1; i <= TR; i++) { g.save(); g.translate(i * ppm - 20, h * .55); g.scale(1, 1.5); g.fillText(k * TR + i, 0, 0); g.restore(); }
    });
    const t = tex(c); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; const p = new T.Mesh(new T.PlaneGeometry(TR * U, AC), std({ map: t, roughness: .55, clippingPlanes: [corte] })); p.rotation.x = -Math.PI / 2; p.position.set((k + .5) * TR * U, .012, ZC); p.receiveShadow = true; S.add(p); await respira();
  }
  const acero = std({ color: '#c9cdd1', roughness: .3, metalness: .7, emissive: '#3a3d40', emissiveIntensity: .5 }), goma = std({ color: '#1d1f22', roughness: .8 }), chasis = std({ color: '#24509a', roughness: .42, metalness: .3 });
  caja(.05, .1, AC + .1, acero, -.02, .05, ZC, S); // la uña del cero

  // carro de almacén
  const carro = new T.Group(); S.add(carro); const AN = 1.72, FO = .92, YT = .4;
  const tabla = std({ map: tex(veta), roughness: .7 }); caja(AN, .05, FO, tabla, 0, YT, 0, carro);
  for (const z of [-FO / 2, FO / 2]) caja(AN + .06, .085, .045, chasis, 0, YT - .01, z, carro); for (const x of [-AN / 2, AN / 2]) caja(.045, .085, FO, chasis, x, YT - .01, 0, carro);
  const tubo = (ps, g) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => new T.Vector3(...p)), false, 'catmullrom', .12), 60, g, 14), chasis); m.castShadow = true; carro.add(m); };
  const xa = -AN / 2 + .03, xb = -AN / 2 - .13; tubo([[xa, YT, -.38], [xb + .05, 1.0, -.38], [xb, 1.32, -.36], [xb, 1.36, -.3], [xb, 1.36, .3], [xb, 1.32, .36], [xb + .05, 1.0, .38], [xa, YT, .38]], .026);
  tubo([[xa - .07, .86, -.38], [xa - .07, .86, .38]], .018);
  const agarre = new T.Mesh(new T.CylinderGeometry(.036, .036, .4, 18), goma); agarre.rotation.x = Math.PI / 2; agarre.position.set(xb, 1.362, 0); carro.add(agarre);
  const ruedas = []; const RR = .135;
  const llanta = tex(lienzo(128, 128, (g, w) => { g.fillStyle = '#d8dcdf'; g.fillRect(0, 0, w, w); g.translate(64, 64); g.fillStyle = '#5a6067'; for (let i = 0; i < 5; i++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -36, 9, 14, 0, 0, 7); g.fill(); } g.fillStyle = '#2b2f33'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); }));
  for (const x of [-AN / 2 + .24, AN / 2 - .24]) for (const z of [-FO / 2 + .06, FO / 2 - .06]) {
    const R = new T.Group(); R.position.set(x, RR, z); const n = new T.Mesh(new T.TorusGeometry(RR - .04, .042, 14, 40), std({ color: '#ff9d1c', roughness: .6 })); n.castShadow = true;
    const d = new T.Mesh(new T.CylinderGeometry(RR - .05, RR - .05, .05, 32), [acero, new T.MeshStandardMaterial({ map: llanta, roughness: .4, metalness: .3 }), acero]); d.rotation.x = Math.PI / 2; R.add(n, d); carro.add(R); ruedas.push(R);
    for (const s of [-1, 1]) caja(.07, .2, .012, acero, x, RR + .07, z + s * .06, carro); caja(.13, .02, .15, acero, x, RR + .175, z, carro);
  }
  // respaldo inclinado donde apoya el rollo, con su tope
  const resp = caja(1.3, 1.0, .035, tabla, .06, YT + .5, -.24, carro); resp.rotation.x = -.3; caja(1.36, .07, .05, chasis, .06, YT + .055, .3, carro);
  for (const s of [-1, 1]) { const p = caja(.035, .78, .035, chasis, .06 + s * .52, YT + .37, -.41, carro); p.rotation.x = .1; }
  // la cinta sale de su estuche, enganchado al carro, y una aguja marca el metro justo
  const est = new T.Group(); est.position.set(.42, 0, ZC); carro.add(est);
  const forma = new T.Shape(); forma.absarc(0, .2, .2, 0, Math.PI, false); forma.lineTo(-.2, .02); forma.lineTo(.2, .02); forma.lineTo(.2, .2);
  const gE = new T.ExtrudeGeometry(forma, { depth: AC, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 5, curveSegments: 40 }); gE.translate(0, .005, -AC / 2);
  const cuerpo = new T.Mesh(gE, std({ color: '#2e3338', roughness: .45 })); cuerpo.castShadow = true; est.add(cuerpo);
  const tapa = new T.Mesh(new T.CylinderGeometry(.135, .135, .02, 48), std({ color: '#ff9d1c', roughness: .45 })); tapa.rotation.x = Math.PI / 2; tapa.position.set(0, .2, AC / 2 + .035); est.add(tapa);
  const giro = new T.Group(); giro.position.set(0, .2, AC / 2 + .055); est.add(giro); caja(.18, .035, .018, acero, .06, 0, 0, giro); const pomo = new T.Mesh(new T.CylinderGeometry(.022, .022, .08, 20), goma); pomo.rotation.x = Math.PI / 2; pomo.position.set(.13, 0, .045); pomo.castShadow = true; giro.add(pomo);
  caja(.04, .04, ZC - AC / 2 - FO / 2 + .06, acero, .42, .36, (ZC - AC / 2 + FO / 2) / 2, carro); caja(.04, .1, .04, acero, .42, .32, ZC - AC / 2 + .04, carro);
  const roja = std({ color: '#d9341e', roughness: .45 }); caja(.022, .022, ZC - FO / 2 + .02, roja, .06, .34, (ZC + FO / 2) / 2, carro); const punta = new T.Mesh(new T.ConeGeometry(.045, .28, 20), roja); punta.rotation.x = Math.PI; punta.position.set(.06, .19, ZC); punta.castShadow = true; carro.add(punta);

  // rollos: su foto recortada, con sombra de verdad
  const piezas = tR.map((t, i) => {
    const esc = 1.42, k = t.image.width / t.image.height, w = k > 1.05 ? esc : esc * .93, h = w / k, g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false })); m.castShadow = true; m.renderOrder = 5; m.position.set(.06, YT + .03, .2); m.rotation.x = -.14;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); carro.add(m); return { m, p: i === rollo ? 1 : 0 };
  });
  const mancha = tex(lienzo(256, 128, (g, w, h) => { g.scale(1, .5); const d = g.createRadialGradient(128, 128, 4, 128, 128, 126); d.addColorStop(0, 'rgba(8,8,10,.62)'); d.addColorStop(.5, 'rgba(8,8,10,.34)'); d.addColorStop(1, 'rgba(8,8,10,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }));
  for (const [a, b, y, z] of [[2.5, 1.5, .006, 0], [1.4, .55, YT + .028, .1]]) { const s = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, y, z); s.renderOrder = 1; carro.add(s); }

  let pos = metros, meta = metros, camX = metros, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, mov = true;
  function coloca() {
    const x = pos * U - .06; carro.position.x = x; corte.constant = x + .42; ruedas.forEach(q => { q.rotation.z = -x / RR; }); giro.rotation.z = -x / .2;
    for (const { m, p } of piezas) { m.visible = p > .01; m.material.opacity = Math.min(1, p * 1.6); m.position.y = YT + .03 + (1 - p) * .75; m.rotation.z = lim(vel * .006, -.05, .05); }
    const cx = camX * U; cam.position.x = cx; cam.lookAt(cx, mira, 0); sol.position.set(cx - 3.4, 6.4, 6.2); sol.target.position.set(cx + .2, .4, -.8);
  }
  let mira = .9;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860; cam.fov = 28; cam.position.y = movil ? 2.5 : 2.45; cam.position.z = movil ? 7.7 : 7.1; mira = movil ? 1.12 : .98;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .19, 0, w, h);
    cam.updateProjectionMatrix(); mov = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = pos; antes = ms; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 5))); if (Math.abs(meta - pos) < .002) pos = meta;
    camX += (pos - camX) * (q ? 1 : 1 - Math.exp(-dt * 4.2)); if (Math.abs(pos - camX) < .002) camX = pos;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 8)); if (Math.abs(vel) < .02 || q) vel = 0;
    let cambia = false; piezas.forEach((z, i) => { const o = i === rollo ? 1 : 0; if (z.p === o) return; cambia = true; z.p += (o - z.p) * (q ? 1 : 1 - Math.exp(-dt * (o ? 6.5 : 13))); if (Math.abs(o - z.p) < .006) z.p = o; });
    const sigue = pos !== meta || camX !== pos || vel || cambia; coloca(); if (mov || !sigue || !lento || (turnoS = !turnoS)) r.shadowMap.needsUpdate = true; mov = false;
    r.render(S, cam); if (sigue || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo, sombras más pequeñas; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0, turnoS = false;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .036) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  mueve = () => { meta = metros; despierta(); }; alCambiar = () => despierta();

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  const porPx = () => 24 / lim(escena.clientWidth, 340, 1000);
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = lim(m0 + (e.clientX - x0) * porPx(), 1, MAX); ponMetros(meta); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) meta = metros;
    else { const imp = performance.now() - ut < 90 ? lim(vx * 130, -230, 230) * porPx() : 0; ponMetros(meta + imp); meta = metros; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = camX = metros; if (!sinVida()) { pos = metros - 5; camX = metros - 2; } // al llegar, el carro entra rodando
  piezas.forEach((z, i) => { z.p = i === rollo ? 1 : 0; }); medida(); coloca(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1;
  new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; mov = true; despierta(); }, { threshold: .02 }).observe(escena);
}
