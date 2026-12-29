// Plataforma giratoria en la nave de All Electrik. El coche son sus fotos reales desde ocho lados; solo la nave y la plataforma están modeladas.
const COCHES = [
  { f: 'p', s: 'tesla-model-y-performance', n: 'Model Y Performance', p: '32.940 €', soh: 91, km: 500 },
  { f: 'gris', s: 'tesla-model-y-gran-autonomia-gris', n: 'Model Y Gran Autonomía gris', p: '29.940 €', soh: 90.6, km: 500 },
  { f: 'raven', s: 'tesla-model-x-raven', n: 'Model X Raven, 6 plazas', p: '32.940 €', soh: 86, km: 500, x: 1 },
  { f: 'x100', s: 'tesla-model-x-100d', n: 'Model X 100D, 6 plazas', p: '29.840 €', soh: 85, km: 410, x: 1 },
  { f: 'tad', s: 'tesla-model-y-tad', n: 'Model Y Gran Autonomía con TAD', p: '30.440 €', soh: 93, km: 465 },
  { f: 'blanca', s: 'tesla-model-y-gran-autonomia-blanco', n: 'Model Y Gran Autonomía blanco', p: '30.440 €', soh: 89, km: 500 }
];
// lados: 0 frente, 1 frente izquierdo, 2 costado, 3 trasera izquierda, 4 trasera, 5 trasera derecha, 6 costado, 7 frente derecho
const N = 8, PASO = Math.PI / 4;
const raiz = document.querySelector('[data-vc]'), q$ = s => raiz.querySelector(s), escena = q$('[data-escena]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; no se mueve sola, pero al tocarla va suave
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
const mod = (i, n) => ((i % n) + n) % n;
const ruta = (c, i) => new URL('./' + c.f + '-' + i + '.webp', import.meta.url).href;
const pct = v => String(v).replace('.', ',') + ' %';
let coche = 0, vista = 1, elige = i => pinta(i), gira = d => { vista = mod(vista + d, N); fotoFija(); };

function pinta(i) {
  coche = i; const c = COCHES[i];
  q$('[data-vc-nombre]').textContent = c.n; q$('[data-vc-precio]').textContent = c.p;
  q$('[data-vc-soh]').textContent = pct(c.soh); q$('[data-vc-km]').textContent = c.km + ' km';
  q$('[data-vc-ver]').href = 'producto/' + c.s + '.html';
  raiz.querySelectorAll('[data-vc-coche]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (!q$('[data-vc-foto]').hidden) fotoFija();
}
function fotoFija() { const m = q$('[data-vc-foto] img'); m.src = ruta(COCHES[coche], vista); m.alt = 'Tesla ' + COCHES[coche].n; }
q$('[data-vc-coches]').innerHTML = COCHES.map((c, i) => `<button type="button" data-vc-coche="${i}" aria-pressed="${!i}" aria-label="${c.n}"><img src="assets/pieza3d/mini-${c.f}.webp" alt="" width="150" height="84" loading="lazy"></button>`).join('');
raiz.querySelectorAll('[data-vc-coche]').forEach(b => b.addEventListener('click', () => { if (+b.dataset.vcCoche !== coche) elige(+b.dataset.vcCoche); }));
raiz.querySelectorAll('[data-vc-paso]').forEach(b => b.addEventListener('click', () => gira(+b.dataset.vcPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? -1 : e.key === 'ArrowLeft' ? 1 : 0; if (d) { e.preventDefault(); gira(d); } });

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-vc-foto]').hidden = false; elige = pinta;
  q$('.vc-txt p').textContent = 'Míralo por los ocho lados con los botones, con las fotos de la nave de Meco.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mezcla = (a, b, t) => a + (b - a) * t;
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.opacity = 0; escena.appendChild(cv);
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60); S.background = new T.Color('#26282b');
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // luces de nave: fluorescentes blancos arriba y rebote verde del césped
  S.add(new T.HemisphereLight('#f4f8ff', '#5d8a34', 1.25));
  const foco = new T.SpotLight('#ffffff', 260, 26, .62, .8, 1.8); foco.position.set(2.6, 8.4, 6.4); foco.target.position.set(.2, 0, -.8); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 3; foco.shadow.camera.far = 20; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 6; S.add(foco, foco.target);
  await respira();

  // césped artificial
  const cesped = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#48701f'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (let i = 0; i < 30000; i++) {
      const x = azar() * w, y = azar() * h, a = entre(0, 6.28), l = entre(4, 12), t = azar();
      g.strokeStyle = t < .3 ? 'rgba(28,52,12,.55)' : t < .8 ? `rgba(${entre(92, 128) | 0},${entre(146, 178) | 0},${entre(38, 60) | 0},.6)` : 'rgba(178,205,96,.5)';
      g.lineWidth = entre(.9, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  });
  await respira();
  const suelo = new T.Mesh(new T.PlaneGeometry(44, 24), new T.MeshStandardMaterial({ map: tex(cesped, 22, 12), bumpMap: tex(cesped, 22, 12, false), bumpScale: 2.2, roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.z = 7.2; suelo.receiveShadow = true; S.add(suelo);
  await respira();
  { // briznas de verdad en lo que queda cerca
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.007, 0, 0, .007, 0, 0, .003, .055, .02], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, .3, 0, 1, .3, 0, 1, .3], 3));
    const n = innerWidth < 860 ? 9000 : 20000, I = new T.InstancedMesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9 }), n), O = new T.Object3D(), k = new T.Color();
    for (let i = 0; i < n; i++) {
      if (i % 3000 === 2999) await respira();
      let x, z; do { x = entre(-5.6, 5.6); z = entre(-2, 4.8); } while (x * x + z * z < 9.6);
      O.position.set(x, 0, z); O.rotation.set(entre(-.5, .5), entre(0, 6.28), entre(-.4, .4)); O.scale.setScalar(entre(.6, 1.25)); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, k.setHSL(entre(.22, .28), entre(.5, .66), entre(.2, .4)));
    }
    I.receiveShadow = true; I.frustumCulled = false; S.add(I);
  }
  await respira();

  // pared gris de la nave con su lona
  const Z = -4.4;
  const pared = new T.Mesh(new T.PlaneGeometry(44, 9), new T.MeshStandardMaterial({ roughness: .95, map: tex(lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = '#5b5e64'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.035)'; const s = entre(1, 9); g.fillRect(azar() * w, azar() * h, s, s * entre(.5, 1.5)); }
  }), 5, 1) })); pared.position.set(0, 4.5, Z); pared.receiveShadow = true; S.add(pared);
  const zocalo = new T.Mesh(new T.BoxGeometry(44, .16, .06), new T.MeshStandardMaterial({ color: '#1b1c1e', roughness: .6 })); zocalo.position.set(0, .08, Z + .03); S.add(zocalo);
  await respira();
  const carga = new T.TextureLoader(), logo = await carga.loadAsync(new URL('./logo.png', import.meta.url).href);
  await respira();
  const AL = 6.6, HL = 3.3, lona = lienzo(2048, 1024, (g, w, h) => {
    g.fillStyle = '#f0f2f1'; g.fillRect(0, 0, w, h);
    const lw = 1560, lh = lw * logo.image.height / logo.image.width; g.drawImage(logo.image, (w - lw) / 2, 110, lw, lh);
    g.fillStyle = '#2b2d2c'; g.font = '600 104px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.fillText('www.allelectrik.es', w / 2, 110 + lh + 190);
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
    for (const y of [22, h - 22]) for (let x = 40; x < w; x += (w - 80) / 10) { g.fillStyle = '#8d9290'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = '#26282a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  });
  await respira();
  const gl = new T.PlaneGeometry(AL, HL, 90, 40), pl = gl.attributes.position;
  for (let i = 0; i < pl.count; i++) { const x = pl.getX(i), y = pl.getY(i), b = 1 - Math.abs(y) / HL * 1.5; pl.setZ(i, (Math.sin(x * 2.3 + y * .8) * .03 + Math.sin(x * 5.2 - y * 1.7) * .012) * (.4 + Math.max(0, b))); }
  gl.computeVertexNormals();
  const tela = new T.Mesh(gl, new T.MeshStandardMaterial({ map: tex(lona), roughness: .72 })); tela.position.set(.1, 3.02, Z + .09); tela.castShadow = tela.receiveShadow = true; S.add(tela);
  await respira();

  // plataforma: goma oscura, canto de aluminio y aro de cien celdas de batería
  const RD = 2.92, HD = .2, plato = new T.Group(); S.add(plato);
  const goma = lienzo(1536, 1536, (g, w) => {
    const c = w / 2; g.fillStyle = '#7b8083'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 16000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; g.fillRect(azar() * w, azar() * w, 2, 2); }
    for (let k = 1; k < 26; k++) { g.strokeStyle = k % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.09)'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, k * c / 26, 0, 7); g.stroke(); }
    for (let k = 0; k < 8; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 4); g.fillStyle = 'rgba(235,240,235,.75)'; g.fillRect(-4, c * .84, 8, c * .13); g.restore(); }
  });
  await respira();
  const tapa = new T.Mesh(new T.CircleGeometry(RD, 128), new T.MeshStandardMaterial({ map: tex(goma), roughness: .7, metalness: .1 })); tapa.rotation.x = -Math.PI / 2; tapa.position.y = HD; tapa.receiveShadow = true; plato.add(tapa);
  const metal = new T.MeshStandardMaterial({ color: '#c9ced0', roughness: .35, metalness: .55 });
  const RF = RD + .44, falda = new T.Mesh(new T.CylinderGeometry(RD, RF, HD - .03, 128, 1, true), new T.MeshStandardMaterial({ color: '#17191a', roughness: .55, metalness: .3 })); falda.position.y = (HD - .03) / 2 + .03; falda.castShadow = falda.receiveShadow = true; plato.add(falda);
  for (const [rr, y, g] of [[RD, HD, .022], [RF, .03, .026]]) { const a = new T.Mesh(new T.TorusGeometry(rr, g, 10, 160), metal); a.rotation.x = Math.PI / 2; a.position.y = y; a.castShadow = true; plato.add(a); }
  const inc = Math.atan2(HD - .03, RF - RD), largoC = Math.hypot(HD - .03, RF - RD) * .74;
  const celdas = new T.InstancedMesh(new T.BoxGeometry(.148, .03, largoC), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .34 }), 100), OC = new T.Object3D(), RM = (RD + RF) / 2;
  celdas.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * step(.4, diffuseColor.g) * .32;'); };
  for (let i = 0; i < 100; i++) { const a = (i + .5) / 100 * Math.PI * 2; OC.position.set(Math.sin(a) * RM, HD / 2 + .025, Math.cos(a) * RM); OC.rotation.set(inc, a, 0, 'YXZ'); OC.updateMatrix(); celdas.setMatrixAt(i, OC.matrix); celdas.setColorAt(i, new T.Color('#2c302f')); }
  celdas.frustumCulled = false; plato.add(celdas);
  const cVerde = new T.Color('#0fae14'), cNada = new T.Color('#3a3f3d'), cel = new T.Color(); let carg = 0;
  // las apagadas quedan delante a la derecha cuando el coche mira de frente izquierdo
  function pintaCeldas() { for (let i = 0; i < 100; i++) celdas.setColorAt(mod(i + 27, 100), cel.copy(cNada).lerp(cVerde, lim(carg - i, 0, 1))); celdas.instanceColor.needsUpdate = true; }
  await respira();
  const sombra = new T.Mesh(new T.PlaneGeometry(3.3, 6.2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tex(lienzo(280, 504, (g, w, h) => { g.filter = 'blur(20px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(56, 60, w - 112, h - 120, 36); g.fill(); g.fill(); g.filter = 'none'; })) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = HD + .006; sombra.renderOrder = 1; plato.add(sombra);

  // el coche: la foto de cada lado, a su tamaño y apoyada donde pisa la rueda más cercana
  const MED = { y: [[2.55, 1.92], [4.4, 1.66], [4.95, .92], [4.5, 1.66], [2.5, 1.98], [4.45, 1.66], [4.95, .92], [4.4, 1.66]], x: [[2.68, 2], [4.55, 1.74], [5.2, .96], [4.66, 1.74], [2.62, 2.04], [4.66, 1.74], [5.2, .96], [4.55, 1.74]] };
  const juegos = [];
  function trae(i) {
    return juegos[i] = juegos[i] || Promise.all([...Array(N)].map((_, k) => carga.loadAsync(ruta(COCHES[i], k)))).then(async ts => {
      for (const t of ts) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; r.initTexture(t); await respira(); } juegos[i].ts = ts; return ts;
    });
  }
  const gp = new T.PlaneGeometry(1, 1); gp.translate(0, .5, 0);
  const capa = o => { const m = new T.Mesh(gp, new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false })); m.renderOrder = o; S.add(m); return m; };
  const A = capa(3), B = capa(4), D = 9.2;
  await trae(0);

  let fase = 1, meta = 1, viejo = 0, nuevo = 0, corte = Infinity, metaCarga = COCHES[0].soh, arrastra = false, visible = false, pide = 0, antes = 0;
  const que = k => k >= corte ? nuevo : viejo;
  const forma = k => { const c = que(k), i = mod(k, N), t = juegos[c].ts[i], [w, z] = MED[COCHES[c].x ? 'x' : 'y'][i]; return { t, w, h: w * t.image.height / t.image.width, z }; };
  function coloca() {
    const k0 = Math.floor(fase), t = fase - k0, a = forma(k0), b = forma(k0 + 1), k = suave(.3, .7, t), e = suave(0, 1, t);
    const w = mezcla(a.w, b.w, e), h = mezcla(a.h, b.h, e), z = mezcla(a.z, b.z, e), esc = (D - z) / D;
    for (const [m, q, o] of [[A, a, k < .5 ? 1 : 2 - 2 * k], [B, b, k < .5 ? 2 * k : 1]]) {
      m.visible = o > .004; if (m.material.map !== q.t) { if (!m.material.map) m.material.needsUpdate = true; m.material.map = q.t; }
      m.material.opacity = o; m.scale.set(w * esc * 1.06, h * esc * 1.06, 1); m.position.set(0, HD - .012, z);
    }
    plato.rotation.y = -fase * PASO;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? lim(2 * Math.atan(3.75 / 10.6 / cam.aspect) * 57.3, 30, 52) : lim(2 * Math.atan(5.6 / 10.4 / cam.aspect) * 57.3, 29, 44);
    cam.position.set(0, movil ? 3 : 2.9, 10); cam.lookAt(0, movil ? 1.15 : 1.35, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .16, 0, w, h);
    cam.updateProjectionMatrix(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const dt = Math.min(.1, antes ? (ms - antes) / 1000 : .016); if (antes) mideRitmo((ms - antes) / 1000); antes = ms;
    if (quieto()) { fase = meta; carg = metaCarga; }
    else { fase += (meta - fase) * (1 - Math.exp(-dt * (arrastra ? 20 : 5))); if (Math.abs(meta - fase) < .0006) fase = meta; carg += (metaCarga - carg) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(metaCarga - carg) < .03) carg = metaCarga; }
    if (corte < Infinity && fase >= corte - .001) { viejo = nuevo; corte = Infinity; }
    pintaCeldas(); coloca(); r.render(S, cam);
    if (fase !== meta || carg !== metaCarga || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo se baja algo la nitidez, nunca por debajo de 1,5; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0, lento = false;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }

  gira = d => { meta = Math.round(meta) + d; if (corte < Infinity) meta = Math.max(meta, corte); vista = mod(meta, N); despierta(); };
  elige = i => { pinta(i); trae(i).then(() => {
    if (coche !== i) return;
    if (corte < Infinity) viejo = fase > corte - .5 ? nuevo : viejo;
    nuevo = i; corte = Math.floor(fase + .5) + 1; meta = corte; vista = mod(meta, N); metaCarga = COCHES[i].soh; carg = Math.min(carg, 8); despierta(); // da un octavo de vuelta y aparece el otro
  }).catch(e => console.warn(e)); };

  let x0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  escena.addEventListener('pointerdown', e => { if (e.button || corte < Infinity) return; arrastra = true; x0 = ux = e.clientX; ut = performance.now(); vx = 0; meta = m0 = fase; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) * 4.4 / lim(escena.clientWidth, 380, 1000); despierta();
  });
  const suelta = () => { if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const imp = performance.now() - ut < 90 && !quieto() ? lim(-vx * .8, -1.6, 1.6) : 0; let d = Math.round(meta + imp - m0); const dx = ux - x0; if (!d && Math.abs(dx) > 36) d = dx > 0 ? -1 : 1; meta = Math.round(m0) + d; vista = mod(meta, N); despierta(); };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });

  let primera = !sinVida(); if (primera) fase = meta = -1; else carg = metaCarga;
  medida(); pintaCeldas(); coloca(); B.material.map = B.material.map || A.material.map;
  await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1;
  new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; if (visible && primera) { primera = false; if (meta === -1) meta = 1; } despierta(); }, { threshold: .15 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  // los demás coches se traen después, uno a uno
  (async () => { for (let i = 1; i < COCHES.length; i++) { await new Promise(f => setTimeout(f, 900)); await trae(i).catch(() => {}); } })();
}
