import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

/* ---------- datos (de generar_config.py: precios, colores, medidas publicadas) ---------- */

const WA = '34722578992';
const FOTO = '../assets/p/';
const ROOM_D = 3.6;      // fondo de la habitación (m)
const WALL_H = 2.6;      // altura de paredes (m)
const L_DEF = 3.2;       // largo de pared por defecto (m)
const BACK = 0.26;       // grosor del respaldo (m)

const MODELOS = [
  { id: 'chaiselongue-sevilla', nombre: 'Chaiselongue Sevilla', precio: 545, tipo: 'chaise', foto: 'chaiselongue-sevilla-0.webp',
    colores: [['Antracita', '#4A4C50'], ['Beige oscuro', '#B9AA9A']],
    tapiz: 'Tapicería Nevada: beige oscuro o antracita.',
    medidas: [['Ancho', '255 cm'], ['Fondo del sofá', '80,5 cm'], ['Fondo de la chaiselongue', '140 cm'], ['Alto', '100 cm'], ['Alto del asiento', '42 cm']],
    medir: true, ancho: 255, incluido: ['arcon', 'puff'], incluye: 'Con arcón y 2 puff en brazo' },
  { id: 'chaiselongue-conde', nombre: 'Chaiselongue Conde', precio: 435, tipo: 'chaise', foto: 'chaiselongue-conde-0.webp',
    colores: [['Antracita', '#4A4C50'], ['Beige oscuro', '#B9AA9A']],
    tapiz: 'Tela Nevada: beige oscuro o antracita.', medidas: null, medir: false },
  { id: 'sofa-koke-3-plazas', nombre: 'Sofá Koke 3 plazas', precio: 375, tipo: 'sofa', foto: 'sofa-koke-3-plazas-0.webp',
    colores: [['Antracita', '#4A4C50'], ['Beige oscuro', '#B9AA9A']],
    tapiz: 'Tejido Cairo, antimanchas y desenfundable.', medidas: null, medir: false },
  { id: 'sofa-koke-2-plazas', nombre: 'Sofá Koke 2 plazas', precio: 375, tipo: 'sofa', foto: 'sofa-koke-2-plazas-0.webp',
    colores: [['Antracita', '#4A4C50'], ['Beige oscuro', '#B9AA9A']],
    tapiz: 'Tejido Cairo, antimanchas y desenfundable.', medidas: null, medir: false },
  { id: 'sofa-cama-izan', nombre: 'Sofá cama Izan', precio: 455, tipo: 'cama', foto: 'sofa-cama-izan-0.webp',
    colores: [['Gris', '#5E6670']],
    tapiz: 'Tapicería gris.',
    medidas: [['Ancho', '167 cm'], ['Fondo', '88 cm'], ['Alto', '93 cm'], ['Asiento', '138 cm de ancho'], ['Cama abierta', '180 cm de largo']],
    medir: true, ancho: 167 },
  { id: 'sofa-cama-beisbol', nombre: 'Sofá cama Beisbol', precio: 215, tipo: 'cama', foto: 'sofa-cama-beisbol-0.webp',
    colores: [['Magnol piedra', '#B79A78'], ['Magnol cemento', '#8C8C8C']],
    tapiz: 'Tejido Magnol, en piedra o cemento.', medidas: null, medir: false },
];

// Geometría de cada modelo en metros. Solo Sevilla e Izan tienen medidas publicadas; el resto son plausibles y no se muestran.
const SPEC = {
  'chaiselongue-sevilla': { W: 2.55, D: 0.805, H: 1.00, seat: 0.46, arm: 0.64, armW: 0.20, nSeat: 2, nBack: 3, ch: { w: 0.82, d: 1.40 }, feet: 'dark', lid: true, puffs: true },
  'chaiselongue-conde': { W: 2.44, D: 0.94, H: 0.98, seat: 0.46, arm: 0.66, armW: 0.22, roll: true, nSeat: 2, nBack: 3, ch: { w: 0.86, d: 1.38 }, feet: 'chrome' },
  'sofa-koke-3-plazas': { W: 2.10, D: 0.92, H: 0.92, seat: 0.46, arm: 0.64, armW: 0.17, nSeat: 2, nBack: 2, feet: 'chrome' },
  'sofa-koke-2-plazas': { W: 1.62, D: 0.92, H: 0.92, seat: 0.46, arm: 0.64, armW: 0.17, nSeat: 2, nBack: 2, feet: 'chrome' },
  'sofa-cama-izan': { W: 1.67, D: 0.88, H: 0.93, seat: 0.44, arm: 0.62, armW: 0.14, nSeat: 2, nBack: 1, feet: 'dark', tuft: [2, 4], bed: 1.80 },
  'sofa-cama-beisbol': { W: 1.90, D: 0.90, H: 0.90, seat: 0.44, arm: 0, armW: 0, nSeat: 3, nBack: 1, legs: true, tuft: [2, 3], bed: 1.85 },
};

const EXTRAS = [
  { id: 'arcon', n: 'Arcón en la chaiselongue', para: ['chaise'] },
  { id: 'relax', n: 'Relax electrónico', para: ['chaise', 'sofa'] },
  { id: 'extraibles', n: 'Asientos extraíbles', para: ['chaise', 'sofa'] },
  { id: 'puff', n: 'Puff en los brazos', para: ['chaise', 'sofa'] },
  { id: 'reclinables', n: 'Respaldos reclinables', para: ['chaise', 'sofa'] },
];
const MEDIDA = ['Altura del respaldo', 'Dureza del asiento y del relleno', 'Rectificaciones sobre el modelo'];

/* ---------- estado ---------- */

const $ = (id) => document.getElementById(id);
const st = { id: MODELOS[0].id, color: 0, lado: 'derecha', extras: new Set(), pared: null, cam: '3d' };
const anim = { lidT: 0, lidTo: 0, bedT: 0, bedTo: 0 };
const modelo = () => MODELOS.find((m) => m.id === st.id);
const tieneArcon = () => st.id === 'chaiselongue-sevilla' || (modelo().tipo === 'chaise' && st.extras.has('arcon'));
const paredValida = () => modelo().medir && st.pared !== null;
const cabe = () => paredValida() && modelo().ancho <= st.pared;
const ladoTxt = () => (st.lado === 'izquierda' ? 'a la izquierda' : 'a la derecha');

/* ---------- three.js ---------- */

let renderer, scene, camera, controls, stage, sofaObj = null, roomG = null, lineaSuelo = null;
let tw = null, last = 0, primera = true;
const geos = [];
const MAT = {};
const TEX = {};
const telasCache = {};
const PLANE = new THREE.PlaneGeometry(1, 1);

const VISTAS = {
  frente: { p: [0.0, 1.05, 4.1], t: [0, 0.45, 0.6] },
  arriba: { p: [0.0, 5.2, 0.75], t: [0, 0, 0.6] },
  '3d': { p: [2.3, 2.1, 3.6], t: [0.15, 0.42, 0.55] },
};

function tejidoCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const im = x.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let i = 0; i < 256; i++) {
    const k = (y * 256 + i) * 4;
    const a = Math.sin(i * Math.PI / 2) * 0.5 + 0.5;
    const b = Math.sin(y * Math.PI / 2) * 0.5 + 0.5;
    const v = 205 + 38 * (0.5 * a + 0.5 * b) + (Math.random() - 0.5) * 16;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function maderaCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  for (let r = 0; r < 8; r++) {
    const k = 0.92 + Math.random() * 0.12;
    x.fillStyle = `rgb(${Math.round(206 * k)},${Math.round(170 * k)},${Math.round(124 * k)})`;
    x.fillRect(0, r * 64, 512, 64);
    x.strokeStyle = 'rgba(90,60,30,0.10)'; x.lineWidth = 1;
    for (let j = 0; j < 6; j++) { const y = r * 64 + Math.random() * 64; x.beginPath(); x.moveTo(0, y); x.lineTo(512, y + (Math.random() - 0.5) * 6); x.stroke(); }
    x.fillStyle = 'rgba(60,40,20,0.35)'; x.fillRect(Math.random() * 480, r * 64, 1.5, 64);
    x.fillRect(Math.random() * 480, r * 64, 1.5, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function crearMateriales() {
  TEX.tela = tejidoCanvas();
  TEX.suelo = maderaCanvas();
  MAT.oscuro = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.55 });
  MAT.cromo = new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 1, roughness: 0.22 });
  MAT.pared = new THREE.MeshStandardMaterial({ color: 0xefebe4, roughness: 1 });
  MAT.pared2 = new THREE.MeshStandardMaterial({ color: 0xe2dcd2, roughness: 1 });
  MAT.suelo = new THREE.MeshStandardMaterial({ map: TEX.suelo, roughness: 0.6 });
  MAT.interior = new THREE.MeshStandardMaterial({ color: 0x1d1d22, roughness: 0.9 });
  MAT.ok = new THREE.MeshBasicMaterial({ color: 0x087f48 });
  MAT.no = new THREE.MeshBasicMaterial({ color: 0xb42318 });
  MAT.neutro = new THREE.MeshBasicMaterial({ color: 0x9a9aaa });
}

function tela(hex, oscurecer) {
  const k = hex + (oscurecer ? '-o' : '');
  if (!telasCache[k]) {
    const col = new THREE.Color(hex);
    if (oscurecer) col.multiplyScalar(0.72);
    telasCache[k] = new THREE.MeshStandardMaterial({ color: col, map: TEX.tela, bumpMap: TEX.tela, bumpScale: 0.6, roughness: 0.95 });
  }
  return telasCache[k];
}

function bx(w, h, d, r, mat, x, y, z) {
  const rr = Math.max(0.004, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002));
  const g = new RoundedBoxGeometry(w, h, d, 3, rr); geos.push(g);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function pata(x, z, h, tipo) {
  if (tipo === 'cromo') {
    const g = new THREE.CylinderGeometry(0.016, 0.012, h, 12); geos.push(g);
    const m = new THREE.Mesh(g, MAT.cromo); m.position.set(x, h / 2, z); m.castShadow = true; return m;
  }
  return bx(0.06, h, 0.06, 0.012, MAT.oscuro, x, h / 2, z);
}

// Construye un sofá en metros, con el respaldo pegado a z=0 y la parte de frente hacia z positivo.
function construirSofa(id, hex, lado, extras) {
  const S = SPEC[id];
  const G = new THREE.Group();
  const F = tela(hex, false);
  const { W, D, H, seat } = S;
  const feetH = S.legs ? 0.16 : (S.feet === 'chrome' ? 0.12 : 0.07);
  const cushT = 0.14, baseTop = seat - cushT, bh = baseTop - feetH, mid = (feetH + baseTop) / 2;
  const ch = S.ch || null;
  const sd = lado === 'izquierda' ? -1 : 1;
  const chW = ch ? ch.w : 0;
  const mainW = W - chW;
  const mainCx = ch ? -sd * chW / 2 : 0;
  const chCx = ch ? sd * (W / 2 - chW / 2) : 0;
  const mainL = mainCx - mainW / 2, mainR = mainCx + mainW / 2;
  const armL = S.arm > 0 && (!ch || sd === 1);
  const armR = S.arm > 0 && (!ch || sd === -1);
  const innerL = mainL + (armL ? S.armW : 0);
  const innerR = mainR - (armR ? S.armW : 0);
  const iW = innerR - innerL;
  const rr = S.roll ? 0.10 : 0.06;
  const lid = !!ch && (S.lid === true || extras.has('arcon'));
  const puffs = S.puffs || extras.has('puff');
  let lidPivot = null, ext = null, shift = 0;

  // base, patas y zócalo
  G.add(bx(mainW, bh, D, 0.05, F, mainCx, mid, D / 2));
  if (ch) G.add(bx(chW, bh, ch.d, 0.05, F, chCx, mid, ch.d / 2));
  const patas = [[mainL + 0.08, 0.08], [mainR - 0.08, 0.08], [mainL + 0.08, D - 0.08], [mainR - 0.08, D - 0.08]];
  if (ch) patas.push([chCx - 0.2, ch.d - 0.08], [chCx + 0.2, ch.d - 0.08]);
  patas.forEach(([x, z]) => G.add(pata(x, z, feetH, S.feet === 'chrome' || S.legs ? 'cromo' : 'oscuro')));

  // asientos (van en un grupo para poder deslizarlos al abrir la cama)
  const seatG = new THREE.Group(); G.add(seatG);
  const cw = iW / S.nSeat;
  for (let i = 0; i < S.nSeat; i++) seatG.add(bx(cw - 0.012, cushT, D - BACK - 0.012, 0.05, F, innerL + (i + 0.5) * cw, seat - cushT / 2, BACK + (D - BACK) / 2));

  // respaldo: bastidor y cojines
  G.add(bx(mainW, H - baseTop, 0.14, 0.05, F, mainCx, (baseTop + H) / 2, 0.07));
  const bw = iW / S.nBack;
  for (let i = 0; i < S.nBack; i++) G.add(bx(bw - 0.012, H - seat - 0.01, BACK, 0.07, F, innerL + (i + 0.5) * bw, (seat + H) / 2, BACK / 2));
  if (S.tuft) {
    const [filas, cols] = S.tuft;
    const bola = new THREE.SphereGeometry(0.011, 8, 6); geos.push(bola);
    const mb = tela(hex, true);
    for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) {
      const b = new THREE.Mesh(bola, mb);
      b.position.set(innerL + (c + 0.5) * (iW / cols), seat + (r + 0.5) * ((H - seat) / filas), BACK);
      G.add(b);
    }
  }

  // brazos
  if (armL) G.add(bx(S.armW, S.arm - feetH, D, rr, F, -W / 2 + S.armW / 2, (feetH + S.arm) / 2, D / 2));
  if (armR) G.add(bx(S.armW, S.arm - feetH, D, rr, F, W / 2 - S.armW / 2, (feetH + S.arm) / 2, D / 2));
  if (ch && S.arm > 0) {
    const topBajo = S.arm - 0.12;
    G.add(bx(0.16, topBajo - feetH, ch.d, rr, F, sd * (W / 2 - 0.08), (feetH + topBajo) / 2, ch.d / 2));
  }

  // chaiselongue: asiento o tapa del arcón
  if (ch) {
    if (lid) {
      const plano = new THREE.Mesh(PLANE, MAT.interior);
      plano.geometry = PLANE; plano.rotation.x = -Math.PI / 2;
      plano.scale.set(chW - 0.1, ch.d - 0.1, 1);
      plano.position.set(chCx, baseTop + 0.002, ch.d / 2);
      G.add(plano);
      lidPivot = new THREE.Group();
      lidPivot.position.set(chCx, baseTop, 0);
      lidPivot.add(bx(chW - 0.02, cushT, ch.d - 0.02, 0.06, F, 0, cushT / 2, (ch.d - 0.02) / 2 + 0.01));
      G.add(lidPivot);
    } else {
      G.add(bx(chW - 0.02, cushT, ch.d - 0.02, 0.06, F, chCx, seat - cushT / 2, ch.d / 2));
    }
  }

  // puffs
  if (puffs) {
    const pw = 0.42, ph = 0.34, pt = 0.14;
    const sitios = [];
    if (ch) { const J = sd === 1 ? mainR : mainL; sitios.push(J - sd * 0.25, J - sd * 0.65); }
    else { sitios.push(innerL + 0.25, innerR - 0.25); }
    sitios.forEach((x) => G.add(bx(pw, ph, pt, 0.06, F, x, seat + ph / 2, BACK + pt / 2 + 0.005)));
  }

  // cama: un tablero sale por delante y los asientos se deslizan sobre él
  if (S.bed) {
    shift = S.bed - D - 0.02;
    const largo = S.bed - D + 0.02;
    const g = new RoundedBoxGeometry(iW, cushT, largo, 2, 0.03); geos.push(g);
    g.translate(0, 0, largo / 2);
    ext = new THREE.Mesh(g, F);
    ext.position.set((innerL + innerR) / 2, seat - cushT / 2, D - 0.02);
    ext.castShadow = true; ext.receiveShadow = true;
    G.add(ext);
  }
  return { G, lidPivot, seatG, ext, shift };
}

function quitarSofa() {
  if (!sofaObj) return;
  scene.remove(sofaObj.G);
  geos.splice(0).forEach((g) => g.dispose());
  sofaObj = null;
}

function montarSofa() {
  if (!scene) return;
  quitarSofa();
  const m = modelo();
  const hex = m.colores[st.color][1];
  sofaObj = construirSofa(st.id, hex, st.lado, st.extras);
  scene.add(sofaObj.G);
}

// Habitación: suelo, dos paredes y una línea en el suelo que marca si cabe (verde) o no (rojo).
function montarHabitacion() {
  if (!scene) return;
  const L = paredValida() ? st.pared / 100 : L_DEF;
  if (roomG) { scene.remove(roomG); roomG.traverse((o) => o.geometry && o.geometry !== PLANE && o.geometry.dispose()); }
  roomG = new THREE.Group();
  TEX.suelo.repeat.set(L / 1.4, ROOM_D / 1.4);

  const suelo = new THREE.Mesh(PLANE, MAT.suelo);
  suelo.rotation.x = -Math.PI / 2; suelo.scale.set(L, ROOM_D, 1);
  suelo.position.set(0, 0, ROOM_D / 2); suelo.receiveShadow = true;
  const fondo = new THREE.Mesh(PLANE, MAT.pared);
  fondo.scale.set(L, WALL_H, 1); fondo.position.set(0, WALL_H / 2, 0); fondo.receiveShadow = true;
  const lateral = new THREE.Mesh(PLANE, MAT.pared2);
  lateral.rotation.y = Math.PI / 2; lateral.scale.set(ROOM_D, WALL_H, 1);
  lateral.position.set(-L / 2, WALL_H / 2, ROOM_D / 2); lateral.receiveShadow = true;
  lineaSuelo = new THREE.Mesh(new THREE.BoxGeometry(L, 0.012, 0.03), MAT.neutro);
  lineaSuelo.position.set(0, 0.006, 0.015);
  if (paredValida()) lineaSuelo.material = cabe() ? MAT.ok : MAT.no;
  roomG.add(suelo, fondo, lateral, lineaSuelo);
  scene.add(roomG);
}

function distanciaVista() {
  return Math.min(2.4, Math.max(1, 1.5 / camera.aspect));
}

function irVista(nombre, animar) {
  const v = VISTAS[nombre];
  const k = distanciaVista();
  const t = new THREE.Vector3(...v.t);
  const p = t.clone().add(new THREE.Vector3(...v.p).sub(t).multiplyScalar(k));
  if (!animar) { camera.position.copy(p); controls.target.copy(t); controls.update(); return; }
  tw = { from: camera.position.clone(), fromT: controls.target.clone(), to: p, toT: t, el: 0 };
}

function easeIO(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

function iniciarGL() {
  const canvas = $('c3Canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!gl) throw new Error('sin WebGL');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#E9E8EE');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cfc4, 0.9));
  const luz = new THREE.DirectionalLight(0xffffff, 1.7);
  luz.position.set(2.2, 3.8, 3.0);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  const s = luz.shadow.camera;
  s.left = -3; s.right = 3; s.top = 3; s.bottom = -3; s.near = 0.5; s.far = 14;
  luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.02; luz.shadow.radius = 4;
  scene.add(luz);

  camera = new THREE.PerspectiveCamera(38, 1, 0.05, 50);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 1.4; controls.maxDistance = 9;
  controls.minPolarAngle = 0.06; controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.addEventListener('start', () => { tw = null; });

  crearMateriales();
  montarHabitacion();
  montarSofa();
  irVista('3d', false);

  stage = $('c3Stage');
  const ajustar = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(ajustar).observe(stage);
  ajustar();
  requestAnimationFrame(loop);
}

function loop(t) {
  const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
  if (tw) {
    tw.el += dt;
    const e = easeIO(Math.min(1, tw.el / 0.8));
    camera.position.lerpVectors(tw.from, tw.to, e);
    controls.target.lerpVectors(tw.fromT, tw.toT, e);
    if (tw.el >= 0.8) tw = null;
  }
  anim.lidT += (anim.lidTo - anim.lidT) * Math.min(1, dt * 5);
  anim.bedT += (anim.bedTo - anim.bedT) * Math.min(1, dt * 4);
  if (sofaObj) {
    if (sofaObj.lidPivot) sofaObj.lidPivot.rotation.x = -1.22 * anim.lidT;
    if (sofaObj.ext) {
      sofaObj.ext.visible = anim.bedT > 0.01;
      sofaObj.ext.scale.z = Math.max(0.001, anim.bedT);
      sofaObj.seatG.position.z = anim.bedT * sofaObj.shift;
    }
  }
  controls.update();
  renderer.render(scene, camera);
  if (primera) { primera = false; $('c3Cargando').hidden = true; }
  requestAnimationFrame(loop);
}

/* ---------- interfaz ---------- */

function veredicto() {
  const m = modelo();
  if (!m.medir) return { tipo: 'na' };
  if (st.pared === null) return { tipo: 'vacio' };
  if (cabe()) return { tipo: 'ok', txt: `Cabe: le sobran ${st.pared - m.ancho} cm de pared.` };
  return { tipo: 'no', txt: `No cabe: le faltan ${m.ancho - st.pared} cm de pared.` };
}

function extrasElegidos() {
  const m = modelo();
  const out = [];
  EXTRAS.forEach((e) => { if (e.para.includes(m.tipo) && st.extras.has(e.id)) out.push(e.n); });
  MEDIDA.forEach((x) => { if (st.extras.has('m:' + x)) out.push(x); });
  return out;
}

function mensajeWA() {
  const m = modelo();
  const partes = [`Hola, he montado en 3D ${m.tipo === 'chaise' ? 'la' : 'el'} ${m.nombre}, en color ${m.colores[st.color][0].toLowerCase()}`];
  if (m.tipo === 'chaise') partes[0] += `, con la chaiselongue ${ladoTxt()} (mirando el sofá de frente)`;
  partes[0] += '.';
  if (m.incluye) partes.push(m.incluye + '.');
  const ex = extrasElegidos();
  if (ex.length) partes.push('Extras que me interesan: ' + ex.join(', ') + '. Sin precio aún, me lo confirmáis.');
  if (st.pared !== null) partes.push(`Mi pared mide ${st.pared} cm` + (m.medir ? (cabe() ? ' y el sofá cabe.' : ' y el sofá no cabe.') : '.'));
  partes.push(`Precio del modelo: ${m.precio} €, IVA incluido.`);
  return partes.join(' ');
}

function pintarModelos() {
  $('c3Mods').innerHTML = MODELOS.map((m) =>
    `<button type="button" class="c3-mod" data-id="${m.id}" aria-pressed="${m.id === st.id}">` +
    `<img src="${FOTO + m.foto}" alt="" loading="lazy"><b>${m.nombre}</b><span>${m.precio} € <small>IVA incluido</small></span></button>`).join('');
}

function pintarColores() {
  const m = modelo();
  $('c3Colores').innerHTML = m.colores.map(([n, hex], i) =>
    `<button type="button" class="c3-sw" data-c="${i}" aria-pressed="${i === st.color}" aria-label="${n}">` +
    `<span class="c3-sw-bola" style="background:${hex}"></span><span>${n}</span></button>`).join('');
  $('c3Tapiz').textContent = m.tapiz;
}

function pintarLado() {
  const m = modelo();
  $('c3PasoLado').hidden = m.tipo !== 'chaise';
  $('c3Lado').innerHTML = ['izquierda', 'derecha'].map((v) =>
    `<button type="button" class="fu-op" data-lado="${v}" aria-pressed="${st.lado === v}">A la ${v}<small>mirando el sofá de frente</small></button>`).join('');
}

function pintarExtras() {
  const m = modelo();
  const lista = EXTRAS.filter((e) => e.para.includes(m.tipo)).map((e) => {
    const incl = (m.incluido || []).includes(e.id);
    const on = incl || st.extras.has(e.id);
    return `<button type="button" class="fu-op" data-extra="${e.id}" aria-pressed="${on}"${incl ? ' disabled' : ''}>${e.n}` +
      (incl ? '<small>ya incluido en este modelo</small>' : '') + '</button>';
  });
  MEDIDA.forEach((x) => {
    lista.push(`<button type="button" class="fu-op" data-extra="m:${x}" aria-pressed="${st.extras.has('m:' + x)}">${x}</button>`);
  });
  $('c3Extras').innerHTML = lista.join('');
}

function pintarPared() {
  const m = modelo();
  const inp = $('c3Pared');
  inp.disabled = !m.medir;
  if (!m.medir) {
    $('c3ParedTxt').textContent = 'Las medidas de este modelo te las confirmamos. Mándanos tu pared y lo vemos.';
    $('c3Veredicto').hidden = true;
    return;
  }
  const v = veredicto();
  const fuera = inp.value !== '' && st.pared === null;
  $('c3ParedTxt').textContent = fuera
    ? 'Pon una medida entre 80 y 600 cm.'
    : (v.tipo === 'vacio' ? 'Mídela de pared a pared, o hasta la puerta o el mueble que tenga al lado.'
      : 'La línea del suelo se pone verde si cabe y roja si no.');
  const caja = $('c3Veredicto');
  if (v.tipo === 'ok' || v.tipo === 'no') {
    caja.hidden = false; caja.textContent = v.txt; caja.className = 'c3-veredicto ' + v.tipo;
  } else {
    caja.hidden = true;
  }
}

function pintarResumen() {
  const m = modelo();
  const med = m.medidas
    ? `<li><b>Medidas:</b> ${m.medidas.map(([a, b]) => `${a.toLowerCase()} ${b}`).join(' · ')}</li>`
    : '<li><b>Medidas:</b> las confirmamos</li>';
  const ex = extrasElegidos();
  const pared = st.pared !== null ? `${st.pared} cm` + (m.medir ? (cabe() ? ', cabe' : ', no cabe') : '') : 'sin medir';
  $('c3Resumen').innerHTML =
    `<p class="c3-res-tit"><b>${m.nombre}</b> · ${m.precio} € <small>IVA incluido</small></p>` +
    '<ul class="c3-res-l">' +
    `<li><b>Color:</b> ${m.colores[st.color][0]}</li>` +
    (m.tipo === 'chaise' ? `<li><b>Chaiselongue:</b> ${ladoTxt()}</li>` : '') +
    (m.incluye ? `<li><b>Incluye:</b> ${m.incluye.replace(/^Con /, '').toLowerCase()}</li>` : '') +
    (ex.length ? `<li><b>Extras:</b> ${ex.join(', ')}</li>` : '') +
    med +
    `<li><b>Pared:</b> ${pared}</li>` +
    '</ul>' +
    '<p class="c3-ayuda">Los extras y los cambios a medida no llevan precio aquí: te lo confirmamos sin compromiso.</p>';
}

function pintarAnim() {
  const m = modelo();
  const btn = $('c3Anim');
  const cama = m.tipo === 'cama';
  const arcon = tieneArcon();
  const mostrar = cama || arcon;
  btn.hidden = !mostrar || !scene;
  if (cama) { btn.textContent = anim.bedTo ? 'Cerrar cama' : 'Abrir cama'; btn.setAttribute('aria-pressed', String(!!anim.bedTo)); }
  else if (arcon) { btn.textContent = anim.lidTo ? 'Cerrar arcón' : 'Abrir arcón'; btn.setAttribute('aria-pressed', String(!!anim.lidTo)); }
}

function pintarFotoSinWebGL() {
  const m = modelo();
  $('c3Fotos').innerHTML = `<figure><img src="${FOTO + m.foto}" alt="${m.nombre}"><figcaption>${m.nombre}. Foto real del modelo.</figcaption></figure>`;
}

function refrescarTodo(rehacerSofa) {
  pintarModelos(); pintarColores(); pintarLado(); pintarExtras(); pintarPared();
  pintarResumen(); pintarAnim();
  $('c3Ficha').href = '../producto/' + st.id + '.html';
  $('c3Wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(mensajeWA());
  if (!scene) { pintarFotoSinWebGL(); return; }
  if (rehacerSofa) montarSofa();
  montarHabitacion();
}

function conectarEventos() {
  $('c3Mods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    st.id = b.dataset.id; st.color = 0; st.lado = 'derecha'; st.extras.clear();
    anim.lidT = anim.lidTo = anim.bedT = anim.bedTo = 0;
    refrescarTodo(true);
  });
  $('c3Colores').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    st.color = Number(b.dataset.c); refrescarTodo(true);
  });
  $('c3Lado').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lado]'); if (!b) return;
    st.lado = b.dataset.lado; refrescarTodo(true);
  });
  $('c3Extras').addEventListener('click', (e) => {
    const b = e.target.closest('[data-extra]'); if (!b || b.disabled) return;
    const k = b.dataset.extra;
    if (st.extras.has(k)) st.extras.delete(k); else st.extras.add(k);
    if (k === 'arcon' && !st.extras.has('arcon')) anim.lidTo = 0;
    refrescarTodo(true);
  });
  $('c3Pared').addEventListener('input', (e) => {
    const v = e.target.value === '' ? NaN : Number(e.target.value);
    st.pared = Number.isFinite(v) && v >= 80 && v <= 600 ? v : null;
    refrescarTodo(false);
  });
  $('c3Anim').addEventListener('click', () => {
    if (modelo().tipo === 'cama') anim.bedTo = anim.bedTo ? 0 : 1;
    else anim.lidTo = anim.lidTo ? 0 : 1;
    pintarAnim();
  });
  document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => {
    st.cam = b.dataset.cam;
    document.querySelectorAll('[data-cam]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (scene) irVista(st.cam, true);
  }));
}

function menu() {
  const h = $('hamburger'), m = $('mobileMenu'), c = $('mmClose');
  if (!h || !m || !c) return;
  const poner = (a) => {
    h.classList.toggle('active', a); m.classList.toggle('open', a);
    document.body.classList.toggle('gg-menu-abierto', a); h.setAttribute('aria-expanded', a ? 'true' : 'false');
  };
  h.addEventListener('click', () => poner(!m.classList.contains('open')));
  c.addEventListener('click', () => poner(false));
}

function arrancar() {
  menu();
  $('year').textContent = new Date().getFullYear();
  conectarEventos();
  try {
    iniciarGL();
  } catch (err) {
    // sin WebGL: se ven las fotos reales y el resto del configurador sigue funcionando
    $('c3Stage').classList.add('c3-sinwebgl');
    $('c3Canvas').hidden = true;
    $('c3Cargando').hidden = true;
    $('c3Fotos').hidden = false;
    document.querySelectorAll('.c3-vistas, #c3Anim').forEach((el) => { el.hidden = true; });
  }
  refrescarTodo(false);
}

arrancar();
