// Mesa de fiesta en el jardín. Los productos son las fotos reales de la tienda; solo la mesa, el seto y las ramas están modelados.
import { PRODUCTOS } from './datos.js';
const raiz = document.querySelector('[data-mj]');
const escena = raiz.querySelector('[data-escena]');
const $ = q => raiz.querySelector(q);
const N = PRODUCTOS.length, HUECO = .62, INICIO = 1; // se empieza en el segundo para poder arrastrar a los dos lados
// sitio de cada producto en la mesa, según lo que ocupa
const SITIO = []; PRODUCTOS.reduce((x, p, i) => { SITIO[i] = i ? x + p.media : 0; return SITIO[i] + p.media + HUECO; }, 0);
const cercano = x => SITIO.reduce((m, s, i) => Math.abs(s - x) < Math.abs(SITIO[m] - x) ? i : m, 0);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; la escena no se mueve por su cuenta, pero los cambios al tocarla van suaves
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
// la escena se monta a trozos de 14 ms como mucho y entre uno y otro la página sigue viva (bajar no se para); la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const euro = v => v.toFixed(2).replace(/\.00$/, '').replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
let actual = -1, invitados = 50, irA = d => pintaFicha(Math.max(0, Math.min(N - 1, actual + d))), alCambiar = () => {};

const paquetes = p => Math.ceil(invitados / p.pack);
function pintaFicha(i, fuerza) {
  if (i === actual && !fuerza) return;
  actual = i; const p = PRODUCTOS[i], n = paquetes(p);
  $('[data-mj-nombre]').textContent = p.n;
  $('[data-mj-cuenta]').textContent = `${n} ${n > 1 ? 'paquetes' : 'paquete'} de ${p.pack} unidades, ${euro(n * p.precio)}`;
  $('[data-mj-ver]').href = 'producto/' + p.slug + '.html';
  raiz.querySelectorAll('[data-mj-paso]').forEach(b => { const fin = +b.dataset.mjPaso < 0 ? i === 0 : i === N - 1; b.setAttribute('aria-disabled', fin); b.style.opacity = fin ? .4 : ''; });
}
raiz.querySelectorAll('[data-mj-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mjPaso)));
raiz.querySelectorAll('[data-mj-inv]').forEach(b => b.addEventListener('click', () => {
  invitados = +b.dataset.mjInv; raiz.querySelectorAll('[data-mj-inv]').forEach(x => x.setAttribute('aria-pressed', x === b));
  pintaFicha(actual, true); alCambiar();
}));
$('[data-mj-poner]').addEventListener('click', () => { const p = PRODUCTOS[actual]; if (window.GGanadir) window.GGanadir({ s: p.slug, n: p.n, p: p.precio, img: p.img, c: paquetes(p) }); });
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
pintaFicha(INICIO);

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; $('[data-mj-foto]').hidden = false;
  $('.mj-txt p').textContent = 'Di cuántos seréis y pasa de un producto a otro con los botones. Te decimos los paquetes que hacen falta de cada cosa.';
  irA = d => pintaFicha(Math.max(0, Math.min(N - 1, actual + d)));
}
function hayWebgl() { return !!window.WebGL2RenderingContext; }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; // preguntar por los fallos de cada material para la página entera
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false); // el tamaño, ya: pedirlo al final obligaba a esperar a que la tarjeta acabara todo lo pendiente
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#16260f');
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const X0 = 0, X1 = SITIO[N - 1], MEDIO = X1 / 2, LARGO = X1 + 7;

  await respira();
  // sol de tarde desde arriba a la izquierda; viaja con la cámara para que la sombra sea siempre fina
  S.add(new T.HemisphereLight('#eaf4ff', '#4a5a2a', 1.25));
  const sol = new T.DirectionalLight('#ffe7bd', 3.3); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 5, bottom: -4, near: 1, far: 22 });
  sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);

  await respira();
  // tablero de madera clara
  const TZ = 4.5, madera = lienzo(2048, 1024, (g, w, h) => {
    const n = 5, a = h / n;
    for (let i = 0; i < n; i++) {
      const lum = 47 + azar() * 9, t = 29 + azar() * 5;
      g.fillStyle = `hsl(${t},39%,${lum}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 150; k++) {
        const y = i * a + azar() * a, d = (azar() - .5) * 16; g.strokeStyle = `rgba(${azar() > .45 ? '84,48,18' : '255,226,180'},${.03 + azar() * .11})`; g.lineWidth = .6 + azar() * 2.4;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + d, w * .7, y - d, w, y); g.stroke();
      }
      for (let k = 0; k < 2; k++) { const x = azar() * w, y = i * a + a * (.25 + azar() * .5); for (let q = 7; q > 0; q--) { g.strokeStyle = `rgba(74,38,12,${.09 + (7 - q) * .035})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, q * 7, q * 3, 0, 0, 7); g.stroke(); } }
      g.fillStyle = 'rgba(40,20,6,.8)'; g.fillRect(0, i * a, w, 5); g.fillStyle = 'rgba(255,232,196,.28)'; g.fillRect(0, i * a + 5, w, 3);
    }
  });
  const mMad = new T.MeshStandardMaterial({ map: tex(madera, LARGO / 9, 1), roughness: .72 });
  const tabla = new T.Mesh(new T.PlaneGeometry(LARGO, TZ), mMad); tabla.rotation.x = -Math.PI / 2; tabla.position.set(MEDIO, 0, -.15); tabla.receiveShadow = true; S.add(tabla);
  const mCanto = new T.MeshStandardMaterial({ map: tex(madera, LARGO / 9, .14), color: '#d9cbb6', roughness: .8 });
  const canto = new T.Mesh(new T.BoxGeometry(LARGO, .62, .12), mCanto); canto.position.set(MEDIO, -.312, TZ / 2 - .211); S.add(canto);

  await respira();
  // camino de lino con su trama, sus arrugas y su flequillo
  const lino = lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = '#e9ebe2'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(${azar() > .5 ? '96,100,80' : '255,255,255'},${.05 + azar() * .1})`; g.fillRect(x, 0, 1.5, h); }
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${azar() > .5 ? '96,100,80' : '255,255,255'},${.05 + azar() * .1})`; g.fillRect(0, y, w, 1.5); }
    g.fillStyle = '#6f9a3c'; for (const y of [26, 44, h - 48, h - 30]) g.fillRect(0, y, w, y === 44 || y === h - 48 ? 3 : 8);
  });
  const gL = new T.PlaneGeometry(LARGO, 2.7, 420, 26), pL = gL.attributes.position;
  for (let i = 0; i < pL.count; i++) { const x = pL.getX(i), y = pL.getY(i); pL.setZ(i, .012 + .011 * (Math.sin(x * 2.1 + y * 1.4) + Math.sin(x * 4.7 - y * 2.2 + 1) * .6 + Math.sin(x * 1.1 + y * 5) * .4)); }
  gL.computeVertexNormals();
  const camino = new T.Mesh(gL, new T.MeshStandardMaterial({ map: tex(lino, LARGO / 5, 1), roughness: 1 })); camino.rotation.x = -Math.PI / 2; camino.position.set(MEDIO, .012, -.1); camino.receiveShadow = true; S.add(camino);

  await respira();
  // luz entre las hojas: manchas de sombra sobre la mesa
  const sombraHojas = lienzo(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = azar() * w, y = azar() * h, a = azar() * 3.1, l = 26 + azar() * 34;
      for (const ox of [-w, 0, w]) for (let k = 5; k > 0; k--) { g.fillStyle = 'rgba(24,38,10,.075)'; g.beginPath(); g.ellipse(x + ox, y, l * (.6 + k * .12), l * (.16 + k * .07), a, 0, 7); g.fill(); }
    }
  });
  const tHojas = tex(sombraHojas, LARGO / 9, 1);
  const velo = new T.Mesh(new T.PlaneGeometry(LARGO, TZ), new T.MeshBasicMaterial({ map: tHojas, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  velo.rotation.x = -Math.PI / 2; velo.position.set(MEDIO, .001, -.15); velo.renderOrder = 1; S.add(velo);

  await respira();
  // hoja: lámina curvada con nervio
  const hoja = (l, a) => { const g = new T.PlaneGeometry(a, l, 2, 4), p = g.attributes.position; g.translate(0, l / 2, 0);
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / l, u = p.getX(i) / (a / 2); p.setX(i, u * a / 2 * Math.sin(Math.PI * Math.min(.985, v * .93 + .06)) ** .8); p.setZ(i, Math.abs(u) * a * .2 - v * v * l * .16); } g.computeVertexNormals(); return g; };
  const O = new T.Object3D(), C = new T.Color();

  await respira();
  // seto de laurel al fondo, hoja a hoja
  const muro = new T.Mesh(new T.PlaneGeometry(LARGO + 16, 9), new T.MeshBasicMaterial({ color: '#1c2f0f' })); muro.position.set(MEDIO, 1.5, -5.1); S.add(muro);
  const nH = 14500, seto = new T.InstancedMesh(hoja(.42, .19), new T.MeshStandardMaterial({ roughness: .5, side: T.DoubleSide }), nH);
  for (let i = 0; i < nH; i++) {
    const x = MEDIO + (azar() - .5) * (LARGO + 14), y = -2.2 + azar() * 7, hondo = azar(), bulto = Math.sin(x * 1.3 + y * .7) * .22 + Math.sin(x * .6 - y * 1.9) * .2;
    O.position.set(x, y, -4.95 + hondo * .7 + bulto); O.rotation.set(-.5 + (azar() - .5) * 1.7, (azar() - .5) * 1.9, (azar() - .5) * 5); O.scale.setScalar(.7 + azar() * .6); O.updateMatrix(); seto.setMatrixAt(i, O.matrix);
    C.setHSL(.235 + azar() * .075, .42 + azar() * .2, (.05 + hondo * .115 + azar() * .045) * (.7 + .12 * Math.max(0, y))); seto.setColorAt(i, C);
  }
  seto.frustumCulled = false; S.add(seto);

  await respira();
  // ramas de olivo: unas tumbadas en la mesa y otras colgando arriba
  const gO = hoja(.3, .072), mO = new T.MeshStandardMaterial({ roughness: .62, side: T.DoubleSide }), mTallo = new T.MeshStandardMaterial({ color: '#6b5a3c', roughness: 1 });
  const ramas = [], cuelgan = [];
  const rama = (pts, n, grupo) => {
    const c = new T.CatmullRomCurve3(pts), g = new T.Group(); g.add(new T.Mesh(new T.TubeGeometry(c, 24, .014, 5), mTallo));
    const m = new T.InstancedMesh(gO, mO, n), t = new T.Vector3(), z = new T.Vector3(0, 1, 0), q = new T.Quaternion();
    for (let i = 0; i < n; i++) {
      const u = .06 + .94 * i / n, lado = i % 2 ? 1 : -1; c.getPointAt(Math.min(1, u), O.position); c.getTangentAt(Math.min(1, u), t);
      O.quaternion.setFromUnitVectors(z, t); q.setFromEuler(new T.Euler((azar() - .5) * .9, azar() * 1.2, lado * (.55 + azar() * .4))); O.quaternion.multiply(q); O.scale.setScalar(.75 + azar() * .5 - u * .2); O.updateMatrix(); m.setMatrixAt(i, O.matrix);
      C.setHSL(.24 + azar() * .05, .26 + azar() * .14, .27 + azar() * .17); m.setColorAt(i, C);
    }
    m.castShadow = true; g.children[0].castShadow = true; m.frustumCulled = false; g.add(m); S.add(g); grupo.push(g); return g;
  };
  for (let i = -1; i < N; i++) {
    const x = i < 0 ? -PRODUCTOS[0].media - .5 : SITIO[i] + PRODUCTOS[i].media + HUECO / 2, s = i % 2 ? 1 : -1;
    rama([new T.Vector3(x - .55, .07, .75 * s + .3), new T.Vector3(x - .1, .13, .68 * s + .3), new T.Vector3(x + .3, .11, .82 * s + .22), new T.Vector3(x + .62, .06, .7 * s + .35)], 26, ramas);
  }
  for (let i = 0; i < 13; i++) {
    const x = -4 + i * (X1 + 8) / 12, l = .7 + azar() * .6, d = (azar() - .5) * .9, g = rama([new T.Vector3(0, 0, 0), new T.Vector3(d * .3, -l * .4, .05), new T.Vector3(d * .8, -l * .8, .1), new T.Vector3(d * 1.3, -l * 1.25, .06)], 34, cuelgan);
    g.position.set(x, 3.72 + azar() * .2, -1.6 - azar() * .9); g.userData.f = azar() * 6;
  }

  await respira();
  // productos: cada sitio de la mesa se llena más cuantos más invitados hay
  const carga = new T.TextureLoader(), fotos = {};
  await Promise.all([...new Set(PRODUCTOS.flatMap(p => [p.foto, p.extra].filter(Boolean)))].map(async f => { const t = await carga.loadAsync(new URL('./' + f, import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; fotos[f] = t; }));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(26,20,6,.62)'); d.addColorStop(.55, 'rgba(26,20,6,.3)'); d.addColorStop(1, 'rgba(26,20,6,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const gCara = new T.PlaneGeometry(1, 1); gCara.translate(0, .5, 0); const gSuelo = new T.PlaneGeometry(1, 1);
  const mats = {}, mat = (f, tono) => mats[f + tono] ||= new T.MeshBasicMaterial({ map: fotos[f], transparent: true, alphaTest: .04, toneMapped: false, color: new T.Color('#fffdf6').multiplyScalar(tono) });
  const mSom = {}, matSombra = f => mSom[f] ||= new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fotos[f], alphaTest: .5, side: T.DoubleSide });
  const NIVEL = { 25: 0, 50: 1, 100: 2, 200: 3 }, piezas = [];
  const pon = (i, f, w, x, y, z, nivel, orden, giro = 0) => {
    const h = w * fotos[f].image.height / fotos[f].image.width, m = new T.Mesh(gCara, mat(f, z < -.5 ? .86 : z < .1 ? .94 : 1)); m.scale.set(w, h, 1); m.position.set(SITIO[i] + x, y, z); m.rotation.z = giro;
    m.castShadow = true; m.customDepthMaterial = matSombra(f); m.renderOrder = 10 + Math.round((z + 3) * 100) + orden * .01; m.userData = { i, nivel, w, h, y, v: 0 };
    let s = null; if (y < .1) { s = new T.Mesh(gSuelo, new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(m.position.x, .06, z + .02); s.scale.set(w * 1.22, w * .5, 1); s.renderOrder = 2; S.add(s); }
    S.add(m); piezas.push({ m, s });
  };
  PRODUCTOS.forEach((p, i) => {
    const w = p.ancho, y0 = .045 - (p.hunde || 0) * w;
    if (p.modo === 'pila') { const n = p.capas || [5, 9, 15, 22]; for (let k = 0; k < n[3]; k++) pon(i, p.foto, w, 0, y0 + k * p.alza, .2 + k * .012, n.findIndex(q => k < q), k); }
    else if (p.modo === 'bote') {
      const g = [[0, .45, 0], [-.92, -.2, 1], [.92, -.25, 2], [0, -.75, 3]];
      g.forEach(([x, z, nv]) => { const wb = p.anchoExtra; for (const [dx, a, sube] of [[-.2, .13, .3], [.19, -.12, .32], [-.07, .05, .42], [.08, -.05, .38]]) pon(i, p.foto, w, x + dx * .75, sube, z - .14, nv, 0, a); pon(i, p.extra, wb, x, .045, z, nv, 5); });
    } else {
      const a = w * (p.junta || 1.02), z0 = .5, dz = p.fondo || .62;
      (p.estrecho ? [[0, z0, 0], [-a * .55, z0 - dz, 0], [a * .55, z0 - dz, 1], [0, z0 - dz * 2, 2], [-a * .6, z0 - dz * 3, 3], [a * .6, z0 - dz * 3, 3]] : [[0, z0, 0], [-a * .55, z0 - dz, 0], [a * .55, z0 - dz, 0], [-a * 1.08, z0 - .06, 1], [a * 1.08, z0 - .1, 1], [0, z0 - dz * 2, 2], [-a * 1.1, z0 - dz * 2, 2], [a * 1.1, z0 - dz * 2, 2], [-a * .55, z0 - dz * 3, 3], [a * .55, z0 - dz * 3, 3]])
        .forEach(([x, z, nv]) => pon(i, p.foto, w, x, y0, z, nv, 0));
    }
  });
  await respira();
  // tamaño de cada pieza según los invitados, con un pequeño rebote al aparecer
  let creciendo = true;
  function crece(dt, ya) {
    creciendo = false; const n = NIVEL[invitados];
    for (const { m, s } of piezas) {
      const u = m.userData, meta = u.nivel <= n ? 1 : 0, e = u.e ?? (u.e = ya ? meta : 0);
      if (ya) { u.e = meta; u.v = 0; } else if (Math.abs(meta - e) > .002 || Math.abs(u.v) > .01) { const k = Math.min(dt, .04); u.v += ((meta - e) * 190 - u.v * 19) * k; u.e = Math.max(0, e + u.v * k); creciendo = true; } else u.e = meta;
      m.visible = u.e > .01; const q = Math.max(.001, u.e); m.scale.set(u.w * q, u.h * q, 1); if (s) { s.visible = m.visible; s.material.opacity = Math.min(1, u.e); }
    }
  }

  await respira();
  // recorrido: la cámara va por delante de la mesa
  let pos = SITIO[INICIO], meta = pos, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, posSombra = 9e9;
  function coloca() {
    cam.position.x = pos; sol.position.set(pos - 5, 8.2, 5.6); sol.target.position.set(pos, 0, 0);
    for (const { m } of piezas) m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);
    pintaFicha(cercano(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = movil ? 26.5 : 27; cam.position.set(pos, 2.75, movil ? 8.6 : 8.9); cam.rotation.set(movil ? -.235 : -.205, 0, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); posSombra = 9e9; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real);
    if (antes && !arrastra && pos === meta && !creciendo && real < .03 && !sinVida()) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; reloj += dt; mideRitmo(real); const q = quieto(), solo = !sinVida();
    if (q) pos = meta; else { pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 20 : 5.4))); if (Math.abs(meta - pos) < .0006) pos = meta; }
    const antesC = creciendo; if (creciendo) crece(dt, q);
    if (solo && !lento) { cuelgan.forEach(g => { g.rotation.z = Math.sin(reloj * .8 + g.userData.f) * .045; g.rotation.x = Math.sin(reloj * .6 + g.userData.f * 2) * .03; }); tHojas.offset.set(Math.sin(reloj * .5) * .004, Math.sin(reloj * .37) * .006); }
    coloca();
    if (pos !== posSombra || antesC) { r.shadowMap.needsUpdate = true; posSombra = pos; }
    r.render(S, cam);
    if (pos !== meta || creciendo || (solo && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se quedan quietas las ramas y baja algo la resolución, sin llegar a verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  const lugar = i => SITIO[Math.max(0, Math.min(N - 1, i))];
  irA = d => { meta = lugar(cercano(meta) + d); despierta(); };
  alCambiar = () => { creciendo = true; despierta(); };

  // arrastre con ratón y dedo; un toque sobre un producto lo trae al centro o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.m).filter(m => m.visible))[0]; return t ? t.object.userData.i : -1; };
  const porPixel = () => 2 * Math.tan(cam.fov * Math.PI / 360) * 8.6 / escena.clientHeight * 1.15;
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    let v = m0 - (e.clientX - x0) * porPixel(); if (v < X0) v = X0 + (v - X0) * .3; if (v > X1) v = X1 + (v - X1) * .3; meta = v; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = lugar(cercano(m0));
      if (i >= 0) { if (i === cercano(meta)) { location.href = 'producto/' + PRODUCTOS[i].slug + '.html'; return; } meta = lugar(i); }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? -vx * porPixel() * 190 : 0; let k = cercano(meta + imp);
      const de = cercano(m0), dx = e.clientX - x0; if (k === de && Math.abs(dx) > 45) k = de - Math.sign(dx); // un gesto claro siempre pasa al siguiente
      meta = lugar(k);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  crece(0, sinVida()); creciendo = true;
  pos = meta = SITIO[actual]; if (!sinVida()) pos += 4; // al llegar, la cámara entra recorriendo un trozo de mesa
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(() => { creciendo = true; despierta(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
