// El hielo de un día. Cada cubito del montón es uno: 40 gramos, así que una máquina de 43 kg deja caer 1.075.
// Las máquinas son las fotos reales de la tienda; solo el hielo y la sala están modelados.
const MAQ = [
  { f: 4713, s: '15kg-24hr-lcd-15-ke-udifri', n: 'Udifri LCD 15 KE', p: 325, kg: 15, h: .44, i: 4713 },
  { f: 4191, s: 'maquina-de-hielo-cubito-macizo-ntf-22kg-24hr', n: 'NTF 1', p: 748.8, kg: 22, h: .69, i: 4191 },
  { f: 4152, s: 'maquina-de-hielo-cubito-macizo-adler-ecp27-a-w-29kg-24hr', n: 'Adler ECP28 A', p: 1131, kg: 25, h: .7, i: 4152 },
  { f: 4198, s: 'maquina-de-hielo-cubito-macizo-itv-44kg-24hr', n: 'ITV Orion 35', p: 1099, kg: 32, h: .77, i: 4198 },
  { f: 4201, s: 'maquina-de-hielo-cubito-macizo-itv-50kg-24hr', n: 'ITV Orion 45', p: 1261, kg: 43, h: .84, i: 4201 },
  { f: 4201, s: 'maquina-de-hielo-cubito-macizo-itv-68kg-24hr', n: 'ITV Orion 75', p: 1598, kg: 62, h: .88, i: 4203 },
  { f: 4204, s: 'maquina-de-hielo-cubito-macizo-fagor-industrial-81kg-24hr', n: 'Fagor FIM-80K', p: 1637.4, kg: 81, h: .88, i: 4204 },
  { f: 4207, s: 'maquina-de-hielo-cubito-macizo-ntf-100kg-24hr', n: 'NTF.17', p: 1711.2, kg: 100, h: .95, i: 4207 },
  { f: 4209, s: 'maquina-de-hielo-cubito-macizo-itv-130kg-24hr', n: 'ITV Orion 135', p: 2572, kg: 134, h: .98, i: 4209 },
  { f: 4151, s: 'maquina-de-hielo-cubito-macizo-infrico-fhc155ahc-155kg-24hr', n: 'Infrico FHC155AHC', p: 2738, kg: 155, h: 1.02, i: 4151 }
];
const NM = MAQ.length, POR_KG = 25, INICIO = 4;
const raiz = document.querySelector('[data-hi]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta, pero lo que se toca responde suave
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
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const euro = v => { const [a, b] = v.toFixed(2).split('.'); return miles(a) + (b === '00' ? '' : ',' + b) + ' €'; };
let actual = INICIO, irA = i => { pinta(i); q$('[data-hi-kg]').textContent = MAQ[actual].kg; };

function pinta(i) {
  i = lim(i, 0, NM - 1); if (i === actual) return; actual = i; const m = MAQ[i], a = q$('[data-hi-anadir]');
  q$('[data-hi-nombre]').textContent = m.n; q$('[data-hi-precio]').textContent = euro(m.p); q$('[data-hi-ver]').href = 'producto/' + m.s + '.html';
  q$('[data-hi-eq]').textContent = 'Como ' + Math.floor(m.kg / 2) + ' bolsas de 2 kg, o ' + miles(m.kg * POR_KG) + ' cubitos de 40 gramos.';
  a.dataset.s = m.s; a.dataset.n = 'Máquina de hielo ' + m.n + ', ' + m.kg + ' kg de hielo al día'; a.dataset.p = m.p; a.dataset.img = 'assets/p/' + m.i + '-0.webp';
  if (!q$('[data-hi-foto]').hidden) { const im = q$('[data-hi-img]'); im.src = 'assets/pieza3d/m-' + m.f + '.webp'; im.alt = 'Máquina de hielo ' + m.n; }
  mandos.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
const mandos = MAQ.map((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.kg; b.setAttribute('aria-label', m.kg + ' kilos al día, ' + m.n); b.setAttribute('aria-pressed', i === actual); b.addEventListener('click', () => irA(i)); q$('[data-hi-mandos]').append(b); return b; });
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(lim(actual + d, 0, NM - 1)); } });
function sinWebgl() { escena.style.display = 'none'; q$('[data-hi-foto]').hidden = false; q$('.hi-txt p').textContent = 'Elige los kilos que gastas y mira qué máquina los fabrica en 24 horas.'; irA = i => { pinta(i); q$('[data-hi-kg]').textContent = MAQ[actual].kg; }; }
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); }); }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 29; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };

// Dónde cae cada cubito: se suelta cerca del centro y rueda cuesta abajo hasta que encuentra sitio, como en un montón de verdad.
const LADO = .034;
async function amontona(total) {
  const G = 200, C = .0125, alt = new Float32Array(G * G), pos = new Float32Array(total * 3), perfil = [], DIR = Array.from({ length: 10 }, (_, k) => [Math.cos(k * Math.PI / 5), Math.sin(k * Math.PI / 5)]);
  const mira = (x, z) => { const i = lim(Math.round(x / C + G / 2), 2, G - 3), j = lim(Math.round(z / C + G / 2), 2, G - 3), c = j * G + i; return (alt[c] * 2 + alt[c - 1] + alt[c + 1] + alt[c - G] + alt[c + G]) / 6; };
  let R = .05, H = LADO;
  for (let k = 0; k < total; k++) {
    if (k % 160 === 159) await respira();
    const a = azar() * 6.2832, d = Math.sqrt(-2 * Math.log(1 - azar() * .98)) * (.02 + R * .4); let x = Math.cos(a) * d, z = Math.sin(a) * d * .92, y = mira(x, z);
    for (let n = 0; n < 70; n++) {
      let bx = 0, bz = 0, by = y - .0125; const g = azar() * .6;
      for (const [u, v] of DIR) { const nx = x + (u * Math.cos(g) - v * Math.sin(g)) * .027, nz = z + (u * Math.sin(g) + v * Math.cos(g)) * .027, h = mira(nx, nz); if (h < by) { by = h; bx = nx; bz = nz; } }
      if (by === y - .0125) break; x = bx; z = bz; y = by;
    }
    const i0 = Math.round(x / C + G / 2), j0 = Math.round(z / C + G / 2), techo = y + LADO * .86;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = i * i + j * j; if (q > 5 || i0 + i < 0 || i0 + i >= G || j0 + j < 0 || j0 + j >= G) continue; const c = (j0 + j) * G + i0 + i, t = techo - q * .0022; if (alt[c] < t) alt[c] = t; }
    pos.set([x, y + LADO * .47, z], k * 3); R += (Math.hypot(x, z) > R ? .05 : -.0015) * (Math.hypot(x, z) - R > 0 ? Math.hypot(x, z) - R : .02); H = Math.max(H, techo);
    if (k % 25 === 0) perfil.push([Math.max(.06, R), H]);
  }
  return { pos, perfil };
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), chico = innerWidth <= 860;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 30); S.background = new T.Color('#0a141b');
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

  // lo que refleja el hielo: un estudio oscuro con ventanas de luz
  {
    const E = new T.Scene(), g = new T.PlaneGeometry(1, 1), luz = (c, k, w, h, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.scale.set(w, h, 1); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    E.background = new T.Color('#1d4358');
    luz('#f3fbff', 13, 5, 1.1, 1.5, 5, 1.5); luz('#e6f6ff', 7, 1.2, 4, -5, 2.4, 1); luz('#bfe6ff', 6, 1.1, 3.4, 4.8, 1.6, -2.4); luz('#ffffff', 5, 2.2, .5, 0, 2.6, 5); luz('#04090d', 1, 9, 9, 0, -3, 0); luz('#8fd0f2', 3, 4, .8, -1, 1.6, -5);
    const P = new T.PMREMGenerator(r); S.environment = P.fromScene(E, .015).texture; P.dispose();
  }
  await respira();

  S.add(new T.HemisphereLight('#cfeaff', '#0b1418', .55));
  const foco = new T.SpotLight('#fff3e2', 46, 9, .56, .75, 1.7); foco.position.set(1.7, 3.1, 2.5); foco.target.position.set(-.1, .1, .1); foco.castShadow = true;
  foco.shadow.mapSize.set(chico ? 1024 : 2048, chico ? 1024 : 2048); foco.shadow.camera.near = 1.2; foco.shadow.camera.far = 7; foco.shadow.bias = -.0007; foco.shadow.normalBias = .006; foco.shadow.radius = 4; S.add(foco, foco.target);
  const contra = new T.DirectionalLight('#8ad0ff', 1.9); contra.position.set(-3, 2.2, -2.2); S.add(contra);

  // pared de azulejo de cocina y suelo de terrazo mojado
  const az = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#1a323f'; g.fillRect(0, 0, w, h); const n = 8, a = w / 4, b = h / n;
    for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) { const l = 27 + azar() * 7, x = i * a + (j % 2) * a / 2; const d = g.createLinearGradient(0, j * b, 0, j * b + b); d.addColorStop(0, `hsl(201,36%,${l + 4}%)`); d.addColorStop(1, `hsl(203,40%,${l - 3}%)`); g.fillStyle = d; for (const o of [0, w]) { g.beginPath(); g.roundRect(x + o + 2.5, j * b + 2.5, a - 5, b - 5, 6); g.fill(); } }
  });
  await respira();
  const azB = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const n = 8, a = w / 4, b = h / n; for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) for (const o of [0, w]) { const x = i * a + (j % 2) * a / 2 + o; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,255,255,${.34 + k * .1})`; g.beginPath(); g.roundRect(x + 1.5 + k * .8, j * b + 1.5 + k * .8, a - 3 - k * 1.6, b - 3 - k * 1.6, 4); g.fill(); } } });
  const tA = tex(az), tB = tex(azB, false); for (const t of [tA, tB]) t.repeat.set(12, 5.4);
  const pared = new T.Mesh(new T.PlaneGeometry(9.6, 3.24), new T.MeshStandardMaterial({ map: tA, bumpMap: tB, bumpScale: .7, roughness: .2, metalness: 0, envMapIntensity: .35 })); pared.position.set(0, 1.62, -1.75); pared.receiveShadow = true; S.add(pared);
  await respira();
  const terrazo = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#26323a'; g.fillRect(0, 0, w, h); const tonos = ['#3f4f59', '#56666f', '#1a242b', '#33444e', '#77848a', '#2c3e48'];
    for (let i = 0; i < 2600; i++) { const x = azar() * w, y = azar() * h, s = 1.5 + azar() ** 3 * 12; g.fillStyle = tonos[azar() * 6 | 0]; g.globalAlpha = .55 + azar() * .4; for (const [ox, oy] of [[0, 0], [w, 0], [0, h]]) { g.beginPath(); for (let k = 0, m = 5; k < m; k++) { const a = k / m * 6.28 + i, q = s * (.7 + ((i * 7 + k * 13) % 10) / 20); g.lineTo(x - ox + Math.cos(a) * q, y - oy + Math.sin(a) * q); } g.fill(); } } g.globalAlpha = 1;
  });
  const tT = tex(terrazo); tT.repeat.set(9, 5);
  const suelo = new T.Mesh(new T.PlaneGeometry(10.8, 6), new T.MeshStandardMaterial({ map: tT, roughness: .33, envMapIntensity: .3, transparent: true, opacity: .8 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, 1.25); suelo.receiveShadow = true; S.add(suelo);
  const acero = new T.MeshStandardMaterial({ color: '#b9c4ca', metalness: .9, roughness: .32 });
  const zocalo = new T.Mesh(new T.BoxGeometry(9.6, .11, .03), acero); zocalo.position.set(0, .055, -1.735); S.add(zocalo);
  await respira();

  // hielo: cubo macizo de cantos redondos, algo más estrecho por arriba, como el que sale de estas máquinas
  const TOTAL = MAQ[NM - 1].kg * POR_KG, { pos, perfil } = await amontona(TOTAL);
  const gC = new T.BoxGeometry(2, 2, 2, 3, 3, 3); {
    const p = gC.attributes.position, n = gC.attributes.normal, K = 7, sg = v => Math.sign(v) * (Math.abs(v) > .9 ? 1 : .74);
    for (let i = 0; i < p.count; i++) { const v = [sg(p.getX(i)), sg(p.getY(i)), sg(p.getZ(i))], l = (Math.abs(v[0]) ** K + Math.abs(v[1]) ** K + Math.abs(v[2]) ** K) ** (1 / K), u = v.map(q => q / l), e = 1 - .09 * (u[1] + 1), m = u.map(q => Math.sign(q) * Math.abs(q) ** (K - 1)), L = Math.hypot(...m); p.setXYZ(i, u[0] * e, u[1], u[2] * e); n.setXYZ(i, m[0] / L, m[1] / L, m[2] / L); }
    const ai = new Float32Array(TOTAL); for (let i = 0; i < TOTAL; i++) ai[i] = i; gC.setAttribute('aI', new T.InstancedBufferAttribute(ai, 1));
  }
  const U = { uN: { value: 0 }, uW: { value: 1 }, uB: { value: 1 }, uR: { value: 1 }, uH: { value: 1 }, ojo: { value: new T.Vector3() } };
  const cae = `
      float llega = clamp((uN - aI) / uW, 0., 1.);
      vec3 sube = vec3(0., .85 * (1. - llega * llega), 0.) * uB;
      sube.xz = -instanceMatrix[3].xz * .62 * (1. - llega) * uB;
      transformed = position * smoothstep(0., mix(1., .16, uB), llega) + (transpose(mat3(instanceMatrix)) * sube) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);`;
  const mH = new T.MeshStandardMaterial({ color: '#cfe6f0', roughness: .09, metalness: 0, envMapIntensity: 1.15 });
  mH.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float aI; uniform float uN, uW, uB, uR, uH; uniform vec3 ojo; varying float vHondo; varying vec3 vDentro, vRayo; varying mat3 vGiro; varying float vTono;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${cae}
      vec3 sitio = (instanceMatrix * vec4(position, 1.)).xyz; float piel = uH * pow(max(0., 1. - length(sitio.xz) / uR), 1.5);
      vHondo = smoothstep(.075, -.012, piel - sitio.y) ; vDentro = position; vTono = fract(aI * .61803);
      float tam = length(instanceMatrix[0].xyz); vGiro = mat3(instanceMatrix) / tam; vRayo = transpose(vGiro) * (sitio - ojo);`);
    sh.fragmentShader = `varying float vHondo; varying vec3 vDentro, vRayo; varying mat3 vGiro; varying float vTono;
      // el rayo entra en el cubito, rebota en sus caras y sale: por eso se ven los cantos y el fondo partido, como en el hielo de verdad
      vec3 carasal(vec3 p, vec3 d, out vec3 n) { vec3 t = (sign(d) * .97 - p) / (sign(d) * max(abs(d), 1e-3)); float m = min(t.x, min(t.y, t.z)); n = -sign(d) * (m == t.x ? vec3(1., 0., 0.) : m == t.y ? vec3(0., 1., 0.) : vec3(0., 0., 1.)); return p + d * max(m, 0.); }
` + sh.fragmentShader.replace('#include <opaque_fragment>', `
      #ifdef ENVMAP_TYPE_CUBE_UV
      vec3 haciaOjo = normalize(vViewPosition), ny = normalize(sign(vDentro) * pow(abs(vDentro), vec3(6.)) + 1e-4), rayo = normalize(vRayo);
      vec3 onda = vec3(sin(vDentro.y * 5. + vTono * 40.), sin(vDentro.z * 4. + vTono * 23.), sin(vDentro.x * 5. + vTono * 31.)) * .07;
      vec3 d1 = refract(rayo, normalize(ny + onda), .765), n1, n2, n3; if (dot(d1, d1) < .01) d1 = rayo;
      vec3 p1 = carasal(vDentro * .96, d1, n1), s1 = refract(d1, normalize(n1 + onda * 1.4), 1.3); float largo = length(p1 - vDentro);
      vec3 luz = vec3(0.);
      vec3 d2 = reflect(d1, n1), p2 = carasal(p1 * .999, d2, n2), s2 = refract(d2, normalize(n2 + onda), 1.3); if (dot(s2, s2) < .01) s2 = reflect(d2, n2);
      vec3 l2 = textureCubeUV(envMap, vGiro * s2, .06).rgb;
      if (dot(s1, s1) > .01) luz = textureCubeUV(envMap, vGiro * s1, .05).rgb * .8 + l2 * .2; else luz = l2 * .9;
      largo += dot(s1, s1) > .01 ? 0. : length(p2 - p1);
      luz *= exp(-largo * vec3(.42, .15, .08));
      float canto = pow(1. - clamp(dot(normal, haciaOjo), 0., 1.), 3.);
      vec3 mc = vDentro - d1 * dot(vDentro, d1); float nube = smoothstep(.85, .05, length(mc)) * (.35 + .65 * vTono);
      float arista = smoothstep(.62, .95, max(min(abs(vDentro.x), abs(vDentro.y)), max(min(abs(vDentro.y), abs(vDentro.z)), min(abs(vDentro.x), abs(vDentro.z)))));
      vec3 blanco = vec3(.86, .97, 1.04) * reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
      outgoingLight = reflectedLight.directSpecular * 1.3 + reflectedLight.indirectSpecular * .9 + luz * vec3(.6, .74, .82) + blanco * (.2 + nube * .75 + arista * .5) + vec3(.75, .92, 1.) * canto * .22;
      outgoingLight *= mix(vec3(.2, .36, .46), vec3(1.), vHondo);
      #endif
      #include <opaque_fragment>`);
  };
  const mD = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  mD.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute float aI; uniform float uN, uW, uB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + cae); };
  const monton = new T.Group(), hielo = new T.InstancedMesh(gC, mH, TOTAL); hielo.castShadow = hielo.receiveShadow = true; hielo.customDepthMaterial = mD; hielo.frustumCulled = false;
  { const O = new T.Object3D(); for (let i = 0; i < TOTAL; i++) { if (i % 900 === 899) await respira(); const y = pos[i * 3 + 1], ras = y < LADO; O.position.set(pos[i * 3], y, pos[i * 3 + 2]); O.rotation.set(ras ? entre(-.06, .06) + (azar() > .5 ? Math.PI / 2 : 0) : entre(-3, 3), azar() * 6.28, ras ? entre(-.06, .06) : entre(-3, 3)); O.scale.setScalar(LADO / 2 * entre(.94, 1.1)); O.updateMatrix(); hielo.setMatrixAt(i, O.matrix); } }
  monton.add(hielo); S.add(monton);
  if (!chico) { const espejo = new T.InstancedMesh(gC, mH, TOTAL); espejo.instanceMatrix = hielo.instanceMatrix; espejo.scale.y = -1; espejo.frustumCulled = false; monton.add(espejo); }
  await respira();

  // máquinas: su foto recortada, su sombra y su reflejo en el suelo
  const carga = new T.TextureLoader(), unicas = {}; await Promise.all(MAQ.map(m => unicas[m.f] = unicas[m.f] || carga.loadAsync(new URL('./m-' + m.f + '.webp', import.meta.url).href)));
  for (const k in unicas) { const t = unicas[k] = await unicas[k]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; }
  const mancha = tex(lienzo(256, 128, (g) => { g.scale(1, .5); const d = g.createRadialGradient(128, 128, 20, 128, 128, 126); d.addColorStop(0, 'rgba(0,5,9,.85)'); d.addColorStop(.6, 'rgba(0,5,9,.5)'); d.addColorStop(1, 'rgba(0,5,9,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }));
  const maqs = MAQ.map((q, i) => {
    const t = unicas[q.f], w = q.h * t.image.width / t.image.height, G = new T.Group(), g = new T.PlaneGeometry(w, q.h); g.translate(0, q.h / 2, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false })); m.castShadow = true; m.renderOrder = 5; m.userData.i = i;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const ge = g.clone(); ge.setAttribute('color', new T.Float32BufferAttribute([1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, .85, 1, 1, 1, .85], 4));
    const e = new T.Mesh(ge, new T.MeshBasicMaterial({ map: t, transparent: true, vertexColors: true, toneMapped: false, side: T.DoubleSide, depthWrite: false })); e.scale.y = -1; e.renderOrder = -2;
    const o = new T.Mesh(new T.PlaneGeometry(w * 1.3, w * .62), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(0, .004, -.03); o.renderOrder = 2;
    G.add(m, e, o); S.add(G); return { G, m, e, o, w };
  });
  await respira();

  let f = INICIO, meta = INICIO, vel = 0, N = 0, ritmo = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, movil = chico, kgV = -1;
  const claro = new T.Color('#ffffff'), fondo = new T.Color('#3d5564');
  const kilos = v => { v = lim(v, 0, NM - 1); const i = Math.min(NM - 2, Math.floor(v)); return mez(MAQ[i].kg, MAQ[i + 1].kg, v - i); };
  function coloca() {
    const MX = movil ? .3 : .78, MZ = movil ? -.55 : -.12;
    maqs.forEach(({ G, m, e, o }, i) => {
      const d = i - f, a = Math.abs(d); G.visible = a < 2.6; if (!G.visible) return;
      G.position.set(MX + (d > 0 ? d * (movil ? .8 : .86) : d * (movil ? .85 : .98)), 0, MZ - Math.min(1.25, suave(0, 1.3, a) * .85 + Math.max(0, a - 1) * .3)); G.rotation.y = lim(-d * .1, -.2, .2) + (cam.position.x - G.position.x) * .03;
      const l = 1 - suave(.1, 1, a); m.material.color.copy(fondo).lerp(claro, l); e.material.color.copy(m.material.color); const op = 1 - suave(1.9, 2.5, a); m.material.opacity = op; e.material.opacity = op; o.material.opacity = op; m.renderOrder = 6 - Math.round(a);
    });
    pinta(Math.round(f)); const k = Math.round(kilos(f)); if (k !== kgV) { kgV = k; q$('[data-hi-kg]').textContent = k; }
  }
  function camara() {
    const g = (f / (NM - 1) - .5) * -.26 + lim(vel, -4, 4) * .012, c = movil ? [0, .39, -.05] : [.02, .5, 0], D = movil ? 4.75 : 4.9;
    cam.position.set(c[0] + Math.sin(g) * D, movil ? 1.62 : 1.28, c[2] + Math.cos(g) * D); cam.lookAt(...c);
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); movil = innerWidth <= 860;
    cam.aspect = w / h; cam.fov = movil ? lim(2 * Math.atan(.94 / 4.75 / cam.aspect) * 57.3, 20, 34) : lim(24 * Math.max(1, 1.5 / cam.aspect), 20, 34);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .125, h * .02, w, h);
    monton.position.set(movil ? -.1 : -.32, 0, movil ? .42 : .3); cam.updateProjectionMatrix(); coloca(); camara(); r.shadowMap.needsUpdate = true; despierta();
  }
  function hieloA(n, dt) { // n cubitos en el suelo; los que acaban de salir aún van por el aire
    const v = dt ? (n - N) / dt : 0; ritmo += (v - ritmo) * (dt ? 1 - Math.exp(-dt * 9) : 1); if (Math.abs(ritmo) < 6) ritmo = 0; N = n;
    U.uN.value = N; U.ojo.value.copy(cam.position).sub(monton.position); U.uB.value = ritmo < 0 ? 0 : 1; U.uW.value = Math.max(1, ritmo > 0 ? ritmo * .4 : -ritmo * .1);
    const k = lim((N - (ritmo > 0 ? U.uW.value : 0)) / 25, 0, perfil.length - 1.001), i = Math.floor(k), a = perfil[i], b = perfil[i + 1]; U.uR.value = mez(a[0], b[0], k - i) * 1.12; U.uH.value = mez(a[1], b[1], k - i);
  }
  let sombra = -1, turno = 0;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.05, real), q = quieto(), previo = f; antes = ms; mideRitmo(real);
    f += (meta - f) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - f) < .0006) f = meta;
    const v = q ? 0 : (f - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .003 || q) vel = 0;
    const nn = kilos(f) * POR_KG, tope = q ? 1e9 : dt * 2600; hieloA(N + lim(nn - N, -tope, tope), q ? 0 : dt); coloca(); camara();
    const estado = f + N * 10 + ritmo; if (estado !== sombra && (!lento || ++turno % 2 || f === meta)) { r.shadowMap.needsUpdate = true; sombra = estado; }
    r.render(S, cam); if (f !== meta || vel || ritmo || Math.abs(nn - N) > .01) despierta(); else antes = 0;
  }
  // si el equipo va justo, las sombras se rehacen la mitad de veces; la nitidez no baja de 1,5 y los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, NM - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = f; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .2, 78, 190), -.35, NM - .65); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(maqs.filter(k => k.G.visible).map(k => k.m))[0];
      if (t) { if (t.object.userData.i === actual) { location.href = 'producto/' + MAQ[actual].s + '.html'; return; } meta = t.object.userData.i; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .9, -1.6, 1.6) : 0; let g = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 40 && g === Math.round(m0)) g -= Math.sign(dx); meta = lim(g, 0, NM - 1); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  f = meta = actual; hieloA(sinVida() ? kilos(f) * POR_KG : 120, 0); // al llegar, el hielo de la primera máquina cae delante de ti
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .15 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
