(function () {
  const cont = document.querySelector('[data-bg-chispas]'); if (!cont) return;
  const cv = cont.querySelector('canvas'), ctx = cv.getContext('2d'), pista = cont.querySelector('.bg-pista');
  const quieto = () => document.documentElement.classList.contains('quieto');
  let W = 0, H = 0, px = null, py = null, visible = false, ultimo = 0;
  const parts = [];
  const medir = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cont.clientWidth; H = cont.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.fillStyle = '#0d0907'; ctx.fillRect(0, 0, W, H); };
  medir(); addEventListener('resize', medir);
  const chispa = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 0.8 + Math.random() * 3.4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.9, l: 1, d: 0.014 + Math.random() * 0.024, c: Math.random() < 0.35 ? '255,244,214' : '255,184,84', s: 0.8 + Math.random() * 1.5 }); } };
  const mover = (x, y) => {
    if (px !== null) { const d = Math.hypot(x - px, y - py), n = Math.max(1, Math.floor(d / 5)); for (let i = 0; i < n; i++) chispa(px + (x - px) * i / n, py + (y - py) * i / n, 3); }
    px = x; py = y; ultimo = performance.now(); pista.style.opacity = 0;
  };
  const rel = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cont.addEventListener('pointermove', (e) => { const [x, y] = rel(e); mover(x, y); }, { passive: true });
  cont.addEventListener('pointerdown', (e) => { const [x, y] = rel(e); chispa(x, y, 40); px = x; py = y; ultimo = performance.now(); pista.style.opacity = 0; });
  cont.addEventListener('pointerleave', () => { px = null; });
  cont.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { const [x, y] = rel(t); mover(x, y); } }, { passive: true });
  cont.addEventListener('touchend', () => { px = null; });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(cont);
  if (quieto()) { medir(); [[.3, .55], [.5, .4], [.7, .6]].forEach(([a, b]) => { chispa(W * a, H * b, 70); }); for (let k = 0; k < 40; k++) { ctx.globalCompositeOperation = 'lighter'; parts.forEach((p) => { p.x += p.vx * 3; p.y += p.vy * 3; p.vy += .1; ctx.fillStyle = `rgba(${p.c},.7)`; ctx.fillRect(p.x, p.y, p.s, p.s); }); } return; }
  let t0 = performance.now();
  const bucle = (ms) => {
    requestAnimationFrame(bucle); if (!visible || document.hidden) return;
    // sin nadie jugando, una bengala dibuja un ocho sola
    if (ms - ultimo > 2200) { const t = (ms - t0) / 1000; const x = W / 2 + Math.sin(t * 1.3) * W * 0.3, y = H / 2 + Math.sin(t * 2.6) * H * 0.26; if (px !== null) { mover(x, y); px = x; py = y; } else { px = x; py = y; } ultimo = ms - 2300; chispa(x, y, 4); }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(13,9,7,.2)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.985; p.l -= p.d;
      if (p.l <= 0) { parts.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(${p.c},${p.l.toFixed(2)})`; ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    if (parts.length > 1800) parts.splice(0, parts.length - 1800);
  };
  requestAnimationFrame(bucle);
})();
