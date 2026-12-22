// Rotativa de cuatro tintas. Las fotos son las reales de la tienda, separadas en cian, magenta, amarillo y negro;
// cada rodillo descubre su tinta al pasar el papel. Solo la máquina está modelada.
const PRODUCTOS = [
  ['tarjetas-de-empresa-personalizadas', 'Tarjetas de empresa', '11,49'],
  ['revista-personalizada-para-regalar', 'Revista personalizada para regalar', '19,50'],
  ['calendarios-faldilla', 'Calendarios con faldilla', '81,60'],
  ['tarjetas-de-visita-tricapa', 'Tarjetas tricapa', '31,84'],
  ['pulseras-de-tela', 'Pulseras de tela', '22,58'],
  ['tripticos-promocionales', 'Trípticos', '18,40'],
  ['imanes-con-foto-personalizados', 'Imanes con foto', '17,39'],
  ['posavasos', 'Posavasos', '32,91']
];
const raiz = document.querySelector('[data-rt]'), escena = raiz.querySelector('[data-escena]');
const N = PRODUCTOS.length, mod = i => ((i % N) + N) % N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = () => {};

function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i;
  const p = PRODUCTOS[i];
  raiz.querySelector('[data-rt-nombre]').textContent = p[1];
  raiz.querySelector('[data-rt-precio]').textContent = 'Desde ' + p[2] + ' € + IVA';
  raiz.querySelector('[data-rt-ver]').href = 'producto/' + p[0] + '.html';
}
raiz.querySelectorAll('[data-rt-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.rtPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-rt-foto]').hidden = false;
  raiz.querySelector('.rt-txt p').textContent = 'Pasa de un producto a otro con los botones y mira su precio.';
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
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .82;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const FONDO = '#c9dccf', S = new T.Scene(); S.background = new T.Color(FONDO);
  const cam = new T.PerspectiveCamera(32, 1, .1, 80);

  // estudio de luces para los reflejos: dos ventanas largas y un techo claro
  const est = new T.Scene(); est.background = new T.Color('#a9b5ae');
  const panel = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  panel(30, 2.2, 0, 8, .5, 8); panel(30, 3.4, 0, 5, 9, 2.6); panel(30, 3, 0, 6, -7, 1.6); panel(16, 1.2, 0, 6, 8, 5); panel(5, 8, -11, 3, 2, 3); panel(5, 8, 11, 3, 2, 3); panel(30, 30, 0, -9, 0, .22);
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(est, .03).texture; S.environmentIntensity = .8;

  S.add(new T.HemisphereLight('#ffffff', '#a9c4b2', 1.25));
  const sol = new T.DirectionalLight('#ffffff', 2.2); sol.position.set(1.5, 9, 4.6); sol.target.position.set(-3.5, 0, 0); sol.castShadow = true;
  sol.position.x -= 1; const sc = sol.shadow.camera; sc.left = -9.5; sc.right = 7.5; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 22;
  sol.shadow.mapSize.set(2048, 1024); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);

  const PASO = 2.6, ANCHO = 2.4375, SUELO = -2.15, X0 = -11.9, RX = [-9.1, -6.5, -3.9, -1.3], RR = .36;
  const esmalte = new T.MeshPhysicalMaterial({ color: '#0a5a33', roughness: .38, clearcoat: .7, clearcoatRoughness: .22 });
  const oscuro = new T.MeshStandardMaterial({ color: '#17362a', roughness: .6 });
  const acero = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .2, metalness: 1 });
  const mate = new T.MeshStandardMaterial({ color: '#e3e7e5', roughness: .36, metalness: .95 });
  const pon = (g, m, x, y, z, sombra = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; S.add(o); return o; };
  const redondo = (w, h, d, rad) => { // caja de cantos suaves
    const s = new T.Shape(), a = w / 2 - rad, b = h / 2 - rad;
    s.absarc(a, b, rad, 0, Math.PI / 2); s.absarc(-a, b, rad, Math.PI / 2, Math.PI); s.absarc(-a, -b, rad, Math.PI, Math.PI * 1.5); s.absarc(a, -b, rad, Math.PI * 1.5, Math.PI * 2);
    const bi = Math.min(.035, d / 4), g = new T.ExtrudeGeometry(s, { depth: d - bi * 2, bevelSize: bi, bevelThickness: bi, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -d / 2 + bi); return g;
  };
  const rodillo = (rad, largo) => { const p = [[0, -largo / 2], [rad - .03, -largo / 2], [rad, -largo / 2 + .03], [rad, largo / 2 - .03], [rad - .03, largo / 2], [0, largo / 2]].map(q => new T.Vector2(q[0], q[1])); const g = new T.LatheGeometry(p, 72); g.rotateX(Math.PI / 2); return g; };

  // suelo
  const suelo = new T.Mesh(new T.PlaneGeometry(80, 60), new T.ShadowMaterial({ color: '#123322', opacity: .2 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = SUELO; suelo.receiveShadow = true; S.add(suelo);

  // bancada
  const largo = 12, cx = -4.55;
  pon(redondo(largo, .5, ANCHO + .5, .12), esmalte, cx, -.36, 0);
  pon(redondo(largo - .5, 1.7, ANCHO, .1), oscuro, cx, -1.36, 0);
  pon(redondo(2.3, .84, .05, .12), new T.MeshStandardMaterial({ color: '#f4f7f5', roughness: .5 }), 0, -1.2, ANCHO / 2 + .03);
  { const l = await new T.TextureLoader().loadAsync(new URL('../logo.png', import.meta.url).href); l.colorSpace = T.SRGBColorSpace; l.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(1.86, .651), new T.MeshBasicMaterial({ map: l, transparent: true, toneMapped: false })); m.position.set(0, -1.2, ANCHO / 2 + .062); S.add(m); }
  for (const z of [-1, 1]) pon(new T.BoxGeometry(largo - .3, .05, .1), acero, cx, -.085, z * (ANCHO / 2 + .13));

  // grupos de impresión: rodillo de tinta, rodillo de acero, soportes y engranajes
  const giros = [];
  const engranaje = (rad, dientes) => {
    const s = new T.Shape(), n = dientes * 4;
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? rad : rad * .87; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, h = new T.Path(); h.absarc(Math.cos(a) * rad * .52, Math.sin(a) * rad * .52, rad * .19, 0, Math.PI * 2, true); s.holes.push(h); }
    const g = new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 }); return g;
  };
  const gE = engranaje(.4, 22), gT = rodillo(RR, ANCHO + .16), gA = rodillo(.13, ANCHO + .16), gB = rodillo(.075, ANCHO + 1);
  const tapa = new T.CylinderGeometry(.13, .13, .1, 28); tapa.rotateX(Math.PI / 2);
  const zA = ANCHO / 2 + .33;
  const veta = (() => { // la tinta no cubre el rodillo por igual: así se nota que gira
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 512; i++) { const v = .5 + .5 * Math.sin(i * .0736) * Math.sin(i * .0245 + 1); g.fillStyle = `rgba(0,0,0,${.2 * v})`; g.fillRect(i, 0, 1, 64); }
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(250, 0, 3, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; return t;
  })();
  ['#009fe3', '#e5007d', '#ffcf00', '#1b1d1e'].forEach((color, k) => {
    const x = RX[k], tinta = new T.MeshPhysicalMaterial({ color, map: veta, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 });
    const a = pon(gT, tinta, x, RR + .015, 0), b = pon(gA, acero, x - .12, RR * 2 + .12, 0);
    giros.push([a, -1 / RR], [b, 1 / .13]);
    const eje = pon(gB, acero, x, RR + .015, 0); giros.push([eje, -1 / RR]);
    pon(redondo(.7, 1.3, .16, .3), esmalte, x - .04, .42, -zA);
    pon(redondo(.58, .8, .14, .27), esmalte, x, .2, zA);
    const e1 = pon(gE, mate, x, RR + .015, zA + .1); giros.push([e1, -1 / RR]);
    giros.push([pon(tapa, new T.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: 1 }), x, RR + .015, zA + .24), -1 / RR]);
  });

  // rodillo de salida y bobina de papel
  const RS = .34; giros.push([pon(rodillo(RS - .01, ANCHO + .3), acero, 1.62, -RS, 0), -1 / RS]);
  const RB = 1.5, canto = document.createElement('canvas'); canto.width = canto.height = 512; {
    const g = canto.getContext('2d'); g.fillStyle = '#f3f4f0'; g.fillRect(0, 0, 512, 512);
    for (let q = 60; q < 256; q += 2.6) { g.strokeStyle = `rgba(90,105,96,${.1 + .16 * Math.abs(Math.sin(q * 1.7))})`; g.lineWidth = 1; g.beginPath(); g.arc(256 + Math.sin(q) * .8, 256, q, 0, 7); g.stroke(); }
    g.fillStyle = '#b98a56'; g.beginPath(); g.arc(256, 256, 60, 0, 7); g.fill(); g.fillStyle = '#2a2420'; g.beginPath(); g.arc(256, 256, 44, 0, 7); g.fill(); g.fillRect(256, 196, 10, 60);
  }
  const tc = new T.CanvasTexture(canto); tc.colorSpace = T.SRGBColorSpace;
  const blanco = new T.MeshStandardMaterial({ color: '#f6f7f4', roughness: .85 }), lado = new T.MeshStandardMaterial({ map: tc, roughness: .9 });
  const gBo = new T.CylinderGeometry(RB, RB, ANCHO, 96); gBo.rotateX(Math.PI / 2);
  giros.push([pon(gBo, [blanco, lado, lado], X0, -RB - .01, 0), -1 / RB]);

  // el papel continuo, con las fotos separadas en cuatro tintas
  const plancha = await new T.TextureLoader().loadAsync(new URL('./plancha.webp', import.meta.url).href);
  plancha.colorSpace = T.NoColorSpace; plancha.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
  const cam1 = []; // recorrido: x, y, nx, ny, s
  for (let i = 0; i <= 40; i++) { const x = X0 + (1.62 - X0) * i / 40; cam1.push([x, 0, 0, 1, x]); }
  for (let i = 1; i <= 20; i++) { const a = i / 20 * Math.PI; cam1.push([1.62 + Math.sin(a) * RS, -RS + Math.cos(a) * RS, Math.sin(a), Math.cos(a), 1.62 + a * RS]); }
  const pos = [], nor = [], sv = [], idx = [];
  cam1.forEach(([x, y, nx, ny, s], i) => {
    for (const l of [0, 1]) { pos.push(x, y, (l ? -.5 : .5) * ANCHO); nor.push(nx, ny, 0); sv.push(s, l); }
    if (i) { const a = i * 2 - 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  const gP2 = new T.BufferGeometry(); gP2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gP2.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); gP2.setAttribute('aS', new T.Float32BufferAttribute(sv, 2)); gP2.setIndex(idx);
  const uOff = { value: 0 }, mP = new T.MeshLambertMaterial({ color: '#ffffff', toneMapped: false, side: T.DoubleSide });
  mP.envMapIntensity = 0;
  mP.onBeforeCompile = sh => {
    sh.uniforms.uOff = uOff; sh.uniforms.uPl = { value: plancha };
    sh.vertexShader = 'attribute vec2 aS;varying vec2 vS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS;');
    sh.fragmentShader = 'uniform float uOff;uniform sampler2D uPl;varying vec2 vS;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      float u = (vS.x - uOff) / ${PASO.toFixed(2)} + .5, n = floor(u), f = u - n, i = mod(-n, ${N}.);
      vec2 g = vec2(u / 4., vS.y / 2.);
      vec3 foto = textureGrad(uPl, vec2((mod(i, 4.) + f) / 4., 1. - (floor(i / 4.) + 1. - vS.y) / 2.), dFdx(g), dFdy(g)).rgb;
      float ne = (1. - max(foto.r, max(foto.g, foto.b))) * .8;
      vec3 cmy = 1. - foto / (1. - ne);
      vec4 da = smoothstep(vec4(${RX.map(x => x.toFixed(2)).join(',')}), vec4(${RX.map(x => (x + .03).toFixed(2)).join(',')}), vec4(vS.x));
      cmy *= da.xyz; float fin = 1. - da.w;
      vec3 tin = 1. - cmy;
      tin.g *= 1. - cmy.r * .3 * fin; tin.b *= 1. - cmy.y * -.0 - cmy.g * .35 * fin;
      tin *= 1. - ne * da.w;
      diffuseColor.rgb *= pow(tin * vec3(.985, .99, .98), vec3(2.2));`);
  };
  const papel = new T.Mesh(gP2, mP); papel.receiveShadow = true; papel.castShadow = true; S.add(papel);

  // movimiento: off = lo que ha avanzado el papel
  let off = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, porPx = .006;
  const coloca = () => { uOff.value = off; for (const [o, k] of giros) o.rotation.z = off * k; pintaFicha(Math.round(off / PASO)); };
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    if (innerWidth <= 860) { cam.fov = 30; cam.position.set(1.1, 7.6, 6.6); cam.lookAt(-.12, -.25, .12); }
    else { const k = Math.max(1, 1.6 / cam.aspect); cam.fov = 30; cam.position.set(1.5 * k, 7.6 * k, 8.2 * k); cam.lookAt(-1.75, .5, 0); }
    if (innerWidth > 860) cam.setViewOffset(w, h, w * .015, h * .03, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const a = new T.Vector3(-1, 0, 0).project(cam), b = new T.Vector3(1, 0, 0).project(cam); porPx = 2 / Math.max(60, Math.abs(b.x - a.x) * w / 2);
    coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    off += (meta - off) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 24 : 4.6)));
    if (Math.abs(meta - off) < .0006) off = meta;
    coloca(); r.render(S, cam);
    if (off !== meta || arrastra) despierta(); else antes = 0;
  }
  // Si el equipo va justo baja la resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .045) { lento = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) + d) * PASO; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = off;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * porPx * 1.25; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0 / PASO) * PASO;
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObject(papel)[0];
      if (t) { const d = Math.round(-t.point.x / PASO); if (!d) { location.href = 'producto/' + PRODUCTOS[mod(Math.round(meta / PASO))][0] + '.html'; return; } if (d > 0) irA(d); }
    } else {
      const d = meta - m0, imp = performance.now() - ut < 90 && !quieto() ? Math.max(-2.6, Math.min(2.6, vx * 1.6)) : 0;
      let q = Math.round((meta + imp) / PASO), q0 = Math.round(m0 / PASO); if (q === q0 && Math.abs(d) > .4) q += Math.sign(d); // un gesto corto también pasa de producto
      meta = q * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) off = -PASO * 2; // al llegar, la máquina arranca e imprime dos
  r.shadowMap.needsUpdate = true; medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
