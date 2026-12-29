// Invernadero: una planta de pimiento que crece al arrastrar, con el producto de cada momento al lado.
// Los productos son las fotos reales de la tienda; solo el invernadero, la maceta de barro y la planta están modelados.
const FASES = /*FASES*/[{"f": "clonex", "s": "clonex", "n": "Clonex Growth Technology", "p": "13 €", "d": "Para que el esqueje eche raíces.", "h": 0.6}, {"f": "kit", "s": "terra-starter-kit", "n": "Canna Terra Starter Kit", "p": "18,99 €", "d": "Abonos básicos para empezar: nutrientes, enraizante y engorde.", "h": 0.86}, {"f": "bloom", "s": "dry-bloom-b-can-farm", "n": "Dry Bloom B Can Farm", "p": "22,50 €", "d": "Alimento para cuando toca florecer.", "h": 0.8}, {"f": "medidor", "s": "medidor-bluelab-combo-meter-plus-3-en-1", "n": "Medidor Bluelab Combo Meter Plus (3 en 1)", "p": "372 €", "d": "Mide el pH, los nutrientes y la temperatura del agua de riego.", "h": 0.92}, {"f": "tijeras", "s": "tijeras-green-finger", "n": "Tijeras Green Finger", "p": "8,70 €", "d": "Mango amplio y cómodo para las sesiones largas de poda.", "h": 0.62}]/*FIN*/;
const N = FASES.length;
const raiz = document.querySelector('[data-iv]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve solo, pero al tocar va suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
// se monta a trozos cortos para que la página no se pare; la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = -1, irA = i => pinta(i);
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const f = FASES[i];
  q$('[data-iv-para]').textContent = f.d; q$('[data-iv-nombre]').textContent = f.n; q$('[data-iv-precio]').textContent = f.p;
  q$('[data-iv-ver]').href = 'producto/' + f.s + '.html';
  if (!q$('[data-iv-foto]').hidden) { const im = q$('[data-iv-img]'); im.src = 'assets/pieza3d/i-' + f.f + '.webp'; im.alt = f.n; }
  raiz.querySelectorAll('[data-iv-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-iv-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.ivIr)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); irA(lim(actual + d, 0, N - 1)); }
});
pinta(0);
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-iv-foto]').hidden = false; irA = pinta;
  const i = Math.max(0, actual); actual = -1; pinta(i);
  q$('.iv-txt p').textContent = 'Elige el momento de la planta y mira lo que necesita.';
}
if (!window.WebGL2RenderingContext || !document.createElement('canvas').getContext('webgl2')) sinWebgl();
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

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60), C = h => new T.Color(h);
  const tex = (c, color = true, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o);

  await respira();
  // reflejos: un cielo claro con los cristales del techo, solo para los brillos
  {
    const E = new T.Scene(); E.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, map: tex(lienzo(64, 128, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); [[0, '#cfe3ee'], [.45, '#a9c49a'], [.55, '#5c7345'], [1, '#33251a']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h); })) })));
    for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.PlaneGeometry(3, 5), new T.MeshBasicMaterial({ color: C('#fff6e2').multiplyScalar(5), side: T.DoubleSide })); p.position.set(-6 + i * 5, 7, 4); p.lookAt(0, 0, 0); E.add(p); }
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose();
  }

  await respira();
  // el huerto detrás de los cristales, desenfocado
  const fondo = new T.Mesh(new T.PlaneGeometry(26, 13), new T.MeshBasicMaterial({ toneMapped: false, map: tex(lienzo(1024, 512, (g, w, h) => {
    const c2 = lienzo(w, h, q => {
      const d = q.createLinearGradient(0, 0, 0, h); [[0, '#e4f0ea'], [.34, '#f1f4d6'], [.52, '#c3d596'], [.74, '#7fa056'], [1, '#48682f']].forEach(([p, c]) => d.addColorStop(p, c)); q.fillStyle = d; q.fillRect(0, 0, w, h);
      for (let i = 0; i < 1100; i++) { const y = h * (.4 + Math.pow(azar(), .8) * .6), s = 4 + azar() * 17; q.fillStyle = `hsla(${entre(72, 122)},${entre(28, 52)}%,${entre(30, 70) - (y / h) * 14}%,.42)`; q.beginPath(); q.ellipse(azar() * w, y, s, s * entre(.5, 1), azar() * 3, 0, 7); q.fill(); }
      for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(255,252,214,${entre(.12, .4)})`; const s = 5 + azar() * 15; q.beginPath(); q.arc(azar() * w, h * entre(.12, .62), s, 0, 7); q.fill(); }
    });
    g.filter = 'blur(6px)'; g.drawImage(c2, -14, -14, w + 28, h + 28); g.filter = 'none';
  })) }));
  fondo.position.set(0, 2.1, -7.5); S.add(fondo);

  const hemi = new T.HemisphereLight('#eaf5ff', '#6b5a3a', .95); S.add(hemi);
  const sol = new T.DirectionalLight('#fff0cf', 3.4); sol.castShadow = true; sol.target.position.set(0, .5, 0);
  Object.assign(sol.shadow.camera, { left: -4.6, right: 4.6, top: 3.6, bottom: -3, near: 1, far: 20 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .018; sol.shadow.radius = 5; S.add(sol, sol.target);

  await respira();
  // banco de madera
  const veta = lienzo(2048, 1024, (g, w, h) => {
    const n = 7, a = h / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${entre(26, 32)},${entre(28, 38)}%,${entre(44, 54)}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 90; k++) { const y = i * a + azar() * a, o = azar() > .5; g.strokeStyle = o ? `rgba(66,36,14,${entre(.05, .2)})` : `rgba(255,226,180,${entre(.04, .13)})`; g.lineWidth = entre(.7, 2.8); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 128) g.lineTo(x, y + Math.sin(x * .0031 + k) * 5); g.stroke(); }
      for (let k = 0; k < 2; k++) { const x = azar() * w, y = (i + entre(.3, .7)) * a; for (let s = 9; s > 0; s--) { g.strokeStyle = `rgba(58,28,10,${.1 + (9 - s) * .035})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, s * 4.6, s * 2.1, 0, 0, 7); g.stroke(); } }
      g.fillStyle = 'rgba(20,9,2,.85)'; g.fillRect(0, i * a, w, 5); g.fillStyle = 'rgba(255,232,196,.28)'; g.fillRect(0, i * a + 5, w, 3);
    }
  });
  await respira();
  const mMadera = std({ map: tex(veta, true, 2, 1), bumpMap: tex(veta, false, 2, 1), bumpScale: 1.2, roughness: .74 });
  const canto = std({ map: tex(veta, true, 2, .12), color: '#b99b7d', roughness: .8 });
  const banco = new T.Mesh(new T.BoxGeometry(13, .13, 2.9), [canto, canto, mMadera, canto, canto, canto]); banco.position.set(0, -.065, -.15); banco.receiveShadow = true; S.add(banco);
  const falda = new T.Mesh(new T.BoxGeometry(13, .55, .08), std({ map: tex(veta, true, 2, .5), color: '#7d624a', roughness: .85 })); falda.position.set(0, -.42, 1.18); falda.receiveShadow = true; S.add(falda);
  const bajo = new T.Mesh(new T.PlaneGeometry(26, 4), new T.MeshBasicMaterial({ color: '#1a120b' })); bajo.position.set(0, -2.6, 1.1); S.add(bajo);

  await respira();
  // estructura del invernadero: perfiles verde botella, y los del techo, que solo se ven por la sombra que echan
  const hierro = std({ color: '#0f4a2c', roughness: .42, metalness: .3 });
  const barra = (w, h, d, x, y, z, m = hierro) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); S.add(b); return b; };
  for (let x = -7.8; x <= 7.81; x += 1.56) barra(.075, 5.2, .09, x, 2.3, -3.1);
  barra(17, .1, .11, 0, .62, -3.1); barra(17, .075, .1, 0, 2.62, -3.1); barra(17, .1, .1, 0, 4.6, -3.1);
  const zocalo = barra(17, 1.5, .2, 0, -.2, -3.1, std({ color: '#d8d2c4', roughness: .95 })); zocalo.receiveShadow = true;
  const techo = [-3.9, -2.3, -.75, .95, 2.6, 4.2].map(x => { const b = barra(.1, .1, 7, x, 5.2, 1.5); b.castShadow = true; return b; }); { const b = barra(12, .1, .1, 0, 5.2, 2.2); b.castShadow = true; }

  await respira();
  // barro
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,255,255,${azar() * .4})` : `rgba(80,50,30,${azar() * .26})`; const s = .6 + azar() * 2.4; g.fillRect(azar() * w, azar() * h, s, s); } for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(255,250,240,${entre(.03, .1)})`; g.beginPath(); g.ellipse(azar() * w, azar() * h, entre(20, 80), entre(10, 34), 0, 0, 7); g.fill(); } });
  const mBarro = std({ color: '#c8704a', map: tex(grano, true, 3, 1), bumpMap: tex(grano, false, 3, 1), bumpScale: .8, roughness: .92 }); mBarro.envMapIntensity = .5;
  const perfil = [[0, .02], [.262, .02], [.272, .035], [.36, .5], [.362, .505], [.41, .508], [.418, .52], [.424, .655], [.416, .67], [.392, .672], [.384, .655], [.372, .56], [0, .56]].map(p => new T.Vector2(...p));
  const gMaceta = new T.LatheGeometry(perfil, 72);
  const maceta = new T.Mesh(gMaceta, mBarro); maceta.castShadow = maceta.receiveShadow = true; S.add(maceta);
  const plato = new T.Mesh(new T.LatheGeometry([[0, 0], [.36, 0], [.4, .055], [.412, .058], [.415, .045], [.375, -.002]].map(p => new T.Vector2(...p)), 72), mBarro); plato.position.y = .003; plato.castShadow = plato.receiveShadow = true; S.add(plato);
  const tTierra = tex(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#2e1f14'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = ['#46301f', '#1c120b', '#5b4029', '#0f0905'][azar() * 4 | 0]; const s = 1 + azar() * 5; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * .6, azar() * 3, 0, 7); g.fill(); } }));
  const gT = new T.CircleGeometry(.382, 48, 0, Math.PI * 2); const tierra = new T.Mesh(new T.LatheGeometry(Array.from({ length: 12 }, (_, i) => new T.Vector2(i / 11 * .382, .635 - (i / 11) ** 2 * .03)), 48), std({ map: tTierra, bumpMap: tTierra, bumpScale: 4, roughness: 1, side: T.DoubleSide })); gT.dispose(); tierra.receiveShadow = true; S.add(tierra);
  const O = new T.Object3D();
  { const g = new T.IcosahedronGeometry(.011, 0), m = new T.InstancedMesh(g, std({ color: '#efeadf', roughness: .9 }), 60), m2 = new T.InstancedMesh(new T.IcosahedronGeometry(.02, 0), std({ color: '#3a281a', roughness: 1 }), 90);
    for (const [im, n] of [[m, 60], [m2, 90]]) { for (let i = 0; i < n; i++) { const a = azar() * 7, d = Math.sqrt(azar()) * .365; O.position.set(Math.cos(a) * d, .636 - (d / .382) ** 2 * .03, Math.sin(a) * d); O.rotation.set(azar() * 6, azar() * 6, 0); O.scale.setScalar(entre(.5, 1.2)); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.castShadow = im.receiveShadow = true; S.add(im); } }

  await respira();
  // hoja de pimiento: lámina con nervios y un poco de caída
  const tHoja = lienzo(256, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0); d.addColorStop(0, '#6f9a35'); d.addColorStop(.5, '#4f8a2c'); d.addColorStop(1, '#44802a'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = azar() > .5 ? 'rgba(170,205,90,.09)' : 'rgba(18,60,14,.1)'; const s = 2 + azar() * 9; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s, 0, 0, 7); g.fill(); }
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const y = h * (.95 - k * .1); g.strokeStyle = 'rgba(186,214,120,.62)'; g.lineWidth = 3.4 - k * .22; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * w * .24, y - 26, w / 2 + s * w * .5, y - 82); g.stroke(); g.strokeStyle = 'rgba(16,52,12,.2)'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, y + 7); g.quadraticCurveTo(w / 2 + s * w * .24, y - 18, w / 2 + s * w * .5, y - 74); g.stroke(); }
    g.strokeStyle = 'rgba(204,226,146,.95)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();
  });
  const gHoja = (() => { // sale hacia +z desde el origen; largo 1 con el rabito
    const nu = 16, nv = 8, P = [], U = [], I = [], pec = .2;
    for (let i = 0; i <= nu; i++) { const u = i / nu, w = .255 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .86) * (1 - u * .12) + .002;
      for (let j = 0; j <= nv; j++) { const v = j / nv * 2 - 1, z = pec + u * (1 - pec); P.push(v * w, .16 * z - .52 * z * z * z + Math.abs(v) * w * .32 + Math.sin(u * 15 + (v > 0 ? 1.1 : 0)) * Math.abs(v) * .016, z); U.push(.5 + v * .5, u); if (i < nu && j < nv) { const p = i * (nv + 1) + j; I.push(p, p + nv + 1, p + 1, p + 1, p + nv + 1, p + nv + 2); } } }
    const b = P.length / 3, m = 6, k = 5; for (let i = 0; i <= k; i++) { const z = i / k * (pec + .05); for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2; P.push(Math.cos(a) * .011, .16 * z - .52 * z * z * z + Math.sin(a) * .011 - .004, z); U.push(.5, .4); if (i < k && j < m) { const p = b + i * (m + 1) + j; I.push(p, p + m + 1, p + 1, p + 1, p + m + 1, p + m + 2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  })();
  const mapaHoja = tex(tHoja), mHoja = std({ map: mapaHoja, bumpMap: tex(tHoja, false), bumpScale: 1.4, roughness: .5, side: T.DoubleSide, emissive: '#9fbf4a', emissiveMap: mapaHoja, emissiveIntensity: .2 });

  // esqueleto: tallo principal, horquillas y cuándo nace cada tramo (en fases, de 0 a 4)
  const tramos = [], hojas = [], frutos = [], q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
  const Y = new T.Vector3(0, 1, 0); let giro = .6;
  const hoja = (t, u, az, l, b, cae = 0) => hojas.push({ t, u, az, l, b, cae, c: entre(.82, 1.12), f: azar() * 6, inc: entre(-.12, .2) });
  let padre = -1;
  for (let k = 0; k < 5; k++) { tramos.push({ p: padre, l: k ? .13 : .15, q: q(entre(-.07, .07), entre(0, 6), entre(-.07, .07)), b: -.9 + k * .34, r: .026 - k * .0018 }); padre = k; giro += 2.4; if (k) hoja(k, .96, giro, .56 - k * .012, -.9 + k * .34, .12); if (k > 1) { hoja(k, .55, giro + 2.7, .5, -.5 + k * .34); hoja(k, .3, giro + 4.4, .42, .2 + k * .3); } }
  hoja(0, .95, .2, .15, -1.3, -.1); hoja(0, .95, 3.34, .15, -1.3, -.1); // cotiledones
  const horq = (p, n, az, b, niv) => { for (let i = 0; i < n; i++) {
    const a = az + i * Math.PI * 2 / n + entre(-.25, .25), inc = niv ? entre(.4, .66) : entre(.62, .82); const quat = new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.cos(a), 0, -Math.sin(a)), inc);
    const id = tramos.push({ p, l: [.34, .27, .21][niv] * entre(.9, 1.1), q: quat, b: b + entre(0, .16), r: [.015, .011, .008][niv] }) - 1;
    hoja(id, .5, azar() * 6, [.52, .46, .38][niv], b + .15); hoja(id, 1, azar() * 6, [.5, .44, .36][niv], b + .28); if (niv) hoja(id, .8, azar() * 6, .4, b + .5);
    if (niv < 2) horq(id, 2, a + 1.57, b + .55, niv + 1); else hoja(id, 1, azar() * 6, .33, b + .6);
    if (niv === 1 || i || azar() > .55) frutos.push({ t: id, u: niv === 1 ? .95 : niv ? entre(.5, .98) : entre(.6, .85), az: a + entre(-.5, .5), b: 1.3 + entre(0, .32), m: entre(2.8, 3.7), e: entre(.6, .86), f: azar() * 6, giro: azar() * 6 });
  } };
  horq(4, 3, .5, .75, 0);

  await respira();
  const im = (g, m, n) => { const x = new T.InstancedMesh(g, m, n); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; S.add(x); return x; };
  const gTallo = new T.CylinderGeometry(.82, 1, 1, 10, 1); gTallo.translate(0, .5, 0);
  const iTallo = im(gTallo, std({ color: '#6d9140', roughness: .62 }), tramos.length), iNudo = im(new T.SphereGeometry(1, 10, 8), std({ color: '#64873a', roughness: .65 }), tramos.length), iHoja = im(gHoja, mHoja, hojas.length);
  hojas.forEach((h, i) => iHoja.setColorAt(i, new T.Color().setHSL(0, 0, 1).multiplyScalar(h.c)));
  // pimiento de cuerno: cuelga desde el origen hacia abajo
  const gFruto = (() => { const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push(new T.Vector2(Math.max(.0004, .062 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + u * .84)), .62) * (1 - u * .55)) * (i === 0 ? .3 : 1), -u * .4)); } const g = new T.LatheGeometry(pts, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = -p.getY(i) / .4, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 3) * .07 * (1 - u); p.setX(i, p.getX(i) * k + u * u * .085); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
  const mFruto = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .32, clearcoat: .9, clearcoatRoughness: .14 }); mFruto.envMapIntensity = 1.5;
  const iFruto = im(gFruto, mFruto, frutos.length); frutos.forEach((_, i) => iFruto.setColorAt(i, C('#3f7a22')));
  const gCaliz = (() => { const g = new T.LatheGeometry([[.006, .1], [.0065, .02], [.02, .006], [.05, -.006], [.056, -.022], [.045, -.012], [.004, 0]].map(p => new T.Vector2(...p)), 14); return g; })(), iCaliz = im(gCaliz, std({ color: '#5d8a34', roughness: .6, side: T.DoubleSide }), frutos.length);
  const gFlor = (() => { const P = [], I = [], K = []; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, b = P.length / 3; const pon = (d, s, y, c) => { P.push(Math.cos(a + s) * d, y, Math.sin(a + s) * d); K.push(...c); }; pon(.006, 0, 0, [.75, .85, .5]); pon(.045, -.42, .012, [1, 1, .97]); pon(.045, .42, .012, [1, 1, .97]); pon(.088, -.17, .002, [1, 1, 1]); pon(.088, .17, .002, [1, 1, 1]); pon(.1, 0, -.008, [1, 1, 1]); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4); }
    const c = new T.ConeGeometry(.018, .045, 8).toNonIndexed(), p = c.attributes.position, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i) + .02, p.getZ(i)); K.push(.9, .72, .12); I.push(b + i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const iFlor = im(gFlor, std({ vertexColors: true, side: T.DoubleSide, roughness: .7, emissive: '#fff', emissiveIntensity: .16 }), frutos.length);

  // plantel al fondo, en macetitas de barro
  { const n = 11, mm = im(gMaceta, mBarro, n), hh = im(gHoja, mHoja, n * 6); let k = 0;
    for (let i = 0; i < n; i++) { const x = -5 + i * 1.0 + entre(-.08, .08), s = entre(.36, .44), z = -1.28 + entre(-.05, .05); O.position.set(x, 0, z); O.rotation.set(0, azar() * 6, 0); O.scale.setScalar(s); O.updateMatrix(); mm.setMatrixAt(i, O.matrix); for (let j = 0; j < 6; j++) { O.position.set(x, .64 * s + .02 + j * .022, z); O.rotation.set(-.75 + j * .02, j * 2.4 + i, 0, 'YXZ'); O.scale.setScalar(entre(.2, .32)); O.updateMatrix(); hh.setMatrixAt(k, O.matrix); hh.setColorAt(k++, C('#fff').multiplyScalar(entre(.7, .95))); } } O.rotation.order = 'XYZ'; }

  await respira();
  // la planta entera en el momento t
  const fin = tramos.map(() => new T.Vector3()), ini = tramos.map(() => new T.Vector3()), gq = tramos.map(() => new T.Quaternion()), v = new T.Vector3(), v2 = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), M = new T.Matrix4(), es = new T.Vector3(), base = new T.Vector3(0, .625, 0), col = new T.Color();
  const VERDE = C('#4c8a26'), AMBAR = C('#f08a10'), ROJO = C('#d3120f'), cero = new T.Matrix4().makeScale(0, 0, 0);
  function planta(t, br, reloj) {
    tramos.forEach((s, i) => {
      const g = suave(0, 1.25, t - s.b), gr = lim((t - s.b) / 3.6, 0, 1), pa = s.p; ini[i].copy(pa < 0 ? base : fin[pa]); qa.copy(s.q);
      if (br) { qb.setFromEuler(eu.set(Math.sin(reloj * .9 + i) * .012 * br, 0, Math.sin(reloj * 1.15 + i * .7) * .014 * br)); qa.multiply(qb); }
      gq[i].copy(pa < 0 ? qa : gq[pa]); if (pa >= 0) gq[i].multiply(qa); if (i > 4) gq[i].slerp(qb.identity(), .06); // busca la luz
      const l = Math.max(.0001, s.l * (g * .82 + gr * .18)); fin[i].copy(v.set(0, l, 0).applyQuaternion(gq[i])).add(ini[i]);
      const rr = g < .01 ? 0 : s.r * (.24 + .76 * gr) * Math.min(1, g * 4); M.compose(ini[i], gq[i], es.set(rr, l, rr)); iTallo.setMatrixAt(i, M); M.compose(fin[i], gq[i], es.setScalar(rr * .88)); iNudo.setMatrixAt(i, M);
    });
    hojas.forEach((h, i) => {
      const g = suave(0, 1.15, t - h.b); if (g < .015) { iHoja.setMatrixAt(i, cero); return; }
      const viejo = h.l < .16 ? 1 - suave(1.6, 2.4, t) : 1; v.lerpVectors(ini[h.t], fin[h.t], h.u); const a = br ? Math.sin(reloj * 1.5 + h.f) * .05 * br : 0;
      qa.setFromEuler(eu.set(-.95 + g * (.8 + h.cae + h.inc) + a, h.az, a * .8)); M.compose(v, qa, es.setScalar(h.l * g * viejo)); iHoja.setMatrixAt(i, M);
    });
    frutos.forEach((f, i) => {
      const fl = suave(0, .4, t - f.b) * (1 - suave(f.b + .75, f.b + 1.05, t)), fr = suave(f.b + .7, f.b + 1.75, t); v.lerpVectors(ini[f.t], fin[f.t], f.u); v.x += Math.sin(f.az) * .05; v.z += Math.cos(f.az) * .05;
      const a = br ? Math.sin(reloj * 1.3 + f.f) * .06 * br : 0; qa.setFromEuler(eu.set(1.0, f.az, 0)); v2.copy(v); v2.y += .012; if (fl > .01) { M.compose(v2, qa, es.setScalar(fl * 1.05)); iFlor.setMatrixAt(i, M); } else iFlor.setMatrixAt(i, cero);
      if (fr > .01) { qa.setFromEuler(eu.set(a, f.giro, a * .7 + Math.sin(f.f) * .14)); const s = fr * f.e; v.y -= .07 * s; M.compose(v, qa, es.setScalar(s)); iFruto.setMatrixAt(i, M); iCaliz.setMatrixAt(i, M); } else { iFruto.setMatrixAt(i, cero); iCaliz.setMatrixAt(i, cero); }
      const m = suave(f.m - .12, f.m + .24, t); col.copy(VERDE); if (m < .5) col.lerp(AMBAR, m * 2); else col.copy(AMBAR).lerp(ROJO, m * 2 - 1); iFruto.setColorAt(i, col);
    });
    for (const x of [iTallo, iNudo, iHoja, iFlor, iFruto, iCaliz]) x.instanceMatrix.needsUpdate = true; iFruto.instanceColor.needsUpdate = true;
  }

  // productos: su foto recortada, de pie en el banco
  const carga = new T.TextureLoader(), fotos = await Promise.all(FASES.map(f => carga.loadAsync(new URL('./i-' + f.f + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(18,8,0,.8)'); d.addColorStop(.5, 'rgba(18,8,0,.36)'); d.addColorStop(1, 'rgba(18,8,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const prods = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const h = FASES[i].h, l = h * t.image.width / t.image.height, g = new T.PlaneGeometry(l, h); g.translate(0, h / 2, 0);
    const G = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide })); m.castShadow = true; m.renderOrder = 5; m.userData.i = i;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4, side: T.DoubleSide });
    const o = new T.Mesh(new T.PlaneGeometry(l * 1.12, Math.min(.42, l * .5)), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(0, .004, .01); o.renderOrder = 2; G.add(m, o); S.add(G); return { G, m, o };
  });
  // sitio de cada producto según lo que le falta para tocarle: espera a la izquierda, se pone delante y se retira a la derecha
  const via = new T.CatmullRomCurve3([[2.55, 0, -.72], [2.05, 0, -.42], [1.42, 0, -.02], [.98, 0, .3], [-.86, 0, .62], [-2.25, 0, .25], [-3.3, 0, -.2], [-4.2, 0, -.5], [-5, 0, -.7]].map(p => new T.Vector3(...p)));

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, movil = false;
  const c1 = C('#fff2d6'), c2 = C('#ffcf93'), f1 = C('#ffffff'), f2 = C('#ffdcae');
  function coloca(br) {
    planta(pos, br, reloj); const p = pos / (N - 1);
    sol.position.set(-4.6 + p * 8.4, 6.4 - Math.abs(p - .42) * 1.6, 4.4); sol.color.copy(c1).lerp(c2, suave(.55, 1, p)); fondo.material.color.copy(f1).lerp(f2, suave(.5, 1, p));
    prods.forEach(({ G, m, o }, i) => { const d = i - pos, e = Math.sign(d) * Math.floor(Math.abs(d)) + Math.sign(d) * suave(.12, .88, Math.abs(d) % 1); via.getPoint(lim((e + 4) / 8, 0, 1), v); if (movil && Math.abs(e) < 1) v.x += .1 * (1 - Math.abs(e)); G.position.copy(v); const s = 1 - .2 * lim(Math.abs(e), 0, 1); G.scale.setScalar(s); G.rotation.y = Math.atan2(cam.position.x - v.x, cam.position.z - v.z) * .6; m.renderOrder = 5 + v.z; const op = 1 - suave(.4, .95, d); G.visible = op > .02; m.material.opacity = o.material.opacity = op; m.castShadow = op > .5; }); // el que aún no toca no se ve debajo del texto
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = 28; cam.position.set(0, 1.62, movil ? 6.9 : 7.1); cam.lookAt(0, movil ? 1.0 : 1.02, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(0); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, par = 0;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), vivo = !sinVida() && !lento, reposo = !arrastra && pos === meta;
    if (antes && reposo && real < .03 && vivo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real);
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - pos) < .0006) pos = meta;
    coloca(vivo ? 1 : 0); par++; if (pos !== posS ? !lento || par % 2 || pos === meta : vivo && par % 2) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || arrastra || vivo) despierta(); else antes = 0;
  }
  // Si el equipo va justo se quita la brisa y parte de las sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = lim(m0 + (e.clientX - x0) / lim(escena.clientWidth * .3, 170, 340), -.12, N - .88); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(prods.filter(k => k.G.visible).map(k => k.m))[0]; if (t) { const i = t.object.userData.i; if (i === actual) { location.href = 'producto/' + FASES[i].s + '.html'; return; } meta = i; }
    } else {
      const imp = performance.now() - ut < 90 ? lim(vx * .3, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f += Math.sign(dx); meta = lim(f, 0, N - 1);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = Math.max(0, actual); medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
