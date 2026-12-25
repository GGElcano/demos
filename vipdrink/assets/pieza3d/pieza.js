// Barra de cata. Las botellas son las fotos reales de la tienda; solo están modelados la bodega, la barra y la copa.
// clave, ficha, nombre, denominación, nota, precio, vino: [centro, borde, opacidad centro, opacidad borde, burbujas]
const TINTO = ['#1a0208', '#7d0d22', .98, .93, 0];
const VINOS = [
  ['ultreia', 'ultreia-mencia-2022', 'Ultreia Mencía 2022', 'D.O. Bierzo', 94, '15,95 €', ['#250309', '#94112b', .97, .9, 0]],
  ['ferreiro', 'do-ferreiro-cepas-vellas-2024', 'Do Ferreiro Cepas Vellas 2024', 'D.O. Rías Baixas', 96, '34,60 €', ['#dcbf4e', '#f6eab0', .74, .5, 0]],
  ['ponce', 'pf-ponce-pie-franco-2025', 'PF Ponce Pie Franco 2025', 'D.O. Manchuela', 97, '16,35 €', ['#1f0310', '#860f33', .98, .92, 0]],
  ['arinzano', 'a-de-arinzano-rosado-2022', 'A de Arínzano Rosado 2025', 'D.O. Navarra', 90, '13,55 €', ['#ee9a86', '#fbd3c6', .78, .55, 0]],
  ['rodero', 'carmelo-rodero-raza-reserva-2022', 'Carmelo Rodero Raza Reserva 2022', 'D.O. Ribera del Duero', 95, '41,40 €', TINTO],
  ['pretium', 'pretium-blanco-2021', 'Pretium Blanco 2021', 'D.O.Ca. Rioja', 95, '20 €', ['#d79a28', '#f7d98a', .8, .56, 0]],
  ['sanroman', 'san-roman-2022', 'San Román 2022', 'D.O. Toro', 94, '37,30 €', TINTO],
  ['perrier', 'perrier-jouet-grand-brut', 'Perrier-Jouët Grand Brut', 'A.O.C. Champagne', 91, '49,85 €', ['#ebcf78', '#fbf0c8', .66, .45, 1]]
];
const raiz = document.querySelector('[data-ct]');
const escena = raiz.querySelector('[data-escena]');
const N = VINOS.length, $ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const mod = i => ((i % N) + N) % N;
let actual = 0, irA = () => {};

function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i;
  const v = VINOS[i];
  $('[data-ct-nombre]').textContent = v[2]; $('[data-ct-do]').textContent = v[3];
  $('[data-ct-nota]').textContent = v[4]; $('[data-ct-precio]').textContent = v[5];
  $('[data-ct-ver]').href = 'producto/' + v[1] + '.html';
}
raiz.querySelectorAll('[data-ct-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.ctPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.style.display = 'none'; $('[data-ct-foto]').hidden = false;
  $('.ct-txt p').textContent = 'Pasa de un vino a otro con los botones y mira su nota, su origen y su precio.';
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // siempre la misma bodega
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#16060a'); S.fog = new T.Fog('#16060a', 9, 19);
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // luces: foco de barra, contraluz granate y dos baños cálidos sobre las barricas
  S.add(new T.HemisphereLight('#ffe6c9', '#2a0b12', .55));
  const foco = new T.SpotLight('#ffe3bd', 120, 20, .55, .8, 1.8);
  foco.position.set(-3.2, 5.6, 5.2); foco.target.position.set(.2, .2, -.3); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 3; foco.shadow.camera.far = 14; foco.shadow.bias = -.0008; foco.shadow.radius = 6;
  S.add(foco, foco.target);
  for (const [x, i] of [[-2.6, 34], [1.6, 46], [5.4, 34]]) {
    const l = new T.SpotLight('#ffb873', i, 9, .62, .9, 1.7); l.position.set(x, 4.5, -2.6); l.target.position.set(x, .2, -5.4); S.add(l, l.target);
  }

  // madera: vetas pintadas, sirve para la barra y para las barricas
  const tablas = (g, w, h, n, tono, luz) => {
    const a = h / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${tono + azar() * 6},${40 + azar() * 8}%,${luz + azar() * 7}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 70; k++) {
        g.strokeStyle = `rgba(${azar() > .45 ? '32,13,5' : '226,166,104'},${.03 + azar() * .1})`; g.lineWidth = .6 + azar() * 2.2;
        const y = (i + azar()) * a, s = azar() * w * .5, l = w * (.3 + azar() * .7); g.beginPath(); g.moveTo(s, y); g.bezierCurveTo(s + l * .3, y + azar() * 8 - 4, s + l * .6, y + azar() * 8 - 4, s + l, y); g.stroke();
      }
      g.fillStyle = 'rgba(10,3,1,.8)'; g.fillRect(0, i * a, w, 3);
    }
  };
  const barra = new T.Mesh(new T.BoxGeometry(16, .34, 3.5), [0, 0, 0, 0, 0, 0].map((_, i) => new T.MeshStandardMaterial({
    map: tex(lienzo(2048, i === 2 ? 1024 : 128, (g, w, h) => { if (i === 2 || i === 4) tablas(g, w, h, i === 2 ? 5 : 1, 20, 21); else { g.fillStyle = '#2a140b'; g.fillRect(0, 0, w, h); } }), 2, 1), roughness: i === 2 ? .38 : .55, metalness: .03 })));
  barra.position.set(0, -.17, -.35); barra.receiveShadow = true; S.add(barra);
  const filete = new T.Mesh(new T.CylinderGeometry(.03, .03, 16, 12), new T.MeshStandardMaterial({ color: '#c79a52', roughness: .3, metalness: .6, emissive: '#3d2508', emissiveIntensity: .6 }));
  filete.rotation.z = Math.PI / 2; filete.position.set(0, -.33, 1.4); S.add(filete);

  // barricas apiladas al fondo, de frente
  const RB = .98, fondoB = tex(lienzo(1024, 1024, (g, w, h) => {
    tablas(g, w, h, 9, 24, 25);
    const d = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .5); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(.8, 'rgba(12,4,1,.25)'); d.addColorStop(1, 'rgba(8,2,0,.85)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a1019'; g.beginPath(); g.arc(w / 2, h * .73, 25, 0, 7); g.fill(); g.strokeStyle = 'rgba(10,2,2,.7)'; g.lineWidth = 6; g.stroke();
  }));
  const sitios = []; for (let f = 0; f < 3; f++) for (let c = -4; c < 5; c++) sitios.push([c * 2.06 + (f % 2) * 1.03 + .3, -.35 + f * 1.79, -5.4 + azar() * .12, azar() * 6.3]);
  const perfilB = [[.86, .32], [.93, .3], [.955, .3], [1, -.35], [1.03, -1]].map(p => new T.Vector2(p[0] * RB, p[1]));
  const lam = o => new T.MeshStandardMaterial(o), hierro = lam({ color: '#5b534e', roughness: .45, metalness: .7, emissive: '#1b100c', emissiveIntensity: .5 });
  const duelas = lam({ map: tex(lienzo(1024, 256, (g, w, h) => { g.translate(w, 0); g.rotate(Math.PI / 2); tablas(g, h, w, 26, 23, 23); })), roughness: .7, side: T.DoubleSide });
  const capa = (geo, mat, dz = 0, giro = false) => {
    const m = new T.InstancedMesh(geo, mat, sitios.length), O = new T.Object3D();
    sitios.forEach(([x, y, z, a], i) => { O.position.set(x, y, z + dz); O.rotation.set(0, 0, giro ? Math.round(a) * .5 - .75 : 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); S.add(m);
  };
  const gB = new T.LatheGeometry(perfilB, 56); gB.rotateX(Math.PI / 2);
  capa(new T.CircleGeometry(RB * .87, 56), lam({ map: fondoB, roughness: .72 }), .24, true); capa(gB, duelas);
  const aro = (R, z) => { const g = new T.CylinderGeometry(R, R * 1.012, .13, 56, 1, true); g.rotateX(Math.PI / 2); capa(g, hierro, z); };
  aro(RB * .966, .2); aro(RB * .995, -.12);
  const pared = new T.Mesh(new T.PlaneGeometry(30, 12), new T.MeshBasicMaterial({ color: '#0d0305' })); pared.position.set(0, 2, -6.6); S.add(pared);

  // botellas: la foto real de cada una, con un poco de curva, su sombra y su reflejo en la barra
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(VINOS.map(v => carga.loadAsync(new URL('./b-' + v[0] + '.webp', import.meta.url).href)));
  const radial = (c, paradas) => tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); paradas.forEach(([p, a]) => d.addColorStop(p, `rgba(${c},${a})`)); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const mancha = radial('8,2,1', [[0, .9], [.5, .5], [1, 0]]), brillo = radial('255,255,255', [[0, 1], [.35, .45], [1, 0]]);
  const plana = (w, h, m, x, y, z, o) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.renderOrder = o; return p; };
  const HB = 1.95, blanco = new T.Color('#ffffff'), sombraV = new T.Color('#6d5048');
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const ancho = HB * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, HB, 16, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (ancho / 2); p.setZ(k, Math.sqrt(1 - u * u * .96) * ancho * .3); }
    g.translate(0, HB / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, fog: false });
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const mr = new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false, side: T.DoubleSide, depthWrite: false, depthTest: false });
    mr.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= .2 * smoothstep(.2, 0., vMapUv.y);'); };
    const reflejo = new T.Mesh(g, mr); reflejo.scale.y = -1; reflejo.renderOrder = 1;
    const s = plana(ancho * 1.5, ancho * .95, new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false }), 0, .006, 0, 0);
    S.add(malla, reflejo, s); return { malla, reflejo, s, m, mr };
  });

  // copa: perfil torneado; el cristal y el vino llevan su propio sombreado
  const copa = new T.Group(); S.add(copa);
  const FONDO = .5, BOCA = 1.32, NIVEL = .8;
  const radio = y => { const u = Math.min(1, Math.max(0, (y - FONDO) / (BOCA - FONDO))); return .4 * Math.pow(Math.sin(Math.PI * Math.pow(u * .825 + .0001, .62)), .72) * (1 - .1 * u); };
  const pts = [[0, .012], [.2, .014], [.33, .008], [.345, .014], [.33, .024], [.16, .04], [.05, .075], [.026, .14], [.021, .26], [.023, .4], [.036, .465], [.06, .492]].map(p => new T.Vector2(p[0], p[1]));
  for (let k = 0; k <= 46; k++) { const y = FONDO + (BOCA - FONDO) * Math.pow(k / 46, 1.5), q = radio(y); if (q > .06) pts.push(new T.Vector2(q, y)); }
  const curva = new T.SplineCurve(pts).getPoints(170), gC = new T.LatheGeometry(curva, 96);
  const vCopa = `varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`;
  const luzC = `float caja(vec3 d, vec2 c, vec2 t, float b){ vec2 q = abs(vec2(d.x, d.y) - c) - t; return d.z > -.35 ? smoothstep(b, 0., q.x) * smoothstep(b, 0., q.y) : 0.; }
    float ventana(vec3 d){ float v = caja(d, vec2(-.66, .3), vec2(.1, .34), .06); v *= 1. - .75 * smoothstep(.02, .0, abs(d.y - .32)); return v + .5 * caja(d, vec2(.8, .18), vec2(.035, .42), .05); }`;
  const cristal = lado => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: lado, vertexShader: vCopa, uniforms: { f: { value: lado === T.BackSide ? .55 : 1 } },
    fragmentShader: `uniform float f; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${luzC}
    void main(){ vec3 n = normalize(vN); if (dot(n, vV) < 0.) n = -n; float c = max(dot(n, vV), 0.); float fr = pow(1. - c, 2.6);
      vec3 d = reflect(-vV, n); float v = ventana(d); float filo = smoothstep(.72, 1., 1. - c);
      vec3 col = mix(vec3(.93,.8,.72), vec3(1.,.97,.92), clamp(v + filo, 0., 1.));
      float a = (.035 + fr * .42 + v * .8 + filo * .25) * f; if (vP.y < .06) a = min(a, .1 + fr * .12 + v * .3); else if (vP.y < .5) a = a * 1.1 + .03;
      gl_FragColor = vec4(col, clamp(a, 0., .95));
      #include <colorspace_fragment>
    }` });
  const atras = new T.Mesh(gC, cristal(T.BackSide)), delante = new T.Mesh(gC, cristal(T.FrontSide)); atras.renderOrder = 20; delante.renderOrder = 24;
  const borde = new T.Mesh(new T.TorusGeometry(radio(BOCA), .0055, 8, 96), new T.MeshBasicMaterial({ color: '#fff3e6', transparent: true, opacity: .75, toneMapped: false })); borde.rotation.x = Math.PI / 2; borde.position.y = BOCA; borde.renderOrder = 25;

  const U = { nivel: { value: NIVEL }, inc: { value: new T.Vector2() }, rN: { value: .3 }, ojo: { value: new T.Vector3() }, c0: { value: new T.Color() }, c1: { value: new T.Color() }, op: { value: new T.Vector2() }, onda: { value: 0 }, t: { value: 0 } };
  const pv = [new T.Vector2(0, FONDO + .006)]; for (let k = 1; k <= 60; k++) { const y = FONDO + .006 + (1.16 - FONDO) * Math.pow(k / 60, 1.7); pv.push(new T.Vector2(Math.max(.02, radio(y) - .013), y)); }
  const vino = new T.Mesh(new T.LatheGeometry(pv, 96), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: U, vertexShader: vCopa,
    fragmentShader: `uniform float nivel, rN, onda, t; uniform vec2 inc, op; uniform vec3 ojo, c0, c1; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${luzC}
    float alto(vec2 q){ return nivel + dot(inc, q) + onda * .02 * sin(q.x * 17. + t * 9.) * cos(q.y * 13. - t * 7.); }
    void main(){
      float borde = alto(vP.xz) - vP.y, fino = clamp(borde / max(fwidth(borde), 1e-5), 0., 1.); if (borde < 0.) discard;
      vec3 rd = normalize(vP - ojo), col; float a;
      if (gl_FrontFacing) {
        vec3 n = normalize(vN); float c = max(dot(n, vV), 0.); vec2 dir = normalize(rd.xz), m = normalize(vP.xz + 1e-5);
        float cuerda = max(0., -dot(dir, m)) * length(vP.xz) / .36; float g = smoothstep(.05, .7, cuerda);
        col = mix(c1, c0, g); a = mix(op.y, op.x, g);
        float lente = smoothstep(.3, .0, length(vP.xz * vec2(1., .6) - vec2(.17, .06))) * smoothstep(nivel, nivel - .22, vP.y); col += c1 * lente * .55;
        col += c1 * .5 * smoothstep(.02, .0, alto(vP.xz) - vP.y);
        col += vec3(1., .95, .88) * ventana(reflect(-vV, n)) * .22;
      } else {
        float k = (nivel + dot(inc, ojo.xz) - ojo.y) / (rd.y - dot(inc, rd.xz)); vec3 q = ojo + rd * k; float d = length(q.xz) / rN;
        col = mix(c0 * 1.25 + c1 * .12, c1 * 1.05, smoothstep(.62, 1., d)); a = mix(op.x, op.y, smoothstep(.6, 1., d));
        col += vec3(1., .93, .84) * (.16 * smoothstep(.34, .0, length((q.xz - vec2(-.1, -.12)) * vec2(1., 1.9))) + .3 * smoothstep(.94, .985, d) * smoothstep(1.06, 1., d));
      }
      gl_FragColor = vec4(col, a * (gl_FrontFacing ? fino : 1.));
      #include <colorspace_fragment>
    }` })); vino.renderOrder = 22;
  copa.add(atras, vino, delante, borde);
  const pie = plana(.95, .62, new T.MeshBasicMaterial({ map: mancha, transparent: true, opacity: .75, depthWrite: false }), .04, .005, .02, 2);
  const luzVino = new T.MeshBasicMaterial({ map: brillo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const charco = plana(1.3, .8, luzVino, .42, .007, -.1, 3); charco.rotation.z = .25; copa.add(pie, charco);

  // burbujas del champagne
  const NB = 80, bur = Array.from({ length: NB }, () => ({ a: azar() * 6.28, r: Math.sqrt(azar()) * .8, f: azar(), v: .25 + azar() * .3 })), pb = new Float32Array(NB * 3), gBu = new T.BufferGeometry(); gBu.setAttribute('position', new T.BufferAttribute(pb, 3));
  const mBu = new T.PointsMaterial({ map: brillo, color: '#ffffff', size: .03, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), burbujas = new T.Points(gBu, mBu); burbujas.renderOrder = 23; burbujas.frustumCulled = false; copa.add(burbujas);

  // movimiento: pos = 0 deja delante el primer vino
  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, vivo = 0;
  const inc = [0, 0], vi = [0, 0]; let corre = 0, vCorre = 0;
  function coloca() {
    piezas.forEach(({ malla, reflejo, s, m, mr }, i) => {
      let o = i - pos; o = ((o % N) + N * 1.5) % N - N / 2;
      const a = Math.abs(o), k = suave(0, 1, a), sg = Math.sign(o), paso = movil ? .74 : .98;
      const x = -.3 + o * paso + sg * k * (movil ? .1 : .32), z = .3 - k * 1.15 - Math.max(0, a - 1) * .12, op = 1 - suave(3.1, 3.9, a);
      malla.position.set(x, 0, z); reflejo.position.set(x, 0, z); s.position.x = x + .05; s.position.z = z + .06;
      malla.rotation.y = reflejo.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z) * .8;
      malla.renderOrder = 10 - Math.round(a * 2); malla.visible = reflejo.visible = s.visible = op > .01;
      m.opacity = s.material.opacity = op; mr.opacity = op; m.color.copy(sombraV).lerp(blanco, 1 - k); mr.color.copy(m.color);
    });
    // la copa se vacía a medio camino y se llena con el vino que llega
    const cercano = Math.round(pos), lejos = Math.abs(pos - cercano), v = VINOS[mod(cercano)][6], lleno = 1 - suave(.1, .47, lejos);
    U.nivel.value = FONDO + .015 + (NIVEL - FONDO - .015) * Math.pow(lleno, .75); U.rN.value = Math.max(.03, radio(U.nivel.value) - .013);
    U.c0.value.set(v[0]); U.c1.value.set(v[1]); U.op.value.set(v[2], v[3]);
    luzVino.color.set(v[1]).multiplyScalar(.55 * lleno); vivo = v[4] * lleno; mBu.opacity = .8 * vivo; burbujas.visible = vivo > .02;
    pintaFicha(cercano);
  }
  function mueveCopa() {
    copa.position.set((movil ? .4 : .5) + corre, 0, .78); copa.updateMatrixWorld();
    U.ojo.value.copy(cam.position); copa.worldToLocal(U.ojo.value); U.inc.value.set(inc[0], inc[1]); U.t.value = reloj;
    if (!burbujas.visible) return;
    const alto = U.nivel.value - FONDO - .03;
    bur.forEach((b, i) => { const f = (b.f + reloj * b.v) % 1, y = FONDO + .02 + f * alto, q = Math.max(0, radio(y) - .03) * b.r, w = Math.sin(reloj * 3 + i) * .006; pb[i * 3] = Math.cos(b.a) * q + w; pb[i * 3 + 1] = y; pb[i * 3 + 2] = Math.sin(b.a) * q; });
    gBu.attributes.position.needsUpdate = true;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = movil ? 27 : 26; cam.position.set(0, 1.62, movil ? 6.4 : 6.7); cam.lookAt(0, movil ? .9 : .98, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let posSombra = 99;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto();
    const calma = !arrastra && pos === meta && Math.abs(vi[0]) + Math.abs(vi[1]) < .02;
    if (antes && calma && real < .03 && !q) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; if (!q) reloj += dt; mideRitmo(real);
    const previo = pos;
    pos += (meta - pos) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 5))); if (Math.abs(meta - pos) < .0006) pos = meta;
    const v = q ? 0 : Math.max(-6, Math.min(6, (pos - previo) / dt)); const ac = (v - vel); vel = v;
    if (q) { inc[0] = inc[1] = vi[0] = vi[1] = corre = vCorre = U.onda.value = 0; }
    else {
      const n = Math.ceil(dt / .008), h = dt / n;
      vi[0] += ac * 1.05; vi[1] += Math.abs(ac) * .3;
      const l = lento ? 0 : .35;
      for (let k = 0; k < n; k++) { // el vino se balancea y gira dentro de la copa
        const a0 = -inc[0] * 95 - vi[0] * 1.7 - vi[1] * 4 + Math.sin(reloj * 1.7) * l, a1 = -inc[1] * 95 - vi[1] * 1.7 + vi[0] * 4 + Math.cos(reloj * 1.3) * l;
        vi[0] += a0 * h; vi[1] += a1 * h; inc[0] += vi[0] * h; inc[1] += vi[1] * h;
        vCorre += (-corre * 60 - vCorre * 9 - v * 1.6) * h; corre += vCorre * h;
      }
      const L = Math.hypot(inc[0], inc[1]); if (L > .42) { inc[0] *= .42 / L; inc[1] *= .42 / L; }
      U.onda.value = Math.min(1, L * 2);
    }
    if (pos !== previo) coloca(); mueveCopa();
    if (pos !== posSombra) { r.shadowMap.needsUpdate = true; posSombra = pos; }
    r.render(S, cam);
    if (pos !== meta || arrastra || (!q && (!lento || !calma || vivo > .1))) despierta(); else antes = 0;
  }
  // si el equipo va justo se quitan adornos y algo de resolución, nunca hasta verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastre con ratón y dedo; un toque sobre una botella la trae delante o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.filter(p => p.malla.visible).map(p => p.malla))[0]; return t ? t.object.userData.i : -1;
  };
  const pxPaso = () => Math.min(230, Math.max(120, escena.clientWidth * .3));
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / pxPaso(); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0);
      if (i >= 0) { let d = mod(i - meta); if (d > N / 2) d -= N; if (!d) { location.href = 'producto/' + VINOS[i][1] + '.html'; return; } irA(d); }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.2, Math.min(1.2, vx * .7)) : 0;
      let m = Math.round(meta - imp); const dx = e.clientX - x0;
      if (m === Math.round(m0) && Math.abs(dx) > 40) m -= Math.sign(dx); // un gesto corto también pasa de vino
      meta = m;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) pos = -1.6; // al llegar, las botellas se colocan y la copa se sirve
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
