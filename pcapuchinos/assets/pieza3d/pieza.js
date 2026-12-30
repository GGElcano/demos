// Un banco de trabajo que empieza junto al naranjal y acaba en la tapicería, calculado con calidad de foto. Al arrastrar se camina a lo largo del banco y pasa el día.
// Los productos son las fotos de la tienda puestas en volumen dentro de la escena.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'cinta-injertar', n: 'Cinta de injertar', t: 'Pedir precio', u: 'PVC flexible de 15 mm que sujeta el injerto sin dañar la planta. Rollos de 1, 2 y 3 kg.' },
  { s: 'microtubo-pvc', n: 'Microtubo PVC', l: 'Microtubo PVC, rollo de 25 metros, 4,5 x 6,5 mm', p: 8, t: '8 € el rollo', u: 'Tubo flexible de 4,5 x 6,5 mm, en rollos de 25 metros. Pedido mínimo, 10 rollos.' },
  { s: 'mango-recogedor', n: 'Mango para recogedor', t: 'Precio por metro, a consultar', u: 'Liso, estriado o con bulbo, de 20 y 22 mm. Tú eliges el color y el largo.' },
  { s: 'cinta-inglesa', n: 'Cinta inglesa', l: 'Cinta inglesa, rollo de 500 o 900 metros', p: 80, t: 'Desde 80 €', u: 'Perfil de polietileno para muebles, en rollos de 500 y 900 metros. Pedido mínimo, 2 rollos.' },
  { s: 'tapa-key', n: 'Tapa-key', l: 'Tapa-key, rollo de 130 o 250 metros, negro o blanco', p: 45, t: 'Desde 45 €', u: 'Perfil de tapicería en negro o blanco, en rollos de 130 y 250 metros. Pedido mínimo, 2 rollos.' }
];
const raiz = document.querySelector('[data-bn]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 1, visor = null; // se abre en el riego: hay banco hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-bn-mas]'), m = q$('[data-bn-pedir]');
  q$('[data-bn-nombre]').textContent = c.n; q$('[data-bn-uso]').textContent = c.u; q$('[data-bn-precio]').textContent = c.t;
  q$('[data-bn-ver]').href = 'producto/' + c.s + '.html'; b.hidden = !c.p; m.hidden = !!c.p;
  if (c.p) Object.assign(b.dataset, { s: c.s, n: c.l, p: c.p, img: 'assets/p/' + c.s + '-0.webp' }); else m.href = 'mailto:pcapuchinos@pcapuchinos.com?subject=' + encodeURIComponent(c.n);
  raiz.querySelectorAll('[data-bn-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-bn-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.bnIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
