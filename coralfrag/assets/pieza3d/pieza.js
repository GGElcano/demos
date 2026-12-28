// Un trozo de arrecife que se recorre buceando. Las piezas son las fotos reales de la tienda; solo la roca, la arena y el agua están modeladas.
const CORALES = [ // foto, ficha, nombre, precio, alto en la escena, cuánto se mece, cuánto se hunde en la roca
  ['sinularia', 'sinularia-arborescente-pieza-m-l', 'Sinularia arborescente (pieza M-L)', '39,99 €', 1.62, .6, .05],
  ['flexibilis', 'sinularia-flexibilis', 'Sinularia flexibilis', '34,99 €', 1.4, 1, .1],
  ['lunar', 'zoanthus-lunar-eclipse', 'Zoanthus lunar eclipse', '19,99 €', 1.22, 0, .12],
  ['screamers', 'zoanthus-screamers', 'Zoanthus Screamers', '19,99 €', 1.36, 0, .1],
  ['gonio-verde', 'goniopora-verde-pieza', 'Goniopora verde (pieza)', '150 €', 1.24, 1, .1],
  ['gonio-rosa', 'goniopora-rosa-pieza', 'Goniopora rosa (pieza)', '200 €', 1.46, 1, .1],
  ['ancora', 'euphyllia-ancora-xxl', 'Euphyllia ancora XXL', '220 €', 1.08, 1, .1],
  ['acro-verde', 'cf-acropora-verde', 'CF acropora verde', '24,99 €', 1.5, 0, .07],
  ['acro-morada', 'cf-acropora-morada', 'CF acropora morada', '24,99 €', 1.54, 0, .07],
  ['montipora', 'montipora-digitata-morada', 'Montipora digitata Morada', '14,99 €', 1.56, 0, .07],
  ['anemona', 'entacmaea-quadricolor-sunburst', 'Entacmaea quadricolor sunburst', '59,99 €', 1.42, 1, .12],
  ['tridacna', 'tridacna-maxima-blue-5cm', 'Tridacna maxima Blue (5cm)', '74,99 €', 1.5, .25, .06]
];
const N = CORALES.length, SEP = 2.15, X = i => (i - (N - 1) / 2) * SEP;
const raiz = document.querySelector('[data-ar]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta, pero lo que se toca va suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
// la escena se monta a trozos y entre uno y otro la página sigue viva; la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const PRIMERA = 5; // se entra por el centro del arrecife: hay corales a los dos lados
let actual = PRIMERA, destino = () => actual, irA = i => pinta(i);
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const c = CORALES[i];
  q$('[data-ar-nombre]').textContent = c[2]; q$('[data-ar-precio]').textContent = c[3]; q$('[data-ar-ver]').href = 'producto/' + c[1] + '.html';
  if (!q$('[data-ar-foto]').hidden) { const im = q$('[data-ar-img]'); im.src = 'assets/pieza3d/c-' + c[0] + '.webp'; im.alt = c[2]; }
  const zs = [...raiz.querySelectorAll('[data-ar-ir]')]; let z = 0; zs.forEach((b, k) => { if (+b.dataset.arIr <= i) z = k; }); zs.forEach((b, k) => b.setAttribute('aria-pressed', k === z));
}
raiz.querySelectorAll('[data-ar-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.arIr)));
raiz.querySelectorAll('[data-ar-paso]').forEach(b => b.addEventListener('click', () => irA((destino() + +b.dataset.arPaso + N) % N)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); irA((destino() + d + N) % N); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-ar-foto]').hidden = false; irA = pinta;
  q$('.ar-txt p').textContent = 'Pasa de una pieza a otra con los botones y mira su nombre y su precio.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
const hz = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(hz(i, j, k), hz(i + 1, j, k), u), m(hz(i, j + 1, k), hz(i + 1, j + 1, k), u), v), m(m(hz(i, j, k + 1), hz(i + 1, j, k + 1), u), m(hz(i, j + 1, k + 1), hz(i + 1, j + 1, k + 1), u), v), w);
}
const fbm = (x, y, z) => ruido(x, y, z) * .54 + ruido(x * 2.1 + 7, y * 2.1, z * 2.1) * .28 + ruido(x * 4.3, y * 4.3 + 3, z * 4.3) * .18;
// repisas: cada pieza tiene la suya, a distinta altura
const REP = CORALES.map((c, i) => [.02, .34, .1, -.12, .16, .42, .12, .36, .62, .4, .08, -.16][i]);
function repisa(x) { const t = lim(x / SEP + (N - 1) / 2, 0, N - 1), i = Math.min(N - 2, Math.floor(t)); return REP[i] + (REP[i + 1] - REP[i]) * suave(.2, .8, t - i); }
const ZF = 4.2, ZB = -7.5;
function alto(x, z) {
  const L = repisa(x), n = fbm(x * .9 + 40, 5, z * .9 + 40), cr = 1 - Math.abs(2 * ruido(x * .55 + 11, 2, z * .55 + 30) - 1);
  const borde = .95 + (ruido(x * .8 + 3, 9, 1) - .5) * .9, plano = 1 - suave(.35, 1, Math.abs(z + .05));
  let h = L * (1 - suave(borde, borde + .75, z)) + -.92 * suave(borde, borde + .75, z);
  const cima = .75 + 1.5 * fbm(x * .33 + 60, 1, 3) + .5 * cr;
  h += cima * suave(-.75, -2.3, z) * (1 - .8 * suave(-3.8, -7, z));
  const roca = 1 - suave(borde + .3, borde + 1, z);
  h += ((n - .5) * .62 + (cr - .6) * .22) * roca * (1 - plano * .82) + (1 - roca) * (Math.sin(z * 6 + x * 1.1 + n * 7) * .018 + (n - .5) * .16);
  const g1 = 1 - Math.abs(2 * ruido(x * 1.9 + 4, h * .8, z * 1.9 + 8) - 1), g2 = 1 - Math.abs(2 * ruido(x * 4.2 + 14, h * 1.5, z * 4.2 + 2) - 1);
  return h + ((g1 - .55) * .3 + (g2 - .55) * .13) * roca * (1 - plano * .8);
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), AGUA = '#0a4e70';
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60); S.fog = new T.Fog(AGUA, 6.2, 15.5); S.background = new T.Color(AGUA);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const uT = { value: 0 }, uFoco = { value: new T.Vector3() }, uVaiven = { value: 0 }, uVida = { value: 0 };
  await respira();

  // agua abierta: clara arriba, honda abajo
  const fondo = new T.Mesh(new T.PlaneGeometry(70, 26), new T.MeshBasicMaterial({ fog: false, toneMapped: false, depthWrite: false, map: tex(lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#5fd0e6'], [.2, '#2a9cc4'], [.42, '#0f6a93'], [.62, '#0a4a6a'], [1, '#052a3f']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    const l = g.createRadialGradient(w * .5, -30, 10, w * .5, -30, 420); l.addColorStop(0, 'rgba(225,252,255,.7)'); l.addColorStop(1, 'rgba(225,252,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h);
  })) })); fondo.position.set(0, 1.6, -15); fondo.renderOrder = -10; S.add(fondo);

  // red de luz que hace la superficie sobre la roca
  const red = tex(lienzo(192, 192, (g, w, h) => {
    const s = Array.from({ length: 30 }, () => [azar() * w, azar() * h]), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let a = 1e9, b = 1e9; for (const p of s) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); if (dx > w / 2) dx = w - dx; if (dy > h / 2) dy = h - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const v = Math.pow(1 - lim((Math.sqrt(b) - Math.sqrt(a)) / 15, 0, 1), 3) * 255, k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
    } g.putImageData(im, 0, 0);
  }), false);
  await respira();

  S.add(new T.HemisphereLight('#8fdcf5', '#0d2b3c', 1.05));
  const cielo = new T.DirectionalLight('#9fe4ff', 1.15); cielo.position.set(-3, 9, 2); S.add(cielo);
  // el foco del buceador: luz blanca, que es la que devuelve el color
  const foco = new T.SpotLight('#fff1de', 210, 15, .32, .85, 1.7); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 2; foco.shadow.camera.far = 13; foco.shadow.bias = -.0008; foco.shadow.normalBias = .02; foco.shadow.radius = 5; S.add(foco, foco.target);

  // roca viva: gris malva con costra de alga coralina, poros y manchas
  const pinturaRoca = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8b7f7c'; g.fillRect(0, 0, w, h);
    const mancha = (x, y, s, c) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -s || x + ox > w + s || y + oy < -s || y + oy > h + s) continue; const d = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); d.addColorStop(0, c); d.addColorStop(.6, c); d.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = d; g.beginPath(); g.arc(x + ox, y + oy, s, 0, 7); g.fill(); } };
    const cs = ['rgba(140,72,118,.34)', 'rgba(184,104,140,.3)', 'rgba(94,62,104,.34)', 'rgba(170,156,132,.36)', 'rgba(92,104,72,.3)', 'rgba(58,50,56,.34)'];
    for (let i = 0; i < 900; i++) mancha(azar() * w, azar() * h, Math.pow(azar(), 2) * 70 + 5, cs[azar() * 6 | 0]);
    const grumo = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * .785, q = s * entre(.55, 1.2); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
    for (let i = 0; i < 26000; i++) { const s = .7 + Math.pow(azar(), 3) * 5; grumo(azar() * w, azar() * h, s, azar() > .5 ? `rgba(246,226,226,${azar() * .34})` : `rgba(26,16,26,${azar() * .5})`); }
    for (let i = 0; i < 1500; i++) { const x = azar() * w, y = azar() * h, s = 1 + Math.pow(azar(), 3) * 7; grumo(x + 1, y + 1.4, s * 1.25, 'rgba(240,214,216,.3)'); grumo(x, y, s, 'rgba(16,9,18,.72)'); }
  });
  await respira();
  const tRoca = tex(pinturaRoca);
  const tPend = tex(lienzo(1024, 1024, (g, w, h) => {
    const a = pinturaRoca.getContext('2d').getImageData(0, 0, w, h).data, im = g.createImageData(w, h), v = (x, y) => a[((y & 1023) * 1024 + (x & 1023)) * 4 + 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; im.data[k] = 128 + lim((v(x + 1, y) - v(x - 1, y)) * .9, -127, 127); im.data[k + 1] = 128 + lim((v(x, y - 1) - v(x, y + 1)) * .9, -127, 127); im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0);
  }), false); await respira();
  const conRed = m => { // suma la red de luz a lo que mira hacia arriba
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uT, uRed: { value: red }, uPend: { value: tPend } });
      sh.vertexShader = 'varying vec3 vM; varying vec3 vNm;\n' + sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 pM = vec4(transformed, 1.); vec3 nM = objectNormal;
        #ifdef USE_INSTANCING
          pM = instanceMatrix * pM; nM = mat3(instanceMatrix) * nM;
        #endif
        vM = (modelMatrix * pM).xyz; vNm = normalize(mat3(modelMatrix) * nM);`);
      sh.fragmentShader = `uniform float uT; uniform sampler2D uRed, uPend; varying vec3 vM; varying vec3 vNm;
      vec3 pesoTri(){ vec3 w = pow(abs(normalize(vNm)), vec3(5.)); return w / (w.x + w.y + w.z); }
      vec4 tri(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }\n` + sh.fragmentShader
      .replace('#include <map_fragment>', 'vec3 wT = pesoTri(); vec3 pT = vM * .52; vec4 cR = tri(map, pT, wT); diffuseColor *= vec4(cR.rgb * (.4 + 1.5 * cR.g), 1.);')
      .replace('#include <normal_fragment_maps>', `
        vec2 px = texture2D(uPend, pT.zy).rg - .502, py = texture2D(uPend, pT.xz).rg - .502, pz = texture2D(uPend, pT.xy).rg - .502;
        vec3 cuesta = vec3(0., px.y, px.x) * wT.x + vec3(py.x, 0., py.y) * wT.y + vec3(pz.x, pz.y, 0.) * wT.z;
        cuesta = (viewMatrix * vec4(cuesta, 0.)).xyz; normal = normalize(normal - (cuesta - normal * dot(cuesta, normal)) * 3.4);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec2 pr = vM.xz * .34 + vM.y * .12;
        float rd = min(texture2D(uRed, pr + vec2(uT * .017, uT * .011)).r, texture2D(uRed, pr * 1.23 + vec2(.37 - uT * .013, uT * .016)).r);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(.62, 1.5, 1.75) * rd * 1.25 * smoothstep(.25, .95, vNm.y);`);
    }; return m;
  };

  // el arrecife
  {
    const x0 = X(0) - 7.5, x1 = X(N - 1) + 7.5, nx = 720, nz = 150, V = (nx + 1) * (nz + 1), pos = new Float32Array(V * 3), uv = new Float32Array(V * 2), col = new Float32Array(V * 3), ind = new Uint32Array(nx * nz * 6); let q = 0, qi = 0;
    const arena = new T.Color('#e9dcc2'), roca = new T.Color('#ffffff'), honda = new T.Color('#5b5566'), rosa = new T.Color('#d795b8'), k = new T.Color();
    for (let i = 0; i <= nx; i++) {
      if (i % 10 === 9) await respira();
      const x = x0 + (x1 - x0) * i / nx; let largo = 0, ph = 0, pz = 0;
      for (let j = 0; j <= nz; j++) {
        const z = ZF + (ZB - ZF) * j / nz, h = alto(x, z), n = fbm(x * 1.7 + 9, h * 1.7, z * 1.7 + 20); if (j) largo += Math.hypot(h - ph, z - pz); ph = h; pz = z;
        const s = 1 - suave(-1.0, -.62, h); // arena abajo
        pos[q * 3] = x + (ruido(x * 2.3, h * 2.3, z * 2.3) - .5) * .22 * (1 - s); pos[q * 3 + 1] = h; pos[q * 3 + 2] = z + (ruido(x * 2.6 + 50, h * 2.6, z * 2.6) - .5) * .26 * (1 - s); uv[q * 2] = x / 2.3; uv[q * 2 + 1] = largo / 2.3;
        k.copy(roca).lerp(rosa, suave(.5, .72, n) * .75).lerp(honda, suave(.5, .28, n) * .7).lerp(arena, s * .9); const b = .8 + n * .45 + s * .25; col[q * 3] = k.r * b; col[q * 3 + 1] = k.g * b; col[q * 3 + 2] = k.b * b; q++;
        if (i < nx && j < nz) { const p = i * (nz + 1) + j; ind[qi++] = p; ind[qi++] = p + nz + 1; ind[qi++] = p + 1; ind[qi++] = p + 1; ind[qi++] = p + nz + 1; ind[qi++] = p + nz + 2; }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(ind, 1)); await respira(); g.computeVertexNormals(); await respira();
    const m = new T.Mesh(g, conRed(new T.MeshStandardMaterial({ map: tRoca, vertexColors: true, roughness: .92 }))); m.receiveShadow = true; S.add(m);
  }
  await respira();

  // piedras sueltas: rompen el perfil y calzan el pie de cada pieza
  const O = new T.Object3D(), mPiedra = conRed(new T.MeshStandardMaterial({ map: tRoca, roughness: .92 }));
  const piedra = f => { // esfera deformada con ruido, lisa en sus normales
    const g = new T.SphereGeometry(1, 26, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = .62 + fbm(x * 1.3 + f, y * 1.3 + f, z * 1.3 + f) * .72 + (1 - Math.abs(2 * ruido(x * 2.4 + f, y * 2.4, z * 2.4) - 1)) * .16; p.setXYZ(i, x * n, y * n * .78, z * n); }
    g.computeVertexNormals(); const nn = g.attributes.normal; for (let j = 0; j <= 18; j++) { const a = j * 27, b = a + 26; nn.setXYZ(b, nn.getX(a), nn.getY(a), nn.getZ(a)); }
    return g;
  };
  const L = [[], [], []];
  const suelta = (x, z, e, hunde = .3) => L[azar() * 3 | 0].push([x, alto(x, z) - e * hunde, z, e]);
  CORALES.forEach((c, i) => { const x = X(i); for (const s of [-1, 1]) { suelta(x + s * entre(.34, .46), entre(.4, .52), entre(.17, .25), .12); suelta(x + s * entre(.72, 1.0), entre(-.1, .5), entre(.2, .34), .2); } suelta(x + entre(-.12, .12), .56, entre(.13, .18), .2); });
  for (let i = 0; i < 90; i++) suelta(entre(X(0) - 6, X(N - 1) + 6), entre(-1.3, -4.6), entre(.22, .62), .35);
  for (let i = 0; i < 70; i++) suelta(entre(X(0) - 6, X(N - 1) + 6), entre(1.2, 3.1), entre(.07, .26), .25);
  for (let k = 0; k < 3; k++) {
    await respira(); const I = new T.InstancedMesh(piedra(k * 13 + 5), mPiedra, L[k].length), c = new T.Color();
    L[k].forEach(([x, y, z, e], i) => { O.position.set(x, y, z); O.rotation.set(azar() * .7, azar() * 6.3, azar() * .7); O.scale.set(e * entre(.85, 1.25), e * entre(.75, 1.1), e); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, c.set(['#ffffff', '#e2b3cb', '#b9b2c2', '#d8d0bd'][azar() * 4 | 0])); });
    I.castShadow = I.receiveShadow = true; I.frustumCulled = false; S.add(I);
  }
  await respira();

  // rayos de sol desde la superficie
  const tRayo = tex(lienzo(128, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4, a = Math.pow(Math.sin(x / (w - 1) * Math.PI), 2) * Math.pow(1 - y / (h - 1), 1.4); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = a * 255; } g.putImageData(im, 0, 0); }), false);
  const rayos = Array.from({ length: 11 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(entre(.8, 2.2), 8), new T.MeshBasicMaterial({ map: tRayo, color: '#a8ecff', transparent: true, opacity: .16, depthWrite: false, fog: false, blending: T.AdditiveBlending })); m.position.set(-6 + i * 1.25 + entre(-.4, .4), 3.1, entre(-6.5, -2.4)); m.rotation.z = -.32 + entre(-.05, .05); m.userData = { f: azar() * 6, o: entre(.09, .22) }; m.renderOrder = 2; S.add(m); return m; });

  // partículas en suspensión
  const motas = (() => {
    const n = 420, p = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = entre(X(0) - 5, X(N - 1) + 5); p[i * 3 + 1] = entre(-.8, 4); p[i * 3 + 2] = entre(-4.5, 2.6); f[i] = azar() * 6.28; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('fase', new T.BufferAttribute(f, 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT, uFoco, uPx: { value: 1 } },
      vertexShader: 'attribute float fase; uniform float uT, uPx; uniform vec3 uFoco; varying float vL; void main(){ vec3 p = position + vec3(sin(uT*.21+fase)*.22, sin(uT*.16+fase*2.)*.18, cos(uT*.19+fase)*.16); vL = .22 + .78 * (1. - smoothstep(.6, 1.9, distance(p.xy, uFoco.xy))); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uPx * (.010 + .012 * fract(fase * 7.)) / -v.z; }',
      fragmentShader: 'varying float vL; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.82, .95, 1.), (1. - smoothstep(.1, .5, d)) * .55 * vL); }' });
    const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 8; S.add(o); return m;
  })();
  await respira();

  // las piezas: su foto recortada, azulada hasta que le llega el foco
  const carga = new T.TextureLoader(), fotos = await Promise.all(CORALES.map(c => carga.loadAsync(new URL('./c-' + c[0] + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(3,8,16,.85)'); d.addColorStop(.5, 'rgba(3,8,16,.42)'); d.addColorStop(1, 'rgba(3,8,16,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const piezas = fotos.map((t, i) => {
    const [, , , , h, mece, hunde] = CORALES[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const w = h * t.image.width / t.image.height;
    const g = new T.PlaneGeometry(w, h, 20, 24), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (w / 2), v = p.getY(k) / (h / 2); p.setZ(k, (1 - u * u) * w * .17 - Math.max(0, v) * h * .05); } g.translate(0, h / 2, 0);
    const uM = { value: mece * h }, uF = { value: i * 1.7 };
    const meneo = `transformed.x += (sin(uT * 1.05 + uF + uv.y * 2.6) * .022 * uVida + uVaiven * .1) * uM * uv.y * uv.y; transformed.z += cos(uT * .8 + uF + uv.x * 3.) * .02 * uVida * uM * uv.y;`;
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false, side: T.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uT, uFoco, uVaiven, uVida, uM, uF });
      sh.vertexShader = 'uniform float uT, uVaiven, uVida, uM, uF; varying vec3 vM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + meneo).replace('#include <project_vertex>', '#include <project_vertex>\n vM = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = 'uniform vec3 uFoco; varying vec3 vM;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
        float luz = 1. - smoothstep(1.1, 2.2, distance(vM.xy, uFoco.xy));
        float gris = dot(outgoingLight, vec3(.3, .55, .15));
        vec3 azul = mix(outgoingLight, vec3(gris), .35) * vec3(.13, .4, .56) + vec3(.0, .012, .02);
        outgoingLight = mix(azul, outgoingLight, luz);
        #include <opaque_fragment>`);
    };
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i; malla.renderOrder = 5;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const y = Math.min(alto(X(i) - w * .2, .12), alto(X(i), .12), alto(X(i) + w * .2, .12)); malla.position.set(X(i), y - h * hunde, .16); malla.rotation.order = 'YXZ'; malla.rotation.x = -.1;
    const s = new T.Mesh(new T.PlaneGeometry(w * 1.25, .95), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })); s.rotation.x = -Math.PI / 2; s.position.set(X(i), y + .05, .12); s.renderOrder = 3;
    S.add(malla, s); return { malla, h, y: y - h * hunde + h * .5 };
  });
  const enX = p => { p = lim(p, 0, N - 1); const i = Math.min(N - 2, Math.floor(p)), t = suave(0, 1, p - i); return piezas[i].y + (piezas[i + 1].y - piezas[i].y) * t; };

  // nadar: pos es la pieza que se tiene delante; el foco puede apuntar un poco a los lados con el ratón
  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false;
  const mira = { x: 0, y: 0, mx: 0, my: 0 }, cx = p => X(0) + p * SEP;
  function coloca() {
    const x = cx(pos), y = enX(pos), d = movil ? 6.0 : 6.5, on = sinVida() ? 0 : 1;
    cam.position.set(x - vel * .1, y + .62 + Math.sin(reloj * .5) * .035 * on, d + .16); cam.lookAt(x + vel * .05, y + .1, 0); cam.rotateZ(lim(-vel * .012, -.04, .04));
    foco.position.set(x + 1.7, y + 2.5, 6); uFoco.value.set(x + mira.x + vel * .14, y + mira.y, .2); foco.target.position.copy(uFoco.value); foco.target.position.z = -.1;
    fondo.position.x = x; rayos.forEach((m, i) => { if (m.userData.x === undefined) m.userData.x = m.position.x; m.position.x = x + ((m.userData.x - x * .55 + 700) % 14) - 7; m.material.opacity = m.userData.o * (.75 + .25 * Math.sin(reloj * .55 + m.userData.f)); });
    piezas.forEach(({ malla }, i) => { const dx = x - X(i); malla.visible = Math.abs(dx) < 7; malla.rotation.y = Math.atan2(dx, 6.6) * .85; });
    uVaiven.value = lim(-vel * .35, -.8, .8); uVida.value = on; pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860; cam.fov = movil ? 28 : 27;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, h * .02, w, h);
    motas.uniforms.uPx.value = h * r.getPixelRatio() / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let sombra = '';
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida(), quietoYa = !arrastra && pos === meta && !vel && mira.x === mira.mx && mira.y === mira.my;
    if (antes && quietoYa && real < .03 && solo) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - pos) < .0005) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 6)); if (Math.abs(vel) < .003 || q) vel = 0; vel = lim(vel, -4, 4);
    for (const k of ['x', 'y']) { const m = mira['m' + k]; mira[k] += (m - mira[k]) * (q ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(m - mira[k]) < .002) mira[k] = m; }
    if (solo && !lento) uT.value = reloj; coloca();
    const s = uFoco.value.x.toFixed(3) + uFoco.value.y.toFixed(3); if (s !== sombra) { sombra = s; r.shadowMap.needsUpdate = true; }
    r.render(S, cam); if (pos !== meta || vel || mira.x !== mira.mx || mira.y !== mira.my || (solo && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo, el agua se queda quieta; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  destino = () => lim(Math.round(meta), 0, N - 1);
  irA = i => { meta = lim(i, 0, N - 1); mira.mx = mira.my = 0; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const punto = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); return pun; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; mira.mx = mira.my = 0; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) { // con el ratón, el foco va hacia donde se apunta
      if (e.pointerType !== 'mouse') return; lanza.setFromCamera(punto(e), cam); const t = (.2 - lanza.ray.origin.z) / lanza.ray.direction.z, p = lanza.ray.at(t, new T.Vector3());
      mira.mx = lim((p.x - cx(pos)) * .4, -.5, .5); mira.my = lim((p.y - enX(pos)) * .5, -.25, .35); despierta(); return;
    }
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    let m = m0 - (e.clientX - x0) / lim(escena.clientWidth * .34, 190, 430); if (m < 0) m *= .3; if (m > N - 1) m = N - 1 + (m - N + 1) * .3; meta = m; despierta();
  });
  escena.addEventListener('pointerleave', () => { if (!arrastra) { mira.mx = mira.my = 0; despierta(); } });
  const suelta2 = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = Math.round(m0); lanza.setFromCamera(punto(e), cam); const t = lanza.intersectObjects(piezas.filter(p => p.malla.visible).map(p => p.malla))[0];
      if (t) { const i = t.object.userData.i; if (i === Math.round(m0)) { location.href = 'producto/' + CORALES[i][1] + '.html'; return; } meta = i; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .9, -1.6, 1.6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, 0, N - 1); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta2); escena.addEventListener('pointercancel', suelta2);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos += .8; // al llegar, se entra nadando
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
