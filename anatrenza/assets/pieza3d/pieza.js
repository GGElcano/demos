// Tres hilos que se trenzan al avanzar. Las fotos colgadas son las suyas; el cordón y la pared están modelados.
const PASOS = [
  ['diagnostico', 'diagnostico-financiero', 'Diagnóstico financiero', 'Hablamos 30 minutos y te enviamos un informe. Es gratis.', ['Tus puntos fuertes', 'Tus puntos débiles', 'Por dónde empezar', 'Sin preparar documentación', 'Sin compromiso']],
  ['plan-financiero', 'plan-financiero', 'Plan Financiero', 'En 30 días tendrás una foto financiera de tu empresa.', ['Análisis financiero', 'Presupuestos', 'Endeudamiento bancario', 'Crecimiento y expansión', 'Plan de acción']],
  ['plan-negocio', 'plan-de-negocio', 'Plan de Negocio', 'En 60 días tendrás una visión global de tu empresa.', ['Análisis financiero', 'Personal y procesos', 'Acciones de marketing', 'Plan de expansión', 'Plan de acción']],
  ['mentoria', 'mentoria-finanzas', 'Mentoría Finanzas', 'Toma el control de tus finanzas en 90 días.', ['Análisis financiero', 'Presupuestos', 'Estrategia y seguimiento', 'Formación a tu equipo', 'Plan estratégico']],
  ['director', 'director-financiero-externo', 'Director Financiero Externo', 'Trabajamos junto a ti mes a mes, como uno más de tu empresa.', ['Análisis financiero', 'Presupuestos', 'Estrategia y seguimiento', 'Mejoras del plan estratégico', 'Financiación bancaria']]
];
const raiz = document.querySelector('[data-tz]'), escena = raiz.querySelector('[data-escena]');
const q1 = s => raiz.querySelector(s), ULT = PASOS.length - 1, INI = 1;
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
const acota = (v, a, b) => Math.max(a, Math.min(b, v));
let actual = INI, irA = i => pinta(i);
const botones = [...raiz.querySelectorAll('[data-tz-ir]')], caja = q1('[data-tz-ficha]'), lista = q1('[data-tz-lista]');

function pinta(i) {
  i = acota(i, 0, ULT); if (i === actual) return; actual = i;
  const p = PASOS[i];
  q1('[data-tz-nombre]').textContent = p[2]; q1('[data-tz-frase]').textContent = p[3];
  q1('[data-tz-ver]').href = 'producto/' + p[1] + '.html';
  lista.replaceChildren(...p[4].map(t => Object.assign(document.createElement('li'), { textContent: t })));
  botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const f = q1('[data-tz-foto] img'); f.src = 'assets/pieza3d/c-' + p[0] + '.webp'; f.alt = p[2];
}
botones.forEach(b => b.addEventListener('click', () => irA(+b.dataset.tzIr)));
escena.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { irA(acota(actual + d, 0, ULT)); e.preventDefault(); }
});
function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; q1('[data-tz-foto]').hidden = false;
  q1('.tz-txt p').textContent = 'Elige cuánto tiempo quieres trabajar con Ana y mira qué incluye.'; irA = pinta;
}
function hayWebgl() { return !!window.WebGL2RenderingContext; }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect(); import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; // preguntar por los fallos de cada material para la página entera
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.setSize(escena.clientWidth, escena.clientHeight, false); // el tamaño, ya: pedirlo al final obligaba a esperar a que la tarjeta acabara todo lo pendiente
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(); S.background = new T.Color('#0a3342');
  const cam = new T.PerspectiveCamera(28, 1, .1, 60), D = 8.4, YT = .86;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());

  await respira();
  // luces: viajan con la cámara para que cada foto quede bien iluminada
  S.add(new T.HemisphereLight('#dff1f7', '#0b2a36', 1.15));
  const foco = new T.SpotLight('#ffe9cc', 330, 30, .62, .85, 1.8), diana = new T.Object3D();
  foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 5; foco.shadow.camera.far = 20;
  foco.shadow.bias = -.0004; foco.shadow.normalBias = .02; foco.shadow.radius = 6; foco.target = diana; S.add(foco, diana);
  const contra = new T.DirectionalLight('#7fd0ea', .9); S.add(contra, contra.target);

  await respira();
  // pared de despacho con molduras
  const yeso = document.createElement('canvas'); yeso.width = yeso.height = 512; const g = yeso.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = azar() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; const s = 1 + azar() * 3; g.fillRect(azar() * 512, azar() * 512, s * 2, s); }
  const tY = new T.CanvasTexture(yeso); tY.wrapS = tY.wrapT = T.RepeatWrapping; tY.repeat.set(26, 5);
  const largo = D * ULT + 40, mPared = new T.MeshStandardMaterial({ color: '#0f4356', roughness: .93, bumpMap: tY, bumpScale: .5 });
  const pared = new T.Mesh(new T.PlaneGeometry(largo, 14), mPared); pared.position.set(D * ULT / 2, 0, -1.15); pared.receiveShadow = true; S.add(pared);
  const mMold = new T.MeshStandardMaterial({ color: '#12495d', roughness: .75 });
  const marco = new T.Shape(), W = D * .44, H = 3.3, a = .11;
  marco.moveTo(-W, -H); marco.lineTo(W, -H); marco.lineTo(W, H); marco.lineTo(-W, H); marco.closePath();
  const hueco = new T.Path(); hueco.moveTo(-W + a, -H + a); hueco.lineTo(-W + a, H - a); hueco.lineTo(W - a, H - a); hueco.lineTo(W - a, -H + a); hueco.closePath(); marco.holes.push(hueco);
  const gM = new T.ExtrudeGeometry(marco, { depth: .03, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 4 });
  const mold = new T.InstancedMesh(gM, mMold, ULT + 5), mm = new T.Matrix4(); mold.castShadow = mold.receiveShadow = true; mold.frustumCulled = false;
  for (let i = 0; i < ULT + 5; i++) mold.setMatrixAt(i, mm.makeTranslation((i - 2) * D, .75, -1.15)); S.add(mold);

  await respira();
  // cordón: tres hilos de siete cabos retorcidos; el trenzado se calcula en la tarjeta gráfica
  const uX = { value: 0 }, uFrente = { value: 0 }, uT = { value: 0 }, uTira = { value: 0 };
  const DS = .05, NS = 400, NR = 8, NC = 21, pos = new Float32Array(NC * NS * (NR + 1) * 3), idx = [];
  let c = 0;
  for (let y = 0; y < NC; y++) for (let i = 0; i < NS; i++) for (let j = 0; j <= NR; j++) { pos[c++] = i - NS / 2; pos[c++] = j / NR * Math.PI * 2; pos[c++] = y; }
  for (let y = 0; y < NC; y++) for (let i = 0; i < NS - 1; i++) for (let j = 0; j < NR; j++) { const p = (y * NS + i) * (NR + 1) + j, s = p + NR + 1; idx.push(p, p + 1, s, s, p + 1, s + 1); }
  const gC = new T.BufferGeometry(); gC.setAttribute('position', new T.BufferAttribute(pos, 3)); gC.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)); gC.setIndex(idx);
  const CAB = `uniform float uX,uFrente,uT,uTira; varying float vK; varying vec2 vF;
    vec3 hilo(float x,float k){
      float b=smoothstep(uFrente+2.3,uFrente-1.7,x), f=x*1.95+k*2.0943951;
      vec3 t=vec3(0.,sin(f)*.33,sin(f*2.)*.2);
      float o=k-1.;
      vec3 s=vec3(0.,o*-.5+.17*sin(x*.75+k*2.3+uT*.5)+.07*sin(x*1.7+k*4.1-uT*.4),.24*sin(x*.6+k*2.6));
      s.y+=uTira*.12*sin(x*1.3+k*2.);
      return vec3(x,0.,0.)+mix(s,t,b);
    }
    void cabo(vec3 a,out vec3 P,out vec3 N){
      float x=uX+a.x*${DS.toFixed(3)}, k=floor(a.z/7.), m=a.z-k*7.;
      vec3 c=hilo(x,k), d=normalize(hilo(x+.03,k)-c), n=normalize(cross(vec3(0.,0.,1.),d)), q=cross(d,n);
      float g=m*1.0471976+x*4.6, e=m>5.5?0.:.118;
      vec3 l=n*cos(a.y)+q*sin(a.y);
      N=l; P=c+(n*cos(g)+q*sin(g))*e+l*.071; vK=k; vF=vec2(a.y,x);
    }\n`;
  const trenzaV = sh => {
    Object.assign(sh.uniforms, { uX, uFrente, uT, uTira });
    sh.vertexShader = CAB + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 cP,cN;cabo(position,cP,cN);vec3 objectNormal=cN;').replace('#include <begin_vertex>', sh.vertexShader.includes('#include <beginnormal_vertex>') && !sh.esSombra ? 'vec3 transformed=cP;' : 'vec3 sP,sN;cabo(position,sP,sN);vec3 transformed=sP;');
  };
  const mC = new T.MeshPhysicalMaterial({ roughness: .62, sheen: .6, sheenRoughness: .45, sheenColor: new T.Color('#fff2df') });
  mC.onBeforeCompile = sh => {
    trenzaV(sh);
    sh.fragmentShader = 'varying float vK; varying vec2 vF;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 cA=vec3(.93,.30,.008),cB=vec3(.93,.86,.80),cC=vec3(.018,.37,.60);
      float fb=sin(vF.x*3.-vF.y*46.), aw=fwidth(vF.y)*46.; fb*=smoothstep(3.,.6,aw);
      diffuseColor.rgb=(vK<.5?cA:(vK<1.5?cB:cC))*(.9+.13*fb);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+vec3(.16*cos(vF.x*3.-vF.y*46.)*smoothstep(3.,.6,aw),0.,0.));');
  };
  const cordon = new T.Mesh(gC, mC); cordon.position.y = YT; cordon.frustumCulled = false; cordon.castShadow = cordon.receiveShadow = true;
  const mS = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); mS.onBeforeCompile = sh => { sh.esSombra = true; trenzaV(sh); };
  cordon.customDepthMaterial = mS; S.add(cordon);

  await respira();
  // fotos en papel grueso, colgadas del cordón con dos lazadas
  const L = 2.62, carga = new T.TextureLoader();
  const fotos = await Promise.all(PASOS.map(p => carga.loadAsync(new URL('./c-' + p[0] + '.webp', import.meta.url).href)));
  const papel = new T.Shape(), h = L / 2 + .07, rr = .05;
  papel.moveTo(-h + rr, -h); papel.lineTo(h - rr, -h); papel.quadraticCurveTo(h, -h, h, -h + rr); papel.lineTo(h, h - rr); papel.quadraticCurveTo(h, h, h - rr, h); papel.lineTo(-h + rr, h); papel.quadraticCurveTo(-h, h, -h, h - rr); papel.lineTo(-h, -h + rr); papel.quadraticCurveTo(-h, -h, -h + rr, -h);
  const gP = new T.ExtrudeGeometry(papel, { depth: .035, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 6 });
  const mP = new T.MeshStandardMaterial({ color: '#fffdfa', roughness: .8, emissive: '#fff6ea', emissiveIntensity: .22 }), laton = new T.MeshStandardMaterial({ color: '#e0a94a', roughness: .32, metalness: .6, emissive: '#5a3a0c', emissiveIntensity: .35 });
  const gL = new T.TorusGeometry(.56, .017, 10, 56), gO = new T.TorusGeometry(.055, .018, 10, 24);
  const cartas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const G = new T.Group(); G.position.set(i * D, YT, 0);
    const p = new T.Mesh(gP, mP); p.position.set(0, -.68 - h, .1); p.castShadow = true;
    const f = new T.Mesh(new T.PlaneGeometry(L, L), new T.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(0, -.68 - h, .148); f.userData.i = i;
    G.add(p, f);
    for (const x of [-.95, .95]) {
      const l = new T.Mesh(gL, laton); l.position.set(x, -.17, .06); l.rotation.y = Math.PI / 2 - .32 * Math.sign(x); l.scale.set(.82, 1.02, 1); l.castShadow = true;
      const o = new T.Mesh(gO, laton); o.position.set(x, -.76, .15); G.add(l, o);
    }
    S.add(G); return { G, f };
  });

  let u = sinVida() ? actual : 0, meta = actual, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, movil = false, bal = 0, vBal = 0, ladoX = 0, ladoM = 0;
  function coloca() {
    const x = u * D; cam.position.set(x + ladoX * .5, .35, movil ? 12.4 : 13); cam.lookAt(x, movil ? -.42 : .04, 0);
    foco.position.set(x - 3.2, 5.6, 9.5); diana.position.set(x + .2, -.3, 0); contra.position.set(x + 6, 2, 5); contra.target.position.set(x, 0, 0);
    uX.value = Math.round(x / DS) * DS;
    uFrente.value = x - 3.6 + 12.6 * u / ULT;
    cartas.forEach(({ G }, i) => { G.rotation.z = bal; G.rotation.y = (i - u) * -.35; G.visible = Math.abs(i - u) < 1.6; });
    pinta(Math.round(u));
    const lejos = Math.min(1, Math.abs(u - Math.round(u)) * 3.4), op = movil ? 1 : 1 - lejos * lejos;
    caja.style.opacity = lista.style.opacity = op;
  }
  function medida() {
    const w = escena.clientWidth, al = escena.clientHeight; if (!w || !al) return;
    movil = innerWidth <= 980; r.setSize(w, al, false); cam.aspect = w / al; cam.fov = movil ? (w < 600 ? 24 : 25) : 28;
    cam.updateProjectionMatrix(); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    const q = quieto(), solo = !sinVida(), previo = u; if (solo) reloj += dt;
    u += (meta - u) * (q ? 1 : 1 - Math.exp(-dt * (arrastra ? 20 : 4.2))); if (Math.abs(meta - u) < .0004) u = meta;
    const v = q ? 0 : acota((u - previo) / dt, -2.5, 2.5);
    vBal += (-bal * 46 - vBal * 4.2 + v * 1.5) * dt; bal += vBal * dt; if (q) bal = vBal = 0;
    ladoX += ((q ? 0 : ladoM) - ladoX) * (1 - Math.exp(-dt * 3));
    uT.value = reloj; uTira.value += ((q ? 0 : v) - uTira.value) * (1 - Math.exp(-dt * 6));
    coloca(); r.render(S, cam);
    if (u !== meta || (solo && !lento) || (!q && (Math.abs(vBal) > .002 || Math.abs(bal) > .0008 || Math.abs(ladoM - ladoX) > .003 || Math.abs(uTira.value) > .003))) despierta(); else antes = 0;
  }
  // si el equipo va justo quita sombras blandas y baja algo la resolución, sin verse borroso; los dos primeros segundos no cuentan
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 14)) return;
    if (sR / nR > .05) { lento = true; foco.shadow.mapSize.set(1024, 1024); if (foco.shadow.map) { foco.shadow.map.dispose(); foco.shadow.map = null; } r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = i; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = u; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => {
    const b = escena.getBoundingClientRect(); if (e.pointerType === 'mouse') ladoM = ((e.clientX - b.left) / b.width - .5) * 2;
    if (arrastra) { const d = (x0 - e.clientX) * 1.75 / acota(b.width, 340, 950); meta = acota(m0 + d, -.16, ULT + .16); }
    despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const base = Math.round(m0), d = meta - m0;
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam);
      const t = lanza.intersectObjects(cartas.map(k => k.f))[0]; meta = base;
      if (t && t.object.userData.i === base) location.href = 'producto/' + PASOS[base][1] + '.html';
    } else meta = acota(Math.abs(d) > .1 && Math.round(meta) === base ? base + Math.sign(d) : Math.round(meta), 0, ULT);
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
