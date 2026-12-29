// Mesa de cata. Botellas y fotogramas de las catas: fotos reales de la tienda. La bodega, la mesa y la copa están modeladas.
// [archivo, nombre, precio, nota, ficha del vino, ficha de la cata, color hondo, color del borde, opacidad, burbujas, altura]
const VINOS = [
  ['pedrosa', 'Viña Pedrosa Crianza', '23,75 €', 'Frutos del bosque, vainilla y café. Sírvelo a 16 o 17 °C.', 'vina-pedrosa-crianza', 'cata-de-cepa-gavilan-crianza-el-otero-la-navilla-y-reserva', '#23020a', '#8a0f2c', .97, 0, 1.62],
  ['valdealto', 'Valdealto Rosé', '23,90 €', 'Fresco y delicado, de uva cabernet sauvignon.', 'valdealto-rose', 'cata-de-viognier-rose-y-vendimia-tardia', '#d8674f', '#f6a58a', .72, 0, 1.6],
  ['rocalima', 'Viñedos Verticales Rocalima', '19 €', 'Blanco de uva doradilla, de las Sierras de Málaga.', 'vinedos-verticales-rocalima', 'cata-de-rocalima-el-camaleon-y-noctiluca', '#c98a1c', '#f3cf66', .7, 0, 1.58],
  ['musa', 'Musa Domaine', '19,60 €', 'Mora, arándano y grosella, con doce meses en roble francés.', 'musa-domaine', 'cata-de-musa-domaine', '#1d020d', '#74102f', .97, 0, 1.6],
  ['cloe', 'Doña Felisa Cloe Brut Nature', '23,50 €', 'Burbuja fina, flores blancas y frutos secos. Sírvelo entre 7 y 10 °C.', 'dona-felisa-cloe-brut-nature', 'cata-de-cloe-chardonnay-cloe-brut-nature-seis-seis-y-doble-12', '#d3a63a', '#f8e08f', .62, 1, 1.66],
  ['santa-agueda', 'Santa Águeda Naranja', '14,40 €', 'Macerado seis meses con cáscara de naranja amarga.', 'santa-agueda-naranja', 'cata-santa-agueda', '#7e2c06', '#e2801f', .88, 0, 1.56],
  ['villafranca', 'Cantariña Villafranca 2022', '19,90 €', 'Granate brillante, con frutos rojos, especias y monte bajo.', 'cantarina-villafranca-2022', 'cata-de-villafranca', '#30030e', '#a01733', .95, 0, 1.6]
];
const raiz = document.querySelector('[data-mc]');
const escena = raiz.querySelector('[data-escena]');
const N = VINOS.length, mod = i => ((i % N) + N) % N;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve por su cuenta, pero al tocarla cambia suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let actual = 0, irA = () => {};
const q = s => raiz.querySelector('[data-mc-' + s + ']');

function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i;
  const v = VINOS[i];
  q('nombre').textContent = v[1]; q('precio').textContent = v[2]; q('nota').textContent = v[3];
  q('ver').href = 'producto/' + v[4] + '.html'; q('cata').href = 'producto/' + v[5] + '.html';
}
raiz.querySelectorAll('[data-mc-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mcPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});

function sinWebgl() {
  escena.style.display = 'none'; const f = q('foto'); f.hidden = false;
  q('ayuda').textContent = 'Pasa de una botella a otra con los botones y mira quién te la explica en vídeo.';
  irA = d => {
    pintaFicha(actual + d); const v = VINOS[actual], [c, b] = f.querySelectorAll('img');
    c.src = 'assets/pieza3d/c-' + v[0] + '.webp'; c.alt = 'Cata en vídeo de ' + v[1]; b.src = 'assets/pieza3d/v-' + v[0] + '.webp'; b.alt = 'Botella de ' + v[1];
  };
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
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // el escenario sale siempre igual
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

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
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#150c0c'); S.fog = new T.Fog('#150c0c', 9, 17);
  const cam = new T.PerspectiveCamera(29, 1, .1, 40);
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };

  // luces: foco cálido sobre la mesa, dos apliques en la pared y el resplandor de la pantalla
  S.add(new T.HemisphereLight('#ffe3c4', '#2a1512', .55));
  const foco = new T.SpotLight('#ffdcae', 95, 16, .62, .8, 1.8);
  foco.position.set(3.2, 5.6, 3.6); foco.target.position.set(-.2, 0, .1); foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 2; foco.shadow.camera.far = 11; foco.shadow.bias = -.0008; foco.shadow.radius = 6;
  S.add(foco, foco.target);
  for (const [x, i] of [[-3.7, 9], [3.9, 10]]) { const p = new T.PointLight('#ffb478', i, 8, 1.7); p.position.set(x, 3.35, -2.5); S.add(p); }
  const brillo = new T.PointLight('#ffffff', 2.4, 5, 1.6); brillo.position.set(.2, 1.4, -1.5); S.add(brillo);

  // pared de ladrillo
  const ladrillo = lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#4a3c33'; g.fillRect(0, 0, w, h); const n = 16, a = h / n, l = w / 6;
    for (let f = 0; f < n; f++) for (let c = -1; c < 7; c++) {
      const x = c * l + (f % 2 ? l / 2 : 0), t = 14 + azar() * 12, lu = 30 + azar() * 14;
      g.fillStyle = `hsl(${t},${20 + azar() * 10}%,${lu - 6}%)`; g.beginPath(); g.roundRect(x + 5, f * a + 5, l - 10, a - 10, 6); g.fill();
      for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${azar() > .5 ? '255,220,190' : '20,8,4'},${azar() * .13})`; g.fillRect(x + 6 + azar() * (l - 22), f * a + 6 + azar() * (a - 18), 2 + azar() * 12, 1 + azar() * 5); }
    }
  });
  const pared = new T.Mesh(new T.PlaneGeometry(22, 9), new T.MeshStandardMaterial({ map: tex(ladrillo, 7, 2.9), roughness: 1 }));
  pared.position.set(0, 2.6, -4.7); S.add(pared);

  // barricas apiladas
  const duela = lienzo(1024, 512, (g, w, h) => {
    const n = 24, a = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${26 + azar() * 6},46%,${32 + azar() * 10}%)`; g.fillRect(i * a, 0, a, h);
      for (let k = 0; k < 16; k++) { g.fillStyle = `rgba(${azar() > .5 ? '30,12,2' : '235,180,115'},${azar() * .16})`; g.fillRect(i * a + azar() * a, 0, 1 + azar() * 2, h); }
      g.fillStyle = 'rgba(14,5,1,.8)'; g.fillRect(i * a, 0, 3, h);
    }
  });
  const tapaB = lienzo(512, 512, (g, w) => {
    const n = 9, a = w / n; g.save(); g.beginPath(); g.arc(256, 256, 256, 0, 7); g.clip();
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${28 + azar() * 6},48%,${38 + azar() * 10}%)`; g.fillRect(i * a, 0, a, w);
      for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${azar() > .5 ? '30,12,2' : '240,190,125'},${azar() * .15})`; g.fillRect(i * a + azar() * a, 0, 1 + azar() * 2, w); }
      g.fillStyle = 'rgba(14,5,1,.8)'; g.fillRect(i * a, 0, 3, w);
    }
    const d = g.createRadialGradient(256, 256, 120, 256, 256, 256); d.addColorStop(0, 'rgba(15,5,0,0)'); d.addColorStop(1, 'rgba(15,5,0,.6)'); g.fillStyle = d; g.fillRect(0, 0, w, w); g.restore();
  });
  const LB = 1.5, rb = u => .47 + .11 * Math.sin(u * Math.PI);
  const gB = new T.LatheGeometry(Array.from({ length: 17 }, (_, i) => new T.Vector2(rb(i / 16), (i / 16 - .5) * LB)), 40).rotateX(Math.PI / 2);
  const gT = new T.CircleGeometry(.45, 40).translate(0, 0, LB / 2 - .05);
  const aros = [[0, .055], [.1, .15], [.26, .3], [.7, .74], [.85, .9]].map(([a, b]) => new T.LatheGeometry([new T.Vector2(rb(a) - .03, (a - .5) * -LB), new T.Vector2(rb(a) + .012, (a - .5) * -LB), new T.Vector2(rb(b) + .012, (b - .5) * -LB)], 40).rotateX(-Math.PI / 2 + Math.PI));
  const sitios = [];
  for (let f = 0; f < 3; f++) for (let c = 0; c < 9 - f; c++) sitios.push([(c - (8 - f) / 2) * 1.2, -.25 + f * 1.04, -3.35 - f * .05]);
  const O = new T.Object3D(), inst = (g, m) => { const k = new T.InstancedMesh(g, m, sitios.length); k.frustumCulled = false; sitios.forEach((p, i) => { O.position.set(...p); O.rotation.z = i * 1.7; O.updateMatrix(); k.setMatrixAt(i, O.matrix); }); S.add(k); };
  const hierro = new T.MeshStandardMaterial({ color: '#7d7571', roughness: .5, metalness: .55, side: T.DoubleSide });
  inst(gB, new T.MeshStandardMaterial({ map: tex(duela), roughness: .8, side: T.DoubleSide }));
  inst(gT, new T.MeshStandardMaterial({ map: tex(tapaB), roughness: .8 })); aros.forEach(g => inst(g, hierro));

  // mesa de roble
  const roble = lienzo(2048, 1024, (g, w, h) => {
    const n = 5, a = h / n;
    for (let i = 0; i < n; i++) {
      const t = 25 + azar() * 5, l = 27 + azar() * 7; g.fillStyle = `hsl(${t},47%,${l}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 90; k++) {
        const y = i * a + azar() * a, am = 3 + azar() * 12, fa = azar() * 6; g.strokeStyle = `rgba(${azar() > .45 ? '32,13,3' : '232,170,105'},${.03 + azar() * .13})`; g.lineWidth = .8 + azar() * 2.6; g.beginPath();
        for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 + fa) * am); g.stroke();
      }
      g.fillStyle = 'rgba(12,4,1,.85)'; g.fillRect(0, i * a, w, 5); g.fillStyle = 'rgba(255,205,150,.13)'; g.fillRect(0, i * a + 5, w, 3);
    }
  });
  const mesa = new T.Mesh(new T.BoxGeometry(12, .16, 3.6), new T.MeshStandardMaterial({ map: tex(roble, 1.7, 1), roughness: .56, metalness: .02 }));
  mesa.position.set(0, -.08, .55); mesa.receiveShadow = true; S.add(mesa);

  // fotos
  const carga = new T.TextureLoader(), dame = n => carga.loadAsync(new URL('./' + n + '.webp', import.meta.url).href).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni; return t; });
  const [fotos, catas] = await Promise.all([Promise.all(VINOS.map(v => dame('v-' + v[0]))), Promise.all(VINOS.map(v => dame('c-' + v[0])))]);
  const media = catas.map(t => { const c = lienzo(1, 1, g => g.drawImage(t.image, 0, 0, 1, 1)).getContext('2d').getImageData(0, 0, 1, 1).data; return new T.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace).lerp(new T.Color('#ffffff'), .25); });

  // pantalla con el fotograma real de cada cata
  const pantalla = new T.Group(); S.add(pantalla);
  const uP = { a: { value: catas[0] }, b: { value: catas[1] }, m: { value: 0 } };
  const cristal = new T.Mesh(new T.PlaneGeometry(1.6, .9), new T.ShaderMaterial({ uniforms: uP,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D a,b;uniform float m;varying vec2 vU;void main(){
      float k=smoothstep(0.,1.,clamp((m*1.5-.25)+(vU.x-.5)*-.5,0.,1.));vec3 c=mix(texture2D(a,vU).rgb,texture2D(b,vU).rgb,k);
      vec2 p=(vU-vec2(.93,.875))*vec2(1.6,.9);float d=length(p),e=.0022;float aro=smoothstep(.052+e,.052-e,d);
      float tri=smoothstep(-e,e,p.x+.015)*smoothstep(-e,e,.026-p.x*.866-abs(p.y)*.9);
      c*=1.-.3*smoothstep(.075,.045,d);c=mix(c,vec3(1.),aro*.94);c=mix(c,vec3(.42,.03,.09),tri*aro);
      gl_FragColor=vec4(c*.96,1.);\n#include <colorspace_fragment>\n}` }));
  const marco = new T.Mesh(new T.BoxGeometry(1.66, .96, .05), new T.MeshStandardMaterial({ color: '#0c0a0a', roughness: .4, metalness: .3 })); marco.position.z = -.03;
  pantalla.add(marco, cristal);

  // botellas: su foto recortada, con su sombra y su reflejo en la madera
  const mancha = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, 'rgba(10,3,0,.85)'); d.addColorStop(.5, 'rgba(10,3,0,.42)'); d.addColorStop(1, 'rgba(10,3,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const gM = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const botellas = fotos.map((t, i) => {
    const alto = VINOS[i][10], ancho = alto * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, alto, 12, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (ancho / 2); p.setZ(k, Math.sqrt(Math.max(0, 1 - u * u)) * ancho * .12); }
    g.translate(0, alto / 2, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, fog: false }), malla = new T.Mesh(g, m);
    malla.castShadow = true; malla.userData.i = i; malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(gM, new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false })); s.scale.set(ancho * 1.6, 1, ancho * .8); s.renderOrder = 2;
    const mr = new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide });
    mr.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=.2*pow(1.-smoothstep(0.,.42,vMapUv.y),1.6);'); };
    const re = new T.Mesh(g, mr); re.scale.y = -1; re.renderOrder = 1; S.add(malla, s, re); return { malla, s, re, m, mr };
  });

  // copa: el cuenco sigue una curva, la misma que recorta el vino
  const HC = .74, RC = .335, Y0 = .52, radio = t => t < .4 ? RC * Math.sqrt(Math.max(0, 1 - ((.4 - t) / .4) ** 2)) : RC * (1 - .34 * ((t - .4) / .6) ** 2);
  const copa = new T.Group(); S.add(copa);
  const perfil = [[0, .012], [.3, .008], [.31, .014], [.29, .022], [.12, .04], [.045, .075], [.022, .14], [.019, .3], [.021, .44], [.045, .505]].map(p => new T.Vector2(...p));
  for (let i = 3; i <= 48; i++) { const t = i / 48; perfil.push(new T.Vector2(radio(t), Y0 + t * HC)); }
  const gC = new T.LatheGeometry(perfil, 72);
  const vsC = 'varying vec3 vN,vV,vP;void main(){vP=position;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}';
  const vidrio = (side, k) => new T.ShaderMaterial({ side, transparent: true, depthWrite: false, uniforms: { k: { value: k } }, vertexShader: vsC,
    fragmentShader: `uniform float k;varying vec3 vN,vV,vP;
      float caja(vec3 r,vec4 b){return smoothstep(b.x-.05,b.x+.05,r.x)*smoothstep(b.y+.05,b.y-.05,r.x)*smoothstep(b.z-.08,b.z+.08,r.y)*smoothstep(b.w+.08,b.w-.08,r.y);}
      void main(){vec3 n=normalize(vN),v=normalize(vV);if(dot(n,v)<0.)n=-n;float f=pow(1.-dot(n,v),3.);vec3 q=reflect(-v,n);
      float l=caja(q,vec4(-.93,-.68,-.25,.6))*.62+caja(q,vec4(.55,.7,.05,.62))*.75;
      float pie=smoothstep(.1,.0,vP.y)*.03;float bajo=mix(.45,1.,smoothstep(.02,.3,vP.y));
      vec3 c=mix(vec3(.93,.84,.77),vec3(1.,.97,.93),l);
      gl_FragColor=vec4(c,clamp((.03+f*.62*bajo+l*bajo+pie)*k,0.,.95));\n#include <colorspace_fragment>\n}` });
  const atras = new T.Mesh(gC, vidrio(T.BackSide, .55)), delante = new T.Mesh(gC, vidrio(T.FrontSide, 1)); atras.renderOrder = 20; delante.renderOrder = 26;
  const uV = { hondo: { value: new T.Color() }, borde: { value: new T.Color() }, alfa: { value: 1 }, nivel: { value: .3 }, paso: { value: 1 }, nor: { value: new T.Vector3(0, 1, 0) } };
  const luzV = `uniform vec3 hondo,borde,nor;uniform float alfa,nivel,paso;varying vec3 vN,vV,vP;`;
  const perfilV = []; for (let i = 0; i <= 44; i++) { const t = i / 44 * .92; perfilV.push(new T.Vector2(radio(t) * .965, t * HC + .008)); }
  const vino = new T.Mesh(new T.LatheGeometry(perfilV, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uV, vertexShader: vsC, fragmentShader: luzV + `
      void main(){float h=dot(vP-vec3(0.,nivel,0.),nor);if(h>0.)discard;vec3 n=normalize(vN),v=normalize(vV);float c=max(dot(n,v),0.);
      float fino=pow(1.-c,2.2);vec3 col=mix(hondo,borde,clamp(fino*mix(.55,.95,paso)+smoothstep(-.04,0.,h)*.4,0.,1.));
      col+=borde*pow(max(dot(n,normalize(vec3(-.62,-.42,.62))),0.),5.)*mix(.22,1.15,paso);
      col+=vec3(1.,.93,.85)*pow(max(dot(n,normalize(vec3(.42,.5,.78))),0.),70.)*.5;
      gl_FragColor=vec4(col,clamp(alfa+fino*.2,0.,1.));\n#include <colorspace_fragment>\n}` }));
  const cara = new T.Mesh(new T.CircleGeometry(RC * 1.5, 72).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: uV,
    vertexShader: `uniform vec3 nor;uniform float nivel;varying vec3 vN,vV,vP;void main(){vec3 p=position;p.y=nivel-(nor.x*p.x+nor.z*p.z)/nor.y;vP=p;vec4 q=modelViewMatrix*vec4(p,1.);vN=normalMatrix*nor;vV=-q.xyz;gl_Position=projectionMatrix*q;}`,
    fragmentShader: luzV + `float rad(float t){return t<.4?${RC}*sqrt(max(0.,1.-pow((.4-t)/.4,2.))):${RC}*(1.-.34*pow((t-.4)/.6,2.));}
      void main(){float R=rad(vP.y/${HC})*.965,d=length(vP.xz);if(d>R||vP.y<.01)discard;float o=smoothstep(R*.72,R,d);
      float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.);vec3 col=mix(mix(hondo,borde,.1+.14*paso),borde*mix(.8,1.15,paso),o)+vec3(1.,.9,.8)*f*.2+vec3(1.,.95,.9)*smoothstep(.93,1.,d/R)*.12;
      gl_FragColor=vec4(col,clamp(alfa+.06,0.,1.)*smoothstep(R,R-fwidth(d)*1.6,d));\n#include <colorspace_fragment>\n}` }));
  vino.position.y = cara.position.y = Y0; vino.renderOrder = 22; cara.renderOrder = 23; cara.frustumCulled = false;
  const nB = 70, pB = new Float32Array(nB * 3), sB = Array.from({ length: nB }, () => [azar() * 6.28, Math.sqrt(azar()), azar(), .5 + azar()]);
  const gBu = new T.BufferGeometry(); gBu.setAttribute('position', new T.BufferAttribute(pB, 3));
  const mBu = new T.PointsMaterial({ map: tex(lienzo(32, 32, g => { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); })), size: .016, transparent: true, depthWrite: false, opacity: 0, color: '#fffbe6' });
  const burbujas = new T.Points(gBu, mBu); burbujas.position.y = Y0; burbujas.renderOrder = 24; burbujas.frustumCulled = false;
  const labio = new T.Mesh(new T.TorusGeometry(radio(1), .0055, 10, 96).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff3e6', transparent: true, opacity: .5, depthWrite: false })); labio.position.y = Y0 + HC; labio.renderOrder = 27;
  copa.add(labio, atras, vino, cara, burbujas, delante);
  const pieCopa = new T.Mesh(gM, new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: .6 })); pieCopa.scale.set(.95, 1, .6); pieCopa.position.y = .004; pieCopa.renderOrder = 3;
  // la luz que atraviesa el vino y tiñe la mesa
  const halo = tex(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.35, 'rgba(255,255,255,.45)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
  const tinte = new T.Mesh(gM, new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })); tinte.scale.set(.95, 1, .5); tinte.position.set(-.36, .006, -.12); tinte.rotation.y = .35; tinte.renderOrder = 4;
  copa.add(pieCopa, tinte);

  const colH = VINOS.map(v => new T.Color(v[6])), colB = VINOS.map(v => new T.Color(v[7]));
  const L = { bx: -.95, gx: .1, izq: .62, der: .62, sep: 1.75, zf: .75, zb: -.45 };
  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, incl = 0, vIncl = 0, giroO = 0, velo = 0;

  function coloca() {
    const base = Math.floor(pos), fr = pos - base, i0 = mod(base), i1 = mod(base + 1), k = suave(.12, .88, fr);
    botellas.forEach(({ malla, s, re, m, mr }, i) => {
      let d = mod(i - pos); if (d > N / 2) d -= N; const a = Math.abs(d), c = 1 - suave(0, 1, a);
      const x = d <= 0 ? L.bx + Math.max(d, -1) * (L.izq + .1) + Math.min(0, d + 1) * L.izq : L.bx + Math.min(d, 1) * L.sep + Math.max(0, d - 1) * L.der, z = L.zb + (L.zf - L.zb) * c - Math.max(0, a - 1) * .1;
      const op = 1 - (d < 0 ? suave(L.fin, L.fin + .8, a) : suave(2.4, 3.2, a)), luz = .34 + .66 * Math.pow(c, 1.2);
      malla.position.set(x, .002, z); re.position.set(x, 0, z); s.position.set(x, .005, z + .02);
      malla.rotation.y = re.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z) * .8;
      m.color.setScalar(luz); mr.color.setScalar(luz); m.opacity = op; mr.opacity = op; s.material.opacity = op; malla.visible = re.visible = s.visible = op > .01;
      malla.renderOrder = 10 + Math.round(c * 5); malla.castShadow = op > .6;
    });
    uP.a.value = catas[i0]; uP.b.value = catas[i1]; uP.m.value = k; brillo.color.copy(media[i0]).lerp(media[i1], k);
    // la copa se vacía a medio camino y se sirve con el vino que llega
    const lleno = Math.abs(fr - .5) * 2, n = suave(.02, .85, lleno), kc = fr < .5 ? i0 : i1;
    uV.hondo.value.copy(colH[kc]); uV.borde.value.copy(colB[kc]); uV.alfa.value = VINOS[kc][8]; uV.paso.value = VINOS[kc][8] > .93 ? 0 : 1; uV.nivel.value = .03 + .27 * n;
    tinte.material.color.copy(colB[kc]); tinte.material.opacity = (VINOS[kc][8] > .93 ? .3 : .42) * n; mBu.opacity = VINOS[kc][9] * n * .8;
    uV.nor.value.set(Math.sin(incl), 1, Math.sin(giroO) * .35 * incl).normalize();
    if (VINOS[kc][9]) {
      const niv = uV.nivel.value;
      sB.forEach(([an, ra, f, v], j) => { const y = ((f + reloj * .16 * v) % 1) * (niv - .015) + .01, R = radio(y / HC) * .82 * ra; pB[j * 3] = Math.cos(an) * R; pB[j * 3 + 1] = y; pB[j * 3 + 2] = Math.sin(an) * R; });
      gBu.attributes.position.needsUpdate = true;
    }
    copa.rotation.z = -incl * .1;
    pintaFicha(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    if (innerWidth <= 860) {
      Object.assign(L, { bx: -.5, gx: .42, fin: 2.4, izq: .5, der: .5, sep: 1.55, zf: .75, zb: -.4 });
      cam.fov = 31; cam.position.set(0, 1.75, 7.1); cam.lookAt(0, 1.16, 0); cam.clearViewOffset();
      pantalla.scale.setScalar(Math.min(2.5, 1.86 * w / h * 1.62)); pantalla.position.set(0, 2.05, -2);
    } else {
      Object.assign(L, { bx: -.98, gx: .06, fin: 1.15, izq: .62, der: .6, sep: 1.95, zf: .75, zb: -.45 });
      cam.fov = 28; cam.position.set(0, 1.7, 7.2); cam.lookAt(0, 1.14, 0); cam.setViewOffset(w, h, -w * .165, 0, w, h);
      pantalla.scale.setScalar(2.1); pantalla.position.set(.32, 1.8, -2.2);
    }
    copa.position.set(L.gx, 0, L.zf + .12);
    cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; coloca(); despierta();
  }
  let posS = 9, nR = 0, sR = 0, lento = false, arranque = 0;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), qu = quieto(), sv = sinVida(), previo = pos;
    if (antes && !arrastra && pos === meta && Math.abs(vIncl) < .02 && real < .03 && !qu) { despierta(); return; } // en reposo, la mitad de cuadros
    antes = ms; mideRitmo(real); if (!sv) reloj += dt;
    if (qu) pos = meta; else pos += (meta - pos) * (1 - Math.exp(-dt * (arrastra ? 20 : 5.5)));
    if (Math.abs(meta - pos) < .0006) pos = meta;
    // el vino se mece con el tirón, como en la mano
    const v = qu ? 0 : (pos - previo) / dt, ac = Math.max(-9, Math.min(9, (v - velo) / dt)); velo = v;
    if (qu) incl = vIncl = 0; else for (let k = 0; k < 4; k++) { const h = dt / 4; vIncl += (-incl * 95 - vIncl * 3.4 + ac * 1.5 + v * 5) * h; incl = Math.max(-.42, Math.min(.42, incl + vIncl * h)); }
    giroO = reloj * 5; if (!sv && !lento && Math.abs(incl) < .02) vIncl += Math.sin(reloj * 1.7) * .012;
    coloca();
    if (pos !== posS) { r.shadowMap.needsUpdate = true; posS = pos; }
    r.render(S, cam);
    if (pos !== meta || (!qu && (Math.abs(vIncl) > .02 || Math.abs(incl) > .004)) || (!sv && (!lento || VINOS[mod(Math.round(pos))][9]))) despierta(); else antes = 0;
  }
  // si el equipo va justo, deja de mecerse en reposo y baja algo la resolución, nunca hasta verse borroso; los dos primeros segundos no cuentan
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += Math.min(s, .25); return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastre con ratón y dedo; un toque en otra botella la acerca, en la de delante abre su ficha y en la pantalla, la cata
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects([...botellas.filter(p => p.malla.visible).map(p => p.malla), cristal])[0]; return t && t.object; };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = pos;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  const paso = () => Math.min(300, Math.max(150, escena.clientWidth * .24));
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / paso(); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      meta = Math.round(m0); const o = tocado(e);
      if (o === cristal) { location.href = 'producto/' + VINOS[mod(meta)][5] + '.html'; return; }
      if (o) { let d = mod(o.userData.i - meta); if (d > N / 2) d -= N; if (!d) { location.href = 'producto/' + VINOS[o.userData.i][4] + '.html'; return; } irA(d); }
    } else {
      const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-.9, Math.min(.9, -vx * .5)) : 0, d = meta + imp - m0;
      meta = Math.round(m0) + (Math.abs(d) < .22 ? 0 : Math.sign(d) * Math.max(1, Math.round(Math.abs(d)))); // con un tirón corto ya pasa a la siguiente
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!sinVida()) pos = -.9; // al llegar, se sirve la primera copa
  medida(); coloca(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
