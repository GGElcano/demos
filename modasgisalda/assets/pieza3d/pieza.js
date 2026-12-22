// Armario con dos barras: arriba las prendas superiores, abajo pantalones y falda.
// Las prendas son las fotos reales de la tienda; solo el armario está modelado.
const ROPA = [
  [['satin', 'camisa-satin-murcielago', 'Camisa Satín Murcielago', 16.99], ['luxury', 'chaqueta-polipiel-luxury', 'Chaqueta Polipiel Luxury', 27.99],
   ['bluson', 'bluson-alaska', 'Bluson Alaska', 16.99], ['chaleco', 'chaleco-trend-chic', 'Chaleco Trend Chic', 19.99], ['rebeca', 'rebeca-wild-couture', 'Rebeca Wild Couture', 16.99]],
  [['elite', 'pantalon-palazzo-elite', 'Pantalón Palazzo Élite', 21.99], ['origami', 'pantalon-palazzo-origami', 'Pantalón Palazzo Origami', 17.99],
   ['falda', 'falda-polipiel-milano', 'Falda Polipiel Milano', 27.99], ['manhattan', 'pantalon-manhattan', 'Pantalón Manhattan', 18.99], ['balloon', 'pantalon-polipiel-balloon-chic', 'Pantalón Polipiel Balloon Chic', 19.99]]
];
const FOTOS = { satin: 40, luxury: 21, bluson: 19, chaleco: 11, rebeca: 6, elite: 64, origami: 37, falda: 15, manhattan: 97, balloon: 16 };
const raiz = document.querySelector('[data-ar]'), escena = raiz.querySelector('[data-escena]');
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mq.matches || document.documentElement.classList.contains('quieto');
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const mod = (a, n) => ((a % n) + n) % n;
const elegida = [0, 0]; let mueve = null, activa = 0;

function ficha(b, i) {
  i = mod(i, ROPA[b].length); if (elegida[b] === i) return; elegida[b] = i;
  const p = ROPA[b][i], a = raiz.querySelector(`[data-ar-nom="${b}"]`);
  a.href = 'producto/' + p[1] + '.html'; a.querySelector('b').textContent = p[2]; a.querySelector('span').textContent = euro(p[3]);
  raiz.querySelector('[data-ar-total]').textContent = euro(ROPA[0][elegida[0]][3] + ROPA[1][elegida[1]][3]);
}
const pasa = (b, d) => mueve ? mueve(b, d) : (ficha(b, elegida[b] + d), fotoFija(b));
function fotoFija(b) { const p = ROPA[b][elegida[b]], im = raiz.querySelector(`[data-ar-foto-${b}]`); im.src = 'assets/pieza3d/a-' + p[0] + '.webp'; im.alt = p[2]; }
raiz.querySelectorAll('[data-ar-paso]').forEach(x => x.addEventListener('click', () => { const [b, d] = x.dataset.arPaso.split(',').map(Number); activa = b; pasa(b, d); }));
raiz.querySelector('[data-ar-bolsa]').addEventListener('click', () => {
  [0, 1].forEach(b => { const p = ROPA[b][elegida[b]]; window.GGanadir && window.GGanadir({ s: p[1], n: p[2], p: p[3], img: 'assets/p/' + FOTOS[p[0]] + '-e.webp', c: 1 }); });
  const av = document.querySelector('.aviso'); if (av) av.textContent = 'Las dos prendas están en tu bolsa';
});
escena.addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (k) pasa(activa, k); else if (e.key === 'ArrowUp') activa = 0; else if (e.key === 'ArrowDown') activa = 1; else return;
  e.preventDefault();
});
function sinWebgl() {
  mueve = null; escena.hidden = true; escena.style.display = 'none'; raiz.querySelector('[data-ar-foto]').hidden = false; fotoFija(0); fotoFija(1);
  raiz.querySelector('[data-ar-ayuda]').textContent = 'Cambia la prenda de arriba y la de abajo con los botones y mira cuánto suma el conjunto.';
}
let hay = false; try { hay = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { hay = false; }
if (!hay) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(monta).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

async function monta(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(); S.background = new T.Color('#2a2827');
  const cam = new T.PerspectiveCamera(27, 1, .1, 60), movil = () => innerWidth <= 860;
  const std = (color, roughness, extra) => new T.MeshStandardMaterial({ color, roughness, ...extra });
  let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

  // entorno sencillo para que el oro rosa tenga reflejos
  const pm = new T.PMREMGenerator(r), E = new T.Scene(); E.background = new T.Color('#3b2f2d');
  const panel = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  panel('#fff1e6', 7, 0, 6, 3, 7, 2.4); panel('#ffd9cc', 4, -6, 1, 3, 1.4, 6); panel('#ffffff', 5, 6, 2, 4, 1, 5);
  S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55;

  S.add(new T.HemisphereLight('#fff0ea', '#5a3f3b', .9));
  const foco = new T.SpotLight('#fff0e2', 210, 26, .46, .75, 1.8); foco.position.set(-3.2, 7.4, 8.6); foco.target.position.set(0, 2.2, -.4);
  foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 5; foco.shadow.camera.far = 17; foco.shadow.bias = -.0008; foco.shadow.radius = 6; S.add(foco, foco.target);
  const luz = new T.PointLight('#ffcfb0', 9, 6, 1.7); luz.position.set(0, 4.75, .1); S.add(luz);

  const oro = std('#d9a08f', .24, { metalness: .95 }), negro = std('#191716', .38), pared = std('#2f2c2b', .92), AN = movil() ? 1.72 : 2.35, ALTO = 5, FON = -1.15;
  // listones del fondo del armario
  const listones = lienzo(1024, 1024, (g, w, h) => {
    const n = 16, p = w / n;
    for (let i = 0; i < n; i++) {
      const gr = g.createLinearGradient(i * p, 0, (i + 1) * p, 0); gr.addColorStop(0, '#8d625c'); gr.addColorStop(.12, '#c99a91'); gr.addColorStop(.5, '#d3a69d'); gr.addColorStop(.88, '#bd8d84'); gr.addColorStop(1, '#7d544f');
      g.fillStyle = gr; g.fillRect(i * p, 0, p, h);
    }
    for (let i = 0; i < 5000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,235,228,.05)' : 'rgba(70,30,26,.05)'; g.fillRect(azar() * w, azar() * h, 1.4, 14 + azar() * 60); }
  });
  listones.repeat.set(AN / 1.5, 1);
  const fondo = new T.Mesh(new T.PlaneGeometry(AN * 2 + .4, ALTO + .3), new T.MeshStandardMaterial({ map: listones, roughness: .85 })); fondo.position.set(0, ALTO / 2, FON); fondo.receiveShadow = true; S.add(fondo);

  // hueco en arco: pared, canto interior y moldura de oro rosa
  const arco = (a, h) => { const p = new T.Path(), q = .95; p.moveTo(-a, 0); p.lineTo(-a, h - q); p.absellipse(0, h - q, a, q, Math.PI, 0, true); p.lineTo(a, 0); return p; };
  const muro = new T.Shape(); muro.moveTo(-14, -4); muro.lineTo(14, -4); muro.lineTo(14, 12); muro.lineTo(-14, 12); muro.closePath();
  const hueco = arco(AN, ALTO); hueco.closePath(); muro.holes.push(hueco);
  const frente = new T.Mesh(new T.ShapeGeometry(muro, 48), pared); frente.position.z = .62; S.add(frente);
  const pts = arco(AN, ALTO).getPoints(64), pos = [], ix = [];
  pts.forEach((p, i) => { pos.push(p.x, p.y, .62, p.x, p.y, FON); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setIndex(ix); cg.computeVertexNormals();
  S.add(new T.Mesh(cg, std('#b98a81', .9, { side: T.DoubleSide })));
  const curva = new T.CurvePath(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > 1e-4) curva.add(new T.LineCurve3(new T.Vector3(pts[i - 1].x, pts[i - 1].y, .64), new T.Vector3(pts[i].x, pts[i].y, .64)));
  S.add(new T.Mesh(new T.TubeGeometry(curva, 260, .035, 10), oro));
  const base = new T.Mesh(new T.BoxGeometry(AN * 2 + .06, .14, 1.9), std('#3a2b29', .35)); base.position.set(0, -.07, -.27); base.receiveShadow = true; S.add(base);
  const filo = new T.Mesh(new T.BoxGeometry(AN * 2 + .06, .03, .03), oro); filo.position.set(0, 0, .67); S.add(filo);

  // barras y balda con luz
  const YB = [4.22, 2.36], cil = (rad, l) => { const g = new T.CylinderGeometry(rad, rad, l, 20); g.rotateZ(Math.PI / 2); return g; };
  YB.forEach(y => { const m = new T.Mesh(cil(.032, AN * 2), oro); m.position.set(0, y, 0); m.castShadow = true; S.add(m); });
  const balda = new T.Mesh(new T.BoxGeometry(AN * 2, .05, .95), std('#a87870', .6)); balda.position.set(0, 2.56, -.66); balda.castShadow = balda.receiveShadow = true; S.add(balda);
  const tira = new T.Mesh(new T.BoxGeometry(AN * 2, .014, .02), new T.MeshBasicMaterial({ color: '#ffe2cf', toneMapped: false })); tira.position.set(0, 2.53, -.17); S.add(tira);
  const luz2 = new T.PointLight('#ffcfb0', 3.4, 3.6, 1.6); luz2.position.set(0, 2.3, -.6); S.add(luz2);

  // prendas: foto real con una ligera curva, colgada de un gancho
  const carga = new T.TextureLoader(), ganchoG = new T.TubeGeometry(new T.CatmullRomCurve3([[.05, -.01, 0], [.045, .035, 0], [0, .052, 0], [-.045, .03, 0], [-.04, -.03, 0], [0, -.07, 0], [0, -.17, 0]].map(p => new T.Vector3(...p))), 40, .0085, 8);
  const COL = [new T.Color('#ffffff'), new T.Color('#9d8580')], ALT = [{ satin: 1.33, luxury: 1.42, bluson: 1.36, chaleco: 1.5, rebeca: 1.4 }, { elite: 2.02, origami: 2.0, falda: 1.86, manhattan: 2.0, balloon: 1.84 }];
  const barras = await Promise.all(ROPA.map(async (lista, b) => {
    const N = lista.length, tx = await Promise.all(lista.map(p => carga.loadAsync(new URL('./a-' + p[0] + '.webp', import.meta.url).href)));
    const perchas = [];
    for (let k = 0; k < N * 2; k++) {
      const i = k % N, t = tx[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
      const alto = ALT[b][lista[i][0]], ancho = alto * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, alto, 18, 12), q = g.attributes.position;
      for (let n = 0; n < q.count; n++) { const u = q.getX(n) / (ancho / 2), v = .5 - q.getY(n) / alto; q.setZ(n, (1 - u * u) * ancho * .11 + Math.sin(u * 7) * .012 * v); }
      const sinPercha = lista[i][0] === 'balloon', baja = sinPercha ? .27 : .155;
      g.translate(0, -alto / 2 - baja, 0);
      const mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .06, side: T.DoubleSide, toneMapped: false });
      const tela = new T.Mesh(g, mat); tela.castShadow = true; tela.userData = { b, k };
      tela.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
      const G = new T.Group(); G.add(tela, new T.Mesh(ganchoG, oro));
      if (sinPercha) { // percha de pinzas: solo se ve el soporte, la prenda sigue siendo la foto
        const m = new T.Mesh(cil(.017, ancho * .74), negro); m.position.y = -.185; G.add(m);
        for (const s of [-1, 1]) { const c = new T.Mesh(new T.BoxGeometry(.05, .13, .05), negro); c.position.set(s * ancho * .27, -.25, ancho * .085); G.add(c); }
      }
      G.position.y = YB[b]; S.add(G); perchas.push({ G, tela, mat, k });
    }
    return { N, perchas, pos: 0, meta: 0, vel: 0, vai: 0, vv: 0 };
  }));

  function coloca() {
    barras.forEach((B, b) => {
      const M = B.perchas.length, hueco1 = b ? 1.0 : 1.1;
      B.perchas.forEach(({ G, mat, k }) => {
        let d = mod(k - B.pos + M / 2, M) - M / 2; const s = Math.sign(d) || 1, a = Math.abs(d), c = Math.min(a, 1), e = c * c * (3 - 2 * c);
        const x = s * (e * hueco1 + Math.max(0, a - 1) * .37);
        G.position.x = x; G.position.z = .34 * (1 - e); G.scale.setScalar(1 + .1 * (1 - e)); G.visible = Math.abs(x) < AN + .5;
        G.rotation.y = s * e * 1.13 + B.vai * .25 * (1 - e); G.rotation.z = B.vai * (.55 + .45 * Math.cos(k * 2.1));
        mat.color.copy(COL[0]).lerp(COL[1], e);
      });
      ficha(b, Math.round(B.pos));
    });
  }
  let pide = 0, visible = false, antes = 0, lento = false, arr = 0, nR = 0, sR = 0;
  const despierta = () => { if (!pide && visible) pide = requestAnimationFrame(cuadro); };
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const m = movil();
    cam.position.set(0, 2.75, m ? 11.2 : 11.6); cam.lookAt(0, m ? 2.4 : 2.68, 0);
    if (m) { cam.fov = 26.5; cam.clearViewOffset(); } else { cam.fov = 28.6; cam.setViewOffset(w, h, -w * .175, 0, w, h); }
    cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(); antes = ms; ritmo(real);
    let sigue = false;
    barras.forEach((B, b) => {
      const p0 = B.pos, coge = agarre && agarre.b === b;
      if (q) B.pos = B.meta; else B.pos += (B.meta - B.pos) * (1 - Math.exp(-dt * (coge ? 20 : 5.5)));
      if (Math.abs(B.meta - B.pos) < .0006) B.pos = B.meta;
      const v = q ? 0 : Math.max(-6, Math.min(6, (B.pos - p0) / dt));
      if (q) B.vai = B.vv = 0; else for (let k = 0, h = dt / 4; k < 4; k++) { B.vv += (-B.vai * 46 - B.vv * 3.4 + v * 1.5) * h; B.vai += B.vv * h; }
      B.vai = Math.max(-.2, Math.min(.2, B.vai));
      if (B.pos !== B.meta || Math.abs(B.vai) > .0008 || Math.abs(B.vv) > .004) sigue = true; else B.vai = B.vv = 0;
    });
    coloca(); r.shadowMap.needsUpdate = true; r.render(S, cam);
    if (sigue) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, sin verse borroso; los dos primeros segundos no cuentan
  function ritmo(s) {
    if (lento) return; if (arr < 2) { arr += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.min(r.getPixelRatio(), Math.max(1, Math.min(devicePixelRatio || 1, 1.5)))); medida(); } nR = sR = 0;
  }
  mueve = (b, d) => { const B = barras[b]; B.meta = Math.round(B.meta) + d; despierta(); };

  // arrastre: la mitad de arriba mueve una barra y la de abajo la otra; tocar una prenda la trae o abre su ficha
  let agarre = null; const lanza = new T.Raycaster(), pun = new T.Vector2(), V = new T.Vector3();
  const barraEn = e => { const c = escena.getBoundingClientRect(); V.set(0, 2.5, 0).project(cam); return (e.clientY - c.top) / c.height < (1 - V.y) / 2 ? 0 : 1; };
  const porPaso = () => movil() ? 120 : 170;
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; const b = barraEn(e), B = barras[b]; activa = b; B.meta = B.pos;
    agarre = { b, x: e.clientX, y: e.clientY, m: B.pos, ux: e.clientX, ut: performance.now(), vx: 0 };
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!agarre) return; const t = performance.now(); agarre.vx = agarre.vx * .6 + (e.clientX - agarre.ux) / Math.max(8, t - agarre.ut) * .4; agarre.ux = e.clientX; agarre.ut = t;
    barras[agarre.b].meta = agarre.m - (e.clientX - agarre.x) / porPaso(); despierta();
  });
  const suelta = e => {
    if (!agarre) return; const g = agarre, B = barras[g.b]; agarre = null; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) {
      B.meta = Math.round(g.m); const c = escena.getBoundingClientRect(); pun.set((e.clientX - c.left) / c.width * 2 - 1, 1 - (e.clientY - c.top) / c.height * 2); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(barras.flatMap(x => x.perchas.filter(p => p.G.visible).map(p => p.tela)))[0];
      if (t) { const u = t.object.userData, X = barras[u.b], M = X.perchas.length, d = Math.round(mod(u.k - X.meta + M / 2, M) - M / 2); if (d) X.meta = Math.round(X.meta) + d; else { location.href = 'producto/' + ROPA[u.b][u.k % X.N][1] + '.html'; return; } }
    } else {
      const imp = performance.now() - g.ut < 90 && !quieto() ? Math.max(-1.6, Math.min(1.6, g.vx * 1.1)) : 0;
      let m = Math.round(B.meta - imp); if (m === Math.round(g.m) && Math.abs(e.clientX - g.x) > 45) m += e.clientX < g.x ? 1 : -1; B.meta = m;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) { barras[0].pos = -2.4; barras[1].pos = 2.4; } // al llegar, las perchas corren hasta su sitio
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mq.addEventListener('change', despierta);
}
