// El pasillo de un refugio, calculado con calidad de foto. Al arrastrar se avanza por él y cuelgan más pases: uno por jugador, con el precio del grupo.
import { foto3d } from './foto3d.js';
const GRUPOS = [
  { n: '1 jugador', p: 50, u: '50 € por persona. La sesión de 75 minutos es solo para ti.' },
  { n: '2 jugadores', p: 65, u: '32,50 € por persona. Llegad 15 minutos antes para la explicación.' },
  { n: '3 jugadores', p: 90, u: '30 € por persona. Si os atascáis, el game master os da una pista.' },
  { n: '4 jugadores', p: 100, u: '25 € por persona. Se juega a partir de 8 años.' },
  { n: '5 jugadores', p: 125, u: '25 € por persona. Móviles y linternas se quedan fuera.' },
  { n: '6 jugadores', p: 140, u: '23,33 € por persona, el precio más bajo por cabeza. Es el grupo máximo.' }
];
const raiz = document.querySelector('[data-rf]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0'), ficha = i => 'producto/refugio-123-' + (i + 1) + '.html';
let actual = 3, visor = null; // se abre con cuatro jugadores: hay pasillo hacia los dos lados
function pinta(i) {
  actual = i; const c = GRUPOS[i];
  q$('[data-rf-nombre]').textContent = c.n; q$('[data-rf-uso]').textContent = c.u; q$('[data-rf-precio]').textContent = c.p + ' €';
  raiz.querySelectorAll('[data-rf-ver]').forEach(a => { a.href = ficha(i); });
  raiz.querySelectorAll('[data-rf-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, GRUPOS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-rf-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.rfIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: GRUPOS.length, por: 16, inicio: actual, foco: { x: .655, y: .04, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .5 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = ficha(i); } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
