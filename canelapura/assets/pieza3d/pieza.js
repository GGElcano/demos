// Tablao de feria giratorio. Los vestidos son las fotos reales de la tienda; solo el escenario está modelado.
const VESTIDOS = [
  ['pandora', 'Pandora', 624], ['venus', 'Venus', 503], ['selene', 'Selene', 426],
  ['victoria', 'Victoria', 505], ['atenea', 'Atenea', 441], ['diana', 'Diana', 477],
  ['medea', 'Medea', 467], ['cibeles', 'Cibeles', 469], ['jacaranda', 'Jacaranda', 473]
];
const raiz = document.querySelector('[data-tb]');
const escena = raiz.querySelector('[data-escena]');
const N = VESTIDOS.length, PASO = Math.PI * 2 / N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = () => {};

function pintaFicha(i) {
  actual = ((i % N) + N) % N;
  const v = VESTIDOS[actual];
  const nombre = raiz.querySelector('[data-tb-nombre]');
  if (nombre.textContent === v[1]) return;
  nombre.textContent = v[1];
  raiz.querySelector('[data-tb-precio]').textContent = v[2] + ' €';
  raiz.querySelector('[data-tb-ver]').href = 'producto/' + v[0] + '.html';
}
raiz.querySelectorAll('[data-tb-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.tbPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-tb-foto]').hidden = false;
  raiz.querySelector('.tb-txt p').textContent = 'Pasa de un vestido a otro con los botones y mira su nombre y su precio.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c;
}
// azar con semilla: el escenario sale siempre igual
let sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0b1f1a'); S.fog = new T.Fog('#0b1f1a', 11, 21);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => {
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };

  // luces: foco cálido de frente, relleno verde suave y un baño sobre la cortina
  S.add(new T.HemisphereLight('#ffe9c8', '#1a3029', .75));
  const foco = new T.SpotLight('#ffe2b4', 190, 24, .5, .7, 1.8);
  foco.position.set(3.4, 6.6, 7.2); foco.target.position.set(0, .2, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 3; foco.shadow.camera.far = 18; foco.shadow.bias = -.0006; foco.shadow.radius = 5;
  S.add(foco, foco.target);

  // suelo de albero
  const albero = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#bd8a42'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,222,160,.16)' : 'rgba(84,48,14,.17)'; const s = .6 + azar() * 2.2; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  const suelo = new T.Mesh(new T.CircleGeometry(16, 64), new T.MeshStandardMaterial({ map: tex(albero, 7, 7), roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.42; suelo.receiveShadow = true; S.add(suelo);

  // cortina de terciopelo con pliegues
  const cg = new T.CylinderGeometry(7, 7, 6.4, 560, 1, true, Math.PI * .5, Math.PI), cp = cg.attributes.position, luzC = [];
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), z = cp.getZ(i), a = Math.atan2(z, x), k = 1 + (Math.sin(a * 58) * .5 + Math.sin(a * 23 + 1) * .3) * .034;
    // luz ya calculada en los vértices: tres baños cálidos desde arriba y sombra en los pliegues
    const u = a - Math.PI * 1.5, alt = (cp.getY(i) + 3.2) / 6.4;
    let l = .1 + .1 * alt; for (const q of [-.72, 0, .72]) l += Math.exp(-(((u - q + (u < -Math.PI ? Math.PI * 2 : 0)) / (.2 + (1 - alt) * .16)) ** 2)) * (.22 + .5 * alt);
    l *= .62 + .38 * Math.sin(a * 58 + .9) + .14 * Math.sin(a * 23 + 1.7);
    l = Math.max(.05, l); luzC.push(.05 * l, .27 * l, .17 * l);
    cp.setX(i, x * k); cp.setZ(i, z * k);
  }
  cg.setAttribute('color', new T.Float32BufferAttribute(luzC, 3));
  const cortina = new T.Mesh(cg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false }));
  cortina.position.y = 2.6; S.add(cortina);

  // guardamalleta de la caseta: rayas y ondas
  const ondas = lienzo(2048, 384, (g, w, h) => {
    const n = 16, p = w / n;
    for (let i = 0; i < n; i++) {
      g.save(); g.beginPath(); g.moveTo(i * p, 0); g.lineTo((i + 1) * p, 0); g.lineTo((i + 1) * p, 278);
      g.arc((i + .5) * p, 278, p / 2, 0, Math.PI); g.closePath(); g.clip();
      g.fillStyle = i % 2 ? '#a92730' : '#f1e6cf'; g.fillRect(i * p, 0, p, h);
      g.lineWidth = 15; g.strokeStyle = '#d2a24a'; g.beginPath(); g.arc((i + .5) * p, 278, p / 2, 0, Math.PI); g.stroke(); g.restore();
    }
  });
  const onda = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 1.425, 128, 1, true, Math.PI * .5, Math.PI),
    new T.MeshBasicMaterial({ map: tex(ondas, 2, 1), color: '#a58f74', alphaTest: .5, side: T.BackSide, fog: false }));
  onda.position.y = 3.96; S.add(onda);

  // tablao: tarima de madera y canto de lunares
  const tablao = new T.Group(); S.add(tablao);
  const tarima = lienzo(2048, 2048, (g, w, h) => {
    const n = 22, a = h / n;
    for (let i = 0; i < n; i++) {
      let x = -azar() * 700;
      while (x < w) {
        const l = 620 + azar() * 520, t = 27 + azar() * 5, lum = 27 + azar() * 10;
        g.fillStyle = `hsl(${t},50%,${lum}%)`; g.fillRect(x, i * a, l, a);
        for (let k = 0; k < 24; k++) { g.strokeStyle = `rgba(${azar() > .5 ? '40,18,4' : '225,160,90'},${.04 + azar() * .1})`; g.lineWidth = .8 + azar() * 2; const y = i * a + azar() * a; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + azar() * 9 - 4, x + l * .6, y + azar() * 9 - 4, x + l, y); g.stroke(); }
        g.fillStyle = 'rgba(16,6,1,.75)'; g.fillRect(x + l - 2, i * a, 4, a); x += l;
      }
      g.fillStyle = 'rgba(16,6,1,.75)'; g.fillRect(0, i * a, w, 4);
    }
  });
  const RT = 3;
  const tapa = new T.Mesh(new T.CircleGeometry(RT, 128), new T.MeshStandardMaterial({ map: tex(tarima), roughness: .48, metalness: .02 }));
  tapa.rotation.x = -Math.PI / 2; tapa.receiveShadow = true; tablao.add(tapa);
  const lunares = lienzo(256, 128, (g, w, h) => {
    g.fillStyle = '#a3202a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6ecd9';
    for (const [x, y] of [[64, 34], [192, 34], [0, 94], [128, 94], [256, 94]]) { g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); }
  });
  const canto = new T.Mesh(new T.CylinderGeometry(RT, RT, .4, 128, 1, true), new T.MeshStandardMaterial({ map: tex(lunares, 24, 1), roughness: .7 }));
  canto.position.y = -.21; canto.receiveShadow = true; tablao.add(canto);
  const laton = new T.MeshStandardMaterial({ color: '#d9a94e', roughness: .34, metalness: .55, emissive: '#5a3a0c', emissiveIntensity: .5 });
  for (const y of [-.01, -.4]) { const a = new T.Mesh(new T.TorusGeometry(RT + .01, .03, 12, 160), laton); a.rotation.x = Math.PI / 2; a.position.y = y; tablao.add(a); }

  // vestidos: su foto recortada, con un poco de curva y vuelo en la falda al girar
  const uVuelo = { value: 0 }, uT = { value: 0 };
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(VESTIDOS.map(v => carga.loadAsync(new URL('./v-' + v[0] + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(18,6,0,.78)'); d.addColorStop(.55, 'rgba(18,6,0,.4)'); d.addColorStop(1, 'rgba(18,6,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const vuela = sh => {
    sh.uniforms.uVuelo = uVuelo; sh.uniforms.uT = uT;
    sh.vertexShader = 'uniform float uVuelo;uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float bajo = pow(1. - uv.y, 2.2);
      transformed.x *= 1. + abs(uVuelo) * bajo * .16;
      transformed.x -= uVuelo * bajo * .17;
      transformed.x += sin(uv.y * 9. + uT * 3.) * bajo * abs(uVuelo) * .03;
      transformed.y += (abs(uVuelo) * .05 + sin(uv.x * 11. + uT * 4.) * uVuelo * .022) * bajo;`);
  };
  const RV = 2.25, blanco = new T.Color('#ffffff'), fondoV = new T.Color('#9c8a76');
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const alto = 1.78, ancho = alto * t.image.width / t.image.height;
    const g = new T.PlaneGeometry(ancho, alto, 24, 30), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (ancho / 2); p.setZ(k, (1 - u * u) * ancho * .2); }
    g.translate(0, alto / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false, side: T.DoubleSide });
    m.onBeforeCompile = vuela;
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.25, ancho * .72), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = .012; s.renderOrder = -1;
    S.add(malla, s); return { malla, s, m };
  });

  // farolillos de papel en guirnaldas
  const perfil = []; for (let i = 0; i <= 44; i++) { const a = i / 44; perfil.push(new T.Vector2(.035 + Math.sin(a * Math.PI) ** .75 * .155 + Math.sin(i * Math.PI / 2) * .004, -.03 - a * .33)); }
  const gF = new T.LatheGeometry(perfil, 28), gTapa = new T.CylinderGeometry(.05, .05, .03, 16); gTapa.translate(0, -.025, 0);
  const papel = (fondo, dib) => tex(lienzo(512, 256, (g, w, h) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.fillStyle = dib;
    for (let i = 0; i < 6; i++) { const x = (i + .5) * w / 6, y = h / 2; for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4; g.beginPath(); g.ellipse(x + Math.cos(a) * 15, y + Math.sin(a) * 22, 12, 17, 0, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(70,25,0,.12)'; for (let i = 0; i < 22; i++) g.fillRect(0, i * h / 22, w, 3);
  }));
  const colores = [['#fff3dc', '#c42a35'], ['#d2303a', '#ffe9c2'], ['#f3b63f', '#b3232e'], ['#3f9d6d', '#fff0cf']];
  const cuerdas = [[-6, 3.55, -3.4, 0, 3.35, -4.4], [0, 3.35, -4.4, 6, 3.55, -3.4], [-5, 3.3, -.4, .2, 3.42, -1.9], [.2, 3.42, -1.9, 5.4, 3.3, -.4]];
  const puestos = [[], [], [], []], cable = new T.MeshStandardMaterial({ color: '#2a1c10', roughness: 1 });
  cuerdas.forEach(([x0, y0, z0, x1, y1, z1], c) => {
    const pt = t => new T.Vector3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * .38, z0 + (z1 - z0) * t);
    S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => pt(i / 12))), 40, .009, 5), cable));
    for (let i = 0; i < 7; i++) puestos[(i + c) % 4].push({ p: pt((i + .5) / 7), f: azar() * 6, e: .88 + azar() * .28 });
  });
  const faroles = colores.map(([a, b], c) => {
    const t = papel(a, b), m = new T.InstancedMesh(gF, new T.MeshStandardMaterial({ map: t, emissive: '#ffd9a0', emissiveMap: t, emissiveIntensity: .6, roughness: .9, side: T.DoubleSide }), puestos[c].length);
    const k = new T.InstancedMesh(gTapa, laton, puestos[c].length); m.frustumCulled = k.frustumCulled = false; S.add(m, k); return { m, k, l: puestos[c] };
  });
  const O = new T.Object3D(); let vaiven = 0, vVaiven = 0;
  function mueveFaroles(t, brisa) {
    for (const { m, k, l } of faroles) {
      l.forEach((q, i) => {
        O.position.copy(q.p); O.scale.setScalar(q.e);
        O.rotation.set(Math.sin(t * .9 + q.f) * .05 * brisa, q.f, vaiven * (.8 + .2 * Math.sin(q.f)) + Math.sin(t * 1.2 + q.f) * .06 * brisa);
        O.updateMatrix(); m.setMatrixAt(i, O.matrix); k.setMatrixAt(i, O.matrix);
      });
      m.instanceMatrix.needsUpdate = k.instanceMatrix.needsUpdate = true;
    }
  }

  // giro: ang = 0 deja delante el primer vestido
  let ang = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0;
  function coloca() {
    tablao.rotation.y = ang;
    piezas.forEach(({ malla, s, m }, i) => {
      let a = i * PASO + ang; a = Math.atan2(Math.sin(a), Math.cos(a));
      const x = Math.sin(a) * RV, z = Math.cos(a) * RV, f = (Math.cos(a) + 1) / 2;
      malla.position.set(x, .004, z); s.position.x = x; s.position.z = z + .05;
      malla.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z) + Math.sin(a) * .5;
      m.color.copy(fondoV).lerp(blanco, Math.pow(f, 1.6));
    });
    pintaFicha(Math.round(-ang / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860;
    cam.fov = movil ? 31 : 29; cam.position.set(0, 2.35, movil ? 9 : 9.5); cam.lookAt(0, movil ? 1.12 : 1.2, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .15, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real); 
    // en reposo basta con la mitad de cuadros
    if (antes && !arrastra && ang === meta && !vel && real < .03 && !quieto()) { despierta(); return; }
    antes = ms; reloj += dt; mideRitmo(real);
    const q = quieto(), previo = ang;
    if (!arrastra) { if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * 5.2)); if (Math.abs(meta - ang) < .0004) ang = meta; }
    else ang += (meta - ang) * (q ? 1 : 1 - Math.exp(-dt * 22));
    const v = q ? 0 : Math.max(-1, Math.min(1, (ang - previo) / dt / 2.6));
    vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .001) vel = 0;
    for (let k = 0, n = Math.ceil(dt / .02), h = dt / n; k < n; k++) { vVaiven += (-vaiven * 34 - vVaiven * 2.6 + v * 5) * h; vaiven += vVaiven * h; } if (q) vaiven = vVaiven = 0;
    uVuelo.value = vel; uT.value = reloj;
    mueveFaroles(reloj, q || lento ? 0 : 1); coloca();
    if (ang !== angSombra || vel || velSombra) { r.shadowMap.needsUpdate = true; angSombra = ang; velSombra = vel; }
    r.render(S, cam);
    if (ang !== meta || (!q && (!lento || vel || Math.abs(vVaiven) > .002))) despierta(); else antes = 0;
  }
  // si el equipo va justo, deja quieto lo que no se toca y baja algo la resolución, sin llegar a verse borroso.
  // Los dos primeros segundos no cuentan: ahí se preparan las fotos y las luces y cualquier equipo va a tirones.
  let nR = 0, sR = 0, lento = false, arranque = 0, angSombra = 9, velSombra = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };

  // arrastre con ratón y dedo; un toque sobre un vestido lo trae delante o abre su ficha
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
    meta = m0 + (e.clientX - x0) * 3.4 / Math.min(900, Math.max(420, escena.clientWidth)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const toque = e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6;
    if (toque) {
      const i = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (i >= 0) {
        const de = ((Math.round(-meta / PASO) % N) + N) % N; let d = i - de; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
        if (!d) { location.href = 'producto/' + VESTIDOS[i][0] + '.html'; return; }
        irA(d);
      }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.3, Math.min(1.3, vx * .55)) : 0;
      meta = Math.round((meta + imp) / PASO) * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = -PASO * 2.5; // al llegar, el tablao da su primera vuelta
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
