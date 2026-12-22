// Barra de gimnasio que se carga con la bolsa. Los productos son las fotos reales de la tienda; solo el gimnasio está modelado.
const PRODUCTOS = [
  {"s": "creatina-monohidrato-200-mesh-mf-canarias", "t": "Creatina Monohidrato 200 Mesh 500gr", "n": "Creatina Monohidrato 200 Mesh 500gr, mF Canarias", "p": 23.9, "img": "assets/p/mf20-0.webp", "f": "v-creatina.webp", "a": 1.0},
  {"s": "whey-probiotic", "t": "WHEY Probiotic 1814g", "n": "WHEY Probiotic 1814g, mF Canarias", "p": 76.9, "img": "assets/p/mf1-0.webp", "f": "v-whey.webp", "a": 1.32},
  {"s": "shaker-turquesa-soy-canarias-750ml-mf-canarias", "t": "Shaker Turquesa “Soy Canarias” 750ml", "n": "Shaker Turquesa “Soy Canarias” 750ml, mF Canarias", "p": 4.99, "img": "assets/p/mf4-0.webp", "f": "v-shaker.webp", "a": 1.2},
  {"s": "glutamina-kyowa-500g-mf-canarias", "t": "Glutamina Kyowa® 500g", "n": "Glutamina Kyowa® 500g, mF Canarias", "p": 29.9, "img": "assets/p/mf5-0.webp", "f": "v-glutamina.webp", "a": 0.98},
  {"s": "crema-de-arroz-dino-cookies-900g-mf-canarias", "t": "CREMA DE ARROZ DINO COOKIES", "n": "CREMA DE ARROZ DINO COOKIES, mF Canarias", "p": 11.9, "img": "assets/p/mf6-0.webp", "f": "v-arroz.webp", "a": 1.2},
  {"s": "isowhey-907g-mf-canarias", "t": "ISOWHEY 907g", "n": "ISOWHEY 907g, mF Canarias", "p": 52.9, "img": "assets/p/mf3-0.webp", "f": "v-isowhey.webp", "a": 1.24},
  {"s": "toalla-de-entrenamiento-mas-fuerte-que-el-gofio-mf-canarias", "t": "Toalla de Entrenamiento Más Fuerte que el Gofio", "n": "Toalla de Entrenamiento Más Fuerte que el Gofio, mF Canarias", "p": 9.9, "img": "assets/p/mf8-0.webp", "f": "v-toalla.webp", "a": 1.28},
  {"s": "bcaa-glutamina-hmb-500g-muscle-force-canarias", "t": "BCAA + GLUTAMINA + HMB 500g", "n": "BCAA + GLUTAMINA + HMB 500g, mF Canarias", "p": 30.3, "img": "assets/p/mf19-0.webp", "f": "v-bcaa.webp", "a": 0.98},
  {"s": "multivitaminico-vita-complex-90-capsulas-mf-canarias", "t": "Multivitamínico Vita Complex 90 cápsulas", "n": "Multivitamínico Vita Complex 90 cápsulas, mF Canarias", "p": 14.9, "img": "assets/p/mf7-0.webp", "f": "v-vita.webp", "a": 0.92}
];
const ENVIO = 50, CLAVE = 'bolsa-muscleforce-canarias';
const raiz = document.querySelector('[data-gy]');
const escena = raiz.querySelector('[data-escena]');
const N = PRODUCTOS.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const euro = v => { const t = v.toFixed(2).replace('.', ','); return (t.endsWith(',00') ? t.slice(0, -3) : t) + '\u00a0€'; };
const q = s => raiz.querySelector(s);
let actual = 0, irA = () => {}, alCambiar = () => {};

const bolsa = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { return []; } };
// lo que hay en la barra: la bolsa y, si aún no está dentro, el producto que queda delante
function carga() {
  const b = bolsa(), p = PRODUCTOS[actual], dentro = b.some(x => x.s === p.s), discos = [];
  b.forEach(x => { for (let i = 0; i < x.c; i++) discos.push({ id: x.s + '#' + i, p: +x.p }); });
  discos.sort((a, c) => c.p - a.p);
  if (!dentro) discos.push({ id: p.s + '#0', p: p.p });
  return { discos, dentro, total: discos.reduce((a, d) => a + d.p, 0) };
}
function pinta() {
  const p = PRODUCTOS[actual], c = carga();
  q('[data-gy-nombre]').textContent = p.t; q('[data-gy-precio]').textContent = euro(p.p);
  q('[data-gy-ver]').href = 'producto/' + p.s + '.html';
  q('[data-gy-mete]').textContent = c.dentro ? 'Añadir otro' : 'Añadir a la bolsa';
  const falta = ENVIO - c.total;
  q('[data-gy-estado]').textContent = falta > .004
    ? (c.dentro ? 'En tu bolsa hay ' + euro(c.total) + '. ' : 'Con este producto llevarías ' + euro(c.total) + '. ') + 'Te faltan ' + euro(falta) + ' para el envío gratis a las islas.'
    : (c.dentro ? 'Tu bolsa ya tiene' : 'Con este producto tienes') + ' el envío gratis a todas las islas.';
  alCambiar(c);
}
function pon(i) { i = ((i % N) + N) % N; if (i !== actual) { actual = i; pinta(); } }
raiz.querySelectorAll('[data-gy-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.gyPaso)));
q('[data-gy-mete]').addEventListener('click', () => { const p = PRODUCTOS[actual]; window.GGanadir && window.GGanadir({ s: p.s, n: p.n, p: p.p, img: p.img, c: 1 }); });
document.addEventListener('click', () => setTimeout(pinta, 0)); // la bolsa también cambia desde el catálogo y el panel
addEventListener('storage', pinta); addEventListener('pageshow', pinta);
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q('[data-gy-foto]').hidden = false;
  q('.gy-txt p').textContent = 'Pasa de un producto a otro con los botones y mira cuánto te falta para el envío gratis a las islas, que empieza en 50 €.';
  alCambiar = () => {}; irA = d => pon(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
pinta();
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

function lienzo(w, h, dib) { const c = document.createElement('canvas'); c.width = w; c.height = h; dib(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // azar con semilla

async function montar(T) {
  try { await Promise.all([document.fonts.load("900 90px 'Montserrat'"), document.fonts.load("700 40px 'Montserrat'")]); } catch (e) {}
  const fotos = await Promise.all(PRODUCTOS.map(p => new T.TextureLoader().loadAsync(new URL('./' + p.f, import.meta.url).href)));
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#07121d'); S.fog = new T.Fog('#07121d', 12, 24);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const M = o => new T.MeshStandardMaterial(o);

  // reflejos del metal: una sala oscura con tubos de luz
  { const s = new T.Scene(); s.background = new T.Color('#0c1620');
    const luz = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .1), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    luz('#fff3dd', 9, 6, .7, 0, 5, 2); luz('#dcecff', 6, .6, 5, 5, 1, 3); luz('#4aa3ee', 5, .6, 5, -5, 1, 1); luz('#fff', 2, 8, 1.4, 0, 1.6, 6); luz('#8a6a45', 1, 8, 8, 0, -5, 0);
    const g = new T.PMREMGenerator(r); S.environment = g.fromScene(s, .03).texture; S.environmentIntensity = .75; g.dispose(); }
  S.add(new T.HemisphereLight('#d5e8ff', '#2a2017', .7));
  const foco = new T.SpotLight('#fff0d8', 210, 26, .5, .75, 1.8);
  foco.position.set(-2.6, 7, 6.4); foco.target.position.set(0, .7, .2); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 16; foco.shadow.bias = -.0005; foco.shadow.normalBias = .015; foco.shadow.radius = 4;
  const contra = new T.PointLight('#2f9af0', 11, 9, 1.8); contra.position.set(2.8, 3, -1.4);
  S.add(foco, foco.target, contra);

  const gim = new T.Group(); S.add(gim); // todo el gimnasio va en escorzo para ver la cara de los discos
  // suelo de caucho moteado
  const caucho = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#1b1f24'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(255,255,255,.07)', 'rgba(0,0,0,.35)', 'rgba(52,140,214,.5)', 'rgba(170,185,200,.3)'][azar() * 4 | 0]; const s = 1 + azar() * 3; g.fillRect(azar() * w, azar() * h, s, s * (.5 + azar())); }
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(40, 24), M({ map: tex(caucho, 20, 12), roughness: .92 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.09; suelo.receiveShadow = true; gim.add(suelo);
  // tarima de levantamiento: roble en el centro y caucho a los lados
  const roble = lienzo(2048, 1024, (g, w, h) => {
    const n = 9, a = h / n;
    for (let i = 0; i < n; i++) {
      let x = -azar() * 900;
      while (x < w) {
        const l = 900 + azar() * 600, lum = 47 + azar() * 10;
        g.fillStyle = `hsl(${31 + azar() * 4},46%,${lum}%)`; g.fillRect(x, i * a, l, a);
        for (let k = 0; k < 46; k++) { g.strokeStyle = `rgba(${azar() > .45 ? '92,52,18' : '255,222,170'},${.05 + azar() * .12})`; g.lineWidth = .7 + azar() * 2; const y = i * a + azar() * a; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + azar() * 14 - 7, x + l * .6, y + azar() * 14 - 7, x + l, y); g.stroke(); }
        g.fillStyle = 'rgba(40,20,6,.7)'; g.fillRect(x + l - 2, i * a, 3, a); x += l;
      }
      g.fillStyle = 'rgba(40,20,6,.65)'; g.fillRect(0, i * a, w, 3);
    }
  });
  const caja = (w, h, d, m, x, y, z, padre = gim) => { const c = new T.Mesh(new T.BoxGeometry(w, h, d), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; padre.add(c); return c; };
  caja(9, .09, 4.6, M({ map: tex(roble, 2.2, 1.4), roughness: .5, envMapIntensity: .5 }), 0, -.045, 1);

  // pared: hormigón pintado con la franja azul y amarilla de la casa
  const pared = lienzo(2048, 1024, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#16314a'); d.addColorStop(.6, '#0f2336'); d.addColorStop(1, '#0a1826'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#115f99'; g.fillRect(0, h * .6, w, h * .17); g.fillStyle = '#c99f16'; g.fillRect(0, h * .575, w, h * .018);
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)'; const s = 1 + azar() * 7; g.fillRect(azar() * w, azar() * h, s, s); }
    for (const x of [.17, .5, .83]) { const b = g.createRadialGradient(w * x, 0, 10, w * x, h * .1, h * .85); b.addColorStop(0, 'rgba(190,225,255,.5)'); b.addColorStop(.35, 'rgba(110,175,235,.2)'); b.addColorStop(1, 'rgba(60,120,180,0)'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
    g.fillStyle = 'rgba(3,9,15,.5)'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 4, h);
    const o = g.createLinearGradient(0, h * .8, 0, h); o.addColorStop(0, 'rgba(3,9,15,0)'); o.addColorStop(1, 'rgba(3,9,15,.75)'); g.fillStyle = o; g.fillRect(0, h * .8, w, h * .2);
  });
  const muro = new T.Mesh(new T.PlaneGeometry(40, 5), new T.MeshBasicMaterial({ map: tex(pared, 4, 1), color: '#c4c4c4' }));
  muro.position.set(0, 2.4, -3); gim.add(muro);
  const tubo = new T.MeshBasicMaterial({ color: '#f3f9ff', toneMapped: false });
  for (let i = -5; i < 6; i++) { const t = new T.Mesh(new T.CapsuleGeometry(.03, 2, 4, 10), tubo); t.rotation.z = Math.PI / 2; t.position.set(i * 3.33 + 1.67, 4.35, -2.9); gim.add(t); }

  // jaula: montantes azules con agujeros, ganchos y travesaño
  const azul = M({ color: '#1074bb', roughness: .34, metalness: .3 }), negro = M({ color: '#15181c', roughness: .5, metalness: .4 }), cromo = M({ color: '#dfe5ea', roughness: .17, metalness: 1 }), hierro = M({ color: '#8f989f', roughness: .3, metalness: 1 });
  const XJ = .74, Y0 = 1.72, ALTO = 3.02;
  for (const s of [-1, 1]) {
    caja(.13, ALTO, .13, azul, s * XJ, ALTO / 2, -.17); caja(.13, ALTO, .13, azul, s * XJ, ALTO / 2, -1.25);
    caja(.13, .1, 1.95, azul, s * XJ, .05, -.6); caja(.11, .11, 1, azul, s * XJ, ALTO - .06, -.7);
    const ag = new T.InstancedMesh(new T.CylinderGeometry(.021, .021, .006, 14), new T.MeshBasicMaterial({ color: '#04080c' }), 26), O = new T.Object3D(); O.rotation.x = Math.PI / 2;
    for (let i = 0; i < 26; i++) { O.position.set(s * XJ, .3 + i * .1, -.104); O.updateMatrix(); ag.setMatrixAt(i, O.matrix); } gim.add(ag);
    caja(.16, .2, .17, negro, s * XJ, Y0 - .09, -.15); caja(.1, .035, .2, negro, s * XJ, Y0 - .045, .02); caja(.1, .13, .035, negro, s * XJ, Y0 + .01, .105);
  }
  caja(XJ * 2 + .13, .13, .13, azul, 0, ALTO - .06, -1.25); caja(XJ * 2 + .13, .13, .13, azul, 0, ALTO - .06, -.17);

  // reloj de gimnasio con lo que suma la barra
  const cr = lienzo(1024, 300, () => {}), tr = tex(cr), SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
  function pintaReloj(total) {
    const g = cr.getContext('2d'), ok = total >= ENVIO - .004, on = ok ? '#5dff9b' : '#ff5142', off = 'rgba(255,255,255,.045)';
    g.fillStyle = '#07090b'; g.fillRect(0, 0, 1024, 300);
    const dig = (d, x) => { const w = 92, h = 172, y = 34, t = 20, s = { a: [t * .6, 0, w - t * 1.2, t], g: [t * .6, h / 2 - t / 2, w - t * 1.2, t], d: [t * .6, h - t, w - t * 1.2, t], f: [0, t * .6, t, h / 2 - t], b: [w - t, t * .6, t, h / 2 - t], e: [0, h / 2 + t * .4, t, h / 2 - t], c: [w - t, h / 2 + t * .4, t, h / 2 - t] };
      for (const k in s) { const v = (SEG[d] || '').includes(k); g.shadowColor = on; g.shadowBlur = v ? 20 : 0; g.fillStyle = v ? on : off; const [a, b, c, e] = s[k]; g.beginPath(); g.roundRect(x + a, y + b, c, e, 8); g.fill(); } };
    const t = Math.min(999.99, total).toFixed(2).split('.'), ent = t[0].padStart(3, ' ');
    [...ent].forEach((d, i) => dig(d, 150 + i * 122)); g.shadowBlur = 20; g.fillStyle = on; g.beginPath(); g.roundRect(516, 186, 22, 34, 6); g.fill();
    dig(t[1][0], 562); dig(t[1][1], 684); g.font = "700 170px Montserrat,Arial,sans-serif"; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('€', 806, 196);
    g.shadowBlur = 0; g.font = "700 40px Montserrat,Arial,sans-serif"; g.textAlign = 'center'; g.fillStyle = ok ? '#c9ffdd' : '#d6dde3'; g.fillText(ok ? 'ENVÍO GRATIS A LAS ISLAS' : 'ENVÍO GRATIS DESDE 50 €', 512, 268); tr.needsUpdate = true;
  }
  caja(1.3, .42, .1, negro, 0, ALTO + .16, -.14);
  const pantalla = new T.Mesh(new T.PlaneGeometry(1.24, .363), new T.MeshBasicMaterial({ map: tr, toneMapped: false })); pantalla.position.set(0, ALTO + .16, -.085); gim.add(pantalla);

  // barra olímpica
  const barra = new T.Group(); gim.add(barra); barra.position.set(0, Y0, .02);
  const cil = (rad, l, m, x) => { const c = new T.Mesh(new T.CylinderGeometry(rad, rad, l, 32), m); c.rotation.z = Math.PI / 2; c.position.x = x; c.castShadow = true; barra.add(c); return c; };
  const XM = 1.0, LM = .8;
  cil(.026, XM * 2, hierro, 0); for (const s of [-1, 1]) { cil(.05, LM, cromo, s * (XM + LM / 2)); cil(.075, .05, cromo, s * XM); cil(.053, .02, hierro, s * (XM + LM)); }

  // discos: color y tamaño por precio, con el precio en la cara como si fueran los kilos
  const TIPOS = [[10, .25, .075, '#d9dee2', '#15181c'], [20, .36, .09, '#1f8a4c', '#fff'], [30, .47, .105, '#f2bd12', '#15181c'], [45, .52, .12, '#1074bb', '#fff'], [1e9, .55, .14, '#c5282f', '#fff']];
  const guardados = {};
  function molde(precio) {
    const k = precio.toFixed(2); if (guardados[k]) return guardados[k];
    const [, R, G, col, tinta] = TIPOS.find(t => precio < t[0]), e = G / 2;
    const perfil = [[.052, -e * .86], [R * .3, -e * .86], [R * .34, -e * .55], [R * .8, -e * .55], [R * .85, -e], [R * .97, -e], [R, -e * .78], [R, e * .78], [R * .97, e], [R * .85, e], [R * .8, e * .55], [R * .34, e * .55], [R * .3, e * .86], [.052, e * .86]].map(p => new T.Vector2(p[0], p[1]));
    const goma = lienzo(512, 512, (g, w) => {
      g.fillStyle = col; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
      const txt = euro(precio); g.font = `900 ${txt.length > 6 ? 78 : 92}px Montserrat,Arial,sans-serif`;
      g.fillText(txt, 0, -w * .285); g.rotate(Math.PI); g.fillText(txt, 0, -w * .285);
    });
    const mt = M({ color: col, roughness: .55, metalness: 0, envMapIntensity: .45 }), cara = M({ map: tex(goma), roughness: .7, envMapIntensity: .35 }), g = new T.LatheGeometry(perfil, 72), gc = new T.RingGeometry(R * .34, R * .8, 64), gh = new T.CylinderGeometry(R * .3, R * .3, G * .9, 40, 1);
    g.rotateZ(-Math.PI / 2); gh.rotateZ(Math.PI / 2);
    return guardados[k] = { G, hace() {
      const d = new T.Group(), c = new T.Mesh(g, mt); c.castShadow = c.receiveShadow = true; d.add(c, new T.Mesh(gh, cromo));
      for (const s of [-1, 1]) { const f = new T.Mesh(gc, cara); f.rotation.y = s * Math.PI / 2; f.position.x = s * (e * .55 + .002); d.add(f); } return d; } };
  }
  let discos = [], total = -1;
  alCambiar = c => {
    const n = [], cabe = LM - .06; let x = 0;
    // si no cabe todo, se ven los primeros y siempre el último
    const lista = c.discos.length > 6 ? [...c.discos.slice(0, 5), c.discos[c.discos.length - 1]] : c.discos;
    for (const it of lista) {
      const m = molde(it.p); if (x + m.G > cabe) break;
      let d = discos.find(o => o.id === it.id && !o.fuera);
      if (!d) { d = { id: it.id, u: quieto() ? 0 : 1, par: [m.hace(), m.hace()] }; barra.add(...d.par); }
      d.x = XM + .03 + x + m.G / 2; if (d.v === undefined) d.v = d.x; n.push(d); x += m.G + .006;
    }
    for (const d of discos) if (!n.includes(d)) { if (quieto() || d.fuera) barra.remove(...d.par); else { d.fuera = true; n.push(d); } }
    discos = n; if (total !== c.total) { total = c.total; pintaReloj(total); }
    despierta();
  };

  // productos: su foto recortada, de pie sobre la tarima
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(12,6,0,.8)'); d.addColorStop(.55, 'rgba(12,6,0,.4)'); d.addColorStop(1, 'rgba(12,6,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const blanco = new T.Color('#fff'), lejos = new T.Color('#7f8a96');
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const alto = PRODUCTOS[i].a, ancho = alto * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, alto); g.translate(0, alto / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false, fog: false }), malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.3, Math.min(.5, ancho * .55)), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = .006; s.renderOrder = -1; S.add(malla, s); return { malla, s, m };
  });

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, y = Y0, vy = 0, bal = 0, vb = 0, SEP = 1.12, ancha = true;
  const arriba = () => total >= ENVIO - .004 ? Y0 + .56 : Y0;
  function coloca() {
    piezas.forEach(({ malla, s, m }, i) => {
      let d = i - pos; d -= Math.round(d / N) * N; const a = Math.abs(d), c = Math.max(0, 1 - a), sv = c * c * (3 - 2 * c);
      const x = d * SEP + Math.sign(d) * Math.min(1, a) * .12, z = 1.35 + sv * .85, k = 1 + sv * .1;
      malla.position.set(x, .004, z); malla.scale.setScalar(k); s.position.set(x, .006, z + .03); s.scale.setScalar(k);
      const f = Math.max(0, Math.min(1, (N / 2 - a) * 2.5, ancha ? (d + 1.85) * 2.2 : 1)); // en pantalla ancha no pasan por detrás del texto
      m.opacity = f; s.material.opacity = f; malla.visible = s.visible = f > .02;
      m.color.copy(lejos).lerp(blanco, sv);
    });
    pon(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860; ancha = !movil;
    gim.rotation.y = movil ? -.72 : -.56; gim.scale.setScalar(movil ? .86 : 1); gim.position.set(movil ? -.06 : 0, 0, movil ? -.2 : -.3); SEP = movil ? 1 : 1.12;
    cam.fov = movil ? 31 : 28; cam.position.set(0, 1.75, movil ? 8.7 : 9.2); cam.lookAt(0, movil ? 1.42 : 1.55, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .16, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), qt = quieto(); antes = ms; mideRitmo(real);
    if (arrastra) pos += (meta - pos) * (qt ? 1 : 1 - Math.exp(-dt * 24)); else pos = qt ? meta : pos + (meta - pos) * (1 - Math.exp(-dt * 7));
    if (Math.abs(meta - pos) < .0006) pos = meta;
    coloca();
    let vivo = pos !== meta; const o = arriba();
    if (qt) { y = o; vy = vb = bal = 0; }
    else for (let k = 0, n = Math.ceil(dt / .008), h = dt / n; k < n; k++) {
      vy += ((o - y) * 60 - vy * 8.5) * h; y += vy * h; if (y < Y0) { y = Y0; if (vy < -.35) vb += vy * .5; vy *= -.28; }
      vb += (-bal * 130 - vb * 6) * h; bal += vb * h;
    }
    if (Math.abs(o - y) > .0006 || Math.abs(vy) > .004 || Math.abs(bal) > .0004 || Math.abs(vb) > .004) vivo = true; else { y = o; vy = vb = bal = 0; }
    barra.position.y = y; barra.rotation.z = bal * .12 + (y - Y0) * vy * .02;
    for (const d of discos) {
      const f = d.fuera ? 1 : 0; d.u = qt ? f : d.u + (f - d.u) * (1 - Math.exp(-dt * 8)); d.v = qt ? d.x : d.v + (d.x - d.v) * (1 - Math.exp(-dt * 10));
      if (!d.fuera && d.u < .002) { if (d.u > 0) { vb += .35; d.u = 0; } } if (d.u || Math.abs(d.v - d.x) > .0005) vivo = true;
      d.par.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (d.v + d.u * .75); g.scale.setScalar(1 - d.u * d.u * .98); g.rotation.x = (pos - Math.round(meta)) * Math.PI * 2; });
    }
    if (discos.some(d => d.fuera && d.u > .97)) discos = discos.filter(d => { if (d.fuera && d.u > .97) { barra.remove(...d.par); return false; } return true; });
    r.shadowMap.needsUpdate = true; r.render(S, cam);
    if (vivo) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, nunca hasta verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .05) { lento = true; foco.shadow.mapSize.set(1024, 1024); if (foco.shadow.map) { foco.shadow.map.dispose(); foco.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; m0 = meta = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = m0 - (e.clientX - x0) / Math.min(270, Math.max(150, escena.clientWidth * .42)); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const base = Math.round(m0);
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(piezas.map(p => p.malla)).filter(t => t.object.visible)[0]; meta = base;
      if (t) { let d = t.object.userData.i - base; d -= Math.round(d / N) * N; if (!d) { location.href = 'producto/' + PRODUCTOS[t.object.userData.i].s + '.html'; return; } meta = base + d; }
    } else { const d = meta - m0; meta = Math.abs(d) > .15 && Math.round(meta) === base ? base + Math.sign(d) : Math.round(meta); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  pinta(); medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
