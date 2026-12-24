// Casa cortada por la mitad, de noche. Los aparatos son las fotos reales de la tienda; solo la casa está modelada.
const PASOS = [
  {"slug": "camara-de-seguridad-poe-5-mpx-ajax-bulletcam", "foto": "camara", "sitio": "En el patio", "nombre": "Cámara Ajax BulletCam de 5 Mpx", "precio": 159.95, "hace": "Ve de noche hasta 50 m, lleva inteligencia artificial y puede hacer saltar la alarma Ajax.", "x": -5.35, "y": 1.62, "alto": 0.5, "cx": -6.0, "efecto": "abanico", "giro": -0.95, "abre": 0.36, "zw": 5.2, "zh": 2.6},
  {"slug": "cerradura-inteligente-tedee-pro-silver-2025", "foto": "tedee", "sitio": "En la puerta", "nombre": "Cerradura inteligente Tedee Pro plata", "precio": 327.16, "hace": "Abre sin sacar las llaves. La batería aguanta hasta 10 meses por carga.", "x": 0.8, "y": 1.08, "z": 0.05, "alto": 0.36, "enPuerta": true, "zx": -2.32, "zy": 1.08, "cx": -2.55, "efecto": "ondas", "zw": 1.9},
  {"slug": "sensor-de-vibracion-puertas-y-ventanas-ajax-doorprotect-plus", "foto": "sensor", "sitio": "En la ventana", "nombre": "Sensor Ajax DoorProtect Plus", "precio": 43.95, "hace": "Avisa si abren la ventana, si la golpean, si vibra o si la inclinan.", "x": 1.36, "y": 1.78, "z": 0.14, "alto": 0.56, "cx": 0.85, "efecto": "ondas", "zw": 2.1},
  {"slug": "sensor-de-movimiento-con-camara-ajax-motioncam", "foto": "motion", "sitio": "En el salón", "nombre": "Detector Ajax MotionCam HDR", "precio": 104.95, "hace": "Detecta a quien entra y manda una foto para que veas qué ha pasado.", "x": 3.55, "y": 2.12, "alto": 0.62, "cx": 4.2, "efecto": "abanico", "giro": 0.42, "abre": 0.52, "zw": 4.6, "zh": 2.6},
  {"slug": "central-alarma-ajax-hub-2-4g", "foto": "hub", "sitio": "Sobre el aparador", "nombre": "Central Ajax Hub 2 (4G)", "precio": 227.95, "hace": "Recibe el aviso y te lo manda al móvil. Lleva doble SIM y batería por si cortan la luz.", "x": 7.3, "y": 1.38, "alto": 0.66, "efecto": "ondas", "zw": 3.4},
  {"slug": "sirena-exterior-alarma-ajax-streetsiren", "foto": "sirena", "sitio": "En la terraza", "nombre": "Sirena exterior Ajax StreetSiren", "precio": 97.95, "hace": "Suena en la calle a un máximo de 113 dB y avisa también con luz.", "x": 10.6, "y": 2.02, "alto": 0.66, "efecto": "sirena", "zw": 3.4}
];
const raiz = document.querySelector('[data-cs]');
const escena = raiz.querySelector('[data-escena]');
const N = PASOS.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const $ = s => raiz.querySelector(s);
const tope = (v, a, b) => Math.max(a, Math.min(b, v));
const euro = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
let actual = -1, irA = () => {};

function pintaFicha(i) {
  i = tope(i, 0, N - 1); if (i === actual) return; actual = i;
  const p = PASOS[i];
  $('[data-cs-sitio]').textContent = p.sitio;
  $('[data-cs-nombre]').textContent = p.nombre;
  $('[data-cs-hace]').textContent = p.hace;
  const a = $('[data-cs-ver]'); a.textContent = 'Ver por ' + euro(p.precio); a.href = 'producto/' + p.slug + '.html';
  $('[data-cs-paso="-1"]').disabled = i === 0; $('[data-cs-paso="1"]').disabled = i === N - 1;
}
raiz.querySelectorAll('[data-cs-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.csPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  const f = $('[data-cs-foto]'); f.hidden = false;
  f.innerHTML = [1, 3, 4].map(i => `<img src="assets/pieza3d/a-${PASOS[i].foto}.webp" alt="${PASOS[i].nombre}">`).join('');
  $('.cs-txt p').textContent = 'Pasa de un sitio a otro con los botones y mira qué aparato lo vigila y qué hace.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
pintaFicha(1);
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
const entre = (a, b) => a + azar() * (b - a);

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => {
    const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const M = (color, rough = .8, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...o });
  const pon = (g, m, x = 0, y = 0, z = 0, padre = S, som = true) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.castShadow = som; a.receiveShadow = true; padre.add(a); return a; };
  const caja = (w, h, d, m, x, y, z, p, s) => pon(new T.BoxGeometry(w, h, d), m, x, y, z, p, s);
  // caja de cantos redondeados, para muebles
  const blando = (w, h, d, rr = .06) => {
    const s = new T.Shape(), a = w / 2 - rr, b = h / 2 - rr, c = Math.min(rr, d / 2 - .001);
    const q = Math.max(.001, rr * .4), A = a + rr - c, B = b + rr - c;
    s.moveTo(-A + q, -B); s.lineTo(A - q, -B); s.quadraticCurveTo(A, -B, A, -B + q); s.lineTo(A, B - q); s.quadraticCurveTo(A, B, A - q, B);
    s.lineTo(-A + q, B); s.quadraticCurveTo(-A, B, -A, B - q); s.lineTo(-A, -B + q); s.quadraticCurveTo(-A, -B, -A + q, -B);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: 5, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * c) / 2); return g;
  };
  const suave = (w, h, d, m, x, y, z, rr, p) => pon(blando(w, h, d, rr), m, x, y, z, p);

  // medidas de la casa
  const X0 = -4.3, X1 = 9.05, H = 2.75, F = 3.1;

  // cielo, luna y lomas
  S.background = tex(lienzo(512, 1024, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#070e22'); d.addColorStop(.45, '#122547'); d.addColorStop(.72, '#2c4a78'); d.addColorStop(1, '#0a1226'); g.fillStyle = d; g.fillRect(0, 0, w, h); for (let i = 0; i < 60000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.006)' : 'rgba(0,0,0,.014)'; g.fillRect(azar() * w, azar() * h, 1, 1); } }));
  const lomas = pon(new T.PlaneGeometry(64, 8), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(lienzo(4096, 512, (g, w, h) => {
    for (const [base, alto, col, f] of [[210, 60, '#1c3358', 9], [290, 46, '#152a4c', 14], [360, 30, '#0e1d38', 21]]) {
      const y = x => base - alto * (Math.sin(x / w * f * 6.28 + base) * .6 + Math.sin(x / w * f * 14.7) * .28);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y(x)); g.lineTo(w, h); g.fill();
      if (base > 250) for (let i = 0; i < 260; i++) { const x = azar() * w, s = entre(4, 9) * (base / 300); g.beginPath(); g.ellipse(x, y(x) + entre(0, 60), s * 1.2, s, 0, 0, 7); g.fill(); }
    }
  })) }), 2, 1.9, -9, S, false); lomas.receiveShadow = false;
  const halo = tex(lienzo(256, 256, (g) => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }));
  const brillo = (x, y, z, s, col, op = .6, padre = S) => { const a = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: halo, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); a.position.set(x, y, z); a.renderOrder = 5; padre.add(a); return a; };

  // texturas
  const grano = (base, a, n = 9000) => lienzo(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; const s = entre(1, 7); g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * entre(.3, 1), azar() * 3, 0, 7); g.fill(); } });
  const relieve = tex(grano('#808080', .05), 3, 1.4, false), relieveFino = tex(grano('#808080', .1, 14000), 6, 3, false);
  const madera = (c1, c2, tablas, w = 1024, h = 1024) => lienzo(w, h, g => {
    const a = h / tablas;
    for (let i = 0; i < tablas; i++) { let x = -azar() * 500; while (x < w) { const l = entre(480, 820); g.fillStyle = azar() > .5 ? c1 : c2; g.fillRect(x, i * a, l, a);
      for (let k = 0; k < 26; k++) { const y = i * a + azar() * a; g.strokeStyle = `rgba(${azar() > .5 ? '30,14,4' : '255,215,165'},${entre(.03, .12)})`; g.lineWidth = entre(.6, 2.2); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + entre(-5, 5), x + l * .6, y + entre(-5, 5), x + l, y); g.stroke(); }
      g.fillStyle = 'rgba(12,5,0,.6)'; g.fillRect(x + l - 1.5, i * a, 3, a); x += l; } g.fillStyle = 'rgba(12,5,0,.6)'; g.fillRect(0, i * a, w, 2.5); }
  });
  const roble = tex(madera('#9b6a3f', '#8a5b34', 1), 1, 1), nogal = tex(madera('#6a4326', '#5c3920', 1), 1, 1);
  const barro = tex(lienzo(512, 512, (g, w) => { const a = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `hsl(${entre(14, 22)},${entre(40, 50)}%,${entre(34, 42)}%)`; g.fillRect(i * a, j * a, a, a); } for (let i = 0; i < 5000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,220,190,.07)' : 'rgba(40,10,0,.09)'; g.fillRect(azar() * w, azar() * w, entre(1, 4), entre(1, 4)); } g.strokeStyle = '#4b3226'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * a, 0); g.lineTo(i * a, w); g.moveTo(0, i * a); g.lineTo(w, i * a); g.stroke(); } }), 6, 3);
  const piedra = tex(lienzo(512, 512, (g, w) => { g.fillStyle = '#59606c'; g.fillRect(0, 0, w, w); const a = w / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `hsl(215,${entre(5, 11)}%,${entre(45, 55)}%)`; g.fillRect(i * a + 4 - (j % 2) * a / 2, j * a / 2 + 4, a - 8, a / 2 - 8); g.fillRect(i * a + 4 + w - (j % 2) * a / 2 - a, j * a / 2 + 4, a - 8, a / 2 - 8); } for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(azar() * w, azar() * w, entre(1, 3), entre(1, 3)); } }), 3, 2);

  // luces: luna, relleno y un foco que acompaña al que mira
  S.add(new T.HemisphereLight('#b4caf2', '#6a5548', 1.25));
  const foco = new T.SpotLight('#ffe6c8', 240, 30, .43, .9, 1.85); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 16; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 6;
  S.add(foco, foco.target);
  const lampara = (x, y, z, col, i, d = 5) => { const l = new T.PointLight(col, i, d, 1.7); l.position.set(x, y, z); S.add(l); return l; };

  // paredes del fondo, cada estancia con su color
  const enlucido = (c, m = {}) => M(c, .94, { bumpMap: relieve, bumpScale: 1.1, ...m });
  const blanco = M('#eef1f5', .55), corte = M('#f3f5f8', .7), zocalo = M('#f1f3f6', .5);
  const pared = (x0, x1, alto, mat, huecos = [], z = 0) => {
    const s = new T.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, alto); s.lineTo(x0, alto); s.closePath();
    for (const [a, b, c, d] of huecos) { const h = new T.Path(); h.moveTo(a, b); h.lineTo(a, d); h.lineTo(c, d); h.lineTo(c, b); h.closePath(); s.holes.push(h); }
    const g = new T.ExtrudeGeometry(s, { depth: .16, bevelEnabled: false });
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
    return pon(g, mat, 0, 0, z - .16);
  };
  const PU = [-3.1, .004, -2.1, 2.16], VE = [-.05, .95, 1.45, 2.2];
  pared(X0, -.9, H, enlucido('#c07f4d'), [PU]);
  pared(-.9, 2.2, H, enlucido('#4d78a8'), [VE]);
  pared(2.2, X1, H, enlucido('#3c6a73'));
  pared(-13, X0, 2.15, enlucido('#a8b4c6'), [], -.1);
  pared(X1, 17.4, 2.95, enlucido('#a8b4c6'), [], 0);
  for (const [a, b] of [[X0, PU[0] - .1], [PU[2] + .1, -.96], [-.84, 2.14], [2.26, X1]]) suave(b - a, .12, .035, zocalo, (a + b) / 2, .06, .015, .01);

  // suelos y forjado cortado
  const suelo = (x0, x1, mapa, rx, rough) => { const t = mapa.clone(); t.repeat.set(rx, rx * F / (x1 - x0)); t.needsUpdate = true; const a = pon(new T.PlaneGeometry(x1 - x0, F), M('#ffffff', rough, { map: t }), (x0 + x1) / 2, .001, F / 2, S, false); a.rotation.x = -Math.PI / 2; };
  const tarima = tex(madera('#a5744a', '#94643c', 7));
  suelo(X0, -.9, barro, 3, .62); suelo(-.9, 2.2, tarima, 1.3, .5); suelo(2.2, X1, tarima, 2.9, .5);
  suelo(-13, X0, piedra, 5, .95); suelo(X1, 17.4, piedra, 5, .95);
  caja(X1 - X0 + .2, .15, F + .16, corte, (X0 + X1) / 2, -.076, F / 2 - .08, S, false);
  caja(60, 3, F + .4, M('#2a3040', 1), 2, -1.655, F / 2 - .3, S, false);
  caja(8.8, .1, F + .1, M('#434a58', .9), -8.7, -.055, F / 2 - .1, S, false); caja(8.4, .1, F + .1, M('#434a58', .9), 13.25, -.055, F / 2 - .1, S, false);

  // tabiques con su hueco de paso, y muros de los extremos
  const tabique = (x, g, hueco) => {
    if (!hueco) { caja(g, H, F, corte, x, H / 2, F / 2 - .02); return; }
    caja(g, H, .95, corte, x, H / 2, .475); caja(g, H, .28, corte, x, H / 2, F - .16); caja(g, H - 2.15, F - 1.2, corte, x, (H + 2.15) / 2, .95 + (F - 1.23) / 2);
  };
  tabique(X0, .2, true); tabique(-.9, .12, true); tabique(2.2, .12, true); tabique(X1, .2, true);

  // cubierta: forjado, alero de tejas
  caja(X1 - X0 + .5, .2, F + .1, corte, (X0 + X1) / 2, H + .1, F / 2 - .1);
  const nT = Math.ceil((X1 - X0 + .6) / .235), gT = new T.CylinderGeometry(.128, .11, 1.1, 18, 1, true, 0, Math.PI); gT.rotateZ(Math.PI / 2); gT.rotateY(Math.PI / 2);
  const mT = M('#b4603a', .85, { side: T.DoubleSide, bumpMap: relieveFino, bumpScale: .5 }), O = new T.Object3D(), col = new T.Color();
  for (let f = 0; f < 2; f++) {
    const t = new T.InstancedMesh(gT, mT, nT); t.castShadow = t.receiveShadow = true;
    for (let i = 0; i < nT; i++) { O.position.set(X0 - .3 + (i + .5) * .235, H + .27 + f * .17, F - .3 - f * .62); O.rotation.set(.27, 0, entre(-.03, .03)); O.scale.setScalar(entre(.97, 1.04)); O.updateMatrix(); t.setMatrixAt(i, O.matrix); t.setColorAt(i, col.setHSL(entre(.045, .075), entre(.28, .4), entre(.42, .58))); }
    S.add(t);
  }
  { const g = new T.PlaneGeometry(X1 - X0 + .55, 1.5); const a = pon(g, M('#6b3520', 1, { side: T.DoubleSide }), (X0 + X1) / 2, H + .33, F - .8); a.rotation.x = -Math.PI / 2 + .27; }
  // remate de la tapia del patio
  { const n = Math.ceil(8.6 / .235), t = new T.InstancedMesh(new T.CylinderGeometry(.125, .125, .46, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), mT, n); for (let i = 0; i < n; i++) { O.position.set(X0 - .2 - i * .235, 2.16, -.16); O.rotation.set(.12, 0, 0); O.scale.setScalar(1); O.updateMatrix(); t.setMatrixAt(i, O.matrix); t.setColorAt(i, col.setHSL(entre(.045, .07), .34, entre(.42, .54))); } t.castShadow = true; S.add(t); }

  // plantas: hojas de verdad, una a una
  const gH = new T.PlaneGeometry(1, 1, 2, 3); { const p = gH.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5; p.setX(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, v * .86 + .1)) * .9); p.setZ(i, -v * v * .28 + Math.abs(p.getX(i)) * .25); p.setY(i, v); } gH.computeVertexNormals(); }
  const mH = M('#ffffff', .62, { side: T.DoubleSide });
  const hojas = (n, lugar, tam, tono) => { const t = new T.InstancedMesh(gH, mH, n); t.castShadow = t.receiveShadow = true; for (let i = 0; i < n; i++) { const p = lugar(i); O.position.set(p[0], p[1], p[2]); O.rotation.set(p[3] ?? entre(-1.4, 1.4), p[4] ?? entre(0, 6.28), entre(-.7, .7)); const s = entre(...tam); O.scale.set(s * (p[5] || .5), s, s); O.updateMatrix(); t.setMatrixAt(i, O.matrix); t.setColorAt(i, col.setHSL(entre(tono[0], tono[1]), entre(tono[2], tono[3]), entre(tono[4], tono[5]))); } S.add(t); return t; };
  const mBarro = M('#b9663f', .9, { bumpMap: relieveFino, bumpScale: .5 }), tierra = M('#2b1b12', 1);
  const maceta = (x, z, e = 1, mat = mBarro) => { const p = [[0, 0], [.17, 0], [.2, .05], [.255, .34], [.29, .35], [.29, .42], [.25, .42], [.235, .36], [0, .36]].map(q => new T.Vector2(q[0] * e, q[1] * e)); pon(new T.LatheGeometry(p, 40), mat, x, 0, z); const t = pon(new T.CircleGeometry(.235 * e, 24), tierra, x, .37 * e, z, S, false); t.rotation.x = -Math.PI / 2; };
  const arbol = (x, z, alto, radio, n, tono) => {
    maceta(x, z, 1.25); const c = new T.CatmullRomCurve3([new T.Vector3(x, .4, z), new T.Vector3(x + .05, alto * .5, z), new T.Vector3(x - .03, alto, z)]); pon(new T.TubeGeometry(c, 14, .035, 8), M('#5d4430', 1));
    hojas(n, () => { const a = entre(0, 6.28), b = Math.acos(entre(-1, 1)), q = radio * Math.cbrt(entre(.25, 1)); return [x + Math.sin(b) * Math.cos(a) * q, alto + .12 + Math.cos(b) * q * .92, z + Math.sin(b) * Math.sin(a) * q]; }, [.1, .19], tono);
  };
  arbol(-8.35, 1.0, 1.35, .52, 900, [.26, .33, .3, .5, .2, .42]);
  { const g = new T.SphereGeometry(.052, 14, 12), m = M('#ffb52e', .5); for (let i = 0; i < 11; i++) { const a = entre(0, 6.28); pon(g, m, -8.35 + Math.cos(a) * entre(.3, .5), entre(1.15, 1.8), 1 + Math.abs(Math.sin(a)) * .46); } }
  maceta(-4.95, .55, .95); hojas(90, i => [-4.95 + entre(-.08, .08), .38, .55 + entre(-.08, .08), entre(-.95, .95), i * 2.4, .14], [.45, .8], [.27, .33, .25, .4, .24, .42]);
  // buganvilla sobre la tapia
  hojas(620, () => { const u = azar(), x = -10.2 + u * 2.4; return [x + entre(-.1, .1), 2.2 - Math.abs(entre(-1, 1)) * (.35 + .75 * Math.sin(u * 3.1)) + .12, .03 + azar() * .2]; }, [.09, .16], [.27, .34, .35, .5, .2, .36]);
  hojas(760, () => { const u = azar(), x = -10.2 + u * 2.4; return [x + entre(-.1, .1), 2.26 - Math.abs(entre(-1, 1)) * (.3 + .8 * Math.sin(u * 3.1)) + .1, .1 + azar() * .24, , , .8]; }, [.07, .12], [.9, .94, .6, .78, .34, .55]);
  // farol del patio
  const hierro = M('#20242c', .5, { metalness: .5 }), luzCalida = new T.MeshBasicMaterial({ color: '#ffd38c', toneMapped: false });
  const farol = (x, y) => { caja(.05, .24, .05, hierro, x, y + .1, .04); caja(.04, .035, .2, hierro, x, y + .2, .12); caja(.17, .025, .17, hierro, x, y + .15, .22); caja(.1, .2, .1, luzCalida, x, y + .03, .22, S, false); caja(.14, .02, .14, hierro, x, y - .08, .22); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(.012, .22, .012, hierro, x + a * .062, y + .03, .22 + b * .062); brillo(x, y + .03, .32, 1.7, '#ff9d45', .5); lampara(x, y, .7, '#ffa552', 3.2, 4.5); };
  farol(-7.05, 1.78); farol(12.95, 1.72);

  // puerta de la calle, que se abre sola al llegar
  const marco = M('#e9edf2', .5), noche = new T.MeshBasicMaterial({ toneMapped: false, map: tex(lienzo(64, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#122447'); d.addColorStop(.6, '#3d659d'); d.addColorStop(.62, '#0d1a30'); d.addColorStop(1, '#0a1322'); g.fillStyle = d; g.fillRect(0, 0, w, h); })) });
  pon(new T.PlaneGeometry(1.5, 2.6), noche, -2.6, 1.15, -.5, S, false);
  caja(.1, 2.26, .24, marco, PU[0] - .04, 1.13, -.04); caja(.1, 2.26, .24, marco, PU[2] + .04, 1.13, -.04); caja(1.18, .1, .24, marco, -2.6, 2.21, -.04);
  const puerta = new T.Group(); puerta.position.set(PU[0] + .015, 0, .01); S.add(puerta);
  const mP = M('#ffffff', .5, { map: (() => { const t = nogal.clone(); t.rotation = Math.PI / 2; t.needsUpdate = true; return t; })() });
  caja(.97, 2.13, .055, mP, .485, 1.075, 0, puerta);
  for (const y of [.42, 1.68]) for (const x of [.27, .7]) { const m = pon(blando(.3, y > 1 ? .68 : .6, .03, .02), mP, x, y, .03, puerta); m.rotation.y = 0; }

  // aparador, espejo y alfombra del recibidor
  const mRoble = M('#ffffff', .5, { map: roble }), mNogal = M('#ffffff', .48, { map: nogal });
  suave(1.0, .05, .34, mRoble, -1.5, .82, .24, .012); for (const x of [-1.95, -1.05]) caja(.04, .8, .28, hierro, x, .4, .24);
  { const a = pon(new T.TorusGeometry(.3, .022, 12, 60), M('#c9a15a', .35, { metalness: .6 }), -1.5, 1.62, .03); const e = pon(new T.CircleGeometry(.29, 48), M('#8fa9c4', .12, { metalness: .5 }), -1.5, 1.62, .02, S, false); }
  { const p = [[0, 0], [.07, 0], [.1, .08], [.075, .2], [.035, .27], [.045, .31], [.035, .31]].map(q => new T.Vector2(...q)); pon(new T.LatheGeometry(p, 32), M('#2f66b8', .25), -1.2, .845, .24); hojas(16, i => [-1.2, 1.13, .24, entre(-.55, .55), i * 2.4, .3], [.16, .3], [.24, .3, .25, .4, .35, .5]); }
  const alfombra = (x, z, w, d, c1, c2) => { const a = pon(blando(w, d, .024, .01), M('#ffffff', 1, { map: tex(lienzo(512, 256, (g, W, Hh) => { g.fillStyle = c1; g.fillRect(0, 0, W, Hh); g.strokeStyle = c2; g.lineWidth = 9; g.strokeRect(24, 24, W - 48, Hh - 48); g.lineWidth = 3; g.strokeRect(40, 40, W - 80, Hh - 80); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(azar() * W, azar() * Hh, 3, 1); } })) }), x, .014, z, S, false); const u = a.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / w + .5, u.getY(i) / d + .5); a.rotation.x = -Math.PI / 2; };
  alfombra(-2.6, 1.55, 1.3, .85, '#7a2d25', '#e2b27a'); alfombra(4.35, 1.75, 2.9, 1.5, '#c9ccd1', '#36566e');

  // dormitorio: ventana con cortinas y cama
  pon(new T.PlaneGeometry(2.4, 2), noche, .7, 1.55, -.6, S, false); brillo(1.02, 1.92, -.55, .8, '#cfe0ff', .5); pon(new T.CircleGeometry(.09, 32), new T.MeshBasicMaterial({ color: '#f4f7ff', toneMapped: false }), 1.02, 1.92, -.54, S, false);
  const vw = VE[2] - VE[0], vh = VE[3] - VE[1], wx = (VE[0] + VE[2]) / 2, vy = (VE[1] + VE[3]) / 2;
  for (const s of [-1, 1]) { caja(.07, vh + .14, .22, marco, wx + s * vw / 2, vy, -.03); caja(vw + .14, .07, .22, marco, wx, vy + s * vh / 2, -.03); }
  caja(.06, vh, .08, marco, wx, vy, -.02); caja(vw + .3, .05, .26, marco, wx, VE[1] - .05, .05);
  for (const s of [-1, 1]) { caja(.045, vh, .05, marco, wx + s * .055, vy, .005); }
  pon(new T.PlaneGeometry(vw, vh), new T.MeshStandardMaterial({ color: '#8fb4e8', transparent: true, opacity: .12, roughness: .05, metalness: .4 }), wx, vy, -.03, S, false);
  const tela = M('#e6e9ee', .95, { side: T.DoubleSide });
  for (const s of [-1, 1]) { const g = new T.PlaneGeometry(.42, 2.05, 60, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * .035 * (1.1 - p.getY(i) * .2)); g.computeVertexNormals(); pon(g, tela, wx + s * (vw / 2 + .2), 1.37, .14); }
  { const b = pon(new T.CylinderGeometry(.016, .016, 2.55, 12), hierro, wx, 2.42, .14); b.rotation.z = Math.PI / 2; }
  const colcha = M('#dfe4ea', .95, { bumpMap: relieveFino, bumpScale: 1 }), manta = M('#e08a2c', .95, { bumpMap: relieveFino, bumpScale: 1.4 });
  suave(2.06, .28, 1.3, mRoble, .62, .22, .95, .03); suave(1.98, .26, 1.24, colcha, .62, .45, .95, .1); suave(.72, .07, 1.29, manta, 1.12, .565, .955, .03); suave(.5, .17, .8, M('#f6f8fa', .95), -.08, .64, .9, .08); suave(.1, .85, 1.34, mNogal, -.42, .45, .95, .03);

  // salón: sofá, lámpara, cuadro y mesa baja
  const sofa = M('#d8dce2', .96, { bumpMap: relieveFino, bumpScale: 1.3 }), coj = M('#e08a2c', .95, { bumpMap: relieveFino, bumpScale: 1.3 });
  suave(2.2, .3, .92, sofa, 4.35, .3, .66, .08); suave(2.2, .62, .26, sofa, 4.35, .62, .3, .1); for (const s of [-1, 1]) { suave(.24, .5, .94, sofa, 4.35 + s * 1.08, .45, .66, .1); suave(.94, .17, .72, sofa, 4.35 + s * .48, .52, .76, .07); }
  { const a = suave(.42, .42, .15, coj, 3.72, .76, .56, .07); a.rotation.set(-.25, .1, .12); const b = suave(.4, .4, .15, M('#2f66b8', .95), 5.0, .75, .56, .07); b.rotation.set(-.25, -.12, -.1); }
  for (const s of [-1, 1]) for (const z of [.3, 1.02]) pon(new T.CylinderGeometry(.022, .016, .16, 12), hierro, 4.35 + s * .98, .08, z);
  pon(new T.CylinderGeometry(.5, .5, .04, 56), mRoble, 4.6, .36, 1.95); for (let i = 0; i < 3; i++) { const a = i * 2.1; pon(new T.CylinderGeometry(.016, .012, .35, 10), hierro, 4.6 + Math.cos(a) * .32, .17, 1.95 + Math.sin(a) * .32); }
  { const a = suave(.3, .035, .21, M('#c9552d', .7), 4.5, .4, 1.92, .008); a.rotation.y = .3; pon(new T.CylinderGeometry(.045, .036, .09, 24), blanco, 4.85, .425, 2.0); }
  const pie = (x, z) => { pon(new T.CylinderGeometry(.14, .15, .025, 32), hierro, x, .013, z); pon(new T.CylinderGeometry(.012, .012, 1.5, 10), hierro, x, .76, z); pon(new T.CylinderGeometry(.13, .21, .27, 40, 1, true), new T.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffb765', emissiveIntensity: .95, side: T.DoubleSide, roughness: 1 }), x, 1.6, z, S, false); brillo(x, 1.55, z + .1, 2.1, '#ff9d45', .42); lampara(x, 1.5, z + .25, '#ffab5e', 5, 5); };
  pie(2.72, .5);
  // colgante del recibidor
  pon(new T.CylinderGeometry(.006, .006, .45, 6), hierro, -1.5, H - .22, 1.15); pon(new T.SphereGeometry(.13, 32, 20, 0, 6.3, 0, 1.75), new T.MeshStandardMaterial({ color: '#ffe6bf', emissive: '#ffbd70', emissiveIntensity: .95, side: T.DoubleSide }), -1.5, H - .52, 1.15, S, false); brillo(-1.5, H - .55, 1.3, 1.5, '#ff9d45', .4); lampara(-1.5, H - .75, 1.15, '#ffab5e', 4, 4.5);

  // rincón de la central: mueble, libros, planta
  suave(2.0, .5, .42, mNogal, 7.35, .43, .27, .02); for (const x of [6.88, 7.35, 7.82]) { const c = suave(.44, .4, .02, mNogal, x, .43, .49, .012); pon(new T.SphereGeometry(.014, 12, 10), M('#c9a15a', .3, { metalness: .7 }), x + .16, .43, .505); } for (const s of [-1, 1]) for (const z of [.12, .42]) caja(.035, .2, .035, hierro, 7.35 + s * .92, .1, z);
  { let x = 6.5; for (const [w, h, c] of [[.045, .27, '#e08a2c'], [.035, .24, '#e9edf2'], [.05, .29, '#2f66b8'], [.04, .25, '#8c3a2b'], [.045, .27, '#d9c9a5'], [.035, .23, '#24344d']]) { suave(w - .003, h, .19, M(c, .8), x, .685 + h / 2, .24, .004); x += w; } }
  { const p = [[0, 0], [.09, 0], [.115, .16], [.1, .17], [0, .15]].map(q => new T.Vector2(...q)); pon(new T.LatheGeometry(p, 36), blanco, 8.12, .682, .27); hojas(70, i => [8.12 + entre(-.03, .03), .83, .27, entre(-1.05, 1.05), i * 2.4, .34], [.22, .42], [.3, .36, .3, .45, .2, .36]); }
  // cuadro del salón
  suave(1.02, .7, .035, M('#1c222c', .5), 5.55, 1.72, .025, .008); pon(new T.PlaneGeometry(.94, .62), M('#ffffff', .8, { map: tex(lienzo(470, 310, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#f1b25d'); d.addColorStop(.6, '#f3dcb8'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#d9542b'; g.beginPath(); g.arc(330, 105, 38, 0, 7); g.fill(); [['#8a9a63', 190, 30], ['#6b7f4b', 225, 22], ['#4c6239', 262, 16]].forEach(([c, y, a], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y + Math.sin(x / 85 + k * 2) * a); g.lineTo(w, h); g.fill(); }); g.fillStyle = 'rgba(40,58,30,.8)'; for (let i = 0; i < 46; i++) { const f = i % 3; g.beginPath(); g.arc(entre(0, w), [212, 250, 290][f] + entre(-6, 10), 3 + f * 2, 0, 7); g.fill(); } })) }), 5.55, 1.72, .046, S, false);

  // terraza: silla, mesa y olivo
  arbol(13.6, .95, 1.4, .56, 900, [.22, .3, .12, .24, .34, .55]);
  { const mM = M('#d7dce3', .5, { metalness: .2 }); pon(new T.CylinderGeometry(.36, .36, .03, 40), mM, 10.05, .7, 1.35); pon(new T.CylinderGeometry(.025, .025, .7, 12), mM, 10.05, .35, 1.35); pon(new T.CylinderGeometry(.2, .22, .025, 32), mM, 10.05, .013, 1.35); suave(.48, .05, .46, coj, 10.85, .45, 1.2, .02); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(new T.CylinderGeometry(.014, .014, .45, 8), mM, 10.85 + a * .2, .225, 1.2 + b * .19); for (let i = 0; i < 5; i++) pon(new T.CylinderGeometry(.01, .01, .45, 8), mM, 10.67 + i * .09, .69, 1.0); const t = pon(new T.CylinderGeometry(.014, .014, .42, 8), mM, 10.85, .92, 1.0); t.rotation.z = Math.PI / 2; }

  // la sombra de quien pasa: ocho posturas de un paso
  const CU = 8, sombraT = tex(lienzo(384 * CU, 640, (g) => {
    g.filter = 'blur(7px)'; g.strokeStyle = g.fillStyle = '#000'; g.lineCap = g.lineJoin = 'round';
    for (let f = 0; f < CU; f++) {
      const a = f / CU * Math.PI * 2, cx = f * 384 + 192, cy = 330 + Math.abs(Math.cos(a)) * 6;
      const miembro = (x, y, l1, l2, q1, q2, w1, w2) => { const kx = x + Math.sin(q1) * l1, ky = y + Math.cos(q1) * l1, px = kx + Math.sin(q2) * l2, py = ky + Math.cos(q2) * l2; g.lineWidth = w1; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke(); g.lineWidth = w2; g.beginPath(); g.moveTo(kx, ky); g.lineTo(px, py); g.stroke(); return [px, py]; };
      for (const s of [0, Math.PI]) { const q = Math.sin(a + s) * .5, d = Math.max(0, Math.cos(a + s)) * .75; const [px, py] = miembro(cx, cy, 128, 132, q + .06, q - d, 54, 38); g.lineWidth = 32; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 34, py + 6 - d * 8); g.stroke(); miembro(cx + 6, cy - 176, 84, 78, -q * .8, -q * .8 + .5, 38, 30); }
      g.beginPath(); g.moveTo(cx - 36, cy + 8); g.quadraticCurveTo(cx - 50, cy - 130, cx - 36, cy - 192); g.quadraticCurveTo(cx + 8, cy - 218, cx + 46, cy - 188); g.quadraticCurveTo(cx + 52, cy - 90, cx + 32, cy + 8); g.fill();
      g.beginPath(); g.ellipse(cx + 22, cy - 242, 36, 43, .15, 0, 7); g.fill(); g.lineWidth = 26; g.beginPath(); g.moveTo(cx + 8, cy - 206); g.lineTo(cx + 14, cy - 222); g.stroke();
      g.lineWidth = 11; g.beginPath(); g.moveTo(cx + 30, cy - 262); g.lineTo(cx + 78, cy - 252); g.stroke();
    }
  }));
  sombraT.repeat.set(1 / CU, 1);
  const sombra = pon(new T.PlaneGeometry(1.35, 2.25), new T.MeshBasicMaterial({ map: sombraT, color: '#050a16', transparent: true, opacity: .62, depthWrite: false, toneMapped: false }), 0, 1.08, .2, S, false); sombra.receiveShadow = false; sombra.renderOrder = 1;

  // lo que «ve» cada aparato: abanico de luz u ondas
  const uT = { value: .35 };
  const zona = (tipo, w, h, color, extra = {}) => {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { t: uT, on: { value: 0 }, c: { value: new T.Color(color) }, giro: { value: extra.giro || 0 }, abre: { value: extra.abre || .5 }, asp: { value: w / h } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: tipo === 'abanico'
        ? 'varying vec2 v;uniform float t,on,giro,abre,asp;uniform vec3 c;void main(){vec2 p=vec2((v.x-.5)*asp,1.-v.y);float d=length(p),a=atan(p.x,p.y)-giro;float e=1.-smoothstep(abre*.86,abre,abs(a));float f=smoothstep(on*1.05,on*1.05-.12,d)*(1.-smoothstep(.55,1.,d));float l=.5+.5*smoothstep(.93,1.,sin((d*5.-t*.5)*6.283));float k=e*f*(.42*l+.13)+smoothstep(.03,0.,abs(abs(a)-abre*.92))*f*.35;gl_FragColor=vec4(c*k*on,k);}'
        : 'varying vec2 v;uniform float t,on;uniform vec3 c;void main(){float d=length(v-.5)*2.;float k=0.;for(int i=0;i<3;i++){float r=fract(t*.32+float(i)/3.);k+=smoothstep(.045,0.,abs(d-r))*(1.-r)*smoothstep(.08,.24,r);}k+=.16*(1.-smoothstep(0.,.75,d));k*=1.-smoothstep(.8,1.,d);gl_FragColor=vec4(c*k*on,k);}' });
    const a = new T.Mesh(new T.PlaneGeometry(w, h), m); a.renderOrder = 3; a.visible = false; S.add(a); return a;
  };

  // aparatos: su foto recortada, con su sombra sobre la pared
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(PASOS.map(p => carga.loadAsync(new URL('./a-' + p.foto + '.webp', import.meta.url).href)));
  const AZUL = '#3d8bff', NARANJA = '#ff7a1a';
  const cosas = PASOS.map((p, i) => {
    const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const im = t.image, alto = p.alto, ancho = alto * im.width / im.height, g = new T.Group();
    const padre = p.enPuerta ? puerta : S; g.position.set(p.x, p.y, p.z || .1); padre.add(g);
    const W = 256, Hs = Math.round(W * im.height / im.width), bo = 40;
    const st = tex(lienzo(W + bo * 2, Hs + bo * 2, c => { c.filter = 'blur(11px)'; c.drawImage(im, bo, bo, W, Hs); c.filter = 'none'; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#000'; c.fillRect(0, 0, W + bo * 2, Hs + bo * 2); }));
    const s = new T.Mesh(new T.PlaneGeometry(ancho * (W + bo * 2) / W, alto * (Hs + bo * 2) / Hs), new T.MeshBasicMaterial({ map: st, transparent: true, opacity: .55, depthWrite: false, toneMapped: false }));
    s.renderOrder = 4; g.add(s);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, depthWrite: false });
    const malla = new T.Mesh(new T.PlaneGeometry(ancho, alto), m); malla.renderOrder = 6; malla.userData.i = i; g.add(malla);
    const e = p.efecto, col = e === 'sirena' ? NARANJA : AZUL;
    const z = e === 'abanico' ? zona('abanico', p.zw || 3.4, p.zh || 2.5, col, { giro: p.giro, abre: p.abre }) : zona('ondas', p.zw || 2, p.zw || 2, col);
    z.position.set(p.zx ?? p.x, e === 'abanico' ? p.y - (p.zh || 2.5) / 2 : (p.zy ?? p.y), .26);
    return { p, g, s, m, malla, z, e, k: 0 };
  });
  const luzSirena = lampara(PASOS[N - 1].x, PASOS[N - 1].y, .9, NARANJA, 0, 7);

  // recorrido: u va de 0 a N-1; la cámara sigue la sombra
  const XS = PASOS.map(p => p.cx ?? p.x), gris = new T.Color('#8a94a6'), claro = new T.Color('#ffffff');
  const xDe = u => { u = tope(u, 0, N - 1); const i = Math.min(N - 2, Math.floor(u)), f = u - i; return XS[i] + (XS[i + 1] - XS[i]) * f; };
  let u = 1, meta = 1, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, dist = 11, pasoPx = 400, angP = 0;
  const fuera = v => v < 0 ? v * .3 : v > N - 1 ? N - 1 + (v - N + 1) * .3 : v; // un poco de tope elástico en las puntas
  function coloca(dt, q) {
    const x = xDe(u) + (u < 0 ? u * 3 : u > N - 1 ? (u - N + 1) * 3 : 0);
    cam.position.set(x + (movil ? 0 : .25), 1.75, dist); cam.lookAt(x, 1.5, 0); cam.updateMatrixWorld();
    foco.position.set(x + 2.4, 3.0, 11.2); foco.target.position.set(x, 1.25, .3);
    const sx = x - (movil ? .75 : 1.25); sombra.position.x = sx; sombraT.offset.x = (((Math.floor(sx * 3.4) % CU) + CU) % CU) / CU;
    let mueve = false;
    cosas.forEach((c, i) => {
      const obj = Math.abs(u - i) < .5 ? 1 : 0; const kk = q ? obj : c.k + (obj - c.k) * (1 - Math.exp(-dt * 7)); c.k = Math.abs(obj - kk) < .003 ? obj : kk; if (c.k !== obj) mueve = true;
      const k = c.k, esc = 1 + k * (movil ? .25 : .5); c.g.scale.setScalar(esc); c.g.position.z = (c.p.z || .1) + k * .1;
      c.s.position.set(.03 + k * .035, -.045 - k * .05, -.012); c.s.material.opacity = .6 - k * .12;
      c.m.color.copy(gris).lerp(claro, k); c.z.visible = k > .01; c.z.material.uniforms.on.value = k;
    });
    const pk = cosas.find(c => c.p.enPuerta)?.k || 0; if (pk !== angP) { angP = pk; puerta.rotation.y = -pk * .42; r.shadowMap.needsUpdate = true; }
    luzSirena.intensity = cosas[N - 1].k * (q ? 9 : 7 + 4 * Math.sin(reloj * 2.6));
    pintaFicha(Math.round(u)); return mueve;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = 26; dist = movil ? 9.4 : 14.2 * Math.max(1, .661 * h / (h - 305)); if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, 0, h * .004, w, h); cam.updateProjectionMatrix();
    const anchoVisto = 2 * dist * Math.tan(cam.fov * Math.PI / 360) * cam.aspect; pasoPx = Math.min(w * .52, 3.3 / anchoVisto * w);
    coloca(0, true); r.shadowMap.needsUpdate = true; despierta();
  }
  let ux = 9;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real);
    if (antes && !arrastra && u === meta && !activo && real < .03 && !quieto()) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; const q = quieto(); if (!q) { reloj += dt; uT.value = reloj; } mideRitmo(real);
    u = q ? meta : u + (meta - u) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - u) < .0006) u = meta;
    activo = coloca(dt, q);
    if (Math.abs(u - ux) > .0005) { ux = u; r.shadowMap.needsUpdate = true; }
    r.render(S, cam);
    if (u !== meta || activo || !q && !lento) despierta(); else antes = 0;
  }
  let activo = false, nR = 0, sR = 0, lento = false, arranque = 0;
  // si el equipo va justo, deja quieto lo que no se toca y baja algo la resolución sin verse borroso; los dos primeros segundos no cuentan
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); foco.shadow.mapSize.set(1024, 1024); foco.shadow.map?.dispose(); foco.shadow.map = null; medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = tope(Math.round(meta) + d, 0, N - 1); despierta(); };

  // arrastre: la casa sigue al ratón o al dedo; un toque en un aparato lleva a él o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, px = 0, pt = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = px = e.clientX; y0 = e.clientY; pt = performance.now(); vx = 0; m0 = meta = u;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - px) / Math.max(8, t - pt) * .4; px = e.clientX; pt = t;
    meta = fuera(m0 - (e.clientX - x0) / pasoPx); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const o = lanza.intersectObjects(cosas.map(c => c.malla))[0]; meta = tope(Math.round(m0), 0, N - 1);
      if (o) { const i = o.object.userData.i; if (i === meta) { location.href = 'producto/' + PASOS[i].slug + '.html'; return; } meta = i; }
    } else {
      const de = Math.round(m0), dx = -(e.clientX - x0), imp = performance.now() - pt < 90 ? -vx * 160 / pasoPx : 0; let f = Math.round(meta + imp);
      if (f === de && Math.abs(dx) > pasoPx * .22) f = de + Math.sign(dx); // con un gesto claro siempre se avanza una estancia
      meta = tope(f, 0, N - 1);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) u = 0; // al llegar, la cámara entra desde el patio
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
