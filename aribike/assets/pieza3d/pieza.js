// Maqueta de Urdaibai sobre un plato que gira. Las bicis son las fotos reales de las de alquiler; solo el paisaje está modelado, y simplificado.
const SITIOS = [
  { n: 'San Juan de Gaztelugatxe', d: 'La ermita en lo alto del islote, unida a tierra por un puente de piedra.', x: -2.05, z: -2.1 },
  { n: 'Urdaibai Bird Center', d: 'Un mirador sobre la marisma para ver las aves de la ría.', x: 2.0, z: -1.95 },
  { n: 'Bosque de Oma', d: 'Los pinos pintados de Agustín Ibarrola.', x: 2.0, z: 2.0 },
  { n: 'Ekoetxea Torre Madariaga', d: 'Una torre antigua dedicada a la naturaleza de Urdaibai.', x: -2.0, z: 2.0 }
];
const A_DONDE = ['a San Juan de Gaztelugatxe', 'al Urdaibai Bird Center', 'al bosque de Oma', 'a la Torre Madariaga'];
const BICIS = [
  { f: 'ebike', n: 'una e-bike', v: 'Ver la bici', s: 'alquiler-e-bike' },
  { f: 'mtb', n: 'una MTB', v: 'Ver la bici', s: 'alquiler-mtb' },
  { f: 'carretera', n: 'una bici de carretera', v: 'Ver la bici', s: 'alquiler-carretera' }
];
const N = 4, VUELTA = Math.PI * 2, R = 3.9, FONDO = -.62;
const raiz = document.querySelector('[data-ur]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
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
const mod = i => ((i % N) + N) % N;
let sitio = 0, bici = 0, irA = i => pinta(i), ponBici = () => {};
function enlaza() { q$('[data-ur-reserva]').href = 'https://wa.me/34651948142?text=' + encodeURIComponent(`Hola, quiero alquilar ${BICIS[bici].n} para ir ${A_DONDE[sitio]}.`); }
function pinta(i) {
  i = mod(i); if (i === sitio) return; sitio = i;
  q$('[data-ur-nombre]').textContent = SITIOS[i].n; q$('[data-ur-dato]').textContent = SITIOS[i].d; enlaza();
  raiz.querySelectorAll('[data-ur-ir]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-ur-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.urIr)));
raiz.querySelectorAll('[data-ur-bici]').forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.urBici; if (i === bici) return; const antes = bici; bici = i; enlaza();
  raiz.querySelectorAll('[data-ur-bici]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  const v = q$('[data-ur-ver]'); v.textContent = BICIS[i].v; v.href = 'producto/' + BICIS[i].s + '.html'; ponBici(i, antes);
}));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(mod(sitio + d)); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-ur-foto]').hidden = false; irA = pinta; q$('.ur-txt p').textContent = 'Elige adónde quieres ir y con qué bici.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * azar(), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
const hz = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function ruido(x, y) { x += 60; y += 60; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mez(mez(hz(i, j), hz(i + 1, j), u), mez(hz(i, j + 1), hz(i + 1, j + 1), u), v); }
const fbm = (x, y, f) => ruido(x * f, y * f) * .54 + ruido(x * f * 2.1 + 7, y * f * 2.1) * .28 + ruido(x * f * 4.4, y * f * 4.4 + 3) * .18;

// El terreno: mar al norte, la ría entrando hacia el sur y montes alrededor. Norte es -z.
const ISL = SITIOS[0], AVES = SITIOS[1], OMA = SITIOS[2], TOR = SITIOS[3];
const costa = x => mez(1.12, 2.95, suave(.75, 1.7, x)) + (fbm(x, 3, 1.5) - .5) * .5 - .5 * suave(-1.25, -1.75, x);
const eje = v => .42 + .3 * Math.sin(v * 1.15 + .3);
function agua(x, z) { // distancia al agua: positiva en tierra
  const v = -z, dl = costa(x) - v, w = .05 + .5 * suave(-1.7, 2.1, v), de = Math.abs(x - eje(v)) - w + Math.max(0, -1.75 - v) * 1.6;
  return [Math.min(dl, de), dl, de];
}
function alto(x, z) {
  const [d, dl, de] = agua(x, z); let h;
  if (d < 0) h = -.035 - (de < dl && dl > -.1 ? .1 * suave(0, -.3, d) : .42 * suave(0, -1, d));
  else {
    const s = fbm(x, z, .85), c = fbm(x + 9, z, 2.4);
    h = .025 + .3 * suave(0, .13, dl) * suave(.15, .7, de) * (.7 + .6 * c) + suave(.2, 1.35, d) * (.05 + 1.5 * Math.pow(s, 1.6) + (c - .5) * .16) * (1 - .66 * suave(2.1, 3.7, Math.hypot(x, z)));
  }
  const da = Math.hypot(x - AVES.x, z - AVES.z), ma = 1 - suave(.7, 1.15, da);
  if (ma) { const p = ruido(x * 3.1 + 4, z * 3.1), charca = suave(.5, .6, p) * suave(.2, .34, da); h = mez(h, .05 - .11 * charca, ma); }
  const dom = Math.hypot(x - OMA.x, z - OMA.z); h = mez(h, .27 + (3 - Math.hypot(x, z)) * .3 + (fbm(x, z, 2.4) - .5) * .1, 1 - suave(.62, 1.1, dom));
  const dt = Math.hypot(x - TOR.x, z - TOR.z); h = mez(h, .36, 1 - suave(.3, .85, dt)); if (Math.hypot(x, z) > 3.1 && dt < 1.4) h = Math.min(h, mez(.36, 1, suave(.6, 1.4, dt)));
  const g = Math.atan2(x - ISL.x, z - ISL.z), di = Math.hypot(x - ISL.x, z - ISL.z) * (1 + .2 * (ruido(Math.sin(g) * 2.2 + 5, Math.cos(g) * 2.2) - .5) * 2);
  if (di < .95) { const t = 1 - lim(di / .68, 0, 1.4), cr = 1 - Math.abs(2 * ruido(x * 7, z * 7) - 1); const i = -.4 + 1.62 * Math.pow(Math.max(0, t + .02), .72) + (cr - .5) * .13 * suave(.14, .3, di); h = Math.max(h, Math.min(i, .93)); }
  return h;
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setClearColor(0, 0);
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const C = h => new T.Color(h), tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  S.add(new T.HemisphereLight('#dff0ff', '#8b8a6a', 1.35));
  const sol = new T.DirectionalLight('#ffe9c6', 3.3); sol.position.set(-6, 8, 4.5); sol.target.position.set(.4, 0, .6); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -5.4, right: 5.4, top: 5.4, bottom: -5.4, near: 1, far: 22 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol, sol.target);
  const mesa = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .26, color: '#1d2a2a' })); mesa.rotation.x = -Math.PI / 2; mesa.position.y = FONDO - .16; mesa.receiveShadow = true; S.add(mesa);
  const maq = new T.Group(); S.add(maq);

  await respira();
  // plato negro con canto lima, los colores de su logo
  const plato = new T.Mesh(new T.CylinderGeometry(R + .2, R + .24, .15, 160), new T.MeshStandardMaterial({ color: '#17190f', roughness: .42, metalness: .2 })); plato.position.y = FONDO - .08; plato.castShadow = plato.receiveShadow = true;
  const aro = new T.Mesh(new T.TorusGeometry(R + .2, .028, 14, 200), new T.MeshStandardMaterial({ color: '#c6e145', roughness: .4, emissive: '#6d8410', emissiveIntensity: .35 })); aro.rotation.x = Math.PI / 2; aro.position.y = FONDO - .01; maq.add(plato, aro);

  // terreno en malla polar
  const grano = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,255,255,${azar() * .5})` : `rgba(60,60,50,${azar() * .3})`; const s = .6 + azar() * 1.9; g.fillRect(azar() * w, azar() * h, s, s); } });
  const tG = tex(grano), tB = tex(grano, false);
  {
    const nr = 170, na = 460, F = nr + 1, V = F * (na + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), uv = new Float32Array(V * 2), ind = new Uint32Array(nr * na * 6); let p = 0, k = 0;
    const c = { h1: C('#6f9a35'), h2: C('#8fb545'), h3: C('#4f7a2c'), roca: C('#a99c86'), roca2: C('#776e60'), arena: C('#e6cf9c'), fondo: C('#4a7d78'), mar: C('#9a8f6d') }, t = C('#fff'), t2 = C('#fff');
    for (let a = 0; a <= na; a++) {
      if (a % 12 === 11) await respira();
      const an = a / na * VUELTA, s = Math.sin(an), co = Math.cos(an);
      for (let j = 0; j < F; j++) {
        const ra = R * Math.pow(j / nr, .72), x = s * ra, z = co * ra, h = alto(x, z), e = .03, pend = Math.hypot(alto(x + e, z) - h, alto(x, z + e) - h) / e; pos[p * 3] = x; pos[p * 3 + 1] = h; pos[p * 3 + 2] = z; uv[p * 2] = x * 1.3; uv[p * 2 + 1] = z * 1.3;
        const n1 = fbm(x, z, 1.6), n2 = fbm(x + 3, z, 5), [d, dl, de] = agua(x, z), isla = 1 - suave(.7, .9, Math.hypot(x - ISL.x, z - ISL.z));
        t.copy(c.h1).lerp(c.h2, suave(.4, .62, n1)).lerp(c.h3, suave(.5, .7, n2) * .7);
        t.lerp(c.arena, (1 - suave(.03, .12, h)) * suave(.5, .1, de) * suave(-.3, .8, -z) * (1 - isla)); // playas de la ría
        t2.copy(c.roca).lerp(c.roca2, suave(.35, .65, n2)); t.lerp(t2, suave(1.25, 2.1, pend)); t.lerp(t2, isla * (1 - suave(.55, .8, h) * .55 * (1 - suave(1.4, 2.4, pend))));
        if (h < .015) t.lerp(c.fondo, suave(.015, -.1, h) * .85).lerp(c.arena, suave(.02, -.02, h) * suave(-.12, -.02, h) * .4);
        const l = .82 + n2 * .36; col[p * 3] = t.r * l; col[p * 3 + 1] = t.g * l; col[p * 3 + 2] = t.b * l; p++;
        if (a < na && j < nr) { const q = a * F + j; ind[k++] = q; ind[k++] = q + 1; ind[k++] = q + F; ind[k++] = q + 1; ind[k++] = q + F + 1; ind[k++] = q + F; }
      }
    }
    await respira();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ind, 1)); g.computeVertexNormals();
    const nn = g.attributes.normal; for (let j = 0; j < F; j++) { const u = na * F + j; const x = nn.getX(j) + nn.getX(u), y = nn.getY(j) + nn.getY(u), z = nn.getZ(j) + nn.getZ(u), m = Math.hypot(x, y, z) || 1; nn.setXYZ(j, x / m, y / m, z / m); nn.setXYZ(u, x / m, y / m, z / m); }
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, map: tG, bumpMap: tB, bumpScale: 1.2, roughness: 1 })); m.castShadow = m.receiveShadow = true; maq.add(m);
    await respira();
    // corte de la maqueta: capas de tierra a la vista y el agua por encima
    const canto = (arriba, abajo, color, mat) => {
      const P = [], K = [], I = [], f = 34; for (let a = 0; a <= na; a++) { const an = a / na * VUELTA, x = Math.sin(an) * R, z = Math.cos(an) * R, h = alto(x, z), y1 = arriba(h), y0 = Math.min(y1, abajo(h)); for (let j = 0; j <= f; j++) { const y = mez(y1, y0, j / f); P.push(x, y, z); const q = color(y, y1 - y, an); K.push(q.r, q.g, q.b); if (a < na && j < f) { const i = a * (f + 1) + j; I.push(i, i + 1, i + f + 1, i + 1, i + f + 2, i + f + 1); } } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); mat.vertexColors = true; mat.side = T.DoubleSide; const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; maq.add(m); return m;
    };
    const capas = ['#5f7d34', '#7b5a3a', '#96704a', '#b08a5f', '#8d7a66'].map(C);
    canto(h => h, () => FONDO, (y, p, an) => { const q = p + Math.sin(an * 9) * .015; return capas[q < .045 ? 0 : q < .2 ? 1 : q < .38 ? 2 : q < .6 ? 3 : 4]; }, new T.MeshStandardMaterial({ roughness: 1 }));
    canto(() => 0, h => Math.min(0, h), y => C('#4fa3ad').lerp(C('#1f6f86'), lim(-y * 2.2, 0, 1)), new T.MeshStandardMaterial({ roughness: .2, transparent: true, opacity: .84 }));
  }
  await respira();
  // agua: turquesa en la ría y las playas, más honda mar adentro
  const olas = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = azar() * w, y = azar() * h, l = entre(12, 52); g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.2)'; g.lineWidth = entre(1, 3.5); for (const ox of [-w, 0]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y + entre(-6, 6), x + ox + l, y); g.stroke(); } } }), false); olas.repeat.set(3, 3);
  {
    const color = lienzo(512, 512, (g, w, h) => { const im = g.createImageData(w, h), b = [38, 122, 148], m = [92, 186, 184], e = [238, 248, 244]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i / w * 2 - 1) * R, z = (j / h * 2 - 1) * R, y = alto(x, z), t = suave(-.34, -.03, y), es = suave(-.045, -.012, y) * (.35 + .65 * ruido(x * 9, z * 9)) * .75, k = (j * w + i) * 4; for (let c = 0; c < 3; c++) im.data[k + c] = mez(mez(b[c], m[c], t), e[c], es); im.data[k + 3] = mez(236, 165, t) + es * 60; } g.putImageData(im, 0, 0); });
    await respira();
    const t = tex(color); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; const m = new T.Mesh(new T.CircleGeometry(R - .002, 160), new T.MeshStandardMaterial({ map: t, transparent: true, bumpMap: olas, bumpScale: 1.6, roughness: .16, metalness: .05 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = 1; maq.add(m);
  }

  await respira();
  const O = new T.Object3D(), mv = (o = {}) => new T.MeshStandardMaterial({ roughness: .9, ...o });
  const une = ps => { const P = [], Q = [], K = []; for (let [g, c] of ps) { c = C(c); g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Q.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(c.r, c.g, c.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g; };
  const caja = (w, h, d, x = 0, y = 0, z = 0) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };
  const mc = mv({ vertexColors: true });
  const pon = (g, m, x, y, z, giro = 0, e = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(e); o.castShadow = o.receiveShadow = true; maq.add(o); return o; };
  const siembra = (g, m, L) => { const I = new T.InstancedMesh(g, m, L.length); L.forEach((l, i) => { O.position.set(l.x, l.y, l.z); O.rotation.set(l.rx || 0, l.g || 0, 0); O.scale.set(l.e * (l.a || 1), l.e, l.e * (l.a || 1)); O.updateMatrix(); I.setMatrixAt(i, O.matrix); if (l.c) I.setColorAt(i, l.c); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; maq.add(I); return I; };
  const tejado = (w, h, d, color) => { const g = new T.BufferGeometry(), a = w / 2, b = d / 2; const v = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, h, 0]], t = [0, 1, 5, 0, 5, 4, 2, 3, 4, 2, 4, 5, 1, 2, 5, 3, 0, 4]; g.setAttribute('position', new T.Float32BufferAttribute(t.flatMap(i => v[i]), 3)); g.computeVertexNormals(); return [g, color]; };

  // bosques: copas irregulares en grupos, como en una maqueta de tren
  const copa = (det, k) => { const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (ruido(x * 2.6 + y * 1.7, z * 2.6 - y * 1.3) - .5) * k + (ruido(x * 7 + y * 3, z * 7 + y * 5) - .5) * k * .7; p.setXYZ(i, x * n, y * n * 1.05 + .75, z * n); } const q = g.attributes.normal, k2 = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - .75, z = p.getZ(i), m = Math.hypot(x, y, z), b = m * m, l = lim(.5 + .42 * y + (b - .9) * .55, .34, 1.12); q.setXYZ(i, x / m, y / m + .15, z / m); k2.set([l, l, l * .96], i * 3); } g.setAttribute('color', new T.BufferAttribute(k2, 3)); return g; };
  {
    const L = [], pinos = [], tonos = ['#4d7a2f', '#5f8f35', '#76a53e', '#3f6a2c'].map(C), libre = (x, z) => Math.hypot(x - AVES.x, z - AVES.z) > .95 && (Math.hypot(x - OMA.x, z - OMA.z) > .92 && !(Math.hypot(x, z) > 2.7 && Math.hypot(x - OMA.x, z - OMA.z) < 1.35)) && (Math.hypot(x - TOR.x, z - TOR.z) > .62 && !(Math.hypot(x, z) > 2.9 && Math.hypot(x - TOR.x, z - TOR.z) < .95)) && Math.hypot(x - ISL.x, z - ISL.z) > .9 && Math.hypot(x + .85, z + .85) > .5 && ruta(x, z) > .085;
    for (let i = 0; i < 9000 && L.length + pinos.length < 1500; i++) {
      const a = azar() * VUELTA, ra = Math.sqrt(azar()) * (R - .1), x = Math.sin(a) * ra, z = Math.cos(a) * ra; if (agua(x, z)[0] < .16 || !libre(x, z) || fbm(x, z, 1.25) < .47) continue; const y = alto(x, z); if (y < .06) continue;
      const c = tonos[azar() * 4 | 0].clone().multiplyScalar(entre(.85, 1.15)); (y > .55 && azar() < .7 ? pinos : L).push({ x, y: y - .015, z, g: azar() * 6, e: entre(.04, .075), a: entre(.9, 1.25), c });
      if (i % 700 === 699) await respira();
    }
    siembra(copa(2, .8), mv({ roughness: 1, vertexColors: true }), L); await respira();
    const pg = une([0, .75, 1.45].map((y, i) => { const g = new T.ConeGeometry(.95 - i * .24, 1.35, 9); g.translate(0, y + .95, 0); return [g, ['#dfe8d8', '#eef4e6', '#ffffff'][i]]; })); siembra(pg, mv({ vertexColors: true, roughness: 1 }), pinos.map(p => ({ ...p, c: C('#3c6630').multiplyScalar(entre(.85, 1.25)), a: 1 })));
  }

  await respira();
  // la ruta en bici: rodea la ría por el sur
  function cinta(L, ancho, color, sube) {
    const cu = new T.CatmullRomCurve3(L.map(([x, z]) => new T.Vector3(x, 0, z))), n = 420, P = [], I = []; const p = new T.Vector3(), t = new T.Vector3();
    for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, p); cu.getTangentAt(i / n, t); const a = [p.x - t.z * ancho, p.z + t.x * ancho], b = [p.x + t.z * ancho, p.z - t.x * ancho], y = Math.max(alto(...a), alto(...b), alto(p.x, p.z), .03) + sube; P.push(a[0], y, a[1], b[0], y, b[1]); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, mv({ color, side: T.DoubleSide, roughness: .8 })); m.receiveShadow = true; maq.add(m);
  }
  cinta(RUTA, .034, '#f3ecd9', .026);

  await respira();
  // Gaztelugatxe: escaleras, ermita y puente
  {
    const top = .93, E = []; for (let i = 0; i < 150; i++) { const t = i / 149, a = Math.PI * .0 + t * Math.PI * 2.55, ra = mez(.56, .16, Math.pow(t, .9)), x = ISL.x + Math.sin(a) * ra, z = ISL.z + Math.cos(a) * ra; E.push({ x, y: alto(x, z) + .004, z, g: a, e: 1, c: C(i % 2 ? '#e9dcc0' : '#d3c4a6') }); }
    siembra(caja(.085, .03, .024), mv(), E); siembra(caja(.012, .055, .03), mv(), E.map(e => { const dx = e.x - ISL.x, dz = e.z - ISL.z, l = Math.hypot(dx, dz), x = e.x + dx / l * .04, z = e.z + dz / l * .04; return { ...e, x, z, g: e.g + Math.PI / 2, c: C('#c9b994') }; }));
    const er = une([[caja(.3, .15, .19), '#efe6d2'], [caja(.1, .11, .2, -.2, 0), '#e4d8bf'], ((g => (g[0].translate(0, .15, 0), g))(tejado(.34, .085, .24, '#b4552f'))), ((g => (g[0].translate(-.2, .11, 0), g))(tejado(.13, .05, .24, '#a84d2b'))), [caja(.055, .12, .055, .13, .2), '#efe6d2'], [caja(.045, .075, .012, .02, 0, .096), '#5a3b26'], [caja(.03, .045, .012, -.08, .06, .096), '#33424a'], [caja(.03, .045, .012, .1, .06, .096), '#33424a']]);
    pon(er, mc, ISL.x, top - .012, ISL.z, -2.4 + Math.PI, 1.1);
    // puente con arcos, del islote a la costa
    let zc = ISL.z + .42; const xc = ISL.x + .2; while (alto(xc, zc) < .12 && zc < 0) zc += .02; const z0 = ISL.z + .42, lg = zc - z0 + .16, s = new T.Shape(); s.moveTo(-.05, -.12); s.lineTo(-.05, .2); s.lineTo(lg, .24); s.lineTo(lg, -.12); s.closePath();
    const na = Math.max(2, Math.round(lg / .19)), pa = lg / na; for (let i = 0; i < na; i++) { const h = new T.Path(), x = (i + .5) * pa, ra = pa * .34; h.moveTo(x - ra, -.1); h.lineTo(x - ra, .05); h.absarc(x, .05, ra, Math.PI, 0, true); h.lineTo(x + ra, -.1); h.closePath(); s.holes.push(h); }
    const g = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -.05); pon(g, mv({ color: '#f0e2c4', map: tG }), xc, 0, z0, -Math.PI / 2);
    for (const l of [-.045, .045]) { const m = caja(lg, .035, .012, lg / 2, .22); pon(m, mv({ color: '#cbb992' }), xc + l, 0, z0, -Math.PI / 2); }
  }
  await respira();
  // Bird Center: observatorio de madera y cristal, carrizo y aves
  const vuelo = [];
  {
    const tablas = tex(lienzo(256, 256, (g, w, h) => { for (let i = 0; i < 22; i++) { g.fillStyle = `hsl(${28 + azar() * 7},${34 + azar() * 12}%,${46 + azar() * 13}%)`; g.fillRect(i * w / 22, 0, w / 22 - 1, h); } })), mad = mv({ map: tablas }), vid = new T.MeshStandardMaterial({ color: '#4d7580', roughness: .12, metalness: .35 }), bl = mv({ color: '#efeee8' }), G = new T.Group();
    const c = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); };
    c(caja(.92, .2, .34, 0, .07), mad); c(caja(.96, .02, .42, 0, .27), bl); c(caja(.5, .13, .012, .12, .1, .172), vid); c(caja(.3, .42, .3, -.24, .29), mad); c(caja(.32, .17, .32, -.24, .5), vid); c(caja(.4, .022, .4, -.24, .7), bl);
    for (const x of [-.42, -.14, .14, .42]) for (const z of [-.13, .13]) c(caja(.025, .16, .025, x, -.08, z), mad); c(caja(.92, .014, .16, 0, .06, .25), mad);
    G.position.set(AVES.x - .06, .05, AVES.z + .12); G.rotation.y = Math.PI * .75; maq.add(G);
    const P = [], K = []; for (let i = 0; i < 11; i++) { const x = entre(-.05, .05), z = entre(-.05, .05), h = entre(.08, .16), k = entre(-.03, .03), a = azar() * 6, w = .005; P.push(x - Math.cos(a) * w, 0, z - Math.sin(a) * w, x + Math.cos(a) * w, 0, z + Math.sin(a) * w, x + k, h, z + k); K.push(.6, .6, .5, .6, .6, .5, 1.15, 1.1, .95); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('color', new T.Float32BufferAttribute(K, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    const L = []; for (let i = 0; i < 2600 && L.length < 620; i++) { const a = azar() * VUELTA, ra = entre(.3, 1.12), x = AVES.x + Math.sin(a) * ra, z = AVES.z + Math.cos(a) * ra; if (Math.hypot(x, z) > R - .06) continue; const y = alto(x, z); if (y < -.02 || y > .1 || ruido(x * 5, z * 5) < .42) continue; L.push({ x, y, z, g: azar() * 6, e: entre(.75, 1.3), c: C('#a9a24c').lerp(C('#7f9a3e'), azar()) }); }
    siembra(cg, mv({ vertexColors: true, side: T.DoubleSide }), L);
    const esf = (rx, ry, rz, x, y, z) => { const g = new T.SphereGeometry(1, 12, 9); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };
    const garza = une([[esf(.034, .02, .017, 0, .088, 0), '#fbfbf7'], [(() => { const g = new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.026, .092, 0), new T.Vector3(.05, .115, 0), new T.Vector3(.036, .14, 0), new T.Vector3(.052, .158, 0)]), 12, .0055, 6); return g; })(), '#fbfbf7'], [esf(.011, .008, .008, .055, .159, 0), '#fbfbf7'], [caja(.034, .004, .005, .078, .154), '#2b2b22'], [caja(.004, .075, .004, -.004, 0, .006), '#2b2b22'], [caja(.004, .075, .004, .008, 0, -.006), '#2b2b22']]);
    const H = []; for (let i = 0; i < 900 && H.length < 13; i++) { const a = azar() * VUELTA, ra = entre(.42, 1), x = AVES.x + Math.sin(a) * ra, z = AVES.z + Math.cos(a) * ra, y = alto(x, z); if (Math.hypot(x, z) < R - .1 && y < -.02 && y > -.09) H.push({ x, y: -.012, z, g: azar() * 6, e: entre(1.05, 1.4) }); } siembra(garza, mv({ vertexColors: true }), H);
    const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.022, 0, 0, .026, .085, .012, -.012], 3)); ag.computeVertexNormals(); const am = new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: .8 });
    for (let i = 0; i < 9; i++) { const b = new T.Group(), a1 = new T.Mesh(ag, am), a2 = new T.Mesh(ag, am); a2.scale.x = -1; b.add(a1, a2); b.scale.setScalar(entre(1.05, 1.4)); maq.add(b); vuelo.push({ b, a1, a2, f: i * .32 + azar() * .2, r: entre(.62, .95), y: entre(.95, 1.35), v: azar() * 6 }); }
  }
  await respira();
  // Oma: troncos pintados a franjas y copas altas, para que se vea la pintura
  {
    const tintas = ['#e23a2e', '#f3c22b', '#2f6fc1', '#f6f3ea', '#ee7d22', '#3fa35a', '#7a3f9b'], TX = []; for (let k = 0; k < 6; k++) { TX.push(tex(lienzo(128, 512, (g, w, h) => { g.fillStyle = '#7a5a42'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = azar() > .5 ? 'rgba(40,22,12,.4)' : 'rgba(180,140,110,.3)'; g.fillRect(azar() * w, azar() * h, 2, entre(8, 30)); }
      const c = tintas[k], d = tintas[(k + 3) % 7]; if (k % 3 === 0) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? c : d; g.fillRect(0, 70 + i * 62, w, 44); } else if (k % 3 === 1) { g.fillStyle = c; g.fillRect(0, 90, w, 330); g.fillStyle = d; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(w / 2, 150 + i * 105, 30, 36, 0, 0, 7); g.fill(); } } else { g.lineWidth = 34; g.strokeStyle = c; for (const o of [0, 110, 220]) { g.beginPath(); g.moveTo(0, 130 + o); g.lineTo(w / 2, 80 + o); g.lineTo(w, 130 + o); g.stroke(); } g.lineWidth = 14; g.strokeStyle = d; for (const o of [0, 110, 220]) { g.beginPath(); g.moveTo(0, 162 + o); g.lineTo(w / 2, 112 + o); g.lineTo(w, 162 + o); g.stroke(); } } }))); await respira(); }
    const tg = new T.CylinderGeometry(.034, .046, .96, 14, 1, true); tg.translate(0, .46, 0); const grupos = TX.map(() => []), cop = [], pts = [];
    for (let i = 0; i < 4000 && pts.length < 46; i++) { const a = azar() * VUELTA, ra = Math.sqrt(azar()) * .84, x = OMA.x + Math.sin(a) * ra, z = OMA.z + Math.cos(a) * ra; if (Math.hypot(x, z) > R - .09 || ruta(x, z) < .08 || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < .19)) continue; pts.push([x, z]); const e = entre(.88, 1.2), y = alto(x, z); grupos[pts.length % 6].push({ x, y, z, g: azar() * 6, e, a: 1.05 }); for (let k = 0; k < 3; k++) cop.push({ x: x + entre(-.06, .06), y: y + .86 * e + k * .07, z: z + entre(-.06, .06), g: azar() * 6, e: entre(.066, .09) * (1.12 - k * .24), a: 1.2, c: C('#46702f').lerp(C('#6d9a3b'), azar()) }); }
    grupos.forEach((L, k) => siembra(tg, mv({ map: TX[k] }), L)); siembra(copa(3, .9), mv({ roughness: 1, vertexColors: true }), cop);
  }
  await respira();
  // Torre Madariaga
  {
    const W = 512, H = 768, piedra = tex(lienzo(W, H, (g) => { g.fillStyle = '#b9a98c'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 24) for (let x = -(y / 24 % 2) * 22; x < W;) { const w = entre(30, 62); g.fillStyle = `hsl(${34 + azar() * 10},${16 + azar() * 12}%,${58 + azar() * 20}%)`; g.fillRect(x + 1.5, y + 1.5, w - 3, 21); x += w; }
      const v = (x, y, w, h) => { g.fillStyle = '#e8dcc2'; g.fillRect(x - 12, y - 14, w + 24, h + 24); g.fillStyle = '#26343b'; g.fillRect(x, y, w, h); const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, 'rgba(190,220,230,.7)'); d.addColorStop(1, 'rgba(90,120,130,.1)'); g.fillStyle = d; g.fillRect(x, y, w, h); g.fillStyle = '#6b4327'; g.fillRect(x + w / 2 - 3, y, 6, h); };
      for (const x of [105, 335]) { v(x, 90, 70, 92); v(x, 300, 70, 92); } v(222, 505, 68, 80); g.fillStyle = '#e8dcc2'; g.beginPath(); g.arc(256, 690, 66, Math.PI, 0); g.fill(); g.fillRect(190, 690, 132, 80); g.fillStyle = '#4d2f1c'; g.beginPath(); g.arc(256, 694, 48, Math.PI, 0); g.fill(); g.fillRect(208, 694, 96, 80); }));
    const mp = mv({ map: piedra }), teja = mv({ color: '#b25a34', map: tG }), G = new T.Group(), c = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    c(caja(.46, .74, .46), [mp, mp, teja, teja, mp, mp]); c(caja(.52, .03, .52, 0, .74), mv({ color: '#7a5233' })); const t = c(new T.ConeGeometry(.42, .2, 4), teja); t.rotation.y = Math.PI / 4; t.position.y = .87;
    c(caja(.42, .26, .34, .42, 0, -.02), mv({ color: '#efe6d3' })); const tj = tejado(.48, .13, .42); const o = c(tj[0], teja); o.position.set(.42, .26, -.02); for (const x of [.34, .5]) c(caja(.06, .09, .01, x, .09, .152), mv({ color: '#7c2f22' }));
    G.position.set(TOR.x, .35, TOR.z); G.rotation.y = -Math.PI / 4 - .25; G.scale.setScalar(1.12); maq.add(G);
    const m = [], ar = []; for (let i = 0; i < 60; i++) { const a = i / 60 * VUELTA; if (a > 5.0 && a < 5.9) continue; const x = TOR.x + Math.sin(a) * .66, z = TOR.z + Math.cos(a) * .6; m.push({ x, y: alto(x, z) - .01, z, g: a, e: 1 }); } siembra(caja(.075, .055, .03), mv({ color: '#c6b797' }), m);
    for (const [x, z] of [[-.42, .1], [-.36, -.3], [.12, .47], [.5, -.42]]) for (let k = 0; k < 3; k++) ar.push({ x: TOR.x + x + entre(-.05, .05), y: .36 + .05 + k * .05, z: TOR.z + z + entre(-.05, .05), g: azar() * 6, e: entre(.07, .095), c: C('#5f8f35').multiplyScalar(entre(.85, 1.15)) }); siembra(copa(3, .8), mv({ roughness: 1, vertexColors: true }), ar);
  }
  await respira();
  // Bermeo: casas estrechas de colores junto al puerto, barcos y el cartel de la tienda
  const barcos = [];
  {
    const cs = ['#c8443a', '#f1ead8', '#3f7fa6', '#e3b04b', '#5f8f6d', '#efe6d3', '#d97b4a', '#8fb0bf'], ps = [];
    for (let f = 0; f < 3; f++) for (let i = 0; i < 9 - f; i++) { const x = -1.36 + i * .115 + f * .05, z = -.98 + f * .17 + Math.sin(i * .6) * .03, y = Math.max(.02, alto(x, z)) - .03, h = entre(.2, .32), c = cs[(i * 3 + f * 2) % 8]; if (agua(x, z)[0] < .03) continue; const g = caja(.1, h, .12, x, y, z); ps.push([g, c]); const t = tejado(.108, .04, .14, '#a9512f'); t[0].translate(x, y + h, z); ps.push(t); for (let k = 0; k < 3; k++) for (const u of [-.024, .024]) ps.push([caja(.02, .034, .006, x + u, y + .05 + k * h * .29, z - .061), '#f8f6ee'], [caja(.013, .027, .007, x + u, y + .053 + k * h * .29, z - .062), '#2d3b42']); }
    pon(une(ps), mc, 0, 0, 0);
    const mu = []; for (let i = 0; i < 26; i++) { const t = i / 25; mu.push([caja(.07, .13, .06, mez(-.62, -1.12, t), -.06, -1.52 - Math.sin(t * 2.4) * .2), '#b7ae9d']); } pon(une(mu), mc, 0, 0, 0);
    const casco = new T.Shape(); casco.moveTo(-.075, 0); casco.lineTo(.05, 0); casco.quadraticCurveTo(.085, .02, .1, .045); casco.lineTo(-.085, .04); casco.closePath(); const bg = c => { const g = new T.ExtrudeGeometry(casco, { depth: .05, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 2 }); g.translate(0, 0, -.025); return une([[g, c], [caja(.05, .045, .036, -.03, .04), '#fbfaf4'], [caja(.005, .1, .005, .03, .04), '#4a3a2a']]); };
    [[-.95, -1.42, .5, '#c5362c'], [-.72, -1.36, 2.2, '#2c6da0'], [-1.15, -1.38, 3.4, '#2f8056'], [.1, -2.5, 1.9, '#c5362c'], [-.7, -2.75, .4, '#2c6da0']].forEach(([x, z, g, c], i) => { const b = pon(bg(c), mc, x, -.012, z, g, i > 2 ? 1.5 : 1.05); barcos.push({ b, f: i * 1.7 }); });
  }
  const carga = new T.TextureLoader(), trae = f => carga.loadAsync(new URL('./' + f, import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const [tl, ...fotos] = await Promise.all(['logo.webp', ...BICIS.map(b => 'b-' + b.f + '.webp')].map(trae));
  await respira();
  const cartel = new T.Group(); { const h = .27, w = h * tl.image.width / tl.image.height, m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tl, transparent: true, toneMapped: false, side: T.DoubleSide })); m.position.y = .98; const p = new T.Mesh(new T.CylinderGeometry(.011, .011, .86, 10), mv({ color: '#17190f' })); p.position.y = .42; p.castShadow = m.castShadow = true; m.renderOrder = 3; cartel.add(m, p); cartel.position.set(-.9, .1, -.7); maq.add(cartel); }

  // la bici de alquiler, delante de la maqueta
  const mancha = tex(lienzo(128, 64, (g) => { g.scale(1, .5); const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, 'rgba(12,18,18,.7)'); d.addColorStop(.45, 'rgba(12,18,18,.3)'); d.addColorStop(1, 'rgba(12,18,18,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const sueloY = FONDO - .155, LB = 2.55, bicis = fotos.map((t, i) => {
    const l = LB * [.985, 1, .97][i], h = l * t.image.height / t.image.width, g = new T.PlaneGeometry(l, h); g.translate(0, h / 2, 0); const G = new T.Group();
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide })); m.castShadow = true; m.renderOrder = 6; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide }); G.add(m);
    for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(l * .34, .26), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(s * l * .305, .004, .01); o.renderOrder = 4; G.add(o); }
    G.visible = i === bici; S.add(G); return { G, m };
  });

  const giros = SITIOS.map((s, i) => -Math.atan2(s.x, s.z) + [innerWidth <= 860 ? -.3 : -.6, -.12, 0, .1][i]); // cada sitio, delante
  const giro = n => { const v = Math.floor(n / N), i = mod(n); let b = giros[i]; while (b > giros[0] + .01) b -= VUELTA; while (b < giros[0] - VUELTA + .01) b += VUELTA; return b - v * VUELTA; };
  // de posición (0, 1, 2…) a ángulo, y sin saltos entre un sitio y otro
  const angulo = p => { const a = Math.floor(p); return mez(giro(a), giro(a + 1), p - a); };
  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, sale = -1, ent = 1, bx = 2.35, bz = 4.35, movil = false;
  const colocaBici = () => {
    const e = suave(0, 1, ent); bicis.forEach(({ G, m }, i) => { const yo = i === bici, otra = i === sale && ent < 1; G.visible = yo || otra; if (!G.visible) return; const d = yo ? (1 - e) * 3.4 : -e * 3.4, op = yo ? suave(.1, .6, ent) : 1 - suave(.3, .85, ent); G.position.set(bx + d, sueloY, bz); m.material.opacity = op; G.children.forEach(c => { c.material.opacity = op; }); m.castShadow = op > .5; m.rotation.x = -.16; });
  };
  const coloca = () => {
    maq.rotation.y = angulo(pos); cartel.rotation.y = -maq.rotation.y;
    vuelo.forEach(({ b, a1, a2, f, r: ra, y, v }) => { const a = reloj * .28 + f; b.position.set(AVES.x - .25 + Math.sin(a) * ra, y + Math.sin(a * 2 + v) * .06, AVES.z + .25 + Math.cos(a) * ra); b.rotation.set(0, a + Math.PI / 2, -.18); const w = Math.sin(reloj * 7 + v) * .55 + .12; a1.rotation.z = w; a2.rotation.z = -w; });
    barcos.forEach(({ b, f }) => { b.rotation.z = Math.sin(reloj * 1.1 + f) * .05; b.position.y = -.012 + Math.sin(reloj * .9 + f) * .005; });
    colocaBici(); pinta(Math.round(pos));
  };
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    if (movil) { cam.fov = 30; cam.position.set(0, 5.3, 12.6); cam.lookAt(0, .02, 2.1); cam.clearViewOffset(); bx = .55; bz = 5.35; }
    else { const k = lim(1.6 / cam.aspect, 1, 1.35); cam.fov = 27; cam.position.set(0, 6.7 * k, 15.1 * k); cam.lookAt(0, -.12, .75); cam.setViewOffset(w, h, -w * .15, 0, w, h); bx = 1.85; bz = 4.7; }
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, entS = -1, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, solo = !sinVida() && !lento, reposo = !arrastra && pos === meta && ent === 1;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); mideRitmo(real); if (solo) { reloj += dt; olas.offset.set(reloj * .006, reloj * .009); }
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4))); if (Math.abs(meta - pos) < .0005) pos = meta;
    if (ent < 1) ent = quieto() ? 1 : Math.min(1, ent + dt / .9); coloca();
    if (pos !== posS || ent !== entS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; entS = ent; } }
    r.render(S, cam); if (pos !== meta || ent < 1 || solo) despierta(); else antes = 0;
  }
  // si el equipo va justo se paran aves y olas; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > 2) d -= N; meta = b + d; despierta(); };
  ponBici = (i, a) => { sale = a; ent = quieto() ? 1 : 0; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .42, 210, 560); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      if (rayo.intersectObject(bicis[bici].m).length) { location.href = 'producto/' + BICIS[bici].s + '.html'; return; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = sitio; if (!sinVida()) pos -= .6; reloj = 2;
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}

// recorrido de la carretera, de Gaztelugatxe al Bird Center rodeando la ría
const RUTA = [[-1.9, -.42], [-1.45, -.5], [-1.0, -.55], [-1.05, .1], [-1.45, .75], [-1.5, 1.45], [-1.05, 2.0], [-.3, 2.35], [.5, 2.42], [1.15, 2.05], [1.4, 1.35], [1.75, .75], [1.75, 0], [1.55, -.7], [1.7, -1.3]];
const RP = []; for (let i = 0; i < RUTA.length - 1; i++) for (let k = 0; k < 6; k++) RP.push([mez(RUTA[i][0], RUTA[i + 1][0], k / 6), mez(RUTA[i][1], RUTA[i + 1][1], k / 6)]);
function ruta(x, z) { let m = 9; for (const [a, b] of RP) { const d = (a - x) ** 2 + (b - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); }
