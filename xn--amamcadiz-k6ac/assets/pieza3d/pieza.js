// Tendedero en una azotea de Cádiz. Las camisetas son las fotos reales de la tienda; solo el escenario está modelado.
const ROPA = [["canailla-pop-mujer", "Cañaílla Pop", "Mujer", "18 €", 0.025],
  ["boca-de-la-isla-mujer-novedades", "Boca de la Isla", "Mujer", "18 €", 0.0228],
  ["nam-nam-marca-unisex", "Ñam Ñam Marca", "Unisex", "Desde 18 €", 0.0334],
  ["caracol-pop-mujer-novedades", "Caracol Pop", "Mujer", "18 €", 0.0228],
  ["cadiz-es-mi-sitio-mujer", "Cádiz es mi sitio", "Mujer", "18 €", 0.0244],
  ["langostino-pop-mujer", "Langostino Pop", "Mujer", "18 €", 0.0217],
  ["erizo-de-cadiz-pop-mujer", "Erizo de Cádiz Pop", "Mujer", "18 €", 0.0239],
  ["cadiz-enamora-unisex", "Cádiz enamora, pez grande", "Unisex", "Desde 18 €", 0.0346],
  ["abeja-sierra-de-cadiz-mujer-novedades", "Abeja Sierra de Cádiz", "Mujer", "18 €", 0.0228],
  ["mojarra-pop-mujer", "Mojarra Pop", "Mujer", "18 €", 0.0239]];
const raiz = document.querySelector('[data-td]');
const escena = raiz.querySelector('[data-escena]');
const N = ROPA.length, PASO = 2.2;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const vuelta = i => ((i % N) + N) % N;
let actual = 0, irA = () => {};

function pintaFicha(i) {
  actual = vuelta(i);
  const c = ROPA[actual], nombre = raiz.querySelector('[data-td-nombre]');
  if (nombre.textContent === c[1]) return;
  nombre.textContent = c[1];
  raiz.querySelector('[data-td-precio]').textContent = c[2] + ', ' + c[3][0].toLowerCase() + c[3].slice(1);
  raiz.querySelector('[data-td-ver]').href = 'producto/' + c[0] + '.html';
}
raiz.querySelectorAll('[data-td-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.tdPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-td-foto]').hidden = false;
  raiz.querySelector('.td-txt p').textContent = 'Pasa de una camiseta a otra con los botones y mira su nombre y su precio.';
  irA = d => pintaFicha(actual + d);
}
function hayWebgl() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c;
}
// azar con semilla: el escenario sale siempre igual
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + azar() * (b - a);

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.fog = new T.Fog('#c4e2ec', 16, 95);
  const cam = new T.PerspectiveCamera(30, 1, .1, 200);
  const tex = (c, rx = 1, ry = 1) => {
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const std = o => new T.MeshStandardMaterial(Object.assign({ roughness: .92 }, o));
  const pon = (g, m, x, y, z, padre = S, sombra = true) => {
    const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = sombra; padre.add(k); return k;
  };

  // cielo: el mismo azul que la cabecera arriba y calima en el horizonte
  const cielo = new T.Mesh(new T.SphereGeometry(150, 32, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 d=normalize(vP);float y=clamp(d.y/.23,0.,1.);
      vec3 c=mix(vec3(.79,.90,.94),vec3(.30,.63,.80),smoothstep(0.,.55,y));c=mix(c,vec3(.078,.40,.612),smoothstep(.45,1.,y));
      vec2 q=vec2(d.x*7.,d.y*46.);float k=n(q)*.55+n(q*2.1+3.)*.28+n(q*4.3)*.17;
      c=mix(c,vec3(.97,.985,1.),smoothstep(.56,.86,k)*.55*smoothstep(1.,.55,y)*smoothstep(.02,.2,y));
      gl_FragColor=vec4(c,1.);}`
  }));
  S.add(cielo);

  // luz de media tarde: sol cálido desde la izquierda y cielo azulado de relleno
  S.add(new T.HemisphereLight('#d8efff', '#b98a6a', 1.35));
  const sol = new T.DirectionalLight('#ffe6bf', 3.3);
  sol.position.set(-4.6, 8.2, 7.4); sol.target.position.set(0, .8, -1.2); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 4; sol.shadow.bias = -.0005; sol.shadow.normalBias = .02;
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, near: 2, far: 24 });
  S.add(sol, sol.target);

  // solería de barro
  const barro = lienzo(1024, 1024, (g, w) => {
    g.fillStyle = '#b9a18a'; g.fillRect(0, 0, w, w); const n = 8, a = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = `hsl(${entre(13, 21)},${entre(40, 50)}%,${entre(47, 57)}%)`; g.fillRect(i * a + 3, j * a + 3, a - 6, a - 6);
      for (let k = 0; k < 130; k++) { g.fillStyle = azar() > .5 ? 'rgba(255,226,196,.09)' : 'rgba(70,24,8,.09)'; const s = entre(1, 9); g.fillRect(i * a + 3 + azar() * (a - 14), j * a + 3 + azar() * (a - 14), s, s * .7); }
    }
  });
  const suelo = pon(new T.PlaneGeometry(26, 9), std({ map: tex(barro, 5.2, 1.8), roughness: .85 }), 0, 0, 1.6); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false;

  // cal: paredes encaladas con su textura de brochazos
  const cal = lienzo(512, 512, (g, w) => {
    g.fillStyle = '#fbf9f4'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) { g.strokeStyle = azar() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(150,150,150,.07)'; g.lineWidth = entre(2, 9); const x = azar() * w, y = azar() * w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + entre(-9, 9), x + entre(30, 80), y + entre(-6, 6)); g.stroke(); }
  });
  const relieve = tex(cal, 9, 1); relieve.colorSpace = T.NoColorSpace;
  const muroM = std({ map: tex(cal, 9, 1), bumpMap: relieve, bumpScale: 1.4 });
  const almagra = std({ color: '#c08a3e' });
  pon(new T.BoxGeometry(26, 1.02, .34), muroM, 0, .51, -2.35);
  const remate = pon(new T.CapsuleGeometry(.2, 26, 6, 18), muroM, 0, 1.03, -2.35); remate.rotation.z = Math.PI / 2; remate.scale.set(.62, 1, 1.05);
  pon(new T.BoxGeometry(26, .2, .36), almagra, 0, .1, -2.345);

  // el mar, con el sol rizándolo
  const uT = { value: 0 };
  const mar = new T.Mesh(new T.PlaneGeometry(320, 130), new T.ShaderMaterial({
    fog: false, uniforms: { uT },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float uT;varying vec3 vW;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float l=clamp((-vW.z-22.)/110.,0.,1.);
      vec3 c=mix(vec3(.05,.47,.58),vec3(.09,.38,.60),smoothstep(0.,.5,l));
      float o=n(vec2(vW.x*.5+uT*.25,vW.z*.42-uT*.2))*.6+n(vec2(vW.x*1.4-uT*.3,vW.z*.9))*.4;
      c+=(o-.5)*.17*(1.-l*.6);
      float b=smoothstep(.70,.80,n(vec2(vW.x*1.1+uT*.5,vW.z*.6+uT*.3))*.6+o*.4)*exp(-pow((vW.x+16.+vW.z*.1)/22.,2.));
      c+=b*vec3(1.,.93,.78)*.5;c=mix(c,vec3(.70,.85,.90),smoothstep(.55,1.,l)*.75);gl_FragColor=vec4(c,1.);}`
  }));
  mar.rotation.x = -Math.PI / 2; mar.position.set(0, -3.4, -86); S.add(mar);

  // las azoteas del barrio, con sus torres vigía y la catedral al fondo
  const barrio = new T.Group(); S.add(barrio);
  const cales = ['#fdfbf6', '#f6efe2', '#f3e3c6', '#eef3f5', '#f7e6da', '#fffdf8'].map(c => std({ color: c, map: tex(cal, 1.5, 1.5) }));
  const hueco = std({ color: '#3d5563', roughness: .5 }), persianas = ['#2f6f63', '#2d5f92', '#8a4a2c'].map(c => std({ color: c }));
  const teja = std({ color: '#bf6a43' }), piedra = std({ color: '#e9dcc0' });
  const dorado = std({ color: '#e8a92c', roughness: .42, metalness: .1 });
  function casa(x, z, w, h, d, i) {
    const m = cales[i % cales.length], g = new T.Group(); g.position.set(x, -4.2, z); barrio.add(g);
    pon(new T.BoxGeometry(w, h, d), m, 0, h / 2, 0, g, false);
    for (const [bx, bz, bw, bd] of [[0, d / 2, w + .1, .14], [w / 2, 0, .14, d], [-w / 2, 0, .14, d]]) pon(new T.BoxGeometry(bw, .34, bd), m, bx, h + .16, bz, g, false);
    pon(new T.BoxGeometry(w + .16, .07, .2), i % 3 ? almagra : teja, 0, h - .06, d / 2 + .02, g, false);
    const nv = Math.max(1, Math.floor(w / 1.25));
    for (let k = 0; k < nv; k++) for (let f = 0; f < 3; f++) {
      const vx = (k + .5) * w / nv - w / 2, vy = h - .95 - f * 1.35; if (vy < .4) continue;
      pon(new T.BoxGeometry(.56, .92, .06), cales[5], vx, vy, d / 2 + .01, g, false);
      pon(new T.BoxGeometry(.42, .78, .08), (k + f + i) % 3 ? persianas[i % 3] : hueco, vx, vy, d / 2 + .02, g, false);
    }
  }
  function torre(x, z, w, h, i) {
    casa(x, z, w, h, w, i); const g = new T.Group(); g.position.set(x, -4.2 + h, z); barrio.add(g);
    pon(new T.BoxGeometry(w * .55, 1.1, w * .55), cales[i % 6], 0, .55, 0, g, false);
    pon(new T.SphereGeometry(w * .27, 24, 12, 0, 7, 0, Math.PI / 2), i % 2 ? cales[5] : teja, 0, 1.1, 0, g, false);
    pon(new T.CylinderGeometry(.02, .02, .7, 6), hueco, 0, 1.6, 0, g, false);
  }
  const filas = [[-7.6, 2.5, 3.75, 0], [-12, 3, 4.1, 1], [-17.5, 3.4, 4.35, 2]];
  filas.forEach(([z, w0, h0, f]) => {
    const lado = 7 + f * 3.4; let x = -lado - f * 2, i = f * 2;
    while (x < lado + f * 2) { const w = w0 * entre(.75, 1.25); casa(x + w / 2, z + entre(-.6, .6), w - .08, h0 + entre(-.55, .5), 2.6, i++); x += w; }
  });
  torre(-4.6, -10, 1.35, 5.7, 5); torre(8.6, -14.5, 1.5, 6.5, 2); torre(-11.5, -15, 1.6, 6.2, 0); torre(1.1, -13.4, 1.1, 5.35, 3);
  const cat = new T.Group(); cat.position.set(6.4, -4.2, -24); barrio.add(cat);
  pon(new T.BoxGeometry(9, 6, 5), piedra, 0, 3, 0, cat, false);
  pon(new T.CylinderGeometry(1.75, 1.85, 1.7, 40), piedra, 0, 6.75, 0, cat, false);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; pon(new T.CylinderGeometry(.11, .11, 1.5, 10), cales[5], Math.sin(a) * 1.86, 6.75, Math.cos(a) * 1.86, cat, false); if (i % 2) { const v = pon(new T.BoxGeometry(.34, .8, .1), hueco, Math.sin(a + .2) * 1.8, 6.75, Math.cos(a + .2) * 1.8, cat, false); v.rotation.y = a + .2; } }
  pon(new T.CylinderGeometry(2.02, 1.95, .18, 40), piedra, 0, 7.66, 0, cat, false);
  const cup = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI / 2; cup.push(new T.Vector2(Math.cos(a) * 1.84, Math.sin(a) * 2.05)); }
  pon(new T.LatheGeometry(cup, 48), dorado, 0, 7.74, 0, cat, false);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = new T.CatmullRomCurve3(cup.map(p => new T.Vector3(Math.sin(a) * (p.x + .015), p.y + .01, Math.cos(a) * (p.x + .015)))); pon(new T.TubeGeometry(c, 26, .045, 6), piedra, 0, 7.74, 0, cat, false); }
  pon(new T.CylinderGeometry(.3, .34, .72, 16), piedra, 0, 10.05, 0, cat, false); pon(new T.SphereGeometry(.31, 20, 12, 0, 7, 0, Math.PI / 2), dorado, 0, 10.4, 0, cat, false);
  for (const s of [-1, 1]) {
    pon(new T.CylinderGeometry(.82, .9, 4.6, 8), cales[5], s * 3.7, 7.6, 1.2, cat, false);
    pon(new T.CylinderGeometry(.98, .98, .16, 8), piedra, s * 3.7, 9.9, 1.2, cat, false); pon(new T.CylinderGeometry(.58, .64, 1, 8), cales[5], s * 3.7, 10.4, 1.2, cat, false);
    for (let k = 0; k < 8; k++) { const a = (k + .5) * Math.PI / 4, v = pon(new T.BoxGeometry(.28, .9, .08), hueco, s * 3.7 + Math.sin(a) * .8, 9, 1.2 + Math.cos(a) * .8, cat, false); v.rotation.y = a; }
    pon(new T.SphereGeometry(.6, 20, 12, 0, 7, 0, Math.PI / 2), dorado, s * 3.7, 10.9, 1.2, cat, false);
  }

  // macetas de geranios en el pretil
  const barroM = std({ color: '#b9603a', roughness: .8 }), O = new T.Object3D(), tono = new T.Color();
  const perfil = [[0, 0], [.13, 0], [.185, .26], [.215, .26], [.215, .32], [.18, .32], [.17, .28], [0, .28]].map(p => new T.Vector2(...p));
  const gMac = new T.LatheGeometry(perfil, 32);
  const hoja = new T.SphereGeometry(1, 9, 6); hoja.scale(1, .16, .86);
  const petalo = new T.IcosahedronGeometry(1, 1);
  const macetas = [-6.4, -3.3, 3.05, 3.75, 6.6];
  const verdes = new T.InstancedMesh(hoja, std({ color: '#ffffff', roughness: .7 }), macetas.length * 120), rojos = new T.InstancedMesh(petalo, std({ color: '#ffffff', roughness: .75 }), macetas.length * 78);
  let iv = 0, ir = 0;
  macetas.forEach((x, m) => {
    const y = 1.14, e = m % 2 ? 1.12 : .94; const p = pon(gMac, barroM, x, y, -2.35); p.scale.setScalar(e);
    for (let k = 0; k < 120; k++) {
      const a = azar() * 6.28, f = Math.acos(1 - azar() * 1.25), R = entre(.2, .33) * e;
      O.position.set(x + Math.sin(f) * Math.cos(a) * R * 1.1, y + .36 * e + Math.cos(f) * R, -2.35 + Math.sin(f) * Math.sin(a) * R);
      O.rotation.set(entre(-.8, .8), azar() * 6, entre(-.8, .8)); O.scale.setScalar(entre(.055, .09)); O.updateMatrix(); verdes.setMatrixAt(iv, O.matrix); verdes.setColorAt(iv++, tono.setHSL(entre(.25, .33), entre(.4, .55), entre(.2, .36)));
    }
    for (let q = 0; q < 6; q++) {
      const a = q * 1.05 + azar(), R = entre(.12, .3) * e, cx = x + Math.cos(a) * R, cy = y + entre(.6, .8) * e, cz = -2.35 + Math.sin(a) * R * .9;
      for (let k = 0; k < 13; k++) { O.position.set(cx + entre(-.05, .05), cy + entre(-.035, .045), cz + entre(-.05, .05)); O.rotation.set(azar() * 6, azar() * 6, 0); O.scale.setScalar(entre(.022, .036)); O.updateMatrix(); rojos.setMatrixAt(ir, O.matrix); rojos.setColorAt(ir++, tono.setHSL(m % 2 ? .955 : .99, .82, entre(.42, .56))); }
    }
  });
  verdes.castShadow = rojos.castShadow = verdes.receiveShadow = true; S.add(verdes, rojos);

  // la cuerda: su trenzado corre con las camisetas
  const YC = 3.02, comba = x => YC - .1 + x * x * .0075;
  const trenza = tex(lienzo(64, 32, (g, w, h) => { g.fillStyle = '#e9e2d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a4977f'; g.lineWidth = 7; for (let i = -1; i < 4; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 32, 0); g.stroke(); } }), 170, 1);
  const curva = new T.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const x = -9 + i * .75; return new T.Vector3(x, comba(x), 0); }));
  const cuerda = pon(new T.TubeGeometry(curva, 120, .019, 8), std({ map: trenza, roughness: .9 }), 0, 0, 0);

  // camisetas: su foto recortada, colgada de dos pinzas y con el viento por dentro
  const uV = { value: 0 }, uA = { value: 1 }, carga = new T.TextureLoader();
  const fotos = await Promise.all(ROPA.map(v => carga.loadAsync(new URL('./c-' + v[0] + '.webp', import.meta.url).href)));
  const ondea = fase => sh => {
    sh.uniforms.uV = uV; sh.uniforms.uT = uT; sh.uniforms.uA = uA; sh.uniforms.uF = { value: fase };
    sh.vertexShader = 'uniform float uV;uniform float uT;uniform float uA;uniform float uF;varying float vLuz;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float baj = 1. - uv.y, am = pow(baj, 1.35);
      float f1 = uv.x * 6.2 + baj * 2.4 - uT * 2.3 + uF, f2 = uv.x * 12.5 - baj * 3. - uT * 3.6 + uF * 2.;
      transformed.z += (sin(f1) * .085 + sin(f2) * .024) * am * uA + sin(baj * 3.14) * .1 + am * .13 * uA * (.6 + .4 * sin(uT * .9 + uF));
      transformed.x -= uV * am * .34 + sin(uT * 1.3 + uF + baj * 2.) * am * .035 * uA;
      transformed.y += abs(uV) * am * .06;
      vLuz = 1. - (cos(f1) * .1 + cos(f2) * .055) * smoothstep(0., .5, baj) * uA;`);
    sh.fragmentShader = 'varying float vLuz;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= clamp(vLuz, .74, 1.12);');
  };
  const ALTO = 2.2, blanco = new T.Color('#ffffff'), lejos = new T.Color('#dfe3ea');
  const gPin = new T.CapsuleGeometry(.021, .15, 4, 10); gPin.scale(1, 1, .62);
  const pinM = std({ color: '#d9ad6c', roughness: .6 }), alM = std({ color: '#c9ced2', roughness: .3, metalness: .6 }), gAl = new T.TorusGeometry(.026, .006, 8, 18);
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const hombro = ROPA[i][4], ancho = ALTO * t.image.width / t.image.height;
    const g = new T.PlaneGeometry(ancho, ALTO, 34, 36); g.translate(0, -ALTO / 2 + hombro * ALTO + .045, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: T.DoubleSide }); m.onBeforeCompile = ondea(i * 1.7);
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i; malla.frustumCulled = false;
    const prof = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    malla.customDepthMaterial = prof;
    const grupo = new T.Group(); grupo.add(malla); S.add(grupo);
    for (const s of [-1, 1]) {
      const p = new T.Group(); p.position.set(s * ancho * .23, .0, .012); p.rotation.z = s * .06; grupo.add(p);
      for (const z of [.024, -.024]) { const k = new T.Mesh(gPin, pinM); k.position.z = z; k.rotation.x = z * 2.2; k.castShadow = true; p.add(k); }
      const a = new T.Mesh(gAl, alM); a.position.set(0, .018, .034); p.add(a);
    }
    return { malla, grupo, m };
  });

  let pos = 0, meta = 0, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, penduleo = 0, vPend = 0;
  function coloca() {
    piezas.forEach(({ grupo, m }, i) => {
      let d = vuelta(i - pos); if (d > N / 2) d -= N; const x = d * PASO;
      grupo.visible = Math.abs(x) < 7.5; grupo.position.set(x, comba(x), 0); grupo.rotation.z = penduleo * (.85 + .15 * Math.sin(i * 2)) + x * .012;
      m.color.copy(blanco).lerp(lejos, Math.min(1, Math.abs(d)) * .8);
    });
    trenza.offset.x = (pos * PASO / 18) * 170 % 1;
    pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = 28; cam.position.set(0, 2.0, movil ? 7.6 : 7.1); cam.lookAt(0, movil ? 1.86 : 1.8, 0); cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real);
    if (antes && !arrastra && pos === meta && !vel && real < .03 && !quieto()) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; mideRitmo(real); const q = quieto(), previo = pos;
    if (!q) reloj += dt;
    if (q) pos = meta; else pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 22 : 5.2)));
    if (Math.abs(meta - pos) < .0006 && !arrastra) pos = meta;
    const v = q ? 0 : Math.max(-1, Math.min(1, (previo - pos) / dt / 3.4));
    vel += (v - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .001) vel = 0;
    for (let k = 0, n = Math.ceil(dt / .02), h = dt / n; k < n; k++) { vPend += (-penduleo * 30 - vPend * 3 - v * 3.2) * h; penduleo += vPend * h; } if (q) penduleo = vPend = 0;
    uV.value = vel; uT.value = reloj + 1.4; uA.value = .8 + .32 * Math.sin(reloj * .7) + .18 * Math.sin(reloj * 1.9 + 1);
    coloca();
    if (pos !== posSombra || Math.abs(penduleo) > .002) { r.shadowMap.needsUpdate = true; posSombra = pos; }
    r.render(S, cam);
    if (pos !== meta || arrastra || (!q && (!lento || vel || Math.abs(vPend) > .002))) despierta(); else antes = 0;
  }
  // si el equipo va justo, deja quieto lo que no se toca y baja algo la resolución, sin llegar a verse borroso.
  // Los dos primeros segundos no cuentan: ahí se preparan las fotos y las luces y cualquier equipo va a tirones.
  let nR = 0, sR = 0, lento = false, arranque = 0, posSombra = 99;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastre con ratón y dedo; un toque en una camiseta la trae al centro o abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0, pxPaso = 300;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocada = e => {
    const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.filter(p => p.grupo.visible).map(p => p.malla))[0]; return t ? t.object.userData.i : -1;
  };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return;
    pxPaso = PASO * escena.clientHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z);
    arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / pxPaso; despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocada(e); meta = Math.round(m0);
      if (i >= 0) {
        let d = vuelta(i - meta); if (d > N / 2) d -= N;
        if (!d) { location.href = 'producto/' + ROPA[i][0] + '.html'; return; }
        irA(d);
      }
    } else {
      // con un tirón corto ya pasa a la siguiente
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.6, Math.min(1.6, -vx * .9)) : 0, van = meta - m0;
      let fin = Math.round(meta + imp); if (fin === Math.round(m0) && Math.abs(van) > .16) fin += Math.sign(van); meta = fin;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) pos = -2.5; // al llegar, la cuerda corre un tramo
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
