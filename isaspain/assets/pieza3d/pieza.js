// Un negocio en corte, como una maqueta: cinco zonas en cadena sin fin. Los equipos son las fotos reales de la tienda; solo el local está modelado.
const eq = (f, s, n, d, x, y, z, alto, o = {}) => ({ f, s, n, d, x, y, z, alto, ...o });
const ZONAS = [
  { n: 'Entrada', e: [
    eq('totem', 'totem-digital-dahua-dhi-ldv55-sai400k-v2-55no-tactil', 'Tótem digital Dahua de 55”', '4K, en marcha las 24 horas', .28, 0, -.45, 2.02),
    eq('antenas', 'sf-easgate-201-antena-antihurto-rf', 'Antenas antihurto EASGATE 201', 'Para un paso, en aluminio', -1.0, 0, .3, 1.72),
    eq('fichaje', 'control-de-presencia-biometrico-a350', 'Control de presencia A350', 'Huella y tarjeta, hasta 3.000 huellas', 1.38, 1.18, -1.2, .46, { pared: 1 })] },
  { n: 'Mostrador', e: [
    eq('tpv', 'tpv-tactil-tlm-500-intel-i5-15', 'TPV Táctil TLM 500', '15”, Intel i5 y SSD de 128 GB', -.02, .92, .3, .98),
    eq('tickets', 'impresora-de-tickets-80mm-itp-83-b', 'Impresora de tickets ITP-83 B', '80 mm, hasta 260 mm por segundo', -1.02, .92, .34, .56),
    eq('lector', 'lector-de-codigo-de-barras-ms3-2d-br', 'Lector MS3-2D BR', '1D y 2D, sin cable y con base', .98, .92, .34, .68)] },
  { n: 'Almacén', e: [
    eq('etiquetas', 'impresora-de-etiquetas-gx4200i-tt-godex', 'Impresora de etiquetas GX4200i', 'Hasta 406 mm por segundo', -.28, .84, .32, .94),
    eq('pda', 'pda-con-impresora-545-premier', 'PDA con impresora Premier', 'Pantalla de 5,45”, 4G y WiFi', .62, .84, .42, .66)] },
  { n: 'Reuniones', e: [
    eq('monitor', 'monitor-digital-signage-his-100bm66d', 'Monitor Hisense de 100”', '4K, con WiFi y altavoces', 0, 1.24, -1.2, 1.2, { pared: 1 }),
    eq('barra', 'roc-rb10-barra-videoconferencia-4k', 'Barra de videoconferencia ROC-RB10', 'Cámara 4K, micrófonos y altavoces', 0, .95, -1.1, .2, { pared: 1 }),
    eq('camara', 'ds-ul4-camara-usb-2k-autofocus', 'Cámara USB DS-UL4', '2K, con enfoque automático', .74, .75, .36, .46)] },
  { n: 'Cuarto técnico', e: [
    eq('rack', 'rack-suelo-ancho-800-fondo-800-47u-doble-puerta-trasera-perforada-biacom', 'Rack de suelo Biacom de 47U', 'Con ruedas y puerta de cristal', -.98, 0, -.2, 2.14),
    eq('sai', 'sai-tempus-3p-phasak', 'SAI Tempus 3p Phasak', 'Online de doble conversión', .0, 0, .0, 1.5),
    eq('switch', 'sw1816poe-160-e', 'Switch PoE de 16 puertos', 'Hasta 30 W por puerto', 1.08, .98, -.86, .32),
    eq('router', 'rg-ew300t', 'Router 4G Reyee RG-EW300T', 'Con SIM y cuatro puertos', 1.08, 1.5, -.86, .56)] }
];
const N = ZONAS.length, W = 4, H = 2.62, FONDO = -1.3, FRENTE = 1.25;
const raiz = document.querySelector('[data-zn]'), escena = raiz.querySelector('[data-escena]'), lista = raiz.querySelector('[data-zn-lista]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve solo, pero al tocar cambia suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

let actual = 1, irA = i => pinta(i);
function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i;
  lista.replaceChildren(...ZONAS[i].e.slice(0, 3).map(e => { const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span'); a.href = 'producto/' + e.s + '.html'; b.textContent = e.n; s.textContent = e.d; a.append(b, s); li.append(a); return li; }));
  raiz.querySelectorAll('[data-zn-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  const f = raiz.querySelector('[data-zn-foto]'); if (!f.hidden) f.replaceChildren(...ZONAS[i].e.slice(0, 3).map(e => { const m = new Image(); m.src = 'assets/pieza3d/e-' + e.f + '.webp'; m.alt = e.n; return m; }));
}
raiz.querySelectorAll('[data-zn-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.znIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(mod(actual + d)); } });
function sinWebgl() {
  escena.style.display = 'none'; raiz.querySelector('[data-zn-foto]').hidden = false; irA = pinta;
  raiz.querySelector('.zn-txt p').textContent = 'Elige una zona y mira qué equipos lleva.';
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

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: true });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  await respira();
  // reflejos: un estudio de paneles de luz
  {
    const E = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), p = (x, y, z, a, b, c, col, k) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.scale.set(a, b, c); E.add(m); };
    p(0, 0, 0, 20, 12, 20, '#5b6885', .55); p(0, 5.6, 0, 8, .2, 5, '#fff4e2', 7); p(-8, 1, 5, .2, 5, 5, '#dcebff', 4); p(8, 2, 6, .2, 4, 3, '#ffe9cc', 4);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .42; pm.dispose();
  }
  await respira();
  // luces: un foco de sala que acompaña a la zona que miras; las de al lado quedan en penumbra
  S.add(new T.HemisphereLight('#dfeaff', '#4a4038', .42));
  const foco = new T.SpotLight('#fff0da', 330, 22, .3, .85, 1.8); foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048);
  foco.shadow.camera.near = 4; foco.shadow.camera.far = 16; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 5;
  const techoLuz = new T.PointLight('#ffe2b8', 5.5, 6, 1.7); S.add(foco, foco.target, techoLuz);

  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(90,90,100,.1)'; const s = .6 + azar() * 1.8; g.fillRect(azar() * w, azar() * h, s, s); } });
  const tGrano = tex(grano, 2, 2);
  await respira();
  const madera = (base, w = 1024, h = 1024, n = 8, junta = true) => lienzo(w, h, g => {
    const a = h / n; for (let i = 0; i < n; i++) { let x = -azar() * 500; while (x < w) {
      const l = junta ? entre(420, 760) : w * 2, lum = base[2] + entre(-4, 4); g.fillStyle = `hsl(${base[0] + entre(-2, 2)},${base[1]}%,${lum}%)`; g.fillRect(x, i * a, l, a);
      g.save(); g.beginPath(); g.rect(x, i * a, l, a); g.clip();
      for (let k = 0; k < 22; k++) { g.strokeStyle = azar() > .45 ? `rgba(70,38,12,${entre(.05, .15)})` : `rgba(255,232,196,${entre(.04, .12)})`; g.lineWidth = entre(.6, 2.6); const y = i * a + azar() * a; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + entre(-7, 7), x + l * .6, y + entre(-7, 7), x + l, y + entre(-3, 3)); g.stroke(); }
      g.restore(); if (junta) { g.fillStyle = 'rgba(40,20,6,.5)'; g.fillRect(x + l - 2, i * a, 2, a); } x += l; }
      if (junta) { g.fillStyle = 'rgba(40,20,6,.5)'; g.fillRect(0, i * a, w, 2); } }
  });
  const tRoble = tex(madera([32, 42, 62])), tMesa = tex(madera([28, 46, 52], 1024, 256, 1, false)); await respira();
  const tNogal = tex(madera([24, 40, 34], 1024, 512, 1, false)); await respira();
  const tCemento = tex(lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#a9adb3'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, s = entre(60, 220), d = g.createRadialGradient(x, y, 0, x, y, s), c = azar() > .5 ? '255,255,255' : '80,84,92'; d.addColorStop(0, `rgba(${c},.09)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - s, y - s, s * 2, s * 2); } for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(50,54,60,.14)'; g.fillRect(azar() * w, azar() * h, 1.6, 1.6); } })); await respira();
  const tTerrazo = tex(lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#e4e4e2'; g.fillRect(0, 0, w, h); const cs = ['#b9bfc8', '#8fa9c6', '#cdbfae', '#f7f7f5', '#6f86ab', '#a7a29b']; for (let i = 0; i < 2600; i++) { const x = azar() * w, y = azar() * h, s = entre(1.5, 8); g.fillStyle = cs[azar() * 6 | 0]; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.257 + azar() * .6; g.lineTo(x + Math.cos(a) * s * entre(.6, 1.2), y + Math.sin(a) * s * entre(.5, 1)); } g.fill(); } g.strokeStyle = 'rgba(120,125,132,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }), 2.6, 1.7); await respira();
  const tMoqueta = tex(lienzo(1024, 1024, (g, w, h) => { const a = w / 4; for (let i = 0; i < 16; i++) { g.fillStyle = ['#41557f', '#3b4e77', '#475c87', '#3e527c'][(i * 7 + (i >> 2)) % 4]; g.fillRect(i % 4 * a, (i >> 2) * a, a, a); } for (let i = 0; i < 46000; i++) { g.fillStyle = azar() > .5 ? 'rgba(190,210,245,.13)' : 'rgba(6,12,34,.2)'; g.fillRect(azar() * w, azar() * h, azar() > .5 ? 3 : 1.4, 1.6); } }), 1.6, 1); await respira();
  const tTecnico = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#c3c8d0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(70,80,100,.2)'; g.fillRect(azar() * w, azar() * h, 2, 2); } g.strokeStyle = '#7d8698'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12); }), 6.6, 4.2); await respira();

  // caja con cantos redondeados
  const caja = (w, h, d, c = .02) => { c = Math.min(c, w / 2.2, h / 2.2, d / 2.2); const s = new T.Shape(), a = w / 2 - c, b = h / 2 - c, k = c * .9; s.moveTo(-a, -b - c + (c - k)); s.lineTo(a, -b - k); s.absarc(a, -b, k, -Math.PI / 2, 0); s.absarc(a, b, k, 0, Math.PI / 2); s.absarc(-a, b, k, Math.PI / 2, Math.PI); s.absarc(-a, -b, k, Math.PI, Math.PI * 1.5);
    const z = c * .5, g = new T.ExtrudeGeometry(s, { depth: d - z * 2, bevelEnabled: true, bevelThickness: z, bevelSize: c - k + .0001, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2 + z); return g; };
  const pon = (G, g, m, x = 0, y = 0, z = 0, o = {}) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); if (o.ry) k.rotation.y = o.ry; if (o.rx) k.rotation.x = o.rx; if (o.rz) k.rotation.z = o.rz; k.castShadow = o.s !== 0; k.receiveShadow = true; G.add(k); return k; };
  const metal = M('#c8cdd6', { metalness: .85, roughness: .32 }), negro = M('#23262e', { roughness: .5, metalness: .3 }), blanco = M('#f3f3f0', { roughness: .6 }), azul = M('#0363af', { roughness: .55 }), marino = M('#223b7c', { roughness: .6 }), celeste = M('#83c9f0', { roughness: .6 });
  const corte = M('#f4f6fa', { roughness: .55 }), luzM = new T.MeshBasicMaterial({ color: '#fff1d8', toneMapped: false });

  // casco de cada zona: suelo, paredes, techo y regleta de luz
  await Promise.race([document.fonts ? document.fonts.load("700 100px 'Orbitron'") : 0, new Promise(f => setTimeout(f, 1500))]);
  const casco = (z, suelo, pared, zocalo) => {
    const G = new T.Group(); S.add(G);
    const s = pon(G, new T.BoxGeometry(W, .06, FRENTE - FONDO), suelo, 0, -.03, (FRENTE + FONDO) / 2, { s: 0 }); s.material.envMapIntensity = .6;
    pon(G, new T.BoxGeometry(W, .3, FRENTE - FONDO + .1), marino, 0, -.211, (FRENTE + FONDO) / 2, { s: 0 });
    pon(G, new T.BoxGeometry(W, H, .1), pared, 0, H / 2, FONDO - .05, { s: 0 });
    pon(G, new T.BoxGeometry(W, .09, .025), zocalo, 0, .045, FONDO + .012, { s: 0 });
    pon(G, new T.BoxGeometry(.12, H, FRENTE - FONDO), corte, -W / 2, H / 2, (FRENTE + FONDO) / 2); // tabique en corte
    pon(G, new T.BoxGeometry(W, .16, FRENTE - FONDO + .1), corte, 0, H + .08, (FRENTE + FONDO) / 2, { s: 0 });
    pon(G, caja(1.5, .035, .16), luzM, 0, H - .02, -.2, { s: 0 });
    const rot = lienzo(1024, 96, (g, w, h) => { g.fillStyle = '#fff'; g.font = "700 50px 'Orbitron','Arial Black',sans-serif"; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(ZONAS[z].n, w / 2, h / 2 + 3); });
    const t = tex(rot); pon(G, new T.PlaneGeometry(2.56, .24), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), 0, -.205, FRENTE + .056, { s: 0 });
    return G;
  };
  const muro = c => M(c, { map: tGrano, roughness: .92 });
  const planta = (G, x, z, e = 1) => {
    const perf = [[0, 0], [.13, 0], [.15, .02], [.185, .3], [.19, .33], [.165, .33], [.16, .29], [0, .29]].map(p => new T.Vector2(p[0] * e, p[1] * e)); pon(G, new T.LatheGeometry(perf, 32), blanco, x, 0, z);
    const P = [], K = [], I = [], nn = 9; let v = 0;
    for (let i = 0; i < 17; i++) { const a = azar() * 6.283, d = azar() * .085, h = entre(.5, 1.0), an = entre(.034, .05), g = azar() * 3.14, inc = d * 2.2, tono = azar();
      for (let j = 0; j <= nn; j++) { const t = j / nn, w = an * Math.sin(Math.min(1, t * .9 + .34) * Math.PI) ** .8 * (t > .985 ? .05 : 1), cx = Math.cos(a) * (d + inc * t * t), cz = Math.sin(a) * (d + inc * t * t), gi = g + t * .7;
        for (const l of [-1, 0, 1]) { P.push(x + (cx + Math.cos(gi) * w * l - Math.sin(gi) * (l ? .012 : 0)) * e, (.28 + h * t) * e, z + (cz + Math.sin(gi) * w * l + Math.cos(gi) * (l ? .012 : 0)) * e); const b = l ? .62 + tono * .1 : .3 + .12 * Math.sin(t * 34 + i); K.push(l ? .52 * b : .1 + b * .1, l ? .72 * b : .16 + b * .5, l ? .24 * b : .09 + b * .16); }
        if (j < nn) { const o = v + j * 3; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4); } } v += (nn + 1) * 3; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
    pon(G, g, M('#fff', { vertexColors: true, side: T.DoubleSide, roughness: .55 }));
  };
  const grupos = []; let G;

  // 0. entrada: terrazo, puerta de cristal y felpudo
  G = grupos[0] = casco(0, M('#fff', { map: tTerrazo, roughness: .34 }), muro('#cfe3f1'), blanco);
  { const cristal = M('#bfe2f5', { transparent: true, opacity: .26, roughness: .05, metalness: .1, depthWrite: false });
    const x = -1.02; for (const k of [-.76, 0, .76]) pon(G, caja(.05, 2.14, .06, .012), negro, x + k, 1.07, FONDO + .04); pon(G, caja(1.57, .06, .06, .012), negro, x, 2.15, FONDO + .04);
    const calle = tex(lienzo(512, 720, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#8fc4ea'); d.addColorStop(.5, '#e2f0f8'); d.addColorStop(.68, '#c9d2d6'); d.addColorStop(1, '#8d959c'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.filter = 'blur(9px)'; for (let i = 0; i < 7; i++) { g.fillStyle = ['#b9c6d4', '#a5b6c8', '#c9cfd6'][i % 3]; const bh = entre(150, 330); g.fillRect(i * 80 - 20, h * .68 - bh, 84, bh); } g.fillStyle = '#6f9a5c'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(i * 50, h * .66 + entre(-16, 8), entre(20, 42), 0, 7); g.fill(); } g.filter = 'none'; }));
    pon(G, new T.PlaneGeometry(1.5, 2.12), new T.MeshBasicMaterial({ map: calle, color: '#c4ccd4' }), x, 1.07, FONDO + .006, { s: 0 }); pon(G, new T.PlaneGeometry(1.5, 2.12), cristal, x, 1.07, FONDO + .05, { s: 0 });
    for (const k of [-.07, .07]) pon(G, new T.CylinderGeometry(.014, .014, .62, 12), metal, x + k, 1.08, FONDO + .11);
    pon(G, caja(1.5, .02, .8, .01), M('#2c3650', { map: tMoqueta, roughness: 1 }), -1.0, .01, -.72); planta(G, 1.6, -.72, 1.0); }
  await respira();

  // 1. mostrador: barra de nogal con frente de listones y estantería detrás
  G = grupos[1] = casco(1, M('#fff', { map: tRoble, roughness: .5 }), muro('#f0ebe2'), blanco);
  { const n = M('#fff', { map: tNogal, roughness: .5 }), b = M('#fff', { map: tMesa, roughness: .42 }); pon(G, caja(3.1, .84, .66, .02), marino, 0, .42, .32); pon(G, caja(3.24, .07, .82, .02), b, 0, .885, .34);
    const lis = caja(.05, .74, .04, .012), I = new T.InstancedMesh(lis, n, 36), O = new T.Object3D(); for (let i = 0; i < 36; i++) { O.position.set(-1.505 + i * .086, .46, .665); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.castShadow = I.receiveShadow = true; G.add(I); pon(G, caja(3.12, .08, .05, .01), negro, 0, .045, .66);
    for (const y of [1.2, 1.7, 2.18]) pon(G, caja(3.3, .045, .3, .01), b, 0, y, FONDO + .16);
    const cs = ['#223b7c', '#0363af', '#83c9f0', '#f3efe6', '#d9b98c', '#e8e3d8', '#5d7fb4']; for (const y of [1.2225, 1.7225]) { let x = -1.55; while (x < 1.5) { const t = azar(), h = entre(.2, .35);
      if (t < .5) { const k = 3 + (azar() * 4 | 0); for (let i = 0; i < k; i++) { const w = entre(.035, .06), hh = h * entre(.85, 1); pon(G, caja(w, hh, .2, .006), M(cs[azar() * 7 | 0]), x + w / 2, y + hh / 2, FONDO + .16); x += w + .004; } }
      else if (t < .78) { const w = entre(.2, .27); pon(G, caja(w, h * .8, .22, .02), M(cs[azar() * 7 | 0]), x + w / 2, y + h * .4, FONDO + .16); x += w; }
      else { const R = entre(.06, .085); pon(G, new T.LatheGeometry([[0, 0], [R, 0], [R * 1.1, .04], [R, h * .7], [R * .5, h * .82], [R * .52, h * .95], [0, h * .95]].map(p => new T.Vector2(...p)), 24), M(cs[2 + (azar() * 4 | 0)], { roughness: .3 }), x + R, y, FONDO + .16); x += R * 2; } x += entre(.05, .16); } }
    for (const x of [-1, 0, 1]) { pon(G, new T.CylinderGeometry(.006, .006, .3, 6), negro, x, H - .15, .3, { s: 0 }); pon(G, new T.LatheGeometry([[.02, .16], [.045, .15], [.13, .03], [.17, 0], [.155, 0], [.03, .14]].map(p => new T.Vector2(...p)), 32), azul, x, H - .46, .3, { s: 0 }); pon(G, new T.SphereGeometry(.05, 20, 14), luzM, x, H - .44, .3, { s: 0 }); } }
  await respira();

  // 2. almacén: estantería metálica con cajas y banco de trabajo
  G = grupos[2] = casco(2, M('#fff', { map: tCemento, roughness: .55 }), muro('#dfe3e8'), M('#8e97a6'));
  { const carton = [], cc = (tono) => tex(lienzo(256, 192, (g, w, h) => { g.fillStyle = `hsl(31,42%,${tono}%)`; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,240,215,.1)' : 'rgba(80,45,15,.1)'; g.fillRect(azar() * w, azar() * h, entre(3, 14), 1); } g.fillStyle = 'rgba(236,218,184,.75)'; g.fillRect(w / 2 - 14, 0, 28, h * .42); g.fillStyle = '#fbfaf6'; g.fillRect(24, h - 78, 74, 50); g.fillStyle = '#22252c'; for (let x = 31; x < 91;) { const k = entre(1, 4); g.fillRect(x, h - 71, k, 25); x += k + entre(1.5, 4); } g.fillRect(31, h - 41, 42, 4); }));
    for (const t of [60, 65, 56]) carton.push(M('#fff', { map: cc(t), roughness: .95 }));
    const az = M('#0363af', { metalness: .3, roughness: .45 }); for (const x of [-1.68, 0, 1.68]) for (const z of [FONDO + .1, FONDO + .62]) pon(G, caja(.05, 2.34, .05, .006), marino, x, 1.17, z);
    for (const y of [.16, .92, 1.64]) { pon(G, caja(3.4, .06, .035, .006), az, 0, y, FONDO + .63); pon(G, caja(3.36, .025, .52, .005), metal, 0, y + .02, FONDO + .36); let x = -1.6; while (x < 1.35) { const w = entre(.34, .56), h = entre(.3, y > 1.5 ? .52 : .56), d = entre(.36, .46); if (x + w > 1.62) break; if (Math.abs(x + w / 2) > .02) pon(G, new T.BoxGeometry(w, h, d), carton[azar() * 3 | 0], x + w / 2, y + .035 + h / 2, FONDO + .36 + entre(-.02, .04), { ry: entre(-.05, .05) }); x += w + entre(.03, .12); } }
    pon(G, caja(2.1, .06, .78, .015), M('#fff', { map: tMesa, roughness: .5 }), .12, .81, .36); for (const x of [-.86, 1.1]) for (const z of [.06, .66]) pon(G, caja(.055, .78, .055, .008), negro, x, .39, z); pon(G, caja(1.95, .04, .6, .01), metal, .12, .22, .36);
    pon(G, new T.BoxGeometry(.46, .34, .4), carton[0], -.4, .41, .36, { ry: .08 }); pon(G, new T.BoxGeometry(.4, .26, .4), carton[1], .45, .37, .38, { ry: -.12 });
    pon(G, new T.BoxGeometry(.56, .46, .5), carton[1], 1.55, .23, .5, { ry: -.3 }); pon(G, new T.BoxGeometry(.42, .34, .38), carton[2], 1.52, .63, .5, { ry: .12 });
    // rollos de etiquetas
    const rollo = new T.LatheGeometry([[.045, 0], [.13, 0], [.13, .11], [.045, .11], [.045, 0]].map(p => new T.Vector2(...p)), 40); const et = M('#f6f5f0', { side: T.DoubleSide, roughness: .8 }); pon(G, rollo, et, .98, .97, .36, { rx: Math.PI / 2, rz: -.35 }); pon(G, rollo, et, .28, .97, .12, { rx: Math.PI / 2, rz: .3 }); }
  await respira();

  // 3. reuniones: mesa, sillas y lámparas
  G = grupos[3] = casco(3, M('#fff', { map: tMoqueta, roughness: 1 }), muro('#2d4a86'), negro);
  { const lis = M('#fff', { map: tNogal, roughness: .6 }), I = new T.InstancedMesh(caja(.055, H - .02, .04, .01), lis, 16), O = new T.Object3D(); for (let i = 0; i < 16; i++) { O.position.set((i < 8 ? -1.9 : 1.33) + (i % 8) * .082, H / 2, FONDO + .02); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.castShadow = I.receiveShadow = true; G.add(I);
    const tg = new T.LatheGeometry([[0, 0], [.985, 0], [1, .012], [1, .032], [.99, .045], [0, .045]].map(p => new T.Vector2(...p)), 96); { const p = tg.attributes.position, u = tg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .5 + .5, p.getZ(i) * .4 + .5); } const mt = M('#fff', { map: tex(madera([30, 44, 58], 1024, 512, 1, false)), roughness: .4, side: T.DoubleSide }); pon(G, tg, mt, 0, .7, .36).scale.set(1.24, 1, .48);
    for (const x of [-.62, .62]) { pon(G, new T.CylinderGeometry(.035, .035, .7, 20), negro, x, .35, .36); pon(G, new T.CylinderGeometry(.24, .25, .025, 40), negro, x, .013, .36); }
    const silla = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g); const c = M('#83c9f0', { roughness: .8 }); pon(g, caja(.44, .07, .42, .03), c, 0, .45, 0); const R = new T.CylinderGeometry(.27, .25, .4, 28, 1, true, Math.PI * .72, Math.PI * .56); c.side = T.DoubleSide; pon(g, R, c, 0, .72, .04); for (const a of [-1, 1]) for (const b of [-1, 1]) pon(g, new T.CylinderGeometry(.012, .009, .44, 10), negro, a * .17, .215, b * .15, { rx: b * .12, rz: -a * .12 }); };
    silla(-1.5, .3, Math.PI * .5 + .15); silla(1.5, .3, -Math.PI * .5 - .15); silla(-.8, -.42, .12);
    planta(G, 1.68, -.88, .92); }
  await respira();

  // 4. cuarto técnico: suelo registrable, bandeja de cables y baldas
  G = grupos[4] = casco(4, M('#fff', { map: tTecnico, roughness: .45 }), muro('#c6d2e2'), negro);
  { pon(G, caja(3.7, .035, .3, .008), metal, 0, 2.38, -.82); for (const z of [-.97, -.67]) pon(G, caja(3.7, .08, .015, .005), metal, 0, 2.41, z);
    const tubo = (ps, c, g = .014) => pon(G, new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => new T.Vector3(...p))), 60, g, 8), M(c, { roughness: .45 }));
    const cs = ['#0363af', '#83c9f0', '#f3f3f0', '#0363af', '#e9a13b', '#83c9f0']; cs.forEach((c, i) => { const z = -.93 + i * .04; tubo([[-1.84, 2.42, z], [-.5, 2.43, z], [1.86, 2.42, z]], c); tubo([[-1.15 + i * .05, 2.05, -.42], [-1.15 + i * .05, 2.26, -.5], [-1.1 + i * .05, 2.42, -.64], [-.9 + i * .05, 2.425, z]], c); if (i < 4) tubo([[.6 + i * .02, 2.42, z], [.5 + i * .025, 2.2, -.98], [.46 + i * .03, 1.7, -1.05], [.5 + i * .03, 1.28, -1.02], [.78, 1.16 + i * .012, -.95]], c, .011); });
    for (const y of [.96, 1.48]) { pon(G, caja(1.22, .04, .6, .01), blanco, 1.08, y, FONDO + .31); for (const x of [.62, 1.54]) pon(G, caja(.03, .16, .4, .008), metal, x, y - .1, FONDO + .21); }
    // cuadro eléctrico
    pon(G, caja(.66, .5, .1, .02), blanco, 1.1, .5, FONDO + .06); pon(G, caja(.5, .2, .02, .01), negro, 1.1, .54, FONDO + .115); for (let i = 0; i < 7; i++) pon(G, caja(.045, .1, .03, .006), i % 3 ? blanco : azul, .905 + i * .065, .54, FONDO + .13); }
  await respira();

  // equipos: su foto recortada, con su sombra
  const carga = new T.TextureLoader(), mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 63); d.addColorStop(0, 'rgba(8,10,20,.72)'); d.addColorStop(.5, 'rgba(8,10,20,.32)'); d.addColorStop(1, 'rgba(8,10,20,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const todos = ZONAS.flatMap((z, i) => z.e.map(e => ({ e, i }))), fotos = await Promise.all(todos.map(({ e }) => carga.loadAsync(new URL('./e-' + e.f + '.webp', import.meta.url).href)));
  const piezas = todos.map(({ e, i }, k) => {
    const t = fotos[k]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const w = e.alto * t.image.width / t.image.height, g = new T.PlaneGeometry(w, e.alto); g.translate(0, e.alto / 2, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false })); m.position.set(e.x, e.y, e.z); m.castShadow = true; m.renderOrder = 3 + e.z; m.userData = { e, i };
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); grupos[i].add(m);
    if (!e.pared) { const s = new T.Mesh(new T.PlaneGeometry(w * 1.16, Math.min(.5, w * .55)), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(e.x, e.y + .006, e.z + .02); s.renderOrder = 2; grupos[i].add(s); }
    return { m, i, e, alza: 0 };
  });
  const blancoC = new T.Color('#ffffff'), sombraC = new T.Color('#4a5470');

  let pos = 1, meta = 1, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, encima = null, posS = 99;
  const cercano = i => i + Math.round((pos - i) / N) * N;
  function coloca(dt) {
    const x = pos * W; cam.position.x = x + lim(vel, -1, 1) * .12; let anima = false;
    foco.position.set(x + 2.3, 4.5, 8.2); foco.target.position.set(x, 1.05, -.35); techoLuz.position.set(x, 2.2, .1);
    grupos.forEach((g, i) => { const c = cercano(i); g.position.x = c * W; g.visible = Math.abs(c - pos) < 1.75; });
    for (const p of piezas) {
      const c = cercano(p.i), f = 1 - suave(.3, .95, Math.abs(c - pos)), q = p === encima ? 1 : 0; p.m.material.color.copy(sombraC).lerp(blancoC, f);
      if (p.alza !== q) { p.alza += (q - p.alza) * (quieto() ? 1 : 1 - Math.exp(-dt * 14)); if (Math.abs(q - p.alza) < .01) p.alza = q; anima = true; }
      p.m.scale.setScalar(1 + p.alza * .045); if (!p.e.pared) p.m.rotation.y = Math.atan2(x - (c * W + p.e.x), cam.position.z - p.e.z) * .8;
    }
    pinta(Math.round(pos)); return anima;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860, tg = Math.tan(cam.fov * Math.PI / 360), d = Math.max(1.84 / tg, (movil ? 1.68 : 2.98) / (tg * cam.aspect));
    cam.position.set(pos * W, 1.95, d + .6); cam.rotation.set(-Math.atan2(.78, d + .6), 0, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .165, -h * .015, w, h);
    cam.updateProjectionMatrix(); coloca(0); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = pos; antes = ms; reloj += dt; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.6))); if (Math.abs(meta - pos) < .0004) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .003 || q) vel = 0;
    const anima = coloca(dt); if (pos !== posS || anima) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || vel || anima) despierta(); else antes = 0; // en reposo no gasta nada
  }
  // Si el equipo va justo, sombras más ligeras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; foco.shadow.mapSize.set(1024, 1024); if (foco.shadow.map) { foco.shadow.map.dispose(); foco.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { const b = Math.round(meta); let d = mod(i - mod(b)); if (d > N / 2) d -= N; meta = b + d; despierta(); };

  // arrastre con ratón y dedo; un toque abre la ficha del equipo o trae su zona
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); const t = rayo.intersectObjects(piezas.filter(p => p.m.parent.visible).map(p => p.m))[0]; return t ? piezas.find(p => p.m === t.object) : null; };
  const marca = p => { if (p === encima) return; encima = p; escena.classList.toggle('sobre', !!p); lista.querySelectorAll('a').forEach(a => a.classList.toggle('toca', !!p && a.getAttribute('href') === 'producto/' + p.e.s + '.html')); despierta(); };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) { if (e.pointerType === 'mouse') { const p = tocado(e); marca(p && p.i === actual ? p : null); } return; }
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; if (Math.abs(e.clientX - x0) > 8) marca(null); meta = m0 - (e.clientX - x0) / lim(escena.clientWidth * .6, 240, 820); despierta();
  });
  escena.addEventListener('pointerleave', () => marca(null));
  lista.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) marca(piezas.find(p => 'producto/' + p.e.s + '.html' === a.getAttribute('href')) || null); }); lista.addEventListener('pointerleave', () => marca(null));
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { const p = tocado(e); meta = Math.round(m0); if (p && p.i === actual) { location.href = 'producto/' + p.e.s + '.html'; return; } if (p) irA(p.i); }
    else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; if (!sinVida()) pos -= .4; // al llegar, el local se desliza hasta el mostrador
  medida(); grupos.forEach(g => { g.visible = true; }); await prepara(r, S, cam); coloca(0); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
