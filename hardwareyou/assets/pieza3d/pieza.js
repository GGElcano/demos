// Una casa en corte: cinco habitaciones, cinco puestos completos. Los equipos y las sillas son las fotos reales de la tienda; solo la casa está modelada.
const PR = {
  chromebook: ['hp-chromebook-g3-2-en-1-4-gb-ram-pantalla-tactil-reacondicionado', 'HP Chromebook x360 G3 táctil', 99, 12],
  one: ['auriculares-hardware-you-one-sonido-profesional-comodidad-todo-el-dia', 'Auriculares Hardware You ONE', 45, 17],
  fujitsu: ['fujitsu-esprimo-e410-i5-3a-generacion-reacondicionado', 'Fujitsu ESPRIMO E410 i5', 99, 10],
  asus: ['asus-be24wqlb-monitor-24-reacondicionado', 'Monitor ASUS de 24 pulgadas', 99, 8],
  milacyee: ['silla-milacyee', 'Silla Milacyee', 89.99, 20],
  thinkpad: ['lenovo-thinkpad-t495s-14-ryzen-7-ssd-256-gb-ram-16-gb', 'Lenovo ThinkPad T495s Ryzen 7', 415, 37],
  maletin: ['maletin-portatil-raton', 'Maletín y ratón', 12.99, 19],
  tiny: ['lenovo-thinkcentre-m720q-i5-9th', 'Lenovo ThinkCentre M720Q i5', 299, 41],
  jabra: ['jabra-evolve-20-auriculares-negros-usb-a', 'Auriculares Jabra Evolve 20', 39.99, 43],
  durrafy: ['silla-durrafy-office-chair', 'Silla Durrafy', 89.99, 30],
  zbook: ['hp-zbook-firefly-15-g8-i7-11th-16gb-ram-512gb-ssd-reacondicionado', 'HP ZBook Firefly 15.6 G8 i7', 799, 13]
};
// v: foto recortada, m: lado que mide (ancho o alto) en la escena, x, y, z: dónde se apoya
const MESA = .74;
const HAB = [
  { n: 'Cuarto de estudiante', c: ['chromebook', 'one'], v: [['chromebook', 'chromebook', .74, -.16, MESA, -1.1], ['one', 'one', .36, .5, MESA, -1.02]] },
  { n: 'El ordenador de casa', c: ['fujitsu', 'asus', 'milacyee'], v: [['asus', 'asus', .86, .02, MESA, -1.22], ['fujitsu', 'fujitsu', .54, -.68, MESA, -1.1], ['milacyee', 'milacyee', .86, .74, 0, -.42]] },
  { n: 'La mesa de la cocina', c: ['thinkpad', 'maletin'], v: [['thinkpad', 'thinkpad', .72, -.2, .76, -.92], ['raton', 'maletin', .1, .36, .762, -.9, 1], ['bolsa', 'maletin', .5, .82, .5, -.45]] },
  { n: 'Despacho para teletrabajar', c: ['tiny', 'asus', 'jabra', 'durrafy'], v: [['asus', 'asus', .86, -.12, MESA, -1.22], ['tiny', 'tiny', .17, -.72, MESA, -1.08], ['jabra', 'jabra', .23, .44, MESA, -1.05], ['durrafy', 'durrafy', .72, .8, 0, -.42]] },
  { n: 'Estudio de arquitectura', c: ['zbook', 'asus'], v: [['zbook', 'zbook', .74, -.4, MESA, -1.02], ['asus', 'asus', .86, .42, MESA, -1.24]] }
];
HAB.forEach(h => { h.t = h.c.reduce((a, k) => a + PR[k][2], 0); });
const euro = v => (Math.abs(v - Math.round(v)) < .001 ? String(Math.round(v)) : v.toFixed(2).replace('.', ',')) + ' €';
const N = HAB.length, W = 2.7, H = 2, D = 1.6, GR = .14, PASO = W + GR;
const raiz = document.querySelector('[data-ps]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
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
let actual = -1, irA = i => pinta(i);

q$('[data-ps-precios]').innerHTML = HAB.map((h, i) => `<button type="button" data-ps-ir="${i}" aria-pressed="false" aria-label="${h.n}, ${euro(h.t)}">${euro(h.t)}</button>`).join('');
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const h = HAB[i];
  q$('[data-ps-nombre]').textContent = h.n; q$('[data-ps-total]').textContent = euro(h.t);
  q$('[data-ps-lista]').innerHTML = h.c.map(k => `<li><a href="producto/${PR[k][0]}.html"><span>${PR[k][1]}</span><b>${euro(PR[k][2])}</b></a></li>`).join('');
  raiz.querySelectorAll('[data-ps-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  const f = q$('[data-ps-foto]'); if (!f.hidden) f.innerHTML = h.v.map(v => `<img src="assets/pieza3d/v-${v[0]}.webp" alt="${PR[v[1]][1]}">`).join('');
}
pinta(1); // empieza en la segunda: así se puede arrastrar hacia los dos lados
raiz.querySelectorAll('[data-ps-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.psIr)));
q$('[data-ps-bolsa]').addEventListener('click', () => HAB[actual].c.forEach(k => window.GGanadir && window.GGanadir({ s: PR[k][0], n: PR[k][1], p: PR[k][2], img: `assets/p/${PR[k][3]}-0.webp`, c: 1 })));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(lim(actual + d, 0, N - 1)); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-ps-foto]').hidden = false; irA = pinta; const a = actual; actual = -1; pinta(a);
  q$('[data-ps-ayuda]').textContent = 'Elige un presupuesto y mira qué puesto sale con equipos de la tienda, con la suma ya hecha.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60);
  S.background = new T.Color('#032033');
  const tex = (c, rx, ry) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry); return t; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });

  // ---- texturas pintadas
  const motas = (g, w, h, n, a, b, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? a : b; g.fillRect(azar() * w, azar() * h, .6 + azar() * s, .6 + azar() * s); } };
  const madera = (hue, sat, lum, tablas = 6) => lienzo(1024, 1024, (g, w, h) => {
    const a = h / tablas;
    for (let i = 0; i < tablas; i++) { let x = -azar() * 500; while (x < w) { const l = 420 + azar() * 480;
      g.fillStyle = `hsl(${hue + entre(-3, 3)},${sat}%,${lum + entre(-3.5, 3.5)}%)`; g.fillRect(x, i * a, l, a);
      for (let k = 0; k < 26; k++) { const y = i * a + azar() * a; g.strokeStyle = azar() > .5 ? `rgba(40,20,5,${.03 + azar() * .09})` : `rgba(255,225,180,${.03 + azar() * .08})`; g.lineWidth = .7 + azar() * 2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + entre(-6, 6), x + l * .6, y + entre(-6, 6), x + l, y); g.stroke(); }
      if (tablas > 1) { g.fillStyle = 'rgba(25,12,4,.5)'; g.fillRect(x + l - 1.5, i * a, 3, a); } x += l; }
      if (tablas > 1) { g.fillStyle = 'rgba(25,12,4,.5)'; g.fillRect(0, i * a, w, 3); } }
  });
  // pared con la sombra de los rincones ya puesta
  const pared = (color, extra) => tex(lienzo(1024, 760, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); if (extra) extra(g, w, h); motas(g, w, h, 9000, 'rgba(255,255,255,.05)', 'rgba(0,0,0,.045)', 3);
    for (const [x0, y0, x1, y1, a] of [[0, 0, 150, 0, .34], [w, 0, w - 150, 0, .34], [0, 0, 0, 170, .36], [0, h, 0, h - 130, .3]]) { const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `rgba(10,8,14,${a})`); d.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  }));
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 3, 64, 64, 63); d.addColorStop(0, 'rgba(8,4,2,.8)'); d.addColorStop(.5, 'rgba(8,4,2,.34)'); d.addColorStop(1, 'rgba(8,4,2,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const halo = tex(lienzo(256, 256, g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,214,150,.85)'); d.addColorStop(.18, 'rgba(255,190,110,.36)'); d.addColorStop(.5, 'rgba(255,170,90,.09)'); d.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }));
  await respira();
  const tRoble = tex(madera(31, 42, 56)), tNogal = tex(madera(22, 40, 27)), tClara = tex(madera(35, 45, 67, 1), 1, 1), tOscura = tex(madera(20, 42, 25, 1), 1, 1);
  await respira();
  const mClara = M('#fff', { map: tClara, roughness: .55 }), mOscura = M('#fff', { map: tOscura, roughness: .5 }), blanco = M('#eceae4', { roughness: .5 }), negro = M('#1d2023', { roughness: .45, metalness: .4 }), laton = M('#c99a4c', { roughness: .32, metalness: .75 });

  // ---- formas: caja de cantos redondeados, torno y cilindro
  function redondo(w, h, d, R = .012) {
    R = Math.min(R, w / 2.01, h / 2.01, d / 2.01); const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
    const eje = (v, s) => { const k = Math.round((v + .5) * 5), e = s / 2; return [-e, -e + R * .3, -e + R, e - R, e - R * .3, e][k]; };
    for (let i = 0; i < p.count; i++) { const v = [eje(p.getX(i), w), eje(p.getY(i), h), eje(p.getZ(i), d)], c = [lim(v[0], R - w / 2, w / 2 - R), lim(v[1], R - h / 2, h / 2 - R), lim(v[2], R - d / 2, d / 2 - R)], u = [v[0] - c[0], v[1] - c[1], v[2] - c[2]], L = Math.hypot(...u) || 1;
      p.setXYZ(i, c[0] + u[0] / L * R, c[1] + u[1] / L * R, c[2] + u[2] / L * R); n.setXYZ(i, u[0] / L, u[1] / L, u[2] / L); }
    return g;
  }
  const pon = (G, g, m, x = 0, y = 0, z = 0, o = {}) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); if (o.rx) k.rotation.x = o.rx; if (o.ry) k.rotation.y = o.ry; if (o.rz) k.rotation.z = o.rz; k.castShadow = !o.sinSombra; k.receiveShadow = true; G.add(k); return k; };
  const caja = (G, m, w, h, d, x, y, z, o = {}) => pon(G, redondo(w, h, d, o.R), m, x, y + h / 2, z, o); // y es la base
  const torno = (pts, seg = 36) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), seg);
  const tubo = (a, b, R, m, G) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), k = pon(G, new T.CylinderGeometry(R, R, l, 14), m); k.position.copy(A).add(B).multiplyScalar(.5); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return k; };
  const plano = (G, w, h, map, x, y, z, o = {}) => { const k = new T.Mesh(new T.PlaneGeometry(w, h), o.luz ? new T.MeshBasicMaterial({ map, toneMapped: false }) : M('#fff', { map, roughness: .9 })); k.position.set(x, y, z); k.receiveShadow = true; G.add(k); return k; };
  const O = new T.Object3D(), C = new T.Color();

  // ---- atrezo
  function libros(G, x, y, z, largo, alto = .24, paleta = ['#b5493a', '#e4d8c2', '#2f5a70', '#d49a3c', '#40604c', '#8b7a69', '#efe9dc', '#1f3346']) {
    const L = []; let a = 0; while (a < largo - .03) { const g = entre(.02, .046); L.push([a + g / 2, g, alto * entre(.72, 1), entre(.12, .16)]); a += g + .0015; }
    const k = new T.InstancedMesh(redondo(1, 1, 1, .04), M('#fff', { roughness: .75 }), L.length);
    L.forEach(([p, g, h, d], i) => { O.position.set(x + p, y + h / 2, z + d / 2 - .08); O.rotation.set(0, 0, 0); O.scale.set(g, h, d); O.updateMatrix(); k.setMatrixAt(i, O.matrix); k.setColorAt(i, C.set(paleta[azar() * paleta.length | 0])); });
    k.castShadow = k.receiveShadow = true; k.frustumCulled = false; G.add(k);
  }
  function planta(G, x, y, z, e = 1, tiesto = '#d8d3c8', hoja = '#4d7d4b', n = 34) {
    pon(G, torno([[0, 0], [.075, 0], [.085, .01], [.105, .16], [.108, .175], [.096, .175], [.09, .15], [0, .15]]), M(tiesto, { roughness: .7 }), x, y, z).scale.setScalar(e);
    const g = new T.PlaneGeometry(1, 1, 4, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, u = p.getX(i) * 2, a = Math.sin(Math.PI * Math.pow(t, .75)) * .062 + .004; p.setXYZ(i, u * a, t * .42 - t * t * .1, t * t * .24 + Math.abs(u) * a * .35); }
    g.computeVertexNormals(); const k = new T.InstancedMesh(g, M('#fff', { side: T.DoubleSide, roughness: .55 }), n);
    for (let i = 0; i < n; i++) { const c = i / n; O.position.set(x, y + .15 * e, z); O.rotation.set(0, i * 2.4, 0); O.rotateX(.95 - c * .95 + entre(-.1, .1)); O.scale.setScalar(e * entre(.75, 1.15)); O.updateMatrix(); k.setMatrixAt(i, O.matrix); k.setColorAt(i, C.set(hoja).offsetHSL(entre(-.02, .02), 0, entre(-.06, .07))); }
    k.castShadow = k.receiveShadow = true; k.frustumCulled = false; G.add(k);
  }
  const taza = (G, x, y, z, color) => { const m = M(color, { roughness: .35 }); pon(G, torno([[0, 0], [.036, 0], [.042, .006], [.046, .095], [.042, .095], [.038, .012], [0, .012]]), m, x, y, z); pon(G, new T.TorusGeometry(.027, .0065, 10, 24), m, x + .053, y + .05, z); };
  const mesa = (G, m, ancho, patas, x = 0, fondo = .66, alto = MESA) => { caja(G, m, ancho, .04, fondo, x, alto - .04, -1.17, { R: .008 }); for (const a of [-1, 1]) for (const b of [-1, 1]) tubo([x + a * (ancho / 2 - .07), alto - .04, -1.17 + b * (fondo / 2 - .07)], [x + a * (ancho / 2 - .035), 0, -1.17 + b * (fondo / 2 - .04)], .018, patas, G); };
  const lamina = (G, w, h, x, y, map, marco = negro) => { caja(G, marco, w + .05, h + .05, .028, x, y - h / 2 - .025, -D + .016, { R: .004 }); plano(G, w, h, map, x, y, -D + .032); };
  const balda = (G, m, w, x, y) => caja(G, m, w, .03, .2, x, y, -D + .1, { R: .005 });
  const lamparas = HAB.map(() => ({ mats: [], halos: [], luz: null }));
  const bombilla = i => { const m = new T.MeshStandardMaterial({ color: '#fff1d8', emissive: '#ffc27a', emissiveIntensity: 2.4 }); lamparas[i].mats.push([m, 2.4]); return m; };
  const brillo = (G, i, x, y, z, s, f = 1) => { const m = new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), k = new T.Mesh(new T.PlaneGeometry(s, s), m); k.position.set(x, y, z); k.renderOrder = 8; G.add(k); lamparas[i].halos.push([m, f]); };
  function flexo(G, i, x, y, z, color, s = 1) {
    const m = M(color, { roughness: .4, metalness: .25 }); pon(G, new T.CylinderGeometry(.075, .08, .02, 32), m, x, y + .01, z); const a = [x, y + .02, z], b = [x - .1 * s, y + .27, z - .02], c = [x + .07 * s, y + .47, z + .03]; tubo(a, b, .008, m, G); tubo(b, c, .008, m, G); pon(G, new T.SphereGeometry(.015, 14, 10), m, ...b);
    const p = pon(G, torno([[.02, .1], [.03, .1], [.045, .07], [.092, 0], [.086, 0], [.04, .065], [.02, .09]]), m, c[0] + .03 * s, c[1] - .075, c[2] + .02, { rz: .5 * s }); p.material = m.clone(); p.material.side = T.DoubleSide;
    pon(G, new T.SphereGeometry(.032, 18, 14), bombilla(i), c[0] + .045 * s, c[1] - .05, c[2] + .02, { sinSombra: 1 }); brillo(G, i, c[0] + .06 * s, c[1] - .09, c[2] + .1, .9);
  }
  function colgante(G, i, x, z, baja, color, R = .19) {
    tubo([x, H, z], [x, H - baja, z], .004, negro, G); const m = M(color, { roughness: .45, side: T.DoubleSide }); pon(G, torno([[.02, .16], [.045, .155], [R * .72, .09], [R, 0], [R - .006, 0], [R * .7, .083], [.02, .15]], 48), m, x, H - baja - .15, z); pon(G, new T.SphereGeometry(.045, 20, 16), bombilla(i), x, H - baja - .12, z, { sinSombra: 1 }); brillo(G, i, x, H - baja - .16, z + .12, 1.25);
  }
  // ventana: noche azul fuera, con las luces del barrio
  const noche = tex(lienzo(768, 768, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#0b2c4d'], [.45, '#22618e'], [.72, '#e39a63'], [.84, '#f4bf83']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (const [base, c, n] of [[.6, '#2c4c66', 13], [.72, '#14293b', 10]]) for (let i = 0; i < n; i++) { const a = w / n * entre(.75, 1.15), x = i * w / n - 10, y = h * (base + entre(-.1, .1)); g.fillStyle = c; g.fillRect(x, y, a, h); for (let yy = y + 14; yy < h; yy += 25) for (let xx = x + 9; xx < x + a - 12; xx += 20) if (azar() > .55) { g.fillStyle = azar() > .3 ? 'rgba(255,205,130,.9)' : 'rgba(190,225,255,.6)'; g.fillRect(xx, yy, 8, 12); } }
  }));
  function ventana(G, x, y, w, h, marco, tela) {
    plano(G, w, h, noche, x, y, -D + .012, { luz: 1 }).material.color.set('#c9d2dc'); const g = .045;
    for (const [a, b, c, d] of [[w + g * 2, g, 0, h / 2 + g / 2], [w + g * 2, g, 0, -h / 2 - g / 2], [g, h, -w / 2 - g / 2, 0], [g, h, w / 2 + g / 2, 0], [.022, h, 0, 0], [w, .022, 0, h * .16]]) pon(G, redondo(a, b, .06, .006), marco, x + c, y + d, -D + .03);
    caja(G, marco, w + .22, .03, .13, x, y - h / 2 - g - .03, -D + .06, { R: .006 });
    if (tela) { tubo([x - w / 2 - .26, y + h / 2 + .12, -D + .1], [x + w / 2 + .26, y + h / 2 + .12, -D + .1], .009, laton, G); for (const s of [-1, 1]) { const c = new T.PlaneGeometry(.3, h + .5, 40, 1), p = c.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 105) * .02); c.computeVertexNormals(); pon(G, c, M(tela, { side: T.DoubleSide, roughness: .95 }), x + s * (w / 2 + .13), y - .13, -D + .09); } }
  }
  function alfombra(G, w, d, x, z, a, b) { plano(G, w, d, tex(lienzo(512, 360, (g, W2, H2) => { g.fillStyle = a; g.fillRect(0, 0, W2, H2); g.strokeStyle = b; g.lineWidth = 10; g.strokeRect(20, 20, W2 - 40, H2 - 40); g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x2 = 40; x2 <= W2 - 40; x2 += 24) g.lineTo(x2, 52 + i * 32 + ((x2 / 24 | 0) % 2 ? 11 : 0)); g.stroke(); } motas(g, W2, H2, 9000, 'rgba(255,255,255,.08)', 'rgba(0,0,0,.1)', 2); })), x, .008, z).rotation.x = -Math.PI / 2; }

  // ---- casa: suelos, paredes, forjados y calle
  const yeso = M('#8497a3', { roughness: .85 }), casas = HAB.map((_, i) => { const G = new T.Group(); G.position.x = i * PASO; S.add(G); return G; });
  const lado = (G, map, color) => { for (const s of [-1, 1]) { const k = new T.Mesh(new T.PlaneGeometry(D, H), M(color, { map })); k.position.set(s * W / 2, H / 2, -D / 2); k.rotation.y = -s * Math.PI / 2; k.receiveShadow = true; G.add(k); } };
  const sombraLado = tex(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (const [x0, y0, x1, y1, a] of [[0, 0, 0, 70, .34], [0, h, 0, h - 50, .28]]) { const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `rgba(10,8,14,${a})`); d.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); } }));
  const azulejo = (g, w, h) => { const y0 = h * .3, a = 64, b = 32; g.fillStyle = '#cfd8d6'; g.fillRect(0, y0, w, h - y0); for (let j = 0, y = y0; y < h; y += b, j++) for (let x = j % 2 ? -a / 2 : 0; x < w; x += a) { g.fillStyle = `hsl(172,${entre(14, 22)}%,${entre(68, 77)}%)`; g.fillRect(x + 1.5, y + 1.5, a - 3, b - 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, y + 4, a - 9, 3); } };
  const FONDO = [['#6f9a93'], ['#c98c5f'], ['#e7dfcf', azulejo], ['#2d5e70'], ['#b9bec0', (g, w, h) => { motas(g, w, h, 1500, 'rgba(255,255,255,.12)', 'rgba(60,66,70,.1)', 26); g.strokeStyle = 'rgba(60,66,70,.35)'; g.lineWidth = 3; g.strokeRect(-5, h * .5, w + 10, h); for (const x of [.33, .67]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * x, h); g.stroke(); } }]];
  const damero = tex(lienzo(512, 512, (g, w) => { const a = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d9d2c4' : '#5f7f82'; g.fillRect(i * a, j * a, a, a); g.strokeStyle = 'rgba(40,40,40,.35)'; g.lineWidth = 3; g.strokeRect(i * a, j * a, a, a); } motas(g, w, w, 7000, 'rgba(255,255,255,.07)', 'rgba(0,0,0,.06)', 3); }), 2.4, 1.5);
  const resina = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#8d9498'; g.fillRect(0, 0, w, h); motas(g, w, h, 14000, 'rgba(255,255,255,.09)', 'rgba(0,0,0,.08)', 4); }), 2, 1.2);
  for (let i = 0; i < N; i++) {
    const G = casas[i]; await respira(); plano(G, W, H, pared(...FONDO[i]), 0, H / 2, -D); lado(G, sombraLado, i === 2 ? '#e7dfcf' : FONDO[i][0]);
    const su = [tRoble, tNogal, damero, tNogal, resina][i], s = new T.Mesh(new T.PlaneGeometry(W, D), M('#fff', { map: su, roughness: i === 4 ? .35 : .5 })); s.rotation.x = -Math.PI / 2; s.position.set(0, 0, -D / 2); s.receiveShadow = true; G.add(s);
    const te = new T.Mesh(new T.PlaneGeometry(W, D), M('#cfd3d4')); te.rotation.x = Math.PI / 2; te.position.set(0, H, -D / 2); G.add(te);
    if (i !== 2) caja(G, blanco, W, .085, .018, 0, 0, -D + .01, { R: .004 }); // rodapié
  }
  const LT = N * PASO + GR, cx = (N - 1) * PASO / 2;
  for (let i = 0; i <= N; i++) caja(S, yeso, GR - .008, H, D + .04, i * PASO - PASO / 2, 0, -D / 2 + .02, { R: .006 }).castShadow = false;
  for (const y of [-.2, H]) { const k = caja(S, yeso, LT + (y > 0 ? .5 : .1), .2, D + .1, cx, y > 0 ? y + .004 : y - .004, -D / 2 + .05, { R: .012 }); k.castShadow = false; }
  { // ladrillo por encima y por los costados, calle por delante
    const lad = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#7d6f68'; g.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let x = j % 2 ? -32 : 0; x < w; x += 64) { g.fillStyle = `hsl(${entre(10, 18)},${entre(30, 42)}%,${entre(27, 37)}%)`; g.fillRect(x + 2, j * 32 + 2, 60, 28); } motas(g, w, h, 8000, 'rgba(255,255,255,.06)', 'rgba(0,0,0,.1)', 3); });
    const b = pon(S, new T.BoxGeometry(LT, 1.6, D), M('#fff', { map: tex(lad, LT * .8, 1.3) }), cx, H + .2 + .8, -D / 2 - .04, { sinSombra: 1 }); b.receiveShadow = false;
    const ac = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#5d6970'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `hsl(203,${entre(6, 11)}%,${entre(36, 43)}%)`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } motas(g, w, h, 12000, 'rgba(255,255,255,.07)', 'rgba(0,0,0,.1)', 3); });
    const c = new T.Mesh(new T.PlaneGeometry(LT + 14, 7), M('#fff', { map: tex(ac, 14, 3.4), roughness: .7 })); c.rotation.x = -Math.PI / 2; c.position.set(cx, -.2, 2.2); S.add(c);
    const cielo = new T.Mesh(new T.PlaneGeometry(46, 15), new T.MeshBasicMaterial({ toneMapped: false, map: tex(lienzo(2048, 668, (g, w, h) => {
      const d = g.createLinearGradient(0, 0, 0, h); [[0, '#001a29'], [.5, '#063b5c'], [.8, '#1c7099'], [1, '#6aa6bd']].forEach(([p, q]) => d.addColorStop(p, q)); g.fillStyle = d; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${azar() * .6})`; const s = .6 + azar() * 1.6; g.fillRect(azar() * w, azar() * h * .55, s, s); }
      for (const [y, q, n] of [[.56, '#0b3e5a', 46], [.66, '#052a40', 34]]) for (let i = 0; i < n; i++) { const a = w / n * entre(.7, 1.2), x = i * w / n, t = h * (y + entre(-.1, .08)); g.fillStyle = q; g.fillRect(x, t, a, h); for (let yy = t + 8; yy < h; yy += 13) for (let xx = x + 5; xx < x + a - 6; xx += 10) if (azar() > .72) { g.fillStyle = 'rgba(255,206,135,.75)'; g.fillRect(xx, yy, 3.6, 5.5); } }
    })) })); cielo.position.set(cx, 3.2, -11); S.add(cielo);
  }
  await respira();

  // ---- 1. cuarto de estudiante
  {
    const G = casas[0]; mesa(G, mClara, 1.75, blanco, .02); flexo(G, 0, -.7, MESA, -1.28, '#e8b23a'); alfombra(G, 1.7, .72, 0, -.42, '#e0d3bb', '#c8553d');
    const corcho = tex(lienzo(640, 400, (g, w, h) => { g.fillStyle = '#c69a65'; g.fillRect(0, 0, w, h); motas(g, w, h, 12000, 'rgba(255,225,175,.35)', 'rgba(90,50,15,.3)', 4); const c = ['#ffe071', '#f6f3ea', '#8ed0e6', '#f4a08a', '#f6f3ea', '#b9dc9a', '#ffe071', '#f6f3ea']; for (let i = 0; i < 8; i++) { g.save(); g.translate(85 + (i % 4) * 156, 105 + (i / 4 | 0) * 185); g.rotate(entre(-.09, .09)); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 9; g.shadowOffsetY = 4; const a = entre(92, 122), b = entre(96, 138); g.fillStyle = c[i]; g.fillRect(-a / 2, -b / 2, a, b); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(40,50,70,.45)'; for (let k = 0; k < 5; k++) g.fillRect(-a / 2 + 13, -b / 2 + 24 + k * 17, (a - 26) * entre(.5, 1), 3.5); g.fillStyle = '#c8392e'; g.beginPath(); g.arc(0, -b / 2 + 8, 6, 0, 7); g.fill(); g.restore(); } }));
    lamina(G, .92, .5, -.28, 1.64, corcho, mClara); balda(G, mClara, .74, .82, 1.4); libros(G, .5, 1.43, -D + .1, .42); planta(G, 1.07, 1.43, -D + .12, .62, '#d8644a'); balda(G, mClara, .74, .82, 1.72); libros(G, .56, 1.75, -D + .1, .28, .17); taza(G, .98, 1.75, -D + .11, '#f0e7d6');
    taza(G, .72, MESA, -1.28, '#d8644a'); for (let k = 0; k < 3; k++) caja(G, M(['#2f5a70', '#e9dfcb', '#c8553d'][k]), .26 - k * .015, .035, .19, -.98 + .32, MESA + k * .036 - .0001, -.98, { R: .005, ry: k * .12 - .1 }).visible = k < 3;
    caja(G, M('#f3f0e8'), .2, .016, .27, .24, MESA, -.98, { R: .003, ry: -.18 });
pon(G, torno([[0, 0], [.2, 0], [.235, .02], [.262, .08], [.27, .16], [.262, .24], [.235, .3], [.19, .325], [.1, .335], [0, .337]], 56), M('#d6a03a', { roughness: .95 }), .12, 0, -.42); for (const y of [.075, .25]) pon(G, new T.TorusGeometry(.262, .006, 8, 64), M('#a87722'), .12, y, -.42, { rx: Math.PI / 2 }); // puf
    { const c = new T.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => new T.Vector3(-1.3 + i * 2.6 / 16, 1.93 - (i % 4 ? .07 * Math.sin((i % 4) / 4 * Math.PI) : 0), -D + .05))); pon(G, new T.TubeGeometry(c, 90, .003, 6), negro); const g = new T.SphereGeometry(.017, 12, 10), m = bombilla(0), k = new T.InstancedMesh(g, m, 24); for (let i = 0; i < 24; i++) { c.getPointAt((i + .5) / 24, O.position); O.position.y -= .018; O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); k.setMatrixAt(i, O.matrix); } k.frustumCulled = false; G.add(k); }
    planta(G, -1.12, 0, -1.2, 1.35, '#e9e4d8');
  }
  await respira();
  // ---- 2. casa
  {
    const G = casas[1]; mesa(G, blanco, 1.95, mClara, .02); ventana(G, -.02, 1.36, 1.02, .72, blanco, '#efe3cf'); alfombra(G, 1.9, .78, .2, -.44, '#2f5668', '#e9d9bb'); planta(G, -1.1, 0, -.72, 1.6, '#f0ebe0', '#3f6f48', 42); taza(G, -.98 + .62, MESA, -.98, '#2f7f9f');
    caja(G, blanco, .42, .5, .5, -.72, .08, -1.2, { R: .01 }); for (const y of [.12, .28, .44]) { caja(G, M('#f7f5ef'), .38, .135, .02, -.72, y - .01, -.95, { R: .006 }); caja(G, laton, .1, .012, .02, -.72, y + .05, -.932, { R: .004 }); }
    { const x = 1.12, z = -1.3; pon(G, new T.CylinderGeometry(.13, .14, .025, 40), negro, x, .012, z); tubo([x, .02, z], [x, 1.35, z], .01, negro, G); const m = new T.MeshStandardMaterial({ color: '#f5e2c0', emissive: '#ffb765', emissiveIntensity: .95, side: T.DoubleSide, roughness: .95 }); lamparas[1].mats.push([m, .95]); pon(G, new T.CylinderGeometry(.13, .19, .26, 48, 1, true), m, x, 1.43, z, { sinSombra: 1 }); brillo(G, 1, x, 1.42, z + .22, 1.5, .8); }
    const lam = (a, b, c) => tex(lienzo(256, 320, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.arc(w * .5, h * .4, 66, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .72); g.quadraticCurveTo(w * .4, h * .48, w, h * .78); g.lineTo(w, h); g.fill(); })); lamina(G, .25, .32, -1.07, 1.62, lam('#f1e6d2', '#d2603f', '#2f5668'), mClara); lamina(G, .25, .32, 1.02 + .02, 1.8 - .02, lam("#e9ddc6", "#2f7f9f", "#c98a3c"), mClara);
    libros(G, .62, MESA, -1.4, .2, .22); caja(G, M('#d9a441'), .1, .11, .1, .92 - .02, MESA, -1.3, { R: .02 });
  }
  await respira();
  // ---- 3. cocina
  {
    const G = casas[2], z = -.92; caja(G, mClara, 1.62, .045, .74, -.02, .715, z, { R: .012 }); for (const a of [-1, 1]) for (const b of [-1, 1]) tubo([a * .7 - .02, .72, z + b * .28], [a * .76 - .02, 0, z + b * .33], .026, mClara, G);
    colgante(G, 2, -.1, -.95, .3, '#c8553d', .22); balda(G, mOscura, 1.15, -.62, 1.36); balda(G, mOscura, 1.15, -.62, 1.68); for (let k = 0; k < 4; k++) taza(G, -1.08 + k * .15, 1.39, -D + .1, ['#c8553d', '#efe7d8', '#2f7f9f', '#d9a441'][k]);
    for (let k = 0; k < 4; k++) { const x = -.42 + k * .13, c = ['#c49a5b', '#e7d9b8', '#7a4a2a', '#b7c08a'][k]; pon(G, new T.CylinderGeometry(.047, .047, .15 + k % 2 * .05, 28), M(c, { roughness: .3 }), x, 1.465 + k % 2 * .025, -D + .1); pon(G, new T.CylinderGeometry(.049, .049, .022, 28), mClara, x, 1.552 + k % 2 * .05, -D + .1); }
    { const p = torno([[0, 0], [.03, 0], [.1, .008], [.112, .016], [.1, .014], [0, .01]]); for (let k = 0; k < 5; k++) pon(G, p, M('#f1ece1', { roughness: .3 }), -1.03, 1.712 + k * .013, -D + .1); planta(G, -.4, 1.71, -D + .11, .55, '#efe7d8', '#5e8a4c'); taza(G, -.76, 1.71, -D + .1, '#6f9a93'); }
    { const x = .44, y = .76, zz = -1.08; pon(G, torno([[0, 0], [.06, 0], [.07, .012], [.15, .08], [.145, .084], [.06, .02], [0, .018]], 48), M('#2f7f9f', { roughness: .3 }), x, y, zz); [[0, .08, 0, '#d9732e'], [.07, .075, .02, '#d9732e'], [-.065, .075, .02, '#a9b83e'], [.01, .078, .072, '#c43c2e'], [.02, .14, .02, '#d98a2e']].forEach(([a, b, c, k]) => pon(G, new T.SphereGeometry(.047, 24, 18), M(k, { roughness: .45 }), x + a, y + b, zz + c)); }
    taza(G, -.68, .76, -.78, '#efe7d8');
    { const m = blanco, x = .92; caja(G, m, .66, 1.42, .5, x, .02, -1.33, { R: .03 }).visible = false; caja(G, mOscura, .5, .035, .4, .82, .465, -.45, { R: .016 }); for (const a of [-1, 1]) for (const b of [-1, 1]) tubo([.82 + a * .18, .47, -.45 + b * .13], [.82 + a * .22, 0, -.45 + b * .17], .014, negro, G); } // taburete para el maletín
    ventana(G, .72, 1.42, .62, .56, blanco); planta(G, -1.12, 0, -.6, 1.1, '#c8553d', '#4d7d4b');
  }
  await respira();
  // ---- 4. despacho
  {
    const G = casas[3]; mesa(G, mOscura, 1.95, negro, -.02); alfombra(G, 1.8, .76, .2, -.42, '#c9b48e', '#7c3f2d'); flexo(G, 3, .78, MESA, -1.3, '#c99a4c', -1);
    for (const [y, x0, l] of [[1.36, .42, .5], [1.68, .5, .32]]) { balda(G, mOscura, .82, .84, y); libros(G, x0 + .06, y + .03, -D + .1, l, .23); } planta(G, 1.12, 1.71, -D + .12, .6, '#e9e4d8'); taza(G, 1.13, 1.39, -D + .1, '#d9a441');
    ventana(G, -.62, 1.42, .82, .62, mOscura, '#d9c8a8'); taza(G, .2 + .02, MESA, -.96, '#efe7d8'); caja(G, M('#1f3346'), .2, .02, .27, -.38, MESA, -.96, { R: .004, ry: .15 }); planta(G, -1.12, 0, -.75, 1.55, '#c99a4c', '#38684a', 40);
  }
  await respira();
  // ---- 5. estudio
  {
    const G = casas[4]; mesa(G, mClara, 2.1, negro, .02, .7); { const m = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff0d6', emissiveIntensity: 1.9 }); lamparas[4].mats.push([m, 1.9]); caja(G, negro, 1.5, .035, .06, 0, 1.79, -1.05, { R: .006 }); caja(G, m, 1.46, .012, .045, 0, 1.779, -1.05, { R: .004, sinSombra: 1 }); for (const x of [-.6, .6]) tubo([x, H, -1.05], [x, 1.82, -1.05], .003, negro, G); brillo(G, 4, 0, 1.74, -.98, 1.9, .5); }
    const planoT = (s) => tex(lienzo(560, 400, (g, w, h) => { g.fillStyle = s ? '#f5f3ec' : '#1f5c86'; g.fillRect(0, 0, w, h); g.strokeStyle = s ? '#33414b' : 'rgba(235,245,255,.92)'; g.lineWidth = 5; g.strokeRect(70, 60, 400, 250); g.beginPath(); g.moveTo(250, 60); g.lineTo(250, 190); g.moveTo(250, 235); g.lineTo(250, 310); g.moveTo(70, 200); g.lineTo(190, 200); g.moveTo(340, 190); g.lineTo(470, 190); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(250, 235, 45, -Math.PI / 2, 0); g.stroke(); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(350 + i * 13, 60); g.lineTo(350 + i * 13, 120); g.stroke(); } g.beginPath(); g.moveTo(70, 345); g.lineTo(470, 345); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(70 + i * 80, 337); g.lineTo(70 + i * 80, 353); g.stroke(); } g.strokeRect(410, 330 + 25, 120, 28); }));
    lamina(G, .7, .5, -.72, 1.52, planoT(0), negro); lamina(G, .52, .37, .06, 1.58 + .02, planoT(1), mClara); balda(G, negro, .66, .92, 1.62 - .12);
    { const m = M('#f4f2ec', { roughness: .9 }), y = 1.53; caja(G, mClara, .5, .02, .16, .9, y, -D + .11, { R: .004 }); [[.72, .1, .14], [.82, .08, .25], [.92, .12, .18], [1.04, .09, .3]].forEach(([x, w, h]) => { caja(G, m, w, h, .09, x, y + .02, -D + .1, { R: .003 }); for (let k = 1; k * .045 < h; k++) caja(G, m, w + .012, .006, .1, x, y + .02 + k * .045, -D + .1, { R: .002 }); }); } // maqueta
    { const x = -1.12, z = -.95; pon(G, new T.CylinderGeometry(.13, .11, .34, 36, 1, true), M('#b98a4d', { side: T.DoubleSide }), x, .17, z); const c = ['#f5f3ec', '#1f5c86', '#f5f3ec', '#e9e2d0', '#f5f3ec']; for (let k = 0; k < 5; k++) { const a = k * 1.256; tubo([x + Math.cos(a) * .04, .05, z + Math.sin(a) * .04], [x + Math.cos(a) * .1, .66 + k % 3 * .08, z + Math.sin(a) * .07], .026, M(c[k]), G); } }
    pon(G, torno([[0, 0], [.04, 0], [.042, .1], [.038, .1], [.036, .01], [0, .01]]), negro, .02 - .02, MESA, -1.38); for (let k = 0; k < 5; k++) tubo([k * .008 - .016, MESA + .02, -1.38], [k * .018 - .036, MESA + .2, -1.38 + (k % 2) * .02], .0045, M(['#d9a441', '#c8553d', '#2f7f9f', '#e9e2d0', '#40604c'][k]), G);
    taza(G, .96, MESA, -.98, '#1f3346'); planta(G, 1.12, 0, -.62, 1.5, '#4b5358', '#41724c', 40); alfombra(G, 1.7, .74, 0, -.42, '#59636a', '#b9c0c3');
  }
  await respira();

  // ---- luces: un foco que sigue a la habitación de delante y una lámpara en cada una
  S.add(new T.HemisphereLight('#a9cdea', '#5a4a3c', .8));
  const foco = new T.SpotLight('#ffe9cd', 150, 16, .3, .75, 1.8); foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 4; foco.shadow.camera.far = 11; foco.shadow.bias = -.0004; foco.shadow.normalBias = .012; foco.shadow.radius = 5; S.add(foco, foco.target);
  [[-.45, 1.3, -.85], [.85, 1.42, -.95], [-.1, 1.42, -.8], [.6, 1.25, -.9], [0, 1.65, -.85]].forEach(([x, y, z], i) => { const l = new T.PointLight('#ffb870', 1, 3, 1.7); l.position.set(i * PASO + x, y, z); S.add(l); lamparas[i].luz = l; });

  // ---- equipos: su foto recortada, su sombra y su apoyo
  const carga = new T.TextureLoader(), nombres = [...new Set(HAB.flatMap(h => h.v.map(v => v[0])))], fotos = {};
  await Promise.all(nombres.map(async n => { const t = await carga.loadAsync(new URL(`./v-${n}.webp`, import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; fotos[n] = t; }));
  const equipos = [];
  HAB.forEach((h, i) => h.v.forEach(([n, k, m, x, y, z, tumbado]) => {
    const t = fotos[n], alto = m * t.image.height / t.image.width, g = new T.PlaneGeometry(m, alto), mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, side: T.DoubleSide }), G = new T.Group(), p = new T.Mesh(g, mat);
    G.position.set(i * PASO + x, y, z); p.userData = { i, k }; p.renderOrder = 3 + z; if (tumbado) { p.rotation.set(-.62, 0, -.12); p.position.y = alto * .41; p.castShadow = true; } else { g.translate(0, alto / 2, 0); p.castShadow = true; p.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide }); }
    const s = new T.Mesh(new T.PlaneGeometry(m * (tumbado ? 1.5 : 1.12), tumbado ? .14 : Math.min(.3, m * .42)), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false })); s.rotation.x = -Math.PI / 2; s.position.y = .006; s.renderOrder = 1; G.add(s, p); S.add(G); equipos.push({ G, p, mat, i, x: i * PASO + x, tumbado });
  }));

  // ---- movimiento
  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, dist = 6;
  function coloca() {
    const X = pos * PASO; cam.position.x = X; foco.position.set(X - 1.5, 2.5, 6.2); foco.target.position.set(X, .82, -1); foco.target.updateMatrixWorld();
    lamparas.forEach((l, i) => { const b = 1 - suave(.25, .85, Math.abs(pos - i)), f = .16 + .84 * b; casas[i].visible = Math.abs(pos - i) < 2.2; l.luz.intensity = 2.3 * f; l.mats.forEach(([m, e]) => { m.emissiveIntensity = e * f; }); l.halos.forEach(([m, e]) => { m.opacity = e * (.1 + .9 * b); }); l.f = f; });
    equipos.forEach(e => { const d = Math.abs(pos - e.i); e.G.visible = d < 2.2; e.mat.color.setScalar(.3 + .7 * lamparas[e.i].f); if (!e.tumbado) e.p.rotation.y = Math.atan2(X - e.x, dist) * .7; });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    const alto = movil ? Math.max(2.72, 2.5 / cam.aspect) : 2.66; dist = alto / 2 / Math.tan(13 * Math.PI / 180); cam.position.set(pos * PASO, 1.2, dist - .8); cam.rotation.set(-Math.atan2(.2, dist), 0, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .175, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; } const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.2))); if (Math.abs(meta - pos) < .0004) pos = meta; coloca();
    if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || arrastra) despierta(); else antes = 0;
  }
  // Si el equipo va justo, la mitad de sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; let p = m0 - (e.clientX - x0) / lim(escena.clientWidth * .62, 250, 800); if (p < 0) p *= .3; if (p > N - 1) p = N - 1 + (p - N + 1) * .3; meta = p; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(equipos.filter(k => k.G.visible).map(k => k.p))[0]; if (t) { const u = t.object.userData; if (u.i === actual) { location.href = 'producto/' + PR[u.k][0] + '.html'; return; } meta = u.i; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, 0, N - 1); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = Math.max(0, actual); if (!sinVida()) pos -= .35; // al llegar, la cámara entra en la habitación
  medida(); casas.forEach(g => { g.visible = true; }); equipos.forEach(e => { e.G.visible = true; }); await prepara(r, S, cam); coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
