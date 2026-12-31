// Un sendero que sube de la playa a la nieve, calculado con calidad de foto. Al arrastrar se camina de cartel en cartel.
// Las fotos de los carteles son suyas; solo el sitio está recreado.
import { foto3d } from './foto3d.js';
const COSAS = [
  { s: 'kayak-la-herradura', n: 'Kayak en La Herradura', u: '2 a 3 horas entre cuevas y calas. Para todos los niveles, con guía y seguro.' },
  { s: 'barranquismo-integral-rio-verde', n: 'Barranquismo en Río Verde', u: 'Saltos de hasta 12 metros, rápeles y pozas. De 6 a 7 horas, con neopreno incluido.' },
  { s: 'via-ferrata-moclin', n: 'Vía ferrata de Moclín', u: 'Paredes y puentes colgantes durante 2 horas y media, a 30 minutos en furgoneta.' },
  { s: 'ebike-y-paella', n: 'E-bike y paella para equipos', u: '3 horas por el Llano de la Perdiz en bici eléctrica y paella al terminar.' },
  { s: 'subida-al-veleta-atardecer', n: 'Veleta al atardecer', u: 'De 2.500 a 3.398 metros para ver la puesta de sol. Si te falta frontal, lo ponemos.' },
  { s: 'raquetas-de-nieve-sierra-nevada', n: 'Raquetas de nieve', u: '65 € por persona con guía, raquetas y telecabina a Borreguiles. Los sábados.' }
];
const raiz = document.querySelector('[data-sd]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dos = k => String(k).padStart(2, '0');
let actual = 1, visor = null;
function pinta(i) {
  actual = i; const c = COSAS[i], a = q$('[data-sd-nombre]');
  a.textContent = c.n; a.href = 'producto/' + c.s + '.html'; q$('[data-sd-uso]').textContent = c.u;
  q$('[data-sd-mas]').href = 'mailto:info@tuntuntrip.com?subject=' + encodeURIComponent(c.n);
  raiz.querySelectorAll('[data-sd-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-sd-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.sdIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
