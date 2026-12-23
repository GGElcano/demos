// La escalada: una montaña con siete campamentos. Cada campamento es un servicio con un trabajo real del estudio;
// las fotos son las suyas y solo el paisaje está modelado (relieve y luz calculados de antemano).
const PARADAS = [
  ['cambium', 'Diseño de logotipos', 'Cambium, carpintería a medida', 'logotipo-cambium'],
  ['solano', 'Identidad visual', 'Silvia Solano, clínica dental', 'identidad-silvia-solano'],
  ['vitnal', 'Diseño de packaging', 'Vitnal, uñas coreanas', 'packaging-vitnal'],
  ['espai', 'Diseño gráfico', 'Espai Vital, centro comercial La Vital', 'diseno-grafico-espai-vital'],
  ['sail', 'Diseño web', 'Sail and Smile, náutica en Valencia', 'web-sail-and-smile'],
  ['divelsa', 'Redes sociales', 'Tien 21 y Euronics', 'redes-tien-21-euronics'],
  ['mayem', 'Marketing digital', 'Miel Mayem, un 63 % más de facturación del canal', 'email-marketing-miel-mayem'],
  [null, 'La cima', 'Este sitio es para tu marca', null]
];
const CITA = 'https://calendly.com/hola-territoriosherpa/30min';
const MAPA = {"cima": [0.2916666666666661, -0.16666666666666696, 5.56416], "c": [[-3.527, 4.226, 1.392, -41.0, 5.82], [-1.401, 5.735, 1.892, -16.0, 6.14], [0.855, 4.419, 2.176, 7.0, 4.62], [1.905, 1.898, 3.001, 38.0, 2.62], [1.534, 0.522, 3.464, 61.0, 1.42], [1.611, -0.399, 4.032, 100.0, 1.34], [1.038, -0.862, 4.512, 133.0, 1.02]]};
const raiz = document.querySelector('[data-mt]'), escena = raiz.querySelector('[data-escena]');
const N = PARADAS.length, INICIO = 2;
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mq.matches || document.documentElement.classList.contains('quieto');
const $ = s => raiz.querySelector(s), pon = (v, a, b) => Math.max(a, Math.min(b, v));
let actual = -1, irA = () => {};
$('[data-mt-ruta]').innerHTML = PARADAS.map(() => '<li></li>').join('');
function pinta(i) {
  if (i === actual) return; actual = i;
  const p = PARADAS[i], v = $('[data-mt-ver]');
  $('[data-mt-serv]').textContent = p[1]; $('[data-mt-nombre]').textContent = p[2];
  v.textContent = p[3] ? 'Ver el trabajo' : 'Reserva tu asesoría'; v.href = p[3] ? 'producto/' + p[3] + '.html' : CITA;
  raiz.querySelectorAll('[data-mt-paso]').forEach(b => { b.disabled = +b.dataset.mtPaso < 0 ? i === 0 : i === N - 1; });
  raiz.querySelectorAll('[data-mt-ruta] li').forEach((l, k) => l.classList.toggle('ya', k <= i));
}
pinta(INICIO);
raiz.querySelectorAll('[data-mt-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mtPaso)));
escena.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { irA(d); e.preventDefault(); } });
function sinWebgl() {
  escena.style.display = 'none'; $('[data-mt-foto]').hidden = false;
  $('[data-mt-ayuda]').textContent = 'Sube o baja con los botones. En cada campamento te espera un servicio con un trabajo ya hecho.';
  pinta(3); irA = d => pinta(pon(actual + d, 0, N - 1)); // la foto de reserva es la del cuarto campamento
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const url = f => new URL('./' + f, import.meta.url).href, movil0 = innerWidth <= 860;
  const carga = new T.TextureLoader();
  const [bin, tMonte, tEmb, ...tFotos] = await Promise.all([
    fetch(url('monte.bin')).then(r => { if (!r.ok) throw Error('relieve'); return r.arrayBuffer(); }), carga.loadAsync(url('monte.webp')), carga.loadAsync(url('emblema.webp')),
    ...PARADAS.filter(p => p[0]).map(p => carga.loadAsync(url('c-' + p[0] + '.webp')))]);
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  for (const t of [tMonte, tEmb, ...tFotos]) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; }
  const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .08, 140);
  const G = 385, L = 16, A = 5.6, D16 = new Uint16Array(bin), [cx, cz] = MAPA.cima;
  const alto = (x, z) => {
    const u = pon((x / L + .5) * (G - 1), 0, G - 1.001), v = pon((z / L + .5) * (G - 1), 0, G - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * G + i;
    return ((D16[q] * (1 - a) + D16[q + 1] * a) * (1 - b) + (D16[q + G] * (1 - a) + D16[q + G + 1] * a) * b) / 60000 * A;
  };
  const SOL = new T.Vector3(.74, .44, .5).normalize();

  // cielo de última hora: azul pizarra arriba, cálido hacia el sol
  const uT = { value: 0 }, uSol = { value: SOL }, NUBE = 1.02;
  const CIELO = `vec3 cielo(vec3 d, vec3 s){ float y = max(d.y, 0.); vec2 h = normalize(d.xz + 1e-5), hs = normalize(s.xz); float c = dot(h, hs) * .5 + .5;
    vec3 bajo = mix(vec3(.40,.50,.68), vec3(.98,.76,.58), pow(c, 2.2)); vec3 medio = mix(vec3(.24,.35,.55), vec3(.52,.58,.72), c); vec3 alto = vec3(.105,.17,.31);
    vec3 k = mix(bajo, medio, smoothstep(0., .22, y)); k = mix(k, alto, smoothstep(.14, .75, y));
    float g = max(dot(d, s), 0.); return k + vec3(1.,.72,.45) * (pow(g, 9.) * .16 + pow(g, 160.) * .35); }`;
  const RUIDO = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float rr(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x), mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 5; k++) { s += a * rr(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;
  const GRANO = `float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
    float r3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float grano(vec3 p){ return r3(p) * .5 + r3(p * 2.3 + 3.1) * .3 + r3(p * 5.1 + 9.7) * .2; }`;
  const FIN = '\n#include <colorspace_fragment>\n';
  const domo = new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uSol },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uSol; ${CIELO} void main(){ gl_FragColor = vec4(pow(cielo(normalize(vP), uSol), vec3(2.2)), 1.); ${FIN} }` }));
  domo.renderOrder = -10; S.add(domo);

  // la montaña, con su luz ya calculada; la niebla se come la base y la distancia
  function relieve(paso) {
    const n = (G - 1) / paso + 1, p = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), ix = new Uint32Array((n - 1) * (n - 1) * 6);
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
      p[k * 3] = (i / (n - 1) - .5) * L; p[k * 3 + 1] = D16[j * paso * G + i * paso] / 60000 * A; p[k * 3 + 2] = (j / (n - 1) - .5) * L;
      uv[k * 2] = i / (n - 1); uv[k * 2 + 1] = 1 - j / (n - 1);
    }
    for (let j = 0, k = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], k); k += 6; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ix, 1));
    g.computeBoundingSphere(); return g;
  }
  const matMonte = lejos => new T.ShaderMaterial({ uniforms: { map: { value: tMonte }, uSol, uT, uLejos: { value: lejos } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 uSol; uniform float uT, uLejos; varying vec2 vUv; varying vec3 vW; ${CIELO} ${RUIDO} ${GRANO}
      void main(){ vec3 c = texture2D(map, vUv).rgb; vec3 v = vW - cameraPosition; float d = length(v); vec3 dir = v / d;
        float cerca = smoothstep(9., 3., d) * (1. - uLejos);
        if (cerca > .01) { vec3 q = vW * vec3(27., 10., 27.); float a = grano(q), b = grano(q + uSol * vec3(.6, .3, .6)), l = dot(c, vec3(.3,.5,.2));
          float roca = smoothstep(.5, .12, l + (a - .5) * .5); c *= 1. + (a - b) * 2.6 * cerca * mix(.55, 1.15, roca); c = mix(c, c * vec3(.62,.6,.62), roca * cerca * .55); c += (1. - roca) * cerca * (a - .45) * .10; }
        c = max(c, 0.) * 1.16;
        vec3 aire = pow(cielo(normalize(vec3(dir.x, abs(dir.y) * .25 + .01, dir.z)), uSol), vec3(2.2));
        float n = fbm(vW.xz * .55 + uT * .012); float base = smoothstep(${NUBE.toFixed(2)} + .38, ${NUBE.toFixed(2)} - .22, vW.y + (n - .5) * .9);
        c = mix(c, aire, 1. - exp(-max(d - 3., 0.) * mix(.02, .034, uLejos))); c = mix(c, mix(aire, vec3(.80,.84,.92), .45), base);
        gl_FragColor = vec4(c, 1.); ${FIN} }` });
  const gMonte = relieve(movil0 ? 2 : 1), monte = new T.Mesh(gMonte, matMonte(0)); S.add(monte);
  const sombra = new T.Mesh(gMonte, new T.ShadowMaterial({ color: '#0c1730', opacity: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sombra.receiveShadow = true; S.add(sombra);
  // cordillera de fondo: el mismo relieve, lejos y tapado por el aire
  const gL = relieve(4), mL = matMonte(1);
  for (const [a, d, e, y] of [[200, 21, .95, -1.5], [238, 27, 1.35, -2.4], [168, 26, 1.2, -2.2], [282, 24, 1.05, -1.8], [322, 29, 1.4, -2.7], [130, 28, 1.25, -2.4], [20, 27, 1.2, -2.5], [75, 30, 1.3, -2.8]]) {
    const m = new T.Mesh(gL, mL), k = a * Math.PI / 180; m.position.set(cx + Math.sin(k) * d, y, cz + Math.cos(k) * d); m.scale.setScalar(e); S.add(m);
  }

  // mar de nubes: capas que se mueven muy despacio
  for (let k = 0; k < 3; k++) {
    const m = new T.Mesh(new T.CircleGeometry(80, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uSol, uK: { value: k } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uT, uK; uniform vec3 uSol; varying vec3 vW; ${CIELO} ${RUIDO}
        void main(){ vec3 v = vW - cameraPosition; float d = length(v); vec3 dir = v / d; vec2 p = vW.xz * .34 + uK * 5.3 + uT * (.008 + .005 * uK);
          float n = fbm(p + fbm(p * 1.7) * .8), s = fbm(p + uSol.xz * .28 + fbm(p * 1.7 + .4) * .8); float a = smoothstep(.36 + .07 * uK, .66 + .07 * uK, n);
          vec3 aire = pow(cielo(normalize(vec3(dir.x, .02, dir.z)), uSol), vec3(2.2)); vec3 c = mix(vec3(.36,.45,.64), vec3(1.,.90,.82), clamp(.55 + (n - s) * 3.2, 0., 1.));
          float l = 1. - exp(-max(d - 6., 0.) * .055); c = mix(c, aire, l); a = mix(a * .85, 1., l * (uK < .5 ? 1. : 0.)); a *= smoothstep(.5, 2.4, d);
          gl_FragColor = vec4(c, a); ${FIN} }` }));
    m.rotation.x = -Math.PI / 2; m.position.y = NUBE - .16 + k * .13; m.renderOrder = 1 + k; S.add(m);
  }

  // luces para lo modelado (postes, tiendas, banderines)
  S.add(new T.HemisphereLight('#b9cdf2', '#8a93a8', 1.5));
  const foco = new T.DirectionalLight('#ffd9b0', 3.1); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024);
  Object.assign(foco.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: .5, far: 9 }); foco.shadow.bias = -.0012; foco.shadow.radius = 4; S.add(foco, foco.target);

  // campamentos
  const madera = new T.MeshStandardMaterial({ color: '#6f4d33', roughness: .85 }), cuerdaM = new T.MeshStandardMaterial({ color: '#e9e2d4', roughness: 1 });
  const lona = new T.MeshStandardMaterial({ color: '#dd6a2c', roughness: .7, emissive: '#ff8a3a', emissiveIntensity: .1, side: T.DoubleSide }), lonaB = new T.MeshStandardMaterial({ color: '#f0e9dc', roughness: .8, side: T.DoubleSide });
  const gPoste = new T.CylinderGeometry(.013, .018, 1, 10), AP = 1.5, HP = 1.006, ALZA = .3;
  const uV = { value: 0 }, onda = sh => { sh.uniforms.uT = uT; sh.uniforms.uV = uV;
    sh.vertexShader = 'uniform float uT, uV;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float q = sin(uv.x * 3.14159); transformed.z += q * (.035 + uV * (.018 * sin(uv.x * 7. - uT * 2.1 + uv.y * 1.6) + .01 * sin(uv.x * 13. - uT * 3.3)));`); };
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const tCima = lienzo(1200, 805, (g, w, h) => { g.fillStyle = '#647796'; g.fillRect(0, 0, w, h); const s = 520; g.drawImage(tEmb.image, (w - s) / 2, (h - s) / 2, s, s); });
  const COL = ['#2f6fb5', '#f4f2ec', '#c8373a', '#3f8f5a', '#e7b83c'];
  const gB = new T.PlaneGeometry(.075, .085, 3, 3), O = new T.Object3D(), banderas = [];
  const inst = COL.map(c => { const m = new T.InstancedMesh(gB, new T.MeshStandardMaterial({ color: c, roughness: .9, side: T.DoubleSide }), 60); m.castShadow = true; m.frustumCulled = false; m.count = 0; S.add(m); return m; });
  function cable(g, a, b, caida, n) {
    const pt = t => new T.Vector3().lerpVectors(a, b, t).add(new T.Vector3(0, -Math.sin(t * Math.PI) * caida, 0));
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => pt(i / 8))), 24, .0035, 5), cuerdaM));
    const ry = Math.atan2(-(b.z - a.z), b.x - a.x);
    for (let i = 0; i < n; i++) { const m = inst[i % 5]; banderas.push({ g, m, i: m.count++, p: pt((i + .7) / (n + .4)), ry, f: azar() * 6 }); }
  }
  const PUNTOS = [...MAPA.c.map(c => ({ x: c[0], z: c[1], f: c[3] * Math.PI / 180, r: c[4] })), { x: cx, z: cz, f: 166 * Math.PI / 180, r: 0 }];
  const paneles = PUNTOS.map((q, i) => {
    q.y = alto(q.x, q.z); const g = new T.Group(); g.position.set(q.x, q.y, q.z); g.rotation.y = q.f; S.add(g);
    const de = new T.Vector3(Math.cos(q.f), 0, -Math.sin(q.f)), fu = new T.Vector3(Math.sin(q.f), 0, Math.cos(q.f));
    const suelo = s => alto(q.x + de.x * s, q.z + de.z * s) - q.y, hs = [suelo(-AP / 2 - .03), suelo(AP / 2 + .03)], yb = Math.max(ALZA, hs[0] + .14, hs[1] + .14); q.yb = yb;
    const tela = new T.PlaneGeometry(AP, HP, 32, 12), m = new T.MeshBasicMaterial({ map: i < N - 1 ? tFotos[i] : tCima, side: T.FrontSide }); m.onBeforeCompile = onda;
    const foto = new T.Mesh(tela, m); foto.position.y = yb + HP / 2; foto.castShadow = true; foto.userData.i = i; g.add(foto);
    const dm = new T.MeshStandardMaterial({ color: '#cfc8ba', side: T.BackSide, roughness: 1 }); dm.onBeforeCompile = onda; const dorso = new T.Mesh(tela, dm); dorso.position.copy(foto.position); g.add(dorso);
    [-1, 1].forEach((s, k) => { const b = hs[k] - .12, t = yb + HP + .1, p = new T.Mesh(gPoste, madera); p.scale.y = t - b; p.position.set(s * (AP / 2 + .03), (t + b) / 2, 0); p.castShadow = true; g.add(p);
      for (const y of [yb + .06, yb + HP - .06]) { const n = new T.Mesh(new T.TorusGeometry(.02, .005, 6, 14), cuerdaM); n.rotation.x = Math.PI / 2; n.position.set(s * (AP / 2 + .03), y, 0); g.add(n); } });
    // banderines desde los postes hasta la nieve
    const v = (s, y, f) => new T.Vector3(s, y == null ? alto(q.x + de.x * s + fu.x * f, q.z + de.z * s + fu.z * f) + .03 - q.y : y, f);
    const w = (s, y, f) => { const x = q.x + de.x * s + fu.x * f, z = q.z + de.z * s + fu.z * f; return new T.Vector3(x, alto(x, z) + .03, z); };
    cable(g, v(-AP / 2 - .03, yb + HP + .08, 0), v(-AP / 2 - 1.15, null, -.25), .16, 9); cable(g, v(AP / 2 + .03, yb + HP + .08, 0), v(AP / 2 + 1.15, null, -.25), .16, 9);
    // tienda de campaña al pie
    if (i < N - 1) {
      let mejor = null; for (const s of [-1.02, 1.02, -.8, .8, -1.25, 1.25]) for (const f of [.15, .4, -.2]) { const p = w(s, null, f), d = Math.hypot(alto(p.x + .15, p.z) - alto(p.x - .15, p.z), alto(p.x, p.z + .15) - alto(p.x, p.z - .15)); if (!mejor || d < mejor.d) mejor = { p, d }; }
      const t = new T.Group(), per = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI / 2; per.push(new T.Vector2(Math.cos(a) * .2 + .0001, Math.sin(a) ** .9 * .15)); }
      const c = new T.Mesh(new T.LatheGeometry(per, 36), lona); c.castShadow = true; t.add(c);
      for (let k = 0; k < 3; k++) { const a = new T.Mesh(new T.TorusGeometry(.2, .004, 6, 28, Math.PI), lonaB); a.scale.y = .765; a.rotation.y = k * Math.PI / 3; t.add(a); }
      const pu = new T.Mesh(new T.CircleGeometry(.062, 20, 0, Math.PI), new T.MeshBasicMaterial({ color: '#ffd89a' })); pu.position.set(0, .012, .197); pu.rotation.x = -.42; pu.scale.y = 1.25; t.add(pu);
      t.position.copy(mejor.p); t.position.y -= .045; t.rotation.y = q.f + (azar() - .5) * .8; S.add(t); q.t = t;
    }
    q.g = g; return foto;
  });

  // la cuerda que une los campamentos, pegada a la nieve
  const tramo = [];
  for (let k = 0; k < N - 1; k++) for (let i = 0; i < 26; i++) {
    const a = PUNTOS[k], b = PUNTOS[k + 1], t = i / 26, f = a.f + (b.f - a.f) * t, ra = Math.hypot(a.x - cx, a.z - cz), rb = Math.hypot(b.x - cx, b.z - cz), rr = ra + (rb - ra) * t, x = cx + Math.sin(f) * rr, z = cz + Math.cos(f) * rr;
    let y = -9; for (const [u, v] of [[0, 0], [.05, 0], [-.05, 0], [0, .05], [0, -.05]]) y = Math.max(y, alto(x + u, z + v)); tramo.push(new T.Vector3(x, y + .02, z));
  }
  const cuerda = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tramo, false, 'centripetal'), 700, .009, 6), new T.MeshStandardMaterial({ color: '#d8432f', roughness: .8 })); S.add(cuerda);

  // nieve en suspensión
  const nN = 240, pN = new Float32Array(nN * 3); for (let i = 0; i < nN * 3; i++) pN[i] = azar();
  const gN = new T.BufferGeometry(); gN.setAttribute('position', new T.BufferAttribute(pN, 3)); const uC = { value: new T.Vector3() }, uPx = { value: 1 };
  const nieve = new T.Points(gN, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uC, uPx },
    vertexShader: 'uniform float uT, uPx; uniform vec3 uC; varying float vA; void main(){ vec3 p = fract(position + vec3(uT * .05, -uT * .022, uT * .026) - uC / 5.); p = (p - .5) * 5. + uC; vec4 v = viewMatrix * vec4(p,1.); vA = smoothstep(.5,1.4,-v.z) * smoothstep(2.6,1.6,length(p-uC)); gl_Position = projectionMatrix * v; gl_PointSize = uPx * .016 / -v.z; }',
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1.,.97,.93, smoothstep(.5,.1,d) * vA * .7); }' })); nieve.frustumCulled = false; nieve.renderOrder = 9; S.add(nieve);

  // cámara: rodea la montaña y sube con la cuerda. t = 0 es el campo base y N-1 la cima
  let t = INICIO, meta = INICIO, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 3, movil = movil0, angSombra = -9;
  const mira = new T.Vector3(), mezcla = (a, b, k) => a + (b - a) * k;
  function coloca() {
    const c = pon(t, 0, N - 1), i = Math.min(N - 2, c | 0), k0 = c - i, k = k0 * k0 * (3 - 2 * k0), a = PUNTOS[i], b = PUNTOS[i + 1];
    const f = mezcla(a.f, b.f, k) + (t - c) * .3, ra = Math.hypot(a.x - cx, a.z - cz), rb = Math.hypot(b.x - cx, b.z - cz), rad = mezcla(ra, rb, k);
    const y = mezcla(a.y + a.yb, b.y + b.yb, k) + HP / 2, lejos = (movil ? 5 : 4.3) + Math.sin(k0 * Math.PI) * .9;
    const x = cx + Math.sin(f) * (rad + lejos), z = cz + Math.cos(f) * (rad + lejos); let yc = y + .12 + Math.sin(k0 * Math.PI) * .35;
    for (let s = 0; s <= lejos - .6; s += .3) { const px = cx + Math.sin(f) * (rad + lejos - s), pz = cz + Math.cos(f) * (rad + lejos - s); yc = Math.max(yc, alto(px, pz) + .28); }
    cam.position.set(x, yc, z); mira.set(cx + Math.sin(f) * rad, y + .22, cz + Math.cos(f) * rad); cam.lookAt(mira); uC.value.copy(cam.position).addScaledVector(mira.clone().sub(cam.position).normalize(), 2.2); domo.position.copy(cam.position);
    const q = Math.abs(t - angSombra) > .001 && PUNTOS[Math.round(c)];
    if (q) { angSombra = t; foco.target.position.set(q.x, q.y + .5, q.z); foco.position.copy(foco.target.position).addScaledVector(SOL, 4.5); r.shadowMap.needsUpdate = true; }
    // cada cartel se despliega al llegar; los demás se quedan como banderas pequeñas en la ladera
    PUNTOS.forEach((p, j) => { const v = Math.max(0, 1 - Math.abs(c - j) * 1.25), e = v * v * (3 - 2 * v); p.g.scale.setScalar(.2 + .8 * e); p.g.updateMatrix(); if (p.t) p.t.scale.setScalar(.45 + .55 * e); });
    pinta(Math.round(c));
  }
  function ondea(q) {
    const w = q ? 0 : 1; uV.value = w;
    for (const b of banderas) { O.position.copy(b.p); O.position.y -= .045; O.scale.setScalar(1); O.rotation.set(Math.sin(reloj * 2.3 + b.f) * .34 * w + .12, b.ry, Math.sin(reloj * 1.7 + b.f * 2) * .08 * w, 'YXZ'); O.updateMatrix(); O.matrix.premultiply(b.g.matrix); b.m.setMatrixAt(b.i, O.matrix); }
    inst.forEach(m => { m.instanceMatrix.needsUpdate = true; });
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860; cam.fov = movil ? Math.min(46, 30 / Math.min(1, cam.aspect) ** .9) : 34;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    uPx.value = h * r.getPixelRatio() / Math.tan(cam.fov * Math.PI / 360) / 2; cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    if (antes && !arrastra && t === meta && real < .03 && !q) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; if (!q) reloj += dt; mideRitmo(real); uT.value = reloj;
    if (q) t = meta; else if (arrastra) t += (meta - t) * (1 - Math.exp(-dt * 16)); else t += (meta - t) * (1 - Math.exp(-dt * 3.6));
    if (Math.abs(meta - t) < .0006) t = meta;
    coloca(); ondea(q); r.render(S, cam);
    if (t !== meta || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo, el aire y los banderines se quedan quietos en reposo y baja algo la resolución, sin llegar a verse borroso.
  // Los dos primeros segundos no cuentan: ahí cualquier equipo va a tirones.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; nieve.visible = false; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = pon(Math.round(meta) + d, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = t; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = pon(m0 - (e.clientX - x0) * 2.1 / pon(escena.clientWidth, 380, 900), -.25, N - .75); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0, base = Math.round(m0);
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const d = lanza.intersectObjects(paneles)[0]; meta = base; if (d) { if (d.object.userData.i === base) { location.href = $('[data-mt-ver]').href; return; } meta = d.object.userData.i; }
    } else meta = pon(Math.abs(dx) > 34 && Math.round(meta) === base ? base - Math.sign(dx) : Math.round(meta), 0, N - 1);
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) t = INICIO - 1; // al llegar se sube un campamento
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mq.addEventListener('change', despierta);
}
