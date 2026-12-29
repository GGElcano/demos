// Galería con un carril de 48V. Las luminarias son las fotos reales de la casa; la sala está modelada.
// Cada haz se abre lo que mide el archivo fotométrico (.ldt) de esa luminaria.
const FOCOS = [
  { f: 'semiesfera', s: 'semiesfera-marko', n: 'Semiesfera Marko', d: '8W, 745 lm, carril de 48V', a: [[15], [24], [38]], ancho: .74, boca: [.61, .74], mira: [.42, 1.4] },
  { f: 'proyector', s: 'proyector-marko', n: 'Proyector Marko', d: '7W, 400 lm, carril de 48V', a: [[15], [24], [38]], ancho: .8, boca: [.44, .86], mira: [.3, 1.18] },
  { f: 'colgante', s: 'esfera-colgante-marko', n: 'Esfera colgante Marko', d: '8W, 535 lm, carril de 48V', ancho: .78, boca: [.5, .76] },
  { f: 'grille', s: 'lineal-grille-abatible-marko', n: 'Lineal Grille abatible Marko', d: '10W, 945 lm, carril de 48V', a: [[15], [24], [36]], ancho: 1.05, boca: [.5, .8], mira: [0, 1.3], lineal: 1 },
  { f: 'mini', s: 'proyector-mini-marko', n: 'Proyector mini Marko', d: '2W, 157 lm, carril de 48V', a: [[15], [24], [38]], ancho: .86, boca: [.68, .83], mira: [.62, 1.42] },
  { f: 'esfera', s: 'esfera-marko', n: 'Esfera Marko', d: '8W, 535 lm, carril de 48V', ancho: .66, boca: [.5, .56] }
];
// h: grados medidos; cd: intensidad en el eje, con la proporción medida entre los ángulos de cada foco. El proyector de 15º no tiene archivo publicado: va estimado.
const LDT = {semiesfera: [{ h: 8.35, cd: 7.37 }, { h: 13.08, cd: 4.2 }, { h: 14.82, cd: 2.46 }], proyector: [{ h: 5.2, cd: 5.52 }, { h: 8.3, cd: 3.15 }, { h: 15.8, cd: 1.74 }], grille: [{ h: 11.27, cd: 6.45 }, { h: 15.09, cd: 3.77 }, { h: 18.03, cd: 2.83 }], mini: [{ h: 5.33, cd: 4.04 }, { h: 8.81, cd: 2.3 }, { h: 14.11, cd: 1.0 }]};
const EXPO = 2.6; // exposición de la sala
const KELVIN = [['2700K', [1, .64, .27]], ['3000K', [1, .76, .45]]];
const N = FOCOS.length, D = 3.5, YR = 2.72, ZR = 1.45;
const raiz = document.querySelector('[data-gl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = -1, irA = i => pinta(lim(i, 0, N - 1)), alCambiar = () => {};
FOCOS.forEach(f => { f.ia = 1; f.ik = 1; });

let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

function botones(caja, textos, sel, alPulsar) {
  if (caja.children.length !== textos.length) caja.replaceChildren(...textos.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => caja.alPulsar(i)); return b; }));
  caja.alPulsar = alPulsar; textos.forEach((t, i) => { caja.children[i].textContent = t; caja.children[i].setAttribute('aria-pressed', i === sel); });
}
function opciones() {
  const f = FOCOS[actual]; q$('[data-gl-caja-a]').hidden = !f.a;
  if (f.a) botones(q$('[data-gl-a]'), f.a.map(x => x[0] + 'º'), f.ia, i => { f.ia = i; opciones(); alCambiar(); });
  botones(q$('[data-gl-k]'), KELVIN.map(k => k[0]), f.ik, i => { f.ik = i; opciones(); alCambiar(); });
  q$('[data-gl-abre]').textContent = f.a ? 'Con ' + f.a[f.ia][0] + (f.lineal ? 'º, a dos metros cada punto de luz abre ' : 'º, a dos metros el círculo de luz mide ') + Math.round(400 * Math.tan(f.a[f.ia][0] * Math.PI / 360)) + '\u00a0cm.' : 'Reparte la luz en todas direcciones, para el ambiente general.';
}
function pinta(i) {
  if (i === actual) return; actual = i; const f = FOCOS[i];
  q$('[data-gl-nombre]').textContent = f.n; q$('[data-gl-dato]').textContent = f.d; q$('[data-gl-ver]').href = 'producto/' + f.s + '.html';
  q$('[data-gl-paso="-1"]').disabled = i === 0; q$('[data-gl-paso="1"]').disabled = i === N - 1;
  if (!q$('[data-gl-foto]').hidden) { q$('[data-gl-img]').src = 'assets/pieza3d/l-' + f.f + '.webp'; q$('[data-gl-img]').alt = f.n; }
  opciones();
}
pinta(1); // se empieza en el segundo: se puede ir a los dos lados
raiz.querySelectorAll('[data-gl-paso]').forEach(b => b.addEventListener('click', () => irA(actual + +b.dataset.glPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-gl-foto]').hidden = false; irA = i => pinta(lim(i, 0, N - 1)); alCambiar = () => {};
  q$('.gl-txt p').textContent = 'Pasa de un foco a otro y mira cuánto abre cada ángulo.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  // la caída del haz, como la mide un fotómetro: mitad de intensidad en el ángulo del catálogo y sin borde duro
  T.ShaderChunk.lights_pars_begin = T.ShaderChunk.lights_pars_begin.replace('return smoothstep( coneCosine, penumbraCosine, angleCosine );',
    'float t = acos( clamp( angleCosine, -1., 1. ) ), h = acos( penumbraCosine ); return ( exp( -.6931 * pow( t / h, 1.8 ) ) + .012 ) * smoothstep( coneCosine, coneCosine + .12, angleCosine );');
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40);
  S.background = new T.Color('#151412');
  const tex = (c, x = 1, y = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .9, ...o });
  const pon = (g, m, x, y, z, sombra = 3) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(sombra & 1); o.receiveShadow = !!(sombra & 2); S.add(o); return o; };
  S.add(new T.HemisphereLight('#cfd6e2', '#7a6c5e', 1.15));
  await respira();

  // microcemento y suelo: manchas grandes de llana y grano fino
  const cemento = (base, claro, oscuro) => lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const m = lienzo(256, 256, q => { for (let i = 0; i < 240; i++) { q.fillStyle = azar() > .5 ? claro : oscuro; q.globalAlpha = entre(.03, .13); q.save(); q.translate(azar() * 256, azar() * 256); q.rotate(azar() * 3); q.beginPath(); q.ellipse(0, 0, entre(14, 70), entre(4, 20), 0, 0, 7); q.fill(); q.restore(); } });
    g.filter = 'blur(6px)'; g.drawImage(m, -20, -20, w + 40, h + 40); g.filter = 'none';
    for (let i = 0; i < 15000; i++) { g.fillStyle = azar() > .5 ? claro : oscuro; g.globalAlpha = entre(.03, .16); const s = entre(.6, 2); g.fillRect(azar() * w, azar() * h, s, s); } g.globalAlpha = 1;
  });
  const cCem = cemento('#b5afa6', '#d8d3ca', '#8c857b'), tCem = tex(cCem, 1.6, 1.4), tBul = tex(cCem, 1.6, 1.4, false);
  await respira();
  const cSue = cemento('#6f6a64', '#8d8880', '#4b4742'), L = D * (N + 3), cx = D * (N - 1) / 2;
  const suelo = pon(new T.PlaneGeometry(L, 7), M('#fff', { map: tex(cSue, 9, 3), roughness: .62 }), cx, 0, 3.4, 2); suelo.rotation.x = -Math.PI / 2;
  await respira();
  const techo = pon(new T.PlaneGeometry(L, 7), M('#4b4844'), cx, 3.15, 3.4, 0); techo.rotation.x = Math.PI / 2;
  const mCem = M('#fff', { map: tCem, bumpMap: tBul, bumpScale: 1.1 }), panel = (i, m, z = 0) => pon(new T.PlaneGeometry(D, 3.15), m, i * D, 1.575, z, 2);
  for (const i of [-2, -1, 0, 3, N, N + 1]) panel(i, mCem);
  const mOscuro = M('#4a443d'); panel(1, mOscuro, -.06); panel(2, M('#241a12'), -.05); panel(4, M('#c98f70', { bumpMap: tBul, bumpScale: 1.4, map: tCem }));
  panel(5, mOscuro, -.06);

  const O = new T.Object3D(), siembra = (g, m, l) => { const k = new T.InstancedMesh(g, m, l.length), c = new T.Color(); l.forEach((q, i) => { O.position.set(...q.p); O.rotation.set(0, q.g || 0, 0); O.scale.set(...(q.e || [1, 1, 1])); O.updateMatrix(); k.setMatrixAt(i, O.matrix); if (q.c) k.setColorAt(i, c.set(q.c)); }); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; S.add(k); return k; };
  await respira();
  // piedra partida: lajas de verdad, cada una con su fondo, para que la luz rasante saque el relieve
  const roca = new T.BoxGeometry(1, 1, 1, 7, 3, 1); { const p = roca.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > .4) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .5 + (Math.sin(x * 21 + y * 9) * .5 + Math.sin(x * 47 - y * 31)) * .13 * (Math.abs(x) < .49 && Math.abs(y) < .49 ? 1 : -.4)); } roca.computeVertexNormals(); }
  const lajas = (i, tonos) => { const l = []; for (let y = 0; y < 3.15;) { const h = entre(.055, .13); for (let x = -D / 2; x < D / 2 - .01;) { const w = Math.min(entre(.18, .62), D / 2 - x), f = entre(.05, .13); l.push({ p: [i * D + x + w / 2, y + h / 2, f / 2 - .05], e: [w - .006, h - .006, f], c: tonos[azar() * tonos.length | 0] }); x += w; } y += h; } siembra(roca, M('#fff', { roughness: .95 }), l); };
  lajas(1, ['#a3988a', '#b6ab9b', '#8f8578', '#c0b5a4', '#9b8e7e']); await respira();
  lajas(5, ['#c9bda9', '#d6cbb8', '#b9ad99', '#cdbfa8']); await respira();
  // listones de roble
  const cMad = lienzo(256, 1024, (g, w, h) => { g.fillStyle = '#a87647'; g.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { const x = azar() * w; g.strokeStyle = azar() > .45 ? '#6d4524' : '#cf9c67'; g.globalAlpha = entre(.05, .3); g.lineWidth = entre(.6, 3); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + entre(-14, 14), h * .3, x + entre(-14, 14), h * .7, x + entre(-8, 8), h); g.stroke(); } });
  const mMad = M('#fff', { map: tex(cMad), roughness: .6 });
  { const l = [], n = 38; for (let i = 0; i < n; i++) l.push({ p: [2 * D - D / 2 + (i + .5) * D / n, 1.575, .015], c: ['#ffffff', '#efe2d2', '#e4d2bd', '#f7eee2'][azar() * 4 | 0] }); siembra(new T.BoxGeometry(.056, 3.15, .085), mMad, l); }
  // cantos entre un paño y otro
  for (let i = 0; i < N - 1; i++) pon(new T.BoxGeometry(.05, 3.15, .16), M('#2b2825'), (i + .5) * D, 1.575, .03);
  await respira();

  // cuadros: fotos de proyectos suyos, con marco negro y paspartú
  const carga = new T.TextureLoader(), foto = n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const mNegro = M('#171615', { roughness: .5 }), mPas = M('#ece8e0');
  const cuadro = async (n, x, y, w, h) => { const t = await foto(n), k = t.image.width / t.image.height / (w / h); if (k > 1) { t.repeat.x = 1 / k; t.offset.x = (1 - 1 / k) / 2; } else { t.repeat.y = k; t.offset.y = (1 - k) / 2; } pon(new T.BoxGeometry(w + .2, h + .2, .05), mNegro, x, y, .035); pon(new T.PlaneGeometry(w + .16, h + .16), mPas, x, y, .0605, 2); pon(new T.PlaneGeometry(w, h), M('#fff', { map: t, roughness: .7 }), x, y, .062, 2); };
  await cuadro('f-1', .42, 1.42, 1.25, .86); await cuadro('f-2', 4 * D + .62, 1.42, .78, 1.04);
  await respira();
  // cerámica torneada
  const torno = (pts, n = 56) => { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(46).map(p => new T.Vector2(Math.max(p.x, .001), p.y)); return new T.LatheGeometry(c, n); };
  const V = [torno([[0, 0], [.1, .005], [.17, .1], [.19, .22], [.12, .36], [.055, .44], [.05, .52], [.075, .56], [.055, .555], [.035, .5]]), torno([[0, 0], [.07, .005], [.085, .08], [.12, .2], [.13, .3], [.1, .39], [.06, .42], [.045, .4]]), torno([[0, 0], [.06, .004], [.13, .06], [.17, .13], [.165, .145], [.12, .08], [0, .03]]), torno([[0, 0], [.055, .004], [.06, .1], [.05, .3], [.035, .42], [.03, .5], [.042, .53], [.025, .52]])];
  const barro = [M('#d9d0c2', { side: 2, roughness: .75 }), M('#8b5a43', { side: 2 }), M('#39363a', { side: 2, roughness: .45 }), M('#b9b29f', { side: 2 }), M('#6f7a6a', { side: 2, roughness: .6 })];
  // peana con jarrón ante la piedra
  pon(new T.BoxGeometry(.5, .78, .42), M('#cfc8bd', { map: tCem }), D + .3, .39, .46); pon(V[0], barro[0], D + .3, .78, .46).scale.setScalar(1.12);
  // mesa redonda y dos taburetes bajo la esfera colgante
  const mesa = 2 * D, gTapa = torno([[0, 0], [.4, 0], [.52, .012], [.53, .028], [.51, .042], [.4, .045], [0, .045]], 80); pon(gTapa, mMad, mesa, .72, .95); pon(torno([[0, 0], [.27, .005], [.27, .02], [.06, .05], [.035, .2], [.035, .6], [.09, .72], [0, .72]]), mNegro, mesa, 0, .95);
  pon(V[1], barro[4], mesa - .13, .765, .92).scale.setScalar(.72); pon(V[2], barro[0], mesa + .2, .765, 1.02).scale.setScalar(.75);
  for (const s of [-1, 1]) { const x = mesa + s * .86; pon(torno([[0, 0], [.16, 0], [.19, .012], [.19, .035], [.16, .045], [0, .045]]), mMad, x, .44, 1); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .6, p = pon(new T.CylinderGeometry(.013, .011, .45, 10), mNegro, x + Math.cos(a) * .145, .222, 1 + Math.sin(a) * .145); p.rotation.set(Math.sin(a) * .1, 0, -Math.cos(a) * -.1); } }
  await respira();
  // estantes con piezas bajo el lineal: una tienda pequeña
  for (const [y, w] of [[.62, 2.1], [1.13, 2.1], [1.64, 2.1]]) { pon(new T.BoxGeometry(w, .04, .3), mMad, 3 * D, y, .16); }
  [[-.84, .64, 0, 0, .78], [-.4, .64, 3, 2, .8], [-.12, .64, 3, 1, .62], [.36, .64, 1, 3, .84], [.82, .64, 2, 4, .95], [-.8, 1.15, 2, 1, .9], [-.35, 1.15, 1, 0, .8], [.1, 1.15, 3, 4, .7], [.38, 1.15, 0, 2, .66], [.83, 1.15, 1, 1, .74], [-.78, 1.66, 3, 3, .82], [-.36, 1.66, 0, 4, .68], [.16, 1.66, 2, 0, .95], [.55, 1.66, 3, 2, .6], [.84, 1.66, 1, 0, .72]].forEach(([x, y, v, b, e]) => pon(V[v], barro[b], 3 * D + x, y, .17).scale.setScalar(e));
  await respira();
  // banco y ánfora alta con ramas bajo la esfera
  const bx = 5 * D; pon(new T.BoxGeometry(1.5, .07, .42), mMad, bx + .1, .43, .6); for (const s of [-1, 1]) pon(new T.BoxGeometry(.07, .4, .38), mMad, bx + .1 + s * .62, .2, .6);
  pon(V[0], barro[1], bx - 1.05, 0, .62).scale.setScalar(1.35);
  for (let i = 0; i < 9; i++) { const a = entre(-.5, .5), z = entre(-.18, .22), h = entre(.7, 1.05), pt = [[0, .7, 0], [a * .25, .7 + h * .45, z * .3], [a * .85, .7 + h, z]].map(p => new T.Vector3(p[0], p[1], p[2])); pon(new T.TubeGeometry(new T.CatmullRomCurve3(pt), 14, .006, 5), M('#8a7050'), bx - 1.05, 0, .62); const c = new T.CatmullRomCurve3(pt); for (let k = 0; k < 7; k++) { const p = c.getPoint(.45 + k * .09), q = pon(new T.SphereGeometry(.028, 10, 8), M('#cdb48b'), bx - 1.05 + p.x + entre(-.03, .03), p.y, .62 + p.z + entre(-.02, .02)); q.scale.y = 1.6; } }
  pon(V[2], barro[2], bx + .45, .465, .6);
  await respira();

  // carril continuo con sus tensores
  pon(new T.BoxGeometry(L, .045, .05), M('#1b1b1c', { roughness: .45 }), cx, YR, ZR, 0);
  for (let i = -3; i <= 2 * N + 2; i++) pon(new T.CylinderGeometry(.004, .004, .42, 6), M('#111'), (i + .5) * D / 2, YR + .23, ZR, 0);

  // luminarias: foto recortada, su luz y su haz
  const brillo = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.18, 'rgba(255,255,255,.5)'); d.addColorStop(.5, 'rgba(255,255,255,.12)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const fotos = await Promise.all(FOCOS.map(f => foto('l-' + f.f)));
  const gCono = new T.CylinderGeometry(.0, 1, 1, 64, 1, true); gCono.translate(0, -.5, 0); gCono.rotateX(-Math.PI / 2); // la punta en el origen y el haz hacia +z
  const conoMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color() }, f: { value: 0 } },
    vertexShader: 'varying vec3 n,v;varying float l;void main(){l=position.z;vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float f;varying vec3 n,v;varying float l;void main(){float b=pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(c*f*b*pow(1.-l,1.7)*smoothstep(0.,.06,l),1.);\n#include <colorspace_fragment>\n}' });
  const luces = FOCOS.map((f, i) => {
    const t = fotos[i], w = f.ancho, h = w * t.image.height / t.image.width, x = i * D, g = new T.PlaneGeometry(w, h); g.translate(0, -h / 2, 0);
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false })); o.position.set(x, YR + .024, ZR + .03); o.renderOrder = 6; o.userData.i = i; S.add(o);
    const bx = x + (f.boca[0] - .5) * w, by = YR + .024 - f.boca[1] * h, k = { f, o, i, on: 0, h: .1, col: new T.Color(1, 1, 1), cd: 1, u: {} };
    k.bri = new T.Sprite(new T.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })); k.bri.position.set(bx, by, ZR + .05); k.bri.renderOrder = 7; S.add(k.bri);
    if (f.a) {
      const l = k.l = new T.SpotLight('#fff', 1, 0, 1.02, .5, 2); l.position.set(bx, by, ZR); l.target.position.set(x + f.mira[0], f.mira[1], 0); l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .3; l.shadow.camera.far = 7; l.shadow.bias = -.0012; l.shadow.normalBias = .015; l.shadow.radius = 4; S.add(l, l.target);
      k.ls = [l]; if (f.lineal) for (const s of [-1, 1]) { const q = l.clone(); q.target = l.target.clone(); q.position.x += s * .32; q.target.position.x += s * .32; q.shadow.mapSize.set(512, 512); S.add(q, q.target); k.ls.push(q); }
      k.largo = l.position.distanceTo(l.target.position) * .97; const m = conoMat(); k.conos = (f.lineal ? [-.36, -.18, 0, .18, .36] : [0]).map(d => { const c = new T.Mesh(gCono, m); c.position.copy(l.position); c.position.x += d; c.lookAt(l.target.position.x + d, l.target.position.y, 0); c.renderOrder = 5; S.add(c); return c; });
      k.bri.scale.setScalar(f.lineal ? .5 : .42);
    } else {
      const l = k.l = new T.PointLight('#fff', 1, 9, 2); l.position.set(bx, by, ZR); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .02; l.shadow.radius = 5; S.add(l); k.bri.scale.setScalar(1.7);
    }
    return k;
  });
  await respira();

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false, vivas = true;
  const c1 = new T.Color(), blanco = new T.Color('#fff'), apag = new T.Color('#77746f');
  function coloca(dt) {
    cam.position.x = pos * D; cam.lookAt(pos * D, movil ? 1.5 : 1.42, 0); vivas = false; const q = quieto() || dt < 0;
    for (const k of luces) {
      const f = k.f, a = f.a && LDT[f.f][f.ia], mira = suave(1.05, .35, Math.abs(pos - k.i)), v = q ? 1 : 1 - Math.exp(-dt * 6);
      const on = .16 + .84 * mira, h = a ? a.h * Math.PI / 180 : 0, cd = a ? a.cd : 1; c1.setRGB(...KELVIN[f.ik][1]);
      k.on += (on - k.on) * v; k.h += (h - k.h) * v; k.cd += (cd - k.cd) * v; k.col.lerp(c1, v);
      if (Math.abs(on - k.on) + Math.abs(h - k.h) + Math.abs(cd - k.cd) * .1 + Math.abs(k.col.g - c1.g) + Math.abs(k.col.b - c1.b) > .002) vivas = true;
      (k.ls || [k.l]).forEach(l => l.color.copy(k.col));
      if (a) {
        k.ls.forEach(l => { l.penumbra = 1 - k.h / l.angle; l.intensity = k.cd * k.on * EXPO / k.ls.length; }); // intensidad en el eje
        const R = Math.tan(k.h) * k.largo * 1.15; k.conos.forEach(c => c.scale.set(R, R, k.largo)); const u = k.conos[0].material.uniforms; u.c.value.copy(k.col); u.f.value = (f.lineal ? .12 : .34) * k.on * k.on;
        k.bri.material.color.copy(k.col); k.bri.material.opacity = .95 * k.on;
      } else { k.l.intensity = 7.5 * k.on; k.o.material.color.copy(apag).lerp(blanco, k.on); k.o.material.color.g *= 1 - (1 - k.col.g) * .38 * k.on; k.o.material.color.b *= 1 - (1 - k.col.b) * .5 * k.on; k.bri.material.color.copy(k.col); k.bri.material.opacity = .42 * k.on; }
    }
    pinta(lim(Math.round(pos), 0, N - 1));
  }
  let movil = false;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = 30; cam.position.set(pos * D, 1.62, movil ? 6.6 : 6.9); cam.setViewOffset(w, h, movil ? 0 : -w * .17, -h * (movil ? .02 : .075), w, h);
    cam.updateProjectionMatrix(); coloca(.0001); antes = 0; if (visible) { r.render(S, cam); despierta(); }
  }
  function cuadroVivo(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016; antes = ms; const dt = Math.min(.1, real); mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 18 : 4.2))); if (Math.abs(meta - pos) < .0004) pos = meta;
    coloca(dt); r.render(S, cam); if (pos !== meta || vivas) despierta(); else antes = 0;
  }
  // Si el equipo va justo baja algo la resolución, nunca de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) { if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadroVivo); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); }; alCambiar = despierta;

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; let m = m0 - (e.clientX - x0) / lim(escena.clientWidth * .55, 230, 720); if (m < 0) m *= .3; if (m > N - 1) m = N - 1 + (m - N + 1) * .3; meta = m; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); meta = Math.round(m0);
      const t = rayo.intersectObjects(luces.map(k => k.o))[0]; if (t) { if (t.object.userData.i === actual) { location.href = 'producto/' + FOCOS[actual].s + '.html'; return; } meta = t.object.userData.i; }
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === Math.round(m0)) f -= Math.sign(dx); meta = f; }
    meta = lim(meta, 0, N - 1); despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pos = meta = Math.max(0, actual); coloca(-1); if (!sinVida()) for (const k of luces) k.on = 0; // al llegar, los focos se encienden
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
