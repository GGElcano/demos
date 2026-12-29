// Una encimera de cocina sin fin: al arrastrarla pasan las horas, el sol de la ventana cruza la pared y por la noche se encienden las lámparas.
// Los productos son las fotos reales de la tienda; solo la cocina está modelada.
const COSAS = [
  { f: 'batidora', s: 'tefal-blendforce-ii-bl439d', n: 'Batidora Tefal Blendforce II', d: 'Jarra de cristal de 1,75 L y 800 W', p: '79,99 €', a: 'El batido del desayuno', alto: 1.72, z: .1 },
  { f: 'olla', s: 'olla-magefesa-black-16cm', n: 'Olla Magefesa Black de 16 cm', d: 'Antiadherente, para gas, vitro e inducción', p: '16,90 €', a: 'El guiso de la comida', alto: .9, z: .12 },
  { f: 'sarten', s: 'tefal-primary-sarten-20cm', n: 'Sartén Tefal Primary de 20 cm', d: 'De acero inoxidable, con antiadherente', p: '29,90 €', a: 'Una tortilla al caer la tarde', alto: .93, z: .3 },
  { f: 'freidora', s: 'tefal-actifry-genius-xl-yv9700', n: 'Freidora sin aceite Tefal ActiFry Genius XL', d: 'Con nueve menús automáticos, hasta 8 personas', p: '349 €', a: 'La cena de toda la familia', alto: 1.42, z: .12 }
];
const HORAS = [8.5, 14, 19.5, 21.5, 32.5];
const N = 4, D = 3.3;
const raiz = document.querySelector('[data-dc]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mq.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N;
let actual = 1, irA = i => { pinta(i); reloj(i); };

function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const c = COSAS[i];
  q$('[data-dc-nombre]').textContent = c.n; q$('[data-dc-dato]').textContent = c.d; q$('[data-dc-precio]').textContent = c.p; q$('[data-dc-para]').textContent = c.a;
  q$('[data-dc-ver]').href = 'producto/' + c.s + '.html';
  const im = q$('[data-dc-img]'); if (!q$('[data-dc-foto]').hidden) { im.src = 'assets/pieza3d/c-' + c.f + '.webp'; im.alt = c.n; }
  raiz.querySelectorAll('[data-dc-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
function reloj(u) {
  const t = mod(u), k = Math.floor(t), h = HORAS[k] + (HORAS[k + 1] - HORAS[k]) * (t - k);
  q$('[data-dc-h]').setAttribute('transform', `rotate(${h % 12 * 30} 50 50)`); q$('[data-dc-m]').setAttribute('transform', `rotate(${h % 1 * 360} 50 50)`);
  const m = Math.round(h * 12) * 5 % 1440, tx = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), e = q$('[data-dc-reloj]');
  if (e.textContent !== tx) e.textContent = tx;
}
reloj(1);
raiz.querySelectorAll('[data-dc-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.dcIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(mod(actual + d)); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-dc-foto]').hidden = false; irA = i => { pinta(i); reloj(i); };
  q$('.dc-txt p').textContent = 'Elige un momento del día y mira con qué se cocina y lo que cuesta.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth || 600, escena.clientHeight || 600, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.opacity = 0; escena.appendChild(cv);
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#6f8ba0');
  const cam = new T.PerspectiveCamera(33, 1, .1, 40);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  await respira();

  // reflejos de estudio: una habitación sencilla con ventana
  { const E = new T.Scene(), caja = new T.Mesh(new T.BoxGeometry(10, 6, 10), new T.MeshBasicMaterial({ color: '#8b8a88', side: T.BackSide })); E.add(caja);
    const v = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshBasicMaterial({ color: new T.Color(7, 7, 7), side: T.DoubleSide })); v.position.set(-2, 1, 4.9); E.add(v);
    const te = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.6, 1.6), side: T.DoubleSide })); te.rotation.x = Math.PI / 2; te.position.y = 2.95; E.add(te);
    const P = new T.PMREMGenerator(r); S.environment = P.fromScene(E, .03).texture; P.dispose(); }
  await respira();

  const hemi = new T.HemisphereLight('#ffffff', '#8a6a48', 1); S.add(hemi);
  // el sol entra por una ventana de seis cristales, con las hojas de una planta en el alféizar
  const gobo = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(2px)'; g.fillStyle = '#fff';
    for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) g.fillRect(92 + x * 112, 100 + y * 158, 100, 146);
    g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 4;
    for (const [x0, y0, a0, l] of [[420, 420, -2.2, 210], [440, 420, -1.8, 170], [395, 425, -2.7, 150], [110, 420, -1.1, 110]]) {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a0) * l, y0 + Math.sin(a0) * l); g.stroke();
      for (let k = 2; k < 9; k++) for (const s of [-1, 1]) { const q = k / 8 * l, x = x0 + Math.cos(a0) * q, y = y0 + Math.sin(a0) * q, a = a0 + s * .8; g.beginPath(); g.ellipse(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 18, 7, a, 0, 7); g.fill(); }
    }
  });
  const tg = new T.CanvasTexture(gobo); tg.colorSpace = T.SRGBColorSpace;
  const sol = new T.SpotLight('#fff', 0, 0, .33, .2, 0); sol.map = tg; sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.camera.near = 4; sol.shadow.camera.far = 16; sol.shadow.bias = -.0008; sol.shadow.radius = 4;
  S.add(sol, sol.target);
  const lamp = new T.SpotLight('#ffc98a', 0, 9, .95, 1, 1.2); lamp.position.set(0, 3.1, 1.5); lamp.target.position.set(0, .2, -.3); S.add(lamp, lamp.target);
  await respira();

  // azulejo esmaltado hecho a mano: cada pieza con su tono y su inclinación
  const AW = 8, AH = 16; const tonos = []; for (let i = 0; i < AW * AH; i++) tonos.push(azar());
  const junta = (g, w, h, f) => { const a = w / AW, b = h / AH; for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) f(x * a + 2, y * b + 2, a - 4, b - 4, tonos[y * AW + x], tonos[(y * AW + x * 7 + 3) % tonos.length]); };
  const cAz = lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#b9c3c9'; g.fillRect(0, 0, w, h); junta(g, w, h, (x, y, a, b, t, t2) => { const d = g.createLinearGradient(x, y, x + a * t2, y + b); const l = 50 + t * 13; d.addColorStop(0, `hsl(${205 + t2 * 8},${27 + t2 * 9}%,${l + 4}%)`); d.addColorStop(1, `hsl(${207 + t2 * 6},${30 + t * 8}%,${l - 3}%)`); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, a, b, 4); g.fill(); }); });
  await respira();
  const cAzB = lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); junta(g, w, h, (x, y, a, b, t, t2) => { const d = g.createLinearGradient(x, y, x + a, y + b * (t2 - .5) * 2); d.addColorStop(0, `rgb(${[0, 0, 0].map(() => Math.round(150 + t * 50))})`); d.addColorStop(1, `rgb(${[0, 0, 0].map(() => Math.round(150 + t2 * 50))})`); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, a, b, 6); g.fill(); }); });
  await respira();
  const PW = 16, tAz = tex(cAz, PW / 2.4, 3.2 / 2.4), tAzB = tex(cAzB, PW / 2.4, 3.2 / 2.4, false);
  const pared = new T.Mesh(new T.PlaneGeometry(PW, 3.2), new T.MeshStandardMaterial({ map: tAz, bumpMap: tAzB, bumpScale: 1.6, roughness: .3, metalness: 0 })); pared.position.set(0, 1.6, -1.05); pared.receiveShadow = true; S.add(pared);

  // encimera de roble a listones
  const cR = lienzo(2048, 512, (g, w, h) => {
    const n = 8, a = h / n;
    for (let i = 0; i < n; i++) {
      const x0 = azar() * w; let x = 0;
      while (x < w) {
        const l = Math.min(w - x, 420 + azar() * 420), lum = 50 + azar() * 11; const X = x;
        g.save(); g.beginPath(); g.rect(X, i * a, l, a); g.clip(); g.fillStyle = `hsl(${30 + azar() * 4},${42 + azar() * 8}%,${lum}%)`; g.fillRect(X, i * a, l, a);
        for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${azar() > .4 ? '105,62,24' : '255,226,178'},${.05 + azar() * .13})`; g.lineWidth = .7 + azar() * 2; const y = i * a + azar() * a, c = azar() * 14 - 7; g.beginPath(); g.moveTo(X, y); g.bezierCurveTo(X + l * .3, y + c, X + l * .6, y - c, X + l, y + c * .4); g.stroke(); }
        g.restore(); g.fillStyle = 'rgba(70,38,12,.5)'; g.fillRect(X + l - 1.5, i * a, 1.5, a); x += l;
      }
      g.fillStyle = 'rgba(70,38,12,.45)'; g.fillRect(0, i * a, w, 1.5);
    }
  });
  await respira();
  const RL = 4.4, tR = tex(cR, PW / RL, 1), tRc = tex(cR, PW / RL, .12);
  const roble = new T.MeshStandardMaterial({ map: tR, roughness: .5, envMapIntensity: .6 });
  const tabla = new T.Mesh(new T.PlaneGeometry(PW, 2.1), roble); tabla.rotation.x = -Math.PI / 2; tabla.position.set(0, 0, 0); tabla.receiveShadow = true; S.add(tabla);
  const canto = new T.Mesh(new T.PlaneGeometry(PW, .15), new T.MeshStandardMaterial({ map: tRc, roughness: .55, color: '#e3d3bf' })); canto.position.set(0, -.075, 1.05); S.add(canto);
  const bajo = new T.Mesh(new T.PlaneGeometry(PW, 2), new T.MeshStandardMaterial({ color: '#0d0754', roughness: .6 })); bajo.position.set(0, -1.15, .93); bajo.receiveShadow = true; S.add(bajo);
  const vuelo = new T.Mesh(new T.PlaneGeometry(PW, .3), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(lienzo(4, 64, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(0,0,20,.75)'); d.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); })) })); vuelo.position.set(0, -.3, 1.005); vuelo.renderOrder = 2; S.add(vuelo);
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(18,8,2,.85)'); d.addColorStop(.5, 'rgba(18,8,2,.42)'); d.addColorStop(1, 'rgba(18,8,2,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const halo = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,1)'); d.addColorStop(.35, 'rgba(255,190,110,.42)'); d.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));

  // materiales y piezas de la cocina
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });
  const loza = M('#f1eee6', { roughness: .28 }), azulL = M('#2b3f9e', { roughness: .25 }), madera = M('#efd9b8', { roughness: .7, map: tex(cR, .3, .12) }), nogal = M('#a08a74', { roughness: .65, map: tex(cR, .25, .4) }), laton = M('#d0a052', { metalness: .85, roughness: .3 }), puerta = M('#120b66', { roughness: .6 }), rojo = new T.MeshPhysicalMaterial({ color: '#a80000', roughness: .32, clearcoat: 1, clearcoatRoughness: .12, side: T.BackSide, shadowSide: T.DoubleSide }), crema = M('#fff3dc', { emissive: '#ffb765', emissiveIntensity: 0, side: T.FrontSide }), bombilla = new T.MeshBasicMaterial({ color: '#fff' });
  const torno = (pts, n = 40) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(36), n);
  const mete = (g, geo, mat, x, y, z, sombra = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; g.add(m); return m; };
  const blob = (g, x, z, w, d, o = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.set(x, .016, z); m.renderOrder = 1; g.add(m); return m; };
  const cuenco = (R, h) => { const p = [[.001, .02], [R * .42, .02], [R * .45, 0], [R * .5, .015], [R * .8, h * .42], [R, h], [R * .97, h + .012], [R * .93, h], [R * .72, h * .45], [R * .4, .06], [.001, .05]]; return torno(p, 48); };
  const redonda = (w, h, rr, e) => { const s = new T.Shape(); s.moveTo(-w / 2 + rr, 0); s.lineTo(w / 2 - rr, 0); s.quadraticCurveTo(w / 2, 0, w / 2, rr); s.lineTo(w / 2, h - rr); s.quadraticCurveTo(w / 2, h, w / 2 - rr, h); s.lineTo(-w / 2 + rr, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - rr); s.lineTo(-w / 2, rr); s.quadraticCurveTo(-w / 2, 0, -w / 2 + rr, 0); const o = new T.Path(); o.absarc(0, h - .13, .045, 0, 7); s.holes.push(o); return new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 14 }); };
  await respira();

  const gPant = torno([[.05, .34], [.09, .33], [.13, .27], [.27, .17], [.36, .04], [.37, 0]], 56), gPom = new T.SphereGeometry(.032, 18, 12), gCable = new T.CylinderGeometry(.007, .007, 3, 6), gCasq = new T.CylinderGeometry(.045, .052, .1, 20);
  const halos = [], fuegos = [], modulos = [];
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(COSAS.map(c => carga.loadAsync(new URL('./c-' + c.f + '.webp', import.meta.url).href)));
  const placa = tex(lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(210,214,225,.55)'; g.lineWidth = 3;
    for (const [x, y, q] of [[512, 262, 178], [170, 256, 104], [854, 256, 104]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.moveTo(x, y - 16); g.lineTo(x, y + 16); g.stroke(); }
    g.lineWidth = 2; g.strokeRect(8, 8, w - 16, h - 16);
  }));
  const aro = tex(lienzo(256, 256, g => { g.filter = 'blur(5px)'; for (const [q, a] of [[104, .95], [84, .6], [64, .5]]) { g.strokeStyle = `rgba(255,58,20,${a})`; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, q, 0, 7); g.stroke(); } }));

  for (let i = 0; i < N; i++) {
    const G = new T.Group(), c = COSAS[i]; S.add(G);
    // muebles bajos y su tirador
    for (const s of [-1, 1]) {
      const x = s * D / 4, w = D / 2 - .05;
      mete(G, new T.BoxGeometry(w, 1.6, .04), puerta, x, -1.02, .95, false);
      for (const [bw, bh, bx, by] of [[w, .11, 0, .745], [.11, 1.6, -w / 2 + .055, 0], [.11, 1.6, w / 2 - .055, 0]]) mete(G, new T.BoxGeometry(bw, bh, .035), puerta, x + bx, -1.02 + by, .985, false);
      mete(G, gPom, laton, x - s * (w / 2 - .055), -.42, 1.035, false);
    }
    // lámpara de esmalte rojo
    const L = new T.Group(); L.position.set(0, 2.04, -.12); G.add(L);
    mete(L, gPant, rojo, 0, 0, 0); const den = mete(L, gPant, crema, 0, 0, 0, false); den.scale.set(.985, .985, .985); mete(L, gCasq, laton, 0, .38, 0, false); mete(L, gCable, M('#1b1b20'), 0, 1.9, 0, false); mete(L, new T.SphereGeometry(.07, 20, 14), bombilla, 0, .06, 0, false);
    for (const [w, h, y, z, op, rx] of [[3.2, 2.8, 1.3, -1.03, .36, 0], [2.3, 1.7, .012, .1, .5, -Math.PI / 2], [1.1, .8, 2.12, .3, .75, 0]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); m.position.set(0, y, z); m.rotation.x = rx; m.userData.o = op; G.add(m); halos.push(m); }
    // placa de inducción bajo la olla y la sartén
    let suelo = .004;
    if (i === 1 || i === 2) {
      suelo = .03; const p = mete(G, new T.BoxGeometry(2.3, .024, 1.15), [M('#0b0b0e'), M('#0b0b0e'), M('#fff', { map: placa, roughness: .12 }), M('#0b0b0e'), M('#2a2a2e'), M('#0b0b0e')], 0, .014, .3, false);
      const f = new T.Mesh(new T.PlaneGeometry(1.25, 1.25), new T.MeshBasicMaterial({ map: aro, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false })); f.rotation.x = -Math.PI / 2; f.position.set(0, .032, .3); f.renderOrder = 2; G.add(f); fuegos.push({ f, i });
    }
    // el producto: su foto recortada, de pie sobre la encimera
    const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const ancho = c.alto * t.image.width / t.image.height, geo = new T.PlaneGeometry(ancho, c.alto); geo.translate(0, c.alto / 2, 0);
    const mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false });
    const foto = new T.Mesh(geo, mat); foto.position.set(i === 2 ? .2 : 0, suelo - (i === 2 ? .02 : .012), c.z + .32); foto.castShadow = true; foto.renderOrder = 5; foto.userData.i = i;
    foto.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide }); G.add(foto);
    const anchoB = i === 2 ? ancho * .62 : i === 1 ? ancho * .84 : ancho * 1.12, b1 = blob(G, i === 2 ? 0 : 0, c.z + .3, anchoB, .62, i === 1 || i === 2 ? 1 : .95); b1.position.y = suelo + .008; b1.renderOrder = 3;

    // lo que acompaña a cada hora
    if (i === 0) {
      mete(G, redonda(.72, 1.05, .1, .05), nogal, -1.02, .0, -.86).rotation.x = -.12;
      mete(G, cuenco(.4, .24), azulL, 1.08, 0, -.28); blob(G, 1.08, -.26, 1, .8, .8);
      const lim = M('#f0b81e', { roughness: .5, bumpMap: tAzB, bumpScale: .2 }), nar = M('#ee7a17', { roughness: .5 }), gl = new T.SphereGeometry(.125, 28, 20);
      [[0, .22, .02, 0], [-.17, .2, .03, 1], [.18, .21, -.02, 1], [.02, .2, .2, 1], [.03, .35, .04, 0], [-.05, .2, -.18, 0]].forEach(([x, y, z, k]) => { const m = mete(G, gl, k ? nar : lim, 1.08 + x, y, -.28 + z); if (!k) { m.scale.set(1.18, .9, .9); m.rotation.y = x * 9 + z * 5; m.rotation.z = .3; } });
      mete(G, gl, nar, .72, .125, .34); blob(G, .72, .36, .36, .28, .9);
    }
    if (i === 1) {
      const j = [-1.12, -.5]; mete(G, torno([[.001, .01], [.17, .01], [.2, .05], [.21, .3], [.19, .46], [.205, .5], [.18, .49], [.17, .3], [.001, .06]]), loza, j[0], 0, j[1]); blob(G, j[0], j[1] + .03, .66, .5, .85);
      [[-.09, .25, .1], [.07, -.22, -.05], [.0, .05, .16], [.1, -.4, .05]].forEach(([x, rz, rx], k) => { const u = new T.Group(); u.position.set(j[0] + x, .1, j[1]); u.rotation.set(rx, 0, rz); G.add(u); mete(u, new T.CylinderGeometry(.018, .014, .75, 10), madera, 0, .38, 0); const p = mete(u, new T.SphereGeometry(.075, 20, 14), madera, 0, .82, 0); p.scale.set(1, 1.5, k % 2 ? .2 : .34); });
      mete(G, redonda(.6, .9, .28, .045), madera, 1.1, 0, -.86).rotation.x = -.12;
      const mol = [[.001, 0], [.09, 0], [.1, .03], [.075, .12], [.06, .26], [.085, .36], [.06, .42], [.07, .46], [.045, .53], [.001, .54]]; mete(G, torno(mol, 28), nogal, 1.2, 0, -.28); mete(G, torno(mol, 28), loza, 1.44, 0, -.4).scale.setScalar(.86); blob(G, 1.3, -.3, .7, .4, .8);
    }
    if (i === 2) {
      mete(G, cuenco(.33, .17), loza, -1.2, 0, -.35); blob(G, -1.2, -.32, .86, .66, .8);
      const hu = torno([[.001, -.14], [.06, -.125], [.105, -.05], [.1, .04], [.055, .13], [.001, .16]], 28), h1 = M('#d59a68', { roughness: .55 }), h2 = M('#ecd2b2', { roughness: .55 });
      [[-.1, .16, .02, 1.3, h1], [.1, .17, .06, -1.1, h2], [.02, .17, -.12, 1.5, h1], [.0, .27, .02, .5, h2]].forEach(([x, y, z, rz, m]) => { const o = mete(G, hu, m, -1.2 + x, y, -.35 + z); o.rotation.set(.3, x * 8, rz); });
      const vid = new T.MeshPhysicalMaterial({ color: '#4f6a1c', roughness: .08, clearcoat: 1, transparent: true, opacity: .86 }); mete(G, torno([[.001, 0], [.13, 0], [.145, .03], [.145, .5], [.12, .62], [.045, .74], [.04, .9], [.05, .92], [.001, .92]]), vid, 1.22, 0, -.42); mete(G, new T.CylinderGeometry(.036, .04, .1, 16), madera, 1.22, .96, -.42); blob(G, 1.22, -.4, .5, .4, .85);
    }
    if (i === 3) {
      const pl = torno([[.001, .012], [.2, .012], [.21, 0], [.23, .012], [.36, .05], [.38, .06], [.36, .066], [.23, .03], [.001, .026]], 56);
      for (let k = 0; k < 8; k++) mete(G, pl, k % 3 === 1 ? azulL : loza, -1.24, k * .034, -.32); blob(G, -1.24, -.3, 1, .8, .9);
      const cr = new T.MeshPhysicalMaterial({ color: '#dfeef2', roughness: .04, transparent: true, opacity: .34, side: T.DoubleSide, envMapIntensity: 1.6 }), va = torno([[.001, .02], [.09, .02], [.1, .03], [.125, .34], [.118, .34], [.093, .05], [.001, .045]], 32);
      [[1.14, -.3], [1.44, -.42], [1.3, -.02]].forEach(([x, z]) => { mete(G, va, cr, x, 0, z, false); blob(G, x, z, .36, .28, .5); });
    }
    modulos.push({ G, foto, mat, c }); await respira();
  }
  // vapor de la olla
  const nube = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const vapor = Array.from({ length: 7 }, (_, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: nube, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 6; s.userData.f = k / 7; modulos[1].G.add(s); return s; });

  // la luz de cada hora: 0 desayuno, 1 comida, 2 tarde, 3 cena, 4 otra vez desayuno
  const C = x => new T.Color(x);
  const LUZ = [
    { t: 0, sx: -5.2, sy: 4.3, si: 5.2, sc: C('#ffdcae'), hi: 1.0, hc: C('#dfeaff'), e: .5, l: 0, tn: C('#fff6ea') },
    { t: 1, sx: -1.4, sy: 6, si: 5.4, sc: C('#fff3df'), hi: 1.3, hc: C('#ffffff'), e: .62, l: 0, tn: C('#ffffff') },
    { t: 2, sx: 5.6, sy: 3.3, si: 6.4, sc: C('#ff9447'), hi: .72, hc: C('#ffd9bd'), e: .36, l: .16, tn: C('#ffe6cf') },
    { t: 2.55, sx: 7.4, sy: 2.4, si: 0, sc: C('#ff6a30'), hi: .42, hc: C('#8f9ade'), e: .2, l: .85, tn: C('#f2dccb') },
    { t: 3, sx: 0, sy: 3, si: 0, sc: C('#ffb07a'), hi: .34, hc: C('#7f8fe0'), e: .17, l: 1, tn: C('#fff0dc') },
    { t: 3.45, sx: -7, sy: 2.6, si: 0, sc: C('#ffb07a'), hi: .5, hc: C('#9fb0ea'), e: .25, l: .5, tn: C('#e6e2ea') },
    { t: 4, sx: -5.2, sy: 4.3, si: 5.2, sc: C('#ffdcae'), hi: 1.0, hc: C('#dfeaff'), e: .5, l: 0, tn: C('#fff6ea') }
  ];
  const mez = (a, b, k) => a + (b - a) * k, tinte = C('#fff'), mate = C('#fff');
  let u = 1, meta = 1, movil = false;
  function coloca() {
    const t = mod(u); let k = 0; while (k < LUZ.length - 2 && t > LUZ[k + 1].t) k++;
    const A = LUZ[k], B = LUZ[k + 1], f0 = (t - A.t) / (B.t - A.t), f = f0 * f0 * (3 - 2 * f0);
    sol.position.set(mez(A.sx, B.sx, f), mez(A.sy, B.sy, f), 7.6); sol.target.position.set(sol.position.x * -.07, .95, -.7); sol.intensity = mez(A.si, B.si, f); sol.color.lerpColors(A.sc, B.sc, f); sol.visible = sol.intensity > .01;
    hemi.intensity = mez(A.hi, B.hi, f); hemi.color.lerpColors(A.hc, B.hc, f); S.environmentIntensity = mez(A.e, B.e, f);
    const l = mez(A.l, B.l, f); lamp.intensity = l * 9; crema.emissiveIntensity = l * 1.5; bombilla.color.setRGB(mez(.75, 1.6, l), mez(.74, 1.3, l), mez(.7, .85, l)); halos.forEach(h => { h.material.opacity = l * h.userData.o; h.visible = l > .01; });
    tinte.lerpColors(A.tn, B.tn, f);
    tAz.offset.x = tAzB.offset.x = u * D / 2.4; tR.offset.x = tRc.offset.x = u * D / RL;
    modulos.forEach(({ G, mat }, i) => {
      let q = mod(i - u); if (q > 2) q -= 4; G.position.x = q * D; G.visible = Math.abs(q) < 1.75;
      const c = Math.min(1, Math.abs(q)); mat.color.copy(tinte).multiplyScalar(mez(1, .8, c));
    });
    fuegos.forEach(({ f, i }) => { let q = Math.abs(mod(i - u)); if (q > 2) q = 4 - q; f.material.opacity = Math.max(0, 1 - q * 1.6); });
    pinta(Math.round(u)); reloj(u);
  }
  function vaporiza(s) {
    let q = Math.abs(mod(1 - u)); if (q > 2) q = 4 - q; const v = Math.max(0, 1 - q * 2.2);
    vapor.forEach(p => { const a = (p.userData.f + s * .13) % 1; p.position.set(Math.sin(a * 5 + p.userData.f * 9) * .12 + .24 * (p.userData.f - .5), .86 + a * .95, .5); p.scale.setScalar(.22 + a * .62); p.material.opacity = v * Math.sin(a * Math.PI) * .3; p.visible = v > .01; });
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = w / h < .95 ? 35 : 32; cam.position.set(0, 2.15, 6.5); cam.lookAt(0, .86, 0); cam.updateProjectionMatrix(); despierta();
  }
  let visible = false, lista = false, pide = 0, antes = 0, reloj2 = 0, arrastra = false, sombra = 99, nR = 0, sR = 0, arranque = 0, lento = false;
  function mide(s) {
    if (lento || window.__paso) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible || !lista) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real);
    if (antes && !arrastra && u === meta && real < .03 && !sinVida()) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; mide(real); const vida = !sinVida() && !lento; if (vida) reloj2 += dt;
    if (quieto() && !arrastra) u = meta; else u += (meta - u) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6)));
    if (Math.abs(meta - u) < .0006) u = meta;
    coloca(); vaporiza(reloj2);
    if (sombra !== u) { r.shadowMap.needsUpdate = true; sombra = u; }
    r.render(S, cam);
    let q = Math.abs(mod(1 - u)); if (q > 2) q = 4 - q;
    if (u !== meta || arrastra || (vida && q < .5)) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible && lista) pide = requestAnimationFrame(cuadro); }
  irA = i => { let d = mod(i) - mod(Math.round(meta)); if (d > 2) d -= 4; if (d < -2) d += 4; meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2(), paso = () => Math.min(200, escena.clientWidth * .5);
  escena.addEventListener('pointerdown', e => { if (e.button || !lista) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = u; try { escena.setPointerCapture(e.pointerId); } catch (_) {} escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) / paso(); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0); const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(modulos.filter(m => m.G.visible).map(m => m.foto))[0];
      if (t) { const i = t.object.userData.i; if (i === mod(meta)) { location.href = 'producto/' + COSAS[i].s + '.html'; return; } irA(i); }
    } else { const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-.6, Math.min(.6, vx * .3)) : 0; meta = Math.round(meta - imp); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lista = false; sinWebgl(); });

  medida(); sol.visible = true; coloca(); vaporiza(0); await prepara(r, S, cam);
  r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; lista = true;
  new ResizeObserver(() => { sombra = 99; medida(); }).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mq.addEventListener('change', despierta);
}
