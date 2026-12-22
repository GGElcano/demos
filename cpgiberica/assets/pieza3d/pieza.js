// Banco de reparaciones. Los productos son las fotos reales de la tienda; el banco, las herramientas y las piezas rotas están modelados.
const PIEZAS = [
  { m: 'Cobre', s: 'epoxy-uno-cobre', n: 'Epoxy Uno Cobre', d: 'Seca en 45 minutos y aguanta hasta 400 °C.', f: 'cobre', alto: 1.62 },
  { m: 'Mármol', s: 'liquido-para-marmol', n: 'Epoxy Líquido para mármol', d: 'Seca en 5 minutos. También para piedra, Silestone y porcelanato.', f: 'marmol', alto: 1.95 },
  { m: 'Acero', s: 'epoxy-uno-acero', n: 'Epoxy Uno Acero', d: 'Con partículas de acero. Seca en 45 minutos y aguanta hasta 600 °C.', f: 'acero', alto: 1.62 },
  { m: 'Cerámica', s: 'liquido-transparente-ajt5', n: 'Epoxy Líquido AJT5', d: 'Translúcido, para reparaciones invisibles. Seca en 5 minutos.', f: 'ceramica', alto: 1.95 },
  { m: 'Piscina', s: 'epoxy-uno-marine', n: 'Epoxy Uno Marine', d: 'Pega bajo el agua. Para piscinas, tanques y tuberías.', f: 'marine', alto: 1.62 },
  { m: 'Tubería', s: 'epoxy-uno-industrial-gel', n: 'Epoxy Uno Industrial Gel', d: 'Para plásticos rígidos. Al ser un gel, se aplica contra la gravedad.', f: 'gel', alto: 1.62 },
  { m: 'Madera', s: 'epoxy-uno-negro', n: 'Epoxy Uno Negro', d: 'Uso general: madera, plásticos rígidos y metales. Seca en 45 minutos.', f: 'negro', alto: 1.62 }
];
const raiz = document.querySelector('[data-bn]'), escena = raiz.querySelector('[data-escena]'), lista = raiz.querySelector('[data-bn-lista]');
const N = PIEZAS.length, mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = i => ((i % N) + N) % N;
let actual = -1, irA = i => pintaFicha(i);

const botones = PIEZAS.map((p, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = p.m;
  b.addEventListener('click', () => irA(i)); lista.appendChild(b); return b;
});
function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i; const p = PIEZAS[i];
  raiz.querySelector('[data-bn-nombre]').textContent = p.n; raiz.querySelector('[data-bn-dato]').textContent = p.d;
  raiz.querySelector('[data-bn-ver]').href = 'producto/' + p.s + '.html';
  const im = raiz.querySelector('[data-bn-img]'); im.src = 'assets/pieza3d/r-' + p.f + '.webp'; im.alt = p.n;
  botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
pintaFicha(0);
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(actual + 1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(actual - 1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; raiz.querySelector('[data-bn-foto]').hidden = false;
  raiz.querySelector('.bn-txt p').textContent = 'Elige un material y mira el producto que lo pega.'; irA = i => pintaFicha(i);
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

function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // siempre igual
const suave = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0f2654');
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

  // reflejos de taller: una sala oscura con ventanas y fluorescentes
  { const E = new T.Scene(); E.background = new T.Color('#1b2436');
    const luz = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    luz('#fff1d6', 9, 5, 1.2, 2, 6, 3); luz('#ffffff', 6, 1.4, 5, 7, 2, 3); luz('#9fc0ff', 4, 1.6, 5, -7, 2, 2); luz('#f4f6ff', 5, 9, 2.6, 0, 3.4, 8);  luz('#5d4a3a', 1, 14, 14, 0, -4, 0);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .56; pm.dispose(); }
  S.add(new T.HemisphereLight('#dfe8ff', '#4a3018', .55));
  const foco = new T.SpotLight('#ffe6c0', 210, 26, .52, .75, 1.8);
  foco.position.set(3.6, 6.8, 6.4); foco.target.position.set(.1, .3, -.4); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 16; foco.shadow.bias = -.0005; foco.shadow.normalBias = .012; foco.shadow.radius = 5;
  S.add(foco, foco.target);

  // madera por código: tablas con veta y nudos
  const veta = (g, x, y, w, h, tono, lum, sat = 46) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = `hsl(${tono},${sat}%,${lum}%)`; g.fillRect(x, y, w, h);
    for (let k = 0; k < h * .9; k++) { const yy = y + azar() * h, a = azar() * 7 - 3.5; g.strokeStyle = azar() > .45 ? `rgba(58,28,8,${.05 + azar() * .15})` : `rgba(255,214,150,${.04 + azar() * .1})`; g.lineWidth = .6 + azar() * 1.9; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy + a, x + w * .6, yy - a, x + w, yy + a * .5); g.stroke(); }
    if (azar() > .35) { const nx = x + w * (.15 + azar() * .7), ny = y + h * (.3 + azar() * .4); for (let k = 9; k > 0; k--) { g.strokeStyle = `rgba(62,28,8,${.34 - k * .025})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(nx, ny, k * 5, k * 2.1, 0, 0, 7); g.stroke(); } }
    g.restore();
  };

  // banco: el dibujo de la tabla se repite cada módulo, así el banco no tiene fin
  const D = 4.3, ANCHO = D * 7;
  const tBanco = tex(lienzo(2048, 1536, (g, w, h) => {
    const n = 6, a = h / n;
    for (let i = 0; i < n; i++) { const c = Math.round(w * (.2 + azar() * .6)), t = lienzo(w, a, q => veta(q, 0, 0, w, a, 27 + azar() * 4, 40 + azar() * 7)); g.drawImage(t, c, i * a); g.drawImage(t, c - w, i * a); // cada tabla empalma en su propio sitio y no se ve corte al repetir
     
      g.fillStyle = 'rgba(28,12,2,.7)'; g.fillRect(0, i * a, w, 4); g.fillRect(c - 2, i * a, 3, a); g.fillStyle = 'rgba(255,224,170,.18)'; g.fillRect(0, i * a + 4, w, 2); }
    for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(40,20,6,${.08 + azar() * .16})`; g.lineWidth = 1 + azar(); const x = azar() * w, y = azar() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + azar() * 120 - 60, y + azar() * 50 - 25); g.stroke(); }
  }));
  tBanco.repeat.set(ANCHO / D, 1);
  const tCanto = tBanco.clone(); tCanto.repeat.set(ANCHO / D, .12);
  const ZF = 1.75, ZP = -1.95;
  const tabla = new T.Mesh(new T.PlaneGeometry(ANCHO, ZF - ZP), new T.MeshStandardMaterial({ map: tBanco, roughness: .52 }));
  tabla.rotation.x = -Math.PI / 2; tabla.position.z = (ZF + ZP) / 2; tabla.receiveShadow = true; S.add(tabla);
  const canto = new T.Mesh(new T.PlaneGeometry(ANCHO, .3), new T.MeshStandardMaterial({ map: tCanto, roughness: .6, color: '#c9b096' })); canto.position.set(0, -.15, ZF); S.add(canto);
  const filo = new T.Mesh(new T.CylinderGeometry(.018, .018, ANCHO, 8), new T.MeshStandardMaterial({ color: '#c99a62', roughness: .5 })); filo.rotation.z = Math.PI / 2; filo.position.set(0, -.012, ZF - .008); S.add(filo);
  const tCajon = tex(lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = '#16356f'; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(0, 0, 0, h * .5); s.addColorStop(0, 'rgba(0,5,20,.85)'); s.addColorStop(1, 'rgba(0,5,20,0)');
    for (let i = 0; i < 2; i++) { g.strokeStyle = 'rgba(3,10,30,.9)'; g.lineWidth = 7; g.strokeRect(i * w / 2 + 12, 40, w / 2 - 24, h); g.strokeStyle = 'rgba(150,185,255,.2)'; g.lineWidth = 2; g.strokeRect(i * w / 2 + 18, 46, w / 2 - 36, h); g.fillStyle = '#c4ccd8'; g.beginPath(); g.roundRect(i * w / 2 + w / 4 - 70, 170, 140, 20, 10); g.fill(); }
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  }));
  tCajon.repeat.set(ANCHO / D, 1);
  const cajon = new T.Mesh(new T.PlaneGeometry(ANCHO, 2.15), new T.MeshStandardMaterial({ map: tCajon, roughness: .6 })); cajon.position.set(0, -1.37, ZF - .12); S.add(cajon);

  // pared de listones pintada con el azul de la marca
  const paredDib = relieve => lienzo(2048, 1024, (g, w, h) => {
    const n = 12, a = w / n;
    for (let i = 0; i < n; i++) {
      if (relieve) { g.fillStyle = '#999'; g.fillRect(i * a, 0, a, h); g.fillStyle = '#111'; g.fillRect(i * a, 0, 7, h); continue; }
      g.fillStyle = `hsl(219,${60 + azar() * 6}%,${26 + azar() * 4}%)`; g.fillRect(i * a, 0, a, h);
      for (let k = 0; k < 90; k++) { g.fillStyle = azar() > .5 ? 'rgba(150,185,255,.035)' : 'rgba(2,10,34,.06)'; g.fillRect(i * a + azar() * a, azar() * h * .4, 1 + azar() * 2, h * (.2 + azar() * .8)); }
      g.fillStyle = 'rgba(2,8,28,.75)'; g.fillRect(i * a, 0, 6, h); g.fillStyle = 'rgba(170,200,255,.2)'; g.fillRect(i * a + 6, 0, 3, h);
    }
  });
  const tPared = tex(paredDib(false)), tRel = tex(paredDib(true), false); tPared.repeat.set(ANCHO / D, 1); tRel.repeat.set(ANCHO / D, 1);
  const pared = new T.Mesh(new T.PlaneGeometry(ANCHO, 5), new T.MeshStandardMaterial({ map: tPared, bumpMap: tRel, bumpScale: 1.5, roughness: .62 })); pared.position.set(0, 2.5, ZP); pared.receiveShadow = true; S.add(pared);
  const cromo = new T.MeshStandardMaterial({ color: '#dfe4ee', metalness: 1, roughness: .22 });
  const barra = new T.Mesh(new T.BoxGeometry(ANCHO, .09, .035), cromo); barra.position.set(0, 2.72, ZP + .05); barra.castShadow = true; S.add(barra);
  const haya = tex(lienzo(1024, 512, (g, w, h) => veta(g, 0, 0, w, h, 32, 60, 48)));
  const palo = new T.MeshStandardMaterial({ map: haya, roughness: .55 }), goma = new T.MeshStandardMaterial({ color: '#ffc400', roughness: .42 }), negro = new T.MeshStandardMaterial({ color: '#1a1c20', roughness: .5 });
  const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

  // herramientas colgadas del riel
  function llave(l) {
    const s = new T.Shape(), a = l * .12, c = l * .055;
    s.moveTo(-c, a * .8); s.lineTo(-c, l - a * 1.5); s.bezierCurveTo(-a * 1.7, l - a * 1.1, -a * 1.7, l + a * .2, -a * .85, l + a * .75); s.lineTo(-a * .62, l - a * .25); s.lineTo(0, l - a * .55); s.lineTo(a * .62, l - a * .25); s.lineTo(a * .85, l + a * .75); s.bezierCurveTo(a * 1.7, l + a * .2, a * 1.7, l - a * 1.1, c, l - a * 1.5); s.lineTo(c, a * .8);
    s.absarc(0, 0, a, Math.PI * .28, Math.PI * .72, true); const h = new T.Path(); h.absarc(0, 0, a * .58, 0, Math.PI * 2, true); s.holes.push(h);
    const g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 2, curveSegments: 18 }); g.rotateZ(Math.PI); return malla(g, cromo);
  }
  function martillo() {
    const o = new T.Group(); o.add(malla(new T.CapsuleGeometry(.035, .82, 6, 14), palo, 0, -.42, .05));
    const c = malla(new T.CylinderGeometry(.062, .062, .16, 24), cromo, .16, 0, .05); c.rotation.z = Math.PI / 2; o.add(c);
    const k = malla(new T.BoxGeometry(.2, .095, .085), cromo, 0, 0, .05); o.add(k); const q = malla(new T.CylinderGeometry(.045, .012, .2, 4), cromo, -.19, -.015, .05); q.rotation.z = -Math.PI / 2; o.add(q); return o;
  }
  function destornillador(l) { const o = new T.Group(); o.add(malla(new T.CapsuleGeometry(.05, .2, 6, 14), goma, 0, -.14, .05), malla(new T.CylinderGeometry(.056, .056, .05, 14), negro, 0, -.27, .05), malla(new T.CylinderGeometry(.016, .016, l, 10), cromo, 0, -.28 - l / 2, .05)); return o; }
  function sierra() {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.05, -.03); s.lineTo(1.05, -.13); for (let i = 0; i <= 34; i++) { const x = 1.05 - i / 34 * 1.05, y = -.13 - (1 - x / 1.05) * .19; s.lineTo(x, y - (i % 2 ? .018 : 0)); } s.closePath();
    const o = new T.Group(); o.add(malla(new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }), cromo, 0, 0, .04));
    const m = new T.Shape(); m.moveTo(.06, .03); m.lineTo(-.2, .06); m.bezierCurveTo(-.36, .04, -.32, -.34, -.2, -.38); m.lineTo(.06, -.35); m.closePath(); const h = new T.Path(); h.absellipse(-.11, -.16, .062, .12, 0, Math.PI * 2, true); m.holes.push(h);
    o.add(malla(new T.ExtrudeGeometry(m, { depth: .045, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 3, curveSegments: 16 }), palo, 0, 0, .02)); return o;
  }
  const colgadas = [
    () => [[llave(.78), -.95], [llave(.68), -.68], [llave(.58), -.44], [llave(.5), -.22], [martillo(), 1.05]],
    () => [[destornillador(.5), -.85], [destornillador(.38), -.6], [destornillador(.28), -.36], [sierra(), .55]],
    () => [[martillo(), -.8], [llave(.8), .55], [llave(.66), .82], [llave(.54), 1.06], [destornillador(.45), -.25]]
  ];

  // geometría de las roturas: las dos mitades comparten la misma línea quebrada
  function quiebro(n, amp) { const k = Array.from({ length: n + 1 }, (_, i) => (i % 2 ? 1 : -1) * amp * (.25 + azar() * .75)); return t => { const x = Math.max(0, Math.min(.9999, t)) * n, i = Math.floor(x), f = x - i; return k[i] + (k[i + 1] - k[i]) * f; }; }
  const BI = .011, extr = (forma, gr, w, h) => {
    const g = new T.ExtrudeGeometry(forma, { depth: gr - BI * 2, bevelEnabled: true, bevelSize: BI, bevelOffset: -BI, bevelThickness: BI, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, -gr / 2 + BI);
    const p = g.attributes.position, uv = g.attributes.uv, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) if (Math.abs(nn.getZ(i)) > .5) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h); else uv.setXY(i, p.getX(i) / w + .5 + p.getZ(i) * .4, p.getY(i) / h); return g;
  };
  // cordón de adhesivo, con grosor irregular, que va creciendo por la junta
  function cordon(puntos, rad, mat, cerrado = false) {
    const seg = puntos.length * 4, cv = new T.CatmullRomCurve3(puntos, cerrado, 'catmullrom', .5), g = new T.TubeGeometry(cv, seg, rad, 9, cerrado), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3();
    const gros = Array.from({ length: seg + 1 }, (_, i) => .95 + .12 * Math.sin(i * .37) + .1 * Math.sin(i * .13 + 2)); if (cerrado) gros[seg] = gros[0];
    for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, c); for (let j = 0; j <= 9; j++) { const k = i * 10 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(gros[i]).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
    g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; m.userData.total = g.index.count; g.setDrawRange(0, 0); return m;
  }
  const pega = (color, extra = {}) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: 1, clearcoatRoughness: .18, ...extra });
  const mitades = (a, b, abre, cordones, mas = []) => { const g = new T.Group(), A = new T.Group(), B = new T.Group(); A.add(...a); B.add(...b); g.add(A, B, ...cordones, ...mas); return { g, abre: e => abre(A, B, e), cordones }; };
  const separa = (A, B, e) => { A.position.x = -.17 * e; A.rotation.z = .1 * e; B.position.x = .17 * e; B.rotation.z = -.1 * e; B.position.z = .06 * e; };

  function losa(w, h, gr, cara, lado, mat, amp = .06, n = 7, incl = .27) {
    const q = quiebro(n, amp), c = t => q(t) + (t - .5) * .2, P = 36, filo = Array.from({ length: P + 1 }, (_, i) => new T.Vector2(c(i / P), i / P * h));
    const f = s => { const o = new T.Shape(); o.moveTo(s * w / 2, 0); const l = filo.map(p => p.clone()); l.forEach(p => o.lineTo(p.x, p.y)); o.lineTo(s * w / 2, h); o.closePath(); return malla(extr(o, gr, w, h), [cara, lado]); };
    const pt = filo.map(p => new T.Vector3(p.x, p.y, gr / 2 + .002)); pt.push(new T.Vector3(filo[P].x, h + .004, gr / 4), new T.Vector3(filo[P].x, h + .004, -gr / 2));
    const x = mitades([f(-1)], [f(1)], separa, [cordon(pt, .026, mat)]); x.g.rotation.x = -incl; x.g.position.y = Math.sin(incl) * gr / 2 + .004;
    const o = new T.Group(), pie = malla(new T.BoxGeometry(w * .62, h * .5, .09), palo, 0, h * .25, -Math.sin(incl) * h * .5 - gr / 2 - .08); o.add(x.g, pie); return { ...x, g: o };
  }
  function engranaje(R, ra, gr, cara, lado, mat) {
    const dientes = 18, q = quiebro(6, .05), linea = (y0, y1) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new T.Vector2(q(t) * Math.sin(Math.PI * t) ** .6, y0 + (y1 - y0) * t); });
    const arriba = linea(R, ra), abajo = linea(-ra, -R), radio = a => { const f = ((a / (Math.PI * 2) * dientes + .75) % 1 + 1) % 1; return f < .2 ? R + (.13 * f / .2) : f < .45 ? R + .13 : f < .65 ? R + .13 * (1 - (f - .45) / .2) : R; };
    const f = s => {
      const o = new T.Shape(), M = 220; const pts = []; const r0 = radio(Math.PI / 2), r1 = radio(-Math.PI / 2);
      for (let i = 0; i <= M; i++) { const a = -Math.PI / 2 + s * Math.PI * i / M, rr = radio(a); pts.push(new T.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      pts.push(...arriba.slice(r0 > R + .001 ? 0 : 1).map(p => p.clone())); for (let i = 1; i < 40; i++) { const a = Math.PI / 2 - s * Math.PI * i / 40; pts.push(new T.Vector2(Math.cos(a) * ra, Math.sin(a) * ra)); } pts.push(...abajo.slice(0, r1 > R + .001 ? 13 : 12).map(p => p.clone()));
      o.setFromPoints(pts);
      for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + s * Math.PI * (k + .5) / 3, h = new T.Path(); h.absarc(Math.cos(a) * R * .66, Math.sin(a) * R * .66, R * .13, 0, Math.PI * 2, true); o.holes.push(h); }
      return malla(extr(o, gr, R * 2.3, R * 2.3), [cara, lado]);
    };
    const c3 = l => l.map(p => new T.Vector3(p.x, p.y, gr / 2 + .002)), x = mitades([f(-1)], [f(1)], separa, [cordon([new T.Vector3(0, R + .012, 0), ...c3(arriba)], .027, mat), cordon(c3(abajo), .027, mat)]);
    const o = new T.Group(); x.g.position.y = R + .135; x.g.rotation.x = -.16; o.add(x.g, malla(new T.BoxGeometry(.9, .5, .09), palo, 0, .25, -.3)); return { ...x, g: o };
  }
  // pieza de torno partida: radio exterior e interior según la altura, corte quebrado que da la vuelta
  function torno(L, corte, re, ri, amp, nq, fuera, dentro, mat, abre, rc = .025) {
    const V = 96, K = 48, kn = Array.from({ length: nq }, (_, i) => (i % 2 ? 1 : -1) * amp * (.2 + azar() * .8)), jag = a => { const x = ((a / (Math.PI * 2)) % 1 + 1) % 1 * nq, i = Math.floor(x) % nq, f = x - Math.floor(x); return corte + kn[i] + (kn[(i + 1) % nq] - kn[i]) * f; };
    const piel = (fn, filas) => { const p = [], uv = [], id = []; for (let i = 0; i <= filas; i++) for (let j = 0; j <= V; j++) { const a = j / V * Math.PI * 2, [rr, y] = fn(i / filas, a); p.push(Math.sin(a) * rr, y, Math.cos(a) * rr); uv.push(j / V, y / L); if (i < filas && j < V) { const k = i * (V + 1) + j; id.push(k, k + 1, k + V + 1, k + 1, k + V + 2, k + V + 1); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
      const n = g.attributes.normal; for (let i = 0; i <= filas; i++) { const a = i * (V + 1), b = a + V, v = new T.Vector3().fromBufferAttribute(n, a).add(new T.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; };
    const parte = s => { const y = (t, a) => s < 0 ? jag(a) * t : jag(a) + (L - jag(a)) * t, fin = s < 0 ? 0 : L;
      return [malla(piel((t, a) => [re(y(t, a)), y(t, a)], K), fuera), malla(piel((t, a) => [ri(y(t, a)), y(t, a)], K), dentro), malla(piel((t, a) => { const h = jag(a); return [ri(h) + (re(h) - ri(h)) * t, h]; }, 1), dentro), malla(piel(t => [ri(fin) + (re(fin) - ri(fin)) * t, fin], 1), fuera)]; };
    const pt = Array.from({ length: 84 }, (_, i) => { const a = -1.9 + i / 84 * Math.PI * 2, h = jag(a), rr = re(h) + .002; return new T.Vector3(Math.sin(a) * rr, h, Math.cos(a) * rr); });
    return mitades(parte(-1), parte(1), abre, [cordon(pt, rc, mat, true)]);
  }
  const cae = (A, B, e) => { B.position.set(.13 * e, .26 * e, 0); B.rotation.z = -.2 * e; };

  // materiales de las piezas
  const tMarmol = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#eceae6'; g.fillRect(0, 0, w, h); g.filter = 'blur(14px)'; for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,126,136,${.05 + azar() * .1})`; g.beginPath(); g.ellipse(azar() * w, azar() * h, 60 + azar() * 170, 20 + azar() * 50, -.7, 0, 7); g.fill(); }
    for (let i = 0; i < 15; i++) { g.filter = `blur(${i < 6 ? 5 : 1.2}px)`; g.strokeStyle = `rgba(88,94,106,${.22 + azar() * .3})`; g.lineWidth = i < 6 ? 9 + azar() * 9 : 1 + azar() * 3; let x = azar() * w * 1.3 - 200, y = h + 20; g.beginPath(); g.moveTo(x, y); while (y > -20) { x += azar() * 90 - 14; y -= 30 + azar() * 70; g.lineTo(x, y); } g.stroke(); }
  }));
  const gres = rel => lienzo(1024, 768, (g, w, h) => { g.fillStyle = rel ? '#000' : '#dfe6ea'; g.fillRect(0, 0, w, h); const c = 8, f = 6, a = w / c, b = h / f; for (let i = 0; i < c; i++) for (let j = 0; j < f; j++) { g.fillStyle = rel ? '#fff' : `hsl(${193 + azar() * 20},${62 + azar() * 22}%,${36 + azar() * 24}%)`; g.beginPath(); g.roundRect(i * a + 5, j * b + 5, a - 10, b - 10, 8); g.fill(); if (!rel) { const d = g.createLinearGradient(i * a, j * b, (i + 1) * a, (j + 1) * b); d.addColorStop(0, 'rgba(255,255,255,.24)'); d.addColorStop(.6, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fill(); } } });
  const tTabla = tex(lienzo(1024, 384, (g, w, h) => veta(g, 0, 0, w, h, 30, 58, 52)));
  const tAcero = tex(lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#b4b9c0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = azar() > .5 ? `rgba(255,255,255,${azar() * .16})` : `rgba(40,46,56,${azar() * .16})`; g.lineWidth = .7 + azar(); const a = azar() * 7; g.beginPath(); g.arc(w / 2, h / 2, azar() * w * .5, a, a + .4 + azar() * 1.6); g.stroke(); } }));
  const tLoza = tex(lienzo(2048, 1024, (g, w, h) => { // loza blanca con cenefas azules
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, w, h); const az = '#1f4b9c', Y = v => h * (1 - v); g.fillStyle = az; for (const [v, q] of [[.1, 16], [.135, 5], [.6, 6], [.64, 18], [.9, 16]]) g.fillRect(0, Y(v), w, q);
    const n = 12; for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, y = Y(.36); g.save(); g.translate(x, y); for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -44, 12, 30, 0, 0, 7); g.fill(); } g.fillStyle = '#ffcd12'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.restore(); g.fillStyle = az; for (const d of [-1, 1]) { g.beginPath(); g.arc(i * w / n, y + d * 58, 9, 0, 7); g.fill(); } g.beginPath(); g.ellipse(i * w / n, y, 9, 28, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, Y(.765), 15, 0, 7); g.fill(); }
  }));
  const tPvc = tex(lienzo(1024, 1024, (g, w, h) => { g.fillStyle = '#858d96'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.04)' : 'rgba(20,26,34,.05)'; g.fillRect(azar() * w, 0, 1 + azar() * 5, h); } g.fillStyle = '#1d3f86'; g.fillRect(w * .97, h * .2, 9, h * .8); }));
  const M = (o, F = false) => F ? new T.MeshPhysicalMaterial({ side: T.DoubleSide, ...o }) : new T.MeshStandardMaterial({ side: T.DoubleSide, ...o });
  const cobre = M({ color: '#d9814f', metalness: 1, roughness: .24 }), cobreD = M({ color: '#8f4a2a', metalness: .9, roughness: .5 });
  const taco = () => { const s = new T.Shape(); s.moveTo(-.26, 0); s.lineTo(.26, 0); s.lineTo(.26, .26); s.lineTo(.14, .26); s.absarc(0, .4, .2, -.78, -2.36, true); s.lineTo(-.26, .26); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(-.1, 0, 0); return g; };
  const collar = (y, c, w, b, k) => k * (suave(y, c - w, c - w + b) - suave(y, c + w - b, c + w));

  const OBJ = [
    () => { const L = 1.84, re = y => .19 + collar(y, .2, .2, .02, .03) + collar(y, L - .2, .2, .02, .03), x = torno(L, L / 2, re, y => re(y) - .035, .075, 14, cobre, cobreD, pega('#7a3f1c'), (A, B, e) => { A.position.set(0, -.15 * e, 0); B.position.set(0, .15 * e, 0); A.rotation.z = -.05 * e; B.rotation.z = -.07 * e; }, .026);
      const o = new T.Group(); x.g.rotation.z = -Math.PI / 2; x.g.position.set(-L / 2, .405, 0); o.add(x.g); const t1 = malla(taco(), palo, -.62, 0, 0), t2 = malla(taco(), palo, .62, 0, 0); o.add(t1, t2); o.rotation.y = .22; const ab = x.abre; return { ...x, g: o, abre: e => { ab(e); t1.position.x = -.62 - .15 * e; t2.position.x = .62 + .15 * e; } }; },
    () => losa(1.75, 1.22, .13, M({ map: tMarmol, roughness: .16, envMapIntensity: 1.2 }), M({ color: '#d8d5cf', roughness: .75 }), pega('#a6a9ad')),
    () => engranaje(.62, .2, .26, M({ map: tAcero, color: '#e6ecf8', metalness: .85, roughness: .36 }), M({ color: '#a3abb8', metalness: .9, roughness: .42 }), pega('#3b3f44')),
    () => { const L = 1.5, pf = new T.CatmullRomCurve3([[.3, 0], [.36, .06], [.56, .42], [.6, .7], [.46, 1.02], [.27, 1.22], [.26, 1.36], [.34, 1.5]].map(p => new T.Vector3(p[0], p[1], 0))).getPoints(160), re = y => { let i = 0; while (i < 159 && pf[i + 1].y < y) i++; const a = pf[i], b = pf[i + 1], f = b.y > a.y ? Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y))) : 0; return a.x + (b.x - a.x) * f; };
      return torno(L, .74, re, y => re(y) - .045, .1, 12, M({ map: tLoza, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 }, true), M({ color: '#c98560', roughness: .9 }), pega('#efe3bd', { transparent: true, opacity: .82, roughness: .1 }), cae, .02); },
    () => losa(1.8, 1.32, .14, M({ map: tex(gres(false)), bumpMap: tex(gres(true), false), bumpScale: 2.4, roughness: .13, envMapIntensity: 1.3 }), M({ color: '#b9b2a6', roughness: .95 }), pega('#0f2f6b')),
    () => { const L = 1.78, re = y => .235 + collar(y, L - .17, .2, .05, .05) + collar(y, L - .05, .035, .02, .022), pvc = M({ map: tPvc, roughness: .34 }); return torno(L, .78, re, y => re(y) - .04, .085, 10, pvc, M({ color: '#6d747c', roughness: .6 }), pega('#dccfa6'), cae, .026); },
    () => losa(1.84, .74, .2, M({ map: tTabla, roughness: .56 }), M({ color: '#c99a62', roughness: .8 }), pega('#101113'), .075, 6, .2)
  ];
  const colPega = ['#7a3f1c', '#a6a9ad', '#3b3f44', '#e6d9b0', '#0f2f6b', '#dccfa6', '#101113'];

  const carga = new T.TextureLoader(), fotos = await Promise.all(PIEZAS.map(p => carga.loadAsync(new URL('./r-' + p.f + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(20,8,0,.8)'); d.addColorStop(.5, 'rgba(20,8,0,.42)'); d.addColorStop(1, 'rgba(20,8,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const mMancha = new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false });
  const sombra = (w, d, x, z) => { const s = new T.Mesh(new T.PlaneGeometry(w, d), mMancha); s.rotation.x = -Math.PI / 2; s.position.set(x, .006, z); s.renderOrder = -1; return s; };
  const blanco = new T.Color('#fff'), lejos = new T.Color('#8d93a3');
  const puestos = PIEZAS.map((p, i) => {
    const g = new T.Group(), o = OBJ[i](); o.g.position.x += -.66; o.g.position.z += .42; g.add(o.g, sombra(2.3, 1.05, -.66, .4));
    const t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; const w = p.alto * t.image.width / t.image.height, pg = new T.PlaneGeometry(w, p.alto); pg.translate(0, p.alto / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide }), foto = new T.Mesh(pg, m); foto.position.set(1.12, .004, -.1); foto.castShadow = true; foto.userData.i = i; foto.renderOrder = 2;
    foto.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); g.add(foto, sombra(w * 1.2, .5, 1.12, -.1));
    // cartón de mezcla con su paleta y un poco de adhesivo del mismo color que el cordón
    const c = malla(new T.BoxGeometry(.52, .012, .36), new T.MeshStandardMaterial({ color: '#e9e4d8', roughness: .9 }), .62, .008, 1.12); c.rotation.y = .3; const gota = malla(new T.SphereGeometry(.1, 28, 14), pega(colPega[i]), .57, .016, 1.1); gota.scale.set(1.25, .2, .85);
    const pal = malla(new T.CapsuleGeometry(.03, .5, 4, 12), palo, .8, .05, 1.1); pal.scale.z = .35; pal.rotation.set(Math.PI / 2, 0, 1.15, 'YXZ'); g.add(c, gota, pal);
    colgadas[i % 3]().forEach(([h, x]) => { h.position.set(x, 2.68, ZP + .06); g.add(h); });
    S.add(g); return { g, o, foto, m, junta: 0 };
  });

  // recorrido: pos = 0 deja delante la primera pieza; el banco da la vuelta sin fin
  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, udsPx = .003, posSombra = 99;
  const vuelta = i => { let u = mod(i - pos); if (u > N / 2) u -= N; return u; };
  function coloca(dt) {
    let vivo = false;
    puestos.forEach((q, i) => {
      const u = vuelta(i), a = Math.abs(u), x = u * D; q.g.visible = a < 1.45; q.g.position.x = x; if (!q.g.visible) { q.junta = 0; return; }
      q.o.abre(suave(a, .07, .6)); const quiere = a < .075 ? 1 : 0;
      if (q.junta !== quiere) { q.junta = quieto() ? quiere : quiere ? Math.min(1, q.junta + dt / .85) : Math.max(0, q.junta - dt / .16); if (q.junta !== quiere) vivo = true; }
      q.o.cordones.forEach(c => { c.visible = q.junta > .01; c.geometry.setDrawRange(0, Math.round(c.userData.total / 54 * q.junta) * 54); });
      q.foto.rotation.y = Math.atan2(cam.position.x - x - 1.12, cam.position.z) * .8; q.m.color.copy(blanco).lerp(lejos, suave(a, .25, .9));
    });
    const f = pos * D / D; tBanco.offset.x = tCanto.offset.x = tPared.offset.x = tRel.offset.x = tCajon.offset.x = ((f % 1) + 1) % 1;
    pintaFicha(Math.round(pos)); return vivo;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 1100;
    cam.fov = 28; const dist = movil ? Math.max(8.2, 2.02 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect)) : 8.5;
    cam.position.set(0, movil ? 2.7 : 2.55, dist); cam.lookAt(0, movil ? .92 : 1.02, 0); if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .155, 0, w, h);
    cam.updateProjectionMatrix(); udsPx = 2 * Math.tan(cam.fov * Math.PI / 360) * dist * cam.aspect / w / D; coloca(0); posSombra = 99; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    if (quieto()) pos = meta; else pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 24 : 4.6))); if (Math.abs(meta - pos) < .0006) pos = meta;
    const vivo = coloca(dt); if (pos !== posSombra) { r.shadowMap.needsUpdate = true; posSombra = pos; }
    r.render(S, cam); if (pos !== meta || vivo) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución sin llegar a verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) { if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return; if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); foco.shadow.mapSize.set(1024, 1024); if (foco.shadow.map) { foco.shadow.map.dispose(); foco.shadow.map = null; } medida(); } nR = sR = 0; }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { let d = mod(mod(i) - Math.round(meta)); if (d > N / 2) d -= N; meta = Math.round(meta) + d; if (quieto() || !visible) pintaFicha(meta); despierta(); };

  // arrastre con ratón y dedo; un toque en el producto abre su ficha y en una pieza del lado la trae
  let x0 = 0, y0 = 0, m0 = 0, b0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; b0 = Math.round(meta); m0 = meta = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = m0 - (e.clientX - x0) * udsPx * 1.15; despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = b0; const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(puestos.filter(q => q.g.visible).map(q => q.foto))[0]; if (t) { const i = t.object.userData.i; if (i === mod(b0)) { location.href = 'producto/' + PIEZAS[i].s + '.html'; return; } irA(i); }
    } else if (e.type === 'pointerup' && Math.abs(dx) > 34) { const s = dx < 0 ? 1 : -1, paso = Math.round(meta); meta = s > 0 ? Math.max(paso, Math.floor(m0 + .5) + 1) : Math.min(paso, Math.ceil(m0 - .5) - 1); }
    else meta = Math.round(meta);
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  meta = pos = actual; if (!quieto()) pos = meta - .85; // al llegar, la primera pieza entra y se une
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
