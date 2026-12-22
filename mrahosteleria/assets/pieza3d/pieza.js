// Cocina que se monta según el negocio. Las máquinas son las fotos reales de la tienda; la sala, la mesa y las lámparas están modeladas.
/*D1*/
const MAQ = {"m66": {"s": "armario-refrigerador-doble-polarbar-90x53x90-cm-110-w-lacor-90x53x90-cm-110-w", "n": "Armario refrigerador doble Polarbar 90x53x90 cm 110 W Lacor", "p": 804.32, "h": 0.9, "mesa": 0, "f": "m66.webp", "img": "assets/p/66-0.webp"}, "m25": {"s": "maquina-de-hielo-gourmet-itv-gala-ng150-153kg-24h", "n": "Máquina de Hielo Gourmet ITV GALA NG150 153kg/24h", "p": 4161.36, "h": 1.044, "mesa": 0, "f": "m25.webp", "img": "assets/p/25-0.webp"}, "m81": {"s": "plancha-fry-top-electrica-de-sobremesa-clima-hosteleria", "n": "Plancha fry top eléctrica de sobremesa Clima Hostelería", "p": 183.77, "h": 0.27, "mesa": 1, "f": "m81.webp", "img": "assets/p/81-0.webp", "desde": 1}, "m33": {"s": "grill-electrico-industrial-doble-abc-2132-540-280-mm", "n": "Grill Eléctrico Industrial Doble ABC 2132, 540 × 280 mm", "p": 363.36, "h": 0.52, "mesa": 1, "f": "m33.webp", "img": "assets/p/33-0.webp"}, "m64": {"s": "exprimidor-de-zumo-con-palanca-de-250-w-clima-hosteleria", "n": "Exprimidor de zumo con palanca de 250 W Tefcold", "p": 284.47, "h": 0.46, "mesa": 1, "f": "m64.webp", "img": "assets/p/64-0.webp"}, "m19": {"s": "lavavajillas-abc-wz-53-rp", "n": "Lavavajillas profesional cesta 50 × 50 WZ-53-RP ABC", "p": 1301.72, "h": 0.836, "mesa": 0, "f": "m19.webp", "img": "assets/p/19-0.webp"}, "m96": {"s": "batidora-planetaria-de-60-litros-con-temporizador-bm-60-at-irimar", "n": "Batidora planetaria de 60 litros con temporizador BM-60 AT Irimar", "p": 6472.9, "h": 1.34, "mesa": 0, "f": "m96.webp", "img": "assets/p/96-0.webp"}, "m49": {"s": "formadora-de-pizza-compacta-de-una-etapa-s42mr-irimar", "n": "Formadora de pizza compacta de una etapa S42MR Irimar", "p": 776.28, "h": 0.37, "mesa": 1, "f": "m49.webp", "img": "assets/p/49-0.webp"}, "m48": {"s": "horno-de-pizza-electrico-de-2-camaras-para-8-pizzas-de-250-mm-p-8-o250-irimar", "n": "Horno de pizza eléctrico de 2 cámaras para 8 pizzas de 250 mm P-8 / Ø250 Irimar", "p": 1156.16, "h": 0.53, "mesa": 1, "f": "m48.webp", "img": "assets/p/48-0.webp"}, "m70": {"s": "cuecepastas-electrico-simple-o-doble-7-7-litros-clima-hosteleria", "n": "Cuecepastas eléctrico simple o doble 7+7 litros Clima Hostelería", "p": 290.64, "h": 0.37, "mesa": 1, "f": "m70.webp", "img": "assets/p/70-0.webp", "desde": 1}, "m111": {"s": "mesa-refrigerada-para-pizza-de-2-o-3-puertas-clima-hosteleria", "n": "Mesa refrigerada para pizza de 2 o 3 puertas Clima Hostelería", "p": 1641.79, "h": 1.0, "mesa": 0, "f": "m111.webp", "img": "assets/p/111-0.webp", "desde": 1}, "m65": {"s": "tostador-electrico-de-cinta-clima-hosteleria", "n": "Tostador eléctrico de cinta Clima Hostelería", "p": 575.39, "h": 0.387, "mesa": 1, "f": "m65.webp", "img": "assets/p/65-0.webp", "desde": 1}, "m27": {"s": "microondas-profesional-abc-amwc25900dgn", "n": "Microondas profesional cerámico con grill AMWC25900DGN ABC", "p": 218.02, "h": 0.288, "mesa": 1, "f": "m27.webp", "img": "assets/p/27-0.webp"}, "m44": {"s": "armario-madurador-carne-dry-aged-docriluc-ddav-400-240l-600x650x1800", "n": "Armario Madurador de Carne Dry Aged Docriluc DDAV-400 240 L (600 x 650 x 1800 mm)", "p": 1886.0, "h": 1.8, "mesa": 0, "f": "m44.webp", "img": "assets/p/44-0.webp"}, "m75": {"s": "cortadora-de-fiambre-profesional-lacor", "n": "Cortadora de fiambre Profesional Lacor", "p": 624.82, "h": 0.39, "mesa": 1, "f": "m75.webp", "img": "assets/p/75-0.webp", "desde": 1}, "m62": {"s": "picadora-de-carne-refrigerada-de-500-kg-h-clima-hosteleria", "n": "Picadora de carne refrigerada de 500 kg/h Tefcold", "p": 2282.27, "h": 0.64, "mesa": 1, "f": "m62.webp", "img": "assets/p/62-0.webp"}, "m35": {"s": "envasadora-de-campana-con-toma-de-gas-y-barra-de-400-mm-evtgi-400-10-irimar", "n": "Envasadora de campana con toma de gas y barra de 400 mm EVTGI-400/10 Irimar", "p": 1267.84, "h": 0.56, "mesa": 1, "f": "m35.webp", "img": "assets/p/35-0.webp"}, "m95": {"s": "mesa-congeladora-profesional-tefcold-sk6410bt-de-460-l-netos", "n": "Mesa congeladora profesional TEFCOLD SK6410BT de 460 l netos", "p": 2333.36, "h": 0.92, "mesa": 0, "f": "m95.webp", "img": "assets/p/95-0.webp"}};
const COCINAS = {"Bar": ["m66", "m25", "m81", "m33", "m64", "m19"], "Pizzería": ["m96", "m49", "m48", "m70", "m111"], "Cafetería": ["m19", "m64", "m65", "m33", "m27", "m66"], "Carnicería": ["m44", "m75", "m62", "m35", "m95"]};
const TREBOL = 'trebol.png';
/*D2*/
const raiz = document.querySelector('[data-coc]'), q = s => raiz.querySelector(s);
const escena = q('[data-escena]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const euro = n => { const p = n.toFixed(2).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] !== '00' ? ',' + p[1] : '') + ' €'; };
const LISTA = Object.keys(COCINAS), fuera = new Set();
let tipo = LISTA[0], sel = 0, alCambiar = () => {}, alMontar = () => {};
const kit = () => COCINAS[tipo].map(k => MAQ[k]);

function textos() {
  const K = kit(), m = K[sel], den = K.filter(x => !fuera.has(x.s));
  const nom = q('[data-coc-nombre]'); if (nom.textContent !== m.n) nom.textContent = m.n;
  q('[data-coc-precio]').textContent = (m.desde ? 'Desde ' : '') + euro(m.p) + ' IVA incluido' + (fuera.has(m.s) ? ', fuera del equipo' : '');
  q('[data-coc-ver]').href = 'producto/' + m.s + '.html';
  q('[data-coc-quitar]').textContent = fuera.has(m.s) ? 'Volver a ponerla' : 'Ya la tengo, quitar';
  q('[data-coc-cuantas]').textContent = den.length === 1 ? '1 máquina con envío gratis a la Península' : den.length + ' máquinas con envío gratis a la Península';
  q('[data-coc-suma]').textContent = (den.some(x => x.desde) ? 'Desde ' : '') + euro(den.reduce((a, x) => a + x.p, 0));
  q('[data-coc-todo]').disabled = !den.length;
  raiz.querySelectorAll('[data-tipo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === tipo));
}
function elige(i) { sel = Math.max(0, Math.min(kit().length - 1, i)); textos(); alCambiar(); }
function fotosPlanas() {
  const c = q('[data-coc-fotos]'); c.textContent = '';
  kit().forEach(m => { const i = new Image(); i.src = 'assets/pieza3d/' + m.f; i.alt = m.n; if (fuera.has(m.s)) i.style.opacity = .3; c.appendChild(i); });
}
LISTA.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.dataset.tipo = t; b.textContent = t; b.addEventListener('click', () => { if (t === tipo) return; tipo = t; sel = Math.floor((kit().length - 1) / 2); textos(); alMontar(); }); q('[data-coc-tipos]').appendChild(b); });
raiz.querySelectorAll('[data-coc-paso]').forEach(b => b.addEventListener('click', () => { const n = kit().length; elige((sel + +b.dataset.cocPaso + n) % n); }));
q('[data-coc-quitar]').addEventListener('click', () => { const s = kit()[sel].s; fuera.has(s) ? fuera.delete(s) : fuera.add(s); textos(); alCambiar(); });
q('[data-coc-todo]').addEventListener('click', () => kit().filter(m => !fuera.has(m.s)).forEach(m => window.GGanadir && window.GGanadir({ s: m.s, n: m.n, p: m.p, img: m.img, c: 1 })));
escena.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { elige(sel + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { elige(sel - 1); e.preventDefault(); } });
sel = Math.floor((kit().length - 1) / 2); textos();

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q('[data-coc-fotos]').hidden = false;
  q('.coc-txt p').textContent = 'Elige qué vas a abrir, pasa de una máquina a otra con los botones y mira cuánto cuesta equipar tu cocina.';
  alMontar = alCambiar = fotosPlanas; fotosPlanas();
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

function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0f3a29');
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx, ry, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // reflejos: una sala sencilla con tres paneles de luz
  const sala = new T.Scene(); sala.background = new T.Color('#565c59');
  for (const [x, y, z, w, h, k] of [[0, 4, 0, 5, 5, 5], [-5, 1.5, 3, 2, 4, 3.4], [5, 1, 4, 1.5, 4, 2.4]]) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * .95), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); sala.add(p);
  }
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(sala, .03).texture; S.environmentIntensity = .55; pm.dispose();

  // pared de azulejo verde biselado
  const C = 8, F = 16, aw = 128, ah = 64;
  const tonos = Array.from({ length: C * F }, azar);
  const azul = lienzo(C * aw, F * ah, g => {
    g.fillStyle = '#0a2a1d'; g.fillRect(0, 0, C * aw, F * ah);
    for (let f = 0; f < F; f++) for (let c = -1; c < C; c++) {
      const t = tonos[f * C + ((c + C) % C)], x = c * aw + (f % 2 ? aw / 2 : 0), y = f * ah;
      g.fillStyle = `hsl(${150 + t * 5},${46 + t * 8}%,${15 + t * 4.5}%)`; g.fillRect(x + 2, y + 2, aw - 4, ah - 4);
    }
  });
  const relieve = lienzo(C * aw, F * ah, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, C * aw, F * ah);
    for (let f = 0; f < F; f++) for (let c = -1; c < C; c++) for (let k = 0; k < 7; k++) {
      const v = 60 + k * 32; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(c * aw + (f % 2 ? aw / 2 : 0) + 2 + k * 1.4, f * ah + 2 + k * 1.4, aw - 4 - k * 2.8, ah - 4 - k * 2.8);
    }
  });
  const AN = 18, AL = 3.2; // metros
  const pared = new T.Mesh(new T.PlaneGeometry(AN, AL), new T.MeshPhysicalMaterial({ map: tex(azul, AN / 1.6, AL / 1.6), bumpMap: tex(relieve, AN / 1.6, AL / 1.6, false), bumpScale: 1.3, roughness: .36, clearcoat: .35, clearcoatRoughness: .3 }));
  pared.position.set(0, AL / 2, 0); pared.receiveShadow = true; S.add(pared);

  // suelo de gres claro
  const gres = lienzo(1024, 1024, (g, w, h) => {
    const n = 4, l = w / n; g.fillStyle = '#4f5451'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 118 + azar() * 14; g.fillStyle = `rgb(${v},${v + 2},${v - 2})`; g.fillRect(i * l + 2, j * l + 2, l - 4, l - 4); }
    for (let i = 0; i < 15000; i++) { g.fillStyle = ['rgba(60,70,64,.28)', 'rgba(255,255,255,.35)', 'rgba(120,104,84,.25)'][Math.floor(azar() * 3)]; const s = 1 + azar() * 2.6; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(AN, 7), new T.MeshStandardMaterial({ map: tex(gres, AN / 1.6, 7 / 1.6), roughness: .42 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.z = 3.5; suelo.receiveShadow = true; S.add(suelo);

  // acero: canto redondeado a mano para el zócalo, la mesa y la balda
  const cepillo = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#c9cdcc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${azar() > .5 ? '255,255,255' : '90,98,96'},${azar() * .13})`; g.fillRect(0, azar() * h, w, .6 + azar()); } });
  const acero = new T.MeshStandardMaterial({ map: tex(cepillo, 1, 1), color: '#f4f6f5', metalness: .6, roughness: .36, envMapIntensity: 1.9 });
  const tubo = new T.MeshStandardMaterial({ color: '#d5dad8', metalness: .6, roughness: .28, envMapIntensity: 1.9 });
  function caja(w, h, d, rad = .012) {
    const s = new T.Shape(), a = w / 2 - rad, b = h / 2 - rad;
    s.absarc(a, b, rad, 0, Math.PI / 2); s.absarc(-a, b, rad, Math.PI / 2, Math.PI); s.absarc(-a, -b, rad, Math.PI, Math.PI * 1.5); s.absarc(a, -b, rad, Math.PI * 1.5, Math.PI * 2);
    const g = new T.ExtrudeGeometry(s, { depth: d - .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2 + .004); return g;
  }
  const pon = (g, m, x, y, z, padre = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  pon(caja(AN, .1, .03), acero, 0, .05, .016);

  // tres lámparas de techo
  const esmalte = new T.MeshStandardMaterial({ color: '#f1f3ee', roughness: .35, side: T.DoubleSide }), cobre = new T.MeshStandardMaterial({ color: '#171a18', roughness: .6 });
  const perfil = [[.03, .2], [.05, .19], [.06, .14], [.11, .11], [.17, .06], [.2, 0]].map(p => new T.Vector2(...p));
  const gCamp = new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(24), 48), lamparas = [];
  for (const x of [-3.2, 0, 3.2]) {
    const g = new T.Group(); g.position.set(x, 2.98, .85); S.add(g);
    pon(new T.CylinderGeometry(.006, .006, .9, 8), cobre, 0, -.45, 0, g).castShadow = false; pon(gCamp, esmalte, 0, -1.05, 0, g).castShadow = false;
    const b = new T.Mesh(new T.SphereGeometry(.055, 20, 14), new T.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false })); b.position.y = -1.02; g.add(b);
    const l = new T.PointLight('#ffe8c4', 1.7, 5, 1.6); l.position.set(0, -1.12, 0); g.add(l); lamparas.push(g);
  }
  S.add(new T.HemisphereLight('#ffffff', '#4c6156', .8));
  const sol = new T.DirectionalLight('#fff6e6', 2.1); sol.position.set(-3.4, 5.2, 6.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 1024);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 3.6, bottom: -3, near: 1, far: 16 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 7; S.add(sol);

  // el trébol de su logo, como rótulo en la pared
  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  const foto = {}; const trae = async f => foto[f] || (foto[f] = carga.loadAsync(url(f)).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; }));

  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(4,8,6,.85)'); d.addColorStop(.62, 'rgba(4,8,6,.5)'); d.addColorStop(1, 'rgba(6,16,11,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }), 1, 1);
  const HM = .86, GAP = .16;
  let grupo = null, piezas = [], pos = 0, meta = 0, sale = 0, turno = 0, reloj = 0;

  function mesa(g, x0, x1) {
    const w = x1 - x0, x = (x0 + x1) / 2;
    pon(caja(w, .045, .72), acero, x, HM - .0225, .46, g); pon(caja(w, .1, .02), acero, x, HM + .05, .11, g);
    pon(caja(w - .1, .025, .6), acero, x, .22, .46, g);
    const pata = new T.CylinderGeometry(.021, .021, HM - .05, 16);
    for (const px of [x0 + .06, x1 - .06]) for (const pz of [.17, .76]) pon(pata, tubo, px, (HM - .05) / 2, pz, g);
  }
  async function monta() {
    const mio = ++turno, K = kit(), fs = await Promise.all(K.map(m => trae(m.f))); if (mio !== turno) return;
    if (grupo) { S.remove(grupo); grupo.traverse(o => o.geometry && o.geometry !== gCamp && o.geometry.dispose()); }
    grupo = new T.Group(); S.add(grupo);
    const an = K.map((m, i) => m.h * fs[i].image.width / fs[i].image.height), total = an.reduce((a, b) => a + b, 0) + GAP * (K.length - 1);
    let x = -total / 2, ini = null; piezas = [];
    K.forEach((m, i) => {
      const w = an[i], cx = x + w / 2, y = m.mesa ? HM : 0;
      if (m.mesa && ini === null) ini = x - .1;
      if (ini !== null && (!m.mesa || i === K.length - 1)) { mesa(grupo, ini, m.mesa ? x + w + .1 : x - GAP + .1); ini = null; }
      const g = new T.PlaneGeometry(w, m.h); g.translate(0, m.h / 2, 0);
      const mat = new T.MeshBasicMaterial({ map: fs[i], transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide });
      const o = new T.Mesh(g, mat); o.castShadow = true; o.position.set(cx, y, .62); o.userData.i = i;
      o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fs[i], alphaTest: .5, side: T.DoubleSide });
      const s = new T.Mesh(new T.PlaneGeometry(w * 1.2, m.mesa ? .34 : .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(cx, y + .004, .6);
      grupo.add(s, o); piezas.push({ o, s, mat, cx, y, m, z: .62, a: 1 }); x += w + GAP;
    });
    sale = 0; pos = meta = donde(sel); medida();
  }
  const donde = i => piezas.length ? piezas[i].cx : 0;
  let ancho = 6;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); despierta();
  }
  function camara() {
    // el encuadre recorre la línea: la cámara se adelanta a lo que mira y por eso se nota el fondo
    const L = piezas.length ? piezas[piezas.length - 1].cx - piezas[0].cx : 1, alto = 2.12, dist = alto / 2 / Math.tan(cam.fov * Math.PI / 360);
    ancho = alto * cam.aspect; const holgura = Math.max(0, L / 2 + .8 - ancho / 2) / (L / 2 || 1), sigue = Math.max(.3, Math.min(1, holgura + .12));
    cam.position.set(pos * sigue + pos * .5, 1.42, dist + .62); cam.lookAt(pos * sigue, .93, .62);
  }
  function cuadro(ms) {
    pide = 0; if (!visible || !piezas.length) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), Q = quieto(); antes = ms; mide(real);
    const previo = pos; pos = Q ? meta : pos + (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 20 : 5))); if (Math.abs(meta - pos) < .0008) pos = meta;
    sale = Q ? 9 : sale + dt; let mueve = pos !== meta || sale < 1.5;
    camara();
    piezas.forEach((p, i) => {
      const t = Math.max(0, Math.min(1, (sale - i * .09) / .62)), c = 1 - Math.pow(1 - t, 3), es = i === sel, f = fuera.has(p.m.s);
      const z = es ? .8 : .6, k = Q ? 1 : 1 - Math.exp(-dt * 9), a = f ? .22 : 1, luz = es ? 1 : .86;
      p.z += (z - p.z) * k; p.a += (a - p.a) * k; if (Math.abs(z - p.z) > .002 || Math.abs(a - p.a) > .004) mueve = true; else { p.z = z; p.a = a; }
      p.o.position.set(p.cx, p.y + (1 - c) * .7, p.m.mesa ? .5 + (p.z - .6) * .5 : p.z); p.s.position.z = p.o.position.z - (p.m.mesa ? .07 : .2);
      p.o.rotation.y = Math.atan2(cam.position.x - p.cx, cam.position.z - p.z) * .7;
      p.mat.opacity = Math.min(1, t * 2.5) * p.a; p.s.material.opacity = c * p.a; p.o.castShadow = p.a > .6;
      p.luz = (p.luz ?? luz) + (luz - (p.luz ?? luz)) * k; p.mat.color.setScalar(p.luz);
    });
    const v = Q ? 0 : (pos - previo) / dt; giro += ((-v * .05) - giro) * (1 - Math.exp(-dt * 5)); if (Math.abs(giro) > .0006) mueve = true; else giro = 0; lamparas.forEach(l => { l.rotation.z = Math.max(-.12, Math.min(.12, giro)); });
    r.shadowMap.needsUpdate = true; r.render(S, cam);
    if (mueve || arrastra) despierta(); else antes = 0;
  }
  let pide = 0, antes = 0, visible = false, arrastra = false, giro = 0;
  let nR = 0, sR = 0, arranque = 0, bajo = false;
  function mide(s) {
    if (bajo) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .055) { bajo = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  alCambiar = () => { if (!arrastra) meta = donde(sel); despierta(); };
  alMontar = () => { monta(); };

  let x0 = 0, y0 = 0, m0 = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const cercana = x => { let b = 0; piezas.forEach((p, i) => { if (Math.abs(p.cx - x) < Math.abs(piezas[b].cx - x)) b = i; }); return b; };
  escena.addEventListener('pointerdown', e => { if (e.button || !piezas.length) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; m0 = meta = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const a = piezas[0].cx, b = piezas[piezas.length - 1].cx;
    meta = Math.max(a, Math.min(b, m0 - (e.clientX - x0) * Math.max(1.15 * ancho / escena.clientWidth, .0042)));
    const i = cercana(meta); if (i !== sel && Math.abs(e.clientX - x0) > 6) { sel = i; textos(); } despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
      lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.o))[0];
      if (t) { if (t.object.userData.i === sel) { location.href = 'producto/' + piezas[sel].m.s + '.html'; return; } elige(t.object.userData.i); return; }
    }
    meta = donde(sel); despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (typeof TREBOL === 'string') trae(TREBOL).then(t => { const h = .46, o = new T.Mesh(new T.PlaneGeometry(h * t.image.width / t.image.height, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .35 })); o.position.set(1.62, 1.62, .02); S.add(o); despierta(); });
  new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  await monta();
}
