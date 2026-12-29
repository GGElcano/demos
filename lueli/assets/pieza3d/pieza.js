// Cajas de regalo con el lazo de la marca. Al arrastrar, el lazo se desata, la tapa se levanta y se ve la joya.
// Las joyas son las fotos reales de la tienda, tal cual, puestas de fondo de la caja; lo modelado es la caja, la cinta y la mesa.
const JOYAS = [
  { f: '2771', s: 'collar-dorado-estrella-circonitas', n: 'Collar Estrella Polar', p: '37 €' },
  { f: '2711', s: 'anillo-soleil-heart', n: 'Anillo Soleil Heart', p: '32 €' },
  { f: '2548', s: 'pendientes-royal', n: 'Pendientes Royal', p: '39 €' },
  { f: '2772', s: 'collar-ruby', n: 'Collar Ruby', p: '42 €' },
  { f: '2689', s: 'pendientes-winter-glow', n: 'Pendientes Winter Glow', p: '49 €' },
  { f: '2740', s: 'collar-la-enigmatica', n: 'Collar La Enigmática', p: '55 €' },
  { f: '2774', s: 'choker-riviera-esmeralda', n: 'Choker Riviera Esmeralda', p: '119 €' },
  { f: '2748', s: 'collar-riviere-esmeralda', n: 'Collar Rivière Esmeralda', p: '89 €' },
  { f: '2478', s: 'collar-sol', n: 'Collar Sol', p: '65 €' }
];
// papel, cinta, forro de la tapa y logo de la tapa, uno por cada precio
const ENVOLTORIOS = [
  { papel: '#eadfce', cinta: '#8a0412', forro: '#7b010d', logo: '#f3e6d3' },
  { papel: '#7d0512', cinta: '#f0e0ca', forro: '#efe0cb', logo: '#7b010d' },
  { papel: '#3a241b', cinta: '#c99a5c', forro: '#7b010d', logo: '#f3e6d3' }
];
const N = JOYAS.length, raiz = document.querySelector('[data-lz]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { if (!t.isRenderTargetTexture) r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 0, irA = i => pinta(i);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const j = JOYAS[i];
  q$('[data-lz-nombre]').textContent = j.n; q$('[data-lz-precio]').textContent = j.p; q$('[data-lz-ver]').href = 'producto/' + j.s + '.html';
  if (!q$('[data-lz-foto]').hidden) { const im = q$('[data-lz-img]'); im.src = 'assets/pieza3d/j-' + j.f + '.webp'; im.alt = j.n; }
  raiz.querySelectorAll('[data-lz-ir]').forEach((b, k) => b.setAttribute('aria-pressed', k === Math.floor(i / 3)));
}
raiz.querySelectorAll('[data-lz-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.lzIr)));
raiz.querySelectorAll('[data-lz-paso]').forEach(b => b.addEventListener('click', () => irA(mod(actual + +b.dataset.lzPaso))));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(mod(actual + d)); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-lz-foto]').hidden = false; irA = pinta;
  q$('[data-lz-intro]').textContent = 'Elige lo que quieres gastarte y pasa de una joya a otra con los botones.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 17; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.06;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 60);
  S.background = new T.Color('#c08a82');
  const tex = (c, color = true, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  await respira();

  // un estudio con ventanales, solo para los brillos del raso y del papel
  {
    const E = new T.Scene(), luz = (w, h, x, y, z, c, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    E.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#5a3e3a', side: T.BackSide })));
    luz(4, 5, -7, 5, 2, '#fff0dc', 7); luz(3, 5, -4, 5, -7, '#ffe6d0', 5); luz(6, 2, 5, 5.5, 3, '#ffd9cc', 2.4); luz(9, 2, 0, 1.5, 9, '#ffe9de', 1.2);
    const g = new T.PMREMGenerator(r); S.environment = g.fromScene(E, .03).texture; S.environmentIntensity = .62; g.dispose();
  }
  await respira();

  // sol de tarde que entra por una ventana con ramas, como en sus fotos
  const ventana = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#4a3a3a'; g.fillRect(0, 0, w, h); g.filter = 'blur(13px)'; g.fillStyle = '#fff';
    g.save(); g.translate(w / 2, h / 2); g.rotate(-.42); for (const [x, a] of [[-560, 330], [-190, 420], [270, 300]]) g.fillRect(x, -900, a, 1800); g.restore();
    g.filter = 'blur(9px)'; g.strokeStyle = g.fillStyle = 'rgba(66,46,46,.62)';
    for (const [x, y, a, n] of [[60, 1000, -1.0, 13], [980, 900, -2.2, 11], [900, 30, 2.3, 9]]) { let px = x, py = y, an = a; for (let i = 0; i < n; i++) { const qx = px + Math.cos(an) * 34, qy = py + Math.sin(an) * 34; g.lineWidth = 6; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); for (const s of [-1, 1]) { g.save(); g.translate(qx, qy); g.rotate(an + s * .95); g.beginPath(); g.ellipse(38, 0, 38, 12, 0, 0, 7); g.fill(); g.restore(); } px = qx; py = qy; an += .05; } }
    g.filter = 'none';
  }));
  ventana.wrapS = ventana.wrapT = T.ClampToEdgeWrapping;
  S.add(new T.HemisphereLight('#fff1ea', '#a8655d', .95));
  const sol = new T.SpotLight('#ffe3c4', 620, 0, .4, .5, 2); sol.position.set(-6.4, 10.5, 3.6); sol.target.position.set(.4, 0, .1); sol.map = ventana; sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 6; sol.shadow.camera.far = 20; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol, sol.target);
  await respira();

  // mesa de estuco
  const grano = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const l = entre(80, 300), x = azar() * w, y = azar() * h, a = entre(-.5, .5); g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.lineWidth = entre(12, 46); g.lineCap = 'round'; for (const ox of [-w, 0]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y + a * 90, x + ox + l, y + a * 40); g.stroke(); } }
    for (let i = 0; i < 30000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; const s = .6 + azar() * 1.7; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  await respira();
  const mesa = new T.Mesh(new T.PlaneGeometry(44, 30), new T.MeshStandardMaterial({ color: '#cf9790', roughness: .93, bumpMap: tex(grano, false, 9, 6), bumpScale: 1.3, envMapIntensity: .5 }));
  mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; S.add(mesa);

  // geometría de la caja
  const HB = .58, HL = .32, H = HB + HL;
  const cuadro = (m, a, rr) => { m.moveTo(-a + rr, -a); m.lineTo(a - rr, -a); m.quadraticCurveTo(a, -a, a, -a + rr); m.lineTo(a, a - rr); m.quadraticCurveTo(a, a, a - rr, a); m.lineTo(-a + rr, a); m.quadraticCurveTo(-a, a, -a, a - rr); m.lineTo(-a, -a + rr); m.quadraticCurveTo(-a, -a, -a + rr, -a); return m; };
  const saca = (a, rr, hueco, alto, b = .014) => { const s = cuadro(new T.Shape(), a - b, rr); if (hueco) s.holes.push(cuadro(new T.Path(), hueco + b, rr * .5)); const g = new T.ExtrudeGeometry(s, { depth: alto - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g; };
  const gCaja = saca(1, .06, .925, HB), gFondo = saca(.96, .05, 0, .1), gTapaAro = saca(1, .06, .925, HL - .03), gTapa = saca(1, .06, 0, .07); gTapa.translate(0, HL - .07, 0);
  const gFoto = new T.PlaneGeometry(1.86, 1.86); gFoto.rotateX(-Math.PI / 2);
  const gForro = new T.PlaneGeometry(1.86, 1.86); gForro.rotateX(Math.PI / 2); // mira hacia abajo; con la tapa abierta queda derecho
  await respira();
  const fibra = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; g.lineWidth = .8; const x = azar() * w, y = azar() * h, a = azar() * 6.3, l = entre(3, 12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }), false, 1.6, 1.6);
  const hondo = tex(lienzo(512, 512, (g, w, h) => { // sombra de las paredes sobre el fondo de la caja
    const lado = (x0, y0, x1, y1, a) => { const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `rgba(46,16,8,${a})`); d.addColorStop(.35, `rgba(46,16,8,${a * .34})`); d.addColorStop(1, 'rgba(46,16,8,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); };
    lado(0, 0, 105, 0, .62); lado(w, 0, w - 46, 0, .34); lado(0, 0, 0, 60, .42); lado(0, h, 0, h - 62, .4);
  }));
  const mancha = tex(lienzo(256, 256, (g, w, h) => { g.filter = 'blur(17px)'; g.fillStyle = 'rgba(58,8,8,.85)'; g.fillRect(46, 46, w - 92, h - 92); }));
  await respira();

  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  const [logo, ...fotos] = await Promise.all([new T.ImageLoader().loadAsync(url('marca.png')), ...JOYAS.map(j => carga.loadAsync(url('j-' + j.f + '.webp')))]);
  await respira();
  const raso = tex(lienzo(64, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) { g.fillStyle = `rgba(0,0,0,${azar() * .06})`; g.fillRect(0, y, w, 1); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 12, w, 3); g.fillRect(0, h - 15, w, 3); }));
  const envoltorios = ENVOLTORIOS.map(e => ({
    papel: new T.MeshStandardMaterial({ color: e.papel, roughness: .62, bumpMap: fibra, bumpScale: .5 }),
    cinta: new T.MeshPhysicalMaterial({ color: e.cinta, map: raso, roughness: .42, sheen: .6, sheenRoughness: .4, sheenColor: new T.Color(e.cinta), side: T.DoubleSide, envMapIntensity: 1.5 }),
    forro: new T.MeshStandardMaterial({ roughness: .6, envMapIntensity: .8, map: tex(lienzo(768, 768, (g, w, h) => {
      g.fillStyle = e.forro; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)'; g.fillRect(azar() * w, azar() * h, entre(8, 40), 1); }
      const a = w * .56, b = a * logo.height / logo.width, c = lienzo(Math.round(a), Math.round(b), (k, x, y) => { k.drawImage(logo, 0, 0, x, y); k.globalCompositeOperation = 'source-in'; k.fillStyle = e.logo; k.fillRect(0, 0, x, y); }); g.drawImage(c, (w - a) / 2, (h - b) / 2);
    })) })
  }));
  await respira();

  // la cinta: media vuelta por lado (costado, tapa, lazada y cabo). A = atada, B = suelta en la mesa
  const V = (x, y, z) => new T.Vector3(x, y, z), M = 110, U = 5, AN = .125;
  const curva = p => new T.CatmullRomCurve3(p, false, 'centripetal').getSpacedPoints(M);
  const atada = curva([V(1.012, .01, 0), V(1.014, .3, 0), V(1.014, H - .1, 0), V(1.0, H + .008, 0), V(.8, H + .012, 0), V(.3, H + .014, 0), V(.07, H + .05, 0), V(.2, H + .2, -.05), V(.5, H + .42, -.09), V(.82, H + .42, -.04), V(.93, H + .25, .05), V(.74, H + .11, .1), V(.36, H + .075, .08), V(.09, H + .1, .05), V(.17, H + .085, .16), V(.3, H + .05, .36), V(.43, H + .055, .56), V(.6, H + .022, .8)]);
  const suelta = [-1, 1].map(s => curva(s < 0
    ? [V(1.0, .012, 0), V(1.12, .014, .02), V(1.3, .05, .2), V(1.27, .03, .55), V(1.42, .07, .85), V(1.36, .03, 1.2), V(1.55, .08, 1.5), V(1.86, .02, 1.72)]
    : [V(1.0, .012, 0), V(1.14, .014, .04), V(1.26, .06, .3), V(1.42, .03, .6), V(1.34, .07, .95), V(1.44, .03, 1.28), V(1.32, .06, 1.62), V(1.5, .02, 1.95)]));
  const tan = (c, k) => V().subVectors(c[Math.min(M, k + 1)], c[Math.max(0, k - 1)]).normalize();
  const Z = V(0, 0, 1), Y = V(0, 1, 0);
  const anchoA = atada.map((_, k) => { const t = tan(atada, k); return Z.clone().addScaledVector(t, -t.z).normalize(); }), anchoB = suelta.map(c => c.map((_, k) => V().crossVectors(tan(c, k), Y).normalize()));
  const P = Array.from({ length: M + 1 }, () => V()), W = Array.from({ length: M + 1 }, () => V()), C = V(), tmp = V();
  function cinta(g, s, u) {
    const l = s < 0 ? 0 : 1, B = suelta[l], p = g.attributes.position;
    for (let k = 0; k <= M; k++) {
      const t = k / M, e = suave(0, 1, lim(u * 1.85 - (1 - t) * .85, 0, 1)), a = atada[k], b = B[k];
      C.set(Math.max(a.x, b.x) + .22 * (1 - t * .5), a.y + .34 * t, (a.z + b.z) * .5); const n = 1 - e;
      P[k].set(a.x * n * n + 2 * C.x * e * n + b.x * e * e, a.y * n * n + 2 * C.y * e * n + b.y * e * e, a.z * n * n + 2 * C.z * e * n + b.z * e * e);
      W[k].copy(anchoA[k]).lerp(anchoB[l][k], e).normalize();
    }
    for (let k = 0; k <= M; k++) for (let j = 0; j < U; j++) {
      const v = j / (U - 1) * 2 - 1, f = Math.min(k, M - 5 * (1 - Math.abs(v))), i = Math.floor(f), h = f - i, i2 = Math.min(M, i + 1); // el cabo acaba en pico, como en su logo
      tmp.copy(P[i]).lerp(P[i2], h).addScaledVector(W[i], v * AN); p.setXYZ(k * U + j, tmp.x * s, tmp.y, tmp.z);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  }
  function tira(s) {
    const g = new T.BufferGeometry(), n = (M + 1) * U, uv = new Float32Array(n * 2), ind = [];
    for (let k = 0; k <= M; k++) for (let j = 0; j < U; j++) { uv[(k * U + j) * 2] = k / 8; uv[(k * U + j) * 2 + 1] = j / (U - 1); if (k < M && j < U - 1) { const q = k * U + j; if (s > 0) ind.push(q, q + 1, q + U, q + 1, q + U + 1, q + U); else ind.push(q, q + U, q + 1, q + 1, q + U, q + U + 1); } }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ind); return g;
  }
  // el nudo: una vuelta corta y abombada
  const gNudo = new T.CylinderGeometry(.092, .092, .23, 28, 6); { const p = gNudo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .115, k = 1.12 - y * y * .28; p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i), p.getZ(i) * k * .8); } gNudo.rotateX(Math.PI / 2); gNudo.rotateZ(0); gNudo.computeVertexNormals(); }

  const cajas = [];
  for (let i = 0; i < N; i++) {
    const e = envoltorios[Math.floor(i / 3)], G = new T.Group(), da = m => { m.castShadow = m.receiveShadow = true; return m; };
    const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const mf = new T.MeshBasicMaterial({ map: t, toneMapped: false }), foto = new T.Mesh(gFoto, mf); foto.position.y = .46;
    const so = new T.Mesh(gFoto, new T.MeshBasicMaterial({ map: hondo, transparent: true, depthWrite: false, toneMapped: false })); so.position.y = .464;
    G.add(da(new T.Mesh(gCaja, e.papel)), da(new T.Mesh(gFondo, e.papel)), foto, so);
    const tapa = new T.Group(); tapa.position.set(0, HB, -1); const dentro = new T.Group(); dentro.position.z = 1; tapa.add(dentro); G.add(tapa);
    const forro = new T.Mesh(gForro, e.forro); forro.position.y = HL - .085; forro.receiveShadow = true;
    dentro.add(da(new T.Mesh(gTapaAro, e.papel)), da(new T.Mesh(gTapa, e.papel)), forro);
    const cs = [-1, 1].map(s => { const g = tira(s), m = da(new T.Mesh(g, e.cinta)); m.frustumCulled = false; cinta(g, s, 0); G.add(m); return { g, s }; });
    const nudo = da(new T.Mesh(gNudo, e.cinta)); nudo.position.set(0, H + .1, .03); G.add(nudo);
    const pie = new T.Mesh(new T.PlaneGeometry(2.9, 2.9), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: .55 })); pie.rotation.x = -Math.PI / 2; pie.position.y = .004; G.add(pie);
    const toque = new T.Mesh(new T.BoxGeometry(2, H, 2), new T.MeshBasicMaterial({ visible: false })); toque.position.y = H / 2; toque.userData.i = i; G.add(toque);
    S.add(G); cajas.push({ G, tapa, cs, nudo, mf, toque, u: 0, giro: entre(-.16, .16) }); await respira();
  }

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, SEP = 3.25, IZQ = 1;
  const cerca = i => i + Math.round((pos - i) / N) * N;
  function coloca() {
    cajas.forEach((c, i) => {
      const d = cerca(i) - pos, a = Math.abs(d); c.G.visible = a < 2.7; if (!c.G.visible) return;
      const o = 1 - lim((a - .04) / .62, 0, 1), u = suave(0, .6, o), l = suave(.42, 1, o), k = suave(0, 1, 1 - lim(a, 0, 1));
      c.G.position.set(d * SEP * (d < 0 ? IZQ : 1), 0, -.62 * (1 - k)); c.G.rotation.y = c.giro * (1 - k) - Math.sign(d) * .1 * (1 - k); c.G.scale.setScalar(.84 + .16 * k);
      c.tapa.rotation.x = -l * 1.83; c.mf.color.setScalar(.3 + .7 * suave(0, .7, l));
      const n = 1 - suave(.12, .42, u); c.nudo.visible = n > .02; c.nudo.scale.setScalar(Math.max(.02, n)); c.nudo.position.y = H + .1 + (1 - n) * .12;
      if (u !== c.u) { c.cs.forEach(x => cinta(x.g, x.s, u)); c.u = u; }
    });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860, e = .86, lejos = movil ? Math.max(8.7, 6.5 / Math.min(1, w / h)) : lim(9.9 * Math.max(1, 1.5 / (w / h)), 9.9, 13);
    SEP = movil ? 2.75 : 3.25; IZQ = movil ? 1 : 1.95; cam.position.set(0, .5 + Math.sin(e) * lejos, Math.cos(e) * lejos); cam.lookAt(0, .5, movil ? -.5 : -.66);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .155, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = 1e9, impar = false, lento = false;
  function pasaCuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.3))); if (Math.abs(meta - pos) < .0006) pos = meta;
    coloca(); if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta) despierta(); else antes = 0;
  }
  // Si el equipo va justo, la mitad de sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.min(r.getPixelRatio(), Math.max(1, Math.min(devicePixelRatio || 1, 1.5)))); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(pasaCuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .5, 230, 560); despierta(); });
  const suelta2 = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(cajas.filter(c => c.G.visible).map(c => c.toque))[0];
      if (t) { if (t.object.userData.i === mod(meta)) { location.href = 'producto/' + JOYAS[actual].s + '.html'; return; } irA(t.object.userData.i); }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta2); escena.addEventListener('pointercancel', suelta2);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .62; // al llegar, la primera caja se desata sola
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .25 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
