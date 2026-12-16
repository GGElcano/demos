import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FRENTES = { blanco: ['#f2f0eb', .32], antracita: ['#3a3d41', .5], verde: ['#6f7d6c', .55], rosa: ['#c99f92', .55], morado: ['#4b2560', .18], roble: ['#ffffff', .6] };
const ENCIMERAS = { blanca: ['#f4f2ee', .22], negra: ['#191919', .28], madera: ['#ffffff', .5] };

export function montar(caja, estado, alFallar) {
  const quieto = document.documentElement.classList.contains('quieto');
  const movil = matchMedia('(max-width:900px)').matches;
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { alFallar(); return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.6 : 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  caja.appendChild(r.domElement);
  const esc = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 60);

  // ── texturas de madera dibujadas ──
  function madera(base, veta, tablas, w = 1024, h = 1024) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const an = w / tablas;
    for (let t = 0; t < tablas; t++) {
      x.save(); x.beginPath(); x.rect(t * an, 0, an, h); x.clip();
      x.fillStyle = base[Math.floor(az() * base.length)]; x.fillRect(t * an, 0, an, h);
      for (let i = 0; i < 70; i++) {
        x.strokeStyle = veta; x.globalAlpha = .05 + az() * .13; x.lineWidth = .6 + az() * 2.2; x.beginPath();
        const x0 = t * an + az() * an, f = az() * 6, am = 3 + az() * 12; x.moveTo(x0, 0);
        for (let y = 0; y <= h; y += 24) x.lineTo(x0 + Math.sin(y / 170 + f) * am, y); x.stroke();
      }
      x.globalAlpha = .28; x.strokeStyle = veta; x.lineWidth = 1.5; if (tablas > 1) { x.strokeRect(t * an, -2, an, h + 4); const j = az() * h; x.beginPath(); x.moveTo(t * an, j); x.lineTo((t + 1) * an, j); x.stroke(); }
      x.restore();
    }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; return tx;
  }
  const txRoble = madera(['#b98d5e', '#b48758', '#c09567'], '#6b4424', 1);
  const txEnc = madera(['#a9784a', '#b58454', '#9f6f42'], '#5d3819', 5); txEnc.rotation = Math.PI / 2;
  const txSuelo = madera(['#c4ab8c', '#bda383', '#cbb395', '#b89d7c'], '#7c6246', 6); txSuelo.repeat.set(2.2, 2.2);

  const M = (c, ro, me = 0, ex = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: ro, metalness: me, envMapIntensity: .7, ...ex });
  const mFr = M('#f2f0eb', .32), mEn = M('#f4f2ee', .22), mCu = M('#e9e6e0', .7), mNe = M('#141414', .35), mAc = M('#c9ccce', .28, .9), mVi = M('#0b0c0e', .08, .2), mPa = M('#e6e1d8', .95), mPa2 = M('#ddd7cc', .95), mSu = new THREE.MeshStandardMaterial({ map: txSuelo, roughness: .62, envMapIntensity: .5 }), mLed = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd9a0', emissiveIntensity: 1.6 }), mAz = M('#f0ede6', .25), mPl = M('#4e6b45', .8), mTi = M('#b8674a', .8);

  const sala = new THREE.Group(); esc.add(sala);
  const caj = (w, h, d, m, x, y, z, p, rad = .006) => { const g = new THREE.Mesh(rad ? new RoundedBoxGeometry(w, h, d, 2, rad) : new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; (p || sala).add(g); return g; };
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mSu); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; esc.add(suelo); txSuelo.repeat.set(9, 9);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), mPa); pared.position.set(0, 3, 0); pared.receiveShadow = true; esc.add(pared);
  const paredI = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), mPa2); paredI.rotation.y = Math.PI / 2; paredI.position.set(-2.45, 3, 7); paredI.receiveShadow = true; esc.add(paredI);

  // ── módulos ──
  let moviles = [], entran = [];
  const A = .6, HB = .74, ZO = .1, FB = .58;
  function puerta(g, w, h, x, y, z, izq, ab = 1.75) {   // hoja con bisagra
    const b = new THREE.Group(); b.position.set(x + (izq ? -w / 2 : w / 2), y, z); g.add(b);
    const m = caj(w - .006, h - .006, .02, mFr, izq ? w / 2 : -w / 2, 0, 0, b, .003); m.userData.mov = b;
    const t = caj(w * .5, .012, .022, mNe, izq ? w / 2 : -w / 2, h / 2 - .012, .008, b, 0); t.userData.mov = b;
    const o = { b, tipo: 'giro', max: izq ? -ab : ab, v: 0, meta: 0 }; b.userData.o = o; moviles.push(o); return o;
  }
  function cajon(g, w, h, x, y, z, fondo = .5) {
    const b = new THREE.Group(); b.position.set(x, y, z); g.add(b);
    caj(w - .006, h - .006, .02, mFr, 0, 0, 0, b, .003).userData.mov = b; caj(w * .5, .012, .022, mNe, 0, h / 2 - .012, .008, b, 0).userData.mov = b;
    caj(w - .06, .012, fondo, mCu, 0, -h / 2 + .03, -fondo / 2, b, 0); for (const s of [-1, 1]) caj(.012, h * .55, fondo, mCu, s * (w / 2 - .035), -h * .15, -fondo / 2, b, 0); caj(w - .06, h * .55, .012, mCu, 0, -h * .15, -fondo, b, 0);
    const o = { b, tipo: 'tira', max: .34, z0: z, v: 0, meta: 0 }; b.userData.o = o; moviles.push(o);
  }
  function hueco(g, w, h, d, y, balda) { const e = .018; caj(w, e, d, mCu, 0, y + e / 2, d / 2, g, 0); caj(w, e, d, mCu, 0, y + h - e / 2, d / 2, g, 0); caj(e, h, d, mCu, -w / 2 + e / 2, y + h / 2, d / 2, g, 0); caj(e, h, d, mCu, w / 2 - e / 2, y + h / 2, d / 2, g, 0); caj(w, h, .01, mCu, 0, y + h / 2, .005, g, 0); if (balda) caj(w - .04, .014, d - .04, mCu, 0, y + h / 2, d / 2, g, 0); }
  function platos(g, y, z) { for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.1, .07, .012, 24), mAz); p.position.set(-.08, y + i * .014, z); p.castShadow = true; g.add(p); } const v = new THREE.Mesh(new THREE.CylinderGeometry(.035, .028, .1, 18), mTi); v.position.set(.12, y + .05, z); g.add(v); }
  function bajo(p, x, tipo, w = A) {
    const g = new THREE.Group(); g.position.set(x, 0, 0); p.add(g); entran.push(g);
    caj(w, ZO, FB - .06, mNe, 0, ZO / 2, (FB - .06) / 2, g, 0); hueco(g, w, HB, FB, ZO, tipo === 'puerta');
    if (tipo === 'cajones') { const hs = [.16, .27, .31]; let y = ZO + HB; hs.forEach((h) => { y -= h; cajon(g, w, h, 0, y + h / 2, FB + .011); }); }
    else if (tipo === 'doble') { puerta(g, w / 2, HB, -w / 4, ZO + HB / 2, FB + .011, true); puerta(g, w / 2, HB, w / 4, ZO + HB / 2, FB + .011, false); }
    else if (tipo === 'horno') { caj(w - .01, HB - .14, .03, mVi, 0, ZO + (HB - .14) / 2 + .13, FB + .012, g); caj(w * .8, .016, .03, mAc, 0, ZO + HB - .12, FB + .045, g); cajon(g, w, .13, 0, ZO + .065, FB + .011, .4); }
    else { puerta(g, w, HB, 0, ZO + HB / 2, FB + .011, true); platos(g, ZO + .02, .3); platos(g, ZO + HB / 2 + .01, .3); }
    return g;
  }
  function alto(p, x, w = A, doble) {
    const g = new THREE.Group(); g.position.set(x, 1.42, 0); p.add(g); entran.push(g); const h = .78, d = .34; hueco(g, w, h, d, 0, true);
    if (doble) { puerta(g, w / 2, h, -w / 4, h / 2, d + .011, true); puerta(g, w / 2, h, w / 4, h / 2, d + .011, false); } else puerta(g, w, h, 0, h / 2, d + .011, x < 0);
    platos(g, .02, .17); platos(g, h / 2 + .01, .17); caj(w - .04, .008, .02, mLed, 0, -.006, .26, g, 0).castShadow = false; return g;
  }
  function columna(p, x, tipo, w = A) {
    const g = new THREE.Group(); g.position.set(x, 0, 0); p.add(g); entran.push(g); const H = 2.2; caj(w, ZO, FB - .06, mNe, 0, ZO / 2, (FB - .06) / 2, g, 0);
    if (tipo === 'nevera') { caj(w - .004, H - ZO, FB, mAc, 0, ZO + (H - ZO) / 2, FB / 2, g, .012); caj(w - .02, .008, .01, mNe, 0, .85, FB, g, 0); for (const [y, h] of [[1.25, .5], [.6, .34]]) caj(.018, h, .03, mNe, -w / 2 + .07, y, FB + .03, g); }
    else { hueco(g, w, .62, FB, ZO, true); puerta(g, w, .62, 0, ZO + .31, FB + .011, false); caj(w, 1.0, FB, mCu, 0, 1.22, FB / 2, g, 0); caj(w - .01, .58, .03, mVi, 0, 1.02, FB + .012, g); caj(w * .8, .016, .03, mAc, 0, 1.27, FB + .045, g); caj(w - .01, .38, .03, mVi, 0, 1.52, FB + .012, g); caj(.016, .26, .03, mAc, w / 2 - .06, 1.52, FB + .04, g); hueco(g, w, .48, FB, 1.72, false); puerta(g, w, .48, 0, 1.96, FB + .011, false); }
    return g;
  }
  function encimera(p, w, d, x, z) { const g = new THREE.Group(); p.add(g); entran.push(g); caj(w, .04, d, mEn, x, ZO + HB + .02, z, g, .008); return g; }
  const YE = ZO + HB + .04;
  function placa(p, x, z) { const g = new THREE.Group(); g.position.set(x, YE, z); p.add(g); entran.push(g); caj(.58, .008, .5, mVi, 0, .004, 0, g, .003); for (const [a, b, ra] of [[-.14, -.11, .085], [.14, -.11, .065], [-.14, .12, .065], [.14, .12, .085]]) { const t = new THREE.Mesh(new THREE.RingGeometry(ra - .003, ra, 40), M('#777', .5)); t.rotation.x = -Math.PI / 2; t.position.set(a, .0095, b); g.add(t); } return g; }
  function fregadero(p, x, z) { const g = new THREE.Group(); g.position.set(x, YE, z); p.add(g); entran.push(g); caj(.5, .006, .38, mAc, 0, .003, .02, g, .003); caj(.44, .008, .32, M('#54585a', .4, .7), 0, .004, .02, g, .003);
    const c = new THREE.CatmullRomCurve3([[0, 0, -.2], [0, .26, -.2], [0, .36, -.15], [0, .35, -.04], [0, .27, -.01]].map((v) => new THREE.Vector3(...v))); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 30, .012, 12), mNe); t.castShadow = true; g.add(t); return g; }
  function campana(p, x) { const g = new THREE.Group(); g.position.set(x, 0, 0); p.add(g); entran.push(g); caj(.6, .07, .45, mAc, 0, 1.55, .23, g); caj(.26, 4, .24, mAc, 0, 3.58, .13, g); }
  function planta(p, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g); entran.push(g); const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .05, .12, 24), mTi); m.position.y = .06; m.castShadow = true; g.add(m); for (let i = 0; i < 16; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), mPl); const a = i * 2.4, ra = .02 + (i % 5) * .018; h.scale.set(.45, 1.5, .18); h.position.set(Math.cos(a) * ra, .19 + (i % 4) * .035, Math.sin(a) * ra); h.rotation.set(Math.sin(a) * .7, -a, Math.cos(a) * .7); h.castShadow = true; g.add(h); } }
  function taburete(p, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); entran.push(g); const a = new THREE.Mesh(new THREE.CylinderGeometry(.17, .16, .05, 32), M('#2a2725', .7)); a.position.y = .66; a.castShadow = true; g.add(a); for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .66, 8), mNe); t.position.set(i * .12, .33, k * .12); t.rotation.set(k * -.07, 0, i * .07); t.castShadow = true; g.add(t); } }
  const bombillas = [];
  function lampara(p, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); entran.push(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 4, 6), mNe); c.position.y = 3.9; g.add(c); const pa = new THREE.Mesh(new THREE.ConeGeometry(.15, .17, 36, 1, true), M('#161616', .45, .2, { side: THREE.DoubleSide })); pa.position.y = 1.87; pa.castShadow = true; g.add(pa); const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), mLed); b.position.y = 1.82; g.add(b); const l = new THREE.PointLight('#ffcf94', 0, 4, 1.8); l.position.y = 1.74; g.add(l); bombillas.push(l); }

  // ── luces ──
  const sol = new THREE.DirectionalLight('#fff4e2', 2.6); sol.position.set(3.4, 4.6, 4.6); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -3, near: .5, far: 14 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 5; esc.add(sol);
  const leds = [-1.2, 0, 1.2].map((x) => { const l = new THREE.PointLight('#ffcf94', .4, 2.4, 1.9); l.position.set(x, 1.36, .3); esc.add(l); return l; });

  let azulejo, objetivo = new THREE.Vector3(0, 1.02, .5), dist = 6.4;
  function construir(anima) {
    sala.clear(); moviles = []; entran = []; bombillas.length = 0;
    const d = estado.distribucion;
    // pared del fondo: 5 módulos + columnas
    columna(sala, -2.1, 'nevera'); columna(sala, -1.5, 'horno');
    bajo(sala, -.9, 'cajones'); bajo(sala, -.3, d === 'isla' ? 'doble' : 'cajones'); bajo(sala, .3, 'doble'); bajo(sala, .9, 'puerta'); bajo(sala, 1.5, 'cajones');
    encimera(sala, 3.02, .63, .3, .315); alto(sala, -.9); alto(sala, .3 + .3, A, false); alto(sala, 1.2, A, false);
    if (d !== 'isla') { placa(sala, -.15, .31); campana(sala, -.15); } else alto(sala, -.15, .9, true);
    fregadero(sala, d === 'isla' ? .3 : .9, .32); planta(sala, 1.5, YE, .25, 1.1);
    azulejo = caj(3.02, .54, .012, mAz, .3, 1.15, .006, sala, 0); azulejo.castShadow = false;
    if (d === 'ele') { const g = new THREE.Group(); g.position.set(2.4, 0, 0); g.rotation.y = -Math.PI / 2; sala.add(g);
      bajo(g, .9, 'puerta'); bajo(g, 1.5, 'cajones'); bajo(g, 2.1, 'doble'); encimera(g, 2.4, .63, 1.2, .315); caj(.62, HB + ZO, .6, mCu, .3, (HB + ZO) / 2, .3, g, 0); caj(2.4, 2.35, .05, mPa2, 1.2, 1.175, -.03, g, 0); planta(g, 2.1, YE, .3, 1.3); }
    if (d === 'isla') { const g = new THREE.Group(); g.position.set(.25, 0, 2.35); g.rotation.y = Math.PI; sala.add(g); const f = new THREE.Group(); f.position.z = .02; g.add(f);
      for (const [x, t] of [[.9, 'cajones'], [.3, 'doble'], [-.3, 'cajones'], [-.9, 'puerta']]) bajo(f, x, t); encimera(g, 2.5, .98, 0, .18); caj(2.4, HB + ZO - .02, .02, mFr, 0, (HB + ZO) / 2, -.0, g, .003); placa(g, 0, .34);
      for (const x of [-.75, 0, .75]) { taburete(sala, .25 + x, 2.95); } for (const x of [-.6, .6]) lampara(sala, .25 + x, 2.25); planta(sala, 1.15, YE, 2.25, 1); }
    entran.forEach((g, i) => { g.userData.y = g.position.y; g.userData.t = anima && !quieto ? i * 34 : -9999; if (anima && !quieto) { g.position.y += 1.6; g.visible = false; } });
    inicio = performance.now(); luz(true); encuadrar(); despierta();
  }
  // ── acabados ──
  const cols = { f: new THREE.Color(), e: new THREE.Color(), rf: .3, re: .2 };
  function acabados(ya) {
    const [c, ro] = FRENTES[estado.frentes], [e, re] = ENCIMERAS[estado.encimera];
    cols.f.set(c); cols.e.set(e); cols.rf = ro; cols.re = re;
    const a = estado.frentes === 'roble' ? txRoble : null, b = estado.encimera === 'madera' ? txEnc : null;
    if (mFr.map !== a) { mFr.map = a; mFr.needsUpdate = true; } if (mEn.map !== b) { mEn.map = b; mEn.needsUpdate = true; }
    if (ya) { mFr.color.copy(cols.f); mEn.color.copy(cols.e); } despierta();
  }
  const L = { sol: 2.6, exp: 1, env: .75, led: .4, bom: 0 }; let Lm = { ...L };
  function luz(ya) { Lm = estado.noche ? { sol: .12, exp: 1.06, env: .16, led: 2.4, bom: 5 } : { sol: 2.6, exp: .98, env: .72, led: .3, bom: .5 }; if (ya) Object.assign(L, Lm); despierta(); }
  function abrir(si) { moviles.forEach((o, i) => { o.meta = si ? 1 : 0; }); estado.abierta = si; despierta(); }

  // ── cámara con el dedo ──
  let gx = quieto ? .12 : -.5, gm = .14, gy = .2, gym = .2, inicio = 0, ult = 0, vivo = false, hasta = 0, visible = true, ap = null, movido = 0;
  function encuadrar() { const w = caja.clientWidth, h = caja.clientHeight; r.setSize(w, h); cam.aspect = w / h; const isla = estado.distribucion === 'isla'; const ele = estado.distribucion === 'ele'; objetivo.set(isla ? .1 : ele ? .25 : 0, movil ? (isla ? 1.0 : 1.12) : (isla ? .92 : 1.08), isla ? 1.1 : ele ? .9 : .5);
    dist = Math.max(isla ? 7 : ele ? 6.9 : 6.1, (isla ? 3.7 : ele ? 4.5 : 4.2) / (2 * Math.tan(17 * Math.PI / 180) * cam.aspect) + (isla ? .9 : ele ? 1 : .3)); if (!movil) cam.setViewOffset(w, h, -w * .0, h * .0, w, h); cam.updateProjectionMatrix(); despierta(); }
  const el = r.domElement; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', (e) => { ap = { x: e.clientX, y: e.clientY, g: gm, h: gym }; movido = 0; });
  addEventListener('pointermove', (e) => { if (!ap) return; const dx = e.clientX - ap.x; movido = Math.max(movido, Math.abs(dx), Math.abs(e.clientY - ap.y)); gm = Math.max(-.72, Math.min(.72, ap.g - dx * .004)); if (e.pointerType === 'mouse') gym = Math.max(.06, Math.min(.5, ap.h + (e.clientY - ap.y) * .002)); despierta(); });
  addEventListener('pointercancel', () => { ap = null; });
  const ray = new THREE.Raycaster();
  addEventListener('pointerup', (e) => { if (!ap) return; ap = null; if (movido > 7 || e.target !== el) return; const b = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam); const t = ray.intersectObjects(sala.children, true)[0]; const m = t && t.object.userData.mov; if (m) { const o = m.userData.o; o.meta = o.meta ? 0 : 1; despierta(); } });
  function despierta() { hasta = performance.now() + 2600; if (!vivo && visible) { vivo = true; ult = performance.now(); requestAnimationFrame(paso); } }
  const sal = (t) => 1 - Math.pow(1 - t, 4);
  function paso(t) {
    const dt = Math.min(.05, (t - ult) / 1000); ult = t; const k = quieto ? 1 : 1 - Math.exp(-dt * 6), k2 = quieto ? 1 : 1 - Math.exp(-dt * 3.2);
    gx += (gm - gx) * k2; gy += (gym - gy) * k;
    const vaiven = quieto || ap ? 0 : Math.sin(t / 4200) * .035;
    cam.position.set(objetivo.x + Math.sin(gx + vaiven) * dist * Math.cos(gy), objetivo.y + Math.sin(gy) * dist, objetivo.z + Math.cos(gx + vaiven) * dist * Math.cos(gy)); cam.lookAt(objetivo);
    for (const g of entran) { if (g.userData.hecho) continue; const p = (t - inicio - g.userData.t) / 700; if (p >= 0) { g.visible = true; g.position.y = g.userData.y + 1.6 * (1 - sal(Math.min(1, p))) * (g.userData.t < 0 ? 0 : 1); if (p >= 1) { g.position.y = g.userData.y; g.userData.hecho = true; } } }
    for (const o of moviles) { o.v += (o.meta - o.v) * k2 * 1.2; if (o.tipo === 'giro') o.b.rotation.y = o.v * o.max; else o.b.position.z = o.z0 + o.v * o.max; }
    mFr.color.lerp(cols.f, k); mEn.color.lerp(cols.e, k); mFr.roughness += (cols.rf - mFr.roughness) * k; mEn.roughness += (cols.re - mEn.roughness) * k;
    for (const q in L) L[q] += (Lm[q] - L[q]) * k2; sol.intensity = L.sol; r.toneMappingExposure = L.exp; esc.environmentIntensity = L.env; leds.forEach((l) => l.intensity = L.led); bombillas.forEach((l) => l.intensity = L.bom); mLed.emissiveIntensity = .7 + L.led;
    r.render(esc, cam);
    if (visible && (!quieto && !document.hidden || t < hasta)) requestAnimationFrame(paso); else vivo = false;
  }
  new ResizeObserver(encuadrar).observe(caja);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) despierta(); }).observe(caja);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) despierta(); });
  acabados(true); construir(true);
  return { construir, acabados, luz, abrir };
}
