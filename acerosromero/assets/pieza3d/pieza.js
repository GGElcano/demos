// El puente grúa de la nave: el carro corre por la viga, baja el balancín, recoge un material y lo levanta.
// Los materiales son las fotos reales de su tienda; solo la nave y la grúa están modeladas.
// c: eslingas, [x en anchos desde el centro, hasta qué altura de la foto bajan (0 abajo, 1 arriba)]
const CARGAS = [
  { f: 'teja-rojo', s: 'panel-teja-rojo', n: 'Panel Teja Rojo/Blanco', p: '34,90 €', d: 'Teja por fuera y blanco por dentro, en 40 y 90 mm.', w: 3.15, c: [[-.3, .04], [.3, .04]] },
  { f: 'teja-madera', s: 'panel-teja-madera', n: 'Panel Teja Albero/Madera', p: '42 €', d: 'Teja por fuera y acabado madera por dentro, en 40 y 90 mm.', w: 3.15, c: [[-.3, .04], [.3, .04]] },
  { f: 'cub-rojo', s: 'panel-de-cubierta', n: 'Panel De Cubierta Rojo', p: '21,78 €', d: 'De 30 a 100 mm, con tornillería vista u oculta.', w: 3.2, c: [[-.3, .01], [.3, .01]] },
  { f: 'cub-verde', s: 'panel-de-cubierta-verde', n: 'Panel De Cubierta Verde', p: '21,78 €', d: 'De 30 a 100 mm, con tornillería vista u oculta.', w: 3.2, c: [[-.3, .01], [.3, .01]] },
  { f: 'valla', s: 'tablon-caballos', n: 'Tablón caballos', p: '104,99 €', d: 'De tubo, 3,00 x 1,80 m y cinco barras, para recintos de ganado.', w: 3, c: [[-.31, .925], [.31, .925]] },
  { f: 'malla', s: 'malla-ganadera-anudada-100x100', n: 'Malla ganadera anudada 100x100', p: '79,99 €', d: 'Para cercar ganado y fincas rústicas.', w: .95, c: [[-.27, .985], [.31, .7]] }
];
const N = CARGAS.length, PASO = 4.7;
const raiz = document.querySelector('[data-pg]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón Reducir animaciones, todo al instante. sinVida: también el ajuste del sistema; nada se mueve solo, pero al tocarla responde suave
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
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 1, irA = i => pinta(i);
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const b = CARGAS[i];
  q$('[data-pg-nombre]').textContent = b.n; q$('[data-pg-precio]').textContent = b.p; q$('[data-pg-dato]').textContent = b.d;
  q$('[data-pg-ver]').href = 'producto/' + b.s + '.html';
  if (!q$('[data-pg-foto]').hidden) { const im = q$('[data-pg-img]'); im.src = 'assets/pieza3d/g-' + b.f + '.webp'; im.alt = b.n; }
  raiz.querySelectorAll('[data-pg-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-pg-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.pgIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(lim(actual + d, 0, N - 1)); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-pg-foto]').hidden = false; irA = pinta; q$('.pg-txt p').textContent = 'Elige un material y mira su precio y su ficha.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); }); }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
const motas = (g, w, h, n, cl, os, max = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? cl : os; const s = .6 + azar() * max; g.fillRect(azar() * w, azar() * h, s, s); } };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 90);
  S.background = new T.Color('#c9cdbd'); S.fog = new T.Fog('#cfd0bd', 15, 58);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o), X0 = -13, X1 = (N - 1) * PASO + 13, LX = X1 - X0, CX = (X0 + X1) / 2, ZF = -38, Z0 = 9;
  const O = new T.Object3D(), unidad = new T.BoxGeometry(1, 1, 1);
  const caja = (w, h, d, x, y, z, m, p = S, som = true) => { const b = new T.Mesh(unidad, m); b.scale.set(w, h, d); b.position.set(x, y, z); b.castShadow = som; b.receiveShadow = true; p.add(b); return b; };
  const serie = (g, m, L, som = true) => { const I = new T.InstancedMesh(g, m, L.length); L.forEach((l, i) => { O.position.set(l[0], l[1], l[2]); O.rotation.set(l[6] || 0, l[7] || 0, l[8] || 0); O.scale.set(l[3], l[4], l[5]); O.updateMatrix(); I.setMatrixAt(i, O.matrix); if (l[9]) I.setColorAt(i, l[9]); }); I.castShadow = som; I.receiveShadow = true; I.frustumCulled = false; S.add(I); return I; };

  // luz: claraboyas arriba y el sol que entra por delante
  S.add(new T.HemisphereLight('#f3f6ea', '#77705f', 1.75));
  const sol = new T.DirectionalLight('#ffe9c4', 2.7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7, near: 1, far: 34 }); S.add(sol, sol.target);

  await respira();
  // suelo de hormigón: juntas, roces de carretilla y polvo
  const horm = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#a19c90'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, s = entre(40, 190), c = azar() > .5 ? '225,218,200' : '78,72,62'; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const k = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); k.addColorStop(0, `rgba(${c},.13)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } }
    motas(g, w, h, 30000, 'rgba(255,250,235,.13)', 'rgba(40,36,30,.15)', 2.4);
    g.strokeStyle = 'rgba(40,36,32,.13)'; for (let i = 0; i < 22; i++) { g.lineWidth = entre(1, 5); const y = azar() * h, k = entre(-30, 30); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + k, w * .7, y - k, w, y); g.stroke(); }
    g.fillStyle = 'rgba(50,46,40,.55)'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h); g.fillStyle = 'rgba(255,250,235,.2)'; g.fillRect(0, 5, w, 2); g.fillRect(5, 0, 2, h);
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(LX, Z0 - ZF), std({ map: tex(horm, LX / 5.2, (Z0 - ZF) / 5.2), bumpMap: tex(horm, LX / 5.2, (Z0 - ZF) / 5.2, false), bumpScale: .7, roughness: .82 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(CX, 0, (Z0 + ZF) / 2); suelo.receiveShadow = true; S.add(suelo);
  await respira();
  // pintura amarilla del pasillo y de cada puesto, gastada
  const gastada = tex(lienzo(512, 64, (g, w, h) => { g.fillStyle = '#e0aa22'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${azar()})`; const s = azar() * 7; g.fillRect(azar() * w, azar() * h, s * 2, s); } }));
  const raya = (w, d, x, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), std({ map: gastada, transparent: true, roughness: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .006, z); m.receiveShadow = true; S.add(m); };
  raya(LX, .11, CX, 1.75); raya(LX, .11, CX, -1.75);
  for (let i = 0; i <= N; i++) raya(.11, 3.5, (i - .5) * PASO, 0);
  await respira();
  // rectángulos de sol que dejan las claraboyas
  const claro = tex(lienzo(256, 256, (g, w, h) => { g.filter = 'blur(16px)'; g.fillStyle = 'rgba(255,240,205,1)'; g.fillRect(44, 40, w - 88, h - 80); }));
  const mClaro = new T.MeshBasicMaterial({ map: claro, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .3, fog: false, polygonOffset: true, polygonOffsetFactor: -3 });
  for (let i = -1; i <= N; i++) for (let k = 0; k < 3; k++) { const m = new T.Mesh(new T.PlaneGeometry(1.9, 6.4), mClaro); m.rotation.set(-Math.PI / 2, 0, -.16); m.position.set(i * PASO + 1.7 + k * .5, .012, -7.4 - k * 9.5); S.add(m); }

  await respira();
  // muro del fondo: bloque claro abajo y chapa verde arriba, con sus portones abiertos al campo
  const bloque = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b9ac8d'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = `hsl(${40 + azar() * 6},${22 + azar() * 10}%,${70 + azar() * 8}%)`; g.fillRect(x * 128 + (y % 2) * 64 + 3, y * 64 + 3, 122, 58); } motas(g, w, h, 6000, 'rgba(255,255,255,.12)', 'rgba(60,45,20,.12)', 2); }), LX / 3.2, 1.35);
  const chapa = lienzo(256, 32, (g, w, h) => { for (let x = 0; x < w; x++) { const u = (x % 64) / 64, l = u < .14 ? 27 : u < .3 ? 45 : u < .42 ? 24 : 34; g.fillStyle = `hsl(150,24%,${l}%)`; g.fillRect(x, 0, 1, h); } });
  const plano = (w, h, x, y, z, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); S.add(p); return p; };
  plano(LX, 4.4, CX, 2.2, ZF, std({ map: bloque, roughness: 1 })); plano(LX, 9, CX, 8.9, ZF, std({ map: tex(chapa, LX / 2, 1), roughness: .7 }));
  const campo = tex(lienzo(1024, 768, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#a9cfe4'], [.45, '#e9f0e4'], [.56, '#fff4d8']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    const loma = (y, c, a, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * f + y) * a + Math.sin(x * f * 2.7) * a * .4); g.lineTo(w, h); g.fill(); };
    loma(h * .5, '#a9b8a8', 22, .006); loma(h * .57, '#a8a46c', 16, .009); loma(h * .66, '#c0a765', 9, .012);
    for (let f = 0; f < 9; f++) { const y = h * (.6 + f * f * .0042), e = 3 + f * 2.4; for (let x = (f % 2) * e * 3; x < w; x += e * 6) { g.fillStyle = `rgba(82,98,58,${.5 + f * .05})`; g.beginPath(); g.ellipse(x + entre(-2, 2), y, e * 1.5, e, 0, 0, 7); g.fill(); } } // olivar
    g.fillStyle = '#d9c9a0'; g.fillRect(0, h * .92, w, h * .08);
  }));
  const marcoM = std({ color: '#23452f', roughness: .6, metalness: .2 });
  for (const x of [PASO * .55, PASO * 2.6, PASO * 4.6]) { plano(6.2, 4.7, x, 2.35, ZF + .06, new T.MeshBasicMaterial({ map: campo, fog: false, color: '#fffdf2' })); caja(.35, 5, .4, x - 3.25, 2.5, ZF + .2, marcoM); caja(.35, 5, .4, x + 3.25, 2.5, ZF + .2, marcoM); caja(6.9, .4, .4, x, 4.95, ZF + .2, marcoM); }

  await respira();
  // cubierta de chapa con claraboyas y cerchas verdes
  const techo = new T.Mesh(new T.PlaneGeometry(LX, Z0 - ZF), std({ map: tex(chapa, LX / 2, 1), roughness: .8, side: T.DoubleSide })); techo.rotation.x = Math.PI / 2; techo.position.set(CX, 9.4, (Z0 + ZF) / 2); S.add(techo);
  const mLuz = new T.MeshBasicMaterial({ color: '#fffbe8', fog: false, toneMapped: false }), L1 = [];
  for (let i = -3; i < N + 3; i++) for (let k = 0; k < 5; k++) L1.push([(i + .5) * PASO, 9.34, -7 - k * 6.6, 1.15, .03, 5]);
  serie(unidad, mLuz, L1, false);
  const verde = std({ color: '#3a6b49', roughness: .55, metalness: .25 }), V = [];
  for (let k = 0; k < 7; k++) {
    const z = -5.2 - k * 5.4; V.push([CX, 8.9, z, LX, .3, .22], [CX, 7.7, z, LX, .2, .2]);
    const m = PASO / 2; for (let x = X0; x < X1; x += m) V.push([x + m / 2, 8.3, z, .09, 1.6, .09, 0, 0, (Math.round((x - X0) / m) % 2 ? 1 : -1) * 1.12]);
    for (let i = -1; i <= N + 1; i += 2) { const x = (i - .5) * PASO; V.push([x, 3.9, z, .07, 7.8, .3], [x - .15, 3.9, z, .035, 7.8, .34], [x + .15, 3.9, z, .035, 7.8, .34], [x, .05, z, .62, .06, .62]); }
  }
  serie(unidad, verde, V);
  await respira();
  // lámparas de nave
  const camp = new T.CylinderGeometry(.09, .34, .3, 20, 1, true); serie(camp, std({ color: '#d9dcd6', roughness: .4, metalness: .5, side: T.DoubleSide }), [...Array(N + 2)].flatMap((_, i) => [-8, -19].map(z => [(i - 1) * PASO + .4, 7.1, z, 1, 1, 1])), false);

  await respira();
  // paquetes de material apilados al fondo, retractilados y sobre tacos de madera
  const canto = (tapa, alma) => tex(lienzo(512, 512, (g, w, h) => {
    const n = 7, a = h / n; for (let i = 0; i < n; i++) { const y = i * a; g.fillStyle = alma; g.fillRect(0, y, w, a); g.fillStyle = tapa; g.fillRect(0, y, w, a * .17); g.fillStyle = '#efeee6'; g.fillRect(0, y + a * .84, w, a * .1); g.fillStyle = 'rgba(20,20,16,.6)'; g.fillRect(0, y + a * .94, w, a * .06); g.fillStyle = 'rgba(30,26,14,.18)'; g.fillRect(0, y + a * .17, w, a * .1); }
    motas(g, w, h, 7000, 'rgba(255,255,240,.14)', 'rgba(80,60,20,.13)', 2.5); for (const x of [.2, .8]) { g.fillStyle = 'rgba(28,40,34,.85)'; g.fillRect(w * x, 0, 9, h); }
  }));
  const film = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#d9dcd8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(90,98,98,.3)'; g.fillRect(0, i * h / 9, w, 4); } for (let i = 0; i < 260; i++) { g.strokeStyle = azar() > .4 ? `rgba(255,255,255,${entre(.1, .5)})` : 'rgba(80,90,92,.16)'; g.lineWidth = entre(1, 4); const x = azar() * w, y = azar() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + entre(-40, 40), y + entre(20, 90), x + entre(-70, 70), y + entre(60, 190)); g.stroke(); } }));
  const tapas = [['#a5482f', '#dfc88c'], ['#1f5b3e', '#e2cf98'], ['#e9ebe6', '#e2cf98'], ['#a32c2c', '#dfc88c'], ['#44474a', '#d9c288']].map(([t, a]) => ({ t: std({ color: t, roughness: .55, metalness: .1 }), c: std({ map: canto(t, a), roughness: .9 }) })), mFilm = std({ map: film, roughness: .32 }), madera = std({ color: '#a9824f', map: tex(lienzo(256, 64, (g, w, h) => { g.fillStyle = '#e6d6b6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,70,30,${azar() * .3})`; g.fillRect(0, azar() * h, w, entre(.5, 2.5)); } })), roughness: .95 }), tacos = [];
  await respira();
  for (let i = -2; i < N + 2; i++) for (let k = 0; k < 5; k++) {
    if (k > 3 && azar() > .6) continue; const x = i * PASO + entre(-.25, .25), z = -9 - k * 6 - entre(0, .5), w = 2.6, d = 3.9; let y = .14; const pisos = 1 + (azar() * 2.6 | 0);
    for (let p = 0; p < pisos; p++) { const h = entre(.62, .95), v = tapas[azar() * 5 | 0], f = azar() < .3; const b = new T.Mesh(unidad, f ? mFilm : [v.c, v.c, v.t, v.t, v.c, v.c]); b.scale.set(w, h, d); b.position.set(x + entre(-.08, .08), y + h / 2, z); b.rotation.y = entre(-.015, .015); b.castShadow = k < 2; b.receiveShadow = true; S.add(b); tacos.push([x - .9, y - .06, z, .12, .12, d], [x + .9, y - .06, z, .12, .12, d]); y += h + .12; }
  }
  CARGAS.forEach((c, i) => { const a = Math.min(1, c.w * .33); tacos.push([i * PASO - a, .075, -.05, .16, .15, 1.15], [i * PASO + a, .075, -.05, .16, .15, 1.15]); });
  serie(unidad, madera, tacos);

  await respira();
  // la grúa: dos vigas de cajón amarillas, raíles, y el rótulo de la casa
  const amar = std({ color: '#eba51a', roughness: .42, metalness: .12 }), negro = std({ color: '#24282a', roughness: .5, metalness: .5 }), acero = std({ color: '#9aa1a3', roughness: .3, metalness: .8 }), rojo = std({ color: '#b7281f', roughness: .45 });
  const YV = 4.62; for (const z of [-.62, .5]) { caja(LX, .44, .26, CX, YV, z, amar); caja(LX, .035, .36, CX, YV + .23, z, amar); caja(LX, .035, .36, CX, YV - .23, z, amar); caja(LX, .06, .06, CX, YV + .28, z, acero); }
  if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load("60px 'Krona One'"), new Promise(f => setTimeout(f, 1200))]);
  const rot = tex(lienzo(1024, 128, (g, w, h) => { g.fillStyle = '#0d3a22'; g.font = "74px 'Krona One',Arial,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ACEROS ROMERO', w / 2, h / 2 + 4, w - 20); }));
  for (let i = 0; i < N; i++) { const m = new T.Mesh(new T.PlaneGeometry(2.5, .3125), std({ map: rot, transparent: true, roughness: .5 })); m.position.set((i + .5) * PASO, YV, .5 + .134); S.add(m); }
  await respira();
  const carro = new T.Group(); S.add(carro); // corre por encima de las vigas
  caja(1.35, .2, 1.5, 0, YV + .42, -.06, negro, carro); caja(.5, .36, .5, -.38, YV + .66, .2, amar, carro);
  const cil = (ra, l, x, y, z, m, p, eje = 'x', ra2 = ra) => { const g = new T.CylinderGeometry(ra, ra2, l, 28); if (eje === 'x') g.rotateZ(Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); const c = new T.Mesh(g, m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c; };
  const tambor = cil(.15, .8, .12, YV + .1, -.06, acero, carro), ruedas = [-.5, .5].flatMap(x => [-.62, .5].map(z => cil(.1, .09, x, YV + .33, z, acero, carro, 'z')));
  caja(1.1, .07, .9, 0, YV - .06, -.06, negro, carro);

  // todo lo que cuelga: cables, gancho, balancín y eslingas; oscila desde el carro
  const cuelga = new T.Group(); cuelga.position.y = YV - .1; S.add(cuelga);
  const mCable = std({ color: '#5a6062', roughness: .4, metalness: .7 }), gc = new T.CylinderGeometry(.011, .011, 1, 8), cables = [[-.11, .05], [.11, .05], [-.11, -.13], [.11, -.13]].map(([x, z]) => { const c = new T.Mesh(gc, mCable); c.position.set(x, 0, z - .04); c.castShadow = true; cuelga.add(c); return c; });
  const bloq = new T.Group(); cuelga.add(bloq); // el origen es el eje del balancín
  caja(.34, .3, .2, 0, .5, -.06, amar, bloq); cil(.12, .24, 0, .58, -.06, negro, bloq, 'z'); caja(.35, .05, .21, 0, .41, -.06, negro, bloq);
  const gancho = new T.Mesh(new T.TorusGeometry(.085, .026, 12, 30, Math.PI * 1.45), acero); gancho.rotation.z = -Math.PI * .95; gancho.position.set(0, .2, -.06); gancho.castShadow = true; bloq.add(gancho); cil(.026, .12, 0, .33, -.06, acero, bloq, 'y');
  const argolla = new T.Mesh(new T.TorusGeometry(.075, .02, 10, 26), negro); argolla.position.set(0, .1, -.06); argolla.rotation.y = 1.2; bloq.add(argolla);
  caja(2.4, .12, .12, 0, 0, -.06, amar, bloq); for (const x of [-1.2, 1.2]) caja(.05, .17, .17, x, 0, -.06, rojo, bloq);
  const tela = std({ color: '#3f8f5e', map: tex(lienzo(32, 64, (g, w, h) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, 0, 3, h); g.fillRect(w - 6, 0, 3, h); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5); }), 1, 12), roughness: .85 });
  const eslingas = [0, 1].map(() => ({ a: caja(.075, 1, .014, 0, 0, .03, tela, bloq), g: caja(.11, .13, .17, 0, 0, -.05, negro, bloq) }));

  await respira();
  // las cargas: foto real recortada, con su sombra de verdad en el suelo
  const fotos = await Promise.all(CARGAS.map(c => new T.TextureLoader().loadAsync(new URL('./g-' + c.f + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(256, 96, (g, w, h) => { g.scale(1, h / w); const d = g.createRadialGradient(128, 128, 4, 128, 128, 126); d.addColorStop(0, 'rgba(16,12,6,.8)'); d.addColorStop(.5, 'rgba(16,12,6,.42)'); d.addColorStop(1, 'rgba(16,12,6,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const cargas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const c = CARGAS[i], h = c.w * t.image.height / t.image.width, g = new T.PlaneGeometry(c.w, h); g.translate(0, h / 2, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false, side: T.DoubleSide })); m.castShadow = true; m.renderOrder = 5; m.userData.i = i;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide }); S.add(m);
    const o = new T.Mesh(new T.PlaneGeometry(c.w * 1.12, .85), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })); o.rotation.x = -Math.PI / 2; o.position.set(i * PASO, .016, -.02); S.add(o);
    return { m, o, h, c: c.c, an: c.w, alto: Math.max(.55, 1.62 - h / 2) };
  });

  let pos = 0, meta = 0, vel = 0, ang = 0, vAng = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false;
  function coloca() {
    const i = lim(Math.round(pos), 0, N - 1), d = Math.abs(pos - i), k = cargas[i], x = pos * PASO;
    const coge = 1 - suave(.34, .47, d), sube = 1 - suave(.1, .36, d), REP = .15, GAP = .3, HOLGA = 3.05; // coge: el balancín baja hasta la carga; sube: la carga en el aire
    const base = mez(REP, k.alto, sube), yB = mez(HOLGA, base + k.h + GAP, coge);
    const a = ang * mez(.55, 1, sube), pv = cuelga.position.y;
    carro.position.x = x; cuelga.position.x = x; cuelga.rotation.z = a; tambor.rotation.x = yB * 6; ruedas.forEach(q => { q.rotation.z = -x * 6; });
    bloq.position.y = yB - pv; const lc = pv - yB - .62; cables.forEach(c => { c.scale.y = lc; c.position.y = -lc / 2; });
    eslingas.forEach((e, j) => { const [fx, fy] = k.c[j], ex = mez(j ? .8 : -.8, fx * k.an, coge), largo = mez(.55, GAP + k.h * (1 - fy), coge); e.a.position.x = e.g.position.x = ex; e.a.scale.y = largo; e.a.position.y = -largo / 2; });
    cargas.forEach((q, j) => {
      if (j !== i || !sube) { q.m.position.set(j * PASO, REP, 0); q.m.rotation.z = 0; q.o.material.opacity = 1; q.o.position.x = j * PASO; return; }
      const dy = base - pv, px = x - Math.sin(a) * dy, py = pv + Math.cos(a) * dy, sg = suave(0, .5, sube); // colgada del carro; al posarla vuelve a su sitio
      q.m.position.set(mez(j * PASO, px, sg), mez(base, py, sg), 0); q.m.rotation.z = a * sg; q.o.position.x = q.m.position.x; q.o.material.opacity = mez(1, .5, sube);
    });
    const cx = lim(x, 0, (N - 1) * PASO); cam.position.x = cx + (movil ? 0 : .12); sol.position.set(cx - 5.5, 11, 9.5); sol.target.position.set(cx + .4, .8, -1.6); mira(cx);
    pinta(i);
  }
  function mira(cx) { cam.lookAt(cx, movil ? 2.2 : 2.24, 0); }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = 30; cam.position.set(0, 1.75, movil ? Math.max(9.6, 7.0 / cam.aspect) : 10.9); if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .16, -h * .055, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida(); antes = ms; const dt = Math.min(.05, real); reloj += dt; mideRitmo(real);
    const previo = pos; pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 14 : 3.4))); if (Math.abs(meta - pos) < .0004) pos = meta;
    // péndulo: la carga se queda atrás al arrancar y se adelanta al frenar
    if (q) { vel = ang = vAng = 0; } else {
      const v = (pos - previo) * PASO / dt, ac = lim((v - vel) / dt, -26, 26); vel = v; const n = 3; for (let j = 0; j < n; j++) { const e = dt / n; vAng += (-(ang * 11) - vAng * 1.7 - ac * .1) * e; ang = lim(ang + vAng * e, -.2, .2); }
      if (!arrastra && pos === meta && Math.abs(ang) < .0006 && Math.abs(vAng) < .003) ang = vAng = 0;
      if (solo && !lento && !arrastra && pos === meta) vAng += Math.sin(reloj * 1.3) * .012 * dt * 10;
    }
    coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam);
    if (pos !== meta || ang || vAng || arrastra || (solo && !lento)) despierta(); else antes = 0;
  }
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { // si va justo se quita el vaivén en reposo; la nitidez no baja de 1,5 y los dos primeros segundos no cuentan
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; let p = m0 - (e.clientX - x0) / lim(escena.clientWidth * .5, 230, 620); if (p < 0) p *= .3; if (p > N - 1) p = N - 1 + (p - N + 1) * .3; meta = p; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(cargas.map(k => k.m))[0]; if (t) { const j = t.object.userData.i; if (j === actual) { location.href = 'producto/' + CARGAS[j].s + '.html'; return; } meta = j; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    meta = lim(meta, 0, N - 1); despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos += .5; // al llegar, la grúa se acerca y levanta la primera carga
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
