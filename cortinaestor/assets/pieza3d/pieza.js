// La puerta de una casa con la cortina de tiras S-300: se combinan sus colores y se aparta con la mano.
// Las tiras, el riel y la persiana de dentro son fotos reales de la tienda; solo la casa está modelada.
const COLORES = ['Rojo', 'Amarillo', 'Verde', 'Azul', 'Blanco', 'Marfil', 'Marrón'], MAX = 3;
const raiz = document.querySelector('[data-ct]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');  // el botón «Reducir animaciones»: todo al instante
const sinVida = () => mqQuieto.matches || quieto();                          // nada se mueve por su cuenta, pero al tocarla responde suave
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

let elegidos = [2, 4], alCambiar = () => {}, abre = () => {}, abierta = false;
const caja = q$('[data-ct-colores]'), atlas = new URL('./tiras.webp', import.meta.url).href;
const minus = t => t.toLowerCase(), lista = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' y ' + v[v.length - 1];
COLORES.forEach((n, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ct-color'; b.dataset.c = i;
  const m = document.createElement('i'); m.style.backgroundImage = `url(${atlas})`; m.style.backgroundPosition = `${(i * 2) / 13 * 100}% 0`; b.append(m, n); caja.append(b);
  b.addEventListener('click', () => {
    if (elegidos.includes(i)) { if (elegidos.length < 2) return; elegidos = elegidos.filter(x => x !== i); }
    else { elegidos = [...elegidos, i]; if (elegidos.length > MAX) elegidos.shift(); }
    pinta(); alCambiar();
  });
});
function pinta() {
  caja.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', elegidos.includes(i)));
  const n = elegidos.map(i => minus(COLORES[i]));
  q$('[data-ct-combi]').textContent = n.length > 1 ? `Dos tiras de cada, en este orden: ${lista(n)}.` : `Toda en ${n[0]}.`;
}
pinta();
const bAbre = q$('[data-ct-abre]');
bAbre.addEventListener('click', () => { abierta = !abierta; bAbre.setAttribute('aria-pressed', abierta); bAbre.textContent = abierta ? 'Soltar las tiras' : 'Apartar las tiras'; abre(); });

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-ct-foto]').hidden = false; bAbre.hidden = true;
  q$('.ct-guia').textContent = 'Elige hasta tres colores y apunta la combinación para tu pedido.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * azar(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40);
  S.background = new T.Color('#e9e8e5');
  const tex = (c, color = true, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const C = h => new T.Color(h), mat = o => new T.MeshStandardMaterial({ roughness: .9, ...o });
  const pon = (g, m, x, y, z, sombra = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; S.add(o); return o; };
  const W = 1.16, H = 2.14, GR = .3; // hueco de la puerta y grueso del muro

  S.add(new T.HemisphereLight('#e6f0ff', '#b59f80', 1.55));
  const sol = new T.DirectionalLight('#fff0d6', 3.1); sol.position.set(-3.6, 5.4, 5.2); sol.target.position.set(.1, .9, 0); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -4.6, right: 3.4, top: 3, bottom: -3, near: 1, far: 15 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 5;
  S.add(sol, sol.target);
  await respira();

  // muro encalado: a brochazos, con sus bultos
  const cal = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, w, h); const n = lienzo(w, h, q => { for (let i = 0; i < 1500; i++) { const x = azar() * w, y = azar() * h, a = entre(-.5, .5), l = entre(20, 90); q.strokeStyle = azar() > .5 ? `rgba(255,255,255,${entre(.04, .16)})` : `rgba(40,40,40,${entre(.04, .14)})`; q.lineWidth = entre(3, 16); q.lineCap = 'round'; for (const ox of [0, w, -w]) for (const oy of [0, h, -h]) { if (Math.abs(ox) + Math.abs(oy) > w) continue; q.beginPath(); q.moveTo(x + ox, y + oy); q.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); q.stroke(); } } });
    g.filter = 'blur(3px)'; g.drawImage(n, 0, 0); g.filter = 'none';
  });
  await respira();
  const muro = new T.Shape([[-9, -.4], [9, -.4], [9, 6], [-9, 6]].map(p => new T.Vector2(...p))), hueco = new T.Path();
  hueco.moveTo(-W / 2, -.02); hueco.lineTo(-W / 2, H); hueco.lineTo(W / 2, H); hueco.lineTo(W / 2, -.02); hueco.closePath(); muro.holes.push(hueco);
  const gm = new T.ExtrudeGeometry(muro, { depth: GR, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3 });
  const mCal = mat({ color: '#f1efe9', bumpMap: tex(cal, false, .45, .45), bumpScale: 1.7, roughness: 1 });
  pon(gm, mCal, 0, 0, -GR);

  // jambas y dintel de piedra
  const piedra = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#d6cdbb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,248,230,${azar() * .3})` : `rgba(90,72,48,${azar() * .22})`; const s = entre(.6, 3.2); g.fillRect(azar() * w, azar() * h, s, s); } });
  await respira();
  const tP = tex(piedra), tPb = tex(piedra, false);
  const bloque = (w, h, x, y, c) => { const s = new T.Shape(), a = w / 2 - .012, b = h / 2 - .012; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); const g = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .009, bevelThickness: .012, bevelSegments: 3 }); pon(g, mat({ color: c, map: tP, bumpMap: tPb, bumpScale: 1.4 }), x, y, 0); };
  const tono = () => C('#f3ebdc').lerp(C('#e6dac4'), azar());
  for (const l of [-1, 1]) { let y = 0; for (const h of [.42, .3, .4, .3, .42, .3]) { bloque(h > .35 ? .2 : .15, h, l * (W / 2 + (h > .35 ? .1 : .075)), y + h / 2, tono()); y += h; } }
  bloque(.62, .27, -.55, H + .135, tono()); bloque(.42, .31, 0, H + .155, tono()); bloque(.62, .27, .55, H + .135, tono());
  pon(new T.BoxGeometry(W + .46, .12, .5), mat({ color: '#e0d3bb', map: tP, bumpMap: tPb, bumpScale: 1.4 }), 0, -.06, .1);
  await respira();

  // calle de adoquín
  const suelo = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8f8472'; g.fillRect(0, 0, w, h); const n = 9, a = h / n;
    for (let y = 0; y < n; y++) { let x = -entre(0, 90); const x0 = x; while (x < w) { const l = Math.min(entre(120, 210), w + 60 - x); for (const ox of [0, w]) { if (ox && x > 0) continue; g.fillStyle = `hsl(${entre(34, 40)},${entre(12, 22)}%,${entre(63, 74)}%)`; g.beginPath(); g.roundRect(x + ox + 5, y * a + 5, l - 10, a - 10, 15); g.fill(); } x += l; } }
    for (let i = 0; i < 14000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,250,235,${azar() * .2})` : `rgba(60,45,30,${azar() * .2})`; const s = entre(1, 3.4); g.fillRect(azar() * w, azar() * h, s, s); }
  });
  await respira();
  const calle = pon(new T.PlaneGeometry(18, 7), mat({ map: tex(suelo, true, 9, 3.5), bumpMap: tex(suelo, false, 9, 3.5), bumpScale: 2.2 }), 0, -.12, 3.4, false); calle.rotation.x = -Math.PI / 2;

  // dentro: suelo hidráulico, paredes, ventana al patio con su persiana de madera, mesa y silla
  const baldosa = lienzo(512, 512, (g, w) => {
    g.fillStyle = '#efe7d6'; g.fillRect(0, 0, w, w); const p = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.save(); g.translate((i + .5) * p, (j + .5) * p);
      g.fillStyle = '#4d6b3a'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(52, 18, 84, 84); g.quadraticCurveTo(18, 52, 0, 0); g.fill(); }
      g.fillStyle = '#b5583a'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(p / 2, -30); g.lineTo(p / 2, 30); g.lineTo(p / 2 - 34, 0); g.fill(); }
      g.fillStyle = '#e8b04a'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,65,45,.5)'; g.lineWidth = 3; g.strokeRect(-p / 2, -p / 2, p, p); g.restore(); }
  });
  await respira();
  const dz = -3.9, pared = mat({ color: '#efe3cc', bumpMap: mCal.bumpMap, bumpScale: 1 });
  const sD = pon(new T.PlaneGeometry(3.4, 3.8), mat({ map: tex(baldosa, true, 6, 6.6), roughness: .42 }), 0, 0, dz / 2 - .1, false); sD.rotation.x = -Math.PI / 2;
  pon(new T.PlaneGeometry(3.4, 2.8), pared, 0, 1.4, dz, false);
  for (const l of [-1, 1]) { const p = pon(new T.PlaneGeometry(3.8, 2.8), pared, l * 1.7, 1.4, dz / 2 - .1, false); p.rotation.y = -l * Math.PI / 2; }
  const te = pon(new T.PlaneGeometry(3.4, 3.8), pared, 0, 2.6, dz / 2 - .1, false); te.rotation.x = Math.PI / 2;
  const luz = new T.PointLight('#ffd9a0', 7, 7, 1.6); luz.position.set(.2, 2.1, -2.1); S.add(luz);
  const patio = lienzo(512, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#dff0f7'); d.addColorStop(.4, '#e9f1cf'); d.addColorStop(1, '#8fae58'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    const n = lienzo(w, h, q => { for (let i = 0; i < 420; i++) { q.fillStyle = `hsla(${entre(72, 110)},${entre(35, 60)}%,${entre(30, 68)}%,.7)`; const y = h * (.28 + .75 * Math.sqrt(azar())); q.beginPath(); q.ellipse(azar() * w, y, entre(8, 34), entre(6, 24), azar() * 3, 0, 7); q.fill(); } }); g.filter = 'blur(9px)'; g.drawImage(n, 0, 0); g.filter = 'none';
  });
  await respira();
  pon(new T.PlaneGeometry(1.3, 1.35), new T.MeshBasicMaterial({ map: tex(patio), toneMapped: false }), 0, 1.45, dz + .012, false);
  const carp = mat({ color: '#6f8a46', roughness: .6 });
  for (const [w, h, x, y] of [[1.42, .07, 0, .76], [1.42, .07, 0, 2.14], [.07, 1.4, -.68, 1.45], [.07, 1.4, .68, 1.45], [.045, 1.35, 0, 1.45]]) pon(new T.BoxGeometry(w, h, .07), carp, x, y, dz + .03, false);

  const carga = new T.TextureLoader(), f = n => carga.loadAsync(new URL('./' + n, import.meta.url).href);
  const [tTiras, tRiel, tPers] = await Promise.all(['tiras.webp', 'riel.webp', 'persiana.webp'].map(f));
  for (const t of [tTiras, tRiel, tPers]) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; }
  pon(new T.PlaneGeometry(1.26, .72), new T.MeshBasicMaterial({ map: tPers, color: '#e6d8c2', toneMapped: false }), 0, 1.78, dz + .09, false);
  await respira();

  const madera = mat({ color: '#9a6a3c', roughness: .6 }), barro = mat({ color: '#bd6b42', bumpMap: tPb, bumpScale: .8, roughness: .95 });
  pon(new T.CylinderGeometry(.46, .46, .04, 48), madera, .28, .74, -2.75); pon(new T.CylinderGeometry(.035, .05, .72, 16), madera, .28, .37, -2.75); pon(new T.CylinderGeometry(.22, .25, .03, 32), madera, .28, .02, -2.75);
  const perfil = v => new T.LatheGeometry(new T.CatmullRomCurve3(v.map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(40).map(p => new T.Vector2(Math.max(.001, p.x), p.y)), 48);
  const jarra = mat({ color: '#e9eef0', roughness: .25 });
  pon(perfil([[.0, 0], [.07, .005], [.1, .08], [.075, .19], [.045, .24], [.06, .29]]), jarra, .2, .76, -2.72).material.side = T.DoubleSide;
  pon(perfil([[.0, .02], [.08, .025], [.16, .08]]), jarra, .48, .755, -2.62);
  for (const [x, y, z] of [[.44, .83, -2.6], [.52, .83, -2.64], [.48, .89, -2.62], [.46, .83, -2.68]]) pon(new T.SphereGeometry(.043, 24, 16), mat({ color: '#f08a1d', roughness: .55 }), x, y, z);

  // hojas y flores: buganvilla sobre el dintel y geranios en los tiestos
  const O = new T.Object3D();
  const hoja = (() => { const g = new T.PlaneGeometry(1, 1.3, 2, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 1.3 + .5, an = Math.sin(Math.min(1, v * .92 + .08) * Math.PI) ** .7, x = p.getX(i) * an; p.setXYZ(i, x, p.getY(i), Math.abs(x) * .35 - (v - .5) ** 2 * .5); } g.computeVertexNormals(); return g; })();
  const uT = { value: 0 }, uBr = { value: 0 };
  const follaje = (pts, rug = .75) => {
    const m = mat({ side: T.DoubleSide, roughness: rug }); m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.uniforms.uBr = uBr; sh.vertexShader = 'uniform float uT,uBr;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += sin(uT*1.6 + instanceMatrix[3].x*5. + instanceMatrix[3].y*4.) * uBr * .22;'); };
    const I = new T.InstancedMesh(hoja, m, pts.length); pts.forEach((q, i) => { O.position.set(...q.p); O.rotation.set(entre(-1, 1), entre(-1, 1), azar() * 6.28); O.scale.setScalar(q.e); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, q.c); });
    I.castShadow = I.receiveShadow = true; I.frustumCulled = false; S.add(I);
  };
  const verdes = ['#5d8a35', '#719f3f', '#456f2b', '#86b04c'].map(C), bugas = ['#d6317f', '#e4539a', '#c02370', '#ee77b0'].map(C), rojos = ['#d8322c', '#e94b3a', '#c22126'].map(C), de = v => v[azar() * v.length | 0].clone();
  {
    const V = [], B = [], tallo = mat({ color: '#6d5136' });
    const ramas = [[[1.55, -.1, .08], [1.42, .9, .1], [1.3, 1.8, .12], [1.0, 2.5, .16], [.35, 2.68, .2], [-.35, 2.62, .18]], [[1.3, 1.8, .12], [1.5, 2.4, .14], [1.9, 2.9, .16], [2.6, 3.1, .12]], [[1.0, 2.5, .16], [.9, 2.85, .18], [.3, 3.05, .16], [-.5, 3.1, .14]]];
    for (const R of ramas) {
      const cu = new T.CatmullRomCurve3(R.map(p => new T.Vector3(...p))); pon(new T.TubeGeometry(cu, 40, .017, 8), tallo, 0, 0, 0);
      for (let i = 0; i < 1500; i++) { const t = Math.pow(azar(), .55), p = cu.getPoint(t), a = (.05 + .2 * Math.max(0, Math.sin(Math.min(1, t * 1.05) * Math.PI)) * (.55 + .9 * Math.abs(Math.sin(t * 17)))) * lim((p.y - .5) / 1.6, .12, 1), u = azar() * 6.28, d = Math.sqrt(azar()) * a; const q = [p.x + Math.cos(u) * d, p.y + Math.sin(u) * d * .75 - d * .15, p.z + azar() * a * .8]; (Math.sin(p.x * 19) + Math.sin(p.y * 23 + 1) + entre(-1, 1) > -.2 && azar() < .72 ? B : V).push({ p: q, e: entre(.032, .056), c: de(bugas) }); }
    }
    V.forEach(v => { v.c = de(verdes); }); follaje(V); follaje(B, .9);
    await respira();
  }
  {
    const V = [], G = [];
    for (const [x, z, e] of [[-.98, .42, 1], [-1.3, .72, .72], [1.02, .5, .9]]) {
      const t = pon(perfil([[.0, 0], [.105, 0], [.13, .12], [.165, .27], [.19, .275], [.19, .325], [.165, .33], [.15, .29]]), barro, x, -.12, z); t.scale.setScalar(e); t.material.side = T.DoubleSide;
      pon(new T.CylinderGeometry(.15 * e, .15 * e, .02, 24), mat({ color: '#4a3524' }), x, -.12 + .285 * e, z);
      for (let i = 0; i < 230; i++) { const u = azar() * 6.28, v = azar(), rr = .24 * e * Math.sqrt(azar()) * (.6 + .5 * Math.sin(v * 3)); V.push({ p: [x + Math.cos(u) * rr, .2 * e + v * .34 * e - .02, z + Math.sin(u) * rr], e: entre(.05, .085) * e, c: de(verdes) }); }
      for (let k = 0; k < 9; k++) { const u = azar() * 6.28, d = entre(.04, .22) * e, cx = x + Math.cos(u) * d, cy = (.47 + azar() * .1) * e, cz = z + Math.sin(u) * d; for (let i = 0; i < 26; i++) { const a = azar() * 6.28, b = Math.acos(2 * azar() - 1), l = .042 * e; G.push({ p: [cx + Math.sin(b) * Math.cos(a) * l, cy + Math.cos(b) * l * .8, cz + Math.sin(b) * Math.sin(a) * l], e: entre(.024, .036) * e, c: de(rojos) }); } }
    }
    follaje(V); follaje(G, .9);
  }
  await respira();

  // la cortina: 24 tiras de su foto, cada una con su peso
  const N = 24, ZC = -.1, AR = .068, LARGO = H - AR - .035, paso = (W - .03) / N, ancho = paso * 1.13;
  const riel = new T.Mesh(new T.BoxGeometry(W - .006, AR, .045), [0, 0, 0, 0, 1, 0].map(k => new T.MeshBasicMaterial(k ? { map: tRiel, color: '#dfdfdd', toneMapped: false } : { color: '#9b9d9e' }))); riel.position.set(0, H - AR / 2, ZC); S.add(riel);
  const nh = 40, P = [], U = [], Q = [], I = []; // Q: tira y su sitio
  for (let i = 0; i < N; i++) for (let j = 0; j <= nh; j++) for (let k = 0; k < 3; k++) { const v = P.length / 3; P.push((k / 2 - .5) * ancho, -j / nh * LARGO, 0); U.push(k / 2, 1 - j / nh); Q.push(i, (i + .5 - N / 2) * paso); if (j < nh && k < 2) I.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); }
  const gC = new T.BufferGeometry(); gC.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gC.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); gC.setAttribute('aQ', new T.Float32BufferAttribute(Q, 2)); gC.setIndex(I);
  const uD = { value: Array.from({ length: N }, () => new T.Vector4()) }, uZ = { value: new Float32Array(N) };
  const mueve = `
    int ti = int(aQ.x + .5); vec4 D = uD[ti]; float s = -position.y / ${LARGO.toFixed(4)};
    float cae = s < .5 ? sin(s * 3.14159) : 1.; float dx = D.x * cae + (D.y - D.x) * s * s; float an = D.z * smoothstep(0., .3, s) ;
    transformed = vec3(aQ.y + position.x * cos(an) + dx, position.y + dx * dx * .22 * s, position.x * sin(an) + uZ[ti] * smoothstep(0., .3, s) + mod(aQ.x, 2.) * .006);`;
  const cab = 'attribute vec2 aQ; uniform vec4 uD[' + N + ']; uniform float uZ[' + N + '];\n';
  const mC = new T.MeshBasicMaterial({ map: tTiras, side: T.DoubleSide, toneMapped: false });
  mC.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uD, uZ }); sh.vertexShader = cab + 'varying float vS, vL, vC, vX; varying vec2 vTira;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed;' + mueve + `
      vL = .5 + .5 * cos(an * 2.) ; vC = D.w; vX = position.x / ${ancho.toFixed(5)}; vTira = uv; vS = s;`);
    sh.fragmentShader = 'varying float vS, vL, vC, vX; varying vec2 vTira;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 foto = texture2D(map, vec2((vC + .07 + vTira.x * .86) / 14., vTira.y)); diffuseColor *= foto;
      float curva = 1. - .16 * pow(abs(vX * 2.), 3.);                    // la tira es algo abombada
      float dintel = mix(.6, 1., smoothstep(.0, .16, vS));               // sombra del dintel
      float pie = mix(1., .93, smoothstep(.8, 1., vS));
      diffuseColor.rgb *= curva * dintel * pie * mix(.66, 1., vL) * vec3(1., .985, .955);`);
  };
  const cortina = new T.Mesh(gC, mC); cortina.position.set(0, H - AR, ZC); cortina.frustumCulled = false; cortina.castShadow = true;
  cortina.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  cortina.customDepthMaterial.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uD, uZ }); sh.vertexShader = cab + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed;' + mueve); };
  S.add(cortina);

  // movimiento
  const sitio = i => (i + .5 - N / 2) * paso, col = (i, e) => e[(i >> 1) % e.length] * 2 + (i & 1);
  const tiras = Array.from({ length: N }, (_, i) => ({ d: 0, v: 0, e: 0, w: 0, g: 0, c: col(i, elegidos), n: col(i, elegidos), f: 1, t: 0 }));
  const mano = { on: false, x0: 0, x: 0, meta: 0 }; let giro = 0, giroM = 0, alza = 0, visible = false, pide = 0, antes = 0, reloj = 0, vivo = true, lento = false;
  function empuja(i) { // a dónde lleva la mano a la tira i, o null si no la toca
    const s = sitio(i), { x0, x } = mano; if (!mano.on || Math.abs(x - x0) < .004) return null;
    if (x > x0) { if (s < x0) return null; const p = x + .03 + (s - x0) * lim((W / 2 - .02 - x) / (W / 2 - x0 + .001), .16, 1) * .92; return p > s ? p - s : null; }
    if (s > x0) return null; const p = x - .03 + (s - x0) * lim((W / 2 - .02 + x) / (W / 2 + x0 + .001), .16, 1) * .92; return p < s ? p - s : null;
  }
  function tick(h, brisa) {
    let mov = 0;
    mano.x += (mano.meta - mano.x) * (1 - Math.exp(-h * 16));
    for (let i = 0; i < N; i++) {
      const t = tiras[i], m = empuja(i), a = tiras[i - 1], b = tiras[i + 1];
      if (m !== null) { const p = t.d; t.d += (m - t.d) * (1 - Math.exp(-h * 15)); t.v = lim((t.d - p) / h, -2.2, 2.2); }
      else {
        const vec = ((a ? a.d : t.d) + (b ? b.d : t.d) - 2 * t.d) * 14, br = brisa * (Math.sin(reloj * 1.3 + i * .42) + .6 * Math.sin(reloj * 2.1 + i * .9)) * .1;
        t.v += (-t.d * 13 + vec - t.v * 2.7 + br) * h; t.d += t.v * h;
        const tope = W / 2 - .02 - sitio(i), suelo = -W / 2 + .02 - sitio(i); if (t.d > tope) { t.d = tope; t.v *= -.2; } if (t.d < suelo) { t.d = suelo; t.v *= -.2; }
      }
      t.w += ((t.d - t.e) * 30 - t.w * 3.4) * h; t.e += t.w * h; t.e = lim(lim(t.e, t.d - .35, t.d + .35), -W / 2 + .025 - sitio(i), W / 2 - .025 - sitio(i));
      const ap = m !== null ? lim(Math.abs(t.d) * 2.2, 0, .72) * Math.sign(t.d) : 0; t.g += (ap + lim(t.v * .4, -.5, .5) - t.g) * (1 - Math.exp(-h * 8));
      if (t.f < 1) { t.t += h; t.f = lim((t.t - i * .022) / .55, 0, 1); if (t.f > .5) t.c = t.n; mov = 1; }
      mov = Math.max(mov, Math.abs(t.v) * 8, Math.abs(t.w) * 6, Math.abs(t.d - t.e) * 40, Math.abs(mano.meta - mano.x) * 40, m === null ? Math.abs(t.d) * 60 : 0);
    }
    return mov > .02;
  }
  function planta() { // sin movimiento: directamente a su sitio
    mano.x = mano.meta; giro = giroM; tiras.forEach((t, i) => { const m = empuja(i); t.d = t.e = m || 0; t.v = t.w = 0; t.g = m ? lim(Math.abs(m) * 2.2, 0, .72) * Math.sign(m) : 0; t.c = t.n; t.f = 1; });
  }
  function coloca() {
    tiras.forEach((t, i) => { const s = t.f * t.f * (3 - 2 * t.f); uD.value[i].set(t.d, t.e, t.g + (t.f < 1 ? s * Math.PI : 0), t.c); uZ.value[i] = (i - N / 2) * .0065 * Math.sign(t.d || 1) * lim(Math.abs(t.d) * 8, 0, 1); });
    cam.position.set(Math.sin(giro) * DIST, alto, Math.cos(giro) * DIST); cam.lookAt(0, mira, 0);
  }
  let DIST = 6.3, alto = 1.45, mira = 1.18;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    DIST = movil ? 6 : 6.35; mira = movil ? 1.2 : 1.22; if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .19, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; vivo = true; despierta();
  }
  let par = 0;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.08, real), aire = !sinVida() && !lento; antes = ms; reloj += dt; mideRitmo(real);
    let sigue = false;
    if (quieto()) planta(); else {
      const n = Math.ceil(dt / .008); for (let k = 0; k < n; k++) sigue = tick(dt / n, aire ? 1 : 0) || sigue;
      giro += (giroM - giro) * (1 - Math.exp(-dt * 6)); if (Math.abs(giroM - giro) > .0004) sigue = true; else giro = giroM;
    }
    uT.value = reloj; uBr.value = aire ? .1 : 0; coloca(); if (!lento || ++par % 2 || !sigue) r.shadowMap.needsUpdate = true;
    r.render(S, cam); vivo = sigue || aire; if (vivo) despierta(); else antes = 0;
  }
  // si el equipo va justo se quita la brisa y parte de las sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }

  alCambiar = () => { tiras.forEach((t, i) => { const n = col(i, elegidos); if (n === t.n) return; if (t.f < 1) t.c = t.n; t.n = n; t.f = 0; t.t = 0; }); despierta(); };
  abre = () => { if (abierta) { mano.on = true; mano.x0 = mano.x = -W / 2; mano.meta = W * .2; } else mano.on = false; despierta(); };
  const cierraBoton = () => { if (abierta) { abierta = false; bAbre.setAttribute('aria-pressed', false); bAbre.textContent = 'Apartar las tiras'; } };

  // la mano: se lleva por delante las tiras que encuentra
  const rayo = new T.Raycaster(), pun = new T.Vector2(), plano = new T.Plane(new T.Vector3(0, 0, 1), -ZC), pt = new T.Vector3(); let agarra = false, px = 0, g0 = 0, suelta1 = 0;
  const enPuerta = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); return rayo.ray.intersectPlane(plano, pt) ? pt.x : 0; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; clearTimeout(suelta1); cierraBoton(); agarra = true; px = e.clientX; g0 = giroM; mano.on = true; mano.x0 = mano.x = mano.meta = lim(enPuerta(e), -W / 2, W / 2); mano.raw = enPuerta(e); escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!agarra) return; mano.meta = lim(mano.x0 + (enPuerta(e) - mano.raw) * 1.15, -W / 2 + .1, W / 2 - .1); giroM = lim(g0 - (e.clientX - px) / 1500, -.2, .2); despierta(); });
  const suelta = () => { if (!agarra) return; agarra = false; escena.classList.remove('agarrada'); suelta1 = setTimeout(() => { if (!agarra && !abierta) { mano.on = false; despierta(); } }, 260); };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); cierraBoton(); mano.on = true; mano.x0 = mano.x = -d * W / 2; mano.meta = d * W * .2; despierta(); clearTimeout(suelta1); suelta1 = setTimeout(() => { mano.on = false; despierta(); }, 1100); });

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
