// Paleta de pintor giratoria con los tonos de la tienda. Uñas, geles, polvos y botes son sus fotos reales; solo la paleta y la mesa están modeladas.
const TONOS = [ // foto, forma, nombre, tono, precio, ficha
  ['rubber02', 'u', 'Rubber Base', 'Cover 02, 15 ml', 10.88, 'rubber-base-cover-02'],
  ['gel-natural', 'g', 'Gel Trifásico', 'Natural UV/LED, 50 ml', 22.53, 'gel-trifasico-natural-uv-led'],
  ['rubber01', 'u', 'Rubber Base', 'Cover 01, 15 ml', 10.88, 'rubber-base-cover-01'],
  ['polvo-darkpink', 'd', 'Acrylic Powder', 'Dark Pink', 15.03, 'acrylic-powder-dark-pink'],
  ['esmalte01', 'u', 'Esmalte Permanente 4 en 1', 'Nº 01, 15 ml', 15, 'esmalte-permanente-4-en-1-no-01'],
  ['gel-trifasico', 'g', 'Gel Trifásico', 'UV/LED, 50 ml', 22.53, 'gel-trifasico-uv-led'],
  ['rubber04', 'u', 'Rubber Base', 'Cover 04, 15 ml', 10.88, 'rubber-base-cover-04'],
  ['polvo-cover01', 'd', 'Acrílico Cover', '01', 15.03, 'acrilico-cover-01'],
  ['esmalte02', 'u', 'Esmalte Permanente 4 en 1', 'Nº 02, 15 ml', 15, 'esmalte-permanente-4-en-1-no-02'],
  ['gel-milky', 'g', 'Gel Milky White', 'UV/LED, 50 ml', 9.9, 'gel-milky-white-uv-led'],
  ['rubber03', 'u', 'Rubber Base', 'Cover 03, 15 ml', 10.88, 'rubber-base-cover-03'],
  ['polvo-cover02', 'd', 'Acrílico Cover', '02', 15.03, 'acrilico-cover-02'],
  ['esmalte00', 'u', 'Esmalte Permanente 4 en 1', 'Nº 00, 15 ml', 15, 'esmalte-permanente-4-en-1-no-00'],
  ['polvo-pink', 'd', 'Acrylic Powder', 'Pink', 15.03, 'acrylic-powder-pink']
];
// botes del centro y pincel: foto, ancho en la escena, x, z, ficha
const BOTES = [
  ['rubber', 1.42, -.62, -.42, 'rubber-base-cover-02'],
  ['gel', 1.12, .72, -.3, 'gel-trifasico-uv-led'],
  ['polvo', 1.32, .08, .7, 'acrilico-cover-02']
];
const raiz = document.querySelector('[data-pal]'), escena = raiz.querySelector('[data-escena]');
const N = TONOS.length, PASO = Math.PI * 2 / N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const euro = v => v.toLocaleString('es-ES', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
let actual = 0, irA = () => {};

function pintaFicha(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  const t = TONOS[i];
  raiz.querySelector('[data-pal-nombre]').textContent = t[2];
  raiz.querySelector('[data-pal-tono]').textContent = t[3];
  raiz.querySelector('[data-pal-precio]').textContent = euro(t[4]);
  raiz.querySelector('[data-pal-ver]').href = 'producto/' + t[5] + '.html';
}
raiz.querySelectorAll('[data-pal-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.palPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-pal-foto]').hidden = false;
  raiz.querySelector('.pal-txt p').textContent = 'Pasa de un tono a otro con los botones y mira su nombre y su precio.';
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

async function montar(T) {
  const MESA = '#ead9e4';
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color(MESA);
  const cam = new T.PerspectiveCamera(28, 1, .1, 60), PICADO = .66;

  // reflejos de estudio: un cuarto con tres ventanas de luz
  const cuarto = new T.Scene(); cuarto.background = new T.Color('#8d7a88');
  for (const [x, y, z, w, h, l] of [[-5, 6, 2, 5, 3, 9], [5, 5, -4, 3, 4, 6], [0, 7, -5, 7, 1.2, 8]]) {
    const v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(l, l, l), side: T.DoubleSide }));
    v.position.set(x, y, z); v.lookAt(0, 0, 0); cuarto.add(v);
  }
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(cuarto, .03).texture; S.environmentIntensity = .55; pm.dispose();

  S.add(new T.HemisphereLight('#ffffff', '#d9b9cf', .9));
  const sol = new T.DirectionalLight('#fff4ea', 2.3);
  sol.position.set(-4.5, 8, 4.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6.6, right: 6.6, top: 6.6, bottom: -6.6, near: 1, far: 24 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 6; S.add(sol);

  // mesa: solo recoge la sombra, así se funde con el fondo de la sección
  const mesa = new T.Mesh(new T.PlaneGeometry(13, 13, 26, 26), new T.ShadowMaterial({ color: '#5b1a49', opacity: .3 }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.24; mesa.receiveShadow = true; S.add(mesa);

  // la paleta: contorno de pintor con su agujero para el pulgar, lacada en el morado del logo
  const paleta = new T.Group(); S.add(paleta);
  const A0 = 1.35, bulto = (a, c, w) => { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); return Math.exp(-(d / w) * (d / w)); };
  const borde = []; for (let i = 0; i < 72; i++) {
    const a = i / 72 * Math.PI * 2, q = 3 + .78 * bulto(a, A0, .42) - .1 * bulto(a, A0 + .92, .24) + .07 * Math.sin(a * 2 + 1);
    borde.push(new T.Vector2(Math.cos(a) * q, Math.sin(a) * q));
  }
  const forma = new T.Shape(); forma.moveTo(borde[0].x, borde[0].y); forma.splineThru([...borde.slice(1), borde[0]]);
  const hueco = new T.Path(); hueco.absellipse(Math.cos(A0) * 3.24, Math.sin(A0) * 3.24, .2, .32, 0, Math.PI * 2, false, A0); forma.holes.push(hueco);
  const gP = new T.ExtrudeGeometry(forma, { depth: .1, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 8, curveSegments: 14 });
  gP.rotateX(-Math.PI / 2); gP.translate(0, -.16, 0);
  const laca = new T.Mesh(gP, new T.MeshPhysicalMaterial({ color: '#930f71', roughness: .4, clearcoat: 1, clearcoatRoughness: .12 }));
  laca.castShadow = laca.receiveShadow = true; paleta.add(laca);

  // peana central, quieta, con sus botes
  const perfil = [[0, 0], [1.42, 0], [1.46, .02], [1.47, .06], [1.47, .1], [1.45, .14], [1.41, .155], [0, .155]].map(p => new T.Vector2(...p));
  const peana = new T.Mesh(new T.LatheGeometry(perfil, 96), new T.MeshPhysicalMaterial({ color: '#f7dce9', roughness: .5, clearcoat: .6, clearcoatRoughness: .2 }));
  peana.castShadow = peana.receiveShadow = true; S.add(peana);

  const carga = new T.TextureLoader();
  const foto = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [tonos, botes, tPincel] = await Promise.all([Promise.all(TONOS.map(t => foto('t-' + t[0]))), Promise.all(BOTES.map(b => foto('p-' + b[0]))), foto('p-pincel')]);
  const plano = t => new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide });
  const sombraDe = t => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
  // brillo que resbala al girar: solo suma luz, no cambia el color de la foto
  const brillo = t => new T.MeshPhysicalMaterial({ map: t, color: '#000000', roughness: .16, metalness: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: .5 });
  const toca = [];

  const cC = document.createElement('canvas'); cC.width = cC.height = 128; const g2 = cC.getContext('2d'), dg = g2.createRadialGradient(64, 64, 8, 64, 64, 64);
  dg.addColorStop(0, 'rgba(60,8,46,.55)'); dg.addColorStop(.6, 'rgba(60,8,46,.25)'); dg.addColorStop(1, 'rgba(60,8,46,0)'); g2.fillStyle = dg; g2.fillRect(0, 0, 128, 128);
  const tMancha = new T.CanvasTexture(cC);
  BOTES.forEach(([n, ancho, x, z, ficha], i) => {
    const t = botes[i], alto = ancho * t.image.height / t.image.width, g = new T.PlaneGeometry(ancho, alto); g.translate(0, alto / 2, 0);
    const m = new T.Mesh(g, plano(t)); m.position.set(x, .158, z); m.rotation.x = -PICADO * .5; m.castShadow = true; m.customDepthMaterial = sombraDe(t); m.renderOrder = 3 + i;
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.12, ancho * .42), new T.MeshBasicMaterial({ map: tMancha, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.set(x, .16, z - .03); s.renderOrder = 2;
    m.userData.ficha = ficha; toca.push(m); S.add(s, m);
  });
  { // su pincel, tumbado en la mesa
    const l = 2.5, m = new T.Mesh(new T.PlaneGeometry(l, l * tPincel.image.height / tPincel.image.width), plano(tPincel));
    m.rotation.set(-Math.PI / 2, 0, -.42); m.position.set(-2.15, -.225, 3.3); m.userData.ficha = 'pincel-gel'; toca.push(m); S.add(m);
  }

  const RA = 2.24, canto = new T.MeshPhysicalMaterial({ color: '#fbf7fa', roughness: .3, clearcoat: .7 });
  const gD = new T.CircleGeometry(.43, 72), gC = new T.CylinderGeometry(.43, .41, .1, 72); gC.rotateX(Math.PI / 2); gC.translate(0, 0, -.052);
  const piezas = TONOS.map((d, i) => {
    const t = tonos[i], g = new T.Group(); let m;
    if (d[1] === 'u') {
      const h = 1.1, w = h * t.image.width / t.image.height, gu = new T.PlaneGeometry(w, h, 24, 24), p = gu.attributes.position;
      for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (w / 2), v = p.getY(k) / (h / 2); p.setZ(k, .15 - u * u * .085 - v * v * .035); }
      gu.computeVertexNormals(); m = new T.Mesh(gu, plano(t)); const b = new T.Mesh(gu, brillo(t)); b.position.z = .003; b.renderOrder = 7; g.add(b);
    } else {
      m = new T.Mesh(gD, plano(t)); m.position.z = .001; const c = new T.Mesh(gC, canto); c.castShadow = true; g.add(c);
      if (d[1] === 'g') { const b = new T.Mesh(gD, brillo(t)); b.position.z = .004; b.renderOrder = 7; g.add(b); }
    }
    m.renderOrder = 6; m.castShadow = true; m.customDepthMaterial = sombraDe(t); m.userData.i = i; toca.push(m); g.add(m); g.rotation.order = 'YXZ'; S.add(g); return g;
  });

  let ang = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, angSombra = 99;
  function coloca(flota) {
    paleta.rotation.y = ang;
    piezas.forEach((g, i) => {
      let a = i * PASO + ang; a = Math.atan2(Math.sin(a), Math.cos(a));
      let k = Math.max(0, 1 - Math.abs(a) / (PASO * .95)); k = k * k * (3 - 2 * k);
      const q = RA + k * .3; // el tono elegido se levanta y mira a quien compra
      g.position.set(Math.sin(a) * q, (TONOS[i][1] === 'u' ? .01 : .1) + k * (.52 + flota), Math.cos(a) * q);
      g.rotation.set(-Math.PI / 2 + k * .72, a, 0); g.scale.setScalar(1 + k * .5);
    });
    pintaFicha(Math.round(-ang / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860, util = movil ? w : w * .68;
    // la paleta entera (unos 7,4 de ancho y 5,6 de alto en pantalla) cabe siempre
    const tg = Math.tan(cam.fov * Math.PI / 360), dist = Math.max((movil ? 6.5 : 7.7) / (2 * tg * util / h), 6.1 / (2 * tg)) + (movil ? .6 : 1.2);
    cam.position.set(0, Math.sin(PICADO) * dist + .25, Math.cos(PICADO) * dist); cam.lookAt(0, .25, .12);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, w * .155, 0, w, h);
    cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    if (antes && !arrastra && ang === meta && real < .03 && !q) { despierta(); return; } // en reposo basta la mitad de cuadros
    antes = ms; reloj += dt; mideRitmo(real);
    if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 22 : 5.5)));
    if (Math.abs(meta - ang) < .0004) ang = meta;
    const flota = q || lento ? 0 : Math.sin(reloj * 1.5) * .035;
    coloca(flota);
    if (ang !== angSombra || flota) { r.shadowMap.needsUpdate = true; angSombra = ang; }
    r.render(S, cam);
    if (ang !== meta || arrastra || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se para lo que se mueve solo; la nitidez nunca baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .055) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.min(r.getPixelRatio(), Math.max(1, Math.min(devicePixelRatio || 1, 1.5)))); medida(); }
    nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(toca, false)[0]; return t ? t.object.userData : null;
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * 2.8 / Math.min(900, Math.max(380, escena.clientWidth)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const o = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (o && o.ficha) { location.href = 'producto/' + o.ficha + '.html'; return; }
      if (o) {
        const de = ((Math.round(-meta / PASO) % N) + N) % N; let d = o.i - de; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
        if (!d) { location.href = 'producto/' + TONOS[o.i][5] + '.html'; return; }
        irA(d);
      }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.4, Math.min(1.4, vx * .55)) : 0;
      meta = Math.round((meta + imp) / PASO) * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = PASO * 4; // al llegar, la paleta da un giro corto y se para en el primer tono
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
