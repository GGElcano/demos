// Pit lane: las llantas son las fotos reales de la tienda; el neumático, el freno y el circuito son el decorado.
const L = [
  ['vr5-satin-bronce', 'r-vr5-bronce', 'VR5 Satin Bronce', 'Medidas de 18 y 19 pulgadas', 'Desde 271,74 €'],
  ['trofeo-hyper-silver', 'r-trofeo-silver', 'TROFEO Hyper Silver', 'En 18 pulgadas, ancho 8,5 o 9', 'Desde 296,74 €'],
  ['nur-satin-gold', 'r-nur', 'NUR Satin Gold', 'Medidas de 17 a 19 pulgadas', 'Desde 281,99 €'],
  ['pista-negra', 'r-pista-negra', 'PISTA en negro', 'Hasta tres concavidades distintas', 'Desde 296,74 €'],
  ['vr5-white', 'r-vr5-white', 'VR5 White', 'En 15x7 y 17x9', 'Desde 180 €'],
  ['trofeo-satin-antracite', 'r-trofeo-ant', 'TROFEO Satin Antracite', 'En 18 pulgadas, ancho 8,5 o 9', 'Desde 296,74 €'],
  ['pista-plata', 'r-pista-plata', 'PISTA en plata', 'Hasta tres concavidades distintas', 'Desde 296,74 €'],
  ['vr5-satin-black', 'r-vr5-black', 'VR5 Satin Black', 'Medidas de 17 a 19 pulgadas', 'Desde 256,99 €'],
  ['vr5-hyper-silver', 'r-vr5-silver', 'VR5 Hyper Silver', 'Medidas de 18 y 19 pulgadas', 'Desde 271,74 €'],
  ['vr5-gunmetal', 'r-vr5-gun', 'VR5 Gunmetal', 'Medidas de 17 y 18 pulgadas', 'Desde 256,99 €']
];
const raiz = document.querySelector('[data-pl]'), escena = raiz.querySelector('[data-escena]'), N = L.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = i => ((i % N) + N) % N;
let actual = 0, irA = () => {};
function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i; const v = L[i], q = s => raiz.querySelector('[data-pl-' + s + ']');
  q('nombre').textContent = v[2]; q('dato').textContent = v[3]; q('precio').textContent = v[4]; q('ver').href = 'producto/' + v[0] + '.html';
}
raiz.querySelectorAll('[data-pl-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.plPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; raiz.querySelector('[data-pl-foto]').hidden = false;
  raiz.querySelector('.pl-txt p').textContent = 'Pasa de una llanta a otra con los botones y mira sus medidas y su precio.';
  irA = d => pintaFicha(actual + d);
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
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const FONDO = '#0c0f0e', S = new T.Scene(); S.background = new T.Color(FONDO); S.fog = new T.Fog(FONDO, 13, 30);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => {
    const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const std = o => new T.MeshStandardMaterial(o);

  // reflejos: un estudio con tres paneles de luz, como los fluorescentes del box
  const est = new T.Scene(); est.background = new T.Color('#0a0c0b');
  for (const [x, y, z, w, h, k] of [[-5, 6, 3, 5, 1.2, 9], [4, 7, 1, 6, 1, 7], [0, 3, 9, 9, .8, 3], [-9, 2, 2, 1, 5, 4]]) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * .97), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); est.add(p);
  }
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(est, .03).texture; S.environmentIntensity = .75; pm.dispose();

  S.add(new T.HemisphereLight('#e8f2ec', '#141816', .5));
  const foco = new T.SpotLight('#fdf8f0', 260, 30, .62, .75, 1.8);
  foco.position.set(-3.6, 8.2, 6.4); foco.target.position.set(.8, 0, -.4); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 4; foco.shadow.camera.far = 18; foco.shadow.bias = -.0007; foco.shadow.radius = 5;
  S.add(foco, foco.target);
  const contra = new T.DirectionalLight('#9fd8b2', .9); contra.position.set(5, 4, -6); S.add(contra);

  // asfalto con grano, juntas y marcas de goma
  const grano = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#4a4d4c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 42000; i++) { const v = azar(); g.fillStyle = v > .5 ? `rgba(200,206,202,${.05 + azar() * .16})` : `rgba(8,10,9,${.08 + azar() * .22})`; const s = .7 + azar() * 2.4; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(60, 26), std({ map: tex(grano, 15, 6.5), bumpMap: tex(grano, 15, 6.5, false), bumpScale: 1.2, roughness: .82 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.z = -2; suelo.receiveShadow = true; S.add(suelo);
  const goma = lienzo(1024, 128, (g, w, h) => {
    for (let k = 0; k < 90; k++) { const y = h * (.18 + azar() * .64); g.strokeStyle = `rgba(5,6,6,${.05 + azar() * .13})`; g.lineWidth = 1 + azar() * 9; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + azar() * 8 - 4, w * .7, y + azar() * 8 - 4, w, y); g.stroke(); }
  });
  const capa = (w, h, m, x, y, z) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; S.add(p); return p; };
  capa(60, 1.5, std({ map: tex(goma, 5, 1), transparent: true, roughness: .6, depthWrite: false }), 0, .006, -.45);
  capa(60, .14, std({ color: '#e9ece9', roughness: .7 }), 0, .007, 1.75);

  // piano verde y blanco
  const pianoT = lienzo(1024, 256, (g, w, h) => {
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#dfe3df' : '#1d4d2d'; g.fillRect(i * w / 4, 0, w / 4, h); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(10,12,11,${azar() * .2})`; g.fillRect(azar() * w, azar() * h, 1 + azar() * 7, 1 + azar() * 2); }
  });
  const piano = new T.Mesh(new T.BoxGeometry(60, .16, 1.15), std({ map: tex(pianoT, 11, 1), roughness: .62 }));
  piano.position.set(0, .02, -2.75); piano.rotation.x = .07; piano.receiveShadow = true; S.add(piano);

  // muro del pit con su logotipo
  const logo = await new Promise(k => { const i = new Image(); i.onload = () => k(i); i.onerror = () => k(null); i.src = new URL('../logo.png', import.meta.url).href; });
  const muroT = lienzo(1120, 220, (g, w, h) => {
    g.fillStyle = '#202624'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f5733'; g.fillRect(0, 0, w, 26); g.fillStyle = '#dfe3df'; g.fillRect(0, 26, w, 7);
    if (logo) { const a = 128, l = a * logo.width / logo.height; g.drawImage(logo, w / 2 - l / 2, 58, l, a); }
  });
  const muro = new T.Mesh(new T.BoxGeometry(56, 1.1, .3), std({ map: tex(muroT, 10, 1), roughness: .55 }));
  muro.position.set(1.9, .55, -5.4); muro.receiveShadow = true; S.add(muro); // un logotipo cada 5,6: cae en los huecos entre ruedas

  // boxes al fondo, desenfocados como en una foto con poca profundidad
  const boxes = lienzo(2048, 1024, (g, w, h) => {
    g.fillStyle = '#121615'; g.fillRect(0, 0, w, h); g.filter = 'blur(7px)';
    for (let i = 0; i < 4; i++) {
      const x = i * w / 4 + 34, a = w / 4 - 68; const d = g.createLinearGradient(0, 330, 0, h);
      d.addColorStop(0, '#56635c'); d.addColorStop(.5, '#29312d'); d.addColorStop(1, '#141816'); g.fillStyle = d; g.fillRect(x, 330, a, h - 330);
      g.fillStyle = '#f4fff8'; for (let k = 0; k < 3; k++) { const y = 372 + k * 44, m = 70 + k * 34; g.fillRect(x + m, y, a - m * 2, 11 - k * 2); }
      g.fillStyle = '#0d100f'; g.fillRect(x + 40 + azar() * 60, 690, 120, 334); g.fillStyle = i % 2 ? '#1c4a2c' : '#5c1b1b'; g.fillRect(x + a - 170, 780, 110, 244);
      g.fillStyle = '#2a312e'; g.fillRect(x - 34, 0, 34, h);
    }
    g.fillStyle = '#232a27'; g.fillRect(0, 210, w, 96); g.fillStyle = '#cfe9d8'; g.fillRect(0, 298, w, 7); g.filter = 'none';
  });
  const fondo = new T.Mesh(new T.PlaneGeometry(56, 7), new T.MeshBasicMaterial({ map: tex(boxes, 4, 1), color: '#b9c2bd', fog: false }));
  fondo.position.set(0, 3.4, -10); S.add(fondo);

  // neumático: perfil de verdad, con hombro, flanco y canales
  const RT = 1.3, AN = .94, perfil = [];
  const pto = (rr, z) => perfil.push(new T.Vector2(rr, z));
  const flanco = [[.95, .0], [.985, .034], [1.015, .062], [1.05, .085], [1.075, .094], [1.08, .101], [1.1, .102], [1.105, .096], [1.15, .098], [1.2, .088], [1.25, .062], [1.29, .024], [1.318, -.022], [1.336, -.075], [1.346, -.13]];
  flanco.forEach(p => { if (p[0] > 1) p[0] = 1 + (p[0] - 1) * .857; p[1] = p[1] > .03 ? .03 + (p[1] - .03) * .62 : p[1]; pto(...p); });
  for (const z of [-.27, -.45, -.63]) { pto(RT, z + .026); pto(RT - .034, z + .02); pto(RT - .034, z - .02); pto(RT, z - .026); }
  flanco.slice().reverse().forEach(([a, z]) => pto(a, -AN - z));
  const gN = new T.LatheGeometry(perfil, 128); gN.rotateX(Math.PI / 2); // el eje pasa de Y a Z
  const nP = perfil.length, v0 = 14 / (nP - 1);
  const taco = lienzo(2048, 512, (g, w, h) => {
    g.fillStyle = '#909090'; g.fillRect(0, 0, w, h); g.strokeStyle = '#000'; g.lineWidth = 5;
    for (let i = 0; i < 52; i++) { const x = i * w / 52; g.beginPath(); g.moveTo(x, h * v0); g.quadraticCurveTo(x + 40, h * .42, x + 14, h * .5); g.quadraticCurveTo(x - 12, h * .58, x + 28, h * (1 - v0)); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = '#6a6a6a'; for (let i = 0; i < 180; i++) { const x = i * w / 180; g.beginPath(); g.moveTo(x, h * .3 * v0 * 3.1); g.lineTo(x, h * v0 * .82); g.stroke(); }
  });
  const mN = std({ color: '#1b1c1c', roughness: .68, bumpMap: tex(taco, 2, 1, false), bumpScale: 2.2, envMapIntensity: .8, side: T.DoubleSide });

  // cara de la llanta: la foto, con la concavidad y el grueso de los radios
  const cara = (() => {
    const na = 96, nr = 26, pos = [], uv = [], ix = [];
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
      const q = j / nr, a = i / na * Math.PI * 2, x = Math.cos(a) * q, y = Math.sin(a) * q; let k = Math.max(0, Math.min(1, (q - .24) / .7)); k = k * k * (3 - 2 * k);
      pos.push(x, y, -.24 * (1 - k)); uv.push(x / 2 + .5, y / 2 + .5);
      if (j < nr && i < na) { const a0 = j * (na + 1) + i, b0 = a0 + na + 1; ix.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  })();
  const gBarril = new T.CylinderGeometry(.95, .9, .86, 96, 1, true); gBarril.rotateX(Math.PI / 2); gBarril.translate(0, 0, -.5);
  const mBarril = std({ color: '#4b4f4e', roughness: .42, metalness: .8, side: T.BackSide });
  const gTapa = new T.CircleGeometry(.96, 64), mTapa = std({ color: '#070808', roughness: 1 });
  const discoT = lienzo(1024, 1024, (g, w) => {
    g.translate(512, 512); g.fillStyle = '#a9adac'; g.beginPath(); g.arc(0, 0, 512, 0, 7); g.fill();
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${azar() > .5 ? '255,255,255' : '40,44,42'},${azar() * .16})`; g.lineWidth = .6 + azar() * 1.6; g.beginPath(); g.arc(0, 0, 230 + azar() * 280, 0, 7); g.stroke(); }
    g.fillStyle = '#1a1c1b'; for (let i = 0; i < 30; i++) for (let k = 0; k < 4; k++) { const a = i / 30 * 6.2832 + k * .07, q = 300 + k * 56; g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q, 9, 0, 7); g.fill(); }
    g.fillStyle = '#2a2d2c'; g.beginPath(); g.arc(0, 0, 226, 0, 7); g.fill();
  });
  const gDisco = new T.CylinderGeometry(.74, .74, .06, 80); gDisco.rotateX(Math.PI / 2); gDisco.translate(0, 0, -.52);
  const mDisco = [std({ color: '#777b79', roughness: .5, metalness: .7 }), std({ map: tex(discoT), roughness: .36, metalness: .65 }), std({ color: '#333' })];
  const fP = new T.Shape(); fP.absarc(0, 0, .83, -.5, .5, false); fP.absarc(0, 0, .47, .44, -.44, true); fP.closePath();
  const gPinza = new T.ExtrudeGeometry(fP, { depth: .17, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 4, curveSegments: 24 }); gPinza.translate(0, 0, -.51);
  const gBulon = new T.CylinderGeometry(.075, .085, .05, 28); gBulon.rotateX(Math.PI / 2);
  const mPinza = std({ color: '#1d5c33', roughness: .34, metalness: .35 });
  const mancha = tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 8, 128, 128, 128); d.addColorStop(0, 'rgba(0,0,0,.92)'); d.addColorStop(.45, 'rgba(0,0,0,.55)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const gMancha = new T.PlaneGeometry(2.3, 1.9), mMancha = new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false });

  const carga = new T.TextureLoader();
  const fotos = await Promise.all(L.map(v => carga.loadAsync(new URL('./' + v[1] + '.webp', import.meta.url).href)));
  const apagado = new T.Color('#6e7471'), claro = new T.Color('#ffffff');
  const ruedas = fotos.map(t => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const g = new T.Group(), giro = new T.Group(), uG = { value: 0 };
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .35, toneMapped: false, fog: false });
    // el brillo se queda quieto arriba aunque la llanta gire, como con una luz de verdad
    m.onBeforeCompile = sh => {
      sh.uniforms.uG = uG;
      sh.fragmentShader = 'uniform float uG;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q = vMapUv - .5; float ang = atan(q.y, q.x) + uG, rq = length(q) * 2.;
        float luz = pow(max(0., cos(ang - 2.15)), 3.) + .55 * pow(max(0., cos(ang + .75)), 5.);
        diffuseColor.rgb *= mix(1., .8 + .5 * luz, smoothstep(.12, .55, rq));`);
    };
    const atras = new T.MeshBasicMaterial({ map: t, alphaTest: .5, color: '#3c3f3e', toneMapped: false, fog: false });
    for (let k = 3; k >= 1; k--) { const c = new T.Mesh(cara, atras); c.position.z = -.03 * k; c.scale.setScalar(.985); giro.add(c); }
    const f = new T.Mesh(cara, m); f.renderOrder = 2; giro.add(f);
    const n = new T.Mesh(gN, mN); n.castShadow = true; n.receiveShadow = true; giro.add(n, new T.Mesh(gBarril, mBarril), new T.Mesh(gDisco, mDisco));
    const tapa = new T.Mesh(gTapa, mTapa); tapa.position.z = -.9; giro.add(tapa);
    const pinza = new T.Mesh(gPinza, mPinza); pinza.rotation.z = .62; g.add(giro, pinza);
    for (const a of [-.3, 0, .3]) { const b = new T.Mesh(gBulon, mPinza); b.position.set(Math.cos(a) * .65, Math.sin(a) * .65, -.3); pinza.add(b); }
    const s = new T.Mesh(gMancha, mMancha); s.rotation.x = -Math.PI / 2; s.position.set(0, -RT + .012, -.45); g.add(s);
    f.userData.toca = n.userData.toca = true; g.position.y = RT; S.add(g);
    return { g, giro, m, uG, atras };
  });

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, posSombra = 9, px = 0, py = 0, cx = 0, cy = 0, movil = false;
  const D = 3.6, base = new T.Vector3(), mira = new T.Vector3();
  function coloca() {
    ruedas.forEach((o, i) => {
      let d = i - pos; d -= Math.round(d / N) * N;
      const x = d * D * (d < 0 ? 1.12 : 1); o.g.visible = Math.abs(d) < 3.6; if (!o.g.visible) return;
      o.g.position.x = x; o.g.position.z = -.04 * x * x; o.g.rotation.y = Math.atan(.08 * x);
      const a = -x / RT; o.giro.rotation.z = a; o.uG.value = a;
      const f = Math.max(0, 1 - Math.abs(d)); o.m.color.copy(apagado).lerp(claro, Math.min(1, .25 + f * 1.1)); o.atras.color.set('#3c3f3e').multiplyScalar(.5 + f * .5);
    });
    cam.position.set(base.x + cx * .7, base.y - cy * .35, base.z); cam.lookAt(mira);
    pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    if (movil) { base.set(-2.2, 1.9, 8.9); mira.set(.02, 1.28, 0); cam.fov = 28; cam.clearViewOffset(); }
    else { base.set(-2.7, 2.05, 8); mira.set(.05, 1.36, 0); cam.fov = 28; cam.setViewOffset(w, h, -w * .145, 0, w, h); }
    cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(); antes = ms; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - pos) < .0006) pos = meta;
    if (q) cx = cy = 0; else { const k = 1 - Math.exp(-dt * 4); cx += (px - cx) * k; cy += (py - cy) * k; if (Math.abs(px - cx) + Math.abs(py - cy) < .002) { cx = px; cy = py; } }
    coloca(); if (pos !== posSombra) { r.shadowMap.needsUpdate = true; posSombra = pos; }
    r.render(S, cam);
    if (pos !== meta || (!q && (cx !== px || cy !== py))) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, nunca hasta verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > 1) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocada = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
    const t = lanza.intersectObjects(ruedas.filter(o => o.g.visible).map(o => o.giro), true)[0]; return t ? ruedas.findIndex(o => o.giro === t.object.parent) : -1;
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !arrastra) { const b = escena.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * 2 - 1; py = (e.clientY - b.top) / b.height * 2 - 1; despierta(); }
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) * (movil ? 1.5 : 2.1) / Math.min(1000, Math.max(330, escena.clientWidth)); despierta();
  });
  escena.addEventListener('pointerleave', () => { px = py = 0; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocada(e); meta = Math.round(m0);
      if (i >= 0) { let d = i - mod(meta); d -= Math.round(d / N) * N; if (!d) { location.href = 'producto/' + L[i][0] + '.html'; return; } irA(d); }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.6, Math.min(1.6, vx * .7)) : 0;
      let fin = Math.round(meta - imp); const recorrido = meta - m0; if (fin === Math.round(m0) && Math.abs(recorrido) > .16) fin += Math.sign(recorrido); meta = fin;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) pos = -2.4; // al llegar, entran rodando
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
