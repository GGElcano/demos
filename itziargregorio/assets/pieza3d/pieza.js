// Un ampli delante del escenario: su selector cambia la foto de la pantalla y las luces.
// Las fotos y la tote son las reales de su web; solo están modelados el ampli, el escenario y las luces.
const PASOS = [
  { foto: 'f-directo', rotulo: 'DIRECTO', luz: '#8d84e6', cal: '#ffd9a8', nombre: 'En directo', dato: 'Voz y guitarra de su propio proyecto de indie rock. En la foto, el Festival Gigante de Guadalajara, en 2024.', boton: 'Escuchar sus canciones', url: 'https://open.spotify.com/playlist/3x7ryAvNYoQZ1BwIAPeX3H' },
  { foto: 'f-mesa', rotulo: 'MESA', luz: '#5d9fe0', cal: '#dfeaff', nombre: 'En la mesa', dato: 'Técnico audiovisual y productora musical desde 2019. Produce para sí misma y para otros artistas en Alkarria Records.', boton: 'Conocer Alkarria Records', url: 'https://alkarria.es' },
  { foto: 'f-campana', rotulo: 'CAMPAÑA', luz: '#a45be8', cal: '#f3dcff', nombre: 'Mira a tu alrededor', dato: 'La canción que compuso y produjo en 2025 para la campaña contra las agresiones sexuales de Castilla-La Mancha.', boton: 'Conocer su trayectoria', url: '#sobre-mi' },
  { foto: 'f-tote', rotulo: 'TOTE', luz: '#f0a45c', cal: '#ffe2b8', nombre: 'Tote Corazón Roto, 12 €', dato: 'Con un diseño de la artista Alba Salvador, basado en su canción Pa’ olvidarte. Antes costaba 15 €.', boton: 'Ver la tote', url: 'producto/tote-bag-corazon-roto.html' }
];
const raiz = document.querySelector('[data-am]'), escena = raiz.querySelector('[data-escena]');
const N = PASOS.length, mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = i => ((i % N) + N) % N;
let actual = 0, irA = () => {};
function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i; const p = PASOS[i];
  raiz.querySelector('[data-am-nombre]').textContent = p.nombre;
  raiz.querySelector('[data-am-dato]').textContent = p.dato;
  const a = raiz.querySelector('[data-am-ver]'); a.textContent = p.boton; a.href = p.url;
}
raiz.querySelectorAll('[data-am-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.amPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  const f = raiz.querySelector('[data-am-foto]'), im = f.querySelector('img'); f.hidden = false;
  const pon = () => { im.src = 'assets/pieza3d/' + PASOS[actual].foto + '.webp'; im.alt = PASOS[actual].nombre; }; pon();
  raiz.querySelector('.am-txt p').textContent = 'Pasa con los botones por el directo, la mesa, la campaña y la tote.';
  irA = d => { pintaFicha(actual + d); pon(); };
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
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const FONDO = '#0c0b11', S = new T.Scene(); S.background = new T.Color(FONDO); S.fog = new T.Fog(FONDO, 9, 19);
  const cam = new T.PerspectiveCamera(30, 1, .1, 50);
  const tex = (c, rx = 1, ry = 1, color = true) => {
    const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const foto = async n => { const t = await new T.TextureLoader().loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [tTote, tFirma, ...tFotos] = await Promise.all(['tote', 'firma', ...PASOS.map(p => p.foto)].map(foto));

  // reflejos: un plató pequeño con cajas de luz, solo para que el metal y el esmalte tengan qué reflejar
  {
    const E = new T.Scene(); E.background = new T.Color('#15131c');
    const caja = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    caja('#fff1dc', 9, 5, 2, 2, 5, 4); caja('#b9b2ee', 5, 2, 5, -6, 1, 2); caja('#ffffff', 3, 1.4, 5, 6, 1, 2); caja('#ffe7c4', 2.2, 5, 2.4, -1, 1.5, 8); caja('#8d84e6', 3, 8, 3, 0, 2, -6);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose();
  }
  const cColor = new T.Color(PASOS[0].luz), cCal = new T.Color(PASOS[0].cal);
  S.add(new T.HemisphereLight('#e8e4ff', '#1a1520', .5));
  const foco = new T.SpotLight('#ffe9cf', 95, 18, .5, .7, 1.8); foco.position.set(-2.6, 5.4, 7); foco.target.position.set(.3, 1, 1.2);
  foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 2; foco.shadow.camera.far = 14; foco.shadow.bias = -.0006; foco.shadow.radius = 6; S.add(foco, foco.target);
  const contra = new T.PointLight(PASOS[0].luz, 24, 5.2, 1.7); contra.position.set(0, 2.6, -.4); S.add(contra);

  // pantalla de leds: pasa de una foto real a otra por paneles, al ritmo del selector
  const PW = 5.5, PH = PW * 9 / 16, uP = { a: { value: tFotos[0] }, b: { value: tFotos[1] }, f: { value: 0 }, k: { value: 1 } };
  const matPant = k => new T.ShaderMaterial({
    uniforms: { a: uP.a, b: uP.b, f: uP.f, k: { value: k } }, side: T.DoubleSide,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D a, b; uniform float f, k; varying vec2 u;
      float az(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      void main(){
        vec2 q = floor(u * vec2(32., 18.)); float o = (q.x / 32.) * .55 + az(q) * .33 + .02;
        float m = smoothstep(o, o + .1, f);
        vec3 c = mix(texture2D(a, u).rgb, texture2D(b, u).rgb, m);
        c += vec3(.5, .46, .8) * m * (1. - m) * 1.3;
        if (k < 1.) c *= k * smoothstep(.75, 0., u.y);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const pant = new T.Group(); S.add(pant);
  const hoja = new T.Mesh(new T.PlaneGeometry(PW, PH), matPant(1)); pant.add(hoja);
  const negro = new T.MeshStandardMaterial({ color: '#121116', roughness: .55, metalness: .5 });
  const marco = new T.Mesh(new T.BoxGeometry(PW + .1, PH + .1, .12), negro); marco.position.z = -.07; pant.add(marco);

  // torres y puente de celosía
  const alu = new T.MeshStandardMaterial({ color: '#a9a8b4', roughness: .34, metalness: .9 });
  const barras = [];
  const celosia = (x0, y0, x1, y1) => {
    const A = new T.Vector3(x0, y0, 0), B = new T.Vector3(x1, y1, 0), L = A.distanceTo(B), d = B.clone().sub(A).normalize(), n = new T.Vector3(-d.y, d.x, 0), e = .11, zz = new T.Vector3(0, 0, 1);
    const esq = (t, i) => A.clone().addScaledVector(d, t).addScaledVector(n, (i & 1 ? 1 : -1) * e).addScaledVector(zz, (i & 2 ? 1 : -1) * e);
    for (let i = 0; i < 4; i++) barras.push([esq(0, i), esq(L, i), .02]);
    const m = Math.round(L / .3);
    for (let k = 0; k < m; k++) { const t0 = k * L / m, t1 = (k + 1) * L / m; for (const [i, j] of [[2, 3], [0, 1], [0, 2], [1, 3]]) barras.push([esq(t0, k % 2 ? i : j), esq(t1, k % 2 ? j : i), .009]); }
  };
  const tx = PW / 2 + .28, ty = PH / 2 + .3; celosia(-tx, -3.4, -tx, ty); celosia(tx, -3.4, tx, ty); celosia(-tx - .11, ty + .02, tx + .11, ty + .02);
  const cil = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8), alu, barras.length), O = new T.Object3D(), Y = new T.Vector3(0, 1, 0);
  barras.forEach(([a, b, g], i) => { const v = b.clone().sub(a), l = v.length(); O.position.copy(a).addScaledVector(v, .5); O.quaternion.setFromUnitVectors(Y, v.normalize()); O.scale.set(g, l, g); O.updateMatrix(); cil.setMatrixAt(i, O.matrix); });
  pant.add(cil);

  // focos del puente con su haz en el humo
  const uHaz = { value: cColor }, haces = [];
  const gHaz = new T.ConeGeometry(.62, 4.6, 40, 1, true); gHaz.translate(0, -2.3, 0);
  const cuerpoFoco = new T.LatheGeometry([[0, .16], [.09, .15], [.12, .06], [.135, -.1], [.12, -.12], [.11, -.1]].map(p => new T.Vector2(...p)), 28);
  const lente = new T.CircleGeometry(.11, 28); lente.rotateX(Math.PI / 2); lente.translate(0, -.1, 0);
  const mLente = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  for (let i = 0; i < 6; i++) {
    const g = new T.Group(); g.position.set(-PW / 2 + .35 + i * (PW - .7) / 5, ty - .22, .22);
    const uI = { value: .3 };
    const h = new T.Mesh(gHaz, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: uHaz, i: uI },
      vertexShader: 'varying float y; varying vec3 n, v; void main(){ y = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 c; uniform float i; varying float y; varying vec3 n, v; void main(){ float b = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(c * i * b * pow(y, 2.) * 1.1, 1.); }' }));
    g.add(new T.Mesh(cuerpoFoco, negro), new T.Mesh(lente, mLente), h); pant.add(g); haces.push({ g, uI });
  }

  // suelo de escenario: negro pulido que refleja la pantalla
  const espejo = new T.Mesh(hoja.geometry, matPant(.42)); S.add(espejo);
  const tablas = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#17151d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const y = i * 128; g.fillStyle = `rgba(255,255,255,${azar() * .035})`; g.fillRect(0, y, w, 126); g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(0, y, w, 3); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${azar() * .05})`; g.fillRect(azar() * w, azar() * h, 10 + azar() * 90, 1); }
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(26, 14), new T.MeshStandardMaterial({ map: tex(tablas, 5, 3), roughness: .5, metalness: .1, envMapIntensity: .15, transparent: true, opacity: .84 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.z = 1; suelo.receiveShadow = true; S.add(suelo);

  // ---- el ampli ----
  const ampli = new T.Group(); S.add(ampli);
  const AW = 2.75, AH = 1.72, AD = .95;
  const redondo = (w, h, q) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = azar() > .5 ? 190 : 60; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 1 + azar() * 1.6; const x = azar() * w, y = azar() * h, a = azar() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.stroke(); } });
  const tolex = new T.MeshStandardMaterial({ color: '#8c1522', roughness: .5, bumpMap: tex(grano, 1.6, 1.6, false), bumpScale: 2.2 });
  const forma = redondo(AW, AH, .09); forma.holes.push(redondo(AW - .2, AH - .2, .05));
  const caja = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: AD, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4, curveSegments: 10 }), tolex);
  caja.position.set(0, AH / 2, -AD); caja.castShadow = caja.receiveShadow = true; ampli.add(caja);
  const fondoA = new T.Mesh(new T.BoxGeometry(AW - .16, AH - .16, .3), new T.MeshStandardMaterial({ color: '#0d0b10', roughness: 1 })); fondoA.position.set(0, AH / 2, -.45); ampli.add(fondoA);
  const HP = .84, IW = AW - .22, IH = AH - .22; // panel de mandos arriba, tela abajo
  const tela = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b9ab8d'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const p = (x + y) / 8 % 2; g.fillStyle = p ? '#d8cbab' : '#8f8064'; g.fillRect(x + (p ? 0 : 1), y + (p ? 1 : 0), p ? 7 : 6, p ? 5 : 7); g.fillStyle = 'rgba(40,28,14,.5)'; g.fillRect(x, y + 6, 8, 2); } });
  const hT = IH - HP, rejilla = new T.Mesh(new T.PlaneGeometry(IW, hT), new T.MeshStandardMaterial({ map: tex(tela, IW * 1.7, hT * 1.7), roughness: .95 }));
  rejilla.position.set(0, .11 + hT / 2, -.07); rejilla.receiveShadow = true; ampli.add(rejilla);
  const laton = new T.MeshStandardMaterial({ color: '#d8b06a', roughness: .28, metalness: .95 });
  const vivo = new T.Mesh(new T.CylinderGeometry(.017, .017, IW, 12), laton); vivo.rotation.z = Math.PI / 2; vivo.position.set(0, .11 + hT, -.05); ampli.add(vivo);
  const fw = .74, firmaA = new T.Mesh(new T.PlaneGeometry(fw, fw * tFirma.image.height / tFirma.image.width), new T.MeshStandardMaterial({ map: tFirma, color: '#17120d', transparent: true, roughness: .5 }));
  firmaA.position.set(-IW / 2 + .52, .11 + hT - .16, -.055); ampli.add(firmaA);

  // panel crema con los rótulos del selector
  await document.fonts?.load('600 60px Inter').catch(() => {});
  const PX = 2048, PY = Math.round(PX * HP / IW), aP = m => m / IW * PX, RK = .2;
  const rot = lienzo(PX, PY, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#f0e6cf'); f.addColorStop(1, '#ddd0b3'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a211a'; g.lineWidth = 4; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#231b16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 58px Inter, system-ui, sans-serif';
    const cx = w / 2, cy = h / 2; g.lineWidth = 6;
    for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, l = i % 10 ? 10 : 26, q = aP(RK * 1.17); g.lineWidth = i % 10 ? 3 : 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); g.lineTo(cx + Math.cos(a) * (q + l), cy + Math.sin(a) * (q + l)); g.stroke(); }
    const R = aP(RK * 1.17) + 30; g.letterSpacing = '4px';
    g.fillText(PASOS[0].rotulo, cx, cy - R - 38); g.fillText(PASOS[2].rotulo, cx, cy + R + 42);
    g.textAlign = 'left'; g.fillText(PASOS[1].rotulo, cx + R + 76, cy + 3); g.textAlign = 'right'; g.fillText(PASOS[3].rotulo, cx - R - 76, cy + 3);
    g.textAlign = 'center'; g.font = '500 38px Inter, system-ui, sans-serif'; g.lineWidth = 3;
    for (const [x, n] of [[-1, 'GRAVES'], [-.72, 'AGUDOS'], [.72, 'ECO'], [1, 'VOLUMEN']]) { const q = cx + aP(x); g.fillText(n, q, cy + aP(.2)); for (let i = 0; i < 11; i++) { const a = Math.PI * (.75 + i * .15), k = aP(.105); g.beginPath(); g.moveTo(q + Math.cos(a) * k, cy + Math.sin(a) * k); g.lineTo(q + Math.cos(a) * (k + 12), cy + Math.sin(a) * (k + 12)); g.stroke(); } }
  });
  const panel = new T.Group(); panel.position.set(0, .11 + hT + HP / 2, -.05); panel.rotation.x = -.09; ampli.add(panel);
  const chapa = new T.Mesh(new T.PlaneGeometry(IW, HP), new T.MeshStandardMaterial({ map: tex(rot), roughness: .42, metalness: .05 })); chapa.receiveShadow = true; panel.add(chapa);
  const baq = new T.MeshStandardMaterial({ color: '#15110f', roughness: .3, metalness: .1 }), crema = new T.MeshStandardMaterial({ color: '#fff6e2', roughness: .4, emissive: '#fff0d0', emissiveIntensity: .25 });
  const mando = (R, alto) => {
    const g = new T.Group(), n = 160, est = new T.Shape();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = R * (.9 + .022 * Math.sign(Math.sin(a * 24)) * Math.min(1, Math.abs(Math.sin(a * 24)) * 2)); est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    const falda = new T.Mesh(new T.CylinderGeometry(R * .97, R * 1.06, alto * .22, 64), baq); falda.rotation.x = Math.PI / 2; falda.position.z = alto * .11;
    const c = new T.Mesh(new T.ExtrudeGeometry(est, { depth: alto * .7, bevelEnabled: true, bevelSize: R * .04, bevelThickness: R * .06, bevelSegments: 3 }), baq); c.position.z = alto * .2;
    const tapa = new T.Mesh(new T.CircleGeometry(R * .74, 48), laton); tapa.position.z = alto * .9 + R * .065;
    const raya = new T.Mesh(new T.BoxGeometry(R * .11, R * .62, .012), crema); raya.position.set(0, R * .62, alto * .9 + R * .07);
    const raya2 = new T.Mesh(new T.BoxGeometry(R * .11, .012, alto * .7), crema); raya2.position.set(0, R * .95, alto * .55);
    g.add(falda, c, tapa, raya, raya2); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); panel.add(g); return g;
  };
  const sel = mando(RK, .15); 
  const chicos = [-1, -.72, .72, 1].map(x => { const k = mando(.08, .08); k.position.x = x; return k; });
  const pilotos = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, y]) => {
    const m = new T.Mesh(new T.SphereGeometry(.022, 20, 14), new T.MeshStandardMaterial({ color: '#4a1d18', roughness: .25, emissive: '#ff5a2a', emissiveIntensity: 0 }));
    const d = aP(RK * 1.17) + 30; m.position.set(x ? x * (d + 40) / PX * IW : .29, y ? y * (RK * 1.17 + .085) : 0, .01); panel.add(m);
    const a = new T.Mesh(new T.TorusGeometry(.026, .006, 8, 28), laton); a.position.copy(m.position); panel.add(a); return m;
  });
  const cuero = new T.MeshStandardMaterial({ color: '#1a1412', roughness: .55 });
  const asa = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.42, 0], [-.36, .07], [0, .1], [.36, .07], [.42, 0]].map(p => new T.Vector3(p[0], p[1], 0))), 40, .028, 10), cuero); asa.scale.z = 1.9; asa.position.set(0, AH + .02, -AD / 2); asa.castShadow = true; ampli.add(asa);
  for (const x of [-.42, .42]) { const t = new T.Mesh(new T.CylinderGeometry(.05, .055, .03, 24), laton); t.position.set(x, AH + .035, -AD / 2); ampli.add(t); }
  for (const x of [-1, 1]) for (const y of [0, 1]) { const c = new T.Mesh(new T.SphereGeometry(.11, 20, 14), laton); c.scale.set(1, 1, .5); c.position.set(x * (AW / 2 - .045), y ? AH - .045 : .045, -.0); ampli.add(c); }

  // ---- la tote, colgada de un pie de micro ----
  const pie = new T.Group(); S.add(pie);
  const cromo = new T.MeshStandardMaterial({ color: '#c9c8d2', roughness: .2, metalness: 1 });
  const HT = 1.806, WT = HT * tTote.image.width / tTote.image.height, YB = 2.146;
  const tubo = (R, l, m) => { const c = new T.Mesh(new T.CylinderGeometry(R, R, l, 20), m); c.castShadow = true; pie.add(c); return c; };
  const brazo = tubo(.022, 1.55, cromo); brazo.rotation.z = Math.PI / 2; brazo.position.set(.12, YB, 0);
  tubo(.026, YB, cromo).position.set(.84, YB / 2, 0); tubo(.045, .12, negro).position.set(.84, YB, 0); tubo(.036, .3, negro).position.set(.84, 1.1, 0);
  const base = new T.Mesh(new T.CylinderGeometry(.3, .32, .045, 48), negro); base.position.set(.84, .025, 0); base.castShadow = true; pie.add(base);
  const gT = new T.PlaneGeometry(WT, HT, 26, 44), pT = gT.attributes.position;
  for (let i = 0; i < pT.count; i++) { const u = pT.getX(i) / (WT / 2), v = pT.getY(i) / HT + .5, c = Math.max(0, .72 - v) / .72; pT.setZ(i, (1 - u * u) * .1 * Math.min(1, c * 1.7) + Math.sin(u * 7 + 1) * .012 * c); }
  gT.translate(0, -HT / 2, 0);
  const uV = { value: 0 }, mT = new T.MeshBasicMaterial({ map: tTote, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide, fog: false });
  mT.onBeforeCompile = s => { s.uniforms.uV = uV; s.vertexShader = 'uniform float uV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float bj = pow(1. - uv.y, 2.); transformed.x += uV * bj * .16; transformed.z += abs(uV) * bj * .1 + sin(uv.x * 6. + uV * 5.) * uV * bj * .03;'); };
  const tote = new T.Mesh(gT, mT); tote.position.set(-.12, YB + .024, .03); tote.castShadow = true; tote.userData.tote = true; pie.add(tote);
  tote.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tTote, alphaTest: .5, side: T.DoubleSide });

  // ---- movimiento ----  pos = posición del selector en pasos (sin fin)
  let pos = 0, meta = 0, vel = 0, inc = 0, vInc = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, ultima = -9, ultInc = 9;
  const c1 = new T.Color(), c2 = new T.Color(), cT = new T.Color();
  function coloca() {
    const i = Math.floor(pos + 1e-6), f = Math.max(0, pos - i), a = PASOS[mod(i)], b = PASOS[mod(i + 1)], s = f * f * (3 - 2 * f);
    uP.a.value = tFotos[mod(i)]; uP.b.value = tFotos[mod(i + 1)]; uP.f.value = f;
    cColor.copy(c1.set(a.luz)).lerp(c2.set(b.luz), s); cCal.copy(c1.set(a.cal)).lerp(c2.set(b.cal), s);
    contra.color.copy(cColor); foco.color.copy(cCal); mLente.color.copy(cColor).lerp(c1.set('#ffffff'), .55);
    sel.rotation.z = -pos * Math.PI / 2;
    chicos.forEach((k, j) => { k.rotation.z = -.6 + Math.sin(pos * Math.PI / 2 * (j % 2 ? 1 : -1) + j * 1.3) * 1.5; });
    pilotos.forEach((m, j) => { let d = Math.abs(mod(pos - j)); d = Math.min(d, N - d); m.material.emissiveIntensity = 3.2 * Math.max(0, 1 - d * 2.4); });
    let d = Math.abs(mod(pos - 3)); d = Math.min(d, N - d); const cerca = Math.max(0, 1 - d);
    mT.color.copy(cT.set('#d9d5e2')).lerp(c1.set('#ffffff'), cerca); pie.position.z = pie.userData.z + cerca * .28;
    haces.forEach(({ g, uI }, j) => {
      const l = (j - 2.5) / 2.5; g.rotation.z = l * .3 + Math.sin(pos * Math.PI / 2 + j * .9) * .34 + Math.sin(reloj * .5 + j) * .05; g.rotation.x = -.34;
      uI.value = .3 + .14 * Math.sin(pos * Math.PI + j * 1.7);
    });
    tote.rotation.z = inc; tote.rotation.y = -.16 + inc * .8; uV.value = vInc * .16;
    pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    if (movil) {
      cam.fov = 40; cam.position.set(0, 2.35, 9.2); cam.lookAt(0, 1.72, 0); cam.clearViewOffset();
      pant.position.set(0, 2.98, -2.2); pant.scale.setScalar(.88); ampli.position.set(-.34, -.2, 2.2); ampli.scale.setScalar(.94); pie.position.set(1.02, -.1, 2.7); pie.scale.setScalar(.92);
    } else {
      cam.fov = 29; const estrecha = Math.min(1, cam.aspect / 1.6); cam.position.set(0, 2.2, 8.6 / Math.max(.78, estrecha)); cam.lookAt(0, 1.72, 0); cam.setViewOffset(w, h, -w * .17, 0, w, h);
      pant.position.set(0, 2.2, -2.2); pant.scale.setScalar(.9); ampli.position.set(-.56, -.5, 1.7); ampli.scale.setScalar(.92); pie.position.set(1.3, -.02, 1.9); pie.scale.setScalar(.94);
    }
    pie.userData.z = pie.position.z; espejo.position.set(pant.position.x, -pant.position.y, pant.position.z); espejo.scale.set(pant.scale.x, -pant.scale.y, 1);
    cam.updateProjectionMatrix(); ultima = -9; coloca(); despierta();
  }
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) { // los dos primeros segundos no cuentan
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    if (antes && !arrastra && pos === meta && Math.abs(vInc) < .02 && real < .03 && !q) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; reloj += q ? 0 : dt; mideRitmo(real);
    const previo = pos; pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 7))); if (Math.abs(meta - pos) < .0015) pos = meta;
    vel = q ? 0 : Math.max(-5, Math.min(5, (pos - previo) / dt));
    if (q) inc = vInc = 0;
    else { const n = Math.ceil(dt / .016), h = dt / n; for (let k = 0; k < n; k++) { vInc += (-inc * 13 - vInc * 1.5 + vel * .85 + (lento ? 0 : Math.sin(reloj * 1.1) * .1)) * h; inc += vInc * h; } inc = Math.max(-.3, Math.min(.3, inc)); }
    coloca();
    if (Math.abs(pos - ultima) > .001 || Math.abs(inc - ultInc) > .004) { r.shadowMap.needsUpdate = true; ultima = pos; ultInc = inc; }
    r.render(S, cam);
    if (pos !== meta || (!q && (!lento || Math.abs(vInc) > .004))) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastre con ratón y dedo; tocar la tote abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const largo = () => Math.min(260, Math.max(150, escena.clientWidth * .2));
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 + (e.clientX - x0) / largo(); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      meta = Math.round(m0); if (lanza.intersectObject(tote).length) { location.href = PASOS[3].url; return; }
    } else {
      const dx = (e.clientX - x0) / largo(), imp = performance.now() - ut < 90 ? Math.max(-.5, Math.min(.5, vx * .35)) : 0; let n = Math.round(meta + imp);
      if (n === Math.round(m0) && Math.abs(dx) > .22) n += Math.sign(dx); meta = n; // con un gesto corto ya salta
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  tFotos.forEach(t => r.initTexture(t)); // sin tirón la primera vez que sale cada foto
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
