// Un caballete en el taller: el pincel sigue al dedo y va sacando el cuadro del boceto a lápiz.
// Los cuadros son las fotos reales de su web; el boceto son los contornos de cada foto. Solo el taller está modelado.
const CUADROS = [
  { f: 'guitarra', s: 'cuadro-la-guitarra', n: 'La guitarra', p: 900 / 1139 },
  { f: 'frida', s: 'frida-kahlo', n: 'Frida Kahlo', p: 900 / 1368 },
  { f: 'cebra', s: 'entras-disfrutas-tu-pones-el-precio', n: 'La cebra', p: 900 / 1125 }
];
const raiz = document.querySelector('[data-cb]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; nada se mueve por su cuenta, pero lo que se toca va suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image && !v.isRenderTargetTexture) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t);
let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
let actual = 0, irA = i => pinta(i), pincelada = () => {}, termina = () => {};

function pinta(i) {
  actual = i; const c = CUADROS[i];
  q$('[data-cb-nombre]').textContent = c.n; q$('[data-cb-ver]').href = 'producto/' + c.s + '.html';
  raiz.querySelectorAll('[data-cb-ir]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (!q$('[data-cb-foto]').hidden) { const m = q$('[data-cb-img]'); m.src = 'assets/pieza3d/c-' + c.f + '.webp'; m.alt = 'Cuadro ' + c.n; }
}
raiz.querySelectorAll('[data-cb-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.cbIr)));
q$('[data-cb-fin]').addEventListener('click', () => termina());
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pincelada(d); } });

function sinWebgl() {
  escena.style.display = 'none'; q$('[data-cb-foto]').hidden = false; q$('[data-cb-fin]').hidden = true; irA = pinta; pinta(actual);
  q$('[data-cb-guia]').textContent = 'Elige un cuadro. En el evento lo pintas tú, en unas dos horas y con Luis Sanz al lado.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1.5, 30); S.background = new T.Color('#0a1a4d');
  const tex = (c, rx = 1, ry = 1, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const std = o => new T.MeshStandardMaterial(o);
  const malla = (g, m, x = 0, y = 0, z = 0, padre = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };

  await respira();
  // luces: un foco cálido sobre el caballete, bombillas y un relleno azulado
  S.add(new T.HemisphereLight('#c9d6ff', '#4a2f1c', .95));
  const foco = new T.SpotLight('#ffdcae', 150, 18, .56, .75, 1.75); foco.position.set(-2.7, 4.7, 4.6); foco.target.position.set(.35, 1, -.3); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 2; foco.shadow.camera.far = 13; foco.shadow.bias = -.0004; foco.shadow.normalBias = .02; foco.shadow.radius = 6; S.add(foco, foco.target);

  // pared de ladrillo pintada con el azul de su logo
  const ZP = -2.3, dib = { l: [] };
  { const n = 14, m = 11, W = 2048, H = 1024, a = W / n, b = H / m * 1; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) dib.l.push([(i + (j % 2) * .5) * a, j * b, a, b, azar(), azar()]); }
  const ladrillos = (fondo, tono) => lienzo(2048, 1024, (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    for (const [x, y, a, b, u, v] of dib.l) for (const ox of [0, -W]) { g.fillStyle = tono(u, v); g.beginPath(); g.roundRect(x + ox + 5, y + 5, a - 10, b - 10, 7 + v * 7); g.fill(); }
  });
  const pared = ladrillos('#132a6c', (u, v) => `hsl(${223 + u * 7},${62 + v * 12}%,${27 + u * 8}%)`), relieve = ladrillos('#2c2c2c', u => { const k = 150 + u * 70 | 0; return `rgb(${k},${k},${k})`; });
  for (const [c, f] of [[pared, .11], [relieve, .22]]) { const g = c.getContext('2d'); for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .62 ? `rgba(150,170,255,${azar() * f})` : `rgba(0,0,20,${azar() * f * 1.5})`; const s = 1 + azar() * 4; g.fillRect(azar() * 2048, azar() * 1024, s, s * .8); } }
  await respira();
  const muro = malla(new T.PlaneGeometry(13, 5.2), std({ map: tex(pared, 3.7, 3), bumpMap: tex(relieve, 3.7, 3, false), bumpScale: 3.4, roughness: .8 }), 0, 2.6, ZP); muro.castShadow = false;

  await respira();
  // suelo de tablas
  const tarima = lienzo(2048, 1024, (g, w, h) => {
    const n = 9, a = h / n;
    for (let i = 0; i < n; i++) { let x = -azar() * 700; while (x < w) { const l = 700 + azar() * 600; g.fillStyle = `hsl(${24 + azar() * 6},${42 + azar() * 8}%,${29 + azar() * 9}%)`; g.fillRect(x, i * a, l, a);
      for (let k = 0; k < 20; k++) { const y = i * a + azar() * a; g.strokeStyle = `rgba(${azar() > .5 ? '35,14,4' : '222,160,96'},${.05 + azar() * .1})`; g.lineWidth = .8 + azar() * 2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + azar() * 9 - 4, x + l * .6, y + azar() * 9 - 4, x + l, y); g.stroke(); }
      g.fillStyle = 'rgba(12,5,2,.8)'; g.fillRect(x + l - 2, i * a, 4, a); x += l; } g.fillStyle = 'rgba(12,5,2,.8)'; g.fillRect(0, i * a, w, 4); }
  });
  const suelo = malla(new T.PlaneGeometry(13, 8), std({ map: tex(tarima, 3.2, 3.4), roughness: .5 }), 0, 0, 1.6); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false;
  const zocalo = malla(new T.BoxGeometry(13, .16, .05), std({ color: '#0d2260', roughness: .6 }), 0, .08, ZP + .03); zocalo.castShadow = false;
  // manchas de pintura en el suelo, bajo el caballete
  const manchas = tex(lienzo(1024, 512, (g, w, h) => { for (let i = 0; i < 90; i++) { const x = w / 2 + (azar() + azar() - 1) * w * .48, y = h / 2 + (azar() + azar() - 1) * h * .46, s = 1.5 + azar() ** 3 * 13; g.fillStyle = ['#1f8fff', '#2b50ff', '#f3f3ef', '#eea260', '#e2566f', '#f4c94a'][azar() * 6 | 0]; g.beginPath(); g.ellipse(x, y, s * 1.2, s, azar() * 3, 0, 7); g.fill(); } }));
  const gotas = malla(new T.PlaneGeometry(2.6, 1.3), std({ map: manchas, transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -2 }), .1, .003, .45); gotas.rotation.x = -Math.PI / 2; gotas.castShadow = false;

  await respira();
  // caballetes de madera, como los que lleva a los eventos
  const veta = lienzo(256, 1024, (g, w, h) => { g.fillStyle = '#d3a469'; g.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { const x = azar() * w; g.strokeStyle = azar() > .45 ? `rgba(120,70,28,${.06 + azar() * .17})` : `rgba(255,226,178,${.08 + azar() * .14})`; g.lineWidth = .7 + azar() * 2.6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + entre(-14, 14), h * .33, x + entre(-14, 14), h * .66, x + entre(-8, 8), h); g.stroke(); } });
  const madera = std({ map: tex(veta), roughness: .55 }), laton = std({ color: '#d6b06a', roughness: .32, metalness: .8 }), negro = std({ color: '#15161c', roughness: .85 });
  const palo = (a, b, gx, gz, padre) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), o = malla(new T.BoxGeometry(gx, d.length(), gz), madera, 0, 0, 0, padre); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; };
  const INC = -.1, YB = .72, ALTO = 1.5;
  function caballete(x, z, giro) {
    const G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = giro; S.add(G);
    palo([-.62, 0, .17], [-.07, 2.32, -.17], .055, .04, G); palo([.62, 0, .17], [.07, 2.32, -.17], .055, .04, G); palo([0, 0, -.92], [0, 2.26, -.22], .055, .04, G);
    palo([-.5, .46, .13], [.5, .46, .13], .045, .035, G);
    const I = new T.Group(); I.position.set(0, YB, .2); I.rotation.x = INC; G.add(I);
    malla(new T.BoxGeometry(.075, 1.86, .035), madera, 0, .8, -.075, I); malla(new T.BoxGeometry(1.02, .05, .19), madera, 0, -.03, -.005, I); malla(new T.BoxGeometry(1.02, .035, .02), madera, 0, -.005, .08, I);
    malla(new T.BoxGeometry(.17, .07, .1), madera, 0, ALTO + .045, .0, I);
    for (const y of [-.03, ALTO + .045]) { const t = malla(new T.CylinderGeometry(.022, .022, .05, 20), laton, y > 0 ? .12 : .32, y, y > 0 ? .02 : .11, I); t.rotation.x = Math.PI / 2; }
    const V = new T.Group(); I.add(V); return { G, I, V };
  }
  const A = caballete(0, 0, 0), B = caballete(1.62, -1.05, -.36);

  await respira();
  // los tres cuadros: foto, boceto y una máscara donde se va pintando
  const carga = new T.TextureLoader(), trae = f => carga.loadAsync(new URL('./' + f + '.webp', import.meta.url).href);
  const [fotos, bocetos] = await Promise.all([Promise.all(CUADROS.map(c => trae('c-' + c.f))), Promise.all(CUADROS.map(c => trae('b-' + c.f)))]);
  const GX = 18, GY = 24;
  CUADROS.forEach((c, i) => {
    fotos[i].colorSpace = T.SRGBColorSpace; fotos[i].anisotropy = bocetos[i].anisotropy = ani;
    c.w = ALTO * c.p; c.todo = 0; c.celdas = new Uint8Array(GX * GY); c.n0 = 0;
    c.rt = new T.WebGLRenderTarget(768, Math.round(768 / c.p), { format: T.RedFormat, type: T.UnsignedByteType, depthBuffer: false });
    const m = lienzo(36, 48, (g, w, h) => g.drawImage(fotos[i].image, 0, 0, w, h)); c.px = m.getContext('2d').getImageData(0, 0, 36, 48).data;
  });
  const uPin = { value: new T.Vector3(0, 0, 1) };
  const matCuadro = (i, hecho) => new T.ShaderMaterial({
    uniforms: { uFoto: { value: fotos[i] }, uBoceto: { value: bocetos[i] }, uMasc: { value: CUADROS[i].rt.texture }, uTodo: { value: hecho ? 1 : 0 }, uTam: { value: new T.Vector2(CUADROS[i].w, ALTO) }, uPin: hecho ? { value: new T.Vector3(9, 9, 1) } : uPin, uLuz: { value: hecho ? .8 : 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform sampler2D uFoto,uBoceto,uMasc;uniform float uTodo,uLuz;uniform vec2 uTam;uniform vec3 uPin;
      float mk(vec2 u){return max(texture2D(uMasc,u).r,uTodo);}
      float alt(vec2 u){float m=mk(u);return smoothstep(.1,.75,m)*.7+m*.5*(1.-uTodo)+dot(texture2D(uFoto,u).rgb,vec3(.35))*.55*smoothstep(.3,.7,m);}
      void main(){
        vec2 e=vec2(.0032/uTam.x*uTam.y,.0032)*.6;float m=mk(vUv);
        float trama=sin(vUv.x*uTam.x*560.)*sin(vUv.y*uTam.y*560.);
        vec3 tela=vec3(.83,.815,.78)*(1.+trama*.028);
        float lap=texture2D(uBoceto,vUv).r;vec3 c=mix(tela,vec3(.10,.11,.15),lap*.62);
        vec3 base=texture2D(uFoto,vUv,4.4).rgb,foto=texture2D(uFoto,vUv).rgb;
        c=mix(c,base,smoothstep(.16,.36,m)*.94);c=mix(c,foto,smoothstep(.44,.74,m));
        float h=alt(vUv),hx=alt(vUv+vec2(e.x,0.))-h,hy=alt(vUv+vec2(0.,e.y))-h;
        vec3 n=normalize(vec3(-hx*.62,-hy*.62,1.));vec3 L=normalize(vec3(-.5,.62,.75));
        float moja=smoothstep(.2,.5,m)*(1.-uTodo*.6);
        c*=(.72+.36*dot(n,L)/L.z*.78)*uLuz;
        c+=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),46.)*.05*moja;
        c*=mix(1.07,.88,distance(vUv,vec2(.3,.78)));
        vec2 d=(vUv-.5)*uTam-uPin.xy-vec2(.05,-.07)*(1.+uPin.z*2.2);float a=.62;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
        float som=exp(-dot(d/vec2(.05+uPin.z*.05,.03+uPin.z*.05),d/vec2(.05+uPin.z*.05,.03+uPin.z*.05)))+.7*smoothstep(-.04,.03,d.x)*exp(-pow(abs(d.y)/max(.022+d.x*.09+uPin.z*.03,.004),2.))*exp(-max(d.x,0.)*2.6);
        c*=1.-min(som,1.)*.42*(1.-uPin.z*.45);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const bastidor = std({ color: '#e9e5da', roughness: .95 });
  const cuelga = (V, hecho) => CUADROS.map((c, i) => { const G = new T.Group(); G.visible = i === 0; V.add(G); malla(new T.BoxGeometry(c.w, ALTO, .045), bastidor, 0, ALTO / 2, 0, G); const p = new T.Mesh(new T.PlaneGeometry(c.w, ALTO), matCuadro(i, hecho)); p.position.set(0, ALTO / 2, .0236); G.add(p); return { G, p }; });
  const mios = cuelga(A.V, false), modelo = cuelga(B.V, true);

  await respira();
  // la pincelada: huellas con cerdas que se van sumando en la máscara
  const NH = 160, gH = new T.InstancedBufferGeometry(); { const q = new T.PlaneGeometry(2, 2); gH.index = q.index; gH.setAttribute('position', q.attributes.position); }
  const hA = new T.InstancedBufferAttribute(new Float32Array(NH * 4), 4), hB = new T.InstancedBufferAttribute(new Float32Array(NH * 2), 2); hA.setUsage(T.DynamicDrawUsage); hB.setUsage(T.DynamicDrawUsage); gH.setAttribute('hA', hA); gH.setAttribute('hB', hB);
  const mH = new T.ShaderMaterial({
    uniforms: { uTam: { value: new T.Vector2(1, 1) } }, depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false,
    vertexShader: 'attribute vec4 hA;attribute vec2 hB;uniform vec2 uTam;varying vec2 vP;varying vec2 vS;void main(){vP=position.xy;vS=vec2(hA.w,hB.y);vec2 q=position.xy*vec2(hB.x*.34,hB.x*.5);float c=cos(hA.z),s=sin(hA.z);q=mat2(c,s,-s,c)*q+hA.xy;gl_Position=vec4(q/(uTam*.5),0.,1.);}',
    fragmentShader: `varying vec2 vP;varying vec2 vS;
      float hz(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
      float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
      void main(){
        float s=vS.x+vP.x*.05;float cer=nz(vec2(vP.y*17.+vS.y,s*3.))*.6+nz(vec2(vP.y*44.+vS.y*2.,s*7.))*.4;
        float borde=smoothstep(1.,.72,abs(vP.y)+(nz(vec2(vP.y*9.,s*9.+vS.y))-.5)*.24);
        float largo=smoothstep(1.,.35,length(vec2(vP.x,vP.y*.62)));
        gl_FragColor=vec4(largo*borde*(.5+.8*cer),0.,0.,1.);
      }`
  });
  const sH = new T.Scene(), oH = new T.Mesh(gH, mH), camH = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); oH.frustumCulled = false; sH.add(oH);
  let nH = 0, recorrido = 0, tanda = 1.7;
  const ANCHO = .3;
  function vuelca(c) {
    if (!nH) return; gH.instanceCount = nH; hA.needsUpdate = hB.needsUpdate = true; mH.uniforms.uTam.value.set(c.w, ALTO);
    const auto = r.autoClear; r.autoClear = false; r.setRenderTarget(c.rt); r.render(sH, camH); r.setRenderTarget(null); r.autoClear = auto; nH = 0;
  }
  function huella(c, x0, y0, x1, y1) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-5) return; const ang = Math.atan2(y1 - y0, x1 - x0), n = Math.max(1, Math.ceil(L / .036));
    for (let k = 1; k <= n; k++) {
      if (nH >= NH) vuelca(c); const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
      hA.setXYZW(nH, x, y, ang, recorrido + L * k / n); hB.setXY(nH, ANCHO * (.96 + .08 * Math.sin((recorrido + L * k / n) * 9)), tanda); nH++;
      const cx = (x / c.w + .5) * GX, cy = (y / ALTO + .5) * GY, ax = ANCHO * .4 / c.w * GX, ay = ANCHO * .4 / ALTO * GY;
      for (let j = Math.max(0, Math.floor(cy - ay)); j <= Math.min(GY - 1, cy + ay); j++) for (let i = Math.max(0, Math.floor(cx - ax)); i <= Math.min(GX - 1, cx + ax); i++) if (!c.celdas[j * GX + i]) { c.celdas[j * GX + i] = 1; c.n0++; }
    }
    recorrido += L;
  }
  const hecho = c => c.n0 / (GX * GY);
  // de lado a lado y de arriba abajo, como se cubre un lienzo
  function zigzag(c, de, a) {
    const paso = ANCHO * .62, n = Math.ceil(ALTO / paso), pts = [];
    for (let k = Math.round(n * de); k < Math.round(n * a); k++) { const y = ALTO / 2 - (k + .5) * ALTO / n, d = k % 2 ? 1 : -1; for (let i = 0; i <= 10; i++) pts.push([d * (i / 5 - 1) * (c.w / 2 - .01), y + Math.sin(i / 10 * Math.PI) * .035]); }
    return pts;
  }
  const deGolpe = (c, pts) => { for (let k = 1; k < pts.length; k++) huella(c, ...pts[k - 1], ...pts[k]); vuelca(c); };
  for (const c of CUADROS) { r.setRenderTarget(c.rt); r.setClearColor(0, 1); r.clear(); r.setRenderTarget(null); }

  await respira();
  // pincel
  const pincel = new T.Group(), mPunta = std({ color: '#2a6cff', roughness: .4 });
  { const g = new T.Group(); pincel.add(g); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(.5, -.52, .7).normalize());
    const perfil = l => l.map(([x, y]) => new T.Vector2(x, y));
    const p = malla(new T.LatheGeometry(perfil([[0, 0], [.012, .008], [.03, .05], [.042, .1], [.04, .15]]), 24), mPunta, 0, 0, 0, g), q = malla(new T.LatheGeometry(perfil([[.04, .13], [.041, .155], [.034, .17]]), 24), std({ color: '#7a5534', roughness: .9 }), 0, 0, 0, g);
    p.scale.z = q.scale.z = .55; const f = malla(new T.LatheGeometry(perfil([[.036, .15], [.039, .155], [.037, .2], [.039, .205], [.036, .215], [.028, .3], [.024, .31]]), 28), std({ color: '#dfe3ea', roughness: .24, metalness: .9 }), 0, 0, 0, g); f.scale.z = .75;
    malla(new T.LatheGeometry(perfil([[.023, .3], [.03, .38], [.032, .46], [.024, .62], [.017, .85], [.013, 1.08], [.011, 1.14], [0, 1.15]]), 28), std({ color: '#1f55e8', roughness: .22, metalness: .05 }), 0, 0, 0, g);
    g.traverse(o => { o.castShadow = false; }); }
  A.I.add(pincel);

  await respira();
  // mesa auxiliar con lo que él pone en cada evento: plato de papel con pintura, botes, pinceles y la copa
  const M = new T.Group(); M.position.set(1.03, 0, .5); S.add(M); const YM = .58;
  malla(new T.CylinderGeometry(.4, .4, .035, 64), madera, 0, YM - .018, 0, M); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; palo([Math.cos(a) * .34, 0, Math.sin(a) * .34], [Math.cos(a) * .15, YM - .03, Math.sin(a) * .15], .04, .04, M); }
  const plato = malla(new T.LatheGeometry([[0, .004], [.13, .004], [.15, .012], [.19, .026], [.192, .022], [.15, .006]].map(p => new T.Vector2(...p)), 56), std({ color: '#f4f2ec', roughness: .8, side: T.DoubleSide }), -.12, YM, .13, M);
  const COL = ['#1f8fff', '#f4f3ee', '#17181d', '#e2566f', '#f4c94a', '#eea260'];
  COL.forEach((c, i) => { const a = i / 6 * 6.28 + .3, g = new T.SphereGeometry(.036, 24, 14), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), u = 1 + .22 * Math.sin(Math.atan2(z, x) * 3 + i * 2); p.setXYZ(k, x * u, Math.max(0, p.getY(k)) * (.45 + .2 * Math.sin(x * 90 + i)), z * u); } g.computeVertexNormals(); malla(g, std({ color: c, roughness: .22 }), -.12 + Math.cos(a) * .088, YM + .005, .13 + Math.sin(a) * .088, M); });
  const bote = (x, z, c) => { malla(new T.LatheGeometry([[0, 0], [.043, 0], [.047, .01], [.047, .16], [.042, .178], [.022, .186]].map(p => new T.Vector2(...p)), 32), std({ color: c, roughness: .34 }), x, YM, z, M); malla(new T.LatheGeometry([[.03, .18], [.03, .2], [.016, .208], [.006, .265], [0, .266]].map(p => new T.Vector2(...p)), 24), std({ color: '#f1efe8', roughness: .4 }), x, YM, z, M); };
  bote(.12, -.21, '#d62f35'); bote(.235, -.13, '#f2bf2d'); bote(.005, -.25, '#1f6bf0');
  const vidrio = new T.MeshPhysicalMaterial({ color: '#dfe9ff', roughness: .05, metalness: 0, transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false, clearcoat: 1 });
  const copa = malla(new T.LatheGeometry([[.062, 0], [.06, .004], [.01, .01], [.006, .03], [.006, .12], [.03, .145], [.056, .19], [.06, .235], [.05, .3]].map(p => new T.Vector2(...p)), 48), vidrio, .235, YM, .12, M); copa.castShadow = false;
  malla(new T.LatheGeometry([[0, .142], [.028, .146], [.052, .188], [.056, .212], [0, .212]].map(p => new T.Vector2(...p)), 40), std({ color: '#5b0f24', roughness: .15 }), .235, YM, .12, M);
  const tarro = malla(new T.CylinderGeometry(.058, .055, .15, 32, 1, true), std({ color: '#e8ebf2', roughness: .3, side: T.DoubleSide }), -.21, YM + .075, -.17, M);
  [[.1, .12, '#c4392f', .4], [-.16, .05, '#2a2c33', .44], [.02, -.16, '#d9a45f', .47], [-.05, .17, '#1f55e8', .41]].forEach(([dx, dz, c, l]) => { const g = new T.Group(); g.position.set(-.21, YM + .02, -.17); g.rotation.set(dz * 1.5, 0, -dx * 1.5); M.add(g); malla(new T.CylinderGeometry(.009, .006, l, 12), std({ color: c, roughness: .35 }), 0, l / 2, 0, g); malla(new T.CylinderGeometry(.012, .011, .06, 14), std({ color: '#d5d9e0', roughness: .25, metalness: .85 }), 0, l + .02, 0, g); malla(new T.LatheGeometry([[.012, 0], [.017, .035], [.003, .09]].map(p => new T.Vector2(...p)), 14), std({ color: '#5a3f2a', roughness: .9 }), 0, l + .05, 0, g); });

  await respira();
  // bombillas colgadas de cuerda
  const cuerda = std({ color: '#b08a55', roughness: 1 }), halo = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,.85)'); d.addColorStop(.2, 'rgba(255,186,104,.34)'); d.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const lamparas = [[-1.5, 2.72, -1.5], [.72, 2.86, -1.75], [2.75, 2.62, -1.35]].map(([x, y, z], i) => {
    const G = new T.Group(); G.position.set(x, 5, z); S.add(G); const L = 5 - y;
    malla(new T.CylinderGeometry(.011, .011, L, 8), cuerda, 0, -L / 2, 0, G).castShadow = false; malla(new T.CylinderGeometry(.03, .034, .08, 20), negro, 0, -L, 0, G).castShadow = false;
    const b = malla(new T.SphereGeometry(.062, 24, 18), new T.MeshBasicMaterial({ color: '#ffe2ad', toneMapped: false }), 0, -L - .09, 0, G); b.scale.y = 1.15; b.castShadow = false;
    const s = new T.Sprite(new T.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .75 })); s.position.y = -L - .09; s.scale.setScalar(.95); G.add(s);
    if (i === 1) { const l = new T.PointLight('#ffb870', 4.2, 6, 1.7); l.position.y = -L - .1; G.add(l); } else { const p = new T.Mesh(new T.PlaneGeometry(2.6, 2.2), new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .3 })); p.position.set(x, y - .1, ZP + .02); S.add(p); } return { G, f: i * 2.1 };
  });

  // estado del pincel: una cola de puntos por recorrer; con «pinta» deja huella
  const b = { x: 0, y: 0, alza: 1 }; let cola = [], ritmo = 0, agarrado = false, giro = 0, destino = 0, cx = 0, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, acabando = false;
  const uTodo = i => mios[i].p.material.uniforms.uTodo;
  const colorPunta = new T.Color(), listo = new T.Color();
  function lee() { const c = CUADROS[actual], i = lim(Math.floor((b.x / c.w + .5) * 36), 0, 35), j = lim(Math.floor((.5 - b.y / ALTO) * 48), 0, 47), k = (j * 36 + i) * 4; listo.setRGB(c.px[k] / 255, c.px[k + 1] / 255, c.px[k + 2] / 255, T.SRGBColorSpace); }
  let dicho = '';
  function cuenta() {
    const c = CUADROS[actual], n = c.todo ? 100 : Math.min(99, Math.round(hecho(c) * 100)), t = c.todo ? 'Terminado. El tuyo te lo llevas a casa.' : n < 1 ? 'Lienzo con el boceto a lápiz' : `Pintado el ${n} %`;
    if (t !== dicho) { dicho = t; q$('[data-cb-dato]').textContent = t; q$('[data-cb-fin]').textContent = c.todo ? 'Empezar otra vez' : 'Terminar el cuadro'; }
  }
  function mueve(dt) { // avanza por la cola
    const c = CUADROS[actual]; if (!cola.length) return false;
    let L = 0, px = b.x, py = b.y; for (const p of cola) { L += Math.hypot(p[0] - px, p[1] - py); px = p[0]; py = p[1]; }
    let q = quieto() ? 1e9 : ritmo ? ritmo * dt : Math.max(1.1 * dt, L * (1 - Math.exp(-dt * 15)));
    while (cola.length && q > 0) {
      const p = cola[0], d = Math.hypot(p[0] - b.x, p[1] - b.y);
      if (p[2] && b.alza > .3 && !quieto()) break; // primero se apoya
      const k = d <= q ? 1 : q / d, x = b.x + (p[0] - b.x) * k, y = b.y + (p[1] - b.y) * k; if (p[2]) huella(c, b.x, b.y, x, y); b.x = x; b.y = y; q -= d; if (k === 1) cola.shift(); else break;
    }
    vuelca(c); return true;
  }
  function coloca() {
    const a = b.alza; pincel.position.set(b.x + a * .05, ALTO / 2 + b.y - a * .06, .025 + a * .17); pincel.rotation.z = lim(b.x * .35, -.25, .25) + (sinVida() ? 0 : Math.sin(reloj * 1.3) * .03 * a); pincel.visible = giro < .02 || giro > .98;
    uPin.value.set(b.x + a * .05, b.y - a * .06, a);
    const g = giro < .5 ? giro * 2 : giro * 2 - 2, u = Math.sign(g) * suave(Math.abs(g)); A.V.rotation.y = u * Math.PI / 2; B.V.rotation.y = -u * Math.PI / 2;
    cam.position.x = baseX + cx; cam.lookAt(baseX * .0 + cx * .22, miraY, 0);
  }
  let baseX = 0, miraY = 1.36;
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const movil = innerWidth <= 860; cam.fov = 28; miraY = movil ? 1.42 : 1.36; cam.position.set(0, movil ? 1.6 : 1.62, movil ? Math.max(5.1, 3.05 / cam.aspect) : 5.35);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * lim(.09 + (w / h - 1.2) * .04, .07, .13), 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  function muestra(i) { mios.forEach((m, k) => { m.G.visible = k === i; }); modelo.forEach((m, k) => { m.G.visible = k === i; }); }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, q = quieto(), vida = !sinVida() && !lento, C = CUADROS[actual];
    const ocupado = agarrado || cola.length || giro || acabando;
    if (antes && !ocupado && b.alza === 1 && real < .03 && vida) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); reloj += dt; mideRitmo(real); let sigue = false;
    if (giro) { const a0 = giro; giro = q ? 1 : Math.min(1, giro + dt / .85); if (a0 < .5 && giro >= .5) { muestra(destino); pinta(destino); b.x = CUADROS[destino].w * .3; b.y = -.1; cuenta(); } if (giro === 1) giro = 0; r.shadowMap.needsUpdate = true; sigue = true; }
    const baja = agarrado || (cola.length && cola[0][2]), al = baja ? 0 : 1; b.alza = q ? al : b.alza + (al - b.alza) * (1 - Math.exp(-dt * (baja ? 26 : 9))); if (Math.abs(al - b.alza) < .004) b.alza = al; else sigue = true;
    if (!giro && mueve(dt)) { sigue = true; cuenta(); }
    if (!cola.length && !giro) { ritmo = 0; if (!agarrado && !C.todo && (acabando || hecho(C) > .93)) acabando = true; }
    if (acabando && !cola.length) { const u = uTodo(actual); u.value = q ? 1 : Math.min(1, u.value + dt / .8); if (u.value === 1) { acabando = false; C.todo = 1; cuenta(); } sigue = true; }
    lee(); if (q) mPunta.color.copy(listo); else { mPunta.color.lerp(listo, 1 - Math.exp(-dt * 9)); }
    const m = b.x * .5; cx += (m - cx) * (q ? 1 : 1 - Math.exp(-dt * 3.2)); if (Math.abs(m - cx) < .0008) cx = m; else sigue = true;
    if (vida) lamparas.forEach(({ G, f }) => { G.rotation.z = Math.sin(reloj * .7 + f) * .012; G.rotation.x = Math.sin(reloj * .55 + f * 2) * .01; });
    coloca(); r.render(S, cam); if (sigue || agarrado || vida) despierta(); else antes = 0;
  }
  // Si el equipo va justo se quita el vaivén y baja algo la resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, arranque = 0;
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }

  const auto = (de, a, seg) => { const c = CUADROS[actual], pts = zigzag(c, de, a); if (!pts.length) return; let L = Math.hypot(pts[0][0] - b.x, pts[0][1] - b.y); for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); tanda += 1.37; cola = pts.map((p, i) => [p[0], p[1], i > 0]); ritmo = L / seg; despierta(); };
  function borra(c) { c.todo = 0; c.celdas.fill(0); c.n0 = 0; uTodo(CUADROS.indexOf(c)).value = 0; r.setRenderTarget(c.rt); r.setClearColor(0, 1); r.clear(); r.setRenderTarget(null); }
  irA = i => { if (i === actual && !giro) return; if (giro && giro < .5) { destino = i; return; } if (giro) return; if (acabando) { acabando = false; uTodo(actual).value = 1; CUADROS[actual].todo = 1; } cola = []; destino = i; giro = .0001; raiz.querySelectorAll('[data-cb-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); despierta(); };
  termina = () => { if (giro) return; const c = CUADROS[actual]; if (c.todo) { borra(c); cuenta(); auto(0, .3, 1); return; } if (acabando) return; acabando = true; let f = 0; for (let j = GY - 1; j >= 0; j--) { let t = 0; for (let i = 0; i < GX; i++) t += c.celdas[j * GX + i]; if (t < GX * .8) break; f = (GY - j) / GY; } auto(Math.min(f, .8), 1, 1 + 1.9 * (1 - f)); };
  pincelada = d => { // con el teclado: una pasada de lado a lado en la primera franja sin pintar
    if (giro || cola.length || acabando) return; const c = CUADROS[actual]; if (c.todo) return; let fila = 0; for (let j = GY - 1; j >= 0; j--) { let t = 0; for (let i = 0; i < GX; i++) t += c.celdas[j * GX + i]; if (t < GX * .8) { fila = j; break; } }
    const y = lim(((fila + .5) / GY - .5) * ALTO - ANCHO * .28, -ALTO / 2 + .08, ALTO / 2 - .08), w = c.w / 2 - .02; tanda += 1.37; cola = [[-d * w, y, false]]; for (let i = 1; i <= 10; i++) cola.push([d * (i / 5 - 1) * w, y + Math.sin(i / 10 * Math.PI) * .03, true]); ritmo = 3.4; despierta();
  };

  // arrastre: el punto tocado se lleva al plano del lienzo
  const rayo = new T.Raycaster(), pun = new T.Vector2(), inv = new T.Matrix4(), O = new T.Vector3(), D = new T.Vector3();
  function punto(e) {
    const q = marco, c = CUADROS[actual]; pun.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); rayo.setFromCamera(pun, cam); inv.copy(A.I.matrixWorld).invert();
    O.copy(rayo.ray.origin).applyMatrix4(inv); D.copy(rayo.ray.direction).transformDirection(inv); const t = (.024 - O.z) / D.z; return [lim(O.x + D.x * t, -c.w / 2 + .015, c.w / 2 - .015), lim(O.y + D.y * t - ALTO / 2, -ALTO / 2 + .015, ALTO / 2 - .015)];
  }
  let x0 = 0, y0 = 0, empieza = false, toca = false, marco = null;
  escena.addEventListener('pointerdown', e => { if (e.button || giro || acabando) return; toca = true; empieza = false; marco = escena.getBoundingClientRect(); x0 = e.clientX; y0 = e.clientY; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); });
  escena.addEventListener('pointermove', e => {
    if (!toca) return; if (!empieza) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 4) return; empieza = agarrado = true; ritmo = 0; tanda += 1.37; cola = [[...punto({ clientX: x0, clientY: y0 }), false]]; }
    const c = CUADROS[actual]; if (c.todo) { borra(c); cuenta(); } // sobre un cuadro terminado se empieza de nuevo
    const cs = e.getCoalescedEvents ? e.getCoalescedEvents() : [], cada = Math.max(1, Math.ceil(cs.length / 4)); for (const v of cs.filter((_, k) => k % cada === 0 && k < cs.length - 1)) cola.push([...punto(v), true]); cola.push([...punto(e), true]); despierta();
  });
  const suelta = () => { toca = agarrado = false; escena.classList.remove('agarrada'); despierta(); };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  // al llegar hay una parte ya pintada; si se permite el movimiento, el pincel sigue un poco él solo
  const parado = sinVida(); CUADROS.forEach((c, i) => { deGolpe(c, zigzag(c, 0, i ? .3 : parado ? .5 : .25)); });
  b.x = CUADROS[0].w * .33; b.y = parado ? -.02 : .3; lee(); mPunta.color.copy(listo); cuenta();
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  let entrada = !parado;
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); if (entrada && !agarrado && !cola.length && !giro && actual === 0) auto(.25, .5, 1.3); } }, { threshold: .45 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
