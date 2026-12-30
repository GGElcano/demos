// Un vagón antiguo que cruza la meseta, calculado con calidad de foto. Al arrastrar se recorre el vagón, corre el paisaje y pasa el día.
// Las cubiertas son las de los libros, con su medida real.
import { foto3d } from './foto3d.js';
const COSAS = [
  { t: 'Poesía', s: 'del-tren-83-notas-o-canciones', n: 'Del tren (83 notas o canciones)', p: 10, img: '58-0', u: 'Los poemas líricos ferroviarios, con 43 nuevos en esta edición. 200 páginas.' },
  { t: 'Teatro', s: 'la-rana-y-el-alacran', n: 'La rana y el alacrán', p: 10, img: '26-0', u: 'La contradicción de la libertad de uno y del amor de dos, en carne viva y voz doliente. 48 páginas.' },
  { t: 'Lenguaje', s: 'del-lenguaje', n: 'Del lenguaje', p: 22, img: '74-0', u: 'El primer libro de Lucina, de 1979, en su tercera edición corregida. Con 34 esquemas y 440 páginas.' },
  { t: 'Narrativa', s: 'registro-de-recuerdos-contranovela', n: 'Registro de recuerdos (Contranovela)', p: 18, img: '64-0', u: 'Contranovela hecha de puntos de recuerdo vivo, propios y de otras personas. 320 páginas.' },
  { t: 'Política', s: 'de-mujeres-y-de-hombres', n: 'De mujeres y de hombres', p: 10, img: '43-0', u: 'Ensayos de 1998 y 1999 sobre el lugar de las mujeres en el mundo de la Historia. 104 páginas.' }
];
const raiz = document.querySelector('[data-vg]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €', dos = k => String(k).padStart(2, '0');
let actual = 3, visor = null; // se empieza al atardecer, con sitio para arrastrar hacia los dos lados
const temas = q$('.vg-temas');
COSAS.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.t; b.addEventListener('click', () => irA(i)); temas.appendChild(b); });
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-vg-mas]'), a = q$('[data-vg-nombre]');
  a.textContent = c.n; a.href = 'producto/' + c.s + '.html'; q$('[data-vg-uso]').textContent = c.u; q$('[data-vg-precio]').textContent = euro(c.p);
  Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.img + '.webp' });
  [...temas.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
pinta(actual);
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
