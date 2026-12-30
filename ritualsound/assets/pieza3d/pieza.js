// Una sala de madera con ventanales a la sierra, calculada con calidad de foto. Al arrastrar se va de un instrumento a otro y pasa el día, de la mañana a las velas.
// Los instrumentos son sus fotos reales puestas en volumen dentro de la escena.
import { foto3d } from './foto3d.js';
const COSAS = [
  { f: 'djembe', s: 'djembe-decorado-40-ctms', n: 'Djembe Senegal 40 cm', p: 68, img: '479-0', u: 'Cuerpo de madera y parche de cuero, afinado con cuerdas. Mide 40 cm de alto.' },
  { f: 'espiral', s: 'didgeridoo-espiral-decorado', n: 'Didgeridoo espiral decorado', p: 115, img: '410-0', u: 'Metro y medio de didgeridoo enrollado, en madera de shono. El soporte va aparte.' },
  { f: 'cuenco', s: 'cuenco-tibetano-bengala-decorado-xxl-9001000-grms', n: 'Cuenco tibetano Bengala decorado', p: 224, img: '318-0', u: 'Tamaño XXXL, con el símbolo OM grabado. Pesa entre 900 y 1.000 gramos.' },
  { f: 'asta', s: 'asta-decorada-m', n: 'Asta decorada M', p: 58, img: '437-0', u: 'Asta de búfalo de agua con un dragón tallado. Se toca soplando y mide unos 45 cm.' },
  { f: 'gong', s: 'gong-tamtam-50cm', n: 'Gong Tam Tam 50 cm', p: 465, img: '1189-0', u: 'Casi plano y con reborde. Se manda con la baqueta y la cuerda para colgarlo.' }
];
const raiz = document.querySelector('[data-sl]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €', dos = k => String(k).padStart(2, '0');
let actual = 1, visor = null; // se abre en el didgeridoo: hay camino hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-sl-mas]');
  q$('[data-sl-nombre]').textContent = c.n; q$('[data-sl-uso]').textContent = c.u; q$('[data-sl-precio]').textContent = euro(c.p);
  q$('[data-sl-ver]').href = 'producto/' + c.s + '.html'; Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.img + '.webp' });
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
