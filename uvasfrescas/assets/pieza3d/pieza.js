// Un muro de piedra en la viña, calculado con calidad de foto. Al arrastrar se camina junto al muro y pasa el día, del amanecer a la noche.
// Los productos son sus fotos reales puestas en volumen dentro de la escena.
import { foto3d } from './foto3d.js';
const COSAS = [
  { f: 'espuma', s: 'espuma-limpiadora', n: 'Espuma Limpiadora', p: 17.5, img: '1173-0', u: 'Limpia el rostro por la mañana y por la noche. Masaje circular y agua tibia.' },
  { f: 'serum', s: 'comprar-serum-intensivo-facial', n: 'Sérum Intensivo Iluminador', p: 25.5, img: '1144-0', u: 'Unas gotas por cara y cuello con la piel limpia. Se repite por la noche.' },
  { f: 'crema', s: 'comprar-crema-hidratante-antiedad', n: 'Crema Hidratante Antiedad', p: 26, img: '1147-0', u: 'Aceite de pepita de uva, karité y ácido hialurónico para una hidratación intensa.' },
  { f: 'manos', s: 'comprar-crema-de-manos', n: 'Crema de Manos', p: 10.5, img: '1179-0', u: 'Con argán y uva. Se absorbe rápido, para llevarla contigo.' },
  { f: 'bifasico', s: 'limpiador-bifasico-facial', n: 'Limpiador Bifásico Facial', p: 18, img: '4304-0', u: 'Al volver a casa retira el maquillaje y las impurezas con siete aceites vegetales.' },
  { f: 'aceite', s: 'comprar-aceite-activo-de-noche', n: 'Aceite Activo de Noche', p: 19.5, img: '1157-0', u: 'Unas gotas por cara y cuello antes de dormir. Hidrata la piel durante la noche.' }
];
const raiz = document.querySelector('[data-vn]'), escena = raiz.querySelector('[data-escena]'), q$ = s => raiz.querySelector(s), R = 'assets/pieza3d/foto/';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), euro = v => v.toFixed(2).replace('.', ',').replace(',00', '') + ' €', dos = k => String(k).padStart(2, '0');
let actual = 2, visor = null; // se abre por la mañana: hay día hacia los dos lados
function pinta(i) {
  actual = i; const c = COSAS[i], b = q$('[data-vn-mas]');
  q$('[data-vn-nombre]').textContent = c.n; q$('[data-vn-uso]').textContent = c.u; q$('[data-vn-precio]').textContent = euro(c.p);
  q$('[data-vn-ver]').href = 'producto/' + c.s + '.html'; Object.assign(b.dataset, { s: c.s, n: c.n, p: c.p, img: 'assets/p/' + c.img + '.webp' });
  raiz.querySelectorAll('[data-vn-ir]').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}
const irA = i => { i = lim(i, 0, COSAS.length - 1); if (visor) visor.ir(i); else pinta(i); };
raiz.querySelectorAll('[data-vn-ir]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.vnIr)));
escena.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); irA(actual + d); } });
const cerca = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return; cerca.disconnect();
  visor = foto3d(escena, { n: COSAS.length, por: 16, inicio: actual, foco: { x: .655, y: .6, en: () => innerWidth <= 860 ? .5 : .655 }, movil: { x: .5, y: .6 },
    fija: (i, m) => R + (m ? 'm' : 'p') + i + '.webp', cuadro: (k, m) => R + (m ? 'mc' : 'c') + dos(k) + '.webp', alCambiar: pinta, alPulsar: i => { location.href = 'producto/' + COSAS[i].s + '.html'; } });
}, { rootMargin: '900px' });
cerca.observe(raiz);
