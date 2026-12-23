// Espejo de camerino que gira: cada media vuelta pasa del antes al después. Las fotos son las de su web; solo el camerino está modelado.
const T_ = [
  ['cejas', 'Micropigmentación de cejas', '180 €', 'micropigmentacion-efecto-polvo'],
  ['labios', 'Micropigmentación de labios', '200 €', 'micropigmentacion-labios'],
  ['lifting', 'Lifting de pestañas', '', 'lifting-pestanas'],
  ['diseno', 'Diseño de cejas', '', 'laminacion-cejas'],
  ['facial', 'Facial Full', '', 'facial-full'],
  ['laser', 'Láser PicoSure', '', 'laser-tatuajes']
];
const N = T_.length, PI = Math.PI;
const raiz = document.querySelector('[data-ep]'), escena = raiz.querySelector('[data-escena]'), $ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = (a, b) => ((a % b) + b) % b;
// Cada media vuelta es una cara. Desde un «antes», gires hacia donde gires, detrás está su propio «después»; la siguiente ya es otro tratamiento.
let cara = 0, org = 0, iOrg = 0, irA = n => { pintaFicha(n); ancla(n); };
const estado = n => { const d = n - org, i = mod(iOrg + Math.sign(d) * (Math.abs(d) >> 1), N); return i * 2 + (Math.abs(d) & 1); };
const ancla = n => { if (!((n - org) & 1)) { iOrg = estado(n) >> 1; org = n; } };
const vuelta = n => estado(n) & 1 ? n - Math.sign(n - org) : n + 1;

let pintada = 0;
function pintaFicha(n) {
  cara = n; const k = estado(n); if (k === pintada) return; pintada = k;
  const i = k >> 1, t = T_[i], des = k & 1;
  $('[data-ep-lado]').textContent = des ? 'Después' : 'Antes';
  $('[data-ep-nombre]').textContent = t[1]; $('[data-ep-precio]').textContent = t[2];
  $('[data-ep-girar]').textContent = des ? 'Ver el antes' : 'Ver el después';
  $('[data-ep-ver]').href = 'producto/' + t[3] + '.html';
  raiz.querySelectorAll('[data-ep-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.epI === i));
  if (!$('[data-ep-fijo]').hidden) for (const j of [0, 1]) $('[data-ep-f' + j + ']').src = 'assets/pieza3d/m-' + t[0] + '-' + j + '.webp';
}
$('[data-ep-girar]').addEventListener('click', () => irA(vuelta(cara)));
raiz.querySelectorAll('[data-ep-i]').forEach(b => b.addEventListener('click', () => {
  let d = +b.dataset.epI - iOrg; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
  irA(org + d * 2);
}));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(cara + 1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(cara - 1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; $('[data-ep-fijo]').hidden = false; $('[data-ep-girar]').hidden = true; $('[data-ep-lado]').hidden = true;
  $('.ep-txt h2').textContent = 'Antes y después'; $('.ep-txt p').textContent = 'Elige un tratamiento y verás el cambio en la misma persona.'; irA = pintaFicha;
}
const hayWebgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
const lienzo = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#120c13');
  const cam = new T.PerspectiveCamera(29, 1, .1, 40);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };

  // reflejos de estudio para el lacado y el metal
  {
    const E = new T.Scene(); E.background = new T.Color('#1a1018');
    const caja = (x, y, z, w, h, c, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    caja(-5, 3, 4, 2, 6, '#fff1e0', 7); caja(5, 2, 3, 1.4, 6, '#ff7db4', 6); caja(0, 7, 0, 7, 2, '#ffffff', 5); caja(0, 1, 7, 5, .5, '#ffd9b0', 5); caja(-4, 0, -5, 3, 4, '#ff4f97', 2);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; pm.dispose();
  }
  S.environmentIntensity = .75;
  S.add(new T.HemisphereLight('#ffe3ee', '#241019', .5));
  const foco = new T.SpotLight('#ffe9d2', 120, 20, .55, .8, 1.8);
  foco.position.set(-3.4, 6.2, 6); foco.target.position.set(0, 1, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 3; foco.shadow.camera.far = 16; foco.shadow.bias = -.0005; foco.shadow.radius = 7; S.add(foco, foco.target);
  const rosa = new T.PointLight('#ff4f97', 26, 9, 1.8); rosa.position.set(3.6, 2.2, .4); S.add(rosa);
  const calida = new T.PointLight('#ffc58a', 11, 6, 1.7); calida.position.set(0, 1.5, 1.7); S.add(calida);

  // pared de listones con la luz ya calculada: rosa a los lados y cálida detrás del espejo
  const pared = lienzo(2048, 1024, (g, w, h) => {
    g.fillStyle = '#1b0f18'; g.fillRect(0, 0, w, h);
    const luz = (x, y, rx, c) => { const d = g.createRadialGradient(x, y, 0, x, y, rx); d.addColorStop(0, c + 'ff'); d.addColorStop(.4, c + '7a'); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(0, 0, w, h); };
    luz(w * .5, h * .56, 560, '#b0486f'); luz(w * .8, h * .98, 640, '#e0407f'); luz(w * .16, h * 1.02, 560, '#8c2856'); luz(w * .5, h * .56, 300, '#ffb489');
    const n = 64, p = w / n;
    for (let i = 0; i < n; i++) { const d = g.createLinearGradient(i * p, 0, (i + 1) * p, 0); d.addColorStop(0, 'rgba(8,3,8,.86)'); d.addColorStop(.16, 'rgba(8,3,8,.3)'); d.addColorStop(.42, 'rgba(255,220,235,.09)'); d.addColorStop(.75, 'rgba(8,3,8,.2)'); d.addColorStop(1, 'rgba(8,3,8,.86)'); g.fillStyle = d; g.fillRect(i * p, 0, p + 1, h); }
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(10,5,10,.75)'); d.addColorStop(.45, 'rgba(10,5,10,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  });
  const muro = new T.Mesh(new T.PlaneGeometry(14, 7), new T.MeshBasicMaterial({ map: tex(pared), toneMapped: false })); muro.position.set(0, 2.05, -2.3); S.add(muro);

  // tocador lacado: refleja de verdad lo que tiene encima (copia del grupo, vista a través del lacado)
  const encima = new T.Group(); S.add(encima);
  const mesa = new T.Mesh(new T.PlaneGeometry(14, 6.4), new T.MeshStandardMaterial({ color: '#160d14', roughness: .2, metalness: .1, transparent: true, opacity: .8, envMapIntensity: .25 }));
  mesa.rotation.x = -PI / 2; mesa.position.set(0, 0, .9); mesa.receiveShadow = true; mesa.renderOrder = 1; S.add(mesa);

  const negro = new T.MeshPhysicalMaterial({ color: '#17131a', roughness: .28, metalness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const lacaRosa = new T.MeshPhysicalMaterial({ color: '#e8478c', roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  const oro = new T.MeshStandardMaterial({ color: '#f0bb86', roughness: .2, metalness: 1 });
  const lathe = (pts, m, seg = 72) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), m); o.castShadow = o.receiveShadow = true; return o; };

  // el espejo
  const R = 1.2, CY = 1.86, giro = new T.Group(); encima.add(giro);
  const pieB = lathe([[0, 0], [.62, 0], [.64, .02], [.64, .06], [.6, .09], [.3, .13], [.13, .2], [.08, .3], [.07, .42], [.1, .46], [.1, .5], [0, .5]], negro); giro.add(pieB);
  const aroPie = new T.Mesh(new T.TorusGeometry(.62, .018, 12, 90), oro); aroPie.rotation.x = PI / 2; aroPie.position.y = .085; giro.add(aroPie);
  const cab = new T.Group(); cab.position.y = CY; giro.add(cab);
  const g = .13, perfil = [[R - .02, -g], [R + .1, -g - .015], [R + .2, -g * .7], [R + .225, 0], [R + .2, g * .7], [R + .1, g + .015], [R - .02, g]];
  const marco = lathe(new T.CatmullRomCurve3(perfil.map(p => new T.Vector3(p[0], p[1], 0))).getPoints(40).map(p => [p.x, p.y]), lacaRosa, 128); marco.rotation.x = PI / 2; cab.add(marco);
  const alma = new T.Mesh(new T.CylinderGeometry(R, R, g * 1.7, 96), negro); alma.rotation.x = PI / 2; cab.add(alma);
  for (const s of [-1, 1]) { const f = new T.Mesh(new T.TorusGeometry(R - .005, .024, 14, 140), oro); f.position.z = s * (g + .006); cab.add(f); }
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(T_.flatMap(t => [0, 1].map(j => carga.loadAsync(new URL('./m-' + t[0] + '-' + j + '.webp', import.meta.url).href))));
  fotos.forEach(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; r.initTexture(t); });
  const lados = [0, PI].map((ry, k) => { const m = new T.MeshBasicMaterial({ map: fotos[k], toneMapped: false }), d = new T.Mesh(new T.CircleGeometry(R - .01, 96), m); d.rotation.y = ry; d.position.z = k ? -g - .002 : g + .002; cab.add(d); return m; });
  // brillo del cristal, que cruza al girar
  const tBrillo = tex(lienzo(512, 512, (c, w) => { const d = c.createLinearGradient(0, 0, w, w * .5); d.addColorStop(.36, 'rgba(255,255,255,0)'); d.addColorStop(.44, 'rgba(255,255,255,.5)'); d.addColorStop(.52, 'rgba(255,255,255,.1)'); d.addColorStop(.56, 'rgba(255,255,255,.34)'); d.addColorStop(.6, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, w, w); }));
  const mBrillo = new T.MeshBasicMaterial({ map: tBrillo, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  [0, PI].forEach((ry, k) => { const d = new T.Mesh(new T.CircleGeometry(R - .02, 64), mBrillo); d.rotation.y = ry; d.position.z = k ? -g - .006 : g + .006; cab.add(d); });
  // bombillas alrededor, con su casquillo y su halo
  const NB = 22, RB = R + .33, O = new T.Object3D();
  const gB = new T.SphereGeometry(.088, 24, 18), mB = new T.MeshBasicMaterial({ color: new T.Color('#fff0d6').multiplyScalar(1.15), toneMapped: false });
  const bombillas = new T.InstancedMesh(gB, mB, NB), casq = new T.InstancedMesh(new T.CylinderGeometry(.05, .062, .1, 20), oro, NB);
  const tHalo = tex(lienzo(128, 128, (c, w) => { const d = c.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,160,.75)'); d.addColorStop(.3, 'rgba(255,170,130,.26)'); d.addColorStop(1, 'rgba(255,120,140,0)'); c.fillStyle = d; c.fillRect(0, 0, w, w); }));
  const mHalo = new T.SpriteMaterial({ map: tHalo, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (let i = 0; i < NB; i++) {
    const a = PI / 2 + (i + .5) / NB * PI * 2, x = Math.cos(a), y = Math.sin(a);
    O.position.set(x * RB, y * RB, 0); O.rotation.set(0, 0, 0); O.updateMatrix(); bombillas.setMatrixAt(i, O.matrix);
    O.position.set(x * (RB - .1), y * (RB - .1), 0); O.rotation.set(0, 0, a - PI / 2); O.updateMatrix(); casq.setMatrixAt(i, O.matrix);
    const h = new T.Sprite(mHalo); h.scale.setScalar(.52); h.position.set(x * RB, y * RB, 0); cab.add(h);
  }
  casq.castShadow = true; cab.add(casq, bombillas);

  // lo que hay en el tocador: vaso con brochas y cepillos, tarros y su tarjeta regalo (la real)
  const atrezo = new T.Group(); encima.add(atrezo);
  const vaso = lathe([[0, 0], [.2, 0], [.215, .02], [.225, .46], [.21, .46], [.2, .05], [0, .05]], negro, 48), vG = new T.Group(); vG.add(vaso);
  const aroV = new T.Mesh(new T.TorusGeometry(.218, .011, 10, 60), oro); aroV.rotation.x = PI / 2; aroV.position.y = .455; vG.add(aroV);
  const cerdas = new T.MeshStandardMaterial({ color: '#ee5f9e', roughness: .85 }), cerdasN = new T.MeshStandardMaterial({ color: '#2a2027', roughness: .9 });
  const brocha = (x, z, ix, iz, alto, tipo) => {
    const b = new T.Group(); b.add(lathe([[0, 0], [.016, 0], [.02, alto * .4], [.024, alto * .8], [.02, alto], [0, alto]], tipo % 2 ? negro : lacaRosa, 18));
    const v = lathe([[.024, 0], [.03, .05], [.028, .11], [0, .11]], oro, 20); v.position.y = alto - .01; b.add(v);
    if (tipo < 2) { const p = lathe([[.028, 0], [.055, .07], [.06, .13], [.04, .2], [0, .225]], tipo ? cerdas : cerdasN, 24); p.position.y = alto + .09; b.add(p); }
    else { const pts = []; for (let i = 0; i <= 60; i++) pts.push([.02 + (i % 4 < 2 ? .026 : .008) * Math.sin(PI * (.12 + i / 60 * .8)), i / 60 * .26]); pts.push([0, .27]); const p = lathe(pts, cerdas, 14); p.position.y = alto + .09; b.add(p); }
    b.position.set(x, .06, z); b.rotation.set(ix, 0, iz); vG.add(b);
  };
  brocha(-.06, .05, .1, .2, .72, 0); brocha(.07, .02, -.02, -.2, .68, 1); brocha(0, -.07, -.14, .03, .84, 2); brocha(.05, .08, .16, -.07, .6, 0); brocha(-.08, -.04, -.08, .3, .62, 2);
  atrezo.add(vG);
  const tarros = new T.Group();
  const tarro = (rad, alto, m, x, z, y = 0) => { const c = lathe([[0, 0], [rad * .95, 0], [rad, .015], [rad, alto * .58], [0, alto * .58]], m, 48), t = lathe([[0, alto * .6], [rad * 1.02, alto * .6], [rad * 1.03, alto * .63], [rad * 1.03, alto * .97], [rad, alto], [0, alto]], oro, 48); const q = new T.Group(); q.add(c, t); q.position.set(x, y, z); tarros.add(q); };
  tarro(.2, .22, lacaRosa, 0, 0); tarro(.145, .17, negro, .03, .01, .22); tarro(.12, .3, negro, .37, .16); atrezo.add(tarros);
  const tarj = new T.Group(), tR = await carga.loadAsync(new URL('./regalo.webp', import.meta.url).href); tR.colorSpace = T.SRGBColorSpace; tR.anisotropy = ani;
  const carta = new T.Mesh(new T.PlaneGeometry(.92, .92), new T.MeshBasicMaterial({ map: tR, alphaTest: .5, toneMapped: false, side: T.DoubleSide })); carta.position.y = .47; carta.castShadow = true;
  tarj.add(carta); const apoyo = lathe([[0, 0], [.2, 0], [.2, .03], [0, .03]], oro, 40); apoyo.scale.z = .5; tarj.add(apoyo); atrezo.add(tarj);

  // sombra de contacto suave bajo cada cosa
  const mancha = tex(lienzo(128, 128, (c, w) => { const d = c.createRadialGradient(64, 64, 10, 64, 64, 64); d.addColorStop(0, 'rgba(0,0,0,.8)'); d.addColorStop(.6, 'rgba(0,0,0,.35)'); d.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = d; c.fillRect(0, 0, w, w); }));
  const manchas = [[giro, 1.75], [vG, .7], [tarros, .8], [tarj, .6]].map(([de, t]) => { const m = new T.Mesh(new T.PlaneGeometry(t, t * .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .004; m.renderOrder = 2; S.add(m); return [m, de]; });

  // reflejo: el mismo grupo boca abajo
  let espejado, giroR;
  const refleja = () => {
    if (espejado) S.remove(espejado);
    espejado = encima.clone(true); espejado.scale.y = -1; espejado.traverse(o => { o.castShadow = false; o.renderOrder = 0; });
    giroR = espejado.children[encima.children.indexOf(giro)]; S.add(espejado);
  };

  let ang = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, vaiven = 0, lento = false, angS = 9;
  function coloca() {
    const a = ang + vaiven; giro.rotation.y = a; giroR.rotation.y = a;
    // la cara que no se ve recibe la foto que toca, así el giro no acaba nunca
    const u = -ang / PI, par = 2 * Math.round(u / 2), imp = 2 * Math.round((u - 1) / 2) + 1;
    if (!arrastra && ang === meta) ancla(Math.round(u));
    lados[0].map = fotos[estado(par)]; lados[1].map = fotos[estado(imp)];
    const s = Math.sin(a); mBrillo.opacity = Math.min(.55, Math.abs(s) * .9); tBrillo.offset.x = s * Math.sign(Math.cos(a) || 1) * -.38;
    pintaFicha(Math.round(-(arrastra ? ang : meta) / PI));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    if (movil) {
      cam.position.set(0, 2.15, 9.2); cam.lookAt(0, 1.62, 0); cam.fov = Math.max(26.5, 2 * Math.atan(1.8 / 9.2 / cam.aspect) * 180 / PI); cam.clearViewOffset();
      vG.visible = manchas[1][0].visible = true; vG.position.set(-1.12, 0, .75); tarros.position.set(1.0, 0, .85); tarj.visible = false; manchas[3][0].visible = false;
    } else {
      cam.position.set(0, 2.25, 9); cam.lookAt(0, 1.72, 0); cam.fov = 27.5; cam.setViewOffset(w, h, -w * .13, 0, w, h);
      const bx = .74 * 9 * Math.tan(cam.fov * PI / 360) * cam.aspect * .955 - .56; // la tarjeta, siempre entera dentro del cuadro
      vG.position.set(-1.62, 0, .35); tarros.position.set(1.12, 0, 1.15); tarj.visible = manchas[3][0].visible = vG.visible = manchas[1][0].visible = bx > 1.62; tarj.position.set(Math.min(bx, 2.5), 0, .3); tarj.rotation.set(0, -.32, 0); carta.rotation.x = -.12;
    }
    cam.updateProjectionMatrix(); refleja();
    for (const [m, de] of manchas) { m.position.x = de.position.x; m.position.z = de.position.z; }
    angS = 9; coloca(); despierta();
  }
  // Si el equipo va justo se quita lo que no se toca, sin bajar nunca la nitidez de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mide(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .05) { lento = true; foco.castShadow = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    if (antes && !arrastra && ang === meta && real < .03 && !q) { despierta(); return; }
    antes = ms; reloj += dt; mide(real);
    if (q) { ang = meta; vaiven = 0; }
    else {
      ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 24 : 4.6))); if (Math.abs(meta - ang) < .0006) ang = meta;
      const v = arrastra || lento ? 0 : Math.sin(reloj * .8) * .085; vaiven += (v - vaiven) * (1 - Math.exp(-dt * 3)); if (lento && Math.abs(vaiven) < .001) vaiven = 0;
    }
    coloca();
    if (Math.abs(ang + vaiven - angS) > .01) { r.shadowMap.needsUpdate = true; angS = ang + vaiven; }
    r.render(S, cam);
    if (ang !== meta || arrastra || (!q && (!lento || vaiven))) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = n => { meta = -n * PI; coloca(); despierta(); };

  let x0 = 0, y0 = 0, n0 = 0, a0 = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; a0 = meta = ang; n0 = Math.round(-ang / PI);
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = a0 + (e.clientX - x0) * PI / Math.min(480, Math.max(290, escena.clientWidth * .6)); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      if (tarj.visible && lanza.intersectObject(carta)[0]) { location.href = 'producto/tarjeta-regalo.html'; return; }
      const toca = lanza.intersectObject(alma)[0]; irA(toca ? vuelta(n0) : n0); return;
    }
    // un arrastre corto ya da la media vuelta
    let n = Math.round(-meta / PI); if (n === n0 && Math.abs(dx) > 36 && e.type === 'pointerup') n = n0 - Math.sign(dx); irA(n);
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); 
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  ang = meta = -cara * PI; medida(); escena.appendChild(cv); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
