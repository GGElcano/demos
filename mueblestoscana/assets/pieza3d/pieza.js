// Un plano de papel que se levanta y se convierte en la habitación ya amueblada, como los proyectos en 3D que hace la tienda.
// Los muebles son sus fotos reales; solo el papel, las paredes, el suelo y las telas están modelados.
const PIDE = 'Pedir precio';
// f: foto, s: ficha, x y z: sitio en metros, a: ancho en metros, w y d: lo que ocupa en el plano, t: dibujo, y: altura si cuelga
const SALAS = [
  { n: 'Salón', pared: '#5b929e', suelo: 'roble', alfombra: [.15, .55, 3.5, 2.2, '#e9e2d6', '#d9cfbe'], ventana: [-2.35, -.95], m: [
    { f: 'sofa', s: 'sofa-toscana-de-divani', n: 'Sofá chaiselongue Toscana', p: PIDE, x: -.55, z: -.55, a: 3.25, w: 3.25, d: 2.15, t: 'sofa', c: '325 x 215 cm' },
    { f: 'mesa', s: 'mesa-de-centro-convertible-motor', n: 'Mesa de centro convertible', p: '849 €', x: .35, z: 1.02, a: 1.3, w: 1.1, d: .7, t: 'rect', c: '110 x 70 cm' },
    { f: 'gala', s: 'sillon-gala', n: 'Sillón relax Gala', p: PIDE, x: 2.0, z: .55, a: .8, w: .8, d: .85, t: 'sillon' },
    { f: 'london', s: 'estanteria-london', n: 'Estantería London', p: PIDE, x: 1.85, z: -1.62, a: 1.56, w: 1.56, d: .34, t: 'rect', c: '156 x 34 cm' }] },
  { n: 'Comedor', pared: '#dfb06a', suelo: 'espiga', alfombra: [0, .55, 3.4, 2.3, '#e6ddcd', '#c9b79a'], ventana: [1.0, 2.3], m: [
    { f: 'eliptica', s: 'mesa-de-comedor-eliptica', n: 'Mesa de comedor elíptica', p: '549 €', x: 0, z: .4, a: 2.1, w: 2, d: 1, t: 'elipse', c: '200 x 100 cm' },
    { f: 'nori', s: 'silla-nori', n: 'Silla Nori', p: PIDE, x: 1.5, z: .95, a: .62, w: .52, d: .52, t: 'silla' },
    { f: 'pereira', s: 'silla-pereira', n: 'Silla Pereira', p: PIDE, x: -1.55, z: .85, a: .66, w: .54, d: .54, t: 'silla' },
    { f: 'aparador', s: 'aparador-ocedg', n: 'Aparador de chapa natural', p: PIDE, x: -.95, z: -1.55, a: 1.8, w: 1.8, d: .45, t: 'rect' },
    { f: 'espejo', s: 'espejo-11390-92-ocedg', n: 'Espejo de madera', p: PIDE, x: -.95, y: 1.2, z: -1.99, a: .95, muro: true }] },
  { n: 'Dormitorio', pared: '#c08d99', suelo: 'roble', alfombra: [-.1, .5, 3.5, 2.3, '#ece6de', '#d8cbc0'], ventana: [1.05, 2.4], m: [
    { f: 'cama', s: 'cama-tapizada-denia-90-o-150', n: 'Cama tapizada Dénia con canapé', p: '649 €', x: -.45, z: -.3, a: 2.35, w: 1.6, d: 2.05, t: 'cama' },
    { f: 'aixi', s: 'mesita-aixi', n: 'Mesita Aixi', p: PIDE, x: -2.15, z: -1.1, a: .6, w: .55, d: .42, t: 'rect' },
    { f: 'tocador', s: 'tocador-nb13', n: 'Tocador NB13', p: PIDE, x: 1.85, z: .1, a: 1.35, w: 1.1, d: .5, t: 'rect' }] }
];
const W = 5.6, D = 4, H = 2.5, GR = .13, REPOSO = 1.3;
const raiz = document.querySelector('[data-pl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');       // el botón: todo al instante
const sinVida = () => mqQuieto.matches || quieto();                                  // el ajuste del sistema: nada se mueve solo
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = 0, irSala = i => pinta(i), alPlano = () => {};

function pinta(i) {
  actual = i;
  raiz.querySelectorAll('[data-pl-sala]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.plSala === i));
  q$('[data-pl-lista]').replaceChildren(...SALAS[i].m.filter(m => !m.muro).map(m => {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
    a.href = 'producto/' + m.s + '.html'; b.textContent = m.n; s.textContent = m.p; a.append(b, s); li.append(a); return li;
  }));
}
pinta(0);
raiz.querySelectorAll('[data-pl-sala]').forEach(b => b.addEventListener('click', () => irSala(+b.dataset.plSala)));
q$('[data-pl-plano]').addEventListener('click', () => alPlano());

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-pl-foto]').hidden = false; q$('[data-pl-plano]').hidden = true;
  q$('.pl-txt p').textContent = 'En Muebles Toscana te miden la casa y te hacen el proyecto en 3D gratis. Elige una habitación y mira qué muebles lleva.';
  irSala = i => { pinta(i); const im = q$('[data-pl-foto] img'); im.src = 'assets/pieza3d/m-' + SALAS[i].m[0].f + '.webp'; im.alt = SALAS[i].m[0].n; };
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false); r.setClearColor(0, 0);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .5, 60);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .9, ...o });

  S.add(new T.HemisphereLight('#ffffff', '#b9aea0', 2));
  const sol = new T.DirectionalLight('#fff1dd', 2.2); sol.position.set(-3.4, 8.4, 6.2); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -5.6, right: 5.6, top: 4.6, bottom: -4.6, near: 2, far: 18 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 7; S.add(sol, sol.target);

  // la mesa donde está el plano: solo recoge la sombra
  const mesa = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .12 })); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.05; mesa.receiveShadow = true; S.add(mesa);

  // el papel, con las dos puntas enrolladas
  const PW = 7.6, PD = 5.7, E = 240;
  await Promise.race([Promise.all([document.fonts.load("80px 'La Belle Aurore'"), document.fonts.load("500 40px Montserrat")]), new Promise(f => setTimeout(f, 2500))]).catch(() => {});
  const mueble = (g, m) => { // cada mueble, dibujado como en un plano de decorador
    const w = m.w * E, d = m.d * E; g.save(); g.translate((m.x + PW / 2) * E, (m.z + PD / 2) * E); g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
    const caja = (x, y, a, b, k = 12) => g.roundRect(x, y, a, b, k);
    if (m.t === 'elipse') g.ellipse(0, 0, w / 2, d / 2, 0, 0, 7);
    else if (m.t === 'sofa') { const f = d * .47, c = w * .3; caja(-w / 2, -d / 2, w, f, 22); caja(-w / 2, -d / 2, c, d, 22); caja(-w / 2, -d / 2, w, f * .28, 14); g.moveTo(w * .12, -d / 2 + f * .28); g.lineTo(w * .12, -d / 2 + f); }
    else if (m.t === 'sillon') { caja(-w / 2, -d / 2, w, d, 26); caja(-w * .3, -d * .26, w * .6, d * .72, 16); }
    else if (m.t === 'silla') { caja(-w / 2, -d / 2, w, d, 22); caja(-w / 2, -d / 2, w, d * .2, 10); }
    else if (m.t === 'cama') { caja(-w / 2, -d / 2, w, d, 14); caja(-w * .43, -d * .44, w * .4, d * .2, 14); caja(w * .03, -d * .44, w * .4, d * .2, 14); g.moveTo(-w / 2, -d * .16); g.lineTo(w / 2, -d * .16); }
    else { caja(-w / 2, -d / 2, w, d, 6); g.moveTo(-w / 2, -d / 2); g.lineTo(w / 2, d / 2); g.moveTo(w / 2, -d / 2); g.lineTo(-w / 2, d / 2); }
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); g.stroke();
    if (m.c) { const y = m.t === 'sofa' ? -d * .1 : 0; g.font = "500 27px Montserrat,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(m.c).width; g.fillStyle = '#0a6079'; g.fillRect(-tw / 2 - 10, y - 20, tw + 20, 40); g.fillStyle = '#fff'; g.fillText(m.c, 0, y); }
    g.restore();
  };
  const plano = sala => lienzo(PW * E, PD * E, (g, w, h) => {
    g.fillStyle = '#005a73'; g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .62); v.addColorStop(0, 'rgba(90,170,190,.3)'); v.addColorStop(1, 'rgba(0,30,44,.22)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.lineWidth = 1.6; for (let i = 0; i * E / 4 < w; i++) { g.strokeStyle = i % 4 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(i * E / 4, 0); g.lineTo(i * E / 4, h); g.moveTo(0, i * E / 4); g.lineTo(w, i * E / 4); g.stroke(); }
    const x0 = (PW - W) / 2 * E, y0 = (PD - D) / 2 * E, x1 = w - x0, y1 = h - y0; g.strokeStyle = g.fillStyle = '#fff';
    g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - 92); g.lineTo(x1, y0 - 92); g.moveTo(x0 - 100, y0); g.lineTo(x0 - 100, y1);
    for (const x of [x0, x1]) { g.moveTo(x, y0 - 112); g.lineTo(x, y0 - 72); } for (const y of [y0, y1]) { g.moveTo(x0 - 120, y); g.lineTo(x0 - 80, y); } g.stroke();
    g.font = "500 38px Montserrat,sans-serif"; g.textAlign = 'center'; g.fillText('5,60 m', w / 2, y0 - 112); g.save(); g.translate(x0 - 122, h / 2); g.rotate(-Math.PI / 2); g.fillText('4,00 m', 0, 0); g.restore();
    g.textAlign = 'left'; g.font = "96px 'La Belle Aurore',cursive"; g.fillText(sala.n, x0, h - 56); g.textAlign = 'right'; g.font = "500 28px Montserrat,sans-serif"; g.fillText('Plano de ejemplo', x1, h - 68);
    g.strokeStyle = '#fff'; g.setLineDash([16, 10]); g.lineWidth = 3; const a = sala.alfombra; g.strokeRect((a[0] - a[2] / 2 + PW / 2) * E, (a[1] - a[3] / 2 + PD / 2) * E, a[2] * E, a[3] * E); g.setLineDash([]);
    sala.m.forEach(m => { if (!m.muro) mueble(g, m); });
  });
  const papel = new T.Mesh(new T.PlaneGeometry(PW, PD), std('#ffffff', { roughness: .95 })); papel.rotation.x = -Math.PI / 2; papel.receiveShadow = true; S.add(papel);
  { const g = new T.CylinderGeometry(.15, .15, PD, 40, 1, true), b = std('#0a5f78', { side: T.DoubleSide, roughness: .8 }), rollo = new T.RingGeometry(.02, .15, 40, 5), c = std('#e9f0f2', { side: T.DoubleSide });
    for (const s of [-1, 1]) { const k = new T.Mesh(g, b); k.rotation.x = Math.PI / 2; k.position.set(s * PW / 2, .12, 0); k.castShadow = true; S.add(k); for (const z of [-1, 1]) { const o = new T.Mesh(rollo, c); o.position.set(s * PW / 2, .12, z * PD / 2); if (z < 0) o.rotation.y = Math.PI; S.add(o); } } }
  await respira();

  // suelos de madera
  const tabla = (g, x, y, l, a) => {
    const b = 58 + azar() * 9; g.save(); g.beginPath(); g.rect(x, y, l, a); g.clip(); g.fillStyle = `hsl(${31 + azar() * 4},${34 + azar() * 7}%,${b}%)`; g.fillRect(x, y, l, a);
    for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(${azar() > .45 ? '96,60,28' : '255,232,200'},${.05 + azar() * .12})`; g.lineWidth = .8 + azar() * 2.2; const v = y + azar() * a; g.beginPath(); g.moveTo(x, v); g.bezierCurveTo(x + l * .3, v + azar() * 10 - 5, x + l * .7, v + azar() * 10 - 5, x + l, v + azar() * 6 - 3); g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(60,34,14,.42)'; g.lineWidth = 1.6; g.strokeRect(x, y, l, a);
  };
  const suelos = {
    roble: tex(lienzo(1792, 1280, (g, w, h) => { const a = 64; for (let y = 0, f = 0; y < h; y += a, f++) for (let x = -azar() * 500; x < w;) { const l = 420 + azar() * 340; tabla(g, x, y, l, a); x += l; } })),
    espiga: tex(lienzo(1792, 1280, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); const a = 56, l = 280; for (let j = -34; j < 34; j++) for (let i = -8; i < 8; i++) { const x = i * l * 2 + j * a, y = j * a; if (Math.abs(x) > 2100 && Math.abs(x + l) > 2100) continue; const px = x, py = y - i * 0; if (Math.hypot(px, py) < 1500) tabla(g, px, py, l, a); g.save(); g.translate(px + l, py + a); g.rotate(-Math.PI / 2); if (Math.hypot(px + l, py) < 1500) tabla(g, 0, 0, l, a); g.restore(); } g.restore(); }))
  };
  await respira();
  const tela = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 205 + azar() * 50 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, (x / 4 + y / 4) % 2 ? 4 : 3, 3); } })); tela.wrapS = tela.wrapT = T.RepeatWrapping; tela.repeat.set(4, 3);
  const cielo = tex(lienzo(256, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#cfe6f2'); d.addColorStop(.62, '#f7f4e8'); d.addColorStop(.7, '#c9d3ae'); d.addColorStop(1, '#9fb287'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; for (let i = 0; i < 26; i++) { g.fillStyle = `hsla(${85 + azar() * 25},${22 + azar() * 14}%,${42 + azar() * 18}%,.8)`; g.beginPath(); g.ellipse(azar() * w, 172 + azar() * 26, 12 + azar() * 20, 14 + azar() * 24, 0, 0, 7); g.fill(); } g.filter = 'none'; }));
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(34,20,10,.8)'); d.addColorStop(.5, 'rgba(34,20,10,.42)'); d.addColorStop(1, 'rgba(40,24,12,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const claro = tex(lienzo(256, 256, (g, w, h) => { g.filter = 'blur(9px)'; g.fillStyle = '#fff3d6'; g.fillRect(34, 34, 88, 188); g.fillRect(134, 34, 88, 188); g.filter = 'none'; }));
  await respira();

  // fotos de los muebles
  const carga = new T.TextureLoader(), todos = SALAS.flatMap(s => s.m), fotos = await Promise.all(todos.map(m => carga.loadAsync(new URL('./m-' + m.f + '.webp', import.meta.url).href)));
  const blanco = std('#fbfaf7', { roughness: .8 }), cristal = new T.MeshBasicMaterial({ map: cielo, toneMapped: false }), corte = std('#ffffff', { emissive: '#ffffff', emissiveIntensity: .25 });
  const caja = (w, h, d, m, x, y, z, p) => { const g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
  const salas = [];
  for (const s of SALAS) {
    const G = new T.Group(); G.visible = false; S.add(G);
    const pint = std(s.pared, { roughness: .95 }), seis = [pint, pint, corte, pint, pint, pint], zf = -D / 2 - GR / 2;
    const suelo = new T.Mesh(new T.PlaneGeometry(W, D), std('#ffffff', { map: suelos[s.suelo], roughness: .62, transparent: true, opacity: 0 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = .008; suelo.receiveShadow = true; suelo.renderOrder = 1; G.add(suelo);
    const [ax, az, aw, ad, c1, c2] = s.alfombra, bordes = tex(lienzo(512, 340, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.strokeStyle = c2; g.lineWidth = 9; g.strokeRect(20, 20, w - 40, h - 40); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(90,70,50,.1)'; g.fillRect(azar() * w, azar() * h, 2, 2); } }));
    const alf = new T.Mesh(new T.PlaneGeometry(aw, ad), std('#ffffff', { map: bordes, bumpMap: tela, bumpScale: 1.4, roughness: 1, transparent: true, opacity: 0 })); alf.rotation.x = -Math.PI / 2; alf.position.set(ax, .02, az); alf.receiveShadow = true; alf.renderOrder = 2; G.add(alf);
    // pared del fondo con su ventana
    const fondo = new T.Group(); G.add(fondo); const [v0, v1] = s.ventana, y0 = .85, y1 = 2.12, L = W / 2 + GR;
    caja(v0 + L, H, GR, seis, (v0 - L) / 2, 0, zf, fondo); caja(L - v1, H, GR, seis, (v1 + L) / 2, 0, zf, fondo); caja(v1 - v0, y0, GR, seis, (v0 + v1) / 2, 0, zf, fondo); caja(v1 - v0, H - y1, GR, seis, (v0 + v1) / 2, y1, zf, fondo);
    const vid = new T.Mesh(new T.PlaneGeometry(v1 - v0, y1 - y0), cristal); vid.position.set((v0 + v1) / 2, (y0 + y1) / 2, zf - .03); fondo.add(vid);
    for (const [w, h, x, y] of [[.06, y1 - y0, v0 + .03, y0], [.06, y1 - y0, v1 - .03, y0], [.05, y1 - y0, (v0 + v1) / 2, y0], [v1 - v0, .06, (v0 + v1) / 2, y0], [v1 - v0, .06, (v0 + v1) / 2, y1 - .06]]) caja(w, h, .07, blanco, x, y, zf + .02, fondo);
    caja(v1 - v0 + .14, .04, .2, blanco, (v0 + v1) / 2, y0 - .04, zf + .1, fondo); caja(W, .09, .025, blanco, 0, 0, -D / 2 + .012, fondo);
    // visillos y barra
    const lino = std('#f6f1e8', { side: T.DoubleSide, roughness: 1, transparent: true, opacity: .96 });
    for (const [x, sg] of [[v0 - .1, 1], [v1 + .1, -1]]) { const g = new T.PlaneGeometry(.44, 2.2, 60, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * .035); g.computeVertexNormals(); g.translate(0, 1.13, 0); const k = new T.Mesh(g, lino); k.position.set(x + sg * .06, 0, -D / 2 + .1); k.castShadow = true; fondo.add(k); }
    { const g = new T.CylinderGeometry(.014, .014, v1 - v0 + .8, 12); g.rotateZ(Math.PI / 2); const k = new T.Mesh(g, std('#3b3f40', { roughness: .4, metalness: .5 })); k.position.set((v0 + v1) / 2, 2.25, -D / 2 + .1); fondo.add(k); }
    const lado = sg => { const g = new T.Group(); caja(GR, H, D, seis, sg * (W / 2 + GR / 2), 0, 0, g); caja(.025, .09, D, blanco, sg * (W / 2 - .012), 0, 0, g); G.add(g); return g; }, izq = lado(-1), der = lado(1);
    const luz = new T.Mesh(new T.PlaneGeometry(1.7, 1.5), new T.MeshBasicMaterial({ map: claro, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); luz.rotation.x = -Math.PI / 2; luz.rotation.z = -.22; luz.position.set((v0 + v1) / 2 + .25, .03, -D / 2 + .95); luz.renderOrder = 3; G.add(luz);
    const piezas = s.m.map((m, i) => {
      const t = fotos[todos.indexOf(m)]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const h = m.a * t.image.height / t.image.width, g = new T.PlaneGeometry(m.a, h); g.translate(0, h / 2, 0);
      const k = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide, opacity: 0 })); k.position.set(m.x, .03 + i * .004, m.z + m.d * .28); k.rotation.order = 'YXZ'; k.castShadow = true; k.renderOrder = 6; k.userData.m = m;
      k.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); (m.muro ? fondo : G).add(k); if (m.muro) { k.position.set(m.x, m.y, m.z); k.castShadow = false; return { k, i, muro: true }; }
      const o = new T.Mesh(new T.PlaneGeometry(m.a * 1.2, Math.max(.5, m.d * .8)), new T.MeshBasicMaterial({ map: mancha, transparent: true, opacity: 0, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(m.x, .028, m.z + m.d * .2); o.renderOrder = 4; G.add(o); return { k, o, i };
    });
    salas.push({ G, suelo, alf, fondo, izq, der, luz, piezas, plano: tex(plano(s)) }); await respira();
  }
  const ponSala = i => { salas.forEach((s, k) => { s.G.visible = k === i; }); papel.material.map = salas[i].plano; papel.material.needsUpdate = true; };
  ponSala(0);

  // u: 0, el plano visto desde arriba; 1, la habitación levantada; de 1 a 2 se rodea
  let u = REPOSO, meta = REPOSO, arrastra = false, visible = false, pide = 0, antes = 0, viaje = null, lento = false, movil = false;
  function coloca() {
    const s = salas[vista], sube = suave(0, 1, u), giro = u < 1 ? -.44 * suave(.1, 1, u) : -.44 + .88 * (u - 1), alto = (90.0 - 65.5 * sube) * Math.PI / 180 - .004;
    const dist = (movil ? 14.6 : 13.2) + (movil ? -1.5 : 1.35) * sube, my = .82 * sube; cam.position.set(Math.sin(giro) * Math.cos(alto) * dist, my + Math.sin(alto) * dist, Math.cos(giro) * Math.cos(alto) * dist); cam.lookAt(0, my, 0);
    const pared = Math.max(.012, suave(.08, .85, u)); s.fondo.scale.y = pared;
    s.izq.scale.y = Math.max(.012, pared * (.05 + .95 * suave(-.1, .16, giro))); s.der.scale.y = Math.max(.012, pared * (.05 + .95 * suave(-.1, .16, -giro)));
    s.suelo.material.opacity = suave(.12, .6, u); s.alf.material.opacity = suave(.25, .7, u); s.luz.material.opacity = .5 * suave(.7, 1, u);
    for (const { k, o, i, muro } of s.piezas) { if (muro) { k.material.opacity = suave(.55, .9, u); k.visible = u > .5; continue; } const e = suave(.2 + i * .07, .7 + i * .07, u); k.rotation.x = -Math.PI / 2 * (1 - e); k.rotation.y = giro * .82; k.material.opacity = suave(.12 + i * .05, .4 + i * .05, u); k.visible = k.material.opacity > .01; o.material.opacity = e; }
    const b = q$('[data-pl-plano]'), tx = u < .5 ? 'Ver los muebles' : 'Ver el plano'; if (b.textContent !== tx) b.textContent = tx;
  }
  let vista = 0;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    // que el papel entero quepa a lo ancho en cualquier pantalla
    const util = movil ? 1 : .66, need = 2 * Math.atan(4.25 / (13.6 * cam.aspect * util)) * 180 / Math.PI; cam.fov = lim(need, 27, movil ? 62 : 40);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .165, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.05, real); antes = ms; mideRitmo(real); const previo = u;
    if (viaje) { viaje.t = quieto() ? viaje.T : viaje.t + dt; const k = lim(viaje.t / viaje.T, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; u = viaje.a + (viaje.b - viaje.a) * e; if (k >= 1) { const f = viaje.fin; viaje = null; if (f) f(); } meta = viaje ? viaje.b : u; }
    else { u += (meta - u) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 6))); if (Math.abs(meta - u) < .0006) u = meta; }
    coloca(); if (u !== previo || sucia) { r.shadowMap.needsUpdate = true; sucia = false; } r.render(S, cam);
    if (viaje || u !== meta || sucia) despierta(); else antes = 0;
  }
  // si el equipo va justo se afinan menos las sombras; la nitidez no baja de 1,5 y los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0, sucia = false;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  const viaja = (b, T, fin) => { viaje = { a: u, b, t: 0, T, fin }; despierta(); };
  alPlano = () => viaja(u < .5 ? REPOSO : 0, 1.7);
  irSala = i => {
    if (i === actual) { if (u < .5) viaja(REPOSO, 1.7); return; }
    const l = q$('[data-pl-lista]'); l.classList.add('cambia'); actual = i; raiz.querySelectorAll('[data-pl-sala]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.plSala === i));
    const cambia = () => { vista = actual; ponSala(vista); pinta(vista); l.classList.remove('cambia'); sucia = true; viaja(REPOSO, 1.6); };
    viaja(0, Math.max(.25, .95 * Math.min(1, u)), cambia);
  };
  escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); viaja(lim(u + d * .5, 0, 2), .6); } });

  let x0 = 0, y0 = 0, m0 = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); const t = u > .8 && rayo.intersectObjects(salas[vista].piezas.map(p => p.k))[0]; return t ? t.object.userData.m : null; };
  escena.addEventListener('pointerdown', e => { if (e.button || vista !== actual) return; arrastra = true; viaje = null; x0 = e.clientX; y0 = e.clientY; meta = m0 = u; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); });
  escena.addEventListener('pointermove', e => { if (!arrastra) { if (e.pointerType === 'mouse') escena.style.cursor = tocado(e) ? 'pointer' : ''; return; } meta = lim(m0 + (e.clientX - x0) / lim(escena.clientWidth * .42, 200, 520), 0, 2); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { const m = tocado(e); if (m) location.href = 'producto/' + m.s + '.html'; else if (u < .3) viaja(REPOSO, 1.7); return; }
    if (meta < 1) viaja(meta > (dx > 0 ? .15 : .7) ? 1.02 : 0, .8); despierta(); // no se queda a medio levantar
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  salas.forEach(s => { s.G.visible = true; }); medida(); await prepara(r, S, cam); for (const s of salas) r.initTexture(s.plano); ponSala(0);
  let entra = !sinVida(); if (entra) { u = meta = 0; } coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { const e = es[es.length - 1]; visible = e.isIntersecting; antes = 0; despierta(); if (entra && e.intersectionRatio > .45) { entra = false; setTimeout(() => { if (!arrastra && u === 0 && !viaje) viaja(REPOSO, 2.6); }, 500); } }, { threshold: [.02, .5] }).observe(escena);
}
