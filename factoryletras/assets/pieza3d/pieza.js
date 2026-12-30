// Cinta del taller: los bloques de corcho blanco pasan por el hilo caliente y sale la figura.
// Las figuras son las fotos reales de la tienda; solo el taller y los bloques están modelados.
const FIGURAS = [{"f": "unih", "s": "unicornio-horizontal-nombre", "n": "Unicornio horizontal con nombre", "p": "Desde 30 €", "a": 1.55, "g": 0.12}, {"f": "40", "s": "pack-cumpleanos", "n": "Pack Cumpleaños", "p": "Desde 60 €", "a": 2.0, "g": 0.1}, {"f": "univ", "s": "unicornio-vertical-nombre", "n": "Unicornio vertical con nombre", "p": "Desde 35 €", "a": 2.15, "g": 0.12}, {"f": "caballito", "s": "mi-bautizo-caballito", "n": "Mi bautizo caballito", "p": "Desde 40 €", "a": 1.8, "g": 0.12}, {"f": "m", "s": "letra-gigante-individual", "n": "Letra gigante individual", "p": "Desde 28 €", "a": 2.05, "g": 0.12}];
const N = FIGURAS.length, FONDO = .62, HUECO = .55; // fondo del bloque y separación en la cinta
const raiz = document.querySelector('[data-ct]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve solo, pero al tocar va suave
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
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
let actual = 0, mueve = d => pinta(actual + d);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const b = FIGURAS[i];
  q$('[data-ct-nombre]').textContent = b.n; q$('[data-ct-precio]').textContent = b.p; q$('[data-ct-ver]').href = 'producto/' + b.s + '.html';
  if (!q$('[data-ct-foto]').hidden) { const im = q$('[data-ct-img]'); im.src = 'assets/pieza3d/c-' + b.f + '.webp'; im.alt = b.n; }
}
raiz.querySelectorAll('[data-ct-paso]').forEach(b => b.addEventListener('click', () => mueve(+b.dataset.ctPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); mueve(d); } });

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q$('[data-ct-foto]').hidden = false; mueve = d => pinta(actual + d);
  q$('.ct-txt p').textContent = 'Pasa de una figura a otra con los botones y mira su nombre y su precio.'; q$('[data-ct-paso="1"]').textContent = 'Siguiente';
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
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
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 60);
  S.background = new T.Color('#171a16'); S.fog = new T.Fog('#171a16', 12, 24);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const caja = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; S.add(o); return o; };

  // reflejos del metal: un cuarto oscuro con tres pantallas de luz
  {
    const E = new T.Scene(); E.background = new T.Color('#1b1e19');
    for (const [c, i, w, h, x, y, z] of [['#ffffff', 7, 9, 3, 0, 7, 3], ['#dfe8ff', 3, 3, 6, -8, 2, 3], ['#ffd9a8', 2.4, 3, 6, 8, 2, 4]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); }
    const g = new T.PMREMGenerator(r); S.environment = g.fromScene(E, .04).texture; S.environmentIntensity = .5; g.dispose();
  }
  await respira();

  // luces: foco alto a la izquierda, relleno frío y el resplandor del hilo
  S.add(new T.HemisphereLight('#e6edf5', '#2a2c22', .75));
  const foco = new T.SpotLight('#fff1dc', 210, 26, .62, .75, 1.75); foco.position.set(-4.6, 7.2, 6.8); foco.target.position.set(.2, .6, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 4; foco.shadow.camera.far = 20; foco.shadow.bias = -.0004; foco.shadow.normalBias = .02; foco.shadow.radius = 5; S.add(foco, foco.target);
  const brasa = new T.PointLight('#ff8a2a', 2.2, 2.6, 1.8); S.add(brasa);

  // pared del taller: ladrillo pintado, con el tejado de sierra de su logotipo en verde
  const pared = lienzo(2048, 1024, (g, w, h) => {
    g.fillStyle = '#2b2f28'; g.fillRect(0, 0, w, h);
    const x0 = w * .06, paso = w * .22, base = h * .93, al = h * .34;
    g.fillStyle = '#a6c81f'; g.beginPath(); g.moveTo(x0, base);
    for (let i = 0; i < 4; i++) { g.lineTo(x0 + i * paso, base - al * 1.42); g.lineTo(x0 + (i + 1) * paso, base - al); }
    g.lineTo(x0 + 4 * paso, base); g.closePath(); g.fill();
    const a = 32; for (let y = 0; y < h / a; y++) for (let x = -1; x < w / 80 + 1; x++) { const px = x * 80 + (y % 2) * 40, v = azar(); g.fillStyle = v > .5 ? `rgba(255,255,255,${(v - .5) * .09})` : `rgba(0,0,0,${(.5 - v) * .2})`; g.fillRect(px, y * a, 78, a - 2); g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(px, y * a + a - 3, 80, 3); g.fillRect(px + 77, y * a, 3, a); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(px, y * a, 77, 2); }
  });
  const muro = new T.Mesh(new T.PlaneGeometry(19, 9.5), new T.MeshStandardMaterial({ map: tex(pared), roughness: .95, envMapIntensity: .2 })); muro.position.set(.4, 2.1, -3.7); muro.receiveShadow = true; S.add(muro);
  await respira();

  // corcho blanco: perlas apretadas
  const perlas = (base, sombra) => lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const p = 21;
    for (let y = 0; y <= h / p; y++) for (let x = 0; x <= w / p; x++) {
      const cx = (x + (y % 2) * .5) * p + entre(-4, 4), cy = y * p + entre(-4, 4), e = p * entre(.5, .64);
      for (const ox of [0, w]) for (const oy of [0, h]) { if ((ox && cx > p) || (oy && cy > p)) continue; const d = g.createRadialGradient(cx + ox - e * .25, cy + oy - e * .3, 1, cx + ox, cy + oy, e); d.addColorStop(0, 'rgba(255,255,255,.95)'); d.addColorStop(.72, 'rgba(250,250,248,.6)'); d.addColorStop(1, sombra); g.fillStyle = d; g.beginPath(); g.arc(cx + ox, cy + oy, e, 0, 7); g.fill(); }
    }
  });
  const tPerla = tex(perlas('#e4e5e1', 'rgba(196,198,192,.5)')), tBulto = tex(perlas('#707070', 'rgba(60,60,60,.7)'), 1, 1, false);
  await respira();
  const corta = new T.Plane(new T.Vector3(1, 0, 0), 0), sale = new T.Plane(new T.Vector3(-1, 0, 0), 0); // a la derecha del hilo, bloque; a la izquierda, figura
  const mBloque = new T.MeshStandardMaterial({ map: tPerla, bumpMap: tBulto, bumpScale: 1.2, roughness: .92, envMapIntensity: .5, clippingPlanes: [corta], clipShadows: true });
  const mCorte = new T.MeshStandardMaterial({ map: tPerla, bumpMap: tBulto, bumpScale: 2, roughness: .95, envMapIntensity: .4 });
  const uvCaja = (g, w, h, d) => { const u = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const X = Math.abs(n.getX(i)) > .5 ? p.getZ(i) : p.getX(i), Y = Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getY(i); u.setXY(i, X / 1.5, Y / 1.5); } return g; };

  const carga = new T.TextureLoader(), fotos = await Promise.all(FIGURAS.map(b => carga.loadAsync(new URL('./c-' + b.f + '.webp', import.meta.url).href)));
  let largo = 0; const piezas = [];
  for (let i = 0; i < N; i++) {
    await respira();
    const t = fotos[i], im = t.image, h = FIGURAS[i].a, w = h * im.width / im.height, M = .16, W = w + M * 2, H = h + M;
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const G = new T.Group(); S.add(G);
    // la figura: su foto, con el grueso del corcho por detrás a base de capas de su misma silueta
    const foto = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, clippingPlanes: [sale] }));
    foto.position.set(0, h / 2, FONDO / 2); foto.renderOrder = 6; foto.userData.i = i; G.add(foto);
    const K = 16, gro = FIGURAS[i].g ?? .2, P = [], U = [], C = [], I = [];
    for (let k = 1; k <= K; k++) { const z = FONDO / 2 - gro * k / K - .002, l = .66 - .2 * k / K, b = P.length / 3; for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push((x - .5) * w, y * h, z); U.push(x, y); C.push(l, l, l * .985); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const gc = new T.BufferGeometry(); gc.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gc.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); gc.setAttribute('color', new T.Float32BufferAttribute(C, 3)); gc.setIndex(I);
    const sil = lienzo(im.width, im.height, (g, a, b) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, a, b); }), tSil = tex(sil); tSil.wrapS = tSil.wrapT = T.ClampToEdgeWrapping;
    const canto = new T.Mesh(gc, new T.MeshBasicMaterial({ map: tSil, vertexColors: true, alphaTest: .5, toneMapped: false, fog: false, side: T.DoubleSide, clippingPlanes: [sale], clipShadows: true })); canto.castShadow = true;
    canto.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tSil, alphaTest: .5, side: T.DoubleSide, clippingPlanes: [sale], clipShadows: true }); G.add(canto);
    // el bloque, con la plantilla dibujada a lápiz
    const bl = new T.Mesh(uvCaja(new T.BoxGeometry(W, H, FONDO), W, H, FONDO), mBloque); bl.position.y = H / 2 + .003; bl.castShadow = bl.receiveShadow = true; G.add(bl);
    const e = 1.5, cont = lienzo(im.width + 40, im.height + 40, (g, a, b) => {
      const tinta = lienzo(a, b, q => { q.drawImage(sil, 20, 20); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#44503a'; q.fillRect(0, 0, a, b); });
      const R = Math.max(2.4, im.height / h * .0085); for (let k = 0; k < 16; k++) g.drawImage(tinta, Math.cos(k * Math.PI / 8) * R, Math.sin(k * Math.PI / 8) * R);
      g.globalCompositeOperation = 'destination-out'; g.drawImage(sil, 20, 20);
    });
    const tc = tex(cont); tc.wrapS = tc.wrapT = T.ClampToEdgeWrapping; const fw = w * (im.width + 40) / im.width, fh = h * (im.height + 40) / im.height;
    const lapiz = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({ map: tc, transparent: true, opacity: .8, depthWrite: false, clippingPlanes: [corta], polygonOffset: true, polygonOffsetFactor: -2 })); lapiz.position.set(0, h / 2, FONDO / 2 + .003); lapiz.renderOrder = 3; G.add(lapiz);
    // cara recién cortada
    const cara = new T.Mesh(new T.PlaneGeometry(FONDO, H), mCorte); cara.rotation.y = -Math.PI / 2; cara.position.y = H / 2 + .003; { const u = cara.geometry.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * FONDO / 1.5, u.getY(k) * H / 1.5); } cara.receiveShadow = true; S.add(cara);
    // altura del corte en cada columna: por ahí va el hilo
    const dat = sil.getContext('2d').getImageData(0, 0, im.width, im.height).data, alt = new Float32Array(120);
    for (let k = 0; k < 120; k++) { const x = Math.min(im.width - 1, Math.round(k / 119 * (im.width - 1))); let y = 0; while (y < im.height && dat[(y * im.width + x) * 4 + 3] < 128) y++; alt[k] = y >= im.height ? .02 : (1 - y / im.height) * h; }
    piezas.push({ G, bl, lapiz, foto, canto, cara, w, W, H, alt, c: largo + W / 2 }); largo += W + HUECO;
  }
  // reposo de cada figura: ya fuera del hilo y con el bloque siguiente empezado
  const reposo = i => { const v = Math.floor(i / N), p = piezas[mod(i + 1)]; return (p.c - p.W / 2 + p.W * .2) + (mod(i + 1) === 0 ? largo : 0) + v * largo; };
  await respira();

  // la cinta y su bancada
  const metal = new T.MeshStandardMaterial({ color: '#c4c8c4', roughness: .34, metalness: .9 }), negro = new T.MeshStandardMaterial({ color: '#1d201c', roughness: .55, metalness: .4 }), verde = new T.MeshStandardMaterial({ color: '#9cbd1c', roughness: .5, metalness: .05 });
  const goma = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#3a3e38'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.14)'; g.fillRect(azar() * w, azar() * h, 2, 2); } for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(x + 5, 0, 3, h); } }), 16, 1);
  const cinta = new T.Mesh(new T.PlaneGeometry(24, 1.7), new T.MeshStandardMaterial({ map: goma, roughness: .82, envMapIntensity: .4 })); cinta.rotation.x = -Math.PI / 2; cinta.receiveShadow = true; S.add(cinta);
  caja(24, .13, .09, metal, 0, -.045, .9); caja(24, .13, .09, metal, 0, -.045, -.9); caja(24, .3, 1.72, negro, 0, -.27, 0); caja(24, .075, .02, verde, 0, -.2, .872);
  const gt = new T.CylinderGeometry(.022, .022, .02, 6), tor = new T.InstancedMesh(gt, metal, 48), O = new T.Object3D(); O.rotation.x = Math.PI / 2; for (let i = 0; i < 48; i++) { O.position.set(-11.75 + i * .5, -.34, .868); O.updateMatrix(); tor.setMatrixAt(i, O.matrix); } S.add(tor);
  for (const x of [-8.2, -4.1, 0, 4.1, 8.2]) caja(.2, 2.2, 1.3, negro, x, -1.5, 0);
  const suelo = new T.Mesh(new T.PlaneGeometry(40, 14), new T.MeshStandardMaterial({ color: '#30332c', roughness: .9, envMapIntensity: .3 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -2.55, 2); suelo.receiveShadow = true; S.add(suelo);

  // el arco de corte: dos guías con su carro y el hilo entre los dos
  const ALTO = 2.75, ZG = 1.03;
  for (const z of [-ZG, ZG]) { caja(z > 0 ? .055 : .13, ALTO + .4, .055, metal, 0, ALTO / 2 - .1, z); caja(.3, .16, .2, negro, 0, -.2, z); }
  caja(.15, .13, ZG * 2 + .2, negro, 0, ALTO + .14, 0); caja(.152, .03, ZG * 2 + .202, verde, 0, ALTO + .14, 0);
  const carros = [-ZG, ZG].map(z => { const g = new T.Group(), a = new T.Mesh(new T.BoxGeometry(.17, .15, .13), negro), b = new T.Mesh(new T.CylinderGeometry(.03, .03, .16, 16), new T.MeshStandardMaterial({ color: '#d58a4a', roughness: .3, metalness: .9 })); b.rotation.x = Math.PI / 2; a.castShadow = true; g.add(a, b); g.position.z = z; S.add(g); return g; });
  const hilo = new T.Mesh(new T.CylinderGeometry(.0085, .0085, ZG * 2, 8), new T.MeshBasicMaterial({ color: new T.Color('#ffb060').multiplyScalar(1.6), toneMapped: false, fog: false })); hilo.rotation.x = Math.PI / 2; S.add(hilo);
  const tH = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 1, 64, 64, 64); d.addColorStop(0, 'rgba(255,190,110,.95)'); d.addColorStop(.22, 'rgba(255,130,40,.42)'); d.addColorStop(1, 'rgba(255,100,10,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const halo = new T.Sprite(new T.SpriteMaterial({ map: tH, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, fog: false })); halo.scale.setScalar(.5); halo.renderOrder = 9; S.add(halo);

  // perlas sueltas que caen al cortar
  const NP = 70, perla = new T.InstancedMesh(new T.IcosahedronGeometry(.017, 1), new T.MeshStandardMaterial({ color: '#fafaf6', roughness: .8 }), NP), vuelo = Array.from({ length: NP }, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, v: 0 })); perla.frustumCulled = false; S.add(perla);
  let sig = 0, vivas = 0, debe = 0;
  function suelta1(y, dir) { const p = vuelo[sig = (sig + 1) % NP]; p.x = -.02; p.y = y; p.z = entre(-.1, FONDO / 2 + .08); p.vx = -dir * entre(.1, .6) - .15; p.vy = entre(.1, .8); p.vz = entre(.05, .7); p.v = 1.5; }
  function perlasMueve(dt, corre) {
    vivas = 0; vuelo.forEach((p, i) => {
      if (p.v > 0) { p.v -= dt; vivas++; if (p.y > .02 || p.vy > 0) { p.vy -= 5.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .02 && Math.abs(p.z) < .84) { p.y = .02; p.vy *= -.25; p.vx *= .4; p.vz *= .3; if (Math.abs(p.vy) < .2) p.vy = 0; } } else p.x -= corre; }
      O.position.set(p.x, p.v > 0 ? p.y : -9, p.z); O.rotation.set(0, 0, 0); O.scale.setScalar(lim(p.v * 4, .001, 1)); O.updateMatrix(); perla.setMatrixAt(i, O.matrix);
    }); perla.instanceMatrix.needsUpdate = true;
  }

  // pos: recorrido de la cinta. La figura k está en x = c - pos; el hilo, en x = 0
  let k0 = 0, pos = reposo(0), meta = pos, vel = 0, yH = 1.2, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, corte = null;
  const cercaDe = p => { let m = 0, d = 1e9; for (let i = Math.floor(p / largo) * N - 2, f = i + N + 4; i < f; i++) { const e = Math.abs(reposo(i) - p); if (e < d) { d = e; m = i; } } return m; };
  function coloca() {
    corte = null;
    piezas.forEach(p => {
      let x = p.c - pos; x -= Math.round((x - .8) / largo) * largo; p.G.position.x = x; const a = x - p.W / 2, b = x + p.W / 2;
      p.G.visible = b > -9 && a < 9; p.bl.visible = p.lapiz.visible = b > 0; p.foto.visible = p.canto.visible = a < 0; p.cara.visible = a < 0 && b > 0;
      if (a < 0 && b > 0) corte = p;
    });
    cinta.material.map.offset.x = (pos / 1.5) % 1; pinta(cercaDe(pos));
  }
  function alturaHilo() { if (!corte) return 1.15; const u = (-corte.G.position.x) / corte.w + .5; if (u <= 0 || u >= 1) return corte.H * .5; const f = u * 119, i = Math.floor(f); return corte.alt[i] + (corte.alt[Math.min(119, i + 1)] - corte.alt[i]) * (f - i); }
  function ponHilo() { hilo.position.y = halo.position.y = yH; halo.position.z = FONDO / 2 + .02; carros.forEach(c => c.position.y = yH); brasa.position.set(-.12, yH, FONDO / 2 + .2); brasa.intensity = corte ? 2.2 : 1; }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = 27; const cx = movil ? -1.62 : -.5; cam.position.set(cx - (movil ? .3 : 1), 2.5, movil ? lim(4.5 / cam.aspect / .48, 9.6, 13) : 10.8); cam.lookAt(cx, movil ? 1.12 : 1.05, 0); cam.updateProjectionMatrix(); coloca(); ponHilo(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = 1e9, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = pos; antes = ms; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 3.1))); if (Math.abs(meta - pos) < .0008) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; coloca();
    const obj = alturaHilo(); yH += (obj - yH) * (q ? 1 : 1 - Math.exp(-dt * 16)); if (Math.abs(obj - yH) < .001) yH = obj; ponHilo();
    if (corte && !q && !lento) { debe += Math.min(3, Math.abs(pos - previo) * 34); while (debe > 1) { debe--; suelta1(yH, Math.sign(v)); } } else debe = 0;
    if (q) vuelo.forEach(p => p.v = 0); perlasMueve(dt, pos - previo);
    if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || yH !== obj || vivas) despierta(); else antes = 0;
  }
  // Si el equipo va justo se quitan las perlas y parte de las sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  mueve = d => { meta = reposo(cercaDe(meta) + d); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const porPx = () => 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / escena.clientHeight * (innerWidth <= 860 ? 1.35 : 1.1); // la cinta sigue al dedo
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) * porPx(); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0, de = cercaDe(m0);
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = reposo(de);
      const t = rayo.intersectObjects(piezas.filter(k => k.G.visible).flatMap(k => [k.foto, k.bl]).filter(o => o.visible))[0];
      if (t && t.object.userData.i === actual) { location.href = 'producto/' + FIGURAS[actual].s + '.html'; return; }
      if (t && t.point.x > 0) meta = reposo(de + 1);
    } else { // un gesto claro pasa a la figura siguiente aunque sea corto
      const imp = performance.now() - ut < 90 ? lim(-vx * .9, -1.6, 1.6) : 0; let f = cercaDe(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === de) f -= Math.sign(dx); meta = reposo(f);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  coloca(); yH = alturaHilo(); perlasMueve(0, 0); if (!sinVida()) pos -= piezas[0].W * .75 + HUECO; // al llegar, el hilo acaba de cortar la primera
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
