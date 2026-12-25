// Molino de aceite de piedra. Las botellas son las fotos reales de la tienda; solo el escenario está modelado.
const PASOS = [
  ['La recogida', 'La aceituna se transporta el mismo día que se recoge, sin salir de la finca.'],
  ['La molienda', 'La piedra rompe la aceituna. En la almazara móvil lo hacen unos martillos, siempre en frío.'],
  ['El batido', 'La masa se bate despacio, 90 minutos como mucho y sin pasar de 28 ºC.'],
  ['Sale el aceite', 'Una centrifugadora separa el aceite de la masa y del agua de la propia aceituna.'],
  ['Filtrado y a la botella', 'Se filtra con placas para quitar las últimas impurezas. Y ya está listo.']
];
const N = PASOS.length;
const raiz = document.querySelector('[data-ml]'), escena = raiz.querySelector('[data-escena]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = d => pinta(actual + d);
function pinta(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  raiz.querySelector('[data-ml-nombre]').textContent = PASOS[i][0];
  raiz.querySelector('[data-ml-dato]').textContent = PASOS[i][1];
  raiz.querySelector('[data-ml-img]').src = 'assets/pieza3d/paso' + i + '.webp';
}
raiz.querySelectorAll('[data-ml-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mlPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.style.display = 'none'; raiz.querySelector('[data-ml-foto]').hidden = false;
  raiz.querySelector('.ml-txt p').textContent = 'Sigue con los botones el camino de la aceituna. Hoy lo hacemos con una almazara móvil, en tu finca.';
  irA = d => pinta(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    for (let i = 1; i < N; i++) new Image().src = 'assets/pieza3d/paso' + i + '.webp';
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + azar() * (b - a);
const paso = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.24;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  // sin tarjeta gráfica de verdad se aligera el decorado, no la nitidez
  const gl2 = r.getContext(), inf = gl2.getExtension('WEBGL_debug_renderer_info');
  const flojo = !!inf && /swiftshader|llvmpipe|software/i.test(gl2.getParameter(inf.UNMASKED_RENDERER_WEBGL));
  if (flojo) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; }
  const ani = flojo ? 1 : Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 120), V = (x, y, z) => new T.Vector3(x, y, z);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const malla = (g, m, x = 0, y = 0, z = 0, padre = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };

  // cielo de última hora de la tarde, que también se refleja en el aceite
  const cielo = lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h);
    [[0, '#4f6a72'], [.26, '#8c9b8f'], [.4, '#dcb980'], [.485, '#f3c486'], [.5, '#c39a62'], [.53, '#4a4a26'], [1, '#262a14']].forEach(([a, c]) => d.addColorStop(a, c));
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) { const x = azar() * w, y = h * entre(.3, .45), a = entre(60, 190), q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, 'rgba(255,226,180,.17)'); q.addColorStop(1, 'rgba(255,226,180,0)'); g.save(); g.translate(x, y); g.scale(1, .1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, a, 0, 7); g.fill(); g.restore(); }
  });
  const tCielo = tex(cielo); tCielo.mapping = T.EquirectangularReflectionMapping;
  const amb = new T.Scene(); amb.add(new T.Mesh(new T.SphereGeometry(20, 48, 24), new T.MeshBasicMaterial({ map: tex(cielo), side: T.BackSide })));
  for (const [x, y, z, a, b, c] of [[-7, 7, 6, 5, 4, 9], [8, 9, 1, 3, 5, 3]]) { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color('#ffdba6').multiplyScalar(c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); amb.add(m); }
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(amb, .02).texture; S.environmentIntensity = .55; pm.dispose();
  S.background = tCielo; S.fog = new T.Fog('#c9a571', 16, 62);
  S.add(new T.HemisphereLight('#cfd9d2', '#5a4a22', .7));
  const sol = new T.DirectionalLight('#ffdcae', 3.5); sol.position.set(-6.5, 7, 5.5); sol.target.position.set(.6, .4, 0); sol.castShadow = true;
  sol.shadow.mapSize.set(flojo ? 1024 : 2048, flojo ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -5, near: 1, far: 24 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .025; sol.shadow.radius = 4;
  S.add(sol, sol.target);

  // piedra, madera y tierra
  const grano = (base, claro, oscuro, n = 26000) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, a = entre(30, 150), q = g.createRadialGradient(x, y, 0, x, y, a), c = azar() > .5 ? claro : oscuro; q.addColorStop(0, `rgba(${c},.13)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - a, y - a, 2 * a, 2 * a); }
    for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${azar() > .5 ? claro : oscuro},${entre(.06, .3)})`; const s = entre(.6, 2.6); g.fillRect(azar() * w, azar() * h, s, s); }
  };
  const cPiedra = lienzo(1024, 1024, grano('#97907f', '232,226,210', '54,50,42'));
  const cSillar = lienzo(2048, 512, (g, w, h) => {
    grano('#98896f', '232,216,186', '54,44,32', 40000)(g, w, h);
    for (let f = 0; f < 3; f++) { let x = -azar() * 160; const y = f * h / 3; while (x < w) { const l = entre(150, 270); g.fillStyle = `rgba(${azar() > .5 ? '255,238,204' : '40,30,18'},${entre(.03, .17)})`; g.fillRect(x, y, l, h / 3); g.fillStyle = 'rgba(38,29,18,.75)'; g.fillRect(x + l - 4, y, 7, h / 3); g.fillStyle = 'rgba(255,240,208,.25)'; g.fillRect(x + 3, y + 5, l - 8, 3); x += l; } g.fillStyle = 'rgba(38,29,18,.8)'; g.fillRect(0, y - 4, w, 8); }
  });
  const cMadera = lienzo(1024, 256, (g, w, h) => {
    g.fillStyle = '#7d664b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(${azar() > .5 ? '40,29,18' : '206,176,136'},${entre(.05, .24)})`; g.lineWidth = entre(.6, 2.6); const y = azar() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + entre(-7, 7), w * .6, y + entre(-7, 7), w, y); g.stroke(); }
  });
  const piedra = (rx, ry, color = '#ffffff') => new T.MeshStandardMaterial({ map: tex(cPiedra, rx, ry), bumpMap: tex(cPiedra, rx, ry, false), bumpScale: 1.6, roughness: .9, color });
  const madera = (rx = 1, ry = 1, color = '#ffffff') => new T.MeshStandardMaterial({ map: tex(cMadera, rx, ry), bumpMap: tex(cMadera, rx, ry, false), bumpScale: 1.2, roughness: .72, color });
  const hierro = new T.MeshStandardMaterial({ color: '#4c4640', roughness: .5, metalness: .8 });

  const cTierra = lienzo(1024, 1024, grano('#93805c', '226,206,164', '70,58,34', 34000));
  const gs = new T.PlaneGeometry(130, 130, 130, 130), ps = gs.attributes.position;
  const altura = (x, z) => { const d = Math.hypot(x, z), k = paso(8, 26, d); return k * (1.4 + Math.sin(x * .13 + 1) * 1.5 + Math.sin(z * .1 + x * .06) * 1.2) * paso(6, -14, z) + paso(24, 52, d) * 4.6 * (1 + .5 * Math.sin(x * .09 + 2)) * paso(0, -24, z); };
  for (let i = 0; i < ps.count; i++) ps.setZ(i, altura(ps.getX(i), -ps.getY(i)));
  gs.computeVertexNormals();
  const suelo = malla(gs, new T.MeshLambertMaterial({ map: tex(cTierra, 26, 26), emissive: '#3a3226' })); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false;

  // olivos: tronco retorcido y miles de hojas
  const rama = tex(lienzo(256, 256, (g, w) => {
    g.translate(w / 2, w); g.strokeStyle = '#6d6a45'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -120, 0, -232); g.stroke();
    for (let i = 0; i < 26; i++) { const y = -22 - i * 8.2, s = i % 2 ? 1 : -1, c = 96 + azar() * 62; g.save(); g.translate(5, y); g.rotate(s * entre(.5, 1.1)); g.fillStyle = `rgb(${c | 0},${c * 1.1 | 0},${c * .72 | 0})`; g.beginPath(); g.ellipse(0, -42, 8.5, 42, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(226,232,196,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -78); g.stroke(); g.restore(); }
  }));
  const mHoja = new T.MeshLambertMaterial({ map: rama, alphaTest: .45, side: T.DoubleSide, color: '#f2f4e2', emissive: '#5c6440', emissiveMap: rama });
  const mTronco = piedra(2, 3, '#8a7760'), gHoja = new T.PlaneGeometry(.42, .42); gHoja.translate(0, .2, 0);
  const O = new T.Object3D(), Cc = new T.Color();
  function olivo(x, z, e, hojas) {
    if (flojo) hojas = hojas * .5 | 0;
    const G = new T.Group(); G.position.set(x, altura(x, z) - .05, z); G.scale.setScalar(e); S.add(G);
    const copas = [];
    for (let b = 0; b < 5; b++) {
      const a = b * 1.257 + entre(-.3, .3), l = entre(.8, 1.35), fin = V(Math.cos(a) * l, entre(2.1, 2.9), Math.sin(a) * l);
      const c = new T.CatmullRomCurve3([V(Math.cos(a) * .16, 0, Math.sin(a) * .16), V(Math.cos(a + 1.2) * .13, .55, Math.sin(a + 1.2) * .13), V(Math.cos(a + .5) * .3, 1.15, Math.sin(a + .5) * .3), fin]);
      const g = new T.TubeGeometry(c, 22, .17, 9), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const s = Math.floor(i / 10) / 22, q = c.getPointAt(Math.min(1, s)), k = 1.35 - s * 1.1 + Math.sin(i * 2.7) * .1 + (s < .12 ? (.12 - s) * 4 : 0); p.setXYZ(i, q.x + (p.getX(i) - q.x) * k, q.y + (p.getY(i) - q.y) * k, q.z + (p.getZ(i) - q.z) * k); }
      g.computeVertexNormals(); malla(g, mTronco, 0, 0, 0, G);
      copas.push([fin, entre(.75, 1)]); copas.push([V(fin.x * .4 + entre(-.4, .4), entre(2.7, 3.3), fin.z * .4 + entre(-.4, .4)), entre(.65, .9)]);
    }
    const I = new T.InstancedMesh(gHoja, mHoja, hojas); I.castShadow = true; I.receiveShadow = true;
    for (let i = 0; i < hojas; i++) {
      const [c, R] = copas[i % copas.length], a = azar() * 6.283, u = entre(-1, 1), rr = R * (.45 + .6 * Math.cbrt(azar())), s = Math.sqrt(1 - u * u), d = V(Math.cos(a) * s, u * .72, Math.sin(a) * s);
      O.position.copy(c).addScaledVector(d, rr); O.quaternion.setFromUnitVectors(V(0, 1, 0), d.add(V(entre(-.7, .7), entre(-.5, .6), entre(-.7, .7))).normalize()); O.rotateY(azar() * 6); O.scale.setScalar(entre(.7, 1.25)); O.updateMatrix(); I.setMatrixAt(i, O.matrix);
      I.setColorAt(i, Cc.setHSL(entre(.17, .22), entre(.12, .3), .42 + .22 * (rr / R) * (.6 + .4 * u) + entre(-.05, .08)));
    }
    G.add(I); return G;
  }
  olivo(-3.9, -3.4, 1.35, 2600); olivo(4.7, -4.2, 1.5, 2600); olivo(1, -9.5, 1.3, 1400); olivo(8.6, -9, 1.3, 1200); olivo(-7.5, -9.5, 1.4, 1200);
  // hileras lejanas, como en la etiqueta de su aceite
  const gl = new T.IcosahedronGeometry(1, 2), pl = gl.attributes.position;
  for (let i = 0; i < pl.count; i++) { const x = pl.getX(i), y = pl.getY(i), z = pl.getZ(i), k = 1 + .13 * Math.sin(x * 9 + y * 4) * Math.sin(z * 8 + y * 7) + .07 * Math.sin(x * 21 + z * 17); pl.setXYZ(i, x * k, y * k * .8, z * k); } { const nl = gl.attributes.normal; for (let i = 0; i < pl.count; i++) { const v = V(pl.getX(i), pl.getY(i), pl.getZ(i)).normalize(); nl.setXYZ(i, v.x, v.y, v.z); } }
  const lej = []; for (let f = 0; f < 15; f++) for (let c = -20; c <= 20; c++) { const x = c * 2.5 + f * .9 % 2 + entre(-.25, .25), z = -14 - f * 2.7 + entre(-.25, .25); if (Math.abs(x) > 9 - z * .62) continue; lej.push([x, z]); }
  const L = new T.InstancedMesh(gl, new T.MeshLambertMaterial({ color: '#ffffff' }), lej.length);
  lej.forEach(([x, z], i) => { const e = entre(.62, .95); O.position.set(x, altura(x, z) + e * .95 + .25, z); O.rotation.set(0, azar() * 6, 0); O.scale.setScalar(e * .8); O.updateMatrix(); L.setMatrixAt(i, O.matrix); L.setColorAt(i, Cc.setHSL(entre(.18, .22), .3, entre(.07, .11))); }); S.add(L);
  const gh2 = new T.PlaneGeometry(1, 1), POR = flojo ? 16 : 34, hl = new T.InstancedMesh(gh2, mHoja, lej.length * POR), tl = new T.InstancedMesh(new T.CylinderGeometry(.09, .16, 1, 7), mTronco, lej.length); hl.receiveShadow = false;
  lej.forEach(([x, z], i) => {
    const m = new T.Matrix4(), e = V(0, 0, 0), y = altura(x, z); L.getMatrixAt(i, m); e.setFromMatrixScale(m).multiplyScalar(1.25);
    O.position.set(x, y + .35, z); O.rotation.set(0, i, entre(-.12, .12)); O.scale.setScalar(1); O.updateMatrix(); tl.setMatrixAt(i, O.matrix);
    for (let k = 0; k < POR; k++) {
      const a = azar() * 6.283, u = entre(-.75, 1), t = Math.sqrt(1 - u * u), d = V(Math.cos(a) * t, u * .8, Math.sin(a) * t);
      O.position.set(x, y + e.x * .95 + .25, z).addScaledVector(d, e.x * .85); O.quaternion.setFromUnitVectors(V(0, 1, 0), V(d.x + entre(-.8, .8), d.y + entre(-.5, .6), d.z + entre(-.8, .8)).normalize()); O.rotateY(azar() * 6); O.scale.setScalar(entre(.7, 1.05)); O.updateMatrix(); hl.setMatrixAt(i * POR + k, O.matrix);
      hl.setColorAt(i * POR + k, Cc.setHSL(entre(.18, .22), entre(.12, .26), .34 + .2 * u + entre(-.05, .06)));
    }
  }); S.add(hl, tl);
  // hierba seca y piedrecitas
  const brizna = tex(lienzo(128, 128, (g, w) => { for (let i = 0; i < 26; i++) { g.strokeStyle = `hsl(${entre(42, 68)},${entre(28, 45)}%,${entre(34, 60)}%)`; g.lineWidth = entre(1.5, 3); const x = entre(38, 90); g.beginPath(); g.moveTo(x, w); g.quadraticCurveTo(x + entre(-8, 8), 70, x + entre(-40, 40), entre(8, 50)); g.stroke(); } }));
  const gh = new T.PlaneGeometry(.5, .36); gh.translate(0, .17, 0); const H = new T.InstancedMesh(gh, new T.MeshLambertMaterial({ map: brizna, alphaTest: .35, side: T.DoubleSide, emissive: '#6a6248', emissiveMap: brizna }), 900); H.receiveShadow = true;
  for (let i = 0; i < 900; i++) { let x, z; do { x = entre(-13, 13); z = entre(-13, 5); } while (Math.hypot(x, z) < 2.7 || (x > 1.2 && x < 4.6 && z > 0 && z < 4) || (Math.abs(x) < 1 && z > 1.5)); O.position.set(x, altura(x, z), z); O.rotation.set(0, azar() * 6, 0); O.scale.setScalar(entre(.5, 1.25)); O.updateMatrix(); H.setMatrixAt(i, O.matrix); } S.add(H);

  // pila del molino
  const RB = 2.05, SUELO = .62;
  const muro = malla(new T.CylinderGeometry(RB, RB + .08, .8, 96, 1, true), new T.MeshStandardMaterial({ map: tex(cSillar, 2, 1), bumpMap: tex(cSillar, 2, 1, false), bumpScale: 3, roughness: .92 }), 0, .4, 0);
  const aro = [[1.76, SUELO - .02], [1.79, .8], [1.83, .84], [2.06, .85], [2.12, .82], [2.12, .72], [2.04, .68]].reverse().map(p => new T.Vector2(...p));
  malla(new T.LatheGeometry(aro, 96), piedra(8, .6));
  const solera = malla(new T.CircleGeometry(1.8, 72), piedra(2, 2, '#c9bda6'), 0, SUELO, 0); solera.rotation.x = -Math.PI / 2;
  malla(new T.CylinderGeometry(.34, .42, .22, 40), piedra(1, .4), 0, SUELO + .1, 0);

  // aceitunas y masa
  const q0 = [], gA = new T.SphereGeometry(.062, 14, 10); gA.scale(1, 1.28, 1);
  const mA = new T.MeshPhysicalMaterial({ roughness: .34, clearcoat: .5, clearcoatRoughness: .3 });
  const NA = 1500, A = new T.InstancedMesh(gA, mA, NA); A.castShadow = A.receiveShadow = true; A.frustumCulled = false; S.add(A);
  for (let i = 0; i < NA; i++) {
    const a = azar() * 6.283, d = Math.sqrt(entre(.46 ** 2, 1.7 ** 2)), capa = i % 3;
    q0.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, y: SUELO + .05 + capa * .062 + azar() * .02, r: [azar() * 6, azar() * 6, azar() * 6], c: azar(), e: entre(.85, 1.15) });
    const t = azar(); Cc.setHSL(t < .55 ? entre(.185, .22) : t < .8 ? entre(.09, .14) : entre(.86, .93), t < .55 ? .55 : .35, t < .55 ? entre(.26, .36) : entre(.12, .2)); A.setColorAt(i, Cc);
  }
  const gM = new T.RingGeometry(.36, 1.775, 120, 18), pM = gM.attributes.position, base = [];
  for (let i = 0; i < pM.count; i++) { const x = pM.getX(i), y = pM.getY(i), a = Math.atan2(y, x), d = Math.hypot(x, y); base.push([x, y, a, d]); }
  const cMasa = lienzo(1024, 1024, grano('#cfcfcf', '255,255,255', '60,60,40', 60000));
  const mM = new T.MeshPhysicalMaterial({ map: tex(cMasa, .8, .8), bumpMap: tex(cMasa, .8, .8, false), bumpScale: 5, roughness: .55, clearcoat: .35, clearcoatRoughness: .45 });
  const masa = malla(gM, mM); masa.rotation.x = -Math.PI / 2; masa.castShadow = false;
  const cVerde = new T.Color('#5c5a1e'), cOro = new T.Color('#a59a2c'), cFin = new T.Color('#7d6f34');

  // eje, viga y dos piedras cónicas
  const giro = new T.Group(); giro.position.y = SUELO; S.add(giro);
  malla(new T.CylinderGeometry(.13, .15, 2.15, 28), madera(1, 2), 0, 1.1, 0, giro);
  for (const y of [.42, 1.72, 2.1]) malla(new T.CylinderGeometry(.158, .158, .07, 28), hierro, 0, y, 0, giro);
  const R1 = .27, R2 = .66, LARGO = .98, alfa = Math.atan((R2 - R1) / LARGO), ruedas = [];
  const pc = [[0, -LARGO / 2], [R1 - .03, -LARGO / 2], [R1, -LARGO / 2 + .03], [R2, LARGO / 2 - .04], [R2 - .04, LARGO / 2], [.13, LARGO / 2], [.11, LARGO / 2 + .015], [0, LARGO / 2 + .015]].map(p => new T.Vector2(...p));
  const gR = new T.LatheGeometry(pc, 72), mR = piedra(5, 1.4, '#c9c8c0');
  // estrías de la piedra, para que se note el giro
  const estrias = lienzo(1024, 512, (g, w, h) => { g.drawImage(cPiedra, 0, 0, w, h); for (let i = 0; i < 14; i++) { const x = (i + .5) * w / 14; g.strokeStyle = 'rgba(44,36,24,.5)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 34, h); g.stroke(); g.strokeStyle = 'rgba(255,244,214,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 7, 0); g.lineTo(x + 41, h); g.stroke(); } });
  mR.map = tex(estrias); mR.bumpMap = tex(estrias, 1, 1, false); mR.bumpScale = 3;
  for (const s of [0, Math.PI]) {
    const brazo = new T.Group(); brazo.rotation.y = s; giro.add(brazo);
    const eje = new T.Group(); eje.rotation.z = alfa; brazo.add(eje);
    const dist = R1 / Math.tan(alfa) + LARGO / 2 - .02, sube = .05; eje.position.y = sube;
    const rueda = new T.Group(); rueda.rotation.z = -Math.PI / 2; rueda.position.x = dist; eje.add(rueda);
    const gira = new T.Group(); rueda.add(gira); malla(gR, mR, 0, 0, 0, gira);
    for (let k = 0; k < 4; k++) { const p = malla(new T.BoxGeometry(.05, .03, .3), hierro, Math.sin(k * 1.571) * .24, LARGO / 2 + .02, Math.cos(k * 1.571) * .24, gira); p.rotation.y = k * 1.571; }
    malla(new T.CylinderGeometry(.045, .045, LARGO + .72, 16), hierro, 0, -.05, 0, rueda); malla(new T.CylinderGeometry(.09, .09, .06, 6), hierro, 0, LARGO / 2 + .16, 0, rueda);
    ruedas.push(gira);
  }
  const viga = malla(new T.BoxGeometry(5.3, .15, .17), madera(3, .6, '#d9cdbb'), .55, 1.42, 0, giro); viga.rotation.y = .0;
  for (const x of [-1.55, 1.55]) { malla(new T.BoxGeometry(.09, .62, .1), madera(.4, .3), x, 1.18, 0, giro); malla(new T.BoxGeometry(.13, .18, .2), hierro, x, 1.42, 0, giro); }
  // tolva de madera arriba, con aceitunas
  const tolva = malla(new T.CylinderGeometry(.62, .2, .46, 4, 1, true), new T.MeshStandardMaterial({ map: tex(cMadera, 3, 1), roughness: .75, side: T.DoubleSide }), 0, 2.38, 0, giro); tolva.rotation.y = Math.PI / 4;
  const borde = malla(new T.TorusGeometry(.62, .025, 6, 4), madera(4, .3), 0, 2.61, 0, giro); borde.rotation.set(Math.PI / 2, 0, Math.PI / 4 * 0);
  const tA = new T.InstancedMesh(gA, mA, 110); tA.castShadow = true; for (let i = 0; i < 110; i++) { O.position.set(entre(-.33, .33), 2.5 + azar() * .1, entre(-.33, .33)); O.rotation.set(azar() * 6, azar() * 6, 0); O.scale.setScalar(1); O.updateMatrix(); tA.setMatrixAt(i, O.matrix); A.getColorAt(i * 5, Cc); tA.setColorAt(i, Cc); } giro.add(tA);

  // caño y pilón donde cae el aceite
  const frente = new T.Group(); frente.rotation.y = .16; S.add(frente);
  const mC = piedra(.8, .3); malla(new T.BoxGeometry(.5, .16, .72), mC, 0, .62, 2.36, frente);
  for (const x of [-.2, .2]) malla(new T.BoxGeometry(.1, .13, .72), mC, x, .76, 2.36, frente);
  const pp = [[0, .0], [.62, 0], [.7, .05], [.76, .5], [.73, .54], [.62, .54], [.59, .5], [.54, .1], [0, .08]].map(p => new T.Vector2(...p));
  const PZ = 2.98; malla(new T.LatheGeometry(pp, 72), piedra(4, .8, '#cbbda2'), 0, 0, PZ, frente);
  const mO = new T.MeshPhysicalMaterial({ color: '#6b6a00', emissive: '#3b3a00', emissiveIntensity: .6, roughness: .06, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 2.1 });
  const gO = new T.CircleGeometry(1, 96, 0), gOr = new T.RingGeometry(0, 1, 72, 30), pO = gOr.attributes.position, r0 = []; gO.dispose();
  const CAE = .24; for (let i = 0; i < pO.count; i++) r0.push(Math.hypot(pO.getX(i), pO.getY(i) + CAE));
  const aceite = malla(gOr, mO, 0, .1, PZ, frente); aceite.rotation.x = -Math.PI / 2; aceite.castShadow = false;
  const canal = malla(new T.BoxGeometry(.3, .03, .74), mO, 0, .72, 2.36, frente); canal.castShadow = false;
  const uT = { value: 0 }, mCh = mO.clone(); mCh.emissiveIntensity = 1.1;
  mCh.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * (sin(position.y * 26. + uT * 11.) * .006 + sin(position.y * 11. + uT * 7.) * .006);'); };
  const chorroG = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .73, 2.62), V(0, .735, 2.72), V(0, .69, 2.775), V(0, .5, 2.79), V(0, .1, 2.795)]), 70, .05, 16);
  { const p = chorroG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (y > .66 ? 2.1 : 1 + 1.1 * paso(.3, .66, y))); } chorroG.computeVertexNormals(); }
  const chorro = malla(chorroG, mCh, 0, 0, 0, frente), corte = new T.Plane(V(0, 1, 0), 0), corteA = new T.Plane(V(0, -1, 0), 2); mCh.clippingPlanes = [corte, corteA]; r.localClippingEnabled = true;

  // mesa con sus botellas: fotos reales de la tienda
  const mesa = new T.Group(); mesa.position.set(2.66, 0, 1.95); mesa.rotation.y = -.2; S.add(mesa);
  for (let i = 0; i < 3; i++) malla(new T.BoxGeometry(1.9, .08, .285), madera(1, .5, ['#e9dfcf', '#d6c9b4', '#e0d4c1'][i]), 0, .56, (i - 1) * .295, mesa);
  for (const x of [-.78, .78]) for (const z of [-.3, .3]) malla(new T.BoxGeometry(.1, .53, .1), madera(.4, .4, '#bcae99'), x, .265, z, mesa);
  const carga = new T.TextureLoader(), mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(24,12,2,.85)'); d.addColorStop(.5, 'rgba(24,12,2,.45)'); d.addColorStop(1, 'rgba(24,12,2,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const fotos = await Promise.all(['aove5', 'aove1'].map(n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href)));
  const botes = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const alto = [1.32, 1.12][i], ancho = alto * t.image.width / t.image.height;
    const g = new T.PlaneGeometry(ancho, alto, 20, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (ancho / 2); p.setZ(k, (1 - u * u) * ancho * .22); } g.translate(0, alto / 2, 0);
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: T.DoubleSide, color: '#fff6ea' }));
    o.castShadow = true; o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    o.position.set([.36, -.42][i], .597, [-.08, .16][i]); mesa.add(o);
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.5, ancho * .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false })); s.rotation.x = -Math.PI / 2; s.position.set(o.position.x, .604, o.position.z); mesa.add(s);
    return o;
  });

  // cámaras de cada paso: [posición, mirada] en ordenador y en móvil
  const CAM = [[[-.8, 3, 11.2], [1.02, 1.3, 0]], [[-1.7, 2.9, 6.3], [.05, 1, .1]], [[.5, 4.6, 5.2], [.15, .75, .1]], [[1.7, 2.1, 6.6], [.5, .62, 1.9]], [[1.7, 1.75, 6.9], [2.25, 1.02, 1.5]]].map(c => c.map(v => V(...v)));
  const CAMM = [[[-.6, 4.1, 15], [.98, 1.45, 0]], [[-1.4, 3.4, 8.6], [0, 1.05, .1]], [[.3, 5.8, 7.4], [0, .75, .1]], [[1.3, 2.6, 8], [.5, .7, 1.9]], [[1.8, 1.9, 7.6], [2.45, 1.02, 1.7]]].map(c => c.map(v => V(...v)));
  let movil = false; const pos = V(0, 0, 0), mira = V(0, 0, 0);

  let p = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, ocio = 0, ultimo = 9;
  const mod = x => ((x % N) + N) % N;
  function coloca() {
    const q = mod(p), ang = p * 2.6 + ocio;
    giro.rotation.y = ang; for (const g of ruedas) g.rotation.y = -ang / Math.sin(alfa);
    // aceitunas: enteras al principio, la piedra las va rompiendo
    const queda = q < 2 ? 1 - paso(.15, 1.55, q) : paso(4.35, 4.95, q);
    if (Math.abs(queda - ultimo) > .0005) {
      ultimo = queda;
      q0.forEach((a, i) => { const v = paso(a.c * .8, a.c * .8 + .2, queda); O.position.set(a.x, a.y - (1 - v) * .07, a.z); O.rotation.set(...a.r); O.scale.set(a.e * (.25 + .75 * v), a.e * (.2 + .8 * v), a.e * (.25 + .75 * v)); if (v < .02) O.scale.setScalar(.0001); O.updateMatrix(); A.setMatrixAt(i, O.matrix); });
      A.instanceMatrix.needsUpdate = true;
    }
    const hay = q < 4 ? paso(.12, 1, q) : 1 - paso(4.3, 4.85, q), baja = .45 * paso(2.5, 3.8, q), bate = paso(1, 2, q);
    masa.visible = hay > .01; masa.position.y = SUELO + .004;
    if (masa.visible) {
      const alto = .15 * hay * (1 - baja);
      base.forEach(([x, y, a, d], i) => {
        const surco = Math.cos((d - .95) * 9 - 2 * (a + 0) + ang * 1.0) * .5 + .5, gr = Math.sin(x * 23 + y * 9) * Math.sin(y * 21 - x * 7);
        pM.setZ(i, alto * (.62 + .3 * surco * (.35 + bate * .65)) + gr * .012 * hay * (1 - bate * .6) + .02 * Math.sin(a * 2 + ang * 2 + d * 3) * hay);
      });
      pM.needsUpdate = true; gM.computeVertexNormals();
      mM.color.copy(cVerde).lerp(cOro, bate).lerp(cFin, baja * 1.6); mM.roughness = .72 - .34 * bate; mM.clearcoat = .15 + .6 * bate;
    }
    // aceite: chorro y nivel del pilón
    const sale = q > 4 ? 0 : paso(2.2, 2.55, q) * (1 - paso(3.55, 3.85, q)), nivel = q < 4 ? paso(2.35, 3.7, q) : 1 - paso(4.35, 4.9, q);
    const y = .1 + .355 * nivel, rad = .535 + .055 * nivel; aceite.visible = nivel > .004; aceite.position.y = y; aceite.scale.set(rad, rad, 1);
    canal.visible = sale > .01; canal.scale.y = Math.max(.01, sale); chorro.visible = sale > .01; corte.constant = -(y - .01); corteA.constant = 2 * 1 - (1 - paso(2.2, 2.4, q)) * 2 + (q > 3 ? 0 : 0); if (corteA.constant < .74) corteA.constant = .74 + 0; if (sale) chorro.scale.x = .35 + .65 * sale;
    if (aceite.visible) { for (let i = 0; i < pO.count; i++) pO.setZ(i, sale * .02 * Math.exp(-r0[i] * 2.6) * Math.sin(r0[i] * 34 - reloj * 9)); pO.needsUpdate = true; gOr.computeVertexNormals(); }
    // cámara
    const C = movil ? CAMM : CAM, i = Math.floor(q), f = paso(0, 1, q - i), a = C[i % N], b = C[(i + 1) % N];
    pos.lerpVectors(a[0], b[0], f); mira.lerpVectors(a[1], b[1], f); cam.position.copy(pos); cam.lookAt(mira);
    for (const o of botes) { o.rotation.y = Math.atan2(cam.position.x - 2.72, cam.position.z - 1.95) + .2; }
    pinta(Math.round(p));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860; cam.fov = movil ? 32 : 30;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .13, 0, w, h);
    cam.updateProjectionMatrix(); despierta();
  }
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) { // los dos primeros segundos no cuentan: cualquier equipo va a tirones mientras carga
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    if (antes && !arrastra && p === meta && real < .03 && !q) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; mideRitmo(real); if (!q) reloj += dt;
    if (q) p = meta; else { p += (meta - p) * (1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - p) < .0006) p = meta; }
    if (!q && !lento) ocio += dt * .16;
    coloca(); if (flojo) r.shadowMap.needsUpdate = p === meta && !arrastra; r.render(S, cam);
    if (p !== meta || (!q && !lento) || arrastra) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastrar empuja la piedra; al soltar, sigue hasta el paso siguiente
  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const ancho = () => Math.min(720, Math.max(330, escena.clientWidth * .55));
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; m0 = meta = p; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = m0 + (e.clientX - x0) / ancho(); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = Math.round(m0); const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); lanza.setFromCamera(pun, cam);
      if (lanza.intersectObjects(botes)[0]) { location.href = 'producto/aceite-de-oliva-virgen-extra.html'; return; }
    } else { const n = Math.round(m0), d = meta - n; meta = Math.abs(dx) < 24 ? n : n + Math.sign(d) * Math.max(1, Math.round(Math.abs(d))); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); coloca(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
