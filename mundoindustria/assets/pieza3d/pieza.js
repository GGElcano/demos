// Muestrario de paredes: cada trozo se abre por la mitad y enseña cómo trabaja dentro el taco que le va.
// Los tacos y las herramientas son las fotos reales de la tienda; solo las paredes y el banco están modelados.
const PAREDES = [
  { f: 'hormigon', s: 'taco-macho-dit', n: 'Taco macho DIT', p: 'Desde 0,14 € + IVA', d: 'Para hormigón. El clip se abre por igual dentro del agujero y lo sujeta.' },
  { f: 'macizo', s: 'taco-dinamowe-esparrago', n: 'Taco dinamowe espárrago', p: 'Desde 0,30 € + IVA', d: 'Para materiales macizos y cargas medias. No gira al apretarlo.' },
  { f: 'hueco', s: 'taco-duoxpand-t', n: 'Taco DuoXpand T', p: 'Desde 0,69 € + IVA', d: 'Agarra hasta en bloques huecos: tiene dos zonas de expansión que reparten la fuerza.' },
  { f: 'yeso', s: 'anclaje-de-pared-hueca-stellix', n: 'Anclaje de pared hueca Stellix', p: '45,56 € + IVA, 100 unidades', d: 'Para cargas medias y pesadas sobre placa de yeso. Una sola longitud para todos los espesores.' },
  { f: 'aislada', s: 'seta-de-aislamiento-con-taco', n: 'Seta de aislamiento con taco', p: 'Desde 0,17 € + IVA', d: 'Para reparar el aislamiento térmico de una fachada.' }
];
const N = PAREDES.length;
const raiz = document.querySelector('[data-pd]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta, pero los cambios al tocar van suaves
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0; // se monta a trozos para que la página siga viva; la grabadora de vídeos (__paso) la monta de una vez
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 0, irA = i => pinta(i);

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const b = PAREDES[i];
  q$('[data-pd-nombre]').textContent = b.n; q$('[data-pd-precio]').textContent = b.p; q$('[data-pd-para]').textContent = b.d;
  q$('[data-pd-ver]').href = 'producto/' + b.s + '.html';
  if (!q$('[data-pd-foto]').hidden) { const im = q$('[data-pd-img]'); im.src = 'assets/pieza3d/t-' + b.f + '.webp'; im.alt = b.n; }
  raiz.querySelectorAll('[data-pd-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-pd-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.pdIr)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); irA(mod(actual + d)); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-pd-foto]').hidden = false; irA = pinta;
  q$('.pd-txt p').textContent = 'Elige tu pared y mira qué taco de la tienda le va.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
const motas = (g, w, h, n, cl, os, max) => { for (let i = 0; i < n; i++) { g.fillStyle = azar() > .5 ? cl : os; const s = .5 + azar() * max; g.fillRect(azar() * w, azar() * h, s, s); } };
const piedra = (g, x, y, r) => { const k = 7 + (azar() * 4 | 0), a0 = azar() * 6; g.beginPath(); for (let i = 0; i < k; i++) { const a = a0 + i / k * 6.283, q = r * entre(.72, 1.08); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .84); } g.closePath(); };

const ANCHO = 2.3, ALTO = 1.7, FONDO = .56, EJE = ALTO / 2, PASO = 4.7;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40); S.background = new T.Color('#0a2f5e');
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  await respira();

  // luces: lámpara de taller arriba a la izquierda y relleno frío
  S.add(new T.HemisphereLight('#dbe8ff', '#6a4a2c', 1.25));
  const foco = new T.DirectionalLight('#fff0d8', 3.1); foco.position.set(-3.6, 6.2, 5.4); foco.target.position.set(.2, .5, .2); foco.castShadow = true;
  Object.assign(foco.shadow.camera, { left: -6.5, right: 6.5, top: 4.6, bottom: -4.2, near: 1, far: 17 }); foco.shadow.mapSize.set(2048, 2048); foco.shadow.bias = -.0005; foco.shadow.normalBias = .012; foco.shadow.radius = 4;
  S.add(foco, foco.target);

  // panel perforado de taller, en el azul de la casa
  {
    const c = lienzo(1024, 1024, (g, w, h) => {
      g.fillStyle = '#0f4f98'; g.fillRect(0, 0, w, h); motas(g, w, h, 9000, 'rgba(255,255,255,.03)', 'rgba(0,10,40,.05)', 2.2);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = 64 + x * 128, Y = 64 + y * 128; g.fillStyle = 'rgba(160,205,255,.35)'; g.beginPath(); g.arc(X, Y + 2.5, 15, 0, 7); g.fill(); g.fillStyle = '#04203f'; g.beginPath(); g.arc(X, Y, 14, 0, 7); g.fill(); }
    });
    const t = tex(c); t.repeat.set(12, 3.2);
    const m = new T.Mesh(new T.PlaneGeometry(24, 6.4), new T.MeshStandardMaterial({ map: t, roughness: .62 })); m.position.set(0, 3, -2.3); m.receiveShadow = true; S.add(m);
  }
  await respira();

  // banco de madera con dos carriles de acero por donde corren las paredes
  {
    const c = lienzo(2048, 1024, (g, w, h) => {
      const n = 5, a = h / n;
      for (let i = 0; i < n; i++) {
        g.fillStyle = `hsl(${entre(26, 31)},${entre(34, 42)}%,${entre(39, 47)}%)`; g.fillRect(0, i * a, w, a);
        g.save(); g.beginPath(); g.rect(0, i * a, w, a); g.clip();
        for (let k = 0; k < 90; k++) { g.strokeStyle = azar() > .45 ? `rgba(66,36,12,${entre(.05, .2)})` : `rgba(240,205,150,${entre(.04, .13)})`; g.lineWidth = entre(.8, 3.4); const y = (i + azar()) * a, o = entre(4, 16), f = azar() * 6; g.beginPath(); for (let x = -64; x <= w + 64; x += 64) g.lineTo(x, y + Math.sin(x / w * 6.283 * (1 + (k % 2)) + f) * o); g.stroke(); }
        g.restore(); g.fillStyle = 'rgba(28,14,4,.7)'; g.fillRect(0, i * a, w, 3.5);
      }
      for (let k = 0; k < 46; k++) { g.strokeStyle = `rgba(30,16,6,${entre(.08, .25)})`; g.lineWidth = entre(.7, 1.8); const x = azar() * w, y = azar() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + entre(-90, 90), y + entre(-40, 40)); g.stroke(); }
    });
    const t = tex(c); t.repeat.set(3, 1);
    const m = new T.Mesh(new T.PlaneGeometry(24, 6.6), new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .6, roughness: .72 })); m.rotation.x = -Math.PI / 2; m.position.set(0, -.07, 1); m.receiveShadow = true; S.add(m);
    const acero = new T.MeshStandardMaterial({ color: '#b9c0c6', roughness: .36, metalness: .55 });
    for (const z of [-.34, .34]) { const b = new T.Mesh(new T.BoxGeometry(24, .07, .13), acero); b.position.set(0, -.036, z); b.receiveShadow = b.castShadow = true; S.add(b); }
  }
  await respira();

  // materiales de pared
  const mat = (c, rug = .95, bulto = 1.2) => { const t = tex(c); return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: bulto, roughness: rug }); };
  const M = {};
  M.hormigon = mat(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#a5a39c'; g.fillRect(0, 0, w, h); motas(g, w, h, 26000, 'rgba(240,238,230,.3)', 'rgba(60,58,54,.28)', 2.6);
    const tonos = ['#918f89', '#979084', '#84858a', '#a39a8b', '#b6b1a7', '#7b7d80', '#9c968c', '#bfbbb2'];
    for (let i = 0; i < 620; i++) {
      const R = i < 90 ? entre(24, 46) : i < 260 ? entre(12, 24) : entre(4, 11), x = azar() * w, y = azar() * h, s = sem;
      for (const [ox, oy] of [[0, 0], [-w, 0], [0, -h], [-w, -h]]) { sem = s; g.fillStyle = 'rgba(60,58,54,.3)'; piedra(g, x + ox + 1.5, y + oy + 2.5, R); g.fill(); sem = s; g.fillStyle = tonos[i % 8]; piedra(g, x + ox, y + oy, R); g.fill(); }
    }
    motas(g, w, h, 15000, 'rgba(255,255,255,.12)', 'rgba(20,20,20,.14)', 2);
  }));
  await respira();
  M.encofrado = mat(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b4b3ad'; g.fillRect(0, 0, w, h); motas(g, w, h, 12000, 'rgba(255,255,255,.14)', 'rgba(70,70,66,.13)', 2.6); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(66,64,60,.55)'; g.beginPath(); g.arc(azar() * w, azar() * h, entre(1, 4.5), 0, 7); g.fill(); } }), .9, .7);
  await respira();
  const barro = (h0, l0) => mat(lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = `hsl(${h0},48%,${l0}%)`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) { const x = azar() * w, y = azar() * h, R = entre(40, 150), d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, azar() > .5 ? 'rgba(236,150,98,.2)' : 'rgba(92,30,12,.2)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2); }
    motas(g, w, h, 20000, 'rgba(255,205,165,.2)', 'rgba(70,20,8,.24)', 3);
    for (let i = 0; i < 120; i++) { g.fillStyle = azar() > .5 ? 'rgba(60,22,12,.5)' : 'rgba(235,200,170,.5)'; piedra(g, azar() * w, azar() * h, entre(2, 6)); g.fill(); }
  }));
  M.ladrillo = barro(14, 44); await respira();
  M.ladrillo2 = barro(18, 50); await respira();
  M.mortero = mat(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b8b0a2'; g.fillRect(0, 0, w, h); motas(g, w, h, 17000, 'rgba(255,250,238,.3)', 'rgba(74,64,50,.3)', 2.8); }));
  M.yeso = mat(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h); motas(g, w, h, 9000, 'rgba(255,255,255,.5)', 'rgba(140,134,122,.16)', 2.4); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(120,114,104,.32)'; g.beginPath(); g.arc(azar() * w, azar() * h, entre(.7, 2.4), 0, 7); g.fill(); } }), .95, .5);
  M.pintura = new T.MeshStandardMaterial({ color: '#e7e3d8', roughness: .85 });
  M.carton = new T.MeshStandardMaterial({ color: '#b79f7c', roughness: .95 });
  await respira();
  // aislante gris de fachada: bolitas prensadas
  M.aislante = mat(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#5f656c'; g.fillRect(0, 0, w, h); const p = 32;
    for (let y = 0; y < h / p; y++) for (let x = 0; x < w / p; x++) {
      const X = (x + (y % 2) * .5 + entre(.32, .68)) * p, Y = (y + entre(.32, .68)) * p, R = p * entre(.48, .6), l = entre(56, 70);
      for (const ox of [0, -w]) { const d = g.createRadialGradient(X + ox - 4, Y - 5, 1, X + ox, Y, R); d.addColorStop(0, `hsl(212,6%,${l + 9}%)`); d.addColorStop(.8, `hsl(212,6%,${l}%)`); d.addColorStop(1, `hsl(212,7%,${l - 15}%)`); g.fillStyle = d; g.beginPath(); g.arc(X + ox, Y, R, 0, 7); g.fill(); }
    }
  }), 1, 1.4);
  await respira();
  M.revoco = mat(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#e6d3ac'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,246,222,.5)' : 'rgba(128,100,58,.26)'; piedra(g, azar() * w, azar() * h, entre(1.5, 4.6)); g.fill(); } }), 1, 2.2);
  M.malla = mat(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#a9a69e'; g.fillRect(0, 0, w, h); motas(g, w, h, 9000, 'rgba(255,255,255,.2)', 'rgba(60,60,56,.2)', 2.6); g.strokeStyle = 'rgba(228,240,250,.85)'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const q = i * 32 + 16; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, h); g.moveTo(0, q); g.lineTo(w, q); g.stroke(); } }));
  await respira();
  M.lana = mat(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#c9a64c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const x = azar() * w, y = azar() * h, a = entre(-.5, .5), l = entre(14, 60); g.strokeStyle = azar() > .5 ? `rgba(250,226,150,${entre(.1, .34)})` : `rgba(112,80,20,${entre(.1, .3)})`; g.lineWidth = entre(.7, 2.2); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + entre(-9, 9), x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }), 1, 3);
  M.chapa = new T.MeshStandardMaterial({ color: '#aeb6bd', roughness: .38, metalness: .6, side: T.DoubleSide });
  await respira();

  // un trozo de pared: caja con aristas matadas y media caña donde entra el taco. lado -1: mitad de atrás; 1: la que se abre
  const juntos = new Map();
  function trozo(G, lado, x0, x1, y0, y1, m, { rad = 0, cara = null, caraD = null, mete = 0 } = {}) {
    const a = -lado, D = FONDO - mete, s = new T.Shape(), b = .007; // el dibujo va en (−z, y) y se estira a lo ancho
    const con = rad && y0 < EJE - rad && y1 > EJE + rad;
    s.moveTo(a * mete, y0); s.lineTo(a * D, y0); s.lineTo(a * D, y1); s.lineTo(a * mete, y1);
    if (con) { s.lineTo(a * mete, EJE + rad); for (let i = 1; i < 16; i++) { const g = Math.PI * i / 16; s.lineTo(a * (mete + Math.sin(g) * rad), EJE + Math.cos(g) * rad); } s.lineTo(a * mete, EJE - rad); }
    s.closePath();
    let g = new T.ExtrudeGeometry(s, { depth: x1 - x0 - b * 2, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 1, curveSegments: 8 });
    g.translate(0, 0, x0 + b); g.rotateY(Math.PI / 2); if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, ox = azar(), oy = azar(), e = .55, cubos = [[], [], []];
    for (let i = 0; i < p.count; i += 3) {
      const nx = (n.getX(i) + n.getX(i + 1) + n.getX(i + 2)) / 3, ny = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3, ax = Math.abs(nx), ay = Math.abs(ny);
      for (let k = i; k < i + 3; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); if (ax > .8) uv.setXY(k, Z * e + ox, Y * e + oy); else if (ay > .8) uv.setXY(k, X * e + ox, Z * e + oy); else uv.setXY(k, X * e + ox, Y * e + oy); }
      cubos[nx < -.8 && cara ? 1 : nx > .8 && caraD ? 2 : 0].push(i, i + 1, i + 2);
    }
    [m, cara, caraD].forEach((mm, c) => {
      if (!cubos[c].length) return; const k = G.uuid + mm.uuid; if (!juntos.has(k)) juntos.set(k, { G, m: mm, P: [], Q: [], U: [] });
      const j = juntos.get(k); for (const i of cubos[c]) { j.P.push(p.getX(i), p.getY(i), p.getZ(i)); j.Q.push(n.getX(i), n.getY(i), n.getZ(i)); j.U.push(uv.getX(i), uv.getY(i)); }
    });
    g.dispose();
  }
  function cierra() {
    for (const { G, m, P, Q, U } of juntos.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); }
    juntos.clear();
  }
  const I = -ANCHO / 2, F = ANCHO / 2; // I: cara de fuera (izquierda); F: la de dentro
  const LEVANTA = {
    hormigon(G, l) { trozo(G, l, I, F, 0, ALTO, M.hormigon, { rad: .108, cara: M.encofrado, caraD: M.encofrado }); },
    macizo(G, l) {
      trozo(G, l, I + .015, F - .015, .012, ALTO - .012, M.mortero, { rad: .17, mete: .012 });
      const h = .54, j = .055, y1 = EJE - h / 2; trozo(G, l, I, F, y1, y1 + h, M.ladrillo, { rad: .134 });
      for (const [a, b] of [[0, y1 - j], [y1 + h + j, ALTO]]) { trozo(G, l, I, -j / 2, a, b, M.ladrillo2); trozo(G, l, j / 2, F, a, b, M.ladrillo); }
    },
    hueco(G, l) {
      const rad = .098, e = .075, x0 = I + .1, col = 4, w = (F - x0 - e) / col, filas = 3, y0 = .07, H = ALTO - .14, hf = (H - e) / filas;
      trozo(G, l, I, x0, 0, ALTO, M.yeso, { rad, cara: M.pintura });
      for (const [a, b] of [[0, y0], [ALTO - y0, ALTO]]) trozo(G, l, x0, F, a, b, M.mortero);
      for (let c = 0; c <= col; c++) trozo(G, l, x0 + c * w, x0 + c * w + e, y0, y0 + H, M.ladrillo2, { rad });
      for (let f = 0; f <= filas; f++) for (let c = 0; c < col; c++) trozo(G, l, x0 + c * w + e - .012, x0 + (c + 1) * w + .012, y0 + f * hf, y0 + f * hf + e, M.ladrillo2, { mete: .002 });
    },
    yeso(G, l) {
      const e = .24, c = .018;
      for (const x of [I, F - e]) {
        const fuera = x === I, rad = fuera ? .15 : 0;
        trozo(G, l, x, x + c, 0, ALTO, M.carton, { rad, cara: fuera ? M.pintura : null });
        trozo(G, l, x + c, x + e - c, 0, ALTO, M.yeso, { rad });
        trozo(G, l, x + e - c, x + e, 0, ALTO, M.carton, { rad, caraD: fuera ? null : M.pintura });
      }
      for (const y of [.012, ALTO - .012]) { const o = new T.Mesh(new T.BoxGeometry(ANCHO - e * 2, .024, FONDO), M.chapa); o.position.set(0, y, l * FONDO / 2); o.castShadow = o.receiveShadow = true; G.add(o); }
    },
    aislada(G, l) {
      const rad = .05, a = I + .12, b = a + .92, h1 = 1.24;
      trozo(G, l, I, I + .05, h1 + .12, ALTO, M.mortero, { cara: M.revoco }); trozo(G, l, I + .05, a, h1, ALTO, M.mortero, { cara: M.malla });
      trozo(G, l, a, b, 0, ALTO, M.aislante, { rad });
      trozo(G, l, b, b + .05, 0, ALTO, M.mortero, { rad });
      trozo(G, l, b + .05, F, .012, ALTO - .012, M.mortero, { rad: rad + .04, mete: .012 });
      const h = .54, j = .055, y1 = EJE - h / 2;
      for (const [p, q, k] of [[0, y1 - j, 0], [y1, y1 + h, 1], [y1 + h + j, ALTO, 0]]) trozo(G, l, b + .05, F, p, q, k ? M.ladrillo : M.ladrillo2, { rad });
    }
  };
  // foto del taco: escala (unidades por píxel), en qué píxel queda la cara de la pared y, si la lleva, la pieza que se aprieta después
  const TACO = {
    hormigon: { px: 1.42 / 690, borde: 176, entra: .95 },
    macizo: { px: 1.36 / 652, borde: 162, entra: .95 },
    hueco: { px: 1.98 / 576, borde: 14, entra: 1.2, dos: 'hueco-tornillo', corre: 398 },
    yeso: { px: 1.36 / 720, borde: 216, entra: .95 },
    aislada: { px: 1.5 / 620, borde: 44, entra: 1.15, x: .12, dos: 'aislada-clavo', corre: 104 }
  };
  const carga = new T.TextureLoader(), foto = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  function plano(t, k) {
    const m = new T.Mesh(new T.PlaneGeometry(t.image.width * k, t.image.height * k), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide, color: '#f3efe8' }));
    m.castShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); return m;
  }
  const mancha = tex(lienzo(256, 128, (g, w, h) => { g.filter = 'blur(13px)'; g.fillStyle = 'rgba(12,5,0,.85)'; g.fillRect(34, 32, w - 68, h - 64); }));
  const bloques = [];
  for (const p of PAREDES) {
    const G = new T.Group(), atras = new T.Group(), bisagra = new T.Group(), tapa = new T.Group(); G.add(atras, bisagra); bisagra.add(tapa);
    LEVANTA[p.f](atras, -1); LEVANTA[p.f](tapa, 1); cierra();
    if (p.f === 'yeso') { // lana mineral en la cámara, detrás del anclaje
      const g = new T.PlaneGeometry(ANCHO - .5, ALTO - .06, 60, 44), q = g.attributes.position;
      for (let k = 0; k < q.count; k++) { const x = q.getX(k), y = q.getY(k); q.setZ(k, Math.sin(x * 9 + y * 4) * .02 + Math.sin(y * 13 - x * 5) * .018 + entre(-.012, .012)); } g.computeVertexNormals();
      const l = new T.Mesh(g, M.lana); l.position.set(0, EJE, -.36); l.receiveShadow = true; atras.add(l);
      const l2 = l.clone(); l2.rotation.y = Math.PI; l2.position.z = .36; tapa.add(l2);
    }
    bisagra.position.z = FONDO; tapa.position.z = -FONDO; // se abate hacia delante y queda tumbada en el banco
    const s = new T.Mesh(new T.PlaneGeometry(ANCHO * 1.4, FONDO * 3.6), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: .8 })); s.rotation.x = -Math.PI / 2; s.position.y = -.066; s.renderOrder = -1; G.add(s);
    const c = TACO[p.f], t = await foto('t-' + p.f), a = plano(t, c.px), x = I + (c.x || 0) + (t.image.width / 2 - c.borde) * c.px; a.position.set(x, EJE, .004); a.renderOrder = 6;
    const Q = { G, bisagra, a, x, entra: c.entra };
    if (c.dos) { const td = await foto('t-' + c.dos), b = plano(td, c.px); Q.b = b; Q.xb = (2 - (t.image.width + td.image.width) / 2) * c.px; Q.corre = c.corre * c.px; b.position.set(Q.xb, 0, -.006); b.renderOrder = 5; a.add(b); }
    G.add(a); S.add(G); bloques.push(Q); await respira();
  }

  // herramientas de la tienda colgadas del panel
  for (const [n, x, y, alto] of [['giramachos', -1.75, 2.42, .74], ['martillo', -.72, 2.4, .98], ['llave', .34, 2.42, .86], ['remachadora', 1.38, 2.4, .96], ['atornillador', 2.24, 2.42, .84], ['paleta', 3.28, 2.42, .72], ['remachadora2', 4.2, 2.4, .96], ['nivel', -3, 2.42, .2], ['nivel', 5.3, 2.42, .2]]) {
    const t = await foto('h-' + n), m = plano(t, alto / t.image.height); m.position.set(x, y, -2.14); m.material.color.set('#cfd3da'); S.add(m); await respira();
  }

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, posS = -9;
  const cerca = i => i + Math.round((pos - i) / N) * N;
  function coloca() {
    bloques.forEach((b, i) => {
      const d = cerca(i) - pos, l = Math.abs(d); b.G.visible = l < 1.6; if (!b.G.visible) return;
      b.G.position.x = d * PASO;
      const abre = 1 - suave(.1, .5, l), dentro = 1 - suave(.02, .3, l), aprieta = 1 - suave(0, .13, l);
      b.bisagra.rotation.x = abre * Math.PI / 2;
      b.a.position.x = b.x - (1 - dentro) * b.entra; b.a.material.opacity = 1 - suave(.3, .5, l); b.a.visible = l < .5; b.a.castShadow = l < .36;
      if (b.b) { b.b.position.x = b.xb + aprieta * b.corre; b.b.material.opacity = b.a.material.opacity; b.b.castShadow = b.a.castShadow; }
    });
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860, cabe = (movil ? 3.75 : 3.35) / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), lejos = movil ? Math.max(8.2, cabe) : Math.max(9.1, cabe / .6);
    cam.position.set(-1.5, .75 + lejos * .27, lejos * .96); cam.lookAt(movil ? .1 : -.12, movil ? 1.02 : 1.07, .35);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .175, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 3.4))); if (Math.abs(meta - pos) < .0004) pos = meta;
    coloca(); if (pos !== posS) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || arrastra) despierta(); else antes = 0;
  }
  // Si el equipo va justo, baja algo la resolución; nunca de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  // arrastre con ratón y dedo; un toque sobre la pared abierta abre la ficha de su taco y sobre otra pared la trae
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .5, 250, 640); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const k = bloques.findIndex(q => q.G.visible && rayo.intersectObject(q.G, true).length);
      if (k === actual) { location.href = 'producto/' + PAREDES[actual].s + '.html'; return; } if (k >= 0) irA(k);
    } else { // un gesto claro pasa a la pared siguiente aunque sea corto
      const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .5; // al llegar, la primera pared se abre
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
