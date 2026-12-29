// El paisaje es una rueda enorme que gira bajo la bici: costa, caminos, monte, ciudad y parque.
// Las bicicletas son las fotos reales de la tienda; solo el paisaje está modelado.
const BICIS = [
  { f: 'carretera', s: '4580-megamo-pulse-15-marble-white-m', n: 'Megamo Pulse 15 2027', p: '3.499 €', d: 'Para salir por asfalto', l: 1.78 },
  { f: 'gravel', s: '4630-bicicleta-scott-addict-gravel-20-mojito-green-2027', n: 'Scott Addict Gravel 20 Mojito Green 2027', p: '5.795 €', d: 'Para pistas y caminos', l: 1.8 },
  { f: 'montana', s: '1552-bicicleta-megamo-factory-07', n: 'Megamo Factory 07', p: '1.899 €', d: 'Para sendas y monte', l: 1.86 },
  { f: 'ciudad', s: '4307-bicicleta-electrica-urbana-wst-pro-8600-disco-hidraulico', n: 'WST Pro 8600, eléctrica urbana', p: '1.399 €', d: 'Para moverte por la ciudad', l: 1.8 },
  { f: 'ninos', s: '4582-bicicleta-scott-roxter-400-sunny-yellow-2027', n: 'Scott Roxter 400 Sunny Yellow 2027', p: '569 €', d: 'Infantil, rueda de 24 pulgadas', l: 1.52 }
];
const N = BICIS.length, SEC = Math.PI * 2 / N, R = 9;
const raiz = document.querySelector('[data-rt]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; la escena no se mueve por su cuenta, pero los cambios al tocarla van suaves
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
// la escena se monta a trozos de 14 ms como mucho y entre uno y otro la página sigue viva (bajar no se para); la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N;
let actual = 0, irA = i => pinta(i);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const b = BICIS[i];
  q$('[data-rt-nombre]').textContent = b.n; q$('[data-rt-precio]').textContent = b.p; q$('[data-rt-para]').textContent = b.d;
  q$('[data-rt-ver]').href = 'producto/' + b.s + '.html';
  const im = q$('[data-rt-img]'); if (!q$('[data-rt-foto]').hidden) { im.src = 'assets/pieza3d/b-' + b.f + '.webp'; im.alt = 'Bicicleta ' + b.n; }
  raiz.querySelectorAll('[data-rt-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-rt-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.rtIr)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); irA(mod(actual + d)); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-rt-foto]').hidden = false; irA = pinta;
  q$('.rt-txt p').textContent = 'Elige el terreno y mira qué bici de la tienda te va.';
}
function hayWebgl() { return !!window.WebGL2RenderingContext; }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * azar(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; } // sin la tarjeta: 200.000 motas la dejaban parada medio segundo

// ruido 3D: sobre la rueda no deja costura
const hz = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(hz(i, j, k), hz(i + 1, j, k), u), m(hz(i, j + 1, k), hz(i + 1, j + 1, k), u), v), m(m(hz(i, j, k + 1), hz(i + 1, j, k + 1), u), m(hz(i, j + 1, k + 1), hz(i + 1, j + 1, k + 1), u), v), w);
}
const enRueda = (a, z, f) => ruido(Math.sin(a) * R * f + 50, Math.cos(a) * R * f + 50, z * f + 50);
const fbm = (a, z, f) => enRueda(a, z, f) * .55 + enRueda(a, z, f * 2.1) * .28 + enRueda(a, z, f * 4.3) * .17;
// cuánto pesa cada terreno en un ángulo
function pesos(a) {
  const s = a / SEC, w = []; let t = 0;
  for (let i = 0; i < N; i++) { let d = Math.abs(s - i) % N; d = Math.min(d, N - d); w[i] = 1 - suave(.42, .58, d); t += w[i]; }
  return w.map(v => v / t);
}
const ZB = -9.6, ZF = 3.4;
function alto(a, z, w = pesos(a)) {
  const at = suave(-1.25, -4.2, z), le = suave(-3, -8.6, z), m = a * R;
  const pista = 1 - suave(.75, 1.5, Math.abs(z));
  let h = w[1] * .018 * (fbm(a, z, 3) - .5) * 2 + w[2] * (.055 * Math.sin(m * 1.9) + .03 * Math.sin(m * 4.1 + 1)) * (.35 + .65 * pista);
  h += (1 - pista) * (fbm(a, z, 1.1) - .5) * .22 * (1 - w[3] * .95);
  const dc = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / SEC, cabo = suave(.17, .5, dc);
  h += w[0] * (-.95 * suave(-1.5, -2.7, z) + suave(-7.2, -9, z) * (.5 + 2.1 * fbm(a, z, .75)) * cabo);
  h += w[1] * (at * .22 + le * 1.5 * fbm(a, z, .42));
  const cr = 1 - Math.abs(2 * enRueda(a, z, .36) - 1), cr2 = 1 - Math.abs(2 * enRueda(a, z, .95) - 1);
  h += w[2] * (at * .35 + le * (cr * cr * 2.7 + cr2 * .75 + fbm(a, z, 2.6) * .35));
  h += w[4] * (at * .14 + le * 1.05 * fbm(a, z, .34));
  h -= suave(1.2, 3.4, z) * .32;
  return h;
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; // preguntar por los fallos de cada material para la página entera
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false); // el tamaño, ya: pedirlo al final obligaba a esperar a que la tarjeta acabara todo lo pendiente
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  S.fog = new T.Fog('#e2b592', 11, 25);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const C = h => new T.Color(h);

  await respira();
  // cielo de última hora, con los azules y el naranja de su logo
  const cielo = new T.Mesh(new T.PlaneGeometry(64, 30), new T.MeshBasicMaterial({ fog: false, toneMapped: false, depthWrite: false, map: tex(lienzo(1024, 1024, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#0a4378'], [.3, '#2370a6'], [.46, '#7fb0c9'], [.555, '#f4cfa2'], [.62, '#f7ad6c'], [1, '#e08a4a']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    // nubes finas, sombreadas por debajo
    const nubes = lienzo(w, h, q => { for (let n = 0; n < 16; n++) { const x = azar() * w, y = h * entre(.3, .53), L = entre(60, 190); for (let i = 0; i < 26; i++) { const u = azar() * 2 - 1, e = entre(8, 26) * (1.15 - Math.abs(u)); const px = x + u * L, py = y + (azar() - .5) * 12 * (1 - Math.abs(u)); const k = q.createRadialGradient(px, py, 0, px, py, e); k.addColorStop(0, 'rgba(255,238,220,.2)'); k.addColorStop(1, 'rgba(255,236,214,0)'); q.fillStyle = k; q.fillRect(px - e, py - e, e * 2, e * 2); } } });
    g.filter = 'blur(7px)'; g.drawImage(nubes, 0, 0); g.filter = 'none';
  })) }));
  cielo.position.set(0, .4, -17); cielo.renderOrder = -10; S.add(cielo);

  S.add(new T.HemisphereLight('#bfe0ff', '#6d5a3c', 1.15));
  const sol = new T.DirectionalLight('#ffd6a4', 3.5); sol.position.set(-6.5, 7, 6.5); sol.target.position.set(.4, 0, -1.4); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 5.5, bottom: -5.5, near: 1, far: 24 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .025; sol.shadow.radius = 4;
  S.add(sol, sol.target);

  const mundo = new T.Group(); mundo.position.y = -R; S.add(mundo);
  const punto = (a, z, h) => [Math.sin(a) * (R + h), Math.cos(a) * (R + h), z];
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = azar() > .5; g.fillStyle = v ? `rgba(255,255,255,${azar() * .5})` : `rgba(70,60,50,${azar() * .34})`; const s = .7 + azar() * 2.4; g.fillRect(azar() * w, azar() * h, s, s); } });
  const tGrano = tex(grano), tBulto = tex(grano, false);

  await respira();
  // terreno
  {
    const na = 1100, nz = 104, V = (na + 1) * (nz + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), uv = new Float32Array(V * 2), ind = new Uint32Array(na * nz * 6), k = C('#fff'); let q = 0, qi = 0;
    const cs = { arena: C('#c9a46c'), seca: C('#a8904e'), tierra: C('#a56f3f'), ocre: C('#c48a4e'), verde: C('#6f7f35'), monte: C('#4f5c2b'), roca: C('#85776a'), roca2: C('#5f564f'), losa: C('#a79c8d'), hierba: C('#5f8f2f'), hierba2: C('#7fa83a'), cabo: C('#9a7450') };
    const c2 = C('#fff'), t = C('#fff');
    for (let i = 0; i <= na; i++) {
      if (i % 40 === 39) await respira();
      const a = i / na * Math.PI * 2, w = pesos(a), sa = Math.sin(a), ca = Math.cos(a);
      for (let j = 0; j <= nz; j++) {
        const z = ZF + (ZB - ZF) * Math.pow(j / nz, 1.12), h = alto(a, z, w); pos[q * 3] = sa * (R + h); pos[q * 3 + 1] = ca * (R + h); pos[q * 3 + 2] = z; uv[q * 2] = a * R / 1.6; uv[q * 2 + 1] = z / 1.6;
        const n1 = fbm(a, z, .8), n2 = fbm(a, z, 2.7), pend = Math.abs(alto(a, z - .16, w) - h) / .16, le = suave(-3, -8, z);
        k.setRGB(0, 0, 0); const mas = (c, p) => { k.r += c.r * p; k.g += c.g * p; k.b += c.b * p; };
        t.copy(cs.seca).lerp(cs.arena, suave(-1.4, -2.2, z)).lerp(cs.verde, suave(.5, .7, n2) * (1 - suave(-1.4, -2.2, z)) * .8).lerp(cs.cabo, suave(-7, -8.2, z)); mas(t, w[0]);
        t.copy(cs.ocre).lerp(cs.seca, suave(.35, .6, n1)).lerp(cs.verde, suave(.5, .68, n2) * .75); mas(t, w[1]);
        c2.copy(cs.roca).lerp(cs.roca2, n2); t.copy(cs.tierra).lerp(cs.monte, suave(.38, .58, n1)).lerp(c2, suave(.5, 1.05, pend + le * .25) * (.35 + .65 * suave(-1.2, -2.5, z))); mas(t, w[2]);
        t.copy(cs.losa).lerp(cs.roca, n2 * .3); mas(t, w[3]);
        t.copy(cs.hierba).lerp(cs.hierba2, n1).lerp(cs.monte, suave(.55, .75, n2) * .5); mas(t, w[4]);
        const l = .8 + n2 * .42; col[q * 3] = k.r * l; col[q * 3 + 1] = k.g * l; col[q * 3 + 2] = k.b * l; q++;
        if (i < na && j < nz) { const p = i * (nz + 1) + j; ind[qi++] = p; ind[qi++] = p + nz + 1; ind[qi++] = p + 1; ind[qi++] = p + 1; ind[qi++] = p + nz + 1; ind[qi++] = p + nz + 2; }
      }
    }
    await respira(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ind, 1)); g.computeVertexNormals(); await respira();
    // costura de la vuelta: misma normal en los dos extremos
    const nn = g.attributes.normal; for (let j = 0; j <= nz; j++) { const u = na * (nz + 1) + j; nn.setXYZ(u, nn.getX(j), nn.getY(j), nn.getZ(j)); }
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, map: tGrano, bumpMap: tBulto, bumpScale: 1.6, roughness: 1, side: T.DoubleSide })); m.receiveShadow = m.castShadow = true; mundo.add(m);
  }

  await respira();
  // tiras sobre la rueda: firme de cada terreno, mar y acera
  function tira(a0, a1, z0, z1, sube, mat, { largo = 4, ancho = 1, funde = .09, borde = 0, sigue = true, nz = 14 } = {}) {
    const na = Math.ceil((a1 - a0) * R / .07), pos = [], uv = [], col = [], ind = [];
    for (let i = 0; i <= na; i++) {
      const u = i / na, a = a0 + (a1 - a0) * u, w = pesos(a);
      for (let j = 0; j <= nz; j++) {
        const v = j / nz, z = z0 + (z1 - z0) * v; pos.push(...punto(a, z, (sigue ? alto(a, z, w) : 0) + sube)); uv.push(a * R / largo, v * ancho);
        const fa = funde ? suave(0, funde, u) * suave(0, funde, 1 - u) : 1, fb = borde ? suave(0, borde, v) * suave(0, borde, 1 - v) : 1; col.push(1, 1, 1, fa * fb);
        if (i < na && j < nz) { const p = i * (nz + 1) + j; ind.push(p, p + 1, p + nz + 1, p + 1, p + nz + 2, p + nz + 1); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(ind); g.computeVertexNormals();
    mat.vertexColors = true; mat.transparent = true; mat.side = T.DoubleSide; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -2;
    const m = new T.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 1; mundo.add(m); return m;
  }
  const moteado = (g, w, h, n, cl, os, max = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? cl : os; const s = .6 + azar() * max; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * .7, azar() * 3, 0, 7); g.fill(); } };
  await respira();
  const asfalto = tex(lienzo(2048, 768, (g, w, h) => {
    g.fillStyle = '#54565a'; g.fillRect(0, 0, w, h); moteado(g, w, h, 42000, 'rgba(190,190,190,.2)', 'rgba(12,12,16,.3)', 1.6);
    for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(20,20,24,.5)'; g.lineWidth = 1.6; let x = azar() * w, y = azar() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += entre(10, 34); y += entre(-14, 14); g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(238,236,228,.92)'; g.fillRect(0, 46, w, 17); g.fillRect(0, h - 63, w, 17); // arcén
    g.globalCompositeOperation = 'source-atop'; moteado(g, w, h, 5000, 'rgba(84,86,90,.55)', 'rgba(84,86,90,.4)', 2);
  }));
  await respira();
  tira(-SEC * .56, SEC * .56, 1.05, -1.2, .012, new T.MeshStandardMaterial({ map: asfalto, bumpMap: tBulto, bumpScale: .4, roughness: .86 }), { largo: 6 });
  await respira();
  const camino = (base, cl, os, piedras) => tex(lienzo(2048, 640, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); moteado(g, w, h, 30000, cl, os, 3);
    for (const y of [.36, .64]) { const d = g.createLinearGradient(0, h * (y - .1), 0, h * (y + .1)); d.addColorStop(0, 'rgba(60,34,14,0)'); d.addColorStop(.5, 'rgba(60,34,14,.3)'); d.addColorStop(1, 'rgba(60,34,14,0)'); g.fillStyle = d; g.fillRect(0, h * (y - .1), w, h * .2); }
    for (let i = 0; i < piedras; i++) { const x = azar() * w, y = azar() * h, s = 3 + azar() * 7; g.fillStyle = 'rgba(40,24,10,.4)'; g.beginPath(); g.ellipse(x + 2, y + 2.5, s, s * .7, 0, 0, 7); g.fill(); g.fillStyle = ['#d9c3a0', '#bda37d', '#e6d6b8', '#a38f74'][azar() * 4 | 0]; g.beginPath(); g.ellipse(x, y, s, s * .7, azar(), 0, 7); g.fill(); }
  }));
  await respira();
  tira(SEC * .46, SEC * 1.54, .8, -.95, .01, new T.MeshStandardMaterial({ map: camino('#cfa673', 'rgba(255,238,208,.35)', 'rgba(110,70,34,.28)', 900), roughness: 1 }), { largo: 5, borde: .2 });
  await respira();
  tira(SEC * 1.46, SEC * 2.54, .6, -.7, .01, new T.MeshStandardMaterial({ map: camino('#94603a', 'rgba(214,160,110,.28)', 'rgba(52,26,10,.34)', 420), roughness: 1 }), { largo: 5, borde: .3 });
  await respira();
  const losas = tex(lienzo(2048, 1024, (g, w, h) => {
    g.fillStyle = '#c3b6a3'; g.fillRect(0, 0, w, h); const a = 128;
    for (let y = 0; y < h / a * 2; y++) for (let x = -1; x < w / a; x++) { g.fillStyle = `hsl(${32 + azar() * 6},${14 + azar() * 10}%,${66 + azar() * 9}%)`; g.fillRect(x * a + (y % 2) * a / 2 + 2, y * a / 2 + 2, a - 4, a / 2 - 4); if (x < 0) { g.fillRect(w - a + (y % 2) * a / 2 + 2, y * a / 2 + 2, a - 4, a / 2 - 4); } }
    moteado(g, w, h, 16000, 'rgba(255,255,255,.14)', 'rgba(70,50,30,.13)', 2.4);
    g.fillStyle = '#b1462f'; g.fillRect(0, h * .30, w, h * .34); moteado(g, w, h * .001, 1, '#0000', '#0000'); // carril bici
    g.fillStyle = 'rgba(245,240,230,.9)'; g.fillRect(0, h * .30, w, 14); g.fillRect(0, h * .64 - 14, w, 14);
    g.save(); g.beginPath(); g.rect(0, h * .3 + 14, w, h * .34 - 28); g.clip(); moteado(g, w, h, 22000, 'rgba(255,190,160,.16)', 'rgba(50,10,0,.2)', 2); g.restore();
  }));
  await respira();
  tira(SEC * 2.46, SEC * 3.54, 1.75, -2.35, .012, new T.MeshStandardMaterial({ map: losas, roughness: .85 }), { largo: 7, funde: .06 });
  await respira();
  tira(SEC * 3.46, SEC * 4.54, .72, -.85, .01, new T.MeshStandardMaterial({ map: camino('#dcbb8b', 'rgba(255,244,220,.35)', 'rgba(140,98,54,.24)', 160), roughness: 1 }), { largo: 5, borde: .16 });
  await respira();
  // mar: la luz del sol hace el brillo sobre las olas
  await respira();
  const olas = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = azar() * w, y = azar() * h, l = entre(14, 70); g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.17)'; g.lineWidth = entre(1, 4); for (const ox of [-w, 0]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y + entre(-5, 5), x + ox + l, y); g.stroke(); } } }), false);
  await respira();
  const agua = new T.MeshStandardMaterial({ color: '#3f97c4', map: olas, roughness: .22, metalness: .1, bumpMap: olas, bumpScale: 9, emissive: '#0b3a5c', emissiveIntensity: .45 });
  const mar = tira(-SEC * .66, SEC * .66, -1.9, ZB, -.42, agua, { largo: 2.4, ancho: 4, sigue: false, funde: 0, nz: 40 }); mar.renderOrder = 0; agua.transparent = false; agua.depthWrite = true; agua.polygonOffset = false;
  await respira();
  // mar abierto con su horizonte recto detrás de la rueda: sin él, la curva del agua parecía una colina azul (28-dic)
  const lejos = new T.Mesh(new T.PlaneGeometry(64, 5), new T.MeshBasicMaterial({ fog: false, toneMapped: false, transparent: true, depthWrite: false, map: tex(lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); [[0, '#8fb9c4'], [.012, '#6aa7c0'], [.05, '#3f93bb'], [.16, '#2683b0'], [.4, '#1f76a4'], [1, '#1a6a97']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { const y = 3 + Math.pow(azar(), 2) * h * .5, l = entre(5, 16) + y * .18; g.fillStyle = azar() > .45 ? `rgba(222,238,240,${entre(.05, .17)})` : `rgba(8,52,86,${entre(.05, .15)})`; g.fillRect(azar() * w, y, l, .7 + y * .006); }
  })) })); lejos.position.z = -16; lejos.renderOrder = -9; S.add(lejos);
  const uAlto = { value: 0 }, uOlas = { value: 0 };
  mar.material = new T.MeshBasicMaterial({ map: olas, fog: false, toneMapped: false, side: T.DoubleSide });
  mar.material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uLejos: { value: lejos.material.map }, uAlto, uOlas });
    sh.vertexShader = 'varying vec3 vSitio;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSitio = (modelMatrix * vec4(position, 1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vSitio; uniform sampler2D uLejos; uniform float uAlto, uOlas;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 rayo = cameraPosition + (vSitio - cameraPosition) * ((-16. - cameraPosition.z) / (vSitio.z - cameraPosition.z));
      vec2 sitio = vec2(rayo.x / 64. + .5, clamp((rayo.y - uAlto) / 5. + .5, .004, .996));
      float cresta = texture2D(map, vMapUv + vec2(uOlas * .012, uOlas * .02)).r + texture2D(map, vMapUv * 1.7 - vec2(uOlas * .016, .3)).r - 1.;
      float orilla = smoothstep(-8.6, -2.4, vSitio.z);
      diffuseColor.rgb = texture2D(uLejos, sitio).rgb * (1. + cresta * .55 * orilla) + vec3(.9, .97, 1.) * smoothstep(.13, .3, cresta) * .3 * orilla;`);
  };

  await respira();
  // plantar cosas en la rueda
  const O = new T.Object3D(), qa = new T.Quaternion(), qb = new T.Quaternion(), eZ = new T.Vector3(0, 0, 1), eY = new T.Vector3(0, 1, 0);
  const pon = (o, a, z, hunde = 0, giro = 0, e = 1, h = alto(a, z)) => { o.position.set(...punto(a, z, h - hunde)); o.quaternion.copy(qa.setFromAxisAngle(eZ, -a)).multiply(qb.setFromAxisAngle(eY, giro)); if (e.length) o.scale.set(...e); else o.scale.setScalar(e); };
  function siembra(g, m, lista, sombra = true) {
    const I = new T.InstancedMesh(g, m, lista.length); lista.forEach((l, i) => { pon(O, l.a, l.z, l.u || 0, l.g || 0, l.e || 1); O.updateMatrix(); I.setMatrixAt(i, O.matrix); if (l.c) I.setColorAt(i, l.c); });
    I.castShadow = sombra; I.receiveShadow = true; I.frustumCulled = false; mundo.add(I); return I;
  }
  const une = ps => { // junta geometrías con color por vértice
    const P = [], Nn = [], K = []; for (let [g, c, sube] of ps) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Nn.push(n.getX(i), n.getY(i), n.getZ(i)); const l = sube ? 1 - sube + sube * (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1) : 1; K.push(c.r * l, c.g * l, c.b * l); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g;
  };
  const deforma = (g, k, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (ruido(x * f + 20, y * f + 20, z * f + 20) - .5) * k; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; };
  const mv = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const dentro = (i, ancho = .5) => (i + entre(-ancho, ancho)) * SEC;

  const hojaIgual = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  await respira();
  // hierba: matas de hojas finas
  const uT = { value: 0 };
  {
    const P = [], K = [], Nn = [];
    for (let i = 0; i < 9; i++) { const g = azar() * 6.28, x = entre(-.05, .05), z = entre(-.05, .05), h = entre(.09, .2), dx = Math.cos(g) * h * .45, dz = Math.sin(g) * h * .45, px = -Math.sin(g) * .008, pz = Math.cos(g) * .008; const v = [[x - px, 0, z - pz, .45], [x + px, 0, z + pz, .45], [x + dx * .4 + px * .7, h * .62, z + dz * .4 + pz * .7, .9], [x - px, 0, z - pz, .45], [x + dx * .4 + px * .7, h * .62, z + dz * .4 + pz * .7, .9], [x + dx * .4 - px * .7, h * .62, z + dz * .4 - pz * .7, .9], [x + dx * .4 - px * .7, h * .62, z + dz * .4 - pz * .7, .9], [x + dx * .4 + px * .7, h * .62, z + dz * .4 + pz * .7, .9], [x + dx, h, z + dz, 1.2]]; for (const q of v) { P.push(q[0], q[1], q[2]); K.push(q[3], q[3], q[3]); Nn.push(0, 1, .25); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3));
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide });
    m.onBeforeCompile = sh => { hojaIgual(sh); sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * 1.7 + instanceMatrix[3].x * 2. + instanceMatrix[3].z * 3.) * position.y * position.y * .9;'); };
    const L = [], tonos = [['#b59c55', '#9c8b48'], ['#a59248', '#8a8a42'], ['#6b7431', '#8d8443'], [], ['#6ba32f', '#8cbf43']], n = [650, 1100, 1000, 0, 2300];
    n.forEach((k, i) => { for (let j = 0; j < k; j++) { const del = azar() < .4, z = del ? entre(i ? .85 : 1.2, 3.1) : -Math.pow(azar(), 1.5) * (i ? 5.5 : .22) - (i ? 1 : 1.3); const c = C(tonos[i][0]).lerp(C(tonos[i][1]), azar()); L.push({ a: dentro(i, .51), z, g: azar() * 6.28, e: entre(.7, 1.45), c, u: .01 }); } });
    siembra(g, m, L, false);
  }
  await respira();
  // rocas
  {
    const g = deforma(new T.IcosahedronGeometry(.5, 5), 1.1, 2.1), L = [];
    for (let i = 0; i < 95; i++) { const z = azar() < .25 ? entre(1.1, 2.9) : entre(-1.1, -6.5), e = entre(.1, .42) * (z < -3 ? 2 : 1); L.push({ a: dentro(2, .52), z, g: azar() * 6, u: e * .12, e: [e * entre(.9, 1.6), e * entre(.6, 1), e], c: C('#9a8a7a').lerp(C('#6d6259'), azar()) }); }
    for (let i = 0; i < 46; i++) { const e = entre(.08, .24); L.push({ a: dentro(azar() < .5 ? 1 : 0, .5), z: azar() < .35 ? entre(1.4, 3) : entre(-1.35, -2), g: azar() * 6, u: e * .15, e: [e * 1.4, e * .8, e], c: C('#c4ab88').lerp(C('#937a5c'), azar()) }); }
    siembra(g, new T.MeshStandardMaterial({ roughness: 1 }), L);
  }
  await respira();
  // pinos carrascos, olivos y árboles de parque: tronco y copa de muchas hojas pequeñas
  function arbol({ tronco, alt, copas, hoja, n, col, alarga = 1 }) {
    const ps = [], tr = new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, -.1, 0), new T.Vector3(.04, alt * .35, .02), new T.Vector3(-.03, alt * .7, 0), new T.Vector3(.02, alt, 0)]), 10, tronco, 8); ps.push([tr, C('#6f5238'), .3]);
    for (const [x, y, z] of copas) ps.push([new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, alt * .6, 0), new T.Vector3(x * .5, (alt * .6 + y) / 2, z * .5), new T.Vector3(x, y, z)]), 5, tronco * .42, 6), C('#6f5238')]);
    const g = une(ps), P = [...g.attributes.position.array], Nn = [...g.attributes.normal.array], K = [...g.attributes.color.array], v = new T.Vector3(), nn = new T.Vector3(), u = new T.Vector3(), t = new T.Vector3(), q = new T.Vector3(), c = C('#fff');
    for (const [x, y, z, rx, ry] of copas) for (let i = 0; i < n; i++) {
      nn.set(azar() - .5, azar() - .5, azar() - .5).normalize(); const d = .55 + .45 * Math.sqrt(azar()); v.set(x + nn.x * rx * d, y + nn.y * ry * d, z + nn.z * rx * d);
      u.set(azar() - .5, azar() - .3, azar() - .5).normalize(); t.crossVectors(u, nn).normalize(); const l = hoja * entre(.7, 1.3), aw = l / alarga;
      const luz = (.42 + .58 * (nn.y * .5 + .5)) * (.4 + .6 * d) * entre(.8, 1.15); c.copy(C(col[azar() * col.length | 0]));
      const p1 = q.copy(v).addScaledVector(u, -l / 2).toArray(), p2 = q.copy(v).addScaledVector(t, aw / 2).toArray(), p3 = q.copy(v).addScaledVector(u, l / 2).toArray(), p4 = q.copy(v).addScaledVector(t, -aw / 2).toArray();
      for (const p of [p1, p2, p3, p1, p3, p4]) { P.push(...p); Nn.push(nn.x, nn.y + .35, nn.z); K.push(c.r * luz, c.g * luz, c.b * luz); }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return G;
  }
  const mh = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }); mh.onBeforeCompile = hojaIgual;
  await respira();
  const pino = arbol({ tronco: .055, alt: 1.45, hoja: .078, alarga: 2.4, n: 820, col: ['#3f5a2a', '#4d6b2f', '#5d7a37'], copas: [[0, 1.75, 0, .5, .34], [-.38, 1.42, .1, .36, .24], [.4, 1.5, -.05, .38, .25], [.05, 1.35, .32, .32, .2], [-.1, 1.4, -.3, .34, .22]] });
  await respira();
  const olivo = arbol({ tronco: .085, alt: .7, hoja: .062, alarga: 2.4, n: 760, col: ['#8a9468', '#76845a', '#9ba57c', '#66734a'], copas: [[0, 1.1, 0, .42, .32], [-.38, .92, .08, .34, .26], [.4, .98, 0, .36, .27], [.06, .9, .34, .3, .24]] });
  await respira();
  const frondoso = arbol({ tronco: .07, alt: 1.15, hoja: .082, alarga: 1.5, n: 900, col: ['#4f8a2b', '#64a035', '#3f7526', '#7bb244'], copas: [[0, 1.75, 0, .56, .5], [-.36, 1.42, .12, .42, .36], [.4, 1.48, -.04, .44, .38], [.02, 1.35, .32, .4, .32]] });
  await respira();
  const lista = (i, n, z0, z1, e0, e1, ab = .5) => Array.from({ length: n }, (_, k) => { const z = entre(z0, z1); return { a: (i - ab + (k + entre(.15, .85)) / n * ab * 2) * SEC, z, g: azar() * 6.28, e: entre(e0, e1), u: .03 }; });
  await respira();
  siembra(pino, mh, [...lista(2, 5, -3, -3.9, .62, .85), ...lista(2, 11, -4.8, -7.2, .55, .85), ...lista(1, 6, -6, -8.6, .8, 1.1), ...lista(0, 2, -1.45, -1.55, .8, .9, .46)]);
  await respira();
  siembra(olivo, mh, [...lista(1, 4, -2.3, -2.9, .75, .95), ...lista(1, 7, -3.9, -4.7, .8, 1), ...lista(1, 9, -5.6, -7.2, .8, 1)]);
  await respira();
  siembra(frondoso, mh, [...lista(4, 3, -3.1, -3.8, .8, 1), ...lista(4, 8, -5.4, -7.6, .85, 1.15)]);
  await respira();
  // flores del parque
  { const g = new T.IcosahedronGeometry(.022, 1), L = []; for (let i = 0; i < 260; i++) L.push({ a: dentro(4, .48), z: azar() < .45 ? entre(1, 2.7) : entre(-1.1, -4), u: -.12, e: entre(.7, 1.3), c: C(['#ffffff', '#ff8a2b', '#ffd23c', '#f2f2ff'][azar() * 4 | 0]) }); siembra(g, new T.MeshStandardMaterial({ roughness: .8 }), L, false); }

  await respira();
  // palmeras del paseo
  {
    const ps = [], cu = new T.CatmullRomCurve3([new T.Vector3(0, -.1, 0), new T.Vector3(.05, .8, 0), new T.Vector3(.02, 1.7, .03), new T.Vector3(.1, 2.6, 0)]), tr = new T.TubeGeometry(cu, 60, .07, 10), p = tr.attributes.position;
    for (let i = 0; i < p.count; i++) { const anillo = Math.floor(i / 11), c = cu.getPointAt(anillo / 60), k = 1 + (anillo % 3 === 0 ? .16 : 0) + (1 - anillo / 60) * .25; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, p.getY(i), c.z + (p.getZ(i) - c.z) * k); }
    tr.computeVertexNormals(); ps.push([tr, C('#8a6c4c'), .25]); const tronco = une(ps), P = [...tronco.attributes.position.array], Nn = [...tronco.attributes.normal.array], K = [...tronco.attributes.color.array];
    for (let f = 0; f < 26; f++) {
      const g = f * 2.4, sube = .95 - f / 26 * 1.5, L = entre(.85, 1.1), eje = t => [.1 + Math.cos(g) * L * t * Math.cos(sube * .7), 2.6 + Math.sin(sube) * L * t - t * t * .62, Math.sin(g) * L * t * Math.cos(sube * .7)], c = C(f > 21 ? '#a08a4a' : azar() > .5 ? '#4f7431' : '#62883a');
      for (let i = 1; i < 26; i++) for (const lado of [-1, 1]) { const t = i / 26, a = eje(t), b = eje(Math.min(1, t + .045)), l = .27 * Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI) ** .6, ox = -Math.sin(g) * lado * l, oz = Math.cos(g) * lado * l, e = eje(Math.min(1.05, t + .16)); P.push(...a, ...b, e[0] + ox, e[1] - l * .42, e[2] + oz); for (let k = 0; k < 3; k++) { Nn.push(0, 1, .2); const s = (k < 2 ? .7 : 1.1) * (.75 + sube * .25); K.push(c.r * s, c.g * s, c.b * s); } }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3));
    const L = []; for (let i = 0; i < 5; i++) L.push({ a: (2.6 + i * .2) * SEC, z: -2.05, g: azar() * 6, e: entre(.86, 1.02) }); L.push({ a: -.36 * SEC, z: -1.5, g: 2, e: .8 }, { a: .33 * SEC, z: -1.48, g: 4, e: .9 }); siembra(G, mh, L);
  }
  await respira();
  // quitamiedos de la carretera de la costa
  {
    const metal = new T.MeshStandardMaterial({ color: '#c9ced2', roughness: .42, metalness: .55 }), L = []; for (let i = 0; i < 26; i++) L.push({ a: (-.5 + (i + .5) / 26) * SEC, z: -1.32, u: .05 });
    const poste = new T.BoxGeometry(.045, .34, .06); poste.translate(0, .16, 0); siembra(poste, metal, L);
    const per = [[0, .17], [.02, .19], [.02, .21], [0, .23], [0, .25], [.02, .27], [.02, .29], [0, .31]], P = [], I = [], na = 160;
    for (let i = 0; i <= na; i++) { const a = (-.5 + i / na) * SEC, h = alto(a, -1.32); per.forEach(([z, y]) => P.push(...punto(a, -1.27 + z, h + y - .04))); if (i < na) for (let j = 0; j < per.length - 1; j++) { const k = i * per.length + j; I.push(k, k + per.length, k + 1, k + 1, k + per.length, k + per.length + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, metal.clone()); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true; mundo.add(m);
  }
  await respira();
  // valla de madera del parque
  {
    const mad = new T.MeshStandardMaterial({ color: '#a77b4d', map: tGrano, roughness: .9 }), L = [], V = [], n = 15; for (let i = 0; i < n; i++) { const a = (3.56 + i / (n - 1) * .88) * SEC; L.push({ a, z: -1.42, u: .04 }); if (i < n - 1) V.push({ a: a + .44 / (n - 1) * SEC, z: -1.42 }); }
    const p = new T.CylinderGeometry(.036, .042, .56, 10); p.translate(0, .28, 0); siembra(p, mad, L);
    const lar = .88 * SEC / (n - 1) * R * 1.05; for (const y of [.24, .44]) { const t = new T.CylinderGeometry(.024, .026, lar, 8); t.rotateZ(Math.PI / 2); t.translate(0, y, .03); siembra(t, mad, V); }
  }
  await respira();
  // casas de la ciudad: fachadas con balcones y miradores blancos
  {
    const fach = (color, pisos, vanos, tienda) => {
      const W = 640, H = 1100, base = 210; let luces;
      const c = lienzo(W, H, (g) => {
        g.fillStyle = color; g.fillRect(0, 0, W, H); moteado(g, W, H, 5000, 'rgba(255,255,255,.09)', 'rgba(60,30,10,.08)', 3);
        const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, 'rgba(255,240,215,.16)'); z.addColorStop(1, 'rgba(40,20,10,.2)'); g.fillStyle = z; g.fillRect(0, 0, W, H);
        g.fillStyle = '#efe5d3'; g.fillRect(0, 0, W, 34); g.fillRect(0, H - base - 16, W, 16); g.fillStyle = 'rgba(40,20,10,.3)'; g.fillRect(0, 34, W, 7); g.fillRect(0, H - base, W, 6);
        const ap = (H - base - 60) / pisos, av = W / vanos;
        for (let p = 0; p < pisos; p++) for (let v = 0; v < vanos; v++) {
          const w = av * .46, h = ap * .66, x = v * av + (av - w) / 2, y = 52 + p * ap + ap * .12; g.fillStyle = '#f1e8d8'; g.fillRect(x - 10, y - 12, w + 20, h + 14); g.fillStyle = '#23313c'; g.fillRect(x, y, w, h);
          const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, 'rgba(190,215,232,.65)'); d.addColorStop(.5, 'rgba(90,120,140,.2)'); d.addColorStop(1, 'rgba(240,190,130,.35)'); g.fillStyle = d; g.fillRect(x, y, w, h);
          g.fillStyle = '#f6f0e4'; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h * .3, w, 6);
          const by = y + h; g.fillStyle = 'rgba(30,14,6,.28)'; g.fillRect(x - 24, by + 12, w + 48, 16); g.fillStyle = '#e9decb'; g.fillRect(x - 26, by, w + 52, 13); g.strokeStyle = '#26262a'; g.lineWidth = 4; g.strokeRect(x - 22, by - h * .36, w + 44, h * .36); g.lineWidth = 2.4; g.beginPath(); for (let k = x - 14; k < x + w + 20; k += 11) { g.moveTo(k, by - h * .36); g.lineTo(k, by); } g.stroke();
        }
        const y = H - base + 30; for (let v = 0; v < 2; v++) { const x = 40 + v * (W / 2 - 10), w = W / 2 - 70; g.fillStyle = '#f0e6d5'; g.fillRect(x - 9, y - 9, w + 18, base); g.fillStyle = '#2b3942'; g.fillRect(x, y, w, base); const d = g.createLinearGradient(x, y, x + w, y + base); d.addColorStop(0, 'rgba(255,214,150,.85)'); d.addColorStop(1, 'rgba(200,120,50,.45)'); g.fillStyle = d; g.fillRect(x, y + 34, w, base); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff4e2' : tienda; g.fillRect(x - 8 + k * (w + 16) / 8, y - 6, (w + 16) / 8, 44); } g.fillStyle = 'rgba(20,10,0,.35)'; g.fillRect(x, y + 38, w, 9); }
      });
      return tex(c);
    };
    const tipos = []; for (const t of [['#d98e5a', 3, 3, '#00599b'], ['#e8d5ae', 4, 3, '#ff6e01'], ['#c96f54', 3, 2, '#2d6f58'], ['#b9c9cc', 4, 3, '#b63b2e'], ['#ecc377', 3, 3, '#00599b']]) { tipos.push(fach(...t)); await respira(); }
    const lado = new T.MeshStandardMaterial({ color: '#c9b08d', map: tGrano, roughness: 1 }), teja = new T.MeshStandardMaterial({ color: '#a4583a', map: tGrano, roughness: 1 });
    const casa = (a, z, w, h, t, d = 1.5) => { const m = new T.MeshStandardMaterial({ map: tipos[t], roughness: .92 }), g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2 - .08, -d / 2); const b = new T.Mesh(g, [lado, lado, teja, lado, m, lado]); pon(b, a, z, 0, 0, 1, 0); b.castShadow = b.receiveShadow = true; const cg = new T.BoxGeometry(w + .08, .08, d + .1); cg.translate(0, h - .08, -d / 2 + .03); const co = new T.Mesh(cg, new T.MeshStandardMaterial({ color: '#efe4d0', roughness: .9 })); pon(co, a, z, 0, 0, 1, 0); co.castShadow = true; mundo.add(b, co); };
    const anchos = [1.55, 1.85, 1.4, 1.75, 1.5, 1.8]; let x = -.47 * SEC * R; anchos.forEach((w, i) => { casa(3 * SEC + (x + w / 2) / R, -2.85, w * .97, [2.5, 3.1, 2.3, 3.0, 2.45, 2.8][i], [0, 1, 2, 3, 4, 0][i]); x += w * 1.05; });
    x = -.46 * SEC * R; [2, 1.7, 2.1, 1.8, 2].forEach((w, i) => { casa(3 * SEC + (x + w / 2) / R, -5.6, w, [4.1, 4.7, 4.3, 5, 4.2][i], [3, 4, 1, 0, 2][i]); x += w * 1.08; });
    // farolas
    const f = une([[(() => { const g = new T.CylinderGeometry(.018, .03, 1.75, 10); g.translate(0, .87, 0); return g; })(), C('#1f2a30')], [(() => { const g = new T.CylinderGeometry(.055, .07, .14, 12); g.translate(0, .07, 0); return g; })(), C('#1f2a30')], [(() => { const g = new T.ConeGeometry(.11, .08, 12); g.translate(0, 1.99, 0); return g; })(), C('#1f2a30')]]);
    const L = [2.7, 2.9, 3.1, 3.3].map(s => ({ a: s * SEC, z: -1.72 })); siembra(f, mv, L); const b = new T.CylinderGeometry(.075, .05, .19, 12); b.translate(0, 1.85, 0); siembra(b, new T.MeshStandardMaterial({ color: '#ffe3b0', emissive: '#ffb45a', emissiveIntensity: 1.3 }), L, false);
  }

  await respira();
  // bicicletas: su foto recortada, con su sombra verdadera
  const carga = new T.TextureLoader(), fotos = await Promise.all(BICIS.map(b => carga.loadAsync(new URL('./b-' + b.f + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 64, (g, w, h) => { g.scale(1, .5); const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, 'rgba(14,6,0,.75)'); d.addColorStop(.45, 'rgba(14,6,0,.34)'); d.addColorStop(1, 'rgba(14,6,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const bicis = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const l = BICIS[i].l, h = l * t.image.height / t.image.width, g = new T.PlaneGeometry(l, h); g.translate(0, h / 2, 0);
    const G = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, fog: false, side: T.DoubleSide, color: '#fffaf2' })); m.castShadow = true; m.renderOrder = 5; m.userData.i = i;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide }); G.add(m);
    for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(l * .3, .17), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false })); o.rotation.x = -Math.PI / 2; o.position.set(s * l * .295, .022, .01); o.renderOrder = 4; G.add(o); }
    S.add(G); return { G, m, l };
  });

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false;
  const cerca = i => i + Math.round((pos - i) / N) * N; // el puesto de la bici i más próximo
  function coloca() {
    mundo.rotation.z = pos * SEC;
    const op = 1 - suave(.3, .56, Math.abs(pos - cerca(0))); lejos.material.opacity = op; lejos.visible = op > .01;
    bicis.forEach(({ G, m, l }, i) => {
      const d = pos - cerca(i), v = Math.abs(d) < .66; G.visible = v; if (!v) return;
      const x = Math.sign(d) * 6.4 * suave(.24, .66, Math.abs(d)), b = x / R, p = l * .295 / R, a = pos * SEC + b;
      const h1 = alto(a - p, 0), h2 = alto(a + p, 0), h = (h1 + h2) / 2 + .004;
      G.position.set(Math.sin(b) * (R + h) , Math.cos(b) * (R + h) - R, 0); G.rotation.z = -b + Math.atan2(h2 - h1, l * .59) + lim(vel * .035, -.05, .05);
      m.position.y = lento || quieto() ? 0 : Math.abs(Math.sin(pos * 46)) * Math.min(1, Math.abs(vel)) * .012;
    });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860; cam.fov = 28; cam.position.set(0, 1.62, movil ? 6.1 : 6.9); cam.lookAt(0, movil ? .92 : .86, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .165, h * .02, w, h);
    uAlto.value = lejos.position.y = 1.62 - (cam.position.z + 16) * (2.04 / (cam.position.z - ZB)) + .05 - 2.5; // el horizonte, justo encima del agua que gira
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida(), reposo = !arrastra && pos === meta && !vel;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 3.6))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 8)); if (Math.abs(vel) < .002 || q) vel = 0;
    if (solo && !lento) uT.value = uOlas.value = reloj; coloca();
    if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || vel || (solo && !lento)) despierta(); else antes = 0;
  }
  // Si el equipo va justo se quita la brisa y parte de las sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .62, 250, 760); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(bicis.filter(k => k.G.visible).map(k => k.m))[0]; if (t && t.object.userData.i === actual) { location.href = 'producto/' + BICIS[actual].s + '.html'; return; }
    } else { // un gesto claro pasa al terreno siguiente aunque sea corto
      const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .45; // al llegar, la primera bici entra rodando
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
