// Casa en maqueta: cuatro habitaciones que giran. Los muebles son las fotos reales de la tienda; solo la casa está modelada.
const PRE = 'Pide presupuesto';
// [archivo, ficha, nombre, precio, x, z, alto en metros, fondo de la sombra]
const SALAS = [
  { nombre: 'Salón', pared: '#cfc5b8', m: [['ares', 'sofa-ares', 'Sofá Ares', PRE, -.1, 1.76, 1.4, 1.5], ['elsa', 'mesa-elsa', 'Mesa Elsa', PRE, -.72, 2.72, .74, .55], ['newyork', 'butaca-new-york', 'Butaca New York', '250 €', 1.42, 2.3, .92, .7]] },
  { nombre: 'Comedor', pared: '#8fa08c', m: [['aura', 'mesa-aura', 'Mesa Aura', PRE, .02, 2.02, 1.02, .8], ['tada', 'silla-tada', 'Silla Tada', PRE, -1.16, 2.25, 1, .5], ['viva', 'silla-viva', 'Silla Viva', PRE, 1.24, 2.3, .98, .55]] },
  { nombre: 'Relax', pared: '#3d5166', m: [['soria', 'sillon-relax-soria', 'Sillón relax Soria', PRE, -.86, 1.9, 1.26, .8], ['orejera', 'butaca-orejera-mostaza', 'Butaca orejera mostaza', '269 €', .84, 2.06, 1.3, .8]] },
  { nombre: 'Dormitorio', pared: '#b98a70', m: [['c3', 'cama-tapizada-acanapiel-3', 'Cama tapizada Acanapiel 3', PRE, -.12, 1.78, 1.42, 1], ['galan2', 'galan-2', 'Galán de noche 2', '119 €', 1.5, 2.36, .86, .4]] }
];
const COLORES = [['Lino', '#cfc5b8'], ['Salvia', '#8fa08c'], ['Azul noche', '#3d5166'], ['Arcilla', '#b98a70'], ['Gris perla', '#d6d6d6']];
const raiz = document.querySelector('[data-cm]'), escena = raiz.querySelector('[data-escena]');
const N = 4, PASO = Math.PI / 2, mod = i => ((i % N) + N) % N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = d => pintaSala(actual + d), pinta = () => {};

const cajaColores = raiz.querySelector('[data-cm-colores]');
COLORES.forEach(([n, c]) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.dataset.c = c;
  b.setAttribute('aria-label', n); b.title = n;
  b.addEventListener('click', () => { SALAS[actual].pared = c; marcaColor(); pinta(); }); cajaColores.appendChild(b);
});
function marcaColor() { cajaColores.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === SALAS[actual].pared)); }
function pintaSala(i) {
  i = mod(i); if (i === actual) return; actual = i;
  raiz.querySelectorAll('[data-cm-sala]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.cmSala === i));
  raiz.querySelector('[data-cm-lista]').replaceChildren(...SALAS[i].m.slice().sort((a, b) => (b[3] !== PRE) - (a[3] !== PRE)).slice(0, 3).map(m => {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
    a.href = 'producto/' + m[1] + '.html'; b.textContent = m[2]; s.textContent = m[3]; a.append(b, s); li.append(a); return li;
  }));
  marcaColor();
}
marcaColor();
raiz.querySelectorAll('[data-cm-sala]').forEach(b => b.addEventListener('click', () => { let d = +b.dataset.cmSala - actual; if (d === 3) d = -1; if (d === -3) d = 1; if (d) irA(d); }));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.style.display = 'none'; raiz.querySelector('[data-cm-foto]').hidden = false; raiz.querySelector('.cm-pintura').hidden = true;
  raiz.querySelector('.cm-txt p').textContent = 'Pasa de una habitación a otra con los botones y mira qué muebles lleva.';
  irA = d => pintaSala(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // la casa sale siempre igual

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setClearColor(0, 0);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
  const malla = (g, m, x = 0, y = 0, z = 0, p) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); if (p) p.add(k); return k; };

  S.add(new T.HemisphereLight('#fffaf4', '#8a7466', 2.1));
  const sol = new T.DirectionalLight('#fff0dc', 2.3); sol.position.set(-3.6, 7.2, 7.4); sol.target.position.set(0, .4, .6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 2, far: 18 });
  sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 6; S.add(sol, sol.target);

  const R = 3.35, H = 2.35, G = .06;
  const casa = new T.Group(); S.add(casa);

  // suelos dibujados: espiga, tarima, terrazo y moqueta
  const veta = (g, x, y, l, a, t, sat, lum) => {
    g.save(); g.beginPath(); g.rect(x, y, l, a); g.clip(); g.fillStyle = `hsl(${t + azar() * 5},${sat}%,${lum + azar() * 9}%)`; g.fillRect(x, y, l, a);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(${azar() > .5 ? '60,30,10' : '255,225,185'},${.05 + azar() * .09})`; g.lineWidth = .7 + azar() * 1.6; const q = y + azar() * a; g.beginPath(); g.moveTo(x, q); g.bezierCurveTo(x + l * .3, q + azar() * 7 - 3, x + l * .6, q + azar() * 7 - 3, x + l, q); g.stroke(); }
    g.strokeStyle = 'rgba(40,18,6,.5)'; g.lineWidth = 2; g.strokeRect(x, y, l, a); g.restore();
  };
  const espiga = lienzo(1024, 1024, (g, w) => {
    const a = 48, l = 192; g.fillStyle = '#8a6242'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); g.rotate(Math.PI / 4); g.translate(-w, -w);
    for (let f = -4; f < 46; f++) for (let c = -9; c < 10; c++) { const x = c * l * 2 + f * a, y = f * a; veta(g, x, y, l, a, 27, 38, 47); g.save(); g.translate(x + l + a, y - l + a); g.rotate(Math.PI / 2); veta(g, 0, 0, l, a, 25, 36, 43); g.restore(); }
  });
  const tarima = (t, sat, lum) => lienzo(1024, 1024, (g, w) => { for (let i = 0; i < 12; i++) { let x = -azar() * 400; while (x < w) { const l = 360 + azar() * 260; veta(g, x, i * w / 12, l, w / 12 + 1, t, sat, lum); x += l; } } });
  const terrazo = lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#d9d5cf'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1500; i++) { g.fillStyle = ['#a9674a', '#7d857c', '#f4f1ec', '#b7aea3', '#5a4a40'][azar() * 5 | 0]; g.globalAlpha = .75; g.beginPath(); const x = azar() * w, y = azar() * w, s = 2 + azar() * 7; for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(k * 1.256 + azar()) * s, y + Math.sin(k * 1.256 + azar()) * s); g.fill(); }
  });
  const moqueta = (a, b, c) => lienzo(512, 512, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); for (let i = 0; i < 26000; i++) { g.fillStyle = azar() > .5 ? b : c; g.fillRect(azar() * w, azar() * w, 1.6, 3); } });
  const suelos = [tex(espiga, 2, 2), tex(terrazo, 2, 2), tex(tarima(22, 34, 30), 1.6, 1.6), tex(tarima(30, 34, 56), 1.6, 1.6)];
  const alf = moqueta('#e4ded6', 'rgba(255,255,255,.4)', 'rgba(120,100,80,.18)');

  // peana torneada
  const nogal = tex(tarima(20, 40, 23), 5, .12);
  const canto = malla(new T.CylinderGeometry(R + .1, R + .1, .2, 128, 1, true), new T.MeshStandardMaterial({ map: nogal, roughness: .5 }), 0, -.12, 0, casa); canto.receiveShadow = true;
  const labio = malla(new T.TorusGeometry(R + .08, .03, 12, 160), mat('#c98a52', { roughness: .35, metalness: .5 }), 0, -.015, 0, casa); labio.rotation.x = Math.PI / 2;
  const mancha = c => tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, `rgba(${c},.8)`); d.addColorStop(.5, `rgba(${c},.42)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const negra = mancha('14,6,2');
  const sBase = malla(new T.PlaneGeometry(10.4, 10.4), new T.MeshBasicMaterial({ map: negra, transparent: true, depthWrite: false }), 0, -.24, 0, S); sBase.rotation.x = -Math.PI / 2; sBase.renderOrder = -2;

  // luz ya pintada en la pared: baño cálido arriba y sombra en el rincón y junto al suelo
  const luzPared = lienzo(512, 512, (g, w) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, w);
    let d = g.createRadialGradient(w * .5, w * .1, 10, w * .5, w * .2, w * .62); d.addColorStop(0, 'rgba(255,246,228,1)'); d.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w);
    d = g.createLinearGradient(0, 0, w * .3, 0); d.addColorStop(0, 'rgba(50,30,20,.5)'); d.addColorStop(1, 'rgba(50,30,20,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w);
    d = g.createLinearGradient(0, w, 0, w * .72); d.addColorStop(0, 'rgba(50,30,20,.42)'); d.addColorStop(1, 'rgba(50,30,20,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; g.fillRect(azar() * w, azar() * w, 2, 2); }
  });
  const tLuz = tex(luzPared), blanco = mat('#f3efe9', { roughness: .7 }), laton = mat('#c9924f', { roughness: .32, metalness: .6, emissive: '#4a2b0c', emissiveIntensity: .45 });
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const m = malla(new T.BoxGeometry(R * 2, H, G * 2 - .01), blanco, 0, H / 2, 0, casa); m.rotation.y = a; m.castShadow = true; }

  const carga = new T.TextureLoader(), ruta = f => new URL('./' + f, import.meta.url).href;
  const lista = SALAS.flatMap((s, i) => s.m.map(m => ({ m, i })));
  const [fotos, cuadros] = await Promise.all([Promise.all(lista.map(q => carga.loadAsync(ruta('m-' + q.m[0] + '.webp')))), Promise.all(['cuadro1.webp', 'cuadro13.webp'].map(f => carga.loadAsync(ruta(f))))]);
  [...fotos, ...cuadros].forEach(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; });

  // piezas de la casa; en cada pared, x va del rincón hacia fuera
  const cielo = tex(lienzo(64, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#a9cbe6'); d.addColorStop(.6, '#e8f0ef'); d.addColorStop(.74, '#a9b78f'); d.addColorStop(1, '#7c8f63'); g.fillStyle = d; g.fillRect(0, 0, w, h); }));
  function ventana(p, x, w, h) {
    const y = 1.32; malla(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: cielo, toneMapped: false }), x, y, .012, p);
    for (const [a, b, dx, dy] of [[w + .12, .07, 0, h / 2], [w + .12, .07, 0, -h / 2], [.07, h, -w / 2, 0], [.07, h, w / 2, 0], [.04, h, 0, 0]]) { const m = malla(new T.BoxGeometry(a, b, .07), blanco, x + dx, y + dy, .035, p); m.castShadow = true; }
    const barra = malla(new T.CylinderGeometry(.014, .014, w + .9, 10), laton, x, y + h / 2 + .16, .13, p); barra.rotation.z = Math.PI / 2;
    for (const l of [-1, 1]) {
      const g = new T.PlaneGeometry(.4, h + .82, 60, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 74) * .032); g.computeVertexNormals();
      const c = malla(g, mat('#efe7dc', { side: T.DoubleSide, roughness: 1 }), x + l * (w / 2 + .2), y + h / 2 + .15 - (h + .82) / 2, .13, p); c.castShadow = c.receiveShadow = true;
    }
  }
  function cuadro(p, t, x, w, h) {
    const m = malla(new T.BoxGeometry(w + .12, h + .12, .04), mat('#2c1c13', { roughness: .5 }), x, 1.52, .025, p); m.castShadow = true;
    malla(new T.PlaneGeometry(w + .06, h + .06), blanco, x, 1.52, .047, p); malla(new T.PlaneGeometry(w - .06, h - .06), new T.MeshBasicMaterial({ map: t, color: '#e2dcd6' }), x, 1.52, .05, p);
  }
  function colgante(p, z, y, color) {
    const curva = new T.CatmullRomCurve3([new T.Vector3(0, H - .12, .1), new T.Vector3(0, H + .24, z * .45), new T.Vector3(0, H + .26, z * .8), new T.Vector3(0, H + .12, z)]);
    malla(new T.TubeGeometry(curva, 40, .014, 8), laton, 0, 0, 0, p).castShadow = true;
    malla(new T.CylinderGeometry(.005, .005, H + .12 - y, 6), laton, 0, (H + .12 + y) / 2, z, p);
    const perf = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; perf.push(new T.Vector2(.03 + Math.sin(a) * .25, y + .02 - (1 - Math.cos(a)) * .2)); }
    const m = malla(new T.LatheGeometry(perf, 48), mat(color, { side: T.DoubleSide, roughness: .45 }), 0, 0, z, p); m.castShadow = true;
    malla(new T.SphereGeometry(.06, 20, 14), new T.MeshBasicMaterial({ color: '#fff0cf', toneMapped: false }), 0, y - .12, z, p);
  }
  function planta(p, x, z, e = 1) {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(e); p.add(g);
    const perf = [[0, 0], [.12, 0], [.15, .05], [.17, .28], [.155, .3], [.14, .27], [0, .26]].map(q => new T.Vector2(...q)); malla(new T.LatheGeometry(perf, 32), mat('#a5512c', { roughness: .75 }), 0, 0, 0, g).castShadow = true;
    const hojas = [mat('#4c6b45', { side: T.DoubleSide, roughness: .6 }), mat('#3a5638', { side: T.DoubleSide, roughness: .6 })];
    for (let i = 0; i < 17; i++) {
      const l = .5 + azar() * .5, h = new T.PlaneGeometry(.13 + azar() * .05, l, 4, 12), q = h.attributes.position, cae = .1 + azar() * .28;
      for (let k = 0; k < q.count; k++) { const v = q.getY(k) / l + .5, u = q.getX(k); q.setXYZ(k, u * Math.sin(Math.PI * Math.min(1, .1 + v * .92)) * 1.15, v * l * (1 - cae * v * .35), v * v * cae * l + Math.abs(u) * .5); }
      h.computeVertexNormals(); const m = malla(h, hojas[i % 2], 0, .26, 0, g); m.rotation.y = i * 2.4; m.castShadow = true;
    }
  }
  function alfombra(p, z, w, f, color, redonda) {
    let g; if (redonda) g = new T.CylinderGeometry(w / 2, w / 2, .02, 72); else g = new T.BoxGeometry(w, .02, f);
    const t = tex(alf, redonda ? 1 : 2, redonda ? 1 : 2), m = malla(g, new T.MeshStandardMaterial({ map: t, color, roughness: 1 }), 0, .012, z, p); m.receiveShadow = true;
  }
  const colorPared = [];
  SALAS.forEach((s, i) => {
    const p = new T.Group(); p.rotation.y = i * PASO; casa.add(p);
    const sg = new T.CircleGeometry(R, 48, -Math.PI * .75, Math.PI / 2), uv = sg.attributes.uv; void uv;
    const su = malla(sg, new T.MeshStandardMaterial({ map: suelos[i], roughness: i === 1 ? .4 : .62 }), 0, 0, 0, p); su.rotation.x = -Math.PI / 2; su.receiveShadow = true;
    const mp = new T.MeshStandardMaterial({ map: tLuz, color: s.pared, roughness: .95 }); mp.color.multiplyScalar(1.6); colorPared.push(mp);
    const paredes = [1, -1].map(l => {
      // pared derecha (l=1) e izquierda (l=-1): grupo con x hacia fuera y z hacia la habitación
      const w = new T.Group(); w.rotation.y = l > 0 ? -Math.PI / 4 : Math.PI / 4; w.position.set(0, 0, G * 1.42); p.add(w);
      const cara = new T.PlaneGeometry(R - G, H); if (l < 0) { const u = cara.attributes.uv; for (let k = 0; k < u.count; k++) u.setX(k, 1 - u.getX(k)); }
      const m = malla(cara, mp, l * (R - G) / 2, H / 2, 0, w); m.receiveShadow = true;
      malla(new T.BoxGeometry(R - G, .1, .025), blanco, l * (R - G) / 2, .05, .012, w).receiveShadow = true; return w;
    });
    if (i === 0) { ventana(paredes[0], 1.75, 1.05, 1.15); cuadro(paredes[1], cuadros[1], -1.5, .96, .7); alfombra(p, 2.12, 2.7, 1.5, '#d9cfc4'); planta(p, -1.66, 2.5, .95); }
    if (i === 1) { cuadro(paredes[0], cuadros[0], 1.7, .96, .7); ventana(paredes[1], -1.7, 1.05, 1.15); alfombra(p, 2.05, 2.1, 2.1, '#c98f6d', true); colgante(p, 1.95, 1.92, '#a5512c'); }
    if (i === 2) { ventana(paredes[1], -1.75, 1.05, 1.15); cuadro(paredes[0], cuadros[1], 1.6, .96, .7); alfombra(p, 2, 2.5, 2.5, '#cdb9a4', true); planta(p, 0, 1.0, 1.35); }
    if (i === 3) { ventana(paredes[0], 1.85, 1, 1.15); cuadro(paredes[1], cuadros[0], -1.75, .84, .62); alfombra(p, 2.15, 2.9, 1.3, '#e2ddd7'); planta(p, -1.62, 2.44, .9); }
    s.g = p;
  });

  // muebles: su foto recortada, de pie, con su sombra
  const piezas = lista.map(({ m, i }, k) => {
    const t = fotos[k], alto = m[6], ancho = alto * t.image.width / t.image.height, p = new T.Group(); p.position.set(m[4], .024, m[5]); SALAS[i].g.add(p);
    const g = new T.PlaneGeometry(ancho, alto); g.translate(0, alto / 2 - alto * 4 / t.image.height, 0);
    const c = malla(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide }), 0, 0, 0, p); c.castShadow = true; c.userData = { i, url: 'producto/' + m[1] + '.html' };
    c.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = malla(new T.PlaneGeometry(ancho * 1.16, m[7] * 1.15), new T.MeshBasicMaterial({ map: negra, transparent: true, depthWrite: false }), 0, .004, -m[7] * .3, p); s.rotation.x = -Math.PI / 2; s.renderOrder = -1;
    return { p, c, i, mc: c.material };
  });

  let ang = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, angS = 9, pintando = false;
  const sombra = new T.Color('#a08c7c'), claro = new T.Color('#fff'), aux = new T.Color(), DOS = Math.PI * 2;
  const vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  function coloca(a) {
    casa.rotation.y = a;
    for (const q of piezas) { const d = vuelta(q.i * PASO + a); q.p.rotation.y = Math.max(-.62, Math.min(.62, -d * .5)); q.mc.color.copy(claro).lerp(sombra, Math.min(1, Math.max(0, Math.abs(d) - .35) / 1.1)); }
    pintaSala(Math.round(-(meta * .5 + ang * .5) / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    if (movil) { cam.fov = 29.5; cam.position.set(0, 4.3, 12.4); cam.lookAt(0, .92, .9); cam.clearViewOffset(); }
    else { cam.fov = 29; const d = Math.max(1, 1.52 / cam.aspect); cam.position.set(0, 4.1 * d, 11.6 * d); cam.lookAt(0, .98, .7); cam.setViewOffset(w, h, -w * .145, 0, w, h); }
    cam.updateProjectionMatrix(); despierta();
  }
  function cuadroAni(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const q = quieto(), real = antes ? (ms - antes) / 1000 : .016;
    if (antes && !arrastra && !pintando && Math.abs(ang - meta) < .001 && real < .03 && !q) { despierta(); return; } // en reposo basta la mitad de cuadros
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real);
    if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 22 : 5)));
    if (Math.abs(meta - ang) < .0005) ang = meta;
    pintando = false;
    colorPared.forEach((m, i) => { aux.set(SALAS[i].pared).multiplyScalar(1.6); if (q) m.color.copy(aux); else m.color.lerp(aux, 1 - Math.exp(-dt * 7)); if (Math.abs(m.color.r - aux.r) + Math.abs(m.color.g - aux.g) + Math.abs(m.color.b - aux.b) > .004) pintando = true; });
    const a = ang + (q || lento ? 0 : Math.sin(reloj * .55) * .05); coloca(a);
    if (Math.abs(a - angS) > .0004) { r.shadowMap.needsUpdate = true; angS = a; }
    r.render(S, cam);
    if (ang !== meta || pintando || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se quita el balanceo y algo de resolución, sin llegar a verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadroAni); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };
  pinta = () => { pintando = true; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, base = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
    const t = lanza.intersectObjects(piezas.filter(q => q.i === actual).map(q => q.c))[0]; return t ? t.object.userData.url : '';
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; base = Math.round(meta / PASO) * PASO; meta = m0 = ang;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) { if (e.pointerType === 'mouse') escena.classList.toggle('encima', !!tocado(e)); return; }
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * 3.2 / Math.min(900, Math.max(420, escena.clientWidth)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) { const u = tocado(e); meta = base; if (u) { location.href = u; return; } }
    else { // con un gesto corto ya se pasa a la habitación de al lado
      const d = (meta - base) / PASO, imp = performance.now() - ut < 90 ? Math.max(-.4, Math.min(.4, vx * .3)) : 0, k = Math.abs(d) + imp * Math.sign(d);
      meta = base + Math.sign(d) * Math.floor(Math.max(0, k) + .82) * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  const inicio = -actual * PASO; ang = meta = inicio; if (!quieto()) ang = inicio - PASO * .9; // al llegar, la casa se gira hasta el salón
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
