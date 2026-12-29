// Un muro de piedra en la viña. Al arrastrar se camina junto al muro y pasa el día: amanece, sube el sol, atardece y se encienden las bombillas.
// Los productos son las fotos reales de la tienda; solo el paisaje está modelado. eje: dónde cae el centro del bote dentro de su foto; r: medio ancho del bote
const COSAS = [
  { f: 'espuma', s: 'espuma-limpiadora', n: 'Espuma Limpiadora', p: 17.5, img: '1173-0', h: 1.12, eje: .5, u: 'Limpia el rostro por la mañana y por la noche. Masaje circular y agua tibia.' },
  { f: 'serum', s: 'comprar-serum-intensivo-facial', n: 'Sérum Intensivo Iluminador', p: 25.5, img: '1144-0', h: .98, eje: .5, u: 'Unas gotas por cara y cuello con la piel limpia. Se repite por la noche.' },
  { f: 'crema', s: 'comprar-crema-hidratante-antiedad', n: 'Crema Hidratante Antiedad', p: 26, img: '1147-0', h: 1.04, eje: .5, u: 'Aceite de pepita de uva, karité y ácido hialurónico para una hidratación intensa.' },
  { f: 'manos', s: 'comprar-crema-de-manos', n: 'Crema de Manos', p: 10.5, img: '1179-0', h: 1.02, eje: .5, u: 'Con argán y uva. Se absorbe rápido, para llevarla contigo.' },
  { f: 'bifasico', s: 'limpiador-bifasico-facial', n: 'Limpiador Bifásico Facial', p: 18, img: '4304-0', h: 1.2, eje: .221, u: 'Al volver a casa retira el maquillaje y las impurezas con siete aceites vegetales.' },
  { f: 'aceite', s: 'comprar-aceite-activo-de-noche', n: 'Aceite Activo de Noche', p: 19.5, img: '1157-0', h: .98, eje: .5, u: 'Unas gotas por cara y cuello antes de dormir. Hidrata la piel durante la noche.' }
];
const N = COSAS.length, PASO = 1.9;
const raiz = document.querySelector('[data-vn]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
let actual = 2, // se abre por la mañana: hay día hacia los dos lados
   irA = i => pinta(lim(i, 0, N - 1));
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const c = COSAS[i], b = q$('[data-vn-mas]');
  q$('[data-vn-nombre]').textContent = c.n; q$('[data-vn-uso]').textContent = c.u; q$('[data-vn-precio]').textContent = euro(c.p);
  q$('[data-vn-ver]').href = 'producto/' + c.s + '.html'; Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.img + '.webp' });
  if (!q$('[data-vn-foto]').hidden) { const m = q$('[data-vn-img]'); m.src = 'assets/pieza3d/b-' + c.f + '.webp'; m.alt = c.n; }
  raiz.querySelectorAll('[data-vn-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-vn-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.vnIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-vn-foto]').hidden = false; irA = pinta;
  q$('.vn-txt p').textContent = 'Elige un momento del día y mira qué producto lo acompaña.';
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

// el día, momento a momento. az y al: de dónde viene la luz; sx, sy: dónde se ve el sol en el cielo (grados)
const DIA = [
  { alto: '#7d8cc6', bajo: '#ffc3a0', sol: '#ffb37c', f: 2.5, amb: 1.15, az: -30, al: 17, sx: -8.5, sy: 5.2, tinte: '#fff1e6', brillo: .34, noche: 0 },
  { alto: '#74a9de', bajo: '#ffe3bd', sol: '#ffd9a0', f: 3, amb: 1.4, az: -58, al: 30, sx: -13, sy: 13, tinte: '#fffaf2', brillo: .26, noche: 0 },
  { alto: '#4c93d8', bajo: '#dff0f6', sol: '#fff0d2', f: 3.3, amb: 1.55, az: -112, al: 46, sx: -18, sy: 24, tinte: '#ffffff', brillo: .12, noche: 0 },
  { alto: '#3a84d0', bajo: '#d3e9f4', sol: '#fff8ea', f: 3.5, amb: 1.6, az: -188, al: 62, sx: 0, sy: 34, tinte: '#ffffff', brillo: .08, noche: 0 },
  { alto: '#5e5096', bajo: '#ff9c62', sol: '#ff8d4c', f: 2.7, amb: 1, az: -330, al: 14, sx: 8.5, sy: 4.2, tinte: '#ffe6d2', brillo: .4, noche: .12 },
  { alto: '#0b1033', bajo: '#33305f', sol: '#8fa6f0', f: .75, amb: .36, az: -322, al: 34, sx: 11, sy: -9, tinte: '#f3dcc0', brillo: .03, noche: 1 }
];

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth || 800, escena.clientHeight || 600, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 200), C = c => new T.Color(c), G = Math.PI / 180;
  S.fog = new T.Fog('#ffc3a0', 9, 78);
  const tex = (c, rx, ry, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const dia = DIA.map(d => ({ ...d, alto: C(d.alto), bajo: C(d.bajo), sol: C(d.sol), tinte: C(d.tinte) }));
  const O = new T.Object3D();

  // cielo
  const uC = { alto: { value: C('#000') }, bajo: { value: C('#000') }, sol: { value: C('#000') }, dSol: { value: new T.Vector3() }, dLuna: { value: new T.Vector3() }, noche: { value: 0 } };
  const cielo = new T.Mesh(new T.SphereGeometry(150, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: uC,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 alto,bajo,sol,dSol,dLuna;uniform float noche;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(bajo,alto,pow(smoothstep(0.,.34,y),.75));
      vec2 q=vec2(atan(n.x,-n.z)*7.,n.y*38.);float nu=ru(q)*.5+ru(q*2.1+4.)*.3+ru(q*4.3+9.)*.2;nu=smoothstep(.5,.82,nu)*smoothstep(.01,.08,y);
      float s=dot(n,dSol);vec3 cn=mix(mix(vec3(1.),bajo,.35),sol,.35+.5*smoothstep(.93,1.,s));c=mix(c,cn,nu*.62*(1.-noche*.93));
      c+=sol*(pow(max(s,0.),420.)*.55+pow(max(s,0.),38.)*.26)*(1.-noche);c=mix(c,vec3(1.,.95,.84),smoothstep(.99978,.99986,s)*(1.-noche));
      vec2 e=vec2(atan(n.x,-n.z),n.y)*150.;vec2 ie=floor(e);float a=hh(ie);float es=step(.986,a)*smoothstep(.32,.0,length(fract(e)-.5))*(.35+.65*hh(ie+3.));c+=vec3(.85,.9,1.)*es*noche*smoothstep(.02,.12,y);
      float l=dot(n,dLuna);float lu=smoothstep(.99968,.99974,l);c+=vec3(.5,.55,.8)*pow(max(l,0.),900.)*.35*noche*noche*noche;c=mix(c,vec3(.93,.92,.86)*(.82+.18*ru(n.xy*160.)),lu*noche*noche*noche);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
  cielo.renderOrder = -10; S.add(cielo);

  const amb = new T.HemisphereLight('#dfe9ff', '#7a6a4a', 1); S.add(amb);
  const frente = new T.DirectionalLight('#fff4e6', 1); frente.position.set(1.5, 2.6, 6); S.add(frente, frente.target);
  const sol = new T.DirectionalLight('#fff', 3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -4.6, right: 4.6, top: 3.6, bottom: -3.6, near: .5, far: 24 }); S.add(sol, sol.target);
  const farol = new T.PointLight('#ffb765', 0, 5, 1.6); S.add(farol);
  await respira();

  // hoja de parra: cinco lóbulos, borde dentado y nervios
  const hoja = lienzo(256, 256, (g, w) => {
    const R = f => { const a = Math.abs(f), l = Math.pow(Math.abs(Math.cos(2.5 * f)), .75); return w * .47 * (.55 + .45 * l) * (1 - .3 * a / Math.PI) * (1 - .055 * Math.abs(((a * 7) % 1) * 2 - 1)); };
    const P = f => [w / 2 + Math.sin(f) * R(f), w * .56 - Math.cos(f) * R(f)];
    g.beginPath(); for (let i = 0; i <= 360; i++) { const [x, y] = P((i / 180 - 1) * Math.PI * .97); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineTo(w / 2, w * .62); g.closePath(); g.save(); g.clip();
    const d = g.createRadialGradient(w / 2, w * .6, 4, w / 2, w / 2, w * .5); d.addColorStop(0, '#b9d276'); d.addColorStop(.5, '#94b554'); d.addColorStop(1, '#7a9c42'); g.fillStyle = d; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) { g.fillStyle = azar() > .5 ? 'rgba(225,240,160,.10)' : 'rgba(40,70,15,.10)'; g.beginPath(); g.arc(azar() * w, azar() * w, 2 + azar() * 7, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(226,238,170,.85)'; g.lineCap = 'round';
    for (const k of [0, 1, -1, 2, -2]) { const f = k * .4 * Math.PI, [x, y] = P(f); g.lineWidth = 3.2; g.beginPath(); g.moveTo(w / 2, w * .6); g.lineTo(x, y); g.stroke();
      for (let j = 1; j < 5; j++) for (const s of [-1, 1]) { const t = j / 5.4, px = w / 2 + (x - w / 2) * t, py = w * .6 + (y - w * .6) * t, a = Math.atan2(y - w * .6, x - w / 2) + s * .75, l = w * .15 * (1 - t * .6); g.lineWidth = 1.3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); } }
    g.restore();
  });
  const tHoja = tex(hoja), gHoja = new T.PlaneGeometry(1, 1, 4, 4); { const p = gHoja.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -.55 * x * x - .35 * y * y + .1 * Math.abs(x)); } gHoja.computeVertexNormals(); }
  const mHoja = new T.MeshStandardMaterial({ map: tHoja, alphaTest: .5, side: T.DoubleSide, roughness: .62, emissive: '#c8d860', emissiveMap: tHoja, emissiveIntensity: .2 });
  const mFila = new T.MeshLambertMaterial({ map: tHoja, alphaTest: .4, side: T.DoubleSide, emissive: '#b6c84c', emissiveMap: tHoja, emissiveIntensity: .1 });
  const siembra = (geo, mat, lista, sombra) => { const m = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((q, i) => { O.position.set(q.x, q.y, q.z); O.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0); O.scale.setScalar(q.e || 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (q.c) m.setColorAt(i, q.c); }); m.castShadow = !!sombra; m.receiveShadow = !!sombra; m.frustumCulled = false; return m; };
  await respira();

  // tierra y filas de cepas que se pierden hacia la sierra
  const suelo = z => -1.12 + .028 * -z, X0 = -13, X1 = 23, SEP = 1.45;
  const tTierra = tex(lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#8d6a4a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(70,44,26,.35)', 'rgba(190,150,108,.3)', 'rgba(120,84,54,.4)'][i % 3]; const s = 1 + azar() * 4; g.fillRect(azar() * w, azar() * h, s, s); }
    for (let i = 0; i < 5200; i++) { const x = w / 2 + (azar() + azar() + azar() - 1.5) * w * .42; g.strokeStyle = `hsla(${70 + azar() * 28},45%,${28 + azar() * 22}%,.75)`; g.lineWidth = 1.4; const y = azar() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + azar() * 6 - 3, y - 5 - azar() * 6); g.stroke(); }
  }), (X1 - X0 + 40) / SEP, 40);
  const gT = new T.PlaneGeometry(X1 - X0 + 40, 74); const tierra = new T.Mesh(gT, new T.MeshLambertMaterial({ map: tTierra }));
  tierra.rotation.x = -Math.PI / 2 + Math.atan(.028); tierra.position.set((X0 + X1) / 2, suelo(-37), -37); S.add(tierra);
  await respira();
  const cSeto = lienzo(1024, 256, () => {}), gSeto = cSeto.getContext('2d');
  for (let k = 0; k < 3; k++) { await respira(); ((g, w, h) => {
     for (let i = 0; i < 420; i++) { const s = 34 + azar() * 34, y = h * (.12 + .72 * Math.pow(azar(), .9)), x = azar() * w; for (const ox of [0, -w, w]) { if (x + ox < -80 || x + ox > w + 80) continue; g.save(); g.translate(x + ox, y); g.rotate((i * 2.4) % 6.28); g.drawImage(hoja, -s / 2, -s / 2, s, s); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(20,38,8,${[.55, .32, .1][k]})`; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } }
  })(gSeto, 1024, 256); }
  const tSeto = tex(cSeto, 1, 1); tSeto.wrapS = T.RepeatWrapping;
  const mSeto = new T.MeshLambertMaterial({ map: tSeto, alphaTest: .4, side: T.DoubleSide, emissive: '#b6c84c', emissiveMap: tSeto, emissiveIntensity: .08 }), setos = [];
  const largo = 62, vert = [], uv = [], ind = [], nor = [];
  const cepas = [], postes = [], hojas = []; let filas = 0;
  for (let x = X0; x <= X1; x += SEP, filas++) { await respira();
    // tres cortinas de hojas por fila, algo separadas, para que tenga cuerpo
    for (const o of [-.17, 0, .17]) { const b = vert.length / 3, z0 = -2.7, z1 = z0 - largo; const du = azar(); vert.push(x + o, suelo(z0) + .3, z0, x + o, suelo(z0) + 1.32 - Math.abs(o) * .5, z0, x + o, suelo(z1) + .3, z1, x + o, suelo(z1) + 1.32 - Math.abs(o) * .5, z1); uv.push(du, 0, du, 1, du + largo / 4, 0, du + largo / 4, 1); for (let k = 0; k < 4; k++) nor.push(o >= 0 ? .75 : -.75, .66, 0); ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    for (let z = -2.8; z > -34; z -= 1.1) cepas.push({ x: x + entre(-.04, .04), y: suelo(z) + .22, z, rz: entre(-.14, .14), ry: azar() * 6 });
    for (let z = -2.7; z > -40; z -= 5.5) postes.push({ x, y: suelo(z) + .7, z });
    for (let i = 0; i < 860; i++) { const z = -2.65 - Math.pow(azar(), 1.75) * 36, v = azar(); hojas.push({ x: x + (azar() + azar() - 1) * .36, y: suelo(z) + .4 + Math.pow(azar(), .7) * 1.02, z, rx: entre(-1.1, .5), ry: entre(-1.6, 1.6), rz: azar() * 6.3, e: entre(.14, .25) * (1 - z * .012), c: C('#fff').setHSL(.2 + v * .1, .3 + azar() * .3, .5 + azar() * .28) }); }
  }
  const gS = new T.BufferGeometry(); gS.setAttribute('position', new T.Float32BufferAttribute(vert, 3)); gS.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gS.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); gS.setIndex(ind); S.add(new T.Mesh(gS, mSeto));
  await respira(); S.add(siembra(new T.PlaneGeometry(1, 1), mFila, hojas)); await respira();
  const mMad = new T.MeshStandardMaterial({ color: '#6b5138', roughness: .95 });
  S.add(siembra(new T.CylinderGeometry(.035, .06, .75, 6), new T.MeshLambertMaterial({ color: '#4a3526' }), cepas), siembra(new T.CylinderGeometry(.04, .04, 1.5, 6), new T.MeshLambertMaterial({ color: '#8b7356' }), postes));

  // la sierra al fondo: dos perfiles con su propia luz
  const perfil = (z, base, alto, esc, color, dientes) => { const n = 260, W = 190, p = [], id = [], co = [], c = C(color); let f = azar() * 9;
    const al = x => { let v = 0, a = 1, q = esc; for (let k = 0; k < dientes; k++) { v += a * (1 - Math.abs(Math.sin(x * q + f + k * 2.3))); a *= .5; q *= 2.13; } return v / 2; };
    for (let i = 0; i <= n; i++) { const x = (i / n - .5) * W + 5, h = base + alto * al(x), s = .8 + .4 * al(x * 1.3 + 3); p.push(x, -4, z, x, h, z); co.push(c.r, c.g, c.b, c.r * s, c.g * s, c.b * s); if (i) { const b = i * 2; id.push(b - 2, b, b - 1, b - 1, b, b + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); g.setIndex(id);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: T.DoubleSide })); S.add(m); return m; };
  const sierra = perfil(-92, 2.6, 7.4, .045, '#ffffff', 6), loma = perfil(-70, 1.6, 2.4, .03, '#ffffff', 3); await respira();

  // el muro: losas de piedra caliza y sillarejo debajo
  const mancha = (g, w, h, n, cs, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[i % cs.length]; const s = a + azar() * (b - a); g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * (.4 + azar() * .6), azar() * 3, 0, 7); g.fill(); } };
  const losas = [], relLosa = lienzo(2048, 512, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); let x = 0; while (x < w) { const l = 250 + azar() * 240; losas.push(x); x += l; } });
  const cLosa = lienzo(2048, 512, (g, w, h) => {
    g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, w, h); losas.forEach((x, i) => { g.fillStyle = `hsl(${34 + azar() * 8},${20 + azar() * 10}%,${68 + azar() * 10}%)`; g.fillRect(x, 0, (losas[i + 1] || w) - x, h); });
    mancha(g, w, h, 500, ['rgba(120,100,74,.07)', 'rgba(255,246,226,.10)', 'rgba(140,138,120,.08)'], 14, 90); mancha(g, w, h, 5200, ['rgba(84,68,48,.22)', 'rgba(255,250,236,.25)', 'rgba(120,96,66,.2)'], .6, 3); mancha(g, w, h, 90, ['rgba(150,150,86,.22)', 'rgba(196,164,74,.18)'], 4, 18);
    losas.forEach(x => { g.strokeStyle = 'rgba(62,46,30,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 26) g.lineTo(x + entre(-4, 4), y); g.stroke(); });
  });
  { const g = relLosa.getContext('2d'); mancha(g, 2048, 512, 6500, ['rgba(40,40,40,.25)', 'rgba(230,230,230,.22)'], .8, 5); mancha(g, 2048, 512, 160, ['rgba(60,60,60,.12)', 'rgba(220,220,220,.12)'], 20, 70); losas.forEach(x => { g.fillStyle = '#000'; g.fillRect(x - 4, 0, 8, 512); }); }
  await respira();
  const LM = 24, ZA = -.62, ZD = .86, tL = tex(cLosa, LM / 6, 1), rL = tex(relLosa, LM / 6, 1, false);
  const mLosa = new T.MeshStandardMaterial({ map: tL, bumpMap: rL, bumpScale: 2.2, roughness: .93 });
  // canto de la losa redondeado y un poco irregular
  const gL = new T.PlaneGeometry(LM, 1, 480, 14); { const p = gL.attributes.position, u = gL.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + .5, ir = .02 * Math.sin(x * 3.1) + .014 * Math.sin(x * 9.7 + 1) + .008 * Math.sin(x * 27);
    let y, z; if (v < 10 / 14) { z = ZA + (ZD - .06 + ir - ZA) * v / (10 / 14); y = .004 * Math.sin(x * 5 + z * 7); } else { const t = (v - 10 / 14) / (4 / 14), a = Math.min(1, t * 2) * Math.PI / 2; z = ZD - .06 + ir + Math.sin(a) * .06; y = -.06 + Math.cos(a) * .06 - Math.max(0, t - .5) * .28; }
    p.setXYZ(i, x, y, z); u.setY(i, v); } const id = gL.index.array; for (let i = 0; i < id.length; i += 3) { const q = id[i]; id[i] = id[i + 1]; id[i + 1] = q; } gL.computeVertexNormals(); }
  const losa = new T.Mesh(gL, mLosa); losa.position.x = 4.75; losa.receiveShadow = true; S.add(losa); await respira();
  const piedras = [];
  const relM = lienzo(1024, 512, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); let y = 0; while (y < h) { const a = 74 + azar() * 40; let x = -azar() * 90; while (x < w) { const l = 90 + azar() * 150; piedras.push([x + 5, y + 5, l - 10, a - 10]); x += l; } y += a; } piedras.forEach(q => { for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(230,230,230,${.18})`; g.beginPath(); g.roundRect(q[0] + k * 2, q[1] + k * 2, Math.max(4, q[2] - k * 4), Math.max(4, q[3] - k * 4), 18); g.fill(); } }); });
  const cM = lienzo(1024, 512, (g, w, h) => { g.fillStyle = '#5c4c38'; g.fillRect(0, 0, w, h); piedras.forEach(q => { g.fillStyle = `hsl(${30 + azar() * 12},${16 + azar() * 16}%,${52 + azar() * 18}%)`; g.beginPath(); g.roundRect(q[0], q[1], q[2], q[3], 18); g.fill(); }); mancha(g, w, h, 5000, ['rgba(70,54,36,.2)', 'rgba(255,248,230,.18)'], .8, 4); });
  const muro = new T.Mesh(new T.PlaneGeometry(LM, 2.2), new T.MeshStandardMaterial({ map: tex(cM, LM / 4.4, 1), bumpMap: tex(relM, LM / 4.4, 1, false), bumpScale: 5, roughness: 1 })); muro.position.set(4.75, -1.2, ZD - .07); muro.receiveShadow = true; S.add(muro);
  await respira();

  // la parra sobre el muro: alambre, sarmiento, hojas y racimos
  const YP = 2.02, ZP = -.5, parra = new T.Group(); S.add(parra);
  const curva = new T.CatmullRomCurve3(Array.from({ length: 34 }, (_, i) => new T.Vector3(-7 + i * .72, YP + .03 * Math.sin(i * 1.7) + entre(-.02, .02), ZP + .05 * Math.sin(i * 2.3))));
  const sarm = new T.Mesh(new T.TubeGeometry(curva, 300, .024, 7), mMad); sarm.castShadow = true; parra.add(sarm);
  const gPoste = new T.CylinderGeometry(.055, .065, 4, 12); for (let i = -2; i < 6; i++) { const p = new T.Mesh(gPoste, mMad); p.position.set(i * PASO * 2 - .95, .1, ZP - .18); p.castShadow = true; parra.add(p); }
  const hp = []; for (let i = 0; i < 620; i++) { const x = entre(-7, 16.5), t = azar(); hp.push({ x, y: YP + .3 - Math.pow(t, 1.6) * .62 * (.65 + .35 * Math.sin(x * 2.1 + 1)), z: ZP + entre(-.3, .36), rx: entre(-.7, .35), ry: entre(-.8, .8), rz: Math.PI + entre(-.9, .9), e: entre(.2, .36), c: C('#fff').setHSL(.19 + azar() * .1, .35 + azar() * .3, .56 + azar() * .26) }); }
  parra.add(siembra(gHoja, mHoja, hp, true)); await respira();
  const mUva = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .38, clearcoat: .35, clearcoatRoughness: .3, sheen: .7, sheenColor: C('#a9a6e0'), sheenRoughness: .55, emissive: '#5a1240', emissiveIntensity: .2 });
  const gUva = new T.SphereGeometry(1, 16, 11), racimos = [], tonos = ['#4b1f57', '#5a2467', '#3a1c55', '#6d2563', '#472a6e'];
  const racimo = (x, y, z, e) => { const L = [], n = 78; for (let i = 0; i < n; i++) { const t = i / n, ra = .165 * Math.sin(Math.PI * Math.pow(t, .55) * .93 + .16) * (1 - .28 * t) + .012, a = i * 2.4, k = .72 + .28 * azar(); L.push({ x: Math.cos(a) * ra * k, y: -.07 - t * .5 + entre(-.012, .012), z: Math.sin(a) * ra * k, e: entre(.041, .052), c: C(tonos[i % 5]).multiplyScalar(entre(.75, 1.25)) }); }
    const g = new T.Group(); g.add(siembra(gUva, mUva, L, true)); const ta = new T.Mesh(new T.CylinderGeometry(.009, .013, .24, 6), mMad); ta.position.y = .06; g.add(ta); g.position.set(x, y, z); g.scale.setScalar(e); parra.add(g); racimos.push({ g, f: azar() * 6 }); };
  for (let i = -3; i < 8; i++) { racimo(i * PASO + .72 + entre(-.08, .08), YP - .1, ZP + .12, entre(.95, 1.12)); if (i % 2) racimo(i * PASO + 1.28, YP - .02, ZP - .04, entre(.75, .9)); await respira(); }

  // uvas y hojas caídas sobre la piedra
  const cae = [], hc = []; for (let i = -2; i < 8; i++) { const x = i * PASO + .95; for (let k = 0; k < 5; k++) { const e = entre(.042, .052); cae.push({ x: x + entre(-.26, .26), y: e, z: entre(-.25, .35), e, c: C(tonos[k]).multiplyScalar(1.1) }); } hc.push({ x: x + entre(-.2, .2), y: .035, z: entre(-.1, .4), rx: -Math.PI / 2 + .12, rz: azar() * 6, e: entre(.26, .34), c: C('#fff').setHSL(.17 + azar() * .1, .5, .68) }); }
  S.add(siembra(gUva, mUva, cae, true), siembra(gHoja, mHoja, hc, true)); await respira();

  // bombillas del alambre
  const mBom = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), bl = []; for (let x = -6; x < 16; x += .63) bl.push({ x, y: YP - .3 - .07 * Math.abs(Math.sin((x + 6) / .63 * Math.PI / 3)), z: ZP + .42, e: .029 });
  S.add(siembra(gUva, mBom, bl)); const cb = new T.CatmullRomCurve3(bl.map(b => new T.Vector3(b.x, b.y + .062, b.z))); S.add(new T.Mesh(new T.TubeGeometry(cb, 220, .006, 5), new T.MeshBasicMaterial({ color: '#17110d' })));
  S.add(siembra(new T.CylinderGeometry(.013, .017, .045, 10), new T.MeshStandardMaterial({ color: '#2a2019', roughness: .6 }), bl.map(b => ({ x: b.x, y: b.y + .042, z: b.z }))));
  const tHalo = tex(lienzo(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,140,.9)'); d.addColorStop(.25, 'rgba(255,180,90,.34)'); d.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const mHalo = new T.MeshBasicMaterial({ map: tHalo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }); const halos = siembra(new T.PlaneGeometry(1, 1), mHalo, bl.map(b => ({ ...b, z: b.z + .04, e: .46 }))); halos.renderOrder = 3; S.add(halos);

  // los productos: su foto recortada; la sombra la da un bote invisible de su tamaño
  const carga = new T.TextureLoader(), fotos = await Promise.all(COSAS.map(c => carga.loadAsync(new URL('./b-' + c.f + '.webp', import.meta.url).href)));
  const tSom = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, 'rgba(30,14,10,.8)'); d.addColorStop(.5, 'rgba(30,14,10,.42)'); d.addColorStop(1, 'rgba(30,14,10,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const nada = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const botes = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const c = COSAS[i], h = c.h, w = h * t.image.width / t.image.height, rb = c.f === 'bifasico' ? h * .122 : w / 2, g = new T.PlaneGeometry(w, h); g.translate(w * (.5 - c.eje), h / 2 - .012, 0);
    const gr = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, fog: false })); m.renderOrder = 5; m.userData.i = i;
    const s = new T.Mesh(new T.CylinderGeometry(rb * (c.f === 'manos' ? 1.1 : .72), rb * .96, h, 24), nada); s.position.y = h / 2; s.castShadow = true;
    const k = new T.Mesh(new T.PlaneGeometry(rb * 3.4, rb * 2.2), new T.MeshBasicMaterial({ map: tSom, transparent: true, depthWrite: false, toneMapped: false })); k.rotation.x = -Math.PI / 2; k.position.set(0, .012, .01); k.renderOrder = 4;
    gr.add(m, s, k); if (c.f === 'bifasico') { const u = new T.Mesh(new T.SphereGeometry(.085, 14, 10), nada); u.position.set(rb + .16, .08, 0); u.castShadow = true; const k2 = k.clone(); k2.position.x = rb + .2; gr.add(u, k2); }
    gr.position.x = i * PASO; S.add(gr); return { gr, m };
  });
  await respira();

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false;
  const v = {}, dir = (az, al, o) => o.set(Math.sin(az * G) * Math.cos(al * G), Math.sin(al * G), -Math.cos(az * G) * Math.cos(al * G)), tmp = new T.Vector3(), c1 = C('#000'), c2 = C('#000'), aten = C('#cfc8d2');
  function hora(p) {
    p = lim(p, 0, N - 1); const i = Math.min(N - 2, Math.floor(p)), k = p - i, e = k * k * (3 - 2 * k), a = dia[i], b = dia[i + 1];
    for (const q of ['f', 'amb', 'az', 'al', 'sx', 'sy', 'brillo', 'noche']) v[q] = a[q] + (b[q] - a[q]) * e;
    uC.alto.value.lerpColors(a.alto, b.alto, e); uC.bajo.value.lerpColors(a.bajo, b.bajo, e); uC.sol.value.lerpColors(a.sol, b.sol, e); uC.noche.value = v.noche;
    dir(v.sx * abre, v.sy, uC.dSol.value); dir(-7.4 * abre, 6.9, uC.dLuna.value);
    S.fog.color.copy(uC.bajo.value).lerp(uC.alto.value, .18); sol.color.copy(uC.sol.value); sol.intensity = v.f;
    dir(v.az, v.al, tmp); sol.target.position.set(cam.position.x, 0, 0); sol.position.copy(sol.target.position).addScaledVector(tmp, 11); sol.target.updateMatrixWorld();
    amb.intensity = v.amb * 1.05; amb.color.copy(uC.alto.value).lerp(c1.set('#ffffff'), .55); amb.groundColor.set('#8a7450').lerp(c1.set('#1d1a3a'), v.noche * .8);
    frente.intensity = v.amb * .95; frente.color.set('#fff4e6').lerp(c1.set('#8b95d8'), v.noche * .8); frente.position.x = cam.position.x + 1.5; frente.target.position.set(cam.position.x, .4, 0); frente.target.updateMatrixWorld();
    mHoja.emissiveIntensity = v.brillo; mFila.emissiveIntensity = mSeto.emissiveIntensity = v.brillo * .5; mUva.emissiveIntensity = .08 + v.brillo * 1.1;
    farol.intensity = v.noche * 5.2; farol.position.set(cam.position.x + .1, 1.5, .75);
    mBom.color.set('#d8d2c4').lerp(c1.set('#ffd894'), Math.min(1, v.noche * 3)); mHalo.opacity = v.noche; halos.visible = v.noche > .02;
    sierra.material.color.copy(uC.bajo.value).lerp(uC.alto.value, .62).lerp(c1.set('#5b5f86'), .32 * (1 - v.noche)).multiplyScalar(1 - v.noche * .45);
    loma.material.color.copy(uC.bajo.value).lerp(c1.set('#66774a'), .6).multiplyScalar(1 - v.noche * .72);
    c2.lerpColors(a.tinte, b.tinte, e);
    botes.forEach(({ gr, m }, j) => { const d = Math.min(1, Math.abs(pos - j)); gr.position.z = .3 - d * .42; gr.scale.setScalar(1.06 - d * .1); m.rotation.y = Math.atan2(cam.position.x - gr.position.x, cam.position.z); m.material.color.copy(c2).multiplyScalar(1 - d * (.1 + .5 * v.noche)); });
  }
  let abre = 1;
  function coloca() { cam.position.x = pos * PASO; cielo.position.x = cam.position.x; sierra.position.x = cam.position.x * .82; loma.position.x = cam.position.x * .6; hora(pos); pinta(Math.round(pos)); }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = 30; abre = movil ? .72 : 1; cam.position.set(pos * PASO, .98, movil ? 4.7 : 4.55); cam.rotation.set(-Math.atan2(.18, 4.6), 0, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9, impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), solo = !sinVida() && !lento, reposo = !arrastra && pos === meta && !vel;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - pos) < .0005) pos = meta;
    const w = q ? 0 : (pos - previo) / dt; vel += (w - vel) * (1 - Math.exp(-dt * 6)); if (Math.abs(vel) < .003 || q) vel = 0;
    racimos.forEach(({ g, f }) => { g.rotation.z = lim(-vel * .09, -.16, .16) + (solo ? Math.sin(reloj * 1.1 + f) * .022 : 0); g.rotation.x = solo ? Math.sin(reloj * .8 + f * 2) * .016 : 0; });
    coloca(); if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || vel || solo) despierta(); else antes = 0;
  }
  // si el equipo va justo se quita el vaivén y parte de las sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .3, 190, 430), -.25, N - .75); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(botes.map(k => k.m))[0]; if (t) { const i = t.object.userData.i; if (i === actual && Math.abs(pos - i) < .1) { location.href = 'producto/' + COSAS[i].s + '.html'; return; } meta = i; }
    } else { let f = Math.round(meta); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, 0, N - 1); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = actual; medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
