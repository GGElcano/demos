// Camino por Galicia: cada modelo espera junto al mojón con los kilómetros de su batería.
// Los modelos son las fotos reales de la tienda; solo el paisaje está modelado.
// [foto, ficha, nombre, km de batería, pueblo, km del pueblo a Santiago, precio, alto en metros, apoyo de cada rueda (x, y)]
const MODELOS = [
  ['zone', 'patinete-electrico-smartgyro-z-one-red', 'SmartGyro Z-One Red', 30, 'O Pedrouzo', 19, '359 €', 1.17, [[.115, 1], [.88, .99]]],
  ['angeles', 'youin-los-angeles-subvencion', 'Youin Los Ángeles', 40, 'Arzúa', 39, '1.099 €', 1.2, [[.2, .87], [.78, 1]]],
  ['k2', 'smartgyro-k2', 'SmartGyro K2', 50, 'Arzúa', 39, '629 €', 1.26, [[.09, .81], [.8, 1]]],
  ['xlmax', 'patinete-electrico-youin-xl-max', 'Youin XL Max', 60, 'Melide', 53, '899 €', 1.26, [[.1, .975], [.88, .975]]],
  ['d11', 'fiido-d11', 'Fiido D11', 86, 'Palas de Rei', 68, '1.099 €', 1.2, [[.17, .86], [.8, 1]]],
  ['c11', 'fiido-c11-pro', 'Fiido C11 Pro', 100, 'Portomarín', 92, '1.179 €', 1.25, [[.2, .81], [.77, 1]]],
  ['x', 'fiido-x', 'Fiido X', 130, 'Sarria', 114, '1.499 €', 1.2, [[.14, .89], [.8, 1]]],
  ['evertic', 'ebike-bianchi-e-vertic', 'Bianchi E-Vertic', 142, 'Triacastela', 132, '1.999 €', 1.24, [[.22, .88], [.78, 1]]],
  ['fxpro', 'bianchi-e-vertic-fx-pro-gx-nx12-bosch', 'Bianchi E-Vertic FX Pro', 160, 'O Cebreiro', 153, '3.199 €', 1.13, [[.2, 1], [.81, 1]]]
];
const N = MODELOS.length, INICIO = 5;
const raiz = document.querySelector('[data-cm]'), escena = raiz.querySelector('[data-escena]');
const $ = s => raiz.querySelector(s), elKm = $('[data-cm-km]'), pasos = [...raiz.querySelectorAll('[data-cm-paso]')];
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mq.matches || document.documentElement.classList.contains('quieto');
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = -1, irA = () => {};

function pintaFicha(p) {
  const i = Math.floor(lim(p, 0, N - 1)), f = lim(p, 0, N - 1) - i, km = i < N - 1 ? MODELOS[i][3] + (MODELOS[i + 1][3] - MODELOS[i][3]) * f : MODELOS[i][3];
  const t = String(Math.round(km)); if (elKm.textContent !== t) elKm.textContent = t;
  const c = Math.round(lim(p, 0, N - 1)); if (c === actual) return; actual = c;
  const m = MODELOS[c];
  $('[data-cm-nombre]').textContent = m[2];
  $('[data-cm-llega]').textContent = `Te da para llegar a ${m[4]}, a unos ${m[5]} km. Cuesta ${m[6]}.`;
  $('[data-cm-ver]').href = 'producto/' + m[1] + '.html';
  pasos[0].disabled = c === 0; pasos[1].disabled = c === N - 1;
}
pasos.forEach(b => b.addEventListener('click', () => irA(+b.dataset.cmPaso)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { irA(d); e.preventDefault(); }
});
function sinWebgl() {
  escena.style.display = 'none'; $('[data-cm-foto]').hidden = false;
  $('.cm-txt p').textContent = 'Compara los modelos con los botones: verás los kilómetros que da de sí cada batería y hasta qué pueblo del Camino Francés te llevaría saliendo de Santiago.';
  irA = d => pintaFicha(lim(actual + d, 0, N - 1));
}
pintaFicha(INICIO);
let hay = false; try { hay = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { /* sin 3D */ }
if (!hay) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + azar() * (b - a);
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
// ruido suave que se repite cada vuelta
const tabla = Array.from({ length: 4096 }, azar);
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j), t = (a, b) => tabla[((a & 63) + (b & 63) * 64)]; return (t(i, j) * (1 - u) + t(i + 1, j) * u) * (1 - v) + (t(i, j + 1) * (1 - u) + t(i + 1, j + 1) * u) * v; };

async function montar(T) {
  const movil0 = innerWidth <= 860;
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const NIEBLA = '#dce5e4', S = new T.Scene(); S.background = new T.Color(NIEBLA); S.fog = new T.Fog(NIEBLA, 7.5, 33);
  const cam = new T.PerspectiveCamera(30, 1, .1, 120);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // el camino es un arco que sube; el ángulo crece hacia la izquierda de quien mira
  const R = 15, PASO = .42, A0 = -.75, A1 = (N - 1) * PASO + 1.15;
  const sube = a => { const t = a < 0 ? a + 0 : a; return 1.5 * (1 - Math.cos(lim((t + .75) / (A1 + .75), 0, 1) * Math.PI)) + Math.sin(a * 4.6) * .1; };
  const alto = (a, q) => {
    const fu = q - R; let h = sube(a);
    if (fu > 2.4) h += suave(2.4, 9, fu) * -(.7 + 1.1 * ruido(a * 3.1 + 7, q * .13)) + suave(12, 30, fu) * (.4 + 3.4 * ruido(a * 2.3 + 2, q * .09)) + (ruido(a * 14, q * .8) - .5) * .3 * suave(2.4, 5, fu);
    if (fu < -1.3) h += -suave(1.3, 6, -fu) * .28 + (ruido(a * 16 + 3, q) - .5) * .12 * suave(1.3, 2.4, -fu);
    return h;
  };
  const punto = (a, q, y = 0) => new T.Vector3(q * Math.cos(a), alto(a, q) + y, -q * Math.sin(a));

  // luces: cielo claro y un sol bajo de mañana que acompaña a la cámara
  S.add(new T.HemisphereLight('#eaf4ff', '#8b9079', 1.5));
  const sol = new T.DirectionalLight('#fff0d6', 2.75); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
  S.add(sol, sol.target);

  // malla en abanico entre dos radios
  function banda(q0, q1, na, nq, y, uvA, uvQ, color) {
    const p = [], uv = [], id = [], co = [], an = [];
    for (let j = 0; j <= nq; j++) for (let i = 0; i <= na; i++) {
      const a = A0 + (A1 - A0) * i / na, q = q0 + (q1 - q0) * j / nq, v = punto(a, q, y); p.push(v.x, v.y, v.z); an.push(a);
      uv.push((a - A0) * R / uvA, (q - q0) / uvQ); if (color) co.push(...color(a, q));
    }
    for (let j = 0; j < nq; j++) for (let i = 0; i < na; i++) { const k = j * (na + 1) + i; id.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); }
    const g = new T.BufferGeometry(); g.setIndex(id); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('ang', new T.Float32BufferAttribute(an, 1));
    if (color) g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < id.length; i += 3) [id[i], id[i + 1]] = [id[i + 1], id[i]]; g.setIndex(id); g.computeVertexNormals(); }
    return g;
  }
  const verde = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#8b9a55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) { const x = azar() * w, y = azar() * h; g.strokeStyle = `hsla(${entre(62, 92)},${entre(28, 46)}%,${entre(24, 52)}%,.5)`; g.lineWidth = entre(.6, 1.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + entre(-4, 4), y - entre(3, 10)); g.stroke(); }
  });
  const prado = new T.Mesh(banda(5, 46, 260, 70, 0, 2.2, 2.2, (a, q) => { const n = .72 + .5 * ruido(a * 9, q * .5), s = suave(17, 30, q); return [n * (1 - .1 * s), n, n * (1 - .1 * s)]; }), new T.MeshLambertMaterial({ map: tex(verde), vertexColors: true }));
  prado.receiveShadow = true; S.add(prado);

  // calzada de losas de granito
  const losas = [], W = 2048, H = 512; for (let f = 0; f < 7; f++) { // cada fila cierra justo en el ancho del dibujo, para que al repetirse no se note el corte
    const al = H / 7, l = []; let t = 0; while (t < W) { const v = entre(80, 190); l.push(v); t += v; }
    let x = -entre(0, 160); for (const v of l) { const a = v * W / t, d = entre(-11, 11), k = azar(); losas.push([x, f * al, a, al, d, k]); if (x < 0) losas.push([x + W, f * al, a, al, d, k]); x += a; }
  }
  const calza = lienzo(W, H, (g, w, h) => {
    g.fillStyle = '#74776a'; g.fillRect(0, 0, w, h);
    for (const [x, y, l, al, d, k] of losas) { g.fillStyle = `hsl(${46 + d * 2},${3 + k * 6}%,${64 + d}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, l - 6, al - 6, 8); g.fill(); }
    // relieve pintado (canto con luz arriba y sombra abajo): calcularlo en cada píxel dejaba la escena a tirones
    for (const [x, y, l, al] of losas) for (const [dy, col] of [[-1, 'rgba(255,250,232,.5)'], [1, 'rgba(38,40,36,.42)']]) {
      g.save(); g.beginPath(); g.roundRect(x + 3, y + 3, l - 6, al - 6, 8); g.clip(); g.strokeStyle = col; g.lineWidth = 6; g.filter = 'blur(1.5px)'; g.beginPath(); g.roundRect(x + 2, y + 3 - dy * 3, l - 4, al - 6, 9); g.stroke(); g.restore();
    }
    for (let i = 0; i < 52000; i++) { const x = azar() * w, y = azar() * h, s = entre(.7, 2.4); g.fillStyle = azar() > .52 ? `rgba(255,252,240,${entre(.08, .3)})` : `rgba(40,42,44,${entre(.08, .32)})`; g.fillRect(x, y, s, s); }
    for (let i = 0; i < 60; i++) { const x = azar() * w, y = azar() * h, q = entre(12, 60), d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(98,110,62,.32)'); d.addColorStop(1, 'rgba(98,110,62,0)'); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); }
  });
  const camino = new T.Mesh(banda(R - 1.3, R + 1.3, 420, 6, .02, 8.4, 2.6), new T.MeshStandardMaterial({ map: tex(calza), roughness: .86 }));
  camino.receiveShadow = true; S.add(camino);

  // línea de carga: se pinta de amarillo hasta donde has llegado
  const uP = { value: INICIO * PASO };
  const mLinea = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .7 });
  mLinea.onBeforeCompile = s => {
    s.uniforms.uP = uP; s.vertexShader = 'attribute float ang;varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=ang;');
    s.fragmentShader = 'uniform float uP;varying float vA;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat ya=1.-smoothstep(uP-.004,uP+.004,vA);diffuseColor.rgb=mix(vec3(.62,.63,.6),vec3(1.,.55,0.),ya);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.5,0.)*ya*.18;');
  };
  const linea = new T.Mesh(banda(R - 1.12, R - .98, 420, 1, .034, 1, 1), mLinea); linea.receiveShadow = true; S.add(linea);

  const granito = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#b9b7ae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { const q = azar(); g.fillStyle = q > .6 ? `rgba(255,255,250,${entre(.1, .4)})` : q > .25 ? `rgba(70,72,74,${entre(.1, .45)})` : 'rgba(150,130,96,.25)'; const s = entre(.8, 2.6); g.fillRect(azar() * w, azar() * h, s, s); } });
  const tGra = tex(granito), O = new T.Object3D(), C = new T.Color();

  // muro de piedra seca, con las picaduras de la piedra pintadas en su textura
  const tMuro = tex(lienzo(512, 512, (g, w, h) => {
    const im = g.createImageData(w, h), al = (x, y) => ruido(x / 8, y / 8) * .5 + ruido(x / 4 + 5, y / 4) * .32 + ruido(x / 32 * 4, y / 32 * 4 + 9) * .3 + tabla[(x * 7 + y * 131) & 4095] * .1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = lim(178 + (al(x, y) - al(x + 1.5, y + 2)) * 190 + (tabla[(x * 13 + y * 977) & 4095] - .5) * 34, 60, 255), k = (y * w + x) * 4; im.data[k] = v; im.data[k + 1] = v * .985; im.data[k + 2] = v * .94; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0);
  }));
  const gP = new T.BoxGeometry(1, 1, 1, 4, 4, 4), pp = gP.attributes.position;
  for (let i = 0; i < pp.count; i++) { const v = new T.Vector3().fromBufferAttribute(pp, i), e = v.clone().normalize().multiplyScalar(.62), k = 1 + (ruido(v.x * 4 + 9, v.y * 4 + v.z * 5 + 9) - .5) * .42; v.lerp(e, .3).multiplyScalar(k); pp.setXYZ(i, v.x, v.y, v.z); }
  gP.computeVertexNormals();
  const piedras = []; const RM = R + 2.35;
  for (let f = 0; f < 4; f++) { let a = A0; while (a < A1) { const l = entre(.26, .56) * (f === 3 ? 1.15 : 1), an = l / RM; if (f < 3 || azar() > .18) piedras.push([a + an / 2, RM + entre(-.05, .05), .1 + f * .2 + entre(-.02, .02), l * 1.08, entre(.23, .28), entre(.36, .46)]); a += an; } }
  const muro = new T.InstancedMesh(gP, new T.MeshStandardMaterial({ map: tMuro, roughness: .95 }), piedras.length);
  piedras.forEach(([a, q, y, l, h, d], i) => { O.position.copy(punto(a, RM, 0)); O.position.x = q * Math.cos(a); O.position.z = -q * Math.sin(a); O.position.y += y; O.rotation.set(entre(-.05, .05), a + Math.PI / 2 + entre(-.06, .06), entre(-.06, .06)); O.scale.set(l, h, d); O.updateMatrix(); muro.setMatrixAt(i, O.matrix); muro.setColorAt(i, C.setHSL(entre(.1, .22), entre(.03, .12), entre(.42, .74))); });
  muro.castShadow = muro.receiveShadow = true; muro.frustumCulled = false; S.add(muro);

  // hierba por sectores, para dibujar solo la que se ve
  const uT = { value: 0 }, gH = new T.BufferGeometry(); { const p = [], co = [], no = [], id = []; // con índice: cada brizna son 5 puntos y no 9
    for (let k = 0; k < 14; k++) { const g = k * 2.4, d = .13 * Math.sqrt(k / 14), x = Math.cos(g) * d, z = Math.sin(g) * d, an = azar() * 6.3, w = .0052, h = entre(.6, 1), cx = Math.cos(an) * w, cz = Math.sin(an) * w, lx = Math.cos(g) * .06 * h, lz = Math.sin(g) * .06 * h;
      const q = [[x - cx, 0, z - cz], [x + cx, 0, z + cz], [x + lx * .4 - cx * .7, h * .55, z + lz * .4 - cz * .7], [x + lx * .4 + cx * .7, h * .55, z + lz * .4 + cz * .7], [x + lx * 1.5, h, z + lz * 1.5]];
      for (const i of [0, 1, 2, 1, 3, 2, 2, 3, 4]) id.push(k * 5 + i);
      for (const v of q) { p.push(...v); const l = .42 + .62 * v[1]; co.push(l, l, l * .9); no.push(0, 1, 0); } }
    gH.setIndex(id);
    gH.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gH.setAttribute('color', new T.Float32BufferAttribute(co, 3)); gH.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); }
  const mH = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mH.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 mu=instanceMatrix*vec4(0.,0.,0.,1.);float ai=sin(uT*1.5+mu.x*.9+mu.z*.7)+.5*sin(uT*2.7+mu.x*2.1);transformed.x+=ai*.045*position.y*position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; // la luz le llega igual por las dos caras
  const SEC = 18, porSec = movil0 ? 1600 : 2600, prados = [];
  for (let s = 0; s < SEC; s++) {
    const m = new T.InstancedMesh(gH, mH, porSec); let n = 0; prados.push(m);
    while (n < porSec) {
      const a = A0 + (A1 - A0) * (s + azar()) / SEC, u = azar(); let q, e;
      if (u < .38) { q = R - 1.28 - azar() ** 1.6 * 2.6; e = entre(.05, .13); } else if (u < .56) { q = R + 1.26 + azar() * .85; e = entre(.1, .26); } else if (u < .66) { q = R + entre(1.3, 2.1); e = entre(.16, .32); } else if (u < .74) { q = R - entre(1.2, 1.36); e = entre(.06, .12); } else { q = R + 2.6 + azar() ** 1.5 * 9; e = entre(.18, .4); }
      if (ruido(a * 22, q * 1.4) < .2) continue;
      O.position.copy(punto(a, q, -.01)); O.rotation.set(0, azar() * 6.3, 0); O.scale.set(entre(.9, 1.7), e, entre(.9, 1.7)); O.updateMatrix(); m.setMatrixAt(n, O.matrix); m.setColorAt(n, C.setHSL(entre(.17, .245), entre(.3, .46), entre(.36, .56))); n++;
    }
    m.computeBoundingSphere(); m.receiveShadow = true; S.add(m);
  }

  // tojos en flor pegados al muro
  const flores = []; for (let a = A0 + .1; a < A1; a += entre(.12, .4)) { const b = entre(.35, .75), q = azar() > .4 ? RM + .75 : RM + 2.4; for (let k = 0; k < (movil0 ? 60 : 110); k++) { const u = azar() * 6.3, v = Math.acos(azar()), z = b * (.7 + .3 * azar()); flores.push([a + Math.cos(u) * Math.sin(v) * z * 1.35 / q, q + Math.sin(u) * Math.sin(v) * z * .7, Math.cos(v) * z * 1.35 + .2]); } }
  const gFl = new T.IcosahedronGeometry(1, 0), mata = new T.InstancedMesh(gH, mH, Math.floor(flores.length / 2)), flor = new T.InstancedMesh(gFl, new T.MeshStandardMaterial({ color: '#ffb800', roughness: .8, emissive: '#a86400', emissiveIntensity: .35 }), Math.ceil(flores.length / 2));
  flores.forEach(([a, q, y], i) => { const v = punto(a, q, y); O.position.copy(v); O.rotation.set(entre(-.7, .7), azar() * 6, entre(-.7, .7)); const j = i >> 1; if (i % 2) { O.position.y -= .22; O.scale.set(2.2, entre(.3, .5), 2.2); O.updateMatrix(); if (j < mata.count) { mata.setMatrixAt(j, O.matrix); mata.setColorAt(j, C.setHSL(entre(.23, .29), .34, entre(.24, .38))); } } else { O.scale.setScalar(entre(.018, .038)); O.updateMatrix(); flor.setMatrixAt(j, O.matrix); } });
  mata.frustumCulled = flor.frustumCulled = false; S.add(mata, flor);

  // árboles entre la niebla
  const arbol = tipo => lienzo(768, 1024, (g, w, h) => {
    const hojas = [], rama = (x, y, an, l, gr, n) => {
      let x1 = x + Math.cos(an) * l, y1 = y + Math.sin(an) * l; 
      g.strokeStyle = tipo ? '#8f8a7d' : '#565144'; g.lineCap = 'round'; g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x1) / 2 + entre(-8, 8), (y + y1) / 2, x1, y1); g.stroke();
      if (n < 3) hojas.push([x1, y1]); if (n && Math.abs(x1 - w / 2) < 420) for (let k = 0, m = n > 3 && tipo ? 2 : 3; k < m; k++) rama(x1, y1, an + entre(-.55, .55) * (tipo ? .7 : 1.25), l * entre(.62, .84), gr * .6, n - 1);
    };
    g.translate(w / 2, h); g.scale(.64, .64); g.translate(-w / 2, -h);
    rama(w / 2, h, -Math.PI / 2, tipo ? 270 : 210, tipo ? 15 : 24, 5);
    hojas.sort((a, b) => b[1] - a[1]);
    for (const [x, y] of hojas) for (let k = 0; k < (tipo ? 34 : 44); k++) { const a = azar() * 6.3, d = Math.sqrt(azar()) * (tipo ? 46 : 54), y2 = Math.sin(a) * d * .7, l = 27 - y2 * .22 + entre(-6, 8); g.fillStyle = `hsl(${entre(72, 104)},${entre(16, 30)}%,${l}%)`; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + y2, tipo ? 1.5 : entre(1.6, 3.2), tipo ? 5.5 : entre(1.6, 3), entre(-.7, .7), 0, 7); g.fill(); }
  });
  for (let k = 0; k < 4; k++) {
    const t = tex(arbol(k % 2)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    const m = new T.InstancedMesh(new T.PlaneGeometry(1.05, 1.4).translate(0, .69, 0), new T.MeshBasicMaterial({ map: t, alphaTest: .3, side: T.DoubleSide, color: '#d3d8c4' }), 22);
    for (let i = 0; i < 22; i++) { const a = A0 + (A1 - A0) * (i + azar()) / 22, q = R + 10 + azar() * 13; O.position.copy(punto(a, q, -.1)); O.rotation.set(0, a - Math.PI / 2, 0); O.scale.setScalar(entre(4.2, 6.8)); if (azar() > .5) O.scale.x *= -1; O.updateMatrix(); m.setMatrixAt(i, O.matrix); }
    m.frustumCulled = false; S.add(m);
  }
  // montes al fondo, cada capa más clara
  [[62, 9.5, '#bccdd2', 5], [54, 6.6, '#a9bfc0', 9], [47, 4.4, '#9ab0a6', 14]].forEach(([q, h, c, f], k) => {
    const g = new T.CylinderGeometry(q, q, 1, 900, 1, true), p = g.attributes.position; const co = [], a1 = new T.Color(c), a2 = new T.Color(NIEBLA);
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(-p.getZ(i), p.getX(i)) + Math.PI, up = p.getY(i) > 0, w = a / (Math.PI * 2); p.setY(i, up ? 1.5 + h * (.35 + .65 * (ruido(w * 64 * f / 14 + k * 17, k * 5 + 2) * .7 + ruido(w * 64 * f / 5, k + 9) * .3)) : -3); const z = up ? a1 : a2; co.push(z.r, z.g, z.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false })); m.renderOrder = -9 + k; S.add(m);
  });
  const cielo = new T.Mesh(new T.SphereGeometry(90, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float h=clamp(v.y*3.2,0.,1.);vec3 c=mix(vec3(.945,.94,.89),vec3(.66,.79,.86),pow(h,.8));gl_FragColor=vec4(c,1.);}' }));
  cielo.renderOrder = -20; S.add(cielo);

  // mojones de granito con el rayo de la marca y los kilómetros
  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  await Promise.all([document.fonts.load('700 100px Goldman').catch(() => {})]);
  const [rayo, ...fotos] = await Promise.all([carga.loadAsync(url('rayo.webp')), ...MODELOS.map(m => carga.loadAsync(url('v-' + m[0] + '.webp')))]);
  const forma = new T.Shape(); forma.moveTo(-.19, 0); forma.lineTo(-.165, .96); forma.quadraticCurveTo(-.16, 1.03, -.09, 1.035); forma.lineTo(.09, 1.035); forma.quadraticCurveTo(.16, 1.03, .165, .96); forma.lineTo(.19, 0);
  const gM = new T.ExtrudeGeometry(forma, { depth: .17, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3, curveSegments: 8 }); const mM = new T.MeshStandardMaterial({ map: tex(granito, 2.2, 2.2), roughness: .9, color: '#f1efe8' });
  const mojones = MODELOS.map((m, i) => {
    const c = lienzo(420, 1200, (g, w) => {
      g.fillStyle = '#1d1f22'; g.beginPath(); g.roundRect(45, 60, 330, 400, 26); g.fill(); g.drawImage(rayo.image, 120, 100, 180 * .98, 320 * .98 * .9);
      g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.65)'; g.font = "700 176px Goldman,'Arial Black',sans-serif"; g.fillText(m[3], w / 2 + 3, 667, 350); g.fillStyle = '#26282b'; g.fillText(m[3], w / 2, 663, 350); g.font = "700 92px Goldman,'Arial Black',sans-serif"; g.fillText('km', w / 2, 772);
    });
    const gr = new T.Group(), p = new T.Mesh(gM, mM); p.castShadow = p.receiveShadow = true;
    const cara = new T.Mesh(new T.PlaneGeometry(.35, 1), new T.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 })); cara.position.set(0, .52, .1855); gr.add(p, cara);
    const h0 = m[7], a = i * PASO + (h0 * fotos[i].image.width / fotos[i].image.height / 2 + .74) / R; gr.position.copy(punto(a, R + .95, -.03)); gr.rotation.set(0, a - Math.PI / 2 + Math.PI * 0, entre(-.02, .02)); gr.userData.i = i; S.add(gr); return gr;
  });

  // patinetes y bicis: su foto recortada, de pie sobre las losas
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(18,20,16,.85)'); d.addColorStop(.4, 'rgba(18,20,16,.45)'); d.addColorStop(1, 'rgba(18,20,16,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const piezas = fotos.map((t, i) => {
    const m = MODELOS[i], h = m[7], w = h * t.image.width / t.image.height; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const gr = new T.Group(), a = i * PASO; gr.position.copy(punto(a, R - .12, .025));
    const mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide });
    const malla = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, h / 2, 0), mat); malla.castShadow = true; malla.renderOrder = 3; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    gr.add(malla);
    for (const [x, y] of m[8]) { const s = new T.Mesh(new T.PlaneGeometry(.66, .3), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set((x - .5) * w, .006, -(1 - y) * h * 3.6); s.renderOrder = 2; gr.add(s); }
    S.add(gr); return { gr, malla };
  });

  let pos = INICIO, meta = INICIO, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, vel = 0, movil = movil0;
  const mira = new T.Vector3();
  function coloca() {
    const a = pos * PASO, d = movil ? 5.4 : 5.5;
    cam.position.copy(punto(a - .12, R - d, 0)); cam.position.y = sube(a) + 1.24;
    mira.copy(punto(a + (movil ? .035 : .03), R, 0)); mira.y = sube(a) + (movil ? .74 : .84); cam.lookAt(mira); cam.rotateZ(lim(vel * -.012, -.03, .03));
    piezas.forEach(({ gr }) => { gr.rotation.y = Math.atan2(cam.position.x - gr.position.x, cam.position.z - gr.position.z) * 1; });
    const t = punto(a, R), s = a + .55; sol.target.position.copy(t); sol.position.set(t.x - Math.cos(s) * 8, t.y + 7.5, t.z + Math.sin(s) * 8);
    uP.value = a; pintaFicha(pos);
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860; cam.fov = movil ? 27 + lim(1.1 - w / h, 0, .5) * 20 : 27;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .145, 0, w, h);
    cam.updateProjectionMatrix(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.2, real), q = quieto();
    if (antes && !arrastra && pos === meta && real < .03 && !q) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; mideRitmo(real); const previo = pos;
    pos = q ? meta : pos + (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 14 : 4.6))); if (Math.abs(meta - pos) < .0006) pos = meta;
    vel += ((q ? 0 : (pos - previo) / dt) - vel) * (1 - Math.exp(-dt * 6)); if (Math.abs(vel) < .002) vel = 0;
    if (!q && !lento) reloj += dt; uT.value = reloj;
    coloca(); if (pos !== sombra) { r.shadowMap.needsUpdate = true; sombra = pos; }
    r.render(S, cam);
    if (pos !== meta || vel || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo, se para la hierba y se dibuja la mitad; la nitidez nunca baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0, sombra = null;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 14)) return;
    if (sR / nR > .042) { lento = true; prados.forEach(m => { m.count = porSec >> 1; }); r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = lim(Math.round(meta) + d, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2(), ancho = () => lim(escena.clientWidth * .34, 190, 430);
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; m0 = meta = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    let m = m0 + (e.clientX - x0) / ancho(); if (m < 0) m *= .25; if (m > N - 1) m = N - 1 + (m - N + 1) * .25; meta = m; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0); const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(piezas.map(p => p.malla))[0]; if (t) { const i = t.object.userData.i; if (i === actual) { location.href = 'producto/' + MODELOS[i][1] + '.html'; return; } meta = i; }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? lim(vx * .7, -1.2, 1.2) : 0, d = meta + imp - m0;
      meta = lim(Math.round(meta + imp + Math.sign(d) * .28), 0, N - 1); // con un tercio de recorrido ya pasa al siguiente
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) pos = INICIO - 1.6; // al llegar, la cámara recorre el último tramo
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mq.addEventListener('change', despierta);
}
