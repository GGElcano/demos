// Los cuadros son las fotos reales de las obras, colgadas a su tamaño real; solo el salón está modelado. Medidas en metros.
// [ficha, título, dato, precio, lado mayor en metros, ancho y alto para la cota]
const OBRAS = [
  {"s": "the-dawn-of-the-pink-flamingos", "n": "The Dawn of the Pink Flamingos", "d": "Acrílico sobre lienzo, 150 x 150 cm", "p": "1.195 €", "l": 1.5, "c": [150, 150]},
  {"s": "crazy-vase-of-yellow-flowers", "n": "Crazy Vase of Yellow Flowers", "d": "Óleo sobre lienzo, 30 x 40 cm", "p": "425 €", "l": 0.4, "c": [30, 40]},
  {"s": "aniva-marine-lighthouse-019", "n": "Aniva Marine Lighthouse", "d": "Acrílico sobre lienzo, para bastidor de 100 x 110 cm", "p": "1.800 €", "l": 1.1, "c": [100, 110]},
  {"s": "colors", "n": "Colors", "d": "Técnica mixta sobre lienzo, 120 x 80 cm", "p": "800 €", "l": 1.2, "c": [120, 80]},
  {"s": "i-walked-here-before-you", "n": "I Walked Here Before You", "d": "Acrílico sobre lienzo, 110 x 110 cm", "p": "2.300 €", "l": 1.1, "c": [110, 110]},
  {"s": "to-the-conquest-of-distant-paradise-041", "n": "To the Conquest of Distant Paradise", "d": "Acrílico sobre lienzo, 120 x 120 cm", "p": "1.200 €", "l": 1.2, "c": [120, 120]},
  {"s": "friends-013", "n": "Friends", "d": "Acrílico sobre lienzo, 100 x 100 cm", "p": "2.200 €", "l": 1.0, "c": [100, 100]},
  {"s": "mediterranean-sunset-124", "n": "Mediterranean Sunset", "d": "Acrílico sobre lienzo, 110 x 110 cm", "p": "1.200 €", "l": 1.1, "c": [110, 110]},
  {"s": "neokromatic-hunt", "n": "NeoKromatic Hunt", "d": "Acrílico sobre lienzo, 80 x 100 cm", "p": "900 €", "l": 1.0, "c": [80, 100]}
];
const PAREDES = ['#ffffff', '#6f8580', '#27323f'];
const N = OBRAS.length, SEP = 2.75;
const raiz = document.querySelector('[data-pr]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocarla cambia suave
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
let actual = -1, pared = 0, irA = i => pinta(i), alPintar = () => {};

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const o = OBRAS[i];
  q$('[data-pr-nombre]').textContent = o.n; q$('[data-pr-dato]').textContent = o.d; q$('[data-pr-precio]').textContent = o.p;
  q$('[data-pr-ver]').href = 'producto/' + o.s + '.html';
  if (!q$('[data-pr-foto]').hidden) { const im = q$('[data-pr-img]'); im.src = 'assets/pieza3d/o-' + i + '.webp'; im.alt = o.n; }
}
pinta(0);
raiz.querySelectorAll('[data-pr-paso]').forEach(b => b.addEventListener('click', () => irA(actual + +b.dataset.prPaso)));
raiz.querySelectorAll('[data-pr-pared]').forEach(b => b.addEventListener('click', () => {
  pared = +b.dataset.prPared; raiz.querySelectorAll('[data-pr-pared]').forEach(x => x.setAttribute('aria-pressed', x === b)); alPintar();
}));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-pr-foto]').hidden = false; q$('.pr-paredes').hidden = true; q$('.pr-paredes').style.display = 'none'; irA = pinta;
  q$('[data-pr-ayuda]').textContent = 'Pasa de un cuadro a otro con los botones y mira sus medidas y su precio.';
  const i = actual; actual = -1; pinta(i);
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

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const mat = (color, roughness = .9, mas = {}) => new T.MeshStandardMaterial({ color, roughness, ...mas });
  const pon = (g, m, x = 0, y = 0, z = 0, sombra = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; S.add(o); return o; };

  // luz de ventana por la izquierda, relleno del cielo y la lámpara
  S.add(new T.HemisphereLight('#f4f6ff', '#cdb79c', 2.15));
  const frente = new T.DirectionalLight('#fff6ea', .75); frente.position.set(1.5, 3, 7); S.add(frente);
  const sol = new T.DirectionalLight('#ffdcae', 3.1); sol.position.set(-6.2, 4.7, 5.2); sol.target.position.set(-.5, .75, .4); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -3.6, right: 3.6, top: 3, bottom: -3, near: 1, far: 15 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 7;
  S.add(sol, sol.target);
  { // el hueco de la ventana: no se ve, solo recorta la luz
    const s = new T.Shape(); s.moveTo(-6, -6); s.lineTo(6, -6); s.lineTo(6, 6); s.lineTo(-6, 6);
    for (const x of [-.74, .04]) for (const y of [-1.5, -.72, .06]) { const a = new T.Path(); a.moveTo(x, y); a.lineTo(x, y + .7); a.lineTo(x + .7, y + .7); a.lineTo(x + .7, y); a.closePath(); s.holes.push(a); }
    const v = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }));
    v.position.lerpVectors(sol.position, sol.target.position, .3); v.lookAt(sol.position); v.castShadow = true; S.add(v);
  }
  await respira();

  // pared con el grano de la pintura
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.11)' : 'rgba(0,0,0,.11)'; const s = entre(1, 3.4); g.fillRect(azar() * w, azar() * h, s, s); } });
  const mPared = mat(PAREDES[0], .96, { bumpMap: tex(grano, 10, 3, false), bumpScale: .35 });
  pon(new T.PlaneGeometry(16, 3.6), mPared, 0, 1.8, 0, false);
  const mBlanco = mat('#f3f1ed', .6);
  pon(new T.BoxGeometry(16, .12, .022), mBlanco, 0, .06, .011, false);
  await respira();

  // suelo de roble en tablas
  const roble = lienzo(2048, 2048, (g, w, h) => {
    const n = 14, a = h / n;
    for (let i = 0; i < n; i++) { let x = -azar() * 900; while (x < w) {
      const l = entre(700, 1250), t = entre(29, 34), lu = entre(52, 61); g.save(); g.beginPath(); g.rect(x, i * a, l, a); g.clip(); g.fillStyle = `hsl(${t},36%,${lu}%)`; g.fillRect(x, i * a, l, a);
      for (let k = 0; k < 34; k++) { g.strokeStyle = azar() > .4 ? `rgba(92,56,24,${entre(.03, .15)})` : `rgba(255,232,196,${entre(.03, .13)})`; g.lineWidth = entre(.6, 2.8); const y = i * a + azar() * a, c = entre(-9, 9); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + c, x + l * .65, y - c, x + l, y + c * .4); g.stroke(); }
      g.fillStyle = 'rgba(52,28,8,.55)'; g.fillRect(x + l - 2, i * a, 3, a); g.restore(); x += l; }
      g.fillStyle = 'rgba(52,28,8,.5)'; g.fillRect(0, i * a, w, 2.5); }
  });
  const suelo = pon(new T.PlaneGeometry(16, 8), mat('#fff', .5, { map: tex(roble, 6, 3) }), 0, 0, 4, false); suelo.rotation.x = -Math.PI / 2;
  await respira();

  // sombras blandas de contacto
  const niebla = lienzo(256, 256, g => { const d = g.createRadialGradient(128, 128, 4, 128, 128, 127); d.addColorStop(0, 'rgba(22,12,6,.8)'); d.addColorStop(.5, 'rgba(22,12,6,.34)'); d.addColorStop(1, 'rgba(22,12,6,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
  const tNiebla = tex(niebla);
  const contacto = (x, y, z, w, h, op, plano = true) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tNiebla, transparent: true, opacity: op, depthWrite: false })); o.position.set(x, y, z); if (plano) o.rotation.x = -Math.PI / 2; o.renderOrder = 1; S.add(o); return o; };

  // alfombra
  const lana = lienzo(1024, 640, (g, w, h) => { g.fillStyle = '#cfcac1'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8f8b84'; g.lineWidth = 5; g.strokeRect(34, 34, w - 68, h - 68); for (let i = 0; i < 42000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.17)' : 'rgba(70,60,48,.13)'; g.fillRect(azar() * w, azar() * h, entre(1, 4), 1.6); } });
  const caja = (w, h, d, R = .05, n = 18, abomba = 0) => { // caja de cantos redondos, algo abombada si es un cojín de asiento
    const g = new T.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, nn = g.attributes.normal, H = [w / 2, h / 2, d / 2], v = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      const u = [p.getX(i), p.getY(i), p.getZ(i)], q = u.map((t, k) => { const a = Math.abs(t), I = H[k] - R; return Math.sign(t) * (a > .55 ? I + (a - .55) / .45 * R : a / .55 * I); });
      c.set(...q.map((t, k) => lim(t, R - H[k], H[k] - R))); v.set(...q).sub(c).normalize(); nn.setXYZ(i, v.x, v.y, v.z);
      const b = abomba * (1 - (q[0] / H[0]) ** 2) * (1 - (q[2] / H[2]) ** 2); p.setXYZ(i, c.x + v.x * R, c.y + v.y * R + (q[1] > 0 ? b : 0), c.z + v.z * R);
    }
    if (abomba) g.computeVertexNormals(); return g;
  };
  const alf = pon(caja(3, .022, 1.75, .01, 6), mat('#fff', 1, { map: tex(lana) }), .1, .011, 1.42); alf.castShadow = false;
  await respira();

  // sofá de lino, 2,20 m de lado a lado
  const lino = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 3) for (let j = 0; j < h; j += 3) { const v = 175 + azar() * 70 | 0; g.fillStyle = `rgb(${v},${v},${v})`; if ((i + j) / 3 % 2) g.fillRect(i, j, 3, 2); else g.fillRect(i, j, 2, 3); } });
  const tela = (color, rx = 5, ry = 3) => mat(color, .98, { map: tex(lino, rx, ry), bumpMap: tex(lino, rx, ry, false), bumpScale: .8 });
  const mSofa = tela('#c2bcb2'), mPata = mat('#3a2415', .5), Z = .56;
  contacto(0, .024, Z + .04, 2.75, 1.45, .95); contacto(0, .55, .004, 3.1, 1.5, .42, false);
  pon(caja(2.12, .2, .86, .05), mSofa, 0, .25, Z);
  pon(caja(2.0, .56, .22, .09), mSofa, 0, .55, .25);
  for (const s of [-1, 1]) {
    pon(caja(.2, .46, .92, .085), mSofa, s * 1.0, .4, Z);
    pon(caja(.885, .19, .72, .07, 22, .025), mSofa, s * .449, .42, Z + .1);
    const e = pon(caja(.88, .44, .19, .085, 20), mSofa, s * .447, .68, .41); e.rotation.x = -.17;
    for (const z of [.2, .92]) { const p = pon(new T.CylinderGeometry(.02, .014, .15, 14), mPata, s * .97, .075, z); p.castShadow = false; }
  }
  await respira();
  const cojin = (l, a, grueso, m, x, y, z, rx, ry, rz) => {
    const n = 26, G = new T.Group();
    for (const s of [1, -1]) { const g = new T.PlaneGeometry(l, a, n, n), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / l * 2, v = p.getY(i) / a * 2, k = Math.pow(Math.max(0, (1 - Math.abs(u) ** 2.6) * (1 - Math.abs(v) ** 2.6)), .46); p.setZ(i, k * grueso / 2 + Math.sin(u * 5 + v * 2) * .003 * k); p.setX(i, p.getX(i) * (1 - .055 * (1 - v * v))); p.setY(i, p.getY(i) * (1 - .055 * (1 - u * u))); }
      g.computeVertexNormals(); const o = new T.Mesh(g, m); if (s < 0) o.rotation.y = Math.PI; o.castShadow = o.receiveShadow = true; G.add(o); }
    G.position.set(x, y, z); G.rotation.set(rx, ry, rz); S.add(G);
  };
  cojin(.48, .48, .17, tela('#d99a1c', 3, 3), -.68, .73, .6, -.3, .28, .1);
  cojin(.44, .44, .16, tela('#24506b', 3, 3), .72, .71, .6, -.3, -.3, -.13);
  cojin(.52, .32, .14, tela('#efece6', 3, 2), .4, .655, .68, -.34, -.12, .05);
  await respira();

  // mesita con libros y lámpara, a la derecha; olivo en su maceta, a la izquierda
  const negro = mat('#1d1d1f', .42, { metalness: .35 });
  contacto(1.52, .004, .5, .85, .75, .8); pon(new T.CylinderGeometry(.24, .24, .025, 64), mat('#8a5a34', .5), 1.52, .52, .5); pon(new T.CylinderGeometry(.014, .014, .5, 16), negro, 1.52, .26, .5); pon(new T.CylinderGeometry(.16, .16, .014, 48), negro, 1.52, .008, .5);
  [['#a33f2b', .2, .03, .15, .1], ['#e7e2d8', .18, .026, .135, -.12]].forEach(([c, w, h, d, g], i) => { const l = pon(new T.BoxGeometry(w, h, d), mat(c, .8), 1.45, .548 + i * .028, .56); l.rotation.y = g; });
  const perfil = [[.0, 0], [.05, 0], [.085, .05], [.09, .12], [.06, .2], [.022, .245], [.018, .29]].map(([x, y]) => new T.Vector2(x, y));
  pon(new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(40).map(p => new T.Vector2(Math.max(0, p.x), p.y)), 40), mat('#dcd6ca', .55), 1.6, .533, .44);
  const mPantalla = mat('#f6e7c8', .95, { emissive: '#ffc777', emissiveIntensity: .5, side: T.DoubleSide }); pon(new T.CylinderGeometry(.1, .165, .2, 48, 1, true), mPantalla, 1.6, .93, .44);
  const bomb = new T.PointLight('#ffc27a', .9, 3.2, 1.7); bomb.position.set(1.6, .95, .46); S.add(bomb);
  await respira();
  contacto(-1.62, .004, .5, .8, .75, .9);
  pon(new T.LatheGeometry([[0, 0], [.13, 0], [.17, .06], [.195, .3], [.2, .34], [.18, .34], [.17, .3], [0, .3]].map(([x, y]) => new T.Vector2(x, y)), 48), mat('#b9694a', .85), -1.62, 0, .5);
  { // ramas y hojas de olivo
    const hoja = new T.PlaneGeometry(.028, .1, 2, 4), hp = hoja.attributes.position; for (let i = 0; i < hp.count; i++) { const v = hp.getY(i) / .1 + .5; hp.setX(i, hp.getX(i) * Math.sin(Math.PI * (.06 + v * .9))); hp.setZ(i, Math.abs(hp.getX(i)) * .4 - v * v * .012); hp.setY(i, v * .1); } hoja.computeVertexNormals();
    const L = [], tronco = mat('#6d5a45', .95), O = new T.Object3D(), V = (x, y, z) => new T.Vector3(x, y, z);
    const rama = (p0, dir, l, R, nivel) => {
      const pts = [p0.clone()], d = dir.clone(), p = p0.clone(); for (let i = 0; i < 5; i++) { d.add(V(entre(-.22, .22), entre(-.04, .2), entre(-.2, .2))).normalize(); p.addScaledVector(d, l / 5); p.z = Math.max(.12 - .5, p.z); pts.push(p.clone()); }
      const c = new T.CatmullRomCurve3(pts), m = new T.Mesh(new T.TubeGeometry(c, 14, R, 7), tronco); m.position.set(-1.62, .3, .5); m.castShadow = true; S.add(m);
      if (nivel < 2) for (let i = 0; i < (nivel ? 4 : 7); i++) { const t = entre(nivel ? .3 : .45, .98), a = entre(0, 6.28); rama(c.getPoint(t), V(Math.cos(a) * .85, entre(.35, .9), Math.sin(a) * .7).normalize(), l * entre(.36, .56), R * .5, nivel + 1); }
      if (nivel) for (let i = 0; i < 17; i++) { const t = entre(.15, 1), q = c.getPoint(t), a = entre(0, 6.28); O.position.copy(q).add(V(-1.62, .3, .5)); O.rotation.set(entre(-.9, 1.1), a, entre(-1.1, 1.1)); O.scale.setScalar(entre(.65, 1.1)); O.updateMatrix(); L.push(O.matrix.clone()); }
    };
    rama(V(0, -.02, 0), V(.05, 1, 0), .82, .016, 0); rama(V(.02, -.02, .02), V(-.25, 1, .1), .7, .012, 0);
    const h = new T.InstancedMesh(hoja, new T.MeshStandardMaterial({ color: '#fff', roughness: .7, side: T.DoubleSide }), L.length), c = new T.Color();
    L.forEach((m, i) => { h.setMatrixAt(i, m); h.setColorAt(i, c.set(azar() > .3 ? '#66774c' : '#98a386').multiplyScalar(entre(.75, 1.15))); }); h.castShadow = h.receiveShadow = true; h.frustumCulled = false; S.add(h);
  }
  await respira();

  // guía de latón y cuadros colgados
  const RIEL = 2.86, laton = mat('#b98f4c', .35, { metalness: .6, emissive: '#3b2608', emissiveIntensity: .6 });
  pon(new T.BoxGeometry(16, .026, .02), laton, 0, RIEL, .012, false);
  const sombraC = tex(lienzo(256, 256, g => { g.filter = 'blur(13px)'; g.fillStyle = 'rgba(12,8,6,.95)'; g.fillRect(34, 34, 188, 188); }));
  const carga = new T.TextureLoader(), fotos = await Promise.all(OBRAS.map((o, i) => carga.loadAsync(new URL('./o-' + i + '.webp', import.meta.url).href)));
  const canto = mat('#e6e0d4', .95), cable = new T.MeshBasicMaterial({ color: '#77726b' }), mCota = new T.MeshBasicMaterial({ color: '#4c4a47', transparent: true, toneMapped: false });
  const letrero = txt => { const c = lienzo(320, 96, (g, w, h) => { g.font = '600 60px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2 + 3); }); return new T.Mesh(new T.PlaneGeometry(.3, .09), new T.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, toneMapped: false, color: '#4c4a47' })); };
  const cotas = [mCota];
  const cuadros = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const o = OBRAS[i], f = t.image.width / t.image.height, w = f >= 1 ? o.l : o.l * f, h = f >= 1 ? o.l / f : o.l, pie = Math.max(1.09, 1.68 - h / 2), cy = pie + h / 2 - RIEL, G = new T.Group();
    const frenteC = new T.MeshBasicMaterial({ map: t, toneMapped: false }), c = new T.Mesh(new T.BoxGeometry(w, h, .036), [canto, canto, canto, canto, frenteC, canto]); c.position.set(0, cy, .045); c.userData.i = i; G.add(c);
    const s = new T.Mesh(new T.PlaneGeometry(w * 256 / 188, h * 256 / 188), new T.MeshBasicMaterial({ map: sombraC, transparent: true, opacity: .5, depthWrite: false })); s.position.set(.03, cy - .045, .006); s.renderOrder = 1; G.add(s);
    for (const x of [-1, 1]) { const y1 = cy + h / 2, k = new T.Mesh(new T.CylinderGeometry(.0022, .0022, -y1, 6), cable); k.position.set(x * w * .36, y1 / 2, .03); G.add(k); }
    // cota del ancho y del alto
    const linea = (x, y, a, b) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), mCota); m.position.set(x, y, .02); m.renderOrder = 2; G.add(m); }, g = .0045, X = w / 2 + .085, Y = cy - h / 2;
    linea(X, cy, g, h); linea(X, cy + h / 2, .045, g); linea(X, cy - h / 2, .045, g); const v = letrero(o.c[1] + ' cm'); v.position.set(X + .055, cy, .021); v.rotation.z = -Math.PI / 2; v.renderOrder = 2; G.add(v); cotas.push(v.material);
    const YT = cy + h / 2 + .075; linea(0, YT, w, g); linea(-w / 2, YT, g, .045); linea(w / 2, YT, g, .045); const u = letrero(o.c[0] + ' cm'); u.position.set(0, YT + .055, .021); u.renderOrder = 2; G.add(u); cotas.push(u.material);
    G.position.y = RIEL; S.add(G); return { G, c, w, h };
  });
  await respira();

  let pos = 0, meta = 0, vel = 0, bal = 0, vBal = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, cx = 0, cy0 = 0, mx = 0, my = 0;
  const cPared = new T.Color(PAREDES[0]), cMeta = new T.Color(PAREDES[0]), cCota = new T.Color('#4c4a47'), cCotaM = new T.Color('#4c4a47'); let pintando = 0;
  let base = { x: 0, y: 1.5, z: 6.7 };
  function coloca() {
    cuadros.forEach(({ G }, i) => { let d = i - pos; d -= Math.round(d / N) * N; G.visible = Math.abs(d) < 1.9; if (!G.visible) return; G.position.x = d * SEP; G.rotation.z = bal; });
    cam.position.set(base.x + cx + lim(vel, -2.4, 2.4) * .11, base.y + cy0, base.z); cam.lookAt(0, base.m, 0); pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860, alto = movil ? 3.32 : 3.62, ancho = 2.72, d = Math.max(alto, ancho / cam.aspect) / 2 / Math.tan(Math.PI / 12); // cabe el sofá entero a lo ancho y el riel a lo alto
    base = { x: 0, y: 1.5, z: d + .3, m: movil ? 1.42 : 1.56 }; cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016; antes = ms; const dt = Math.min(.1, real), q = quieto(); mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.6))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .003 || q) vel = 0;
    // los cuadros se balancean de sus cables al frenar
    for (let k = 0, n = Math.ceil(dt / .012), h = dt / n; k < n; k++) { vBal += (-bal * 46 - vBal * 4.6 - lim(v, -3, 3) * 1.05) * h; bal += vBal * h; } if (q || (!vel && Math.abs(bal) < .0004 && Math.abs(vBal) < .004)) bal = vBal = 0;
    const kx = sinVida() ? 0 : mx, ky = sinVida() ? 0 : my; cx += (kx - cx) * (1 - Math.exp(-dt * 4)); cy0 += (ky - cy0) * (1 - Math.exp(-dt * 4)); const camina = Math.abs(kx - cx) + Math.abs(ky - cy0) > .002;
    if (pintando) { const f = q ? 1 : 1 - Math.exp(-dt * 4.5); cPared.lerp(cMeta, f); cCota.lerp(cCotaM, f); pintando -= dt; if (pintando <= 0 || q) { cPared.copy(cMeta); cCota.copy(cCotaM); pintando = 0; } mPared.color.copy(cPared); cotas.forEach(m => m.color.copy(cCota)); }
    coloca(); r.render(S, cam);
    if (pos !== meta || vel || bal || vBal || camina || pintando || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la nitidez, nunca de 1,5; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };
  alPintar = () => { cMeta.set(PAREDES[pared]); cCotaM.set(pared ? '#f1efeb' : '#4c4a47'); pintando = 2.2; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { const b = escena.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width - .5) * .55; my = -((e.clientY - b.top) / b.height - .5) * .16; if (!sinVida()) despierta(); }
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .74, 260, 760); despierta();
  });
  escena.addEventListener('pointerleave', () => { mx = my = 0; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(cuadros.filter(k => k.G.visible).map(k => k.c))[0];
      if (t) { if (t.object.userData.i === actual) { location.href = 'producto/' + OBRAS[actual].s + '.html'; return; } irA(t.object.userData.i); }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1;
  if (!sinVida()) pos -= .4; // al llegar, el primer cuadro entra corriendo por la guía
  new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
