// El banco del taller de Telde, con su luz azul y su tira naranja. Los ordenadores son las fotos reales de la tienda; el banco, la placa y las piezas son el escenario
// que explica qué lleva cada uno, con los datos de su ficha.
const EQ = [
  { k: 'office', s: 'equipo-office', n: 'Equipo Office', p: 469, img: 'assets/p/7-0.webp', c: 'Office', cpu: ['Intel', 'DUAL CORE'], nCpu: 'Intel Dual Core', ram: 1, ssd: 1, m2: 0, hdd: 0, gt: 0, rtx: 0, alto: 1.84,
    l: [['Procesador', 'Intel Dual Core'], ['Memoria', '8 GB'], ['Disco', 'SSD de 480 GB'], ['Monitor', '20 pulgadas']] },
  { k: 'medium', s: 'equipo-medium', n: 'Equipo Medium', p: 708, img: 'assets/p/5-0.webp', c: 'Medium', cpu: ['AMD', 'RYZEN 5'], nCpu: 'Ryzen 5 5600G', ram: 2, ssd: 0, m2: 1, hdd: 0, gt: 1, rtx: 0, alto: 1.62,
    l: [['Procesador', 'AMD Ryzen 5 5600G'], ['Memoria', '16 GB'], ['Disco', 'SSD M.2 de 1 TB'], ['Gráfica', 'GT 730 de 2 GB'], ['Monitor', '22 pulgadas']] },
  { k: 'gaming', s: 'equipo-gaming', n: 'Equipo Gaming', p: 1118, img: 'assets/p/2-0.webp', c: 'Gaming', cpu: ['Intel', 'i7'], nCpu: 'Intel i7', ram: 4, ssd: 0, m2: 1, hdd: 1, gt: 0, rtx: 1, alto: 1.74,
    l: [['Procesador', 'Intel i7'], ['Memoria', '32 GB'], ['Disco', 'SSD M.2 de 1 TB y disco de 1 TB'], ['Gráfica', 'RTX 3050'], ['Monitor', '22 pulgadas']] }
];
const N = EQ.length, mod = i => ((i % N) + N) % N, euro = v => String(v).replace(/(\d)(\d{3})$/, '$1.$2') + ' €';
const raiz = document.querySelector('[data-bt]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), capa = q$('[data-bt-notas]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve solo, pero al tocarla va suave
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
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = -1, irA = i => pinta(mod(i));

q$('[data-bt-elige]').innerHTML = EQ.map((e, i) => `<button type="button" data-bt-ir="${i}" aria-pressed="false" aria-label="${e.n}, ${euro(e.p)}">${e.c}</button>`).join('');
function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const e = EQ[i];
  q$('[data-bt-nombre]').textContent = e.n; q$('[data-bt-precio]').textContent = euro(e.p); q$('[data-bt-ver]').href = 'producto/' + e.s + '.html';
  q$('[data-bt-lista]').innerHTML = e.l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  raiz.querySelectorAll('[data-bt-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  const f = q$('[data-bt-foto]'); if (!f.hidden) f.innerHTML = `<img src="assets/pieza3d/k-${e.k}.webp" alt="${e.n}">`;
}
pinta(2);
raiz.querySelectorAll('[data-bt-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.btIr)));
q$('[data-bt-bolsa]').addEventListener('click', () => { const e = EQ[actual]; window.GGanadir && window.GGanadir({ s: e.s, n: e.n, p: e.p, img: e.img, c: 1 }); });
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-bt-foto]').hidden = false; irA = pinta; const a = actual; actual = -1; pinta(a);
  q$('[data-bt-ayuda]').textContent = 'Elige un equipo y mira qué piezas lleva y cuánto cuesta.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    Promise.all([import('./three.module.min.js'), Promise.race([document.fonts.load('60px Anton'), new Promise(f => setTimeout(f, 2500))]).catch(() => 0)]).then(([T]) => montar(T)).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  S.background = new T.Color('#060a2c');
  const tex = (c, rx, ry) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry); return t; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });

  // ---- formas
  function redondo(w, h, d, R = .012) {
    R = Math.min(R, w / 2.01, h / 2.01, d / 2.01); const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
    const eje = (v, s) => { const k = Math.round((v + .5) * 5), e = s / 2; return [-e, -e + R * .3, -e + R, e - R, e - R * .3, e][k]; };
    for (let i = 0; i < p.count; i++) { const v = [eje(p.getX(i), w), eje(p.getY(i), h), eje(p.getZ(i), d)], c = [lim(v[0], R - w / 2, w / 2 - R), lim(v[1], R - h / 2, h / 2 - R), lim(v[2], R - d / 2, d / 2 - R)], u = [v[0] - c[0], v[1] - c[1], v[2] - c[2]], L = Math.hypot(...u) || 1;
      p.setXYZ(i, c[0] + u[0] / L * R, c[1] + u[1] / L * R, c[2] + u[2] / L * R); n.setXYZ(i, u[0] / L, u[1] / L, u[2] / L); }
    return g;
  }
  const pon = (G, g, m, x = 0, y = 0, z = 0, o = {}) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); k.castShadow = !o.sinSombra; k.receiveShadow = true; G.add(k); return k; };
  const caja = (G, m, w, h, d, x, y, z, o = {}) => pon(G, redondo(w, h, d, o.R), m, x, y + h / 2, z, o); // y es la base
  const cil = (G, m, R, h, x, y, z, o = {}) => pon(G, new T.CylinderGeometry(o.R2 || R, R, h, o.seg || 28), m, x, y + h / 2, z, o);
  const O = new T.Object3D(), C = new T.Color();
  const enjambre = (G, g, m, L) => { const k = new T.InstancedMesh(g, m, L.length); L.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, c], i) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(sx, sy, sz); O.updateMatrix(); k.setMatrixAt(i, O.matrix); if (c) k.setColorAt(i, C.set(c)); }); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; G.add(k); return k; };
  const letrero = (w, h, W, f) => { const t = tex(lienzo(W, Math.round(W * h / w), f)); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })); };
  const enciende = (g, x, y, R, gr) => { g.lineWidth = gr; g.beginPath(); g.arc(x, y, R, -Math.PI / 2 + .3, -Math.PI / 2 - .3 + Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x, y - R * 1.2); g.lineTo(x, y); g.stroke(); }; // el botón de encendido de su logo

  // ---- reflejos: el cuarto a oscuras con la luz azul arriba, la lámpara y la tira naranja abajo
  {
    const E = new T.Scene(); E.background = new T.Color('#0a1040'); const luz = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    luz('#fff3e2', 9, 3, 2, 2.5, 6, 3); luz('#2f6bff', 7, 9, 1.4, 0, 4, -6); luz('#5cc8ff', 6, 7, .3, 0, 2.6, -6); luz('#ff7a1f', 5, 10, .4, 0, -1.2, 6); luz('#8fa6ff', 2, 2, 5, -7, 2, 1); luz('#ffffff', 3, 1, 4, 7, 3, 2);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .62; pm.dispose();
  }
  await respira();
  S.add(new T.HemisphereLight('#6d8cff', '#201530', .8));
  const foco = new T.SpotLight('#fff1dd', 150, 16, .46, .75, 1.8); foco.position.set(2.6, 6, 3.6); foco.target.position.set(.1, 0, -.1); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 12; foco.shadow.bias = -.0004; foco.shadow.normalBias = .022; foco.shadow.radius = 5; S.add(foco, foco.target);
  const contra = new T.PointLight('#2f7bff', 16, 9, 1.8); contra.position.set(-2.6, 2.3, -1.8); S.add(contra);
  const frente = new T.DirectionalLight('#dfe6ff', 1.5); frente.position.set(-1.5, 2.2, 6); S.add(frente);
  const naranja = new T.PointLight('#ff7a1f', 5, 5, 1.8); naranja.position.set(0, -.5, 3); S.add(naranja);

  // ---- pared, balda con luz, tablero de herramientas y encendido de neón
  const Zp = -2.75, YB = 2.62;
  const pared = lienzo(2048, 1024, (g, w, h) => { // 14 x 7, base en y = -1
    const Y = y => h - (y + 1) / 7 * h, X = x => (x + 7) / 14 * w; g.fillStyle = '#0a1575'; g.fillRect(0, 0, w, h);
    let d = g.createLinearGradient(0, Y(YB), 0, Y(-.2)); d.addColorStop(0, '#2f63ff'); d.addColorStop(.16, '#2147e0'); d.addColorStop(.55, '#1229a8'); d.addColorStop(1, '#0a1466'); g.fillStyle = d; g.fillRect(0, Y(YB), w, h);
    d = g.createLinearGradient(0, Y(YB), 0, 0); d.addColorStop(0, '#59b4ff'); d.addColorStop(.12, '#2c6cf5'); d.addColorStop(.6, '#1530b4'); d.addColorStop(1, '#0a1466'); g.fillStyle = d; g.fillRect(0, 0, w, Y(YB));
    d = g.createRadialGradient(X(.3), Y(1.2), 30, X(.3), Y(1.2), 760); d.addColorStop(0, 'rgba(120,160,255,.4)'); d.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    d = g.createLinearGradient(0, Y(.55), 0, Y(-.05)); d.addColorStop(0, 'rgba(4,6,40,0)'); d.addColorStop(1, 'rgba(4,6,40,.6)'); g.fillStyle = d; g.fillRect(0, Y(.55), w, h);
    for (let i = 0; i < 16000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,20,.05)'; const s = 1 + azar() * 3; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  { const p = new T.Mesh(new T.PlaneGeometry(14, 7), new T.MeshBasicMaterial({ map: tex(pared), toneMapped: false })); p.position.set(0, 2.5, Zp); S.add(p); }
  await respira();
  const blanco = M('#dfe4f4', { roughness: .42 }), negro = M('#14161c', { roughness: .5, metalness: .2 }), acero = M('#c4cad6', { roughness: .28, metalness: .95 }), oro = M('#e0b050', { roughness: .3, metalness: 1 });
  caja(S, blanco, 9, .07, .42, 0, YB, Zp + .22, { R: .01 });
  { const led = new T.Mesh(new T.BoxGeometry(9, .018, .02), new T.MeshBasicMaterial({ color: '#c9f2ff', toneMapped: false })); led.position.set(0, YB - .012, Zp + .05); S.add(led); }
  { // tablero perforado con destornilladores de mango naranja
    const px = 2.35, py = 1.2, tab = lienzo(512, 512, (g, w) => { g.fillStyle = '#2b3a86'; g.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = '#04061c'; g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 5, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,150,255,.28)'; g.lineWidth = 1.5; g.stroke(); } });
    caja(S, M('#20294f'), 1.74, 1.54, .045, px, py - .77, Zp + .04, { R: .015 }); { const k = new T.Mesh(new T.PlaneGeometry(1.7, 1.5), M('#fff', { map: tex(tab, 1.4, 1.24), roughness: .55 })); k.position.set(px, py, Zp + .066); k.receiveShadow = true; S.add(k); } const nar = M('#ff6a14', { roughness: .4 }), G = new T.Group(); G.position.set(px, py, Zp + .16); S.add(G);
    const mango = new T.LatheGeometry([[0, 0], [.03, 0], [.046, .02], [.05, .08], [.04, .13], [.047, .2], [.05, .26], [.04, .3], [0, .31]].map(([a, b]) => new T.Vector2(a, b)), 20);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .2, l = .5 - i * .06; pon(G, mango, i % 2 ? negro : nar, x, .3, 0); cil(G, acero, .012, l, x, .3 - l, 0, { seg: 12 }); caja(G, negro, .09, .03, .1, x, .27, -.03); }
    for (const s of [-1, 1]) { pon(G, new T.CapsuleGeometry(.032, .34, 6, 14), nar, .56 + s * .055, -.02, 0, { rz: s * .13 }); pon(G, redondo(.05, .24, .04, .015), acero, .56 - s * .018, .3, 0, { rz: s * .05 }); } cil(G, acero, .035, .05, .56, .2, 0, { rx: Math.PI / 2 }).position.set(.56, .2, .01);
    for (let i = 0; i < 3; i++) pon(G, new T.TorusGeometry(.13 + i * .012, .014, 10, 44), M(['#2f6bff', '#ff6a14', '#dfe4f4'][i], { roughness: .55 }), -.42 + i * .03, -.42, i * .02);
  }
  { // botón de encendido en neón, el de su logo
    const m = new T.MeshBasicMaterial({ color: '#ff8a3a', toneMapped: false }), G = new T.Group(); G.position.set(-1.72, 1.2, Zp + .1); S.add(G); const a = new T.TorusGeometry(.33, .026, 14, 72, Math.PI * 2 - .62), k = new T.Mesh(a, m); k.rotation.z = Math.PI / 2 + .31; G.add(k); const b = new T.Mesh(new T.CapsuleGeometry(.026, .3, 6, 14), m); b.position.y = .22; G.add(b);
    const h = tex(lienzo(256, 256, g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,120,40,.5)'); d.addColorStop(.4, 'rgba(255,110,30,.24)'); d.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); })), s = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.MeshBasicMaterial({ map: h, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.position.z = -.06; G.add(s);
  }
  await respira();
  // ---- banco: tablero blanco, tira naranja y armarios, como el suyo
  const XB = 11, ZF = 1.95;
  caja(S, M('#cfd6ee', { roughness: .34 }), XB, .11, ZF - Zp, 0, -.11, (ZF + Zp) / 2, { R: .02 });
  { const n = 150, L = []; for (let i = 0; i < n; i++) L.push([-XB / 2 + (i + .5) * XB / n, -.135, ZF - .06]); const k = enjambre(S, new T.SphereGeometry(.013, 8, 6), new T.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false }), L); k.castShadow = false;
    const pu = tex(lienzo(1024, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#ff9a3c'); d.addColorStop(.1, '#b8551b'); d.addColorStop(.4, '#3a2348'); d.addColorStop(1, '#0b0f3a'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(5,6,30,.75)'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 5, h); }), 2, 1);
    const f = new T.Mesh(new T.PlaneGeometry(XB, 1.6), new T.MeshBasicMaterial({ map: pu, toneMapped: false })); f.position.set(0, -.92, ZF - .1); S.add(f);
    const P = []; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) P.push([-XB / 2 + i * XB / 8 + s * .09, -.36, ZF - .06]); enjambre(S, new T.SphereGeometry(.03, 14, 10), oro, P); }

  // ---- la placa: pistas pintadas dos veces, en color y en luz
  const B = new T.Group(); B.position.set(.05, .05, .38); S.add(B);
  caja(S, M('#10173f', { roughness: .85 }), 4.3, .022, 2.5, .25, 0, .4, { R: .01 }); // manta antiestática
  const PW = 2.4, PD = 2, TW = 2048, TH = 1707, u = TW / PW, px = x => (x + PW / 2) * u, pz = z => (z + PD / 2) * u;
  const cLuz = document.createElement('canvas'); cLuz.width = TW / 2; cLuz.height = Math.round(TH / 2); const gl = cLuz.getContext('2d'); gl.scale(.5, .5); gl.fillStyle = '#000'; gl.fillRect(0, 0, TW, TH);
  const cPl = lienzo(TW, TH, (g, w, h) => {
    g.fillStyle = '#0a1238'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = azar() > .5 ? 'rgba(90,120,255,.03)' : 'rgba(0,0,0,.09)'; g.fillRect(azar() * w, azar() * h, 3, 3); }
    // pistas: salen rectas, giran a 45 grados y siguen rectas
    const pista = (x0, z0, x1, z1, hor, gr = 3.4, fuerte = 1) => { const a = [px(x0), pz(z0)], b = [px(x1), pz(z1)], dx = b[0] - a[0], dy = b[1] - a[1], P = [a]; if (hor) { const l = Math.min(Math.abs(dy), Math.abs(dx)) * Math.sign(dx), m = (dx - l) * .5; P.push([a[0] + m, a[1]], [a[0] + m + l, b[1]]); } else { const l = Math.min(Math.abs(dx), Math.abs(dy)) * Math.sign(dy), m = (dy - l) * .5; P.push([a[0], a[1] + m], [b[0], a[1] + m + l]); } P.push(b);
      for (const [c, col, l] of [[g, `rgba(66,104,232,${.75 * fuerte})`, gr], [gl, `rgba(70,140,255,${.9 * fuerte})`, gr * 1.1]]) { c.strokeStyle = col; c.lineWidth = l; c.lineJoin = 'round'; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); }
      for (const q of [a, b]) { g.fillStyle = '#c9a052'; g.beginPath(); g.arc(q[0], q[1], gr * 1.6, 0, 7); g.fill(); g.fillStyle = '#0a1238'; g.beginPath(); g.arc(q[0], q[1], gr * .7, 0, 7); g.fill(); } };
    for (let i = 0; i < 30; i++) pista(.1, -.72 + i * .02, .37, -.92 + i * .034, 1);
    for (let i = 0; i < 26; i++) pista(-.44 + i * .019, -.12, -.72 + i * .042, .26, 0);
    for (let i = 0; i < 18; i++) pista(.06 + i * .014, -.1, .54 + i * .02, .22, 0, 3);
    for (let i = 0; i < 14; i++) pista(.95, .28 + i * .026, 1.1, .06 + i * .054, 1, 3);
    for (let i = 0; i < 16; i++) pista(.5, .34 + i * .018, .32, .62 + i * .022, 1, 3);
    for (let i = 0; i < 12; i++) pista(-.92, -.72 + i * .05, -.5, -.66 + i * .036, 1, 4, .8);
    for (let i = 0; i < 12; i++) pista(-1.14 + i * .03, .5, -1.0 + i * .045, .93, 0, 3, .7);
    for (let i = 0; i < 10; i++) pista(.45 + i * .03, .72, .6 + i * .05, .95, 0, 3, .7);
    for (let i = 0; i < 340; i++) { const x = azar() * w, y = azar() * h; g.fillStyle = 'rgba(201,160,82,.75)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(224,231,255,.8)'; g.lineWidth = 3; for (const [x, z, a, b] of [[-.2, -.42, .64, .64], [.6, -.45, .56, 1.12], [-.1, .78, .92, .2], [.74, .46, .52, .52]]) g.strokeRect(px(x - a / 2), pz(z - b / 2), a * u, b * u);
    g.fillStyle = '#eef1ff'; g.textBaseline = 'middle'; g.font = '92px Anton,Impact,sans-serif'; g.fillText('TECN', px(-1.1), pz(.88)); const a = g.measureText('TECN').width; g.strokeStyle = '#ff7a1f'; enciende(g, px(-1.1) + a + 46, pz(.88) + 3, 31, 8); g.fillText('VAN', px(-1.1) + a + 92, pz(.88));
    g.font = '30px Anton,Impact,sans-serif'; g.fillStyle = 'rgba(224,231,255,.8)'; for (const [t, x, z] of [['CPU', -.5, -.8], ['DDR', .36, .16], ['M.2', -.54, .65], ['SATA', 1.0, .18], ['TELDE', .5, .94]]) g.fillText(t, px(x), pz(z));
  });
  await respira();
  const uOnda = { value: -1 }, mPl = new T.MeshStandardMaterial({ map: tex(cPl), emissiveMap: tex(cLuz), emissive: '#5f9dff', emissiveIntensity: .32, roughness: .4, metalness: .25 });
  mPl.onBeforeCompile = s => { s.uniforms.uOnda = uOnda; s.fragmentShader = 'uniform float uOnda;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    float dl = length((vEmissiveMapUv - vec2(.416, .71)) * vec2(2.4, 2.)); totalEmissiveRadiance *= 1. + 9. * exp(-pow((dl - uOnda) * 5., 2.));`); };
  const canto = M('#0d1640', { roughness: .6 });
  { const k = new T.Mesh(new T.BoxGeometry(PW, .045, PD), [canto, canto, mPl, canto, canto, canto]); k.position.y = .012; k.castShadow = k.receiveShadow = true; B.add(k); }
  const Y0 = .035; // cara de arriba
  for (const [x, z] of [[-1.12, -.92], [1.12, -.92], [-1.12, .3], [1.12, .92], [.02, .92], [.3, -.95]]) { const c = cil(B, oro, .045, .008, x, Y0, z); c.castShadow = false; cil(B, acero, .032, .022, x, Y0 + .006, z, { R2: .026 }); pon(B, new T.BoxGeometry(.04, .003, .008), negro, x, Y0 + .029, z, { ry: x * 3, sinSombra: 1 }); }
  // disipadores con aletas
  const alu = M('#2b46b8', { roughness: .32, metalness: .85 }), aluO = M('#39415e', { roughness: .34, metalness: .85 });
  const aletas = (x, z, w, d, h, n, porX, m) => { caja(B, m, w, .05, d, x, Y0, z, { R: .008 }); for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; porX ? caja(B, m, w / n * .5, h, d, x + t * w, Y0 + .04, z, { R: .005 }) : caja(B, m, w, h, d / n * .5, x, Y0 + .04, z + t * d, { R: .005 }); } };
  aletas(-.76, -.46, .17, .68, .17, 9, 0, alu); aletas(-.22, -.88, .7, .15, .17, 10, 1, alu);
  await respira();
  // puertos de atrás, zócalo, ranuras y conectores
  { const m = M('#aab2c4', { roughness: .3, metalness: .9 }); let z = -.86; for (const [d, h] of [[.2, .27], [.16, .3], [.2, .3], [.16, .24]]) { caja(B, m, .27, h, d, -1.09, Y0, z, { R: .006 }); for (const y of [.3, .7]) caja(B, negro, .01, h * .26, d * .66, -1.226, Y0 + h * y - h * .13, z, { R: .002 }); z += d / 2 + .11; } }
  const CX = -.2, CZ = -.42;
  caja(B, M('#d8d3c6', { roughness: .7 }), .56, .03, .56, CX, Y0, CZ, { R: .008 }); for (const s of [-1, 1]) { caja(B, acero, .6, .022, .06, CX, Y0 + .03, CZ + s * .27, { R: .008 }); caja(B, acero, .055, .022, .5, CX + s * .275, Y0 + .03, CZ, { R: .008 }); }
  { const c = new T.CatmullRomCurve3([[.36, .05, -.3], [.36, .05, .22], [.34, .05, .3], [.27, .05, .31]].map(([x, y, z]) => new T.Vector3(CX + x, Y0 + y, CZ + z))); pon(B, new T.TubeGeometry(c, 40, .011, 10), acero); }
  const RX = i => .42 + i * .12, ranura = M('#1c2033', { roughness: .5 });
  for (let i = 0; i < 4; i++) { const m = i % 2 ? ranura : M('#2f55e0', { roughness: .45 }); caja(B, m, .055, .055, 1.02, RX(i), Y0, -.45, { R: .006 }); for (const s of [-1, 1]) caja(B, blanco, .05, .1, .045, RX(i), Y0, -.45 + s * .525, { R: .01, rx: s * .12 }); }
  caja(B, acero, 1.08, .075, .06, -.2, Y0, .3, { R: .012 }); caja(B, negro, 1.02, .078, .022, -.2, Y0, .3, { R: .003 }); caja(B, ranura, .1, .07, .07, .39, Y0, .3);
  caja(B, ranura, .34, .06, .05, -.92, Y0, .62, { R: .006 });
  caja(B, ranura, .06, .06, .18, -.52, Y0, .78, { R: .005 }); cil(B, oro, .028, .04, .37, Y0, .78, { seg: 6 });
  caja(B, M('#e9ebf4', { roughness: .5 }), .11, .13, .56, 1.08, Y0, -.42, { R: .008 }); { const L = []; for (let i = 0; i < 12; i++) for (const s of [-1, 1]) L.push([1.08 + s * .024, Y0 + .131, -.67 + i * .0455]); enjambre(B, new T.BoxGeometry(.03, .006, .03), negro, L); }
  caja(B, M('#e9ebf4', { roughness: .5 }), .24, .13, .11, -.72, Y0, -.93, { R: .008 });
  for (let i = 0; i < 3; i++) caja(B, negro, .13, .09, .13, 1.12, Y0, .24 + i * .17, { R: .008 });
  { const k = caja(B, aluO, .44, .1, .44, .74, Y0, .46, { R: .018 }); const l = letrero(.4, .4, 256, (g, w) => { g.strokeStyle = '#ff7a1f'; g.lineCap = 'round'; enciende(g, w / 2, w * .54, w * .25, 17); }); l.material.emissive = new T.Color('#ff6a14'); l.material.emissiveMap = l.material.map; l.material.emissiveIntensity = .9; l.rotation.x = -Math.PI / 2; l.position.set(.74, Y0 + .102, .46); B.add(l); }
  // bobinas, condensadores y lo menudo
  { const b = []; for (let i = 0; i < 7; i++) b.push([-.6, Y0 + .04, -.74 + i * .095]); for (let i = 0; i < 6; i++) b.push([-.5 + i * .1, Y0 + .04, -.75]); enjambre(B, redondo(.078, .08, .078, .012), M('#4a5068', { roughness: .45, metalness: .4 }), b);
    const c = []; for (let i = 0; i < 6; i++) c.push([-.95 + i * .001, Y0 + .06, -.08 + i * .062]); for (const [x, z] of [[.22, -.7], [.22, -.6], [.22, -.2], [.3, .1], [.98, .06], [.98, -.06], [.26, .5], [-.5, .5], [-.38, .5], [.95, .82], [.86, .82], [.77, .82]]) c.push([x, Y0 + .06, z]); enjambre(B, new T.CylinderGeometry(.027, .029, .12, 20), M('#aeb6c8', { roughness: .3, metalness: .85 }), c); enjambre(B, new T.CylinderGeometry(.02, .02, .004, 20), negro, c.map(([x, y, z]) => [x, y + .061, z]));
    const s = []; const libre = (x, z) => !(Math.abs(x - CX) < .35 && Math.abs(z - CZ) < .36) && !(x > .33 && x < .87 && z < .13) && !(Math.abs(z - .3) < .07 && x < .5) && !(Math.abs(z - .88) < .1 && x < -.1) && !(x > .48 && z > .2 && z < .72) && !(x < -.62 && z < .1) && !(Math.abs(z - .78) < .09 && Math.abs(x + .08) < .5); while (s.length < 240) { const x = entre(-1.14, 1.14), z = entre(-.95, .95); if (libre(x, z)) s.push([x, Y0 + .008, z, entre(.7, 1.6), 1, entre(.7, 1.3), azar() > .5 ? 0 : Math.PI / 2, ['#b99c6a', '#1b1d26', '#6c7288', '#c9cede'][azar() * 4 | 0]]); } enjambre(B, new T.BoxGeometry(.026, .016, .015), M('#fff', { roughness: .5 }), s);
    for (const [x, z, a] of [[.98, .95 - .02, .12], [.3, .72, .1], [-.98, .46, .14]]) caja(B, negro, a, .025, a, x, Y0, z, { R: .004 }); }
  await respira();

  // ---- piezas que entran y salen: cada una en su grupo, con la base en su sitio
  const PZ = [], pieza = (x, y, z, vale, giro, sale = 1.5) => { const G = new T.Group(); G.position.set(x, y, z); G.userData.b = [x, y, z]; B.add(G); PZ.push({ G, vale, giro, sale, p: -1, orden: PZ.length * .37 % 1 }); return G; };
  // procesador: la tapa metálica con el nombre grabado
  const chip = new T.Group(); chip.position.set(CX, Y0 + .04, CZ); B.add(chip); caja(chip, M('#1f6b4a', { roughness: .6 }), .44, .022, .44, 0, 0, 0, { R: .004 }); caja(chip, M('#d5dae4', { roughness: .24, metalness: 1 }), .37, .04, .37, 0, .02, 0, { R: .02 });
  const grab = EQ.map(e => { const l = letrero(.33, .33, 384, (g, w, h) => { g.fillStyle = '#161a2b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '52px Figtree,sans-serif'; g.fillText(e.cpu[0], w / 2, h * .28); let t = 150; do { g.font = t + 'px Anton,Impact,sans-serif'; t -= 4; } while (g.measureText(e.cpu[1]).width > w * .9); g.fillText(e.cpu[1], w / 2, h * .62); }); l.rotation.x = -Math.PI / 2; l.position.y = .0625; chip.add(l); return l; });
  // memoria: 8 GB por barra
  const luces = [];
  for (let i = 0; i < 4; i++) {
    const G = pieza(RX(i), Y0 + .05, -.45, e => +(e.ram > [0, 2, 1, 3][i]), .2); caja(G, M('#123a28'), .016, .3, .96, 0, 0, 0, { R: .003 }); caja(G, M('#1b2140', { roughness: .3, metalness: .8 }), .05, .25, .94, 0, .05, 0, { R: .012 }); const m = new T.MeshBasicMaterial({ color: '#5a8cff', toneMapped: false }); luces.push(m); caja(G, m, .036, .035, .9, 0, .292, 0, { R: .012 });
    for (const s of [-1, 1]) { const l = letrero(.8, .17, 512, (g, w, h) => { g.fillStyle = '#ff7a1f'; g.fillRect(0, h * .2, 12, h * .6); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = h * .72 + 'px Anton,Impact,sans-serif'; g.fillText('8 GB', 34, h * .54); }); l.rotation.y = s * Math.PI / 2; l.position.set(s * .027, .175, 0); G.add(l); }
  }
  { // SSD M.2
    const G = pieza(-.09, Y0 + .035, .78, e => e.m2, .5, 1.1); caja(G, M('#101a2e', { roughness: .4 }), .84, .014, .15, 0, 0, 0, { R: .003 }); caja(G, M('#232a48', { roughness: .3, metalness: .7 }), .74, .024, .135, .01, .013, 0, { R: .005 }); const l = letrero(.7, .125, 512, (g, w, h) => { g.fillStyle = '#eef1ff'; g.textBaseline = 'middle'; g.font = h * .78 + 'px Anton,Impact,sans-serif'; g.fillText('SSD M.2   1 TB', 14, h * .55); g.fillStyle = '#ff7a1f'; g.fillRect(w - 26, 0, 26, h); }); l.rotation.x = -Math.PI / 2; l.position.set(.01, .038, 0); G.add(l); caja(G, oro, .03, .016, .13, -.42, -.001, 0, { R: .002 });
  }
  const cable = (G, hx, hz, color) => { const [bx, , bz] = G.userData.b, c = new T.CatmullRomCurve3([[1.2 - bx, .02, .24 - bz], [1.32 - bx, .03, .22 - bz], [hx - .12, .1, hz - .16], [hx, .05, hz], [hx + .02, .05, hz + .08]].map(v => new T.Vector3(...v))); const t = new T.TubeGeometry(c, 60, .03, 10); pon(G, t, M(color, { roughness: .5 })).scale.y = 1; };
  const etiqueta = (G, w, d, y, a, b, fondo, tinta) => { const l = letrero(w, d, 512, (g, W, H) => { g.fillStyle = fondo; g.fillRect(0, 0, W, H); g.fillStyle = tinta; g.textBaseline = 'middle'; let t = H * .52; do { g.font = t + 'px Anton,Impact,sans-serif'; t -= 3; } while (g.measureText(a).width > W * .8); g.fillText(a, W * .07, H * .4); g.font = H * .17 + 'px Figtree,sans-serif'; g.fillText(b, W * .07, H * .8); g.fillStyle = '#ff7a1f'; g.fillRect(W * .93, 0, W * .07, H); }); l.rotation.x = -Math.PI / 2; l.position.y = y; G.add(l); };
  { const G = pieza(1.74, -.025, .52, e => e.ssd, -.5); caja(G, M('#20263c', { roughness: .35, metalness: .75 }), .7, .075, .5, 0, 0, 0, { R: .014 }); etiqueta(G, .6, .4, .077, '480 GB', 'Disco SSD', '#dfe5fb', '#0c1240'); cable(G, -.05, -.27, '#2f6bff'); }
  { const G = pieza(1.78, -.025, .5, e => e.hdd, .4); const m = M('#b9c0d0', { roughness: .3, metalness: .95 }); caja(G, m, .74, .19, .98, 0, 0, 0, { R: .02 }); pon(G, new T.CylinderGeometry(.3, .3, .008, 56), M('#cdd3e0', { roughness: .22, metalness: 1 }), 0, .192, -.14); cil(G, acero, .05, .012, 0, .19, -.14); etiqueta(G, .58, .32, .1925, '1 TB', 'Disco duro', '#dfe5fb', '#0c1240'); G.children[G.children.length - 1].position.z = .29; for (const a of [-1, 1]) for (const b of [-1, 1]) cil(G, acero, .022, .006, a * .33, .19, b * .45, { seg: 16 }); cable(G, 0, -.5, '#ff6a14'); }
  // tarjetas gráficas, de pie en su ranura y con los ventiladores hacia nosotros
  const helices = [], aspas = (() => { const v = [], n = 9; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const t = (j + a) / 6, R = .24 + t * .7, g = i / n * 6.283 + t * .62 + b * (.42 + t * .1); v.push(Math.cos(g) * R, Math.sin(g) * R, (b - .5) * .34 * (1 - t * .3)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })();
  const mAspa = M('#3a4058', { roughness: .38, metalness: .3, side: T.DoubleSide }), aros = [];
  const ventilador = (G, x, y, z, R, rgb) => { pon(G, new T.CylinderGeometry(R * 1.04, R * 1.04, .02, 56), M('#07080f', { roughness: .9 }), x, y, z, { rx: Math.PI / 2 }); let m = acero; if (rgb) { m = new T.MeshBasicMaterial({ color: '#ff5fd0', toneMapped: false }); aros.push(m); } pon(G, new T.TorusGeometry(R * 1.05, rgb ? .011 : .008, 10, 72), m, x, y, z + .012, { sinSombra: 1 }); const a = new T.Mesh(aspas, mAspa); a.scale.set(R, R, .14); a.position.set(x, y, z + .034); a.receiveShadow = true; G.add(a); helices.push(a); pon(G, new T.CylinderGeometry(R * .25, R * .28, .035, 32), M('#1a1e30', { roughness: .3, metalness: .6 }), x, y, z + .035, { rx: Math.PI / 2 }); };
  const grafica = (w, h, d, vale, vent, nombre, rgb) => {
    const x0 = -.74, G = pieza(x0 + w / 2 - (rgb ? .3 : .06), Y0 + .06, .3, vale, 0, 1.45); caja(G, M('#0d1c30'), w, h * .96, .022, 0, .02, 0, { R: .003 }); caja(G, oro, .84, .04, .018, -w / 2 + (rgb ? .84 : .54), -.02, 0, { R: .002 }); caja(G, M(rgb ? '#39405c' : '#33406a', { roughness: .36, metalness: .55 }), w * .97, h * .9, d, .01, .08, d / 2 + .014, { R: .035 });
    if (rgb) { caja(G, M('#565e78', { roughness: .3, metalness: .85 }), w * .95, h * .82, .016, 0, .1, -.022, { R: .006 }); for (const s of [-1, 1]) pon(G, redondo(.03, h * .84, .012, .005), M('#8b93ac', { roughness: .3, metalness: .9 }), s * .035, .08 + h * .45, d + .016, { rz: -.42 }); const m = new T.MeshBasicMaterial({ color: '#7a5cff', toneMapped: false }); aros.push(m); caja(G, m, w * .74, .014, .03, .02, .08 + h * .9 - .005, d * .3, { R: .006 }); }
    caja(G, acero, .018, h * 1.12, d + .06, -w / 2 - .012, -.04, d / 2, { R: .004 }); vent.forEach(([x, y, R]) => ventilador(G, x, y, d + .016, R, rgb));
    const l = letrero(w * .62, d * .55, 512, (g, W, H) => { g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = H * .92 + 'px Anton,Impact,sans-serif'; g.fillText(nombre, W / 2, H * .55); }); l.rotation.x = -Math.PI / 2; l.position.set(0, .08 + h * .9 + .002, d * .66); G.add(l); return G;
  };
  grafica(.98, .4, .13, e => e.gt, [[.06, .26, .145]], 'GT 730  2 GB'); grafica(1.66, .52, .24, e => e.rtx, [[-.4, .315, .2], [.42, .315, .2]], 'RTX 3050', 1);
  await respira();

  // ---- los ordenadores: su foto recortada, de pie al fondo del banco
  const carga = new T.TextureLoader(), fotos = await Promise.all(EQ.map(e => carga.loadAsync(new URL('./k-' + e.k + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 64, g => { g.scale(1, .5); const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, 'rgba(3,4,28,.8)'); d.addColorStop(.5, 'rgba(3,4,28,.4)'); d.addColorStop(1, 'rgba(3,4,28,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const kits = fotos.map((t, i) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const h = EQ[i].alto, w = h * t.image.width / t.image.height, G = new T.Group(), g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false })); m.renderOrder = 3; m.userData.i = i; const s = new T.Mesh(new T.PlaneGeometry(w * 1.12, .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, .006, -.12); s.renderOrder = 2; G.add(s, m); S.add(G); return { G, m, s }; });

  // ---- rótulos pegados a cada pieza
  const txt = { cpu: e => e.nCpu, ram: e => e.ram * 8 + ' GB de memoria', graf: e => e.rtx ? 'RTX 3050' : e.gt ? 'GT 730' : '', disco: e => e.hdd ? 'Disco de 1 TB' : e.ssd ? 'SSD de 480 GB' : '' };
  const notas = [['cpu', CX, .12, CZ, 34], ['ram', .6, .36, -.8, 34], ['graf', -.72, .56, .4, 20], ['disco', 1.78, .2, .5, 30]].map(([k, x, y, z, palo]) => { const d = document.createElement('span'); d.className = 'bt-nota'; d.style.setProperty('--palo', palo + 'px'); capa.appendChild(d); return { k, d, palo, v: new T.Vector3(x, y, z), t: null }; });
  const V = new T.Vector3();

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false;
  const estado = (vale, orden) => { const a = mod(Math.floor(pos)), b = mod(a + 1), f = pos - Math.floor(pos), va = vale(EQ[a]), vb = vale(EQ[b]); return va === vb ? va : va > vb ? 1 - suave(.06 + orden * .1, .42 + orden * .1, f) : suave(.48 + orden * .1, .84 + orden * .1, f); };
  function coloca() {
    const f = pos - Math.floor(pos), cerca = mod(Math.round(pos)), dc = pos - Math.round(pos);
    B.rotation.y = -.36 + Math.sin(dc * Math.PI) * .42;
    for (const z of PZ) { const p = estado(z.vale, z.orden); if (p === z.p) continue; z.p = p; const [x, y, w] = z.G.userData.b, s = 1 - p; z.G.visible = p > .015; z.G.position.set(x, y + Math.pow(s, 1.4) * z.sale, w); z.G.rotation.set(s * .35, s * z.giro * 2, s * .25); z.G.scale.setScalar(.35 + .65 * suave(0, .4, p)); }
    const sal = Math.pow(Math.sin(f * Math.PI), 2); chip.position.y = Y0 + .04 + sal * .62; chip.rotation.set(0, dc * 6.283, 0); grab.forEach((g, i) => { g.visible = i === cerca; });
    kits.forEach(({ G, m, s }, i) => { let d = i - pos; d -= Math.round(d / N) * N; const a = Math.abs(d), op = 1 - suave(.3, .72, a); G.visible = op > .01; G.position.set(.02 + d * 3.1, 0, -1.72 - a * .5); G.rotation.y = -d * .5; m.rotation.x = -.16; m.material.opacity = op; s.material.opacity = op; });
    B.updateMatrixWorld(); const W = escena.clientWidth, H = escena.clientHeight, e = EQ[cerca], nitida = 1 - suave(.1, .24, Math.abs(dc));
    for (const n of notas) { const t = txt[n.k](e); if (t !== n.t) { n.t = t; if (t) n.d.textContent = t; n.w = 0; } n.d.style.opacity = t ? nitida : 0; if (!t) continue; V.copy(n.v); if (n.k === 'graf' && e.gt) V.set(movil ? -.72 : -.5, .46, .4); if (n.k === 'disco' && e.ssd) V.set(1.74, .06, .28); V.applyMatrix4(B.matrixWorld).project(cam); if (!n.w) { n.w = n.d.offsetWidth; n.h = n.d.offsetHeight; }
      n.d.style.transform = `translate(${lim((V.x + 1) / 2 * W - n.w / 2, 6, W - n.w - 6).toFixed(1)}px,${((1 - V.y) / 2 * H - (n.h + n.palo)).toFixed(1)}px)`; }
    pinta(cerca);
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    const ancho = movil ? 4 : 0; cam.fov = 28; const dist = movil ? Math.max(8.2, ancho / (2 * Math.tan(14 * Math.PI / 180) * cam.aspect) + .9) : lim(13.4 / cam.aspect, 8.3, 9.6); const inc = .57;
    cam.position.set(0, .5 + Math.sin(inc) * dist, Math.cos(inc) * dist - .3); cam.lookAt(movil ? .2 : .1, movil ? .55 : .66, -.3);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .145, h * .01, w, h);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); notas.forEach(n => { n.w = 0; }); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9;
  function vida(t) { // colores de la luz y ventiladores
    const v = estado(e => e.rtx, 0); aros.forEach((m, i) => m.color.setHSL((.6 + t * .05 + i * .13) % 1, .95, .62)); luces.forEach((m, i) => m.color.setHSL(v > .5 ? (.58 + t * .05 + i * .06) % 1 : .62, .95, .64)); helices.forEach((a, i) => { a.rotation.z = -t * 5 - i; });
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida() && !lento, reposo = !arrastra && pos === meta && !vel;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - pos) < .0005) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .003 || q) vel = 0;
    if (solo) reloj += dt; vida(reloj); const f = pos - Math.floor(pos); uOnda.value = f > .001 && f < .999 ? (f * 3.4) % 1.7 : solo ? (reloj * .55) % 4 : -1; coloca();
    if (pos !== posS) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || vel || solo || arrastra) despierta(); else antes = 0;
  }
  // Si el equipo va justo se para lo que se mueve solo; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .55, 260, 680); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(kits.filter(k => k.G.visible).map(k => k.m))[0]; if (t && t.object.userData.i === actual) { location.href = 'producto/' + EQ[actual].s + '.html'; return; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .3, -.5, .5) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.prepend(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; vida(0);
  medida(); PZ.forEach(z => { z.G.visible = true; }); await prepara(r, S, cam); PZ.forEach(z => { z.p = -1; }); coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; capa.classList.add('puestas'); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
