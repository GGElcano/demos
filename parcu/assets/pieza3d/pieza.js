// Una comunidad con su plan de llaves: se coge una llave y se abren solo sus puertas.
// Las llaves, los buzones y el armero son las fotos reales de su web; solo el edificio está modelado.
const PUERTAS = [
  { id: 'portal', n: 'Portal', en: 'el portal', v: 'Ver los buzones', s: 'buzones-comunitarios' },
  { id: 'garaje', n: 'Garaje', en: 'el garaje', v: 'Ver los automatismos', s: 'automatismo-de-garaje' },
  { id: 'trasteros', n: 'Trasteros', en: 'los trasteros', v: 'Ver los cilindros', s: 'cilindro-de-seguridad' },
  { id: 'a', n: '1.º A', en: 'su casa', v: 'Ver la caja fuerte', s: 'caja-fuerte-bull-safe' },
  { id: 'b', n: '1.º B', en: 'su casa', v: 'Ver el cilindro', s: 'cilindro-tesa-st6' },
  { id: 'cuarto', n: 'Contadores', en: 'el cuarto de contadores', v: 'Ver el control de accesos', s: 'control-de-accesos' }
];
const LLAVES = [
  { f: 'azul', n: 'Llave del 1.º A', q: 'el 1.º A', t: 'Abre el portal, el garaje, los trasteros y su casa.', a: [1, 1, 1, 1, 0, 0] },
  { f: 'verde', n: 'Llave del 1.º B', q: 'el 1.º B', t: 'Abre el portal, el garaje, los trasteros y su casa. La del vecino, no.', a: [1, 1, 1, 0, 1, 0] },
  { f: 'amarilla', n: 'Llave del cartero', q: 'el cartero', t: 'Abre el portal para llegar a los buzones, y nada más.', a: [1, 0, 0, 0, 0, 0] },
  { f: 'rosa', n: 'Llave de la limpieza', q: 'la limpieza', t: 'Abre las zonas comunes: el portal, el garaje y los trasteros.', a: [1, 1, 1, 0, 0, 0] },
  { f: 'gris', n: 'Llave maestra', q: 'la maestra', t: 'Abre las seis puertas del edificio con una sola llave.', a: [1, 1, 1, 1, 1, 1] }
];
const raiz = document.querySelector('[data-pl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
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
let actual = 0, alCambiar = () => {};
function escribe(n, t, v, s) { q$('[data-pl-nombre]').textContent = n; q$('[data-pl-abre]').textContent = t; const a = q$('[data-pl-ver]'); a.textContent = v; a.href = 'producto/' + s + '.html'; }
function elige(i) {
  i = (i + LLAVES.length) % LLAVES.length; const l = LLAVES[i], antes = actual; actual = i;
  escribe(l.n, l.t, 'Ver el amaestramiento', 'amaestramiento-de-llaves');
  raiz.querySelectorAll('[data-pl-ir]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  q$('[data-pl-img]').src = 'assets/pieza3d/k-' + l.f + '.webp'; if (i !== antes) alCambiar();
}
function puerta(i) {
  const p = PUERTAS[i], q = LLAVES.filter(l => l.a[i]).map(l => l.q), y = q.length > 1 ? q.slice(0, -1).join(', ') + ' y ' + q[q.length - 1] : q[0];
  escribe(p.n, (q.length === LLAVES.length ? 'Entran todas las llaves: ' : q.length > 1 ? 'Aquí entran ' : 'Aquí entra ') + y + '.', p.v, p.s);
}
raiz.querySelectorAll('[data-pl-ir]').forEach(b => b.addEventListener('click', () => elige(+b.dataset.plIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); elige(actual + d); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-pl-foto]').hidden = false; q$('.pl-txt p').textContent = 'Coge una llave y mira qué puertas abre.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); }); }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = v => { v = lim(v, 0, 1); return v * v * (3 - 2 * v); };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
  // reflejos de estudio para el metal
  { const E = new T.Scene(); E.background = new T.Color('#27466e'); const p = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    p('#fff3d6', 6, -4, 5, 5, 4, 3); p('#cfe2ff', 3, 6, 2, 2, 2, 6); p('#ffffff', 2, 0, 7, 0, 7, 7); p('#7a6a50', 1, 0, -5, 0, 14, 14);
    const g = new T.PMREMGenerator(r); S.environment = g.fromScene(E, .035).texture; S.environmentIntensity = .42; g.dispose(); }
  S.add(new T.HemisphereLight('#cfe3ff', '#51617a', .75));
  const sol = new T.DirectionalLight('#ffe9c4', 2.9); sol.position.set(-6, 9, 9); sol.target.position.set(0, 1.5, 0); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -5, near: 2, far: 26 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .025; sol.shadow.radius = 4; S.add(sol, sol.target);
  await respira();

  const casa = new T.Group(); S.add(casa);
  const pon = (g, m, x, y, z, padre = casa, som = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = som; o.receiveShadow = true; padre.add(o); return o; };
  const caja = (w, h, d, m, x, y, z, padre, som) => pon(new T.BoxGeometry(w, h, d), m, x, y, z, padre, som);
  const redondo = (w, h, d, rr, m, x, y, z, padre) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + rr, -b); s.lineTo(a - rr, -b); s.quadraticCurveTo(a, -b, a, -b + rr); s.lineTo(a, b - rr); s.quadraticCurveTo(a, b, a - rr, b); s.lineTo(-a + rr, b); s.quadraticCurveTo(-a, b, -a, b - rr); s.lineTo(-a, -b + rr); s.quadraticCurveTo(-a, -b, -a + rr, -b); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d / 2); return pon(g, m, x, y, z, padre); };

  // texturas
  const motas = (g, w, h, n, a, b, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? a : b; const t = .6 + azar() * s; g.fillRect(azar() * w, azar() * h, t, t); } };
  const revoco = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, w, h); motas(g, w, h, 16000, 'rgba(255,255,255,.5)', 'rgba(110,110,110,.17)', 2.2); });
  const piedra = lienzo(1024, 512, (g, w, h) => { g.fillStyle = '#8c8577'; g.fillRect(0, 0, w, h); const f = 6, a = h / f; for (let y = 0; y < f; y++) { let x = -azar() * 90; while (x < w) { const l = 110 + azar() * 90; g.fillStyle = `hsl(${36 + azar() * 8},${12 + azar() * 9}%,${66 + azar() * 13}%)`; g.fillRect(x + 2, y * a + 2, l - 4, a - 4); x += l; } } motas(g, w, h, 14000, 'rgba(255,255,255,.2)', 'rgba(60,45,30,.17)', 2.4); });
  await respira();
  const losa = lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#8f99a6'; g.fillRect(0, 0, w, h); const a = 128; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = 76 + azar() * 8; g.fillStyle = `hsl(212,12%,${l}%)`; g.fillRect(x * a + 2, y * a + 2, a - 4, a - 4); } motas(g, w, h, 16000, 'rgba(255,255,255,.2)', 'rgba(30,45,70,.14)', 2); });
  const madera = (h0, s0, l0) => lienzo(512, 512, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(${h0 + azar() * 4},${s0}%,${l0 + azar() * 6}%)`; g.fillRect(i * w / 6, 0, w / 6, h); for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${azar() > .5 ? '30,12,2' : '255,205,150'},${.05 + azar() * .11})`; g.lineWidth = .8 + azar() * 1.6; const x = (i + azar()) * w / 6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, h * .3, x - 5, h * .6, x + 2, h); g.stroke(); } g.fillStyle = 'rgba(20,8,0,.55)'; g.fillRect(i * w / 6, 0, 2, h); } });
  const suelo = madera(28, 42, 46), roble = madera(24, 48, 34), azulM = madera(212, 62, 24);
  await respira();

  // peana: la plaza de la maqueta
  const W = 6.6, H1 = 1.78, H2 = 1.72, FZ = .8, BZ = -1.1, G = .13;
  redondo(7.7, 4.7, .3, .45, M('#e2e8f0', { roughness: .55 }), 0, -.19, .5).rotation.x = -Math.PI / 2;
  const plaza = redondo(7.44, 4.44, .02, .36, M('#ffffff', { map: tex(losa, .55, .55), roughness: .9 }), 0, -.012, .5); plaza.rotation.x = -Math.PI / 2; plaza.castShadow = false;
  // vado del garaje
  const vado = pon(new T.PlaneGeometry(1.62, 1.9), M('#ffffff', { map: tex(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#5b636e'; g.fillRect(0, 0, w, h); motas(g, w, h, 9000, 'rgba(255,255,255,.14)', 'rgba(0,0,0,.2)', 2); g.fillStyle = '#E9DE17'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); }))}), 0, .012, 1.76); vado.rotation.x = -Math.PI / 2; vado.castShadow = false;

  // huecos: [centro x, ancho, base, alto]
  const X = [-2.2, 0, 2.2], hueco = [[-2.2, 1.04, 0, 1.36], [0, 1.66, 0, 1.3], [2.2, .8, 0, 1.3], [-2.55, .76, 0, 1.28], [-.35, .76, 0, 1.28], [2.2, .76, 0, 1.28]];
  const ventana = [[-1.62, .66], [.58, .66]];
  const mBlanco = M('#f6f3ea', { map: tex(revoco, .5, .5), bumpMap: tex(revoco, .5, .5, false), bumpScale: .6, roughness: .95 }), mPiedra = M('#ffffff', { map: tex(piedra, .42, .8), bumpMap: tex(piedra, .42, .8, false), bumpScale: 1.2, roughness: .95 });
  function fachada(y0, h, hs, m) {
    const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, h); s.lineTo(-W / 2, h); s.closePath();
    for (const [x, w, b, a] of hs) { const p = new T.Path(); p.moveTo(x - w / 2, b + .003); p.lineTo(x - w / 2, b + a); p.lineTo(x + w / 2, b + a); p.lineTo(x + w / 2, b + .003); p.closePath(); s.holes.push(p); }
    return pon(new T.ExtrudeGeometry(s, { depth: G, bevelEnabled: false }), m, 0, y0, FZ - G);
  }
  fachada(0, H1, hueco.slice(0, 3), mPiedra); fachada(H1, H2, [...hueco.slice(3), ...ventana.map(([x, w]) => [x, w, .48, .8])], mBlanco);
  await respira();
  const HT = H1 + H2, prof = FZ - BZ, zc = (FZ + BZ) / 2;
  caja(W, HT, G, mBlanco, 0, HT / 2, BZ + G / 2);
  for (const s of [-1, 1]) { caja(G, H1, prof - G * 1.02, mPiedra, s * (W / 2 - G / 2), H1 / 2, zc - G * .5); caja(G, H2, prof - G * 1.02, mBlanco, s * (W / 2 - G / 2), H1 + H2 / 2, zc - G * .5); }
  const mForj = M('#f1efe8'); for (const x of [-1.1, 1.1]) caja(G, HT, prof - 2 * G, M('#efe9dc'), x, HT / 2, zc);
  caja(W - .02, .1, prof - .04, mForj, 0, H1 - .02, zc - .02); caja(W - .02, .1, prof - .04, mForj, 0, HT - .05, zc - .02);
  // interiores: suelo y pared de cada cuarto
  const mSu = M('#ffffff', { map: tex(suelo, 1.3, 1.1), roughness: .6 }), dentro = [];
  const pared = ['#e8d9b4', '#c9ced6', '#d8cdb8', '#dfc99a', '#a9c3c4', '#cfd4da'];
  for (let i = 0; i < 6; i++) {
    const x = X[i % 3], y = i < 3 ? 0 : H1 + .03, h = 1.62;
    const mp = M(pared[i], { roughness: 1, emissive: '#ffcf87', emissiveIntensity: 0 });
    caja(2.05, h, .02, mp, x, y + h / 2, BZ + G + .012, casa, false); for (const s of [-1, 1]) caja(.02, h, prof - 2 * G, mp, x + s * 1.02, y + h / 2, zc, casa, false);
    caja(2.04, .02, prof - G, i > 2 && i < 5 ? mSu : M(i === 1 ? '#8a9099' : '#b7b2a8', { roughness: .7 }), x, y + .012, zc, casa, false);
    const luz = new T.PointLight('#ffd08a', 0, 3.4, 1.6); luz.position.set(x, y + 1.42, .1); casa.add(luz);
    dentro.push({ mp, luz, a: 0 });
  }
  await respira();

  // fotos reales recortadas dentro del edificio
  const carga = new T.TextureLoader(), trae = async f => { const t = await carga.loadAsync(new URL('./' + f + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  const [tB, tA, tZ, ...tK] = await Promise.all(['r-buzones', 'r-armero', 'r-buzon', ...LLAVES.map(l => 'k-' + l.f)].map(trae));
  const foto = (t, alto, x, y, z, som = true, padre = casa) => {
    const w = alto * t.image.width / t.image.height, m = new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, roughness: .7, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12 });
    const o = pon(new T.PlaneGeometry(w, alto), m, x, y, z, padre, som); o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5 }); return o;
  };
  const fB = foto(tB, .92, -2.2, .86, BZ + G + .06, false), fA = foto(tA, 1.18, -2.42, H1 + .62, -.42), fZ = foto(tZ, .4, -1.42, .86, FZ + .03);
  fZ.material.color.set('#fff3e4');

  // garaje: un coche tapado con su funda
  { const nx = 70, ny = 60, pos = [], ind = [], per = u => { // de morro a techo: capó, luna y techo bajo la tela
      const q = [[0, .16], [.02, .4], [.2, .47], [.42, .52], [.62, .84], [.8, .9], [1, .9]]; let k = 0; while (k < q.length - 2 && u > q[k + 1][0]) k++; const [a, b] = q[k], [c, d] = q[k + 1], v = suave((u - a) / (c - a)); return b + (d - b) * v; };
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = j / ny, s = i / nx * 2 - 1, top = per(u), e = Math.pow(Math.abs(s), 6), med = .58 - .05 * u * u, cae = suave((Math.abs(s) - .72) / .28), pl = cae * (Math.sin(u * 34 + s) * .5 + Math.sin(u * 61 + 2) * .3) * .022, x = Math.sign(s) * (Math.min(1, Math.abs(s) / .74) * med * (1 - .12 * (1 - cae) * u) + cae * .05 + pl), y = top * (1 - e * .04) * (1 - cae) + (.1 + Math.sin(u * 27) * .014) * cae + Math.sin(s * 9 + u * 14) * .006; pos.push(x, y, .42 - u * 1.2); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ind.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } }
    // frente: la tela cae hasta casi el suelo con pliegues
    const b0 = pos.length / 3; for (let j = 0; j <= 14; j++) for (let i = 0; i <= nx; i++) { const v = j / 14, y = pos[i * 3 + 1]; pos.push(pos[i * 3] * (1 + v * .02), y + (.1 - y) * v, .42 + Math.sin(v * Math.PI * .5) * .05 + Math.sin(i * .62) * .012 * v); if (i < nx && j < 14) { const k = b0 + j * (nx + 1) + i; ind.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); pon(g, M('#b9c3cf', { roughness: 1, side: T.DoubleSide, map: tex(revoco, 1, 1) }), 0, .02, 0);
    for (const x of [-.47, .47]) { const w = pon(new T.CylinderGeometry(.16, .16, .15, 28), M('#1c2026', { roughness: .85 }), x, .175, .36); w.rotation.z = Math.PI / 2; } }
  // trasteros: estantería con cajas
  const mMet = M('#7d8894', { metalness: .7, roughness: .35 }), cartones = ['#c79a62', '#b98850', '#d3aa74'].map(c => M(c, { roughness: .95 }));
  for (const y of [.12, .56, 1]) { caja(1.5, .035, .4, mMet, 2.2, y, -.7); let x = 1.56; while (x < 2.75) { const w = .2 + azar() * .16, h = .18 + azar() * .16; caja(w, h, .3, cartones[azar() * 3 | 0], x + w / 2, y + .018 + h / 2, -.68).rotation.y = (azar() - .5) * .16; x += w + .05; } }
  for (const x of [1.46, 2.94]) for (const z of [-.88, -.52]) caja(.03, 1.3, .03, mMet, x, .65, z);
  // casas: sofá, lámpara, cuadro; contadores con sus esferas
  const blando = (w, h, d, m, x, y, z) => redondo(w, h, d, .06, m, x, y, z), mSofa = M('#2f6db5', { roughness: 1 }), mSofa2 = M('#d99a2b', { roughness: 1 });
  blando(.72, .22, .42, mSofa, -1.62, H1 + .22, -.5); blando(.72, .42, .12, mSofa, -1.62, H1 + .42, -.72);
  blando(1.1, .22, .42, mSofa2, .15, H1 + .22, -.55); blando(1.1, .42, .12, mSofa2, .15, H1 + .42, -.77); for (const s of [-1, 1]) blando(.12, .34, .44, mSofa2, .15 + s * .58, H1 + .27, -.55);
  const laton = M('#d4a640', { metalness: .85, roughness: .28 }), pant = M('#fff2d0', { emissive: '#ffd890', emissiveIntensity: .25, side: T.DoubleSide });
  for (const [x, z] of [[.86, -.7]]) { pon(new T.CylinderGeometry(.012, .012, .8, 8), laton, x, H1 + .45, z); pon(new T.CylinderGeometry(.09, .15, .2, 24, 1, true), pant, x, H1 + .92, z); pon(new T.CylinderGeometry(.1, .11, .02, 24), laton, x, H1 + .04, z); }
  for (let i = 0; i < 6; i++) { const x = 1.75 + (i % 3) * .45, y = H1 + (i < 3 ? 1.12 : .62); redondo(.32, .36, .1, .03, M('#e8ecf0', { roughness: .4 }), x, y, BZ + G + .09); const d = pon(new T.CylinderGeometry(.09, .09, .03, 24), M('#1b2b44', { roughness: .2 }), x, y + .04, BZ + G + .17); d.rotation.x = Math.PI / 2; caja(.02, .4, .02, laton, x, y - .32, BZ + G + .05); }
  await respira();

  // puertas
  const hojas = [], mPom = M('#e9eef4', { metalness: .95, roughness: .16 }), mMarco = M('#33414f', { roughness: .5, metalness: .3 });
  const lamps = [];
  hueco.forEach(([x, w, , h], i) => {
    const y = i < 3 ? 0 : H1 + .035, alto = h - (i < 3 ? .02 : .04), z = FZ - .05;
    for (const s of [-1, 1]) caja(.045, alto, .17, mMarco, x + s * (w / 2 - .02), y + alto / 2, FZ - .055); caja(w, .045, .17, mMarco, x, y + alto - .015, FZ - .055);
    // aplique sobre la puerta: se enciende cuando la llave abre
    const ml = M('#cfd6df', { emissive: '#ffd45c', emissiveIntensity: 0, roughness: .3 }); const ly = y + h + (i === 1 ? .37 : .34); pon(new T.CylinderGeometry(.055, .085, .09, 24), mMarco, x, ly + .055, FZ + .1); pon(new T.SphereGeometry(.052, 20, 14), ml, x, ly, FZ + .1, casa, false); caja(.03, .03, .1, mMarco, x, ly + .07, FZ + .05); lamps.push(ml);
    if (i === 1) { // seccional: lamas que suben y se recogen en el techo
      const n = 6, a = alto / n, L = [], ml2 = M('#dfe5ec', { roughness: .45, metalness: .25 }); for (let k = 0; k < n; k++) { const o = redondo(w - .1, a - .014, .035, .012, ml2, x, 0, z); L.push(o); }
      const tira = caja(.3, .03, .03, mPom, 0, 0, .04, L[0]); tira.castShadow = false; hojas.push({ i, L, a, y0: y + .01, tope: alto, z, x }); return;
    }
    const dos = i === 0, n = dos ? 2 : 1, an = (w - .07) / n;
    const P = [];
    for (let k = 0; k < n; k++) {
      const lado = dos && k ? 1 : -1, eje = new T.Group(); eje.position.set(x + lado * (w / 2 - .035), y + .01, z); casa.add(eje); const cx = -lado * an / 2;
      if (dos) { const m = M('#ffffff', { map: tex(roble), roughness: .5 }); for (const s of [-1, 1]) caja(.075, alto - .05, .05, m, cx + s * (an / 2 - .045), alto / 2 - .02, 0, eje); for (const yy of [.13, alto - .1]) caja(an - .02, yy < .5 ? .24 : .09, .05, m, cx, yy, 0, eje);
        const v = caja(an - .15, alto - .36, .015, new T.MeshPhysicalMaterial({ color: '#bfe0f5', roughness: .06, transparent: true, opacity: .3, envMapIntensity: 1.6 }), cx, alto / 2 + .05, 0, eje, false); v.receiveShadow = false; const t = pon(new T.CylinderGeometry(.013, .013, .5, 12), mPom, -lado * (an - .055), alto / 2, .055, eje); }
      else {
        const m = i === 2 ? M('#8b98a8', { metalness: .35, roughness: .45 }) : i === 5 ? M('#c4ccd6', { metalness: .3, roughness: .45 }) : M('#ffffff', { map: tex(i === 3 ? azulM : roble), roughness: .5 });
        caja(an - .015, alto - .05, .05, m, cx, alto / 2 - .02, 0, eje);
        if (i === 3 || i === 4) for (const yy of [.33, .87]) { const c = redondo(an - .24, yy < .5 ? .36 : .5, .014, .02, m, cx, yy + .02, .028, eje); c.castShadow = false; }
        else for (let j = 0; j < 7; j++) { const c = caja(an - .3, .014, .012, mMarco, cx, .98 + j * .03, .028, eje, false); }
        pon(new T.CylinderGeometry(.03, .03, .02, 20), mPom, -lado * (an - .09), alto * .49, .034, eje).rotation.x = Math.PI / 2; const man = caja(.12, .018, .018, mPom, -lado * (an - .14), alto * .49, .065, eje); man.castShadow = false;
        const bom = pon(new T.CylinderGeometry(.02, .02, .03, 20), laton, -lado * (an - .09), alto * .4, .034, eje); bom.rotation.x = Math.PI / 2;
      }
      P.push({ eje, lado });
    }
    hojas.push({ i, P });
  });
  await respira();
  // rótulos
  const marca = [[-2.2, H1 - .28], [0, H1 - .3], [2.2, H1 - .3], [-2.55, HT - .24], [-.35, HT - .24], [2.2, HT - .24]];
  const zonasT = [];
  PUERTAS.forEach((p, i) => { const [x, w, , h] = hueco[i], y = i < 3 ? 0 : H1; const an = p.n.length > 7 ? .8 : p.n.length > 5 ? .62 : .46;
    const c = lienzo(Math.round(512 * an / .5), 148, (g, w, h) => { g.fillStyle = '#00275A'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '600 88px Outfit, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.n, w / 2, h / 2 + 6); });
    const pl = caja(an, .145, .02, M('#00275A', { roughness: .4 }), x, y + h + .13, FZ + .012); const cara = pon(new T.PlaneGeometry(an - .01, .14), new T.MeshBasicMaterial({ map: tex(c), toneMapped: false }), x, y + h + .13, FZ + .024, casa, false); cara.receiveShadow = false;
    const z = new T.Mesh(new T.BoxGeometry(i < 3 ? 2 : 1.5, 1.6, .3), new T.MeshBasicMaterial()); z.position.set(x, y + .8, FZ + .02); z.visible = false; z.userData.i = i; casa.add(z); zonasT.push(z); });

  // ventanas con contraventana azul
  const vidrio = new T.MeshPhysicalMaterial({ color: '#9fc6e8', roughness: .08, transparent: true, opacity: .38, envMapIntensity: 1.5 }), mCarp = M('#fbfaf5', { roughness: .6 });
  for (const [x, w] of ventana) { const y = H1 + .88; caja(w, .8, .012, vidrio, x, y, FZ - .07, casa, false); for (const s of [-1, 0, 1]) caja(.045, .8, .06, mCarp, x + s * (w / 2 - .02), y, FZ - .05); for (const s of [-1, 1]) caja(w, .045, .06, mCarp, x, y + s * .38, FZ - .05); caja(w + .14, .05, .14, mPiedra, x, y - .43, FZ + .04);
    const j = caja(w - .04, .14, .15, M('#a4552f'), x, H1 + .17, FZ + .12); const gh = new T.IcosahedronGeometry(.075, 2), mh = M('#3f7a35', { roughness: 1 }), mf = M('#e9de17', { roughness: .9 }); for (let k = 0; k < 7; k++) { pon(gh, mh, x - w / 2 + .09 + k * .082, H1 + .29 + azar() * .03, FZ + .12 + (azar() - .5) * .06); pon(new T.IcosahedronGeometry(.026, 1), mf, x - w / 2 + .08 + k * .085, H1 + .36 + azar() * .03, FZ + .16 + (azar() - .5) * .08); } }

  // galería con barandilla
  caja(W + .16, .1, .74, mForj, 0, H1 + .0, FZ + .36); caja(W + .18, .05, .05, mPiedra, 0, H1 - .02, FZ + .74);
  { const n = 62, I = new T.InstancedMesh(new T.CylinderGeometry(.009, .009, .5, 6), M('#0b3566', { metalness: .4, roughness: .4 }), n + 16), O = new T.Object3D(); for (let i = 0; i < n; i++) { O.position.set(-W / 2 - .04 + i * (W + .08) / (n - 1), H1 + .3, FZ + .7); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } for (let i = 0; i < 16; i++) { O.position.set((i < 8 ? -1 : 1) * (W / 2 + .04), H1 + .3, FZ + .04 + (i % 8) * .085); O.updateMatrix(); I.setMatrixAt(n + i, O.matrix); } I.castShadow = true; casa.add(I);
    const mr = M('#0b3566', { metalness: .4, roughness: .35 }); caja(W + .14, .035, .05, mr, 0, H1 + .56, FZ + .7); for (const s of [-1, 1]) caja(.05, .035, .7, mr, s * (W / 2 + .04), H1 + .56, FZ + .36);
    const mp = M('#ffffff', { map: tex(roble, .3, 1), roughness: .7 }); for (const x of [-3.24, -1.1, 1.1, 3.24]) { caja(.1, H2 - .05, .1, mp, x, H1 + H2 / 2, FZ + .66); caja(.1, H1 - .05, .1, mPiedra, x, H1 / 2 - .02, FZ + .66); } caja(W + .2, .12, .12, mp, 0, HT - .05, FZ + .66); }
  await respira();

  // tejado de teja
  { const alero = FZ + 1.02, cum = zc - .1, hy = 1.12, atras = BZ - .3, y0 = HT + .03, base = M('#8a4527', { roughness: 1 });
    const s = new T.Shape(); s.moveTo(alero, 0); s.lineTo(cum, hy); s.lineTo(atras, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: W + .3, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate((W + .3) / 2, 0, 0); pon(g, [mBlanco, base], 0, y0, 0);
    const teja = new T.CylinderGeometry(.078, .092, .3, 10, 1, true, -Math.PI / 2, Math.PI), nx = 45, filas = [[alero, cum, 1], [atras, cum, -1]].map(([a, b, d]) => ({ a, b, d, L: Math.hypot(a - b, hy) })), tot = filas.reduce((t, f) => t + Math.ceil(f.L / .235) * nx, 0), I = new T.InstancedMesh(teja, M('#ffffff', { roughness: .9, side: T.DoubleSide }), tot), O = new T.Object3D(), C = new T.Color(); let k = 0;
    for (const f of filas) { const n = Math.ceil(f.L / .235), inc = Math.atan2(hy, Math.abs(f.a - f.b)); for (let j = 0; j < n; j++) { const u = (j + .45) / n; for (let i = 0; i < nx; i++) { O.position.set(-W / 2 - .13 + i * (W + .26) / (nx - 1), y0 + hy * u + .035, f.a + (f.b - f.a) * u); O.rotation.set(-f.d * (Math.PI / 2 - inc) + (f.d > 0 ? 0 : 0), 0, 0); if (f.d < 0) O.rotateY(Math.PI); O.updateMatrix(); I.setMatrixAt(k, O.matrix); I.setColorAt(k++, C.setHSL(.045 + azar() * .018, .5 + azar() * .1, .33 + azar() * .1)); } } }
    I.castShadow = I.receiveShadow = true; I.frustumCulled = false; casa.add(I);
    const c = pon(new T.CylinderGeometry(.1, .1, W + .34, 14), M('#a35530', { roughness: .9 }), 0, y0 + hy + .02, cum); c.rotation.z = Math.PI / 2;
  }
  await respira();
  // macetas con boj y farola
  { const mh = [M('#3d7434', { roughness: 1 }), M('#4f8a3e', { roughness: 1 })], hoja = new T.IcosahedronGeometry(.045, 0); for (const [x, z] of [[-3.3, 1.95], [3.3, 1.95]]) { pon(new T.CylinderGeometry(.2, .15, .34, 28), M('#f2efe6', { roughness: .7 }), x, .18, z); pon(new T.CylinderGeometry(.215, .215, .04, 28), M('#f2efe6', { roughness: .7 }), x, .35, z); pon(new T.SphereGeometry(.22, 20, 16), mh[0], x, .56, z);
      const n = 260, I = new T.InstancedMesh(hoja, mh[1], n), O = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.39996, y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), e = .22 + azar() * .03; O.position.set(x + Math.cos(a) * q * e, .56 + y * e, z + Math.sin(a) * q * e); O.rotation.set(azar() * 6, azar() * 6, 0); O.scale.setScalar(.7 + azar() * .6); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.castShadow = I.receiveShadow = true; I.frustumCulled = false; casa.add(I); } }
  await respira();

  // sombra blanda bajo la maqueta
  const som = new T.Mesh(new T.PlaneGeometry(14, 10), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 20, 128, 128, 128); d.addColorStop(0, 'rgba(0,12,34,.75)'); d.addColorStop(.6, 'rgba(0,12,34,.34)'); d.addColorStop(1, 'rgba(0,12,34,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); })) })); som.rotation.x = -Math.PI / 2; som.position.set(0, -.42, .55); casa.add(som);

  // la llave elegida: su foto real, con el canto de varias capas
  const llave = new T.Group(); S.add(llave); const capas = [], ALTO = 1.75, gK = new T.PlaneGeometry(ALTO * .8, ALTO);
  for (let k = 0; k < 9; k++) { const cara = k === 8 || k === 0, m = new T.MeshBasicMaterial({ map: tK[0], transparent: true, alphaTest: .5, toneMapped: false, side: T.DoubleSide, color: cara ? '#ffffff' : '#4a5563' }); const o = new T.Mesh(gK, m); o.position.z = (k - 4) * .012; llave.add(o); capas.push(m); }

  const abre = LLAVES[0].a.map(() => 0); let yaw = 0, meta = 0, vel = 0, giro = 0, giroM = 0, cara = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, tLlave = 9, lento = false, baseK = [4, 1.8, 2], movil = false;
  function coloca() {
    casa.rotation.y = yaw;
    hojas.forEach(d => {
      const a = abre[d.i];
      if (d.L) d.L.forEach((o, k) => { // cada lama sigue el raíl
        let s = (k + .5) * d.a + a * (d.tope + .02); const c = d.tope - .06, R = .12, arco = R * Math.PI / 2; let y, z, g;
        if (s < c) { y = s; z = 0; g = 0; } else if (s < c + arco) { const t = (s - c) / R; y = c + Math.sin(t) * R; z = -(1 - Math.cos(t)) * R; g = -t; } else { y = c + R; z = -R - (s - c - arco); g = -Math.PI / 2; }
        o.position.set(d.x, d.y0 + y, d.z + z); o.rotation.x = g; });
      else d.P.forEach(p => { p.eje.rotation.y = p.lado * a * 1.75; });
      const u = dentro[d.i]; u.luz.intensity = a * 5.2; u.mp.emissiveIntensity = a * .16; lamps[d.i].emissiveIntensity = a * 3.2;
    });
    const t = sinVida() ? 0 : reloj; llave.position.set(baseK[0], baseK[1] + Math.sin(t * 1.3) * .06, baseK[2]); llave.rotation.set(0, giro + Math.sin(t * .8) * .16 - .25, movil ? -.35 : .14);
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    const d = movil ? Math.max(17, 8.9 / (2 * Math.tan(13 * Math.PI / 180) * cam.aspect)) : Math.max(17.6, 14.3 / (2 * Math.tan(13 * Math.PI / 180) * cam.aspect)); cam.position.set(0, movil ? 5.6 : 5, d);
    cam.lookAt(0, movil ? 2.3 : 2.05, 0); if (movil) cam.setViewOffset(w, h, 0, -h * .07, w, h); else cam.setViewOffset(w, h, -w * .165, -h * .045, w, h); cam.updateProjectionMatrix();
    baseK = movil ? [2.3, 4.85, 1.2] : [3.05, 4.3, 2]; llave.scale.setScalar(movil ? .92 : .98); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, vivo = !sinVida() && !lento, q = quieto(), dt = Math.min(.08, real), obj = LLAVES[actual].a;
    let mueve = false, sombra = false;
    if (antes && vivo && !arrastra && yaw === meta && tLlave > 2 && real < .03) { despierta(); return; }
    antes = ms; reloj += dt; tLlave += dt; mideRitmo(real); const y0 = yaw;
    yaw += (meta - yaw) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 5))); if (Math.abs(meta - yaw) < .0005) yaw = meta; if (yaw !== y0) mueve = sombra = true;
    abre.forEach((a, i) => { if (a === obj[i]) return; const s = q ? 9 : dt / (obj[i] ? .95 : .6), ret = obj[i] ? .25 + i * .07 : 0; mueve = true; if (tLlave < ret && !q) return; crudo[i] = lim(crudo[i] + (obj[i] ? s : -s), 0, 1); abre[i] = crudo[i] === 0 || crudo[i] === 1 ? crudo[i] : suave(crudo[i]); sombra = true; });
    if (giro !== giroM) { giro += (giroM - giro) * (q ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(giroM - giro) < .002) giro = giroM; mueve = true; if (cara !== actual && giroM - giro < Math.PI * 1.25) { cara = actual; capas.forEach(m => { m.map = tK[cara]; }); } }
    coloca(); if (sombra) r.shadowMap.needsUpdate = true; r.render(S, cam);
    if (mueve || arrastra || vivo) despierta(); else antes = 0;
  }
  const crudo = abre.slice();
  // Si el equipo va justo la llave deja de flotar; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  alCambiar = () => { tLlave = 0; giroM = Math.round(giro / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2; if (quieto()) { giro = giroM = 0; cara = actual; capas.forEach(m => { m.map = tK[cara]; }); } despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = yaw; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = lim(m0 + (e.clientX - x0) * 1.7 / lim(escena.clientWidth, 380, 900), -.85, .85); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); const t = rayo.intersectObjects(zonasT)[0]; if (t) puerta(t.object.userData.i); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  yaw = meta = .17; cara = actual; capas.forEach(m => { m.map = tK[cara]; });
  if (sinVida()) LLAVES[actual].a.forEach((v, i) => { abre[i] = crudo[i] = v; }); else tLlave = -.6; // al llegar, la llave del 1.º A abre sus puertas
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
