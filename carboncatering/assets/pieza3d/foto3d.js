// Escena calculada antes con calidad de foto: al arrastrar se recorre cuadro a cuadro y al parar queda la foto grande.
// foto3d(caja, {n, por, inicio, foco:{x}, movil:{x}, fija:i=>url, cuadro:k=>url, alCambiar:i=>{}, alPulsar:i=>{}, paso:px}) -> {ir(i)}
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export function foto3d(caja, o) {
  const N = o.n, K = o.por, lienzo = document.createElement('canvas'), c = lienzo.getContext('2d', { alpha: false });
  const quieto = () => document.documentElement.classList.contains('quieto');
  lienzo.setAttribute('aria-hidden', 'true'); lienzo.style.cssText = 'display:block;width:100%;height:100%;opacity:0;transition:opacity .7s ease'; caja.appendChild(lienzo);
  const en = f => typeof f.en === 'function' ? f.en() : f.en ?? f.x, esMovil = () => innerWidth <= 600; let movil = esMovil();
  let pos = o.inicio, meta = pos, actual = pos, arrastra = false, pide = 0, antes = 0, visible = true, claro = 1, vel = 0;
  const fijas = new Map(), cuadros = new Map(), fallo = new Map(); let lista = false;
  // --- carga: primero la foto que se ve, luego sus vecinas y el camino entre ellas, de lo mas cerca a lo mas lejos
  const trae = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return createImageBitmap(await r.blob()); };
  const blobs = new Map(); // los cuadros se guardan comprimidos; abiertos, solo los de alrededor
  async function abre(k) {
    if (cuadros.has(k) || k % K === 0) return; cuadros.set(k, null); const de = movil;
    try { let b = blobs.get(k); if (!b) { const r = await fetch(o.cuadro(k, movil)); if (!r.ok) throw 0; b = await r.blob(); if (de !== movil) return cuadros.delete(k); blobs.set(k, b); } const m = await createImageBitmap(b); if (de === movil && cuadros.has(k)) { cuadros.set(k, m); despierta(); } else m.close(); }
    catch (e) { cuadros.delete(k); fallo.set(k, (fallo.get(k) || 0) + 1); }
  }
  async function abreFija(i) {
    if (i < 0 || i >= N || fijas.has(i)) return fijas.get(i); const de = movil;
    const p = trae(o.fija(i, movil)).then(m => { if (de === movil) { fijas.set(i, m); despierta(); } return m; }, e => { fijas.delete(i); throw e; }); fijas.set(i, p); return p;
  }
  const VENTANA = window.__paso ? 1e4 : 20; // la grabadora de vídeos lleva su propio reloj: se abre todo antes
  function alrededor() {
    const k0 = Math.round(pos * K), T = (N - 1) * K; let enCurso = 0; for (const v of cuadros.values()) if (!v) enCurso++;
    for (let d = 0; d <= VENTANA && enCurso < 6; d++) for (const k of d ? [k0 + d, k0 - d] : [k0]) if (k > 0 && k < T && k % K && !cuadros.has(k) && (fallo.get(k) || 0) < 3 && enCurso < 6) { enCurso++; abre(k).then(alrededor); }
    for (const [k, m] of cuadros) if (m && Math.abs(k - k0) > VENTANA + 6) { m.close(); cuadros.delete(k); }
    const i = Math.round(pos); for (const j of [i, i + 1, i - 1]) abreFija(j)?.catch?.(() => {});
  }
  const esImagen = m => m && m.width && !(m instanceof Promise);
  // --- dibujo: la foto llena la caja y el producto cae siempre en el mismo sitio
  function pon(m, alfa) {
    const w = lienzo.width, h = lienzo.height, e = Math.max(w / m.width, h / m.height), a = m.width * e, b = m.height * e, f = movil ? o.movil : o.foco;
    const x = lim(w * en(f) - a * f.x, w - a, 0), y = lim((h - b) * (f.y ?? .5), h - b, 0); c.globalAlpha = alfa; c.drawImage(m, x, y, a, b); c.globalAlpha = 1;
  }
  const imagen = k => k % K === 0 ? fijas.get(k / K) : cuadros.get(k);
  function cercana(k, d) { for (let j = 0; j < K; j++) { const q = k + d * j; if (q < 0 || q > (N - 1) * K) break; const m = imagen(q); if (esImagen(m)) return [q, m]; } return null; }
  function dibuja() {
    const f = lim(pos, 0, N - 1) * K, A = cercana(Math.floor(f + 1e-6), -1), B = cercana(Math.ceil(f - 1e-6), 1); if (!A && !B) return;
    const [ka, ma] = A || B, [kb, mb] = B || A; pon(ma, 1); if (kb > ka) { const t = (f - ka) / (kb - ka); if (t > .01) pon(mb, t); }
  }
  function medida() {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * r), H = Math.round(h * r);
    if (esMovil() !== movil) { movil = esMovil(); for (const m of cuadros.values()) m?.close?.(); cuadros.clear(); blobs.clear(); fijas.clear(); }
    if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; c.imageSmoothingQuality = 'high'; } dibuja(); alrededor(); despierta();
  }
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; } const dt = antes ? Math.min(.05, (ms - antes) / 1000) : .016; antes = ms; const p0 = pos;
    if (quieto()) pos = meta; else if (arrastra) pos += (meta - pos) * (1 - Math.exp(-dt * 16));
    else { const d = meta - pos, a = d * 46 - vel * 13.5; vel += a * dt; pos += vel * dt; if (Math.abs(d) < .002 && Math.abs(vel) < .01) { pos = meta; vel = 0; } } // muelle frenado: arranca y para despacio
    if (arrastra) vel = (pos - p0) / dt;
    if (Math.floor(p0 * K) !== Math.floor(pos * K) || pos === meta) alrededor(); dibuja(); const i = lim(Math.round(pos), 0, N - 1); if (i !== actual) { actual = i; o.alCambiar?.(i); }
    if (pos !== meta || vel) despierta(); else antes = 0;
  }
  function despierta() { if (!pide && visible && lista) pide = requestAnimationFrame(cuadro); }
  const ir = i => { meta = lim(i, 0, N - 1); if (!lista) { pos = meta; o.alCambiar?.(actual = meta); } despierta(); };
  let x0 = 0, y0 = 0, m0 = 0, i0 = 0;
  caja.addEventListener('pointerdown', e => { if (e.button) return; arrastra = true; x0 = e.clientX; y0 = e.clientY; i0 = actual; meta = m0 = pos; caja.setPointerCapture(e.pointerId); caja.classList.add('agarrada'); despierta(); });
  caja.addEventListener('pointermove', e => { if (!arrastra) return; meta = lim(m0 - (e.clientX - x0) / lim(caja.clientWidth * .36, 190, 520), 0, N - 1); despierta(); });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; caja.classList.remove('agarrada'); const dx = e.clientX - x0;
    if (e.type === 'pointerup' && Math.hypot(dx, e.clientY - y0) < 6) { meta = Math.round(m0); const r = caja.getBoundingClientRect(), f = movil ? o.movil : o.foco; if (Math.abs((e.clientX - r.left) / r.width - en(f)) < (movil ? .2 : .08)) o.alPulsar?.(i0); }
    else { let f = Math.round(meta); if (e.type === 'pointerup' && Math.abs(dx) > 45 && f === i0) f -= Math.sign(dx); meta = lim(f, 0, N - 1); }
    despierta();
  };
  caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta);
  const todo = () => { if (window.__paso) for (let i = 0; i < N; i++) abreFija(i)?.catch?.(() => {}); };
  const primera = abreFija(o.inicio).then(() => { todo(); lista = true; medida(); lienzo.style.opacity = 1; new ResizeObserver(medida).observe(caja); new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(caja); });
  return { ir, primera, lienzo, get pos() { return pos; } };
}
