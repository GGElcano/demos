// Una mesa junto a la ventana, calculada con calidad de foto. Al arrastrar se pasa de una sesión a otra y la luz va de la mañana a la noche.
// Las fotos de los marcos y de la pantalla son las reales de cada sesión o curso.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'tecnica-estructural-presencial', n: 'Técnica Estructural presencial', p: 60, u: 'Una sesión en mi centro de Mataró, con trabajo directo sobre tu columna.' },
  { s: 'lectura-y-sanacion-del-aura', n: 'Lectura y sanación del aura', p: 90, u: 'Hora y media en consulta o por Zoom. La lectura se graba y te la llevas.' },
  { s: 'modulo-1-online', n: 'Módulo 1 desde casa', p: 440, u: '28 días, del 10 de enero al 7 de febrero, con cinco domingos en directo.' },
  { s: 'vinculo-animal', n: 'Vínculo Animal', p: 420, u: 'Cinco sesiones para ti y cinco para tu mascota, todas a distancia.' },
  { s: 'estudio-numerologico-completo', n: 'Estudio numerológico completo', p: 199, u: 'Tres horas por Zoom con tu fecha de nacimiento, tu nombre y tu firma.' }
];
const raiz = document.querySelector('[data-sl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €', dos = k => String(k).padStart(2, '0');
let actual = 1, visor = null; // se abre con una sesión a cada lado
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-sl-mas]');
  q$('[data-sl-nombre]').textContent = c.n; q$('[data-sl-uso]').textContent = c.u; q$('[data-sl-precio]').textContent = euro(c.p);
  q$('[data-sl-ver]').href = 'producto/' + c.s + '.html'; Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.s + '-0.webp' });
  raiz.querySelectorAll('[data-sl-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-sl-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.slIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
