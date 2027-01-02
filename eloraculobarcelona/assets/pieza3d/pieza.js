// Una mesa de madera en un porche, calculada con calidad de foto. Al arrastrar se pasa de un libro a otro y avanza el día.
// Las portadas son las auténticas de los libros, puestas en volumen dentro de la escena.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'libro-introduccion-chamanismo-umbanda', n: 'Introducción al Chamanismo Umbanda', d: 'Libro electrónico en Amazon', u: 'El camino de Urucaia, para tu primer contacto con la Umbanda.' },
  { s: 'libro-septenario-sagrado', n: 'El Septenario Sagrado de Umbanda', d: 'Libro electrónico en Amazon', u: 'Los siete pilares espirituales de la Umbanda. En la mesa, una vela por cada uno.' },
  { s: 'libro-orisa', n: 'Òrìṣà, el poder de Dios en acción', d: 'Libro electrónico en Amazon', u: 'Para conocer la tradición en la que se leen las caracolas, te inicies o no.' },
  { s: 'libro-umbanda-de-catimbo', n: 'Umbanda de Catimbó', d: 'Libro electrónico en Amazon', u: 'Una de las corrientes de la Umbanda, con sus prácticas ancestrales.' },
  { s: 'libro-bula', n: 'Bula, el oráculo de huesos', d: 'En Amazon, ISBN 978 84 1155 222 6', u: 'Explica cada hueso y el Mapa del Destino sobre el que se tiran.' }
];
const raiz = document.querySelector('[data-ob]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 2, visor = null; // se abre en las caracolas: hay mesa hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i];
  q$('[data-ob-nombre]').textContent = c.n; q$('[data-ob-uso]').textContent = c.u; q$('[data-ob-dato]').textContent = c.d;
  q$('[data-ob-ver]').href = 'producto/' + c.s + '.html'; q$('[data-ob-mas]').href = 'https://wa.me/34685084901?text=' + encodeURIComponent('Hola, me interesa ' + c.n);
  raiz.querySelectorAll('[data-ob-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-ob-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.obIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .22, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .55 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
