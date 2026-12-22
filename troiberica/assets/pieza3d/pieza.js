// Mapa de procedencias sobre la tapa de una bota de roble. Las botellas son las fotos reales de la colección; solo el escenario está modelado.
// clave, lugar, botellas de ese lugar en su web, nombre, ficha, longitud, latitud
const SITIOS = [["jerez", "Jerez", 497, "Reconquista 1768", "b150a-reconquista-1768", -6.05, 36.85], ["cadiz", "Cádiz", 116, "Veterano", "b521a", -6.0, 36.3], ["malaga", "Málaga", 18, "Iberia", "e327a", -4.55, 36.85], ["cordoba", "Córdoba", 48, "Conquistador", "e217", -4.78, 37.95], ["ciudadreal", "Ciudad Real", 34, "Peinado Solera 1872", "b747", -3.02, 39.1], ["murcia", "Murcia", 78, "Brandy el Tigre", "c315b-brandy-el-tigre", -1.3, 37.9], ["alicante", "Alicante", 26, "Ifach", "b361", -0.2, 38.65], ["valencia", "Valencia", 30, "Chamay 3 Barricas Old", "c113a", -0.55, 39.45], ["cuenca", "Cuenca", 2, "Molino de Cerezo", "f505b", -2.1, 40.1], ["mallorca", "Mallorca", 34, "Brandy Viejisimo Reserva Especial Primitiva 1851", "b341a", 2.95, 39.62], ["castellon", "Castellón", 20, "Segarra Especial", "e315", -0.1, 40.25], ["tarragona", "Tarragona", 30, "Brandy Claustro", "c429-brandy-claustro", 1.0, 41.2], ["barcelona", "Barcelona", 126, "El Futbolista Brandy", "f531", 2.05, 41.6], ["rioja", "La Rioja", 15, "Brandy Admirable Solera Reserva", "e413a", -2.4, 42.35], ["bilbao", "Bilbao", 17, "Brandy Consulado", "e406a", -2.95, 43.2], ["portugal", "Portugal", 83, "Especial Constantino", "a113", -8.3, 41.0]];
const MAPA = {"ESP":[[[3.826,-1.328],[3.808,-1.341],[3.757,-1.329],[3.681,-1.329],[3.679,-1.289],[3.69,-1.26],[3.705,-1.232],[3.751,-1.288],[3.825,-1.299],[3.826,-1.328]],[[5.014,-0.21],[5.087,-0.243],[5.165,-0.213],[5.206,-0.223],[5.247,-0.239],[5.256,-0.302],[5.22,-0.373],[5.17,-0.444],[5.127,-0.523],[5.09,-0.613],[5.021,-0.667],[4.958,-0.699],[4.826,-0.632],[4.749,-0.615],[4.726,-0.59],[4.708,-0.49],[4.673,-0.458],[4.622,-0.444],[4.578,-0.469],[4.519,-0.522],[4.488,-0.47],[4.439,-0.46],[4.42,-0.428],[4.421,-0.387],[4.738,-0.145],[4.83,-0.092],[5.024,-0.029],[5.054,-0.039],[5.029,-0.076],[5.031,-0.092],[5.055,-0.11],[5.049,-0.139],[5.024,-0.163],[5.014,-0.21]],[[5.894,-0.158],[5.88,-0.17],[5.644,-0.054],[5.567,-0.041],[5.548,-0.024],[5.55,0.036],[5.556,0.063],[5.714,0.075],[5.842,0.032],[5.91,-0.083],[5.915,-0.102],[5.894,-0.158]],[[3.712,-1.081],[3.684,-1.143],[3.567,-1.121],[3.542,-1.096],[3.567,-1.027],[3.6,-1.018],[3.602,-0.969],[3.638,-0.919],[3.803,-0.879],[3.84,-0.913],[3.848,-0.961],[3.749,-1.067],[3.712,-1.081]],[[1.23,3.407],[1.231,3.373],[1.261,3.325],[1.292,3.307],[1.358,3.282],[1.408,3.279],[1.477,3.268],[1.524,3.24],[1.526,3.197],[1.515,3.149],[1.487,3.105],[1.47,3.071],[1.485,3.052],[1.51,3.037],[1.537,3.033],[1.555,3.038],[1.568,3.064],[1.594,3.097],[1.609,3.101],[1.607,3.082],[1.62,3.06],[1.704,3.021],[1.889,2.95],[1.962,2.948],[2.02,2.94],[2.038,2.91],[2.155,2.799],[2.183,2.802],[2.236,2.799],[2.299,2.808],[2.345,2.829],[2.375,2.825],[2.408,2.804],[2.447,2.785],[2.497,2.749],[2.542,2.704],[2.573,2.689],[2.759,2.719],[2.8,2.693],[2.844,2.693],[2.894,2.7],[3.001,2.686],[3.088,2.69],[3.096,2.701],[3.104,2.8],[3.118,2.836],[3.138,2.845],[3.19,2.838],[3.378,2.779],[3.456,2.742],[3.53,2.713],[3.595,2.71],[3.638,2.691],[3.699,2.596],[3.688,2.548],[3.694,2.531],[3.7,2.498],[3.699,2.461],[3.714,2.437],[3.743,2.434],[3.78,2.442],[3.82,2.456],[3.89,2.497],[3.911,2.503],[4.029,2.457],[4.081,2.426],[4.099,2.393],[4.126,2.358],[4.162,2.354],[4.212,2.386],[4.29,2.421],[4.423,2.39],[4.572,2.346],[4.636,2.34],[4.638,2.362],[4.65,2.393],[4.674,2.408],[4.711,2.413],[4.761,2.429],[4.819,2.456],[4.88,2.467],[4.943,2.447],[5.019,2.431],[5.065,2.431],[5.086,2.368],[5.123,2.344],[5.138,2.289],[5.07,2.26],[5.03,2.256],[5.018,2.162],[5.037,2.136],[5.075,2.111],[5.085,2.082],[5.093,1.944],[5.015,1.861],[4.906,1.767],[4.375,1.467],[4.248,1.321],[4.2,1.287],[3.805,1.196],[3.528,1.098],[3.396,1.062],[3.23,0.892],[3.152,0.823],[3.214,0.804],[3.287,0.722],[3.263,0.686],[3.157,0.63],[3.11,0.613],[3.085,0.622],[3.061,0.615],[2.883,0.319],[2.726,0.107],[2.638,0.014],[2.547,-0.124],[2.354,-0.48],[2.353,-0.583],[2.448,-0.937],[2.502,-1.031],[2.578,-1.109],[2.723,-1.175],[2.759,-1.241],[2.709,-1.303],[2.564,-1.414],[2.312,-1.564],[2.206,-1.683],[2.183,-1.797],[2.109,-1.848],[2.081,-2.008],[2.036,-2.114],[2.028,-2.15],[1.98,-2.23],[1.974,-2.288],[2.052,-2.369],[2.013,-2.404],[1.975,-2.419],[1.886,-2.429],[1.588,-2.439],[1.347,-2.613],[1.228,-2.767],[1.119,-3.054],[0.987,-3.223],[0.929,-3.255],[0.838,-3.18],[0.726,-3.169],[0.616,-3.194],[0.559,-3.252],[0.469,-3.285],[0.382,-3.257],[0.192,-3.242],[0.108,-3.244],[-0.024,-3.292],[-0.137,-3.26],[-0.328,-3.244],[-0.741,-3.282],[-0.793,-3.3],[-0.844,-3.371],[-0.976,-3.494],[-1.176,-3.498],[-1.357,-3.576],[-1.402,-3.626],[-1.478,-3.764],[-1.502,-3.865],[-1.518,-3.866],[-1.538,-3.841],[-1.565,-3.849],[-1.58,-3.926],[-1.648,-3.961],[-1.705,-3.974],[-1.845,-3.912],[-1.962,-3.818],[-2.023,-3.812],[-2.122,-3.666],[-2.165,-3.574],[-2.195,-3.473],[-2.189,-3.435],[-2.198,-3.403],[-2.286,-3.363],[-2.308,-3.271],[-2.243,-3.152],[-2.19,-3.101],[-2.158,-3.086],[-2.238,-3.092],[-2.295,-3.168],[-2.369,-3.045],[-2.669,-2.806],[-2.65,-2.751],[-2.653,-2.721],[-2.704,-2.785],[-2.738,-2.802],[-2.892,-2.791],[-3.069,-2.821],[-3.116,-2.572],[-3.138,-2.476],[-3.143,-2.415],[-3.098,-2.272],[-3.048,-2.214],[-2.982,-2.094],[-2.9,-1.994],[-2.813,-1.97],[-2.775,-1.955],[-2.743,-1.878],[-2.725,-1.812],[-2.738,-1.806],[-2.839,-1.819],[-3.021,-1.543],[-3.015,-1.499],[-2.992,-1.433],[-2.977,-1.351],[-2.973,-1.285],[-2.926,-1.229],[-2.854,-1.173],[-2.793,-1.093],[-2.763,-1.015],[-2.756,-0.944],[-2.791,-0.893],[-2.89,-0.865],[-2.992,-0.662],[-3.015,-0.535],[-3.036,-0.522],[-3.099,-0.464],[-3.159,-0.355],[-3.168,-0.338],[-3.106,-0.319],[-2.848,-0.318],[-2.794,-0.294],[-2.786,-0.286],[-2.739,-0.202],[-2.69,-0.063],[-2.678,0.022],[-2.694,0.057],[-2.779,0.143],[-2.783,0.168],[-2.769,0.208],[-2.718,0.252],[-2.65,0.301],[-2.612,0.343],[-2.621,0.376],[-2.641,0.411],[-2.644,0.443],[-2.632,0.483],[-2.627,0.619],[-2.619,0.654],[-2.632,0.777],[-2.649,0.878],[-2.703,1.009],[-2.693,1.038],[-2.668,1.062],[-2.586,1.108],[-2.52,1.215],[-2.425,1.304],[-2.301,1.375],[-2.213,1.455],[-2.179,1.516],[-2.154,1.532],[-2.162,1.56],[-2.178,1.602],[-2.228,1.642],[-2.292,1.665],[-2.363,1.664],[-2.407,1.673],[-2.42,1.704],[-2.415,1.79],[-2.419,1.874],[-2.432,1.913],[-2.465,1.942],[-2.531,1.935],[-2.587,1.958],[-2.63,1.964],[-2.655,1.945],[-2.781,1.951],[-2.834,1.964],[-2.87,1.981],[-2.894,1.972],[-2.907,1.955],[-2.91,1.929],[-2.918,1.895],[-2.963,1.864],[-3.067,1.834],[-3.15,1.836],[-3.227,1.858],[-3.252,1.874],[-3.289,1.888],[-3.444,1.871],[-3.463,1.884],[-3.517,1.852],[-3.596,1.814],[-3.641,1.812],[-3.657,1.82],[-3.663,1.837],[-3.696,1.896],[-3.687,1.927],[-3.623,2.018],[-3.631,2.04],[-3.657,2.069],[-3.68,2.112],[-3.687,2.134],[-3.728,2.137],[-3.771,2.115],[-3.936,2.069],[-3.976,2.053],[-4.047,2.008],[-4.119,1.941],[-4.177,1.927],[-4.197,1.947],[-4.203,2.105],[-4.116,2.211],[-4.053,2.274],[-4.082,2.287],[-4.149,2.285],[-4.144,2.334],[-4.113,2.358],[-4.083,2.412],[-4.118,2.435],[-4.146,2.47],[-4.144,2.562],[-4.137,2.6],[-4.145,2.64],[-4.28,2.586],[-4.315,2.594],[-4.317,2.662],[-4.242,2.767],[-4.234,2.799],[-4.322,2.814],[-4.387,2.865],[-4.427,2.911],[-4.47,2.977],[-4.47,3.036],[-4.426,3.174],[-4.363,3.214],[-4.309,3.239],[-4.193,3.334],[-4.034,3.317],[-3.935,3.337],[-3.847,3.386],[-3.796,3.397],[-3.714,3.439],[-3.717,3.497],[-3.745,3.54],[-3.72,3.58],[-3.629,3.629],[-3.527,3.694],[-3.411,3.707],[-3.293,3.765],[-3.213,3.727],[-3.144,3.74],[-3.064,3.696],[-2.958,3.595],[-2.804,3.554],[-2.682,3.586],[-2.465,3.592],[-2.356,3.579],[-2.163,3.604],[-2.053,3.595],[-1.874,3.645],[-1.736,3.582],[-1.468,3.553],[-1.306,3.502],[-0.86,3.416],[-0.699,3.415],[-0.471,3.463],[-0.375,3.499],[-0.287,3.478],[-0.157,3.519],[-0.095,3.511],[-0.014,3.452],[0.271,3.372],[0.346,3.44],[0.402,3.454],[0.607,3.413],[0.814,3.328],[0.922,3.322],[1.079,3.345],[1.204,3.401],[1.23,3.407]]],"PRT":[[[-4.119,1.941],[-4.047,2.008],[-3.976,2.053],[-3.936,2.069],[-3.771,2.115],[-3.728,2.137],[-3.687,2.134],[-3.68,2.112],[-3.657,2.069],[-3.631,2.04],[-3.623,2.018],[-3.687,1.927],[-3.696,1.896],[-3.663,1.837],[-3.657,1.82],[-3.641,1.812],[-3.596,1.814],[-3.517,1.852],[-3.463,1.884],[-3.444,1.871],[-3.289,1.888],[-3.252,1.874],[-3.227,1.858],[-3.15,1.836],[-3.067,1.834],[-2.963,1.864],[-2.918,1.895],[-2.91,1.929],[-2.907,1.955],[-2.894,1.972],[-2.87,1.981],[-2.834,1.964],[-2.781,1.951],[-2.655,1.945],[-2.63,1.964],[-2.587,1.958],[-2.531,1.935],[-2.465,1.942],[-2.432,1.913],[-2.419,1.874],[-2.415,1.79],[-2.42,1.704],[-2.407,1.673],[-2.363,1.664],[-2.292,1.665],[-2.228,1.642],[-2.178,1.602],[-2.162,1.56],[-2.154,1.532],[-2.179,1.516],[-2.213,1.455],[-2.301,1.375],[-2.425,1.304],[-2.52,1.215],[-2.586,1.108],[-2.668,1.062],[-2.693,1.038],[-2.703,1.009],[-2.649,0.878],[-2.632,0.777],[-2.619,0.654],[-2.627,0.619],[-2.632,0.483],[-2.644,0.443],[-2.641,0.411],[-2.621,0.376],[-2.612,0.343],[-2.65,0.301],[-2.718,0.252],[-2.769,0.208],[-2.783,0.168],[-2.779,0.143],[-2.694,0.057],[-2.678,0.022],[-2.69,-0.063],[-2.739,-0.202],[-2.786,-0.286],[-2.794,-0.294],[-2.848,-0.318],[-3.106,-0.319],[-3.168,-0.338],[-3.159,-0.355],[-3.099,-0.464],[-3.036,-0.522],[-3.015,-0.535],[-2.992,-0.662],[-2.89,-0.865],[-2.791,-0.893],[-2.756,-0.944],[-2.763,-1.015],[-2.793,-1.093],[-2.854,-1.173],[-2.926,-1.229],[-2.973,-1.285],[-2.977,-1.351],[-2.992,-1.433],[-3.015,-1.499],[-3.021,-1.543],[-2.839,-1.819],[-2.738,-1.806],[-2.725,-1.812],[-2.743,-1.878],[-2.775,-1.955],[-2.813,-1.97],[-2.9,-1.994],[-2.982,-2.094],[-3.048,-2.214],[-3.098,-2.272],[-3.143,-2.415],[-3.138,-2.476],[-3.116,-2.572],[-3.069,-2.821],[-3.136,-2.832],[-3.397,-2.994],[-3.478,-2.995],[-3.629,-2.923],[-3.895,-2.9],[-3.982,-2.879],[-4.09,-2.925],[-4.174,-2.924],[-4.24,-2.984],[-4.288,-2.968],[-4.233,-2.834],[-4.147,-2.569],[-4.151,-2.408],[-4.13,-2.267],[-4.154,-2.128],[-4.197,-2.041],[-4.138,-1.816],[-4.145,-1.7],[-4.199,-1.553],[-4.036,-1.576],[-4.086,-1.518],[-4.136,-1.482],[-4.184,-1.49],[-4.225,-1.488],[-4.363,-1.545],[-4.433,-1.562],[-4.453,-1.552],[-4.446,-1.461],[-4.482,-1.343],[-4.426,-1.312],[-4.361,-1.303],[-4.306,-1.253],[-4.272,-1.197],[-4.29,-1.097],[-4.242,-1.002],[-4.13,-0.922],[-4.188,-0.934],[-4.255,-0.984],[-4.36,-1.165],[-4.394,-1.257],[-4.483,-1.287],[-4.563,-1.302],[-4.604,-1.292],[-4.653,-1.269],[-4.657,-1.201],[-4.654,-1.147],[-4.62,-1.04],[-4.607,-0.888],[-4.56,-0.752],[-4.564,-0.716],[-4.577,-0.662],[-4.535,-0.609],[-4.482,-0.574],[-4.403,-0.457],[-4.293,-0.179],[-4.166,0.116],[-4.176,0.152],[-4.203,0.179],[-4.192,0.259],[-4.116,0.606],[-4.084,0.651],[-4.048,0.753],[-4.04,0.917],[-4.026,1.029],[-4.029,1.086],[-4.041,1.154],[-4.089,1.285],[-4.141,1.56],[-4.145,1.652],[-4.102,1.698],[-4.172,1.705],[-4.204,1.765],[-4.197,1.832],[-4.119,1.941]]]};
const raiz = document.querySelector('[data-mb]');
const escena = raiz.querySelector('[data-escena]');
const N = SITIOS.length;
const mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => mqQuieto.matches || document.documentElement.classList.contains('quieto');
const $ = s => raiz.querySelector(s), mod = i => ((i % N) + N) % N;
let actual = -1, irA = () => {}, foto = false;

function pintaFicha(i) {
  i = mod(i); if (i === actual) return; actual = i;
  const v = SITIOS[i];
  $('[data-mb-lugar]').textContent = v[1];
  $('[data-mb-cuantas]').textContent = v[2] + ' botellas de aquí en la colección';
  $('[data-mb-nombre]').textContent = v[3];
  $('[data-mb-ver]').href = 'producto/' + v[4] + '.html';
  if (foto) { const im = $('[data-mb-img]'); im.src = 'assets/pieza3d/b-' + v[0] + '.webp'; im.alt = v[3]; }
}
raiz.querySelectorAll('[data-mb-paso]').forEach(b => b.addEventListener('click', () => irA(+b.dataset.mbPaso)));
escena.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { irA(1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { irA(-1); e.preventDefault(); }
});
pintaFicha(0);

function sinWebgl() {
  escena.hidden = true; escena.style.display = 'none'; foto = true;
  $('[data-mb-foto]').hidden = false;
  $('.mb-txt p').textContent = 'Pasa de un lugar a otro con los botones y mira la botella que viene de allí.';
  const i = Math.max(0, actual); actual = -1; pintaFicha(i); irA = d => pintaFicha(actual + d);
}
function hayWebgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
if (!hayWebgl()) sinWebgl();
else {
  const cerca = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    cerca.disconnect();
    import('./three.module.min.js').then(montar).catch(e => { console.warn(e); sinWebgl(); });
  }, { rootMargin: '700px' });
  cerca.observe(raiz);
}
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
let sem = 11; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

async function montar(T) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  const ani = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(); S.background = new T.Color('#15100c'); S.fog = new T.Fog('#15100c', 13, 27);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const tex = (c, rx = 1, ry = 1, color = true) => {
    const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };

  // luz de bodega: un foco cálido sobre la bota y lámparas al fondo
  S.add(new T.HemisphereLight('#fff0dc', '#3a2c20', 1.25));
  const foco = new T.SpotLight('#ffe8c8', 290, 26, .46, .75, 1.8);
  foco.position.set(-4.2, 9.2, 5.6); foco.target.position.set(0, 0, 0); foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048); foco.shadow.camera.near = 4; foco.shadow.camera.far = 18; foco.shadow.bias = -.0005; foco.shadow.normalBias = .02; foco.shadow.radius = 5;
  S.add(foco, foco.target);
  const contra = new T.DirectionalLight('#ffcf94', .8); contra.position.set(5, 4, -6); const bajo = new T.DirectionalLight('#ffd9ae', .9); bajo.position.set(-3, 1.5, 9); S.add(bajo); S.add(contra);

  // madera con veta: tablas a lo largo de x
  const tablas = (n, tono, sat, luz, junta) => lienzo(2048, 2048, (g, w, h) => {
    const a = h / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${tono + azar() * 5},${sat}%,${luz + azar() * 6}%)`; g.fillRect(0, i * a, w, a);
      for (let k = 0; k < 70; k++) {
        const y = i * a + azar() * a, o = azar() * 14 - 7; g.strokeStyle = `rgba(${azar() > .45 ? '38,18,5' : '240,185,115'},${.03 + azar() * .1})`; g.lineWidth = .7 + azar() * 2.4;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + o, w * .65, y - o, w, y + o * .4); g.stroke();
      }
      g.fillStyle = junta; g.fillRect(0, i * a, w, 5);
    }
  });
  const R = 3.1, ESC = .425, hierro = new T.MeshStandardMaterial({ color: '#6f6862', roughness: .42, metalness: .45 });
  const laton = new T.MeshStandardMaterial({ color: '#d9a540', roughness: .32, metalness: .6, emissive: '#5a3a0c', emissiveIntensity: .45 });

  // la bota: gira entera
  const bota = new T.Group(); S.add(bota);
  const tapa = new T.Mesh(new T.CircleGeometry(R - .1, 128), new T.MeshStandardMaterial({ map: tex(tablas(9, 25, 36, 19, 'rgba(12,5,1,.8)')), roughness: .62 }));
  tapa.rotation.x = -Math.PI / 2; tapa.receiveShadow = true; bota.add(tapa);
  const duelas = tablas(26, 27, 32, 25, 'rgba(8,3,0,.85)');
  const tDuela = tex(duelas); tDuela.center.set(.5, .5); tDuela.rotation = Math.PI / 2;
  const perfil = []; for (let i = 0; i <= 26; i++) { const a = i / 26; perfil.push(new T.Vector2(R + .1 + Math.sin(a * 1.45) * .62, .16 - a * 4.4)); }
  const costado = new T.Mesh(new T.LatheGeometry(perfil, 128), new T.MeshStandardMaterial({ map: tDuela, roughness: .7, side: T.DoubleSide })); costado.receiveShadow = true; bota.add(costado);
  const canto = new T.Mesh(new T.RingGeometry(R - .12, R + .1, 128), new T.MeshStandardMaterial({ color: '#806045', roughness: .7 })); canto.rotation.x = -Math.PI / 2; canto.position.y = .16; canto.receiveShadow = true; bota.add(canto);
  const dentro = new T.Mesh(new T.CylinderGeometry(R - .11, R - .11, .17, 128, 1, true), new T.MeshStandardMaterial({ color: '#4a2a12', roughness: .8, side: T.BackSide })); dentro.position.y = .08; bota.add(dentro);
  const aro = (y, alto) => { const f = q => R + .115 + Math.sin(q * 1.45) * .62, a = (.16 - y) / 4.4, b = (.16 - y + alto) / 4.4; const m = new T.Mesh(new T.CylinderGeometry(f(a), f(b), alto, 128, 1, true), hierro); m.position.y = y - alto / 2; bota.add(m); };
  aro(.02, .27); aro(-.75, .22); aro(-1.7, .24);

  // el mapa en relieve, tallado en madera clara
  const veta = tablas(5, 36, 42, 56, 'rgba(90,50,16,.10)');
  const xM = x => (x + .1) * ESC, zM = y => -(y + .15) * ESC;
  const pais = (anillos, color, alto) => {
    const formas = anillos.map(a => new T.Shape(a.map(([x, y]) => new T.Vector2(xM(x), -zM(y)))));
    const g = new T.ExtrudeGeometry(formas, { depth: alto, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelOffset: -.022, bevelSegments: 3, curveSegments: 1 });
    const t = tex(veta, .2, .2); const m = new T.Mesh(g, [new T.MeshStandardMaterial({ map: t, color, roughness: .58 }), new T.MeshStandardMaterial({ color: '#93694a', roughness: .7 })]);
    m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; bota.add(m);
  };
  pais(MAPA.ESP, '#ffffff', .13); pais(MAPA.PRT, '#c9a98a', .1);
  const ALTO = .167;

  // las bodegas: pilas de botas negras, como las soleras
  const pB = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * 2 - 1; pB.push(new T.Vector2(.78 + .2 * Math.cos(a * 1.5), a * 1.25)); }
  const gB = new T.LatheGeometry(pB, 36); gB.rotateX(Math.PI / 2);
  const gT = new T.CircleGeometry(.77, 36), mB = new T.MeshStandardMaterial({ color: '#4a3f38', roughness: .5 });
  const fondoB = lienzo(512, 512, (g, w) => {
    g.fillStyle = '#4b3e35'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(255,220,170,${azar() * .05})`; g.fillRect(i * 64, 0, 61, w); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(i * 64 + 61, 0, 3, w); }
    g.strokeStyle = 'rgba(240,232,215,.8)'; g.lineWidth = 9; g.lineCap = 'round'; // la raya de tiza del capataz
    g.beginPath(); g.moveTo(222, 330); g.lineTo(292, 180); g.stroke();
  });
  const mT = new T.MeshStandardMaterial({ map: tex(fondoB), roughness: .8 }), gA = new T.TorusGeometry(.86, .022, 8, 48);
  const pos = [];
  for (let f = 0; f < 3; f++) for (let c = 0; c < 9 - f; c++) pos.push([(c - (8 - f) / 2) * 2.06, -3.1 + f * 1.72, -7.6 - (azar() * .12)]);
  const iB = new T.InstancedMesh(gB, mB, pos.length), iT = new T.InstancedMesh(gT, mT, pos.length), iA = new T.InstancedMesh(gA, hierro, pos.length), O = new T.Object3D();
  pos.forEach(([x, y, z], i) => {
    O.rotation.set(0, 0, 0); O.position.set(x, y, z); O.updateMatrix(); iB.setMatrixAt(i, O.matrix);
    O.position.z = z + .9; O.updateMatrix(); iA.setMatrixAt(i, O.matrix);
    O.position.z = z + 1.2; O.rotation.z = (azar() - .5) * .5; O.updateMatrix(); iT.setMatrixAt(i, O.matrix);
  });
  S.add(iB, iT, iA);
  const cal = lienzo(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#2b1c10'); d.addColorStop(.4, '#553a20'); d.addColorStop(.72, '#1c120a'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (const x of [.3, .5, .7]) { const q = g.createRadialGradient(w * x, h * .32, 4, w * x, h * .32, 150); q.addColorStop(0, 'rgba(255,196,110,.62)'); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${azar() > .5 ? '255,225,180' : '20,8,0'},.04)`; g.fillRect(azar() * w, azar() * h, 1.4, 1.4); }
  });
  const pared = new T.Mesh(new T.PlaneGeometry(46, 16), new T.MeshBasicMaterial({ map: tex(cal), fog: false })); pared.position.set(0, 1.4, -9.8); S.add(pared);
  const suelo = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ color: '#3a2817', roughness: 1 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -4.1; S.add(suelo);

  // botellas
  const carga = new T.TextureLoader();
  const fotos = await Promise.all(SITIOS.map(v => carga.loadAsync(new URL('./b-' + v[0] + '.webp', import.meta.url).href)));
  const mancha = tex(lienzo(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(18,6,0,.8)'); d.addColorStop(.5, 'rgba(18,6,0,.36)'); d.addColorStop(1, 'rgba(18,6,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
  const K = Math.cos(40 * Math.PI / 180), blanco = new T.Color('#ffffff'), tenue = new T.Color('#a98f76');
  const CHICA = .84, GRANDE = 2.3;
  const piezas = fotos.map((t, i) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani;
    const an = t.image.width / t.image.height, g = new T.PlaneGeometry(an, 1, 16, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / (an / 2); p.setZ(k, Math.sqrt(Math.max(0, 1 - u * u)) * an * .22); }
    g.translate(0, .5, 0);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: T.DoubleSide });
    const malla = new T.Mesh(g, m); malla.castShadow = true; malla.userData.i = i;
    malla.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .5, side: T.DoubleSide });
    const s = new T.Mesh(new T.PlaneGeometry(an * 1.5, an * 1.1), new T.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, fog: false })); s.rotation.x = -Math.PI / 2; s.renderOrder = -1;
    const v = SITIOS[i], x = xM((v[5] + 3.4) * K), z = zM(v[6] - 40);
    const chapa = new T.Mesh(new T.CylinderGeometry(.066, .075, .02, 28), laton); chapa.position.set(x, ALTO + .01, z); chapa.castShadow = true; bota.add(chapa);
    S.add(malla, s); return { malla, s, m, x, z, a: Math.atan2(x, z), an };
  });
  const anillo = new T.Mesh(new T.TorusGeometry(.17, .018, 12, 56), new T.MeshStandardMaterial({ color: '#ffc651', emissive: '#ffa51e', emissiveIntensity: 1.5, roughness: .4 })); anillo.rotation.x = Math.PI / 2; bota.add(anillo);
  // peana de latón donde se presenta la botella elegida
  const peana = new T.Group(), pp = [[0, 0], [.37, 0], [.37, .03], [.34, .06], [.335, .1], [.31, .12], [0, .12]].map(q => new T.Vector2(...q));
  const disco = new T.Mesh(new T.LatheGeometry(pp, 72), laton); disco.castShadow = disco.receiveShadow = true; peana.add(disco); S.add(peana);
  const DEST = new T.Vector3(.95, 0, 2.46); peana.position.copy(DEST);

  // u recorre los lugares: 0 = el primero. El giro de la bota sale de ahí
  const GIRO = -.42; // el lugar elegido queda delante, a la izquierda de su botella
  const angs = []; piezas.forEach((p, i) => { let a = GIRO - p.a; if (i) while (a - angs[i - 1] > Math.PI) a -= 2 * Math.PI; if (i) while (a - angs[i - 1] < -Math.PI) a += 2 * Math.PI; angs.push(a); });
  let cierre = GIRO - piezas[0].a; while (cierre - angs[N - 1] > Math.PI) cierre -= 2 * Math.PI; while (cierre - angs[N - 1] < -Math.PI) cierre += 2 * Math.PI;
  const vuelta = cierre - angs[0];
  const suave = t => t * t * (3 - 2 * t);
  function giroEn(u) { const b = Math.floor(u), f = u - b, i = mod(b), k = Math.floor(b / N) * vuelta, a = angs[i] + k, s = (i === N - 1 ? cierre : angs[i + 1]) + k; return a + (s - a) * f; }
  let u = 0, meta = 0, arrastra = false, visible = false, pide = 0, antes = 0, reloj = 0;
  const P = new T.Vector3();
  function coloca() {
    const ang = giroEn(u); bota.rotation.y = ang; const c = Math.cos(ang), n = Math.sin(ang), q = quieto() || lento;
    let mayor = 0, quien = 0;
    piezas.forEach((p, i) => {
      let d = Math.abs(mod(u - i)); d = Math.min(d, N - d); const t = suave(Math.max(0, 1 - d / .62)); if (t > mayor) { mayor = t; quien = i; }
      const x0 = p.x * c + p.z * n, z0 = -p.x * n + p.z * c;
      const al = CHICA + (GRANDE * Math.min(1, .52 / p.an) - CHICA) * t;
      P.set(x0 + (DEST.x - x0) * t, ALTO + (.125 - ALTO) * t + Math.sin(t * Math.PI) * .75, z0 + (DEST.z - z0) * t);
      p.malla.position.copy(P); p.malla.scale.setScalar(al);
      p.malla.rotation.y = Math.atan2(cam.position.x - P.x, cam.position.z - P.z) + (q ? 0 : Math.sin(reloj * .8) * .09 * t);
      p.m.color.copy(tenue).lerp(blanco, t);
      p.s.position.set(P.x, (t > .5 ? .13 : ALTO + .008), P.z + .02); p.s.scale.setScalar(al); p.s.material.opacity = Math.abs(t - .5) * 2;
      p.s.visible = t < .02 || t > .6;
    });
    anillo.position.set(piezas[quien].x, ALTO + .025, piezas[quien].z);
    pintaFicha(Math.round(u));
  }
  function medida() {
    const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; const movil = innerWidth <= 860;
    cam.fov = movil ? 33 : 29; cam.position.set(0, movil ? 5.4 : 4.9, movil ? 11.8 : 10.9); cam.lookAt(movil ? .25 : 0, movil ? .3 : .5, .3);
    if (movil) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * .145, 0, w, h);
    cam.updateProjectionMatrix(); coloca(); r.shadowMap.needsUpdate = true; despierta();
  }
  let nR = 0, sR = 0, lento = false, arranque = 0, uSombra = 99;
  function cuadro(ms) {
    pide = 0; if (!visible) { antes = 0; return; }
    const real = antes ? (ms - antes) / 1000 : .016, dt = Math.min(.25, real);
    if (antes && !arrastra && u === meta && real < .03 && !quieto()) { despierta(); return; } // en reposo basta con la mitad de cuadros
    antes = ms; reloj += dt; mideRitmo(real);
    if (quieto()) u = meta; else { u += (meta - u) * (1 - Math.exp(-dt * (arrastra ? 16 : 4.6))); if (Math.abs(meta - u) < .0006) u = meta; }
    coloca(); if (u !== uSombra) { r.shadowMap.needsUpdate = true; uSombra = u; }
    r.render(S, cam);
    if (u !== meta || (!quieto() && !lento)) despierta(); else antes = 0;
  }
  // si el equipo va justo baja algo la resolución, sin llegar a verse borroso; los dos primeros segundos no cuentan
  function mideRitmo(s) {
    if (lento) return; if (arranque < 2) { arranque += s; return; } sR += s; if (++nR < (sR > .5 ? 4 : 12)) return;
    if (sR / nR > .055) { lento = true; r.setPixelRatio(Math.max(Math.min(devicePixelRatio || 1, 1.5), r.getPixelRatio() * .75)); medida(); } nR = sR = 0;
  }
  function despierta() { if (!pide && visible) pide = requestAnimationFrame(cuadro); }
  irA = d => { meta = Math.round(meta) + d; despierta(); };

  // arrastre con ratón y dedo; tocar una botella la trae, tocar la elegida abre su ficha
  let x0 = 0, y0 = 0, m0 = 0, ux = 0, ut = 0, vx = 0;
  const lanza = new T.Raycaster(), pun = new T.Vector2();
  const tocado = e => { const b = escena.getBoundingClientRect(); pun.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); lanza.setFromCamera(pun, cam); const t = lanza.intersectObjects(piezas.map(p => p.malla))[0]; return t ? t.object.userData.i : -1; };
  escena.addEventListener('pointerdown', e => {
    if (e.button) return; arrastra = true; x0 = ux = e.clientX; y0 = e.clientY; ut = performance.now(); vx = 0; meta = m0 = u;
    escena.setPointerCapture(e.pointerId); escena.classList.add('agarrada'); despierta();
  });
  const ancho = () => Math.min(190, Math.max(105, escena.clientWidth * .2)); // píxeles por botella
  escena.addEventListener('pointermove', e => {
    if (!arrastra) return; const t = performance.now(); vx = vx * .6 + (e.clientX - ux) / Math.max(8, t - ut) * .4; ux = e.clientX; ut = t;
    meta = m0 - (e.clientX - x0) / ancho(); despierta();
  });
  const suelta = e => {
    if (!arrastra) return; arrastra = false; escena.classList.remove('agarrada');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) {
      const i = tocado(e); meta = Math.round(m0);
      if (i >= 0) { let d = i - mod(meta); if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (!d) { location.href = 'producto/' + SITIOS[i][4] + '.html'; return; } irA(d); }
    } else {
      const dx = e.clientX - x0, imp = performance.now() - ut < 90 && !quieto() ? Math.max(-2, Math.min(2, vx * .9)) : 0;
      meta = Math.round(meta - imp); if (meta === Math.round(m0) && Math.abs(dx) > 35) meta += dx < 0 ? 1 : -1;
    }
    despierta();
  };
  escena.addEventListener('pointerup', suelta); escena.addEventListener('pointercancel', suelta);

  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); escena.appendChild(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; sinWebgl(); });
  if (!quieto()) u = -2; // al llegar, la bota gira hasta Jerez
  medida(); new ResizeObserver(medida).observe(escena);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; antes = 0; despierta(); }, { threshold: .02 }).observe(escena);
  new MutationObserver(despierta).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mqQuieto.addEventListener('change', despierta);
}
