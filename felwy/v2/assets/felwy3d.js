import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const QUIETO = document.documentElement.classList.contains('quieto');
const MOVIL = matchMedia('(pointer:coarse)').matches || innerWidth < 900;

const C = {
  plato: 0xEFE5D6, suelo: 0xD9B98F, pared: 0xFBF7F1, cesped: 0xAFC68E, cesped2: 0x8FAE6E,
  madera: 0xC79A6B, maderaOsc: 0x9C7048, naranja: 0xED7D31, negro: 0x232222, gris: 0x55524F,
  blanco: 0xFFFFFF, cristal: 0xCFE3E8, tejado: 0xB4653A, sofa: 0xE08A4F, alfombra: 0xE9D9C2,
  piel: 0xE2B48C, ropa: 0x46566A, ropa2: 0x2F3A48, tan: 0xC68A5C, verde: 0x6E9455, tronco: 0x8A5F3D,
};

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

const cacheMat = new Map();
function mat(color, o = {}) {
  const k = color + '|' + (o.r ?? .85) + '|' + (o.m ?? 0) + '|' + (o.flat ? 1 : 0) + '|' + (o.e || 0);
  if (!o.nuevo && cacheMat.has(k)) return cacheMat.get(k);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? .85, metalness: o.m ?? 0, flatShading: !!o.flat });
  if (o.e) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (!o.nuevo) cacheMat.set(k, m);
  return m;
}
function caja(w, h, d, color, o = {}) {
  const r = o.round ? Math.min(o.round, Math.min(w, h, d) / 2 - 0.0005) : 0;
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, o.material || mat(color, o));
  m.castShadow = o.sombra !== false; m.receiveShadow = true;
  return m;
}
function cil(rt, rb, h, color, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 24), o.material || mat(color, o));
  m.castShadow = o.sombra !== false; m.receiveShadow = true; return m;
}
function esfera(r, color, o = {}) {
  const m = new THREE.Mesh(o.ico ? new THREE.IcosahedronGeometry(r, o.det ?? 0) : new THREE.SphereGeometry(r, 24, 16), o.material || mat(color, o));
  m.castShadow = o.sombra !== false; m.receiveShadow = true; return m;
}
const en = (m, x, y, z) => { m.position.set(x, y, z); return m; };

const cargador = new THREE.TextureLoader();
function tex(url) { const t = cargador.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

function sombraSuave(w, d) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  gr.addColorStop(0, 'rgba(60,40,20,.55)'); gr.addColorStop(1, 'rgba(60,40,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

function conoMat(col) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uCol: { value: new THREE.Color(col) }, uAlpha: { value: 0 }, uLen: { value: 1 }, uT: { value: 0 } },
    vertexShader: 'varying float vZ; void main(){ vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uCol; uniform float uAlpha; uniform float uLen; uniform float uT; varying float vZ;\n' +
      'void main(){ float t = clamp(vZ/uLen,0.,1.); float barrido = 0.75 + 0.25*sin(t*18.0 - uT*4.0);\n' +
      ' float a = uAlpha * (1.0 - t*0.85) * barrido; gl_FragColor = vec4(uCol, a);\n #include <colorspace_fragment>\n}',
  });
}

/* Muro a lo largo de X (eje 'x') o de Z (eje 'z'), con huecos de puerta */
function muro(grupo, eje, desde, hasta, fijo, H, FY, huecos, color) {
  const tramos = []; let a = desde;
  [...huecos].sort((p, q) => p[0] - q[0]).forEach(([h0, h1]) => { if (h0 > a) tramos.push([a, h0]); a = h1; });
  if (hasta > a) tramos.push([a, hasta]);
  const T = 0.14, piezas = [], dinteles = [];
  tramos.forEach(([u0, u1]) => {
    const L = u1 - u0, c = (u0 + u1) / 2;
    const m = eje === 'x' ? caja(L, H, T, color) : caja(T, H, L, color);
    eje === 'x' ? en(m, c, H / 2, fijo) : en(m, fijo, H / 2, c);
    grupo.add(m); piezas.push(m);
  });
  huecos.forEach(([h0, h1]) => {
    const L = h1 - h0, c = (h0 + h1) / 2, hd = 0.45;
    const m = eje === 'x' ? caja(L, hd, T, color) : caja(T, hd, L, color);
    eje === 'x' ? en(m, c, H - hd / 2, fijo) : en(m, fijo, H - hd / 2, c);
    grupo.add(m); dinteles.push(m);
  });
  return { piezas, dinteles };
}

function ventana(w, h, eje) {
  const g = new THREE.Group();
  const marco = eje === 'x' ? caja(w + .12, h + .12, .04, C.blanco, { sombra: false }) : caja(.04, h + .12, w + .12, C.blanco, { sombra: false });
  const vidrio = eje === 'x' ? caja(w, h, .05, C.cristal, { r: .25, m: .1, sombra: false }) : caja(.05, h, w, C.cristal, { r: .25, m: .1, sombra: false });
  const cruz = eje === 'x' ? caja(.04, h, .06, C.blanco, { sombra: false }) : caja(.06, h, .04, C.blanco, { sombra: false });
  g.add(marco, vidrio, cruz); return g;
}

/* ── Modelos de producto (estilizados a partir de sus fotos) ── */
function camaraInterior() {
  const g = new THREE.Group();
  g.add(en(cil(.085, .095, .025, C.blanco, { r: .4 }), 0, .012, 0));
  g.add(en(caja(.035, .11, .03, C.blanco, { r: .4 }), 0, .075, 0));
  const cabeza = new THREE.Group(); cabeza.position.set(0, .16, 0);
  const bola = esfera(.075, C.negro, { r: .3 }); bola.scale.z = .7; cabeza.add(bola);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.072, .009, 10, 32), mat(C.blanco, { r: .4 })); aro.position.z = .005; cabeza.add(aro);
  cabeza.add(en(esfera(.022, 0x0d0d10, { r: .1, m: .4 }), 0, 0, .052));
  cabeza.add(en(esfera(.008, 0x8fb4ff, { e: 0x3b6dff, ei: .6 }), 0, .045, .05));
  g.add(cabeza); g.userData.cabeza = cabeza; g.userData.lente = new THREE.Vector3(0, .16, .06);
  return g;
}
function camaraExterior() {
  const g = new THREE.Group();
  g.add(en(caja(.1, .1, .05, C.blanco, { round: .015 }), 0, 0, .025));
  const cuerpo = new THREE.Group(); cuerpo.position.set(0, -.02, .08);
  cuerpo.add(en(caja(.15, .14, .3, C.blanco, { round: .04, r: .4 }), 0, 0, .12));
  cuerpo.add(en(caja(.12, .1, .02, C.negro, { r: .2 }), 0, 0, .27));
  cuerpo.add(en(cil(.025, .025, .02, 0x0d0d10, { m: .4, r: .1 }), 0, 0, .28).rotateX(Math.PI / 2));
  cuerpo.add(en(cil(.006, .006, .22, C.blanco), .06, .17, .05));
  g.add(cuerpo); g.userData.cabeza = cuerpo; g.userData.lente = new THREE.Vector3(0, -.02, .38);
  return g;
}
function fhuSimple(etiqueta) {
  const g = new THREE.Group();
  g.add(en(caja(.42, .1, .42, C.negro, { round: .025, r: .45, m: .35 }), 0, .05, 0));
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(.33, .105), new THREE.MeshStandardMaterial({ map: etiqueta, roughness: .6 }));
  lbl.rotation.x = -Math.PI / 2; lbl.position.y = .1015; g.add(lbl);
  for (let i = 0; i < 5; i++) { g.add(en(caja(.004, .03, .07, 0x111111, { sombra: false }), -.205, .055, -.1 + i * .018)); g.add(en(caja(.004, .03, .07, 0x111111, { sombra: false }), .205, .055, -.1 + i * .018)); }
  g.add(en(esfera(.006, 0xffb070, { e: C.naranja, ei: 1.5 }), .17, .05, .211));
  return g;
}
function fhuDesmontada(etiqueta) {
  const g = new THREE.Group(); const capas = {};
  capas.base = en(caja(.42, .03, .42, 0x2a2a2c, { round: .012, m: .6, r: .35 }), 0, .015, 0);
  const placa = new THREE.Group();
  placa.add(en(caja(.34, .014, .24, 0x2F7D4F, { r: .6 }), 0, 0, 0));
  placa.add(en(caja(.07, .012, .07, 0xBFC3C7, { m: .8, r: .25 }), -.03, .012, -.01));
  placa.add(en(caja(.05, .01, .035, 0x1a1a1a), .055, .011, -.02));
  placa.add(en(caja(.05, .01, .035, 0x1a1a1a), .055, .011, .03));
  placa.add(en(caja(.26, .012, .02, 0xD4A93A, { m: .7, r: .3 }), -.02, .012, -.105));
  for (let i = 0; i < 3; i++) placa.add(en(caja(.045, .04, .05, 0xC9CDD1, { m: .8, r: .3 }), .148, .026, -.07 + i * .065));
  placa.add(en(caja(.03, .01, .02, 0xCFCFCF, { m: .7 }), -.15, .011, .07));
  capas.placa = placa;
  capas.sd = en(caja(.05, .006, .065, 0x2558B8, { r: .4 }), -.16, 0, .05);
  const vent = new THREE.Group();
  vent.add(new THREE.Mesh(new THREE.TorusGeometry(.065, .008, 8, 32), mat(0x333336, { r: .5 })));
  vent.children[0].rotation.x = Math.PI / 2;
  const aspas = new THREE.Group();
  for (let i = 0; i < 7; i++) { const a = caja(.055, .004, .02, 0x3a3a3e, { sombra: false }); a.position.x = .03; const p = new THREE.Group(); p.add(a); p.rotation.y = i / 7 * Math.PI * 2; a.rotation.x = .5; aspas.add(p); }
  aspas.add(cil(.02, .02, .012, 0x222224, { sombra: false }));
  vent.add(aspas); vent.userData.aspas = aspas; vent.position.set(-.02, 0, 0); capas.vent = vent;
  const tapa = new THREE.Group();
  tapa.add(en(caja(.42, .06, .42, C.negro, { round: .022, r: .45, m: .35 }), 0, 0, 0));
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(.33, .105), new THREE.MeshStandardMaterial({ map: etiqueta, roughness: .6 }));
  lbl.rotation.x = -Math.PI / 2; lbl.position.y = .031; tapa.add(lbl);
  capas.tapa = tapa;
  Object.values(capas).forEach((c) => g.add(c));
  g.userData.capas = capas;
  g.userData.explotar = (e) => {
    capas.base.position.y = .015;
    capas.placa.position.y = .045 + e * .13;
    capas.sd.position.y = .045 + e * .13 - .012 - e * .04; capas.sd.position.x = -.16 - e * .14;
    capas.vent.position.y = .075 + e * .27;
    capas.tapa.position.y = .07 + e * .42;
    capas.tapa.rotation.x = -e * .12;
  };
  g.userData.explotar(0);
  return g;
}
function perro() {
  const g = new THREE.Group(); const B = C.blanco;
  const cuerpo = en(caja(.2, .17, .4, B, { round: .06, r: .7 }), 0, .27, 0); g.add(cuerpo);
  g.add(en(caja(.21, .1, .16, C.tan, { round: .04 }), 0, .32, -.06));
  const cab = new THREE.Group(); cab.position.set(0, .4, .22);
  cab.add(caja(.17, .15, .16, B, { round: .05 }));
  cab.add(en(caja(.1, .08, .09, B, { round: .03 }), 0, -.03, .1));
  cab.add(en(esfera(.022, 0x1a1a1a), 0, -.01, .15));
  cab.add(en(caja(.07, .12, .03, C.tan, { round: .012 }), -.08, .06, -.01).rotateZ(.5));
  cab.add(en(caja(.07, .12, .03, C.tan, { round: .012 }), .08, .06, -.01).rotateZ(-.5));
  cab.add(en(caja(.08, .07, .02, 0x2a211c, { round: .01 }), -.045, .03, .075));
  cab.add(en(caja(.08, .07, .02, C.tan, { round: .01 }), .045, .03, .075));
  g.add(cab);
  const cola = en(caja(.03, .03, .16, B, { round: .012 }), 0, .36, -.25); cola.rotation.x = -.8; g.add(cola);
  const patas = [];
  [[-.07, .13], [.07, .13], [-.07, -.13], [.07, -.13]].forEach(([x, z]) => {
    const p = new THREE.Group(); p.position.set(x, .22, z);
    p.add(en(caja(.05, .2, .05, B, { round: .02 }), 0, -.1, 0)); g.add(p); patas.push(p);
  });
  g.userData = { patas, cola, cab };
  return g;
}
function persona() {
  const g = new THREE.Group();
  const piernas = [];
  [-.09, .09].forEach((x) => { const p = new THREE.Group(); p.position.set(x, .82, 0); p.add(en(caja(.13, .82, .15, C.ropa2, { round: .05 }), 0, -.41, 0)); g.add(p); piernas.push(p); });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .42, 6, 14), mat(0x7E9BB5, { r: .8 })); torso.castShadow = true; torso.position.y = 1.15; torso.scale.z = .75; g.add(torso);
  const brazos = [];
  [-.27, .27].forEach((x) => { const b = new THREE.Group(); b.position.set(x, 1.38, 0); b.add(en(caja(.1, .6, .12, 0x7E9BB5, { round: .045 }), 0, -.3, 0)); g.add(b); brazos.push(b); });
  g.add(en(esfera(.15, C.piel, { r: .7 }), 0, 1.62, 0));
  const pelo = esfera(.158, 0x4A3426, { r: .9 }); pelo.scale.set(1, .62, 1.02); pelo.position.set(0, 1.7, -.02); g.add(pelo);
  g.userData = { piernas, brazos };
  return g;
}
function arbol() {
  const g = new THREE.Group();
  g.add(en(cil(.09, .14, 1.2, C.tronco, { seg: 7, flat: true }), 0, .6, 0));
  const copa = new THREE.Group(); copa.position.y = 1.45;
  [[0, .25, 0, .75], [.4, 0, .15, .5], [-.35, .05, -.1, .55], [.05, .55, -.15, .5]].forEach(([x, y, z, r], i) => copa.add(en(esfera(r, i % 2 ? C.verde : 0x7FA563, { ico: true, det: 1, flat: true }), x, y, z)));
  g.add(copa); g.userData.copa = copa; return g;
}
function arbusto(r) { return esfera(r, 0x86A96A, { ico: true, det: 1, flat: true }); }
function planta() {
  const g = new THREE.Group();
  g.add(en(cil(.13, .1, .26, 0xE5D3BD, { r: .7 }), 0, .13, 0));
  [[0, .45, 0, .2], [.1, .36, .05, .15], [-.09, .38, -.04, .16]].forEach(([x, y, z, r]) => g.add(en(esfera(r, C.verde, { ico: true, det: 1, flat: true }), x, y, z)));
  return g;
}
function casita(colorTejado) {
  const g = new THREE.Group();
  g.add(en(cil(1.6, 1.7, .25, C.plato, { seg: 40 }), 0, -.125, 0));
  g.add(en(caja(1.4, 1.0, 1.2, C.pared, { round: .05 }), 0, .5, 0));
  const t = new THREE.Mesh(new THREE.ConeGeometry(1.15, .75, 4), mat(colorTejado, { flat: true })); t.rotation.y = Math.PI / 4; t.position.y = 1.37; t.castShadow = true; g.add(t);
  g.add(en(caja(.3, .5, .05, C.maderaOsc), 0, .25, .61));
  g.add(en(caja(.3, .28, .05, C.cristal), -.42, .6, .61)); g.add(en(caja(.3, .28, .05, C.cristal), .42, .6, .61));
  return g;
}

/* ── Casa completa (para la historia y para el configurador) ── */
function crearCasa(texturas) {
  const R = { g: new THREE.Group() }; const g = R.g;
  const FY = .12, H = 2.4; R.FY = FY; R.H = H;

  R.platoCasa = en(caja(12.4, .4, 6.6, C.plato, { round: .16, r: .95 }), 1.25, -.2, .3); g.add(R.platoCasa);
  R.platoPiso = en(caja(7.0, .4, 6.6, C.plato, { round: .16, r: .95 }), -1.5, -.2, .3); g.add(R.platoPiso);
  R.sombra = en(sombraSuave(19, 12), 1.25, -.42, .3); g.add(R.sombra);

  g.add(en(caja(6.0, FY, 5.0, C.suelo, { r: .75 }), -1.5, FY / 2, 0));
  for (let i = 0; i < 9; i++) g.add(en(caja(.012, .002, 5.0, 0xC9A678, { sombra: false }), -4.5 + .66 * (i + 1), FY + .001, 0));

  const fijos = new THREE.Group(); fijos.position.y = FY; g.add(fijos);
  muro(fijos, 'x', -4.57, 1.57, -2.5, H, FY, [], C.pared);
  muro(fijos, 'z', -2.5, 2.5, -4.5, H, FY, [], C.pared);
  const vB1 = ventana(1.1, 1.0, 'x'); vB1.position.set(-3.1, 1.45, -2.42); fijos.add(vB1);
  const vB2 = ventana(1.1, 1.0, 'x'); vB2.position.set(.9, 1.5, -2.42); fijos.add(vB2);
  const vL = ventana(1.2, 1.0, 'z'); vL.position.set(-4.42, 1.45, -.6); fijos.add(vL);

  R.frente = new THREE.Group(); R.frente.position.y = FY; g.add(R.frente);
  R.derecha = new THREE.Group(); R.derecha.position.y = FY; g.add(R.derecha);
  const mF = muro(R.frente, 'x', -4.57, 1.57, 2.5, H, FY, [[-1.7, -.85]], C.pared);
  const mD = muro(R.derecha, 'z', -2.5, 2.5, 1.5, H, FY, [[.38, 1.22]], C.pared);
  R.dinteles = [...mF.dinteles, ...mD.dinteles];
  R.ventanasFuera = [];
  [[-3.2, 'x', 2.58], [.4, 'x', 2.58]].forEach(([x, e, z]) => { const v = ventana(1.0, .95, e); v.position.set(x, 1.45, z); R.frente.add(v); R.ventanasFuera.push(v); });
  { const v = ventana(1.0, .95, 'z'); v.position.set(1.58, 1.45, -1.3); R.derecha.add(v); R.ventanasFuera.push(v); }
  R.puertaF = en(caja(.85, 2.0, .06, C.maderaOsc, { r: .7 }), -1.275, 1.0, 2.58); R.frente.add(R.puertaF);
  R.puertaD = en(caja(.06, 2.0, .84, C.maderaOsc, { r: .7 }), 1.58, 1.0, .8); R.derecha.add(R.puertaD);

  R.tejado = new THREE.Group(); R.tejado.position.y = FY + H; g.add(R.tejado);
  const matTej = mat(C.tejado, { r: .8, nuevo: true }); matTej.transparent = true;
  const matGab = mat(C.pared, { nuevo: true }); matGab.transparent = true;
  [-1, 1].forEach((s) => {
    const fald = caja(6.7, .14, 3.35, 0, { material: matTej }); fald.position.set(-1.5, .82, s * 1.36); fald.rotation.x = s * .52; R.tejado.add(fald);
  });
  const tri = new THREE.Shape(); tri.moveTo(-2.57, 0); tri.lineTo(2.57, 0); tri.lineTo(0, 1.5); tri.lineTo(-2.57, 0);
  [-4.5, 1.5].forEach((x) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .14, bevelEnabled: false }), matGab); m.rotation.y = Math.PI / 2; m.position.set(x - .07, 0, 0); m.castShadow = true; R.tejado.add(m); });
  R.tejado.userData.mats = [matTej, matGab];
  { const ch = caja(.4, .9, .4, C.pared, { material: matGab }); ch.position.set(-3.4, 1.1, -.9); R.tejado.add(ch); }

  const int = new THREE.Group(); int.position.y = FY; g.add(int); R.interior = int;
  muro(int, 'x', -4.5, -1.85, .25, H * .999, FY, [], C.pared);
  muro(int, 'z', -2.5, .25, -1.85, H * .999, FY, [[-1.3, -.45]], C.pared);
  int.add(en(cil(1.05, 1.05, .015, C.alfombra, { seg: 48, sombra: false }), -.15, .008, .45));
  const mueble = en(caja(2.3, .5, .45, C.madera, { round: .03 }), -.2, .25, -2.15); int.add(mueble);
  int.add(en(caja(1.45, .82, .05, 0x1d1d1f, { round: .02, r: .3, m: .2 }), -.2, 1.45, -2.4));
  int.add(en(caja(1.35, .72, .01, 0x2c3440, { r: .2, sombra: false }), -.2, 1.45, -2.372));
  const sofa = new THREE.Group(); sofa.position.set(-.2, 0, 1.75); int.add(sofa);
  sofa.add(en(caja(2.1, .38, .85, C.sofa, { round: .1, r: .9 }), 0, .26, 0));
  sofa.add(en(caja(2.1, .55, .24, C.sofa, { round: .1, r: .9 }), 0, .55, .32));
  sofa.add(en(caja(.24, .5, .85, C.sofa, { round: .1, r: .9 }), -1.0, .4, 0));
  sofa.add(en(caja(.24, .5, .85, C.sofa, { round: .1, r: .9 }), 1.0, .4, 0));
  sofa.add(en(caja(.45, .35, .12, 0xF3E3CF, { round: .06 }), -.55, .6, .15).rotateZ(.15));
  int.add(en(caja(.95, .05, .55, C.maderaOsc, { round: .02 }), -.15, .42, .45));
  [[-.55, .25], [.25, .25], [-.55, .65], [.25, .65]].forEach(([x, z]) => int.add(en(cil(.02, .02, .4, C.maderaOsc, { seg: 8 }), x, .2, z)));
  int.add(en(planta(), 1.1, 0, -2.1));
  int.add(en(planta(), -1.4, 0, 2.15));
  /* dormitorio */
  int.add(en(caja(1.55, .32, 2.0, C.blanco, { round: .06 }), -3.25, .26, -1.35));
  int.add(en(caja(1.6, .1, 1.3, C.naranja, { round: .05, r: .9 }), -3.25, .44, -1.0));
  int.add(en(caja(.55, .14, .3, 0xF7F1E8, { round: .06 }), -3.6, .5, -2.15));
  int.add(en(caja(.55, .14, .3, 0xF7F1E8, { round: .06 }), -2.9, .5, -2.15));
  int.add(en(caja(1.6, .7, .1, C.madera, { round: .03 }), -3.25, .45, -2.4));
  int.add(en(caja(.4, .45, .4, C.madera, { round: .03 }), -2.2, .225, -2.2));
  /* cocina */
  int.add(en(caja(.62, .9, 2.0, C.blanco, { round: .02 }), -4.12, .45, 1.35));
  int.add(en(caja(.66, .05, 2.04, 0xD8CBB8, { round: .02 }), -4.12, .92, 1.35));
  int.add(en(caja(1.4, .9, .62, C.blanco, { round: .02 }), -3.1, .45, 2.12));
  int.add(en(caja(1.44, .05, .66, 0xD8CBB8, { round: .02 }), -3.1, .92, 2.12));
  int.add(en(caja(.62, 1.9, .62, 0xE9EEF0, { round: .04, m: .2, r: .4 }), -4.12, .95, -.0));

  R.fhu = fhuSimple(texturas.etiqueta); R.fhu.position.set(.55, .5, -2.15); int.add(R.fhu);
  R.fhuD = fhuDesmontada(texturas.etiqueta); R.fhuD.position.copy(R.fhu.position); R.fhuD.visible = false; int.add(R.fhuD);

  /* jardín */
  R.jardin = new THREE.Group(); g.add(R.jardin);
  R.jardin.add(en(caja(5.3, .06, 6.3, C.cesped, { round: .03, r: 1 }), 4.7, .03, .3));
  for (let i = 0; i < 6; i++) R.jardin.add(en(cil(.28, .28, .03, 0xE7DCCB, { seg: 8, r: .9 }), 6.9 - i * .9, .07, .8));
  const valla = new THREE.Group(); R.jardin.add(valla);
  const postes = (x0, z0, x1, z1, n, hueco) => {
    for (let i = 0; i <= n; i++) {
      const x = mix(x0, x1, i / n), z = mix(z0, z1, i / n);
      if (hueco && z > hueco[0] && z < hueco[1]) continue;
      valla.add(en(caja(.08, .6, .08, C.blanco, { round: .02 }), x, .3, z));
    }
  };
  postes(7.2, -2.85, 7.2, 3.45, 16, [.25, 1.35]);
  postes(2.1, -2.85, 7.2, -2.85, 13);
  postes(2.1, 3.45, 7.2, 3.45, 13);
  [[7.2, -2.85, 7.2, .3], [7.2, 1.3, 7.2, 3.45]].forEach(([x0, z0, x1, z1]) => { valla.add(en(caja(.04, .05, z1 - z0, C.blanco), x0, .45, (z0 + z1) / 2)); valla.add(en(caja(.04, .05, z1 - z0, C.blanco), x0, .22, (z0 + z1) / 2)); });
  [-2.85, 3.45].forEach((z) => { valla.add(en(caja(5.1, .05, .04, C.blanco), 4.65, .45, z)); valla.add(en(caja(5.1, .05, .04, C.blanco), 4.65, .22, z)); });
  R.arbol = arbol(); R.arbol.position.set(4.9, .06, -1.6); R.jardin.add(R.arbol);
  [[6.4, -2.2, .38], [2.7, -2.3, .32], [6.5, 2.7, .42], [2.6, 2.8, .3], [3.3, 2.9, .26]].forEach(([x, z, r]) => R.jardin.add(en(arbusto(r), x, r * .7, z)));
  if (texturas.cartel) {
    const cart = new THREE.Mesh(new THREE.PlaneGeometry(.42, .58), new THREE.MeshStandardMaterial({ map: texturas.cartel, transparent: true, alphaTest: .4, roughness: .5, side: THREE.DoubleSide }));
    cart.position.set(7.26, .62, 1.75); cart.rotation.y = Math.PI / 2; R.jardin.add(cart);
    R.jardin.add(en(caja(.06, .9, .06, C.blanco), 7.22, .45, 1.75));
  }

  /* balcón (piso) */
  R.balcon = new THREE.Group(); g.add(R.balcon);
  R.balcon.add(en(caja(3.0, .1, 1.0, 0xE3D6C3, { round: .03 }), -.1, .05 + FY - .05, 3.05));
  for (let i = 0; i <= 12; i++) R.balcon.add(en(caja(.03, .7, .03, 0x3a3836, { m: .4, r: .5 }), -1.55 + i * .2417, .45, 3.52));
  R.balcon.add(en(caja(3.0, .04, .05, 0x3a3836, { m: .4, r: .5 }), -.1, .8, 3.52));
  R.balcon.add(en(planta(), .95, .12, 3.15));

  /* sitios de cámara: [posición, objetivo] */
  R.sitiosInt = [
    { p: [-.95, .5 + FY, -2.15], t: [1.3, .6, 1.2], n: 'Salón' },
    { p: [-3.4, .92 + FY, 2.15], t: [-2.6, .4, -.2], n: 'Cocina' },
    { p: [-2.2, .45 + FY, -2.2], t: [-3.4, .4, .6], n: 'Dormitorio' },
    { p: [-1.6, .0 + FY + 1.85, 2.32], t: [-1.2, .3, -1.2], n: 'Entrada' },
    { p: [1.3, FY + 1.85, -2.3], t: [-.8, .4, 1.6], n: 'Salón 2' },
  ];
  R.sitiosExt = [
    { p: [1.62, FY + .95, 2.38], t: [6.6, .3, .8], n: 'Jardín', pared: 'x+' },
    { p: [1.62, FY + .95, -2.38], t: [5.2, .3, -2.0], n: 'Jardín trasero', pared: 'x+' },
    { p: [-4.62, FY + 2.1, 2.3], t: [-3.2, 0, 4.4], n: 'Fachada', pared: 'x-' },
    { p: [-3.7, FY + 2.1, 2.62], t: [-1.2, 0, 4.6], n: 'Puerta' },
  ];
  R.sitioBalcon = { p: [-.1, FY + .9, 2.62], t: [-.1, .2, 4.6], n: 'Balcón' };
  return R;
}

function ponerCamara(R, sitio, tipo, padre) {
  const cam = tipo === 'int' ? camaraInterior() : camaraExterior();
  cam.position.set(...sitio.p);
  const obj = new THREE.Vector3(...sitio.t);
  const plano = obj.clone(); plano.y = cam.position.y;
  cam.lookAt(plano);
  const dist = cam.position.distanceTo(obj);
  const dh = Math.hypot(obj.x - cam.position.x, obj.z - cam.position.z);
  cam.userData.cabeza.rotation.x = Math.atan2(cam.position.y - obj.y, dh) * (tipo === 'int' ? .6 : .8);
  padre.add(cam);
  cam.updateMatrixWorld(true);
  const lente = cam.userData.cabeza.localToWorld(cam.userData.lente.clone().sub(cam.userData.cabeza.position));
  padre.worldToLocal(lente);
  const L = Math.min(dist * 1.05, tipo === 'int' ? 3.6 : 6.4);
  const geo = new THREE.ConeGeometry(L * .42, L, 40, 1, true); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, L / 2);
  const m = conoMat(0xF3A365); m.uniforms.uLen.value = L;
  const cono = new THREE.Mesh(geo, m); cono.position.copy(lente); cono.lookAt(obj); cono.renderOrder = 5;
  padre.add(cono);
  return { cam, cono, sitio, tipo };
}

function luces(escena, tam) {
  escena.add(new THREE.HemisphereLight(0xFFF7EC, 0xCDBBA4, 1.25));
  const sol = new THREE.DirectionalLight(0xFFFFFF, 1.9);
  sol.position.set(9, 16, 8); sol.castShadow = true;
  sol.shadow.mapSize.set(MOVIL ? 1024 : 2048, MOVIL ? 1024 : 2048);
  const s = sol.shadow.camera; s.left = -tam; s.right = tam; s.top = tam; s.bottom = -tam; s.near = 1; s.far = 50;
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
  escena.add(sol); escena.add(sol.target); sol.target.position.set(1, 0, 0);
  const rel = new THREE.DirectionalLight(0xFFE2C4, .5); rel.position.set(-10, 6, -4); escena.add(rel);
  return sol;
}

function nuevoRender(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, MOVIL ? 1.5 : 1.75));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

function proyectar(v, cam, w, h) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, z: p.z }; }
function cajaPantalla(obj, cam, w, h) {
  const b = new THREE.Box3().setFromObject(obj); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    const v = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
    const p = proyectar(v, cam, w, h); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function etiquetaDet(capa, clase) {
  const d = document.createElement('div'); d.className = 'det ' + (clase || ''); d.innerHTML = '<span class="det__txt"></span>'; capa.appendChild(d); return d;
}
function ponerDet(el, r, texto, visible) {
  el.style.opacity = visible ? 1 : 0;
  if (!visible) return;
  el.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)`;
  el.style.width = r.w.toFixed(1) + 'px'; el.style.height = r.h.toFixed(1) + 'px';
  const t = el.firstChild; if (t.textContent !== texto) t.textContent = texto;
}

function animarPerro(dog, t, vel) {
  const u = dog.userData, s = Math.sin(t * 14 * vel);
  u.patas[0].rotation.x = s * .7; u.patas[3].rotation.x = s * .7; u.patas[1].rotation.x = -s * .7; u.patas[2].rotation.x = -s * .7;
  u.cola.rotation.y = Math.sin(t * 18) * .5; u.cab.rotation.x = Math.sin(t * 7) * .06;
}
function animarPersona(p, fase, andando) {
  const u = p.userData, s = andando ? Math.sin(fase) : 0;
  u.piernas[0].rotation.x = s * .55; u.piernas[1].rotation.x = -s * .55;
  u.brazos[0].rotation.x = -s * .45; u.brazos[1].rotation.x = s * .45;
}
function sobreCamino(obj, puntos, u) {
  const segs = []; let total = 0;
  for (let i = 0; i < puntos.length - 1; i++) { const l = Math.hypot(puntos[i + 1][0] - puntos[i][0], puntos[i + 1][1] - puntos[i][1]); segs.push(l); total += l; }
  let d = Math.max(0, Math.min(1, u)) * total, i = 0;
  while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const f = segs[i] ? d / segs[i] : 0, a = puntos[i], b = puntos[i + 1];
  obj.position.x = mix(a[0], b[0], f); obj.position.z = mix(a[1], b[1], f);
  obj.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return total;
}

function texturasBase(base) {
  return { etiqueta: tex(base + 'fhu-etiqueta.webp'), cartel: tex(base + 'r-felwy-cartel-disuasorio.webp') };
}

/* ═══════════════ HISTORIA (scroll) ═══════════════ */
export function montarHistoria(sec) {
  const canvas = sec.querySelector('canvas'), capa = sec.querySelector('[data-capa]');
  const caps = [...sec.querySelectorAll('[data-cap]')], puntos = [...sec.querySelectorAll('[data-punto]')];
  const renderer = nuevoRender(canvas);
  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
  luces(escena, 13);
  const T = texturasBase('assets/');
  const R = crearCasa(T); escena.add(R.g);
  R.platoPiso.visible = false; R.balcon.visible = false;
  const camI = ponerCamara(R, R.sitiosInt[0], 'int', R.g);
  const camI2 = ponerCamara(R, R.sitiosInt[3], 'int', R.g);
  const camE = ponerCamara(R, R.sitiosExt[0], 'ext', R.g);
  const camE2 = ponerCamara(R, R.sitiosExt[1], 'ext', R.g);
  const conos = [camI, camI2, camE, camE2];

  const dog = perro(); dog.scale.setScalar(1.25); R.g.add(dog);
  const per = persona(); R.g.add(per);
  const caminoP = [[9.4, .8], [7.2, .8], [3.2, .8]];

  /* cúpula de privacidad */
  const cup = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uA: { value: 0 }, uCol: { value: new THREE.Color(0xED7D31) }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uA; uniform vec3 uCol; uniform float uT; varying vec3 vN; varying vec3 vV; varying float vY;\n' +
      'void main(){ float f = pow(1.0-abs(dot(vN,vV)),2.2); float l = smoothstep(.0,.02,abs(fract(vY*9.0 - uT*.25)-.5)-.47); float a = uA*(f*.75 + .05 + l*.18); gl_FragColor = vec4(uCol, a);\n #include <colorspace_fragment>\n}',
  }));
  cup.scale.set(8.2, 5.6, 5.4); cup.position.set(1.25, 0, .3); cup.renderOrder = 8; escena.add(cup);
  const NP = MOVIL ? 90 : 160, pos = new Float32Array(NP * 3), vel = [];
  for (let i = 0; i < NP; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * .8, y = Math.random() * .7;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y + .05; pos[i * 3 + 2] = Math.sin(a) * r;
    vel.push(new THREE.Vector3((Math.random() - .5), (Math.random() - .5) * .6, (Math.random() - .5)).multiplyScalar(.25));
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pcv = document.createElement('canvas'); pcv.width = pcv.height = 64; { const x = pcv.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(237,125,49,1)'); gr.addColorStop(.5, 'rgba(237,125,49,.55)'); gr.addColorStop(1, 'rgba(237,125,49,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  const pm = new THREE.PointsMaterial({ size: .32, map: new THREE.CanvasTexture(pcv), transparent: true, depthWrite: false, opacity: 0 });
  const part = new THREE.Points(pg, pm); part.scale.copy(cup.scale); part.position.copy(cup.position); escena.add(part);

  /* círculo de confianza */
  const circulo = new THREE.Group(); escena.add(circulo);
  const casitas = [
    { g: casita(C.naranja), p: [9.5, 0, 12.5], n: 'Familia' },
    { g: casita(0x7FA563), p: [17.5, 0, 1.5], n: 'Amigos' },
    { g: casita(0x6C8CA8), p: [8.5, 0, -11.5], n: 'Vecinos' },
  ];
  const arcos = [];
  casitas.forEach((c, i) => {
    c.g.position.set(...c.p); c.g.rotation.y = Math.atan2(1.25 - c.p[0], .3 - c.p[2]); circulo.add(c.g);
    const a = new THREE.Vector3(1.0, 3.6, .3), b = new THREE.Vector3(c.p[0], 2.0, c.p[2]);
    const m = a.clone().lerp(b, .5); m.y += 7;
    const curva = new THREE.QuadraticBezierCurve3(a, m, b);
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 90, .09, 8), new THREE.MeshBasicMaterial({ color: C.naranja }));
    circulo.add(tubo);
    const pulso = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFFC48F }));
    circulo.add(pulso);
    const lbl = document.createElement('div'); lbl.className = 'lbl3d lbl3d--circulo'; lbl.innerHTML = `<b>${c.n}</b><small>${['1.º aviso', '2.º aviso', '3.º aviso'][i]}</small>`; capa.appendChild(lbl);
    arcos.push({ curva, tubo, pulso, lbl, c, total: tubo.geometry.index.count });
  });

  /* etiquetas */
  const detPerro = etiquetaDet(capa, 'det--ok'), detPer = etiquetaDet(capa, 'det--alerta');
  const piezas = [
    ['tapa', 'Caja de aluminio Argon: disipa el calor', [.21, .02, 0]],
    ['vent', 'Ventilador activo', [.07, 0, 0]],
    ['placa', 'Raspberry Pi 5 de 4 GB', [.17, .01, .06]],
    ['sd', 'microSD de 128 GB con Frigate y el servicio FELWY', [-.03, 0, 0], true],
  ].map(([k, t, off, izq]) => { const d = document.createElement('div'); d.className = 'lbl3d lbl3d--pieza' + (izq ? ' lbl3d--izq' : ''); d.textContent = t; capa.appendChild(d); return { k, d, off: new THREE.Vector3(...off) }; });
  const lblCam = document.createElement('div'); lblCam.className = 'lbl3d lbl3d--cam'; lblCam.textContent = 'Cámara de exterior FOSCAM'; capa.appendChild(lblCam);
  const lblFhu = document.createElement('div'); lblFhu.className = 'lbl3d lbl3d--cam'; lblFhu.textContent = 'FELWY Home Unit'; capa.appendChild(lblFhu);

  const KF = [
    { p: [16.5, 12.5, 18.5], t: [1.4, .3, .4], fo: -8.5 },
    { p: [12.5, 11.5, 14.5], t: [.9, .6, .2], fo: -5.5 },
    { p: [2.75, 2.05, -.05], t: [.5, .86, -2.12], fo: -5.5 },
    { p: [18, 15.5, 21.5], t: [1.25, 1.2, .3], fo: -5 },
    { p: [12, 6.6, 11], t: [3.6, .6, .4], fo: -5 },
    { p: [11, 6, 9.8], t: [3.3, .7, .5], fo: -5 },
    { p: [12.5, 40, 31], t: [7.5, -.5, -1.2], fo: -4.5 },
  ];
  let W = 1, Hh = 1, ancho = false;
  const medir = () => {
    W = canvas.clientWidth; Hh = canvas.clientHeight; if (!W || !Hh) return;
    renderer.setSize(W, Hh, false); cam.aspect = W / Hh; ancho = W >= 1000;
    cam.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3();
  let p = 0, pSuave = 0, reloj = 0, ultimo = performance.now(), visible = true, enMarcha = !QUIETO;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(sec);

  const progreso = () => {
    const r = sec.getBoundingClientRect(), recorrido = r.height - innerHeight;
    return recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) * (KF.length - 1) : 0;
  };

  function pintar(dt) {
    reloj += dt;
    pSuave += (p - pSuave) * Math.min(1, dt * 7);
    const q = QUIETO ? p : pSuave;
    const k = Math.min(KF.length - 2, Math.floor(q)), f = sm(.2, .8, q - k);
    vA.set(...KF[k].p); vB.set(...KF[k + 1].p); tA.set(...KF[k].t); tB.set(...KF[k + 1].t);
    cam.position.lerpVectors(vA, vB, f); const obj = tA.lerp(tB, f);
    const lejos = cam.aspect < 1 ? Math.pow(1 / cam.aspect, .82) : (cam.aspect < 1.3 ? 1.15 : 1);
    if (lejos !== 1) cam.position.sub(obj).multiplyScalar(lejos).add(obj);
    const giro = (1 - sm(0, .6, q)) * Math.sin(reloj * .25) * .9;
    if (giro) { const dx = cam.position.x - obj.x, dz = cam.position.z - obj.z, c = Math.cos(giro * .12), s = Math.sin(giro * .12); cam.position.x = obj.x + dx * c - dz * s; cam.position.z = obj.z + dx * s + dz * c; }
    cam.lookAt(obj);
    cam.filmOffset = ancho ? mix(KF[k].fo, KF[k + 1].fo, f) : 0;
    if (!ancho) { const m = sm(.15, .85, q); cam.setViewOffset(W, Hh, W * mix(-.13, 0, m), Hh * mix(-.1, .2, m), W, Hh); } else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    sec.style.setProperty('--velo', (ancho ? sm(.35, .9, q) : 0).toFixed(3));

    const abrir = sm(.15, .85, q);
    R.frente.scale.y = R.derecha.scale.y = mix(1, .3, abrir);
    R.dinteles.forEach((d) => { d.visible = abrir < .2; });
    R.ventanasFuera.forEach((v) => { v.visible = abrir < .25; });
    R.puertaF.visible = R.puertaD.visible = abrir < .25;
    R.tejado.position.y = R.FY + R.H + abrir * 5;
    R.tejado.userData.mats.forEach((m) => { m.opacity = 1 - sm(.1, .6, q); });
    R.tejado.visible = q < .62;

    const conosA = sm(.45, 1, q) * (1 - sm(5.5, 6, q) * .6);
    const alerta = sm(4.25, 4.55, q);
    conos.forEach((c, i) => {
      const u = c.cono.material.uniforms; u.uT.value = reloj;
      const esExt = c === camE;
      u.uAlpha.value = conosA * (esExt ? mix(.55, .9, alerta) : .5) * (q > 1.6 && q < 2.6 ? .25 : 1);
      u.uCol.value.setHex(esExt && alerta > .5 ? 0xE8541E : 0xF3A365);
    });

    const ex = sm(1.45, 1.95, q) * (1 - sm(2.35, 2.75, q));
    R.fhu.visible = ex < .01; R.fhuD.visible = ex >= .01;
    R.fhuD.userData.explotar(ex);
    if (R.fhuD.visible && !QUIETO) R.fhuD.userData.capas.vent.userData.aspas.rotation.y += dt * 9;

    const cu = sm(2.45, 2.95, q) * (1 - sm(3.45, 3.85, q));
    cup.material.uniforms.uA.value = cu; cup.material.uniforms.uT.value = reloj; cup.visible = cu > .01;
    pm.opacity = cu; part.visible = cu > .01;
    if (part.visible && !QUIETO) {
      const a = pg.attributes.position;
      for (let i = 0; i < NP; i++) {
        let x = a.array[i * 3] + vel[i].x * dt, y = a.array[i * 3 + 1] + vel[i].y * dt, z = a.array[i * 3 + 2] + vel[i].z * dt;
        const d = Math.sqrt(x * x + y * y + z * z);
        if (d > .9) { const n = new THREE.Vector3(x, y, z).normalize(); vel[i].reflect(n); x *= .9 / d; y *= .9 / d; z *= .9 / d; }
        if (y < .03) { y = .03; vel[i].y = Math.abs(vel[i].y); }
        a.array[i * 3] = x; a.array[i * 3 + 1] = y; a.array[i * 3 + 2] = z;
      }
      a.needsUpdate = true;
    }

    const ang = reloj * 1.3;
    dog.position.set(4.3 + Math.cos(ang) * 1.35, .06, -.55 + Math.sin(ang) * .7);
    dog.rotation.y = Math.atan2(-Math.sin(ang) * 1.35, Math.cos(ang) * .7);
    if (!QUIETO) animarPerro(dog, reloj, 1);
    const up = sm(3.85, 4.5, q);
    per.visible = q > 3.6 && q < 5.9;
    sobreCamino(per, caminoP, up);
    per.position.y = .06;
    if (!QUIETO) animarPersona(per, reloj * 7, up > 0 && up < 1); else animarPersona(per, 0, false);
    if (up >= 1) per.rotation.y = -Math.PI / 2;
    if (!QUIETO) R.arbol.userData.copa.rotation.z = Math.sin(reloj * 1.6) * .03;

    const cir = sm(5.2, 5.8, q);
    circulo.visible = cir > .01;
    casitas.forEach((c, i) => { const e = sm(5.15 + i * .1, 5.55 + i * .1, q); c.g.scale.setScalar(Math.max(.001, e)); });
    arcos.forEach((a, i) => {
      const cre = sm(5.45 + i * .1, 5.9 + i * .1, q);
      a.tubo.geometry.setDrawRange(0, Math.floor(a.total * cre / 6) * 6);
      const tt = ((reloj * .45 + i * .33) % 1); a.pulso.visible = cre > .98 && !QUIETO; a.pulso.position.copy(a.curva.getPoint(tt));
    });

    renderer.render(escena, cam);

    const dP = q > 3.55 && q < 5.5;
    if (dP) ponerDet(detPerro, cajaPantalla(dog, cam, W, Hh), 'perro 91 % · no avisa', true); else ponerDet(detPerro, null, '', false);
    if (dP && up > .25) ponerDet(detPer, cajaPantalla(per, cam, W, Hh), alerta > .5 ? 'persona 94 % · aviso' : 'persona 94 %', true); else ponerDet(detPer, null, '', false);
    piezas.forEach(({ k, d, off }) => {
      const o = R.fhuD.userData.capas[k]; const v = o.localToWorld(off.clone());
      const s = proyectar(v, cam, W, Hh); d.style.opacity = ex > .85 ? 1 : 0; d.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
    });
    const lc = (el, obj3, vis) => { const v = new THREE.Vector3(); obj3.getWorldPosition(v); v.y += .35; const s = proyectar(v, cam, W, Hh); el.style.opacity = vis ? 1 : 0; el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; };
    const vCam = q > .75 && q < 1.35;
    lc(lblCam, camE.cam, vCam); lc(lblFhu, R.fhu, vCam);
    arcos.forEach((a) => { const v = new THREE.Vector3(a.c.p[0], 2.6, a.c.p[2]); const s = proyectar(v, cam, W, Hh); a.lbl.style.opacity = cir > .9 ? 1 : 0; a.lbl.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; });

    caps.forEach((c, i) => {
      const d = Math.abs(q - i), o = QUIETO ? 1 : 1 - sm(.28, .48, d);
      c.style.opacity = o.toFixed(3); c.style.visibility = o < .02 ? 'hidden' : 'visible';
      if (!QUIETO) c.style.transform = `translate3d(0,${((q - i) * -28).toFixed(1)}px,0)`;
      c.classList.toggle('es-activa', d < .5);
    });
    puntos.forEach((pt, i) => pt.classList.toggle('es-activo', Math.round(q) === i));
    sec.style.setProperty('--prog', (q / (KF.length - 1)).toFixed(4));
  }

  function bucle(t) {
    const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
    if (visible) { p = progreso(); pintar(dt); }
    if (enMarcha) requestAnimationFrame(bucle);
  }
  if (QUIETO) { p = 1; pintar(0); addEventListener('resize', () => pintar(0)); setTimeout(() => pintar(0), 900); }
  else requestAnimationFrame(bucle);
  puntos.forEach((pt, i) => pt.addEventListener('click', () => {
    const r = sec.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * (i / (KF.length - 1)) + 2;
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: 'smooth' });
  }));
  sec.classList.add('con-3d');
}

/* ═══════════════ CONFIGURADOR + SIMULADOR ═══════════════ */
export function montarConfigurador(raiz, opciones) {
  const canvas = raiz.querySelector('canvas'), capa = raiz.querySelector('[data-capa]');
  const renderer = nuevoRender(canvas);
  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
  luces(escena, 11);
  const R = crearCasa(texturasBase('assets/')); escena.add(R.g);
  R.tejado.visible = false; R.dinteles.forEach((d) => { d.visible = false; }); R.ventanasFuera.forEach((v) => { v.visible = false; });
  R.puertaF.visible = R.puertaD.visible = false; R.frente.scale.y = R.derecha.scale.y = .3;

  const dog = perro(); dog.scale.setScalar(1.25); dog.visible = false; R.g.add(dog);
  const per = persona(); per.visible = false; R.g.add(per);
  const det = etiquetaDet(capa, 'det--ok');
  const avisoEsc = raiz.querySelector('[data-aviso-escena]');

  const estado = { vivienda: 'piso', int: 1, ext: 0 };
  let puestas = [];
  const grupoCams = new THREE.Group(); R.g.add(grupoCams);

  function rehacerCamaras() {
    const antes = new Set(puestas.map((x) => x.clave));
    grupoCams.clear(); puestas = [];
    for (let i = 0; i < estado.int; i++) { const s = R.sitiosInt[i]; const o = ponerCamara(R, s, 'int', grupoCams); o.clave = 'i' + i; puestas.push(o); }
    const ext = estado.vivienda === 'piso' ? (estado.ext ? [R.sitioBalcon] : []) : R.sitiosExt.slice(0, estado.ext);
    ext.forEach((s, i) => { const o = ponerCamara(R, s, 'ext', grupoCams); o.clave = 'e' + s.n; puestas.push(o); });
    puestas.forEach((o) => { o.nueva = !antes.has(o.clave); o.t0 = reloj; });
  }
  function aplicarVivienda() {
    const casa = estado.vivienda === 'casa';
    R.jardin.visible = casa; R.platoCasa.visible = casa; R.platoPiso.visible = !casa; R.balcon.visible = !casa;
    R.sombra.scale.x = casa ? 1 : .6; R.sombra.position.x = casa ? 1.25 : -1.5;
    objetivoVista = casa ? VISTA_CASA : VISTA_PISO;
  }
  const VISTA_CASA = { d: 23, t: new THREE.Vector3(1.2, .2, .4) }, VISTA_PISO = { d: 17.5, t: new THREE.Vector3(-1.4, .4, .6) };
  let objetivoVista = VISTA_PISO, vista = { d: VISTA_PISO.d, t: VISTA_PISO.t.clone() };
  let yaw = .72, yawObj = .72, pitch = .62, reloj = 0, ultimo = performance.now(), visible = false, desplaz = 0, desplazObj = 0;
  let W = 1, Hh = 1;
  const medir = () => { W = canvas.clientWidth; Hh = canvas.clientHeight; if (!W || !Hh) return; renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); };
  medir(); addEventListener('resize', medir);

  /* arrastrar para girar la casa */
  let arr = false, x0 = 0, y0b = 0;
  canvas.addEventListener('pointerdown', (e) => { arr = true; x0 = e.clientX; y0b = yawObj; canvas.setPointerCapture(e.pointerId); canvas.classList.add('arrastrando'); });
  canvas.addEventListener('pointermove', (e) => { if (arr) yawObj = Math.max(-.2, Math.min(1.6, y0b - (e.clientX - x0) / 260)); });
  const soltar = () => { arr = false; canvas.classList.remove('arrastrando'); };
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') yawObj = Math.min(1.6, yawObj + .15); if (e.key === 'ArrowRight') yawObj = Math.max(-.2, yawObj - .15); });

  /* simulación de eventos */
  let evento = null;
  function lanzar(tipo) {
    evento = { tipo, t0: reloj };
    dog.visible = tipo === 'perro'; per.visible = tipo === 'persona';
    return evento;
  }

  function pintar(dt) {
    reloj += dt;
    yaw += (yawObj - yaw) * Math.min(1, dt * 6);
    vista.d += (objetivoVista.d - vista.d) * Math.min(1, dt * 4); vista.t.lerp(objetivoVista.t, Math.min(1, dt * 4));
    const lejos = cam.aspect < 1 ? Math.pow(1 / cam.aspect, .75) : 1;
    const d = vista.d * lejos;
    cam.position.set(vista.t.x + Math.sin(yaw) * Math.cos(pitch) * d, vista.t.y + Math.sin(pitch) * d, vista.t.z + Math.cos(yaw) * Math.cos(pitch) * d);
    cam.lookAt(vista.t);
    desplaz += (desplazObj - desplaz) * Math.min(1, dt * 4); cam.filmOffset = desplaz; cam.updateProjectionMatrix();

    puestas.forEach((o) => {
      const e = o.nueva ? sm(0, .5, reloj - o.t0) : 1;
      const rebote = e < 1 ? 1 + Math.sin(e * Math.PI) * .35 : 1;
      o.cam.scale.setScalar(Math.max(.001, e * rebote));
      const u = o.cono.material.uniforms; u.uT.value = reloj;
      const alerta = evento && evento.alerta && o === evento.camara;
      u.uAlpha.value = sm(.2, .7, reloj - o.t0) * (alerta ? .95 : .5);
      u.uCol.value.setHex(alerta ? 0xE8541E : 0xF3A365);
    });

    let detTxt = '', detObj = null, detClase = 'det--ok';
    if (evento) {
      const t = reloj - evento.t0, casa = estado.vivienda === 'casa';
      if (evento.tipo === 'perro') {
        const camino = casa ? [[2.6, -2.0], [6.4, -1.0], [6.2, 2.6], [2.8, 2.4], [2.6, -2.0]] : [[-.2, -1.2], [1.0, .3], [-.3, 1.0], [-1.4, .0], [-.2, -1.2]];
        const u = (t / 6) % 1; sobreCamino(dog, camino, u); dog.position.y = casa ? .06 : R.FY;
        animarPerro(dog, reloj, 1); detObj = dog; detTxt = 'perro 91 % · no avisa';
        if (t > 6.2) { dog.visible = false; evento = null; }
      } else if (evento.tipo === 'viento') {
        R.arbol.userData.copa.rotation.z = Math.sin(t * 5) * .14; R.arbol.userData.copa.rotation.x = Math.cos(t * 4) * .08;
        detObj = R.arbol.userData.copa; detTxt = 'movimiento · ninguna persona';
        if (t > 5) { R.arbol.userData.copa.rotation.set(0, 0, 0); evento = null; }
      } else if (evento.tipo === 'persona') {
        const camino = casa ? [[9.0, .8], [7.2, .8], [2.6, .8], [.8, .8]] : [[-1.27, 4.4], [-1.27, 2.5], [-1.0, 1.2]];
        const u = Math.min(1, t / (casa ? 5.5 : 3.6)); sobreCamino(per, camino, u); per.position.y = casa && u < .78 ? .06 : R.FY;
        animarPersona(per, reloj * 7, u < 1);
        detObj = per; detClase = evento.alerta ? 'det--alerta' : 'det--ok';
        detTxt = evento.alerta ? 'persona 94 % · aviso' : (evento.sinCamaras ? '' : 'persona 94 % · casa desarmada');
        if (evento.sinCamaras) detObj = null;
        if (t > 14) { per.visible = false; evento = null; }
      }
    }

    renderer.render(escena, cam);
    if (detObj && detTxt) { det.className = 'det ' + detClase; ponerDet(det, cajaPantalla(detObj, cam, W, Hh), detTxt, true); } else ponerDet(det, null, '', false);
  }
  function bucle(t) {
    const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
    if (visible || QUIETO) pintar(QUIETO ? .016 : dt);
    requestAnimationFrame(bucle);
  }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(raiz);
  aplicarVivienda(); rehacerCamaras();
  vista = { d: objetivoVista.d, t: objetivoVista.t.clone() };
  requestAnimationFrame(bucle);
  raiz.classList.add('con-3d');

  return {
    poner(nuevo) {
      const cambioViv = nuevo.vivienda && nuevo.vivienda !== estado.vivienda;
      Object.assign(estado, nuevo);
      if (cambioViv) aplicarVivienda();
      rehacerCamaras();
    },
    simular(tipo, armada) {
      const ev = lanzar(tipo);
      if (tipo === 'persona') {
        const casa = estado.vivienda === 'casa';
        const ext = puestas.find((o) => o.tipo === 'ext' && (casa ? o.sitio.n === 'Jardín' : true));
        const ent = puestas.find((o) => o.sitio.n === 'Entrada') || puestas.find((o) => o.sitio.n === 'Salón') || puestas[0];
        ev.camara = ext || ent || null;
        ev.sinCamaras = !puestas.length;
        ev.alerta = !!(armada && ev.camara);
        return { camara: ev.camara ? ev.camara.sitio.n : null, alerta: ev.alerta, sinCamaras: ev.sinCamaras, retraso: ev.camara && ev.camara.tipo === 'int' && casa ? 4600 : (casa ? 2600 : 1800) };
      }
      return { alerta: false };
    },
    desplazar(v) { desplazObj = v && W >= 700 ? 5.5 : 0; },
    foto() {
      renderer.render(escena, cam);
      try {
        const c2 = document.createElement('canvas'); const k = Math.min(1, 640 / canvas.width); c2.width = Math.round(canvas.width * k); c2.height = Math.round(canvas.height * k);
        const x = c2.getContext('2d'); x.fillStyle = '#F3EBDF'; x.fillRect(0, 0, c2.width, c2.height); x.drawImage(canvas, 0, 0, c2.width, c2.height);
        return c2.toDataURL('image/jpeg', .78);
      } catch (e) { return ''; }
    },
  };
}
