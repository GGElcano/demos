// Línea de envasado: abajo pasan los frascos de vidrio y arriba las tapas. Cuando coinciden dos que encajan, la tapa baja y se enrosca.
// Frascos y tapas son las fotos reales de la tienda, a la escala que da su rosca de 28 mm; solo la máquina y la pared están modeladas.
import { FRASCOS, TAPAS } from './datos.js';
const ORDEN = ['pulverizadora', 'dosificadora', 'cuentagotas', 'goteador', 'rosca'], N = 5, COPIAS = 3, SF = 1.8, ST = 1.3, CUELLO = .5;
const raiz = document.querySelector('[data-lv]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto'); // el botón «Reducir animaciones»: todo al instante
const sinVida = () => mqQuieto.matches || quieto(); // también el ajuste del sistema: nada se mueve por su cuenta
let ultimo = 0; // se monta a trozos cortos para no parar la página
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = (i, n = N) => ((i % n) + n) % n, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const euro = v => v.toFixed(2).replace('.', ',') + ' €';
let af = 0, at = 0, irF = i => pinta(i, at), irT = i => pinta(af, i);
const tapaDe = (f, t) => TAPAS[ORDEN[t] === 'cuentagotas' ? (FRASCOS[f].ml === 30 ? 'cuentagotas30' : 'cuentagotas60') : ORDEN[t]];
const encaja = (f, t) => ORDEN[t] !== 'cuentagotas' || FRASCOS[f].ml <= 100; // su tienda la vende para 30 ml y para 60 y 100 ml

function pinta(f, t, fuerza) {
  f = mod(f); t = mod(t); if (f === af && t === at && !fuerza) return; af = f; at = t;
  const F = FRASCOS[f], C = tapaDe(f, t), va = encaja(f, t);
  q$('[data-lv-precio]').textContent = va ? euro(F.p + C.p) : 'Esta no encaja';
  q$('[data-lv-det]').textContent = va ? 'Frasco ' + euro(F.p) + ' y tapa ' + euro(C.p) : 'La cuentagotas es para frascos de 30, 60 y 100 ml. Elige otra tapa u otro tamaño.';
  q$('[data-lv-vf]').href = 'producto/' + F.s + '.html'; q$('[data-lv-vt]').href = 'producto/' + C.s + '.html';
  q$('[data-lv-anadir]').disabled = !va;
  for (const [b, d] of [['[data-lv-bf]', F], ['[data-lv-bt]', C]]) Object.assign(q$(b).dataset, { s: d.s, n: d.n, p: d.p, img: d.i });
  raiz.querySelectorAll('[data-lv-f]').forEach((x, k) => x.setAttribute('aria-pressed', k === f));
  raiz.querySelectorAll('[data-lv-t]').forEach((x, k) => x.setAttribute('aria-pressed', k === t));
}
pinta(0, 0, true);
raiz.querySelectorAll('[data-lv-f]').forEach(b => b.addEventListener('click', () => irF(+b.dataset.lvF)));
raiz.querySelectorAll('[data-lv-t]').forEach(b => b.addEventListener('click', () => irT(+b.dataset.lvT)));
q$('[data-lv-anadir]').addEventListener('click', () => { q$('[data-lv-bf]').click(); q$('[data-lv-bt]').click(); });
escena.addEventListener('keydown', e => {
  const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key], y = { ArrowUp: 1, ArrowDown: -1 }[e.key];
  if (x) { e.preventDefault(); irF(mod(af + x)); } else if (y) { e.preventDefault(); irT(mod(at + y)); }
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-lv-foto]').hidden = false; irF = i => pinta(i, at); irT = i => pinta(af, i);
  q$('.lv-txt p').textContent = 'Elige el tamaño del frasco y cómo sale el líquido, y mira si encajan y cuánto cuestan juntos.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 5; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 60); S.background = new T.Color('#07424a');
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

  await respira();
  // reflejos: un estudio con dos ventanas de luz
  {
    const E = new T.Scene(), caja = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#2b5f66', side: T.BackSide })); E.add(caja);
    const luz = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color('#fff').multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    luz(-8, 4, 5, 5, 12, 7); luz(8, 2, 6, 2, 12, 3.4); luz(0, 9, 2, 12, 3, 4); luz(0, -9, 0, 20, 20, .18);
    const P = new T.PMREMGenerator(r); S.environment = P.fromScene(E, .03).texture; S.environmentIntensity = .62; P.dispose();
  }
  const PX = f => CUELLO / f.cuello, alto = f => f.h * PX(f), YC = Math.max(...FRASCOS.map(alto)) + .32, ALZA = 1.34; // YC: la altura a la que quedan todas las bocas

  await respira();
  // pared de azulejo biselado
  const LA = 256, HA = 128;
  const color = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#0d5a63'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h / HA; y++) for (let x = -1; x < w / LA; x++) { const c = `hsl(${184 + ((x + 4) * 7 + y * 13) % 5},${66 + ((x + 4) * 5 + y * 3) % 8}%,${28 + ((x + 5) % 4 * 3 + y * 5) % 6}%)`; g.fillStyle = c; g.fillRect(x * LA + (y % 2) * LA / 2 + 3, y * HA + 3, LA - 6, HA - 6); if (x < 0) g.fillRect(w - LA + (y % 2) * LA / 2 + 3, y * HA + 3, LA - 6, HA - 6); }
  });
  const relieve = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h / HA; y++) for (let x = -1; x <= w / LA; x++) for (let k = 0; k < 9; k++) { const v = 60 + k * 22; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x * LA + (y % 2) * LA / 2 + 3 + k, y * HA + 3 + k, LA - 6 - k * 2, HA - 6 - k * 2); }
  });
  await respira();
  const tc = tex(color), tr = tex(relieve, false); for (const t of [tc, tr]) t.repeat.set(9, 5.5);
  const pared = new T.Mesh(new T.PlaneGeometry(30, 18.4), new T.MeshPhysicalMaterial({ map: tc, bumpMap: tr, bumpScale: 3.2, roughness: .26, clearcoat: .5, clearcoatRoughness: .12, envMapIntensity: .75 }));
  pared.position.set(0, YC - 1, -2.1); pared.receiveShadow = true; S.add(pared);

  await respira();
  // luces
  S.add(new T.HemisphereLight('#e6fbff', '#0a3a40', .75));
  const sol = new T.DirectionalLight('#fff3df', 2.6); sol.position.set(-5.5, YC + 6, 9); sol.target.position.set(.4, YC - 1, -1); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 26 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 6; S.add(sol, sol.target);
  const foco = new T.SpotLight('#fff', 60, 16, .42, 1, 1.6); foco.position.set(.2, YC + 4.4, 5.4); foco.target.position.set(0, YC - .6, -2.1); S.add(foco, foco.target);

  const cromo = new T.MeshStandardMaterial({ color: '#dfe6e8', metalness: 1, roughness: .16, envMapIntensity: 1.5 }), goma = new T.MeshStandardMaterial({ color: '#12292d', roughness: .75 });
  const losa = new T.MeshPhysicalMaterial({ color: '#eef4f4', roughness: .32, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .8 });
  const pon = (g, m, x, y, z, s = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = s; o.receiveShadow = true; S.add(o); return o; };

  await respira();
  // cinta de abajo, con su canto de acero, y barra de la que cuelgan las tapas
  const tCinta = tex(lienzo(512, 64, (g, w, h) => { g.fillStyle = '#17363b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(i * 32, 0, 2, h); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(i * 32 + 2, 0, 3, h); } })); tCinta.repeat.set(12, 1);
  pon(new T.BoxGeometry(30, .1, 2.5), new T.MeshStandardMaterial({ map: tCinta, roughness: .7 }), 0, -.05, 0);
  for (const y of [-.02, -.42]) { const c = pon(new T.CylinderGeometry(.06, .06, 30, 20), cromo, 0, y, 1.3); c.rotation.z = Math.PI / 2; }
  pon(new T.BoxGeometry(30, .4, .06), new T.MeshStandardMaterial({ color: '#b9c8ca', metalness: .9, roughness: .34 }), 0, -.22, 1.26);
  const YB = YC + ALZA + 1.16, barra = pon(new T.CylinderGeometry(.055, .055, 30, 24), cromo, 0, YB, -.36); barra.rotation.z = Math.PI / 2;

  await respira();
  // frascos: foto recortada, algo curvada, sobre un pie de loza que deja todas las bocas a la misma altura
  const carga = new T.TextureLoader(), trae = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  const claves = Object.keys(TAPAS), [tf, tt, tcap] = await Promise.all([Promise.all(FRASCOS.map(f => trae('f-' + f.ml))), Promise.all(claves.map(k => trae('t-' + k))), Promise.all(claves.map(k => trae('c-' + k)))]);
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 63); d.addColorStop(0, 'rgba(60,24,0,.85)'); d.addColorStop(.6, 'rgba(70,34,4,.42)'); d.addColorStop(1, 'rgba(70,40,10,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const sombraDe = t => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
  const basico = (t, o = {}) => new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide, ...o });
  const frascos = [], tapas = [], tocables = [];
  const modelos = FRASCOS.map((f, i) => {
    const e = PX(f), w = f.w * e, h = f.h * e, g = new T.PlaneGeometry(w, h, 18, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (w / 2); p.setZ(k, (1 - u * u) * w * .1); }
    g.translate((f.w / 2 - f.cx) * e, -h / 2, 0); const R = w * .5 + .1, H = YC - h;
    const perfil = [[R, -H], [R, -.05], [R - .015, -.015], [R - .05, 0], [0, 0]].map(v => new T.Vector2(Math.max(v[0], 0), v[1]));
    const letra = tex(lienzo(512, 160, (c, W, A) => { c.fillStyle = '#0b4b54'; c.font = '600 104px Outfit,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.ml === 1000 ? '1 litro' : f.ml + ' ml', W / 2, A / 2 + 6); }));
    const aw = Math.min(R * 1.25, .95), gl = new T.CylinderGeometry(R + .004, R + .004, aw * 160 / 512, 24, 1, true, -aw / R / 2, aw / R);
    return { g, m: basico(tf[i]), d: sombraDe(tf[i]), pie: new T.LatheGeometry(perfil, 56), letra: new T.MeshBasicMaterial({ map: letra, transparent: true, color: '#cfe0e0' }), gl, R, h, w };
  });
  await respira();
  for (let i = 0; i < N * COPIAS; i++) {
    const m = modelos[i % N], G = new T.Group(), b = new T.Mesh(m.g, m.m); b.position.y = YC; b.castShadow = true; b.customDepthMaterial = m.d; b.renderOrder = 3; b.userData = { f: i }; G.add(b); tocables.push(b);
    const pie = new T.Mesh(m.pie, losa); pie.position.y = YC - m.h - .004; pie.castShadow = pie.receiveShadow = true; G.add(pie);
    if (YC - m.h > .6) { const l = new T.Mesh(m.gl, m.letra); l.position.y = YC - m.h - .3; l.renderOrder = 1; G.add(l); }
    const s = new T.Mesh(new T.PlaneGeometry(m.w * 1.25, m.w * .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, YC - m.h + .006, .05); s.renderOrder = 2; G.add(s);
    S.add(G); frascos.push({ G, i });
  }

  await respira();
  // tapas: la foto entera va detrás del frasco y la caperuza delante, así la caña entra por la boca; dentro del vidrio se adivina
  const LARGO = 1.12, uFondo = { value: 0 }; // la foto de la caña llega cortada: se enseña este largo
  const corta = (extra, largo) => sh => {
    sh.uniforms.uFondo = uFondo; sh.vertexShader = 'varying float vY; varying float vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position.y; vY = (modelMatrix * vec4(position, 1.)).y;');
    sh.fragmentShader = 'varying float vY; varying float vL; uniform float uFondo;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (vL < -' + largo.toFixed(2) + ') discard;' + (extra ? ' if (vY > ' + (YC - .16).toFixed(3) + ' || vY < uFondo) discard; diffuseColor.a *= .34;' : ''));
  };
  const hechas = {}; claves.forEach((k, i) => {
    const c = TAPAS[k], e = .6 / c.collar, w = c.w * e, h = c.h * e, g = new T.PlaneGeometry(w, h); g.translate((c.w / 2 - c.cx) * e, c.boca * e - h / 2, 0);
    const a = basico(tt[i], { color: '#f3f8f7' }), b = basico(tcap[i], { color: '#f3f8f7' }), v = basico(tt[i], { color: '#ffd9a0', depthWrite: false }); const lg = k.startsWith('cuenta') ? 3 : LARGO; a.onBeforeCompile = corta(false, lg); v.onBeforeCompile = corta(true, lg); v.customProgramCacheKey = () => 'dentro' + lg; a.customProgramCacheKey = () => 'fuera' + lg;
    hechas[k] = { g, a, b, v, d: sombraDe(tcap[i]), larga: c.larga };
  });
  const aro = new T.TorusGeometry(.345, .024, 12, 40, Math.PI), varilla = new T.CylinderGeometry(.022, .022, 6, 12), taco = new T.SphereGeometry(.045, 16, 12), carro = new T.CylinderGeometry(.1, .1, .26, 24); aro.rotateX(-Math.PI / 2); varilla.translate(0, 3, 0); carro.rotateZ(Math.PI / 2);
  await respira();
  for (let i = 0; i < N * COPIAS; i++) {
    const G = new T.Group(), cuelga = new T.Group(), t = ORDEN[i % N], vs = t === 'cuentagotas' ? ['cuentagotas30', 'cuentagotas60'] : [t]; G.add(cuelga);
    const V = vs.map(k => { const H = hechas[k], q = new T.Group(), a = new T.Mesh(H.g, H.a), b = new T.Mesh(H.g, H.b), v = new T.Mesh(H.g, H.v); a.position.z = -.06; a.renderOrder = 2; b.position.z = .24; b.renderOrder = 6; v.position.z = .22; v.renderOrder = 5; b.castShadow = true; b.customDepthMaterial = H.d; b.userData = { t: i }; v.visible = H.larga; q.add(a, b, v); cuelga.add(q); tocables.push(b); return q; });
    const A = new T.Mesh(aro, cromo); A.position.set(0, .2, 0); A.castShadow = true; const vr = new T.Mesh(varilla, cromo); vr.position.set(0, .2, -.345); vr.castShadow = true;
    const t1 = new T.Mesh(taco, goma), t2 = new T.Mesh(taco, goma); t1.position.set(-.345, .2, 0); t2.position.set(.345, .2, 0); cuelga.add(A, vr, t1, t2);
    const ca = new T.Mesh(carro, goma); ca.position.set(0, YB, -.36); ca.castShadow = true; G.add(ca); S.add(G); tapas.push({ G, cuelga, V, i, pinza: [t1, t2], A });
  }

  // posiciones: pf y pt, qué frasco y qué tapa hay en el centro; c, cuánto ha bajado la tapa
  let pf = 0, mf = 0, pt = 0, mt = 0, vf = 0, vt = 0, c = 0, arrastra = '', visible = false, pide = 0, antes = 0, lento = false, W = 1, Hh = 1, movil = false;
  const L = N * COPIAS, cerca = (i, p) => mod(i - p + L / 2, L) - L / 2;
  const valor = (p, f) => { const a = Math.floor(p), u = p - a; return f(FRASCOS[mod(a)]) * (1 - suave(0, 1, u)) + f(FRASCOS[mod(a + 1)]) * suave(0, 1, u); };
  const asiento = f => f.tope * PX(f);
  function coloca() {
    for (const { G, i } of frascos) { const d = cerca(i, pf), x = d * SF; G.visible = Math.abs(x) < 8.5; G.position.x = x; }
    const fi = mod(Math.round(pf)), baja = c * c * (3 - 2 * c), hb = valor(pf, alto); uFondo.value = YC - alto(FRASCOS[fi]) + .16;
    for (const { G, cuelga, V, i, pinza, A } of tapas) {
      const d = cerca(i, pt), x = d * ST, eje = Math.abs(d) < .5, b = eje ? baja : 0; G.visible = Math.abs(x) < 8.5; G.position.x = x;
      cuelga.position.y = YC + ALZA * (1 - b) - asiento(FRASCOS[fi]) * b; cuelga.rotation.z = eje && b > .02 ? 0 : lim(vt * .05, -.13, .13);
      if (V.length > 1) { V[0].visible = FRASCOS[fi].ml === 30; V[1].visible = !V[0].visible; }
      const giro = eje ? Math.sin(b * 26) * Math.sin(b * Math.PI) : 0; for (const v of V) { v.scale.x = 1 - Math.abs(giro) * .05; v.rotation.y = giro * .16; } // al enroscar
      const abre = eje ? suave(.9, 1, c) * .05 : 0; pinza[0].position.x = -.345 - abre; pinza[1].position.x = .345 + abre; A.scale.x = 1 + abre * 2.6;
    }
    // la cámara se acerca a los frascos pequeños
    const techo = YC + ALZA + (movil ? 1.42 : 1.75), suelo = YC - hb - .72, k = Math.tan(cam.fov * Math.PI / 360), D = (techo - suelo) / 2 / k, m = (techo + suelo) / 2;
    cam.position.set(0, m + D * .035, D); cam.lookAt(0, m, 0);
    pinta(Math.round(arrastra === 'f' ? pf : mf), Math.round(arrastra === 't' ? pt : mt)); // lo elegido manda, aunque la línea aún se esté moviendo
  }
  function medida() {
    W = escena.clientWidth; Hh = escena.clientHeight; if (!W || !Hh) return; r.setSize(W, Hh, false); cam.aspect = W / Hh; movil = innerWidth <= 860;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(W, Hh, -W * .17, 0, W, Hh); cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam); despierta();
  }
  let impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.05, real), q = quieto(); antes = ms; mideRitmo(real);
    const suelta = 1 - suave(.05, .4, c), af0 = pf, at0 = pt; // primero sube la tapa y luego se mueve la línea
    pf += (mf - pf) * (q ? 1 : (1 - Math.exp(-dt * (arrastra === 'f' ? 18 : 5.4))) * suelta); if (Math.abs(mf - pf) < .0006) pf = mf;
    pt += (mt - pt) * (q ? 1 : (1 - Math.exp(-dt * (arrastra === 't' ? 18 : 5.4))) * suelta); if (Math.abs(mt - pt) < .0006) pt = mt;
    vf += ((pf - af0) / dt - vf) * (1 - Math.exp(-dt * 9)); vt += (q ? 0 : ((pt - at0) / dt - vt)) * (1 - Math.exp(-dt * 6)); if (Math.abs(vt) < .004 || q) vt = 0;
    const listo = !arrastra && Math.abs(mf - pf) < .015 && Math.abs(mt - pt) < .015 && encaja(mod(Math.round(mf)), mod(Math.round(mt))), mc = listo ? 1 : 0;
    c = q ? mc : lim(c + Math.sign(mc - c) * dt * (mc ? 1.25 : 5), 0, 1); if (Math.abs(mc - c) < .001) c = mc;
    coloca(); impar = !impar; const sigue = pf !== mf || pt !== mt || c !== mc || vt; if (!lento || impar || !sigue) r.shadowMap.needsUpdate = true;
    r.render(S, cam); if (sigue || arrastra) despierta(); else antes = 0; // en reposo no gasta nada
  }
  // Si el equipo va justo, la mitad de sombras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  const corto = (i, m) => { const b = Math.round(m); let d = mod(i - mod(b)); if (d > N / 2) d -= N; return b + d; };
  irF = i => { mf = corto(i, mf); despierta(); }; irT = i => { mt = corto(i, mt); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2(), v3 = new T.Vector3();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; const b = escena.getBoundingClientRect(), raya = (1 - v3.set(0, YC + .1, 0).project(cam).y) / 2; // por encima de las bocas se mueven las tapas; por debajo, los frascos
    arrastra = (e.clientY - b.top) / b.height < raya ? 't' : 'f'; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0;
    if (arrastra === 'f') mf = m0 = pf; else mt = m0 = pt; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  const pone = v => { if (arrastra === 'f') mf = v; else mt = v; };
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    const u = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / Hh; pone(m0 - (e.clientX - x0) * u / (arrastra === 'f' ? SF : ST)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; const dx = e.clientX - x0, m = arrastra === 'f' ? mf : mt; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { // un toque trae al centro lo que se toca
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); pone(Math.round(m0));
      const t = rayo.intersectObjects(tocables).find(o => o.object.parent.visible); if (t) { const d = t.object.userData; if (d.f !== undefined) mf = Math.round(pf + cerca(d.f, pf)); else mt = Math.round(pt + cerca(d.t, pt)); }
    } else { let f = Math.round(m + (performance.now() - ut < 90 ? lim(-vx * .4, -1, 1) : 0)); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); pone(f); }
    arrastra = ''; despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pf = mf = af; pt = mt = at; if (sinVida()) c = encaja(af, at) ? 1 : 0; // al llegar, la primera tapa baja y se enrosca
  await document.fonts.load('600 100px Outfit').catch(() => 0);
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
