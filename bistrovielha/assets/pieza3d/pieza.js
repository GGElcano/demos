// Una mesa puesta junto a la ventana, con el valle nevado detrás. Los platos son las fotos reales del restaurante; el escenario está modelado.
// tipo «plato»: foto hecha desde arriba, puesta sobre un plato con volumen. tipo «foto»: foto hecha de frente, recortada y colocada mirando a la cámara.
const aro = (x, y, a, b) => Array.from({ length: 40 }, (_, i) => [x + Math.cos(-i * .15708) * a, y + Math.sin(-i * .15708) * b]);
const PLATOS = [
  { f: 'arroz', s: 'arroz-de-gamba-de-palamos', n: 'Arroz a la llauna', d: 'Con gamba de Palamós', a: 2.05, foto: 1, huella: [[.02, .33], [.345, .965], [.975, .53], [.57, .16]], sube: .16 },
  { f: 'croqueta', s: 'croqueta-de-gamba', n: 'Croquetas de gamba', d: 'Alioli de ajo negro, mayonesa de azafrán y romesco de cacahuete', a: 1.5, tabla: 1, canto: '#6b3a1e', bultos: [[-.03, -.06, .27, .17, 0, .2]] },
  { f: 'lubina', s: 'lubina-salvaje-con-rebozuelos', n: 'Lubina salvaje', d: 'Velouté de rebozuelos y ñoquis de berenjena a la llama', a: 1.66, canto: '#e9e5df', borde: .1, bultos: [[-.02, -.03, .56, .24, .3, .07]] },
  { f: 'huevo', s: 'huevo-a-baja-temperatura', n: 'Huevo campero a 65 °C', d: 'Crema de coliflor, sobrasada ibérica y tierra de ceps', a: 1.42, canto: '#20252b', borde: .34, bultos: [[-.04, 0, .3, .3, 0, .07]] },
  { f: 'sepioneta', s: 'sepioneta-de-costa-brava-guisante-lagrima-y-salsa-de-tinta-de-chipiron', n: 'Sepioneta de Llançà', d: 'Guisantes lágrima y salsa de tinta de chipirón', a: 1.56, foto: 1, huella: aro(.5, .57, .4, .38), sube: .13 },
  { f: 'txangurro', s: 'canelon-de-txangurro-a-la-donostiarra', n: 'Canelón de txangurro', d: 'Velouté de erizo, pil-pil de plancton y alga percebe', a: 1.6, canto: '#181c18', borde: .09, bultos: [[-.13, -.22, .2, .42, .1, .1], [.18, .1, .2, .5, .25, .1]] },
  { f: 'erizo', s: 'erizos-de-mar-gratinados-al-cava', n: 'Erizos de mar', d: 'Al natural o gratinados al cava', a: 1.62, foto: 1, huella: aro(.5, .72, .46, .25), sube: .2 },
  { f: 'rabo', s: 'canelon-de-rabo-de-vaca-con-foie-y-salsa-de-vino', n: 'Canelón de rabo de vaca', d: 'Crema de foie, salsa de vino y rebozuelos', a: 1.62, canto: '#e6e6e8', borde: .1, giro: .62, bultos: [[0, 0, .24, .66, -.62, .11]] }
];
const N = PLATOS.length;
const raiz = document.querySelector('[data-ms]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve solo, pero lo que se toca va suave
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
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 0, irA = i => pinta(i);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const p = PLATOS[i];
  q$('[data-ms-nombre]').textContent = p.n; q$('[data-ms-sub]').textContent = p.d; q$('[data-ms-ver]').href = 'producto/' + p.s + '.html';
  if (!q$('[data-ms-foto]').hidden) { const im = q$('[data-ms-img]'); im.src = 'assets/pieza3d/d-' + p.f + '.webp'; im.alt = p.n; }
}
raiz.querySelectorAll('[data-ms-paso]').forEach(b => b.addEventListener('click', () => irA(actual + +b.dataset.msPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-ms-foto]').hidden = false; irA = pinta; q$('.ms-txt p').textContent = 'Pasa los platos con los botones y elige el tuyo.'; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 9; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.04;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#1c130c'); const cam = new T.PerspectiveCamera(44, 1, .1, 40);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const carga = new T.TextureLoader(), foto = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  const [tValle, tTablon, ...tPlatos] = await Promise.all(['valle', 'tablones', ...PLATOS.map(p => 'd-' + p.f)].map(foto));
  const pon = (g, m, x = 0, y = 0, z = 0, s = 1, padre = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(s & 1); o.receiveShadow = true; padre.add(o); return o; };

  await respira();
  // reflejos: una sala cálida con la ventana clara al fondo
  const pm = new T.PMREMGenerator(r), eq = tex(lienzo(512, 256, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#3a2616'); d.addColorStop(.5, '#5c3d22'); d.addColorStop(1, '#2a190d'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9dcf5'; for (const x of [70, 116, 162]) g.fillRect(x, 74, 40, 62); g.fillStyle = '#fff1d4'; for (const [x, y] of [[300, 50], [380, 62], [440, 48], [250, 58]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  })); eq.mapping = T.EquirectangularReflectionMapping; const env = pm.fromEquirectangular(eq).texture; S.environment = env; S.environmentIntensity = .35;

  // luz: lámpara cálida encima de la mesa y claridad azul de la nieve por la ventana
  S.add(new T.HemisphereLight('#ffe6c6', '#3a2413', .85));
  const foco = new T.SpotLight('#ffe3c0', 92, 14, .72, .8, 1.7); foco.position.set(1.7, 4.9, 1.5); foco.target.position.set(0, 0, -.1); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 2; foco.shadow.camera.far = 9; foco.shadow.bias = -.0004; foco.shadow.normalBias = .012; foco.shadow.radius = 7; S.add(foco, foco.target);
  const nieve = new T.DirectionalLight('#a9c6ff', 1.5); nieve.position.set(-1.5, 2.2, -6); S.add(nieve);

  await respira();
  // el valle y la nieve que cae
  const valle = new T.Mesh(new T.PlaneGeometry(11.1, 11.1 * tValle.image.height / tValle.image.width), new T.MeshBasicMaterial({ map: tValle, toneMapped: false })); valle.position.set(.35, .85, -7); S.add(valle);
  const NC = 420, copos = new Float32Array(NC * 3), datos = Array.from({ length: NC }, () => [entre(-5.5, 5.5), azar(), entre(-6.6, -2.5), entre(.12, .3), azar() * 6.3]);
  const gC = new T.BufferGeometry(); gC.setAttribute('position', new T.BufferAttribute(copos, 3).setUsage(T.DynamicDrawUsage));
  const pC = new T.Points(gC, new T.PointsMaterial({ size: .042, map: tex(lienzo(32, 32, g => { const d = g.createRadialGradient(16, 16, 0, 16, 16, 15); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.5, 'rgba(255,255,255,.7)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); })), transparent: true, depthWrite: false, toneMapped: false, opacity: .9 })); pC.frustumCulled = false; S.add(pC);
  const nieva = t => { datos.forEach(([x, y, z, v, f], i) => { copos[i * 3] = x + Math.sin(t * .7 + f) * .12; copos[i * 3 + 1] = 2.6 - ((y * 5 + t * v) % 5); copos[i * 3 + 2] = z; }); gC.attributes.position.needsUpdate = true; };
  nieva(0);

  await respira();
  // madera de mesa: listones con las marcas de sierra
  const veta = (w, h, n, base, hue, sat) => lienzo(w, h, g => {
    const a = h / n;
    for (let i = 0; i < n; i++) {
      const l = base + entre(-5, 5), u = hue + entre(-3, 3); g.fillStyle = `hsl(${u},${sat}%,${l}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 90; k++) { const y = i * a + azar() * a, am = entre(1, 7); g.strokeStyle = azar() > .45 ? `rgba(50,24,8,${entre(.05, .2)})` : `rgba(255,214,160,${entre(.04, .13)})`; g.lineWidth = entre(.6, 2.6); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + Math.sin(x / w * 6.283 * 2 + i) * am); g.stroke(); }
      for (let k = 0; k < 260; k++) { const x = azar() * w; g.fillStyle = `rgba(38,17,5,${entre(.03, .15)})`; g.fillRect(x, i * a + azar() * a * .6, entre(1, 2.6), a * entre(.12, .5)); }
      if (azar() > .45) { const x = azar() * w, y = i * a + a / 2, d = g.createRadialGradient(x, y, 1, x, y, a * .09); d.addColorStop(0, 'rgba(44,20,8,.5)'); d.addColorStop(1, 'rgba(34,14,4,0)'); g.fillStyle = d; g.fillRect(x - a, y - a / 2, a * 2, a); }
      g.fillStyle = 'rgba(22,9,2,.8)'; g.fillRect(0, i * a, w, 3); g.fillStyle = 'rgba(255,220,170,.16)'; g.fillRect(0, i * a + 3, w, 2);
    }
  });
  const cMesa = veta(2048, 1024, 6, 38, 29, 36); await respira();
  const tMesa = tex(cMesa), tRel = tex(cMesa, false); for (const t of [tMesa, tRel]) t.repeat.set(1.7, 1.2);
  const LX = 9.6, Z0 = -1.32, Z1 = 3.3, hierro = new T.MeshStandardMaterial({ color: '#2a2725', roughness: .5, metalness: .65 });
  const gM = new T.PlaneGeometry(LX, Z1 - Z0); gM.rotateX(-Math.PI / 2); pon(gM, new T.MeshStandardMaterial({ map: tMesa, bumpMap: tRel, bumpScale: 1.3, roughness: .56 }), 0, 0, (Z0 + Z1) / 2, 0);
  for (const z of [Z0, Z1]) pon(new T.BoxGeometry(LX, .2, .05), hierro, 0, -.093, z);

  await respira();
  // ventana de madera, alféizar y la pared de tablones del comedor (su foto)
  const cMarco = veta(1024, 256, 2, 27, 25, 38), mMarco = new T.MeshStandardMaterial({ map: tex(cMarco), roughness: .6 }), mMarcoV = mMarco.clone(); mMarcoV.map = tex(cMarco); mMarcoV.map.rotation = Math.PI / 2;
  const caja = (w, h, d, m, x, y, z) => { const e = .018, f = new T.Shape(); f.moveTo(-w / 2 + e, -h / 2); f.lineTo(w / 2 - e, -h / 2); f.lineTo(w / 2, -h / 2 + e); f.lineTo(w / 2, h / 2 - e); f.lineTo(w / 2 - e, h / 2); f.lineTo(-w / 2 + e, h / 2); f.lineTo(-w / 2, h / 2 - e); f.lineTo(-w / 2, -h / 2 + e); f.closePath(); const g = new T.ExtrudeGeometry(f, { depth: d - e * 2, bevelSize: e * .7, bevelThickness: e, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -d / 2 + e); return pon(g, m, x, y, z); };
  const VX = [-2.75, 3.15];
  caja(VX[1] - VX[0] + .5, .13, .62, mMarco, (VX[0] + VX[1]) / 2, .02, -1.86);
  for (const x of VX) caja(.24, 4, .34, mMarcoV, x, 1.9, -1.98);
  for (const x of [-.98, 1.35]) caja(.1, 4, .14, mMarcoV, x, 1.9, -2.02);
  caja(VX[1] - VX[0], .1, .13, mMarco, (VX[0] + VX[1]) / 2, .14, -2.02);
  tTablon.wrapS = tTablon.wrapT = T.MirroredRepeatWrapping;
  const muro = (x0, x1) => { const g = new T.PlaneGeometry(x1 - x0, 5), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x0 + u.getX(i) * (x1 - x0)) / 2.1, u.getY(i) * 5 / 2.95); pon(g, new T.MeshStandardMaterial({ map: tTablon, color: '#b9a48f', roughness: .85 }), (x0 + x1) / 2, 1.6, -1.9, 0); };
  muro(-8, VX[0] - .1); muro(VX[1] + .1, 8);
  { // nieve amontonada fuera, en el alféizar
    const g = new T.PlaneGeometry(6, .7, 160, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, .1 + Math.sin(x * 2.1) * .03 + Math.sin(x * 5.3 + 1) * .018 + Math.cos(y * 3.6) * .1, -y - 2.45); } g.computeVertexNormals();
    pon(g, new T.MeshStandardMaterial({ color: '#e9f0fb', roughness: .9, emissive: '#6f86ad', emissiveIntensity: .35 }), .2, -.05, 0, 0);
  }

  await respira();
  // lámpara negra de campana, como la de la entrada
  {
    const L = new T.Group(); L.position.set(2.12, 1.42, -1.05); S.add(L);
    const pf = [[.3, 0], [.29, .16], [.265, .34], [.2, .5], [.1, .6], [.055, .62]].map(a => new T.Vector2(...a)), c = new T.SplineCurve(pf).getPoints(40);
    pon(new T.LatheGeometry(c, 64), new T.MeshStandardMaterial({ color: '#1b1a19', roughness: .42, metalness: .3 }), 0, 0, 0, 1, L);
    pon(new T.LatheGeometry(c.map(v => new T.Vector2(v.x * .965, v.y)), 64), new T.MeshBasicMaterial({ color: '#ffb765', side: T.BackSide }), 0, 0, 0, 0, L);
    pon(new T.SphereGeometry(.095, 24, 16), new T.MeshBasicMaterial({ color: '#fff0cf', toneMapped: false }), 0, .1, 0, 0, L); pon(new T.CylinderGeometry(.011, .011, 3, 8), hierro, 0, 2.1, 0, 0, L);
    const p = new T.PointLight('#ffbf7a', 2.6, 4, 1.8); p.position.y = -.12; L.add(p);
  }

  let cubiertos;
  await respira();
  // copas, vasos tallados y cubiertos negros, como los pone el restaurante
  const vidrio = new T.MeshPhysicalMaterial({ color: '#000', roughness: .03, envMapIntensity: 1.7, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, specularIntensity: 1 });
  vidrio.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float canto = 1. - abs(dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += vec3(.86,.93,1.) * (.006 + .3 * pow(canto, 3.4));'); };
  const torno = (pts, n = 72, m = vidrio, x, z, pp) => { const o = pon(new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), n), m, x, 0, z, 0, pp || S); o.renderOrder = 3; return o; };
  const manchaT = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 63); d.addColorStop(0, 'rgba(20,8,0,.62)'); d.addColorStop(.6, 'rgba(20,8,0,.3)'); d.addColorStop(1, 'rgba(20,8,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const mancha = (w, d, x, z, op = 1) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const o = pon(g, new T.MeshBasicMaterial({ map: manchaT, transparent: true, depthWrite: false, opacity: op }), x, .004, z, 0); o.renderOrder = 1; return o; };
  const copa = (x, z) => { torno([[0, .012], [.17, .012], [.172, .02], [.03, .035], [.013, .07], [.012, .46], [.03, .49], [.18, .6], [.2, .66], [.145, 1.06], [.141, 1.06], [.194, .66], [.172, .607], [.02, .505], [0, .5]], 80, vidrio, x, z); mancha(.42, .42, x, z, .5); };
  const vaso = (x, z) => { const o = torno([[0, .02], [.125, .02], [.135, .04], [.17, .36], [.158, .36], [.12, .07], [0, .06]], 80, vidrio, x, z), p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), q = Math.hypot(X, Z); if (q > .1 && Y < .3) { const k = 1 + .035 * Math.abs(Math.sin(a * 9 + Y * 16)); p.setX(i, X * k); p.setZ(i, Z * k); } } o.geometry.computeVertexNormals(); mancha(.44, .44, x, z, .6); };
  copa(-.98, -.86); copa(-.58, -1.0); vaso(-1.36, -.7); copa(.82, -.98); copa(1.2, -.84); vaso(1.6, -.72);
  await respira();
  {
    const negro = new T.MeshStandardMaterial({ color: '#17171a', roughness: .34, metalness: .55 });
    const plano = (pts, gr = .016) => { const f = new T.Shape(); f.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) f.lineTo(...pts[i]); f.closePath(); const g = new T.ExtrudeGeometry(f, { depth: gr, bevelSize: .005, bevelThickness: .005, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; };
    const mango = l => [[.018, 0], [.024, -l * .55], [.03, -l], [-.03, -l], [-.024, -l * .55], [-.018, 0]];
    const cuch = plano([...mango(.62), [-.045, .12], [-.052, .3], [-.03, .4], [.012, .44], [.03, .36], [.026, .1]]);
    const tened = plano([...mango(.62), [-.022, .07], [-.066, .14], [-.07, .36], [-.052, .36], [-.046, .19], [-.032, .19], [-.028, .36], [-.01, .36], [-.007, .19], [.007, .19], [.01, .36], [.028, .36], [.032, .19], [.046, .19], [.052, .36], [.07, .36], [.066, .14], [.022, .07]]);
    const cub = new T.Group(); cub.position.set(1.3, 0, .5); S.add(cub);
    const piz = caja(.36, .055, .15, new T.MeshStandardMaterial({ color: '#33353a', roughness: .92 }), 0, .032, -.2); cub.add(piz);
    cubiertos = cub; pon(tened, negro, -.08,   .075, 0, 1, cub).rotation.set(.085, -.05, 0); pon(cuch, negro, .08, .075, 0, 1, cub).rotation.set(.085, .06, 0);
  }

  await respira();
  // los platos
  const camPos = new T.Vector3(), v3 = new T.Vector3(), nada = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const platos = [];
  for (let i = 0; i < N; i++) {
    const p = PLATOS[i], t = tPlatos[i], im = t.image, G = new T.Group(); S.add(G); let m; const w = p.a, h = p.a * im.height / im.width;
    if (p.foto) { // recorte de frente: se adelanta por la línea de visión para que la mesa no lo corte; su sombra la da un disco invisible
      m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false })); S.add(m); m.renderOrder = 5;
      const cp = new T.Vector3(0, 2.95, 4.95), qc = new T.Quaternion().setFromEuler(new T.Euler(-25.5 * Math.PI / 180, 0, 0)), H = p.huella.map(([u, v]) => { const d = new T.Vector3((u - .5) * w, (.5 - v) * h, 0).applyQuaternion(qc).add(new T.Vector3(0, p.sube, .4)).sub(cp); d.multiplyScalar(-cp.y / d.y).add(cp); return [d.x, d.z - .4]; });
      const f = new T.Shape(H.map(([x, z]) => new T.Vector2(x, -z))), g = new T.ExtrudeGeometry(f, { depth: .13, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const d = pon(g, nada, 0, .01, 0, 1, G); d.receiveShadow = false;
      const xs = H.map(v => v[0]), zs = H.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), s = mancha((x1 - x0) * 1.22, (z1 - z0) * 1.25, (x0 + x1) / 2, (z0 + z1) / 2, 1); G.add(s);
    } else {
      const mw = 160, mh = Math.round(160 * im.height / im.width), al = lienzo(mw, mh, g => g.drawImage(im, 0, 0, mw, mh)).getContext('2d').getImageData(0, 0, mw, mh).data, A = 180, K = 34, borde = [];
      for (let a = 0; a < A; a++) { const an = a / A * 6.28318; let k = 1.45; for (; k > .1; k -= .008) { const X = Math.round((.5 + Math.cos(an) * k / 2) * mw), Y = Math.round((.5 + Math.sin(an) * k / 2) * mh); if (X >= 0 && Y >= 0 && X < mw && Y < mh && al[(Y * mw + X) * 4 + 3] > 200) break; } borde.push(k * .982); }
      const B = borde.map((_, a) => (borde[(a + A - 1) % A] + borde[a] * 2 + borde[(a + 1) % A]) / 4);
      const alt = (u, v, k) => { let y = p.tabla ? .085 : .035 + p.borde * suave(.55, 1, k); for (const [cx, cy, rx, ry, g, hh] of p.bultos) { const X = u - cx, Y = v - cy, a = X * Math.cos(g) + Y * Math.sin(g), b = -X * Math.sin(g) + Y * Math.cos(g), d = (a / rx) ** 2 + (b / ry) ** 2; y += hh * Math.exp(-d * d); } return y; };
      const P = [], U = [], I = []; for (let j = 0; j <= K; j++) for (let a = 0; a <= A; a++) { const k = j / K, an = a / A * 6.28318, b = B[a % A] * k, u = Math.cos(an) * b, v = Math.sin(an) * b; P.push(u * w / 2, alt(u, v, k), v * h / 2); U.push(.5 + u / 2, .5 - v / 2); if (j < K && a < A) { const q = j * (A + 1) + a; I.push(q, q + A + 2, q + A + 1, q, q + 1, q + A + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
      m = pon(g, new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: .62, color: '#85837f', roughness: .5, envMapIntensity: .5, side: T.DoubleSide }), 0, 0, 0, 1, G);
      const Q = [], J = [], per = p.tabla ? [[1, .085], [1.004, .05], [.985, .004]] : [[1, .035 + p.borde], [1.012, .02 + p.borde], [.9, .035 + p.borde * .45], [.66, .004]];
      per.forEach(([k, y], j) => { for (let a = 0; a <= A; a++) { const an = a / A * 6.28318, b = B[a % A] * k; Q.push(Math.cos(an) * b * w / 2, y, Math.sin(an) * b * h / 2); if (j < per.length - 1 && a < A) { const q = j * (A + 1) + a; J.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); } } });
      const c = new T.BufferGeometry(); c.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); c.setIndex(J); c.computeVertexNormals(); pon(c, new T.MeshStandardMaterial({ color: p.canto, roughness: .4, side: T.DoubleSide }), 0, 0, 0, 1, G);
      const s = mancha(w * 1.2, h * 1.24, 0, .03, .8); G.add(s); if (p.giro) G.rotation.y = p.giro;
    }
    m.userData.i = i; platos.push({ G, m, p }); await respira();
  }

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, posS = -9, movil = false;
  const giroCam = new T.Quaternion();
  function coloca() {
    platos.forEach(({ G, m, p }, i) => {
      const d = i + Math.round((pos - i) / N) * N - pos, a = Math.abs(d), ver = a < 2.4; G.visible = m.visible = ver; if (!ver) return;
      const paso = movil ? 1.95 : 2.12, alza = Math.sin(lim(a, 0, 1) * Math.PI) * .34, x = d * paso, z = .4 - .3 * suave(0, 1, a);
      G.position.set(x, alza, z); G.children.forEach(c => { if (c.renderOrder === 1) { c.position.y = .004 - alza; c.material.opacity = (p.foto ? 1 : .8) * (1 - alza * 1.9); } });
      if (p.foto) { const s = .8; v3.set(x, alza + p.sube, z).sub(camPos).multiplyScalar(s).add(camPos); m.position.copy(v3); m.scale.setScalar(s); m.quaternion.copy(giroCam); }
    });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = movil ? 38.5 : 44; cam.position.set(0, movil ? 3.15 : 2.95, movil ? 5.1 : 4.95); cam.rotation.set(-(movil ? 25.4 : 25.5) * Math.PI / 180, 0, 0); camPos.copy(cam.position); giroCam.setFromEuler(cam.rotation);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .15, 0, w, h);
    cubiertos.visible = !movil; cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, solo = !sinVida(), reposo = !arrastra && pos === meta;
    if (antes && reposo && real < .03 && solo) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; const dt = Math.min(.1, real); mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.6))); if (Math.abs(meta - pos) < .0005) pos = meta;
    if (solo && !lento) { reloj += dt; nieva(reloj); }
    if (pos !== posS) { coloca(); r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || (solo && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se para la nieve; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .36, 210, 480); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { // un toque trae ese plato, o abre el que ya está delante
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(platos.filter(k => k.m.visible).map(k => k.m), false)[0]; if (t) { const i = t.object.userData.i; if (i === actual) { location.href = 'producto/' + PLATOS[i].s + '.html'; return; } irA(i); }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .5; // al llegar, el primer plato aterriza en la mesa
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
