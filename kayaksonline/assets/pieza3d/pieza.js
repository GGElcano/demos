// Una cala calculada con calidad de foto. Al arrastrar, el kayak avanza por la costa y pasa el día.
// El Swift 360 es su foto real puesta sobre el agua; lo modelado es solo el sitio.
import { foto3d } from './foto3d.js';
const TRAMOS = [
  { d: 'Sale de casa en la baca', u: 'Mide 360 cm y pesa 26 kg. Se lleva mucho mejor que un kayak de mar de más de 5 metros.' },
  { d: 'Mantiene el rumbo', u: 'Lleva timón y una manga de 64 cm. Rápido para su eslora, sin dejar de ser estable.' },
  { d: 'Comida y ropa, a bordo', u: 'Dos tambuchos para guardar lo del día y hasta 160 kg de carga máxima.' },
  { d: 'Curricán de camino', u: 'Dos cañeros fijos detrás del asiento para pescar mientras avanzas.' },
  { d: 'De 20 a 30 km', u: 'La travesía para la que está pensado, por mar, lagos o ríos.' }
];
const raiz = document.querySelector('[data-ky]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 2, visor = null; // se abre a mediodía: hay camino hacia los dos lados
function pinta(i) {
  actual = i; q$('[data-ky-dato]').textContent = TRAMOS[i].d; q$('[data-ky-uso]').textContent = TRAMOS[i].u;
  raiz.querySelectorAll('[data-ky-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
pinta(actual);
const irA = i => { i = lim(i, 0, TRAMOS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-ky-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.kyIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: TRAMOS.length, por: 16, inicio: actual, foco: { x: .655, y: .7, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .7 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: () => { location.href = 'producto/swift-360.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
