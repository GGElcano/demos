// Encimera de esterilización. Los equipos son las fotos reales de la tienda; se modela la encimera, la pared, las lámparas y la bandeja de instrumental.
const PASOS = [
  { f: 'sanifizer', s: 'comprar-consumibles-euronda-sanifizer-instruments', paso: 'Descontaminar', exp: 'El instrumental usado se sumerge en una cubeta con desinfectante.', n: 'Sanifizer Instruments, de Euronda', p: '29,90 € + IVA', alto: 1.5 },
  { f: 'ultra', s: 'comprar-ultrasonidos-mestra-mediano', paso: 'Limpiar', exp: 'Los ultrasonidos forman burbujas que desprenden la suciedad y los restos.', n: 'Ultrasonidos mediano 2.5L, de Mestra', p: '257 € + IVA', alto: 1.42 },
  { f: 'sella', s: 'comprar-selladora-mestra-manual', paso: 'Envasar', exp: 'Limpio y seco, el instrumental se cierra en su bolsa con la selladora.', n: 'Selladora Manual, de Mestra', p: '345 € + IVA', alto: 1.52 },
  { f: 'autoclave', s: 'comprar-autoclave-icanclave-d-pro-plus-12-black', paso: 'Esterilizar', exp: 'Vapor de agua a 121 o 134 °C dentro de la cámara del autoclave.', n: 'IcanClave D Pro Plus 12 Black', p: '1.870 € + IVA', alto: 1.8 },
  { f: 'helix', s: 'comprar-test-y-pruebas-autoclaves-test-helix', paso: 'Comprobar', exp: 'El test Helix sirve para verificar que el esterilizador funciona bien.', n: 'Test de Helix, de Autoclav.es', p: '56 € + IVA', alto: 1.36 }
];
const raiz = document.querySelector('[data-ms]'), escena = raiz.querySelector('[data-escena]');
const N = PASOS.length, L = 3.5;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocarla cambia suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const mod = (a, n) => ((a % n) + n) % n;
let actual = 0, irA = () => {};
const $ = k => raiz.querySelector('[data-ms-' + k + ']');
function pinta(i) {
  i = mod(i, N); if (i === actual) return; actual = i; const e = PASOS[i];
  $('paso').textContent = e.paso; $('exp').textContent = e.exp; $('nombre').textContent = e.n; $('precio').textContent = e.p; $('ver').href = 'producto/' + e.s + '.html';
}
raiz.querySelectorAll('[data-ms-mueve]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.msMueve)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.style.display = 'none'; $('foto').hidden = false;
  raiz.querySelector('.ms-txt p').textContent = 'Pasa de un paso a otro con los botones y mira el equipo que hace falta en cada uno.';
  irA = d => pinta(actual + d);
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
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.debug.checkShaderErrors = false; r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#191714');
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };

  // reflejos del acero: una sala pequeña con paneles de luz
  const sala = new T.Scene();
  // bandas claras y oscuras: es lo que hace que el metal se lea como metal
  const bandas = tex(lienzo(64, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); [[0, '#f4f4f2'], [.3, '#d3d6d8'], [.43, '#7d8184'], [.5, '#1f2123'], [.6, '#45484b'], [.78, '#a7a9aa'], [1, '#2b2a29']].forEach(([a, c]) => d.addColorStop(a, c)); g.fillStyle = d; g.fillRect(0, 0, w, h); }));
  sala.add(new T.Mesh(new T.SphereGeometry(8, 32, 24), new T.MeshBasicMaterial({ map: bandas, side: T.BackSide })));
  for (const [x, y, z, w, h, c, k] of [[0, 3.3, 1, 6, 1.4, '#fff4df', 6], [-5, 1, 3, 1.4, 4, '#dfe9ff', 4], [5, 1.4, 2, 1, 4, '#fff1d6', 4], [0, 1, 5.7, 5, 1.2, '#ffffff', 3]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sala.add(m);
  }
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(sala, .015).texture; pm.dispose();

  const luz = new T.DirectionalLight('#ffe7bf', 1.5); luz.position.set(-2.6, 6.4, 5.2); luz.target.position.set(.4, 0, -.4); luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 1024); luz.shadow.bias = -.0008; luz.shadow.radius = 6;
  Object.assign(luz.shadow.camera, { left: -8.5, right: 8.5, top: 4.5, bottom: -4, near: 1, far: 18 }); S.add(luz, luz.target);

  // pared de ladrillo pintado: un tramo por paso, con el baño de luz de su lámpara ya dibujado
  const ALTO = 5, ZP = -1.25, px = 292;
  const pared = lienzo(1024, Math.round(ALTO * px), (g, w, h) => {
    g.fillStyle = '#4a433c'; g.fillRect(0, 0, w, h);
    const fil = 28, col = 7, bh = h / fil, bw = w / col;
    for (let j = 0; j < fil; j++) for (let i = -1; i <= col; i++) {
      const x = i * bw + (j % 2) * bw / 2, y = j * bh; sem = 100 + j * 37 + mod(i, col) * 911; for (let q = 0; q < 4; q++) azar();
      const l = 50 + azar() * 11; g.fillStyle = `hsl(${22 + azar() * 8},${10 + azar() * 7}%,${l}%)`; g.beginPath(); g.roundRect(x + 2.5, y + 2.5, bw - 5, bh - 5, 4); g.fill();
      g.fillStyle = 'rgba(255,240,215,.14)'; g.fillRect(x + 5, y + 3, bw - 10, 2.5); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 5, y + bh - 6, bw - 10, 3);
      for (let k = 0; k < 26; k++) { g.fillStyle = azar() > .5 ? 'rgba(255,240,215,.05)' : 'rgba(0,0,0,.09)'; const s = 1 + azar() * 6; g.fillRect(x + 4 + azar() * (bw - 14), y + 4 + azar() * (bh - 12), s, s * .7); }
    }
    // la luz se multiplica sobre el ladrillo: oscuro arriba y a los lados, cálido bajo la lámpara
    const lm = lienzo(w, h, c => { c.fillStyle = '#5a5048'; c.fillRect(0, 0, w, h); const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(10,8,7,.85)'); v.addColorStop(.36, 'rgba(10,8,7,.35)'); v.addColorStop(.6, 'rgba(10,8,7,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
      c.translate(w / 2, h * .53); c.scale(1, .98); const d = c.createRadialGradient(0, 0, 10, 0, 0, w * .5); d.addColorStop(0, 'rgba(255,226,180,1)'); d.addColorStop(.35, 'rgba(246,205,150,.72)'); d.addColorStop(.7, 'rgba(200,155,105,.25)'); d.addColorStop(1, 'rgba(180,135,90,0)'); c.fillStyle = d; c.fillRect(-w, -h, w * 2, h * 2); });
    g.globalCompositeOperation = 'multiply'; g.drawImage(lm, 0, 0);
  });
  const NT = 9, tPared = tex(pared); tPared.wrapS = T.RepeatWrapping; tPared.repeat.x = NT;
  const mPared = new T.Mesh(new T.PlaneGeometry(L * NT, ALTO), new T.MeshBasicMaterial({ map: tPared, toneMapped: false })); mPared.position.set(0, ALTO / 2 - .6, ZP); S.add(mPared);
  const sombraP = new T.Mesh(new T.PlaneGeometry(L * 6, ALTO), new T.ShadowMaterial({ opacity: .42 })); sombraP.position.set(0, ALTO / 2, ZP + .01); sombraP.receiveShadow = true; S.add(sombraP);

  // encimera de acero cepillado, su canto y el mueble
  const acero = lienzo(1024, 768, (g, w, h) => {
    g.fillStyle = '#8f8b84'; g.fillRect(0, 0, w, h); sem = 5;
    for (let i = 0; i < 2600; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.055)'; const l = 200 + azar() * 700, x = azar() * w, y = azar() * h; g.fillRect(x, y, l, 1); g.fillRect(x - w, y, l, 1); }
    g.globalCompositeOperation = 'multiply'; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#6d6457'); v.addColorStop(.3, '#a79c8b'); v.addColorStop(1, '#8b8478'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'screen'; g.save(); g.translate(w / 2, h * .52); g.scale(1, .62); const d = g.createRadialGradient(0, 0, 10, 0, 0, w * .5); d.addColorStop(0, 'rgba(255,232,190,.72)'); d.addColorStop(.5, 'rgba(255,214,150,.3)'); d.addColorStop(1, 'rgba(255,205,140,0)'); g.fillStyle = d; g.fillRect(-w, -h, w * 2, h * 2); g.restore();
  });
  const ZF = 1.62, tAcero = tex(acero); tAcero.wrapS = T.RepeatWrapping; tAcero.repeat.x = NT;
  const mesa = new T.Mesh(new T.PlaneGeometry(L * NT, ZF - ZP), new T.MeshBasicMaterial({ map: tAcero, toneMapped: false })); mesa.rotation.x = -Math.PI / 2; mesa.position.set(0, 0, (ZF + ZP) / 2); S.add(mesa);
  const sombraM = new T.Mesh(new T.PlaneGeometry(L * 6, ZF - ZP), new T.ShadowMaterial({ opacity: .4 })); sombraM.rotation.x = -Math.PI / 2; sombraM.position.set(0, .004, (ZF + ZP) / 2); sombraM.receiveShadow = true; S.add(sombraM);
  const inox = new T.MeshStandardMaterial({ color: '#dfe3e6', metalness: 1, roughness: .22 });
  const canto = new T.Mesh(new T.CylinderGeometry(.06, .06, L * 8, 20, 1), inox); canto.rotation.z = Math.PI / 2; canto.position.set(0, -.06, ZF); S.add(canto);
  const mueble = new T.Mesh(new T.PlaneGeometry(L * 8, 2), new T.MeshBasicMaterial({ color: '#15130f' })); mueble.position.set(0, -1.1, ZF - .05); S.add(mueble);
  const zocalo = new T.Mesh(new T.BoxGeometry(L * 8, .16, .03), inox); zocalo.position.set(0, .08, ZP + .03); S.add(zocalo);

  // fotos reales de los equipos
  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  const [fotos, cuadros] = await Promise.all([Promise.all(PASOS.map(p => carga.loadAsync(url('e-' + p.f + '.webp')))), Promise.all(['m-taller', 'm-t', 'm-estudio', 'm-t', 'm-flash'].map(f => carga.loadAsync(url(f + '.webp'))))]);
  try { await document.fonts.load('800 120px Raleway'); } catch (e) {}
  const equipos = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const G = new T.Group(), a = PASOS[i].alto, w = a * t.image.width / t.image.height;
    const geo = new T.PlaneGeometry(w, a); geo.translate(0, a / 2, 0);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false })); m.userData.i = i; m.castShadow = true;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    m.position.z = -.12; m.rotation.x = -.05; m.renderOrder = 3;
    // sombra de contacto que sigue la base del equipo
    const c = lienzo(256, 256, (g) => { g.filter = 'blur(9px)'; g.drawImage(t.image, 28, 28, 200, 200); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0d0905'; g.fillRect(0, 0, 256, 256); });
    const so = new T.Mesh(new T.PlaneGeometry(w * 1.28, a * 1.28), new T.MeshBasicMaterial({ map: tex(c), transparent: true, opacity: .62, depthWrite: false, depthTest: false, toneMapped: false })); so.position.set(.03, a / 2 - .075, -.13); so.renderOrder = 2;
    G.add(m, so);
    // nombre del paso pintado en la pared
    const rot = lienzo(1024, 200, (g, W, H) => { g.font = '800 128px Raleway, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffdc18'; g.fillText(PASOS[i].paso, W / 2, H / 2); g.globalCompositeOperation = 'destination-out'; sem = 40 + i; for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${azar() * .35})`; g.fillRect(azar() * W, azar() * H, 1 + azar() * 4, 1 + azar() * 2); } });
    const ro = new T.Mesh(new T.PlaneGeometry(2.6, 2.6 * 200 / 1024), new T.MeshBasicMaterial({ map: tex(rot), transparent: true, toneMapped: false, depthWrite: false })); ro.position.set(0, 2.32, ZP + .02); ro.renderOrder = 1; G.add(ro);
    S.add(G); return { G, m, ro };
  });

  // lámparas negras de estudio
  const perfil = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI / 2; perfil.push(new T.Vector2(.05 + Math.sin(a) * .37, Math.cos(a) * .27)); } perfil.push(new T.Vector2(.425, -.03));
  const gCampana = new T.LatheGeometry(perfil, 48), mFuera = new T.MeshStandardMaterial({ color: '#121110', metalness: .5, roughness: .3, side: T.BackSide }), mDentro = new T.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false });
  const halo = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,236,190,.9)'); d.addColorStop(.25, 'rgba(255,214,140,.34)'); d.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const gMarco = new T.BoxGeometry(.98, .98, .06), mMarco = new T.MeshStandardMaterial({ color: '#0f0e0d', roughness: .4, metalness: .2 });
  const huecos = PASOS.map((_, i) => {
    const G = new T.Group(), la = new T.Group();
    la.add(new T.Mesh(gCampana, mFuera), new T.Mesh(gCampana, mDentro)); const cable = new T.Mesh(new T.CylinderGeometry(.012, .012, 3), mFuera); cable.position.y = 1.75; la.add(cable);
    const h = new T.Mesh(new T.PlaneGeometry(1.5, 1), new T.MeshBasicMaterial({ map: halo, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); h.position.set(0, -.05, .1); la.add(h);
    la.position.set(0, 2.98, .1); equipos[i].G.add(la);
    // cuadros entre paso y paso: su emblema y sus fotos de estudio
    const t = cuadros[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const lado = i % 2 ? .86 : .78;
    const ma = new T.Mesh(gMarco, mMarco); ma.castShadow = true; const f = new T.Mesh(new T.PlaneGeometry(lado, lado), new T.MeshBasicMaterial({ map: t, color: '#cfc3b0', toneMapped: false })); f.position.z = .035; G.add(ma, f); G.position.set(0, 1.72, ZP + .05); S.add(G); return { G, la };
  });

  // bandeja con instrumental de estudio
  const B = new T.Group(); B.position.set(0, .012, 1.0); B.rotation.x = .02; S.add(B);
  const redondo = (w, h, q, o = new T.Shape()) => { const x = -w / 2, y = -h / 2; o.moveTo(x + q, y); o.lineTo(x + w - q, y); o.quadraticCurveTo(x + w, y, x + w, y + q); o.lineTo(x + w, y + h - q); o.quadraticCurveTo(x + w, y + h, x + w - q, y + h); o.lineTo(x + q, y + h); o.quadraticCurveTo(x, y + h, x, y + h - q); o.lineTo(x, y + q); o.quadraticCurveTo(x, y, x + q, y); return o; };
  const WB = 1.86, DB = .92, forma = redondo(WB, DB, .16); forma.holes.push(redondo(WB - .07, DB - .07, .13, new T.Path()));
  const pestana = redondo(WB + .1, DB + .1, .19); pestana.holes.push(redondo(WB - .06, DB - .06, .13, new T.Path()));
  const tumba = g => { g.rotateX(-Math.PI / 2); return g; };
  const borde = new T.Mesh(tumba(new T.ExtrudeGeometry(forma, { depth: .15, bevelEnabled: false, curveSegments: 10 })), inox), labio = new T.Mesh(tumba(new T.ExtrudeGeometry(pestana, { depth: .012, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 10 })), inox); labio.position.y = .15;
  const fondo = new T.Mesh(tumba(new T.ShapeGeometry(redondo(WB - .05, DB - .05, .13))), new T.MeshStandardMaterial({ color: '#a9a69f', metalness: .9, roughness: .42 })); fondo.position.y = .012;
  borde.castShadow = labio.castShadow = true; B.add(borde, labio, fondo);
  const I = new T.Group(); B.add(I);
  const cromo = new T.MeshStandardMaterial({ color: '#f1efec', metalness: 1, roughness: .16 });
  const pg = []; for (let i = 0; i <= 60; i++) { const u = i / 60, gr = u > .22 && u < .8 ? Math.abs(Math.sin(u * 62)) * .012 : 0; pg.push(new T.Vector2(u < .05 || u > .95 ? .05 : .068 - gr, u * .46)); } pg.push(new T.Vector2(.026, .47), new T.Vector2(.02, .68), new T.Vector2(.008, .74));
  const gMango = new T.LatheGeometry(pg, 28);
  for (const [x, z, a] of [[-.7, -.2, .06], [-.72, .0, -.03]]) { const m = new T.Mesh(gMango, cromo); m.rotation.set(0, a, -Math.PI / 2, 'YXZ'); m.position.set(x, .085, z); I.add(m); }
  const tubo = (pts, q) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, q, 10), cromo);
  // pinza de piercing: dos brazos cruzados con sus anillas
  const pi = new T.Group();
  for (const s of [1, -1]) { pi.add(tubo([[-.42, 0, .1 * s], [-.2, .005 * s, .055 * s], [.05, .008 * s, 0], [.3, 0, -.035 * s], [.5, 0, -.012 * s]], .017)); const an = new T.Mesh(new T.TorusGeometry(.072, .017, 10, 32), cromo); an.rotation.x = Math.PI / 2; an.position.set(-.49, 0, .115 * s); pi.add(an); const pu = new T.Mesh(new T.TorusGeometry(.036, .011, 8, 24), cromo); pu.rotation.x = Math.PI / 2; pu.position.set(.53, 0, -.012 * s); pi.add(pu); }
  pi.position.set(.32, .055, -.12); pi.rotation.y = .12; I.add(pi);
  const za = new T.Group(); for (const s of [1, -1]) za.add(tubo([[-.4, 0, 0], [-.2, 0, .035 * s], [.1, 0, .045 * s], [.38, 0, .006 * s]], .014)); za.position.set(.12, .05, .22); za.rotation.y = -.05; I.add(za);
  I.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // líquido y burbujas
  const mLiq = new T.MeshPhysicalMaterial({ color: '#1679d8', transparent: true, opacity: .6, roughness: .06, metalness: 0, depthWrite: false }), liq = new T.Mesh(tumba(new T.ShapeGeometry(redondo(WB - .08, DB - .08, .12))), mLiq); liq.position.y = .125; liq.renderOrder = 5; B.add(liq);
  const NB = 90, bur = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .75 }), NB); bur.renderOrder = 6; bur.frustumCulled = false; B.add(bur);
  sem = 77; const bs = Array.from({ length: NB }, () => ({ x: (azar() - .5) * (WB - .25), z: (azar() - .5) * (DB - .24), f: azar(), q: .008 + azar() * .02 })), O = new T.Object3D();
  // bolsa de esterilizar: papel por detrás, película por delante y testigo que cambia de color
  const WS = 1.72, DS = .8, bolsa = new T.Group(); bolsa.position.y = .02; B.add(bolsa);
  const papel = new T.Mesh(tumba(new T.PlaneGeometry(WS, DS)), new T.MeshStandardMaterial({ color: '#f4f1ea', roughness: .95 })); papel.position.y = .005; papel.receiveShadow = true;
  const dibuja = k => (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(96,178,226,.34)'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(40,128,196,.6)'; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34); g.fillRect(0, 0, 40, H); g.fillRect(W - 58, 0, 44, H);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let x = 6; x < W; x += 12) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 30); g.moveTo(x, H - 30); g.lineTo(x, H - 4); g.stroke(); }
    const c = [[232, 120, 150], [74, 46, 30]].reduce((a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * k))); g.fillStyle = `rgb(${c})`; g.beginPath(); g.roundRect(W - 250, H - 132, 150, 74, 10); g.fill(); g.fillStyle = '#fff'; g.font = '700 30px Raleway, sans-serif'; g.textAlign = 'center'; g.fillText('VAPOR', W - 175, H - 84);
    const b = g.createLinearGradient(0, 0, W, H); for (const [p, a] of [[0, 0], [.3, .05], [.36, .42], [.41, .06], [.66, 0], [.71, .28], [.75, 0], [1, 0]]) b.addColorStop(p, `rgba(255,255,255,${a})`); g.fillStyle = b; g.fillRect(0, 0, W, H);
  };
  const cPel = lienzo(1024, 480, dibuja(0)), tPel = tex(cPel); let kPel = 0;
  const gPel = new T.PlaneGeometry(WS, DS, 40, 20), pp = gPel.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) / WS * 2, v = pp.getY(i) / DS * 2; pp.setZ(i, .16 * Math.pow(Math.max(0, (1 - u ** 4) * (1 - v ** 4)), .6) + Math.sin(u * 9 + v * 4) * .004); } tumba(gPel);
  const peli = new T.Mesh(gPel, new T.MeshBasicMaterial({ map: tPel, transparent: true, depthWrite: false, toneMapped: false })); peli.position.y = .02; peli.renderOrder = 7; bolsa.add(papel, peli);
  // vapor
  const tv = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,250,240,.5)'); d.addColorStop(.5, 'rgba(255,248,235,.17)'); d.addColorStop(1, 'rgba(255,248,235,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const nubes = Array.from({ length: 12 }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tv, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 8; m.userData = { f: i / 12, x: (azar() - .5) * 1.5, q: .5 + azar() * .5 }; S.add(m); return m; });

  const sube = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, vel = 0, posS = 99;
  function coloca() {
    const f = pos - Math.round(pos); tPared.offset.x = tAcero.offset.x = 0; mPared.position.x = mesa.position.x = -f * L;
    equipos.forEach(({ G, ro }, i) => { const d = mod(i - pos + N / 2, N) - N / 2; G.position.x = d * L; ro.material.opacity = Math.max(0, 1 - Math.max(0, Math.abs(d) - .25) * 1.7); });
    huecos.forEach(({ G, la }, i) => { const d = mod(i + .5 - pos + N / 2, N) - N / 2; G.position.x = d * L; la.rotation.z = vel * .05; });
    const p = mod(pos, N), azul = p < 1 ? 1 : p < 2 ? 1 : 0, q = p < 2 ? 1 - sube(1.3, 1.6, p) : sube(4.72, 4.95, p);
    liq.visible = q > .01; liq.position.y = .03 + .095 * q; mLiq.opacity = .62 * q * azul || .62 * q; mLiq.color.set('#1679d8').lerp(new T.Color('#9fd4ea'), p < 2 ? sube(.45, .8, p) : 0); 
    const nb = p < 2 ? sube(.6, .95, p) * (1 - sube(1.25, 1.45, p)) : 0; bur.visible = nb > .01;
    if (bur.visible) { bs.forEach((b, i) => { const t = mod(b.f + reloj * .7, 1); O.position.set(b.x + Math.sin(t * 9 + i) * .01, .05 + t * .1, b.z); O.scale.setScalar(b.q * nb * (.5 + t * .7)); O.updateMatrix(); bur.setMatrixAt(i, O.matrix); }); bur.instanceMatrix.needsUpdate = true; }
    const b = p < 4.4 ? sube(1.55, 1.95, p) : 1 - sube(4.42, 4.72, p); bolsa.visible = b > .01; bolsa.scale.set(Math.max(.01, b), 1, 1); bolsa.position.x = -(1 - b) * WS / 2;
    const k = Math.round(sube(2.6, 3.2, p) * 12) / 12; if (k !== kPel) { kPel = k; dibuja(k)(cPel.getContext('2d'), 1024, 480); tPel.needsUpdate = true; }
    I.position.y = b * .02;
    const va = sube(2.6, 2.95, p) * (1 - sube(3.15, 3.5, p)); nubes.forEach(m => { m.visible = va > .01; if (!m.visible) return; const u = m.userData, t = mod(u.f + reloj * .16, 1); m.position.set((3 - p) * L * 0 + u.x + Math.sin(t * 5 + u.f * 9) * .12, .15 + t * 1.5, .75); m.scale.setScalar(u.q * (.5 + t * 1.2)); m.material.opacity = va * Math.sin(t * Math.PI) * .62; });
    B.position.x = Math.max(-.35, Math.min(.35, -vel * .12)); B.rotation.z = 0;
    pinta(Math.round(pos));
  }
  let cw = 0;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; cw = w; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = 30; cam.position.set(0, movil ? 3.3 : 3.05, movil ? 8.4 : 7.6); cam.lookAt(0, movil ? 1.18 : 1.2, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); posS = 99; despierta();
  }
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function ritmo(s) { // si el equipo va justo, se quitan adornos y algo de resolución, sin llegar a verse borroso
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function vivo() { const p = mod(pos, N); return !lento && ((p > .55 && p < 1.5) || (p > 2.55 && p < 3.5)); }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.2, real), q = quieto(), sv = sinVida(), previo = pos; antes = ms; ritmo(real); if (!sv) reloj += dt;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 5))); if (Math.abs(meta - pos) < .0006) pos = meta;
    vel += ((q ? 0 : Math.max(-3, Math.min(3, (pos - previo) / dt))) - vel) * (1 - Math.exp(-dt * 8)); if (Math.abs(vel) < .003) vel = 0;
    coloca(); if (pos !== posS || vel) { r.shadowMap.needsUpdate = true; posS = pos; } r.render(S, cam);
    if (pos !== meta || vel || (!sv && vivo())) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = m0 - (e.clientX - x0) / Math.min(430, cw * .52); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const c = Math.round(m0);
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); meta = c;
      const t = lanza.intersectObjects(equipos.map(p => p.m))[0]; if (t) { const d = mod(t.object.userData.i - c + 2, N) - 2; if (!d) { location.href = 'producto/' + PASOS[mod(c, N)].s + '.html'; return; } meta = c + d; }
    } else { const d = meta - c; meta = Math.abs(d) < .12 ? c : c + Math.sign(d) * Math.max(1, Math.round(Math.abs(d))); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); coloca(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
