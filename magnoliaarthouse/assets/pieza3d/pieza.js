// La mesa de La Sobremesa: seis sillas y seis fechas. Las fotos y el pueblo del fondo son suyos; la mesa y las sillas están modeladas.
const SITIOS = [
  ['sobremesa-enero', 'Sobremesa de enero', 'Del 22 de enero al 1 de febrero', 'enero', 'Enero', '#5f8fc4'],
  ['workshop-vincent-garcia', 'Workshop con Vincent García', 'Del 5 al 7 de febrero', 'vincent', 'Febrero', '#d42f14'],
  ['sobremesa-abril', 'Sobremesa de abril', 'Del 5 al 15 de abril', 'abril', 'Abril', '#3b8f4a'],
  ['sobremesa-mayo', 'Sobremesa de mayo', 'Del 17 al 27 de mayo', 'mayo', 'Mayo', '#ec9fb0'],
  ['sobremesa-septiembre', 'Sobremesa de septiembre', 'Del 20 al 30 de septiembre', 'septiembre', 'Sept.', '#f58a2c'],
  ['sobremesa-noviembre', 'Sobremesa de noviembre, edición aniversario', 'Del 15 al 25 de noviembre', 'noviembre', 'Nov.', '#f0bb25']
];
const raiz = document.querySelector('[data-ms]');
const escena = raiz.querySelector('[data-escena]');
const N = SITIOS.length, PASO = Math.PI * 2 / N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = () => {};

function pintaFicha(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  const v = SITIOS[i];
  raiz.querySelector('[data-ms-nombre]').textContent = v[1];
  raiz.querySelector('[data-ms-fecha]').textContent = v[2];
  raiz.querySelector('[data-ms-ver]').href = 'producto/' + v[0] + '.html';
}
raiz.querySelectorAll('[data-ms-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.msPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-ms-foto]').hidden = false;
  raiz.querySelector('[data-ms-ayuda]').textContent = 'Seis sillas, seis fechas de 2027. Pasa de una a otra con los botones.';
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0b0c12');
  const cam = new T.PerspectiveCamera(34, 1, .1, 60), V = (x, y, z) => new T.Vector3(x, y, z);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial({ roughness: .7, ...o });
  const carga = new T.TextureLoader(), trae = async n => { const t = await carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [pueblo, ...fotos] = await Promise.all([trae('pueblo'), ...SITIOS.map(s => trae('c-' + s[3]))]);
  try { await document.fonts.load("400 80px 'Rammetto One'"); } catch (e) {}

  // luces: noche fresca, un foco cálido sobre la mesa y la lámpara del centro
  S.add(new T.HemisphereLight('#aebfe8', '#4a3a30', .7));
  const foco = new T.SpotLight('#ffdcae', 150, 20, .56, .75, 1.8);
  foco.position.set(2.7, 6, 3.6); foco.target.position.set(0, .4, -.2); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 2; foco.shadow.camera.far = 13; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 5;
  S.add(foco, foco.target);
  const vela = new T.PointLight('#ffb765', 5, 6, 1.7); vela.position.set(0, 1.3, 0); S.add(vela);
  const luzMuro = new T.PointLight('#8f86ff', 5, 7, 1.7); luzMuro.position.set(2.6, 1, -3.1); S.add(luzMuro);
  const luzMuro2 = new T.PointLight('#ffc98a', 6, 7, 1.7); luzMuro2.position.set(-2.4, 1.5, -3); S.add(luzMuro2);

  // el pueblo, su foto de noche desde la terraza, detrás del pretil encalado
  const fondo = new T.Mesh(new T.PlaneGeometry(13.6, 13.6 * 928 / 2048), new T.MeshBasicMaterial({ map: pueblo, toneMapped: false }));
  fondo.position.set(-1.7, .42 + 13.6 * 464 / 2048, -7); S.add(fondo);
  const cal = lienzo(1024, 512, (g, w, h) => { g.fillStyle = '#efeae2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.1)' : 'rgba(120,105,90,.045)'; g.beginPath(); g.ellipse(azar() * w, azar() * h, 4 + azar() * 34, 2 + azar() * 12, azar() * 3, 0, 7); g.fill(); } });
  const muro = new T.Mesh(new T.BoxGeometry(24, .84, .24), std({ map: tex(cal, 7, .5), bumpMap: tex(cal, 7, .5), bumpScale: 1.2, roughness: .95 })); muro.position.set(0, .62, -4.2); muro.receiveShadow = true; S.add(muro);
  const losa = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#bdb4ab'; g.fillRect(0, 0, w, h); const n = 4, a = w / n;
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
      g.save(); g.beginPath(); g.rect(i * a + 3, k * a + 3, a - 6, a - 6); g.clip(); const l = 47 + azar() * 7; g.fillStyle = `hsl(24,6%,${l}%)`; g.fillRect(i * a, k * a, a, a);
      for (let q = 0; q < 60; q++) { g.fillStyle = `rgba(${azar() > .5 ? '225,210,195' : '50,42,40'},${.03 + azar() * .06})`; g.beginPath(); g.ellipse(i * a + azar() * a, k * a + azar() * a, 6 + azar() * 60, 3 + azar() * 18, azar() * 3, 0, 7); g.fill(); } g.restore();
    }
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(26, 14), std({ map: tex(losa, 13, 7), roughness: .62 })); suelo.rotation.x = -Math.PI / 2; suelo.position.z = .6; suelo.receiveShadow = true; S.add(suelo);
  const zocalo = new T.Mesh(new T.BoxGeometry(24, .2, .27), std({ color: '#8d7d70' })); zocalo.position.set(0, .1, -4.2); S.add(zocalo);

  const mesa = new T.Group(); S.add(mesa);
  const pon = (g, m, padre = mesa, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  // mantel de lino con caída y pliegues, con alguna mancha de pintura
  const RM = 1.02, AM = .75, lino = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f3ede0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) { g.fillStyle = `rgba(120,95,60,${.02 + azar() * .05})`; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
    ['#5ea99e', '#e5b025', '#a52214', '#5f8fc4', '#ec9fb0', '#5ea99e', '#e5b025'].forEach(c => { const x = w * (.22 + azar() * .56), y = h * (.22 + azar() * .56); g.fillStyle = c; g.globalAlpha = .85; for (let k = 0; k < 9; k++) { const s = k ? 1.5 + azar() * 4 : 9 + azar() * 7; g.beginPath(); g.arc(x + (k ? (azar() - .5) * 60 : 0), y + (k ? (azar() - .5) * 60 : 0), s, 0, 7); g.fill(); } g.globalAlpha = 1; });
  });
  {
    const nu = 260, nv = 22, p = [], uv = [], id = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = i / nu * Math.PI * 2; let q, y;
      if (j <= 8) { q = RM * j / 8; y = AM + (j === 8 ? -.004 : 0); }
      else { const v = (j - 8) / (nv - 8), pl = (Math.sin(a * 17) * .55 + Math.sin(a * 29 + 1.3) * .3 + Math.sin(a * 7) * .25) * v ** .8 * .05; q = RM + .018 * Math.min(1, v * 6) + .045 * v + pl; y = AM - .012 - v * (.37 + .022 * Math.sin(a * 4)); }
      p.push(Math.sin(a) * q, y, Math.cos(a) * q); uv.push(.5 + Math.sin(a) * (q + (j > 8 ? (AM - y) : 0)) * .36, .5 + Math.cos(a) * (q + (j > 8 ? (AM - y) : 0)) * .36);
      if (j < nv && i < nu) { const k = j * (nu + 1) + i; id.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    pon(g, std({ map: tex(lino), roughness: .93, side: T.DoubleSide }));
  }
  const nogal = std({ color: '#5a3520', roughness: .55 });
  pon(new T.CylinderGeometry(.09, .13, .7, 20), nogal, mesa, 0, .36, 0); pon(new T.CylinderGeometry(.36, .42, .05, 40), nogal, mesa, 0, .025, 0);

  // sillas, cada una distinta, como en su cartel
  const eje = V(0, 1, 0);
  const palo = (g, m, a, b, q = .018, q2 = q) => { const d = V(...b).sub(V(...a)), o = pon(new T.CylinderGeometry(q2, q, d.length(), 12), m, g); o.position.copy(V(...a)).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(eje, d.normalize()); return o; };
  const curva = (g, m, pts, q = .018) => pon(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 40, q, 10), m, g);
  const tabla = (g, m, w, h, d, x, y, z, rx = 0) => { const s = new T.Shape(), c = Math.min(w, h) * .32, a = w / 2, b = h / 2; s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.quadraticCurveTo(a, -b, a, -b + c); s.lineTo(a, b - c); s.quadraticCurveTo(a, b, a - c, b); s.lineTo(-a + c, b); s.quadraticCurveTo(-a, b, -a, b - c); s.lineTo(-a, -b + c); s.quadraticCurveTo(-a, -b, -a + c, -b);
    const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 3, curveSegments: 10 }); e.translate(0, 0, -d / 2); const o = pon(e, m, g, x, y, z); o.rotation.x = rx; return o; };
  function silla(k, color) {
    const g = new T.Group(), m = std({ color, roughness: k === 1 ? .32 : .46 }), as = .45, w = .21, f = .2, b = -.2, L = q => { for (const s of [-1, 1]) { palo(g, m, [s * (w + .02), 0, f + .03], [s * (w - .02), as, f - .02], q * .8, q); palo(g, m, [s * (w + .02), 0, b - .07], [s * (w - .02), as, b], q * .8, q); } };
    const asiento = tabla(g, m, .47, .45, .028, 0, as, 0, -Math.PI / 2); asiento.castShadow = true;
    const top = .98, bz = b - .09;
    if (k === 0) { L(.02); for (const s of [-1, 1]) palo(g, m, [s * .19, as, b], [s * .19, top, bz], .017); for (const y of [.66, .79, .92]) tabla(g, m, .43, .07, .014, 0, y, b - .05 - (y - .66) * .14, -.16); }
    if (k === 1) { L(.026); curva(g, m, [[-.24, .66, .2], [-.27, .68, 0], [-.23, .82, bz + .02], [0, .97, bz - .03], [.23, .82, bz + .02], [.27, .68, 0], [.24, .66, .2]], .024); for (const s of [-1, 1]) palo(g, m, [s * .24, .66, .2], [s * .21, as, .18], .022); for (let i = -2; i <= 2; i++) palo(g, m, [i * .062, as, b], [i * .085, .93 - Math.abs(i) * .035, bz - .01], .019); }
    if (k === 2) { L(.019); for (const s of [-1, 1]) { palo(g, m, [s * .2, as, b], [s * .2, top, bz], .017); curva(g, m, [[s * .2, .68, b - .04], [s * .26, .68, .02], [s * .25, .66, .18]], .016); palo(g, m, [s * .25, .66, .18], [s * .21, as, .16], .015); } for (const y of [.72, .92]) tabla(g, m, .44, .1, .016, 0, y, b - .045 - (y - .66) * .13, -.16); }
    if (k === 3) { L(.022); for (const s of [-1, 1]) palo(g, m, [s * .19, as, b], [s * .19, top, bz], .023); tabla(g, m, .42, .13, .03, 0, .95, bz, -.16); tabla(g, m, .42, .05, .026, 0, .6, b - .03, -.16); }
    if (k === 4) { L(.018); curva(g, m, [[-.2, as, b], [-.22, .74, b - .05], [-.13, .95, bz], [0, 1, bz - .01], [.13, .95, bz], [.22, .74, b - .05], [.2, as, b]], .018); for (let i = -2; i <= 2; i++) palo(g, m, [i * .06, as, b], [i * .062, .985 - i * i * .018, bz], .009); }
    if (k === 5) { L(.021); palo(g, m, [-.09, as, b], [-.09, .9, bz], .018); palo(g, m, [.09, as, b], [.09, .9, bz], .018); tabla(g, m, .5, .17, .024, 0, .92, bz + .01, -.18); for (const s of [-1, 1]) palo(g, m, [s * .21, .2, .2], [s * .22, .2, -.23], .012); }
    if (k !== 1) palo(g, m, [-.2, .22, .2], [.2, .22, .2], .011);
    return g;
  }

  // cuadros: la foto delante y, por detrás, el bastidor con el mes pintado a brocha
  const AW = .62, AH = .775, claro = new T.Color('#ffffff'), apagado = new T.Color('#8d8691');
  const canto = std({ color: '#e9e1d2', roughness: .95 }), piezas = SITIOS.map((s, i) => {
    const th = Math.PI + i * PASO, g = new T.Group(); g.position.set(Math.sin(th) * 1.5, 0, Math.cos(th) * 1.5); g.rotation.y = th + Math.PI; mesa.add(g);
    g.add(silla(i, s[5]));
    const c = new T.Group(); c.position.set(0, .478, .02); c.rotation.x = -.19; g.add(c);
    const caja = pon(new T.BoxGeometry(AW, AH, .034), canto, c, 0, AH / 2, 0);
    const m = new T.MeshBasicMaterial({ map: fotos[i], toneMapped: false }), foto = new T.Mesh(new T.PlaneGeometry(AW - .036, AH - .036), m); foto.position.set(0, AH / 2, .0178); foto.userData.i = caja.userData.i = i; c.add(foto);
    const tr = tex(lienzo(496, 620, (q, w, h) => {
      q.fillStyle = '#d9ccb2'; q.fillRect(0, 0, w, h); for (let k = 0; k < w; k += 3) { q.fillStyle = `rgba(90,65,35,${.03 + azar() * .06})`; q.fillRect(k, 0, 1, h); } for (let k = 0; k < h; k += 3) { q.fillStyle = `rgba(90,65,35,${.03 + azar() * .06})`; q.fillRect(0, k, w, 1); }
      q.fillStyle = s[5]; q.font = "400 " + (s[4].length > 5 ? 76 : 92) + "px 'Rammetto One','Arial Black',sans-serif"; q.textAlign = 'center'; q.save(); q.translate(w / 2, h * .29); q.rotate(-.07); q.fillText(s[4], 0, 0); q.restore();
      q.shadowColor = 'rgba(40,20,5,.5)'; q.shadowBlur = 10; for (const a of [[0, 0, w, 50], [0, h - 50, w, 50], [0, 0, 50, h], [w - 50, 0, 50, h]]) { q.fillStyle = '#c39a63'; q.fillRect(...a); } q.shadowBlur = 0;
      q.strokeStyle = 'rgba(70,40,15,.5)'; for (const [x, y, u, v] of [[0, 0, 50, 50], [w, 0, w - 50, 50], [0, h, 50, h - 50], [w, h, w - 50, h - 50]]) { q.beginPath(); q.moveTo(x, y); q.lineTo(u, v); q.stroke(); }
    }));
    const atras = new T.Mesh(new T.PlaneGeometry(AW, AH), std({ map: tr, roughness: .95 })); atras.rotation.y = Math.PI; atras.position.set(0, AH / 2, -.0178); atras.receiveShadow = true; atras.userData.i = i; c.add(atras);
    return { th, c, m, tocar: [foto, atras, caja] };
  });

  // la mesa puesta: platos, copas, botella, limones, pinceles, paleta y velas
  const torno = (pts, m, x, y, z, seg = 40, padre = mesa) => pon(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), m, padre, x, y, z);
  const loza = std({ color: '#f7f3ea', roughness: .25, side: T.DoubleSide }), vidrio = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .26, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), vino = std({ color: '#6d0f1e', roughness: .15 });
  for (let i = 0; i < N; i++) {
    const a = Math.PI + i * PASO, x = Math.sin(a), z = Math.cos(a), bx = Math.sin(a + .36), bz = Math.cos(a + .36);
    torno([[0, .006], [.075, .006], [.085, .012], [.125, .024], [.127, .02], [.085, .004], [0, 0]], loza, x * .8, AM + .002, z * .8).castShadow = false;
    const cp = torno([[0, .002], [.034, .003], [.006, .01], [.005, .085], [.028, .11], [.038, .15], [.033, .2]], vidrio, bx * .68, AM, bz * .68, 28); cp.castShadow = false; cp.renderOrder = 3;
    torno([[0, .1], [.026, .112], [.035, .14], [0, .14]], vino, bx * .68, AM, bz * .68, 24).castShadow = false;
  }
  const bot = torno([[0, 0], [.038, 0], [.04, .01], [.04, .19], [.03, .225], [.014, .25], [.013, .31], [.016, .312], [.016, .325], [0, .325]], new T.MeshPhysicalMaterial({ color: '#1d3a22', roughness: .12, clearcoat: 1 }), -.3, AM, .12); bot.rotation.y = 1;
  torno([[.0408, .06], [.0408, .15]], std({ color: '#f1e8d4', side: T.DoubleSide }), -.3, AM, .12);
  torno([[0, .008], [.07, .012], [.12, .06], [.125, .058], [.075, 0], [0, 0]], std({ color: '#4f9d92', roughness: .3, side: T.DoubleSide }), .27, AM, .2);
  const lim = new T.SphereGeometry(.036, 24, 18), lp = lim.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i); lp.setY(i, y * 1.22 + Math.sign(y) * Math.max(0, Math.abs(y) - .03) * 1.6); } lim.computeVertexNormals();
  const limon = std({ color: '#f3c81f', roughness: .5 }); [[.24, .05, .2, 1.2, .3], [.31, .05, .17, 1.5, 1.6], [.29, .052, .25, 1.4, 2.7], [.275, .1, .21, 1.3, .9]].forEach(([x, y, z, a, b]) => { const o = pon(lim, limon, mesa, x, AM + y, z); o.rotation.set(a, b, 0); });
  torno([[0, .004], [.045, .004], [.05, .11], [.053, .11], [.049, 0], [0, 0]], std({ color: '#d8cfbe', roughness: .4, side: T.DoubleSide }), .3, AM, -.2);
  [['#a52214', -.03, .02], ['#5ea99e', .02, .035], ['#e5b025', .035, -.02], ['#5f8fc4', -.02, -.03], ['#2e2e2e', .005, .003]].forEach(([c, x, z]) => { const a = [.3 + x * .5, AM + .01, -.2 + z * .5], b = [.3 + x * 2, AM + .23, -.2 + z * 2], d = b.map((v, k) => v + (v - a[k]) * .1), e = b.map((v, k) => v + (v - a[k]) * .24); palo(mesa, std({ color: '#c58b4e' }), a, b, .0045); palo(mesa, std({ color: '#cfd2d4', metalness: .7, roughness: .3 }), b, d, .006); palo(mesa, std({ color: c }), d, e, .007, .002); });
  { const s = new T.Shape(); s.moveTo(-.17, -.02); s.bezierCurveTo(-.17, .12, -.02, .15, .09, .12); s.bezierCurveTo(.2, .09, .2, -.03, .13, -.08); s.bezierCurveTo(.08, -.115, .06, -.05, .015, -.05); s.bezierCurveTo(-.04, -.05, -.02, -.12, -.08, -.12); s.bezierCurveTo(-.14, -.12, -.17, -.08, -.17, -.02); const h = new T.Path(); h.absellipse(-.09, -.05, .022, .016, 0, 7, true); s.holes.push(h);
    const p = pon(new T.ExtrudeGeometry(s, { depth: .006, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }), std({ color: '#a8703a', roughness: .4 }), mesa, -.22, AM + .004, -.27); p.rotation.set(-Math.PI / 2, 0, .5);
    ['#a52214', '#f58a2c', '#e5b025', '#3b8f4a', '#5ea99e', '#3a62a8', '#f4f1ea'].forEach((c, i) => { const a = 2.7 - i * .43, o = new T.Mesh(new T.SphereGeometry(.019, 16, 10), std({ color: c, roughness: .22 })); o.scale.set(1 + azar() * .5, 1, .45); o.position.set(Math.cos(a) * .13 + .01, Math.sin(a) * .085 + .015, .01); p.add(o); }); }
  // lámpara de campana, como la de sus cenas
  torno([[0, 0], [.07, 0], [.07, .02], [.055, .03], [0, .03]], std({ color: '#26262b', roughness: .4 }), 0, AM, 0);
  const pantalla = torno([[.052, .03], [.056, .05], [.056, .15], [.045, .185], [.02, .2], [0, .202]], new T.MeshBasicMaterial({ color: '#fff3dc' }), 0, AM, 0); pantalla.castShadow = false;
  const halo = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,236,196,1)'); d.addColorStop(.18, 'rgba(255,206,130,.5)'); d.addColorStop(.5, 'rgba(255,170,80,.12)'); d.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const brillo = (x, y, z, s, padre, color = '#ffffff', op = 1) => { const o = new T.Sprite(new T.SpriteMaterial({ map: halo, color, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); o.position.set(x, y, z); o.scale.setScalar(s); padre.add(o); return o; };
  brillo(0, AM + .12, 0, .62, mesa, '#ffffff', .5);
  const cera = std({ color: '#f6ecd6', emissive: '#c9772a', emissiveIntensity: .25 }), laton = std({ color: '#c99a4a', metalness: .65, roughness: .32 }), llamas = [];
  const gLlama = new T.LatheGeometry([[0, 0], [.0065, .008], [.0075, .016], [.004, .032], [0, .045]].map(p => new T.Vector2(...p)), 14), mLlama = new T.MeshBasicMaterial({ color: '#ffdf9a', toneMapped: false });
  [[-.07, .17, -.02], [.07, .16, .07], [.03, .2, -.13], [-.5, .1, -.32], [.5, .12, .02]].forEach(([x, h, z]) => { torno([[0, 0], [.036, 0], [.034, .008], [.012, .014], [.011, h * .4], [.018, h * .4 + .01], [0, h * .4 + .01]], laton, x * 1.35, AM, z * 1.35, 24); pon(new T.CylinderGeometry(.0095, .0095, h * .6, 14), cera, mesa, x * 1.35, AM + h * .7 + .01, z * 1.35); const l = new T.Mesh(gLlama, mLlama); l.position.set(x * 1.35, AM + h + .014, z * 1.35); mesa.add(l); llamas.push([l, brillo(x * 1.35, AM + h + .034, z * 1.35, .26, mesa, '#ffffff', .75), azar() * 9]); });

  // guirnalda de bombillas
  const cable = std({ color: '#15151a', roughness: 1 }), gB = new T.SphereGeometry(.036, 16, 12);
  [[-6.4, 3.2, -3.4, -.6, 2.95, -3.9], [-.6, 2.95, -3.9, 5, 3.3, -3.2], [-5.4, 3.5, -.6, .6, 3.15, -2.6], [.6, 3.15, -2.6, 5, 3.4, -.8]].forEach(([a, b, c, d, e, f], k) => {
    const pt = t => V(a + (d - a) * t, b + (e - b) * t - Math.sin(t * Math.PI) * .42, c + (f - c) * t);
    S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => pt(i / 12))), 40, .007, 5), cable));
    for (let i = 0; i < 7; i++) { const p = pt((i + .5) / 7), col = ['#ffd9a0', '#ffd9a0', '#ffd9a0', '#7fe3a4', '#ffd9a0', '#ffd9a0', '#8fb0ff'][(i + k * 2) % 7], o = new T.Mesh(gB, new T.MeshBasicMaterial({ color: col, toneMapped: false })); o.position.copy(p).y -= .05; S.add(o); brillo(p.x, p.y - .05, p.z, .5, S, col, .6); }
  });

  // giro: ang = 0 deja enfrente la primera fecha
  let ang = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0;
  function coloca() {
    mesa.rotation.y = ang;
    piezas.forEach(({ th, c, m }) => { const k = -Math.cos(th + ang), l = Math.max(0, k), f = l ** 5; c.scale.setScalar(k < 0 ? 1 + .15 * k : 1 + .58 * f); m.color.copy(apagado).lerp(claro, f); });
    pintaFicha(Math.round(-ang / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 34.5 : 34; cam.position.set(0, movil ? 2.3 : 2.2, movil ? 5.7 : 5.3); cam.lookAt(0, movil ? 1 : 1.08, -.4);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .16, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let angSombra = 99;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real), q = quieto();
    if (antes && !arrastra && ang === meta && real < .03 && !q) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; reloj += dt; mideRitmo(real);
    if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 20 : 5)));
    if (Math.abs(meta - ang) < .0004) ang = meta;
    llamas.forEach(([l, b, f]) => { const v = q ? 1 : 1 + Math.sin(reloj * 9 + f) * .1 + Math.sin(reloj * 23 + f * 3) * .07; l.scale.set(1, v, 1); l.rotation.z = q ? 0 : Math.sin(reloj * 4 + f) * .12; b.scale.setScalar(.26 * v); });
    vela.intensity = q ? 5 : 5 + Math.sin(reloj * 8) * .3 + Math.sin(reloj * 19) * .2;
    coloca(); if (ang !== angSombra) { r.shadowMap.needsUpdate = true; angSombra = ang; }
    r.render(S, cam);
    if (ang !== meta || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo se quedan quietas las velas y baja algo la resolución, sin verse borroso. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };

  // arrastre con ratón y dedo; un toque sobre un cuadro lo trae enfrente o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.flatMap(p => p.tocar))[0]; return t ? t.object.userData.i : -1; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * 3.6 / Math.min(900, Math.max(420, escena.clientWidth)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (i >= 0) { const de = ((Math.round(-meta / PASO) % N) + N) % N; let d = i - de; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (!d) { location.href = 'producto/' + SITIOS[i][0] + '.html'; return; } irA(d); }
    } else { const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.2, Math.min(1.2, vx * .5)) : 0; const de = Math.round(m0 / PASO), n = (meta + imp) / PASO - de; meta = (Math.abs(n) > .15 && Math.abs(n) < .5 ? de + Math.sign(n) : Math.round(de + n)) * PASO; }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = PASO * 2.4; // al llegar, la mesa da su primera vuelta
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
