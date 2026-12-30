// El gasóleo corre por un tubo de cristal, pasa por siete recambios de un quemador y acaba encendiendo la caldera.
// Los recambios son las fotos reales de su tienda; solo el cuarto de calderas está modelado.
// h: alto de la pieza; e y s: a qué altura entra y sale el tubo (0 abajo, 1 arriba); m: medio ancho donde se engancha
const PIEZAS = [
  { f: 'filtro', s: 'filtro-de-gasoleo-fag-de-aluminio-3-8', n: 'Filtro de gasóleo FAG de aluminio, 3/8', p: '11,39 €', d: 'Retiene la suciedad antes de que llegue a la bomba.', h: 1.36, e: .8, s2: .8, m: .5 },
  { f: 'bomba', s: 'bomba-de-gasoleo-danfoss-diamond-bfp-b-21-r3', n: 'Bomba de gasóleo Danfoss Diamond BFP B 21 R3', p: '141,41 €', d: 'Aspira el gasóleo y lo manda a presión.', h: 1.5, e: .24, s2: .45, m: .4 },
  { f: 'valvula', s: 'electrovalvula-brahma-e7-l', n: 'Electroválvula Brahma E7/L', p: '33,07 €', d: 'Abre y corta el paso del gasóleo.', h: 1.24, e: .72, s2: .72, m: .1, x: -.22 },
  { f: 'precalentador', s: 'precalentador-danfoss-fphbe', n: 'Precalentador Danfoss FPHBE', p: '63,48 €', d: 'Calienta el gasóleo para que la boquilla lo pulverice mejor.', h: 1.58, e: .2, s2: .8, m: .1 },
  { f: 'transformador', s: 'transformador-de-encendido-brahma-td2stpaf', n: 'Transformador de encendido Brahma TD2STPAF', p: '45,85 €', d: 'Da la alta tensión que hace saltar la chispa.', h: 1.2 },
  { f: 'boquilla', s: 'boquilla-danfoss-0-55-g-60o-h', n: 'Boquilla Danfoss 0,55 G 60º H', p: '12,17 €', d: 'Convierte el gasóleo en una niebla fina, lista para arder.', h: 1.34 },
  { f: 'siemens', s: 'centralita-digital-siemens-lmo-14-111-c2', n: 'Centralita digital Siemens LMO 14 111 C2', p: '65,76 €', d: 'Manda el arranque y corta el gasóleo si no ve llama.', h: 1.02 }
];
const N = PIEZAS.length, PASO = 2.4, XC = (N - 1) * PASO; // XC: centro de la caldera
const raiz = document.querySelector('[data-cg]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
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
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const b = PIEZAS[i];
  q$('[data-cg-nombre]').textContent = b.n; q$('[data-cg-precio]').textContent = b.p; q$('[data-cg-dato]').textContent = b.d;
  q$('[data-cg-ver]').href = 'producto/' + b.s + '.html';
  if (!q$('[data-cg-foto]').hidden) { const im = q$('[data-cg-img]'); im.src = 'assets/pieza3d/g-' + b.f + '.webp'; im.alt = b.n; }
  raiz.querySelectorAll('[data-cg-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-cg-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.cgIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(lim(actual + d, 0, N - 1)); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-cg-foto]').hidden = false; irA = pinta; q$('.cg-txt p').textContent = 'Elige una pieza del quemador y mira para qué sirve, su precio y su ficha.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); }); }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 31; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
const motas = (g, w, h, n, cl, os, max = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? cl : os; const s = .6 + azar() * max; g.fillRect(azar() * w, azar() * h, s, s); } };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  S.background = new T.Color('#0b2f3b');
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o), V = (x, y, z = 0) => new T.Vector3(x, y, z);
  const O = new T.Object3D();
  const malla = (g, m, x, y, z, p = S, som = true) => { const b = new T.Mesh(g, m); b.position.set(x, y, z); b.castShadow = som; b.receiveShadow = true; p.add(b); return b; };
  const serie = (g, m, L, som = true) => { const I = new T.InstancedMesh(g, m, L.length); L.forEach((l, i) => { O.position.set(l[0], l[1], l[2]); O.rotation.set(l[4] || 0, l[5] || 0, l[6] || 0); O.scale.setScalar(l[3] || 1); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.castShadow = som; I.receiveShadow = true; I.frustumCulled = false; S.add(I); return I; };
  // caja de cantos redondos
  const redonda = (w, h, d, ra = .04, bi = .015) => { const s = new T.Shape(), x = -w / 2 + bi, y = -h / 2 + bi, W = w - bi * 2, H = h - bi * 2; s.moveTo(x + ra, y); s.lineTo(x + W - ra, y); s.quadraticCurveTo(x + W, y, x + W, y + ra); s.lineTo(x + W, y + H - ra); s.quadraticCurveTo(x + W, y + H, x + W - ra, y + H); s.lineTo(x + ra, y + H); s.quadraticCurveTo(x, y + H, x, y + H - ra); s.lineTo(x, y + ra); s.quadraticCurveTo(x, y, x + ra, y); const g = new T.ExtrudeGeometry(s, { depth: d - bi * 2, bevelThickness: bi, bevelSize: bi, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -d / 2 + bi); return g; };

  await respira();
  // reflejos de taller para el cobre, el latón y el cristal
  {
    const E = new T.Scene(), luzE = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    E.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#33525c', side: T.BackSide }))); luzE('#fff4e2', 9, 7, 2, -3, 5, 5); luzE('#e6f4ff', 5, 2, 6, 8, 1, 3); luzE('#e6f4ff', 3, 2, 6, -8, 1, 2); luzE('#7a6a58', 1, 20, 8, 0, -5.5, 0);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose();
  }
  await respira();
  const cieloL = new T.HemisphereLight('#dff0f6', '#54646a', 1.0); S.add(cieloL);
  const foco = new T.SpotLight('#fff1dc', 150, 22, .42, .85, 1.7); foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 15; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 6; S.add(foco, foco.target);
  const fuego = new T.PointLight('#ff7a2e', 0, 7, 1.6); fuego.position.set(XC + .1, 1.9, .55); S.add(fuego);

  await respira();
  // pared de azulejo blanco de cuarto de calderas, con franja azul petróleo arriba
  const ZP = -2.3, X0 = -7, X1 = XC + 7, LX = X1 - X0, CX = (X0 + X1) / 2;
  const azulejo = (alt) => lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = alt ? '#4a4a4a' : '#98a3a3'; g.fillRect(0, 0, w, h); const a = 256, b = 128;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
      const x = i * a + (j % 2) * a / 2, y = j * b, l = 86 + ((i * 7 + 28 + j * 13) % 9) * .9;
      const pone = xx => { if (alt) { const d = g.createLinearGradient(0, y, 0, y + b); d.addColorStop(0, '#bdbdbd'); d.addColorStop(.1, '#ededed'); d.addColorStop(.9, '#e6e6e6'); d.addColorStop(1, '#a2a2a2'); g.fillStyle = d; } else g.fillStyle = `hsl(${178 + (i * 5 + j * 3) % 14},9%,${l}%)`; g.beginPath(); g.roundRect(xx + 3, y + 3, a - 6, b - 6, 7); g.fill(); };
      pone(x); if (i < 0) pone(x + w);
    }
    if (!alt) motas(g, w, h, 1500, 'rgba(255,255,255,.12)', 'rgba(70,80,80,.07)', 2);
  });
  const tA = tex(azulejo(false), LX / 1.6, 5.4 / 1.6), tB = tex(azulejo(true), LX / 1.6, 5.4 / 1.6, false); await respira();
  malla(new T.PlaneGeometry(LX, 5.4), std({ map: tA, bumpMap: tB, bumpScale: 2.2, roughness: .3, metalness: 0 }), CX, .6, ZP, S, false);
  malla(new T.PlaneGeometry(LX, 3), std({ color: '#015b72', roughness: .85 }), CX, 4.8, ZP, S, false);
  malla(new T.BoxGeometry(LX, .07, .05), std({ color: '#c2021a', roughness: .45 }), CX, 3.32, ZP + .02, S, false);
  malla(new T.PlaneGeometry(LX, 8), std({ color: '#3c474b', roughness: .9 }), CX, -2.1, 1.5, S, false).rotation.x = -Math.PI / 2;

  await respira();
  // banco: tapa de acero y cajones con el nombre de lo que guardan
  const acero = std({ color: '#c4ccd0', roughness: .32, metalness: .75 }), cobre = std({ color: '#c9743c', roughness: .27, metalness: .92 }), laton = std({ color: '#d2a445', roughness: .26, metalness: .92 }), negro = std({ color: '#171b1e', roughness: .55 }), carbon = std({ color: '#2d3843', roughness: .42, metalness: .25 });
  const XB0 = -2.0, XB1 = XC + 1.7, LB = XB1 - XB0;
  { const cep = tex(lienzo(1024, 128, (g, w, h) => { g.fillStyle = '#d4dadd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.16)' : 'rgba(80,92,98,.13)'; g.fillRect(azar() * w, azar() * h, entre(60, 420), 1); } }), LB / 4, 1);
    const g = redonda(LB, .09, 1.55, .02, .02); malla(g, acero, (XB0 + XB1) / 2, -.045, -.02); const t = malla(new T.PlaneGeometry(LB - .06, 1.5), std({ map: cep, roughness: .34, metalness: .55 }), (XB0 + XB1) / 2, .0015, -.02, S, false); t.rotation.x = -Math.PI / 2; }
  malla(new T.BoxGeometry(LB - .1, 1.5, 1.3), std({ color: '#01313e', roughness: .6 }), (XB0 + XB1) / 2, -.84, -.05);
  const GUARDA = ['Filtros', 'Bombas', 'Válvulas', 'Boquillas', 'Electrodos', 'Centralitas', 'Termostatos', 'Purgadores', 'Manómetros', 'Juntas', 'Motores', 'Células'];
  await (document.fonts ? Promise.race([document.fonts.load('500 40px Rubik'), new Promise(f => setTimeout(f, 1500))]) : 0);
  { const AC = .8, n = Math.floor(LB / AC), ini = XB0 + (LB - n * AC) / 2 + AC / 2, L = [], T2 = [], rot = tex(lienzo(1024, 768, (g, w, h) => { g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#20313a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '500 42px Rubik, sans-serif'; GUARDA.forEach((t, i) => g.fillText(t, (i % 3 + .5) * w / 3, (Math.floor(i / 3) + .5) * h / 4)); }));
    for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) { L.push([ini + i * AC, -.33 - f * .46, .62]); T2.push([ini + i * AC, -.25 - f * .46, .655]); }
    serie(redonda(AC - .035, .425, .06, .03, .012), std({ color: '#02647d', roughness: .38, metalness: .2 }), L); serie(redonda(.3, .035, .045, .012, .008), acero, L.map(l => [l[0], l[1] - .1, .685]));
    const P = [], U = [], I = []; T2.forEach(([x, y, z], k) => { const c = (k * 5) % 12, u = c % 3 / 3, v = 1 - Math.floor(c / 3) / 4, b = k * 4; P.push(x - .19, y - .05, z, x + .19, y - .05, z, x + .19, y + .05, z, x - .19, y + .05, z); U.push(u + .02, v - .19, u + .313, v - .19, u + .313, v - .06, u + .02, v - .06); I.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); malla(g, std({ map: rot, roughness: .8 }), 0, 0, 0, S, false); }

  await respira();
  // recorrido redondeado para tubos y cables
  const via = (P, ra) => { const L = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const p = P[i], a = P[i - 1], b = P[i + 1], q = Math.min(ra, a.distanceTo(p) / 2.05, b.distanceTo(p) / 2.05), u = p.clone().add(a.clone().sub(p).setLength(q)), v = p.clone().add(b.clone().sub(p).setLength(q)); for (let k = 0; k <= 7; k++) { const t = k / 7; L.push(u.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(v, t * t)); } } L.push(P[P.length - 1]); const c = new T.CatmullRomCurve3(L, false, 'centripetal'); c.arcLengthDivisions = 1600; return c; };
  // tuberías grandes de la pared: ida roja y vuelta azul, con abrazaderas
  const ida = std({ color: '#b8172a', roughness: .38, metalness: .15 }), vuelta = std({ color: '#1f5fa8', roughness: .38, metalness: .15 });
  const tubo = (P, ra, rad, m, seg = 260) => malla(new T.TubeGeometry(via(P, ra), seg, rad, 18), m, 0, 0, 0);
  tubo([V(X0, 2.92, ZP + .3), V(XC - 1.05, 2.92, ZP + .3), V(XC - 1.05, 2.92, -1.3), V(XC - 1.05, 2.2, -1.3)], .22, .085, ida); tubo([V(X0, 2.62, ZP + .3), V(XC - 1.35, 2.62, ZP + .3), V(XC - 1.35, .4, ZP + .3)], .22, .085, vuelta); await respira();
  { const ab = new T.TorusGeometry(.1, .022, 8, 24), L = [], L2 = []; for (let x = X0 + 1; x < XC - 1.6; x += 1.9) for (const y of [2.92, 2.62]) { L.push([x, y, ZP + .3, 1, 0, Math.PI / 2, 0]); L2.push([x, y, ZP + .12, 1, Math.PI / 2, 0, 0]); } serie(ab, acero, L); serie(new T.CylinderGeometry(.018, .018, .28, 8), acero, L2);
    const vol = [[1.25, 2.92], [6.05, 2.62], [8.4, 2.92]]; for (const [x, y] of vol) { const c = malla(new T.CylinderGeometry(.13, .13, .24, 20), laton, x, y, ZP + .3); c.rotation.z = Math.PI / 2; malla(new T.CylinderGeometry(.03, .03, .26, 12), laton, x, y, ZP + .52).rotation.x = Math.PI / 2; malla(new T.TorusGeometry(.14, .026, 10, 30), vol.indexOf(vol.find(v => v[0] === x)) === 1 ? vuelta : ida, x, y, ZP + .66); for (let k = 0; k < 2; k++) { const b = malla(new T.BoxGeometry(.27, .024, .02), negro, x, y, ZP + .66); b.rotation.z = k * Math.PI / 2; } } }

  await respira();
  // depósito
  const ZT0 = -.06;
  { const G = new T.Group(); G.position.set(-3.75, .3, ZT0); S.add(G); const m = std({ color: '#5f7f8b', roughness: .45, metalness: .35 }), c = malla(new T.CapsuleGeometry(.8, 1.3, 14, 48), m, 0, 0, 0, G); c.rotation.z = Math.PI / 2; for (const x of [-.55, .55]) { const a = malla(new T.TorusGeometry(.81, .03, 10, 60), acero, x, 0, 0, G); a.rotation.y = Math.PI / 2; malla(new T.BoxGeometry(.16, .9, 1.1), carbon, x, -1.1, 0, G); } malla(new T.CylinderGeometry(.16, .16, .12, 28), laton, .2, .82, 0, G); }

  // el tubo de cristal del gasóleo
  await respira();
  const ZT = -.06, carga = new T.TextureLoader();
  const fotos = await Promise.all(PIEZAS.map(p => carga.loadAsync(new URL('./g-' + p.f + '.webp', import.meta.url).href)));
  PIEZAS.forEach((p, i) => { const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; p.x = i * PASO; p.w = p.h * t.image.width / t.image.height; });
  const xB = PIEZAS[5].x - .1, yB = .96, lB = PIEZAS[5].h, puntaB = xB + lB / 2, P = [V(-2.5, .3, ZT), V(-1.45, .3, ZT), V(-1.45, PIEZAS[0].e * PIEZAS[0].h, ZT)], racores = [];
  for (let i = 0; i < 4; i++) {
    const p = PIEZAS[i], y1 = p.e * p.h, y2 = p.s2 * p.h, a = p.x - p.m, b = p.x + p.m, arriba = [1.98, 1.84, 2.0][i];
    P.push(V(a - .22, y1, ZT)); if (Math.abs(y1 - y2) > .02) P.push(V(p.x, y1, ZT), V(p.x, y2, ZT)); P.push(V(b + .22, y2, ZT));
    racores.push([p.x - Math.max(p.m, p.w / 2) - .03, y1], [p.x + Math.max(p.m, p.w / 2) + .03, y2]);
    if (i < 3) { const q = PIEZAS[i + 1], n = q.x - Math.max(q.m, q.w / 2) - .36, m = p.x + Math.max(p.m, p.w / 2) + .34; P.push(V(m, y2, ZT), V(m, arriba, ZT), V(n, arriba, ZT), V(n, q.e * q.h, ZT)); }
  }
  { const p = PIEZAS[3], m = p.x + .62, n = xB - lB / 2 - .34; P.push(V(m, p.s2 * p.h, ZT), V(m, 2.06, ZT), V(n, 2.06, ZT), V(n, yB, ZT), V(xB - lB / 2 + .1, yB, ZT)); racores.push([xB - lB / 2 - .02, yB]); }
  const limpia = P.filter((p, i) => !i || p.distanceTo(P[i - 1]) > .01), curva = via(limpia, .2); await respira();
  const SEG = 900, gLiq = new T.TubeGeometry(curva, SEG, .05, 12), gVid = new T.TubeGeometry(curva, SEG, .078, 16); await respira();
  // en qué parte del recorrido está cada pieza
  const uPie = [], muestras = curva.getSpacedPoints(1200); PIEZAS.forEach((p, i) => { let k = 0; while (k < 1200 && muestras[k].x < p.x + (i < 4 ? .02 : i === 4 ? 0 : 9)) k++; uPie.push(k / 1200); });
  const uT = { value: 0 }, uLleno = { value: 0 };
  const liquido = std({ color: '#1668d8', emissive: '#0d4fc0', emissiveIntensity: .5, roughness: .25 });
  liquido.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uT, uLleno }); sh.vertexShader = 'varying float vL;varying float vG;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = uv.x; vG = uv.y;'); sh.fragmentShader = 'uniform float uT,uLleno;varying float vL;varying float vG;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    if (vL > uLleno) discard; float o = sin(vL * 620. - uT * 5.) * .5 + sin(vL * 233. - uT * 3.1 + 1.) * .5; diffuseColor.rgb *= .86 + .3 * o; diffuseColor.rgb += vec3(.12,.25,.4) * smoothstep(.72, 1., o) * smoothstep(.35,.5,vG);`); };
  const mLiq = malla(gLiq, liquido, 0, 0, 0); mLiq.receiveShadow = false;
  const vidrio = std({ color: '#e4f6ff', transparent: true, opacity: .3, roughness: .04, metalness: .1, envMapIntensity: 2.4, depthWrite: false }), mVid = malla(gVid, vidrio, 0, 0, 0, S, false); mVid.receiveShadow = false; mVid.renderOrder = 2;
  await respira();
  { const hex = new T.CylinderGeometry(.125, .125, .13, 6), aro = new T.CylinderGeometry(.1, .1, .22, 20), G = racores.map(([x, y]) => [x, y, ZT, 1, 0, 0, Math.PI / 2]); serie(hex, laton, G); serie(aro, laton, G.map((l, i) => [l[0] + (i % 2 && i < 8 ? .09 : -.09), l[1], ZT, 1, 0, 0, Math.PI / 2]));
    const L = []; for (const [i, y] of [[0, 1.98], [1, 1.84], [2, 2.0], [3, 2.06], [4, 2.06]]) L.push([i * PASO + (i === 4 ? -.3 : PASO / 2 + (i === 2 ? .1 : i === 3 ? .1 : 0)), y, ZT, 1, 0, Math.PI / 2, 0]); serie(new T.TorusGeometry(.092, .02, 8, 24), cobre, L); }

  await respira();
  // recambios: su foto recortada, de pie en el banco
  const mancha = tex(lienzo(128, 64, (g) => { g.scale(1, .5); const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, 'rgba(4,14,18,.78)'); d.addColorStop(.5, 'rgba(4,14,18,.34)'); d.addColorStop(1, 'rgba(4,14,18,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const blanco = new T.Color('#ffffff'), lejos = new T.Color('#8fa0a6'), brasa = new T.Color('#ffd9bd');
  const piezas = PIEZAS.map((p, i) => {
    const G = new T.Group(), g = new T.PlaneGeometry(p.w, p.h), m = new T.MeshBasicMaterial({ map: fotos[i], transparent: true, alphaTest: .03, toneMapped: false, side: T.DoubleSide }), k = new T.Mesh(g, m); k.castShadow = true; k.renderOrder = 5; k.userData.i = i;
    k.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fotos[i], alphaTest: .5, side: T.DoubleSide }); G.add(k); S.add(G);
    if (i === 5) { k.rotation.z = -Math.PI / 2; G.position.set(xB, yB, .08); } else { k.position.y = p.h / 2; G.position.set(p.x, .004, .16); }
    const s = new T.Mesh(new T.PlaneGeometry((i === 5 ? .7 : p.w) * 1.3, .5), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(i === 5 ? xB : p.x, .006, .15); s.renderOrder = 1; S.add(s);
    return { G, m, k };
  });
  // soporte de la boquilla
  malla(redonda(.5, .05, .34, .03, .012), carbon, xB - .28, .03, .02); malla(new T.CylinderGeometry(.035, .035, .74, 16), acero, xB - .28, .38, .02); malla(new T.TorusGeometry(.2, .035, 12, 36, Math.PI), acero, xB - .28, yB, .02).rotation.set(0, Math.PI / 2, Math.PI);

  await respira();
  // cables de alta tensión y electrodos, del transformador a la punta de la boquilla
  const silicona = std({ color: '#a5202b', roughness: .5 }), porcelana = std({ color: '#f4f2ec', roughness: .22 }), t4 = PIEZAS[4], bx = t4.x - t4.w / 2;
  const xE = puntaB + .03;
  [[.135, .925, .33, 2.32, .09], [.585, .975, -.33, .2, .16]].forEach(([u, v, dy, alto, z], k) => {
    const a = V(bx + u * t4.w, v * t4.h, .2), fin = V(xB - .1, yB + dy, z + .1);
    malla(new T.TubeGeometry(k ? new T.CatmullRomCurve3([a, V(a.x, a.y + .22, .24), V(a.x + .38, a.y + .3, .3), V(a.x + .78, .75, .36), V(xB - .62, yB + dy - .02, .34), fin]) : new T.CatmullRomCurve3([a, V(a.x + .02, a.y + .3, .2), V(a.x + .7, a.y + .52, .2), V(xB - .75, yB + .62, .2), V(xB - .4, yB + dy + .03, .18), fin]), 90, .032, 12), silicona, 0, 0, 0);
    const c = malla(new T.CylinderGeometry(.05, .05, .5, 20), porcelana, xB + .13, yB + dy, z + .1); c.rotation.z = Math.PI / 2;
    malla(new T.TubeGeometry(new T.CatmullRomCurve3([V(xB + .36, yB + dy, z + .1), V(xE - .1, yB + dy, z + .08), V(xE + .05, yB + dy * .55, z), V(xE + .07, yB + dy * .28, z * .7)]), 30, .012, 8), acero, 0, 0, 0);
  });
  await respira();
  // niebla de gasóleo y chispa
  const uNiebla = { value: 0 }, niebla = new T.Mesh(new T.PlaneGeometry(.62, .95), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uT, uNiebla }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uT,uNiebla;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float a=(v.y-.5)/max(.02,v.x*.95+.03);float c=smoothstep(.52,.36,abs(a));vec2 q=vec2(v.x*7.-uT*5.,a*9.);float g=n(q)*.6+n(q*2.7)*.4;float gota=step(.93,h(floor(vec2(v.x*46.-uT*22.,a*30.))));gl_FragColor=vec4(mix(vec3(.35,.62,1.),vec3(1.,.62,.3),smoothstep(.45,1.,v.x))*(c*(g*.8+gota*.9)),1.)*uNiebla*smoothstep(0.,.05,v.x)*(1.-v.x*.6);}` })); niebla.position.set(puntaB + .3, yB, .1); niebla.renderOrder = 6; S.add(niebla);
  const chispa = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uT, uC: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uT,uC;float h(float p){return fract(sin(p*91.7)*4375.5);}
    void main(){float s=floor(uT*18.),y=v.y*9.,i=floor(y),f=fract(y);float a=mix(h(i+s),h(i+1.+s),f)-.5;float e=smoothstep(.16,.24,v.y)*smoothstep(.84,.76,v.y);float d=abs(v.x-.5-a*.2);float l=(.006/(d+.004))*e;float halo=exp(-dot(v-.5,v-.5)*26.);gl_FragColor=vec4((vec3(.75,.86,1.)*l+vec3(.35,.5,1.)*halo*.55)*uC,1.);}` })); chispa.position.set(xE + .07, yB, .14); chispa.renderOrder = 7; S.add(chispa);

  await respira();
  // caldera con su mirilla
  const YM = 1.9, ZC = -.62;
  { malla(redonda(3.0, 4.2, 1.5, .16, .05), carbon, XC + .1, .72, -1.4); malla(redonda(2.5, 2.5, .08, .1, .025), std({ color: '#374553', roughness: .36, metalness: .3 }), XC + .1, 1.72, ZC); malla(new T.BoxGeometry(3.01, .06, 1.51), ida, XC + .1, .3, -1.4);
    const bo = malla(new T.CylinderGeometry(.42, .42, .34, 40), acero, XC - 1.52, yB, -.05); bo.rotation.z = Math.PI / 2; const bi = malla(new T.CylinderGeometry(.33, .33, .36, 40), negro, XC - 1.54, yB, -.05); bi.rotation.z = Math.PI / 2; malla(new T.BoxGeometry(.24, 1.1, .9), carbon, XC - 1.36, yB, -.45);
    malla(new T.TorusGeometry(.68, .085, 18, 72), acero, XC + .1, YM, ZC + .07); malla(new T.TorusGeometry(.6, .03, 12, 72), laton, XC + .1, YM, ZC + .11);
    serie(new T.CylinderGeometry(.038, .038, .06, 6), laton, Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2 + .3; return [XC + .1 + Math.cos(a) * .685, YM + Math.sin(a) * .685, ZC + .16, 1, Math.PI / 2, 0, 0]; }));
    malla(new T.CylinderGeometry(.34, .34, 2.4, 40), acero, XC + .7, 3.9, -1.5); }
  const uF = { value: 0 }, ruidoG = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float b(vec2 p){return n(p)*.5+n(p*2.03+7.)*.28+n(p*4.1+3.)*.15+n(p*8.3)*.07;}`;
  const llama = new T.Mesh(new T.CircleGeometry(.6, 64), new T.ShaderMaterial({ toneMapped: false, uniforms: { uT, uF }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uT,uF;${ruidoG}
    void main(){vec2 p=v*2.-1.;float r=length(p);
    // la llama entra desde la izquierda y se abre hacia la derecha y arriba
    vec2 q=vec2(p.x+1.,p.y-.16*(p.x+1.)*(p.x+1.)*.6);float w=b(vec2(q.x*2.1-uT*2.6,q.y*2.6+uT*.35));float w2=b(vec2(q.x*4.2-uT*4.4,q.y*5.+9.));
    float an=(.24+.36*q.x)*uF;float d=1.-abs(q.y+(w-.5)*.55)/max(an,.001);float f=clamp(d+(w2-.45)*.9,0.,1.6)*smoothstep(2.25,1.2,q.x+(1.-uF)*1.6)*smoothstep(0.,.25,uF);
    vec3 c=mix(vec3(.5,.03,.0),vec3(1.,.34,.03),smoothstep(.05,.5,f));c=mix(c,vec3(1.,.74,.2),smoothstep(.45,.95,f));c=mix(c,vec3(1.,.96,.78),smoothstep(.95,1.45,f));
    vec3 fondo=mix(vec3(.018,.03,.038),vec3(.36,.07,.015),uF*(1.-r*.45)*(.75+w*.5));
    vec3 o=mix(fondo,c,smoothstep(.0,.28,f));o*=1.-smoothstep(.78,1.,r)*.6;
    o+=vec3(.55,.7,.75)*smoothstep(.09,.0,abs(p.x*.8+p.y-.75+.0))*.1*smoothstep(1.,.6,r);gl_FragColor=linearToOutputTexel(vec4(o,1.));}` })); llama.position.set(XC + .1, YM, ZC + .075); S.add(llama);
  const halo = new T.Mesh(new T.PlaneGeometry(5.4, 5.4), new T.MeshBasicMaterial({ map: tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 20, 128, 128, 128); d.addColorStop(0, 'rgba(255,140,60,.62)'); d.addColorStop(.4, 'rgba(255,96,30,.2)'); d.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); })), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: 0 })); halo.position.set(XC + .1, YM, ZC + .2); halo.renderOrder = 3; S.add(halo);
  // cable de la centralita a la mirilla
  malla(new T.TubeGeometry(new T.CatmullRomCurve3([V(XC + .5, .35, .02), V(XC + .95, .5, -.1), V(XC + 1.08, 1.2, ZC + .2), V(XC + .78, 1.62, ZC + .2)]), 60, .026, 10), negro, 0, 0, 0);

  await respira();
  let pos = 1, meta = 1, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false, fPrev = 0;
  function coloca() {
    const x = pos * PASO, i0 = lim(Math.floor(pos), 0, N - 2), f = pos - i0;
    cam.position.set(x, movil ? 1.62 : 1.7, movil ? 7.2 : 7.1); cam.lookAt(x, mez(movil ? .98 : .9, movil ? 1.22 : 1.16, suave(5, 6, pos)), 0);
    foco.position.set(x - 2.2, 5.6, 6.2); foco.target.position.set(x + .1, .7, -.3); foco.target.updateMatrixWorld();
    // el gasóleo va siempre un poco por delante de la pieza que se mira
    const sig = i => i >= 5 ? 1 : i === 4 ? .97 : mez(uPie[i], uPie[i + 1], .36); uLleno.value = pos >= 5 ? 1.01 : mez(sig(i0), sig(i0 + 1), suave(0, 1, f));
    uNiebla.value = suave(4.62, 5, pos) * 1.15; const ll = suave(5.12, 5.85, pos); uF.value = ll; chispa.material.uniforms.uC.value = suave(3.9, 4.15, pos) * (1 - suave(5.35, 5.8, pos));
    halo.material.opacity = ll * .5; const tiembla = 1 + Math.sin(reloj * 11) * .05 + Math.sin(reloj * 17.3) * .04; fuego.intensity = ll * 15 * tiembla; foco.intensity = mez(150, 112, ll); cieloL.intensity = mez(1, .72, ll);
    piezas.forEach(({ G, m }, i) => { const d = Math.abs(pos - i), c = 1 - suave(.25, 1.1, d); m.color.copy(lejos).lerp(blanco, c); if (i > 4) m.color.lerp(brasa, ll * .5); if (i !== 5) G.rotation.y = lim((x - i * PASO) / 9, -.22, .22); G.position.z = (i === 5 ? .08 : .16) + c * .1; });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860; cam.fov = 28;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .165, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida(), reposo = !arrastra && pos === meta;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.8))); if (Math.abs(meta - pos) < .0005) pos = meta;
    vel = Math.abs(pos - previo) / dt; if (solo && !lento) reloj += dt * (1 + Math.min(1.5, vel)); else reloj += dt * Math.min(1, vel * 2); uT.value = reloj; coloca();
    if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || arrastra || (solo && !lento)) despierta(); else antes = 0;
  }
  // Si el equipo va justo se para lo que se mueve solo; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .34, 120, 420), -.18, N - 1 + .12); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(piezas.map(k => k.k))[0]; if (t) { if (t.object.userData.i === actual) { location.href = 'producto/' + PIEZAS[actual].s + '.html'; return; } meta = t.object.userData.i; }
    } else { // un gesto claro pasa a la pieza siguiente aunque sea corto
      const imp = performance.now() - ut < 90 ? lim(-vx * .4, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f;
    }
    meta = lim(meta, 0, N - 1); despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  meta = pos = actual; if (!sinVida()) pos = meta - .4; // al llegar, el gasóleo entra en la bomba
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
