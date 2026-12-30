// El montaje de una tienda, calculado con calidad de foto. Al arrastrar se avanza la obra: replanteo, postes, baldas, género y apertura.
// Los aparatos son las fotos reales de su catálogo dentro de la escena.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'nivel-laser-autonivelacion-y-modo-manual', n: 'Nivel láser de diodo verde', u: 'Marca la línea de los postes antes de taladrar la pared.', d: '10 m de alcance y 3 mm de error' },
  { s: 'foco-de-carril-led-monofasico-30w-pro-eaglerise-cob-negro', n: 'Foco de carril de 30 W negro', u: 'Gira en dos ejes para apuntar la luz a cada balda.', d: '3.000 lm y 38º de apertura' },
  { s: 'aplique-de-techo-suspendido-led-trend-line-black-cob', n: 'Suspendido Trend Line negro', u: 'Cuelga sobre el mostrador con un cable que se regula hasta 1,5 m.', d: '20 W y 1.450 lm' },
  { s: 'bombilla-led-filamento-espiral-e27-a165-4w-ambar', n: 'Bombilla ámbar A165', u: 'Cristal irregular y filamento en espiral, para dejarla a la vista.', d: '4 W, 350 lm y luz de 2300K' },
  { s: 'bombilla-led-filamento-espiral-e27-g200-4w-ambar', n: 'Bombilla ámbar G200', u: 'Un globo de 20 cm que se ve desde la calle con la tienda abierta.', d: '4 W, 350 lm y luz de 2300K' }
];
const raiz = document.querySelector('[data-mt]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 1, visor = null; // se abre con los postes puestos: hay obra hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i];
  q$('[data-mt-nombre]').textContent = c.n; q$('[data-mt-uso]').textContent = c.u; q$('[data-mt-dato]').textContent = c.d;
  q$('[data-mt-ver]').href = 'producto/' + c.s + '.html';
  q$('[data-mt-wa]').href = 'https://wa.me/34645779616?text=' + encodeURIComponent('Hola, quería precio de ' + c.n);
  raiz.querySelectorAll('[data-mt-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-mt-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mtIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .1, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
