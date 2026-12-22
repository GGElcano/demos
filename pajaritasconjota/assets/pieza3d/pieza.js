// El espejo del sastre. Las pajaritas son las fotos reales de la tienda; el busto, el traje y el taller son decorado.
const PAJARITAS = [
  ['naranjos', 'Naranjos Azul Marino', 'pajarita-naranjos-azul-marino', 'Desde 19,90 €'],
  ['limones', 'Limones Amarilla', 'pajarita-de-limones-amarilla', 'Desde 19,90 €'],
  ['caballitos', 'Verde Aguamarina con Caballitos de Mar', 'pajarita-caballito-de-mar', 'Desde 19,90 €'],
  ['escocia', 'Floral Burdeos y Dorado Escocia', 'pajarita-escocia', 'Desde 19,90 €'],
  ['lienzo', 'Lienzo Azul', 'pajarita-lienzo-azul', 'Desde 19,90 €'],
  ['corcho', 'Corcho Floral Artesanal', 'pajarita-de-corcho-floral', '23,90 €'],
  ['kyoto', 'Japonesa Verde Kyoto', 'pajarita-japonesa-verde-con-flores-y-detalles-dorados-kyoto', 'Desde 19,90 €'],
  ['cuadros', 'Cuadros Escoceses Roja', 'pajarita-de-cuadros-escoceses-roja', 'Desde 19,90 €'],
  ['mostaza', 'Floral Multicolor Jardín Mostaza', 'pajarita-jardin-mostaza', 'Desde 19,90 €'],
  ['provenza', 'Floral Burdeos y Crema Provenza', 'pajarita-provenza-burdeos', 'Desde 19,90 €']
];
const TRAJES = [['Azul marino', '#1e2d59'], ['Gris', '#80848a'], ['Beige', '#c3ae91'], ['Verde', '#396144'], ['Burdeos', '#71283e'], ['Negro', '#1e1e22']];
const CAB = {"traje":{"n":60533,"i":356742,"pos":0,"nor":363200,"ao":544800,"uv":605336,"idx":847468},"camisa":{"n":18977,"i":109077,"pos":2274436,"nor":2388300,"ao":2445232,"uv":2464212,"idx":2540120},"boton":{"n":588,"i":3024,"pos":2976428,"nor":2979956,"ao":2981720,"uv":2982308,"idx":2984660},"lino":{"n":4400,"i":25740,"pos":2996756,"nor":3023156,"ao":3036356,"uv":3040756,"idx":3058356},"madera":{"n":8640,"i":51264,"pos":3161316,"nor":3213156,"ao":3239076,"uv":3247716,"idx":3282276}};
const raiz = document.querySelector('[data-es]'), escena = raiz.querySelector('[data-escena]');
const N = PAJARITAS.length, PASO = Math.PI * 2 / N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, traje = 0, irA = () => {}, viste = () => {};

function pintaFicha(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  const p = PAJARITAS[i];
  raiz.querySelector('[data-es-nombre]').textContent = p[1];
  raiz.querySelector('[data-es-precio]').textContent = p[3];
  raiz.querySelector('[data-es-ver]').href = 'producto/' + p[2] + '.html';
}
const muestras = TRAJES.map(([n, c], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.title = n;
  b.setAttribute('aria-label', 'Traje ' + n.toLowerCase()); b.setAttribute('aria-pressed', i === 0);
  b.addEventListener('click', () => { traje = i; muestras.forEach((m, k) => m.setAttribute('aria-pressed', k === i)); viste(); });
  raiz.querySelector('[data-es-trajes]').append(b); return b;
});
raiz.querySelectorAll('[data-es-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.esPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-es-foto]').hidden = false; raiz.querySelector('[data-es-trajes]').hidden = true; raiz.querySelector('[data-es-trajes]').style.display = 'none';
  raiz.querySelector('.es-txt p').textContent = 'Pasa de una pajarita a otra con los botones y mira su nombre y su precio.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '900px' });
  cerca.observe(raiz);
}
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const suave = t => t * t * (3 - 2 * t), tope = (v, a, b) => Math.max(a, Math.min(b, v));

async function montar(T) {
  const ruta = f => new URL('./' + f, import.meta.url).href, carga = new T.TextureLoader();
  const [bin, fondo, ...fotos] = await Promise.all([fetch(ruta('busto.bin')).then(x => x.arrayBuffer()), carga.loadAsync(ruta('taller.webp')), ...PAJARITAS.map(p => carga.loadAsync(ruta('b-' + p[0] + '.webp')))]);
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#12191e');
  const cam = new T.PerspectiveCamera(24, 1, 5, 600);

  // taller de fondo: una lámina curva con la estantería de telas desenfocada
  fondo.colorSpace = T.SRGBColorSpace;
  const pared = new T.Mesh(new T.CylinderGeometry(260, 260, 185, 64, 1, true, Math.PI - .84, 1.68), new T.MeshBasicMaterial({ map: fondo, side: T.BackSide, toneMapped: false }));
  fondo.wrapS = T.RepeatWrapping; fondo.repeat.x = -1; fondo.offset.x = 1; pared.position.set(0, 4, 130); S.add(pared);

  // luces: ventana grande a la izquierda, contraluz cálido y relleno
  const cielo = new T.HemisphereLight('#f3f1ec', '#5c5048', 1.55); S.add(cielo);
  const sol = new T.DirectionalLight('#fff2e0', 3.2); sol.position.set(-46, 58, 82); sol.target.position.set(0, -14, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -44, right: 44, top: 34, bottom: -40, near: 20, far: 190 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .12; sol.shadow.radius = 5;
  const contra = new T.DirectionalLight('#ffc98f', 2.6); contra.position.set(62, 34, -46); const frio = new T.DirectionalLight('#a9c6ea', 1.7); frio.position.set(-70, 26, -40);
  S.add(sol, sol.target, contra, frio);

  // tejidos: sarga para el traje, popelín para la camisa, lino para el cuello del busto
  const tela = (w, h, pinta, rep, color) => { const t = new T.CanvasTexture(lienzo(w, h, pinta)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = ani; if (color) t.colorSpace = T.SRGBColorSpace; return t; };
  const sarga = (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = ((x + y) % 8) / 8, v = 214 + Math.sin(k * Math.PI * 2) * 13 + (azar() - .5) * 40, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    } g.putImageData(d, 0, 0);
  };
  const trama = (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 214 + ((x >> 1) + (y >> 1) & 1 ? 18 : -14) + (azar() - .5) * 40, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  };
  const ESC = 200, tS = tela(256, 256, sarga, ESC / 5.2, true), tSb = tela(256, 256, sarga, ESC / 5.2), tP = tela(128, 128, trama, ESC / 2.6), tL = tela(128, 128, trama, ESC / 4.2, true), tLb = tela(128, 128, trama, ESC / 4.2);
  const veta = tela(512, 512, (g, w, h) => {
    g.fillStyle = '#6d3f22'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { g.strokeStyle = azar() > .5 ? 'rgba(34,14,4,.17)' : 'rgba(206,134,78,.13)'; g.lineWidth = .6 + azar() * 3; const y = azar() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + azar() * 22 - 11, w * .6, y + azar() * 22 - 11, w, y); g.stroke(); }
  }, 1, true);
  const comun = { vertexColors: true, side: T.DoubleSide };
  const mTraje = new T.MeshPhysicalMaterial({ ...comun, color: TRAJES[0][1], map: tS, bumpMap: tSb, bumpScale: .45, roughness: .88, sheen: .7, sheenRoughness: .5, sheenColor: '#8fa0c8' });
  const MAT = {
    traje: mTraje,
    camisa: new T.MeshStandardMaterial({ ...comun, color: '#f1f1ef', bumpMap: tP, bumpScale: .35, roughness: .8 }),
    boton: new T.MeshStandardMaterial({ ...comun, color: '#f4f0e8', roughness: .25 }),
    lino: new T.MeshStandardMaterial({ ...comun, color: '#d3c4aa', map: tL, bumpMap: tLb, bumpScale: 1, roughness: .95 }),
    madera: new T.MeshPhysicalMaterial({ ...comun, color: '#8b5230', roughness: .36, clearcoat: .5, clearcoatRoughness: .3 })
  };
  const busto = new T.Group(); S.add(busto);
  for (const k in CAB) {
    const e = CAB[k], g = new T.BufferGeometry(), q = new Int16Array(bin, e.pos, e.n * 3), u = new Int16Array(bin, e.uv, e.n * 2), a = new Uint8Array(bin, e.ao, e.n);
    const p = new Float32Array(e.n * 3), c = new Float32Array(e.n * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * 70;
    for (let i = 0; i < e.n; i++) c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = .2 + .8 * Math.pow(a[i] / 255, .8);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin, e.nor, e.n * 3), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(u, 2, true)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(bin, e.idx, e.i), 1));
    const m = new T.Mesh(g, MAT[k]); m.castShadow = m.receiveShadow = true; busto.add(m);
  }

  // expositor: aro de nogal con pies de latón
  const RA = 34, YA = -30.5, aro = new T.Group(); aro.position.y = YA; S.add(aro);
  const pf = [[-2.6, -.75], [-2.35, -1], [2.35, -1], [2.6, -.75], [2.6, .45], [2.45, .72], [2.1, .85], [-2.1, .85], [-2.45, .72], [-2.6, .45], [-2.6, -.75]].map(([x, y]) => new T.Vector2(RA + x, y));
  veta.repeat.set(14, .5); const gA = new T.LatheGeometry(pf, 200); const nogal = new T.MeshPhysicalMaterial({ map: veta, roughness: .42, clearcoat: .45, clearcoatRoughness: .35, side: T.DoubleSide });
  const mA = new T.Mesh(gA, nogal); mA.castShadow = mA.receiveShadow = true; aro.add(mA);
  const laton = new T.MeshStandardMaterial({ color: '#d8ab5c', roughness: .3, metalness: .5, emissive: '#4a300e', emissiveIntensity: .45 });
  const gPie = new T.LatheGeometry([[0, 0], [1.5, 0], [1.55, .18], [1.3, .4], [.5, .62], [.24, 1], [.2, 3.6], [.34, 3.8], [.34, 4.1], [0, 4.25]].map(([x, y]) => new T.Vector2(x, y)), 32);
  const pies = new T.InstancedMesh(gPie, laton, N); pies.castShadow = true; aro.add(pies);
  const O = new T.Object3D(); for (let i = 0; i < N; i++) { const a = i * PASO; O.position.set(Math.sin(a) * RA, .84, Math.cos(a) * RA); O.updateMatrix(); pies.setMatrixAt(i, O.matrix); }

  // pajaritas: su foto real recortada sobre una superficie con el volumen del lazo (alas, frunce y nudo)
  const AN = 12.6, AL = AN * 576 / 1024, gB = new T.PlaneGeometry(AN, AL, 128, 48), pB = gB.attributes.position;
  for (let i = 0; i < pB.count; i++) {
    const x = pB.getX(i) / (AN / 2), y = pB.getY(i) / (AL / 2), ax = Math.abs(x), medio = .36 + .56 * suave(tope(ax / .95, 0, 1)), v = tope(Math.abs(y) / medio, 0, 1);
    const nudo = 1 - suave(tope((ax - .115) / .035, 0, 1));
    let z = 1.35 * Math.sqrt(1 - v * v * .86) * (.55 + .45 * suave(tope(ax / .5, 0, 1))) - 1.1 * Math.exp(-((y / .13) ** 2)) * Math.exp(-(((ax - .16) / .24) ** 2));
    z = z * (1 - nudo) + (1.25 + .75 * Math.sqrt(1 - Math.min(1, (y / .42) ** 2) * .8) - .25 * (ax / .12) ** 2) * nudo; pB.setZ(i, z - 1.5 * ax * ax);
  }
  gB.computeVertexNormals();
  const blanco = new T.Color('#ffffff'), lejos = new T.Color('#6f665c');
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .35, toneMapped: false, side: T.DoubleSide });
    const malla = new T.Mesh(gB, m); malla.castShadow = true; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    S.add(malla); return { malla, m };
  });

  // el cuello del busto es el destino: al acercarse al frente, la pajarita sube del aro a la camisa
  const CUELLO = new T.Vector3(0, -3.9, 9.6), A = new T.Vector3(), B = new T.Vector3();
  let radio = RA, ang = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, giro = 0;
  function coloca() {
    aro.rotation.y = ang; busto.rotation.y = giro; busto.updateMatrixWorld();
    piezas.forEach(({ malla, m }, i) => {
      let a = i * PASO + ang; a = Math.atan2(Math.sin(a), Math.cos(a));
      const s = suave(tope(1 - Math.abs(a) / (PASO * .5), 0, 1)), f = (Math.cos(a) + 1) / 2;
      A.set(Math.sin(a) * radio, YA + (radio < RA ? 6.6 : 7.4), Math.cos(a) * radio + .6); B.copy(CUELLO).applyMatrix4(busto.matrixWorld);
      malla.position.lerpVectors(A, B, s); malla.position.z += Math.sin(s * Math.PI) * 5;
      malla.rotation.set((1 - s) * -.06 - .1 * s, a * .8 * (1 - s) + giro * s, Math.sin(s * Math.PI) * tope(vel, -1, 1) * .22);
      malla.scale.setScalar((radio < RA ? .84 : 1) * (1 - s) + 1.06 * s);
      m.color.copy(lejos).lerp(blanco, Math.pow(f, 1.5));
    });
    pintaFicha(Math.round(-ang / PASO));
  }
  viste = () => { mTraje.userData.meta = new T.Color(TRAJES[traje][1]); mTraje.sheenColor.set(TRAJES[traje][1]).lerp(blanco, .45); despierta(); };
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860; radio = movil ? 25 : RA; aro.scale.set(radio / RA, movil ? .86 : 1, radio / RA);
    cam.fov = 24; cam.position.set(0, movil ? 6 : 7, movil ? 138 : 152); cam.lookAt(0, movil ? -12.6 : -12.2, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .15, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real), q = quieto();
    antes = ms; reloj += dt; mideRitmo(real);
    const previo = ang;
    if (!arrastra) { if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * 5)); if (Math.abs(meta - ang) < .0004) ang = meta; }
    else ang += (meta - ang) * (q ? 1 : 1 - Math.exp(-dt * 22));
    const v = q ? 0 : tope((ang - previo) / dt / 2.2, -1, 1);
    vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .001) vel = 0;
    // el busto acompaña el gesto: gira hacia donde se arrastra y luego respira muy despacio
    const resto = ang / PASO - Math.round(ang / PASO), quiere = q ? resto * .5 : resto * .75 + vel * .16 + (lento ? 0 : Math.sin(reloj * .5) * .13);
    giro = q ? quiere : giro + (quiere - giro) * (1 - Math.exp(-dt * 6));
    const d = mTraje.userData.meta; let tinte = false;
    if (d) { if (q) mTraje.color.copy(d); else mTraje.color.lerp(d, 1 - Math.exp(-dt * 7)); tinte = Math.abs(mTraje.color.r - d.r) + Math.abs(mTraje.color.g - d.g) + Math.abs(mTraje.color.b - d.b) > .002; if (!tinte) { mTraje.color.copy(d); mTraje.userData.meta = null; } }
    coloca(); r.shadowMap.needsUpdate = !lento || ang !== previo || vel !== 0; r.render(S, cam);
    if (ang !== meta || tinte || vel || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo, el busto deja de respirar y baja algo la resolución, sin verse borroso. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };

  // arrastre con ratón y dedo; un toque sobre una pajarita se la pone al busto o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.malla))[0]; return t ? t.object.userData.i : -1;
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * 2.5 / tope(escena.clientWidth, 420, 900); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (i >= 0) {
        const de = ((Math.round(-meta / PASO) % N) + N) % N; let d = i - de; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
        if (!d) { location.href = 'producto/' + PAJARITAS[i][2] + '.html'; return; }
        irA(d);
      }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? tope(vx * .5, -1.2, 1.2) : 0;
      let k = Math.round((meta + imp) / PASO); const k0 = Math.round(m0 / PASO), dx = e.clientX - x0;
      if (k === k0 && Math.abs(dx) > 34) k = k0 + Math.sign(dx);
      meta = k * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) { ang = PASO * 2; meta = 0; } // al llegar, el aro da una vuelta corta y la primera sube al cuello
  viste(); medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
