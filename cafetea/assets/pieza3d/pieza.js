// La fachada y la barra de Cafetea en 3D, hechas con dos fotos suyas separadas en capas: cada cosa está a su distancia
// (mesa y sillas, pared, rótulo, puerta, mostrador, lámparas) y la foto se proyecta encima desde donde se hizo.
const raiz = document.querySelector('[data-lc]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

const TXT = [
  ['Pasa, la puerta está abierta', 'Esta es la entrada de Rúa Magdalena 78. Arrastra para mirarla de lado a lado y entra hasta la barra.', 'Entrar hasta la barra'],
  ['Ya estás en la barra', 'La máquina Sanremo, los molinos y la pizarra, tal y como están en el local. Arrastra para verla entera.', 'Salir a la calle']
];
let dentro = false, alCambiar = () => {}, alMirar = () => {};
function cambia(v) {
  dentro = v; const t = TXT[+v];
  q$('[data-lc-titulo]').textContent = t[0]; q$('[data-lc-texto]').textContent = t[1]; q$('[data-lc-entrar]').textContent = t[2];
  const im = q$('[data-lc-img]'); im.src = 'assets/pieza3d/' + (v ? 'barra' : 'fachada') + '.jpg'; im.alt = v ? 'La barra de Cafetea, con la máquina de café y la pizarra' : 'Fachada de Cafetea en Rúa Magdalena 78, Ferrol, con la puerta abierta';
  alCambiar();
}
q$('[data-lc-entrar]').addEventListener('click', () => cambia(!dentro));
raiz.querySelectorAll('[data-lc-lado]').forEach(b => b.addEventListener('click', () => alMirar(+b.dataset.lcLado)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); alMirar(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.key === 'Enter') { e.preventDefault(); cambia(!dentro); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-lc-foto]').hidden = false; alCambiar = alMirar = () => {};
  raiz.querySelectorAll('[data-lc-lado]').forEach(b => { b.hidden = true; b.style.display = 'none'; });
  TXT[0][1] = 'Esta es la entrada de Rúa Magdalena 78. Pulsa el botón y pasa hasta la barra.'; TXT[1][1] = 'La máquina Sanremo, los molinos y la pizarra, tal y como están en el local.'; cambia(dentro);
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

// desde dónde se hizo cada foto: sitio de la cámara (en metros), distancia focal y centro (en puntos de la foto)
const CALLE = { c: [0, 0, 3.54], f: 1158, x: 540, y: 423 }, BARRA = { c: [.293, .206, .88], f: 520, x: 512, y: 385 };
const SUELO = -1.535, ACERA = -1.795, FONDO = -3.2;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.autoClear = false; r.setClearColor('#4a4640', 1);
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), cam = new T.PerspectiveCamera(40, 1, .02, 30); cam.matrixAutoUpdate = true;
  const fuera = new T.Scene(), sala = new T.Scene(), uTono = { value: new T.Vector3(1, 1, 1) }, uUno = { value: new T.Vector3(1, 1, 1) };
  const carga = new T.ImageBitmapLoader(); carga.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });
  const trae = async n => {
    const u = new URL('./' + n + '.webp', import.meta.url).href; let t;
    try { t = new T.Texture(await carga.loadAsync(u)); t.flipY = false; } catch (e) { t = await new T.TextureLoader().loadAsync(u); }
    t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = ani; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  };
  const VS = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const FS = 'precision highp float;varying vec3 vW;uniform sampler2D map;uniform vec3 uC;uniform vec3 uF;uniform vec4 uCaja;uniform vec3 uTono;uniform vec3 uTinte;' +
    'void main(){float k=uF.x/max(uC.z-vW.z,.02);vec2 p=vec2(uF.y+(vW.x-uC.x)*k,uF.z-(vW.y-uC.y)*k);vec2 u=(p-uCaja.xy)/(uCaja.zw-uCaja.xy);' +
    'vec4 c=texture2D(map,vec2(u.x,1.-u.y));if(c.a<.004)discard;gl_FragColor=vec4(c.rgb*uTono*uTinte,c.a);}';
  let orden = 0;
  const material = (foto, map, caja, tinte = [1, 1, 1]) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    uniforms: { map: { value: map }, uC: { value: new T.Vector3(...foto.c) }, uF: { value: new T.Vector3(foto.f, foto.x, foto.y) }, uCaja: { value: new T.Vector4(...caja) }, uTono: foto === BARRA ? uTono : uUno, uTinte: { value: new T.Vector3(...tinte) } } });
  // un paño por sus cuatro esquinas; se pintan de lejos a cerca, en el orden en que se ponen
  const pano = (S, m, a, b, c, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([...a, ...b, ...c, ...d]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new T.Mesh(g, m); o.renderOrder = orden++; o.frustumCulled = false; S.add(o); return o; };
  const frontal = (S, m, x0, y0, x1, y1, z) => pano(S, m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  // pone un recorte de la foto de pie, a la distancia z
  const dePie = (S, foto, map, caja, z, tinte) => { const k = (foto.c[2] - z) / foto.f, X = p => foto.c[0] + (p - foto.x) * k, Y = p => foto.c[1] + (foto.y - p) * k; return frontal(S, material(foto, map, caja, tinte), X(caja[0]), Y(caja[3]), X(caja[2]), Y(caja[1]), z); };
  const liso = (S, a, b, c, d, col) => { const o = pano(S, new T.ShaderMaterial({ vertexShader: 'attribute vec3 color;varying vec3 vC;void main(){vC=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}', depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true }), a, b, c, d);
    o.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(col.flatMap(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255))), 3)); return o; };

  const NOM = ['muro', 'tablero', 'letras', 'silla1', 'mesa', 'silla2', 'hoja', 'fondo', 'lampara', 'mostrador', 'sala', 'tapa', 'frente', 'o-planta', 'o-molino2', 'o-molino', 'o-maquina', 'o-cestas', 'o-tpv', 'o-campana', 'o-estante', 'o-lampara1', 'o-lampara2'];
  const X = {}; await Promise.all(NOM.map(async n => { X[n] = await trae(n); })); await respira();

  // ---- la calle. Primero lo que se ve por la puerta
  {
    const S = fuera, cf = [480, 190, 1250, 600], mf = material(CALLE, X.fondo, cf), TE = 1.0;
    frontal(S, mf, -1.2, -1.2, 4.6, TE, FONDO); pano(S, mf, [-1.2, TE, FONDO], [4.6, TE, FONDO], [4.6, TE, 0], [-1.2, TE, 0]);
    dePie(S, CALLE, X.lampara, [796, 200, 866, 380], -1.87);
    const mm = material(CALLE, X.mostrador, [430, 500, 1250, 960]); pano(S, mm, [-1, SUELO, -1.22], [3.4, SUELO, -1.22], [3.4, SUELO, 0], [-1, SUELO, 0]); frontal(S, mm, -.4, SUELO, 2.9, -.3, -1.22);
    // el grueso del muro en el hueco de la puerta
    const x0 = .431, x1 = 1.407, yb = SUELO, yt = .669, g = -.15;
    liso(S, [x0, yb, 0], [x0, yb, g], [x0, yt, g], [x0, yt, 0], ['#8f8a86', '#b98a4e', '#d9ad6a', '#a9a6a8']);
    liso(S, [x1, yb, 0], [x1, yb, g], [x1, yt, g], [x1, yt, 0], ['#a7a3a6', '#c79a5e', '#e0b473', '#b4b1b5']);
    liso(S, [x0, yt, 0], [x1, yt, 0], [x1, yt, g], [x0, yt, g], ['#8b888e', '#8b888e', '#c39a5c', '#c39a5c']);
    // la hoja de la puerta, abierta hacia dentro
    const h = u => [1.407 - .131 * u, -.25 * u], [ha, hz] = h(-.12), [la, lz] = h(1.42);
    pano(S, material(CALLE, X.hoja, [910, 210, 1012, 926]), [la, -1.7, lz], [ha, -1.7, hz], [ha, .8, hz], [la, .8, lz]);
    const mu = material(CALLE, X.muro, [0, 0, 1080, 1080]); pano(S, mu, [-2.6, ACERA, 0], [2.6, ACERA, 0], [2.6, ACERA, 1.1], [-2.6, ACERA, 1.1]); frontal(S, mu, -2.6, ACERA, 2.6, 1.9, 0);
    await respira();
    // el rótulo, separado de la pared, con su canto y las letras en relieve
    const z = .045, k = (CALLE.c[2] - z) / CALLE.f, P = (x, y, zz) => [(x - 540) * k, (423 - y) * k, zz], A = P(123, 533, z), B = P(576, 533, z), C = P(575.5, 346.5, z), D = P(119, 337, z), at = v => [v[0], v[1], 0];
    liso(S, A, D, at(D), at(A), ['#3a4048', '#545c66', '#454c55', '#2c3137']); liso(S, B, C, at(C), at(B), ['#3a4048', '#545c66', '#454c55', '#2c3137']);
    liso(S, D, C, at(C), at(D), ['#6d757f', '#6d757f', '#565d66', '#565d66']); liso(S, A, B, at(B), at(A), ['#272b30', '#272b30', '#1d2024', '#1d2024']);
    pano(S, material(CALLE, X.tablero, [119, 347, 575, 532]), A, B, C, D);
    [[.052, .5], [.058, .58], [.064, .66], [.07, .74], [.076, 1]].forEach(([zz, t]) => { const cj = [130, 366, 570, 508], kk = (CALLE.c[2] - z) / CALLE.f, m = material({ ...CALLE, c: CALLE.c }, X.letras, cj, [t, t, t * 1.02]); dePieZ(S, m, cj, kk, zz); });
    dePie(S, CALLE, X.silla2, [530, 752, 692, 1080], .2); dePie(S, CALLE, X.silla1, [78, 774, 306, 1080], .4); dePie(S, CALLE, X.mesa, [320, 720, 560, 1080], .44);
  }
  // las letras conservan su tamaño en cada capa del relieve: se proyectan desde el plano del rótulo
  function dePieZ(S, m, cj, kk, zz) { m.uniforms.uC.value.z = CALLE.c[2] + zz - .045; const Xp = p => (p - 540) * kk, Yp = p => (423 - p) * kk; frontal(S, m, Xp(cj[0]), Yp(cj[3]), Xp(cj[2]), Yp(cj[1]), zz); }
  await respira();
  // ---- la barra
  {
    const S = sala, m = material(BARRA, X.sala, [0, 0, 1024, 768]), xi = -2.66, xd = 3.377, te = 1.09, z1 = -.2;
    pano(S, m, [xi, te, FONDO], [xd, te, FONDO], [xd, te, z1], [xi, te, z1]); pano(S, m, [xi, SUELO, FONDO], [xd, SUELO, FONDO], [xd, SUELO, z1], [xi, SUELO, z1]);
    pano(S, m, [xi, SUELO, FONDO], [xi, SUELO, z1], [xi, te, z1], [xi, te, FONDO]); pano(S, m, [xd, SUELO, FONDO], [xd, SUELO, z1], [xd, te, z1], [xd, te, FONDO]); frontal(S, m, xi, SUELO, xd, te, FONDO);
    const L = (n, c, z) => dePie(S, BARRA, X[n], c, z);
    L('o-lampara1', [638, 192, 708, 374], -1.57); L('o-lampara2', [788, 192, 862, 374], -1.57);
    const TM = -.625, tp = material(BARRA, X.tapa, [0, 560, 1024, 650]); pano(S, tp, [-1.9, TM, -1.62], [2.3, TM, -1.62], [2.3, TM, -.86], [-1.9, TM, -.86]);
    const fr = material(BARRA, X.frente, [0, 590, 1024, 768]); frontal(S, fr, -1.55, SUELO, 1.95, -.5, -.94);
    L('o-molino2', [84, 450, 152, 612], -1.12); L('o-estante', [786, 502, 948, 602], -1.27); L('o-tpv', [608, 506, 680, 582], -1.32); L('o-molino', [150, 400, 230, 610], -1.1);
    L('o-campana', [660, 544, 762, 606], -1.12); L('o-maquina', [214, 412, 508, 624], -1.0); L('o-cestas', [498, 540, 632, 618], -1.02); L('o-planta', [74, 460, 172, 626], -.98);
  }
  await respira();
  // fundido entre las dos
  const rt = new T.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: false }), velo = new T.Scene(), mVelo = new T.ShaderMaterial({ uniforms: { map: { value: rt.texture }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D map;uniform float a;void main(){gl_FragColor=vec4(texture2D(map,u).rgb,a);}', transparent: true, depthTest: false, depthWrite: false });
  const mv = new T.Mesh(new T.PlaneGeometry(2, 2), mVelo); mv.frustumCulled = false; velo.add(mv);

  let W = 1, H = 1, s = 0, ms = 0, t = 0, mt = 0, arrastra = false, tocada = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false;
  const eje = new T.Vector3(0, 1, 0);
  // encuadre: qué trozo de cada foto se ve, y cómo se corre al mirar a un lado
  function encuadre(foto, w0, h0, cx, cy, corre) { const a = W / H; let w = w0, h = w0 / a; if (h > h0) { h = h0; w = h0 * a; } return { w: w / 2 / foto.f, h: h / 2 / foto.f, x: (cx + s * corre * (w0 - w) / 2 - foto.x) / foto.f, y: (foto.y - cy(h)) / foto.f }; }
  function coloca() {
    const e1 = encuadre(CALLE, 1010, 1010, 540, h => lim(610, 32 + h / 2, 1050 - h / 2), .9), e2 = encuadre(BARRA, 930, 690, 505, h => lim(420, 32 + h / 2, 742 - h / 2), .92);
    const p = t < .62 ? suave(0, .62, t) : 1, v = suave(.62, 1, t); // hasta la puerta y, ya dentro, un paso a un lado para verla entera
    const x1 = s * .72 * (1 - p), px = mez(mez(x1, .8, p), BARRA.c[0] + s * .24, v), py = mez(mez(0, .06, p), BARRA.c[1], v), pz = mez(mez(CALLE.c[2], .34, p), BARRA.c[2], v);
    const giro = mez(Math.atan2(s * .72, CALLE.c[2]) * .62 * (1 - p), Math.atan2(s * .24, 3.2) * .6, v);
    cam.position.set(px, py, pz); cam.quaternion.setFromAxisAngle(eje, giro);
    const m = { w: mez(e1.w, .62 * Math.min(1, W / H), .5), h: 0, x: .2, y: -.05 }; m.h = m.w * H / W;
    const en = k => mez(mez(e1[k], m[k], p), e2[k], v), w = en('w'), h = w * H / W, n = .02;
    // al mirar de lado, el encuadre compensa el giro para que el centro no se escape
    const cx = en('x') + (1 - p) * -s * .72 / CALLE.c[2] + Math.tan(giro) * (1 - v * .4), cy = en('y');
    cam.projectionMatrix.makePerspective((cx - w) * n, (cx + w) * n, (cy + h) * n, (cy - h) * n, n, 30); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  function dibuja() {
    coloca(); const a = suave(.36, .6, t), c = 1 - suave(.45, .95, t); uTono.value.set(1 + .03 * c, 1 - .13 * c, 1 - .42 * c);
    r.setRenderTarget(null); r.clear();
    if (a < 1) r.render(fuera, cam);
    if (a >= 1) r.render(sala, cam); else if (a > 0) { r.setRenderTarget(rt); r.clear(); r.render(sala, cam); r.setRenderTarget(null); mVelo.uniforms.a.value = a; r.render(velo, cam); }
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; W = w; H = h; r.setSize(w, h, false); const pr = r.getPixelRatio(); rt.setSize(Math.round(w * pr), Math.round(h * pr)); if (visible) dibuja(); despierta();
  }
  function cuadro(ahora) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ahora - antes) / 1000 : .016, q = quieto(), vive = !sinVida() && !tocada && !lento, reposo = !arrastra && s === ms && t === mt;
    if (antes && vive && reposo && real < .03) { despierta(); return; }
    antes = ahora; const dt = Math.min(.05, real); reloj += dt; mideRitmo(real);
    if (vive && !arrastra && !dentro) { ms = Math.sin(reloj * .42) * .5; } // en reposo, un vaivén lento que se para al tocarla
    s += (ms - s) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 4.2))); if (Math.abs(ms - s) < .0005) s = ms;
    if (q) t = mt; else if (t !== mt) { const d = dt / 3; t = mt > t ? Math.min(mt, t + d) : Math.max(mt, t - d); }
    dibuja(); if (s !== ms || t !== mt || vive) despierta(); else antes = 0;
  }
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(d) { if (lento || d > .5) return; if (arranque < 2) { arranque += d; return; } sR += d; if (++nR < 14) return; if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  alCambiar = () => { tocada = true; mt = +dentro; ms = 0; despierta(); };
  alMirar = d => { tocada = true; ms = lim(Math.round((ms + d * .5) * 2) / 2, -1, 1); despierta(); };

  // arrastrar mira de lado a lado; un toque en la puerta, entra
  let x0 = 0, y0 = 0, m0 = 0;
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = tocada = true; x0 = e.clientX; y0 = e.clientY; ms = m0 = s; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; ms = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .42, 150, 420), -1, 1); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && !dentro && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(), v = new T.Vector3((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, .5).unproject(cam).sub(cam.position), k = -cam.position.z / v.z, x = cam.position.x + v.x * k, y = cam.position.y + v.y * k;
      if (x > .43 && x < 1.41 && y > SUELO && y < .67) cambia(true);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida();
  if (!window.__paso) { await Promise.race([Promise.all([r.compileAsync(fuera, cam), r.compileAsync(sala, cam), r.compileAsync(velo, cam)]), new Promise(f => setTimeout(f, 8000))]); for (const n of NOM) { r.initTexture(X[n]); await respira(); } }
  mt = t = +dentro; dibuja(); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
