// Un vestuario con ocho taquillas en bucle: la que llega al centro abre su puerta y enseña un accesorio.
// Los productos son las fotos reales de la tienda; solo el vestuario y el balón están modelados.
const COSAS = [
  { f: 'mochilaroja', s: '3356r', n: 'Mochila deportiva roja, Athletic Club', p: '36,90 €', h: 1.2 },
  { f: 'billetera', s: '4220501', n: 'Billetera americana de piel, diseño AC', p: '31,90 €', h: .66, b: 1 },
  { f: 'bodybag', s: '339-40903', n: 'Bodybag "Unique in the world", Athletic Club', p: '38,90 €', h: 1.3 },
  { f: 'pulsera', s: 'atm12044b', n: 'Pulsera de nailon roja y blanca, Atlético de Madrid', p: '21,95 €', h: .5, b: 1 },
  { f: 'bandolera', s: '339-36866', n: 'Bandolera mediana "Unique in the world"', p: '38,90 €', h: .68, b: 1 },
  { f: 'llavero', s: '1106108', n: 'Llavero de piel roja y acero grabado', p: '14,95 €', h: .86, g: 1 },
  { f: 'neceser', s: '2007', n: 'Neceser de viaje gris, Athletic Club', p: '34,50 €', h: .55, b: 1 },
  { f: 'viaje', s: '339-36860', n: 'Mochila maleta "Unique in the world"', p: '68,90 €', h: 1.3 }
];
const N = COSAS.length, AN = 1.36, SUELO = .62, ALTO = 1.74, FONDO = .56;
const raiz = document.querySelector('[data-vt]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto'); // el botón: todo al instante
const sinVida = () => mqQuieto.matches || quieto(); // y con el ajuste del sistema: nada se mueve por su cuenta
let ultimo = 0; // se monta a trozos para no parar la página
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = -1, pasa = d => pinta(actual + d);
function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const c = COSAS[i];
  q$('[data-vt-nombre]').textContent = c.n; q$('[data-vt-precio]').textContent = c.p; q$('[data-vt-ver]').href = 'producto/' + c.s + '.html';
  if (!q$('[data-vt-foto]').hidden) { const im = q$('[data-vt-img]'); im.src = 'assets/pieza3d/v-' + c.f + '.webp'; im.alt = c.n; }
}
pinta(0);
raiz.querySelectorAll('[data-vt-paso]').forEach(b => b.addEventListener('click', () => pasa(+b.dataset.vtPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pasa(d); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-vt-foto]').hidden = false; pasa = d => pinta(actual + d); q$('.vt-txt p').textContent = 'Pasa de una taquilla a otra y mira el accesorio oficial que guarda cada una.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); }); }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40); S.background = new T.Color('#0c2326');
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  // reflejos: una sala oscura con tres pantallas de luz
  { const E = new T.Scene(), luz = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    E.background = new T.Color('#21383a'); luz(0, 6, 2, 8, 1.4, '#fff3e0', 9); luz(-6, 2, 4, 2, 5, '#dff6f4', 4); luz(6, 3, 5, 1.6, 5, '#ffffff', 5);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose(); }
  await respira();
  // materiales
  const roble = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#d9b98e'; g.fillRect(0, 0, w, h);
    for (let t = 0; t < 4; t++) { g.fillStyle = `rgba(${azar() > .5 ? '255,236,205' : '120,76,36'},${entre(.05, .14)})`; g.fillRect(t * 256, 0, 256, h); }
    for (let i = 0; i < 900; i++) { const x = azar() * w, a = entre(1, 5), f = azar() * 6; g.strokeStyle = azar() > .4 ? `rgba(120,74,34,${entre(.05, .2)})` : `rgba(255,240,214,${entre(.05, .2)})`; g.lineWidth = entre(.6, 2.4); g.beginPath(); for (let y = -10; y <= h + 10; y += 40) g.lineTo(x + Math.sin(y / 170 + f) * a, y); g.stroke(); }
    g.fillStyle = 'rgba(70,40,16,.55)'; for (let t = 0; t < 4; t++) g.fillRect(t * 256, 0, 2.5, h);
  });
  await respira();
  const cuero = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = azar() * w, y = azar() * h, s = entre(3, 8); g.strokeStyle = azar() > .5 ? 'rgba(20,20,20,.3)' : 'rgba(255,255,255,.22)'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, s, azar() * 6, azar() * 6 + 1.6); g.stroke(); } });
  await respira();
  const tRoble = tex(roble), mRoble = new T.MeshStandardMaterial({ map: tRoble, roughness: .62 }), mCanto = new T.MeshStandardMaterial({ map: tRoble, color: '#c49a6c', roughness: .6 });
  const tCuero = tex(cuero, false); tCuero.repeat.set(2.4, 2.4);
  const mCuero = new T.MeshStandardMaterial({ color: '#2c8f96', roughness: .5, bumpMap: tCuero, bumpScale: 1.3 }), mAcero = new T.MeshStandardMaterial({ color: '#d5dadb', metalness: 1, roughness: .26 });
  const PINT = ['#c4161f', '#eeece6'], mPint = PINT.map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .55, clearcoat: .22, clearcoatRoughness: .5 }));
  const mLed = new T.MeshBasicMaterial({ color: '#fff1d8', toneMapped: false }), mZoc = new T.MeshStandardMaterial({ color: '#123336', roughness: .7 });
  // caja con cantos redondeados
  const caja = (w, h, d, c = .014, pasos = 3) => {
    const x = w / 2 - c, y = h / 2 - c, s = new T.Shape(), k = Math.min(c * 1.4, x, y); s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y); s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: pasos, curveSegments: pasos + 1 }); g.translate(0, 0, -d / 2 + c); return g;
  };
  const lisa = g => { // cantos blandos: une las normales de los puntos que coinciden
    const p = g.attributes.position, n = g.attributes.normal, M = new Map(), k = i => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4);
    for (let i = 0; i < p.count; i++) { const q = k(i), v = M.get(q) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); M.set(q, v); }
    for (let i = 0; i < p.count; i++) { const v = M.get(k(i)), l = Math.hypot(...v) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return g;
  };
  const pon = (G, g, m, x, y, z, da = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = da; o.receiveShadow = true; G.add(o); return o; };

  // luces
  S.add(new T.HemisphereLight('#e8f6f6', '#5a3f28', .75));
  const sol = new T.DirectionalLight('#fff0dc', 2.5); sol.position.set(-2.6, 5.4, 6.6); sol.target.position.set(.2, 1, 0); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -6.4, right: 6.4, top: 3.6, bottom: -3.2, near: 1, far: 16 }); sol.shadow.mapSize.set(3072, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);
  const foco = new T.PointLight('#ffdfae', 0, 2.6, 1.6); foco.position.set(.12, SUELO + ALTO - .2, .06); S.add(foco); // la luz de dentro: solo en la taquilla abierta

  // pared y suelo
  const pared = new T.Mesh(new T.PlaneGeometry(30, 6), new T.MeshStandardMaterial({ color: '#17474c', roughness: .95 })); pared.position.set(0, 3, -.42); pared.receiveShadow = true; S.add(pared);
  const tSuelo = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#2b4a4c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { g.fillStyle = ['rgba(255,255,255,.13)', 'rgba(6,20,22,.3)', 'rgba(99,203,188,.28)', 'rgba(214,60,56,.2)'][azar() * 4 | 0]; const s = entre(1, 3.6); g.fillRect(azar() * w, azar() * h, s, s * entre(.6, 1.3)); }
    g.strokeStyle = 'rgba(5,18,20,.75)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  })); tSuelo.repeat.set(20, 5);
  const suelo = new T.Mesh(new T.PlaneGeometry(20 * AN, 5 * AN), new T.MeshStandardMaterial({ map: tSuelo, roughness: .34, metalness: .05 })); suelo.rotation.x = -Math.PI / 2; suelo.position.z = 1.6; suelo.receiveShadow = true; S.add(suelo);
  await respira();

  // puertas: chapa pintada con dorsal y rejilla
  const dorsal = i => tex(lienzo(560, 840, (g, w, h) => {
    g.fillStyle = PINT[i % 2]; g.fillRect(0, 0, w, h); const t = i % 2 ? '#c4161f' : '#f6f3ec';
    for (let k = 0; k < 5; k++) { const y = 66 + k * 26; g.fillStyle = 'rgba(20,4,4,.62)'; g.beginPath(); g.roundRect(w / 2 - 120, y, 240, 9, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(w / 2 - 120, y + 9, 240, 3, 2); g.fill(); }
    g.fillStyle = t; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 400px Comfortaa, "Arial Rounded MT Bold", Arial, sans-serif'; g.fillText(i + 1, w / 2, h * .57);
  }));
  try { await document.fonts.load('700 100px Comfortaa', '12345678'); } catch (_) {}
  const PW = AN - .1, PH = ALTO - .03, gPuerta = caja(PW, PH, .045, .012), gHueco = caja(PW - .2, PH - .2, .012, .005), gCara = new T.PlaneGeometry(PW - .06, PH - .06), mCaras = [];
  for (let i = 0; i < N; i++) { mCaras.push(new T.MeshPhysicalMaterial({ map: dorsal(i), roughness: .55, clearcoat: .22, clearcoatRoughness: .5 })); await respira(); }
  const gTirador = (() => { const c = new T.CatmullRomCurve3([[0, -.15, 0], [0, -.145, .05], [0, 0, .062], [0, .145, .05], [0, .15, 0]].map(v => new T.Vector3(...v))); return new T.TubeGeometry(c, 26, .012, 10); })();
  const gLado = caja(.05, ALTO + .06, FONDO, .01), gFondo = caja(AN - .04, ALTO, .03, .004), gBase = caja(AN, .07, FONDO + .02, .012), gCab = caja(AN - .012, .28, FONDO + .06, .016), gBalda = caja(AN - .1, .04, FONDO - .1, .01), gLed = new T.BoxGeometry(AN - .22, .018, .03), gZoc = caja(AN, SUELO - .08, FONDO - .06, .01);
  const gCojin = lisa(caja(AN - .05, .15, .52, .06, 9)), gPata = caja(.07, .34, .4, .01), gToalla = lisa(caja(.44, .075, .3, .034, 7)), gGancho = new T.TubeGeometry(new T.CatmullRomCurve3([[0, .01, -.026], [0, .028, 0], [0, .008, .026], [0, -.07, .022], [.004, -.135, .024], [.012, -.165, .006], [.02, -.15, -.016]].map(v => new T.Vector3(...v))), 40, .0085, 10), gBarra = new T.CylinderGeometry(.014, .014, AN - .1, 14);
  const mToalla = ['#f4f1ea', '#b9202a', '#f4f1ea'].map(c => new T.MeshStandardMaterial({ color: c, roughness: 1, bumpMap: tCuero, bumpScale: 3 }));

  const carga = new T.TextureLoader(), fotos = await Promise.all(COSAS.map(b => carga.loadAsync(new URL('./v-' + b.f + '.webp', import.meta.url).href)));
  const mFoto = fotos.map(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide }); });
  const taquillas = [];
  for (let j = 0; j < N * 2; j++) { // dos vueltas: en pantallas anchas se ven más de ocho
    const i = j % N, c = COSAS[i], G = new T.Group(), y0 = SUELO + ALTO / 2;
    pon(G, gZoc, mZoc, 0, (SUELO - .08) / 2, -.05); pon(G, gBase, mCanto, 0, SUELO - .035, 0); pon(G, gFondo, mRoble, 0, y0, -FONDO / 2 + .03);
    pon(G, gLado, mCanto, -AN / 2 + .025, y0, 0); pon(G, gLado, mCanto, AN / 2 - .025, y0, 0); pon(G, gCab, mCanto, 0, SUELO + ALTO + .14, .02);
    pon(G, gLed, mLed, 0, SUELO + ALTO - .012, FONDO / 2 - .09, false);
    pon(G, gCojin, mCuero, 0, .42, .56); pon(G, gPata, mAcero, -.42, .17, .54); pon(G, gPata, mAcero, .42, .17, .54);
    const img = fotos[i].image, h = c.h, w = h * img.width / img.height, g = new T.PlaneGeometry(w, h); let base = SUELO;
    if (c.b) { base = SUELO + .5; pon(G, gBalda, mCanto, 0, base - .02, 0); mToalla.forEach((m, k) => pon(G, gToalla, m, (k - 1) * .012, SUELO + .04 + k * .074, .02)); }
    const P = new T.Group(); // cuelga o se apoya
    if (c.g) { g.translate(0, -h / 2, 0); P.position.set(0, SUELO + 1.36, .06); pon(G, gBarra, mAcero, 0, SUELO + 1.5, .06).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { pon(G, gGancho, mAcero, s * w * .315 - .004, SUELO + 1.5, .06);} }
    else { g.translate(0, h / 2, 0); P.position.set(0, base - .004, .07); }
    const m = new T.Mesh(g, mFoto[i]); m.castShadow = true; m.renderOrder = 5; m.userData.j = j; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fotos[i], alphaTest: .4, side: T.DoubleSide }); P.add(m); G.add(P);
    const B = new T.Group(); B.position.set(-PW / 2, y0, FONDO / 2 + .03); pon(B, gPuerta, mPint[i % 2], PW / 2, 0, 0); pon(B, gHueco, mPint[i % 2], PW / 2, 0, -.026); const cara = pon(B, gCara, mCaras[i], PW / 2, 0, .0235, false); cara.receiveShadow = true; pon(B, gTirador, mAcero, PW - .1, 0, .024); G.add(B);
    S.add(G); taquillas.push({ G, P, B, m, i }); await respira();
  }

  // balón: rueda al arrastrar. Veinte hexágonos y doce pentágonos, calculados sobre la esfera
  const RB = .2, balon = (() => {
    const f = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
    const V3 = V.map(v => new T.Vector3(...v).normalize()), H = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) if (V3[a].dot(V3[b]) > .4 && V3[b].dot(V3[c]) > .4 && V3[a].dot(V3[c]) > .4) H.push(V3[a].clone().add(V3[b]).add(V3[c]).normalize());
    const cs = [...V3.map(v => [v.x / 2.32744, v.y / 2.32744, v.z / 2.32744]), ...H.map(v => [v.x / 2.26728, v.y / 2.26728, v.z / 2.26728])], w = 640, h = 320;
    const c = lienzo(w, h, g => { const D = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w * Math.PI * 2, v = y / h * Math.PI, dx = -Math.cos(u) * Math.sin(v), dy = Math.cos(v), dz = Math.sin(u) * Math.sin(v); let m1 = -9, m2 = -9, k = 0;
      for (let n = 0; n < 32; n++) { const p = cs[n], e = dx * p[0] + dy * p[1] + dz * p[2]; if (e > m1) { m2 = m1; m1 = e; k = n; } else if (e > m2) m2 = e; }
      const cos = suave(.0015, .0065, m1 - m2), col = k < 12 ? [32, 34, 36] : [246, 245, 240], q = (y * w + x) * 4; for (let n = 0; n < 3; n++) D.data[q + n] = 92 + (col[n] - 92) * cos; D.data[q + 3] = 255; } g.putImageData(D, 0, 0); });
    const m = new T.Mesh(new T.SphereGeometry(RB, 48, 32), new T.MeshPhysicalMaterial({ map: tex(c), roughness: .38, clearcoat: .4, clearcoatRoughness: .3 })); m.castShadow = m.receiveShadow = true; S.add(m); return m;
  })();
  await respira();

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, medio = 9;
  const L = N * 2, vuelta = d => ((d + N) % L + L) % L - N;
  function coloca() {
    taquillas.forEach(({ G, P, B }, j) => {
      const d = vuelta(j - pos), x = d * AN; G.visible = Math.abs(x) < medio; if (!G.visible) return; G.position.x = x;
      const ab = suave(.52, .1, Math.abs(d)); B.rotation.y = -ab * 1.98; P.visible = ab > .001; P.rotation.z = lim(vel * .06, -.16, .16) * (COSAS[j % N].g ? 1 : .25);
    });
    const c = Math.abs(pos - Math.round(pos)); foco.position.x = (Math.round(pos) - pos) * AN + .12; foco.intensity = 1.7 * suave(.5, .12, c);
    tSuelo.offset.x = pos % 1; balon.rotation.z = -pos * AN / RB; pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.position.set(0, 1.5, movil ? 6.7 : 6.85); cam.lookAt(0, movil ? 1.28 : 1.29, 0); if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    balon.position.set(movil ? .52 : .98, RB, movil ? 1.2 : 1.12); medio = Math.min(N * AN, 8.2 * .25 * cam.aspect * 1.4 + 1.4);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), dt = Math.min(.1, real); antes = ms; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.2))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .003 || q) vel = 0;
    coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); if (pos !== meta || vel) despierta(); else antes = 0;
  }
  // si el equipo va justo, sombras más pequeñas; la nitidez no baja de 1,5 y los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .045) { lento = true; sol.shadow.mapSize.set(1536, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  pasa = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .3, 190, 420); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { // toque: el producto lleva a su ficha; otra puerta, se abre
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      if (Math.abs(m0 - meta) < .15 && rayo.intersectObjects(taquillas.filter(t => t.P.visible && t.G.visible && t.i === actual).map(t => t.m))[0]) { location.href = 'producto/' + COSAS[actual].s + '.html'; return; }
      const p = rayo.ray.at((FONDO / 2 - rayo.ray.origin.z) / rayo.ray.direction.z, new T.Vector3()); meta += Math.round(p.x / AN);
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .4, -1, 1) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = Math.max(0, actual); if (!sinVida()) pos -= .5; // al llegar, la primera puerta se abre sola
  const ini = meta; medida(); taquillas.forEach(t => { t.P.visible = t.G.visible = true; }); await prepara(r, S, cam); coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; meta = meta || ini; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
