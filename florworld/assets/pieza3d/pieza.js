// Una sala con luz de mañana y cinco coronas en sus caballetes. Las flores son las fotos reales de la tienda;
// solo están modelados la sala, los caballetes y la banda, que lleva el texto que se escribe.
const CORONAS = [
  { s: 'corona-paris', n: 'Corona París', p: '400 €', h: 1.72 },
  { s: 'corona-budapest', n: 'Corona Budapest', p: '200 €', h: 1.66 },
  { s: 'corona-florencia', n: 'Corona Florencia', p: '150 €', h: 1.6 },
  { s: 'corazon-rosas', n: 'Corazón de rosas', p: '185 €', h: 1.5 },
  { s: 'corona-varsovia', n: 'Corona Varsovia', p: '235 €', h: 1.68 }
];
const N = CORONAS.length, SEP = 2.9;
const raiz = document.querySelector('[data-bd]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 2, irA = i => pinta(i), escribe = () => {};
const campo = q$('[data-bd-texto]'), textoBanda = () => campo.value.replace(/\s+/g, ' ').trim();

function enlaza() {
  const t = textoBanda();
  q$('[data-bd-wa]').href = 'https://wa.me/34654602880?text=' + encodeURIComponent('Hola Florworld, quiero encargar: ' + CORONAS[actual].n + ' (' + CORONAS[actual].p + ').' + (t ? ' Texto de la banda: ' + t : ''));
}
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const c = CORONAS[i];
  q$('[data-bd-nombre]').textContent = c.n; q$('[data-bd-precio]').textContent = c.p; q$('[data-bd-ver]').href = 'producto/' + c.s + '.html'; enlaza();
  const im = q$('[data-bd-img]'); if (!q$('[data-bd-foto]').hidden) { im.src = 'assets/pieza3d/c-' + c.s + '.webp'; im.alt = c.n; }
  raiz.querySelectorAll('[data-bd-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
enlaza();
campo.addEventListener('input', () => { enlaza(); escribe(); });
raiz.querySelectorAll('[data-bd-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.bdIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(lim(actual + d, 0, N - 1)); } });

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-bd-foto]').hidden = false; irA = pinta;
  q$('.bd-txt p').textContent = 'Elige la corona, escribe el texto y pídela con él por WhatsApp.';
}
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
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 40); S.background = new T.Color('#f0d9d5');
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const X = i => (i - 2) * SEP, V = (x, y, z) => new T.Vector3(x, y, z), malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; S.add(o); return o; };

  await respira();
  // reflejos del raso y del cristal: una habitación clara con un ventanal
  {
    const E = new T.Scene(); E.background = new T.Color('#cdb4b0'); const p = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    p('#fff4ea', 7, 3, 5, -5, 3, 3); p('#fff4ea', 3, 6, 1.4, 1, 6, 1); p('#ffe9e4', 1.6, 3, 4, 6, 1, 3); p('#7a5058', .6, 12, 12, 0, -5, 0);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .035).texture; S.environmentIntensity = .42; pm.dispose();
  }
  await respira();
  S.add(new T.HemisphereLight('#fdf6f6', '#b08a88', 1.05));
  const sol = new T.DirectionalLight('#fff0e0', 2.15); sol.position.set(-2.9, 6.9, 7.6); sol.target.position.set(0, .9, -.6); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -10.5, right: 10.5, top: 3.9, bottom: -3.4, near: 1, far: 22 }); sol.shadow.mapSize.set(4096, 1400); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);

  await respira();
  // pared de estuco rosado con un arco detrás de cada corona
  const estuco = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { const x = azar() * w, y = azar() * h, l = entre(40, 190), a = azar() * 6.3; g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.1)' : 'rgba(120,96,92,.022)'; g.lineWidth = entre(8, 44); g.lineCap = 'round'; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a) * l * .5 + 20, y + dy + Math.sin(a) * l * .5, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); } }
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.2)' : 'rgba(90,60,60,.07)'; const s = .6 + azar() * 1.6; g.fillRect(azar() * w, azar() * h, s, s); }
  }));
  estuco.repeat.set(.42, .42);
  const mPared = new T.MeshStandardMaterial({ color: '#e8d2cf', map: estuco, bumpMap: estuco, bumpScale: .25, roughness: .96 }), mNicho = new T.MeshStandardMaterial({ color: '#a87479', map: estuco, bumpMap: estuco, bumpScale: .25, roughness: .98 });
  const RA = .98, HA = 1.72, arco = (o, x, k = 0) => { o.moveTo(x - RA - k, -.02); o.lineTo(x + RA + k, -.02); o.lineTo(x + RA + k, HA); o.absarc(x, HA, RA + k, 0, Math.PI, false); o.lineTo(x - RA - k, -.02); return o; };
  {
    const f = new T.Shape(); f.moveTo(-12, -.05); f.lineTo(12, -.05); f.lineTo(12, 5); f.lineTo(-12, 5); f.closePath(); for (let i = -1; i <= N; i++) f.holes.push(arco(new T.Path(), X(i)));
    malla(new T.ExtrudeGeometry(f, { depth: .5, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 3, curveSegments: 48 }), mPared, 0, 0, -1.55);
    malla(new T.PlaneGeometry(24, 5.4), mNicho, 0, 2.6, -1.56);
    await respira();
    // moldura del arco y zócalo
    const mMol = new T.MeshStandardMaterial({ color: '#f5e9e6', map: estuco, roughness: .85 });
    for (let i = -1; i <= N; i++) { const m = arco(new T.Shape(), 0, .1); m.holes.push(arco(new T.Path(), 0, .012)); const o = malla(new T.ExtrudeGeometry(m, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .014, bevelSegments: 3, curveSegments: 48 }), mMol, X(i), 0, -1.035); }
    for (let i = -1; i < N; i++) { const w = SEP - (RA + .13) * 2; malla(new T.BoxGeometry(w, .2, .07), mMol, X(i) + SEP / 2, .1, -1); }
  }
  await respira();
  // suelo de mármol en losas
  const marmol = tex(lienzo(1024, 1024, (g, w, h) => {
    const a = w / 2;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.save(); g.beginPath(); g.rect(x * a, y * a, a, a); g.clip(); g.fillStyle = ['#d9c6c4', '#d2bdbb', '#ddcbc9', '#d6c2c0'][x + y * 2]; g.fillRect(x * a, y * a, a, a);
      for (let i = 0; i < 26; i++) { let px = x * a + azar() * a, py = y * a + azar() * a, d = .7 + azar() * .5; const cl = azar() > .45; g.strokeStyle = cl ? `rgba(255,248,246,${entre(.1, .4)})` : `rgba(150,96,92,${entre(.05, .2)})`; g.lineWidth = entre(.6, cl ? 7 : 2.4); g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 12; k++) { d += entre(-.5, .5); px += Math.cos(d) * 34; py += Math.sin(d) * 34; g.lineTo(px, py); } g.stroke(); }
      g.restore();
    }
    g.strokeStyle = 'rgba(130,86,82,.55)'; g.lineWidth = 3; for (const v of [0, a, w]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, h); g.moveTo(0, v); g.lineTo(w, v); g.stroke(); }
  }));
  marmol.repeat.set(24 / 2.4, 9 / 2.4);
  const suelo = malla(new T.PlaneGeometry(24, 9), new T.MeshStandardMaterial({ map: marmol, roughness: .34, metalness: 0, envMapIntensity: .7 }), 0, 0, 2.9); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false;

  await respira();
  // ramas al otro lado del ventanal: no se ven, solo dejan su sombra en la pared
  {
    const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.05, .11, 0, .27); s.quadraticCurveTo(-.05, .11, 0, 0); const g = new T.ShapeGeometry(s, 5), nada = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), n = 330, I = new T.InstancedMesh(g, nada, n), O = new T.Object3D(); let k = 0;
    for (let b = 0; b < 11; b++) { // cada rama cuelga desde arriba, entre arco y arco
      const x0 = -9 + b * 1.7 + entre(-.3, .3), dir = entre(-.35, .5), lar = entre(1, 1.7), y0 = 6.2; const pt = t => V(x0 - 2.1 + dir * t * lar + Math.sin(t * 3) * .08, y0 - t * lar - .15 * t * t, 3.4);
      const tallo = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0, .3, .6, 1].map(pt)), 14, .011, 4), nada); tallo.castShadow = true; tallo.frustumCulled = false; S.add(tallo);
      for (let i = 0; i < 30; i++) { O.position.copy(pt((i + 1) / 30)); O.rotation.set(entre(-.4, .4), entre(-.6, .6), Math.PI + (i % 2 ? 1 : -1) * entre(.6, 1.15)); O.scale.setScalar(entre(.7, 1.25)); O.updateMatrix(); I.setMatrixAt(k++, O.matrix); }
    }
    I.castShadow = true; I.frustumCulled = false; S.add(I);
  }

  await respira();
  // madera de los caballetes
  const veta = tex(lienzo(128, 1024, (g, w, h) => { g.fillStyle = '#7a4b37'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = azar() * w; g.strokeStyle = azar() > .5 ? `rgba(40,16,10,${entre(.05, .24)})` : `rgba(214,150,112,${entre(.04, .16)})`; g.lineWidth = entre(.5, 2.4); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + entre(-9, 9), h * .3, x + entre(-9, 9), h * .7, x + entre(-6, 6), h); g.stroke(); } }));
  const mMad = new T.MeshStandardMaterial({ map: veta, roughness: .5, envMapIntensity: .9 });
  const liston = (G, a, b, an, gr) => { const L = a.distanceTo(b), o = new T.Mesh(new T.BoxGeometry(an, L, gr), mMad); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); o.castShadow = o.receiveShadow = true; G.add(o); };

  await respira();
  // coronas: la foto recortada sobre una superficie abombada, con el relieve de sus propias flores
  const carga = new T.TextureLoader(), fotos = await Promise.all(CORONAS.map(c => carga.loadAsync(new URL('./c-' + c.s + '.webp', import.meta.url).href)));
  const YC = 1.5, GX = 56, GY = 60;
  const cv = lienzo(2400, 288, () => {}), gcv = cv.getContext('2d'), tBanda = tex(cv); tBanda.wrapS = tBanda.wrapT = T.ClampToEdgeWrapping;
  const mBanda = new T.MeshPhysicalMaterial({ map: tBanda, emissive: '#ffffff', emissiveMap: tBanda, emissiveIntensity: .17, roughness: .42, sheen: .25, sheenRoughness: .4, sheenColor: new T.Color('#fff6f2'), envMapIntensity: 1.25, side: T.DoubleSide, alphaTest: .5 });
  const tSombra = tex(lienzo(512, 96, (g, w, h) => { g.filter = 'blur(9px)'; g.fillStyle = 'rgba(28,6,12,.85)'; g.fillRect(20, 26, w - 40, h - 52); })), mSombra = new T.MeshBasicMaterial({ map: tSombra, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .62 });
  const tPie = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, 'rgba(70,24,26,.6)'); d.addColorStop(1, 'rgba(70,24,26,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const NS = 96, NA = 6, puestos = [];
  for (let i = 0; i < N; i++) {
    await respira();
    const t = fotos[i], c = CORONAS[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const h = c.h, w = h * t.image.width / t.image.height;
    const G = new T.Group(); G.position.x = X(i); S.add(G);
    const mapa = lienzo(GX + 1, GY + 1, (g, a, b) => { g.imageSmoothingQuality = 'high'; g.filter = 'blur(.7px)'; g.drawImage(t.image, 0, 0, a, b); }).getContext('2d').getImageData(0, 0, GX + 1, GY + 1).data;
    const domo = (x, y) => { const q = (x / w * 2) ** 2 + (y / h * 2) ** 2; return .3 * Math.sqrt(Math.max(0, 1 - Math.min(1, q) * .97)) - .05; };
    const g = new T.PlaneGeometry(w, h, GX, GY), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const L = (mapa[k * 4] * .5 + mapa[k * 4 + 1] * .4 + mapa[k * 4 + 2] * .1) / 255 * mapa[k * 4 + 3] / 255; p.setZ(k, domo(p.getX(k), p.getY(k)) + (L - .35) * .085); }
    const inclina = new T.Group(); inclina.position.set(0, YC, .02); inclina.rotation.x = -.09; G.add(inclina);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .06, toneMapped: false })); m.castShadow = true; m.userData.i = i; m.renderOrder = 2;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .45, side: T.DoubleSide }); inclina.add(m);
    // reflejo en el mármol pulido
    const refl = tex(lienzo(256, 256, (q, a, b) => { q.filter = 'blur(3px)'; q.translate(0, b); q.scale(1, -1); q.drawImage(t.image, 0, 0, a, b); q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'destination-in'; const d = q.createLinearGradient(0, 0, 0, b); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(.75, 'rgba(0,0,0,0)'); q.fillStyle = d; q.fillRect(0, 0, a, b); }));
    const re = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: refl, transparent: true, depthTest: false, depthWrite: false, opacity: .3, toneMapped: false })); re.position.set(0, -YC, .02); re.renderOrder = 1; re.userData.refl = 1; G.add(re);
    // caballete
    liston(G, V(-.62, 0, .3), V(-.07, 2.42, -.2), .058, .036); liston(G, V(.62, 0, .3), V(.07, 2.42, -.2), .058, .036); liston(G, V(0, 0, -.72), V(0, 2.36, -.24), .05, .036);
    liston(G, V(-.6, .56, .2), V(.6, .56, .2), .05, .05); liston(G, V(-.36, 1.3, .0), V(.36, 1.3, .0), .042, .03); liston(G, V(-.12, 2.36, -.17), V(.12, 2.36, -.17), .06, .05);
    for (const [x, z] of [[-.62, .3], [.62, .3], [0, -.72]]) { const o = new T.Mesh(new T.PlaneGeometry(.3, .2), new T.MeshBasicMaterial({ map: tPie, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, .006, z); G.add(o); }
    // banda de raso: cruza la corona y cae por los lados
    const nueva = () => { const b = new T.BufferGeometry(), uv = [], ix = []; for (let a = 0; a <= NS; a++) for (let j = 0; j <= NA; j++) { uv.push(a / NS, j / NA); if (a < NS && j < NA) { const k = a * (NA + 1) + j; ix.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } } b.setAttribute('position', new T.BufferAttribute(new Float32Array((NS + 1) * (NA + 1) * 3), 3)); b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); b.setIndex(ix); return b; };
    const gb = nueva(), gs = nueva(), banda = new T.Mesh(gb, mBanda), sb = new T.Mesh(gs, mSombra); banda.renderOrder = 4; sb.renderOrder = 3; banda.frustumCulled = sb.frustumCulled = false; inclina.add(sb, banda);
    const AN = .262, MED = w * .47, COLA = .44, y0 = -h * .19, LAR = MED + COLA;
    const lado = (sg, bal) => { // de la mitad hacia un extremo: recta suave y luego un doblez de radio mayor que media banda
      const v = [], n = 60; let x = 0, y = y0, d = .1 * -sg; for (let k = 0; k <= n; k++) { const l = k / n * LAR, cae = Math.max(0, l - MED) / COLA; v.push([sg * x, y, cae]); const g = d + .13 * l / MED * (1 - cae) - (1.12 + bal * sg * .5) * suave(0, .82, cae); x += Math.cos(g) * LAR / n; y += Math.sin(g) * LAR / n; } return v;
    };
    let der, izq;
    const eje = (u, bal) => { const v = u < 0 ? izq : der, f = Math.min(1, Math.abs(u)) * 60, k = Math.min(59, Math.floor(f)), q = f - k, x = v[k][0] + (v[k + 1][0] - v[k][0]) * q, y = v[k][1] + (v[k + 1][1] - v[k][1]) * q, cae = v[k][2] + (v[k + 1][2] - v[k][2]) * q; return [x, y, domo(x * .97, y) + .085 + Math.sin(u * 7 + i) * .012 + cae * (.05 + bal * .4) + Math.sin(cae * 5) * .03]; };
    const forma = bal => {
      der = lado(1, bal); izq = lado(-1, bal); const P = gb.attributes.position, Q = gs.attributes.position;
      for (let a = 0, k = 0; a <= NS; a++) {
        const u = a / NS * 2 - 1, [x, y, z] = eje(u, bal), [x2, y2] = eje(Math.min(1, u + .02), bal), [x1, y1] = eje(Math.max(-1, u - .02), bal), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, e = Math.abs(u), gira = suave(.72, 1, e) * .55 * Math.sign(u);
        for (let j = 0; j <= NA; j++, k++) { const v = j / NA - .5, s = v * AN, onda = Math.cos(v * Math.PI) * .012 + Math.sin(u * 11 + v * 2.4) * .006 * (.3 + e); P.setXYZ(k, x + nx * s, y + ny * s, z + onda + gira * s * .6); const f = 1.34; Q.setXYZ(k, x + nx * s * f + .02, y + ny * s * f - .03, z - .035); }
      }
      P.needsUpdate = Q.needsUpdate = true; gb.computeVertexNormals();
    };
    forma(0); puestos.push({ G, m, forma, re });
  }

  await respira();
  // velas en vaso y pétalos en el suelo
  const llamas = [];
  {
    const vid = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .2, roughness: .04, envMapIntensity: 2, side: T.DoubleSide, depthWrite: false }), cera = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .5, emissive: '#fff0e6', emissiveIntensity: .13 });
    const tL = tex(lienzo(64, 128, (g, w, h) => { const d = g.createRadialGradient(32, 84, 2, 32, 78, 40); d.addColorStop(0, '#fffdf0'); d.addColorStop(.45, '#ffd98a'); d.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(40, 44, 54, 70, 50, 96); g.bezierCurveTo(46, 120, 18, 120, 14, 96); g.bezierCurveTo(10, 70, 24, 44, 32, 6); g.fill(); }));
    const tH = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,196,120,.5)'); d.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
    for (let i = 0; i < N; i++) for (const [dx, z, alto, rad] of [[-1.02, .1, .36, .1], [-.84, .5, .24, .085], [1.0, .32, .3, .092]]) {
      const x = X(i) + dx + entre(-.04, .04), h = alto * .62, v = malla(new T.CylinderGeometry(rad, rad * .94, alto, 32, 1, true), vid, x, alto / 2 + .004, z); v.castShadow = false; v.renderOrder = 6;
      const c = malla(new T.CylinderGeometry(rad * .72, rad * .72, h, 28), cera, x, h / 2 + .006, z); const l = new T.Sprite(new T.SpriteMaterial({ map: tL, toneMapped: false, depthWrite: false })); l.position.set(x, h + .045, z); l.scale.set(.04, .085, 1); l.center.set(.5, .5); l.renderOrder = 5;
      const a = new T.Sprite(new T.SpriteMaterial({ map: tH, toneMapped: false, depthWrite: false, opacity: .55 })); a.position.set(x, h + .05, z); a.scale.setScalar(.34); a.renderOrder = 5; S.add(l, a); llamas.push({ l, a, f: azar() * 9 });
    }
    const g = new T.SphereGeometry(.05, 12, 6, 0, Math.PI * 2, 0, 1.25), n = 90, I = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .7, side: T.DoubleSide }), n), O = new T.Object3D(), C = ['#b3202c', '#c9313a', '#f0b9bd', '#f7dcdc', '#96182a'].map(c => new T.Color(c));
    for (let k = 0; k < n; k++) { const i = k % N; O.position.set(X(i) + entre(-1.15, 1.15), .012, entre(.45, 1.5)); O.rotation.set(Math.PI + entre(-.35, .35), azar() * 6.3, entre(-.35, .35)); const e = entre(.7, 1.25); O.scale.set(e * .8, e * .5, e * 1.25); O.position.y = .03 * e; O.updateMatrix(); I.setMatrixAt(k, O.matrix); I.setColorAt(k, C[(i === 1 ? 2 + k % 2 : i === 2 ? [2, 3, 2][k % 3] : [0, 1, 4][k % 3])]); }
    I.castShadow = I.receiveShadow = true; I.frustumCulled = false; S.add(I);
  }

  await respira();
  // el texto, bordado en la banda
  const fibra = lienzo(2400, 288, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#eee5e2'], [.18, '#ffffff'], [.5, '#f8f3f1'], [.82, '#ffffff'], [1, '#e8dedb']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(150,104,98,.045)'; g.fillRect(azar() * w - 200, azar() * h, entre(200, 900), 1); }
    g.fillStyle = '#b98f55'; g.fillRect(0, 17, w, 5); g.fillRect(0, h - 22, w, 5);
  });
  await document.fonts.load("500 150px 'Gelasio'").catch(() => 0);
  let letra = 1; // 0 a 1: el texto entra de izquierda a derecha
  function rotula() {
    const w = 2400, h = 288, t = textoBanda(); gcv.globalCompositeOperation = 'source-over'; gcv.clearRect(0, 0, w, h); gcv.drawImage(fibra, 0, 0);
    gcv.globalCompositeOperation = 'destination-out'; for (const x of [0, w]) { gcv.beginPath(); gcv.moveTo(x, 0); gcv.lineTo(x + (x ? -58 : 58), h / 2); gcv.lineTo(x, h); gcv.fill(); } gcv.globalCompositeOperation = 'source-over';
    if (t) {
      gcv.save(); gcv.textAlign = 'center'; gcv.textBaseline = 'middle'; let c = 168; gcv.font = `500 ${c}px 'Gelasio',Georgia,serif`; const a = gcv.measureText(t).width; if (a > 1420) { c = Math.max(62, c * 1420 / a); gcv.font = `500 ${c}px 'Gelasio',Georgia,serif`; }
      if (letra < 1) { gcv.beginPath(); gcv.rect(0, 0, 420 + 1560 * letra, h); gcv.clip(); }
      gcv.fillStyle = 'rgba(255,255,255,.9)'; gcv.fillText(t, w / 2 + 1, h / 2 + 7); gcv.fillStyle = '#5b2033'; gcv.fillText(t, w / 2, h / 2 + 4); gcv.restore();
    }
    tBanda.needsUpdate = true;
  }
  rotula();

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false, vaiven = 0, vVaiven = 0, xCam = 0;
  function coloca() {
    const x = X(pos); cam.position.set(x + xCam, 1.72, movil ? 6.5 : 6.2); cam.lookAt(x, movil ? 1.24 : 1.27, 0);
    puestos.forEach(({ G, forma }, i) => { const d = i - pos; G.visible = Math.abs(d) < 1.9; G.children[0].rotation.y = lim(-d * .3, -.42, .42); if (Math.abs(d) < 1.4 && (vaiven || G.userData.b)) { forma(vaiven); G.userData.b = vaiven; } });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .175, 0, w, h); cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida() && !lento, reposo = !arrastra && pos === meta && !vel && !vaiven && letra === 1;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 8)); if (Math.abs(vel) < .002 || q) vel = 0;
    for (let k = 0; k < 4; k++) { const h = dt / 4; vVaiven += (-vaiven * 40 - vVaiven * 4.5 - vel * 5) * h; vaiven += vVaiven * h; } vaiven = lim(vaiven, -.5, .5); if (q || (!vel && Math.abs(vaiven) < .003 && Math.abs(vVaiven) < .02)) vaiven = vVaiven = 0;
    if (letra < 1) { letra = q ? 1 : Math.min(1, letra + dt / .8); rotula(); }
    if (solo) for (const { l, a, f } of llamas) { const k = Math.sin(reloj * 7 + f) * .5 + Math.sin(reloj * 12.7 + f * 2) * .5; l.scale.set(.04 - k * .003, .085 + k * .008, 1); a.material.opacity = .55 + k * .07; }
    coloca(); r.render(S, cam); if (!reposo || pos !== meta || solo) despierta(); else antes = 0;
  }
  // Si el equipo va justo se paran las llamas; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };
  escribe = () => { rotula(); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const goma = m => m < 0 ? m * .3 : m > N - 1 ? N - 1 + (m - N + 1) * .3 : m; // en los extremos cede un poco y vuelve
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = goma(m0 - (e.clientX - x0) / lim(escena.clientWidth * .55, 240, 720)); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = lim(Math.round(m0), 0, N - 1);
      const t = rayo.intersectObjects(puestos.filter(k => k.G.visible).map(k => k.m))[0]; if (t) { if (t.object.userData.i === actual) { location.href = 'producto/' + CORONAS[actual].s + '.html'; return; } meta = t.object.userData.i; }
    } else {
      const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, 0, N - 1);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cl = r.domElement; cl.setAttribute('aria-hidden', 'true'); cl.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cl);
  cl.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) { pos -= .4; letra = 0; rotula(); } // al llegar, la sala se acerca y el texto entra en la banda
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cl.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
