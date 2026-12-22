// La camiseta, izada en la proa. Las dos caras son sus fotos reales; el mar, la proa y la regata del fondo son el escenario.
const raiz = document.querySelector('[data-iz]');
const escena = raiz.querySelector('[data-escena]');
const bGira = raiz.querySelector('[data-iz-gira]');
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
let cara = 1, girar = () => {}; // cara 0: delante, 1: espalda

function pintaCara(c) { if (c === cara) return; cara = c; bGira.textContent = c ? 'Ver por delante' : 'Ver la espalda'; }
bGira.addEventListener('click', () => girar(1));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { girar(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { girar(-1); e.preventDefault(); }
});
raiz.querySelector('[data-iz-anadir]').addEventListener('click', () => {
  const t = raiz.querySelector('[name="iz-talla"]:checked').value;
  window.GGanadir({ s: 'camiseta-gorilon-racing-' + t, n: 'Camiseta GORILÓN Racing, talla ' + t, p: 20, img: 'assets/p/camiseta-2.webp', c: 1 });
});

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none';
  raiz.querySelector('[data-iz-foto]').hidden = false;
  raiz.querySelector('.iz-txt p').textContent = 'Delante lleva nuestro emblema y en la espalda, el velero con todo el trapo arriba.';
  bGira.hidden = true; bGira.style.display = 'none';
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

const RUIDO = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.NoToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 900);
  const NIEBLA = new T.Color('#b4c6cf'); S.fog = new T.Fog(NIEBLA, 60, 420);
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // sol de tarde por la derecha y luz de cielo
  const SOL = V(.62, .62, .72).normalize();
  S.add(new T.HemisphereLight('#f2f8ff', '#6f8d93', 1.85));
  const sol = new T.DirectionalLight('#fff6e9', 2.0);
  sol.position.copy(SOL).multiplyScalar(12); sol.target.position.set(0, .4, 0); sol.castShadow = true;
  sol.shadow.mapSize.set(1536, 1536); const sc = sol.shadow.camera; sc.left = -3.4; sc.right = 3.4; sc.top = 3.6; sc.bottom = -3.4; sc.near = 2; sc.far = 24;
  sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 5; S.add(sol, sol.target);

  // cielo con nubes: se pinta una sola vez en una textura
  const cieloT = new T.WebGLRenderTarget(2048, 1024, { colorSpace: T.SRGBColorSpace });
  {
    const es = new T.Scene(), ec = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const m = new T.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;${RUIDO}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
      void main(){float e=v.y;vec3 c=mix(vec3(.80,.86,.88),vec3(.50,.68,.80),smoothstep(0.,.32,e));c=mix(c,vec3(.20,.42,.62),smoothstep(.25,1.,e));
      vec2 p=vec2(v.x*15.,1.3/(e+.13));float q=fb(p+fb(p*1.7)*.75);float n=smoothstep(.47,.76,q);float l=clamp((fb(p+vec2(.22,-.12))-q)*2.6+.62,0.,1.);
      vec3 nb=mix(vec3(.62,.69,.75),vec3(1.,.985,.95),l);c=mix(c,nb,n*(.35+.6*smoothstep(.02,.22,e)));
      c=mix(c,vec3(1.,.95,.86),.22*exp(-e*9.));gl_FragColor=vec4(c,1.);}` });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); es.add(q); r.setRenderTarget(cieloT); r.render(es, ec); r.setRenderTarget(null); m.dispose();
  }
  cieloT.texture.colorSpace = T.NoColorSpace;
  const cielo = new T.Mesh(new T.PlaneGeometry(760, 150), new T.ShaderMaterial({ uniforms: { t: { value: cieloT.texture } }, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}' }));
  cielo.renderOrder = -10; S.add(cielo);

  const mar = new T.Group(); S.add(mar); // mar, costa y regata cabecean juntos: es la proa la que se mueve
  const uT = { value: 2.2 };

  // el mar
  const agua = new T.Mesh(new T.PlaneGeometry(700, 440, 1, 1), new T.ShaderMaterial({
    uniforms: { uT, sol: { value: SOL }, niebla: { value: V(.76, .83, .85) } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uT;uniform vec3 sol,niebla;varying vec3 w;${RUIDO}
      float ola(vec2 p){float t=uT;float s=ru(p*vec2(.16,.34)+vec2(t*.10,t*.24))*1.5;s+=ru(p*vec2(.5,.95)+vec2(-t*.22,t*.42))*.62;s+=(1.-abs(2.*ru(p*vec2(1.15,2.1)+vec2(t*.3,t*.6))-1.))*.26;s+=ru(p*vec2(3.1,5.2)+vec2(-t*.7,t*.9))*.085;return s;}
      void main(){vec3 d=w-cameraPosition;float L=length(d);vec3 v=-d/L;vec2 p=w.xz;float e=.035+L*.004;
      float a=ola(p),b=ola(p+vec2(e,0.)),c=ola(p+vec2(0.,e));float f=1./(1.+L*.02);
      vec3 n=normalize(vec3(-(b-a)/e*.62*f,1.,-(c-a)/e*.62*f));
      float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 rr=reflect(-v,n);
      vec3 ref=mix(vec3(.78,.85,.87),vec3(.36,.56,.70),smoothstep(0.,.55,abs(rr.y)));
      vec3 hondo=mix(vec3(.020,.155,.190),vec3(.05,.33,.35),smoothstep(.9,2.1,a));
      vec3 col=mix(hondo,ref,clamp(fr,0.,.86));
      float br=pow(max(dot(normalize(vec3(rr.x,abs(rr.y),rr.z)),normalize(vec3(.35,.42,-.8))),0.),70.);col+=vec3(1.,.95,.85)*br*.55;
      float esp=smoothstep(1.86,2.12,a+ru(p*4.+uT*.3)*.13)*smoothstep(.42,.72,ru(p*vec2(5.,8.)+uT*.4));col=mix(col,vec3(.90,.95,.95),esp*.72*f);
      col=mix(col,niebla,smoothstep(70.,330.,L));gl_FragColor=vec4(col,1.);}`
  }));
  agua.rotation.x = -Math.PI / 2; agua.position.set(0, -2.1, -190); mar.add(agua);

  // costa a lo lejos, en tres planos con bruma
  const loma = (z, alto, sem, col) => {
    const f = new T.Shape(); f.moveTo(-230, -3);
    for (let x = -230; x <= 230; x += 2.5) { const u = x / 100; f.lineTo(x, alto * (.42 + .3 * Math.sin(u * 2.1 + sem) + .16 * Math.sin(u * 5.3 + sem * 2) + .06 * Math.sin(u * 13 + sem) + .025 * Math.sin(u * 37 + sem)) - 2); }
    f.lineTo(230, -3); const m = new T.Mesh(new T.ShapeGeometry(f), new T.MeshBasicMaterial({ color: col, fog: false })); m.position.z = z; mar.add(m);
  };
  loma(-380, 19, 1.2, '#9fb5c0'); loma(-350, 12, 3.4, '#839fa9'); loma(-320, 6.5, 5.1, '#66878d');

  // superficie paramétrica
  const pano = (f, a, b) => {
    const p = [], ix = [], uv = [];
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { p.push(...f(i / a, j / b)); uv.push(i / a, 1 - j / b); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; ix.push(k, k + a + 1, k + 1, k + 1, k + a + 1, k + a + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  };
  const mat = (color, roughness = .6, metalness = 0, ex = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide, ...ex });
  // casco afinado en proa (eje x), sección redondeada
  const manga = u => Math.pow(Math.sin(Math.PI * (.5 + .5 * Math.pow(u, 1.7))), .8);
  const gCasco = pano((u, v) => { const a = (v - .5) * Math.PI, b = 1.65 * manga(u) * (u > .995 ? 0 : 1); return [u * 10 - 5, -Math.cos(a) * (1.12 - .25 * u) + 1.12 + .12 * u, Math.sin(a) * b]; }, 28, 14);
  const gCubierta = pano((u, v) => [u * 10 - 5, 1.12 + .12 * u, (v - .5) * 2 * 1.65 * manga(u)], 28, 2);
  const gMayor = pano((u, v) => { const l = 4.5 * (1 - Math.pow(v, 1.25) * .88); return [.6 - u * l, 2.3 + v * 12.4, Math.sin(u * Math.PI) * .55 * (1 - v * .5) + u * .5]; }, 10, 14);
  const gFoque = pano((u, v) => { const l = 4.1 * (1 - v); return [4.7 - v * 4 - u * l, 1.7 + v * 11.6, Math.sin(u * Math.PI) * .6 * (1 - v) + u * .5 * (1 - v)]; }, 10, 14);
  const gSpi = pano((u, v) => { const an = (.12 + Math.sin(Math.pow(v, .8) * Math.PI * .86) * 1) * 3.5, a = (u - .5) * 2; return [4.1 + Math.cos(a * 1.35) * 2.5 * Math.sin(v * Math.PI * .9 + .15) + v * .8, 14.6 - v * 12.2 + a * a * .5 * v, a * an]; }, 20, 20);
  const mBlanco = mat('#f4f5f4', .35), mVela = mat('#23272b', .7), mVelaClara = mat('#e6e7e2', .8), mSpiR = mat('#d8203a', .6, 0, { emissive: '#7a0c1c', emissiveIntensity: .35 }), mSpiA = mat('#2f66b5', .6, 0, { emissive: '#12305c', emissiveIntensity: .3 }), mPalo = mat('#1d2022', .4);
  const gPalo = new T.CylinderGeometry(.09, .12, 14, 8); gPalo.translate(.65, 8, 0);
  const estela = new T.MeshBasicMaterial({ color: '#dfeaea', transparent: true, opacity: .5, depthWrite: false });
  const gEst = pano((u, v) => [5.4 - u * 17, .06, (v - .5) * (.4 + u * 3.6)], 6, 2);
  const flota = [];
  const velero = (x, z, rumbo, spi, vela, vel) => {
    const g = new T.Group(), b = new T.Group();
    b.add(new T.Mesh(gCasco, mBlanco), new T.Mesh(gCubierta, mBlanco), new T.Mesh(gPalo, mPalo), new T.Mesh(gMayor, vela));
    b.add(new T.Mesh(spi ? gSpi : gFoque, spi || vela)); g.add(b, new T.Mesh(gEst, estela));
    b.position.y = -.35; g.position.set(x, -2.1, z); g.rotation.y = rumbo; mar.add(g); flota.push({ g, b, x, z, vel, rumbo, f: x * 1.7, es: spi ? .05 : .2 });
  };
  velero(19.5, -108, -1.12, mSpiR, mVela, .5); velero(63, -215, -.5, null, mVela, .6); velero(-19, -150, -1.95, mSpiA, mVelaClara, .45);
  velero(3, -235, 2.75, null, mVelaClara, .5); velero(56, -255, -1.9, mSpiR, mVelaClara, .5); velero(-9, -290, 2.6, null, mVela, .5); velero(24, -300, 2.8, null, mVelaClara, .4);

  // baliza de regata
  const baliza = new T.Group(), naranja = mat('#ee5a1e', .5);
  const perfilB = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; perfilB.push(new T.Vector2(Math.pow(Math.sin(a), .35) * 1.05 + .001, -Math.cos(a) * 1.75 + 1.1)); }
  baliza.add(new T.Mesh(new T.LatheGeometry(perfilB, 28), naranja)); const faja = new T.Mesh(new T.CylinderGeometry(1.075, 1.075, .8, 28, 1, true), mBlanco); faja.position.y = 1.2; baliza.add(faja);
  baliza.position.set(7.6, -2.3, -42); mar.add(baliza);

  // la proa: cubierta antideslizante, regala, púlpito y pasamanos
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = maxAni; t.colorSpace = T.SRGBColorSpace; return t; };
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#c9d0d2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 1 + (y / 8 % 2) * 4, y + 1, 4, 4); g.fillStyle = 'rgba(80,95,100,.28)'; g.fillRect(x + 2 + (y / 8 % 2) * 4, y + 5, 4, 2); } });
  grano.wrapS = grano.wrapT = T.RepeatWrapping;
  const YC = -.72, ZP = -4.4, ZA = 6.5, semi = z => 2.75 * Math.pow(Math.max(0, (z - ZP) / (ZA - ZP)), .62);
  const planta = (m, y, mm, alto) => {
    const s = new T.Shape(), n = 40; s.moveTo(0, -(ZP + m * 1.9));
    const zz = i => ZP + m * 1.9 + (ZA - ZP - m * 1.9) * Math.pow(i / n, 1.6);
    for (let i = 1; i <= n; i++) s.lineTo(Math.max(.01, semi(zz(i)) - m), -zz(i)); for (let i = n; i > 0; i--) s.lineTo(-Math.max(.01, semi(zz(i)) - m), -zz(i));
    const g = new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: alto > .1, bevelSize: .03, bevelThickness: .03, bevelSegments: 4 });
    const k = new T.Mesh(g, mm); k.rotation.x = -Math.PI / 2; k.position.y = y; k.receiveShadow = true; S.add(k); return k;
  };
  planta(0, YC - .5, mat('#f1f3f3', .3), .5); grano.repeat.set(1.5, 1.5); planta(.24, YC + .035, mat('#ffffff', .9, 0, { map: grano }), .006);
  const inox = mat('#c6d0d4', .28, .35, { emissive: '#53646b', emissiveIntensity: .3 });
  const tubo = (pts, rad, m, seg = 60) => { const k = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', .4), seg, rad, 12), m); k.castShadow = true; S.add(k); return k; };
  const A = YC + 1.02, lado = (s, z, y) => V(s * (semi(z) - .1), y, z);
  tubo([lado(-1, -1.3, A), lado(-1, -2.6, A), V(-.5, A + .05, -4.1), V(0, A + .07, -4.62), V(.5, A + .05, -4.1), lado(1, -2.6, A), lado(1, -1.3, A)], .032, inox, 120);
  for (const s of [-1, 1]) {
    for (const z of [-1.3, -2.9]) tubo([lado(s, z, YC), lado(s, z, A)], .028, inox, 4);
    for (const z of [1.2, 3.8]) tubo([lado(s, z, YC), lado(s, z, A)], .026, inox, 4);
    for (const y of [A - .02, YC + .55]) tubo([lado(s, -1.3, y), lado(s, 0, y - .015), lado(s, 1.2, y), lado(s, 2.5, y - .02), lado(s, 3.8, y), lado(s, 6.2, y)], .011, inox, 60);
  }
  tubo([V(0, YC, -4.0), V(0, 12, .6)], .026, inox, 4); // estay

  const esc = new T.Shape(), er = .1, ew = .42; esc.moveTo(-ew + er, -ew); esc.lineTo(ew - er, -ew); esc.quadraticCurveTo(ew, -ew, ew, -ew + er); esc.lineTo(ew, ew - er); esc.quadraticCurveTo(ew, ew, ew - er, ew); esc.lineTo(-ew + er, ew); esc.quadraticCurveTo(-ew, ew, -ew, ew - er); esc.lineTo(-ew, -ew + er); esc.quadraticCurveTo(-ew, -ew, -ew + er, -ew);
  for (const [e, y, m] of [[1.12, .04, inox], [1, .075, mat('#1c2a31', .12, .1)]]) { const k = new T.Mesh(new T.ExtrudeGeometry(esc, { depth: .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 3 }), m); k.scale.setScalar(e); k.rotation.x = -Math.PI / 2; k.position.set(0, YC + y, .35); k.receiveShadow = k.castShadow = true; S.add(k); }

  // driza, verga de carbono y grilletes: cuelgan y giran con la camiseta
  const rojo = lienzo(64, 128, (g, w, h) => { g.fillStyle = '#d3213a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 9; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(64, i * 64 + 64); g.stroke(); } });
  rojo.wrapS = rojo.wrapT = T.RepeatWrapping;
  const cabo = l => { const t = rojo.clone(); t.repeat.set(l * 18, 2); t.needsUpdate = true; return mat('#ffffff', .85, 0, { map: t }); };
  const carbono = lienzo(128, 128, (g, w) => { for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 16) { g.fillStyle = (x + y) / 16 % 2 ? '#2b3135' : '#15191c'; g.fillRect(x, y, 16, 16); } }); carbono.wrapS = carbono.wrapT = T.RepeatWrapping; carbono.repeat.set(3, 14);
  const YV = 2.42, G = new T.Group(); S.add(G);
  const hilo = (pts, rad, m, padre = G) => { const k = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, rad, 10), m); k.castShadow = true; padre.add(k); return k; };
  const verga = new T.Mesh(new T.CylinderGeometry(.034, .034, 1.5, 20), mat('#ffffff', .3, .2, { map: carbono })); verga.rotation.z = Math.PI / 2; verga.position.y = YV; verga.castShadow = true; G.add(verga);
  for (const s of [-1, 1]) {
    const t = new T.Mesh(new T.SphereGeometry(.043, 20, 14), inox); t.position.set(s * .75, YV, 0); G.add(t);
    hilo([V(s * .6, YV + .03, 0), V(s * .3, YV + .2, 0), V(0, YV + .37, 0)], .013, cabo(.7));
    for (const d of [-.045, 0, .045]) { const a = new T.Mesh(new T.TorusGeometry(.042, .012, 8, 20), cabo(.05)); a.rotation.y = Math.PI / 2; a.position.set(s * .6 + d * .5, YV, 0); G.add(a); }
  }
  const giro = new T.Mesh(new T.TorusGeometry(.05, .014, 10, 28), inox); giro.position.y = YV + .41; G.add(giro);
  const cuerpo = new T.Mesh(new T.CylinderGeometry(.03, .036, .13, 18), inox); cuerpo.position.y = YV + .52; G.add(cuerpo);
  hilo([V(0, YV + .57, 0), V(0, YV + 3, 0), V(0, YV + 6, 0)], .017, cabo(6), S);

  { const p = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * Math.PI * 9, q = .3 - i / 150 * .16; p.push(V(-1.12 + Math.cos(a) * q, YC + .06 + i / 150 * .03, 1.35 + Math.sin(a) * q)); } // adujada
    const k = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 400, .018, 8), cabo(9)); k.castShadow = k.receiveShadow = true; S.add(k); }

  // la camiseta: sus dos fotos reales, con volumen y con el viento
  const uV = { value: 0 }, uA = { value: 1 }, HT = 2.02, YT = .22;
  const carga = new T.TextureLoader(), [tD, tE, hD, hE] = await Promise.all(['delante.webp', 'espalda.webp', 'vol-delante.png', 'vol-espalda.png'].map(n => carga.loadAsync(new URL('./' + n, import.meta.url).href)));
  const TELA = `uniform float uT,uV,uA,uS,uAn;uniform sampler2D uH;
    vec3 tela(vec2 q){float X=q.x*uS,y=q.y;float k=clamp(1.-y/1.72,0.,1.);
      float w=uA*k*(sin(y*3.3+X*1.7+uT*2.1)*.055+sin(X*6.2-y*2.1+uT*2.9)*.026*(.4+k)+sin(X*3.1+y*5.+uT*1.6)*.022);
      w+=k*k*uA*.11+uV*k*X*.0-abs(uV)*k*.05;
      float sl=smoothstep(.55,1.05,abs(X));w-=sl*uV*X*.22+sl*uA*sin(uT*3.1+X*2.)*.018;
      float hh=texture2D(uH,vec2(q.x/uAn+.5,y/2.02)).r;float vol=.15*hh;
      vol+=.012*hh*(sin(X*17.+sin(y*3.)*1.4)*smoothstep(1.75,.4,y)+.7*sin(X*9.-y*7.+1.));
      return vec3(q.x*(1.-abs(uV)*k*.06)-uS*uV*k*k*.10,y,uS*w+vol);}`;
  const viste = (s, h, an) => sh => {
    sh.uniforms.uT = uT; sh.uniforms.uV = uV; sh.uniforms.uA = uA; sh.uniforms.uS = { value: s }; sh.uniforms.uH = { value: h }; sh.uniforms.uAn = { value: an };
    sh.vertexShader = TELA + '\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 tp=tela(position.xy),tx=tela(position.xy+vec2(.012,0.))-tp,ty=tela(position.xy+vec2(0.,.012))-tp;vec3 objectNormal=normalize(cross(tx,ty));')
      .replace('#include <begin_vertex>', 'vec3 transformed=tela(position.xy);');
    // por dentro, la tela queda en sombra
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.55))*1.04; if(!gl_FrontFacing) diffuseColor.rgb=vec3(.42,.46,.5);');
  };
  const caras = [[tD, 1, hD], [tE, -1, hE]].map(([t, s, hv]) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAni;
    const an = HT * t.image.width / t.image.height, g = new T.PlaneGeometry(an, HT, 120, 120); g.translate(0, HT / 2, 0);
    const m = new T.MeshStandardMaterial({ map: t, roughness: 1, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .07, alphaTest: .5, alphaToCoverage: true, side: T.FrontSide, shadowSide: T.DoubleSide }); m.onBeforeCompile = viste(s, hv, an); m.customProgramCacheKey = () => 'tela' + s;
    const k = new T.Mesh(g, m); k.position.y = YT; if (s < 0) k.rotation.y = Math.PI; k.castShadow = true; k.frustumCulled = false; k.receiveShadow = false;
    k.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide }); G.add(k);
    // el revés de la tela va aparte y un pelo detrás, para que en la costura no pelee con la otra cara
    const mi = m.clone(); mi.side = T.BackSide; mi.polygonOffset = true; mi.polygonOffsetFactor = 3; mi.polygonOffsetUnits = 40; mi.onBeforeCompile = m.onBeforeCompile; mi.customProgramCacheKey = () => 'reves' + s;
    const ki = new T.Mesh(g, mi); ki.position.copy(k.position); ki.rotation.copy(k.rotation); ki.frustumCulled = false; G.add(ki); return k;
  });
  // cabos de la verga a los hombros, con su mosquetón
  for (const s of [-1, 1]) {
    const hy = YT + 1.885; hilo([V(s * .47, YV - .035, 0), V(s * .455, (YV + hy) / 2 + .05, .005), V(s * .44, hy + .05, 0)], .012, cabo(.25));
    const m = new T.Mesh(new T.TorusGeometry(.036, .0095, 10, 24), inox); m.scale.y = 1.5; m.rotation.y = Math.PI / 2; m.position.set(s * .44, hy, 0); m.castShadow = true; G.add(m);
    const o = new T.Mesh(new T.TorusGeometry(.042, .01, 8, 20), cabo(.05)); o.rotation.y = Math.PI / 2; o.position.set(s * .47, YV, 0); G.add(o);
  }

  // giro: 0 delante, PI espalda; en reposo queda un poco escorada para que se vea el volumen
  const SESGO = -.3; let ang = Math.PI, meta = Math.PI, vel = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 2.2, vaiven = 0, vV = 0;
  function coloca() {
    G.rotation.y = ang + SESGO; G.rotation.z = vaiven;
    pintaCara(Math.abs(Math.round(ang / Math.PI)) % 2);
    const c = quieto() ? 0 : 1, t = reloj;
    mar.rotation.z = c * Math.sin(t * .55) * .011; mar.position.y = c * Math.sin(t * .8) * .16;
    for (const b of flota) {
      const d = c * ((t * b.vel) % 60); b.g.position.x = b.x + Math.cos(b.rumbo) * d * .5; b.g.position.z = b.z - Math.sin(b.rumbo) * d * .5;
      b.b.rotation.x = b.es + c * Math.sin(t * .9 + b.f) * .04; b.b.rotation.z = c * Math.sin(t * 1.1 + b.f) * .025;
    }
    baliza.rotation.z = .1 + c * Math.sin(t * 1.3) * .09; baliza.rotation.x = c * Math.sin(t * 1.05 + 1) * .07;
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 28 : 27.5; cam.position.set(movil ? .3 : .5, 1.62, movil ? 7.9 : 7.7); cam.lookAt(0, movil ? 1.2 : 1.36, 0);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .15, 0, w, h);
    cam.updateProjectionMatrix(); cielo.position.set(-40, 71, -400); coloca(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real), q = quieto(), previo = ang;
    antes = ms; mideRitmo(real); if (!q) reloj += dt;
    if (q) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 20 : 4.2))); if (Math.abs(meta - ang) < .0004) ang = meta;
    const v = q ? 0 : Math.max(-1, Math.min(1, (ang - previo) / dt / 5)); vel += (v - vel) * (1 - Math.exp(-dt * 6));
    for (let k = 0, n = Math.ceil(dt / .016), p = dt / n; k < n; k++) { vV += (-vaiven * 22 - vV * 2 + v * 1.1 + Math.sin(reloj * 1.3) * .12) * p; vaiven += vV * p; } if (q) vaiven = vV = 0;
    uV.value = q ? 0 : vel; uT.value = reloj; coloca(); r.render(S, cam);
    if (!q || ang !== meta) despierta(); else antes = 0;
  }
  // si el equipo va justo: sombra más ligera y algo menos de resolución, nunca por debajo de 1,5. Los dos primeros segundos no cuentan.
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .036) { lento = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  girar = d => { meta = (Math.round(meta / Math.PI) + d) * Math.PI; if (lento) r.shadowMap.needsUpdate = true; despierta(); };

  let x0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; ut = performance.now(); vx = 0; meta = m0 = ang;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 + (e.clientX - x0) * .0165; despierta();
  });
  const suelta = () => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    const imp = performance.now() - ut < 90 && !quieto() ? Math.max(-1.4, Math.min(1.4, vx * .9)) : 0;
    meta = Math.round((meta + imp) / Math.PI) * Math.PI; if (lento) r.shadowMap.needsUpdate = true; despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv); escena.style.background = '#000'; // sin esto, el borde suavizado de la tela deja ver el fondo claro de la página
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) ang = -Math.PI * .6; // al llegar, da la vuelta y enseña el velero
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
