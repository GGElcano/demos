// Plató de rodaje. Los trabajos son las imágenes reales de la agencia; el plató, los focos y la cámara están modelados.
const TRABAJOS = [
  ['ninus', 'ninus-branding', "Ninu's", 'Branding'], ['viajes', 'agencia-viajes-carteleria', 'Agencia de viajes', 'Cartelería'],
  ['feed-zingueria', 'zingueria-barcala-instagram', 'Zingueria Barcala', 'Feed de Instagram'], ['arjona-tarjetas', 'electro-arjona-papeleria', 'Electro Arjona', 'Papelería'],
  ['vente-bien', 'vente-bien-contenido', 'Vente Bien', 'Contenido'], ['gorras', 'gorras-merchandising', 'Gorras bordadas', 'Merchandising'],
  ['catalove', 'catalove-branding', 'Catalove', 'Branding'], ['libertatis', 'libertatis-asesores-logotipo', 'Libertatis Asesores', 'Logotipo'],
  ['cittadini', 'be-cittadini-identidad', 'Be Cittadini', 'Identidad visual'], ['av', 'av-branding', 'AV', 'Branding']
];
const raiz = document.querySelector('[data-pl]');
const escena = raiz.querySelector('[data-escena]');
const N = TRABAJOS.length, PASO = Math.PI * 2 / N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, irA = () => {};

function pintaFicha(i) {
  actual = ((i % N) + N) % N;
  const t = TRABAJOS[actual], ver = raiz.querySelector('[data-pl-ver]'), url = 'producto/' + t[1] + '.html';
  if (ver.getAttribute('href') === url) return;
  ver.setAttribute('href', url);
  raiz.querySelector('[data-pl-nombre]').textContent = t[2];
  raiz.querySelector('[data-pl-tipo]').textContent = t[3];
}
raiz.querySelectorAll('[data-pl-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.plPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-pl-foto]').hidden = false;
  raiz.querySelector('.pl-txt p').textContent = 'Este es el plató. Pasa de un trabajo a otro con los botones.';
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
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0f0d0c'); S.fog = new T.Fog('#0f0d0c', 9, 19);
  const cam = new T.PerspectiveCamera(34, 1, .1, 40); cam.rotation.order = 'YXZ'; cam.layers.enable(1); S.add(cam);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const R = 7.4, polar = (a, d, y) => V(Math.sin(a) * d, y, -Math.cos(a) * d);

  // luces
  S.add(new T.HemisphereLight('#ffe9d2', '#1a1512', .85));
  const foco = new T.SpotLight('#ffe6c8', 210, 22, .5, .8, 1.7); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 2; foco.shadow.camera.far = 16; foco.shadow.bias = -.0008; foco.shadow.radius = 6;
  S.add(foco, foco.target);

  // suelo de cemento pulido: deja ver el reflejo de lo que tiene encima
  const cemento = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#4a4440'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, q = 60 + azar() * 190, d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, azar() > .5 ? 'rgba(130,120,112,.13)' : 'rgba(18,14,12,.16)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,240,225,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(azar() * w, azar() * h, 1.6, 1.6); }
  })); cemento.repeat.set(5, 5);
  const suelo = new T.Mesh(new T.RingGeometry(1.2, 14, 72, 16), new T.MeshStandardMaterial({ map: cemento, roughness: .55, metalness: .05, transparent: true, opacity: .84 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; suelo.renderOrder = 2; S.add(suelo);

  // pared de tela negra con pliegues y baños de luz naranja
  const pared = tex(lienzo(4096, 512, (g, w, h) => {
    g.fillStyle = '#16110e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < N; i++) for (const k of [0, w]) {
      const x = (i + .5) * w / N, d = g.createRadialGradient(x, h * 1.02, 10, x, h * 1.02, 330); d.addColorStop(0, i % 2 ? 'rgba(230,138,70,.8)' : 'rgba(214,84,52,.62)'); d.addColorStop(.5, 'rgba(180,80,34,.2)'); d.addColorStop(1, 'rgba(120,50,20,0)'); g.fillStyle = d; g.fillRect(x - 340 + k * 0, 0, 680, h);
    }
    for (let x = 0; x < w; x += 2) { const s = Math.sin(x / w * Math.PI * 2 * 150) * .5 + Math.sin(x / w * Math.PI * 2 * 61) * .5; g.fillStyle = s > 0 ? `rgba(255,220,190,${s * .035})` : `rgba(0,0,0,${-s * .5})`; g.fillRect(x, 0, 2, h); }
  }));
  const muro = new T.Mesh(new T.CylinderGeometry(12.5, 12.5, 7, 96, 1, true), new T.MeshBasicMaterial({ map: pared, side: T.BackSide, fog: false }));
  muro.position.y = 3.5; S.add(muro);

  // tubos: todo lo metálico va en dos únicas mallas repetidas, con su reflejo bajo el suelo
  const eje = V(0, 1, 0), O = new T.Object3D(), tubos = { claro: [], negro: [] };
  function tubo(tipo, a, b, g, espejo = true) {
    const mete = (p, q) => { O.position.copy(p).add(q).multiplyScalar(.5); const d = q.clone().sub(p); O.scale.set(g, d.length(), g); O.quaternion.setFromUnitVectors(eje, d.normalize()); O.updateMatrix(); tubos[tipo].push(O.matrix.clone()); };
    mete(a, b); if (espejo) mete(V(a.x, -a.y, a.z), V(b.x, -b.y, b.z));
  }
  const tripode = (c, alto) => {
    tubo('negro', V(c.x, .3, c.z), V(c.x, alto * .55, c.z), .026); tubo('claro', V(c.x, alto * .5, c.z), V(c.x, alto, c.z), .017);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + c.x; tubo('negro', V(c.x, .62, c.z), V(c.x + Math.sin(a) * .42, .02, c.z + Math.cos(a) * .42), .015); }
  };

  // cada trabajo cuelga de su barra, entre dos pies, como un fondo de estudio
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(TRABAJOS.map(t => carga.loadAsync(new URL('./t-' + t[0] + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(0,0,0,.75)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const charco = tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,214,170,.5)'); d.addColorStop(.5, 'rgba(255,190,130,.16)'); d.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const reverso = new T.MeshStandardMaterial({ color: '#cfc8c0', roughness: .9, side: T.BackSide });
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const as = t.image.width / t.image.height, alto = as > 1.2 ? 1.95 : as > .9 ? 2.3 : as > .7 ? 2.62 : 2.95, ancho = alto * as, a = i * PASO;
    const base = as > 1.2 ? .78 : as > .9 ? .55 : .24, g = new T.PlaneGeometry(ancho, alto, 1, 30), p = g.attributes.position, col = [];
    for (let k = 0; k < p.count; k++) {
      const v = p.getY(k) / alto + .5; p.setZ(k, Math.pow(1 - v, 5) * .22 + Math.sin(v * 5) * .008);
      const l = .86 + .14 * Math.min(1, v * 1.5); col.push(l, l, l);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.translate(0, alto / 2, 0);
    const grupo = new T.Group(); grupo.position.copy(polar(a, R, 0)); grupo.rotation.y = -a; S.add(grupo);
    const m = new T.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false, fog: false });
    const malla = new T.Mesh(g, m); malla.position.y = base; malla.castShadow = true; malla.userData.i = i;
    const mr = new T.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false, fog: false, side: T.DoubleSide });
    const refle = new T.Mesh(g, mr); refle.scale.y = -1; refle.position.y = -base;
    grupo.add(malla, new T.Mesh(g, reverso), refle); grupo.children[1].position.y = base;
    const s = new T.Mesh(new T.PlaneGeometry(ancho * 1.3, .8), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, .006, 0); s.renderOrder = 3; grupo.add(s);
    const luz = new T.MeshBasicMaterial({ map: charco, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    const ch = new T.Mesh(new T.PlaneGeometry(5, 4), luz); ch.rotation.x = -Math.PI / 2; ch.position.set(0, .008, .9); ch.renderOrder = 4; grupo.add(ch);
    // barra, pies y pinzas en coordenadas del plató
    const L = (x, y, z) => { const c = Math.cos(-a), n = Math.sin(-a), q = grupo.position; return V(q.x + x * c + z * n, y, q.z - x * n + z * c); };
    const top = base + alto + .03, med = ancho / 2 + .2;
    tubo('claro', L(-med - .12, top, -.03), L(med + .12, top, -.03), .034); tubo('negro', L(-ancho / 2, base + .01, .22), L(ancho / 2, base + .01, .22), .014);
    for (const q of [-1, 1]) { tripode(L(q * med, 0, -.05), top + .1); tubo('negro', L(q * med, top - .09, -.05), L(q * med, top + .09, -.05), .046); }
    return { grupo, malla, m, mr, luz };
  });

  // ventanas de luz entre fondo y fondo
  const caja = new T.CylinderGeometry(.62, .2, .42, 4, 1, true); caja.rotateY(Math.PI / 4); caja.rotateX(Math.PI / 2);
  const tela = tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 10, 128, 128, 170); d.addColorStop(0, '#fffaf0'); d.addColorStop(.6, '#ffe4c0'); d.addColorStop(1, '#e2a873'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const mNegro = new T.MeshStandardMaterial({ color: '#191716', roughness: .75, side: T.DoubleSide }), mTela = new T.MeshBasicMaterial({ map: tela, toneMapped: false, fog: false });
  const ventanas = [], apagada = new T.Color('#2a2420');
  for (let i = 0; i < N; i++) {
    const mt = mTela.clone(); ventanas.push(mt);
    const a = (i + .5) * PASO, d = i % 2 ? 7.1 : 7.9, y = i % 2 ? 2.35 : 2.75, p = polar(a, d, 0), g = new T.Group();
    g.position.set(p.x, y, p.z); g.rotation.order = 'YXZ'; g.rotation.set(.2, -a + (i % 2 ? .5 : -.5), 0);
    const cara = new T.Mesh(new T.PlaneGeometry(.86, .86), mt); cara.position.z = .2; g.add(new T.Mesh(caja, mNegro), cara); S.add(g);
    const e = g.clone(); e.position.y = -y; e.scale.y = -1; e.rotation.x = -.2; S.add(e);
    tripode(p, y);
  }

  // estructura del techo: aro de truss con sus focos
  const ra = 5.9, rb = 6.3, yt = 3.62, n = 60;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, c = (a + b) / 2;
    tubo('claro', polar(a, ra, yt), polar(b, ra, yt), .026, false); tubo('claro', polar(a, rb, yt), polar(b, rb, yt), .026, false); tubo('claro', polar(a, (ra + rb) / 2, yt + .34), polar(b, (ra + rb) / 2, yt + .34), .026, false);
    tubo('claro', polar(a, ra, yt), polar(c, (ra + rb) / 2, yt + .34), .013, false); tubo('claro', polar(c, (ra + rb) / 2, yt + .34), polar(b, rb, yt), .013, false); tubo('claro', polar(a, ra, yt), polar(a, rb, yt), .013, false);
  }
  const haz = new T.CylinderGeometry(.07, 1.15, 3.5, 40, 1, true); haz.translate(0, -1.75, 0);
  const mHaz = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {}, 
    vertexShader: 'varying vec2 vU;varying vec3 vN;varying vec3 vP;void main(){vU=uv;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 vU;varying vec3 vN;varying vec3 vP;void main(){float b=pow(abs(dot(vN,vP)),2.2);gl_FragColor=vec4(vec3(1.,.8,.58)*b*pow(vU.y,1.7)*.11,1.);}'
  });
  const bote = new T.CylinderGeometry(.13, .15, .34, 20), lente = new T.CircleGeometry(.12, 20); lente.rotateX(Math.PI / 2); lente.translate(0, -.175, 0);
  for (let i = 0; i < N; i++) {
    const g = new T.Group(), a = i * PASO; g.position.copy(polar(a, 6.1, yt - .22)); g.rotation.order = 'YXZ'; g.rotation.set(-.24, -a, 0);
    const h = new T.Mesh(haz, mHaz); h.position.y = -.16; h.renderOrder = 6; g.add(new T.Mesh(bote, mNegro), new T.Mesh(lente, mTela), h); S.add(g);
  }
  const gt = new T.CylinderGeometry(1, 1, 1, 10), mTubo = { claro: new T.MeshStandardMaterial({ color: '#b9b2aa', roughness: .38, metalness: .45 }), negro: new T.MeshStandardMaterial({ color: '#2b2724', roughness: .5, metalness: .3 }) };
  for (const k of ['claro', 'negro']) { const m = new T.InstancedMesh(gt, mTubo[k], tubos[k].length); tubos[k].forEach((q, i) => m.setMatrixAt(i, q)); m.frustumCulled = false; m.castShadow = true; S.add(m); }

  // la cámara de cine: va con quien mira. El monitor enseña en directo lo que enfoca
  const MW = 960, MH = 600, rt = new T.WebGLRenderTarget(MW, MH, { samples: 4 }), cam2 = new T.PerspectiveCamera(25, MW / MH, .1, 40); cam2.rotation.order = 'YXZ';
  const rig = new T.Group(); cam.add(rig);
  const goma = new T.MeshStandardMaterial({ color: '#23201e', roughness: .62, metalness: .1 }), metal = new T.MeshStandardMaterial({ color: '#4a4541', roughness: .35, metalness: .5 }), naranja = new T.MeshStandardMaterial({ color: '#e68a46', roughness: .5 });
  const bloque = (w, h, d, rad, mat, x, y, z) => {
    const s = new T.Shape(), a = w / 2 - rad, b = h / 2 - rad;
    s.absarc(a, b, rad, 0, Math.PI / 2); s.absarc(-a, b, rad, Math.PI / 2, Math.PI); s.absarc(-a, -b, rad, Math.PI, Math.PI * 1.5); s.absarc(a, -b, rad, Math.PI * 1.5, Math.PI * 2);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2);
    const m = new T.Mesh(g, mat); m.position.set(x, y, z); rig.add(m); return m;
  };
  const cil = (r1, r2, l, mat, x, y, z, eje3 = 'z') => { const g = new T.CylinderGeometry(r1, r2, l, 40); if (eje3 === 'z') g.rotateX(Math.PI / 2); if (eje3 === 'x') g.rotateZ(Math.PI / 2); const m = new T.Mesh(g, mat); m.position.set(x, y, z); rig.add(m); return m; };
  bloque(.27, .27, .42, .03, goma, 0, -.36, -.15); bloque(.2, .23, .1, .02, metal, 0, -.36, .12); bloque(.16, .19, .05, .012, goma, 0, -.36, .19);
  cil(.1, .1, .3, goma, 0, -.34, -.5); const anillo = cil(.112, .112, .055, naranja, 0, -.34, -.45); cil(.112, .112, .04, metal, 0, -.34, -.56);
  bloque(.34, .28, .1, .02, goma, 0, -.33, -.7); for (const x of [-.09, .09]) cil(.011, .011, .95, metal, x, -.52, -.3);
  bloque(.05, .035, .34, .014, metal, 0, -.13, -.16); for (const z of [-.3, -.04]) bloque(.03, .09, .03, .008, goma, 0, -.18, z);
  bloque(.2, .035, .3, .012, metal, 0, -.55, -.12); cil(.1, .13, .12, goma, 0, -.63, -.12, 'y'); cil(.055, .055, .5, metal, 0, -.92, -.12, 'y');
  for (const x of [-.11, .11]) { const q = cil(.018, .024, .8, goma, x * 1.6, -1.08, -.02, 'y'); q.rotation.z = x > 0 ? .16 : -.16; }
  const mango = cil(.011, .011, .52, metal, .2, -.68, .14, 'z'); mango.rotation.y = .5; mango.rotation.x = .24; const puno = cil(.02, .02, .17, goma, .31, -.735, .345, 'z'); puno.rotation.copy(mango.rotation);
  cil(.013, .013, .16, metal, 0, -.06, -.02, 'y');
  const PW = .56, PH = PW * MH / MW;
  bloque(PW + .05, PH + .06, .035, .022, goma, 0, PH / 2 + .02, 0);
  const pant = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: rt.texture, toneMapped: false, fog: false })); pant.position.set(0, PH / 2 + .02, .026); rig.add(pant);
  const guias = tex(lienzo(1920, 1200, (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = 6; const x0 = 130, y0 = 90, x1 = w - 130, y1 = h - 90, l = 110;
    for (const [x, y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.beginPath(); g.moveTo(x + a * l, y); g.lineTo(x, y); g.lineTo(x, y + b * l); g.stroke(); }
    g.beginPath(); g.moveTo(w / 2 - 36, h / 2); g.lineTo(w / 2 + 36, h / 2); g.moveTo(w / 2, h / 2 - 36); g.lineTo(w / 2, h / 2 + 36); g.stroke();
    g.fillStyle = '#ff4433'; g.beginPath(); g.arc(200, 172, 21, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '600 58px "Inter Tight",Arial,sans-serif'; g.fillText('REC', 240, 192); g.textAlign = 'right'; g.fillText('Punto Media', w - 175, 192);
  }));
  const gu = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: guias, transparent: true, depthWrite: false, toneMapped: false, fog: false })); gu.position.set(0, PH / 2 + .02, .029); rig.add(gu);
  const luzRig = new T.PointLight('#ffd9b0', 3.2, 4, 1.6); luzRig.position.set(-.6, .7, 1); rig.add(luzRig); const contra = new T.PointLight('#e68a46', 3, 3, 1.6); contra.position.set(.7, .2, -.8); rig.add(contra);
  rig.traverse(o => { if (o.isMesh) o.layers.set(1); });

  // ang: hacia dónde mira la cámara. 0 deja delante el primer trabajo
  let ang = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, pitch = 0, angSombra = 99;
  const gris = new T.Color('#6a625b'), blanco = new T.Color('#ffffff'), cR = new T.Color();
  function coloca(q) {
    const mano = q ? 0 : 1, y = 1.62;
    cam.position.set(0, y, 0); cam.rotation.set(pitch + Math.sin(reloj * .62) * .0022 * mano, -ang + Math.sin(reloj * .47) * .003 * mano, 0);
    cam2.position.set(0, y, 0); cam2.rotation.set(.0, -ang, 0); cam2.fov = 25.5 + Math.min(1, Math.abs(vel) * 1.4) * 5; cam2.updateProjectionMatrix();
    rig.position.set(movil ? .2 : .635, (movil ? -.74 : -.6) + Math.sin(reloj * .8) * .003 * mano, movil ? -2.75 : -2.7);
    rig.rotation.set(-.05, (movil ? -.05 : -.14) + vel * .12, -vel * .035); anillo.rotation.z = ang * 3;
    piezas.forEach(({ m, mr, luz }, i) => {
      let a = i * PASO - ang; a = Math.atan2(Math.sin(a), Math.cos(a)); const f = Math.max(0, 1 - Math.abs(a) / PASO), k = f * f * (3 - 2 * f);
      m.color.copy(gris).lerp(blanco, k); mr.color.copy(cR.copy(m.color).multiplyScalar(.75)); luz.opacity = .12 + .88 * k;
    });
    // la ventana de la izquierda se apaga y se enciende la que ilumina el trabajo enfocado
    ventanas.forEach((m, i) => { let a = (i + .5) * PASO - ang; a = Math.atan2(Math.sin(a), Math.cos(a)); m.color.copy(apagada).lerp(blanco, Math.max(0, Math.min(1, a / PASO * 2 + .5))); });
    foco.position.copy(polar(ang - .32, 2.6, 5)); foco.target.position.copy(polar(ang, R, 1.2));
    if (Math.abs(ang - angSombra) > .0004) { r.shadowMap.needsUpdate = true; angSombra = ang; }
    pintaFicha(Math.round(ang / PASO));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = movil ? 40 : 34; pitch = movil ? -.07 : -.015;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .11, 0, w, h);
    cam.updateProjectionMatrix(); coloca(quieto()); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real), q = quieto();
    if (antes && !arrastra && ang === meta && !vel && real < .03 && !q) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; reloj += dt; mideRitmo(real);
    const previo = ang;
    if (!arrastra) { if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * 5)); if (Math.abs(meta - ang) < .0004) ang = meta; }
    else ang += (meta - ang) * (q ? 1 : 1 - Math.exp(-dt * 20));
    const v = q ? 0 : Math.max(-1, Math.min(1, (ang - previo) / dt / 2.2)); vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .001) vel = 0;
    coloca(q);
    r.setRenderTarget(rt); r.render(S, cam2); r.setRenderTarget(null); r.render(S, cam);
    if (ang !== meta || vel || (!q && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, sin llegar a verse borroso. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) + d) * PASO; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.malla))[0]; return t ? t.object.userData.i : -1;
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) * (movil ? 1.7 : 2) / Math.min(1100, Math.max(390, escena.clientWidth)); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (i >= 0) {
        const de = ((Math.round(meta / PASO) % N) + N) % N; let d = i - de; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
        if (!d) { location.href = 'producto/' + TRABAJOS[i][1] + '.html'; return; }
        irA(d);
      }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-.7, Math.min(.7, vx * .4)) : 0, dx = e.clientX - x0;
      let k = Math.round((meta - imp) / PASO); const k0 = Math.round(m0 / PASO);
      if (k === k0 && Math.abs(dx) > 45) k = k0 - Math.sign(dx); // un gesto corto también pasa al siguiente
      meta = k * PASO;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = -PASO * 1.6; // al llegar, la cámara barre el plató
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
