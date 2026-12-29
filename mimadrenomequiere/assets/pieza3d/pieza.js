// El libro sobre la mesa donde se firma. La cubierta, el lector electrónico y las fotos son las reales de su web; lo modelado es la mesa, el papel y el bolígrafo.
const raiz = document.querySelector('[data-lb]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const campo = q$('[data-lb-nombre]'), [bAtras, bSigue] = raiz.querySelectorAll('[data-lb-paso]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta, pero los cambios al tocar van suaves
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = v => { v = lim(v, 0, 1); return v * v * (3 - 2 * v); };
const TXT = [
  ['La cubierta de la edición en papel. Ábrelo para ver dónde va el nombre.', 'Cerrar el libro', 'Abrir el libro'],
  ['David lo escribe a mano en tu ejemplar. Pon el nombre también en las notas del pedido.', 'Cerrar el libro', 'Pasar la hoja'],
  ['Así presenta David su historia. En su web envía gratis los dos primeros capítulos por correo.', 'Volver a la dedicatoria', 'Pasar la hoja']
];
let paso = 1, irA = i => pinta(i), escribe = () => {};
function pinta(i) {
  i = lim(i, 0, 2); bAtras.disabled = i === 0; bSigue.disabled = i === 2; if (i === paso) return; paso = i;
  q$('[data-lb-que]').textContent = TXT[i][0]; bAtras.textContent = TXT[i][1]; bSigue.textContent = TXT[i][2];
}
pinta(1);
raiz.querySelectorAll('[data-lb-paso]').forEach(b => b.addEventListener('click', () => irA(paso + +b.dataset.lbPaso)));
escena.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { irA(paso + d); e.preventDefault(); } });
campo.addEventListener('input', () => { if (paso !== 1) irA(1); escribe(); });

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-lb-foto]').hidden = false;
  q$('.lb-txt p').textContent = 'David dedica cada ejemplar a mano. Pon el nombre en las notas del pedido.';
  q$('.lb-campo').hidden = true; bAtras.hidden = bSigue.hidden = true; irA = () => {}; escribe = () => {};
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
let ultimo = 0; // se monta a trozos para no parar la página; la grabadora de vídeos (__paso) lo monta de una vez
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth || 300, escena.clientHeight || 300, false);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#1b1210');
  const cam = new T.PerspectiveCamera(28, 1, .1, 40);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const carga = new T.TextureLoader(), foto = async f => { const t = await carga.loadAsync(new URL('./' + f + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [tCub, tLec, tFer, tBen, tDed] = await Promise.all(['cubierta', 'lector', 'f-feria', 'f-benarraba', 'f-dedicatoria'].map(foto));
  await Promise.all([document.fonts.load('600 80px Cormorant', 'Ojalá'), document.fonts.load('600 80px Caveat', 'Para')].map(p => p.catch(() => 0)));
  await respira();

  // luz de lámpara de mesa desde arriba a la izquierda, y un relleno frío muy bajo
  S.add(new T.HemisphereLight('#fff0e0', '#4a3428', 1.15));
  const foco = new T.SpotLight('#ffecd2', 150, 20, .52, .85, 2);
  foco.position.set(-2.6, 6.2, -2.2); foco.target.position.set(.25, 0, .1); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 12; foco.shadow.bias = -.0004; foco.shadow.normalBias = .012; foco.shadow.radius = 6;
  S.add(foco, foco.target);
  const frente = new T.DirectionalLight('#ffe9d2', .75); frente.position.set(.6, 1.1, 5); S.add(frente);

  // mesa de madera
  const madera = lienzo(2048, 2048, (g, w, h) => {
    const n = 7, a = h / n;
    for (let i = 0; i < n; i++) {
      const l = 27 + azar() * 6, t = 23 + azar() * 4; g.fillStyle = `hsl(${t},38%,${l}%)`; g.fillRect(0, i * a, w, a);
      g.save(); g.beginPath(); g.rect(0, i * a, w, a); g.clip();
      const cx = azar() * w, f = azar() * 6;
      for (let k = 0; k < 150; k++) {
        const y0 = i * a + azar() * a, cl = azar() > .45;
        g.strokeStyle = cl ? `rgba(236,170,104,${.03 + azar() * .07})` : `rgba(38,14,4,${.05 + azar() * .13})`; g.lineWidth = .6 + azar() * 2.6; g.beginPath();
        for (let x = 0; x <= w; x += 64) { const y = y0 + Math.sin(x * .0026 + f) * 13 + Math.exp(-(((x - cx) / 210) ** 2)) * (y0 - (i + .5) * a) * .5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      }
      g.restore(); g.fillStyle = 'rgba(16,6,2,.8)'; g.fillRect(0, i * a, w, 3); g.fillStyle = 'rgba(255,200,140,.12)'; g.fillRect(0, i * a + 3, w, 2);
    }
  });
  await respira();
  const tM = tex(madera); tM.wrapS = tM.wrapT = T.MirroredRepeatWrapping; tM.repeat.set(1.9, 1.9);
  const mesa = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshStandardMaterial({ map: tM, roughness: .62, metalness: 0 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; S.add(mesa);
  await respira();

  const mancha = tex(lienzo(128, 128, g => { g.filter = 'blur(11px)'; g.fillStyle = 'rgba(14,5,2,.85)'; g.fillRect(24, 24, 80, 80); }));
  const sombra = (w, h, x, z, a) => { const m = new T.Mesh(new T.PlaneGeometry(w * 1.42, h * 1.42), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: a })); m.rotation.x = -Math.PI / 2; m.position.set(x, .002, z); m.renderOrder = -1; return m; };

  // fotos reales de sus presentaciones, en papel, sobre la mesa
  const copia = (t, ancho, x, z, giro, y) => {
    const prop = t.image.height / t.image.width, alto = ancho * prop, b = .05, G = new T.Group();
    const p = new T.Mesh(new T.BoxGeometry(ancho + b * 2, .008, alto + b * 2), new T.MeshStandardMaterial({ color: '#f6f1ea', roughness: .7 })); p.castShadow = p.receiveShadow = true;
    const f = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshStandardMaterial({ map: t, roughness: .42 })); f.rotation.x = -Math.PI / 2; f.position.y = .0052; f.receiveShadow = true;
    G.add(p, f); G.position.set(x, y, z); G.rotation.y = giro; S.add(G);
  };
  copia(tFer, .98, -1.02, -1.55, .13, .006); copia(tBen, .84, .16, -1.66, -.09, .016); copia(tDed, .86, 1.26, -1.66, .07, .008);
  await respira();

  // lector electrónico: su foto real recortada, tumbada en la mesa; al tocarla va al EPUB
  const aL = .82, hL = aL * tLec.image.height / tLec.image.width, lector = new T.Group();
  for (let i = 0; i < 5; i++) { const c = new T.Mesh(new T.PlaneGeometry(aL, hL), new T.MeshStandardMaterial({ map: tLec, alphaTest: .5, roughness: .6, color: i < 4 ? '#1a1717' : '#fff' })); c.rotation.x = -Math.PI / 2; c.position.y = .008 + i * .011; c.castShadow = i === 4; c.receiveShadow = true; lector.add(c); }
  lector.children[4].castShadow = true; lector.children[4].customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tLec, alphaTest: .5 });
  lector.position.set(1.93, 0, .12); lector.rotation.y = -.16; S.add(lector); const sL = sombra(aL, hL, 1.93, .14, .7); sL.rotation.z = -.16; S.add(sL);

  // bolígrafo
  const boli = new T.Group(), negro = new T.MeshStandardMaterial({ color: '#15151a', roughness: .32 }), metal = new T.MeshStandardMaterial({ color: '#c9c4bb', roughness: .28, metalness: .7, emissive: '#4a443c', emissiveIntensity: .5 });
  const tubo = (r0, r1, l, y, m) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, l, 28), m); c.position.y = y; c.castShadow = true; boli.add(c); };
  tubo(.031, .031, .62, 0, negro); tubo(.032, .032, .03, .1, metal); tubo(.031, .009, .11, -.365, metal); tubo(.02, .026, .06, .34, metal);
  const clip = new T.Mesh(new T.BoxGeometry(.014, .28, .012), metal); clip.position.set(0, .19, .038); clip.castShadow = true; boli.add(clip);
  boli.rotation.set(Math.PI / 2, 0, .5); boli.position.set(.55, .034, 1.18); boli.rotation.order = 'YXZ'; boli.rotation.set(Math.PI / 2, 1.18, 0); S.add(boli);
  await respira();

  // el libro
  const W = 1.36, H = W * tCub.image.height / tCub.image.width, G = .15, E = .014, HP = H - .035, WP = W - .025; // ancho, alto, grosor, tapa y hojas
  const libro = new T.Group(); S.add(libro);
  const rojo = new T.MeshStandardMaterial({ color: '#d93a1c', roughness: .5 }), blanco = new T.MeshStandardMaterial({ color: '#f5efe4', roughness: .85 });
  const caja = (w, h, d, m, x, y, z = 0) => { const c = new T.Mesh(new T.BoxGeometry(w, h, d), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; return c; };
  libro.add(caja(W, E, H, rojo, W / 2, E / 2), caja(E, G + E - .035, H, rojo, -E / 2, (G + E - .035) / 2));
  const canto = tex(lienzo(256, 128, (g, w, h) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(92,70,48,${.08 + azar() * .26})`; g.fillRect(0, y, w, 1); } }));
  const mCanto = new T.MeshStandardMaterial({ map: canto, roughness: .95 });

  const PW = 1024, PH = Math.round(PW * HP / WP), CREMA = '#faf4e8', TINTA = '#2a211c';
  const papel = (g, izq) => { // papel ahuesado con la sombra del lomo
    g.fillStyle = CREMA; g.fillRect(0, 0, PW, PH); const d = g.createLinearGradient(izq ? PW : 0, 0, izq ? PW * .74 : PW * .26, 0);
    d.addColorStop(0, 'rgba(84,56,34,.5)'); d.addColorStop(.22, 'rgba(84,56,34,.17)'); d.addColorStop(1, 'rgba(84,56,34,0)'); g.fillStyle = d; g.fillRect(0, 0, PW, PH);
  };
  const parrafo = (g, t, x, y, ancho, alto) => { let l = ''; for (const p of t.split(' ')) { if (l && g.measureText(l + ' ' + p).width > ancho) { g.fillText(l, x, y); y += alto; l = p; } else l = l ? l + ' ' + p : p; } g.fillText(l, x, y); return y + alto; };
  const hojaIzq = lienzo(PW, PH, g => { papel(g, true); g.fillStyle = '#c92a10'; g.font = '600 132px Cormorant,Georgia,serif'; parrafo(g, 'Ojalá hubiera sido un ladrón.', 110, 430, 760, 130); });
  const hojaDer = lienzo(PW, PH, g => { papel(g, false); g.fillStyle = TINTA; g.font = '600 74px Cormorant,Georgia,serif'; let y = parrafo(g, 'Tenía siete años cuando unos ruidos me despertaron de madrugada. Venían del garaje, dos plantas más abajo.', 170, 330, 740, 92); parrafo(g, 'Pues bajé.', 170, y + 50, 740, 92); });
  const cDed = lienzo(PW, PH, () => {}), gDed = cDed.getContext('2d'), tDedi = tex(cDed);
  await respira();
  const nombre = () => campo.value.trim() || 'ti';
  function dedica(v) { // v: cuánto se ha escrito, de 0 a 1
    const g = gDed; papel(g, false); g.save(); g.translate(PW * .55, PH * .4); g.rotate(-.05); g.fillStyle = '#1d2a5e'; g.textAlign = 'center';
    const t = 'Para ' + nombre(); let s = 250; g.font = `600 ${s}px Caveat,cursive`; const a = g.measureText(t).width; if (a > 740) { s *= 740 / a; g.font = `600 ${s}px Caveat,cursive`; }
    const m = Math.min(a, 740); g.beginPath(); g.rect(-m / 2 - 40, -400, (m + 80) * Math.min(1, v * 1.25), 800); g.clip(); g.fillText(t, 0, 0);
    g.strokeStyle = '#1d2a5e'; g.lineWidth = 8; g.lineCap = 'round'; const k = lim((v - .8) / .2, 0, 1);
    if (k) { g.beginPath(); g.moveTo(-m * .36, 74); g.quadraticCurveTo(-m * .36 + m * .4 * k, 40, -m * .36 + m * .8 * k, 62); g.stroke(); }
    g.restore(); tDedi.needsUpdate = true;
  }
  dedica(1);
  const bloque = caja(WP, G, HP, [mCanto, blanco, new T.MeshStandardMaterial({ map: tex(hojaDer), roughness: .9 }), blanco, mCanto, mCanto], WP / 2, E + G / 2); libro.add(bloque);

  const tapa = new T.Group(); tapa.position.set(0, E + G + .004, 0); libro.add(tapa);
  const dentro = tex(lienzo(512, 680, (g, w, h) => { g.fillStyle = '#f7f1e6'; g.fillRect(0, 0, w, h); const d = g.createLinearGradient(0, 0, w * .2, 0); d.addColorStop(0, 'rgba(84,56,34,.42)'); d.addColorStop(1, 'rgba(84,56,34,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }));
  const cub = new T.Mesh(new T.BoxGeometry(W, E, H), [rojo, rojo, new T.MeshStandardMaterial({ map: tCub, roughness: .46 }), new T.MeshStandardMaterial({ map: dentro, roughness: .85 }), rojo, rojo]);
  cub.position.set(W / 2, E / 2, 0); cub.castShadow = cub.receiveShadow = true; tapa.add(cub);

  // la hoja que se pasa: una malla que se curva
  const NS = 30, gH = new T.PlaneGeometry(WP, HP, NS, 1), pH = gH.attributes.position, uv2 = gH.clone().attributes.uv;
  const gR = new T.BufferGeometry(); gR.setIndex(gH.index); gR.setAttribute('position', pH); gR.setAttribute('normal', gH.attributes.normal); for (let i = 0; i < uv2.count; i++) uv2.setX(i, 1 - uv2.getX(i)); gR.setAttribute('uv', uv2);
  const cara = new T.Mesh(gH, new T.MeshStandardMaterial({ map: tDedi, roughness: .9, side: T.FrontSide })), dorso = new T.Mesh(gR, new T.MeshStandardMaterial({ map: tex(hojaIzq), roughness: .9, side: T.BackSide }));
  cara.castShadow = dorso.castShadow = cara.receiveShadow = dorso.receiveShadow = true; cara.frustumCulled = dorso.frustumCulled = false; libro.add(cara, dorso);
  const Y0 = E + G + .003, CAE = Math.asin((G + E) / W), FIN = Math.PI + CAE * .9;
  function curva(p) {
    let x = 0, y = Y0; const ds = WP / NS;
    for (let i = 0; i <= NS; i++) {
      pH.setXYZ(i, x, y, -HP / 2); pH.setXYZ(i + NS + 1, x, y, HP / 2);
      const s = i / NS, a = FIN * suave(p * 1.42 - .42 * Math.pow(s, .8)) ; x += Math.cos(a) * ds; y += Math.sin(a) * ds;
    }
    if (p > .98) for (let i = 0; i <= NS; i++) { const y1 = pH.getY(i) + .02; pH.setY(i, y1); pH.setY(i + NS + 1, y1); }
    pH.needsUpdate = true; gH.computeVertexNormals();
  }
  const sLib = sombra(W, H, W / 2, 0, .85), sIzq = sombra(W, H, -W / 2, 0, 0); libro.add(sLib, sIzq);
  await respira();

  let pos = 1, meta = 1, tinta = 1, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, posS = -1, tintaS = 1, movil = false;
  function coloca() {
    const abre = suave(pos), hoja = lim(pos - 1, 0, 1);
    tapa.rotation.z = (Math.PI + CAE) * abre; curva(hoja); sIzq.material.opacity = .8 * suave(abre * 1.6 - .6);
    libro.position.x = -W / 2 * (1 - abre); libro.rotation.y = .1 * (1 - abre); lector.visible = sL.visible = !movil;
    const c = movil ? { x: .06 * abre, z: -.16, d: 5.7 + .95 * abre } : { x: .34, z: -.3, d: 6.75 + .3 * abre };
    cam.position.set(c.x, c.d * .86, c.z + c.d * .53); cam.lookAt(c.x, 0, c.z);
    pinta(Math.round(meta));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    const ang = 2 * Math.atan((movil ? 1.62 / 6.45 : 2.75 / 6.5) / cam.aspect) * 180 / Math.PI; cam.fov = movil ? lim(ang, 24, 40) : Math.max(29, Math.min(38, ang));
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .125, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(); antes = ms; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 3.8))); if (Math.abs(meta - pos) < .0006) pos = meta;
    if (tinta < 1) { tinta = q ? 1 : Math.min(1, tinta + dt / .9); dedica(tinta); }
    coloca(); if (pos !== posS) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || tinta < 1 || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, nunca de 1,5; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, 2); pinta(meta); despierta(); };
  escribe = () => { const t = nombre(); tinta = t === escribe.t ? tinta : Math.max(0, tinta >= 1 ? .45 : tinta * .8); escribe.t = t; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .5, 230, 520), 0, 2); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      if (lector.visible && rayo.intersectObject(lector, true).length) { location.href = 'producto/libro-electronico-epub.html'; return; }
      const t = rayo.intersectObject(libro, true)[0]; if (t) irA(meta + (meta === 0 ? 1 : t.point.x > 0 ? 1 : -1));
    } else { let f = Math.round(meta); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); irA(f); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!sinVida()) pos = 0; // al llegar, el libro se abre por la dedicatoria
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .25 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
