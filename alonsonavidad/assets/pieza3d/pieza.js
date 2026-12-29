// Línea de montaje de lotes. Cada caja se abre al llegar al centro y enseña la foto real del lote; solo el escenario está modelado.
const LOTES = [{"s": "lote-navidad-turrones-el-almendro-vinos", "n": "Lote de Navidad con turrones El Almendro y Vinos", "p": 17.5, "l": "Tres vinos, turrones El Almendro, hojas nevadas, neulas, galletas y bombones.", "img": "assets/p/1-0.webp"}, {"s": "lote-navidad-empresas-paleta-deraza", "n": "Lote de Navidad para Empresas con Paleta DERAZA", "p": 54.49, "l": "Paleta ibérica y chorizo de bellota, cava, vermut, tres vinos, turrones, foie y bombones.", "img": "assets/p/6-0.webp"}, {"s": "lote-navidad-empresas-ibericos-ron-flor-cana", "n": "Lote de Navidad para Empresas con Ibéricos y Ron Flor de Caña", "p": 59.53, "l": "Ibéricos de bellota, queso, ron Flor de Caña, cava, sidra, dos vinos y diez dulces de Navidad.", "img": "assets/p/9-0.webp"}, {"s": "surtido-navidad-gourmet-gran-feudo", "n": "Surtido de Navidad Gourmet Gran Feudo en Caja de Madera", "p": 65.28, "l": "Paleta, chorizo y salchichón ibéricos en lonchas, dos Gran Feudo, queso, conservas y caja de madera.", "img": "assets/p/12-0.webp"}, {"s": "lote-navidad-paleta-empresas-montesur", "n": "Lote de Navidad Premium con Paleta Montesur para Empresas", "p": 75.74, "l": "Una paleta curada entera, chorizo ibérico, espumoso, dos vinos, turrones, paté y frutos secos.", "img": "assets/p/16-0.webp"}, {"s": "lote-navidad-empresas-ars-collecta", "n": "Lote de Navidad para Empresas con Cava Ars Collecta", "p": 86.91, "l": "Dos sobres de paleta ibérica, cava Ars Collecta, vermut, tres vinos, queso, espárragos y dulces.", "img": "assets/p/18-0.webp"}, {"s": "lote-navidad-paleta-empresas-llorente", "n": "Lote de Navidad con Paleta LLORENTE para Empresas", "p": 100.63, "l": "Una paleta gran reserva duroc entera, ibéricos, cava, vermut, tres vinos y turrones. Caja con ruedas.", "img": "assets/p/19-0.webp"}, {"s": "lote-navidad-paleta-llorente-whisky", "n": "Lote de Navidad con Paleta Llorente y Whisky para Empresas", "p": 112, "l": "Una paleta gran reserva duroc entera, whisky escocés, cava, dos vinos y trece dulces de Navidad.", "img": "assets/p/27-0.webp"}, {"s": "surtido-navidad-paleta-coren-gran-reserva", "n": "Surtido de Navidad con Paleta COREN Gran Reserva Gourmet", "p": 133.58, "l": "Una paleta Coren gran reserva entera, ibéricos en lonchas, dos quesos, dos Ribera y caja de madera.", "img": "assets/p/29-0.webp"}];
const LOGO = ["M49.2344 16.692C49.2344 12.7811 52.0841 9.61102 55.5998 9.61102C59.1156 9.61102 61.9653 12.7811 61.9653 16.692C61.9653 20.603 59.1156 23.773 55.5998 23.773C52.0841 23.773 49.2344 20.603 49.2344 16.692ZM51.6004 16.692C51.6004 19.149 53.3911 21.141 55.5998 21.141C57.8085 21.141 59.5992 19.149 59.5992 16.692C59.5992 14.2347 57.8085 12.2431 55.5998 12.2431C53.3911 12.2431 51.6004 14.2347 51.6004 16.692Z", "M68.2954 9.91621C70.4429 9.91621 73.16 11.8433 73.6335 15.1014V23.8242H71.0775V15.5102C70.6682 13.4271 69.2588 12.7982 68.2741 12.7982C66.9154 12.7982 65.474 14.0387 65.4704 15.7349V23.8242H62.8669V15.5632C62.8636 12.2702 65.7621 9.91621 68.2954 9.91621Z", "M48.524 7.36811H45.9751V23.798H48.524V7.36811Z", "M84.5516 12.5405C84.5516 12.5405 84.622 12.1107 86.3543 12.322V9.49866C86.3543 9.49866 83.791 9.25962 83.1738 10.2626C83.1738 10.2626 82.6992 10.2642 80.5399 14.4348C79.9945 15.488 77.7162 19.6614 77.7162 19.6614C77.7162 19.6614 76.9798 20.9559 75.9121 20.9029H74.6311V23.6473C74.6311 23.6473 78.1252 24.2012 80.0178 20.7702C81.0718 18.8594 83.9108 13.8272 84.5516 12.5405Z", "M31.4994 16.692C31.4994 12.7811 34.3494 9.61102 37.8651 9.61102C39.4064 9.61102 40.8198 10.2202 41.9212 11.2341V10.022H44.2831V23.2821H41.9212V22.1499C40.8198 23.1638 39.4064 23.773 37.8651 23.773C34.3494 23.773 31.4994 20.603 31.4994 16.692ZM33.8657 16.692C33.8657 19.149 35.6562 21.141 37.8651 21.141C40.0738 21.141 41.8645 19.149 41.8645 16.692C41.8645 14.2347 40.0738 12.2431 37.8651 12.2431C35.6562 12.2431 33.8657 14.2347 33.8657 16.692Z", "M86.6021 16.692C86.6021 12.7811 89.4521 9.61102 92.9678 9.61102C96.4835 9.61102 99.3333 12.7811 99.3333 16.692C99.3333 20.603 96.4835 23.773 92.9678 23.773C89.4521 23.773 86.6021 20.603 86.6021 16.692ZM88.9684 16.692C88.9684 19.149 90.7591 21.141 92.9678 21.141C95.1765 21.141 96.9672 19.149 96.9672 16.692C96.9672 14.2347 95.1765 12.2431 92.9678 12.2431C90.7591 12.2431 88.9684 14.2347 88.9684 16.692Z", "M31.9909 25.5759L25.3407 24.3956L23.0386 19.7157C24.5518 19.2994 25.628 18.6203 27.5244 17.2004L29.3255 20.4407L31.9909 25.5759Z", "M18.188 10.9124L15.8856 6.25745L18.9242 0.402897L22.3201 6.94527L23.4762 9.28958C23.4762 9.28958 21.6892 10.8312 21.0692 12.17C20.5869 11.617 18.7586 10.9245 18.188 10.9124Z", "M9.35558 19.251L13.3575 17.9179C13.4518 18.0155 14.5049 21.0545 22.674 19.878L5.96777 25.7787L9.35558 19.251Z", "M11.84 0L18.2543 0.00405714L5.00715 26L0.666626 22.0014L11.84 0Z", "M16.5049 11.5396C16.5049 11.5396 18.2779 11.4363 19.1445 11.7871C19.8666 12.0411 20.4462 12.4188 20.9105 12.8719C20.1062 15.6709 21.9827 18.8291 22.4094 19.496C15.0486 20.4251 14.0184 17.8982 13.6866 17.3505C13.3513 16.7966 16.5049 11.5396 16.5049 11.5396ZM16.676 16.4973C13.4854 16.1537 14.3088 19.5313 22.0021 19.3025C22.0021 19.3025 19.8666 16.8409 16.676 16.4973Z", "M24.8002 8.86266C24.8002 8.86266 26.2407 9.88721 27.1889 10.5666C28.1369 11.246 29.7133 12.5249 29.7051 12.7471C29.6322 14.7959 27.901 16.2985 27.5719 16.5809C25.4201 18.4269 22.776 19.2991 22.776 19.2991C22.776 19.2991 22.3109 18.4877 22.0102 17.8692C21.7092 17.2503 20.7427 14.7756 21.3083 13.0008C21.7549 11.5983 23.159 10.3435 23.159 10.3435L24.8002 8.86266ZM28.9336 13.3781C28.9336 13.3781 29.102 12.3632 26.5535 14.0943C24.0051 15.8254 22.9261 18.9799 22.9261 18.9799C29.4759 15.6519 28.9336 13.3781 28.9336 13.3781Z"];
const raiz = document.querySelector('[data-ln]'), $ = s => raiz.querySelector(s);
const escena = $('[data-escena]'), N = LOTES.length, ENVIO = 349;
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
const euro = n => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.').replace(',00', '') + ' €';
let actual = -1, irA = () => {}, avanza = d => pintaFicha(actual + d);

const caja = $('[data-ln-n]');
const gente = () => Math.max(1, Math.min(999, parseInt(caja.value, 10) || 1));
function cuentas() {
  const n = gente(), t = Math.round(n * LOTES[actual].p * 100) / 100;
  $('[data-ln-total]').textContent = n + (n === 1 ? ' lote, ' : ' lotes, ') + euro(t);
  $('[data-ln-envio]').textContent = t >= ENVIO ? 'Envío gratis a una dirección de la Península.' : 'Te faltan ' + euro(ENVIO - t) + ' para el envío gratis.';
  $('[data-ln-anadir]').textContent = 'Añadir ' + n + ' a la bolsa';
}
function pintaFicha(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  const l = LOTES[i];
  $('[data-ln-nombre]').textContent = l.n + ', ' + euro(l.p);
  $('[data-ln-lleva]').textContent = l.l;
  $('[data-ln-ver]').href = 'producto/' + l.s + '.html';
  const f = $('[data-ln-img]'); if (!$('[data-ln-foto]').hidden) { f.src = 'assets/pieza3d/lote-' + i + '.webp'; f.alt = l.n; }
  cuentas();
}
pintaFicha(0);
raiz.querySelectorAll('[data-ln-paso]').forEach(b => b.addEventListener('click', () => avanza(+b.dataset.lnPaso)));
raiz.querySelectorAll('[data-ln-mas]').forEach(b => b.addEventListener('click', () => { const n = gente(), d = +b.dataset.lnMas; caja.value = Math.max(1, Math.min(999, n === 1 && d > 0 ? d : n + d)); cuentas(); }));
caja.addEventListener('input', cuentas); caja.addEventListener('blur', () => { caja.value = gente(); cuentas(); });
$('[data-ln-anadir]').addEventListener('click', () => {
  const l = LOTES[actual]; let n = gente(); const todos = n;
  while (n > 0 && window.GGanadir) { const c = Math.min(99, n); window.GGanadir({ s: l.s, n: l.n, p: l.p, img: l.img, c }); n -= c; }
  const av = document.querySelector('.aviso'); if (av) av.textContent = todos === 1 ? 'Añadido a tu bolsa' : 'Añadidos ' + todos + ' lotes a tu bolsa';
  const b = document.querySelector('[data-abrir-bolsa]'); if (b) b.click();
});
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { avanza(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { avanza(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; $('[data-ln-foto]').hidden = false;
  $('.ln-txt p').textContent = 'Van del lote más sencillo al más completo. Pasa de uno a otro con los botones.';
  avanza = d => pintaFicha(actual + d);
  $('[data-ln-img]').src = 'assets/pieza3d/lote-' + actual + '.webp';
}
function hayWebgl() { return !!window.WebGL2RenderingContext; }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; // preguntar por los fallos de cada material para la página entera
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false); // el tamaño, ya: pedirlo al final obligaba a esperar a que la tarjeta acabara todo lo pendiente
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const AIRE = '#d3deea', S = new T.Scene(); S.background = new T.Color(AIRE); S.fog = new T.Fog(AIRE, 9.8, 20);
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  await respira();
  // reflejos: una nave clara con ventanales, para que el acero de los rodillos tenga algo que reflejar
  const cielo = tex(lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#f4f8fc'); d.addColorStop(.48, '#b4c3d3'); d.addColorStop(.55, '#6f8094'); d.addColorStop(1, '#3f4c5c'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 170, 60, 95, 120);
    g.fillStyle = 'rgba(255,205,140,.7)'; for (let i = 0; i < 3; i++) g.fillRect(100 + i * 340, 205, 60, 26);
  })); cielo.mapping = T.EquirectangularReflectionMapping;
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromEquirectangular(cielo).texture; S.environmentIntensity = .62; cielo.dispose(); pm.dispose();

  S.add(new T.HemisphereLight('#f3f8ff', '#8d7a63', .5));
  const sol = new T.DirectionalLight('#fff0d8', 2.7); sol.position.set(-3.6, 6.4, 5.6); sol.target.position.set(.4, 0, -.6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -6.4, right: 6.4, top: 4.2, bottom: -4.2, near: 1, far: 18 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .012; sol.shadow.radius = 5;
  S.add(sol, sol.target);

  await respira();
  // suelo de hormigón pulido
  const horm = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#aab6c3'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = azar() * w, y = azar() * h, q = 30 + azar() * 130, d = g.createRadialGradient(x, y, 0, x, y, q), c = azar() > .5 ? '255,255,255' : '70,86,104'; d.addColorStop(0, `rgba(${c},.07)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(50,64,80,.12)'; g.fillRect(azar() * w, azar() * h, 1.4, 1.4); }
    g.strokeStyle = 'rgba(60,76,94,.4)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(50, 34), new T.MeshStandardMaterial({ map: tex(horm, 12, 8), roughness: .58, metalness: .05 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -1.05; suelo.receiveShadow = true; S.add(suelo);

  await respira();
  // cartón
  const carton = (w, h, dibuja, base = '#c4966180'.slice(0, 7)) => lienzo(w, h, g => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) { g.fillStyle = `rgba(80,44,12,${.018 + azar() * .03})`; g.fillRect(0, y, w, 2.5); }
    for (let i = 0; i < w * h / 260; i++) { g.fillStyle = azar() > .55 ? 'rgba(255,232,196,.2)' : 'rgba(84,48,16,.18)'; g.fillRect(azar() * w, azar() * h, 1 + azar() * 7, 1 + azar()); }
    if (dibuja) dibuja(g, w, h);
  });
  const W = 2.04, H = .64, D = 1.06, G = .032, AZUL = '#002f60';
  const mCarton = new T.MeshStandardMaterial({ map: tex(carton(1024, 512)), roughness: .86, envMapIntensity: .6 });
  const mDentro = new T.MeshStandardMaterial({ map: tex(carton(1024, 512, null, '#d2a874')), roughness: .9, envMapIntensity: .6 });
  const mFrente = new T.MeshStandardMaterial({ roughness: .86, envMapIntensity: .6, map: tex(carton(2048, 642, (g, w, h) => {
    g.save(); g.translate(w * .1, h * .25); g.scale(11.2, 11.2); g.globalAlpha = .93; g.fillStyle = AZUL; for (const p of LOGO) g.fill(new Path2D(p), 'evenodd'); g.restore();
  })) });
  const mCinta = new T.MeshPhysicalMaterial({ color: '#0a4285', roughness: .42, sheen: 1, sheenRoughness: .35, sheenColor: new T.Color('#7fb0ec'), side: T.DoubleSide });

  await respira();
  // geometrías compartidas por todas las cajas
  const gLargo = new T.BoxGeometry(W, H, G), gLado = new T.BoxGeometry(G, H, D - G * 2), gFondo = new T.BoxGeometry(W, G, D), gTapa = new T.BoxGeometry(W + .02, G, D + .02), gLabio = new T.BoxGeometry(W - .1, .15, G * .7);
  const ANC = .15, XC = .6;
  const gB1 = new T.PlaneGeometry(ANC, H), gB2 = new T.PlaneGeometry(ANC, D + .02);
  await respira();
  // lazo: tira de raso que sigue una curva
  function tira(puntos, ancho, seg = 40) {
    const c = new T.CatmullRomCurve3(puntos.map(p => new T.Vector3(...p))), v = [], ix = [], uv = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = c.getPoint(t), a = ancho * (.62 + .38 * Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 1.6)); v.push(p.x, p.y, p.z - a / 2, p.x, p.y + .006 * Math.sin(t * 20), p.z + a / 2); uv.push(t, 0, t, 1); if (i < seg) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const gLazo = [
    tira([[0, .04, 0], [-.13, .16, .01], [-.3, .2, .03], [-.37, .1, .04], [-.24, .03, .02], [0, .035, 0]], .15),
    tira([[0, .04, 0], [.13, .17, -.01], [.3, .21, .02], [.37, .11, .03], [.24, .03, .02], [0, .035, 0]], .15),
    tira([[0, .035, .02], [-.1, .05, .1], [-.24, .02, .16], [-.36, .025, .22]], .11, 18), tira([[0, .035, .02], [.1, .055, .11], [.22, .02, .2], [.33, .03, .25]], .11, 18)];
  const gNudo = new T.SphereGeometry(.058, 20, 14); gNudo.scale(1, .8, 1.25);

  await respira();
  // viruta de papel: rizos sueltos que asoman por el borde
  const viruta = (() => {
    const v = [], n = [], c = [], ix = []; let b = 0; const col = new T.Color();
    for (let k = 0; k < 330; k++) {
      const x = (azar() - .5) * (W - .22), z = (azar() - .5) * (D - .2), y = H - .115 + azar() * .1, a0 = azar() * 6.28, gi = azar() * 6.28, R = .035 + azar() * .06, L = 2.4 + azar() * 2.6, an = .011 + azar() * .008, inc = (azar() - .5) * 1.4;
      col.set(azar() > .5 ? '#e3c291' : '#cda066').multiplyScalar(.8 + azar() * .3);
      for (let i = 0; i <= 9; i++) {
        const t = a0 + i / 9 * L, px = Math.cos(t) * R + (i / 9 - .5) * .09, py = Math.sin(t) * R * .55, pz = Math.sin(t) * R * inc;
        const X = x + px * Math.cos(gi) - pz * Math.sin(gi), Z = z + px * Math.sin(gi) + pz * Math.cos(gi);
        for (const s of [-1, 1]) { v.push(X - Math.sin(gi) * an * s, y + py, Z + Math.cos(gi) * an * s); n.push(Math.cos(t) * .4, 1, Math.sin(t) * .4); c.push(col.r, col.g, col.b); }
        if (i < 9) { ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } b += 2;
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
  })();
  const mViruta = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const gLecho = new T.PlaneGeometry(W - .06, D - .06); gLecho.rotateX(-Math.PI / 2);

  try { await Promise.all([document.fonts.load('600 80px Outfit'), document.fonts.load('500 80px Outfit')]); } catch (e) { /* sin la letra, vale la del sistema */ }
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(LOTES.map((l, i) => carga.loadAsync(new URL('./lote-' + i + '.webp', import.meta.url).href)));

  const cajas = LOTES.map((l, i) => {
    const g = new T.Group(), pon = (geo, mat, x, y, z, padre = g, sombra = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; m.userData.i = i; padre.add(m); return m; };
    pon(gLargo, [mCarton, mCarton, mCarton, mCarton, mFrente, mDentro], 0, H / 2, D / 2 - G / 2);
    pon(gLargo, [mCarton, mCarton, mCarton, mCarton, mDentro, mCarton], 0, H / 2, -D / 2 + G / 2);
    pon(gLado, mCarton, -W / 2 + G / 2, H / 2, 0); pon(gLado, mCarton, W / 2 - G / 2, H / 2, 0); pon(gFondo, mDentro, 0, G / 2, 0);
    pon(gB1, mCinta, XC, H / 2, D / 2 + .004, g, false);
    // tapa con bisagra detrás
    const tapa = new T.Group(); tapa.position.set(0, H + G / 2, -D / 2); g.add(tapa);
    pon(gTapa, [mCarton, mCarton, mCarton, mDentro, mCarton, mCarton], 0, 0, D / 2, tapa);
    const labio = pon(gLabio, mDentro, 0, -.075, D - .03, tapa);
    const b2 = pon(gB2, mCinta, XC, G / 2 + .004, D / 2, tapa, false); b2.rotation.x = -Math.PI / 2;
    const lazo = new T.Group(); lazo.position.set(XC, G / 2 + .004, D * .6); tapa.add(lazo); for (const q of gLazo) pon(q, mCinta, 0, 0, 0, lazo); pon(gNudo, mCinta, 0, .05, 0, lazo);
    // etiqueta con el precio real
    const et = new T.MeshStandardMaterial({ roughness: .7, map: tex(lienzo(512, 256, (c, w, h) => {
      c.fillStyle = '#fbfcfd'; c.fillRect(0, 0, w, h); c.fillStyle = AZUL; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = euro(l.p); c.font = `600 ${t.length > 7 ? 104 : 124}px Outfit, sans-serif`; c.fillText(t, w / 2, h / 2 + 8);
    })) });
    const mt = pon(new T.BoxGeometry(.5, .25, .008), et, XC, .27, D / 2 + .022); mt.rotation.set(-.05, 0, -.05);
    // lote: su foto real recortada, con un poco de curva
    const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const ra = t.image.width / t.image.height, an = Math.min(1.86, 1.3 * ra), al = an / ra, gl = new T.PlaneGeometry(an, al, 20, 1), pp = gl.attributes.position;
    for (let k = 0; k < pp.count; k++) { const u = pp.getX(k) / (an / 2); pp.setZ(k, (1 - u * u) * .15); }
    gl.translate(0, al / 2, 0);
    const lote = new T.Mesh(gl, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .06, toneMapped: false, fog: false, side: T.DoubleSide }));
    lote.castShadow = true; lote.userData.i = i; lote.renderOrder = 2; lote.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    g.add(lote);
    const vir = pon(viruta, mViruta, 0, 0, 0, g, false), lecho = pon(gLecho, mDentro, 0, H - .13, 0, g, false);
    S.add(g); return { g, tapa, lote, vir, lecho };
  });

  await respira();
  // transportador: perfiles, patas y rodillos que giran de verdad con la línea
  const LARGO = 22, mPerfil = new T.MeshStandardMaterial({ color: '#0b3a70', roughness: .38, metalness: .25 }), mPata = new T.MeshStandardMaterial({ color: '#8d9aa8', roughness: .36, metalness: .8 });
  for (const z of [-.8, .8]) { const p = new T.Mesh(new T.BoxGeometry(LARGO, .2, .07), mPerfil); p.position.set(0, -.12, z); p.castShadow = p.receiveShadow = true; S.add(p); if (z > 0) for (const y of [-.055, -.185]) { const f = new T.Mesh(new T.BoxGeometry(LARGO, .012, .01), mPata); f.position.set(0, y, z + .037); S.add(f); } }
  for (let x = -9.6; x <= 9.7; x += 2.4) {
    for (const z of [-.76, .76]) { const p = new T.Mesh(new T.BoxGeometry(.09, .86, .09), mPata); p.position.set(x + 1.2, -.62, z); p.castShadow = true; S.add(p); }
    const tr = new T.Mesh(new T.BoxGeometry(.06, .06, 1.5), mPata); tr.position.set(x + 1.2, -.82, 0); S.add(tr);
  }
  const RR = .072, PASOR = .178, NR = Math.floor(LARGO / PASOR);
  const acero = tex(lienzo(256, 64, (g, w, h) => { g.fillStyle = '#c3ccd6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${azar() > .5 ? '255,255,255' : '60,72,86'},${.05 + azar() * .1})`; g.fillRect(azar() * w, 0, 1 + azar() * 5, h); } g.fillStyle = 'rgba(40,52,66,.55)'; g.fillRect(40, 0, 5, h); g.fillRect(168, 0, 5, h); }));
  const gR = new T.CylinderGeometry(RR, RR, 1.53, 20, 1); gR.rotateX(Math.PI / 2);
  const rod = new T.InstancedMesh(gR, new T.MeshStandardMaterial({ map: acero, roughness: .3, metalness: .82 }), NR); rod.receiveShadow = true; rod.frustumCulled = false; S.add(rod);
  const O = new T.Object3D();
  function giraRodillos(a) { for (let i = 0; i < NR; i++) { O.position.set((i - NR / 2 + .5) * PASOR, -RR, 0); O.rotation.set(0, 0, a + i * .9); O.updateMatrix(); rod.setMatrixAt(i, O.matrix); } rod.instanceMatrix.needsUpdate = true; }

  await respira();
  // al fondo, palés con cajas ya cerradas
  const palK = [], palA = [], palM = [];
  for (const [px, pz, al] of [[-6.6, -5.6, 3], [-3.9, -6.3, 2], [-1.3, -7.2, 3], [1.5, -6.6, 2], [4.1, -5.7, 3], [6.9, -6.3, 2], [-8.8, -9.6, 4], [-5.6, -9.9, 3], [-2.6, -10.4, 4], [.6, -10, 3], [3.6, -9.6, 4], [6.9, -10, 3], [10, -9.6, 4]]) {
    palM.push([px, -.98, pz]);
    for (let y = 0; y < al; y++) for (let q = 0; q < 2; q++) { const j = (azar() - .5) * .05; palK.push([px + j, -.9 + .3 + y * .6, pz + (q ? .52 : -.52) + j, (azar() - .5) * .05]); }
  }
  const instancia = (geo, mat, l, f) => { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((q, i) => { O.position.set(q[0], q[1], q[2]); O.rotation.set(0, q[3] || 0, 0); if (f) f(O); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; S.add(m); };
  instancia(new T.BoxGeometry(2, .585, 1), [mCarton, mCarton, mCarton, mCarton, mCarton, mCarton], palK);
  instancia(new T.PlaneGeometry(.15, .585), mCinta, palK, o => { o.translateX(XC); o.translateZ(.503); });
  instancia(new T.BoxGeometry(2.1, .13, 2.15), new T.MeshStandardMaterial({ color: '#b88f5e', roughness: .9 }), palM);

  await respira();
  // movimiento: pos = lote que está en el centro (con decimales mientras se arrastra)
  const SEP = 2.78; let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, ultima = 99, zoom = 1;
  function coloca() {
    cajas.forEach((c, i) => {
      let d = i - pos; d -= Math.round(d / N) * N; c.g.position.x = d * SEP; c.g.visible = Math.abs(d) < 3.6;
      const a = 1 - suave(.1, .62, Math.abs(d)), tapa = suave(0, .55, a), sube = suave(.3, 1, a);
      c.tapa.rotation.x = -tapa * 1.86; c.lote.visible = c.vir.visible = c.lecho.visible = a > .001;
      c.lote.scale.setScalar(.45 + .55 * sube); c.lote.position.set(0, .03 + (H - .13) * sube, -.12);
    });
    giraRodillos(pos * SEP / RR); pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    if (movil) { cam.fov = 28; const dist = Math.max(5.6, 2.55 / (2 * Math.tan(14 * Math.PI / 180) * cam.aspect)); cam.position.set(0, 1.75, dist); cam.lookAt(0, .72, 0); cam.clearViewOffset(); }
    else { cam.fov = 28; cam.position.set(0, 2.15, 9); cam.lookAt(0, .66, 0); cam.setViewOffset(w, h, 0, -h * .035, w, h); }
    cam.updateProjectionMatrix(); ultima = 99; coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    if (quieto()) pos = meta; else { pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - pos) < .0008) pos = meta; }
    coloca(); if (pos !== ultima) { r.shadowMap.needsUpdate = true; ultima = pos; }
    r.render(S, cam);
    if (pos !== meta || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la nitidez, nunca por debajo de 1,5; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  avanza = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
    const t = lanza.intersectObjects(cajas.filter(c => c.g.visible).map(c => c.g), true).find(q => q.object.visible && q.object.userData.i !== undefined); return t ? t.object.userData.i : -1;
  };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / Math.min(400, Math.max(210, escena.clientWidth * .4)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0); const i = tocado(e);
      if (i >= 0) { let d = i - (((meta % N) + N) % N); if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (!d) { location.href = 'producto/' + LOTES[i].s + '.html'; return; } meta += d; }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-.9, Math.min(.9, vx * .5)) : 0, av = meta - m0; let fin = Math.round(meta - imp);
      if (fin === Math.round(m0) && Math.abs(av) > .16) fin += Math.sign(av); // un gesto corto también pasa de caja
      meta = fin;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  meta = pos = actual; if (!sinVida()) pos -= 1.6; // al llegar, la línea arranca y trae la primera caja
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  mqQuieto.addEventListener('change', despierta);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
