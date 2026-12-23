// Peluquería que se recorre arrastrando. Las prendas y los vinilos son las fotos reales de la tienda; solo el local está modelado.
const PRENDAS = [
  ['studio', 'camisa-unisex-antidecoloracion-studio', 'Camisa Studio', '39,90 €', 'Tallas de la S a la XXL'],
  ['moderno', 'uniforme-peluqueria-moderno', 'Uniforme peluquería moderno', '49,90 €', 'Tallas de la XS a la XXL'],
  ['cargo', 'pantalon-peluqueria-cargo', 'Pantalón cargo Kael', '49,90 €', 'Tallas de la S a la XXL'],
  ['zip', 'chaqueta-peluqueria-antidecoloracion', 'Chaqueta antidecoloración', '39,90 €', 'Tallas S/M y L/XL'],
  ['petovestido', 'peto-vestido-peluqueria-2', 'Peto vestido', '49,90 €', 'Tallas de la XS a la 3XL'],
  ['seilor', 'pantalon-peluqueria-traje', 'Pantalón traje Seilor', '42,90 €', 'Tallas de la 36 a la 50'],
  ['relax', 'pantalon-relax-antideco', 'Pantalón Relax', '35,99 €', 'Tallas de la S a la XL']
];
const VINILOS = [
  ['mariposa', 'vinilo-peluqueria-hair-salon-mariposa', .92],
  ['belleza', 'vinilo-peluqueria-belleza', .9],
  ['arthair', 'vinilo-peluqueria-art-hair-club', 1.02]
];
const raiz = document.querySelector('[data-sl]');
const escena = raiz.querySelector('[data-escena]');
const N = PRENDAS.length, D = 4.3;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = (a, n) => ((a % n) + n) % n;
let actual = 0, irA = () => {};

function pintaFicha(i) {
  i = mod(i, N); if (i === actual) return; actual = i;
  const v = PRENDAS[i];
  raiz.querySelector('[data-sl-nombre]').textContent = v[2];
  raiz.querySelector('[data-sl-precio]').textContent = v[3];
  raiz.querySelector('[data-sl-tallas]').textContent = v[4];
  raiz.querySelector('[data-sl-ver]').href = 'producto/' + v[1] + '.html';
}
raiz.querySelectorAll('[data-sl-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.slPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-sl-foto]').hidden = false;
  raiz.querySelector('.sl-txt p').textContent = 'Pasa de una prenda a otra con los botones y mira su precio y sus tallas.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // siempre sale igual
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#e4e3e7'); S.fog = new T.Fog('#e4e3e7', 12, 24);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // reflejos: un estudio con tres pantallas de luz, solo para cromados, espejos y cuero
  const E = new T.Scene(); E.background = new T.Color('#8f8d96');
  const panel = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  panel('#ffffff', 5, 6, 2, 0, 6, 2); panel('#ffffff', 3.2, 1.4, 6, -6, 1, 3); panel('#ffffff', 2.4, 2.4, 5, 6, 1, 4); panel('#ff6fb4', 1.3, 5, 1.6, 1, -.5, 7); panel('#3a3840', 1, 14, 6, 0, -6, 0); panel('#ffffff', 1.1, 3, 4, -2.4, 2, 7);
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(E, .015).texture; S.environment = env; S.environmentIntensity = .42;

  S.add(new T.HemisphereLight('#ffffff', '#cfc7cf', 1.25));
  const sol = new T.DirectionalLight('#fff4ec', 2.5); sol.position.set(3.1, 5.4, 5.2); sol.target.position.set(0, .6, -.6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 3.6, bottom: -3.2, near: 1, far: 14 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 6;
  S.add(sol, sol.target);

  // suelo de terrazo pulido, deja ver un poco el reflejo del local
  const LOSA = D / 2;
  const terrazo = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#d9d7dc'; g.fillRect(0, 0, w, h);
    const cs = ['#bdb9c1', '#f4f3f6', '#8f8b95', '#eab4cf', '#c9c5cd', '#ffffff', '#5c5962'];
    for (let i = 0; i < 1500; i++) {
      const x = azar() * w, y = azar() * h, s = 2 + azar() * azar() * 13, a = azar() * 6; g.fillStyle = cs[Math.floor(azar() * cs.length)]; g.globalAlpha = .75;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -20 || x + ox > w + 20 || y + oy < -20 || y + oy > h + 20) continue; g.beginPath(); for (let k = 0; k < 5; k++) { const q = a + k * 1.257, m = s * (.6 + ((k * 37 + i) % 10) / 18); g.lineTo(x + ox + Math.cos(q) * m, y + oy + Math.sin(q) * m); } g.fill(); }
    }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(90,86,96,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  }), 26 / LOSA, 9 / LOSA);
  const suelo = new T.Mesh(new T.PlaneGeometry(26, 9), new T.MeshStandardMaterial({ map: terrazo, roughness: .34, metalness: 0, transparent: true, opacity: .87 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, 2.4); suelo.receiveShadow = true; suelo.renderOrder = 1; S.add(suelo);
  const PARED = -2.1;
  const yeso = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#efeef1'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(120,114,128,.05)'; const s = 1 + azar() * 5; g.fillRect(azar() * w, azar() * h, s * 2, s); } }), 12, 2);
  const muro = new T.Mesh(new T.PlaneGeometry(26, 5), new T.MeshStandardMaterial({ map: yeso, roughness: .95 })); muro.position.set(0, 2.5, PARED); muro.receiveShadow = true; S.add(muro);

  // piezas del local
  const caja = (w, h, d, c, seg = 5) => { // caja de cantos redondeados
    const x = w / 2 - c, y = h / 2 - c, q = new T.Shape(); q.absarc(x, y, c, 0, Math.PI / 2); q.absarc(-x, y, c, Math.PI / 2, Math.PI); q.absarc(-x, -y, c, Math.PI, Math.PI * 1.5); q.absarc(x, -y, c, Math.PI * 1.5, Math.PI * 2);
    const b = Math.min(c * .8, d * .45), g = new T.ExtrudeGeometry(q, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b * .6, bevelOffset: -b * .6, bevelSegments: seg, curveSegments: 10 }); g.translate(0, 0, -(d - b * 2) / 2); return g;
  };
  const arco = (w, h) => { const q = new T.Shape(), R = w / 2; q.moveTo(-R, 0); q.lineTo(R, 0); q.lineTo(R, h - R); q.absarc(0, h - R, R, 0, Math.PI); q.lineTo(-R, 0); return q; };
  const cromo = new T.MeshStandardMaterial({ color: '#dedee4', roughness: .13, metalness: 1, envMapIntensity: 2.2 });
  const cuero = ['#ff3399', '#1b1a1e'].map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: 1.3 }));
  const madera = new T.MeshStandardMaterial({ roughness: .5, map: tex(lienzo(1024, 128, (g, w, h) => { g.fillStyle = '#b98d62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const y = azar() * h; g.strokeStyle = `rgba(${azar() > .5 ? '94,58,28' : '224,184,140'},${.08 + azar() * .16})`; g.lineWidth = .6 + azar() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + azar() * 14 - 7, w * .6, y + azar() * 14 - 7, w, y); g.stroke(); } })) });
  const blanco = new T.MeshStandardMaterial({ color: '#f7f6f8', roughness: .4 }), negro = new T.MeshStandardMaterial({ color: '#1c1b1f', roughness: .5 });
  const pintura = ['#ff3f9f', '#ffc4de'].map(c => new T.MeshStandardMaterial({ color: c, roughness: .9 }));
  const luz = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  // luna del espejo: el local de enfrente, desenfocado, que se desliza un poco al pasar
  const luna = lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#dfe3ea'); d.addColorStop(.62, '#c3c8d2'); d.addColorStop(.7, '#a9adb8'); d.addColorStop(1, '#bcbec8'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.filter = 'blur(16px)';
    for (const [x, c] of [[150, '#e58dba'], [662, '#d5b3c6']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 190, 78, Math.PI, 0); g.lineTo(x + 78, 350); g.lineTo(x - 78, 350); g.fill(); }
    g.fillStyle = '#8d8f9b'; g.fillRect(360, 250, 74, 120); g.fillRect(880, 240, 60, 130); g.fillStyle = '#ffffff'; for (const x of [330, 520, 850, 1010]) { g.beginPath(); g.arc(x, 90, 26, 0, 7); g.fill(); }
    g.filter = 'blur(5px)'; g.globalAlpha = .3; g.fillStyle = '#fff'; for (const x of [40, 540]) { g.beginPath(); g.moveTo(x + 190, 0); g.lineTo(x + 270, 0); g.lineTo(x + 90, h); g.lineTo(x + 10, h); g.fill(); }
  });
  const halo = tex(lienzo(256, 256, g => { const d = g.createRadialGradient(128, 128, 60, 128, 128, 128); d.addColorStop(0, 'rgba(255,250,244,.95)'); d.addColorStop(.42, 'rgba(255,250,244,.5)'); d.addColorStop(1, 'rgba(255,250,244,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }));
  const mHalo = new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(24,18,28,.62)'); d.addColorStop(.5, 'rgba(24,18,28,.26)'); d.addColorStop(1, 'rgba(24,18,28,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const mMancha = new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false });

  const torno = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 40);
  const G = {
    base: torno([[0, 0], [.3, 0], [.315, .012], [.3, .03], [.12, .05], [.06, .075], [.052, .1]]), tubo: new T.CylinderGeometry(.042, .05, .26, 28),
    asiento: caja(.56, .54, .15, .07), respaldo: caja(.52, .6, .12, .09), brazo: caja(.07, .4, .055, .027), cabezal: caja(.3, .15, .09, .045),
    barra: new T.CylinderGeometry(.014, .014, 1, 14), reposa: caja(.36, .16, .025, .012),
    redondo: new T.CircleGeometry(.56, 96), aro: new T.TorusGeometry(.575, .019, 16, 120), arcoEsp: (() => { const g = new T.ShapeGeometry(arco(.96, 1.5), 48), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / .96 + .5, u.getY(i) / 1.5); return g; })(),
    arcoAro: (() => { const p = arco(.98, 1.52).getPoints(48).map(v => new T.Vector3(v.x, v.y, 0)); return new T.TubeGeometry(new T.CatmullRomCurve3(p.slice(0, -1), true, 'catmullrom', .02), 260, .019, 12, true); })(),
    mesa: caja(1.42, .075, .36, .03), cajon: caja(1.3, .17, .32, .02), pintado: new T.ShapeGeometry(arco(1.72, 2.52), 64),
    bote: torno([[0, 0], [.036, 0], [.041, .006], [.041, .15], [.034, .166], [.014, .172], [.014, .188]]), tapon: new T.CylinderGeometry(.016, .016, .035, 20), tarro: torno([[0, 0], [.047, 0], [.052, .006], [.052, .058], [.047, .064], [0, .064]]),
    cuenco: torno([[0, 0], [.035, 0], [.05, .008], [.075, .045], [.083, .07], [.078, .07], [.068, .045], [.04, .014], [0, .012]]),
    plano: new T.PlaneGeometry(1, 1), rodapie: new T.BoxGeometry(D, .1, .03)
  };
  const pon = (g, geo, mat, x, y, z, o = {}) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])); m.castShadow = o.c !== 0; m.receiveShadow = o.rs !== 0; g.add(m); return m; };
  function sillon(mat) {
    const f = new T.Group(), g = new T.Group(); f.add(g);
    pon(f, G.base, cromo, 0, 0, 0); pon(f, G.tubo, cromo, 0, .2, 0);
    pon(g, G.asiento, mat, 0, .44, .02, { r: [-Math.PI / 2, 0, 0] });
    pon(g, G.respaldo, mat, 0, .84, -.27, { r: [-.14, 0, 0] }); pon(g, G.cabezal, mat, 0, 1.24, -.32, { r: [-.14, 0, 0] });
    for (const x of [-.04, .04]) pon(g, G.barra, cromo, x, 1.16, -.325, { s: [.6, .2, .6], r: [-.14, 0, 0] });
    for (const l of [-1, 1]) {
      pon(g, G.brazo, mat, l * .335, .68, .0, { r: [-Math.PI / 2, 0, 0] });
      pon(g, G.barra, cromo, l * .335, .53, .15, { s: [1, .26, 1] }); pon(g, G.barra, cromo, l * .335, .53, -.15, { s: [1, .26, 1] }); pon(g, G.barra, cromo, l * .335, .405, 0, { s: [1, .31, 1], r: [Math.PI / 2, 0, 0] });
      pon(g, G.barra, cromo, l * .15, .27, .36, { s: [.9, .34, .9], r: [-.55, 0, 0] });
    }
    pon(g, G.barra, cromo, 0, .405, 0, { s: [1, .67, 1], r: [0, 0, Math.PI / 2] }); pon(g, G.reposa, cromo, 0, .13, .47, { r: [-1.25, 0, 0] });
    return { f, g };
  }
  const colBote = ['#1c1b1f', '#ff3399', '#f4f3f6', '#c9b8d4', '#e9a7c6'].map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .5, envMapIntensity: 1.4 }));

  // un puesto: arco pintado, espejo con luz, tocador, sillón, lámpara y su prenda
  const carga = new T.TextureLoader(), pide1 = n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const [fotos, vin] = await Promise.all([Promise.all(PRENDAS.map(p => pide1('v-' + p[0]))), Promise.all(VINILOS.map(v => pide1('w-' + v[0])))]);
  const tocables = [], lunas = [];
  const puestos = fotos.map((t, i) => {
    const g = new T.Group(), local = new T.Group(), par = i % 2; g.add(local); S.add(g);
    pon(local, G.pintado, pintura[par], 0, 0, PARED + .006, { c: 0 });
    pon(local, G.rodapie, blanco, 0, .05, PARED + .015, { c: 0 });
    const ex = 1.66, tl = tex(luna, par ? .48 : .5, par ? .7 : 1); lunas.push(tl);
    const espejo = new T.MeshBasicMaterial({ map: tl, toneMapped: false });
    if (par) { pon(local, G.plano, mHalo, ex, 1.63, PARED + .008, { s: [1.75, 2.3, 1], c: 0, rs: 0 }); pon(local, G.arcoEsp, espejo, ex, .92, PARED + .05, { c: 0, rs: 0 }); pon(local, G.arcoAro, luz, ex, .91, PARED + .05, { c: 0, rs: 0 }); }
    else { pon(local, G.plano, mHalo, ex, 1.58, PARED + .008, { s: [1.95, 1.95, 1], c: 0, rs: 0 }); pon(local, G.redondo, espejo, ex, 1.58, PARED + .05, { c: 0, rs: 0 }); pon(local, G.aro, luz, ex, 1.58, PARED + .05, { c: 0, rs: 0 }); }
    pon(local, G.mesa, madera, ex, .8, PARED + .2); pon(local, G.cajon, blanco, ex, .68, PARED + .19);
    for (const l of [-.32, .32]) pon(local, G.barra, cromo, ex + l, .68, PARED + .365, { s: [.6, .2, .6], r: [0, 0, Math.PI / 2] });
    const alt = [0, .03, -.02, .045];
    for (let k = 0; k < 4; k++) { const e = 1 + alt[(k + i) % 4] * 5, x = ex - .56 + k * .105, z = PARED + .17 + (k % 2) * .08; pon(local, G.bote, colBote[(k + i) % 5], x, .838, z, { s: [1, e, 1] }); pon(local, G.tapon, k % 2 ? cromo : negro, x, .838 + .2 * e, z); }
    pon(local, G.tarro, colBote[(i + 3) % 5], ex + .16, .838, PARED + .22); pon(local, G.tarro, colBote[(i + 1) % 5], ex + .29, .838, PARED + .16, { s: .85 });
    pon(local, G.cuenco, colBote[par ? 0 : 1], ex + .5, .838, PARED + .23);
    pon(local, G.barra, negro, ex + .53, .92, PARED + .23, { s: [.55, .2, .55], r: [0, 0, -.7] });
    const sill = sillon(cuero[par ? 1 : 0]); sill.f.position.set(ex - .12, 0, -.72); local.add(sill.f);
    // vinilo real de la tienda en la pared
    const v = VINILOS[i % 3], tv = vin[i % 3], hv = v[2], wv = hv * tv.image.width / tv.image.height;
    const mv = pon(local, G.plano, new T.MeshBasicMaterial({ map: tv, transparent: true, depthWrite: false, toneMapped: false }), -1.42, 1.66, PARED + .012, { s: [wv, hv, 1], c: 0, rs: 0 }); mv.userData.url = v[1]; tocables.push(mv);
    // prenda: la foto recortada
    const alto = 1.78, ancho = alto * t.image.width / t.image.height, pg = new T.PlaneGeometry(ancho, alto); pg.translate(0, alto / 2, 0);
    const mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false });
    const pr = new T.Mesh(pg, mat); pr.position.set(0, -.012, .35); pr.castShadow = true; pr.renderOrder = 3; pr.userData.i = i; tocables.push(pr);
    pr.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); g.add(pr);
    const so = pon(g, G.plano, mMancha, 0, .006, .36, { s: [ancho * 1.35, .5, 1], r: [-Math.PI / 2, 0, 0], c: 0, rs: 0 }); so.renderOrder = 2;
    const so2 = pon(g, G.plano, mMancha, ex - .12, .006, -.72, { s: [1.15, 1, 1], r: [-Math.PI / 2, 0, 0], c: 0, rs: 0 }); so2.renderOrder = 2;
    // reflejo en el suelo
    const ref = local.clone(true); ref.scale.y = -1; ref.traverse(o => { o.castShadow = o.receiveShadow = false; }); g.add(ref);
    const pr2 = new T.Mesh(pg, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, side: T.DoubleSide })); pr2.scale.y = -1; pr2.position.set(0, 0, .35); g.add(pr2);
    return { g, pr, giros: [sill.g, ref.children[local.children.indexOf(sill.f)].children[0]], base: -.62 + (i % 3) * .16 };
  });

  // pos = puesto que queda delante; el local da la vuelta y no se acaba nunca
  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, giro = 0, vGiro = 0, ppu = 200, posS = 99, giroS = 9;
  function coloca() {
    puestos.forEach(({ g, pr, giros, base }, i) => {
      const o = mod(i - pos + N / 2, N) - N / 2, x = o * D; g.position.x = x; lunas[i].offset.x = i * .5 + x * .045; g.visible = Math.abs(x) < 9;
      pr.rotation.y = Math.atan2(-x, cam.position.z) * .7; for (const s of giros) s.rotation.y = base + giro;
    });
    terrazo.offset.x = mod(pos * D / LOSA, 1); yeso.offset.x = mod(pos * D / 26 * 12, 1);
    pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860;
    cam.fov = movil ? 27 : 27; cam.position.set(0, 1.42, movil ? 6.1 : 5.9); cam.lookAt(0, movil ? .98 : 1.03, 0);
    if (movil) cam.setViewOffset(w, h, w * .07, 0, w, h); else cam.setViewOffset(w, h, -w * .1, 0, w, h);
    cam.updateProjectionMatrix(); ppu = h / (2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - .35)); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = pos; antes = ms; mideRitmo(real);
    if (q) pos = meta; else pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6)));
    if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : Math.max(-3, Math.min(3, (pos - previo) / dt)); vel += (v - vel) * (1 - Math.exp(-dt * 9)); if (Math.abs(vel) < .002) vel = 0;
    // el sillón gira con el paso y vuelve a su sitio
    if (q) giro = vGiro = 0; else { vGiro += (-giro * 11 - vGiro * 2.3 + vel * 9) * dt; giro += vGiro * dt; if (Math.abs(giro) < .0008 && Math.abs(vGiro) < .002 && !vel) giro = vGiro = 0; }
    coloca();
    if (pos !== posS || giro !== giroS) { r.shadowMap.needsUpdate = true; posS = pos; giroS = giro; }
    r.render(S, cam);
    if (pos !== meta || vel || giro || vGiro) despierta(); else antes = 0;
  }
  // si el equipo va justo baja sombras y algo de resolución, nunca hasta verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } if (s > .5) return; sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } posS = 99; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) * 1.5 / (ppu * D); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = Math.round(m0);
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); rayo.setFromCamera(pun, cam);
      const o = rayo.intersectObjects(tocables)[0]?.object.userData;
      if (o && o.url) { location.href = 'producto/' + o.url + '.html'; return; }
      if (o) { let d = mod(o.i - meta, N); if (d > N / 2) d -= N; if (!d) { location.href = 'producto/' + PRENDAS[o.i][1] + '.html'; return; } irA(d); }
    } else if (e.type === 'pointerup') {
      // un gesto corto ya pasa al puesto siguiente
      const fuerza = performance.now() - ut < 90 && !quieto() ? -vx * .35 : 0; let f = Math.round(meta + Math.max(-1, Math.min(1, fuerza)));
      const o0 = Math.round(m0); if (f === o0 && Math.abs(dx) > 40) f = o0 - Math.sign(dx); meta = f;
    } else meta = Math.round(meta);
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) pos = -1.4; // al llegar se entra andando hasta el primer puesto
  medida(); r.compile(S, cam); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
