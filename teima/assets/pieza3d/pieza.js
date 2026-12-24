// El escaparate de la tienda: fachada azul con arcos, como la de verdad. Las prendas son siempre las fotos reales; solo se modela la fachada.
// tipo e: prenda recortada que cuelga de dos hilos (hilos = por dónde se sujeta, 0 a 1); tipo c: cartel con la foto de la prenda puesta
const PRENDAS = [
  { f: 'e-fucsia', s: 'sujetador-escote-vivgirl', n: 'Sujetador Escote Profundo Prima Donna', p: '94,90 €', t: 'Contorno 80 a 105, copas C a G', alto: 1.06, y: 2.62, h: [.1, .88] },
  { f: 'e-rojo', s: 'sujetador-copa-entera-prima-donna', n: 'Sujetador Copa Entera Prima Donna', p: '99,95 €', t: 'Contorno 85 a 120, copas B a I', alto: 1.06, y: 2.6, h: [.075, .945] },
  { f: 'c-vivgirl', s: 'sujetador-copa-entera-vivgirl', n: 'Sujetador Copa Entera Prima Donna', p: '89,90 €', t: 'Contorno 85 a 115, copas C a H' },
  { f: 'e-kaftan', s: 'kaftan-de-bano-prima-donna', n: 'Kaftán de baño Prima Donna', p: '115,20 €', t: 'Tallas 36 a 50', alto: 1.86, y: 2.76, h: [.3, .7] },
  { f: 'c-malabo', s: 'banador-prima-donna-3', n: 'Bañador Prima Donna', p: '124,80 €', t: 'Contorno 90, copas C a E' },
  { f: 'e-pareo', s: 'pareo-sarda', n: 'Pareo Sarda', p: '105,60 €', t: 'Tallas XS a XL', alto: 1.98, y: 2.76, h: [.16, .86] },
  { f: 'e-body', s: 'body-alisador-prima-donna', n: 'Body alisador Prima Donna', p: '139,99 €', t: 'Contorno 95 a 105, copas C a F', alto: 1.72, y: 2.72, h: [.12, .885] },
  { f: 'c-figuras', s: 'sujetador-reductor-copa-entera-prima-donna-figuras', n: 'Sujetador Reductor Prima Donna', p: '94,90 €', t: 'Contorno 85 a 105, copas C a G' },
  { f: 'e-bandeau', s: 'sujetador-sin-tirantes-con-relleno-prima-donna', n: 'Sujetador sin Tirantes Prima Donna', p: '99,95 €', t: 'Contorno 80 a 110, copas C a G', alto: .56, y: 2.3, h: [.06, .94] },
  { f: 'e-encaje', s: 'bralette-marie-jo', n: 'Bralette Marie Jo', p: '64,90 €', t: 'Contorno 80 a 100, copas A a E', alto: 1.08, y: 2.6, h: [.14, .85] },
  { f: 'c-manyla', s: 'sujetador-encaje-balconet-marie-jo', n: 'Sujetador balconet Marie Jo', p: '94,90 €', t: 'Contorno 85 a 100, copas B a E' },
  { f: 'e-marino', s: 'sujetador-sin-aros-prima-donna', n: 'Sujetador sin Aros Prima Donna', p: '74,90 €', t: 'Contorno 90 a 125, copas B a G', alto: 1.06, y: 2.6, h: [.1, .9] }
];
const CENTROS = [0, 4.4, 11.2, 15.6], PUERTA = 7.8, SEP = 1.2;
const PAREDES = ['#f0d9d8', '#cfe3e6', '#ecdccf', '#d9d3e6'];
PRENDAS.forEach((q, i) => { q.v = Math.floor(i / 3); q.x = CENTROS[q.v] + (i % 3 - 1) * SEP; });

const raiz = document.querySelector('[data-ev]');
const escena = raiz.querySelector('[data-escena]');
const N = PRENDAS.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
let actual = 1, irA = () => {};

function pintaFicha(i) {
  i = cl(i, 0, N - 1);
  const [ant, sig] = raiz.querySelectorAll('[data-ev-paso]');
  ant.disabled = i === 0; sig.disabled = i === N - 1; ant.style.opacity = i ? 1 : .4; sig.style.opacity = i < N - 1 ? 1 : .4;
  if (i === actual) return;
  actual = i; const q = PRENDAS[i];
  raiz.querySelector('[data-ev-nombre]').textContent = q.n;
  raiz.querySelector('[data-ev-precio]').textContent = q.p;
  raiz.querySelector('[data-ev-talla]').textContent = q.t;
  raiz.querySelector('[data-ev-ver]').href = 'producto/' + q.s + '.html';
}
pintaFicha(actual);
raiz.querySelectorAll('[data-ev-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.evPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-ev-foto]').hidden = false;
  raiz.querySelector('.ev-txt p').textContent = 'Pasa de una prenda a otra con los botones y mira su precio y las tallas que hay.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // azar con semilla: siempre sale igual

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#121b42');
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const carga = new T.TextureLoader(), url = f => new URL('./' + f + '.webp', import.meta.url).href;
  const foto = async f => { const t = await carga.loadAsync(url(f)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [fotos, tRotulo, tPuerta, tMontante] = await Promise.all([Promise.all(PRENDAS.map(q => foto(q.f))), foto('rotulo'), foto('puerta'), foto('montante'),
    document.fonts ? Promise.race([document.fonts.load("500 60px 'Figtree'"), new Promise(f => setTimeout(f, 1500))]) : 0]);

  // reflejos: una calle al anochecer, con cielo azul y ventanas encendidas, que se refleja en la pintura, el cristal y el latón
  {
    const E = new T.Scene(); E.background = new T.Color('#1c2a5e');
    const luz = (c, x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    luz('#8ea6ff', 0, 9, 3, 16, 9, 1.5); luz('#ffd9a8', -7, 2, 8, 2.4, 4, 5); luz('#ffd9a8', 5, 3, 9, 1.6, 3, 4); luz('#c9d6ff', 10, 4, 2, 3, 6, 2); luz('#30281f', 0, -8, 0, 20, 20, 1);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; pm.dispose();
  }
  S.add(new T.HemisphereLight('#aebcff', '#5a4636', .9));
  const calle = new T.DirectionalLight('#cfd9ff', 1.7);
  calle.position.set(3, 9, 9); calle.target.position.set(8.2, 1, 0); calle.castShadow = true;
  Object.assign(calle.shadow.camera, { left: -13, right: 13, top: 6, bottom: -6, near: 1, far: 26 }); calle.shadow.mapSize.set(Math.min(4096, r.capabilities.maxTextureSize), 1024); calle.shadow.bias = -.0008; calle.shadow.normalBias = .02; calle.shadow.radius = 4;
  S.add(calle, calle.target);

  // materiales
  const vetas = lienzo(256, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${azar() > .5 ? '255,255,255' : '0,0,0'},${azar() * .07})`; g.fillRect(azar() * w, 0, .6 + azar() * 2.4, h); } });
  const rug = new T.CanvasTexture(vetas); rug.wrapS = rug.wrapT = T.RepeatWrapping;
  const pintura = (c, ro = .42) => new T.MeshStandardMaterial({ color: c, roughness: ro, metalness: .04, envMapIntensity: .9, bumpMap: rug, bumpScale: .35 });
  const azul = pintura('#1c2547'), azulClaro = pintura('#262f57', .36), azulHondo = pintura('#12183a', .5);
  const laton = new T.MeshStandardMaterial({ color: '#d7ad62', roughness: .24, metalness: .9, envMapIntensity: 1.5 });
  const sombra = m => { m.castShadow = m.receiveShadow = true; return m; };
  const caja = (w, h, d, mat, x, y, z, b = .018) => { // tabla con los cantos matados
    const s = new T.Shape(); s.moveTo(-w / 2 + b, -h / 2 + b); s.lineTo(w / 2 - b, -h / 2 + b); s.lineTo(w / 2 - b, h / 2 - b); s.lineTo(-w / 2 + b, h / 2 - b); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelThickness: b, bevelSize: b, bevelSegments: 3 }); g.translate(0, 0, b);
    const m = sombra(new T.Mesh(g, mat)); m.position.set(x, y, z); S.add(m); return m;
  };

  // fachada con los huecos en arco
  const A = 1.86, SUELO = .56, ARR = 2.42, ALTO = .72;
  const hueco = (cx, a = A, b = SUELO, s = ARR, k = ALTO, C = T.Path) => { const p = new C(); p.moveTo(cx - a, b); p.lineTo(cx + a, b); p.lineTo(cx + a, s); p.absellipse(cx, s, a, k, 0, Math.PI, false); p.lineTo(cx - a, b); return p; };
  const IZQ = -2.32, DER = 17.92, muro = new T.Shape(); muro.moveTo(IZQ, 0); muro.lineTo(DER, 0); muro.lineTo(DER, 4.6); muro.lineTo(IZQ, 4.6); muro.closePath();
  CENTROS.forEach(c => muro.holes.push(hueco(c)));
  muro.holes.push(hueco(PUERTA, .56, .1, 2.62, .56));
  const mm = azul.clone(); mm.bumpMap = null;
  S.add(sombra(new T.Mesh(new T.ExtrudeGeometry(muro, { depth: .3, bevelEnabled: false, curveSegments: 48 }), mm)));
  const moldura = (cx, a, b, s, k, gr, mat, z) => { // moldura redonda que sigue el arco
    const pts = [new T.Vector3(cx - a, b, 0)]; for (let i = 0; i <= 48; i++) { const t = Math.PI - i / 48 * Math.PI; pts.push(new T.Vector3(cx + Math.cos(t) * a, s + Math.sin(t) * k, 0)); } pts.push(new T.Vector3(cx + a, b, 0));
    const c = new T.CurvePath(); for (let i = 1; i < pts.length; i++) c.add(new T.LineCurve3(pts[i - 1], pts[i]));
    const m = sombra(new T.Mesh(new T.TubeGeometry(c, 220, gr, 10), mat)); m.position.z = z; S.add(m);
  };
  CENTROS.forEach(c => {
    moldura(c, A + .05, SUELO, ARR, ALTO + .05, .05, azulClaro, .31); moldura(c, A - .03, SUELO, ARR, ALTO - .03, .026, azulHondo, .1);
    caja(A * 2 + .34, .1, .3, azulClaro, c, SUELO - .03, .24);               // repisa
    for (const d of [-1, 0, 1]) { caja(1.14, .3, .05, azulClaro, c + d * 1.24, .29, .29, .02); caja(.98, .16, .03, azul, c + d * 1.24, .29, .335, .012); } // cuarterones
  });
  for (const x of [-2.2, 2.2, 6.6, 9, 13.4, 17.8]) { // pilastras
    caja(.26, 2.9, .12, azulClaro, x, 1.75, .3); caja(.14, 2.5, .03, azul, x, 1.75, .415, .012); caja(.36, .32, .18, azulClaro, x, .17, .3); caja(.34, .1, .17, azulClaro, x, 3.2, .3); caja(.4, .06, .21, azulClaro, x, 3.27, .3);
  }
  const largo = DER - IZQ, medio = (DER + IZQ) / 2;
  caja(largo + .2, .1, .34, azulClaro, medio, 3.35, .28); caja(largo + .1, .05, .26, azulClaro, medio, 3.28, .28);
  caja(largo + .3, .12, .46, azulClaro, medio, 4.2, .28); caja(largo + .2, .06, .36, azulClaro, medio, 4.11, .28);
  // rótulo: las letras de su logo, en relieve
  const an = 1.36, al = an * tRotulo.image.height / tRotulo.image.width, gR = new T.PlaneGeometry(an, al);
  for (const x of [2.2, PUERTA, 13.4]) for (let k = 0; k < 6; k++) {
    const m = new T.Mesh(gR, new T.MeshBasicMaterial({ map: tRotulo, alphaTest: k < 5 ? .5 : 0, transparent: k === 5, toneMapped: false }));
    m.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb = vec3(${k === 5 ? '.80,.83,.94' : '.30,.34,.55'});`); };
    m.material.customProgramCacheKey = () => 'rot' + (k === 5);
    m.position.set(x, 3.69, .306 + k * .008); S.add(m);
  }

  // casa vecina de piedra a los lados, y acera
  const piedra = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#6e6251'; g.fillRect(0, 0, w, h); const f = 6, a = h / f;
    for (let i = 0; i < f; i++) for (let j = -1; j < 3; j++) { const l = w / 2, x = j * l + (i % 2) * l / 2, t = 118 + azar() * 22; g.fillStyle = `rgb(${t + 26},${t + 10},${t - 14})`; g.fillRect(x + 3, i * a + 3, l - 6, a - 6); }
    for (let i = 0; i < 16000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,250,240,.08)' : 'rgba(20,14,20,.1)'; const s = 1 + azar() * 3; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  for (const [x, w] of [[IZQ - 3, 6], [DER + 3, 6]]) { const m = sombra(new T.Mesh(new T.BoxGeometry(w, 5, .34), new T.MeshStandardMaterial({ map: tex(piedra, 2, 1.7), roughness: .95 }))); m.position.set(x, 2.5, .15); S.add(m); }
  const losas = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#23242e'; g.fillRect(0, 0, w, h); const n = 4, a = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const t = 74 + azar() * 20; g.fillStyle = `rgb(${t},${t},${t + 6})`; g.fillRect(i * a + 3, j * a + 3, a - 6, a - 6); }
    for (let i = 0; i < 20000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)'; const s = 1 + azar() * 2; g.fillRect(azar() * w, azar() * h, s, s); }
  });
  const acera = new T.Mesh(new T.PlaneGeometry(40, 9), new T.MeshStandardMaterial({ map: tex(losas, 16, 3.6), roughness: .5, metalness: .05 }));
  acera.rotation.x = -Math.PI / 2; acera.position.set(medio, 0, 4.5); acera.receiveShadow = true; S.add(acera);

  // la puerta: su foto real detrás de los cristales y la carpintería modelada encima
  {
    const e = .00397, px = PUERTA, plano = (t, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(x, y, z); S.add(m); return m; };
    const w = 193 * e, h = 491 * e, y0 = .54, cy = y0 + h / 2;
    const fondo = new T.Mesh(new T.PlaneGeometry(1.3, 3.3), azulHondo); fondo.position.set(px, 1.6, -.02); S.add(fondo);
    plano(tPuerta, w, h, px, cy, .02);
    const mt = new T.Mesh(new T.CircleGeometry(.437, 40, 0, Math.PI), new T.MeshBasicMaterial({ map: tMontante, toneMapped: false })), uv = mt.geometry.attributes.uv, ps = mt.geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / .874 + .5, ps.getY(i) / .437); mt.position.set(px, 2.66, .02); S.add(mt);
    const P = (w1, h1, x, y, d = .06) => caja(w1, h1, d, azulClaro, px + x, y, .02, .012);
    for (const x of [-1, 1]) P(.09, 2.5, x * (w / 2 + .045), 1.36, .09); P(w + .2, .1, 0, y0 + h + .05, .09); P(w, .42, 0, .33, .08); P(w - .16, .2, 0, .33, .1);
    for (const x of [-1, 1]) P(.03, h, x * w / 6, cy); for (const k of [1, 2, 3]) P(w, .03, 0, y0 + h * k / 4);
    for (const a of [45, 90, 135]) { const m = P(.03, .43, Math.cos(a * Math.PI / 180) * .215, 2.66 + Math.sin(a * Math.PI / 180) * .215); m.rotation.z = (a - 90) * Math.PI / 180; }
    moldura(px, .45, 2.66, 2.66, .45, .03, azulClaro, .06); moldura(px, .6, .1, 2.62, .6, .04, azulClaro, .31);
    const pomo = sombra(new T.Mesh(new T.CylinderGeometry(.016, .016, .2, 16), laton)); pomo.rotation.z = Math.PI / 2; pomo.position.set(px + w / 2 - .02, 1.3, .2); S.add(pomo);
    const eje = new T.Mesh(new T.CylinderGeometry(.03, .03, .1, 20), laton); eje.rotation.x = Math.PI / 2; eje.position.set(px + w / 2 + .05, 1.3, .15); S.add(eje);
    caja(1.5, .1, .5, new T.MeshStandardMaterial({ map: tex(piedra, .5, .1), roughness: .8 }), px, .05, .2);
    // dos bolas de boj a los lados de la puerta
    const hoja = new T.PlaneGeometry(.05, .032), mh = new T.MeshStandardMaterial({ color: '#4f7a45', roughness: .7, side: T.DoubleSide }), O = new T.Object3D(), n = 1500, bolas = new T.InstancedMesh(hoja, mh, n * 2), col = new T.Color();
    for (let k = 0; k < 2; k++) {
      const x = px + (k ? .86 : -.86), z = .72;
      for (let i = 0; i < n; i++) { const u = azar() * 2 - 1, f = azar() * 6.283, s = Math.sqrt(1 - u * u), R = .245 + azar() * .035; O.position.set(x + Math.cos(f) * s * R, .74 + u * R, z + Math.sin(f) * s * R); O.lookAt(x + (azar() - .5) * .5, .74 + (azar() - .5) * .5, z + (azar() - .5) * .5); O.rotateZ(azar() * 6); O.updateMatrix(); bolas.setMatrixAt(k * n + i, O.matrix); bolas.setColorAt(k * n + i, col.setHSL(.29 + azar() * .05, .34, .34 + azar() * .2)); }
      const nucleo = new T.Mesh(new T.SphereGeometry(.24, 24, 18), new T.MeshStandardMaterial({ color: '#1f3420', roughness: 1 })); nucleo.position.set(x, .74, z); S.add(nucleo);
      const perfil = [[0, 0], [.15, 0], [.2, .42], [.225, .42], [.225, .48], [.19, .48], [.18, .44], [0, .44]].map(p => new T.Vector2(...p));
      const mac = sombra(new T.Mesh(new T.LatheGeometry(perfil, 40), new T.MeshStandardMaterial({ color: '#d9d5cf', roughness: .75 }))); mac.position.set(x, 0, z); S.add(mac);
    }
    bolas.castShadow = true; S.add(bolas);
  }

  // interior de cada escaparate, con la luz ya pintada en la pared
  const FONDO = -1.5, TECHO = 3.2, vitrinas = CENTROS.map((c, i) => {
    const col = new T.Color(PAREDES[i]).getStyle(), luces = [], mb = t => { const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); luces.push(m); return m; };
    const pared = lienzo(1024, 720, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.16)'; for (let k = 1; k < 12; k++) g.fillRect(k * w / 12, 0, 2, h); g.fillStyle = 'rgba(70,40,50,.10)'; for (let k = 1; k < 12; k++) g.fillRect(k * w / 12 + 2, 0, 3, h); // tablas
      let d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(60,34,30,.30)'); d.addColorStop(.3, 'rgba(60,34,30,.06)'); d.addColorStop(.75, 'rgba(60,34,30,.08)'); d.addColorStop(1, 'rgba(60,34,30,.34)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
      for (const x of [.19, .5, .81]) { g.save(); g.translate(x * w, 30); g.scale(1, 2.2); d = g.createRadialGradient(0, 20, 0, 0, 70, 190); d.addColorStop(0, 'rgba(255,248,228,.85)'); d.addColorStop(.5, 'rgba(255,244,222,.32)'); d.addColorStop(1, 'rgba(255,244,222,0)'); g.fillStyle = d; g.fillRect(-240, -20, 480, 330); g.restore(); }
      for (const [a, b] of [[0, 90], [w, w - 90]]) { d = g.createLinearGradient(a, 0, b, 0); d.addColorStop(0, 'rgba(50,28,30,.32)'); d.addColorStop(1, 'rgba(50,28,30,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }
    });
    const W = A * 2 + .24, H = TECHO - SUELO, pon = (w, h, t, x, y, z, rx, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mb(t)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); S.add(m); };
    pon(W, H, tex(pared), c, SUELO + H / 2, FONDO, 0, 0);
    const lado = lienzo(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); let d = g.createLinearGradient(0, 0, w, 0); d.addColorStop(0, 'rgba(50,28,30,.42)'); d.addColorStop(1, 'rgba(50,28,30,.16)'); g.fillStyle = d; g.fillRect(0, 0, w, h); d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(50,28,30,.2)'); d.addColorStop(.5, 'rgba(50,28,30,0)'); d.addColorStop(1, 'rgba(50,28,30,.25)'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
    pon(-FONDO, H, tex(lado), c - W / 2, SUELO + H / 2, FONDO / 2, 0, Math.PI / 2); pon(-FONDO, H, tex(lado), c + W / 2, SUELO + H / 2, FONDO / 2, 0, -Math.PI / 2);
    const suelo = lienzo(1024, 420, (g, w, h) => {
      g.fillStyle = '#c9ae90'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 7; k++) { let x = -azar() * 300; while (x < w) { const l = 260 + azar() * 240, t = 60 + azar() * 9; g.fillStyle = `hsl(29,34%,${t}%)`; g.fillRect(x, k * h / 7, l - 2, h / 7 - 2); x += l; } }
      for (const x of [.19, .5, .81]) { g.save(); g.translate(x * w, h * .5); const d = g.createRadialGradient(0, 0, 10, 0, 0, 190); d.addColorStop(0, 'rgba(255,246,222,.6)'); d.addColorStop(1, 'rgba(255,246,222,0)'); g.fillStyle = d; g.fillRect(-190, -190, 380, 380); g.restore(); }
      const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(50,26,16,.45)'); d.addColorStop(.35, 'rgba(50,26,16,.05)'); d.addColorStop(1, 'rgba(50,26,16,.16)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    });
    pon(W, -FONDO + .1, tex(suelo), c, SUELO + .02, FONDO / 2 + .05, -Math.PI / 2, 0);
    pon(W, -FONDO, tex(lienzo(8, 8, g => { g.fillStyle = '#d8c9bb'; g.fillRect(0, 0, 8, 8); })), c, TECHO, FONDO / 2, Math.PI / 2, 0);
    const pl = new T.PointLight('#ffe3bd', 9, 6, 1.7); pl.position.set(c, 2.95, -.35); S.add(pl);
    const riel = new T.Mesh(new T.CylinderGeometry(.013, .013, W, 12), laton); riel.rotation.z = Math.PI / 2; riel.position.set(c, 3.0, -.62); S.add(riel);
    return { c, luces, pl, k: -1 };
  });

  // cristal: dos franjas de reflejo que se deslizan al pasar
  const brillo = tex(lienzo(512, 256, (g, w, h) => { g.save(); g.transform(1, 0, -.45, 1, 60, 0); for (const [x, a, k] of [[70, 90, .5], [190, 26, .3], [330, 130, .34]]) { const d = g.createLinearGradient(x, 0, x + a, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(.5, `rgba(255,255,255,${k})`); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x, 0, a, h); } g.restore(); }));
  const cristales = CENTROS.map(c => { const t = brillo.clone(); t.needsUpdate = true; const g = new T.ShapeGeometry(hueco(0, A, SUELO, ARR, ALTO, T.Shape), 40), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 4 + .5, p.getY(i) / 3.6); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, color: '#bcd0ff', transparent: true, opacity: .17, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(c, 0, .08); m.renderOrder = 9; S.add(m); return { t, c }; });

  // prendas
  const hilo = new T.MeshBasicMaterial({ color: '#8d8078' }), blanco = new T.Color('#ffffff'), apagado = new T.Color('#c2b5b2');
  const mPea = new T.MeshStandardMaterial({ color: '#ffe9cc', roughness: .7, envMapIntensity: .08, emissive: '#5a4633', emissiveIntensity: .5 }), mMarco = new T.MeshStandardMaterial({ color: '#f7f4ef', roughness: .4 });
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 10, 64, 64, 64); d.addColorStop(0, 'rgba(40,18,12,.6)'); d.addColorStop(.6, 'rgba(40,18,12,.24)'); d.addColorStop(1, 'rgba(40,18,12,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const difusa = (img, w, h) => { const k = 34 / Math.max(w, h), a = Math.round(w * k), b = Math.round(h * k), m = 5; // sombra blanda: la silueta, encogida y vuelta a estirar
    const c = lienzo(a + 2 * m, b + 2 * m, g => { g.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1.4, 1.4], [-1.4, 1.4]]) { g.globalAlpha = .2; g.drawImage(img, m + x, m + y, a, b); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a2622'; g.fillRect(0, 0, 200, 200); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; const s = new T.Mesh(new T.PlaneGeometry(w * (a + 2 * m) / a, h * (b + 2 * m) / b), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .62, depthWrite: false, toneMapped: false })); s.renderOrder = 1; return s; };
  const tarjeta = q => { const m = new T.Mesh(new T.PlaneGeometry(.44, .2), new T.MeshBasicMaterial({ toneMapped: false, map: tex(lienzo(528, 240, (g, w, h) => { g.fillStyle = '#fffdfa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0d1d5f'; g.lineWidth = 5; g.strokeRect(15, 15, w - 30, h - 30); g.fillStyle = '#0d1d5f'; g.font = "500 100px 'Figtree',system-ui,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.p, w / 2, h / 2 + 8); })) })); m.rotation.x = -.22; return m; };
  const piezas = PRENDAS.map((q, i) => {
    const t = fotos[i], g = new T.Group(); S.add(g);
    const o = { q, g, i, mat: null, malla: null, z: -.62 + (i % 2 ? .12 : 0), fase: azar() * 6 };
    let yP = SUELO + .02;
    if (q.f[0] === 'e') {
      const h = q.alto, w = h * t.image.width / t.image.height, ge = new T.PlaneGeometry(w, h, 28, 2), p = ge.attributes.position;
      for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (w / 2); p.setZ(k, (1 - u * u) * w * .13); }
      const cae = 3.0 - q.y; ge.translate(0, -h / 2 - cae, 0);
      o.mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, side: T.DoubleSide }); o.malla = new T.Mesh(ge, o.mat); o.malla.renderOrder = 3; g.add(o.malla);
      for (const x of q.h) { const m = new T.Mesh(new T.CylinderGeometry(.0045, .0045, cae + .03, 6), hilo), u = x * 2 - 1; m.position.set(u * w / 2, -(cae + .03) / 2, (1 - u * u) * w * .13); g.add(m); }
      g.position.set(q.x, 3.0, o.z);
      const s = difusa(t.image, w, h); s.position.set(q.x + .13, q.y - h / 2 - .1, FONDO + .012); S.add(s); o.sombra = s;
      const libre = q.y - h - yP, hp = libre > .5 ? libre - .3 : .07, rp = libre > .5 ? .36 : .46;
      const perfil = [[0, 0], [rp, 0], [rp, .012], [rp - .012, .03], [rp - .012, hp - .02], [rp - .02, hp], [0, hp]].map(a => new T.Vector2(...a));
      const pe = new T.Mesh(new T.LatheGeometry(perfil, 56), mPea); pe.position.set(q.x, yP, o.z); S.add(pe);
      const su = new T.Mesh(new T.PlaneGeometry(rp * 3, rp * 2.6), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false })); su.rotation.x = -Math.PI / 2; su.position.set(q.x + .04, yP + .004, o.z + .02); S.add(su);
      const ta = tarjeta(q); if (libre > .5) ta.position.set(q.x, yP + hp + .1, o.z + .12); else ta.position.set(q.x, yP + .12, -.06); S.add(ta);
    } else { // cartel enmarcado, apoyado en la pared del fondo
      const h = 1.62, w = h * t.image.width / t.image.height; o.z = -1.2; g.position.set(q.x, SUELO + .3, o.z); g.rotation.x = -.045;
      o.mat = new T.MeshBasicMaterial({ map: t, toneMapped: false }); o.malla = new T.Mesh(new T.PlaneGeometry(w, h), o.mat); o.malla.position.set(0, h / 2 + .05, .032); g.add(o.malla);
      const b = .045, sh = new T.Shape(); sh.moveTo(-w / 2 - b, -b); sh.lineTo(w / 2 + b, -b); sh.lineTo(w / 2 + b, h + b); sh.lineTo(-w / 2 - b, h + b); sh.closePath(); const ho = new T.Path(); ho.moveTo(-w / 2, 0); ho.lineTo(w / 2, 0); ho.lineTo(w / 2, h); ho.lineTo(-w / 2, h); ho.closePath(); sh.holes.push(ho);
      const ma = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .04, bevelThickness: .008, bevelSize: .008, bevelSegments: 3 }), mMarco); ma.position.set(0, .05, 0); g.add(ma);
      const s = new T.Mesh(new T.PlaneGeometry(w * 1.5, h * 1.35), new T.MeshBasicMaterial({ map: mancha, transparent: true, opacity: .8, depthWrite: false, toneMapped: false })); s.position.set(q.x + .1, SUELO + .3 + h / 2 - .06, FONDO + .01); S.add(s);
      const ba = new T.Mesh(new T.BoxGeometry(w + .36, .3, .42), mPea); ba.position.set(q.x, yP + .15, FONDO + .23); S.add(ba);
      const ta = tarjeta(q); ta.position.set(q.x, yP + .11, -.42); S.add(ta);
    }
    return o;
  });

  // paseo
  let px = PRENDAS[actual].x, meta = px, obj = actual, vel = 0, ang = 0, vang = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, primera = true, ancho = 6;
  function cerca() { let b = 0; PRENDAS.forEach((q, i) => { if (Math.abs(q.x - px) < Math.abs(PRENDAS[b].x - px)) b = i; }); return b; }
  function coloca(dt, q) {
    cam.position.x = px; cam.rotation.y = -cl(vel * .012, -.05, .05);
    let vivo = false; const act = cerca();
    piezas.forEach(o => {
      const d = o.q.x - px, f = Math.exp(-(d * d) / .32), c = Math.max(0, 1 - Math.abs(d) / 2.6);
      o.mat.color.copy(apagado).lerp(blanco, Math.min(1, c * 1.25));
      if (o.q.f[0] === 'e') {
        o.g.position.z = o.z + f * .34; o.g.rotation.z = ang * .55 + Math.sin(reloj * 1.1 + o.fase) * .006 * viento; o.g.rotation.y = cl(-d * .16, -.4, .4) + ang * .8; o.g.scale.setScalar(1 + f * .04);
        o.sombra.position.x = o.q.x + .13 + ang * .5; o.sombra.material.opacity = .62 - f * .16;
      }
    });
    vitrinas.forEach(v => { // la luz de cada escaparate sube al llegar
      const m = Math.abs(v.c - px) < 2.7 ? 1 : .5; if (v.k < 0 || q) v.k = m; else if (Math.abs(m - v.k) > .004) { v.k += (m - v.k) * (1 - Math.exp(-dt * 4)); vivo = true; } else v.k = m;
      v.luces.forEach(l => l.color.setScalar(v.k)); v.pl.intensity = 9 * v.k;
    });
    cristales.forEach(({ t, c }) => { t.offset.x = (c - px) * .11; });
    pintaFicha(act); return vivo;
  }
  let viento = 0;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = w <= 860;
    cam.position.set(px, 2.12, 7.7); cam.rotation.set(0, 0, 0); cam.updateProjectionMatrix();
    ancho = 2 * cam.position.z * Math.tan(Math.PI / 12) * cam.aspect; antes = 0; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; reloj += dt; mideRitmo(real);
    const q = quieto(), previo = px; viento = q || lento ? 0 : 1;
    if (q) px = meta; else px += (meta - px) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6)));
    if (Math.abs(meta - px) < .0008) px = meta;
    const v = q ? 0 : (px - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 8)); if (Math.abs(vel) < .002) vel = 0;
    if (q) ang = vang = 0; else for (let k = 0, n = Math.ceil(dt / .012), h = dt / n; k < n; k++) { vang += (-ang * 30 - vang * 2.4 - cl(vel, -5, 5) * 1.05) * h; ang += vang * h; }
    const mueve = Math.abs(ang) > .0008 || Math.abs(vang) > .002; if (!mueve) ang = vang = 0;
    const vivo = coloca(dt, q); if (primera) { r.shadowMap.needsUpdate = true; primera = false; }
    r.render(S, cam);
    if (px !== meta || vel || mueve || vivo || viento) despierta(); else antes = 0;
  }
  // si el equipo va justo quita el vaivén y baja algo la resolución, sin llegar a verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > 1) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .05) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  const ve = i => { obj = cl(i, 0, N - 1); meta = PRENDAS[obj].x; despierta(); };
  irA = d => ve(obj + d);

  // arrastre con ratón y dedo; un toque sobre una prenda la trae delante o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, o0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2(), escala = () => ancho / Math.max(1, escena.clientWidth) * (ancho < 4 ? 1.35 : 1.1);
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.malla))[0]; return t ? piezas.findIndex(p => p.malla === t.object) : -1; };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = px; o0 = obj;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    let m = m0 - (e.clientX - x0) * escala(); const a = PRENDAS[0].x, b = PRENDAS[N - 1].x; if (m < a) m = a - (a - m) * .3; if (m > b) m = b + (m - b) * .3; meta = m; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { const i = tocado(e); if (i >= 0 && i === o0) { location.href = 'producto/' + PRENDAS[i].s + '.html'; return; } ve(i >= 0 ? i : o0); return; }
    if (e.type === 'pointercancel') { ve(cerca()); return; }
    const fin = meta - (performance.now() - ut < 90 && !quieto() ? cl(vx * 260, -420, 420) * escala() : 0);
    let b = 0; PRENDAS.forEach((q, i) => { if (Math.abs(q.x - fin) < Math.abs(PRENDAS[b].x - fin)) b = i; });
    if (b === o0 && Math.abs(dx) > 40) b = o0 - Math.sign(dx); ve(b);
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) px = PRENDAS[actual].x - 2.6; // se llega andando desde la esquina
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
