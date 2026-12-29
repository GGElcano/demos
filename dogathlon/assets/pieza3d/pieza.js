// Salida de ruta: cuatro paneles de madera al pie de la montaña, uno por deporte, con su equipo colgado.
// Los productos son las fotos reales de la tienda; solo el paisaje y los paneles están modelados.
const DEPORTES = [{"piezas": [{"s": "177-cinturon-canicross-doggallop", "n": "Cinturón Doggallop", "p": "25 €", "f": "e-177.webp", "cu": 0.3, "oy": 0.03, "x": 0.04}, {"s": "179-linea-doggallop", "n": "Línea Doggallop", "p": "18 €", "f": "e-179.webp", "cu": 0.34, "ox": 0.08, "oy": 0.035}, {"s": "178-arnes-perro-canicross-doggallop", "n": "Arnés Doggallop", "p": "28,50 €", "f": "e-178.webp", "h": 1.72, "ox": -0.38, "x": -0.12}], "cta": ["Ver el kit completo, 65 €", "producto/122-kit-canicross-para-correr-con-mi-perro.html"]}, {"piezas": [{"s": "184-antena-bikejoring-non-stop", "n": "Antena KlickFix Non-stop", "p": "89,95 €", "f": "e-184.webp", "h": 1.7, "ox": -0.32, "oy": 0.01}, {"s": "673-bungee-leash-pro-non-stop", "n": "Correa elástica Bungee Leash", "p": "49,95 €", "f": "e-673.webp", "cu": 0.34, "ox": -0.04, "oy": 0.03}, {"s": "760-arnes-freemotion-50", "n": "Arnés Freemotion 5.0 naranja", "p": "96,95 €", "f": "e-760.webp", "h": 1.72, "ox": -0.18, "x": -0.1}], "cta": ["Ver el kit de bikejoring, 74,90 €", "producto/644-kit-bikejoring.html"]}, {"piezas": [{"s": "685-red-snow-booties-botines-para-nieve", "n": "Botín para nieve", "p": "13,95 €", "f": "e-685.webp", "h": 1.25, "ox": 0.17, "oy": 0.02}, {"s": "478-neck-line-mushing", "n": "Línea de cuello Neck line", "p": "12 €", "f": "e-478.webp", "h": 1.6, "ox": -0.3, "oy": 0.01}, {"s": "773-siberian-race-arnes", "n": "Arnés Siberian Race de Manmat", "p": "47 €", "f": "e-773.webp", "h": 1.72, "ox": 0.42, "x": 0.06}], "cta": ["Ver todo para mushing", "tienda.html#mushing"]}, {"piezas": [{"s": "728-ferd-belt", "n": "Cinturón Ferd belt", "p": "107,95 €", "f": "e-728.webp", "cu": 0.3, "x": 0.06, "oy": 0.03}, {"s": "729-ferd-belt-bag", "n": "Bolsa Ferd Belt Bag", "p": "54,95 €", "f": "e-729.webp", "w": 1.1, "cu": 0.42, "oy": 0.03}, {"s": "63-line-harness", "n": "Arnés Line harness 5.0", "p": "54,95 €", "f": "e-63.webp", "cu": 0.3, "ox": -0.1, "oy": 0.06, "x": -0.1}], "cta": ["Ver todo para dogtrekking", "tienda.html#trekking"]}];
const N = DEPORTES.length, D = 6.6, L = D * N;
const raiz = document.querySelector('[data-sr]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones». sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocar responde suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0; // la escena se monta a trozos para no parar la página
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const crea = (e, t) => { const x = document.createElement(e); if (t) x.textContent = t; return x; };
let actual = -1, irA = i => pinta(i);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const d = DEPORTES[i], ul = q$('[data-sr-lista]');
  ul.replaceChildren(...d.piezas.map(p => { const li = crea('li'), a = crea('a'); a.href = 'producto/' + p.s + '.html'; a.append(crea('span', p.n), crea('b', p.p)); li.append(a); return li; }));
  const v = q$('[data-sr-ver]'); v.textContent = d.cta[0]; v.href = d.cta[1];
  const f = q$('[data-sr-foto]'); if (!f.hidden) f.replaceChildren(...d.piezas.map(p => { const m = crea('img'); m.src = 'assets/pieza3d/' + p.f; m.alt = p.n; return m; }));
  raiz.querySelectorAll('[data-sr-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-sr-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.srIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(mod(actual + d)); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-sr-foto]').hidden = false; irA = pinta; const i = Math.max(0, actual); actual = -1; pinta(i);
  q$('.sr-txt p').textContent = 'Elige deporte y mira el material para ti y para tu perro, con su precio.';
}
pinta(0);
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
// ruido sobre un anillo: el paisaje da la vuelta sin costura
const hz = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(hz(i, j, k), hz(i + 1, j, k), u), m(hz(i, j + 1, k), hz(i + 1, j + 1, k), u), v), m(m(hz(i, j, k + 1), hz(i + 1, j, k + 1), u), m(hz(i, j + 1, k + 1), hz(i + 1, j + 1, k + 1), u), v), w);
}
const RA = L / Math.PI / 2, anillo = (x, z, f) => ruido(Math.sin(x / RA) * RA * f + 60, Math.cos(x / RA) * RA * f + 60, z * f + 60);
const fbm = (x, z, f) => anillo(x, z, f) * .55 + anillo(x, z, f * 2.1) * .28 + anillo(x, z, f * 4.3) * .17;
// cuánto pesa cada deporte (y su terreno) en un punto del camino
function pesos(x) { const s = x / D, w = []; let t = 0; for (let i = 0; i < N; i++) { let d = Math.abs(s - i) % N; d = Math.min(d, N - d); w[i] = 1 - suave(.36, .64, d); t += w[i]; } return w.map(v => v / t); }
const ZF = 5.2, ZB = -11;
function alto(x, z, w) {
  const at = suave(-1.6, -10, z), llano = suave(.9, 2.2, Math.abs(z - .4));
  let h = (fbm(x, z, .9) - .5) * .3 * llano + at * (1.5 * fbm(x, z, .3) + .2) + (fbm(x, z, 3) - .5) * .05;
  h += w[2] * (fbm(x, z, .7) - .35) * .24 * llano; // la nieve, más ondulada
  for (const c of [1.55, 2.15]) h -= (w[1] * .055 + w[2] * .075) * Math.exp(-(((z - c) / .1) ** 2)); // rodadas de la bici y del trineo
  return h - suave(2.8, 5.2, z) * .45;
}
async function prepara(r, S, cam, T) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .5, 90), C = h => new T.Color(h);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  await respira();

  // luz de cada panel: amanecer en el bosque, mediodía de otoño, frío de nieve y última hora en la montaña
  const LUZ = [['#5f8fb3', '#dfe0d2', '#ffd9ac', 3.3], ['#4b8cc4', '#cfe0ea', '#ffe7c4', 3.6], ['#6d9cc4', '#dde8f0', '#fff0dc', 3.1], ['#4a78a6', '#f3cfa2', '#ffc98c', 3.6]].map(l => [C(l[0]), C(l[1]), C(l[2]), l[3]]);
  const uCielo = { a: { value: C('#fff') }, b: { value: C('#fff') } };
  const cielo = new T.Mesh(new T.PlaneGeometry(130, 60), new T.ShaderMaterial({ depthWrite: false, fog: false, toneMapped: false, uniforms: uCielo, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(.5, .74, v.y)), 1.);\n#include <colorspace_fragment>\n}' }));
  cielo.position.set(0, 2, -42); cielo.renderOrder = -10; S.add(cielo); S.fog = new T.Fog('#dfe0d2', 18, 105);
  const hemi = new T.HemisphereLight('#d5e6f5', '#7a6448', 1.25), sol = new T.DirectionalLight('#ffd9ac', 3.3); S.add(hemi, sol, sol.target);
  sol.position.set(-5.5, 9, 9.5); sol.target.position.set(.3, .8, -1); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4;

  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,255,255,${azar() * .5})` : `rgba(70,60,50,${azar() * .32})`; const s = .7 + azar() * 2.4; g.fillRect(azar() * w, azar() * h, s, s); } });
  const tGrano = tex(grano), tBulto = tex(grano, false); await respira();

  // la sierra del fondo, con dos picos altos como los de su emblema
  {
    const nx = 560, nz = 76, V = (nx + 1) * (nz + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), ind = new Uint32Array(nx * nz * 6), hs = new Float32Array(V); let q = 0, k = 0;
    const roca = C('#4d433c'), roca2 = C('#6f6155'), monte = C('#46553a'), nieve = C('#f4f6f8'), c = C('#fff');
    for (let i = 0; i <= nx; i++) { if (i % 24 === 0) await respira(); const x = i / nx * L; for (let j = 0; j <= nz; j++) {
      const v = j / nz, z = -v * 15, cr = 1 - Math.abs(2 * anillo(x, z, .13) - 1), cr2 = 1 - Math.abs(2 * anillo(x, z + 9, .34) - 1), cr3 = 1 - Math.abs(2 * anillo(x, z, .95) - 1), cr4 = 1 - Math.abs(2 * anillo(x, z + 3, 2.1) - 1), s = Math.sin(v * Math.PI * .56);
      let pico = 0; for (const [px, a, an] of [[L * .1, 3.6, 2.3], [L * .22, 2.5, 1.9], [L * .6, 3.2, 2.5], [L * .72, 2.2, 1.8]]) { let d = Math.abs(x - px); d = Math.min(d, L - d); pico += a * Math.max(0, 1 - Math.hypot(d, (z + 10) * .6) / an / 1.5); }
      const h = s * (cr * cr * 3.6 + cr2 * 1.5 + cr3 * .7 * v + cr4 * .2 * v + pico * (.84 + cr3 * .22)) * 1.5 - .8; pos[q * 3] = x; pos[q * 3 + 1] = hs[q] = h; pos[q * 3 + 2] = z; q++;
      if (i < nx && j < nz) { const p = i * (nz + 1) + j; ind[k++] = p; ind[k++] = p + nz + 1; ind[k++] = p + 1; ind[k++] = p + 1; ind[k++] = p + nz + 1; ind[k++] = p + nz + 2; }
    } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(ind, 1)); g.computeVertexNormals(); const n = g.attributes.normal;
    for (let i = 0; i < V; i++) { if (i % 4000 === 0) await respira(); const x = pos[i * 3], z = pos[i * 3 + 2], m = fbm(x, z, 1.3), h = hs[i], ll = n.getY(i); c.copy(roca).lerp(roca2, m).lerp(monte, suave(4.6, 1.6, h + m * 1.6)).lerp(nieve, suave(4.4, 6.6, h + (m - .5) * 2.8) * suave(.3 + (m - .5) * .3, .5 + (m - .5) * .3, ll)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    for (let j = 0; j <= nz; j++) { const u = nx * (nz + 1) + j; n.setXYZ(u, n.getX(j), n.getY(j), n.getZ(j)); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    var sierra = new T.Group(); for (const d of [-1, 0, 1]) { const m = new T.Mesh(g, mat); m.position.set(d * L, 0, -13); sierra.add(m); } S.add(sierra);
  }
  await respira();

  const une = ps => { // junta geometrías con color por vértice
    let n = 0; const gs = ps.map(([g, c]) => { g = g.index ? g.toNonIndexed() : g; n += g.attributes.position.count; return [g, c]; }), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), K = new Float32Array(n * 3), U = new Float32Array(n * 2); let q = 0;
    for (const [g, c] of gs) { const m = g.attributes.position.count; P.set(g.attributes.position.array, q * 3); Q.set(g.attributes.normal.array, q * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, q * 2); for (let i = 0; i < m; i++) { K[(q + i) * 3] = c.r; K[(q + i) * 3 + 1] = c.g; K[(q + i) * 3 + 2] = c.b; } q += m; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); return g;
  };
  // abeto: ramas de acículas que caen, en pisos
  function abeto(tonos, nieve) {
    const tr = new T.CylinderGeometry(.03, .085, 3, 8); tr.translate(0, 1.4, 0); const base = une([[tr, C('#5b4433')]]), P = [...base.attributes.position.array], Q = [...base.attributes.normal.array], K = [...base.attributes.color.array], c = C('#fff'), blanco = C('#f3f7fb');
    for (let i = 0; i < 3600; i++) {
      const t = Math.pow(azar(), .8), y = .42 + t * 2.62, piso = 1 - ((t * 9) % 1) * .34, R = (1 - t) * .92 * piso + .03, a = azar() * 6.283, d = R * Math.sqrt(entre(.16, 1)), x = Math.cos(a) * d, z = Math.sin(a) * d, l = entre(.15, .33) * (1.15 - t * .5), an = l * .12, cae = .5;
      const ux = Math.cos(a) * l, uz = Math.sin(a) * l, uy = -l * cae, px = -Math.sin(a) * an, pz = Math.cos(a) * an, k = (.34 + .66 * d / (R + .01)) * entre(.78, 1.15); c.copy(C(tonos[azar() * tonos.length | 0])).multiplyScalar(k); if (nieve && azar() < .62) c.lerp(blanco, entre(.55, .95));
      const A = [x, y, z], B = [x + ux * .6 + px, y + uy * .6, z + uz * .6 + pz], E2 = [x + ux, y + uy, z + uz], F = [x + ux * .6 - px, y + uy * .6, z + uz * .6 - pz];
      for (const v of [A, B, E2, A, E2, F]) { P.push(...v); Q.push(Math.cos(a) * .6, .7, Math.sin(a) * .6); K.push(c.r, c.g, c.b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g;
  }
  const igual = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  const mHoja = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide }); mHoja.onBeforeCompile = igual;
  const abetos = [abeto(['#3d5a33', '#4b6a3a', '#2f4a2c'])]; await respira(); abetos.push(abeto(['#a9782d', '#c08a35', '#5d6b32', '#8c6a2c'])); await respira(); abetos.push(abeto(['#3a5548', '#466354'], true)); await respira(); abetos.push(abeto(['#46602f', '#58723a', '#3a522b'])); await respira();
  const gHierba = (() => { const P = [], Q = [], K = []; for (let i = 0; i < 10; i++) { const a = azar() * 6.28, x = entre(-.07, .07), z = entre(-.07, .07), h = entre(.08, .2), dx = Math.cos(a) * h * .45, dz = Math.sin(a) * h * .45, px = -Math.sin(a) * .008, pz = Math.cos(a) * .008; for (const v of [[x - px, 0, z - pz, .5], [x + px, 0, z + pz, .5], [x + dx, h, z + dz, 1.2]]) { P.push(v[0], v[1], v[2]); Q.push(0, 1, .25); K.push(v[3], v[3], v[3]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g; })();
  const gRoca = (() => { const g = new T.IcosahedronGeometry(.5, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (ruido(x * 2.2 + 20, y * 2.2 + 20, z * 2.2 + 20) - .5) * 1.1; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; })();
  const mRoca = new T.MeshStandardMaterial({ roughness: 1 });

  // madera curada al aire
  const tabla = (tono, sat, luz) => lienzo(1024, 256, (g, w, h) => {
    g.fillStyle = `hsl(${tono},${sat}%,${luz}%)`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) { const y = azar() * h, a = entre(1, 7), f = azar() * 6; g.strokeStyle = azar() > .55 ? `rgba(255,244,222,${entre(.03, .14)})` : `rgba(48,28,12,${entre(.04, .2)})`; g.lineWidth = entre(.6, 2.6); g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / w * 6.283 + f) * a); g.stroke(); }
    for (let i = 0; i < 4; i++) { const x = entre(80, w - 80), y = entre(40, h - 40), s = entre(7, 15); for (let k = 5; k > 0; k--) { g.fillStyle = `rgba(58,32,14,${.1 + (5 - k) * .07})`; g.beginPath(); g.ellipse(x, y, s * k * .42, s * k * .2, 0, 0, 7); g.fill(); } }
  });
  const tT = tex(tabla(33, 27, 66)), tP = tex(tabla(27, 30, 38)); await respira();
  const mTabla = new T.MeshStandardMaterial({ map: tT, vertexColors: true, bumpMap: tT, bumpScale: .6, roughness: .88 }), mPoste = new T.MeshStandardMaterial({ map: tP, bumpMap: tP, bumpScale: .9, roughness: .85 }), mNieve = new T.MeshStandardMaterial({ color: '#f5f8fb', roughness: .85 });
  const mHierro = new T.MeshStandardMaterial({ color: '#4a4643', roughness: .42, metalness: .65 }), tCuerda = tex(lienzo(64, 64, (g) => { g.fillStyle = '#cbbba0'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(80,56,32,.55)'; g.lineWidth = 7; for (let i = -64; i < 128; i += 21) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 40, 0); g.stroke(); } })); tCuerda.repeat.set(1, 7);
  const mCuerda = new T.MeshStandardMaterial({ map: tCuerda, roughness: .95 });
  const PW = 4.24, Y0 = .62, Y1 = 2.86, ZP = -.16;
  const caja = (w, h, d, x, y, z, rz = 0) => { const g = new T.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
  const gTablas = (() => { const n = 7, h = (Y1 - Y0) / n, ps = []; for (let i = 0; i < n; i++) { const g = caja(PW - .1, h - .016, .05, 0, Y0 + (i + .5) * h, ZP + entre(-.008, .008)), u = g.attributes.uv, du = azar(), dv = azar(); for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) + du, u.getY(k) + dv); const l = entre(.86, 1.06); ps.push([g, new T.Color(l, l * entre(.97, 1), l * entre(.92, 1))]); } return une(ps); })();
  const teja = tex(lienzo(1024, 256, (g, w, h) => { g.fillStyle = '#3b2a1d'; g.fillRect(0, 0, w, h); for (let f = 0; f < 3; f++) for (let x = f % 2 ? -32 : 0; x < w; x += 64) { const l = entre(27, 41); g.fillStyle = `hsl(${entre(23, 31)},26%,${l}%)`; g.fillRect(x + 2, f * h / 3, 60, h / 3 - 4); g.fillStyle = 'rgba(20,10,4,.42)'; g.fillRect(x + 2, (f + 1) * h / 3 - 12, 60, 8); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,10,4,.16)'; g.fillRect(x + entre(4, 58), f * h / 3, 1.6, h / 3 - 6); } } }));
  const mTeja = new T.MeshStandardMaterial({ map: teja, bumpMap: teja, bumpScale: 1.4, roughness: .9 });

  // terreno de un tramo
  const TINTAS = [['#7d6243', '#5f6f35', '#8f7a52', '#a07c54'], ['#a87c46', '#8a8038', '#b9803a', '#b58a5c'], ['#eef3f8', '#dbe6f0', '#ffffff', '#dfe8f1'], ['#6f8a3c', '#8aa048', '#5f7536', '#b19468']].map(l => l.map(C));
  async function terreno(i) {
    const nx = 96, nz = 118, V = (nx + 1) * (nz + 1), pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), col = new Float32Array(V * 3), uv = new Float32Array(V * 2), ind = new Uint32Array(nx * nz * 6), c = C('#000'), t = C('#000'); let q = 0, k = 0;
    for (let a = 0; a <= nx; a++) { if (a % 6 === 0) await respira(); const lx = (a / nx - .5) * D, x = i * D + lx, w = pesos(x), wd = pesos(x + .05); for (let b = 0; b <= nz; b++) {
      const z = ZF + (ZB - ZF) * Math.pow(b / nz, 1.35), h = alto(x, z, w), nX = (h - alto(x + .05, z, wd)) / .05, nZ = (h - alto(x, z + .05, w)) / .05, l = 1 / Math.hypot(nX, 1, nZ);
      pos.set([lx, h, z], q * 3); nor.set([nX * l, l, nZ * l], q * 3); uv.set([x / 1.65, z / 1.65], q * 2);
      const n1 = fbm(x, z, .9), n2 = fbm(x, z, 2.6), senda = Math.exp(-(((z - 1.85 + (n1 - .5) * .7) / .78) ** 4)); c.setRGB(0, 0, 0);
      for (let m = 0; m < N; m++) if (w[m]) { const p = TINTAS[m]; t.copy(p[0]).lerp(p[1], suave(.38, .62, n1)).lerp(p[2], suave(.5, .72, n2) * .7).lerp(p[3], senda * .9); c.r += t.r * w[m]; c.g += t.g * w[m]; c.b += t.b * w[m]; }
      const s = .84 + n2 * .32; col.set([c.r * s, c.g * s, c.b * s], q * 3); q++;
      if (a < nx && b < nz) { const p = a * (nz + 1) + b; ind.set([p, p + nz + 1, p + 1, p + 1, p + nz + 1, p + nz + 2], k); k += 6; }
    } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ind, 1));
    const m = new T.Mesh(g, mSuelo); m.receiveShadow = true; return m;
  }
  const mSuelo = new T.MeshStandardMaterial({ vertexColors: true, map: tGrano, bumpMap: tBulto, bumpScale: 1.1, roughness: 1, side: T.DoubleSide });
  const O = new T.Object3D();
  function siembra(g, m, i, l, sombra = true) { const I = new T.InstancedMesh(g, m, l.length); l.forEach((o, k) => { O.position.set(o.x, alto(i * D + o.x, o.z, pesos(i * D + o.x)) - (o.u || 0), o.z); O.rotation.set(0, o.g, 0); if (o.e.length) O.scale.set(...o.e); else O.scale.setScalar(o.e); O.updateMatrix(); I.setMatrixAt(k, O.matrix); if (o.c) I.setColorAt(k, o.c); }); I.castShadow = sombra; I.receiveShadow = true; I.computeBoundingSphere(); return I; }

  // tramos: suelo, árboles y panel; las piezas colgadas van aparte porque se balancean
  const carga = new T.TextureLoader(), tramos = [], colgados = [];
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(30,16,6,.34)'); d.addColorStop(.5, 'rgba(30,16,6,.16)'); d.addColorStop(1, 'rgba(30,16,6,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  for (let i = 0; i < N; i++) {
    const F = new T.Group(); F.add(await terreno(i)); await respira();
    const arb = []; for (let k = 0; k < 13; k++) { const z = entre(-3.2, -10); arb.push({ x: ((k + azar()) / 13 - .5) * D, z, g: azar() * 6.28, e: entre(.62, 1.05) * (z < -6 ? 1.1 : .92), u: .06 }); } for (const s of [-1, 1]) arb.push({ x: s * entre(2.75, 3.15), z: entre(-1.7, -2.6), g: azar() * 6, e: entre(.78, 1), u: .05 });
    F.add(siembra(abetos[i], mHoja, i, arb)); await respira();
    if (i !== 2) { const h = [], tn = [['#73843a', '#a08c4a'], ['#b8933e', '#8f8a3c'], [], ['#7fa03c', '#9cb850']][i]; for (let k = 0; k < 900; k++) { const z = azar() < .4 ? entre(2.9, 4.9) : entre(.7, -5); h.push({ x: entre(-.5, .5) * D, z, g: azar() * 6.28, e: entre(.7, 1.5), u: .01, c: C(tn[0]).lerp(C(tn[1]), azar()) }); } F.add(siembra(gHierba, mHoja, i, h, false)); }
    const ro = []; for (let k = 0; k < 12; k++) { const z = azar() < .4 ? entre(3, 4.6) : entre(-.8, -6), e = entre(.1, .36); ro.push({ x: entre(-.5, .5) * D, z, g: azar() * 6, u: e * .1, e: [e * entre(1, 1.6), e * entre(.6, .9), e], c: i === 2 ? C('#dfe5ea') : C('#94877a').lerp(C('#6f655b'), azar()) }); } F.add(siembra(gRoca, mRoca, i, ro)); await respira();

    const pn = new T.Group(), pon = (g, m, sombra = true) => { const x = new T.Mesh(g, m); x.castShadow = sombra; x.receiveShadow = true; pn.add(x); return x; };
    pon(gTablas, mTabla);
    for (const s of [-1, 1]) { const g = new T.CylinderGeometry(.085, .1, 3.5, 20); const u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getY(k) * 2, u.getX(k)); g.translate(s * PW / 2, 1.42, ZP); pon(g, mPoste); }
    pon(caja(PW + .42, .13, .15, 0, Y1 + .02, ZP + .14), mPoste); // travesaño del que cuelga todo
    for (const s of [-1, 1]) { const g = new T.BoxGeometry(PW + .72, .06, .62); g.rotateX(s * .5); g.translate(0, 3.27, ZP + s * .255); pon(g, mTeja); if (i === 2) { const W = PW + .68, n = new T.BoxGeometry(W, .2, .62, 96, 5, 14), q = n.attributes.position; for (let k = 0; k < q.count; k++) { const x = q.getX(k), y = q.getY(k), z = q.getZ(k) * s, u = Math.abs(x) / (W / 2), v = z / .31, al = y / .2 + .5; const bo = Math.sqrt(Math.max(0, 1 - u ** 26)) * Math.sqrt(Math.max(0, 1 - Math.max(0, v) ** 6)); q.setXYZ(k, x, .03 + al * (.03 + bo * (.1 + ruido(x * 1.9 + 40, z * 3 + 40, 3) * .12)), s * (z + Math.max(0, v) * (ruido(x * 2.6 + 40, 9, 9) - .3) * .14)); } n.rotateX(s * .5); n.translate(0, 3.27, ZP + s * .255); n.computeVertexNormals(); pon(n, mNieve); } }
    if (i === 2) { const n = new T.CapsuleGeometry(.07, PW - .1, 4, 16); n.rotateZ(Math.PI / 2); n.scale(1, .5, 1); n.translate(0, Y1 + .1, ZP + .15); pon(n, mNieve); }
    F.add(pn); const E = F.clone(); S.add(F, E);

    const G = new T.Group(); S.add(G); tramos.push({ F, E, G });
    const fotos = await Promise.all(DEPORTES[i].piezas.map(p => carga.loadAsync(new URL('./' + p.f, import.meta.url).href))); await respira();
    DEPORTES[i].piezas.forEach((p, k) => {
      const t = fotos[k]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const pr = t.image.width / t.image.height, mw = p.w || 1.26, mh = p.h || 1.62; let w = mw, h = w / pr; if (h > mh) { h = mh; w = h * pr; }
      const cu = p.cu || .2, B = new T.Group(); B.position.set((k - 1) * 1.36 + (p.x || 0), Y1 - .02, ZP + .27); G.add(B);
      const g = new T.PlaneGeometry(w, h, 20, 8), ps = g.attributes.position; for (let m = 0; m < ps.count; m++) { const u = ps.getX(m) / (w / 2); ps.setZ(m, (1 - u * u) * .05); } g.translate(-(p.ox || 0) * w, -cu - h / 2 + (p.oy || 0) * h, 0);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: T.DoubleSide })); m.castShadow = true; m.userData = { i, k }; m.renderOrder = 3; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); B.add(m);
      const cd = new T.Mesh(new T.CylinderGeometry(.013, .013, cu + .06, 8), mCuerda); cd.position.set(0, -cu / 2 - .02, -.012); cd.castShadow = true; B.add(cd);
      const nudo = new T.Mesh(new T.TorusGeometry(.088, .015, 8, 28), mCuerda); nudo.rotation.y = Math.PI / 2; nudo.position.set(0, .03, -.13); nudo.scale.set(1.15, .92, 1); B.add(nudo);
      const gan = new T.Mesh(new T.TorusGeometry(.026, .007, 8, 20), mHierro); gan.position.set(0, -cu + .005, .006); B.add(gan);
      colgados.push({ B, m, i, f: entre(3.1, 3.9) - h * .35, a: 0, v: 0, gi: 0, vg: 0, fase: azar() * 6 });
    });
  }
  // nieve que cae solo en el tramo de mushing
  const nN = 420, pN = new Float32Array(nN * 3); for (let k = 0; k < nN; k++) pN.set([entre(-7, 7), entre(-.3, 5.5), entre(-6, 3.5)], k * 3); const gN = new T.BufferGeometry(); gN.setAttribute('position', new T.BufferAttribute(pN, 3));
  const copo = tex(lienzo(64, 64, g => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 30); d.addColorStop(0, '#fff'); d.addColorStop(.5, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }));
  const nevada = new T.Points(gN, new T.PointsMaterial({ map: copo, size: .055, transparent: true, depthWrite: false, opacity: 0, fog: false })); nevada.frustumCulled = false; nevada.renderOrder = 5; S.add(nevada);

  let pos = 0, meta = 0, vel = 0, velA = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, posS = -9;
  const vuelta = x => ((x + L / 2) % L + L) % L - L / 2, tmp = C('#fff');
  const mezcla = (dest, w, j) => { dest.setRGB(0, 0, 0); for (let i = 0; i < N; i++) { dest.r += LUZ[i][j].r * w[i]; dest.g += LUZ[i][j].g * w[i]; dest.b += LUZ[i][j].b * w[i]; } };
  function coloca() {
    tramos.forEach(({ F, E, G }, i) => { const x = vuelta(i * D - pos * D); F.position.x = G.position.x = x; E.position.x = x - (Math.sign(x) || 1) * L; G.visible = Math.abs(x) < D * 1.75; });
    sierra.position.x = vuelta(-pos * D) - L / 2; const w = pesos(((pos % N) + N) % N * D);
    mezcla(uCielo.a.value, w, 0); mezcla(uCielo.b.value, w, 1); S.fog.color.copy(uCielo.b.value); mezcla(sol.color, w, 2); sol.intensity = LUZ.reduce((s, l, i) => s + l[3] * w[i], 0);
    hemi.groundColor.copy(tmp.set('#7a6448')).lerp(C('#c6d6e6'), w[2]); nevada.material.opacity = w[2] * .92; nevada.visible = w[2] > .02; pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    const d = movil ? Math.max(9.6, 5.05 / (2 * Math.tan(Math.PI * 14 / 180) * cam.aspect)) : Math.max(10.2, 8.7 / (2 * Math.tan(Math.PI * 14 / 180) * cam.aspect));
    cam.position.set(0, 1.86, d); cam.lookAt(0, 2.02, 0); if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .172, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  // cada pieza es un péndulo que tira al acelerar y se calma solo
  function balancea(dt, ac, solo) {
    let vivo = false; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (const c of colgados) { for (let k = 0; k < n; k++) { const br = solo ? Math.sin(reloj * 1.1 + c.fase) * .05 : 0; c.v += (-c.a * c.f * c.f - c.v * 1.5 + ac * .19 + br) * h; c.a = lim(c.a + c.v * h, -.42, .42); c.vg += (-c.gi * 14 - c.vg * 2.1 + ac * .34 + br * 2.4) * h; c.gi = lim(c.gi + c.vg * h, -.75, .75); } if (Math.abs(c.a) + Math.abs(c.v) + Math.abs(c.gi) + Math.abs(c.vg) > .004) vivo = true; else if (!solo) c.a = c.v = c.gi = c.vg = 0; c.B.rotation.z = c.a; c.B.children[0].rotation.y = c.gi; }
    return vivo;
  }
  let impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida() && !lento; if (antes && !arrastra && pos === meta && !vel && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 3.8))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) * D / dt; vel += (v - vel) * (1 - Math.exp(-dt * 11)); if (Math.abs(vel) < .004 || q) vel = 0; const ac = lim((vel - velA) / dt, -26, 26); velA = vel;
    let vivo = false; if (q) colgados.forEach(c => { c.a = c.v = c.gi = c.vg = 0; c.B.rotation.z = c.B.children[0].rotation.y = 0; }); else vivo = balancea(dt, ac, solo);
    if (solo && nevada.visible) { for (let k = 0; k < nN; k++) { pN[k * 3 + 1] -= dt * (.42 + (k % 7) * .05); pN[k * 3] += Math.sin(reloj + k) * dt * .12; if (pN[k * 3 + 1] < -.4) pN[k * 3 + 1] = 5.4; } gN.attributes.position.needsUpdate = true; }
    coloca(); if (pos !== posS || vivo) { impar = !impar; if (!lento || impar || !vivo) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || vel || vivo || solo) despierta(); else antes = 0;
  }
  let nR = 0, sR = 0, arranque = 0; // si el equipo va justo se quitan la brisa y sombras; la nitidez no baja de 1,5 y los dos primeros segundos no cuentan
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const toca = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); const t = rayo.intersectObjects(colgados.filter(c => c.i === actual).map(c => c.m))[0]; return t && t.object.userData; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) { if (e.pointerType === 'mouse') escena.style.cursor = toca(e) ? 'pointer' : ''; return; } escena.style.cursor = ''; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .7, 270, 860); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { meta = Math.round(m0); const t = toca(e); if (t) { location.href = 'producto/' + DEPORTES[t.i].piezas[t.k].s + '.html'; return; } }
    else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .3; // al llegar, el panel entra y el equipo se balancea
  medida(); await prepara(r, S, cam, T); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); mqQuieto.addEventListener('change', despierta);
}
