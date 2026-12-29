// Soplar una pieza en el horno del taller. Las piezas son sus fotos reales; el horno, la mesa, la caña y el vidrio al rojo son el escenario.
const PIEZAS = [
  { id: 'jarra-naranja', n: 'Jarra naranja y azul', h: 2.12, a: 0.6689, eje: 0.329, c: ["#e8480c", "#1f5f8c", "#c9d24a"], r: [0.067, 0.113, 0.152, 0.17, 0.177, 0.166, 0.143, 0.131, 0.132, 0.132, 0.133, 0.133, 0.133, 0.133, 0.134, 0.135, 0.136, 0.138, 0.141, 0.146, 0.156, 0.167, 0.178, 0.188, 0.197, 0.204, 0.211, 0.215, 0.218, 0.219, 0.219, 0.216, 0.212, 0.204, 0.194, 0.181, 0.162, 0.136, 0.089, 0.032] },
  { id: 'florero', n: 'Florero morado', h: 2.2, a: 0.3811, eje: 0.497, c: ["#5b1f9c", "#b79ad6", "#8a5cc0"], r: [0.067, 0.119, 0.144, 0.143, 0.143, 0.144, 0.145, 0.147, 0.149, 0.152, 0.155, 0.158, 0.161, 0.164, 0.167, 0.169, 0.171, 0.173, 0.176, 0.178, 0.179, 0.181, 0.183, 0.184, 0.185, 0.187, 0.188, 0.188, 0.189, 0.189, 0.188, 0.186, 0.183, 0.178, 0.171, 0.16, 0.145, 0.125, 0.086, 0.039] },
  { id: 'huevo', n: 'Pieza redonda azul', h: 1.72, a: 0.9311, eje: 0.498, c: ["#ff7a08", "#3aa3d8", "#cfe6f0"], r: [0.063, 0.135, 0.204, 0.25, 0.286, 0.314, 0.339, 0.36, 0.378, 0.395, 0.409, 0.421, 0.432, 0.441, 0.448, 0.453, 0.458, 0.462, 0.463, 0.464, 0.463, 0.461, 0.457, 0.453, 0.447, 0.439, 0.43, 0.421, 0.409, 0.396, 0.381, 0.364, 0.346, 0.325, 0.303, 0.277, 0.246, 0.208, 0.138, 0.056] },
  { id: 'ambar', n: 'Pieza ámbar', h: 1.98, a: 0.6656, eje: 0.497, c: ["#c9861c", "#1f5fae", "#e0532a"], r: [0.032, 0.082, 0.123, 0.144, 0.16, 0.172, 0.184, 0.196, 0.208, 0.221, 0.233, 0.246, 0.257, 0.268, 0.278, 0.288, 0.297, 0.305, 0.312, 0.317, 0.321, 0.325, 0.328, 0.33, 0.331, 0.33, 0.328, 0.326, 0.322, 0.316, 0.309, 0.3, 0.29, 0.277, 0.262, 0.243, 0.22, 0.188, 0.132, 0.068] },
  { id: 'jarra', n: 'Jarra de franjas', h: 2.12, a: 0.6178, eje: 0.575, c: ["#f08a12", "#6f7d8c", "#8fb7d8"], r: [0.041, 0.123, 0.19, 0.225, 0.247, 0.256, 0.244, 0.217, 0.197, 0.19, 0.186, 0.183, 0.179, 0.176, 0.173, 0.172, 0.171, 0.17, 0.171, 0.172, 0.174, 0.178, 0.182, 0.186, 0.191, 0.197, 0.203, 0.207, 0.211, 0.214, 0.217, 0.218, 0.218, 0.214, 0.206, 0.195, 0.179, 0.152, 0.107, 0.061] },
  { id: 'tulipa', n: 'Tulipa', h: 1.95, a: 0.7467, eje: 0.498, c: ["#7a72c4", "#dfe2f2", "#a9a6e0"], r: [0.1, 0.276, 0.362, 0.345, 0.317, 0.291, 0.273, 0.261, 0.252, 0.244, 0.237, 0.232, 0.228, 0.226, 0.227, 0.23, 0.235, 0.242, 0.25, 0.258, 0.267, 0.275, 0.282, 0.287, 0.291, 0.293, 0.294, 0.293, 0.292, 0.288, 0.283, 0.276, 0.267, 0.255, 0.239, 0.22, 0.196, 0.165, 0.114, 0.056] }
];
const raiz = document.querySelector('[data-sp]'), q = s => raiz.querySelector(s);
const escena = q('[data-escena]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también con el ajuste del sistema; la escena no se mueve por su cuenta, pero los cambios al tocarla van suaves
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
// la escena se monta a trozos de 14 ms como mucho y entre uno y otro la página sigue viva (bajar no se para); la grabadora de vídeos (__paso) la monta de una vez
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const paso = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const FASES = [
  [0, 'Recoges el vidrio', 'El horno trabaja a 1.100 grados.'],
  [.24, 'Soplas la burbuja', 'El aire entra por la caña y la masa de vidrio crece.'],
  [.54, 'Le das forma', 'Con papel mojado, pinzas y jacks, y el maestro a tu lado.'],
  [.93, '', 'Después del recocido la recoges en el taller o te la enviamos.']
];
let cual = 0, faseVista = '', despierta = () => {}, alCambiar = () => {};
let meta = .06, p = .06;

function pinta() {
  let f = 0; FASES.forEach((x, i) => { if (p >= x[0]) f = i; });
  const pz = PIEZAS[cual], clave = f + pz.id;
  q('[data-sp-barra] i').style.transform = `scaleX(${lim((p - .06) / .94).toFixed(3)})`;
  if (clave === faseVista) return;
  faseVista = clave;
  q('[data-sp-fase]').textContent = f === 3 ? pz.n : FASES[f][1];
  q('[data-sp-nota]').textContent = FASES[f][2];
  q('[data-sp-barra]').setAttribute('aria-valuenow', [0, 30, 60, 100][f]);
  q('[data-sp-soplar]').hidden = f === 3; q('[data-sp-reservar]').hidden = f !== 3;
  q('[data-sp-ver]').href = 'producto/pieza-' + pz.id + '.html';
}
function sopla(d) { meta = lim(meta + d, .06, 1); despierta(); }
function elige(i) { cual = (i + PIEZAS.length) % PIEZAS.length; meta = p = .06; alCambiar(); pinta(); despierta(); }
q('[data-sp-soplar]').addEventListener('click', () => sopla(.24));
q('[data-sp-otra]').addEventListener('click', () => elige(cual + 1));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { sopla(e.key === 'ArrowRight' ? .12 : -.12); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q('[data-sp-foto]').hidden = false;
  q('[data-sp-ayuda]').textContent = 'Dos piezas que han salido del horno del taller. Pasa de una a otra y mira su ficha.';
  p = meta = 1; const im = q('[data-sp-foto] img');
  alCambiar = () => { p = meta = 1; im.src = 'assets/pieza3d/v-' + PIEZAS[cual].id + '.webp'; im.alt = PIEZAS[cual].n; };
  pinta();
}
const hayWebgl = () => { return !!window.WebGL2RenderingContext; };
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

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; // preguntar por los fallos de cada material para la página entera
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false); // el tamaño, ya: pedirlo al final obligaba a esperar a que la tarjeta acabara todo lo pendiente
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#0d0d0d');
  const cam = new T.PerspectiveCamera(29, 1, .1, 60);
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };

  await respira();
  // reflejos para el acero: una ventana fría a un lado y la boca del horno al otro
  const E = new T.Scene(), luzE = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  E.background = new T.Color('#15110e');
  luzE('#cfe0ff', 5, -6, 3.5, 4, 2.4, 4); luzE('#ff8a3a', 3, 0, 1.2, -6, 2.2, 2.2); luzE('#ffd9a8', 1.6, 5, 5, 3, 3, 1.2);
  const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .7; pm.dispose();

  const carga = new T.TextureLoader(), url = n => new URL('./' + n + '.webp', import.meta.url).href;
  const [taller, ...fotos] = await Promise.all([carga.loadAsync(url('taller')), ...PIEZAS.map(z => carga.loadAsync(url('v-' + z.id)))]);
  [taller, ...fotos].forEach(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; });

  await respira();
  // al fondo, la foto real de su nave de hornos, a media luz
  const fondo = new T.Mesh(new T.PlaneGeometry(17, 9.35), new T.ShaderMaterial({
    uniforms: { t: { value: taller }, k: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float d=distance(u*vec2(1.8,1.),vec2(.95,.42));vec3 g=c*mix(vec3(1.05,.5,.2)*k,vec3(.24,.19,.17),smoothstep(.05,.75,d));gl_FragColor=vec4(g*.42,1.);\n#include <colorspace_fragment>\n}'
  }));
  fondo.position.set(0, 2.3, -5.6); S.add(fondo);

  S.add(new T.HemisphereLight('#ffe6c8', '#20140c', .35));
  const foco = new T.SpotLight('#fff0dc', 78, 20, .42, .8, 1.8);
  foco.position.set(-3.2, 6, 5.4); foco.target.position.set(0, .6, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 3; foco.shadow.camera.far = 14; foco.shadow.bias = -.0008; foco.shadow.radius = 6;
  S.add(foco, foco.target);
  const brasa = new T.PointLight('#ff6a14', 3.4, 8, 1.6); brasa.position.set(0, 1.2, -.9); S.add(brasa);
  const luzV = new T.PointLight('#ff6a14', 6, 5, 1.8); S.add(luzV);

  await respira();
  // acero gastado
  const gasto = (base, n) => lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = azar() * w, y = azar() * h, R = 30 + azar() * 130, d = g.createRadialGradient(x, y, 0, x, y, R), o = azar() > .5; d.addColorStop(0, o ? 'rgba(150,120,96,.10)' : 'rgba(0,0,0,.16)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${azar() > .4 ? '235,225,215' : '0,0,0'},${.02 + azar() * .09})`; g.lineWidth = .5 + azar() * 1.1; const x = azar() * w, y = azar() * h, a = (azar() - .5) * .5, l = 20 + azar() * 170; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  const tMesa = tex(gasto('#77736f', 700)), tChapa = tex(gasto('#2b2927', 160));
  const mMesa = new T.MeshStandardMaterial({ map: tMesa, roughnessMap: tMesa, roughness: .8, metalness: .5, envMap: S.environment, envMapIntensity: .16 });
  const mChapa = new T.MeshStandardMaterial({ map: tChapa, roughness: .62, metalness: .55 });
  const mHierro = new T.MeshStandardMaterial({ color: '#1b1a19', roughness: .5, metalness: .7 });
  const pon = (g, m, x, y, z, o = S) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.receiveShadow = true; o.add(a); return a; };

  await respira();
  // mesa de acero del taller
  pon(new T.BoxGeometry(7.4, .1, 3.2), mMesa, 0, -.05, .1);
  pon(new T.BoxGeometry(7.4, .2, .06), mHierro, 0, -.2, 1.66);
  pon(new T.BoxGeometry(7.2, 2.4, .05), new T.MeshStandardMaterial({ color: '#0b0a0a', roughness: 1 }), 0, -1.5, 1.4);

  await respira();
  // horno: chapa, marco remachado, ladrillo refractario y el fuego dentro
  const horno = new T.Group(); horno.position.set(0, 1.38, -2.05); S.add(horno);
  const BOCA = .8, cara = new T.Shape(); cara.moveTo(-1.55, -1.6); cara.lineTo(1.55, -1.6); cara.lineTo(1.55, 1.2); cara.quadraticCurveTo(1.55, 1.45, 1.3, 1.45); cara.lineTo(-1.3, 1.45); cara.quadraticCurveTo(-1.55, 1.45, -1.55, 1.2); cara.closePath();
  const hueco = new T.Path(); hueco.absarc(0, 0, BOCA + .1, 0, Math.PI * 2, true); cara.holes.push(hueco);
  const gc = new T.ExtrudeGeometry(cara, { depth: .16, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 72 });
  const uvC = gc.attributes.uv; for (let i = 0; i < uvC.count; i++) uvC.setXY(i, uvC.getX(i) / 3.1 + .5, uvC.getY(i) / 3.1 + .5);
  pon(gc, mChapa, 0, 0, 0, horno);
  pon(new T.BoxGeometry(3.05, 2.9, 1.2), mHierro, 0, -.1, -.95, horno);
  const barro = tex(lienzo(1024, 128, (g, w, h) => {
    g.fillStyle = '#8a6448'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${azar() > .5 ? '255,220,180' : '60,30,14'},${azar() * .22})`; const s = 1 + azar() * 4; g.fillRect(azar() * w, azar() * h, s, s); }
    g.fillStyle = 'rgba(40,18,8,.8)'; for (let i = 0; i < 14; i++) g.fillRect(i * w / 14, 0, 5, h);
  }));
  const aro = new T.LatheGeometry([[BOCA, -.6], [BOCA, .16], [BOCA + .03, .21], [BOCA + .16, .21], [BOCA + .19, .17], [BOCA + .19, 0]].map(v => new T.Vector2(...v)), 96);
  const ladrillo = pon(aro, new T.MeshStandardMaterial({ map: barro, roughness: 1, side: T.DoubleSide, emissive: '#ff5a10', emissiveIntensity: .05 }), 0, 0, .02, horno); ladrillo.rotation.x = Math.PI / 2;
  const marco = pon(new T.TorusGeometry(BOCA + .24, .03, 12, 96), mHierro, 0, 0, .19, horno);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2, b = pon(new T.SphereGeometry(.032, 14, 10), mHierro, Math.cos(a) * (BOCA + .36), Math.sin(a) * (BOCA + .36), .18, horno); b.scale.z = .6; }
  for (const x of [-1.38, 1.38]) for (const y of [-.9, 0, .9]) pon(new T.SphereGeometry(.035, 14, 10), mHierro, x, y, .18, horno);
  const fuego = new T.Mesh(new T.CircleGeometry(BOCA + .02, 80), new T.ShaderMaterial({
    uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT;varying vec2 u;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float d=length(u-vec2(0.,-.12));float o=n(u*2.2+vec2(0.,-uT*.7))*.6+n(u*5.+vec2(uT*.2,-uT*1.3))*.4;
        float k=1.08-d*.72+(o-.5)*.34;vec3 c=mix(vec3(.045,.003,.0),vec3(.50,.05,.003),smoothstep(.32,.92,k));c=mix(c,vec3(1.,.27,.03),smoothstep(.86,1.22,k));
        gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` }));
  fuego.position.z = -.33; horno.add(fuego);
  const halo = tex(lienzo(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 4, 128, 128, 128); d.addColorStop(0, 'rgba(255,150,50,1)'); d.addColorStop(.35, 'rgba(255,100,20,.38)'); d.addColorStop(1, 'rgba(255,70,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const brillo = (e, o) => { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(e); S.add(s); return s; };
  const haloH = brillo(4.8, .34); haloH.position.set(0, 1.38, -1.7);

  await respira();
  // el vidrio en caliente: una masa que gira, crece y toma la silueta de la pieza real
  const NR = 40, U = { uR: { value: new Float32Array(NR) }, uH: { value: 1 }, uGiro: { value: 0 }, uCalor: { value: 1 }, uColor: { value: 0 }, uVer: { value: 1 }, uC1: { value: new T.Color() }, uC2: { value: new T.Color() }, uC3: { value: new T.Color() } };
  const gv = new T.CylinderGeometry(1, 1, 1, 96, 90, true);
  const vidrio = new T.Mesh(gv, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `uniform float uR[${NR}];uniform float uH;varying vec3 vN;varying vec3 vP;varying vec2 vU;
      float ra(float v){float x=clamp(v,0.,1.)*${NR - 1}.;int i=int(floor(x));int j=min(i+1,${NR - 1});return mix(uR[i],uR[j],x-floor(x));}
      void main(){float v=1.-uv.y;float a=uv.x*6.2831853;float e=.02;float R=ra(v);
        float dr=(ra(v+e)-ra(v-e))/(min(v+e,1.)-max(v-e,0.)),y=.5-.5*cos(3.14159265*v),dy=1.5707963*sin(3.14159265*v)+.02;
        vec3 q=vec3(sin(a)*R,-y*uH,cos(a)*R);vec3 n=normalize(vec3(sin(a)*uH*dy,dr,cos(a)*uH*dy));
        vU=vec2(uv.x,y);vN=normalize(mat3(modelMatrix)*n);vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uGiro,uCalor,uColor,uVer;uniform vec3 uC1,uC2,uC3;varying vec3 vN;varying vec3 vP;varying vec2 vU;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
      vec3 ramp(float t){vec3 c=mix(vec3(.05,.002,.0),vec3(.50,.03,.001),smoothstep(0.,.42,t));c=mix(c,vec3(1.,.165,.008),smoothstep(.4,.78,t));return mix(c,vec3(1.,.52,.10),smoothstep(.7,1.12,t));}
      float vent(vec3 r,vec3 d,vec3 x,vec2 s){vec3 y=cross(d,x);float z=dot(r,d);if(z<=0.)return 0.;vec2 p=vec2(dot(r,x),dot(r,y))/z;vec2 q=smoothstep(s+.05,s-.05,abs(p));float b=1.-.8*smoothstep(.03,.0,abs(p.x));return q.x*q.y*b;}
      void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float f=clamp(dot(N,V),0.,1.);
        float g=fract(vU.x+uGiro/6.2831853);
        float o=n(vec2(g*10.+vU.y*0.,vU.y*4.),10.)*.55+n(vec2(g*24.,vU.y*11.),24.)*.3;
        float veta=smoothstep(.45,.75,n(vec2(fract(g+vU.y*.55)*7.,vU.y*1.6),7.));
        float k=uCalor*(.26+.66*pow(f,1.3)+.5*pow(1.-f,4.))+(o-.42)*.42-veta*.2*(1.2-uCalor*.6);
        vec3 c=ramp(k);
        vec3 pal=mix(uC2,uC1,veta);pal=mix(pal,uC3,smoothstep(.66,.8,n(vec2(g*30.,vU.y*22.),30.)));pal=pow(pal,vec3(1.5))*.8;
        c=mix(c,pal*(.16+.62*f*f)+ramp(uCalor*(.4+.5*f))*.4,uColor*(.35+.65*veta));
        vec3 r=reflect(-V,N);float w=vent(r,normalize(vec3(-.62,.42,.66)),normalize(vec3(.73,0.,.68)),vec2(.26,.36));
        c+=vec3(.95,.97,1.)*w*.62*(.5+.5*f);c+=vec3(1.,.28,.04)*pow(1.-f,3.)*.4;
        gl_FragColor=vec4(c,uVer);\n#include <colorspace_fragment>\n}` }));
  vidrio.frustumCulled = false; vidrio.renderOrder = 4; S.add(vidrio);
  const sombraV = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sombraV.castShadow = true; S.add(sombraV);
  const haloV = brillo(1, 1), charco = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: halo, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  charco.rotation.x = -Math.PI / 2; charco.position.y = .004; S.add(charco);

  await respira();
  // caña de soplar
  const cana = new T.Group(); S.add(cana);
  const acero = new T.MeshStandardMaterial({ color: '#d8d4ce', roughness: .36, metalness: .55, map: tMesa });
  const tubo = pon(new T.CylinderGeometry(.052, .052, 5.4, 32), acero, 0, 2.72, 0, cana); tubo.castShadow = true;
  const punta = pon(new T.CylinderGeometry(.058, .088, .34, 32), new T.MeshStandardMaterial({ color: '#4a3a30', roughness: .55, metalness: .8, emissive: '#ff3a04', emissiveIntensity: .4 }), 0, .13, 0, cana); punta.castShadow = true;
  const uCana = new T.Vector3(), ARR = new T.Vector3(0, 1, 0), DE = new T.Vector3(.62, .5, .74).normalize();

  await respira();
  // las piezas de verdad, con su foto recortada
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(0,0,0,.85)'); d.addColorStop(.5, 'rgba(0,0,0,.42)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const piezas = PIEZAS.map((z, i) => {
    const an = z.h * z.a, ge = new T.PlaneGeometry(an, z.h, 24, 1), po = ge.attributes.position;
    for (let k = 0; k < po.count; k++) { const u = po.getX(k) / (an / 2); po.setZ(k, (1 - u * u) * an * .16); }
    ge.translate(an * (.5 - z.eje), z.h / 2, 0);
    const m = new T.MeshBasicMaterial({ map: fotos[i], transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false });
    const g = new T.Group(), malla = new T.Mesh(ge, m); malla.renderOrder = 5; malla.userData.i = i; malla.castShadow = true;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: fotos[i], alphaTest: .5, side: T.DoubleSide });
    const mr = new T.MeshBasicMaterial({ map: fotos[i], transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false });
    mr.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=.34*pow(max(0.,1.-vMapUv.y*4.4),1.2);'); };
    const re = new T.Mesh(ge, mr); re.scale.y = -1; re.renderOrder = 1; re.material.depthTest = false;
    const s = new T.Mesh(new T.PlaneGeometry(1, .42), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .006; s.renderOrder = 2;
    const base = Math.max(...z.r.slice(-7)) * z.h; s.scale.setScalar(base * 2.9);
    g.add(re, s, malla); S.add(g); return { g, malla, re, s, m, mr, sm: s.material };
  });
  let ancho = 1, vis = PIEZAS.map(() => 1);
  function ordena() {
    // las demás esperan sobre la mesa, a los lados del horno
    const sitio = ancho < 1 ? [[-.98, -.7], [1.0, -.7], [-1.5, -.95], [1.52, -.95], [2.6, -1]] : [[-1.5, -.45], [1.46, -.45], [2.2, -.6], [-2.2, -.6], [3.4, -.7]];
    const esc = ancho < 1 ? .36 : .5;
    let k = 0; piezas.forEach((o, i) => {
      if (i === cual) { o.g.scale.setScalar(1); o.g.position.set(0, 0, 0); return; }
      const [x, z] = sitio[k++]; o.g.position.set(x, 0, z); o.g.scale.setScalar(esc); o.g.rotation.y = 0;
      o.m.opacity = o.mr.opacity = o.sm.opacity = 1; o.m.color.setRGB(.66, .57, .5); o.mr.color.setRGB(.5, .42, .36); o.g.visible = true; o.malla.castShadow = true;
    });
    const c = PIEZAS[cual].c; U.uC1.value.set(c[0]); U.uC2.value.set(c[1]); U.uC3.value.set(c[2]);
  }
  alCambiar = () => { giroF = 0; ordena(); };

  await respira();
  // gota (recién sacada del horno), burbuja y silueta final, todas en 40 anillos
  const gota = [], burbuja = [];
  const altura = i => .5 - .5 * Math.cos(Math.PI * i / (NR - 1));
  for (let i = 0; i < NR; i++) {
    const v = altura(i), bola = (R, e) => { const x = Math.pow(v, e) * 2 - 1; return R * Math.sqrt(Math.max(0, 1 - x * x)); };
    gota.push(Math.max(v < .5 ? .08 * (1 - v * 2) : 0, bola(.31, 1.12)));
    burbuja.push(Math.max(v < .5 ? .09 * (1 - v * 2) : 0, bola(.64, 1.18)));
  }
  await respira();
  // el perfil de cada pieza, medido en su foto, pasado a los mismos anillos
  PIEZAS.forEach(z => { z.s = gota.map((_, i) => { const x = altura(i) * (z.r.length - 1), k = Math.min(z.r.length - 2, Math.floor(x)); return i === NR - 1 ? 0 : z.r[k] + (z.r[k + 1] - z.r[k]) * (x - k); }); });
  let giro = 0, vGiro = 0, giroF = 0, reloj = 0;
  function coloca() {
    const z = PIEZAS[cual], a = paso(.16, .56, p), b = paso(.56, .86, p), sale = paso(.06, .24, p), ver = paso(.84, .95, p), fuera = paso(.93, 1, p);
    const H = (.62 + (1.42 - .62) * a) * (1 - b) + z.h * b;
    for (let i = 0; i < NR; i++) { const g = gota[i] * (1 - a) + burbuja[i] * a; U.uR.value[i] = g * (1 - b) + z.s[i] * z.h * b; }
    U.uH.value = H;
    const baja = paso(.6, .9, p), alto = (1.72 + .28 * sale + (H - .62) * .45) * (1 - baja) + H * baja, zeta = -1.36 * (1 - sale);
    const temblor = (1 - baja) * Math.sin(giro) * .012;
    vidrio.position.set(temblor, alto, zeta);
    uCana.copy(DE).lerp(ARR, sale).normalize();
    vidrio.quaternion.setFromUnitVectors(ARR, uCana); cana.quaternion.copy(vidrio.quaternion);
    cana.position.copy(vidrio.position).addScaledVector(uCana, -.05 + fuera * 3.4); cana.rotateY(giro); cana.visible = fuera < .99;
    U.uGiro.value = giro; const calor = 1.12 - .16 * a - .3 * b - .2 * ver; U.uCalor.value = calor; U.uColor.value = paso(.4, .8, p) * .72;
    U.uVer.value = 1 - paso(.88, .955, p); vidrio.visible = U.uVer.value > .003;
    punta.material.emissiveIntensity = .14 * (1 - fuera) * (1 - .5 * b);
    const cy = alto - H * .52 * uCana.y, rm = Math.max(.3, H * .34);
    sombraV.visible = ver < .5; sombraV.position.set(0, cy, zeta - uCana.z * H * .5); sombraV.scale.set(rm, H * .5, rm);
    const br = lim(calor - .3) * (1 - ver);
    haloV.position.set(0, cy, zeta + .1); haloV.scale.setScalar(1.5 + H * 1.35); haloV.material.opacity = .42 * br;
    charco.position.z = zeta + .1; charco.scale.set(2.6 + H * .5, 1.7, 1); charco.material.opacity = .4 * br * (.35 + .65 * baja + .3 * a);
    luzV.position.set(0, Math.max(.5, cy), zeta + .75); luzV.intensity = 4 * br;
    const o = piezas[cual]; o.g.visible = ver > .002; o.m.opacity = ver; o.mr.opacity = ver * ver; o.sm.opacity = ver * ver;
    const fr = 1 - paso(.88, 1, p); o.m.color.setRGB(1 + fr * .5, 1 - fr * .34, 1 - fr * .72); o.mr.color.copy(o.m.color); o.malla.castShadow = ver >= .5;
    o.g.rotation.y = Math.sin(giroF) * .5;
    pinta();
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860; ancho = movil ? .5 : 1;
    cam.fov = movil ? 28 : 28; cam.position.set(0, 2.15, 9.2); cam.lookAt(0, movil ? 1.2 : 1.24, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .16, 0, w, h);
    cam.updateProjectionMatrix(); ordena(); coloca(); despierta();
  }

  let arrastra = false, visible = false, pide = 0, antes = 0;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), Q = quieto(), solo = !sinVida();
    if (antes && !arrastra && p === meta && Math.abs(vGiro) < .01 && real < .03 && solo) { despierta(); return; }
    antes = ms; mideRitmo(real);
    p += (meta - p) * (Q ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(meta - p) < .0006) p = meta;
    if (!Q) { if (solo) reloj += dt; if (!arrastra) { giro += vGiro * dt; if (solo && p < .86) giro += dt * .9; vGiro *= Math.exp(-dt * 2.4); if (Math.abs(vGiro) < .01) vGiro = 0; giroF += -Math.sin(giroF) * dt * 1.6; if (Math.abs(giroF) < .002) giroF = 0; } }
    fuego.material.uniforms.uT.value = reloj;
    const lat = !solo || lento ? 1 : 1 + Math.sin(reloj * 7.1) * .03 + Math.sin(reloj * 11.7 + 1) * .025; brasa.intensity = 2.2 * lat; haloH.material.opacity = .34 * lat;
    coloca(); r.render(S, cam);
    if (p !== meta || (solo && !lento) || vGiro || (!Q && giroF && p > .86)) despierta(); else antes = 0;
  }
  // si el equipo va justo se quitan las sombras y el parpadeo del fuego, sin perder nitidez; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; foco.castShadow = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  despierta = () => { if (!pide && visible) pide = requestAnimationFrame(cuadro); };

  // arrastre: girar la caña (hacia cualquier lado) hace avanzar la pieza; un toque sopla un poco o elige otra pieza de la mesa
  let ux = 0, ut = 0, x0 = 0, y0 = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; vGiro = 0; ux = x0 = e.clientX; y0 = e.clientY; ut = performance.now();
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(), dx = e.clientX - ux; ux = e.clientX;
    if (Math.abs(ux - x0) < 4 && !dx) return;
    giro += dx * .013; if (!quieto()) vGiro = vGiro * .6 + dx * .013 / Math.max(.008, (t - ut) / 1000) * .4; ut = t;
    if (p > .97) giroF = lim(giroF + dx * .007, -1.5, 1.5);
    meta = lim(meta + Math.abs(dx) / Math.min(820, Math.max(500, escena.clientWidth * 1.48)), .06, 1); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); vGiro = quieto() || performance.now() - ut > 90 ? 0 : lim(vGiro, -9, 9);
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(piezas.filter((o, i) => i !== cual || p > .95).map(o => o.malla))[0];
      if (t && t.object.userData.i !== cual) elige(t.object.userData.i);
      else if (t) { location.href = 'producto/pieza-' + PIEZAS[cual].id + '.html'; return; }
      else sopla(.14);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
