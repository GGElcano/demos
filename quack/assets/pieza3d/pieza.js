// Mesa de taller con seis brazos. Las prendas son las fotos reales de la tienda; lo modelado es la máquina y el taller.
const PRENDAS = [{"s": "camiseta-atomic", "z": [0.5, 0.66, 0.46], "n": "Camiseta Atomic", "p": "3,63 €"}, {"s": "camiseta-extreme", "z": [0.5, 0.7, 0.42], "n": "Camiseta Extreme", "p": "6,66 €"}, {"s": "polo-star", "z": [0.5, 0.6, 0.44], "n": "Polo Star", "p": "9,08 €"}, {"s": "chaleco-softshell-nevada", "z": [0.27, 0.72, 0.3], "n": "Chaleco Softshell Nevada", "p": "18,15 €"}, {"s": "sudadera-urban", "z": [0.5, 0.6, 0.4], "n": "Sudadera Urban", "p": "16,34 €"}, {"s": "sudadera-clasica", "z": [0.5, 0.66, 0.44], "n": "Sudadera Clasica", "p": "13,31 €"}];
const N = PRENDAS.length, PASO = Math.PI * 2 / N, RP = 2.18, TAU = .56, WA = 'https://wa.me/34611588206?text=';
const raiz = document.querySelector('[data-tl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
// quieto: el botón «Reducir animaciones», todo al instante. sinVida: también el ajuste del sistema; nada se mueve solo, pero lo que se toca va suave
const quieto = () => document.documentElement.classList.contains('quieto');
const sinVida = () => mqQuieto.matches || quieto();
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
const mod = i => ((i % N) + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = v => { v = lim(v, 0, 1); return v * v * (3 - 2 * v); };
const esp = t => t.replace(/(\d) €/, '$1\u00a0€');

// ---- lo que elige el cliente ----
let actual = -1, texto = 'Tu equipo', tinta = '#ffffff', nTinta = 'blanco', logo = null, irA = d => pinta(actual + d), cambia = () => {};
function enlace() {
  const p = PRENDAS[actual], que = logo ? 'con mi logo' : texto.trim() ? 'con el texto "' + texto.trim() + '" en ' + nTinta : '';
  q$('[data-tl-pedir]').href = WA + encodeURIComponent(('Hola, me interesa ' + p.n + ' ' + que).trim() + '. ¿Me decís precio y plazo?');
}
function pinta(i) {
  i = mod(i); if (i === actual) return; actual = i; const p = PRENDAS[i];
  q$('[data-tl-nombre]').textContent = p.n; q$('[data-tl-dato]').textContent = esp(p.p); q$('[data-tl-ver]').href = 'producto/' + p.s + '.html';
  const im = q$('[data-tl-img]'); im.alt = p.n; if (!q$('[data-tl-foto]').hidden) im.src = 'assets/pieza3d/t-' + i + '.webp';
  enlace();
}
pinta(0);
raiz.querySelectorAll('[data-tl-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.tlPaso)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(d); } });
let espera = 0;
q$('[data-tl-texto]').addEventListener('input', e => { texto = e.target.value; logo = null; q$('[data-tl-logo-t]').textContent = 'Subir mi logo'; enlace(); clearTimeout(espera); espera = setTimeout(() => cambia(), 420); });
raiz.querySelectorAll('[data-tl-tinta]').forEach(b => b.addEventListener('click', () => {
  tinta = b.dataset.tlTinta; nTinta = b.dataset.n; raiz.querySelectorAll('[data-tl-tinta]').forEach(x => x.setAttribute('aria-pressed', x === b)); enlace(); cambia();
}));
q$('[data-tl-logo]').addEventListener('change', e => { // el logo no sale del navegador: se pinta aquí mismo
  const f = e.target.files[0]; if (!f) return; const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width || 600, im.height || 600)), c = lienzo(Math.max(1, Math.round((im.width || 600) * k)), Math.max(1, Math.round((im.height || 600) * k)), (g, w, h) => {
      g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), p = d.data, esq = [0, w - 1, (h - 1) * w, h * w - 1];
      if (esq.every(i => p[i * 4 + 3] > 250 && Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) > 238)) { for (let i = 0; i < p.length; i += 4) { const m = Math.min(p[i], p[i + 1], p[i + 2]); if (m > 215) p[i + 3] = Math.round(255 * lim((250 - m) / 35, 0, 1)); } g.putImageData(d, 0, 0); } // fondo blanco, fuera
    });
    URL.revokeObjectURL(im.src); logo = c; q$('[data-tl-logo-t]').textContent = 'Logo puesto'; enlace(); cambia();
  };
  im.onerror = () => { q$('[data-tl-logo-t]').textContent = 'No se ha podido abrir'; };
  im.src = URL.createObjectURL(f); e.target.value = '';
});
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-tl-foto]').hidden = false; irA = d => pinta(actual + d); cambia = () => {};
  q$('[data-tl-img]').src = 'assets/pieza3d/t-' + actual + '.webp';
  q$('.tl-txt p').textContent = 'Elige la prenda, escribe el nombre de tu equipo o tu empresa y pídela por WhatsApp.';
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
let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();

// el dibujo que se estampa: texto en una o dos líneas, o su logo
const IW = 1024, IH = 640;
function dibuja(c) {
  const g = c.getContext('2d'); g.clearRect(0, 0, IW, IH);
  if (logo) { const k = Math.min(IW * .94 / logo.width, IH * .94 / logo.height); g.drawImage(logo, (IW - logo.width * k) / 2, (IH - logo.height * k) / 2, logo.width * k, logo.height * k); return; }
  const t = texto.trim().replace(/\s+/g, ' ').toUpperCase(); if (!t) return;
  let ls = [t]; const ps = t.split(' ');
  if (ps.length > 1 && t.length > 6) { let mejor = 1e9; for (let i = 1; i < ps.length; i++) { const a = ps.slice(0, i).join(' '), b = ps.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < mejor) { mejor = m; ls = [a, b]; } } }
  g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
  const letra = z => { g.font = `800 ${z}px Archivo, "Arial Black", sans-serif`; try { g.fontStretch = 'expanded'; g.letterSpacing = -z * .02 + 'px'; } catch (e) {} };
  letra(200); const an = Math.max(...ls.map(l => g.measureText(l).width)), z = Math.min(200 * IW * .95 / an, IH * .8 / ls.length, 330); letra(z);
  ls.forEach((l, i) => g.fillText(l, IW / 2, IH / 2 + (i - (ls.length - 1) / 2) * z * .94));
}

async function montar(T) {
  try { await document.fonts.load('800 100px Archivo'); } catch (e) {}
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const cv = r.domElement; cv.style.opacity = 0; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60); S.background = new T.Color('#12332f'); S.fog = new T.Fog('#12332f', 9, 17);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  await respira();

  // reflejos del metal: un estudio con tres pantallas de luz
  {
    const E = new T.Scene(), caja = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ color: '#17302d', side: T.BackSide })); E.add(caja);
    for (const [x, y, z, w, h, l] of [[-5, 6, 3, 6, 3, 9], [6, 5, -2, 3, 6, 6], [0, 7, -5, 9, 2, 5]]) { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(l, l, l * .94), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); E.add(p); }
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(E, .03).texture; S.environmentIntensity = .55; pm.dispose();
  }
  await respira();
  S.add(new T.HemisphereLight('#f3fff8', '#28443f', 1.15));
  const foco = new T.SpotLight('#fff1da', 165, 22, .56, .75, 1.8); foco.position.set(-3.4, 7.2, 5.6); foco.target.position.set(.2, 0, .9); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 3; foco.shadow.camera.far = 16; foco.shadow.bias = -.0004; foco.shadow.normalBias = .02; foco.shadow.radius = 5; S.add(foco, foco.target);

  // suelo de taller: cemento pintado de su verde, con roces y la línea de seguridad en su lima
  const suelo = lienzo(2048, 2048, (g, w, h) => {
    g.fillStyle = '#234f4a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = azar() * w, y = azar() * h, e = entre(120, 420), k = g.createRadialGradient(x, y, 0, x, y, e), l = azar() > .5; k.addColorStop(0, l ? 'rgba(120,170,160,.09)' : 'rgba(6,24,22,.12)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - e, y - e, e * 2, e * 2); }
    for (let i = 0; i < 30000; i++) { g.fillStyle = azar() > .5 ? 'rgba(200,230,222,.05)' : 'rgba(4,20,18,.09)'; const s = .5 + azar() * 1.1; g.fillRect(azar() * w, azar() * h, s, s); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(190,220,212,${entre(.02, .05)})`; g.lineWidth = entre(.6, 2); const x = azar() * w, y = azar() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + entre(-90, 90), y + entre(-90, 90), x + entre(-170, 170), y + entre(-170, 170)); g.stroke(); }
    g.lineWidth = 26; g.strokeStyle = '#8dbe20'; g.beginPath(); g.arc(w / 2, h / 2, w * .272, 0, 7); g.stroke();
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 1500; i++) { const a = azar() * 6.3, q = w * .272 + entre(-14, 14); g.fillStyle = `rgba(35,79,74,${entre(.2, .8)})`; g.fillRect(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, entre(1, 6), entre(1, 4)); }
  });
  await respira();
  const sue = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshStandardMaterial({ map: tex(suelo), roughness: .7, metalness: 0 })); sue.rotation.x = -Math.PI / 2; sue.receiveShadow = true; S.add(sue);
  const lejos = new T.Mesh(new T.RingGeometry(6.8, 26, 48), new T.MeshStandardMaterial({ color: '#214b46', roughness: .7 })); lejos.rotation.x = -Math.PI / 2; lejos.position.y = -.004; S.add(lejos);

  const acero = new T.MeshStandardMaterial({ color: '#c9d0cf', roughness: .3, metalness: .95 }), oscuro = new T.MeshStandardMaterial({ color: '#23302e', roughness: .42, metalness: .6 }), lima = new T.MeshStandardMaterial({ color: '#8dbe20', roughness: .38, metalness: .1 });
  const sombra = (m, c = true, d = true) => { m.castShadow = c; m.receiveShadow = d; return m; };
  const redonda = (w, h, q) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return s; };
  const placa = (w, h, q, g, b = .012) => { const e = new T.ExtrudeGeometry(redonda(w, h, q), { depth: g, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); e.rotateX(-Math.PI / 2); return e; };

  // columna fija
  const col = [[.62, 0], [.62, .05], [.58, .08], [.3, .12], [.2, .2], [.17, .3], [.17, .52], [.3, .55], [.3, .58]].map(([x, y]) => new T.Vector2(x, y));
  S.add(sombra(new T.Mesh(new T.LatheGeometry(col, 64), oscuro)));
  await respira();

  // carro giratorio: plato, brazos y bandejas
  const carro = new T.Group(); S.add(carro); const YB = .72;
  const plato = sombra(new T.Mesh(new T.LatheGeometry([[0, .62], [.52, .62], [.56, .65], [.56, .76], [.52, .79], [.2, .79], [.2, .86], [.16, .9], [0, .9]].map(([x, y]) => new T.Vector2(x, y)), 72), acero)); carro.add(plato);
  const gPerno = new T.CylinderGeometry(.028, .028, .03, 6), pernos = new T.InstancedMesh(gPerno, oscuro, N * 2), O = new T.Object3D();
  for (let i = 0; i < N * 2; i++) { const a = (i + .5) * PASO / 2; O.position.set(Math.sin(a) * .42, .8, Math.cos(a) * .42); O.updateMatrix(); pernos.setMatrixAt(i, O.matrix); } carro.add(pernos);
  const madera = lienzo(512, 768, (g, w, h) => { g.fillStyle = '#d9bd92'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${azar() > .5 ? '120,80,36' : '255,236,204'},${entre(.05, .2)})`; g.lineWidth = entre(.6, 2.6); const x = azar() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + entre(-16, 16), h * .3, x + entre(-16, 16), h * .6, x + entre(-9, 9), h); g.stroke(); } });
  const gBrazo = placa(.17, 1.75, .04, .07), gBand = placa(.82, 1.6, .13, .035, .014), gCanto = placa(.85, 1.63, .14, .012, .01), gCoge = new T.CylinderGeometry(.11, .15, .2, 24);
  { const u = gBand.attributes.uv, p = gBand.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 1 + .5, p.getZ(i) / 1.6 + .5); }
  const mMadera = new T.MeshStandardMaterial({ map: tex(madera), roughness: .72 });
  await respira();

  // estampado compartido: lo de antes y lo nuevo, con el paso de la regleta entre los dos
  const cNuevo = lienzo(IW, IH, () => {}), cViejo = lienzo(IW, IH, () => {}), tNuevo = tex(cNuevo), tViejo = tex(cViejo);
  for (const t of [tNuevo, tViejo]) t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  const uPasa = { value: 1 }, carga = new T.TextureLoader();
  const fotos = await Promise.all(PRENDAS.map((p, i) => carga.loadAsync(new URL('./t-' + i + '.webp', import.meta.url).href)));
  await respira();
  const estampa = p => sh => {
    Object.assign(sh.uniforms, { uNuevo: { value: tNuevo }, uViejo: { value: tViejo }, uPasa, uZona: { value: p.zona } });
    sh.fragmentShader = 'uniform sampler2D uNuevo,uViejo;uniform float uPasa;uniform vec4 uZona;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 e = (vMapUv - uZona.xy) / uZona.zw + .5; vec2 ex = dFdx(e), ey = dFdy(e);
      if (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) {
        bool ya = 1. - e.y < uPasa * 1.02; vec2 b = vec2(-.0016, .0026);
        vec4 t = ya ? textureGrad(uNuevo, e, ex, ey) : textureGrad(uViejo, e, ex, ey);
        float s = ya ? textureGrad(uNuevo, e + b, ex, ey).a - textureGrad(uNuevo, e - b, ex, ey).a : textureGrad(uViejo, e + b, ex, ey).a - textureGrad(uViejo, e - b, ex, ey).a;
        const vec3 L = vec3(.3, .59, .11);
        float ahora = dot(textureLod(map, vMapUv, 1.).rgb, L), media = dot(textureLod(map, vMapUv, 5.5).rgb, L);
        float arruga = clamp((ahora + .06) / (media + .06), .55, 1.25);
        vec3 ink = t.a > .002 ? t.rgb / max(t.a, .002) : t.rgb; ink = min(t.rgb / max(t.a, .35) , vec3(1.));
        diffuseColor.rgb = mix(diffuseColor.rgb, ink * mix(1., arruga, .75) * .97, t.a * .97);
        diffuseColor.rgb *= 1. - clamp(s, -.25, .5) * .32;
      }`);
  };
  const puestos = [];
  for (let i = 0; i < N; i++) {
    const p = PRENDAS[i], t = fotos[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const brazo = new T.Group(); brazo.rotation.y = i * PASO; carro.add(brazo);
    const b = sombra(new T.Mesh(gBrazo, acero)); b.position.set(0, YB - .06, 1.3); brazo.add(b);
    const ban = new T.Group(); ban.position.set(0, YB + .1, RP); brazo.add(ban);
    const coge = sombra(new T.Mesh(gCoge, oscuro)); coge.position.y = -.1; ban.add(coge);
    const canto = sombra(new T.Mesh(gCanto, lima)); canto.position.y = -.02; ban.add(canto); ban.add(sombra(new T.Mesh(gBand, mMadera)));
    // la prenda cae sobre la bandeja: plana en el centro, vencida por las mangas, con pliegues suaves
    const alto = p.alto || 1.86, ancho = alto * t.image.width / t.image.height, g = new T.PlaneGeometry(ancho, alto, 56, 56), q = g.attributes.position;
    p.zona = new T.Vector4(p.z[0], p.z[1], p.z[2], p.z[2] * (IH / IW) * ancho / alto);
    for (let k = 0; k < q.count; k++) {
      const x = q.getX(k), y = q.getY(k), f = Math.max(0, Math.abs(x) - .45), v = Math.max(0, Math.abs(y) - .79);
      q.setZ(k, .068 + .012 * Math.sin(x * 7 + i + y * 2) * Math.sin(y * 4.3 + i * 2) - f * f * .5 - v * v * 1.6);
    }
    g.rotateX(-Math.PI / 2); g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .06, roughness: .96, metalness: 0, envMapIntensity: 0, toneMapped: false, side: T.DoubleSide }); m.onBeforeCompile = estampa(p); m.customProgramCacheKey = () => 'prenda';
    const malla = new T.Mesh(g, m); malla.castShadow = malla.receiveShadow = true; malla.userData.i = i; malla.position.z = p.dz || 0;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    ban.add(malla); puestos.push({ ban, malla, m }); await respira();
  }

  // cabezal: bastidor con malla que baja, pasa la regleta y sube
  const cabeza = new T.Group(); cabeza.position.set(0, YB + .1, RP); cabeza.rotation.x = TAU; S.add(cabeza);
  const bis = new T.Group(); bis.position.set(0, .1, -.92); cabeza.add(bis);
  const F = 1.24, FL = 1.6, tubo = .055, gH = placa(F, tubo, .015, .05), gV = placa(tubo, FL, .015, .05);
  for (const z of [.06, FL]) { const a = sombra(new T.Mesh(gH, acero)); a.position.z = z; bis.add(a); }
  for (const x of [-F / 2 + tubo / 2, F / 2 - tubo / 2]) { const a = sombra(new T.Mesh(gV, acero)); a.position.set(x, 0, FL / 2 + .03); bis.add(a); }
  const red = lienzo(256, 256, (g, w, h) => { g.fillStyle = 'rgba(214,236,150,.34)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(240,255,200,.5)'; g.lineWidth = 1; for (let i = 0; i <= w; i += 8) { g.beginPath(); g.moveTo(i + .5, 0); g.lineTo(i + .5, h); g.moveTo(0, i + .5); g.lineTo(w, i + .5); g.stroke(); } });
  const tRed = tex(red); tRed.repeat.set(9, 11);
  const malla = new T.Mesh(new T.PlaneGeometry(F - tubo, FL - tubo), new T.MeshStandardMaterial({ map: tRed, transparent: true, opacity: .62, roughness: .5, side: T.DoubleSide, depthWrite: false })); malla.rotation.x = -Math.PI / 2; malla.position.set(0, .02, FL / 2 + .03); malla.renderOrder = 4; bis.add(malla);
  const regla = new T.Group(); regla.add(sombra(new T.Mesh(placa(.86, .07, .03, .11), new T.MeshStandardMaterial({ color: '#c08a4c', roughness: .55 })))); const goma = new T.Mesh(placa(.84, .02, .005, .05), oscuro); goma.position.y = -.04; regla.add(goma); regla.position.set(0, .07, .2); bis.add(regla);
  const eje = sombra(new T.Mesh(new T.CylinderGeometry(.035, .035, F + .08, 20), oscuro)); eje.rotation.z = Math.PI / 2; bis.add(eje);
  const pie = new T.Group(); for (const x of [-.36, .36]) { const a = sombra(new T.Mesh(gCoge, oscuro)); a.scale.set(.42, 1.2, .42); a.position.set(x, -.12, -.92); pie.add(a); } cabeza.add(pie);
  await respira();

  // giro: ang = 0 deja delante la primera prenda
  const ARRIBA = 1.5; let ang = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, pren = -1, sucio = false, angS = 9;
  function coloca() {
    carro.rotation.y = ang;
    puestos.forEach(({ ban }, i) => { let a = i * PASO + ang; a = Math.atan2(Math.sin(a), Math.cos(a)); const f = suave(1 - Math.abs(a) / (PASO * .95)); ban.rotation.x = TAU * f; ban.position.y = YB + .1; });
    pinta(Math.round(-ang / PASO));
  }
  const tEstampa = 1.7;
  function cabezal(t) { // t en segundos; -1, en reposo
    let baja = 0, z = .2;
    if (t >= 0) { baja = suave(t / .5) * (1 - suave((t - 1.15) / .55)); const v = suave((t - .5) / .6); z = .2 + v * 1.12; if (t >= .5) uPasa.value = t < 1.1 ? lim((z - .2 - .16) / .62, 0, 1) : 1; if (t > 1.15) z = 1.32 - 1.12 * suave((t - 1.15) / .55); }
    bis.rotation.x = -ARRIBA * (1 - baja); regla.position.z = z;
  }
  cambia = () => {
    if (quieto()) { dibuja(cNuevo); tNuevo.needsUpdate = true; uPasa.value = 1; pren = -1; cabezal(-1); despierta(); return; }
    if (pren >= 0) { sucio = true; return; }
    const g = cViejo.getContext('2d'); g.clearRect(0, 0, IW, IH); g.drawImage(cNuevo, 0, 0); tViejo.needsUpdate = true; dibuja(cNuevo); tNuevo.needsUpdate = true; uPasa.value = 0; pren = 0; despierta();
  };
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 26.5 : 28; cam.position.set(0, 4.25, 7.1); cam.lookAt(0, movil ? .76 : .78, movil ? 1.62 : 1.56);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .17, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); antes = 0; if (visible) r.render(S, cam);
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.1, real); antes = ms; mideRitmo(real);
    if (quieto() && !arrastra) ang = meta; else ang += (meta - ang) * (1 - Math.exp(-dt * (arrastra ? 22 : 5.4))); if (Math.abs(meta - ang) < .0004) ang = meta;
    if (pren >= 0 && (pren > 0 || Math.abs(meta - ang) < .02)) { pren += dt; if (pren > tEstampa) { pren = -1; uPasa.value = 1; } cabezal(pren); r.shadowMap.needsUpdate = true; }
    coloca(); if (ang !== angS) { r.shadowMap.needsUpdate = true; angS = ang; }
    r.render(S, cam);
    if (pren < 0 && sucio) { sucio = false; cambia(); }
    if (ang !== meta || pren >= 0 || arrastra) despierta(); else antes = 0;
  }
  let nR = 0, sR = 0, lento = false, arranque = 0;
  function mideRitmo(s) { // los dos primeros segundos no cuentan; nunca por debajo de 1,5
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = (Math.round(meta / PASO) - d) * PASO; despierta(); };

  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0; const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(puestos.map(p => p.malla))[0]; return t ? t.object.userData.i : -1; };
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = ang; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t; meta = m0 + (e.clientX - x0) * 3.2 / lim(escena.clientWidth, 420, 580); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0 / PASO) * PASO;
      if (i >= 0) { let d = i - mod(Math.round(-meta / PASO)); if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (!d) { location.href = 'producto/' + PRENDAS[i].s + '.html'; return; } irA(d); }
    } else meta = Math.round((meta + (performance.now() - ut < 90 && !quieto() ? lim(vx * .55, -1.2, 1.2) : 0)) / PASO) * PASO;
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });

  cabezal(-1); dibuja(cNuevo); tNuevo.needsUpdate = true; medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1;
  new ResizeObserver(medida).observe(escena);
  let primera = true;
  new IntersectionObserver(es => {
    const e = es[es.length - 1]; visible = e.isIntersecting; antes = 0;
    if (visible && primera && e.intersectionRatio > .45) { primera = false; if (!sinVida()) { cNuevo.getContext('2d').clearRect(0, 0, IW, IH); cambia(); } } // al llegar se estampa la primera
    despierta();
  }, { threshold: [.02, .5] }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
