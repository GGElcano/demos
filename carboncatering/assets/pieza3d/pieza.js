// Una mesa larga de boda en un jardín, calculada con calidad de foto. Al arrastrar se recorre la mesa y pasa el día.
// La comida es la de sus fotos; el jardín, la mesa y la vajilla están recreados.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'lima-con-glaseado-y-sesamo', n: 'Bocado glaseado sobre lima', u: 'Con sésamo y cebolleta. Se coge de la pizarra mientras van llegando los invitados.' },
  { s: 'cuchara-de-crema-con-crujiente', n: 'Cuchara de crema con crujiente', u: 'Pasa en bandeja entre la gente. Un bocado y se deja la cuchara.' },
  { s: 'pincho-de-carne-con-zanahoria', n: 'Pincho de carne con zanahoria', u: 'Cierra el cóctel con la parrilla encendida detrás. Uno por invitado, en su plato.' },
  { s: 'carne-glaseada-con-ensalada', n: 'Carne glaseada con ensalada', u: 'El plato fuerte, emplatado en cocina y servido con las velas encendidas.' },
  { s: 'tarta-de-queso', n: 'Tarta de queso', u: 'Tostada por arriba y cremosa por dentro. Sale en tabla, ya cortada en porciones.' }
];
const raiz = document.querySelector('[data-mb]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 3, visor = null;
function pinta(i) {
  actual = i; const c = COSAS[i], a = q$('[data-mb-nombre]');
  a.textContent = c.n; a.href = 'producto/' + c.s + '.html'; q$('[data-mb-uso]').textContent = c.u;
  q$('[data-mb-mas]').href = 'https://wa.me/34947721207?text=' + encodeURIComponent('Hola, estoy organizando una celebración y me interesa: ' + c.n + '.');
  raiz.querySelectorAll('[data-mb-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-mb-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mbIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
pinta(actual);
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
