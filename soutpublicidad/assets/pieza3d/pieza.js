// Calle con las banderolas de la tienda a escala real. Banderas, base y persona son sus fotos; solo la calle está modelada.
const TALLAS = [{"slug": "banderola-gota-talla-s-75-x-194-cm","forma": "gota","nombre": "Banderola gota","talla": "S","medida": "75 × 194 cm","precio": 85.57},{"slug": "banderola-gota-talla-m-92-x-228-cm","forma": "gota","nombre": "Banderola gota","talla": "M","medida": "92 × 228 cm","precio": 99.86},{"slug": "banderola-gota-talla-l-103-x-298-cm","forma": "gota","nombre": "Banderola gota","talla": "L","medida": "103 × 298 cm","precio": 121.29},{"slug": "banderola-gota-talla-xl-132-x-352-cm","forma": "gota","nombre": "Banderola gota","talla": "XL","medida": "132 × 352 cm","precio": 142.71},{"slug": "banderola-surf-talla-s-50-x-214-cm","forma": "surf","nombre": "Banderola surf","talla": "S","medida": "50 × 214 cm","precio": 85.57},{"slug": "banderola-surf-talla-m-59-x-260-cm","forma": "surf","nombre": "Banderola surf","talla": "M","medida": "59 × 260 cm","precio": 99.86},{"slug": "banderola-surf-talla-l-69-x-337-cm","forma": "surf","nombre": "Banderola surf","talla": "L","medida": "69 × 337 cm","precio": 121.29},{"slug": "banderola-surf-talla-xl-67-x-402-cm","forma": "surf","nombre": "Banderola surf","talla": "XL","medida": "67 × 402 cm","precio": 142.71},{"slug": "fly-banner-rectangular-talla-s-70-x-180-cm","forma": "rect","nombre": "Fly banner rectangular","talla": "S","medida": "70 × 180 cm","precio": 96.86},{"slug": "fly-banner-rectangular-talla-m-70-x-280-cm","forma": "rect","nombre": "Fly banner rectangular","talla": "M","medida": "70 × 280 cm","precio": 134.86}];
const FORMAS = { // tamaño de la foto recortada, mástil, parte que ocupa la tela y sitio para la marca
  gota: { w: 406, h: 893, palo: 14, ancho: 401, alto: 889, foto: 'assets/p/04-banderola-gota.webp', t: [.36, .37, .46, .27], l: [.56, .27, .6, .3] },
  surf: { w: 277, h: 971, palo: 11, ancho: 273, alto: 967, foto: 'assets/p/03-banderola-surf.webp', t: [.47, .5, .66, .5], l: [.47, .33, .66, .3] },
  rect: { w: 290, h: 977, palo: 15, ancho: 247, alto: 926, foto: 'assets/p/06-fly-banner-rectangular.webp', t: [.53, .515, .8, .5], l: [.53, .3, .68, .34] }
};
const raiz = document.querySelector('[data-bt]'), escena = raiz.querySelector('[data-escena]');
const q1 = s => raiz.querySelector(s), N = TALLAS.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const euro = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
const marca = { texto: '', logo: null, color: '' };
let actual = -1, irA = i => pintaFicha(i), repinta = () => {};

function pintaFicha(i) {
  i = Math.max(0, Math.min(N - 1, i)); if (i === actual) return; actual = i;
  const v = TALLAS[i], n = v.nombre + ', talla ' + v.talla, b = q1('[data-bt-anadir]');
  q1('[data-bt-nombre]').textContent = n;
  q1('[data-bt-medida]').textContent = 'Bandera de ' + v.medida;
  q1('[data-bt-precio]').textContent = euro(v.precio) + ' + IVA';
  q1('[data-bt-ver]').href = 'producto/' + v.slug + '.html';
  Object.assign(b.dataset, { s: v.slug, n: n + ', ' + v.medida, p: v.precio, img: FORMAS[v.forma].foto });
  raiz.querySelectorAll('[data-bt-ir]').forEach(x => x.setAttribute('aria-pressed', TALLAS[+x.dataset.btIr].forma === v.forma));
  q1('[data-bt-paso="-1"]').disabled = i === 0; q1('[data-bt-paso="1"]').disabled = i === N - 1;
}
pintaFicha(1);
raiz.querySelectorAll('[data-bt-paso]').forEach(b => b.addEventListener('click', () => irA(actual + +b.dataset.btPaso)));
raiz.querySelectorAll('[data-bt-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.btIr)));
escena.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { irA(actual + d); e.preventDefault(); }
});

// tu marca en la bandera: se queda en el navegador, no se envía a ningún sitio
const COLORES = [...raiz.querySelectorAll('[data-c]')];
COLORES.forEach(b => { b.style.background = b.dataset.c; b.addEventListener('click', () => { marca.color = b.dataset.c; cambiaMarca(); }); });
q1('[data-bt-marca]').addEventListener('submit', e => e.preventDefault());
q1('[data-bt-texto]').addEventListener('input', e => { marca.texto = e.target.value.trim(); cambiaMarca(); });
q1('[data-bt-logo]').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
  im.onload = () => { marca.logo = im; q1('[data-bt-logo-txt]').textContent = 'Cambiar logo'; cambiaMarca(); URL.revokeObjectURL(u); };
  im.onerror = () => { q1('[data-bt-logo-txt]').textContent = 'No es una imagen'; }; im.src = u;
});
q1('[data-bt-quitar]').addEventListener('click', () => {
  Object.assign(marca, { texto: '', logo: null, color: '' }); q1('[data-bt-texto]').value = ''; q1('[data-bt-logo]').value = ''; q1('[data-bt-logo-txt]').textContent = 'Subir tu logo'; cambiaMarca();
});
function cambiaMarca() {
  const hay = marca.texto || marca.logo || marca.color; if (hay && !marca.color) marca.color = marca.logo ? '#ffffff' : '#f2e723';
  COLORES.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === marca.color)); q1('[data-bt-quitar]').hidden = !hay; repinta();
}

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q1('[data-bt-foto]').hidden = false; q1('[data-bt-marca]').hidden = true;
  q1('.bt-txt p').textContent = 'Pasa de una talla a otra con los botones y mira su medida y su precio.'; irA = pintaFicha;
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

const lienzo = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; };
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(31, 1, .1, 90);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  S.background = tex(lienzo(8, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#4f97d8'); d.addColorStop(.45, '#a9d0ee'); d.addColorStop(.7, '#eaf3f8'); g.fillStyle = d; g.fillRect(0, 0, w, h); }));

  const PASO = 2.35, X = i => i * PASO, CENTRO = .22, FIN = X(N - 1);
  // sol de media mañana, bajo y de lado, para que la sombra de cada bandera caiga en la cal
  S.add(new T.HemisphereLight('#e6f0ff', '#d6c6b0', 1.7));
  const sol = new T.DirectionalLight('#fff0d6', 2.7); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 26 });
  S.add(sol, sol.target);

  // ---------- calle ----------
  const mat = (o) => new T.MeshStandardMaterial({ roughness: .9, ...o });
  const pon = (g, m, x, y, z, sombra = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; S.add(o); return o; };
  const caja = (w, h, d) => new T.BoxGeometry(w, h, d);
  const adoquin = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8f877c'; g.fillRect(0, 0, w, h); const fil = 12, a = h / fil;
    for (let i = 0; i < fil; i++) for (let x = -(i % 2) * 64; x < w; x += 128) {
      const l = 63 + azar() * 13, t = 30 + azar() * 12; g.fillStyle = `hsl(${t},10%,${l}%)`; g.beginPath(); g.roundRect(x + 3, i * a + 3, 122, a - 6, 9); g.fill();
      for (let k = 0; k < 26; k++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(60,50,40,.1)'; g.fillRect(x + 6 + azar() * 114, i * a + 6 + azar() * (a - 14), 1 + azar() * 4, 1 + azar() * 3); }
    }
  });
  const LARGO = FIN + 26, MEDIO = FIN / 2;
  const suelo = new T.Mesh(new T.PlaneGeometry(LARGO, 16), mat({ map: tex(adoquin, LARGO / 2.6, 16 / 2.6) }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(MEDIO, 0, 4.6); suelo.receiveShadow = true; S.add(suelo);
  const piedra = mat({ color: '#cfc5b4' });
  pon(caja(LARGO, .12, .9), piedra, MEDIO, .06, -2.45, false);

  const cal = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const s = 8 + azar() * 46; g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(150,150,140,.03)'; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * .5, azar() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(110,100,85,${azar() * .05})`; g.fillRect(azar() * w, azar() * h, 1.6, 1.6); }
  });
  const madera = (c) => tex(lienzo(256, 512, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(${azar() > .5 ? '0,0,0' : '255,230,190'},${azar() * .1})`; const x = i * 64 + azar() * 64; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h * .3, x - 4, h * .6, x + 2, h); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(i * 64, 0, 3, h); }
  }));
  const hierro = mat({ color: '#20242a', roughness: .5, metalness: .4 }), oscuro = mat({ color: '#28303a', roughness: .25 }), laton = mat({ color: '#b98d3e', roughness: .35, metalness: .6 });
  const barro = mat({ color: '#b96440' }), verde = mat({ color: '#4d7d38', side: T.DoubleSide }), O = new T.Object3D();
  const tejas = [], barras = [], hojas = [], flores = [], macetas = [], clavos = [];
  const mete = (l, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); l.push(O.matrix.clone()); };
  const maceta = (x, y, z, e = 1) => {
    mete(macetas, x, y, z, 0, 0, 0, e, e, e);
    for (let i = 0; i < 30; i++) { const a = azar() * 6.28, b = azar() * 1.3, d = (.05 + azar() * .13) * e; mete(hojas, x + Math.cos(a) * d, y + (.17 + Math.cos(b) * .17) * e, z + Math.sin(a) * d, azar() * 3, a, azar() * 3, e, e, e); }
    for (let i = 0; i < 9; i++) { const a = azar() * 6.28, d = (.06 + azar() * .13) * e; mete(flores, x + Math.cos(a) * d, y + (.24 + azar() * .15) * e, z + Math.sin(a) * d, 0, 0, 0, e, e, e); }
  };
  const Z0 = -2.7;
  function ventana(x, y, z, w = .95, h = 1.25) {
    pon(caja(w + .26, h + .26, .07), blanco, x, y, z + .02); pon(caja(w, h, .05), oscuro, x, y, z + .045, false);
    pon(caja(.05, h, .06), postigo, x, y, z + .055, false); pon(caja(w, .05, .06), postigo, x, y + h * .18, z + .055, false);
    const n = Math.round(w / .13); for (let i = 0; i <= n; i++) mete(barras, x - w / 2 + i * w / n, y, z + .24, 0, 0, 0, 1, h + .16, 1);
    for (const k of [-.5, .02, .5]) mete(barras, x, y + k * h, z + .24, 0, 0, Math.PI / 2, 1, w + .08, 1);
    pon(caja(w + .34, .07, .34), piedra, x, y - h / 2 - .13, z + .16);
    maceta(x - w * .27, y - h / 2 - .09, z + .15, .8); maceta(x + w * .25, y - h / 2 - .09, z + .15, .85);
  }
  const blanco = mat({ color: '#fbf9f4' }), postigo = mat({ color: '#6b4a2e' });
  function puerta(x, z, c, w = 1.12) {
    pon(caja(w + .34, 2.32, .1), piedra, x, 1.28, z + .02); pon(caja(w, 2.1, .06), mat({ map: madera(c), roughness: .6 }), x, 1.17, z + .06, false);
    for (let i = 0; i < 4; i++) for (const y of [.5, 1.05, 1.6, 2.05]) mete(clavos, x - w * .375 + i * w * .25, y, z + .095);
    const a = new T.Mesh(new T.TorusGeometry(.055, .012, 10, 24), laton); a.position.set(x + w * .1, 1.22, z + .12); S.add(a);
  }
  function casa(x0, w, h, z, zoc) {
    const x = x0 + w / 2, t = tex(cal, w / 3, h / 3);
    pon(caja(w, h, 1), mat({ map: t }), x, h / 2, z - .5); pon(caja(w, .95, .05), mat({ color: zoc }), x, .475 + .1, z + .02, false);
    pon(caja(w + .06, .16, .3), blanco, x, h - .02, z + .06); const n = Math.round(w / .2);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) mete(tejas, x0 + (i + .5) * w / n, h + .16 + k * .2, z + .16 - k * .52, 1.2, 0, 0); }
    const te = pon(caja(w, .05, 1.62), barro, x, h + .3, z - .4); te.rotation.x = .368;
  }
  // [ancho, alto, retranqueo, zócalo, huecos]: p puerta, v ventana, a ventana alta, m macetas en la pared
  const CASAS = [[5.4, 3.5, 0, '#5f7f9f', 'v p'], [4.6, 4.5, .18, '#c99a4b', 'p v a'], [5.2, 3.7, 0, '#7f8a83', 'v m p'], [4.4, 4.7, .14, '#5f7f9f', 'p v a'], [5.4, 3.6, 0, '#c99a4b', 'v m p'], [4.8, 4.5, .16, '#8f5b4a', 'v p a'], [5.2, 3.7, 0, '#5f7f9f', 'p m v'], [4.8, 4.4, .14, '#c99a4b', 'v p a'], [5.4, 3.6, 0, '#7f8a83', 'p v']];
  const MAD = ['#6a4022', '#2f5d50', '#7a4a26', '#27496b']; let xx = -11, np = 0;
  for (const [w, h, d, zoc, huecos] of CASAS) {
    const z = Z0 + d; casa(xx, w, h, z, zoc); const l = huecos.split(' '), abajo = l.filter(k => k !== 'a');
    abajo.forEach((k, i) => {
      const x = xx + (i + .5) * w / abajo.length;
      if (k === 'p') puerta(x, z, MAD[np++ % 4]); if (k === 'v') ventana(x, 1.85, z);
      if (k === 'm') for (let a = 0; a < 5; a++) maceta(x + ((a % 2) - .5) * .62, 1.35 + a * .36, z + .14, .8);
    });
    if (l.includes('a')) for (const f of [.27, .73]) ventana(xx + w * f, 3.55, z, .8, .95);
    xx += w;
  }
  const inst = (g, m, l, somb = true) => { const o = new T.InstancedMesh(g, m, l.length); l.forEach((k, i) => o.setMatrixAt(i, k)); o.castShadow = somb; o.receiveShadow = true; o.frustumCulled = false; S.add(o); return o; };
  const tj = inst(new T.CylinderGeometry(.115, .095, .62, 12, 1, true, Math.PI / 2, Math.PI), mat({ color: '#ffffff', side: T.DoubleSide }), tejas);
  const tono = new T.Color(); for (let i = 0; i < tejas.length; i++) tj.setColorAt(i, tono.setHSL(.04 + azar() * .025, .45 + azar() * .15, .42 + azar() * .14));
  inst(new T.CylinderGeometry(.011, .011, 1, 6), hierro, barras); inst(new T.SphereGeometry(.018, 8, 6), hierro, clavos, false);
  inst(new T.LatheGeometry([[0, 0], [.07, 0], [.105, .15], [.12, .15], [.12, .185], [.1, .185], [.09, .16], [0, .16]].map(p => new T.Vector2(...p)), 20), barro, macetas);
  const hj = inst(new T.SphereGeometry(.05, 7, 5).scale(1, .28, .6), verde, hojas); for (let i = 0; i < hojas.length; i++) hj.setColorAt(i, tono.setHSL(.27 + azar() * .05, .25, .72 + azar() * .28));
  const fl = inst(new T.IcosahedronGeometry(.032, 1), mat({ color: '#ffffff', roughness: .7 }), flores); for (let i = 0; i < flores.length; i++) fl.setColorAt(i, tono.set(azar() > .35 ? '#d81f45' : '#f08bb0'));
  // sierra al fondo
  [['#a9bccb', 9, -34, 1.1], ['#8fa892', 6.4, -26, 1.7]].forEach(([c, alt, z, f]) => {
    const s = new T.Shape(); s.moveTo(-60, 0); for (let x = -60; x <= 60; x += 1.5) s.lineTo(x, alt + Math.sin(x * .11 * f) * 2 + Math.sin(x * .31 * f + 1) * .9 + Math.sin(x * .83) * .25); s.lineTo(60, 0);
    const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c })); m.position.set(MEDIO, 0, z); S.add(m);
  });

  // ---------- banderas ----------
  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  const trae = async f => { const t = await carga.loadAsync(url(f)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const nom = ['f-gota.webp', 'f-surf.webp', 'f-rect.webp', 'f-base.webp', 'f-persona.webp', 't-gota.webp', 't-surf.webp', 't-rect.webp'];
  const [fG, fS, fR, fBase, fPer, tG, tS, tR] = await Promise.all(nom.map(trae));
  const FOTO = { gota: fG, surf: fS, rect: fR }, TELA = { gota: tG.image, surf: tS.image, rect: tR.image };
  const uT = { value: 0 }, uV = { value: 1 };
  const ola = u => sh => {
    Object.assign(sh.uniforms, { uT, uV, uP: { value: u.palo }, uA: { value: u.ancho }, uF: { value: u.fase } });
    const f = `uniform float uT,uV,uP,uA,uF;
      float lejos(vec2 p){ return max(0.,p.x-uP)*uA; }
      float onda(vec2 p){ float d=lejos(p); float a=(.085+.06*uV)*(1.-.6*p.y*p.y*p.y);
        return a*d*(1.3*sin(d*5.2-uT*3.1+p.y*4.+uF)+.55*sin(d*9.5-uT*4.7-p.y*7.+uF*2.)) + .05*uV*d*sin(uT*.9+uF); }\n`;
    sh.vertexShader = f + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `float e_=.012; float o0=onda(uv);
        vec3 objectNormal=normalize(vec3(-2.3*(onda(uv+vec2(e_,0.))-o0)/(e_*uA),-2.3*(onda(uv+vec2(0.,e_))-o0)/(e_*uA*3.),1.));`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z+=onda(uv);');
  };
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(25,18,10,.62)'); d.addColorStop(.5, 'rgba(25,18,10,.3)'); d.addColorStop(1, 'rgba(25,18,10,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const pisa = (w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .012; S.add(m); return m; };
  const recorte = (t, luz) => new T.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: luz, roughness: .85, transparent: true, alphaTest: .06, side: T.DoubleSide });
  const BW = .545, BH = .758, gBase = new T.PlaneGeometry(BW, BH).translate((.5 - .4906) * BW, BH / 2, 0), mBase = recorte(fBase, .35);
  const banderas = TALLAS.map((v, i) => {
    const F = FORMAS[v.forma], [aw, ah] = v.medida.match(/\d+/g).map(n => +n / 100), W = aw * F.w / F.ancho, H = ah * F.h / F.alto, palo = F.palo / F.w;
    const g = new T.PlaneGeometry(W, H, 36, 48).translate(W / 2 - palo * W, H / 2, 0), u = { palo, ancho: W, fase: i * 1.7 };
    const m = recorte(FOTO[v.forma], .16), malla = new T.Mesh(g, m); m.onBeforeCompile = ola(u);
    const md = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: FOTO[v.forma], alphaTest: .5, side: T.DoubleSide });
    md.onBeforeCompile = sh => { ola(u)(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>'); };
    malla.customDepthMaterial = md; malla.castShadow = malla.receiveShadow = true; malla.position.set(X(i), .735, 0); malla.userData.i = i; S.add(malla);
    const b = new T.Mesh(gBase, mBase); b.position.set(X(i), 0, .004); b.castShadow = true; b.renderOrder = 1; b.userData.i = i;
    b.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fBase, alphaTest: .5, side: T.DoubleSide }); S.add(b);
    pisa(.95, .42).position.set(X(i), .012, .04);
    return { v, F, m, malla, b, fase: i * 1.7, real: W / H / (F.w / F.h), propia: null };
  });
  const HP = 1.75, WP = HP * 287 / 914, persona = new T.Mesh(new T.PlaneGeometry(WP, HP).translate(0, HP / 2, 0), recorte(fPer, .3));
  persona.castShadow = true; persona.renderOrder = 2; persona.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fPer, alphaTest: .5, side: T.DoubleSide });
  S.add(persona); const pies = pisa(.85, .36);

  // la tela con tu marca: se respeta el borde y el mástil de la foto
  const claro = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 140; };
  repinta = () => {
    const pers = !!marca.color;
    for (const b of banderas) {
      const F = b.F; let t = FOTO[b.v.forma];
      if (pers) {
        const E = 2, w = F.w * E, h = F.h * E;
        if (!b.propia) { b.propia = tex(lienzo(w, h, () => {})); b.propia.wrapS = b.propia.wrapT = T.ClampToEdgeWrapping; }
        const d = lienzo(w, h, g => {
          g.fillStyle = marca.color; g.fillRect(0, 0, w, h); const est = 1 / b.real;
          if (marca.logo) {
            const [cx, cy, mw, mh] = F.l, k = Math.min(mw * w / (marca.logo.width * est), mh * h / marca.logo.height);
            g.drawImage(marca.logo, cx * w - marca.logo.width * est * k / 2, cy * h - marca.logo.height * k / 2, marca.logo.width * est * k, marca.logo.height * k);
          } else if (marca.texto) {
            const [cx, cy, largo, grueso] = F.t; g.translate(cx * w, cy * h); g.scale(est, 1); g.rotate(-Math.PI / 2);
            g.font = "800 100px 'League Spartan',sans-serif"; const tam = Math.min(100 * largo * h / g.measureText(marca.texto).width, grueso * w / est * 1.25);
            g.font = `800 ${tam}px 'League Spartan',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = claro(marca.color) ? '#0b0c0d' : '#ffffff'; g.fillText(marca.texto, 0, tam * .3);
          }
          g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(TELA[b.v.forma], 0, 0, w, h);
        });
        const g = b.propia.image.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(FOTO[b.v.forma].image, 0, 0, w, h); g.drawImage(d, 0, 0); b.propia.needsUpdate = true; t = b.propia;
      }
      b.m.map = b.m.emissiveMap = t;
    }
    despierta();
  };
  document.fonts && document.fonts.load("800 60px 'League Spartan'").then(() => marca.color && repinta());

  // ---------- paseo ----------
  let pos = X(1), meta = pos, vel = 0, viento = 1, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, mpp = .008, px = pos - .95, giro = 0;
  const DIST = 10.6;
  function coloca() {
    const cx = pos + CENTRO; cam.position.set(cx + giro * .9, 1.95, DIST); cam.lookAt(cx, 2.42, 0);
    sol.target.position.set(cx, 1, -1); sol.position.set(cx - 5.2, 8.6, 9.5);
    const anda = Math.abs(meta - .95 - px) > .03 || arrastra; persona.position.set(px, anda && !quieto() ? Math.abs(Math.sin(px * 4.6)) * .028 : 0, .42); persona.rotation.z = anda && !quieto() ? Math.sin(px * 4.6) * .014 : 0;
    pies.position.set(px, .013, .44);
    pintaFicha(Math.round(pos / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); mpp = 2 * Math.tan(cam.fov * Math.PI / 360) * DIST / h; coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    const q = quieto(), previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - pos) < .0006) pos = meta;
    const v = q ? 0 : (pos - previo) / dt; vel += (v - vel) * (1 - Math.exp(-dt * 6)); if (Math.abs(vel) < .002) vel = 0;
    viento += (1 + Math.min(1.5, Math.abs(vel) * .32) - viento) * (1 - Math.exp(-dt * 3)); giro = Math.max(-1, Math.min(1, -vel * .16));
    px += (pos - .95 - px) * (q ? 1 : 1 - Math.exp(-dt * 5));
    if (!q) reloj += dt * (.75 + viento * .35); uT.value = reloj; uV.value = viento;
    banderas.forEach(b => { b.malla.rotation.y = -.16 + (q ? 0 : Math.sin(reloj * .55 + b.fase) * .09 - Math.max(-.5, Math.min(.5, vel * .1))); });
    coloca(); r.render(S, cam);
    if (!q || pos !== meta) despierta(); else antes = 0;
  }
  // si el equipo va justo se aligeran las sombras; la nitidez nunca baja de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, nivel = 0, arranque = 0;
  function mideRitmo(s) {
    if (nivel > 1) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 20)) return;
    if (sR / nR > .034) { nivel++; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); if (nivel > 1) { sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } } medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = X(Math.max(0, Math.min(N - 1, i))); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; m0 = meta = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; let m = m0 - (e.clientX - x0) * mpp * 1.25; if (m < 0) m *= .35; if (m > FIN) m = FIN + (m - FIN) * .35; meta = m; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0, de = Math.round(m0 / PASO);
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      const c = escena.getBoundingClientRect(); pun.set((e.clientX - c.left) / c.width * 2 - 1, -(e.clientY - c.top) / c.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(banderas.flatMap(b => [b.malla, b.b]))[0]; irA(de); if (!t) return;
      if (t.object.userData.i === de) location.href = 'producto/' + TALLAS[de].slug + '.html'; else irA(t.object.userData.i);
    } else { let i = Math.round(meta / PASO); if (i === de && Math.abs(dx) > 36) i = de - Math.sign(dx); irA(i); }
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) { pos = X(3); px = pos - .95; } // al llegar, la calle pasa de la talla grande a la mediana
  else px = pos - .95;
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta); if (marca.color) repinta();
}
