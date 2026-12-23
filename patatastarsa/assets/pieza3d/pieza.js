// Huerta en corte. Los productos y las patatas enterradas son fotos reales de la tienda; solo el campo está modelado.
// [foto, ficha, nombre, para qué, precio, alto en la escena, patatas que guarda el surco]
const S1 = [
  ['agria3', 'patata-agria-caja-de-3-kg', 'Patata Agria, 3 kg', 'Para freír, horno, tortilla y puré', '6,25 €', 1.72, 'a'],
  ['baby', 'patata-agria-baby-caja-de-3-kg', 'Patata Agria Baby, 3 kg', 'Para horno, vapor y salteado', '6,25 €', 1.78, 'a'],
  ['pack2b', 'patata-agria-pack-2-cajas-de-3-kg', 'Patata Agria, 2 cajas de 3 kg', 'Seis kilos con el envío gratis a la Península', '12,50 €', 1.6, 'a'],
  ['kg10', 'patata-agria-caja-de-10-kg', 'Patata Agria, 10 kg', 'Para freír, horno, tortilla y puré', '20,50 €', 1.8, 'a'],
  ['exp', 'caja-experiencia-patatas-colores', 'Caja Experiencia, 3 kg', 'Agria, rosa y violeta en la misma caja', '13,50 €, ahora agotada', 1.82, 'arv'],
  ['kg20', 'patata-agria-caja-de-20-kg', 'Patata Agria, 20 kg', 'Para freír, horno, tortilla y puré', '36,50 €', 1.95, 'a'],
  ['violeta', 'patata-violeta-caja-de-1kg', 'Patata Violeta, 1 kg', 'Recogida a mano, una a una', '5,90 €, ahora agotada', 1.6, 'v'],
  ['chips', 'chips-artesanas-pack-familiar-5-bolsas-de-40-g', 'Chips Artesanas, 5 bolsas de 40 g', 'Horneadas, con patata agria de cultivo propio', '12,50 €', 1.66, 'a'],
  ['pure', 'pure-de-patata-pack-degustacion-3-bolsas-de-250-g', 'Puré de Patata, 3 bolsas de 250 g', 'Tradicional, pimienta y nuez moscada, y cebolla caramelizada', '15 €', 1.42, 'a']
];
const N = S1.length, INICIO = 2, P = 2.35; // P: distancia entre surcos
const raiz = document.querySelector('[data-hu]'), escena = raiz.querySelector('[data-escena]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const tope = i => Math.max(0, Math.min(N - 1, i));
let actual = -1, irA = () => {};

function pintaFicha(i) {
  i = tope(i); if (i === actual) return; actual = i;
  const v = S1[i], q = s => raiz.querySelector('[data-hu-' + s + ']');
  q('nombre').textContent = v[2]; q('uso').textContent = v[3]; q('precio').textContent = v[4]; q('ver').href = 'producto/' + v[1] + '.html';
  raiz.querySelectorAll('[data-hu-paso]').forEach(b => { const fin = +b.dataset.huPaso < 0 ? i === 0 : i === N - 1; b.setAttribute('aria-disabled', fin); b.style.opacity = fin ? .4 : 1; });
}
raiz.querySelectorAll('[data-hu-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.huPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
pintaFicha(INICIO);

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  const caja = raiz.querySelector('[data-hu-foto]'), im = caja.querySelector('img'); caja.hidden = false;
  raiz.querySelector('.hu-txt p').textContent = 'Pasa de un producto a otro con los botones.';
  const pon = () => { im.src = 'assets/pieza3d/v-' + S1[actual][0] + '.webp'; im.alt = S1[actual][2]; };
  irA = d => { pintaFicha(actual + d); pon(); }; pon();
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
// azar con semilla: el campo sale siempre igual
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + azar() * (b - a);
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const tabla = Array.from({ length: 4096 }, azar);
function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, q = (a, b) => tabla[((a * 57 + b * 131) % 4096 + 4096) % 4096];
  const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t;
}
const lomo = x => .46 * Math.pow(.5 + .5 * Math.cos(2 * Math.PI * x / P), .85);
const alto = (x, z) => lomo(x + (ruido(z * .7, 3) - .5) * .12) + (ruido(x * 3.1, z * 3.1) - .5) * .09 + (ruido(x * 9, z * 9) - .5) * .045;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.fog = new T.Fog('#e3dfc6', 14, 46);
  const cam = new T.PerspectiveCamera(32, 1, .1, 90);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const X0 = -7 * P, X1 = (N + 6) * P;

  // luces
  S.add(new T.HemisphereLight('#dcebf5', '#7a5232', 1.35));
  const sol = new T.DirectionalLight('#ffe3b0', 3.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 7, bottom: -5, near: 1, far: 26 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .025; sol.shadow.radius = 4;
  S.add(sol, sol.target);

  // tierra arada
  const grano = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#85573a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 34000; i++) { const l = azar(), s = .8 + azar() * azar() * 7; g.fillStyle = l > .5 ? `rgba(${176 + l * 40 | 0},${126 + l * 30 | 0},${84 + l * 20 | 0},.2)` : `rgba(48,26,12,${.1 + azar() * .22})`; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * entre(.5, 1), azar() * 3, 0, 7); g.fill(); }
  });
  const nx = Math.round((X1 - X0) / P) * 22, nz = 90, gT = new T.BufferGeometry(), pos = [], uv = [], col = [], idx = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = X0 + (X1 - X0) * i / nx, z = -30 * Math.pow(j / nz, 1.9), y = alto(x, z), s = .52 + 1.05 * Math.max(0, y);
    pos.push(x, y, z); uv.push(x / 2.4, z / 2.4); col.push(s, s * .97, s * .93);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  gT.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gT.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gT.setAttribute('color', new T.Float32BufferAttribute(col, 3)); gT.setIndex(idx); gT.computeVertexNormals();
  const mTierra = new T.MeshStandardMaterial({ map: tex(grano), bumpMap: new T.CanvasTexture(grano), bumpScale: 2.2, vertexColors: true, roughness: 1 });
  mTierra.bumpMap.wrapS = mTierra.bumpMap.wrapT = T.RepeatWrapping;
  const tierra = new T.Mesh(gT, mTierra); tierra.receiveShadow = true; S.add(tierra);

  // el corte: capas de tierra, piedras y raíces. Tres surcos distintos que se repiten
  const HC = 3.1, YT = .62, esc = 2700 / (3 * P);
  const corte = lienzo(2700, Math.round(HC * esc), (g, w, h) => {
    const Y = y => (YT - y) * esc;
    const fondo = g.createLinearGradient(0, 0, 0, h); fondo.addColorStop(0, '#6a4329'); fondo.addColorStop(.3, '#8a5a37'); fondo.addColorStop(.48, '#744729'); fondo.addColorStop(.66, '#472a17'); fondo.addColorStop(.82, '#2a180e'); fondo.addColorStop(1, '#2a180e');
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    // capa oscura de tierra fértil que sigue el lomo
    for (let x = 0; x < w; x += 2) { const a = x / esc, e = .2 + ruido(a * 4, 9) * .12, y = lomo(a), d = g.createLinearGradient(0, Y(y), 0, Y(y - e * 1.7)); d.addColorStop(0, 'rgba(52,29,15,.85)'); d.addColorStop(.6, 'rgba(60,34,18,.55)'); d.addColorStop(1, 'rgba(60,34,18,0)'); g.fillStyle = d; g.fillRect(x, 0, 2, Y(y - e * 1.7)); }
    const lim = h * .74;
    for (let i = 0; i < 46000; i++) { const y = azar() * lim, k = 1 - y / lim, s = .7 + azar() * azar() * 6; g.fillStyle = azar() > .5 ? `rgba(214,164,112,${.2 * k + .02})` : `rgba(32,16,7,${.26 * k + .03})`; g.beginPath(); g.ellipse(azar() * w, y, s * 1.2, s * .8, azar() * 3, 0, 7); g.fill(); }
    // piedras
    for (let i = 0; i < 95; i++) {
      const x = azar() * w, y = Y(entre(-1.25, -.05)), a = entre(5, 24), b = a * entre(.55, .85), k = 1 - y / h * .75, d = g.createRadialGradient(x - a * .35, y - b * .45, 1, x, y, a * 1.15);
      d.addColorStop(0, `rgb(${205 * k | 0},${186 * k | 0},${160 * k | 0})`); d.addColorStop(.6, `rgb(${150 * k | 0},${130 * k | 0},${108 * k | 0})`); d.addColorStop(1, `rgb(${74 * k | 0},${58 * k | 0},${44 * k | 0})`);
      g.save(); g.shadowColor = 'rgba(20,9,3,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = d; g.beginPath(); g.ellipse(x, y, a, b, azar() * 3, 0, 7); g.fill(); g.restore();
    }
    // raíces finas que bajan de cada mata
    const raicilla = (x, y, a, l, gr) => { g.lineCap = 'round'; while (l > 0) { const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9; g.strokeStyle = `rgba(${226 - y / h * 90 | 0},${198 - y / h * 90 | 0},${152 - y / h * 90 | 0},.72)`; g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += entre(-.28, .28) + (Math.PI / 2 - a) * .035; gr *= .975; l -= 9; if (gr > 1 && azar() < .09) raicilla(x, y, a + entre(-.9, .9), l * .5, gr * .6); } };
    for (let s = 0; s <= 3; s++) for (let k = 0; k < 9; k++) raicilla(s * P * esc + entre(-10, 10), Y(.4), Math.PI * (.14 + .72 * k / 8), entre(130, 330), entre(2, 4.2));
  });
  const nc = nx * 2, gC = new T.BufferGeometry(), cp = [], cu = [], cn = [], ci = [];
  for (let i = 0; i <= nc; i++) {
    const x = X0 + (X1 - X0) * i / nc, a = Math.floor(i / 2), t = i / 2 - a, y = pos[a * 3 + 1] * (1 - t) + (pos[(a + 1) * 3 + 1] ?? 0) * t;
    cp.push(x, y, 0, x, YT - HC, 0); cu.push(x / (3 * P), 1 - (YT - y) / HC, x / (3 * P), 0); cn.push(0, .25, .97, 0, .25, .97);
    if (i < nc) { const b = i * 2; ci.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  gC.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); gC.setAttribute('uv', new T.Float32BufferAttribute(cu, 2)); gC.setAttribute('normal', new T.Float32BufferAttribute(cn, 3)); gC.setIndex(ci);
  const tCorte = tex(corte); tCorte.wrapT = T.ClampToEdgeWrapping;
  // sin luz ni niebla: abajo tiene que fundirse con el color de la página
  S.add(new T.Mesh(gC, new T.MeshBasicMaterial({ map: tCorte, toneMapped: false, fog: false })));

  // sombreado redondo, sin facetas
  const redondea = g => { const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(); g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i) * 1.5, p.getZ(i)).normalize(); n.setXYZ(i, v.x + n.getX(i) * .35, v.y + n.getY(i) * .35, v.z + n.getZ(i) * .35); } g.normalizeNormals(); };

  // terrones: en el borde del corte, por los surcos y al pie de cada producto
  const gTer = new T.IcosahedronGeometry(1, 2), tp = gTer.attributes.position, mT = new Map();
  for (let i = 0; i < tp.count; i++) { const k = [tp.getX(i), tp.getY(i), tp.getZ(i)].map(v => v.toFixed(2)).join(); if (!mT.has(k)) mT.set(k, entre(.84, 1.12)); const e = mT.get(k); tp.setXYZ(i, tp.getX(i) * e, tp.getY(i) * e * .8, tp.getZ(i) * e); }
  redondea(gTer);
  const O = new T.Object3D(), lista = [];
  const pon = (x, z, s, hunde = .3) => lista.push([x, alto(x, z) - s * hunde, z, s]);
  for (let i = 0; i < 620; i++) pon(entre(X0, X1), -Math.abs(entre(0, .09)), entre(.012, .055), .1);
  for (let i = 0; i < 1500; i++) pon(entre(X0, X1), -Math.pow(azar(), 1.6) * 12, entre(.015, .075));
  for (let s = 0; s < N; s++) for (let k = 0; k < 64; k++) { const a = entre(0, Math.PI * 2), d = entre(.82, 1.12); pon(s * P + Math.cos(a) * .78 * d, -.46 + Math.sin(a) * .22 * d, entre(.03, .085), .1); }
  const cTer = new T.Color(), mTer = new T.MeshStandardMaterial({ color: '#fff', roughness: 1 });
  const terrones = new T.InstancedMesh(gTer, mTer, lista.length);
  lista.forEach(([x, y, z, s], i) => { O.position.set(x, y, z); O.scale.set(s * entre(.8, 1.3), s, s); O.rotation.set(azar() * 6, azar() * 6, azar() * 6); O.updateMatrix(); terrones.setMatrixAt(i, O.matrix); terrones.setColorAt(i, cTer.setHSL(entre(.055, .075), entre(.42, .5), entre(.1, .19))); });
  terrones.castShadow = terrones.receiveShadow = true; terrones.frustumCulled = false; S.add(terrones);

  // matas de patata: hoja compuesta pintada y doblada, con flor blanca
  const hoja = lienzo(256, 512, (g, w, h) => {
    const foliolo = (x, y, l, a, t) => {
      g.save(); g.translate(x, y); g.rotate(a);
      const d = g.createLinearGradient(-l * .35, 0, l * .35, 0); d.addColorStop(0, `hsl(${t},46%,33%)`); d.addColorStop(.49, `hsl(${t},48%,42%)`); d.addColorStop(.51, `hsl(${t - 4},50%,48%)`); d.addColorStop(1, `hsl(${t},46%,38%)`);
      g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-l * .48, -l * .25, -l * .36, -l * .78, 0, -l); g.bezierCurveTo(l * .36, -l * .78, l * .48, -l * .25, 0, 0); g.fill();
      g.strokeStyle = 'rgba(190,212,130,.6)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .92); g.stroke(); g.lineWidth = 1.2;
      for (let k = 1; k < 6; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -l * k * .15); g.quadraticCurveTo(s * l * .14, -l * (k * .15 + .06), s * l * .25, -l * (k * .15 + .13)); g.stroke(); }
      g.restore();
    };
    g.strokeStyle = '#7d9a48'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * .36); g.stroke();
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) foliolo(w / 2, h * (.86 - k * .19), 118 + k * 10, s * (1.12 - k * .12), 92 + k * 3);
    foliolo(w / 2, h * .4, 196, 0, 90);
  });
  const tH = tex(hoja), hojas = { p: [], n: [], u: [], c: [], i: [] };
  function ponHoja(giro, sube, largo, y0, tono) {
    const b = hojas.p.length / 3, an = largo * .5, seg = 5;
    for (let k = 0; k <= seg; k++) for (let m = -1; m <= 1; m++) {
      const t = k / seg, cae = sube - t * 1.15, d = largo * (Math.sin(sube) - Math.sin(cae)) / 1.15, y = largo * (Math.cos(cae) - Math.cos(sube)) / 1.15 + Math.abs(m) * an * .16;
      const x = m * an * .5, cg = Math.cos(giro), sg = Math.sin(giro);
      hojas.p.push(d * sg + x * cg, y0 + y, d * cg - x * sg); hojas.n.push(sg * .35 + m * cg * -.25, .85, cg * .35 + m * sg * .25); hojas.u.push((m + 1) / 2, t); const l = tono * (.62 + .38 * t); hojas.c.push(l, l, l * .92);
      if (k < seg && m < 1) { const q = b + k * 3 + m + 1; hojas.i.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
    }
  }
  for (let k = 0; k < 22; k++) { const c = k / 22; ponHoja(k * 2.4 + azar() * .4, 1.42 - c * .85, entre(.42, .56) * (1 - c * .3), .02 + c * .2, .78 + c * .5); }
  const gM = new T.BufferGeometry(); gM.setAttribute('position', new T.Float32BufferAttribute(hojas.p, 3)); gM.setAttribute('normal', new T.Float32BufferAttribute(hojas.n, 3)); gM.setAttribute('uv', new T.Float32BufferAttribute(hojas.u, 2)); gM.setAttribute('color', new T.Float32BufferAttribute(hojas.c, 3)); gM.setIndex(hojas.i);
  const uT = { value: 0 }, uB = { value: 1 };
  const mM = new T.MeshStandardMaterial({ map: tH, alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .8, emissive: '#9fbf6a', emissiveMap: tH, emissiveIntensity: .5 });
  const brisa = sh => { sh.uniforms.uT = uT; sh.uniforms.uB = uB; sh.vertexShader = 'uniform float uT;uniform float uB;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float fz = instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * .8; transformed.x += sin(uT * 1.6 + fz) * .05 * uB * transformed.y * 2.; transformed.z += cos(uT * 1.2 + fz + position.x * 5.) * .03 * uB * transformed.y * 2.;`); };
  mM.onBeforeCompile = brisa;
  const matas = [], floresP = [];
  for (let s = -6; s <= N + 5; s++) for (let k = 0; k < 33; k++) {
    const z = -1.42 - k * .8 - azar() * .25, x = s * P + entre(-.09, .09), e = entre(.95, 1.3) * (k ? 1 : .86); matas.push([x, alto(x, z) - .03, z, e, azar() * 6]);
    if (k < 14) for (let f = 0; f < 3; f++) if (azar() < .62) floresP.push([x + entre(-.26, .26), alto(x, z) + entre(.36, .5) * e, z + entre(-.1, .26), entre(.035, .055)]);
  }
  const planta = new T.InstancedMesh(gM, mM, matas.length);
  matas.forEach(([x, y, z, e, g], i) => { O.position.set(x, y, z); O.scale.setScalar(e); O.rotation.set(0, g, 0); O.updateMatrix(); planta.setMatrixAt(i, O.matrix); });
  planta.castShadow = planta.receiveShadow = true; planta.frustumCulled = false; S.add(planta);
  const tF = tex(lienzo(128, 128, g => { g.translate(64, 64); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * .4); g.fillStyle = '#fbfaf6'; g.beginPath(); g.ellipse(0, -32, 21, 28, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(170,160,190,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -52); g.stroke(); } g.fillStyle = '#e9b52c'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); }));
  const flores = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.MeshStandardMaterial({ map: tF, alphaTest: .5, side: T.DoubleSide, roughness: .8 }), floresP.length);
  floresP.forEach(([x, y, z, e], i) => { O.position.set(x, y, z); O.scale.setScalar(e); O.rotation.set(entre(-.9, -.2), entre(-.6, .6), azar() * 6); O.updateMatrix(); flores.setMatrixAt(i, O.matrix); }); flores.frustumCulled = false; S.add(flores);

  // el pinar de Pinarnegrillo al fondo
  const gCopa = new T.IcosahedronGeometry(1, 9), pc = gCopa.attributes.position;
  for (let i = 0; i < pc.count; i++) { const x = pc.getX(i), y = pc.getY(i), z = pc.getZ(i), e = .78 + ruido(x * 3.2 + 9, y * 3.2 + z * 2.7 + 9) * .42 + ruido(x * 9 + 30, z * 9 + y * 8 + 30) * .16; pc.setXYZ(i, x * e, (y < 0 ? y * .45 : y) * e * .62, z * e); }
  redondea(gCopa);
  const gTr = new T.CylinderGeometry(.05, .085, 1, 7), nP = 120, copas = new T.InstancedMesh(gCopa, new T.MeshStandardMaterial({ roughness: 1 }), nP * 2), troncos = new T.InstancedMesh(gTr, new T.MeshStandardMaterial({ color: '#7a4f36', roughness: 1 }), nP);
  for (let i = 0; i < nP; i++) {
    const x = -34 + (X1 + 50) * i / nP + entre(-.4, .4), z = entre(-29, -23.5), a = entre(1.9, 3.3);
    O.rotation.set(0, 0, entre(-.04, .04)); O.scale.set(1.3, a, 1.3); O.position.set(x, a / 2, z); O.updateMatrix(); troncos.setMatrixAt(i, O.matrix);
    for (let k = 0; k < 2; k++) { const e = k ? entre(.5, .8) : entre(.85, 1.3); O.rotation.set(0, azar() * 6, 0); O.scale.setScalar(e); O.position.set(x + (k ? entre(-.6, .6) : 0), a + (k ? -.45 : 0), z + (k ? .3 : 0)); O.updateMatrix(); copas.setMatrixAt(i * 2 + k, O.matrix); copas.setColorAt(i * 2 + k, cTer.setHSL(entre(.24, .29), entre(.28, .4), entre(.17, .26))); }
  }
  copas.frustumCulled = troncos.frustumCulled = false; S.add(copas, troncos);

  // fotos
  const carga = new T.TextureLoader(), trae = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const TIPO = { a: ['agria1', 'agria2', 'agria4'], r: ['rosa1'], v: ['vio1', 'vio2'] }, nombres = [...TIPO.a, ...TIPO.r, ...TIPO.v];
  const [fotos, tub] = await Promise.all([Promise.all(S1.map(v => trae('v-' + v[0]))), Promise.all(nombres.map(n => trae('t-' + n)))]);

  // patatas enterradas en el corte: sus patatas de verdad
  const hueco = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 20, 64, 64, 64); d.addColorStop(0, 'rgba(22,10,3,.95)'); d.addColorStop(.62, 'rgba(22,10,3,.7)'); d.addColorStop(1, 'rgba(22,10,3,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const sitios = [[-.62, -.02, .3], [-.24, .06, .36], [.22, .02, .34], [.63, -.06, .29], [-.42, -.36, .27], [.05, -.36, .32], [.46, -.4, .26]], porTipo = nombres.map(() => []), huecos = [];
  for (let s = -5; s <= N + 4; s++) sitios.forEach(([x, y, t], k) => {
    const cl = (S1[s] || [, , , , , , 'a'])[6], L = TIPO[cl[k % cl.length]], n = nombres.indexOf(L[Math.floor(azar() * L.length)]), im = tub[n].image, q = t * entre(.88, 1.12) / Math.max(im.width, im.height);
    const X = s * P + x + entre(-.05, .05), Yp = y + entre(-.04, .04); porTipo[n].push([X, Yp, im.width * q, im.height * q, entre(-.5, .5), azar() > .5 ? 1 : -1]); huecos.push([X, Yp - .012, t * 1.42]);
  });
  const uno = new T.PlaneGeometry(1, 1), mh = new T.InstancedMesh(uno, new T.MeshBasicMaterial({ map: hueco, transparent: true, depthWrite: false, toneMapped: false, fog: false }), huecos.length);
  huecos.forEach(([x, y, e], i) => { O.rotation.set(0, 0, 0); O.position.set(x, y, .006); O.scale.set(e, e * .95, 1); O.updateMatrix(); mh.setMatrixAt(i, O.matrix); }); mh.frustumCulled = false; mh.renderOrder = 1; S.add(mh);
  porTipo.forEach((l, n) => {
    if (!l.length) return; const m = new T.InstancedMesh(uno, new T.MeshBasicMaterial({ map: tub[n], transparent: true, depthWrite: false, toneMapped: false, fog: false, color: '#e6dccf' }), l.length);
    l.forEach(([x, y, w, h, a], i) => { O.position.set(x, y, .012); O.scale.set(w, h, 1); O.rotation.set(0, 0, a); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.frustumCulled = false; m.renderOrder = 2; S.add(m);
  });

  // productos: su foto recortada, saliendo de la tierra
  const ZP = -.46, blanco = new T.Color('#fff'), lejos = new T.Color('#c9b7a2');
  const piezas = fotos.map((t, i) => {
    const h = S1[i][5], w = h * t.image.width / t.image.height, g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false });
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.renderOrder = 3; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    malla.position.set(i * P, 0, ZP); S.add(malla); return { malla, m, h, f: -1 };
  });

  // tierra que salta al desenterrar
  const NM = 90, migas = new T.InstancedMesh(gTer, mTer, NM), mg = Array.from({ length: NM }, () => ({ v: 0 })); let km = 0, vivas = 0;
  for (let i = 0; i < NM; i++) { O.scale.setScalar(0); O.updateMatrix(); migas.setMatrixAt(i, O.matrix); migas.setColorAt(i, cTer.setHSL(.065, .46, entre(.1, .19))); } migas.frustumCulled = false; S.add(migas);
  const salta = (i, n) => { while (n--) { const q = mg[km++ % NM]; Object.assign(q, { v: 1, x: i * P + (Math.random() - .5) * 1.4, y: .42, z: ZP + .1 + Math.random() * .3, a: (Math.random() - .5) * 1.5, b: 1.4 + Math.random() * 1.9, c: .1 + Math.random() * .7, s: .014 + Math.random() * .038, g: Math.random() * 6 }); } };
  function mueveMigas(dt) {
    vivas = 0; mg.forEach((q, i) => {
      if (!q.v) return; q.b -= 7.5 * dt; q.x += q.a * dt; q.y += q.b * dt; q.z += q.c * dt; q.g += dt * 7;
      if (q.y < (q.z < 0 ? alto(q.x, q.z) - .03 : -1.4)) q.v = 0; else vivas++;
      O.position.set(q.x, q.y, q.z); O.scale.setScalar(q.v ? q.s : 0); O.rotation.set(q.g, q.g * .7, 0); O.updateMatrix(); migas.setMatrixAt(i, O.matrix);
    }); migas.instanceMatrix.needsUpdate = true;
  }

  // recorrido: x es el surco que queda delante, con decimales
  let x = INICIO, meta = INICIO, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, porU = 1, xSombra = 99;
  function coloca(dt) {
    cam.position.x = x * P; sol.position.set(x * P - 5.2, 6.6, 6.2); sol.target.position.set(x * P, 0, -1.2);
    piezas.forEach((p, i) => {
      const d = Math.abs(i - x), f = suave(.86, .12, d), base = alto(i * P, ZP) - .12, y = base - p.h * (1 - (.36 + .64 * f));
      if (dt && f > p.f + .004 && f < .96 && !quieto()) salta(i, f - p.f > .02 ? 3 : 1);
      p.f = f; p.malla.position.y = y; p.malla.rotation.z = quieto() ? 0 : Math.sin(f * Math.PI) * .05 * (i < x ? -1 : 1); p.m.color.copy(lejos).lerp(blanco, f); p.malla.visible = d < 4.5;
    });
    pintaFicha(Math.round(x));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 34 : 33; cam.position.y = movil ? 1.75 : 1.8; cam.position.z = movil ? 6.5 : 7.5; cam.rotation.set(movil ? -.15 : -.1, 0, 0);
    cam.updateProjectionMatrix(); porU = h / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z); xSombra = 99; coloca(0); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016;
    if (antes && !arrastra && x === meta && !vivas && real < .03 && !quieto()) { despierta(); return; } // en reposo basta con la mitad de cuadros
    const dt = Math.min(.05, real), q = quieto(); antes = ms; reloj += dt; mideRitmo(real);
    if (q) x = meta; else { x += (meta - x) * (1 - Math.exp(-Math.min(.25, real) * (arrastra ? 20 : 5.5))); if (Math.abs(meta - x) < .0006) x = meta; }
    uT.value = reloj; uB.value = q || lento ? 0 : 1; coloca(dt); if (vivas || mg.some(m => m.v)) mueveMigas(dt);
    if (Math.abs(x - xSombra) > .0005) { r.shadowMap.needsUpdate = true; xSombra = x; }
    r.render(S, cam);
    if (x !== meta || vivas || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se para la brisa y baja algo la resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = tope(Math.round(meta) + d); despierta(); };

  // arrastre con ratón y dedo; un toque en un producto lo desentierra o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = x;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = Math.max(-.35, Math.min(N - .65, m0 - (e.clientX - x0) * 1.25 / (porU * P))); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const d = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(d, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(piezas.map(p => p.malla))[0], i = t ? t.object.userData.i : -1; meta = tope(Math.round(m0));
      if (i >= 0) { if (i === meta) { location.href = 'producto/' + S1[i][1] + '.html'; return; } meta = i; }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.4, Math.min(1.4, vx * .6)) : 0; let m = Math.round(meta - imp); const de = Math.round(m0);
      if (m === de && Math.abs(d) > 40) m = de - Math.sign(d); meta = tope(m); // un gesto corto también pasa de surco
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) x = INICIO - 1.6; // al llegar, la vista entra caminando por los surcos
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
