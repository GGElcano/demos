// Buscador por talla: solo zapatillas con esa talla en stock en su tienda. Las tallas en tercios de Adidas entran en la entera o media más cercana.
(function () {
  var R = document.getElementById('talla'), D = window.FUIKA; if (!R || !D) return; var q = function (s) { return R.querySelector(s); }, S = { g: 'a', t: 43, m: '', of: false, n: 10 };
  try { var g = JSON.parse(localStorage.getItem('fk-talla')); if (g && g.t) { S.g = g.g; S.t = g.t; } } catch (e) {}
  var tx = function (v) { return String(v).replace('.5', ',5'); }, cerca = function (a, b) { return Math.abs(a - b) < .35; };
  function tiene(p, t) { return p.t.filter(function (x) { return cerca(x[0], t); }); }
  function lista() { return D.zap.filter(function (p) { return p.g === S.g && tiene(p, S.t).length; }); }
  function pinta() {
    var base = D.zap.filter(function (p) { return p.g === S.g; }), T = []; for (var t = S.g === 'a' ? 39 : 35; t <= (S.g === 'a' ? 49.5 : 41); t += .5) if (base.some(function (p) { return tiene(p, t).length; })) T.push(t); if (T.indexOf(S.t) < 0) S.t = S.g === 'a' ? 43 : 38;
    q('[data-tallas]').innerHTML = T.map(function (t) { return '<button type="button" data-t="' + t + '" aria-pressed="' + (t === S.t) + '">' + tx(t) + '</button>'; }).join('');
    var L = lista(), M = {}; L.forEach(function (p) { M[p.m] = (M[p.m] || 0) + 1; }); if (S.m && !M[S.m]) S.m = '';
    q('[data-marcas]').innerHTML = '<button type="button" data-m="" aria-pressed="' + !S.m + '">Todas</button>' + Object.keys(M).sort(function (a, b) { return M[b] - M[a]; }).map(function (m) { return '<button type="button" data-m="' + m + '" aria-pressed="' + (m === S.m) + '">' + m + ' <small>' + M[m] + '</small></button>'; }).join('');
    var V = L.filter(function (p) { return (!S.m || p.m === S.m) && (!S.of || p.r > p.p); }).sort(function (a, b) { return (b.r - b.p) / b.r - (a.r - a.p) / a.r; });
    q('[data-cuantas]').innerHTML = V.length ? '<strong>' + V.length + '</strong> ' + (V.length === 1 ? 'modelo' : 'modelos') + ' con tu ' + tx(S.t) + ' en stock' : 'No queda ninguno con tu ' + tx(S.t) + ' y esos filtros. Quita uno.';
    q('[data-res]').innerHTML = V.slice(0, S.n).map(function (p) { var mi = tiene(p, S.t).map(function (x) { return x[1]; }).join(' y '), q1 = p.t.length; return '<li><a href="producto/' + p.s + '.html"><span class="fk-foto"><img src="' + p.i + '" alt="" loading="lazy" width="400" height="400">' + (p.r > p.p ? '<em>-' + Math.round((1 - p.p / p.r) * 100) + ' %</em>' : '') + '</span><b>' + p.n + '</b><span class="fk-pr">' + p.pt + (p.r > p.p ? ' <s>' + p.rt + '</s>' : '') + '</span><small>Talla ' + mi + (q1 > 1 ? ' y ' + (q1 - 1) + (q1 === 2 ? ' talla más' : ' tallas más') : ', última que queda') + '</small></a></li>'; }).join('');
    var mas = q('[data-mas]'); mas.hidden = V.length <= S.n; mas.textContent = 'Ver ' + (V.length - S.n) + ' más'; [].forEach.call(R.querySelectorAll('[data-g]'), function (b) { b.setAttribute('aria-pressed', b.dataset.g === S.g); }); q('[data-of]').setAttribute('aria-pressed', S.of);
    try { localStorage.setItem('fk-talla', JSON.stringify({ g: S.g, t: S.t })); } catch (e) {}
  }
  R.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { S.t = +b.dataset.t; S.n = 10; } else if (b.dataset.g) { S.g = b.dataset.g; S.m = ''; S.n = 10; } else if ('m' in b.dataset) { S.m = b.dataset.m; S.n = 10; } else if ('of' in b.dataset) { S.of = !S.of; S.n = 10; } else if ('mas' in b.dataset) S.n += 10; pinta(); }); pinta();
})();
