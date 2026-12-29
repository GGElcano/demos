// Un álbum de scrap abierto sobre la mesa de trabajo: cada hoja es un papel de verdad de la tienda (su foto) y se pasa arrastrando.
// Los adornos que se ponen en pie son fotos de los recortables; solo la mesa, las tapas y los útiles están modelados.
import { COLES } from './hojas.js';
const N = COLES.length, INI = 2;
const raiz = document.querySelector('[data-al]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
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
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let actual = INI, irA = i => pinta(i);
function pinta(i) {
  i = lim(i, 0, N - 1); if (i === actual) return; actual = i; const c = COLES[i];
  q$('[data-al-nombre]').textContent = c.n; q$('[data-al-precio]').textContent = c.p; q$('[data-al-marca]').textContent = c.m;
  q$('[data-al-ver]').href = 'producto/' + c.s + '.html';
  if (!q$('[data-al-foto]').hidden) raiz.querySelectorAll('[data-al-foto] img').forEach((im, k) => { im.src = 'assets/pieza3d/h-' + c.f + '-' + 'ab'[k] + '.webp'; im.alt = 'Papel de la colección ' + c.n; });
  raiz.querySelectorAll('[data-al-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
raiz.querySelectorAll('[data-al-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.alIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-al-foto]').hidden = false; irA = pinta;
  q$('.al-txt p').textContent = 'Elige una colección y mira sus papeles.';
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
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#f4b3c0');
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o);
  const malla = (g, m, x = 0, y = 0, z = 0, s = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = s; o.receiveShadow = true; S.add(o); return o; };
  await respira();

  // luz de estudio: ventana a la izquierda y techo blanco; un entorno pequeño da brillo a los metales y al raso
  { const E = new T.Scene(); E.background = new T.Color('#c9a3ae'); const p = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    p(5, 5, -5, 5, 2, '#fff6ec', 5); p(8, 3, 2, 7, -3, '#ffffff', 2.4); p(3, 4, 6, 2, 3, '#ffe1ea', 1.4); p(14, 14, 0, -4, 0, '#8d5c69', .7);
    const g = new T.PMREMGenerator(r); S.environment = g.fromScene(E, .03).texture; S.environmentIntensity = .42; g.dispose(); }
  await respira();
  S.add(new T.HemisphereLight('#ffffff', '#f1dfe2', 1.0));
  const sol = new T.DirectionalLight('#fff8f0', 2.1); sol.position.set(-4.2, 6.4, 2.2); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4.4, right: 4.4, top: 3.6, bottom: -3.6, near: 1, far: 15 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .012; sol.shadow.radius = 5; S.add(sol, sol.target);

  // mesa pintada de rosa, con veta y roces
  const mesa = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f0b6c6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const y = azar() * h, x = azar() * w, l = entre(120, 700); g.strokeStyle = azar() > .5 ? `rgba(255,232,238,${entre(.03, .12)})` : `rgba(190,104,128,${entre(.02, .06)})`; g.lineWidth = entre(.6, 2.6); for (const o of [0, -w]) { g.beginPath(); g.moveTo(x + o, y); g.bezierCurveTo(x + o + l * .3, y + entre(-3, 3), x + o + l * .6, y + entre(-3, 3), x + o + l, y); g.stroke(); } }
    for (let i = 0; i < 4; i++) { const y = i * h / 4; g.fillStyle = 'rgba(140,66,90,.3)'; g.fillRect(0, y, w, 2.5); g.fillStyle = 'rgba(255,240,244,.5)'; g.fillRect(0, y + 2.5, w, 2); }
  });
  await respira();
  const tm = tex(mesa, 5, 5); malla(new T.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), std({ map: tm, roughness: .72 }), 0, 0, 0, false);
  await respira();

  // base de corte con su cuadrícula
  const MW = 5.3, MH = 3.3;
  const base = lienzo(2048, 1275, (g, w, h) => {
    g.fillStyle = '#35363d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.06)'; g.fillRect(azar() * w, azar() * h, 2, 2); }
    const u = w / 53, mx = 1.5 * u, my = 1.5 * u, nx = 50, ny = 30;
    for (let i = 0; i <= nx; i++) { g.fillStyle = `rgba(246,205,218,${i % 5 ? .16 : .5})`; g.fillRect(mx + i * u - 1, my, i % 5 ? 1.4 : 2.4, ny * u); }
    for (let i = 0; i <= ny; i++) { g.fillStyle = `rgba(246,205,218,${i % 5 ? .16 : .5})`; g.fillRect(mx, my + i * u - 1, nx * u, i % 5 ? 1.4 : 2.4); }
    g.fillStyle = 'rgba(250,220,230,.85)'; g.font = '500 25px Figtree,sans-serif'; g.textAlign = 'center';
    for (let i = 0; i <= nx; i += 5) g.fillText(i, mx + i * u, my + ny * u + 32);
  });
  await respira();
  const placa = (w, d, h, rad, bis = .012) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + rad, -y); s.lineTo(x - rad, -y); s.quadraticCurveTo(x, -y, x, -y + rad); s.lineTo(x, y - rad); s.quadraticCurveTo(x, y, x - rad, y); s.lineTo(-x + rad, y); s.quadraticCurveTo(-x, y, -x, y - rad); s.lineTo(-x, -y + rad); s.quadraticCurveTo(-x, -y, -x + rad, -y);
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, h - 2 * bis), bevelEnabled: true, bevelThickness: bis, bevelSize: bis, bevelOffset: -bis, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, bis); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, .5 - p.getZ(i) / d); return g; };
  malla(placa(MW, MH, .035, .09), std({ map: tex(base), roughness: .82 }), 0, 0, .02);
  await respira();

  // tapas del álbum: rayas blancas y negras de acuarela, como el de su logotipo
  const Y0 = .035, GT = .06, L = 2, FH = .021, n = N - 1;
  const rayas = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, w, h); const k = 13, a = h / k;
    for (let i = 0; i < k; i += 2) for (let j = 0; j < 7; j++) { g.fillStyle = `rgba(34,36,44,${j ? .22 : .8})`; g.beginPath(); g.moveTo(0, i * a + entre(-2, 3)); for (let x = 0; x <= w; x += 64) g.lineTo(x, i * a + entre(-2.5, 2.5) + j * 2); for (let x = w; x >= 0; x -= 64) g.lineTo(x, (i + 1) * a + entre(-2.5, 2.5) - j * 3); g.fill(); }
  });
  const mt = std({ map: tex(rayas), roughness: .6 }), VUELO = .1;
  for (const s of [-1, 1]) malla(placa(L + VUELO, L + VUELO * 2, GT, .05, .014), mt, s * (L + VUELO) / 2 + s * .02, Y0, 0);
  malla(placa(.34, L + VUELO * 2, .03, .02, .008), std({ color: '#26272d', roughness: .55 }), 0, Y0 - .002, 0);
  await respira();

  // hojas. Cada una es una lámina con cuerpo que se dobla: cara, dorso y canto comparten la misma curva
  const carga = new T.TextureLoader();
  const foto = f => carga.loadAsync(new URL('./' + f, import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; });
  const caras = await Promise.all(COLES.flatMap(c => [foto('h-' + c.f + '-a.webp'), foto('h-' + c.f + '-b.webp')]));
  await respira();
  const papel = t => std({ map: t, roughness: .93, envMapIntensity: .5 });
  const M = 30, canto = std({ color: '#f6efe4', roughness: 1, side: T.DoubleSide }), W = L - .06, H2 = L / 2, X0 = .05;
  function lamina(arriba, abajo) {
    const nv = (M + 1) * 2, mk = inv => { const g = new T.BufferGeometry(), uv = new Float32Array(nv * 2), ix = []; for (let i = 0; i <= M; i++) { const u = inv ? 1 - i / M : i / M; uv.set([u, 1, u, 0], i * 4); if (i < M) { const a = i * 2; inv ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
    const a = mk(false), b = mk(true), c = new T.BufferGeometry(), ic = [];
    c.setAttribute('position', new T.BufferAttribute(new Float32Array((M + 1) * 12), 3)); c.setAttribute('normal', new T.BufferAttribute(new Float32Array((M + 1) * 12), 3));
    for (let i = 0; i < M; i++) for (const k of [0, 2]) { const p = i * 4 + k; ic.push(p, p + 1, p + 4, p + 1, p + 5, p + 4); } const z = M * 4; ic.push(z, z + 1, z + 2, z + 1, z + 3, z + 2); c.setIndex(ic);
    const ms = [malla(a, arriba), malla(b, abajo), malla(c, canto)]; ms.forEach(m => { m.frustumCulled = false; }); return { a, b, c, x: new Float32Array(M + 1), y: new Float32Array(M + 1), o: new Float32Array(M + 1) };
  }
  // t: 0 en la derecha, 1 en la izquierda; e: hacia dónde va la mano
  function dobla(h, t, y0, e, suelo) {
    const sn = Math.sin(Math.PI * t), ds = W / M; let x = 0, y = y0;
    const lado = Math.cos(Math.PI * t); x = lado * X0; const comba = sn * (-lado * .7 + e * .9 + .55);
    for (let i = 0; i <= M; i++) {
      const s = i / M, a = lim(Math.PI * t + comba * (s - .3) * 1.35, 0, Math.PI); h.o[i] = a; h.x[i] = x; h.y[i] = Math.max(y, suelo); x += Math.cos(a) * ds; y += Math.sin(a) * ds;
    }
    const pa = h.a.attributes, pb = h.b.attributes, pc = h.c.attributes, g = FH * .44;
    for (let i = 0; i <= M; i++) {
      const c = Math.cos(h.o[i]), s = Math.sin(h.o[i]), X = h.x[i], Y = h.y[i], ax = X - s * g, ay = Y + c * g, bx = X + s * g, by = Y - c * g;
      for (const [k, z] of [[0, -H2], [1, H2]]) {
        const v = i * 2 + k; pa.position.setXYZ(v, ax, ay, z); pa.normal.setXYZ(v, -s, c, 0); pb.position.setXYZ(v, bx, by, z); pb.normal.setXYZ(v, s, -c, 0);
        const w = i * 4 + k * 2; pc.position.setXYZ(w, ax, ay, z); pc.position.setXYZ(w + 1, bx, by, z); pc.normal.setXYZ(w, c * .3, .7, z); pc.normal.setXYZ(w + 1, c * .3, .7, z);
      }
    }
    for (const p of [pa, pb, pc]) p.position.needsUpdate = p.normal.needsUpdate = true;
  }
  const YB = Y0 + GT + FH / 2, hojas = [];
  const fijaD = lamina(papel(caras[2 * n + 1]), canto), fijaI = lamina(canto, papel(caras[0]));
  dobla(fijaD, 0, YB, 0, 0); dobla(fijaI, 1, YB, 0, 0);
  for (let i = 0; i < n; i++) { hojas.push(lamina(papel(caras[2 * i + 1]), papel(caras[2 * i + 2]))); await respira(); }

  // anillas de latón
  const laton = std({ color: '#e6bd74', metalness: 1, roughness: .24, envMapIntensity: 2.6 });
  for (const z of [-.72, 0, .72]) { const a = malla(new T.TorusGeometry(.115, .013, 12, 48), laton, 0, YB + n * FH / 2 + .02, z); a.scale.y = 1.05; }
  await respira();

  // adornos que se levantan al abrir cada colección: bisagra en la hoja, la foto en pie
  const adornos = [];
  const tiras = await Promise.all(COLES.flatMap((c, i) => c.a.map(a => foto('r-' + a.f + '.webp').then(t => ({ ...a, i, t })))));
  for (const a of tiras) {
    const al = a.h, an = al * a.t.image.width / a.t.image.height, g = new T.PlaneGeometry(an, al); g.translate(0, al / 2, 0);
    const m = new T.Mesh(g, std({ map: a.t, alphaTest: .45, roughness: .95, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: a.t, emissiveIntensity: .22, envMapIntensity: .4 }));
    m.castShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: a.t, alphaTest: .45, side: T.DoubleSide });
    const G = new T.Group(); G.add(m); S.add(G); adornos.push({ ...a, G, m }); await respira();
  }

  // útiles de la mesa
  const raso = (c) => std({ color: c, roughness: .38, side: T.DoubleSide, envMapIntensity: 1.3 });
  function cinta(ps, ancho, m) {
    const cu = new T.CatmullRomCurve3(ps.map(p => new T.Vector3(...p))), k = 90, P = new Float32Array((k + 1) * 9), I = [];
    for (let i = 0; i <= k; i++) { const p = cu.getPointAt(i / k), t = cu.getTangentAt(i / k), l = Math.hypot(t.x, t.z) || 1, nx = -t.z / l, nz = t.x / l, w = ancho / 2; for (let j = -1; j < 2; j++) P.set([p.x + nx * w * j, p.y + (j ? 0 : .012), p.z + nz * w * j], i * 9 + (j + 1) * 3); if (i < k) for (let j = 0; j < 2; j++) { const a = i * 3 + j; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return malla(g, m);
  }
  const rosa = raso('#ee6f9b');
  cinta([[2.0, Y0 + .03, .1], [2.2, Y0 + .02, .12], [2.42, Y0 + .1, -.02], [2.62, .06, -.34], [2.5, .12, -.66], [2.62, .05, -1.0], [2.9, .03, -1.12]], .15, rosa);
  cinta([[-2.0, Y0 + .03, .1], [-2.2, Y0 + .02, .1], [-2.42, Y0 + .1, -.1], [-2.62, .06, -.42], [-2.5, .12, -.8], [-2.62, .05, -1.2], [-2.95, .03, -1.42]], .15, rosa);
  await respira();
  const motivo = [
    g => { g.fillStyle = '#fff7f4'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ee6f9b'; for (let i = 0; i < 8; i++) for (const y of [16, 48]) { g.beginPath(); g.arc(i * 32 + (y > 20 ? 24 : 8), y, 7, 0, 7); g.fill(); } },
    g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2b2c33'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 16, 64); },
    g => { g.fillStyle = '#7fb5a6'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#f4fbf8'; g.lineWidth = 6; for (const y of [12, 40]) { g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(i * 16, y + (i % 2 ? 14 : 0)); g.stroke(); } }];
  const vueltas = tex(lienzo(256, 256, g => { g.fillStyle = '#f7ece4'; g.fillRect(0, 0, 256, 256); for (let i = 60; i < 128; i += 2.4) { g.strokeStyle = `rgba(170,120,120,${entre(.1, .4)})`; g.beginPath(); g.arc(128, 128, i, 0, 7); g.stroke(); } }));
  const perfil = [[.15, 0], [.27, 0], [.28, .008], [.28, .132], [.27, .14], [.15, .14], [.145, .13], [.145, .01], [.15, 0]].map(p => new T.Vector2(...p));
  const carton = std({ color: '#c79f77', roughness: .95 });
  const rollo = (x, y, z, k, e = 1, giro) => { const G = new T.Group(); const t = tex(lienzo(256, 64, motivo[k]), 5, 1);
    const c = new T.Mesh(new T.CylinderGeometry(.281, .281, .136, 72, 1, true), std({ map: t, roughness: .55 })); c.position.y = .07;
    const l = new T.Mesh(new T.LatheGeometry(perfil, 72), carton), s = new T.Mesh(new T.RingGeometry(.165, .279, 72), std({ map: vueltas, roughness: .8 })); s.rotation.x = -Math.PI / 2; s.position.y = .1405;
    G.add(c, l, s); G.children.forEach(o => { o.castShadow = o.receiveShadow = true; }); G.position.set(x, y, z); G.scale.setScalar(e); if (giro) G.rotation.set(...giro); S.add(G); return G; };
  rollo(1.55, .036, -1.45, 0, 1.05); rollo(2.06, .036, -1.36, 1, .95); rollo(1.78, .182, -1.4, 2, .9, [0, .4, 0]);
  await respira();
  // lápiz
  { const G = new T.Group(), a = (g, m, y) => { const o = new T.Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; G.add(o); };
    a(new T.CylinderGeometry(.036, .036, 1.25, 6), std({ color: '#2b2c33', roughness: .35, flatShading: true }), 0); a(new T.ConeGeometry(.036, .13, 24), std({ color: '#e7c69a', roughness: .8 }), .69); a(new T.ConeGeometry(.0125, .046, 16), std({ color: '#ee6f9b', roughness: .5 }), .733);
    a(new T.CylinderGeometry(.038, .038, .1, 24), laton, -.67); a(new T.CylinderGeometry(.034, .034, .09, 24), std({ color: '#f29ab6', roughness: .9 }), -.76); G.rotation.set(Math.PI / 2, 0, -1.22); G.rotation.order = 'YXZ'; G.position.set(-1.35, .072, 1.36); S.add(G); }
  // botones y perlas
  { const pb = [[0, 0], [.1, 0], [.125, .012], [.128, .03], [.115, .042], [.09, .036], [0, .032]].map(p => new T.Vector2(...p)), gb = new T.LatheGeometry(pb, 48), gh = new T.CylinderGeometry(.013, .013, .004, 14), mh = std({ color: '#4a2130', roughness: 1 });
    for (const [x, z, c, e] of [[.62, 1.38, '#f4e8dc', 1], [.92, 1.52, '#ee6f9b', .78], [.35, 1.52, '#7fb5a6', .7], [-2.35, 1.2, '#f4e8dc', .8]]) { const G = new T.Group(), b = new T.Mesh(gb, std({ color: c, roughness: .3, envMapIntensity: 1.2 })); b.castShadow = b.receiveShadow = true; G.add(b); for (const [a, d] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const h = new T.Mesh(gh, mh); h.position.set(a * .026, .034, d * .026); G.add(h); } G.position.set(x, .036, z); G.rotation.y = x * 3; G.scale.setScalar(e); S.add(G); }
    const gp = new T.SphereGeometry(.034, 24, 16), mp = std({ color: '#fff3f0', roughness: .16, envMapIntensity: 1.5 }), I = new T.InstancedMesh(gp, mp, 16), O = new T.Object3D(); for (let i = 0; i < 16; i++) { const e = entre(.55, 1.05); O.position.set(i < 9 ? entre(-.4, .25) : entre(-2.1, -1.2), .036 + .034 * e * .7, i < 9 ? entre(-1.55, -1.25) : entre(-1.55, -1.25)); O.scale.setScalar(e); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.castShadow = I.receiveShadow = true; S.add(I); }
  // las tijeras son su foto, posada en la mesa
  { const t = await foto('u-tijera.webp'), al = 1.5, an = al * t.image.width / t.image.height, g = new T.PlaneGeometry(an, al).rotateX(-Math.PI / 2), m = malla(g, std({ map: t, alphaTest: .4, roughness: .6, envMapIntensity: .4 }), 1.78, .07, 1.45); m.rotation.y = 1.33; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4 }); }
  await respira();

  let pos = INI, meta = INI, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, lento = false; const tAnt = new Float32Array(n).fill(-1), Q = new T.Vector3();
  function coloca() {
    const e = lim(vel * .5, -1, 1);
    for (let i = 0; i < n; i++) {
      const t = lim(pos - i, 0, 1); if (t === tAnt[i] && (t === 0 || t === 1)) continue; tAnt[i] = t;
      const yd = YB + (n - i) * FH, yi = YB + (i + 1) * FH; dobla(hojas[i], t, yd + (yi - yd) * t, e, Math.min(yd, yi) + (Math.abs(yd - yi)) * (t < .5 ? (yd > yi ? 1 : 0) : (yi > yd ? 1 : 0)) * .98);
    }
    for (const a of adornos) {
      const d = pos - a.i, ab = 1 - suave(.03, .34, Math.abs(d)); a.G.visible = Math.abs(d) < .97; if (!a.G.visible) continue;
      // la hoja sobre la que va: a la derecha la número i, a la izquierda el dorso de la anterior
      const der = a.x > 0, k = der ? a.i : a.i - 1, h = k < 0 ? fijaI : k >= n ? fijaD : hojas[k], s = lim(Math.abs(a.x) / W, 0, 1) * M, j = Math.min(M - 1, Math.floor(s)), f = s - j;
      const an = h.o[j], up = der ? 1 : -1, c = Math.cos(an), sn = Math.sin(an), sep = FH * .5 + .012;
      Q.set(h.x[j] + (h.x[j + 1] - h.x[j]) * f, h.y[j] + (h.y[j + 1] - h.y[j]) * f, a.z); Q.x += -sn * sep * up; Q.y += c * sep * up;
      a.G.position.copy(Q); a.G.rotation.z = der ? an : an - Math.PI; a.m.rotation.x = -Math.PI / 2 + ab * (1.36 + (a.g || 0)); a.m.rotation.order = 'YXZ'; a.m.rotation.y = (a.r || 0) * ab;
    }
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860;
    if (movil) { cam.fov = 30; const d = Math.max(4.75 / (2 * Math.tan(Math.PI / 12) * cam.aspect), 6.2); cam.position.set(0, d * .74 + .1, d * .69); cam.lookAt(0, .1, .02); cam.clearViewOffset(); }
    else { cam.fov = 28; const d = Math.max(7.7, 4.95 / .6 / (2 * Math.tan(Math.PI * 14 / 180) * cam.aspect)); cam.position.set(0, d * .7, d * .72); cam.lookAt(0, .2, -.12); cam.setViewOffset(w, h, -w * .175, 0, w, h); }
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posS = -9;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), dt = Math.min(.05, real); antes = ms; mideRitmo(real); const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 4.2))); if (Math.abs(meta - pos) < .0006) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 9)); if (Math.abs(vel) < .003 || q) vel = 0;
    coloca(); if (pos !== posS || vel) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam); if (pos !== meta || vel) despierta(); else antes = 0;
  }
  // si el equipo va justo, sombras más ligeras; la nitidez no baja de 1,5. Los dos primeros segundos no cuentan
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .045) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .5, 230, 620), 0, N - 1); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0, b = escena.getBoundingClientRect();
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { // un toque en una página la pasa
      const centro = innerWidth <= 860 ? .5 : .665; meta = lim(Math.round(m0) + ((e.clientX - b.left) / b.width > centro ? 1 : -1), 0, N - 1);
    } else { const imp = performance.now() - ut < 90 ? lim(-vx * .35, -.6, .6) : 0; let f = Math.round(meta + imp); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, 0, N - 1); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!sinVida()) pos = INI - .85; // al llegar, se pasa la primera hoja
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
