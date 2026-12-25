// El vestuario: las camisetas son sus fotos reales (delante y espalda); taquillas, banco y balón son el escenario.
const CAM = [
  ['la-santa', 'La Santa', 'camiseta-futbol-la-santa-hombre', '#141414'],
  ['antilla', 'Antilla', 'camiseta-futbol-antilla-hombre', '#fafafa'],
  ['al-andalus', 'Al-Ándalus', 'camiseta-futbol-al-andalus-hombre', '#141414'],
  ['volcano', 'Volcano', 'camiseta-futbol-volcano-hombre', '#fafafa'],
  ['gigantes', 'Gigantes', 'camiseta-futbol-gigantes-hombre', '#2496cf']
];
const raiz = document.querySelector('[data-ve]'), $ = q => raiz.querySelector(q);
const escena = $('[data-escena]'), iNom = $('[data-ve-nombre]'), iNum = $('[data-ve-numero]'), bGira = $('[data-ve-gira]');
const N = CAM.length, mod = (a, n) => ((a % n) + n) % n;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let actual = 0, delante = false, irA = () => {}, girar = () => {}, estampar = () => {};
const nombre = () => iNom.value.trim().toUpperCase(), numero = () => iNum.value.trim();

function enlaces() {
  const c = CAM[actual], n = nombre(), k = numero();
  const t = 'Hola, quiero la camiseta de fútbol ' + c[1] + ' para mi equipo' + (n || k ? ', por ejemplo con' + (n ? ' el nombre ' + n : '') + (n && k ? ' y' : '') + (k ? ' el número ' + k : '') : '') + '.';
  $('[data-ve-pedir]').href = 'https://wa.me/34692640543?text=' + encodeURIComponent(t);
  $('[data-ve-ver]').href = 'producto/' + c[2] + '.html';
}
function pinta(i) {
  i = mod(i, N); if (i === actual) return; actual = i;
  $('[data-ve-titulo]').textContent = CAM[i][1]; enlaces();
}
iNom.addEventListener('input', () => { enlaces(); estampar(); });
iNum.addEventListener('input', () => { iNum.value = iNum.value.replace(/\D/g, ''); enlaces(); estampar(); });
raiz.querySelectorAll('[data-ve-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.vePaso)));
bGira.addEventListener('click', () => { delante = !delante; bGira.textContent = delante ? 'Ver la espalda' : 'Ver por delante'; girar(); });
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
enlaces();

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; $('[data-ve-foto]').hidden = false; bGira.style.display = 'none';
  $('[data-ve-ayuda]').textContent = 'Elige camiseta, escribe un nombre y un número y pídela con lo tuyo en la espalda.';
  irA = d => { pinta(actual + d); $('[data-ve-espalda]').src = 'assets/pieza3d/' + CAM[actual][0] + '-e.webp'; $('[data-ve-delante]').src = 'assets/pieza3d/' + CAM[actual][0] + '-d.webp'; };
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#121110'); S.fog = new T.Fog('#121110', 9, 17);
  const cam = new T.PerspectiveCamera(29, 1, .1, 40);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  S.add(new T.HemisphereLight('#fff3e2', '#2b241d', .85));
  const foco = new T.SpotLight('#fff1dc', 150, 22, .62, .8, 1.8);
  foco.position.set(-2.6, 6.2, 7); foco.target.position.set(.1, 1.2, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(1536, 1536); foco.shadow.camera.near = 3; foco.shadow.camera.far = 14; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 6;
  S.add(foco, foco.target);

  // materiales
  const roble = (w, h, tono) => lienzo(w, h, (g) => {
    g.fillStyle = `hsl(${tono},44%,42%)`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * 1.3; i++) {
      const x = azar() * w, a = 3 + azar() * 9, f = azar() * 6;
      g.strokeStyle = azar() > .5 ? `rgba(70,38,14,${.04 + azar() * .13})` : `rgba(240,196,136,${.03 + azar() * .1})`; g.lineWidth = .6 + azar() * 1.8;
      g.beginPath(); for (let y = 0; y <= h; y += h / 16) g.lineTo(x + Math.sin(y / h * 4 + f) * a, y); g.stroke();
    }
  });
  const D = 2.08, FON = -.92;
  // fondo de la taquilla: listones de roble bañados desde arriba por la tira de luz
  const vetas = roble(1024, 1024, 28);
  const fondo = tex(lienzo(1024, 1280, (g, w, h) => {
    g.drawImage(vetas, 0, 0, w, h); const n = 14, a = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = `rgba(30,14,4,${azar() * .16})`; g.fillRect(i * a, 0, a, h); g.fillStyle = 'rgba(14,6,2,.9)'; g.fillRect(i * a, 0, 7, h); g.fillStyle = 'rgba(255,226,180,.3)'; g.fillRect(i * a + 7, 0, 3, h); }
    const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(8,4,2,.72)'); s.addColorStop(.2, 'rgba(8,4,2,.1)'); s.addColorStop(.8, 'rgba(8,4,2,.1)'); s.addColorStop(1, 'rgba(8,4,2,.72)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,214,150,.42)'); v.addColorStop(.2, 'rgba(255,200,130,.1)'); v.addColorStop(.5, 'rgba(8,4,2,.22)'); v.addColorStop(1, 'rgba(8,4,2,.78)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  }));
  const mFondo = new T.MeshStandardMaterial({ map: fondo, roughness: .7, emissive: '#ffffff', emissiveMap: fondo, emissiveIntensity: .3 });
  const vetasT = tex(vetas, .4, .8); vetasT.wrapS = vetasT.wrapT = T.MirroredRepeatWrapping;
  const mRoble = new T.MeshStandardMaterial({ map: vetasT, roughness: .5 });
  const mNegro = new T.MeshStandardMaterial({ color: '#232120', roughness: .55 });
  const mPiel = new T.MeshStandardMaterial({ color: '#1b1a1a', roughness: .42 });
  const mCromo = new T.MeshStandardMaterial({ color: '#d5d8da', roughness: .25, metalness: .45, emissive: '#5a5c5e', emissiveIntensity: .35 });
  const mLuz = new T.MeshBasicMaterial({ color: '#ffe3ae', toneMapped: false });

  const caja = (w, h, p, rad = .02) => { // caja con cantos vivos matados
    const f = new T.Shape(), x = w / 2 - rad, y = h / 2 - rad; f.moveTo(-x, -y - rad); f.lineTo(x, -y - rad); f.absarc(x, -y, rad, -Math.PI / 2, 0); f.lineTo(x + rad, y); f.absarc(x, y, rad, 0, Math.PI / 2); f.lineTo(-x, y + rad); f.absarc(-x, y, rad, Math.PI / 2, Math.PI); f.lineTo(-x - rad, -y); f.absarc(-x, -y, rad, Math.PI, Math.PI * 1.5);
    const b = Math.min(rad, p / 3), g = new T.ExtrudeGeometry(f, { depth: p - 2 * b, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(p - 2 * b) / 2); return g;
  };
  // luz de la tira que cae sobre las paredes de la taquilla, ya pintada
  const pared = tex(lienzo(256, 512, (g, w, h) => { g.drawImage(vetas, 0, 0, 400, 1024, 0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,214,150,.4)'); v.addColorStop(.25, 'rgba(10,5,2,.05)'); v.addColorStop(1, 'rgba(10,5,2,.7)'); g.fillStyle = v; g.fillRect(0, 0, w, h); }));
  const mPared = new T.MeshStandardMaterial({ map: pared, roughness: .6, emissive: '#fff', emissiveMap: pared, emissiveIntensity: .16 });

  const G = { fondo: new T.PlaneGeometry(D, 2.4), lado: caja(.085, 3.2, 1, .015), dentro: new T.PlaneGeometry(.92, 2.3), alto: caja(D - .1, .56, .96, .02), balda: caja(D - .1, .05, .92, .012), tira: new T.BoxGeometry(D - .24, .018, .03),
    banco: caja(D, .09, 1.42, .015), cojin: caja(D - .16, .13, 1.2, .055), bajo: caja(D - .1, .34, 1.12, .015), barra: new T.CylinderGeometry(.022, .022, 1, 16).rotateX(Math.PI / 2).translate(0, 0, .5), tope: new T.SphereGeometry(.036, 18, 12), placa: new T.PlaneGeometry(1.5, .3), escudo: new T.PlaneGeometry(.3, .309) };
  const carga = new T.TextureLoader(), url = n => new URL('./' + n, import.meta.url).href;
  const foto = async n => { const t = await carga.loadAsync(url(n)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; };
  const [emb, hD, hE, ...fs] = await Promise.all([foto('emblema.png'), carga.loadAsync(url('vol-d.png')), carga.loadAsync(url('vol-e.png')), ...CAM.map(c => foto(c[0] + '-d.webp')), ...CAM.map(c => foto(c[0] + '-e.webp')),]);
  await Promise.all([document.fonts.load("700 100px 'Barlow Condensed'", 'TU NOMBRE 10'), document.fonts.load("900 100px 'Inter'", 'Á')]).catch(() => {});
  const fD = fs.slice(0, N), fE = fs.slice(N);

  // estampación: el nombre y el número sobre la foto de la espalda, donde van en sus camisetas
  const espaldas = CAM.map((c, i) => {
    const im = fE[i].image, cv = lienzo(im.width, im.height, () => {}), t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return { cv, t, im, tinta: c[3] };
  });
  function estampa(e) {
    const g = e.cv.getContext('2d'), w = e.cv.width, h = e.cv.height, X = w * .4995; g.clearRect(0, 0, w, h); g.drawImage(e.im, 0, 0);
    const pon = (txt, tam, y, max) => {
      g.font = `700 ${tam}px 'Barlow Condensed','Arial Narrow',sans-serif`; const m = g.measureText(txt).width, k = Math.min(1, max / m);
      g.save(); g.translate(X, y); g.scale(k, 1); g.fillText(txt, 0, 0); g.restore();
    };
    g.textAlign = 'center'; g.fillStyle = e.tinta; g.globalAlpha = .955; g.globalCompositeOperation = 'source-atop';
    pon(nombre() || 'TU NOMBRE', h * .087, h * .226, w * .5); pon(numero() || '10', h * .425, h * .57, w * .5);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; e.t.needsUpdate = true;
  }
  espaldas.forEach(estampa);

  // la prenda: dos caras con volumen que se cierran en la costura
  const uT = { value: 0 }, HC = 1.86;
  const VS = `uniform sampler2D uH;uniform float uV,uAire,uT,uLado;varying vec2 vU;varying vec3 vN;varying vec3 vP;
    vec3 tela(vec2 u){float k=1.-u.y;vec3 p=vec3((u.x-.5)*AN,(u.y-1.)*AL,texture2D(uH,u).r*.235);
      p.z+=p.z*.10*sin(u.x*21.+sin(u.y*7.)*1.6)*k;
      float x=p.x*uLado;p.x-=uLado*uV*k*k*.16;p.z+=uLado*uAire*k*k*(sin(uT*1.3+x*2.)*.022+uV*x*.12);return p;}
    void main(){vU=uv;vec3 p=tela(uv);float e=.012;vec3 a=tela(uv+vec2(e,0.))-tela(uv-vec2(e,0.)),b=tela(uv+vec2(0.,e))-tela(uv-vec2(0.,e));
      vN=normalize(mat3(modelMatrix)*cross(a,b));vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FS = `uniform sampler2D uM;uniform float uLuz;varying vec2 vU;varying vec3 vN;varying vec3 vP;
    void main(){vec4 c=texture2D(uM,vU);float a=clamp((c.a-.5)/max(fwidth(c.a),.0001)+.5,0.,1.);if(a<.02)discard;
      vec3 n=normalize(vN);vec3 col=c.rgb;
      if(!gl_FrontFacing){col=col*.7;n=-n;}
      float l=.70+.36*max(dot(n,normalize(vec3(-.38,.55,.74))),0.);l+=.10*pow(1.-abs(n.z),2.)*max(n.y+.4,0.);
      col*=l*uLuz*vec3(1.,.985,.96);
      gl_FragColor=vec4(col,a);
      #include <colorspace_fragment>
    }`;
  const ESC = HC / 1339, medidas = [[1157 * ESC, HC, 0], [1148 * ESC, 1313 * ESC, -9 * ESC]];
  const gCara = medidas.map(() => new T.PlaneGeometry(1, 1, 90, 104));
  const perchaM = new T.MeshStandardMaterial({ color: '#c08a4e', roughness: .5 });
  const gGancho = new T.TubeGeometry(new T.CatmullRomCurve3([[0, -.2, 0], [0, .02, 0], [.012, .075, 0], [.062, .12, 0], [.058, .19, 0], [0, .222, 0], [-.055, .19, 0]].map(p => new T.Vector3(...p))), 40, .0105, 10);
  function prenda(i) {
    const g = new T.Group(), uV = { value: 0 }, uLuz = { value: 1 }, uAire = { value: 1 };
    [[fD[i], hD, 1], [espaldas[i].t, hE, -1]].forEach(([m, h, lado], k) => {
      const [an, al, y] = medidas[k];
      const mat = new T.ShaderMaterial({ uniforms: { uM: { value: m }, uH: { value: h }, uV, uLuz, uAire, uT, uLado: { value: lado } }, defines: { AN: an.toFixed(4), AL: al.toFixed(4) }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, alphaToCoverage: true, toneMapped: false });
      const c = new T.Mesh(gCara[k], mat); c.frustumCulled = false; c.castShadow = false; c.position.y = y; if (lado < 0) c.rotation.y = Math.PI; g.add(c);
    });
    // la sombra la da una silueta plana con la misma foto
    const gs = new T.PlaneGeometry(medidas[0][0], HC); gs.translate(0, -HC / 2, 0);
    const s = new T.Mesh(gs, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide })); s.castShadow = true;
    s.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fD[i], alphaTest: .5, side: T.DoubleSide }); g.add(s);
    const gancho = new T.Mesh(gGancho, mCromo); gancho.rotation.y = Math.PI / 2; gancho.position.y = -.01; g.add(gancho);
    return { g, uV, uLuz, uAire };
  }

  const placas = CAM.map(c => tex(lienzo(1024, 205, (g, w, h) => {
    g.fillStyle = '#ffbc13'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '-4px'; g.font = "900 128px 'Inter','Arial Black',sans-serif"; g.fillText(c[1].toUpperCase(), w / 2, h / 2 + 8, w * .94);
  })));
  const mEmb = new T.MeshBasicMaterial({ map: emb, transparent: true, opacity: .8, color: '#b98a16', depthWrite: false });

  // diez taquillas que dan la vuelta: el vestuario no se acaba
  const TOTAL = N * 2, YB = 2.56;
  const mete = (p, g, m, x, y, z, som = true) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.receiveShadow = true; k.castShadow = som; p.add(k); return k; };
  const taquillas = Array.from({ length: TOTAL }, (_, i) => {
    const g = new T.Group(); S.add(g);
    mete(g, G.fondo, mFondo, 0, 1.6, FON, false); mete(g, G.lado, mNegro, -D / 2, 1.6, FON + .5);
    const a = mete(g, G.dentro, mPared, -D / 2 + .052, 1.62, FON + .46, false); a.rotation.y = Math.PI / 2;
    const b = mete(g, G.dentro, mPared, D / 2 - .052, 1.62, FON + .46, false); b.rotation.y = -Math.PI / 2;
    mete(g, G.alto, mRoble, 0, 3.02, FON + .5); mete(g, G.balda, mNegro, 0, 2.71, FON + .48);
    mete(g, G.tira, mLuz, 0, 2.677, FON + .1, false); mete(g, G.tira, mLuz, 0, 2.677, FON + .9, false);
    mete(g, G.banco, mNegro, 0, .4, FON + .7); mete(g, G.cojin, mPiel, 0, .5, FON + .74); mete(g, G.bajo, mRoble, 0, .19, FON + .55);
    const e = mete(g, G.escudo, mEmb, .62, .57, FON + 1.02, false); e.rotation.x = -Math.PI / 2;
    const pl = mete(g, G.placa, new T.MeshBasicMaterial({ map: placas[i % N], transparent: true, toneMapped: false }), 0, 2.93, FON + 1.0, false); pl.renderOrder = 2;
    const barra = mete(g, G.barra, mCromo, 0, YB, FON + .02), tope = mete(g, G.tope, mCromo, 0, YB, 0);
    const p = prenda(i % N); g.add(p.g); return { g, barra, tope, p, gira: 0, bal: 0, vb: 0 };
  });

  // suelo de caucho y techo oscuro
  const suelo = new T.Mesh(new T.PlaneGeometry(40, 14), new T.MeshStandardMaterial({ roughness: .62, map: tex(lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#3b3835'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(255,188,19,.5)', 'rgba(255,255,255,.16)', 'rgba(0,0,0,.3)', 'rgba(0,0,0,.3)', 'rgba(255,255,255,.1)'][azar() * 5 | 0]; const s = .8 + azar() * 2; g.fillRect(azar() * w, azar() * h, s, s); }
  }), 14, 5) })); suelo.rotation.x = -Math.PI / 2; suelo.position.z = 5; suelo.receiveShadow = true; S.add(suelo);

  // el balón rueda por el suelo al ritmo del paseo
  const RB = .2, fi = (1 + Math.sqrt(5)) / 2, pen = [], hex = [], uni = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  for (const s of [-1, 1]) for (const q of [-1, 1]) { pen.push(uni(0, s, q * fi), uni(s, q * fi, 0), uni(q * fi, 0, s)); hex.push(uni(0, s / fi, q * fi), uni(s / fi, q * fi, 0), uni(q * fi, 0, s / fi)); for (const w of [-1, 1]) hex.push(uni(s, q, w)); }
  const cuero = tex(lienzo(1024, 512, (g, w, h) => {
    const d = g.createImageData(w, h); let o = 0;
    for (let y = 0; y < h; y++) { const la = (.5 - y / h) * Math.PI, cy = Math.cos(la), sy = Math.sin(la);
      for (let x = 0; x < w; x++) { const lo = x / w * 2 * Math.PI, a = -Math.cos(lo) * cy, b = Math.sin(lo) * cy; let m1 = -2, m2 = -2, ne = 0;
        for (let k = 0; k < 32; k++) { const v = k < 12 ? pen[k] : hex[k - 12], p = v[0] * a + v[1] * sy + v[2] * b - (k < 12 ? .008 : 0); if (p > m1) { m2 = m1; m1 = p; ne = k < 12; } else if (p > m2) m2 = p; }
        const c = Math.min(1, (m1 - m2) / .022), u = (ne ? 26 : 240) * (.35 + .65 * c) + (ne ? 20 * (1 - c) : 0); d.data[o++] = u; d.data[o++] = u; d.data[o++] = ne ? u : u * .985; d.data[o++] = 255; } }
    g.putImageData(d, 0, 0);
  }));
  const balon = new T.Mesh(new T.SphereGeometry(RB, 48, 32), new T.MeshStandardMaterial({ map: cuero, roughness: .42 })); balon.castShadow = true; balon.position.set(1.32, RB, 1.75); S.add(balon);
  const mancha = new T.Mesh(new T.PlaneGeometry(.75, .75), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(lienzo(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })) }));
  mancha.rotation.x = -Math.PI / 2; mancha.position.set(1.32, .006, 1.75); S.add(mancha);
  const ejeZ = new T.Vector3(0, 0, 1), qGiro = new T.Quaternion(), qBase = new T.Quaternion().setFromEuler(new T.Euler(.5, .4, 0));

  // recorrido: s es la taquilla que tenemos delante
  let s = 0, meta = 0, vel = 0, cara = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, lento = false;
  function coloca(dt) {
    const q = quieto();
    taquillas.forEach((t, i) => {
      let d = mod(i - s + TOTAL / 2, TOTAL) - TOTAL / 2; t.g.position.x = d * D; t.g.visible = Math.abs(d) < 3.6; if (!t.g.visible) return;
      const a = Math.abs(d), sal = suave(.92, .12, a), z = -.36 + sal * 1.5;
      // sale de la taquilla mirando al frente y, ya fuera, se da la vuelta para enseñar la espalda
      const vuelta = suave(.62, .06, a), sg = d > 0 ? 1 : -1;
      const g = t.p.g; g.position.set(0, YB - .215, z);
      g.rotation.y = Math.PI * vuelta * sg * (1 - cara) + (vuelta * .2) - (1 - sal) * sg * .1;
      t.barra.scale.z = z - FON + .02; t.tope.position.z = z + .03;
      if (dt) { t.vb += (-t.bal * 30 - t.vb * 2.4 + vel * 2.6 + (lento ? 0 : Math.sin(reloj * 1.1 + i) * .05)) * dt; t.bal += t.vb * dt; } if (q) t.bal = t.vb = 0;
      g.rotation.z = Math.max(-.2, Math.min(.2, t.bal)) * (Math.cos(g.rotation.y) < 0 ? 1 : 1);
      t.p.uV.value = q ? 0 : Math.max(-1, Math.min(1, vel * .7)) * (Math.cos(g.rotation.y)); t.p.uAire.value = q ? 0 : .4 + sal * .6; t.p.uLuz.value = .62 + .42 * sal;
    });
    qGiro.setFromAxisAngle(ejeZ, -s * D / RB); balon.quaternion.copy(qGiro).multiply(qBase);
    pinta(Math.round(s));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; movil = innerWidth <= 860;
    cam.fov = movil ? 30 : 29; cam.position.set(movil ? 0 : .25, 1.72, movil ? 6.35 : 7.0); cam.lookAt(movil ? 0 : .05, movil ? 1.56 : 1.65, 0);
    balon.position.x = mancha.position.x = movil ? .66 : 1.22; balon.position.z = mancha.position.z = movil ? .8 : .78;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(0); r.shadowMap.needsUpdate = true; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = s; antes = ms; mideRitmo(real); if (!q) reloj += dt;
    if (q) s = meta; else s += (meta - s) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.6))); if (Math.abs(meta - s) < .0003) s = meta;
    const c = delante ? 1 : 0; if (q) cara = c; else cara += (c - cara) * (1 - Math.exp(-dt * 5)); if (Math.abs(c - cara) < .001) cara = c;
    const v = q ? 0 : Math.max(-1.6, Math.min(1.6, (s - previo) / dt)); vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .001) vel = 0;
    uT.value = reloj; for (let k = 0, n = Math.ceil(dt / .02); k < n; k++) coloca(dt / n);
    r.render(S, cam);
    if (!q || s !== meta || cara !== c) despierta(); else antes = 0;
  }
  // si el equipo va justo se quitan sombras vivas y algo de resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(t) {
    if (lento) return; if (arranque < 2) { arranque += t; return; } sR += t; if (++nR < 14) return;
    if (sR / nR > .036) { lento = true; foco.shadow.mapSize.set(768, 768); if (foco.shadow.map) { foco.shadow.map.dispose(); foco.shadow.map = null; } r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };
  girar = despierta;
  let espera = 0; estampar = () => { clearTimeout(espera); espera = setTimeout(() => { espaldas.forEach(estampa); if (delante) bGira.click(); despierta(); }, 60); };

  // arrastre con ratón y con dedo; un toque en otra camiseta la trae y en la de delante abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const paso = () => Math.min(430, Math.max(230, escena.clientWidth * .3));
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = s;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / paso(); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(), cx = b.width * (movil ? .5 : .67), d = Math.round((e.clientX - b.left - cx) / (b.width * (movil ? .55 : .27)));
      if (!d && Math.abs(m0 - Math.round(m0)) < .1) { location.href = 'producto/' + CAM[actual][2] + '.html'; return; }
      meta = Math.round(m0) + d;
    } else {
      const dx = e.clientX - x0, imp = performance.now() - ut < 90 && !quieto() ? Math.max(-.6, Math.min(.6, -vx * .5)) : 0;
      let f = Math.round(meta + imp); if (f === Math.round(m0) && Math.abs(dx) > 45) f -= Math.sign(dx); meta = f;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) s = -1.6; // al llegar, un par de pasos por el vestuario
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
