// La subida: una montaña modelada con un campamento por cada sesión real del curso; las fotos son las de su web y sus folletos.
const PASOS = [
  { m: 'Mes 1, online', n: 'Se forman los equipos', d: 'Presentación del curso con Alexander Larrucea y preparación física con Salvador Serrano.', f: 's0' },
  { m: 'Mes 2, online', n: 'Liderazgo y montaña', d: 'Con Alexander Larrucea y Rafa Gómez. Preparación nutricional con Alejandro Ordás.', f: 's1' },
  { m: 'Mes 3, online', n: 'La toma de decisiones', d: 'De la montaña a la dirección de empresas, con Gregorio Andreu, empresario y profesor.', f: 's2' },
  { m: 'Mes 4, online', n: 'Comunicación', d: 'Con José Alfonso Arregui, experto en marketing y publicidad.', f: 's3' },
  { m: 'Mes 5, online', n: 'Vencer los miedos', d: 'Con Carlos Andreu, consultor y conferenciante.', f: 's4' },
  { m: 'Mes 6, online', n: 'Cada equipo expone su ruta', d: 'Los equipos presentan la subida que han preparado, con Alexander Larrucea.', f: 's5' },
  { m: 'La cima, presencial', n: 'Cuatro días de montaña', d: 'Encuentro en Shenandoah National Park (EE. UU.), con tres excursiones Leader Trek y casos prácticos.' }
];
// un paso por detrás de la salida se ve la montaña entera
const LEJOS = { m: 'Antes de salir', n: 'La montaña entera', d: 'Seis sesiones online, una al mes, y cuatro días juntos. Treinta participantes como máximo.' };
const N = PASOS.length - 1, FICHA = 'producto/curso-internacional-de-liderazgo.html';
const raiz = document.querySelector('[data-im]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s);
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => document.documentElement.classList.contains('quieto'); // el botón de la página: todo al instante
const sinVida = () => mqQuieto.matches || quieto(); // el ajuste del sistema: nada se mueve solo, pero al tocar va suave
let ultimo = 0;
const respira = () => window.__paso || performance.now() - ultimo < 14 ? 0 : new Promise(f => { const t = setTimeout(f, 90); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); f(); })); }).then(() => { ultimo = performance.now(); });
async function prepara(r, S, cam) {
  if (window.__paso) return;
  await Promise.race([r.compileAsync(S, cam), new Promise(f => setTimeout(f, 8000))]);
  const ts = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture && v.image) ts.add(v); });
  for (const t of ts) { r.initTexture(t); await respira(); }
}
let actual = 0, irA = i => pinta(i);
function pinta(i) {
  i = Math.max(-1, Math.min(N, i)) || 0; if (i === actual) return; actual = i; const p = i < 0 ? LEJOS : PASOS[i];
  q$('[data-im-mes]').textContent = p.m; q$('[data-im-nombre]').textContent = p.n; q$('[data-im-nota]').textContent = p.d;
  q$('[data-im-baja]').disabled = i < 0; q$('[data-im-sube]').disabled = i === N;
}
q$('[data-im-sube]').addEventListener('click', () => irA(actual + 1));
q$('[data-im-baja]').addEventListener('click', () => irA(actual - 1));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
function sinWebgl() {
  escena.style.display = 'none'; q$('[data-im-foto]').hidden = false; irA = pinta;
  q$('[data-im-ayuda]').textContent = 'Sube sesión a sesión por el Curso Internacional de Liderazgo.';
}
if (!window.WebGL2RenderingContext) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}

let sem = 23; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * azar();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
const hz = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return mez(mez(mez(hz(i, j, k), hz(i + 1, j, k), u), mez(hz(i, j + 1, k), hz(i + 1, j + 1, k), u), v), mez(mez(hz(i, j, k + 1), hz(i + 1, j, k + 1), u), mez(hz(i, j + 1, k + 1), hz(i + 1, j + 1, k + 1), u), v), w);
}
const cresta = (x, y, z) => { const v = 1 - Math.abs(2 * ruido(x, y, z) - 1); return v * v; };

// perfil de la montaña y camino en espiral que la sube
const H = 5.2, RB = 5.4, EXP = 1.42, GIRO = Math.PI * 2 * 1.32, Y0 = .62;
const perfil = r => H * Math.pow(Math.max(0, 1 - r / RB), EXP);
const camino = s => { const y = mez(Y0, H - .14, Math.pow(s, .92)); return { a: s * GIRO, y, r: s >= 1 ? 0 : RB * (1 - Math.pow(y / H, 1 / EXP)) * (1 - suave(.93, 1, s) * .6) }; };
const FILA = Array.from({ length: 721 }, (_, i) => camino(i / 720));
function alto(a, r) {
  const x = Math.cos(a), z = Math.sin(a), px = x * r, pz = z * r;
  const am = suave(0, 1.1, r) * .95 + .05;
  let h = perfil(r);
  h += (cresta(x * 2.3 + 9, r * .22 + 3, z * 2.3 + 9) - .38) * 1.25 * am * (1 - suave(3.6, RB, r) * .5); // aristas que bajan de la cima
  h += (cresta(px * 1.15 + 40, 7, pz * 1.15 + 40) - .35) * .62 * am;
  h += (cresta(px * 2.7 + 20, 3, pz * 2.7 + 20) - .35) * .2 * am;
  h += (cresta(px * 6.1 + 60, 5, pz * 6.1 + 60) - .35) * .07 * (.35 + am * .65);
  h += (ruido(px * 15 + 80, 2, pz * 15 + 80) - .5) * .025;
  h -= suave(4.2, 6.2, r) * 1.5; // el pie se hunde en las nubes
  // repisa del camino
  for (let k = -1; k < 2; k++) {
    const s = (a + Math.PI * 2 * k) / GIRO; if (s < -.07 || s > 1.12) continue;
    const c = FILA[Math.round(lim(s, 0, 1) * 720)], d = r - c.r, w = (d < 0 ? 1 - suave(.13, .5, -d) : 1 - suave(.2, .7, d)) * suave(-.07, 0, s) * (1 - suave(.97, 1.12, s));
    h = mez(h, c.y + (ruido(px * 9, 1, pz * 9) - .5) * .03, w);
  }
  return mez(h, H - .16 + (ruido(px * 5, 8, pz * 5) - .5) * .08, 1 - suave(.4, .72, r)); // rellano de la cima
}

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(escena.clientWidth, escena.clientHeight, false);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.16;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy()), S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 80);
  const tex = (c, color = true) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t; };
  const C = h => new T.Color(h);
  S.fog = new T.Fog('#c9d3dd', 9, 34);
  // amanecer: del azul de su marca al melocotón del horizonte
  const cielo = new T.Mesh(new T.SphereGeometry(50, 48, 64), new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, fog: false, toneMapped: false, map: tex(lienzo(8, 2048, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); [[0, '#062443'], [.3, '#0f4570'], [.39, '#2f7dab'], [.445, '#86b4cd'], [.475, '#e6cfb6'], [.497, '#ffc58d'], [.52, '#f3d7bd'], [.6, '#c3d6e5'], [1, '#a9c5da']].forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h); })) })); cielo.renderOrder = -20; S.add(cielo);
  await respira();

  S.add(new T.HemisphereLight('#b9dbf8', '#9aa3b5', 1.45));
  const sol = new T.DirectionalLight('#ffe0bd', 3.9); sol.position.set(-8, 7.2, 5.2); sol.target.position.set(0, 1.8, 0); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -6.4, right: 6.4, top: 5.4, bottom: -5.4, near: 1, far: 24 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 4; S.add(sol, sol.target);
  const mundo = new T.Group(); S.add(mundo);

  // terreno
  const grano = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24000; i++) { g.fillStyle = azar() > .5 ? `rgba(255,255,255,${azar() * .5})` : `rgba(60,64,76,${azar() * .3})`; const s = .7 + azar() * 2.6; g.fillRect(azar() * w, azar() * h, s, s); } });
  const tG = tex(grano), tB = tex(grano, false); for (const t of [tG, tB]) t.wrapS = t.wrapT = T.RepeatWrapping;
  {
    const na = 760, nr = 270, V = (na + 1) * (nr + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), uv = new Float32Array(V * 2), ind = new Uint32Array(na * nr * 6), A = new Float32Array(V); let q = 0, qi = 0;
    for (let i = 0; i <= na; i++) {
      if (i % 12 === 11) await respira();
      const a = (i % na) / na * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
      for (let j = 0; j <= nr; j++) {
        const R = .004 + Math.pow(j / nr, 1.12) * (RB + .9), h = alto(a, R); A[q] = h; pos[q * 3] = x * R; pos[q * 3 + 1] = h; pos[q * 3 + 2] = z * R; uv[q * 2] = x * R / 1.1; uv[q * 2 + 1] = z * R / 1.1; q++;
        if (i < na && j < nr) { const p = i * (nr + 1) + j; ind[qi++] = p; ind[qi++] = p + nr + 1; ind[qi++] = p + 1; ind[qi++] = p + 1; ind[qi++] = p + nr + 1; ind[qi++] = p + nr + 2; }
      }
    }
    await respira(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(ind, 1)); g.computeVertexNormals(); await respira();
    const nn = g.attributes.normal, nieve = C('#f3f7fc'), hielo = C('#c4dcf0'), roca = C('#4c5666'), roca2 = C('#767a84'), k = C('#fff'), t = C('#fff');
    for (let j = 0; j <= nr; j++) { const u = na * (nr + 1) + j, x = nn.getX(j) + nn.getX(u), y = nn.getY(j) + nn.getY(u), z = nn.getZ(j) + nn.getZ(u), l = Math.hypot(x, y, z) || 1; nn.setXYZ(j, x / l, y / l, z / l); nn.setXYZ(u, x / l, y / l, z / l); }
    for (let v = 0; v < V; v++) {
      if (v % 20000 === 19999) await respira();
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], ny = nn.getY(v), m = ruido(x * 3.1 + 5, y * 3, z * 3.1 + 5), f = ruido(x * 11, y * 11 + 4, z * 11);
      const nv = suave(.36, .5, ny + (m - .5) * .34 + (f - .5) * .12 + suave(1, 4.4, y) * .08);
      t.copy(roca).lerp(roca2, suave(.35, .7, m)).multiplyScalar(.62 + f * .7); k.copy(hielo).lerp(nieve, suave(.55, .85, ny)); t.lerp(k, nv); col[v * 3] = t.r; col[v * 3 + 1] = t.g; col[v * 3 + 2] = t.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, map: tG, bumpMap: tB, bumpScale: .5, roughness: .86 })); m.castShadow = m.receiveShadow = true; mundo.add(m);
  }
  await respira();

  // la cuerda del camino: azul lo subido, blanca lo que falta
  const enCamino = (s, sube = 0) => { const c = camino(s); return new T.Vector3(Math.cos(c.a) * c.r, alto(c.a % (Math.PI * 2), Math.max(c.r, .004)) + sube, Math.sin(c.a) * c.r); };
  const curva = new T.CatmullRomCurve3(Array.from({ length: 300 }, (_, i) => enCamino(i / 299 * .985, .05))), TR = 1500, RAD = 8;
  curva.arcLengthDivisions = 1200; const largos = curva.getLengths(1200), aLargo = s => { const p = lim(s / .985, 0, 1) * 1200, i = Math.min(1199, p | 0); return mez(largos[i], largos[i + 1], p - i) / largos[1200]; };
  await respira();
  const tubo = new T.TubeGeometry(curva, TR, .021, RAD), hecho = new T.Mesh(tubo, new T.MeshStandardMaterial({ color: '#0088cf', emissive: '#0088cf', emissiveIntensity: .55, roughness: .5 })); hecho.castShadow = true;
  const falta = new T.Mesh(new T.TubeGeometry(curva, TR, .0125, 6), new T.MeshStandardMaterial({ color: '#23435f', roughness: .8 })); mundo.add(hecho, falta);
  await respira();
  { // estacas que llevan la cuerda
    const g = new T.CylinderGeometry(.011, .014, .2, 7), I = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#33485c', roughness: .7 }), 92), M = new T.Matrix4(); for (let i = 0; i < 92; i++) { const p = enCamino((i + .5) / 92 * .98, .02); I.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z)); } I.castShadow = true; mundo.add(I);
  }

  // campamentos: tienda de cúpula y la foto de cada sesión
  const carga = new T.TextureLoader(), url = f => new URL('./' + f, import.meta.url).href;
  const [equipo, emblema, ...fotos] = await Promise.all(['equipo.webp', 'emblema.png', ...PASOS.slice(0, N).map(p => p.f + '.webp')].map(f => carga.loadAsync(url(f))));
  for (const t of [equipo, emblema, ...fotos]) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; }
  const tela = tex(lienzo(512, 256, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#ffa63d'); d.addColorStop(1, '#e8741c'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(90,34,4,.5)'; g.fillRect(i * w / 4 - 2, 0, 4, h); g.fillStyle = i % 2 ? 'rgba(255,232,190,.16)' : 'rgba(70,20,0,.08)'; g.fillRect(i * w / 4, 0, w / 4, h); }
    g.fillStyle = '#133458'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#4a2410'; g.beginPath(); g.moveTo(w * .375 - 40, h - 26); g.quadraticCurveTo(w * .375, h * .16, w * .375 + 40, h - 26); g.fill(); g.strokeStyle = '#ffd9a0'; g.lineWidth = 4; g.stroke();
  }));
  const gCup = new T.SphereGeometry(.24, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2); { const p = gCup.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .24, l = 1 + .06 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 4) * (1 - y); p.setXYZ(i, p.getX(i) * l * 1.12, p.getY(i) * .86, p.getZ(i) * l); } gCup.computeVertexNormals(); }
  const mTela = new T.MeshStandardMaterial({ map: tela, roughness: .72, emissive: '#ff8a2a', emissiveIntensity: .16 });
  const AN = 1.62, AL = AN * 2 / 3, esq = (w, h, d) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + d, -y); s.lineTo(x - d, -y); s.quadraticCurveTo(x, -y, x, -y + d); s.lineTo(x, y - d); s.quadraticCurveTo(x, y, x - d, y); s.lineTo(-x + d, y); s.quadraticCurveTo(-x, y, -x, y - d); s.lineTo(-x, -y + d); s.quadraticCurveTo(-x, -y, -x + d, -y); return s; };
  const gMarco = new T.ExtrudeGeometry(esq(AN + .09, AL + .09, .05), { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), gFoto = new T.PlaneGeometry(AN, AL), gPata = new T.CylinderGeometry(.018, .018, 1.1, 10);
  const mMarco = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .6 }), mPata = new T.MeshStandardMaterial({ color: '#133458', roughness: .6 });
  const campos = fotos.map((t, i) => {
    const s = i / N, c = camino(s), base = enCamino(s), G = new T.Group(); G.position.copy(base); G.rotation.y = Math.PI / 2 - c.a; mundo.add(G); // su frente mira hacia fuera
    const ti = new T.Mesh(gCup, mTela); ti.position.set(-.5, -.01, .02); ti.rotation.y = -2.2; ti.scale.setScalar(1.15); ti.castShadow = ti.receiveShadow = true; G.add(ti);
    const P = new T.Group(); P.position.set(.9, 0, .1); G.add(P); const cu = new T.Group(); cu.position.y = 1.02; P.add(cu);
    const ma = new T.Mesh(gMarco, mMarco), fo = new T.Mesh(gFoto, new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); fo.position.z = .042; fo.userData.foto = true; ma.castShadow = true; cu.add(ma, fo);
    for (const x of [-.55, .55]) { const p = new T.Mesh(gPata, mPata); p.position.set(x, .3, -.02); p.castShadow = true; P.add(p); }
    return { P, s };
  });
  await respira();

  // en la cima, su foto recortada
  const an = 1.5, ha = an * equipo.image.height / equipo.image.width, gE = new T.PlaneGeometry(an, ha); gE.translate(0, ha / 2, 0);
  const cima = new T.Mesh(gE, new T.MeshBasicMaterial({ map: equipo, transparent: true, alphaTest: .03, toneMapped: false, fog: false, side: T.DoubleSide })); cima.position.y = H - .42; cima.renderOrder = 6; cima.userData.foto = true; S.add(cima);

  // la bandera con su emblema, que va subiendo
  const bandera = new T.Group(); mundo.add(bandera);
  { const p = new T.Mesh(new T.CylinderGeometry(.013, .016, .95, 10), new T.MeshStandardMaterial({ color: '#f4f7fa', roughness: .4, metalness: .3 })); p.position.y = .46; p.castShadow = true; bandera.add(p); const b = new T.Mesh(new T.SphereGeometry(.026, 16, 12), p.material); b.position.y = .94; bandera.add(b); }
  const gB = new T.PlaneGeometry(.46, .3, 24, 6); gB.translate(-.24, 0, 0); const base0 = gB.attributes.position.array.slice();
  const pano = new T.Mesh(gB, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8, emissive: '#ffffff', emissiveIntensity: .22, map: tex(lienzo(460, 300, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const i = emblema.image, e = 210 / i.height; g.drawImage(i, (w - i.width * e) / 2, 45, i.width * e, 210); })) })); pano.material.emissiveMap = pano.material.map; pano.position.y = .77; pano.castShadow = true; bandera.add(pano);
  function ondea(t) { const p = gB.attributes.position; for (let i = 0; i < p.count; i++) { const x = base0[i * 3]; p.setZ(i, Math.sin(x * 11 + t * 4.2 + base0[i * 3 + 1] * 2) * .045 * Math.abs(x) / .46); p.setY(i, base0[i * 3 + 1] - x * x * .12); } p.needsUpdate = true; gB.computeVertexNormals(); }
  await respira();

  // mar de nubes: tapa el pie de la montaña
  const nube = tex(lienzo(512, 320, (g, w, h) => {
    const m = lienzo(w, h, q => { for (let i = 0; i < 120; i++) { const u = azar() * 2 - 1, e = entre(24, 78) * (1.1 - Math.abs(u) * .8), x = w / 2 + u * w * .36, y = h * .56 + (azar() - .62) * 92 * (1 - Math.abs(u) * .7), k = q.createRadialGradient(x, y - e * .2, 0, x, y, e), c = Math.round(mez(255, 214, lim((y - h * .36) / (h * .4), 0, 1))); k.addColorStop(0, `rgba(${c},${c + (255 - c) * .3 | 0},${c + (255 - c) * .6 | 0},.34)`); k.addColorStop(1, 'rgba(236,240,246,0)'); q.fillStyle = k; q.fillRect(x - e, y - e, e * 2, e * 2); } });
    g.filter = 'blur(4px)'; g.drawImage(m, 0, 0);
  }));
  const nubes = [], mN = new T.SpriteMaterial({ map: nube, transparent: true, depthWrite: false, fog: false, opacity: .9 }), pon = (R, y, e) => { const a = azar() * 6.283, s = new T.Sprite(mN); s.scale.set(e, e * .6, 1); s.position.set(Math.cos(a) * R, y, Math.sin(a) * R); mundo.add(s); nubes.push({ s, a, R, v: entre(.004, .012) }); };
  for (let i = 0; i < 54; i++) pon(entre(5, 6.3), entre(-.35, .02), entre(1.8, 3));
  for (let i = 0; i < 74; i++) pon(entre(6.6, 15), entre(-.75, -.2), entre(3.6, 6.4));
  { // la bruma de abajo se funde con el cielo antes de llegar al horizonte
    const m = new T.Mesh(new T.CircleGeometry(19, 64), new T.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, map: tex(lienzo(512, 512, (g, w) => { const d = g.createRadialGradient(256, 256, 60, 256, 256, 256); d.addColorStop(0, 'rgba(146,182,210,1)'); d.addColorStop(.6, 'rgba(176,202,222,.95)'); d.addColorStop(1, 'rgba(214,220,226,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); })) })); m.rotation.x = -Math.PI / 2; m.position.y = -.9; m.renderOrder = -4; S.add(m);
  }
  await respira();
  // cordillera del fondo, en tres capas de bruma
  for (const [R, al, c1, c2, f, y] of [[30, 6.6, '#7ea6c4', '#ecd3bd', 5, -2.2], [25, 4.9, '#5c8bb0', '#d6d9dc', 7, -2.2], [20, 3.3, '#3f7199', '#bcd0df', 9, -2.2]]) {
    const c = lienzo(4096, 320, (g, w, h) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) { const a = x / w * 6.28318, u = Math.cos(a) * f, v = Math.sin(a) * f; g.lineTo(x, h - h * (.2 + .5 * cresta(u * .5 + R, 1, v * .5 + R) + .2 * cresta(u * 1.6 + R, 2, v * 1.6 + R) + .07 * cresta(u * 5 + R, 3, v * 5 + R))); } g.lineTo(w, h); g.closePath(); const d = g.createLinearGradient(0, 40, 0, h); d.addColorStop(0, c1); d.addColorStop(.85, c2); g.fillStyle = d; g.fill(); });
    const m = new T.Mesh(new T.CylinderGeometry(R, R, al, 96, 1, true), new T.MeshBasicMaterial({ map: tex(c), transparent: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false })); m.position.y = y + al / 2; m.renderOrder = -6 - R / 10; mundo.add(m); await respira();
  }
  // nieve en el aire
  const copos = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 420 }, () => [entre(-5, 5), entre(-1, 7), entre(-1, 8)]).flat(), 3)), new T.PointsMaterial({ color: '#ffffff', size: .035, transparent: true, opacity: .75, depthWrite: false, map: tex(lienzo(32, 32, g => { const d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); })) })); S.add(copos);

  let pos = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0, lento = false, posS = -9, movil = false;
  const mira = new T.Vector3();
  function coloca() {
    const s = lim(pos / N, 0, 1), c = camino(s), fin = suave(.86, 1, s);
    const v = suave(0, 1, -pos); mundo.rotation.y = c.a - Math.PI / 2 - v * .95;
    const p = enCamino(Math.min(s, .985), 0).lerp(new T.Vector3(Math.sin(c.a) * .46 - Math.cos(c.a) * .12, H - .2, -Math.cos(c.a) * .46 - Math.sin(c.a) * .12), fin); bandera.position.copy(p); bandera.rotation.y = -mundo.rotation.y; bandera.scale.setScalar(1.1 + fin * .75);
    hecho.geometry.setDrawRange(0, Math.max(0, Math.round(aLargo(s) * TR)) * RAD * 6);
    for (const k of campos) { const d = Math.abs(pos - campos.indexOf(k)), e = quieto() ? (d < .5 ? 1 : .001) : 1 - suave(.42, .8, d); k.P.visible = e > .01; k.P.scale.setScalar(Math.max(.001, e) * (movil ? .72 : .95)); k.P.position.x = movil ? .69 : .88; }
    const lejos = movil ? 1.45 : 0, sube = 1 - suave(0, .3, s);
    cam.position.set(0, c.y + mez(1.15, 1.5, s) + sube * .5, c.r + mez(6.1, 5.6, s) + lejos + sube * 1.7 + v * 3.1); cam.position.y += v * .5;
    mira.set(0, c.y + mez(.75, .5, s) + sube * .85 + v * .75, 0); mira.z = c.r * .55 * (1 - v); cam.lookAt(mira); cielo.position.copy(cam.position); copos.position.y = cam.position.y - 3.4;
    pinta(Math.round(pos));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return; movil = innerWidth <= 860; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = movil ? 33 : 32;
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .15, -h * .045, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let impar = false;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, solo = !sinVida(), reposo = !arrastra && pos === meta;
    if (antes && reposo && real < .03 && solo) { despierta(); return; }
    antes = ms; const dt = Math.min(.1, real); mideRitmo(real);
    pos += (meta - pos) * (quieto() ? 1 : 1 - Math.exp(-dt * (arrastra ? 16 : 3.4))); if (Math.abs(meta - pos) < .0008) pos = meta;
    if (solo && !lento) {
      reloj += dt; ondea(reloj); for (const n of nubes) { n.a += n.v * dt; n.s.position.x = Math.cos(n.a) * n.R; n.s.position.z = Math.sin(n.a) * n.R; }
      const p = copos.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * .22, x = p.getX(i) + dt * (.24 + (i % 5) * .04); if (y < -1) y += 8; if (x > 5) x -= 10; p.setXY(i, x, y); } p.needsUpdate = true;
    }
     coloca();
    if (pos !== posS) { impar = !impar; if (!lento || impar || pos === meta) { r.shadowMap.needsUpdate = true; posS = pos; } }
    r.render(S, cam); if (pos !== meta || (solo && !lento)) despierta(); else antes = 0;
  }
  let nR = 0, sR = 0, arranque = 0; // si el equipo va justo: menos sombras y sin viento; la nitidez no baja de 1,5
  function mideRitmo(s) {
    if (lento || s > .5) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < 14) return;
    if (sR / nR > .052) { lento = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = i => { meta = lim(i, -1, N); despierta(); };

  let x0 = 0, y0 = 0, m0 = 0; const rayo = new T.Raycaster(), pun = new T.Vector2();
  escena.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; meta = m0 = pos; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta(); });
  escena.addEventListener('pointermove', e => { if (!arrastra) return; meta = lim(m0 - (e.clientX - x0) / lim(escena.clientWidth * .27, 105, 300), -1.08, N + .08); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) {
      meta = Math.round(m0); const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pun, cam);
      const t = rayo.intersectObjects(S.children, true).find(k => !k.object.isSprite && !k.object.isPoints); if (t && t.object.userData.foto) { location.href = FICHA; return; }
    } else { let f = Math.round(meta); if (e.type === 'pointerup' && Math.abs(dx) > 40 && f === Math.round(m0)) f -= Math.sign(dx); meta = lim(f, -1, N); }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'opacity:0;transition:opacity ' + (quieto() ? '0s' : '.7s ease'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  ondea(.6); pos = meta = actual; medida(); await prepara(r, S, cam); r.shadowMap.needsUpdate = true; r.render(S, cam); cv.style.opacity = 1; new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
