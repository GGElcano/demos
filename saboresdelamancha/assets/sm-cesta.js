(() => {
  'use strict';
  const T = window.GGT, D = window.SM_CESTA, sec = document.querySelector('[data-sm-cesta]');
  if (!T || !D || !sec) return;
  const { $, $$, euro, esc, ruta, quieto, add, linea, ICO } = T;
  const BASE = document.currentScript ? document.currentScript.src : location.href;
  const P = D.P, KEY = 'sm-cesta-3d';
  const st = { dentro: [], n: 1, balda: D.baldas[0].k };
  let uid = 1, escena3d = null;
  const total = () => st.dentro.reduce((t, x) => t + P[x.s].pr, 0);
  const cuantos = s => st.dentro.filter(x => x.s === s).length;
  const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify({ d: st.dentro.map(x => x.s), n: st.n })); } catch (e) { } };
  const MAX = 24;
  const tira = $('[data-sm-prods]', sec), tabs = $('[data-sm-tabs]', sec), lista = $('[data-sm-lista]', sec);
  tabs.innerHTML = D.baldas.map(b => `<button type="button" class="chip" data-k="${esc(b.k)}">${esc(b.n)}</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st.balda = b.dataset.k; pintarBalda(); });
  function pintarBalda() {
    $$('[data-k]', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === st.balda));
    const b = D.baldas.find(x => x.k === st.balda);
    tira.innerHTML = b.p.map(s => { const p = P[s]; return `<button type="button" class="pz-prod" data-s="${esc(s)}" aria-label="Meter en la cesta: ${esc(p.n)}"><img src="${esc(ruta(p.r))}" alt="" loading="lazy" width="120" height="120"><span>${esc(p.n)}</span><b>${euro(p.pr)}</b><i class="mas" aria-hidden="true">+</i></button>`; }).join('');
    tira.scrollTop = 0; marcar();
  }
  function marcar() { $$('.pz-prod', tira).forEach(b => { const n = cuantos(b.dataset.s); b.classList.toggle('dentro', n > 0); $('.mas', b).textContent = n || '+'; }); }
  tira.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) meter(b.dataset.s); });

  function meter(s, callado) {
    if (st.dentro.length >= MAX) { aviso(`La cesta está a tope: caben ${MAX} productos.`); return; }
    const x = { s, uid: uid++ };
    st.dentro.push(x);
    if (!callado) cambio();
    return x;
  }
  function sacar(u) { const i = st.dentro.findIndex(x => x.uid === u); if (i < 0) return; st.dentro.splice(i, 1); cambio(); }
  function aviso(t) { const a = $('[data-sm-aviso]', sec); a.textContent = t; clearTimeout(aviso.t); aviso.t = setTimeout(() => { a.textContent = ''; }, 5000); }
  function cambio() { guardar(); pintar(); if (escena3d) escena3d.poner(st.dentro); }

  function pintar() {
    marcar();
    const t = total(), u = st.dentro.length, grupos = [];
    st.dentro.forEach(x => { const g = grupos.find(y => y.s === x.s); if (g) { g.c++; g.uid = x.uid; } else grupos.push({ s: x.s, c: 1, uid: x.uid }); });
    lista.innerHTML = grupos.length ? grupos.map(g => `<li><span>${g.c > 1 ? g.c + ' × ' : ''}${esc(P[g.s].n)} <button type="button" data-sacar="${g.uid}" aria-label="Quitar ${esc(P[g.s].n)}">Quitar</button></span><span>${euro(P[g.s].pr * g.c)}</span></li>`).join('') : '<li class="vacia"><span>Aún está vacía. Toca un producto o pide que te la llene.</span></li>';
    $('[data-sm-chapa]', sec).innerHTML = u ? `<b>${euro(t)}</b><span>${u} ${u === 1 ? 'producto' : 'productos'}</span>` : '<b>Tu cesta</b><span>vacía</span>';
    $('[data-sm-una]', sec).textContent = euro(t);
    $('[data-sm-total]', sec).textContent = euro(t * st.n);
    $('[data-sm-n]', sec).value = st.n;
    $('[data-sm-cuenta]', sec).textContent = st.n > 1 ? `${st.n} cestas` : 'Una cesta';
    $$('[data-sm-fin]', sec).forEach(b => { b.disabled = !u; });
    const l = [`Hola, quiero ${st.n === 1 ? 'una cesta' : st.n + ' cestas'} con:`, '', ...grupos.map(g => `- ${g.c} x ${P[g.s].n} (${euro(P[g.s].pr)})`), '', `Cada cesta: ${euro(t)}`, `Total: ${euro(t * st.n)}`];
    $('[data-sm-correo]', sec).href = `mailto:${D.mail}?subject=${encodeURIComponent('Pedido de cestas de Navidad')}&body=${encodeURIComponent(l.join('\n'))}`;
    $('[data-sm-vaciar]', sec).hidden = !u;
  }
  lista.addEventListener('click', e => { const b = e.target.closest('[data-sacar]'); if (b) sacar(+b.dataset.sacar); });
  $('[data-sm-vaciar]', sec).addEventListener('click', () => { st.dentro = []; cambio(); });
  const inpN = $('[data-sm-n]', sec);
  const ponerN = v => { st.n = Math.min(999, Math.max(1, v || 1)); guardar(); pintar(); };
  $$('[data-sm-d]', sec).forEach(b => b.addEventListener('click', () => ponerN(st.n + +b.dataset.smD)));
  inpN.addEventListener('change', () => ponerN(parseInt(inpN.value, 10)));
  $$('[data-sm-q]', sec).forEach(b => b.addEventListener('click', () => ponerN(+b.dataset.smQ)));
  const PARTE = { jamon: .46, queso: .34, vino: .2, aceite: .18, embutido: .22, dulces: .13, despensa: .14, licor: .14 };
  const ORDEN = ['vino', 'queso', 'embutido', 'dulces', 'despensa', 'aceite', 'licor', 'jamon', 'vino', 'despensa', 'dulces', 'embutido', 'vino', 'despensa', 'queso', 'dulces'];
  let ultima = '';
  function llenar(B) {
    let queda = B, sal = [];
    const orden = B >= 180 ? ['jamon', ...ORDEN.filter(x => x !== 'jamon')] : ORDEN;
    orden.forEach(k => {
      const b = D.baldas.find(x => x.k === k); if (!b) return;
      const ok = b.p.filter(s => !sal.includes(s) && P[s].pr <= Math.min(queda, B * (PARTE[k] || .2)) && P[s].pr >= Math.min(3, B * .03));
      if (!ok.length) return;
      ok.sort((x, y) => P[y].pr - P[x].pr);
      const arriba = ok.slice(0, Math.max(3, Math.ceil(ok.length * .5)));
      const s = arriba[Math.floor(Math.random() * arriba.length)];
      sal.push(s); queda -= P[s].pr;
    });
    if (sal.join() === ultima) sal.reverse();
    ultima = sal.join();
    st.dentro = [];
    sal.forEach(s => meter(s, true));
    cambio();
    aviso(`Hecha con ${sal.length} productos por ${euro(total())}. Cambia lo que quieras.`);
  }
  $$('[data-sm-llenar]', sec).forEach(b => b.addEventListener('click', () => {
    $$('[data-sm-llenar]', sec).forEach(x => x.setAttribute('aria-pressed', x === b));
    llenar(+b.dataset.smLlenar);
  }));

  $('[data-sm-anadir]', sec).addEventListener('click', () => {
    const g = {}; st.dentro.forEach(x => { g[x.s] = (g[x.s] || 0) + 1; });
    Object.keys(g).forEach((s, k) => add(linea(P[s], { v: null, x: [] }, g[s] * st.n), k === 0 ? $('[data-sm-lienzo]', sec) : null));
    const t2 = st.n > 1 ? `${st.n} cestas añadidas al carrito` : 'Tu cesta está en el carrito', av = document.querySelector('[data-aviso] span'); if (av) av.textContent = t2;
    aviso(t2 + '.');
  });
  const lienzo = $('[data-sm-lienzo]', sec), etq = $('[data-sm-etq]', sec);
  async function montar3d() {
    const THREE = await import(new URL('three.module.min.js', BASE).href);
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
    lienzo.appendChild(R.domElement);
    const esc3 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
    esc3.add(new THREE.HemisphereLight('#fff6e8', '#b08a62', 1.35));
    const sol = new THREE.DirectionalLight('#fff0d8', 2.5); sol.position.set(4.5, 9, 6.5); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.camera.left = sol.shadow.camera.bottom = -8; sol.shadow.camera.right = sol.shadow.camera.top = 8; sol.shadow.bias = -.0006; sol.shadow.radius = 6;
    esc3.add(sol);
    const contra = new THREE.DirectionalLight('#ffd9a0', .9); contra.position.set(-6, 5, -4); esc3.add(contra);
    const giro = new THREE.Group(); esc3.add(giro);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cv = document.createElement('canvas'); cv.width = cv.height = 512;
    const cx = cv.getContext('2d');
    for (let k = 0; k < 6; k++) {
      cx.fillStyle = ['#a97a4c', '#b1844f', '#a07043', '#b58a59', '#a87746', '#ab7f50'][k]; cx.fillRect(0, k * 86, 512, 86);
      for (let j = 0; j < 46; j++) { cx.strokeStyle = `rgba(${60 + rnd() * 40},${34 + rnd() * 20},12,${.05 + rnd() * .13})`; cx.lineWidth = .6 + rnd() * 1.6; const y = k * 86 + rnd() * 86; cx.beginPath(); cx.moveTo(0, y); cx.bezierCurveTo(170, y + rnd() * 10 - 5, 340, y + rnd() * 10 - 5, 512, y + rnd() * 6 - 3); cx.stroke(); }
      cx.fillStyle = 'rgba(50,26,8,.55)'; cx.fillRect(0, k * 86, 512, 2);
    }
    const tm = new THREE.CanvasTexture(cv); tm.colorSpace = THREE.SRGBColorSpace; tm.anisotropy = 4;
    const tabla = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5, .3, 96), [new THREE.MeshStandardMaterial({ color: '#8f6238', roughness: .8 }), new THREE.MeshStandardMaterial({ map: tm, roughness: .72 }), new THREE.MeshStandardMaterial({ color: '#6b4526' })]);
    tabla.position.y = -.15; tabla.receiveShadow = true; giro.add(tabla);
    const A = 3.05, Bz = 2.05, H = 1.75, cesta = new THREE.Group(); giro.add(cesta);
    const mimbre = ['#b98348', '#a9713a', '#c08d55', '#9c662f', '#b27b41'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .78 }));
    const oscuro = new THREE.MeshStandardMaterial({ color: '#7d4f26', roughness: .8 });
    const tubo = (pts, seg, r, cerrada, m, radial = 6) => { const g = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, cerrada), seg, r, radial, cerrada), m); g.castShadow = true; g.receiveShadow = true; cesta.add(g); return g; };
    const abre = u => .84 + .16 * u, MON = 40, FIL = 14;
    for (let f = 0; f < FIL; f++) {
      const u = (f + .5) / FIL, k = abre(u), pts = [], N = MON * 4;
      for (let j = 0; j < N; j++) { const t = j / N * Math.PI * 2, o = .05 * Math.cos(t * MON / 2 + f * Math.PI); pts.push(new THREE.Vector3(Math.cos(t) * (A * k + o), u * H + .02, Math.sin(t) * (Bz * k + o))); }
      tubo(pts, N * 2, .068, true, mimbre[f % mimbre.length], 5);
    }
    for (let j = 0; j < MON; j++) { const t = (j / MON) * Math.PI * 2; tubo([0, .5, 1].map(u => new THREE.Vector3(Math.cos(t) * A * abre(u), u * H, Math.sin(t) * Bz * abre(u))), 4, .052, false, oscuro, 5); }
    const trenza = (base, n, seg, rM, rT, vueltas, cerrada) => { for (let k = 0; k < 3; k++) { const pts = []; for (let j = 0; j < n + (cerrada ? 0 : 1); j++) { const s = j / n, [p, a, b] = base(s), w = s * vueltas * Math.PI * 2 + k * 2.0944; pts.push(p.clone().addScaledVector(a, Math.cos(w) * rM).addScaledVector(b, Math.sin(w) * rM)); } tubo(pts, seg, rT, cerrada, mimbre[k * 2 % 5], 6); } };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), arribaV = V(0, 1, 0);
    trenza(s => { const t = s * Math.PI * 2; return [V(Math.cos(t) * A, H + .03, Math.sin(t) * Bz), V(Math.cos(t), 0, Math.sin(t)), arribaV]; }, 260, 520, .085, .078, 26, true);
    trenza(s => { const t = s * Math.PI * 2; return [V(Math.cos(t) * A * .84, .07, Math.sin(t) * Bz * .84), V(Math.cos(t), 0, Math.sin(t)), arribaV]; }, 220, 420, .07, .07, 20, true);
    const ALTO = 4.0;
    trenza(s => { const t = Math.PI * (1 - s); return [V(Math.cos(t) * A * .98, H + Math.sin(t) * ALTO - .25 * (1 - Math.sin(t)), 0), V(Math.cos(t), Math.sin(t), 0), V(0, 0, 1)]; }, 120, 300, .1, .085, 11, false);
    const rojo = new THREE.MeshStandardMaterial({ color: D.rojo, roughness: .45, side: THREE.DoubleSide });
    const cinta = (pts, dx, dy, dz) => { const pos = [], idx = []; pts.forEach(([x, y, z], i) => { pos.push(x - dx, y - dy, z - dz, x + dx, y + dy, z + dz); if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, rojo); m.castShadow = true; lazo.add(m); };
    const lazo = new THREE.Group(), L = 40;
    [1, -1].forEach(s => {
      const p = []; for (let i = 0; i <= L; i++) { const t = i / L; p.push([s * Math.sin(Math.PI * t) * 1.15, Math.sin(Math.PI * t) * .3, Math.sin(2 * Math.PI * t) * .34 + .12]); } cinta(p, s * -.05, .26, .03);
      const q = []; for (let i = 0; i <= 24; i++) { const t = i / 24; q.push([s * (.1 + t * .62 + Math.sin(t * 5) * .06), -t * 1.3, .2 + Math.sin(t * 7) * .08]); } cinta(q, .19, s * .06, 0);
    });
    const nudo = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), rojo); nudo.scale.set(1.15, 1.25, .9); nudo.position.z = .16; lazo.add(nudo);
    lazo.position.set(0, H + ALTO + .02, 0); lazo.scale.setScalar(.82); cesta.add(lazo);
    const cama = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: '#cfae7c', roughness: 1 })); cama.rotation.x = -Math.PI / 2; cama.scale.set(A * .93, Bz * .93, 1); cama.position.y = H * .8; cama.receiveShadow = true; cesta.add(cama);
    const vir = new THREE.InstancedMesh(new THREE.TorusGeometry(.3, .02, 4, 14, 2.1), new THREE.MeshStandardMaterial({ roughness: .9 }), 620), mt = new THREE.Object3D(), col = new THREE.Color();
    for (let k = 0; k < 620; k++) { const t = rnd() * 6.283, r = Math.sqrt(rnd()) * .8; mt.position.set(Math.cos(t) * A * r, H * .8 + rnd() * .2, Math.sin(t) * Bz * r); mt.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); mt.scale.set(.5 + rnd(), .5 + rnd(), 2.2); mt.updateMatrix(); vir.setMatrixAt(k, mt.matrix); vir.setColorAt(k, col.set(['#e8cf9f', '#dcbc85', '#f0dcb6', '#cda76b'][k % 4])); }
    vir.receiveShadow = true; vir.castShadow = true; cesta.add(vir);
    const NP = 70, pp = new Float32Array(NP * 3); for (let k = 0; k < NP; k++) { pp[k * 3] = rnd() * 16 - 8; pp[k * 3 + 1] = rnd() * 9; pp[k * 3 + 2] = rnd() * 6 - 5; }
    const cp = document.createElement('canvas'); cp.width = cp.height = 64; const c2 = cp.getContext('2d'), gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(.35, 'rgba(240,186,90,.55)'); gr.addColorStop(1, 'rgba(240,186,90,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const polvo = new THREE.Points(pg, new THREE.PointsMaterial({ size: .2, map: new THREE.CanvasTexture(cp), transparent: true, opacity: .75, depthWrite: false })); esc3.add(polvo);
    const carga = new THREE.TextureLoader(), texs = {};
    const tex = s => texs[s] || (texs[s] = new Promise((ok, mal) => carga.load(ruta(P[s].r), t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, mal)));
    const vivos = new Map();
    const suelo = H * .83;
    const tam = p => { const L_ = .46 * Math.pow(p.cm, .62), as = p.w / p.h; return as >= 1 ? { w: L_, h: L_ / as } : { w: L_ * as, h: L_ }; };
    let escala = 1, escalaObj = 1;
    function poner(items) {
      const ids = new Set(items.map(x => x.uid));
      vivos.forEach((o, u) => { if (!ids.has(u) && !o.sale) o.sale = performance.now(); });
      items.forEach((x, k) => { if (vivos.has(x.uid)) return; const t = tam(P[x.s]); const o = { uid: x.uid, s: x.s, w: t.w, h: t.h, x: 0, z: 0, tx: 0, tz: 0, nace: performance.now() + (k % 8) * 90, listo: false, roll: (rnd() - .5) * .12 }; vivos.set(x.uid, o);
        tex(x.s).then(tx => { if (!vivos.has(o.uid)) return; const g = new THREE.PlaneGeometry(o.w, o.h); g.translate(0, o.h / 2, 0); o.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, alphaTest: .4, transparent: true, side: THREE.DoubleSide, toneMapped: false })); o.m.castShadow = true; o.m.userData.uid = o.uid; o.m.visible = false; giro.add(o.m); o.nace = Math.max(o.nace, performance.now()); o.listo = true; despertar(); }).catch(() => vivos.delete(o.uid)); });
      colocar(); ocultaEtq(); despertar();
    }
    function colocar() {
      const os = [...vivos.values()].filter(o => !o.sale).sort((a, b) => b.h - a.h);
      const AP = .8, ancho = os.reduce((t, o) => t + o.w * AP, 0);
      let g = 1; while (g < 1.4 && ancho > 3 * 2 * A * .72 * g) g += .05;
      escalaObj = g;
      const cap = 2 * A * .74 * g, filas = os.length <= 2 ? [[], []] : [[], [], []], usos = filas.map(() => 0);
      const meta = Math.max(ancho / filas.length, Math.min(cap, ancho));
      os.forEach(o => { let f = usos.findIndex(u => u + o.w * AP <= Math.max(meta, o.w * AP) && u + o.w * AP <= cap); if (f < 0) f = usos.indexOf(Math.min(...usos)); filas[f].push(o); usos[f] += o.w * AP; });
      if (filas.length === 3 && !filas[2].length && !filas[1].length) { filas[1] = filas[0]; filas[0] = []; }
      const zs = filas.length === 2 ? [-.25, .55] : [-1.0, 0, 1.0];
      filas.forEach((fi, f) => {
        const orden = []; fi.forEach((o, k) => (k % 2 ? orden.push(o) : orden.unshift(o)));
        const w = orden.reduce((t, o) => t + o.w * AP, 0), ap = Math.min(1, cap / Math.max(w, .01));
        let x = -w * ap / 2;
        orden.forEach(o => { o.tx = x + o.w * AP * ap / 2; o.tz = zs[f] * g + (o.uid % 3 - 1) * .06; x += o.w * AP * ap; });
      });
    }
    let yaw = -.25, yawV = 0, arr = null, mov = 0;
    const dom = R.domElement; dom.style.touchAction = 'pan-y';
    dom.addEventListener('pointerdown', e => { arr = e.clientX; mov = 0; dom.setPointerCapture(e.pointerId); });
    dom.addEventListener('pointermove', e => { if (arr == null) return; const d = e.clientX - arr; arr = e.clientX; mov += Math.abs(d); yaw += d * .008; yawV = d * .008; tocado = performance.now(); ocultaEtq(); despertar(); });
    const suelta = e => { if (arr != null && mov < 6 && e.type === 'pointerup') tocar(e); arr = null; };
    dom.addEventListener('pointerup', suelta); dom.addEventListener('pointercancel', suelta);
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
    function tocar(e) {
      const r = dom.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam);
      const hit = ray.intersectObjects([...vivos.values()].filter(o => o.m && !o.sale).map(o => o.m))[0];
      if (!hit) return ocultaEtq();
      const o = vivos.get(hit.object.userData.uid); elegido = o; tocado = performance.now();
      etq.innerHTML = `<b>${esc(P[o.s].n)}</b><span>${euro(P[o.s].pr)}</span><button type="button">Quitar</button>`; etq.hidden = false;
      $('button', etq).onclick = () => { sacar(o.uid); ocultaEtq(); };
      despertar();
    }
    let elegido = null, tocado = 0;
    function ocultaEtq() { elegido = null; etq.hidden = true; }
    let W = 0, Hh = 0, ve = true, durmiendo = true;
    const medir = () => { W = lienzo.clientWidth; Hh = lienzo.clientHeight; if (!W || !Hh) return; R.setSize(W, Hh, false); cam.aspect = W / Hh; const d = Math.max(17.2, 13.6 / Math.max(.45, cam.aspect)); cam.position.set(0, 5.6 * d / 17.2, d); cam.lookAt(0, 2.72, 0); cam.updateProjectionMatrix(); despertar(); };
    new ResizeObserver(medir).observe(lienzo);
    new IntersectionObserver(es => { ve = es[0].isIntersecting; if (ve) despertar(); }, { threshold: 0 }).observe(lienzo);
    const rebote = t => { if (t >= 1) return 0; const u = 1 - t; return t < .5 ? Math.pow(1 - t * 2, 2) * 5.2 : Math.sin((t - .5) * Math.PI * 4) * .22 * u * 2 * (t < 1 ? 1 : 0); };
    let tAnt = 0;
    function cuadro(ts) {
      if (!ve || document.hidden) { durmiendo = true; return; }
      const dt = Math.min(.05, (ts - tAnt) / 1000 || .016); tAnt = ts;
      const ahora = performance.now();
      if (arr == null) { yaw += yawV; yawV *= .93; if (!quieto() && ahora - tocado > 2500) yaw += (Math.sin(ahora / 4200) * .34 - .05 - yaw) * dt * .55; }
      giro.rotation.y = yaw;
      escala += (escalaObj - escala) * Math.min(1, dt * 5); cesta.scale.set(escala, 1 + (escala - 1) * .25, escala); tabla.scale.set(1 + (escala - 1) * .5, 1, 1 + (escala - 1) * .5);
      const ySuelo = suelo * cesta.scale.y; let viva = Math.abs(escala - escalaObj) > .002 || Math.abs(yawV) > .0005;
      const cx_ = cam.position.x, cz_ = cam.position.z;
      vivos.forEach((o, u) => {
        if (!o.listo) return;
        if (o.sale) { const t = quieto() ? 1 : (ahora - o.sale) / 380; if (t >= 1) { giro.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); vivos.delete(u); } else { o.m.position.y = ySuelo + t * t * 4; o.m.scale.setScalar(1 - t * .7); viva = true; } return; }
        const t = quieto() ? 1 : (ahora - o.nace) / 900;
        o.m.visible = t >= 0; if (t < 1) viva = true;
        if (!o.ya) { o.x = o.tx; o.z = o.tz; o.ya = true; }
        o.x += (o.tx - o.x) * Math.min(1, dt * 7); o.z += (o.tz - o.z) * Math.min(1, dt * 7);
        if (Math.abs(o.tx - o.x) > .01) viva = true;
        o.m.position.set(o.x, ySuelo + (t >= 0 ? rebote(Math.min(1, t)) : 6), o.z);
        const dentroY = yaw; o.m.rotation.set(0, Math.atan2(cx_, cz_) - dentroY, o.roll + (t < 1 ? (1 - Math.max(0, t)) * .5 : 0), 'YXZ');
        const s = elegido === o ? 1.08 : 1; o.m.scale.setScalar(s);
      });
      if (!quieto()) { const a = pg.attributes.position; for (let k = 0; k < NP; k++) { a.array[k * 3 + 1] += dt * (.12 + (k % 5) * .04); a.array[k * 3] += Math.sin(ahora / 1600 + k) * dt * .12; if (a.array[k * 3 + 1] > 9) a.array[k * 3 + 1] = 0; } a.needsUpdate = true; }
      if (elegido && elegido.m) { const p = new THREE.Vector3(elegido.m.position.x, elegido.m.position.y + elegido.h, elegido.m.position.z).applyMatrix4(giro.matrixWorld).project(cam); etq.style.left = Math.min(W - 90, Math.max(90, (p.x * .5 + .5) * W)) + 'px'; etq.style.top = Math.max(126, (-p.y * .5 + .5) * Hh) + 'px'; }
      R.render(esc3, cam);
      if (quieto() && !viva && arr == null) { durmiendo = true; return; }
      requestAnimationFrame(cuadro);
    }
    function despertar() { if (durmiendo) { durmiendo = false; requestAnimationFrame(t => { tAnt = t; cuadro(t); }); } }
    medir();
    lienzo.classList.add('listo');
    escena3d = { poner };
    poner(st.dentro);
  }
  function plan2d() {
    lienzo.classList.add('plana', 'listo');
    const p2 = () => { lienzo.innerHTML = '<ul>' + st.dentro.map(x => `<li><img src="${esc(ruta(P[x.s].r))}" alt=""></li>`).join('') + '</ul>'; };
    escena3d = { poner: p2 }; p2();
  }
  try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g && Array.isArray(g.d)) { g.d.filter(s => P[s]).forEach(s => meter(s, true)); st.n = g.n || 1; } } catch (e) { }
  if (!st.dentro.length) D.inicio.filter(s => P[s]).forEach(s => meter(s, true));
  pintarBalda(); pintar();
  const ob = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; ob.disconnect(); montar3d().catch(e => { console.warn('cesta sin 3D:', e.message); plan2d(); }); }, { rootMargin: '500px' });
  ob.observe(sec);
})();
