// Un día en la cocina: al arrastrar pasan las horas, se mueve el sol y cambian los productos de la encimera.
// Los productos son las fotos reales de la tienda; solo la cocina está modelada.
const DIA = /*DIA*/[{"h": 8, "n": "Desayuno", "p": [{"s": "crema-de-arroz-900g-hybrid-sport-nutrition", "t": "Crema de Arroz (900 g)", "n": "Crema de Arroz (900 g), hybrid Performance Nutrition", "e": 8.75, "img": "assets/p/8165-0.webp", "f": "v-8165.webp", "a": 0.98, "x": -0.72, "z": 0.0}, {"s": "matcha-en-polvo-bio-70g-solnatural", "t": "Matcha en polvo bio (70 g)", "n": "Matcha en polvo bio (70 g), sol Natural", "e": 7.99, "img": "assets/p/2574-0.webp", "f": "v-2574.webp", "a": 0.7, "x": 0.02, "z": 0.3}, {"s": "crema-de-cacahuete-500g-prozis", "t": "Crema de Cacahuete (500 g)", "n": "Crema de Cacahuete (500 g), prozis", "e": 4.35, "img": "assets/p/7811-0.webp", "f": "v-7811.webp", "a": 0.56, "x": 0.72, "z": 0.12}]}, {"h": 11.5, "n": "Media mañana", "p": [{"s": "galletas-de-avena-endulzadas-con-fruta-bio-175gr-solnatural", "t": "Galletas de avena endulzadas con fruta bio (175 g)", "n": "Galletas de avena endulzadas con fruta bio (175 g), sol Natural", "e": 4.49, "img": "assets/p/2392-0.webp", "f": "v-2392.webp", "a": 0.86, "x": -0.66, "z": 0.05}, {"s": "barrita-55gr-barebells", "t": "Barrita proteica (55 g)", "n": "Barrita proteica (55 g), barebells", "e": 2.5, "img": "assets/p/5541-0.webp", "f": "v-5541.webp", "a": 0.66, "x": 0.02, "z": 0.32}, {"s": "crema-de-cacahuete-con-chocolate-500g-prozis", "t": "Crema de Cacahuete con Chocolate (500 g)", "n": "Crema de Cacahuete con Chocolate (500 g), prozis", "e": 5.9, "img": "assets/p/7815-0.webp", "f": "v-7815.webp", "a": 0.56, "x": 0.7, "z": 0.1}]}, {"h": 17.5, "n": "Antes de entrenar", "p": [{"s": "life-pro-elektro-ki-dragon-ball-z-400g-lifepro", "t": "Elektro Ki Dragon Ball Z (400 g)", "n": "Elektro Ki Dragon Ball Z (400 g), lifePro", "e": 29.61, "img": "assets/p/8073-0.webp", "f": "v-8073.webp", "a": 0.66, "x": -0.68, "z": 0.08}, {"s": "cell-up-energy-shot-60ml-cola-amix", "t": "Cell Up Energy Shot (60 ml) Cola", "n": "Cell Up Energy Shot (60 ml) Cola, amix", "e": 2.25, "img": "assets/p/2715-0.webp", "f": "v-2715.webp", "a": 0.5, "x": 0.0, "z": 0.34}, {"s": "isotex-500g-lima-limon-scientiffic-nutrition", "t": "Isotex (500 g) Lima Limón", "n": "Isotex (500 g) Lima Limón, scientiffic Nutrition", "e": 18.9, "img": "assets/p/2585-0.webp", "f": "v-2585.webp", "a": 0.66, "x": 0.7, "z": 0.05}]}, {"h": 19.75, "n": "Después de entrenar", "p": [{"s": "whey-protein-zero-1kg-nutratech", "t": "Whey Protein Zero (1 kg)", "n": "Whey Protein Zero (1 kg), nutratech", "e": 37.9, "img": "assets/p/8302-0.webp", "f": "v-8302.webp", "a": 1.06, "x": -0.62, "z": 0.0}, {"s": "creatina-creapure-300g-scientiffic-nutrition", "t": "Creatina Creapure (300 g)", "n": "Creatina Creapure (300 g), scientiffic Nutrition", "e": 29.9, "img": "assets/p/5511-0.webp", "f": "v-5511.webp", "a": 0.62, "x": 0.14, "z": 0.3}, {"s": "mezclador-shaker-cerrefit-500ml", "t": "Mezclador shaker Cerrefit (500 ml)", "n": "Mezclador shaker Cerrefit (500 ml), cerrefit", "e": 3.25, "img": "assets/p/6327-0.webp", "f": "v-6327.webp", "a": 0.86, "x": 0.86, "z": 0.06}]}, {"h": 22, "n": "Con la cena", "p": [{"s": "omega-3-ifos-100-perlas-scientiffic-nutrition", "t": "Omega 3 (100 perlas)", "n": "Omega 3 (100 perlas), scientiffic Nutrition", "e": 22.9, "img": "assets/p/2052-0.webp", "f": "v-2052.webp", "a": 0.74, "x": -0.66, "z": 0.05}, {"s": "zma-b6-90caps-scientiffic-nutrition", "t": "ZMA, zinc, magnesio y B6 (90 cápsulas)", "n": "ZMA, zinc, magnesio y B6 (90 cápsulas), scientiffic Nutrition", "e": 9.9, "img": "assets/p/2926-0.webp", "f": "v-2926.webp", "a": 0.62, "x": 0.04, "z": 0.3}, {"s": "colageno-300g-naranja-quamtrax", "t": "Colágeno (300 g) Naranja", "n": "Colágeno (300 g) Naranja, quamtrax", "e": 15.9, "img": "assets/p/6891-0.webp", "f": "v-6891.webp", "a": 0.74, "x": 0.72, "z": 0.05}]}];
const raiz = document.querySelector('[data-dia]');
const escena = raiz.querySelector('[data-escena]');
const $ = n => raiz.querySelector('[data-dia-' + n + ']');
const INICIO = 1, N = DIA.length, HORAS = DIA.map(d => d.h);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocarla cambia suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
const euro = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
const tope = (v, a, b) => Math.max(a, Math.min(b, v));
let actual = -1, irA = i => pintaMomento(tope(i, 0, N - 1));

DIA.forEach((d, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = d.n;
  b.addEventListener('click', () => irA(i)); $('momentos').append(b);
});
function pintaHora(h) {
  const m = Math.round(h * 12) * 5, t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  if ($('reloj').textContent !== t) $('reloj').textContent = t;
}
function pintaMomento(i) {
  if (i === actual) return; actual = i;
  const d = DIA[i]; $('nombre').textContent = d.n;
  $('lista').innerHTML = '';
  for (const p of d.p) {
    const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'), b = document.createElement('b');
    a.href = 'producto/' + p.s + '.html'; s.textContent = p.t; b.textContent = euro(p.e); a.append(s, b); li.append(a); $('lista').append(li);
  }
  [...$('momentos').children].forEach((b, k) => {
    b.setAttribute('aria-pressed', k === i);
    if (k === i) { const c = $('momentos'); c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
  });
  if (!$('foto').hidden) fotosFijas();
}
$('mete').addEventListener('click', () => {
  for (const p of DIA[actual].p) if (window.GGanadir) window.GGanadir({ s: p.s, n: p.n, p: p.e, img: p.img, c: 1 });
  const a = document.querySelector('.aviso'); if (a) a.textContent = 'Los tres están en tu bolsa';
});
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(Math.min(N - 1, actual + 1)); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(Math.max(0, actual - 1)); e.preventDefault(); }
});
pintaMomento(INICIO); pintaHora(HORAS[INICIO]);

function fotosFijas() {
  $('foto').innerHTML = ''; pintaHora(HORAS[actual]);
  for (const p of DIA[actual].p) { const i = new Image(); i.src = 'assets/pieza3d/' + p.f; i.alt = p.t; $('foto').append(i); }
}
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; $('foto').hidden = false;
  raiz.querySelector('.dia-cab p').textContent = 'Elige un momento del día y mira qué te llevas de la tienda, del desayuno a la cena.';
  irA = i => pintaMomento(tope(i, 0, N - 1)); fotosFijas();
}
let hay = false; try { hay = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { hay = false; }
if (!hay) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // la cocina sale siempre igual
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }

let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) { // materiales y texturas, listos antes del primer cuadro y sin parar la página
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u.value)]) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.debug.checkShaderErrors = false; r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const B = 4.4, X0 = -B * 1.5, X1 = B * (N + .5), LARGO = X1 - X0, MEDIO = (X0 + X1) / 2; // B: lo que ocupa cada momento
  const estandar = o => new T.MeshStandardMaterial(o);
  const pon = (g, m, x, y, z, padre = S) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; padre.add(q); return q; };

  // reflejos suaves: una habitación clara muy sencilla
  {
    const E = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), c = [], p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, z = p.getZ(i) / 10, l = .45 + .4 * Math.max(0, y) + (z < -.5 && y > -.1 && y < .6 ? 1.6 : 0); c.push(l, l, l * 1.02); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); E.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; pm.dispose();
  }

  // cielo con sol, luna y sierras al fondo
  const uC = { alto: { value: new T.Color() }, bajo: { value: new T.Color() }, luzSol: { value: new T.Color() }, sol: { value: new T.Vector2() }, luna: { value: new T.Vector2() }, noche: { value: 0 }, cx: { value: 0 } };
  const cielo = new T.Mesh(new T.PlaneGeometry(44, 22), new T.ShaderMaterial({
    uniforms: uC, depthWrite: false, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform vec3 alto,bajo,luzSol;uniform vec2 sol,luna;uniform float noche,cx;
    float az(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    float sierra(float x,float s){return sin(x*.42+s)*.42+sin(x*.97+s*2.3)*.2+sin(x*2.3+s*4.1)*.075+sin(x*5.7+s)*.025;}
    void main(){float y=p.y;vec3 c=mix(bajo,alto,smoothstep(-.4,5.6,y));
      float nu=0.,am=.5;vec2 n0=vec2(p.x*.34+cx*.05,y*1.25);for(int i=0;i<5;i++){vec2 a=floor(n0),b=fract(n0);b=b*b*(3.-2.*b);nu+=am*mix(mix(az(a),az(a+vec2(1,0)),b.x),mix(az(a+vec2(0,1)),az(a+vec2(1,1)),b.x),b.y);n0=n0*2.1+7.;am*=.5;}c=mix(c,mix(bajo,vec3(1.),.6)*(1.-noche*.85),smoothstep(.46,.8,nu)*smoothstep(.2,2.4,y)*.75);float d=length(p-sol);c+=luzSol*(exp(-d*.42)*.42+exp(-d*1.7)*.5);c=mix(c,vec3(1.,.97,.86),(1.-smoothstep(.44,.5,d))*(1.-noche));
      vec2 e=floor(p*7.);float k=az(e);vec2 f=fract(p*7.)-.5;c+=noche*step(.965,k)*smoothstep(.16,.02,length(f-(vec2(az(e+3.),az(e+9.))-.5)*.6))*(.35+.6*az(e+5.));
      float m=length(p-luna);c+=smoothstep(.45,1.,noche)*(vec3(.95,.96,1.)*(1.-smoothstep(.36,.4,m))*.85+vec3(.25,.32,.5)*exp(-m*1.1)*.5);
      float w=p.x+cx*.12;vec3 osc=mix(vec3(.16,.27,.27),vec3(.012,.02,.045),noche);
      float h1=.62+sierra(w,1.)*1.25,h2=.02+sierra(w*1.2+4.,2.6)*.8,h3=-.75+sierra(w*1.7,5.2)*.5+abs(sin(w*7.))*.05+abs(sin(w*17.+1.))*.035;
      c=mix(c,mix(bajo,osc,.42),1.-smoothstep(h1-.05,h1+.05,y));c=mix(c,mix(bajo,osc,.68),1.-smoothstep(h2-.045,h2+.045,y));
      float ho=az(floor(vec2(w*9.,y*13.)))*.5+az(floor(vec2(w*21.+.5,y*27.)))*.5;c=mix(c,mix(bajo,osc*vec3(.8,1.05,.6)*(.78+.3*ho+.35*smoothstep(-1.6,.2,y)),.86),1.-smoothstep(h3-.05,h3+.05,y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  cielo.position.set(0, 1.2, -14); cielo.renderOrder = -5; S.add(cielo);

  // pared con un ventanal por momento
  const VW = 3.35, VB = .42, VT = 2.55, ZP = -.62, forma = new T.Shape([[X0, 0], [X1, 0], [X1, 4], [X0, 4]].map(q => new T.Vector2(...q)));
  for (let i = -1; i <= N; i++) { const x = i * B, h = new T.Path(); h.moveTo(x - VW / 2, VB); h.lineTo(x - VW / 2, VT); h.lineTo(x + VW / 2, VT); h.lineTo(x + VW / 2, VB); h.closePath(); forma.holes.push(h); }
  const yeso = estandar({ color: '#f1efeb', roughness: .95, envMapIntensity: .8 });
  const pared = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: .3, bevelEnabled: false }), yeso); pared.position.z = ZP - .3; pared.castShadow = pared.receiveShadow = true; S.add(pared);
  const hierro = estandar({ color: '#1b2023', roughness: .5, metalness: .5 });
  const barrasV = [], barrasH = [];
  for (let i = -1; i <= N; i++) { const x = i * B; for (const k of [-.5, -1 / 6, 1 / 6, .5]) barrasV.push(x + k * (VW - .05)); barrasH.push([x, VB + .025], [x, VT - .025], [x, 1.86]); }
  const iV = new T.InstancedMesh(new T.BoxGeometry(.045, VT - VB, .06), hierro, barrasV.length), iH = new T.InstancedMesh(new T.BoxGeometry(VW, .045, .06), hierro, barrasH.length), M4 = new T.Matrix4();
  barrasV.forEach((x, k) => iV.setMatrixAt(k, M4.makeTranslation(x, (VB + VT) / 2, ZP - .16))); barrasH.forEach(([x, y], k) => iH.setMatrixAt(k, M4.makeTranslation(x, y, ZP - .16)));
  for (const q of [iV, iH]) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; S.add(q); }

  // azulejo del azul de la casa bajo la ventana
  const azulejo = tex(lienzo(1024, 192, (g, w, h) => {
    g.fillStyle = '#dfe8ea'; g.fillRect(0, 0, w, h); const a = 64;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 16; x++) {
      const l = 40 + azar() * 13, d = g.createLinearGradient(x * a, y * a, x * a + a, y * a + a); d.addColorStop(0, `hsl(${193 + azar() * 5},88%,${l + 5}%)`); d.addColorStop(1, `hsl(${195 + azar() * 5},90%,${l - 3}%)`);
      g.fillStyle = d; g.beginPath(); g.roundRect(x * a + 2, y * a + 2, a - 4, a - 4, 4); g.fill();
    }
  }), LARGO / (VB / 3 * 16), 1);
  const zocalo = new T.Mesh(new T.PlaneGeometry(LARGO, VB), estandar({ map: azulejo, roughness: .22 })); zocalo.position.set(MEDIO, VB / 2, ZP + .012); zocalo.receiveShadow = true; S.add(zocalo);
  pon(new T.BoxGeometry(LARGO, .035, .1), estandar({ color: '#f7f6f3', roughness: .4 }), MEDIO, VB + .017, ZP + .03);

  // encimera de cuarzo y muebles de roble
  const cuarzo = tex(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#eceae6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const s = .5 + azar() * 2.4; g.fillStyle = ['rgba(120,122,122,.28)', 'rgba(255,255,255,.75)', 'rgba(178,160,136,.32)', 'rgba(70,84,90,.2)'][i % 4]; g.beginPath(); g.ellipse(azar() * w, azar() * h, s, s * (.5 + azar() * .5), azar() * 3, 0, 7); g.fill(); }
  }), LARGO / 1.7, 1);
  const FONDO = 1.75, ZE = ZP + FONDO / 2;
  pon(new T.BoxGeometry(LARGO, .075, FONDO), estandar({ map: cuarzo, roughness: .3, envMapIntensity: .75 }), MEDIO, -.0375, ZE);
  const roble = tex(lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = '#b98b5b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const y = azar() * h; g.strokeStyle = azar() > .5 ? `rgba(92,56,24,${.05 + azar() * .13})` : `rgba(236,197,150,${.05 + azar() * .13})`; g.lineWidth = .6 + azar() * 2.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + azar() * 16 - 8, w * .7, y + azar() * 16 - 8, w, y); g.stroke(); }
    for (const x of [0, w / 2]) { g.fillStyle = 'rgba(20,10,3,.85)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,225,185,.35)'; g.fillRect(x + 5, 0, 2, h); }
  }), LARGO / 2.2, 1);
  pon(new T.BoxGeometry(LARGO, 1.1, .05), estandar({ map: roble, roughness: .6 }), MEDIO, -.63, ZP + FONDO - .09);

  // sombra suave en los rincones: donde la encimera toca la pared y bajo el alféizar
  const rincon = (al, op) => tex(lienzo(4, 128, (g, w, h) => { const d = g.createLinearGradient(0, al ? 0 : h, 0, al ? h : 0); d.addColorStop(0, `rgba(20,24,28,${op})`); d.addColorStop(.35, `rgba(20,24,28,${op * .35})`); d.addColorStop(1, 'rgba(20,24,28,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }));
  const sombraFija = (al, op, alto) => new T.Mesh(new T.PlaneGeometry(LARGO, alto), new T.MeshBasicMaterial({ map: rincon(al, op), transparent: true, depthWrite: false, toneMapped: false }));
  const s1 = sombraFija(true, .42, .42); s1.rotation.x = -Math.PI / 2; s1.position.set(MEDIO, .0025, ZP + .225); const s2 = sombraFija(true, .4, .2); s2.position.set(MEDIO, VB - .1, ZP + .016); const s3 = sombraFija(false, .35, .16); s3.position.set(MEDIO, .08, ZP + .017);
  const s4 = sombraFija(true, .6, .35); s4.position.set(MEDIO, -.25, ZP + FONDO - .06); S.add(s1, s2, s3, s4);

  // relojes de pared, todos con la hora que marca el arrastre
  const esfera = tex(lienzo(512, 512, (g, w) => {
    g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, w, w); g.translate(256, 256); g.fillStyle = '#14191c';
    for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); i % 5 ? g.fillRect(-2, -226, 4, 14) : g.fillRect(-5, -226, 10, 40); g.restore(); }
  }));
  const gAro = new T.TorusGeometry(.33, .022, 14, 72), gEsf = new T.CircleGeometry(.325, 64), mEsf = estandar({ map: esfera, roughness: .6 });
  const agujas = [];
  for (let i = -1; i < N; i++) {
    const c = new T.Group(); c.position.set((i + .5) * B, 1.42, ZP + .05); S.add(c);
    pon(gAro, hierro, 0, 0, 0, c); const e = pon(gEsf, mEsf, 0, 0, .002, c); e.castShadow = false;
    const aguja = (l, a, m, z) => { const g = new T.BoxGeometry(a, l, .01); g.translate(0, l / 2 - .035, 0); return pon(g, m, 0, 0, z, c); };
    agujas.push([aguja(.2, .022, hierro, .014), aguja(.29, .014, hierro, .022)]); pon(new T.CylinderGeometry(.02, .02, .02, 20).rotateX(Math.PI / 2), hierro, 0, 0, .028, c);
  }

  // lámparas colgantes
  const perfil = [[.03, .25], [.045, .24], [.06, .19], [.13, .13], [.2, .05], [.225, 0]].map(q => new T.Vector2(...q));
  const gL = new T.LatheGeometry(perfil, 48), mL = estandar({ color: '#0f95c0', roughness: .35, metalness: .1, side: T.DoubleSide }), mBomb = new T.MeshBasicMaterial({ color: '#fff' });
  const mHalo = new T.SpriteMaterial({ map: tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,.75)'); d.addColorStop(.3, 'rgba(255,196,120,.26)'); d.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  for (let i = -1; i <= N; i++) for (const k of [-.72, .72]) {
    pon(gL, mL, i * B + k, 1.7, .05).castShadow = false; pon(new T.CylinderGeometry(.006, .006, 2, 6), hierro, i * B + k, 2.94, .05).castShadow = false;
    const ha = new T.Sprite(mHalo); ha.scale.setScalar(.85); ha.position.set(i * B + k, 1.7, .12); ha.renderOrder = 5; S.add(ha);
    const b = new T.Mesh(new T.SphereGeometry(.062, 24, 16), mBomb); b.position.set(i * B + k, 1.715, .05); S.add(b);
  }

  // luces
  const hemi = new T.HemisphereLight('#fff', '#cbb89f', 1); S.add(hemi);
  const relleno = new T.DirectionalLight('#fff', .6); relleno.position.set(-1.5, 3, 6); S.add(relleno, relleno.target);
  const sol = new T.DirectionalLight('#fff', 3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .012; sol.shadow.radius = 3.2;
  Object.assign(sol.shadow.camera, { left: -4.8, right: 4.8, top: 4.2, bottom: -3.2, near: .5, far: 24 }); S.add(sol, sol.target);
  const focos = [-.72, .72].map(() => { const f = new T.SpotLight('#ffc98a', 0, 6, .82, .85, 1.6); S.add(f, f.target); return f; });

  // atrezo
  const loza = estandar({ color: '#f8f7f4', roughness: .28 }), lozaAzul = estandar({ color: '#1597c4', roughness: .3 }), torno = (l, m, x, y, z, p) => pon(new T.LatheGeometry(l.map(q => new T.Vector2(...q)), 56), m, x, y, z, p);
  const CUENCO = [[0, .012], [.11, .012], [.12, 0], [.14, .02], [.25, .09], [.31, .19], [.315, .2], [.3, .198], [.24, .1], [.13, .04], [0, .034]];
  const TAZA = [[0, 0], [.075, 0], [.09, .015], [.1, .19], [.098, .196], [.09, .19], [.082, .03], [0, .026]];
  function limones(x, z) {
    torno(CUENCO, loza, x, 0, z).material = Object.assign(loza.clone(), { side: T.DoubleSide });
    const piel = lienzo(256, 256, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = azar() > .5 ? 'rgba(40,40,40,.4)' : 'rgba(220,220,220,.35)'; g.beginPath(); g.arc(azar() * w, azar() * w, 1 + azar() * 1.6, 0, 7); g.fill(); } });
    const b = new T.CanvasTexture(piel); b.wrapS = b.wrapT = T.RepeatWrapping; b.repeat.set(2, 2);
    const m = estandar({ color: '#f2c01c', roughness: .48, bumpMap: b, bumpScale: 1.2 }), l = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * Math.PI; l.push(new T.Vector2(Math.max(0, Math.sin(a) ** .8 * .098 * (1 - .1 * Math.cos(a))), -Math.cos(a) * .125 - (t < .08 ? .012 : 0) + (t > .94 ? .014 : 0))); }
    const g = new T.LatheGeometry(l, 32);
    for (const [a, y, c, rx, ry] of [[-.12, .15, .03, 1.4, .4], [.11, .15, .07, 1.3, 1.9], [.01, .15, -.12, 1.5, 2.6], [0, .28, .01, 1.35, .9]]) { const q = pon(g, m, x + a, y, z + c); q.rotation.set(rx, ry, .3); }
  }
  function taza(x, z, m, liquido) {
    const q = torno(TAZA, Object.assign(m.clone(), { side: T.DoubleSide }), x, 0, z); const a = pon(new T.TorusGeometry(.055, .013, 12, 32, Math.PI * 1.1), m, .098, .1, 0, q); a.rotation.z = -Math.PI * .55;
    const l = pon(new T.CircleGeometry(.09, 40), estandar({ color: liquido, roughness: .12 }), 0, .165, 0, q); l.rotation.x = -Math.PI / 2; l.castShadow = false; q.rotation.y = -.4;
  }
  const goma = estandar({ color: '#23282b', roughness: .62 }), acero = estandar({ color: '#c3c9cc', roughness: .24, metalness: .95 });
  function mancuerna(x, z, giro) {
    const q = new T.Group(); q.position.set(x, .125, z); q.rotation.y = giro; S.add(q);
    const mango = new T.CapsuleGeometry(.028, .2, 6, 20); mango.rotateZ(Math.PI / 2); pon(mango, acero, 0, 0, 0, q);
    const hex = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hex[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .122, Math.sin(a) * .122); } hex.closePath();
    const g = new T.ExtrudeGeometry(hex, { depth: .13, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 4 }); g.translate(0, 0, -.065); g.rotateY(Math.PI / 2);
    for (const s of [-1, 1]) { pon(g, goma, s * .2, 0, 0, q); const d = pon(new T.CylinderGeometry(.06, .06, .008, 32).rotateZ(Math.PI / 2), lozaAzul, s * .29, 0, 0, q); d.castShadow = false; }
  }
  function pesaRusa(x, z) {
    const q = torno([[0, 0], [.12, 0], [.14, .012], [.19, .08], [.205, .17], [.18, .27], [.12, .335], [.05, .35], [0, .35]], goma, x, 0, z);
    const c = new T.CatmullRomCurve3([[-.09, .3, 0], [-.135, .42, 0], [-.09, .515, 0], [0, .53, 0], [.09, .515, 0], [.135, .42, 0], [.09, .3, 0]].map(v => new T.Vector3(...v)));
    pon(new T.TubeGeometry(c, 60, .026, 16), goma, 0, 0, 0, q); const f = pon(new T.TorusGeometry(.207, .012, 10, 60), lozaAzul, 0, .165, 0, q); f.rotation.x = Math.PI / 2; q.rotation.y = .35;
  }
  function toalla(x, z, giro) {
    const m = estandar({ color: '#c5dbe3', roughness: 1 }), v = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * Math.PI * 7, R = .022 + a * .0052; v.push(new T.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0)); }
    const n = new T.Shape(), g = .0125; v.forEach((p, i) => { const l = p.length(), k = (l + g) / l; n[i ? 'lineTo' : 'moveTo'](p.x * k, p.y * k); }); [...v].reverse().forEach(p => { const l = p.length(), k = Math.max(.1, (l - g * .25) / l); n.lineTo(p.x * k, p.y * k); });
    const e = new T.ExtrudeGeometry(n, { depth: .56, bevelEnabled: true, bevelSize: .004, bevelThickness: .006, bevelSegments: 2 }); e.translate(0, 0, -.28); const q = pon(e, m, x, .15, z); q.rotation.y = giro;
  }
  function planta(x, z) {
    torno([[0, 0], [.12, 0], [.15, .22], [.158, .225], [.15, .235], [.14, .22], [0, .2]], lozaAzul, x, 0, z);
    const g = new T.SphereGeometry(.09, 14, 10); g.scale(1, .16, .55); g.translate(.085, 0, 0);
    const n = 95, m = new T.InstancedMesh(g, estandar({ color: '#fff', roughness: .55 }), n), O = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt((i + .5) / n), al = .3 + (1 - k * k) * .36 + azar() * .07; O.position.set(x + Math.cos(a) * k * .2, al, z + Math.sin(a) * k * .18); O.rotation.set(azar() * .7 - .35, -a, .5 - k * .75 + azar() * .4); O.scale.setScalar(.65 + azar() * .5); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, c.setHSL(.27 + azar() * .06, .5, .24 + azar() * .16)); }
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m);
  }
  function libros(x, z) { [['#0e7fa6', .46, .055, .1], ['#e9e2d3', .42, .045, -.12], ['#27343a', .38, .05, .22]].reduce((y, [c, a, h, g]) => { const q = pon(new T.BoxGeometry(a, h, a * .7), estandar({ color: c, roughness: .75 }), x, y + h / 2, z); q.rotation.y = g; return y + h; }, 0); }
  limones(-1.5, .02); taza(1.42, .4, lozaAzul, '#3a1d0d');
  planta(B - 1.5, -.12); taza(B + 1.42, .38, loza, '#7a9a3a');
  mancuerna(2 * B - 1.5, .2, .35); toalla(2 * B + 1.5, .1, 1.2);
  pesaRusa(3 * B - 1.55, .05); toalla(3 * B + 1.55, .15, 1.9);
  libros(4 * B - 1.5, .02); taza(4 * B + 1.42, .35, lozaAzul, '#a8641c');

  // productos
  const cargador = new T.TextureLoader(), todos = DIA.flatMap((d, i) => d.p.map((p, k) => ({ ...p, i, k })));
  const fotos = await Promise.all(todos.map(p => cargador.loadAsync(new URL('./' + p.f, import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(24,22,20,.62)'); d.addColorStop(.5, 'rgba(24,22,20,.3)'); d.addColorStop(1, 'rgba(24,22,20,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const piezas = todos.map((p, j) => {
    const t = fotos[j]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const an = p.a * t.image.width / t.image.height, g = new T.PlaneGeometry(an, p.a, 16, 1), q = g.attributes.position;
    for (let k = 0; k < q.count; k++) { const u = q.getX(k) / (an / 2); q.setZ(k, (1 - u * u) * an * .16); } g.translate(0, p.a / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, side: T.DoubleSide });
    const c = new T.Mesh(g, m); c.position.set(p.i * B + p.x, .002, p.z); c.castShadow = true; c.userData = p; c.renderOrder = 2 + p.z;
    c.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(new T.PlaneGeometry(an * 1.35, Math.max(.26, an * .55)), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, toneMapped: false }));
    s.rotation.x = -Math.PI / 2; s.position.set(c.position.x, .004, p.z + .03); s.renderOrder = 1; S.add(s, c); return c;
  });

  // la luz de cada hora: [hora, cielo alto, horizonte, sol, fuerza del sol, ambiente, fuerza, noche, tinte de los productos]
  const LUZ = [
    [6.6, '#5b7fae', '#f3b48c', '#ff9d5c', 1.6, '#c9d3ea', .75, .25, '#d9cfd2'],
    [8, '#6fb0dc', '#fbe3c2', '#ffc98e', 4.2, '#eaf1fb', 1.15, 0, '#fffaf2'],
    [11.5, '#3f97dc', '#d6ecf8', '#fff3dd', 4.6, '#f3f8ff', 1.45, 0, '#ffffff'],
    [17.5, '#5d9fd4', '#fbe0b0', '#ffc77a', 4.6, '#f8efe4', 1.2, 0, '#fff8ec'],
    [19.75, '#4a6399', '#ff9d62', '#ff8038', 4.4, '#e7cfd0', .85, .1, '#f8e4d6'],
    [21, '#101f45', '#4b5284', '#5673b8', .5, '#7f8fc4', .5, .8, '#eddcca'],
    [22.5, '#060d24', '#1b2c58', '#7f9ee6', .95, '#7488c4', .42, 1, '#f0e0cc']
  ].map(l => l.map((v, i) => typeof v === 'string' ? new T.Color(v) : v));
  const cA = new T.Color(), cSombra = new T.Color('#c9cdd2');
  function ponHora(h, cx) {
    let i = 0; while (i < LUZ.length - 2 && h > LUZ[i + 1][0]) i++;
    const a = LUZ[i], b = LUZ[i + 1], k = tope((h - a[0]) / (b[0] - a[0]), 0, 1), mez = n => a[n] + (b[n] - a[n]) * k, col = (c, n) => c.copy(a[n]).lerp(b[n], k);
    const noche = mez(7); col(uC.alto.value, 1); col(uC.bajo.value, 2); col(uC.luzSol.value, 3).multiplyScalar(1 - noche); uC.noche.value = noche; uC.cx.value = cx;
    const ang = (h - 6.4) / (20.6 - 6.4) * Math.PI, esNoche = h > 20.5;
    uC.sol.value.set(-Math.cos(ang) * 8.4, Math.sin(ang) * 9 - 1.1); uC.luna.value.set(3.1 - (h - 21.5) * .9, 2.5 + (h - 22) * .5);
    const x = esNoche ? 2.6 : -Math.cos(ang) * 5.2, y = esNoche ? 3.4 : 1.5 + Math.sin(ang) * 3.4;
    sol.position.set(cx + x, y, -4.2); sol.target.position.set(cx, 0, .1); col(sol.color, 3); sol.intensity = mez(4) * 1.35 * tope(Math.abs(h - 20.5) * 2.2, 0, 1);
    col(hemi.color, 5); hemi.intensity = mez(6) * .62; relleno.intensity = mez(6) * .85; relleno.color.copy(hemi.color); relleno.position.x = cx - 1.5; relleno.target.position.set(cx, 0, 0);
    S.environmentIntensity = mez(6) * .3; const luz = tope((h - 18.8) / 2, 0, 1);
    focos.forEach((f, n) => { const q = n ? .72 : -.72; f.position.set(Math.round(cx / B) * B + q, 1.72, .05); f.target.position.set(f.position.x, 0, .2); f.intensity = 9 * luz * tope(1.6 - Math.abs(cx / B - Math.round(cx / B)) * 3.2, 0, 1); });
    mHalo.opacity = luz; mBomb.color.set('#dfe3e4').lerp(cA.set('#fff0cf'), luz);
    for (const p of piezas) { col(p.material.color, 8); const l = Math.abs(p.position.x - cx) / B; p.material.color.lerp(cSombra, tope(l - .5, 0, 1) * .25); }
    for (const [ho, mi] of agujas) { ho.rotation.z = -h / 12 * Math.PI * 2; mi.rotation.z = -(h % 1) * Math.PI * 2; }
  }

  // t recorre los momentos: 0 el primero, N-1 el último. En decimales, la hora de en medio
  let t = INICIO, meta = INICIO, arrastra = false, visible = false, pide = 0, antes = 0, tSombra = 99, dist = 7;
  const hora = v => { if (v < 0) return HORAS[0] + v * 1.6; const i = Math.min(N - 2, Math.floor(v)); return HORAS[i] + (HORAS[i + 1] - HORAS[i]) * Math.min(1.05, v - i); };
  function coloca() {
    const cx = t * B, h = hora(t); cam.position.set(cx, 1.16, dist); cam.lookAt(cx, .74, 0); cielo.position.x = cx;
    for (const p of piezas) p.rotation.y = Math.atan2(cx - p.position.x, dist) * .8;
    ponHora(h, cx); pintaHora(tope(h, 0, 23.9)); pintaMomento(tope(Math.round(t), 0, N - 1));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const v = 2 * Math.tan(cam.fov * Math.PI / 360);
    dist = Math.max(2.08 / v, 2.62 / (v * cam.aspect)) + .3; cam.updateProjectionMatrix(); tSombra = 99; despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    t += (meta - t) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 3))); if (Math.abs(meta - t) < .0006) t = meta;
    coloca(); if (t !== tSombra) { r.shadowMap.needsUpdate = true; tSombra = t; }
    r.render(S, cam); if (t !== meta) despierta(); else antes = 0;
  }
  // si el equipo va justo, sombra más ligera y algo menos de resolución, sin llegar a verse borroso; el arranque no cuenta
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .045) { lento = true; sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = tope(i, 0, N - 1); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = t;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada');
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const a = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, a - ut) * .4; ux = e.clientX; ut = a;
    let m = m0 - (e.clientX - x0) / tope(escena.clientWidth * .55, 300, 620); if (m < 0) m *= .3; if (m > N - 1) m = N - 1 + (m - N + 1) * .15; meta = m; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = Math.round(m0); const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
      lanza.setFromCamera(pun, cam); const q = lanza.intersectObjects(piezas)[0];
      if (q) { const p = q.object.userData; if (p.i === actual) { location.href = 'producto/' + p.s + '.html'; return; } meta = p.i; }
    } else { // con un gesto corto ya se pasa al momento siguiente
      const i = Math.round(m0), n = Math.round(meta - (performance.now() - ut < 90 ? vx * .35 : 0)); meta = tope(n === i && Math.abs(dx) > 45 ? i - Math.sign(dx) : n, 0, N - 1);
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!sinVida()) t = -.75; // al llegar amanece y la mañana avanza hasta media mañana
  medida(); coloca(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
