// La grada: cada careta que se pone baja el precio de todas, con los tramos reales de la tienda.
// Las caretas y los banderines son las fotos de la tienda; solo la grada y el fondo están modelados.
const FIN = [3, 5, 10, 19, Infinity], MIN = 3, MAX = 30;
const PACKS = [{ n: 10, p: 19.4, s: 'pack-10-caretas-personalizadas-con-tu-cara-y-goma-elastica' }, { n: 20, p: 26.4, s: 'pack-20-caretas-personalizadas-con-tu-cara-y-goma-elastica' }];
// px: píxeles de la foto que miden una careta de alto; cx: centro de la cara; hunde: lo que entra en la ranura
const MODELOS = {
  palo: { t: [5.82, 4.12, 3.22, 2.62, 2.02], s: 'caretas-personalizadas-con-palo-ideal-para-photocalls-y-fotos-divertidas', n: 'Careta personalizada con palo', v: 'Ver la careta con palo', img: 'assets/p/palo-1.webp', px: 590, cx: .5, hunde: .17, giro: 0 },
  goma: { t: [5.49, 3.79, 2.89, 2.29, 1.69], s: 'caretas-personalizadas-goma', n: 'Careta personalizada con goma', v: 'Ver la careta con goma', img: 'assets/p/goma-0.webp', px: 690, cx: .5, hunde: .06, giro: 0 },
  espanta: { t: [5.82, 4.12, 3.22, 2.62, 2.02], s: 'caretas-personalizadas-con-espanta-suegras-rie-sopla-y-anima-la-fiesta', n: 'Careta personalizada con espantasuegras', v: 'Ver la careta con espantasuegras', img: 'assets/p/espantasuegras-1.webp', px: 700, cx: .325, hunde: .06, giro: -.34 },
  edad: { t: [5.64, 3.94, 3.04, 2.44, 1.84], s: 'caretas-personalizadas-cumpleanos-2', n: 'Careta de cumpleaños con goma y edad', v: 'Ver la careta con la edad', img: 'assets/p/edad-goma-1.webp', px: 790, cx: .5, hunde: .06, giro: 0 }
};
const CLAVES = Object.keys(MODELOS);
const raiz = document.querySelector('[data-gr]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocar va suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, t) => a + (b - a) * t;
const euro = v => { const [e, d] = v.toFixed(2).split('.'); return e + (d === '00' ? '' : ',' + d) + ' €'; };

let cuantas = 12, modelo = 'palo', alCambiar = () => {};
const tramo = n => FIN.findIndex(f => n <= f), unidad = n => MODELOS[modelo].t[tramo(n)];
function pinta() {
  const m = MODELOS[modelo], u = unidad(cuantas), total = u * cuantas;
  q$('[data-gr-cuantas]').textContent = cuantas + ' caretas'; q$('[data-gr-unidad]').textContent = euro(u);
  q$('[data-gr-total]').textContent = euro(total) + ' en total, IVA incluido'; q$('[data-gr-anadir]').textContent = 'Añadir ' + cuantas + ' a la bolsa';
  const ver = q$('[data-gr-ver]'); ver.textContent = m.v; ver.href = 'producto/' + m.s + '.html';
  raiz.querySelectorAll('[data-gr-modelo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.grModelo === modelo));
  // si pedir más sale más barato en total, se dice
  const av = q$('[data-gr-aviso]'); av.textContent = '';
  const pack = modelo === 'goma' && PACKS.find(p => p.n >= cuantas && p.p < total);
  if (pack) { const a = document.createElement('a'); a.href = 'producto/' + pack.s + '.html'; a.textContent = `El pack de ${pack.n} te sale por ${euro(pack.p)}`; av.append(a); return; }
  let mejor = null; for (const n of [4, 6, 11, 20]) if (n > cuantas && n * unidad(n) < total - .005) mejor = n;
  if (mejor) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `Con ${mejor} pagas menos en total: ${euro(mejor * unidad(mejor))}`; b.onclick = () => pon(mejor); av.append(b); }
}
function pon(n) { n = lim(Math.round(n), MIN, MAX); if (n === cuantas) return; const antes = cuantas; cuantas = n; pinta(); alCambiar(antes); }
raiz.querySelectorAll('[data-gr-paso]').forEach(b => b.addEventListener('click', () => pon(cuantas + +b.dataset.grPaso)));
raiz.querySelectorAll('[data-gr-modelo]').forEach(b => b.addEventListener('click', () => { if (b.dataset.grModelo === modelo) return; const de = modelo; modelo = b.dataset.grModelo; pinta(); alCambiar(cuantas, de); }));
q$('[data-gr-anadir]').addEventListener('click', () => { const m = MODELOS[modelo]; if (window.GGanadir) window.GGanadir({ s: m.s, n: m.n, p: unidad(cuantas), img: m.img, c: cuantas, u: 'caretas' }); });
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pon(cuantas + d); } });
pinta();

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-gr-foto]').hidden = false; alCambiar = () => {};
  q$('.gr-txt p').textContent = 'Pon o quita caretas con los botones y mira cómo baja el precio.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

// se monta a trozos para no parar la página; la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80);
  S.background = new T.Color('#160f42'); S.fog = new T.Fog('#160f42', 17, 34);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const movil = innerWidth <= 860;

  S.add(new T.HemisphereLight('#cfc8ff', '#2a1b5e', 1.15));
  const foco = new T.SpotLight('#fff0d8', 520, 40, .52, .75, 1.75); foco.position.set(5, 10.5, 9.5); foco.target.position.set(0, .8, -1.4); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 5; foco.shadow.camera.far = 26; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 5; S.add(foco, foco.target);
  const verde = new T.PointLight('#27e0b4', 38, 14, 1.8); verde.position.set(-6, 2.4, .5); S.add(verde);
  const rosa = new T.PointLight('#ff8f78', 34, 14, 1.8); rosa.position.set(6.4, 2, .4); S.add(rosa);

  // sitios: filas en arco, de delante hacia atrás y del centro hacia fuera
  const FILAS = movil ? [4, 5, 5, 5, 5, 6] : [5, 7, 8, 10], ANCHO = movil ? .8 : .9, FONDO = .95, ALTO = movil ? .56 : .64, BASE = .42, R0 = movil ? 4.4 : 4.2;
  const sitios = [], filas = [];
  FILAS.forEach((c, k) => {
    const R = R0 + FONDO * k, y = BASE + ALTO * k, paso = ANCHO / R, orden = Array.from({ length: c }, (_, i) => i - (c - 1) / 2).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
    filas.push({ R, y, medio: R * Math.sin(paso * (c - 1) / 2) + ANCHO * .55 });
    for (const o of orden) { const a = o * paso; sitios.push({ k, a, x: R * Math.sin(a), y, z: R0 - R * Math.cos(a), f: azar() * 6.28 }); }
  });
  const N = sitios.length, NF = FILAS.length, apertura = Math.max(...FILAS.map((c, k) => (c / 2 + .35) * ANCHO / (R0 + FONDO * k)));

  // suelo pulido con papelillos
  const suelo = new T.Mesh(new T.CircleGeometry(34, 64), new T.MeshStandardMaterial({ color: '#2b1f78', roughness: .62, metalness: .05 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; S.add(suelo);

  await respira();
  // la grada: tarima de abedul y frentes pintados
  const veta = tex(lienzo(1024, 1024, (g, w, h) => {
    const n = 5, a = h / n;
    for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${32 + azar() * 4},${44 + azar() * 8}%,${66 + azar() * 6}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 46; k++) { g.strokeStyle = `rgba(${azar() > .4 ? '120,74,30' : '255,236,200'},${.05 + azar() * .1})`; g.lineWidth = .8 + azar() * 2.4; const y = i * a + azar() * a; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + entre(-7, 7), w * .7, y + entre(-7, 7), w, y); g.stroke(); }
      g.fillStyle = 'rgba(80,44,14,.55)'; g.fillRect(0, i * a, w, 2.5); }
  })); veta.repeat.set(.45, .45);
  const mTapa = new T.MeshStandardMaterial({ map: veta, roughness: .55 }), PINTURA = ['#6d49dd', '#5f45d2', '#5243c6', '#4a49c4', '#436cd5', '#3f78d8'];
  for (let k = 0; k < NF; k++) {
    const r0 = R0 + FONDO * k - FONDO * .5, r1 = R0 + FONDO * NF - FONDO * .5 + .1, a = apertura, f = new T.Shape(), c = Math.PI / 2;
    f.absarc(0, 0, r1, c - a, c + a, false); f.absarc(0, 0, r0, c + a, c - a, true); f.closePath();
    const h = BASE + ALTO * k, g = new T.ExtrudeGeometry(f, { depth: h - .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .025, bevelSegments: 3, curveSegments: 72 });
    const m = new T.Mesh(g, [mTapa, new T.MeshStandardMaterial({ color: PINTURA[k], roughness: .5 })]); m.rotation.x = -Math.PI / 2; m.position.set(0, .025, R0); m.castShadow = m.receiveShadow = true; S.add(m);
    await respira();
  }
  const O = new T.Object3D();
  const ranuras = new T.InstancedMesh(new T.BoxGeometry(.36, .012, .07), new T.MeshStandardMaterial({ color: '#4a2d14', roughness: 1 }), N);
  sitios.forEach((s, i) => { O.position.set(s.x, s.y + .001, s.z); O.rotation.set(0, -s.a, 0); O.updateMatrix(); ranuras.setMatrixAt(i, O.matrix); }); ranuras.receiveShadow = true; S.add(ranuras);

  await respira();
  // fondo: el abanico festoneado de su logotipo
  const zF = R0 - (R0 + FONDO * NF) - .55, abanico = (R, n, prof, color, z, y) => {
    const f = new T.Shape(), p = 260; for (let i = 0; i <= p; i++) { const a = i / p * Math.PI * 2, q = R * (.93 + .07 * Math.pow(Math.abs(Math.sin(a * n / 2)), .62)); i ? f.lineTo(Math.cos(a) * q, Math.sin(a) * q) : f.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    const m = new T.Mesh(new T.ExtrudeGeometry(f, { depth: prof, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }), new T.MeshStandardMaterial({ color, roughness: .6 })); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; S.add(m); return m;
  };
  const yF = BASE + ALTO * (NF - 1) + (movil ? .75 : .35), RF = movil ? 3.3 : 4.5;
  abanico(RF, 26, .12, '#0c8f7c', zF - .5, yF); abanico(RF * .8, 22, .12, '#14b893', zF - .25, yF); abanico(RF * .58, 18, .12, '#6a3fd0', zF, yF);
  await respira();

  // guirnalda de luces y banderines con cara (su producto)
  const bz = zF + .75, xL = movil ? 3.6 : 6.2, yL = BASE + ALTO * (NF - 1) + (movil ? 3.1 : 2.75);
  const curva = (y0, cae, z) => new T.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return new T.Vector3((t * 2 - 1) * xL, y0 - Math.sin(((t * 2) % 1) * Math.PI) * cae, z); }));
  const cable = new T.MeshStandardMaterial({ color: '#120b33', roughness: 1 }), c1 = curva(yL + .32, .42, bz - .1), c2 = curva(yL, .5, bz + .2);
  S.add(new T.Mesh(new T.TubeGeometry(c1, 90, .014, 6), cable), new T.Mesh(new T.TubeGeometry(c2, 90, .009, 5), new T.MeshBasicMaterial({ color: '#efeaff', fog: false })));
  const nB = movil ? 14 : 22, luz = new T.InstancedMesh(new T.SphereGeometry(.062, 16, 12), new T.MeshBasicMaterial({ color: '#ffe9b0', toneMapped: false, fog: false }), nB);
  const halo = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,220,140,.75)'); d.addColorStop(.3, 'rgba(255,190,100,.22)'); d.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const halos = new T.InstancedMesh(new T.PlaneGeometry(.62, .62), new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }), nB);
  for (let i = 0; i < nB; i++) { const p = c1.getPointAt((i + .5) / nB); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.position.set(p.x, p.y - .08, p.z); O.updateMatrix(); luz.setMatrixAt(i, O.matrix); O.position.z += .08; O.updateMatrix(); halos.setMatrixAt(i, O.matrix); }
  S.add(luz, halos);

  await respira();
  const carga = new T.TextureLoader(), foto = n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const [tBan, ...tCar] = await Promise.all([foto('banderin'), ...CLAVES.flatMap(k => [foto('m-' + k), foto('r-' + k)])]);
  const nBan = movil ? 8 : 14, hB = movil ? .56 : .62, gBan = new T.PlaneGeometry(hB * tBan.image.width / tBan.image.height, hB); gBan.translate(0, -hB * .28, 0);
  const banderines = new T.InstancedMesh(gBan, new T.MeshBasicMaterial({ map: tBan, alphaTest: .4, alphaToCoverage: true, side: T.DoubleSide, toneMapped: false, fog: false, color: '#e9e3f2' }), nBan);
  banderines.frustumCulled = false; S.add(banderines);
  const pBan = Array.from({ length: nBan }, (_, i) => c2.getPointAt((i + .5) / nBan));

  // caretas: foto por delante y cartón blanco por detrás, algo curvadas
  const juegos = {};
  CLAVES.forEach((k, j) => {
    const m = MODELOS[k], F = tCar[j * 2], D = tCar[j * 2 + 1], M = 26 / m.px, w = F.image.width / m.px, h = F.image.height / m.px, g = new T.PlaneGeometry(w, h, 16, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + w * (.5 - m.cx); p.setX(i, x); p.setZ(i, -x * x * .32); }
    g.translate(0, h / 2 - M - m.hunde, 0);
    const hace = (t, side, color) => { const q = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: t, alphaTest: .45, alphaToCoverage: true, side, toneMapped: false, fog: false, color }), N); q.frustumCulled = false; q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); S.add(q); return q; };
    const del = hace(F, T.FrontSide, '#fff'), det = hace(D, T.BackSide, '#d9d3ea'); del.castShadow = true;
    del.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: F, alphaTest: .5, side: T.DoubleSide });
    sitios.forEach((s, i) => { const l = 1 - s.k / NF * .2; del.instanceColor.setXYZ(i, l, l * .985, Math.min(1, l * 1.03)); });
    juegos[k] = { del, det, alto: h };
  });
  await respira();

  // papelillos: unos en el suelo y otros que saltan al bajar de tramo
  const COLORES = ['#14c79c', '#8f5cf0', '#ff9f7a', '#ffe45e', '#5b8bff', '#ffffff'].map(c => new T.Color(c)), gP = new T.PlaneGeometry(.075, .05);
  const mP = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .7 }), quietos = new T.InstancedMesh(gP, mP, 260), NV = 150, vuelan = new T.InstancedMesh(gP, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6, emissive: '#ffffff', emissiveIntensity: .05 }), NV);
  for (let i = 0; i < 260; i++) { O.position.set(entre(-7.5, 7.5), .012 + azar() * .012, entre(-.2, 5)); const d = Math.hypot(O.position.x, O.position.z - R0); if (d > R0 - .7) O.position.z += .9; O.rotation.set(-Math.PI / 2 + entre(-.25, .25), entre(-.25, .25), azar() * 6.3); O.scale.setScalar(entre(.7, 1.3)); O.updateMatrix(); quietos.setMatrixAt(i, O.matrix); quietos.setColorAt(i, COLORES[azar() * 6 | 0]); }
  quietos.receiveShadow = true; S.add(quietos);
  const vuelo = Array.from({ length: NV }, () => ({ on: 0, p: new T.Vector3(), v: new T.Vector3(), g: new T.Vector3(), w: new T.Vector3() }));
  O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < NV; i++) { vuelan.setMatrixAt(i, O.matrix); vuelan.setColorAt(i, COLORES[i % 6]); } vuelan.frustumCulled = false; S.add(vuelan);
  let volando = false;
  function lanza() {
    if (quieto()) return; volando = true; const X = movil ? 2 : 3.2;
    vuelo.forEach((c, i) => { const l = i % 2 ? 1 : -1; c.on = 1; c.p.set(l * X, 1.1, .5); c.v.set(-l * entre(.4, 4.4), entre(4, 7.6), entre(-2.4, 1.4)); c.g.set(azar() * 6, azar() * 6, 0); c.w.set(entre(-9, 9), entre(-9, 9), 0); });
  }

  // estado
  const est = sitios.map((_, i) => ({ h: i < cuantas ? 1 : 0, v: 0, de: modelo, a: modelo, g: 1, t: 0 }));
  let nf = cuantas, visible = false, pide = 0, antes = 0, reloj = 0, tir = 0, vTir = 0, az = 0, vida = 0, sucio = true;
  alCambiar = (previo, deModelo) => {
    if (deModelo) est.forEach((e, i) => { e.de = e.g < .5 ? e.de : e.a; e.a = modelo; e.g = 0; e.t = -i * .018; });
    else if (tramo(cuantas) > tramo(previo)) lanza();
    despierta();
  };
  let w = 1, h = 1;
  function camara() {
    // se aleja según se ocupan filas
    let q = 0, u = lim(nf, MIN, MAX); while (q < NF - 1 && u > FILAS[q]) { u -= FILAS[q]; q++; }
    const f = lim(q + u / FILAS[q] - 1 + .55, .7, NF - 1), i = Math.floor(f), t = f - i, A = filas[i], B = filas[Math.min(NF - 1, i + 1)];
    const medio = mezcla(A.medio, B.medio, t), techo = mezcla(A.y, B.y, t) + 1.55, util = movil ? .94 : .6, tv = Math.tan(cam.fov * Math.PI / 360);
    const d = Math.max(medio / (tv * cam.aspect * util), techo / 2 / (tv * (movil ? .84 : .74))) + 1.1, yo = techo * (movil ? .52 : .6), el = .2, a = az + (nf - 12) * .004;
    cam.position.set(Math.sin(a) * Math.cos(el) * d, yo + Math.sin(el) * d, -f * .5 + Math.cos(a) * Math.cos(el) * d); cam.lookAt(0, yo, -f * .5);
  }
  function coloca() {
    const L = sinVida() ? 0 : vida;
    for (const k of CLAVES) { juegos[k].hay = false; }
    for (let i = 0; i < N; i++) {
      const s = sitios[i], e = est[i], k = e.g < .25 ? e.de : e.a, m = MODELOS[k], J = juegos[k], gira = e.g < 1 ? e.g * e.g * (3 - 2 * e.g) * Math.PI * 2 : 0;
      O.position.set(s.x, s.y + (e.h - 1) * (J.alto + .1), s.z);
      O.rotation.set(-.05, -s.a + m.giro + gira, -tir * (.8 + .3 * Math.sin(s.f)) + Math.sin(reloj * 1.7 + s.f) * .035 * L, 'YXZ');
      O.scale.setScalar(e.h > .02 ? 1 : 0); O.updateMatrix();
      for (const c of CLAVES) { const q = juegos[c]; if (c === k) { q.del.setMatrixAt(i, O.matrix); q.det.setMatrixAt(i, O.matrix); q.hay = q.hay || e.h > .02; } else { q.del.setMatrixAt(i, CERO); q.det.setMatrixAt(i, CERO); } }
    }
    for (const c of CLAVES) { const q = juegos[c]; q.del.visible = q.det.visible = q.hay; q.del.instanceMatrix.needsUpdate = q.det.instanceMatrix.needsUpdate = true; }
    pBan.forEach((p, i) => { O.position.copy(p); O.scale.setScalar(1); O.rotation.set(0, 0, -tir * .6 + Math.sin(reloj * 1.1 + i * 1.7) * .07 * L); O.updateMatrix(); banderines.setMatrixAt(i, O.matrix); }); banderines.instanceMatrix.needsUpdate = true;
  }
  const CERO = new T.Matrix4().makeScale(0, 0, 0);
  function mueve(dt) {
    const Q = quieto(); let vivo = false;
    const nn = Q ? cuantas : nf + (cuantas - nf) * (1 - Math.exp(-dt * 5)); nf = Math.abs(cuantas - nn) < .004 ? cuantas : nn; if (nf !== cuantas) vivo = true;
    const tope = cuantas > nf ? Math.min(cuantas, Math.ceil(nf + .35)) : cuantas;
    est.forEach((e, i) => {
      const meta = i < tope ? 1 : 0;
      if (Q) { e.h = meta; e.v = 0; e.g = 1; return; }
      if (e.h !== meta || e.v) { e.v += ((meta - e.h) * (meta ? 170 : 120) - e.v * (meta ? 13 : 20)) * dt; e.h += e.v * dt; if (!meta && e.h < 0) e.h = e.v = 0; if (Math.abs(meta - e.h) < .002 && Math.abs(e.v) < .02) { e.h = meta; e.v = 0; } vivo = true; }
      if (e.g < 1) { e.t += dt; e.g = lim(e.t / .95, 0, 1); vivo = true; }
    });
    const vel = Q ? 0 : lim((cuantas - nf) * .035, -.22, .22); vTir += ((vel - tir) * 60 - vTir * 7) * dt; tir += vTir * dt; if (Q || (Math.abs(tir) < .0006 && Math.abs(vTir) < .003 && !vel)) tir = vTir = 0; else vivo = true;
    const ma = agarrada ? lim((ux - x0) * .0007, -.16, .16) : 0, na = Q ? ma : az + (ma - az) * (1 - Math.exp(-dt * 6)); if (Math.abs(ma - na) < .0002) az = ma; else { az = na; vivo = true; }
    if (volando) {
      volando = false;
      vuelo.forEach((c, i) => {
        if (c.on > 0) { c.v.y -= 7.2 * dt; c.v.multiplyScalar(1 - 1.25 * dt); c.p.addScaledVector(c.v, dt); c.g.addScaledVector(c.w, dt); if (c.p.y < .05) c.on -= dt * 1.6; volando = true; }
        O.position.copy(c.p); if (O.position.y < .03) O.position.y = .03; O.rotation.set(c.g.x, c.g.y, 0); O.scale.setScalar(Q ? 0 : Math.max(0, c.on) * 1.15); O.updateMatrix(); vuelan.setMatrixAt(i, O.matrix);
      }); vuelan.instanceMatrix.needsUpdate = true; if (volando) vivo = true;
    }
    return vivo;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016; 
    if (antes && !agarrada && !sucio && real < .03) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; const dt = Math.min(.1, real); reloj += dt; vida = Math.min(1, vida + dt * .5); ritmo(real);
    let vivo = false; for (let k = 0, n = Math.ceil(dt / .012); k < n; k++) vivo = mueve(dt / n) || vivo;
    coloca(); camara(); if (vivo || sucio) r.shadowMap.needsUpdate = true; r.render(S, cam);
    sucio = vivo; if (vivo || agarrada || (!sinVida() && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo: sin balanceo y algo menos de nitidez, nunca borroso. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function ritmo(s) { if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return; if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  function medida() {
    const W = escena.clientWidth, H = escena.clientHeight; if (!W || !H) return; if (W !== w || H !== h || lento) { w = W; h = H; r.setSize(w, h, false); }
    cam.aspect = w / h; if (innerWidth <= 860) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h); cam.updateProjectionMatrix(); sucio = true; despierta();
  }

  // arrastre: a la derecha pone caretas, a la izquierda las quita
  let agarrada = false, x0 = 0, ux = 0, n0 = 0;
  escena.addEventListener('pointerdown', e => { if (e.button) return; agarrada = true; x0 = ux = e.clientX; n0 = cuantas; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!agarrada) return; ux = e.clientX; pon(n0 + (ux - x0) / lim(escena.clientWidth / 34, 11, 26)); despierta(); });
  const suelta = () => { if (!agarrada) return; agarrada = false; escena.classList.remove('agarrada'); despierta(); };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity .6s ease'; escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); for (const k of CLAVES) juegos[k].del.visible = juegos[k].det.visible = true;
  await prepara(r, S, cam); coloca(); camara(); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1;
  if (!sinVida()) { nf = 0; est.forEach(e => { e.h = 0; }); } // al llegar, las caretas van saliendo de la grada
  new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(() => { sucio = true; despierta(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
