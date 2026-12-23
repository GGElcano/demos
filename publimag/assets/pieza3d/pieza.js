// Pulpo de serigrafía. Las prendas son las fotos reales de la tienda, recortadas; solo la máquina y el taller están modelados.
// El nombre o el logo del visitante se estampa sobre la foto respetando la luz y las arrugas de la tela.
const PRENDAS = /*PRENDAS*/[{"s": "samoyedo", "n": "Camiseta Samoyedo", "p": "Desde 4,92 €", "t": 0, "z": [0.5, 0.44, 0.45, 0.32], "a": 1.9}, {"s": "bolsa-asa-de-algodon-organico", "n": "Bolsa asa de algodón orgánico", "p": "Pedir precio", "t": 2, "z": [0.5, 0.71, 0.74, 0.34], "a": 1.95}, {"s": "expedition", "n": "Camiseta Expedition", "p": "8,30 €", "t": 4, "z": [0.5, 0.44, 0.45, 0.32], "a": 1.9}, {"s": "dominica", "n": "Camiseta Dominica", "p": "Desde 5,64 €", "t": 0, "z": [0.5, 0.5, 0.46, 0.36], "a": 1.62}, {"s": "bost", "n": "Delantal Bost", "p": "10,40 €", "t": 0, "z": [0.5, 0.36, 0.74, 0.15], "a": 2.0}, {"s": "stafford", "n": "Camiseta Stafford", "p": "Desde 3,48 €", "t": 3, "z": [0.5, 0.44, 0.45, 0.32], "a": 1.9}, {"s": "badet", "n": "Sudadera Badet", "p": "Desde 18,17 €", "t": 1, "z": [0.5, 0.45, 0.5, 0.19], "a": 1.95}, {"s": "roma", "n": "Peto Roma", "p": "Desde 3,47 €", "t": 1, "z": [0.5, 0.45, 0.62, 0.28], "a": 1.85}]/*FIN*/;
const TINTAS = [['Blanca', '#ffffff'], ['Negra', '#17171a'], ['Fucsia', '#f01cf4'], ['Verde', '#0aa53c'], ['Amarilla', '#ffc814']];
const raiz = document.querySelector('[data-pu]'), $ = s => raiz.querySelector(s), escena = $('[data-escena]');
const N = PRENDAS.length, PASO = Math.PI * 2 / N;
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mq.matches || document.documentElement.classList.contains('quieto');
const dis = { texto: 'Tu marca', tinta: null, letra: 'rotulo', logo: null };
let actual = -1, irA = d => pintaFicha(actual + d), estampa = () => {};

function pintaFicha(i) {
  i = ((i % N) + N) % N; if (i === actual) return; actual = i;
  const p = PRENDAS[i]; $('[data-pu-nombre]').textContent = p.n; $('[data-pu-precio]').textContent = p.p;
  $('[data-pu-ver]').href = 'producto/' + p.s + '.html'; marcaTinta();
}
const tintaDe = p => dis.tinta === null ? p.t : dis.tinta;
$('[data-pu-tintas]').innerHTML = TINTAS.map((t, i) => `<button type="button" data-t="${i}" style="--t:${t[1]}" aria-label="${t[0]}" title="${t[0]}"></button>`).join('');
function marcaTinta() { raiz.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.t === tintaDe(PRENDAS[Math.max(0, actual)])))); }
pintaFicha(0);
raiz.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { dis.tinta = +b.dataset.t; marcaTinta(); estampa(); }));
raiz.querySelectorAll('[data-pu-letra]').forEach(b => b.addEventListener('click', () => {
  dis.letra = b.dataset.puLetra; raiz.querySelectorAll('[data-pu-letra]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); estampa();
}));
$('[data-pu-form]').addEventListener('submit', e => {
  e.preventDefault(); const t = $('[data-pu-texto]').value.trim();
  if (t) { if (t !== dis.texto) dis.logo = null; dis.texto = t; } estampa();
});
$('[data-pu-logo]').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const im = new Image(), u = URL.createObjectURL(f);
  im.onload = () => { dis.logo = sinFondo(im); URL.revokeObjectURL(u); $('[data-pu-nota]').textContent = 'Este es tu logo, con sus colores. No sale de tu dispositivo.'; estampa(); };
  im.onerror = () => { $('[data-pu-nota]').textContent = 'No se ha podido abrir esa imagen. Prueba con un PNG o un JPG.'; };
  im.src = u; e.target.value = '';
});
raiz.querySelectorAll('[data-pu-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.puPaso)));
escena.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { irA(d); e.preventDefault(); } });

function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); if (pinta) pinta(c.getContext('2d'), c.width, c.height); return c; }
// si el logo viene con fondo blanco de esquina a esquina, el blanco se quita
function sinFondo(im) {
  const e = Math.min(1, 700 / Math.max(im.naturalWidth || 700, im.naturalHeight || 700)), c = lienzo((im.naturalWidth || 700) * e, (im.naturalHeight || 700) * e, (g, w, h) => g.drawImage(im, 0, 0, w, h));
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width, h = c.height;
  const blanco = i => a[i + 3] > 250 && a[i] > 240 && a[i + 1] > 240 && a[i + 2] > 240;
  if ([0, w - 1, (h - 1) * w, h * w - 1].every(i => blanco(i * 4))) for (let i = 0; i < a.length; i += 4) { const m = Math.min(a[i], a[i + 1], a[i + 2]); if (m > 225) a[i + 3] = Math.round(255 * (255 - m) / 30); }
  g.putImageData(d, 0, 0); let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (a[(y * w + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return x1 > x0 ? lienzo(x1 - x0 + 2, y1 - y0 + 2, k => k.drawImage(c, -x0, -y0)) : c;
}
// el dibujo que se estampa, centrado en un hueco de w por h
function dibujo(w, h, color) {
  return lienzo(w, h, (g, w, h) => {
    if (dis.logo) { const e = Math.min(w / dis.logo.width, h / dis.logo.height), a = dis.logo.width * e, b = dis.logo.height * e; g.imageSmoothingQuality = 'high'; g.drawImage(dis.logo, (w - a) / 2, (h - b) / 2, a, b); return; }
    const firma = dis.letra === 'firma', fam = firma ? "400 100px 'Yellowtail'" : "700 100px 'Barlow Condensed'";
    const t = firma ? dis.texto : dis.texto.toUpperCase(), pal = t.split(/\s+/);
    // una o dos líneas: la partición que más grande deja la letra
    let mejor = null; g.font = fam;
    for (let k = 1; k <= pal.length; k++) {
      const l = [pal.slice(0, k).join(' '), pal.slice(k).join(' ')].filter(Boolean), an = l.map(x => g.measureText(x).width + (firma ? 26 : 0)), alt = firma ? 92 : 84;
      const e = Math.min(w / Math.max(...an), h / (l.length * alt + 22), firma ? 2.4 : 2.6); if (!mejor || e > mejor.e) mejor = { l, e, alt };
    }
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = fam.replace('100px', 100 * mejor.e + 'px');
    const paso = mejor.alt * mejor.e, y0 = h / 2 - (mejor.l.length - 1) * paso / 2 + (firma ? 27 : 35) * mejor.e;
    mejor.l.forEach((x, i) => g.fillText(x, w / 2, y0 + i * paso));
  });
}
function estampaEn(p, limpia) {
  const { foto, c } = p, g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H); g.drawImage(foto, 0, 0, W, H); if (limpia) return;
  const w = Math.round(p.z[2] * W), h = Math.round(p.z[3] * H), x = Math.round(p.z[0] * W - w / 2), y = Math.round(p.z[1] * H - h / 2);
  const tinta = dibujo(w, h, TINTAS[tintaDe(p)][1]).getContext('2d').getImageData(0, 0, w, h).data, im = g.getImageData(x, y, w, h), a = im.data;
  let s = 0, n = 0; for (let i = 0; i < a.length; i += 64) if (a[i + 3] > 200) { s += a[i] + a[i + 1] + a[i + 2]; n++; } const media = Math.max(24, s / Math.max(1, n));
  for (let i = 0; i < a.length; i += 4) {
    const t = tinta[i + 3] / 255 * (a[i + 3] / 255); if (!t) continue;
    const luz = Math.max(.72, Math.min(1.12, 1 + ((a[i] + a[i + 1] + a[i + 2] + 24) / (media + 24) - 1) * .8)) * (.985 + ((i * 7919) % 97) / 97 * .03), k = t * .965;
    for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - k) + Math.min(255, tinta[i + j] * luz) * k;
  }
  g.putImageData(im, x, y);
}
const letras = () => Promise.race([Promise.all([document.fonts.load("700 100px 'Barlow Condensed'", 'Tu marca'), document.fonts.load("400 100px 'Yellowtail'", 'Tu marca')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
const traeFoto = i => new Promise((ok, mal) => { const im = new Image(); im.onload = () => ok(im); im.onerror = mal; im.src = new URL('./g-' + i + '.webp', import.meta.url).href; });

async function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; const caja = $('[data-pu-foto]'); caja.hidden = false; caja.innerHTML = '';
  $('.pu-txt p').textContent = 'Escribe tu nombre o sube tu logo, y pasa de un artículo a otro con los botones para ver cómo queda.';
  await letras(); const l = await Promise.all(PRENDAS.map(async (p, i) => { const foto = await traeFoto(i); return { ...p, foto, c: lienzo(foto.naturalWidth, foto.naturalHeight) }; }));
  const im = new Image(); caja.appendChild(im); const pon = () => { estampaEn(l[actual]); im.src = l[actual].c.toDataURL(); im.alt = l[actual].n; };
  irA = d => { pintaFicha(actual + d); pon(); }; estampa = pon; pon();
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const [fotos] = await Promise.all([Promise.all(PRENDAS.map((_, i) => traeFoto(i))), letras()]);
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 40);
  S.background = new T.Color('#24262c'); S.fog = new T.Fog('#24262c', 9.5, 16);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const malla = (g, m, x = 0, y = 0, z = 0, sombra = 3) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(sombra & 1); o.receiveShadow = !!(sombra & 2); return o; };

  // reflejos de nave industrial para los metales: paneles de luz en el techo
  { const E = new T.Scene(); E.background = new T.Color('#3a3c44'); const p = (x, y, z, w, d, l) => { const m = new T.Mesh(new T.BoxGeometry(w, .1, d), new T.MeshBasicMaterial({ color: new T.Color(l, l, l) })); m.position.set(x, y, z); E.add(m); };
    p(-3, 5, -2, 1.6, 7, 9); p(2.5, 5, -2, 1.6, 7, 6); p(0, 4, 6, 8, 1, 3); p(0, -5, 0, 20, 20, .12);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose(); }
  S.add(new T.HemisphereLight('#ffffff', '#5b5d66', 1.15));
  const sol = new T.DirectionalLight('#fff6ea', 2.15); sol.position.set(-3.6, 7.5, .6); sol.target.position.set(.2, 0, -1.8); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 16 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .015; sol.shadow.radius = 6; S.add(sol, sol.target);

  // suelo del taller: hormigón pulido con juntas y alguna gota de tinta
  const suelo = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#6d7079'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) { const x = azar() * w, y = azar() * h, d = 50 + azar() * 170, q = g.createRadialGradient(x, y, 0, x, y, d), c = azar() > .5 ? '255,255,255' : '18,20,28'; q.addColorStop(0, `rgba(${c},.055)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - d, y - d, d * 2, d * 2); }
    for (let i = 0; i < 15000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.fillRect(azar() * w, azar() * h, 1 + azar() * 1.6, 1 + azar() * 1.6); }
    g.fillStyle = 'rgba(14,15,20,.55)'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h);
  });
  const Y0 = -1.25; const pl = malla(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: tex(suelo, 7, 7), roughness: .62, metalness: 0, envMapIntensity: .5 }), 1.1, Y0, -1.2, 2); pl.rotation.x = -Math.PI / 2; S.add(pl);
  const gotas = [[-1.3, -4.7, 2, .1], [2.35, -4.35, 4, .12], [2.55, -4.5, 4, .045], [-3.3, -3.9, 3, .08], [-3.12, -4.05, 3, .035], [.35, -5.05, 0, .07]];
  for (const [x, z, t, R] of gotas) { const o = malla(new T.CircleGeometry(R, 28), new T.MeshStandardMaterial({ color: TINTAS[t][1], roughness: .25 }), x, Y0 + .004, z, 2); o.rotation.x = -Math.PI / 2; o.scale.y = .82; S.add(o); }

  const acero = new T.MeshStandardMaterial({ color: '#c9ccd2', roughness: .3, metalness: .85 }), oscuro = new T.MeshStandardMaterial({ color: '#2b2d33', roughness: .5, metalness: .4 });
  const esmalte = new T.MeshPhysicalMaterial({ color: '#d916dd', roughness: .34, clearcoat: .7, clearcoatRoughness: .18 }), blanco = new T.MeshPhysicalMaterial({ color: '#eceef1', roughness: .38, clearcoat: .5, clearcoatRoughness: .25 });
  // caja con cantos redondeados, tumbada
  const placa = (w, l, alto, R, bis = .014) => { const s = new T.Shape(), a = w / 2, b = l / 2; s.moveTo(-a + R, -b); s.lineTo(a - R, -b); s.quadraticCurveTo(a, -b, a, -b + R); s.lineTo(a, b - R); s.quadraticCurveTo(a, b, a - R, b); s.lineTo(-a + R, b); s.quadraticCurveTo(-a, b, -a, b - R); s.lineTo(-a, -b + R); s.quadraticCurveTo(-a, -b, -a + R, -b);
    const g = new T.ExtrudeGeometry(s, { depth: alto - bis * 2, bevelSize: bis, bevelThickness: bis, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, bis - alto, 0); return g; };

  // botes de tinta por el suelo
  { const lata = new T.CylinderGeometry(.27, .25, .46, 48, 1, true), boca = new T.TorusGeometry(.27, .017, 10, 48), tinta = new T.CircleGeometry(.258, 48), chapa = new T.MeshStandardMaterial({ color: '#e6e7ea', roughness: .45, metalness: .25, side: T.DoubleSide });
    for (const [x, z, t] of [[-2.75, -4.35, 2], [-3.4, -3.35, 4], [2.95, -3.95, 3], [3.55, -3.2, 2], [-.85, -5.35, 4], [1.25, -5.2, 0]]) {
      const g = new T.Group(); g.position.set(x, Y0 + .23, z); g.add(malla(lata, chapa)); const b = malla(boca, acero, 0, .23, 0); b.rotation.x = Math.PI / 2; g.add(b);
      const banda = malla(new T.CylinderGeometry(.266, .259, .2, 48, 1, true), new T.MeshStandardMaterial({ color: TINTAS[t][1], roughness: .5 })); g.add(banda);
      const i = malla(tinta, new T.MeshPhysicalMaterial({ color: TINTAS[t][1], roughness: .16, clearcoat: 1 }), 0, .17, 0, 2); i.rotation.x = -Math.PI / 2; g.add(i); S.add(g);
    } }

  // la máquina: columna, plato y un brazo con su tabla por prenda
  S.add(malla(new T.CylinderGeometry(.3, .42, 1.1, 48), blanco, 0, Y0 + .55, 0)); S.add(malla(new T.CylinderGeometry(.95, 1.05, .1, 64), oscuro, 0, Y0 + .05, 0));
  const rueda = new T.Group(); S.add(rueda);
  rueda.add(malla(new T.CylinderGeometry(.78, .78, .16, 72), esmalte, 0, -.2, 0)); const aro = malla(new T.TorusGeometry(.78, .03, 14, 96), acero, 0, -.12, 0); aro.rotation.x = Math.PI / 2; rueda.add(aro);
  const RC = 2.52, gBrazo = placa(.2, 1.75, .13, .02), gTabla = placa(1.02, 1.92, .06, .13), gGoma = placa(.96, 1.86, .02, .11, .006), goma = new T.MeshStandardMaterial({ color: '#3a3c43', roughness: .9 }), gTor = new T.CylinderGeometry(.045, .045, .05, 6);
  const piezas = PRENDAS.map((p, i) => {
    const foto = fotos[i], g = new T.Group(); g.rotation.y = -i * PASO; rueda.add(g);
    g.add(malla(gBrazo, blanco, 0, -.1, -1.35), malla(gTabla, acero, 0, -.02, -RC), malla(gGoma, goma, 0, 0, -RC), malla(gTor, acero, 0, -.09, -.62), malla(gTor, acero, 0, -.09, -.95));
    const q = { ...p, foto, c: lienzo(foto.naturalWidth, foto.naturalHeight) }; estampaEn(q, true); q.t2 = tex(q.c);
    const al = p.a, an = al * foto.naturalWidth / foto.naturalHeight, geo = new T.PlaneGeometry(an, al, 40, 40), v = geo.attributes.position;
    for (let k = 0; k < v.count; k++) { const x = v.getX(k), y = v.getY(k), f = Math.max(0, Math.abs(x) - .47), h = Math.max(0, Math.abs(y) - .93); v.setZ(k, .012 - Math.min(.34, f * f * 1.25) - h * h * 1.2 + Math.sin(x * 7 + y * 3 + i) * .0035); }
    geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
    const m = malla(geo, new T.MeshStandardMaterial({ map: q.t2, transparent: true, alphaTest: .04, roughness: .95, envMapIntensity: .35, side: T.DoubleSide }), 0, .006 + (i % 2) * .008, -RC); m.userData.i = i; m.renderOrder = 1;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: q.t2, alphaTest: .5, side: T.DoubleSide }); g.add(m); q.m = m; return q;
  });

  // pantallas de serigrafía: marco de aluminio, malla con el dibujo abierto y rasqueta de madera
  const madera = tex(lienzo(512, 64, (g, w, h) => { g.fillStyle = '#c58f56'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(90,48,14,${.05 + azar() * .16})`; const y = azar() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .6, y - 5, w, y + 2); g.stroke(); } }));
  function cabezal() {
    const g = new T.Group(), M = new T.Group(); g.add(M); const w = 1.5, l = 1.95, b = .1, z = -RC;
    for (const s of [-1, 1]) M.add(malla(placa(b, l, .09, .015), acero, s * (w - b) / 2, .1, z), malla(placa(w, b, .09, .015), acero, 0, .101, z + s * (l - b) / 2));
    const c = lienzo(560, 740), t = tex(c), tela = malla(new T.PlaneGeometry(w - b * 1.6, l - b * 1.6), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .55, side: T.DoubleSide, depthWrite: false }), 0, .03, z, 0); tela.rotation.x = -Math.PI / 2; tela.renderOrder = 2; M.add(tela);
    M.add(malla(placa(.24, 1.2, .1, .02), blanco, 0, .2, -1.12), malla(placa(.5, .3, .12, .03), esmalte, 0, .22, z + l / 2 - .02));
    const rq = new T.Group(); M.add(rq); const mango = malla(placa(1.12, .13, .2, .035), new T.MeshStandardMaterial({ map: madera, roughness: .55 }), 0, .34, 0); rq.add(mango, malla(new T.BoxGeometry(1.08, .12, .035), oscuro, 0, .1, 0));
    const charco = malla(placa(1.02, .13, .03, .06), new T.MeshPhysicalMaterial({ color: '#fff', roughness: .15, clearcoat: 1 }), 0, .065, -.1, 2); rq.add(charco); rq.position.z = z + .68;
    const viste = (color, q) => {
      const k = c.getContext('2d'); k.clearRect(0, 0, c.width, c.height); k.fillStyle = 'rgba(64,150,112,.8)'; k.fillRect(0, 0, c.width, c.height);
      k.globalCompositeOperation = 'destination-out'; k.globalAlpha = .75; const e = c.width / (w - b * 1.6), dw = q.z[2] * q.a * q.c.width / q.c.height * e, dh = q.z[3] * q.a * e; k.drawImage(dibujo(dw, dh, '#000'), c.width / 2 - dw / 2, c.height / 2 + (q.z[1] - .5) * q.a * e - dh / 2, dw, dh); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.strokeStyle = 'rgba(255,255,255,.07)'; k.lineWidth = 1;
      for (let i = 0; i < c.width; i += 5) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, c.height); k.stroke(); } for (let i = 0; i < c.height; i += 5) { k.beginPath(); k.moveTo(0, i); k.lineTo(c.width, i); k.stroke(); }
      t.needsUpdate = true; charco.material.color.set(color);
    };
    S.add(g); return { g, M, rq, viste, z };
  }
  const cab = cabezal(), otro = cabezal(), APARCA = 1.95, ALTO = .62; otro.g.rotation.y = 1.98; otro.M.position.y = ALTO; cab.M.position.y = ALTO; cab.g.rotation.y = -APARCA;
  cab.viste(TINTAS[tintaDe(PRENDAS[0])][1], piezas[0]); otro.viste(TINTAS[3][1], piezas[5]);
  S.add(malla(new T.CylinderGeometry(.34, .4, .95, 56), blanco, 0, .3, 0), malla(new T.CylinderGeometry(.4, .4, .12, 56), esmalte, 0, .83, 0), malla(new T.CylinderGeometry(.13, .13, .08, 6), acero, 0, .92, 0));

  // giro: ang 0 deja delante la primera prenda
  let ang = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, faseT = -1, puesto = true;
  const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const todas = () => { piezas.forEach(q => { estampaEn(q); q.t2.needsUpdate = true; }); puesto = true; };
  // la estampación, en segundos: entra girando, baja, pasa la rasqueta, sube y se va
  function posa(t) {
    const entra = suave(t / .55) - suave((t - 2.15) / .6), baja = suave((t - .5) / .3) - suave((t - 1.8) / .35), pasa = suave((t - .85) / .8);
    cab.g.rotation.y = -APARCA * (1 - entra); cab.M.position.y = ALTO - (ALTO - .02) * baja; cab.rq.position.z = cab.z + .68 - 1.32 * pasa + 1.32 * suave((t - 2.2) / .5);
  }
  estampa = () => {
    const q = piezas[actual]; cab.viste(TINTAS[tintaDe(q)][1], q);
    if (quieto()) { todas(); r.shadowMap.needsUpdate = true; pinta(); return; }
    meta = Math.round(meta / PASO) * PASO; puesto = false; faseT = 0; despierta();
  };
  function pinta() { rueda.rotation.y = ang; pintaFicha(Math.round(ang / PASO)); r.render(S, cam); }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 29 : 28.5; cam.position.set(0, 6.3, movil ? 1.75 : 1.6); cam.lookAt(0, 0, movil ? -2.02 : -1.84);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h); cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; pinta(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; ritmo(real); const q = quieto();
    if (q && faseT >= 0) { faseT = -1; posa(0); todas(); }
    if (q && !arrastra) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 24 : 6))); if (Math.abs(meta - ang) < .0005) ang = meta;
    if (faseT >= 0) { faseT += dt; if (!puesto && faseT > 1.7) todas(); posa(faseT); if (faseT > 2.8) { faseT = -1; posa(0); } }
    r.shadowMap.needsUpdate = true; pinta(); if (ang !== meta || faseT >= 0 || arrastra) despierta(); else antes = 0;
  }
  // si el equipo va justo se aligera la sombra y algo la resolución, nunca por debajo de 1,5; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, vivo = 0;
  function ritmo(s) { if (lento || s > .4) return; if (vivo < 2) { vivo += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .045) { lento = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  const suelta0 = () => { if (faseT < 0) return; if (!puesto) todas(); if (faseT < .5) { faseT = -1; posa(0); } else faseT = Math.max(faseT, 1.95); };
  irA = d => { suelta0(); meta = (Math.round(meta / PASO) + d) * PASO; if (quieto()) { ang = meta; r.shadowMap.needsUpdate = true; pinta(); } despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  const toca = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam); const t = rayo.intersectObjects(piezas.map(p => p.m))[0]; return t ? t.object.userData.i : -1; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; suelta0(); arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 - (e.clientX - x0) * 2.7 / Math.min(1000, Math.max(430, escena.clientWidth)); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0 / PASO) * PASO; const i = toca(e);
      if (i >= 0) { let d = i - ((Math.round(meta / PASO) % N) + N) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (!d) { location.href = 'producto/' + PRENDAS[i].s + '.html'; return; } irA(d); }
    } else { const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1, Math.min(1, vx * .45)) : 0; const d = (meta - imp - m0) / PASO; meta = (Math.round(m0 / PASO) + Math.round(d + Math.sign(d) * .34)) * PASO; } // con un tercio del camino ya pasa al siguiente
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  posa(0); if (quieto()) todas(); medida(); new ResizeObserver(medida).observe(escena);
  let llegada = !quieto(); // al llegar, la máquina hace su primera estampación
  new IntersectionObserver(es => { const e = es[es.length - 1]; visible = e.isIntersecting; antes = 0; if (llegada && e.intersectionRatio > .45) { llegada = false; estampa(); } despierta(); }, { threshold: [.02, .5] }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); mq.addEventListener('change', despierta);
}
