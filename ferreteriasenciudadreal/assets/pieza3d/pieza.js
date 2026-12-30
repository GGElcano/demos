import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'zapato-prot-peter-u-power', n: 'Zapato de protección Peter U-Power', p: null, img: '96-0', u: 'Para salir al tajo. Ligero, con protección S3 y suela antideslizante resistente al aceite.' },
  { s: 'taladro-percusion-18v-metabo', n: 'Taladro de percusión 18 V Metabo', p: 341.95, img: '44-0', u: 'Hay que colgar la reja. Motor sin escobillas, compacto y con luz de trabajo.' },
  { s: 'olla-a-presion-san-ignacio', n: 'Olla a presión San Ignacio', p: 53.95, img: '85-0', u: 'Llega la hora de comer. Cinco litros, en acero inoxidable y válida para inducción.' },
  { s: 'wd-40-specialist-grasa', n: 'WD-40 Specialist, grasa en spray', p: 10.5, img: '104-0', u: 'La puerta chirría. Lubrica durante mucho tiempo sin gotear, de 20 bajo cero a 115 grados.' },
  { s: 'linterna-led-compact-edm', n: 'Linterna LED compacta EDM', p: 21.95, img: '116-0', u: 'Se ha ido la luz del patio. Se carga por USB, lleva imán y da hasta 900 lúmenes.' }
];
const raiz = document.querySelector('[data-pm]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €', dos = k => String(k).padStart(2, '0');
let actual = 3, visor = null; // se abre por la tarde, con el WD-40: es lo más de ferretería y hay día hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-pm-mas]'), w = q$('[data-pm-pide]'), nom = q$('[data-pm-nombre]');
  nom.textContent = c.n.replace('U-', 'U-\u2060'); nom.href = 'producto/' + c.s + '.html'; q$('[data-pm-uso]').textContent = c.u; q$('[data-pm-precio]').textContent = c.p ? euro(c.p) : 'Precio a consultar';
  b.hidden = !c.p; w.hidden = !!c.p;
  if (c.p) Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.img + '.webp' });
  else w.href = 'https://wa.me/34655877985?text=' + encodeURIComponent('Hola, quería saber el precio de ' + c.n);
  raiz.querySelectorAll('[data-pm-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
pinta(actual);
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-pm-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.pmIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
