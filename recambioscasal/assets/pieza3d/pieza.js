// Tractor que se gira para señalar la luna rota. Formas y medidas: los planos de lunas que publica la tienda.
// Los recambios del pedestal son sus fotos reales; solo el tractor y el suelo están modelados.
const WA = 'https://wa.me/34680489637?text=';
const PX = Math.PI;
// contorno en píxeles del plano (x derecha, y abajo), ancho y alto en metros, taladros y cotas por lado
const LUNAS = [
  { n: 'Luna de cristal delantera', m: '1110 mm arriba, 1220 mm abajo y 590 mm de alto', w: 1.22, h: .59, c: [[742, 423], [880, 423], [887, 493], [735, 493]], t: [[749, 430], [802, 433], [817, 433], [871, 430], [741, 468], [878, 468]], d: ['1110', '590', '1220', '590'],
    r: ['faro-delantero', 'Faro Delantero', '33,35 €', 'faro'] },
  { n: 'Luna de cristal de puerta', m: '825 mm arriba, 445 mm abajo y 1440 mm de alto', w: .825, h: 1.44, c: [[428, 194], [494, 194], [507, 275], [504, 316], [469, 316], [459, 283], [423, 257]], t: [[434, 206], [427, 256], [500, 268], [502, 277]], d: ['825', '1440', '', '445', '', '', ''],
    r: ['cerradura-puerta', 'Cerradura Puerta', '71,40 €', 'cerradura'] },
  { n: 'Luna de cristal lateral', m: '445 mm arriba, 600 mm abajo y 585 mm de alto', w: .6, h: .585, c: [[767, 201], [852, 201], [857, 305], [747, 305]], t: [], d: ['445', '584', '600', '585'],
    r: ['piloto-de-posicion-e-intermitencia-2', 'Piloto De Posición e Intermitencia', '21,88 €', 'posicion'] },
  { n: 'Luna de cristal trasera', m: '1305 arriba, 940 abajo, lados de 720 y 340 mm', w: 1.36, h: .8, c: [[66, 204], [215, 204], [229, 285], [196, 309], [84, 309], [51, 285]], t: [[89, 212], [95, 212], [142, 214], [158, 212], [189, 212], [195, 212], [78, 269], [206, 269], [142, 303]], d: ['1305', '', '', '940', '340', '720'],
    r: ['amortiguador-cristal-trasero', 'Amortiguador Cristal Trasero', '24 €', 'amortiguador'] },
  { n: 'Luna de cristal trasera inferior', m: '700 mm arriba, 600 mm abajo y 295 mm de alto', w: .7, h: .295, c: [[51, 418], [211, 418], [211, 463], [189, 487], [51, 487]], t: [], d: ['700', '200', '130', '600', '295'],
    r: ['piloto-trasero-s6020-6030', 'Piloto Trasero S6020/6030', '83,07 €', 'trasero'] },
  { n: 'Luna de cristal trasera', m: '1380 mm arriba, 660 mm abajo y 925 mm de lado', w: 1.38, h: .92, c: [[424, 424], [537, 424], [544, 478], [522, 488], [438, 488], [416, 478]], t: [[457, 429], [502, 429], [423, 450], [536, 450], [476, 484], [485, 484]], d: ['1380', '', '', '660', '', '925'],
    r: ['piloto-cobo-trasero-2', 'Piloto Cobo Trasero', '30,56 €', 'cobo'] }
];
// paradas del giro: luna, ángulo del tractor, espejo (lado derecho de la cabina)
const PARADAS = [[0, -.42, 0], [1, 1.24, 0], [2, 1.86, 0], [3, 2.8, 0], [4, 3.2, 0], [5, 3.56, 0], [2, 4.42, 1], [1, 5.04, 1]];
const VUELTA = Math.PI * 2;

const raiz = document.querySelector('[data-lt]');
const escena = raiz.querySelector('[data-escena]');
const q1 = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = -1, irParada = null, paso = null;

function pintaFicha(i) {
  if (i === actual) return; actual = i;
  const l = LUNAS[i];
  q1('[data-lt-nombre]').textContent = l.n; q1('[data-lt-medidas]').textContent = l.m;
  q1('[data-lt-pedir]').href = WA + encodeURIComponent('Hola, necesito una ' + l.n.toLowerCase() + ' (' + l.m + '). Mi tractor es marca y modelo: ');
  q1('[data-lt-pieza]').href = 'producto/' + l.r[0] + '.html'; q1('[data-lt-img]').src = 'assets/pieza3d/r-' + l.r[3] + '.webp';
  q1('[data-lt-pn]').textContent = l.r[1]; q1('[data-lt-pp]').textContent = l.r[2] + ', ver el recambio';
  raiz.querySelectorAll('[data-lt-ir]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ltIr === i));
}
pintaFicha(0);
raiz.querySelectorAll('[data-lt-ir]').forEach(b => b.addEventListener('click', () => irParada ? irParada(+b.dataset.ltIr) : pintaFicha(+b.dataset.ltIr)));
escena.addEventListener('keydown', e => {
  if (!paso || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  paso(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault();
});
function sinWebgl() {
  escena.style.display = 'none'; q1('[data-lt-foto]').hidden = false; irParada = paso = null;
  q1('.lt-txt p').textContent = 'Elige el cristal que te falta. Aquí tienes las medidas de su plano y lo pides por WhatsApp con tu marca y modelo.';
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

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), FONDO = '#14507f'; S.background = new T.Color(FONDO); S.fog = new T.Fog(FONDO, 11, 20);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };

  // reflejos: una nave con lucernarios
  const nave = new T.Scene();
  nave.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, color: '#3d5a72' })));
  const luzNave = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); nave.add(m); };
  luzNave(10, 2.2, 0, 12, 3, 9); luzNave(10, 2.2, 0, 11, -6, 6); luzNave(3, 9, -13, 4, 6, 4); luzNave(3, 9, 13, 5, 3, 3); luzNave(26, 26, 0, -9, 0, .12);
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(nave, .035).texture; S.environmentIntensity = .75;

  S.add(new T.HemisphereLight('#e8f4ff', '#1c4a70', .5));
  const sol = new T.DirectionalLight('#fff6e6', 2.5); sol.position.set(4.2, 8.5, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 2, far: 20 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol);

  const G = new T.Group(); S.add(G);

  // suelo: papel de plano azul con su cuadrícula
  const suelo = new T.Mesh(new T.CircleGeometry(18, 72), new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .3, map: tex(lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#1b679f'; g.fillRect(0, 0, w, w);
    for (let i = 0; i <= 40; i++) { const p = i * w / 40, f = i % 10 === 0; g.strokeStyle = f ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.12)'; g.lineWidth = f ? 2.6 : 1.3; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, w); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  })) }));
  suelo.material.map.wrapS = suelo.material.map.wrapT = T.RepeatWrapping; suelo.material.map.repeat.set(9, 9);
  suelo.rotation.x = -PX / 2; suelo.receiveShadow = true; G.add(suelo);
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(2,16,30,.8)'); d.addColorStop(.5, 'rgba(2,16,30,.42)'); d.addColorStop(1, 'rgba(2,16,30,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const sombra = (w, l, x, z, padre = G) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.rotation.x = -PX / 2; m.position.set(x, .006, z); padre.add(m); return m; };
  sombra(3.4, 5.6, 0, .4);

  // materiales
  const M = (color, roughness, metalness = 0, x = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...x });
  const azul = new T.MeshPhysicalMaterial({ color: '#1d71b8', roughness: .38, clearcoat: 1, clearcoatRoughness: .12 });
  const blanco = new T.MeshPhysicalMaterial({ color: '#eef2f5', roughness: .42, clearcoat: .7, clearcoatRoughness: .2 });
  const marco = M('#2c363f', .42, .15), goma = M('#16181a', .86), plast = M('#2a3037', .7), hierro = M('#3a4249', .5, .6), acero = M('#c4ccd2', .28, .9), tela = M('#39424b', .95);
  const pon = (geo, mat, x = 0, y = 0, z = 0, padre = G) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };

  // contorno redondeado a partir de puntos
  const contorno = (pts, rad, Clase = T.Shape) => {
    const s = new Clase(), n = pts.length, v = pts.map(p => new T.Vector2(p[0], p[1]));
    for (let i = 0; i < n; i++) {
      const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], ra = Math.min(rad, a.distanceTo(b) / 2.2, b.distanceTo(c) / 2.2);
      const p = b.clone().add(a.clone().sub(b).setLength(ra)), q = b.clone().add(c.clone().sub(b).setLength(ra));
      i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); s.quadraticCurveTo(b.x, b.y, q.x, q.y);
    }
    s.closePath(); return s;
  };
  const extr = (s, fondo, bis = .015, cs = 10) => { const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, fondo - bis * 2), bevelEnabled: bis > 0, bevelSize: bis, bevelThickness: bis, bevelSegments: 4, curveSegments: cs }); g.translate(0, 0, -(fondo - bis * 2) / 2); return g; };
  const caja = (w, h, d, rad = .04, bis = .02) => { const x = w / 2 - bis, y = h / 2 - bis; return extr(contorno([[-x, -y], [x, -y], [x, y], [-x, y]], rad), d, bis, 6); };
  // perfil lateral (z hacia delante, y hacia arriba) extruido a lo ancho
  const lado = (pts, ancho, rad, bis = .03) => { const g = extr(contorno(pts, rad), ancho, bis); g.rotateY(-PX / 2); return g; };

  // ---------- ruedas ----------
  function rueda(R, W, x, z) {
    const g = new T.Group(); g.position.set(x, R, z); G.add(g);
    const Ri = R * .56, w = W / 2, pf = [[Ri, -w * .78], [Ri + .03, -w * .92], [R * .74, -w * 1.02], [R * .88, -w * 1], [R * .945, -w * .84], [R * .955, -w * .4], [R * .96, 0], [R * .955, w * .4], [R * .945, w * .84], [R * .88, w], [R * .74, w * 1.02], [Ri + .03, w * .92], [Ri, w * .78]];
    const curva = new T.SplineCurve(pf.map(p => new T.Vector2(p[0], p[1]))).getPoints(60);
    const cub = new T.LatheGeometry(curva, 72); cub.rotateZ(PX / 2); pon(cub, goma, 0, 0, 0, g);
    const n = R > .8 ? 21 : 18, taco = new T.InstancedMesh(caja(w * 1.2, R * .085, R * .085, .014, .012), goma, n * 2), O = new T.Object3D(), P = new T.Object3D(); P.add(O);
    for (let i = 0; i < n * 2; i++) { const s = i % 2 ? 1 : -1; P.rotation.x = i / (n * 2) * PX * 2; O.position.set(s * w * .47, R * .963, 0); O.rotation.y = s * .62; P.updateMatrixWorld(true); taco.setMatrixAt(i, O.matrixWorld); }
    taco.castShadow = taco.receiveShadow = true; g.add(taco);
    // llanta de chapa blanca, hundida
    const s = Math.sign(x), ll = new T.LatheGeometry([[.001, .1], [R * .15, .1], [R * .17, .04], [R * .3, .02], [R * .4, .1], [R * .47, .2], [R * .53, .24], [R * .575, .22], [R * .59, .25], [R * .565, .27]].map(p => new T.Vector2(p[0], p[1] * W / .5)), 64); ll.rotateZ(-s * PX / 2);
    const m = pon(ll, blanco, s * W * .02, 0, 0, g); m.material = blanco2;
    const buje = pon(new T.CylinderGeometry(R * .13, R * .15, .09, 32), azul, s * (W * .02 + .13 * W / .5), 0, 0, g); buje.rotation.z = PX / 2;
    const tor = new T.InstancedMesh(new T.CylinderGeometry(.017, .017, .03, 6), acero, 8);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PX * 2; O.rotation.set(0, 0, PX / 2); O.position.set(s * (W * .02 + .06 * W / .5), Math.cos(a) * R * .235, Math.sin(a) * R * .235); O.updateMatrix(); tor.setMatrixAt(i, O.matrix); } g.add(tor);
  }
  const blanco2 = blanco.clone(); blanco2.side = T.DoubleSide;
  for (const s of [-1, 1]) { rueda(.9, .5, s * .98, -.72); rueda(.62, .38, s * .84, 1.78); }

  // ---------- chasis, ejes y enganche ----------
  pon(caja(.5, .5, 2.9, .06), hierro, 0, .86, .75);
  for (const [z, y, l] of [[-.72, .9, 1.6], [1.78, .62, 1.35]]) pon(new T.CylinderGeometry(.11, .11, l, 24), hierro, 0, y, z).rotation.z = PX / 2;
  for (const s of [-1, 1]) { const b = pon(caja(.07, .09, .85, .02, .01), marco, s * .34, .56, -1.35); b.rotation.x = -.1; const t = pon(new T.CylinderGeometry(.03, .03, .62, 16), acero, s * .34, .86, -1.42); t.rotation.x = .28; }
  pon(caja(.7, .34, .26, .05), hierro, 0, .95, -1.1);

  // ---------- capó ----------
  pon(lado([[.72, .98], [2.36, .98], [2.44, 1.2], [2.38, 1.5], [2.14, 1.66], [.72, 1.8]], .8, .13, .06), azul);
  pon(lado([[2.3, 1.02], [2.525, 1.12], [2.525, 1.24], [2.47, 1.42], [2.3, 1.42]], .5, .04, .015), marco);
  for (let i = 0; i < 6; i++) pon(caja(.46, .016, .03, .006, .004), acero, 0, 1.12 + i * .052, i < 3 ? 2.53 : 2.53 - (i - 2) * .017);
  const faro = M('#ffffff', .15, 0, { emissive: '#dff1ff', emissiveIntensity: .7 });
  for (const s of [-1, 1]) {
    { const a = pon(caja(.25, .15, .07, .04, .015), marco, s * .22, 1.53, 2.405); a.rotation.x = -.42; const b = pon(caja(.2, .1, .04, .03, .012), faro, s * .22, 1.535, 2.435); b.rotation.x = -.42; }
    for (let i = 0; i < 7; i++) pon(caja(.02, .3 - i * .012, .045, .01, .006), marco, s * .405, 1.38, 1.3 + i * .1).rotation.x = .3;
    pon(caja(.02, .07, 1.35, .02, .006), blanco, s * .402, 1.09, 1.5);
  }
  pon(caja(.72, .4, .34, .06, .03), marco, 0, .82, 2.5);
  const tubo = pon(new T.CylinderGeometry(.045, .045, 1.05, 24), acero, .5, 2.15, .92); pon(new T.CylinderGeometry(.075, .075, .55, 24), marco, .5, 1.85, .92);
  const boca = pon(new T.CylinderGeometry(.045, .045, .16, 24), acero, .5, 2.71, .885); boca.rotation.x = -.55;

  // ---------- guardabarros ----------
  const arco = (R, e, a0, a1, w) => { const s = new T.Shape(); s.absarc(0, 0, R + e, a0, a1, false); s.absarc(0, 0, R, a1, a0, true); s.closePath(); const g = extr(s, w, .012, 40); g.rotateY(-PX / 2); return g; };
  for (const s of [-1, 1]) {
    pon(arco(.98, .035, .12, PX * .86, .6), azul, s * .96, .9, -.72);
    pon(arco(.69, .025, .45, PX * .9, .4), plast, s * .84, .62, 1.78);
    pon(caja(.04, .7, 1.3, .05, .012), azul, s * .68, 1.42, -.72);
    // pilotos y peldaños
    pon(caja(.2, .1, .05, .02, .01), M('#b3141d', .25, 0, { emissive: '#7a0a10', emissiveIntensity: .5 }), s * 1.02, 1.64, -1.44);
    for (let i = 0; i < 3; i++) pon(caja(.3, .035, .3, .02, .01), plast, s * (.84 + (2 - i) * .02), .48 + i * .25, .5);
    pon(caja(.03, .72, .04, .01, .008), plast, s * .74, .8, .36); pon(caja(.03, .72, .04, .01, .008), plast, s * .74, .8, .64);
  }

  // ---------- cabina: paneles con el hueco de cada luna ----------
  const local = (l, esp) => { const xs = l.c.map(p => p[0]), ys = l.c.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const f = ([x, y]) => [((x - x0) / (x1 - x0) - .5) * l.w * (esp ? -1 : 1), (.5 - (y - y0) / (y1 - y0)) * l.h]; return { p: l.c.map(f), t: l.t.map(f) }; };
  const AX = .72, sitio = { // centro de cada luna en la cabina y orientación
    0: [0, 2.2, .8, 0], 1: [-AX, 1.86, .3, -PX / 2], 2: [-AX, 2.27, -.46, -PX / 2], 3: [0, 2.16, -.8, PX], 4: [0, 1.52, -.8, PX], 5: [0, 2.14, -.8, PX] };
  function panel(fuera, huecos, x, y, z, ry) {
    const s = contorno(fuera, .06);
    for (const [l, esp, dx, dy] of huecos) s.holes.push(contorno(local(l, esp).p.map(([a, b]) => [a * .985 + dx, b * .985 + dy]), .05, T.Path));
    const m = pon(extr(s, .07, .012), marco, x, y, z); m.rotation.y = ry; return m;
  }
  panel([[-.72, 1.1], [.72, 1.1], [.7, 2.62], [-.7, 2.62]], [[LUNAS[0], 0, 0, 2.2]], 0, 0, .8, 0);
  panel([[-.72, 1.1], [.72, 1.1], [.74, 1.8], [.71, 2.62], [-.71, 2.62], [-.74, 1.8]], [[LUNAS[3], 0, 0, 2.16], [LUNAS[4], 0, 0, 1.52]], 0, 0, -.8, PX);
  for (const s of [-1, 1]) panel([[-.8, 1.1], [.8, 1.1], [.8, 2.62], [-.8, 2.62]].map(([a, b]) => [a, b]), [[LUNAS[1], s > 0, -s * .3, 1.86], [LUNAS[2], s > 0, s * .46, 2.27]], s * AX, 0, 0, s * PX / 2);
  pon(caja(1.44, .08, 1.62, .04), plast, 0, 1.1, 0);
  const techo = extr(contorno([[-.83, -.93], [.83, -.93], [.8, .98], [-.8, .98]], .2), .17, .06); techo.rotateX(-PX / 2); pon(techo, blanco, 0, 2.7, .02);
  const plafon = extr(contorno([[-.55, -.6], [.55, -.6], [.5, .6], [-.5, .6]], .16), .06, .025); plafon.rotateX(-PX / 2); pon(plafon, blanco, 0, 2.8, 0);
  for (const s of [-1, 1]) for (const z of [1, -.96]) { pon(caja(.2, .1, .06, .03, .012), marco, s * .52, 2.68, z); pon(caja(.16, .07, .03, .02, .008), faro, s * .52, 2.68, z + Math.sign(z) * .028); }
  pon(new T.CylinderGeometry(.06, .07, .12, 24), M('#ff9d1c', .2, 0, { emissive: '#c25a00', emissiveIntensity: .6 }), -.55, 2.87, -.6);
  // puesto de conducción
  pon(caja(.52, .13, .5, .06, .04), tela, 0, 1.6, -.28); const resp = pon(caja(.5, .66, .13, .1, .04), tela, 0, 1.96, -.53); resp.rotation.x = -.12; pon(caja(.34, .36, .34, .04), plast, 0, 1.33, -.28);
  const col = pon(new T.CylinderGeometry(.035, .05, .62, 16), plast, 0, 1.5, .42); col.rotation.x = -.42; const vol = pon(new T.TorusGeometry(.19, .017, 12, 48), goma, 0, 1.79, .29); vol.rotation.x = PX / 2 - .42;
  for (const a of [0, 2.1, 4.2]) { const b = pon(caja(.03, .19, .012, .008, .004), plast, 0, 0, 0, vol); b.rotation.z = a; b.position.set(-Math.sin(a) * .095, Math.cos(a) * .095, 0); }
  pon(caja(.62, .3, .16, .06, .03), plast, 0, 1.66, .64);
  // espejos en su brazo
  for (const s of [-1, 1]) { const b = pon(new T.CylinderGeometry(.014, .014, .34, 12), marco, s * .9, 2.42, .86); b.rotation.z = PX / 2; pon(caja(.17, .3, .06, .05, .02), marco, s * 1.1, 2.3, .87); pon(caja(.14, .26, .01, .04, .004), acero, s * 1.1, 2.3, .835); }

  // ---------- lunas ----------
  const PPM = 620, MG = .3;
  function plano(l, esp) { // contorno, taladros y cotas de su plano
    const W = l.w + MG * 2, H = l.h + MG * 2, { p, t } = local(l, esp);
    return tex(lienzo(Math.round(W * PPM), Math.round(H * PPM), g => {
      g.translate(W * PPM / 2, H * PPM / 2); g.scale(PPM, -PPM); g.lineJoin = g.lineCap = 'round';
      const n = p.length; g.strokeStyle = '#fff'; g.lineWidth = .009;
      for (const [x, y] of t) { g.beginPath(); g.arc(x, y, .02, 0, 7); g.stroke(); }
      g.lineWidth = .011; g.beginPath(); p.forEach((q, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], k = (u, v) => { const L = Math.hypot(v[0] - u[0], v[1] - u[1]), e = Math.min(.045, L / 2.2) / L; return [u[0] + (v[0] - u[0]) * e, u[1] + (v[1] - u[1]) * e]; }, e = k(q, a), h = k(q, c); i ? g.lineTo(...e) : g.moveTo(...e); g.quadraticCurveTo(q[0], q[1], ...h); }); g.closePath(); g.stroke();
      for (let i = 0; i < n; i++) {
        if (!l.d[i]) continue;
        let a = p[i], b = p[(i + 1) % n]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
        const o = .085; g.lineWidth = .006; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath();
        for (const q of [a, b]) { g.moveTo(q[0] + nx * .025, q[1] + ny * .025); g.lineTo(q[0] + nx * (o + .025), q[1] + ny * (o + .025)); }
        g.moveTo(a[0] + nx * o, a[1] + ny * o); g.lineTo(b[0] + nx * o, b[1] + ny * o); g.stroke();
        g.save(); g.translate(mx + nx * .18, my + ny * .18); g.scale(1, -1); if (Math.abs(nx) > .7) g.rotate(-PX / 2);
        g.font = "600 .135px Barlow, 'Arial Narrow', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
        const an = g.measureText(l.d[i]).width / 2 + .035; g.fillStyle = '#0a2f51'; g.beginPath(); g.roundRect(-an, -.078, an * 2, .156, .03); g.fill(); g.fillStyle = '#fff'; g.fillText(l.d[i], 0, .008); g.restore();
      }
    }));
  }
  if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('600 40px Barlow').catch(() => 0), new Promise(s => setTimeout(s, 1500))]);
  const lunas = PARADAS.map(([i, ang, esp], k) => {
    const l = LUNAS[i], { p, t } = local(l, esp), s = contorno(p, .045); for (const [x, y] of t) { const h = new T.Path(); h.absarc(x, y, .013, 0, PX * 2); s.holes.push(h); }
    const g = new T.Group(), [x, y, z, ry] = sitio[i]; g.rotation.order = 'YXZ'; g.position.set(esp ? -x : x, y, z); g.rotation.y = esp ? -ry : ry; G.add(g);
    const cara = new T.MeshPhysicalMaterial({ color: '#59b9ee', roughness: .04, metalness: 0, transparent: true, opacity: .26, envMapIntensity: 1.1, side: T.DoubleSide, depthWrite: false });
    const canto = new T.MeshStandardMaterial({ color: '#c9f1ff', roughness: .2, emissive: '#6fc4ee', emissiveIntensity: .25, transparent: true, opacity: .95 });
    const v = new T.Mesh(extr(s, .014, .003, 12), [cara, canto]); v.renderOrder = 3; v.userData.k = k; g.add(v);
    const d = new T.Mesh(new T.PlaneGeometry(l.w + MG * 2, l.h + MG * 2), new T.MeshBasicMaterial({ map: plano(l, esp), transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); d.position.z = .014; d.renderOrder = 5; g.add(d);
    const base = g.position.clone(), nor = new T.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y));
    return { g, v, d, cara, canto, base, nor, a: 0, i, ang };
  });

  // ---------- pedestal con el recambio real que va con esa luna ----------
  const ped = new T.Group(); S.add(ped);
  pon(new T.CylinderGeometry(.4, .42, .1, 72), blanco, 0, .05, 0, ped); pon(new T.CylinderGeometry(.425, .425, .03, 72), azul, 0, .015, 0, ped); sombra(1.35, 1.35, 0, 0, ped);
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(LUNAS.map(l => carga.loadAsync(new URL('./r-' + l.r[3] + '.webp', import.meta.url).href)));
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const e = t.image.width / t.image.height, alto = Math.min(.92, .78 / e), g = new T.PlaneGeometry(alto * e, alto); g.translate(0, alto / 2, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: T.DoubleSide }));
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    m.castShadow = true; m.position.set(0, .115, 0); m.renderOrder = 6; m.userData.pieza = i; ped.add(m); return { m, e: 0 };
  });

  // ---------- giro ----------
  let ang = PARADAS[0][1], meta = ang, arrastra = false, visible = false, pide = 0, antes = 0, par = 0, movil = false, sucia = true;
  const mod = a => ((a % VUELTA) + VUELTA) % VUELTA, dif = (a, b) => { const d = mod(a - b); return d > PX ? d - VUELTA : d; };
  const cercana = a => { let m = 0; PARADAS.forEach((p, k) => { if (Math.abs(dif(p[1], a)) < Math.abs(dif(PARADAS[m][1], a))) m = k; }); return m; };
  const elige = k => { par = k; pintaFicha(PARADAS[k][0]); };
  const ve = k => { elige(k); meta = ang + dif(PARADAS[k][1], ang); despierta(); };
  irParada = i => { let m = -1; PARADAS.forEach((p, k) => { if (p[0] === i && (m < 0 || Math.abs(dif(p[1], ang)) < Math.abs(dif(PARADAS[m][1], ang)))) m = k; }); ve(m); };
  paso = d => ve((par + d + PARADAS.length) % PARADAS.length);
  function coloca(f) { // f: 1 = de golpe; devuelve si algo sigue en marcha
    let vivo = false; G.rotation.y = ang;
    lunas.forEach((l, k) => {
      const obj = k === par ? 1 : 0; l.a += (obj - l.a) * f; if (Math.abs(obj - l.a) < .003) l.a = obj; else vivo = true;
      const a = l.a; l.g.position.copy(l.base).addScaledVector(l.nor, a * (l.i === 0 ? .42 : l.i === 1 ? .66 : .5)); l.g.position.y += a * (l.i === 4 ? .02 : .05);
      l.d.material.opacity = Math.max(0, a * 1.6 - .6); l.d.visible = a > .3;
      l.cara.opacity = .2 + a * .24; l.canto.emissiveIntensity = .2 + a * 1.1;
      l.g.visible = l.i !== 5 || a > .02; if (l.i === 5) l.cara.opacity *= Math.min(1, a * 1.5);
    });
    const p5 = lunas.find(l => l.i === 5).a, l3 = lunas.find(l => l.i === 3); l3.g.visible = p5 < .5;
    piezas.forEach((p, i) => { const obj = i === PARADAS[par][0] ? 1 : 0; p.e += (obj - p.e) * f; if (Math.abs(obj - p.e) < .004) p.e = obj; else vivo = true; p.m.visible = p.e > .5; const s = Math.max(.001, p.e * 2 - 1); p.m.scale.setScalar(s); p.m.rotation.y = ped.userData.ry + (1 - s) * 1.2; });
    return vivo;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    if (movil) { cam.fov = 30; cam.position.set(0, 3.2, 10.3 * Math.max(1, .82 / cam.aspect)); cam.lookAt(0, 1.22, 0); cam.clearViewOffset(); ped.position.set(1.12, 0, 2.75); ped.scale.setScalar(.8); }
    else { const e = Math.max(1, 1.5 / cam.aspect); cam.fov = 29; cam.position.set(0, 3.2, 9.4 * e); cam.lookAt(0, 1.5, 0); cam.setViewOffset(w, h, -w * .14, 0, w, h); ped.position.set(1.8, 0, 2); ped.scale.setScalar(.84); }
    ped.userData.ry = Math.atan2(cam.position.x - ped.position.x, cam.position.z - ped.position.z) * .7;
    cam.updateProjectionMatrix(); sucia = true; despierta();
  }
  // solo se dibuja cuando algo cambia. Si el equipo va justo se quitan sombras; la nitidez no baja de 1,5.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    const q = quieto(); 
    if (q) ang = meta; else { ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - ang) < .0006) ang = meta; }
    const vivo = coloca(q ? 1 : 1 - Math.exp(-dt * 6)) || ang !== meta;
    if (!lento || !vivo || sucia) r.shadowMap.needsUpdate = true; sucia = false;
    r.render(S, cam); if (vivo) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }

  let x0 = 0, y0 = 0, m0 = 0, p0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
    return lanza.intersectObjects([...piezas.filter(p => p.m.visible).map(p => p.m), ...lunas.filter(l => l.g.visible).map(l => l.v)], false).map(t => t.object.userData)[0]; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = ang; p0 = par; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = m0 + (e.clientX - x0) * 4.4 / Math.min(1000, Math.max(430, escena.clientWidth)); const k = cercana(meta); if (k !== par) elige(k); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const t = tocado(e); if (t && t.pieza !== undefined) { location.href = 'producto/' + LUNAS[t.pieza].r[0] + '.html'; return; }
      ve(t && t.k !== undefined ? t.k : p0); return;
    }
    const d = meta - m0; let k = cercana(meta);
    if (k === p0 && Math.abs(d) > .16) k = (p0 + (d > 0 ? 1 : -1) + PARADAS.length) % PARADAS.length; // un gesto corto también pasa a la siguiente
    elige(k); meta += dif(PARADAS[k][1], meta); despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = meta - 2.2; // al llegar, el tractor da media vuelta y se para de frente
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
