// El mundo de Si Tú Me Dices Voy. En la portada es la O de VOY; al bajar sale de la palabra y se convierte en el globo que se gira.
// Los mapas son de dominio público (Blue Marble, NASA). Las letras, los medallones y el avión se modelan aquí mismo.
import * as T from './three.module.min.js';

const G = Math.PI / 180, TAU = Math.PI * 2;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const dir = (la, lo, r = 1) => new T.Vector3(Math.cos(la * G) * Math.sin(lo * G), Math.sin(la * G), Math.cos(la * G) * Math.cos(lo * G)).multiplyScalar(r);
const MADRID = dir(40.42, -3.7);
const LUZ = new T.Vector3(-.52, .6, .72).normalize();

// muelle sin rebote: arranca y frena suave aunque le cambien el destino a mitad de camino
function amortigua(o, k, meta, t, dt) {
  const w = 2 / t, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = o[k] - meta, v = o['v' + k] || 0, q = (v + w * c) * dt;
  o['v' + k] = (v - w * q) * e; o[k] = meta + (c + q) * e;
}
function arco(a, b, t) { // punto t del camino más corto entre dos sitios
  const w = Math.acos(lim(a.dot(b), -1, 1)); if (w < 1e-4) return b.clone();
  const s = Math.sin(w); return a.clone().multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(b, Math.sin(t * w) / s);
}
function junta(piezas) {
  const P = [], N = [], C = [];
  for (const [g, color, m] of piezas) {
    const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m); if (!q.attributes.normal) q.computeVertexNormals();
    const p = q.attributes.position, n = q.attributes.normal, c = new T.Color(color); c.convertLinearToSRGB();
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
}
function contorno(pts, r) {
  const s = new T.Shape(), n = pts.length;
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], q = (z) => { const dx = z[0] - p[0], dy = z[1] - p[1], l = Math.hypot(dx, dy), k = Math.min(r, l * .4) / l; return [p[0] + dx * k, p[1] + dy * k]; };
    const A = q(a), B = q(b); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B);
  });
  s.closePath(); return s;
}
export const LETRA = {
  V: { w: 1.06, p: [[0, 1], [.31, 1], [.53, .397], [.75, 1], [1.06, 1], [.695, 0], [.365, 0]] },
  Y: { w: 1.02, p: [[0, 1], [.32, 1], [.51, .683], [.7, 1], [1.02, 1], [.66, .4], [.66, 0], [.36, 0], [.36, .4]] }
};

const ESTUDIO = `
uniform vec3 uLuz;
float caja(vec3 r, float a, float b){            // reflejo de una ventana de estudio: da brillo de objeto lacado
  vec3 d=normalize(uLuz+vec3(-.12,.16,0.)); vec3 x=normalize(cross(vec3(0.,1.,0.),d)), y=cross(d,x);
  float k=max(dot(r,d),0.); return smoothstep(a+.10,a-.04,abs(dot(r,x)))*smoothstep(b+.10,b-.04,abs(dot(r,y)))*step(.2,k);
}`;

export function crearMundo(op) {
  const { lienzo, escena, D, base = '', alElegir = () => {}, alGirar = () => {} } = op;
  const quieto = () => document.documentElement.classList.contains('quieto');
  const sinMover = matchMedia('(prefers-reduced-motion: reduce)');
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(dpr); r.setClearColor(0, 0);
  r.outputColorSpace = T.LinearSRGBColorSpace;   // aquí se pinta directamente en el color final
  const maxAni = Math.min(8, r.capabilities.getMaxAnisotropy());
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 12000);
  const carga = new T.TextureLoader();
  const tex = (u, listo, vital) => { const t = carga.load(base + u, x => { listo && listo(x); despierta(); }, undefined, () => { if (vital && op.sin3d) op.sin3d(); }); t.colorSpace = T.NoColorSpace; t.anisotropy = maxAni; return t; };
  const uLuz = { value: LUZ }, uNoche = { value: 0 }, uPix = { value: 1 };

  // ---------- la bola ----------
  const mundo = new T.Group(), giro = new T.Group(); mundo.add(giro); S.add(mundo);
  let listos = 0, espera = []; const cargado = () => { if (++listos === 2) { const e = espera; espera = null; e.forEach(f => f()); } }, cuandoListo = f => espera ? espera.push(f) : f();
  const tT = tex('img3d/tierra.webp', cargado, true), tC = tex('img3d/costa.webp', cargado, true);
  tT.wrapS = tC.wrapS = T.RepeatWrapping;
  tC.generateMipmaps = true;
  const bola = new T.Mesh(new T.SphereGeometry(1, 144, 96).rotateY(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: { tT: { value: tT }, tC: { value: tC }, uLuz, uNoche, uAtm: { value: new T.Color(.62, .82, .86) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN,vE,vNo,vV,vP;
      void main(){ vUv=uv; vP=normal; vec3 e=normalize(vec3(normal.z,0.,-normal.x)+vec3(1e-5)); vec3 n=cross(normal,e);
      vN=normalMatrix*normal; vE=normalMatrix*e; vNo=normalMatrix*n; vec4 mv=modelViewMatrix*vec4(position,1.); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D tT,tC; uniform float uNoche; uniform vec3 uAtm; varying vec2 vUv; varying vec3 vN,vE,vNo,vV,vP; ${ESTUDIO}
      const vec2 PX=vec2(1./2048.,1./1024.);
      float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1.,0.)),f.x),mix(azar(i+vec2(0.,1.)),azar(i+vec2(1.,1.)),f.x),f.y); }
      float ori(vec2 u){ float q=texture2D(tC,u).r*2.-1.004; return sign(q)*q*q*16.; }
      void main(){
        vec3 N=normalize(vN),E=normalize(vE),O=normalize(vNo),V=normalize(vV);
        float cl=max(.12,sqrt(1.-vP.y*vP.y));
        vec2 g=vUv*vec2(2048.*cl,1024.);
        vec2 t=vec2(ruido(g*.95)+.5*ruido(g*2.1+7.),ruido(g*.95+31.)+.5*ruido(g*2.1+3.))-.75;     // la orilla tiene su irregularidad
        vec2 u=vUv+t*PX*vec2(.8/cl,.8);
        float d=ori(u), aa=max(fwidth(d)*.8,.02), mar=smoothstep(-aa,aa,d);
        vec2 dx=vec2(PX.x*.9/cl,0.), dy=vec2(0.,PX.y*.9);
        vec2 gr=vec2(ori(u+dx)-ori(u-dx),ori(u+dy)-ori(u-dy)); gr/=max(length(gr),.6);
        float canto=smoothstep(-1.5,-.1,d)*(1.-mar);
        vec3 Nt=normalize(N+(E*gr.x+O*gr.y)*canto*1.05);
        vec3 tierra=texture2D(tT,vUv).rgb, agua=texture2D(tT,vUv).rgb;
        float lum=dot(tierra,vec3(.3,.59,.11));
        tierra=mix(vec3(lum),tierra,1.22)*1.10; tierra*=.93+.14*ruido(g*1.7);
        vec3 bajo=vec3(.30,.66,.63), hondo=vec3(.055,.27,.315);
        agua=mix(hondo,agua,smoothstep(1.8,5.,d)); agua=mix(agua,bajo,exp(-max(d,0.)/1.15)*.72); agua*=1.06;
        vec2 L2=vec2(dot(uLuz,E)/cl,dot(uLuz,O)); float som=smoothstep(.35,-.5,ori(u+L2*PX*1.7))*mar; agua*=1.-.42*som;   // sombra de la tierra sobre el agua
        float dt=dot(Nt,uLuz), ds=dot(N,uLuz);
        float lt=pow(clamp(dt*.56+.44,0.,1.),1.35), ls=pow(clamp(ds*.56+.44,0.,1.),1.35);
        vec3 cT=tierra*(.31+.90*lt), cS=agua*(.36+.98*ls);
        vec3 Ns=normalize(N+(E*(ruido(g*.21)-.5)+O*(ruido(g*.21+9.)-.5))*.022), H=normalize(uLuz+V);
        float br=pow(max(dot(Ns,H),0.),46.)*.34+pow(max(dot(N,H),0.),9.)*.10;
        vec3 c=mix(cT,cS+br*vec3(.86,1.,1.),mar);
        c+=caja(reflect(-V,N),.17,.25)*mix(.015,.15,mar);
        float f=pow(1.-max(dot(N,V),0.),2.6);
        c=mix(c,mix(vec3(.07,.27,.31),uAtm*1.02,ls),f*mix(.50,.58,uNoche));
        c+=uAtm*pow(1.-max(dot(N,V),0.),5.)*(.16+.34*max(ds,0.))*uNoche;
        c=mix(c,1.-exp(-c*1.55),.45);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  giro.add(bola);

  // cerco de aire alrededor
  const halo = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uNoche, uLuz, uFin: { value: op.letras ? 1.55 : 1.155 } },
    vertexShader: `varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uNoche,uFin; uniform vec3 uLuz; varying vec2 q; void main(){ float l=length(q); float a=exp(-max(l-.992,0.)*mix(22.,13.,uNoche))*step(.95,l)*smoothstep(uFin,1.,l); float lado=.5+.5*dot(normalize(q),normalize(uLuz.xy));
      vec3 c=mix(vec3(1.),vec3(.47,.80,.82),uNoche); float k=a*mix(.55,.20+.42*lado,uNoche); gl_FragColor=vec4(c*k,k); }`,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
  }));
  halo.renderOrder = -2; mundo.add(halo);

  // ---------- medallones con la foto de cada destino ----------
  const n = D.length, medR = op.medallon || .07;
  const perfil = [[0, .30], [.86, .30], [.95, .27], [1, .17], [1, 0], [.96, -.05], [0, -.05]].map(p => new T.Vector2(p[0], p[1]));
  const gm = new T.LatheGeometry(perfil, 48).rotateX(Math.PI / 2); gm.computeVertexNormals();
  const aCel = new Float32Array(n * 2), aEst = new Float32Array(n * 3);
  D.forEach((d, i) => { aCel[i * 2] = i % 8; aCel[i * 2 + 1] = Math.floor(i / 8); aEst[i * 3] = 1; });
  gm.setAttribute('aCel', new T.InstancedBufferAttribute(aCel, 2)); const estA = new T.InstancedBufferAttribute(aEst, 3); estA.setUsage(T.DynamicDrawUsage); gm.setAttribute('aEst', estA);
  let conFotos = 0, fotosYa = 0; const tA = tex('img3d/medallones.webp', () => { fotosYa = 1; });
  const med = new T.InstancedMesh(gm, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { tA: { value: tA }, uLuz, uSol: { value: new T.Color(1, .79, .19) } },
    vertexShader: `attribute vec2 aCel; attribute vec3 aEst; varying vec2 vQ,vCel; varying vec3 vEst,vN,vV; varying float vZ;
      void main(){ vQ=position.xy; vZ=position.z; vCel=aCel; vEst=aEst; mat4 m=modelViewMatrix*instanceMatrix; vN=(m*vec4(normal,0.)).xyz; vec4 mv=m*vec4(position,1.); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D tA; uniform vec3 uSol; varying vec2 vQ,vCel; varying vec3 vEst,vN,vV; varying float vZ; ${ESTUDIO}
      void main(){ vec3 N=normalize(vN),V=normalize(vV); if(!gl_FrontFacing) N=-N; float R=length(vQ), a=fwidth(R);
        vec2 u=(vCel+.5+vec2(vQ.x,-vQ.y)*.52)/vec2(8.,6.); vec3 f=texture2D(tA,vec2(u.x,1.-u.y)).rgb;
        float l=dot(f,vec3(.3,.59,.11)); f=mix(vec3(l)*.55+.25,f,vEst.x);
        vec3 borde=mix(vec3(.985,.99,.985),uSol,vEst.y);
        float cara=smoothstep(.875+a,.875-a,R)*step(.288,vZ); float dif=max(dot(N,uLuz),0.);
        vec3 c=mix(borde*(.60+.50*dif),f*(.90+.20*dif),cara); c+=caja(reflect(-V,N),.2,.3)*.10; gl_FragColor=vec4(c,1.); }`
  }), n);
  med.frustumCulled = false; med.instanceMatrix.setUsage(T.DynamicDrawUsage); giro.add(med);
  const palos = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8, 1).translate(0, .5, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), n);
  palos.frustumCulled = false; giro.add(palos);
  const somG = new T.CircleGeometry(1, 28);
  const somb = new T.InstancedMesh(somG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 q; void main(){ float a=smoothstep(1.,.25,length(q))*.42; gl_FragColor=vec4(.01,.06,.07,a); }`
  }), n);
  somb.frustumCulled = false; giro.add(somb);
  const suelo = D.map(d => dir(d.lat, d.lon)), alto = D.map(d => dir(d.pla, d.plo));
  const pos = D.map(() => ({ x: 0, y: 0, z: 0, s: 0, v: false }));       // dónde cae cada uno en la pantalla
  const est = D.map(() => ({ e: 0, s: 0, a: 1 }));                       // e: sube al elegirlo · s: tamaño · a: en su época

  // ---------- la ruta desde Madrid y el avión ----------
  const uRuta = { value: 0 }, uCola = { value: 1 }, uG = { value: 0 };
  const matRuta = new T.ShaderMaterial({ transparent: true, uniforms: { uRuta, uCola, uG }, vertexShader: `uniform float uG; varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*uG,1.); }`,
    fragmentShader: `uniform float uRuta,uCola; varying vec2 vUv; void main(){ if(vUv.x>uRuta) discard; float a=mix(1.,smoothstep(0.,.16,vUv.x)*.55+.45,uCola); gl_FragColor=vec4(1.,.79,.19,a); }` });
  const ruta = new T.Mesh(new T.BufferGeometry(), matRuta); ruta.renderOrder = 3; giro.add(ruta);
  let curva = null, arcoAng = 1;
  const satin = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uLuz }, vertexShader: `attribute vec3 color; varying vec3 vC,vN,vV; void main(){ vC=color; vN=normalMatrix*normal; vec4 mv=modelViewMatrix*vec4(position,1.); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vC,vN,vV; ${ESTUDIO} void main(){ vec3 N=normalize(vN),V=normalize(vV); if(!gl_FrontFacing) N=-N; float d=max(dot(N,uLuz),0.); vec3 c=vC*(.52+.60*d)+pow(max(dot(N,normalize(uLuz+V)),0.),40.)*.35; gl_FragColor=vec4(c,1.); }` });
  const lam = (pts, g) => new T.ExtrudeGeometry(contorno(pts, .012), { depth: g, bevelEnabled: false, curveSegments: 3 });
  const planoXZ = new T.Matrix4().makeRotationX(Math.PI / 2), mm = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  const espejo = p => p.map(([x, y]) => [-x, y]).reverse();
  const ala = [[.03, .15], [.47, -.11], [.47, -.165], [.03, -.07]], cola = [[.015, -.36], [.18, -.455], [.18, -.495], [.015, -.47]];
  const fus = new T.LatheGeometry([[0, -.5], [.012, -.495], [.026, -.44], [.045, -.32], [.056, -.16], [.056, .24], [.05, .36], [.036, .45], [.016, .492], [0, .5]].map(p => new T.Vector2(...p)), 20).rotateX(Math.PI / 2);
  const avion = new T.Mesh(junta([
    [fus, '#ffffff'],
    [lam(ala, .014), '#e6ecec', mm(0, -.012, 0).multiply(planoXZ)], [lam(espejo(ala), .014), '#e6ecec', mm(0, -.012, 0).multiply(planoXZ)],
    [lam(cola, .012), '#e6ecec', mm(0, .02, 0).multiply(planoXZ)], [lam(espejo(cola), .012), '#e6ecec', mm(0, .02, 0).multiply(planoXZ)],
    [lam([[.33, .04], [.455, .215], [.515, .215], [.485, .03]], .014).rotateY(Math.PI / 2), '#ffc931', mm(-.007, 0, 0)],
    [new T.CylinderGeometry(.027, .022, .12, 14).rotateX(Math.PI / 2), '#ffc931', mm(.17, -.045, .085)], [new T.CylinderGeometry(.027, .022, .12, 14).rotateX(Math.PI / 2), '#ffc931', mm(-.17, -.045, .085)]
  ]), satin);
  avion.matrixAutoUpdate = false; avion.visible = false; giro.add(avion);
  const vuelo = { t: 1, dur: 1, activo: false, tam: 0 };
  function trazaRuta(i) {
    const b = suelo[i]; arcoAng = Math.acos(lim(MADRID.dot(b), -1, 1)); const h = .035 + .17 * arcoAng / Math.PI, pts = [];
    const N = 72; for (let k = 0; k <= N; k++) { const t = k / N; pts.push(arco(MADRID, b, t).multiplyScalar(1.004 + h * Math.sin(Math.PI * t))); }
    curva = new T.CatmullRomCurve3(pts); ruta.geometry.dispose(); ruta.geometry = new T.TubeGeometry(curva, 110, .003, 7);
  }

  // ---------- las letras de la palabra ----------
  let letras = null;
  if (op.letras) {
    const uLado = { value: new T.Color('#2f5d50').convertLinearToSRGB() };
    const nueva = (L) => {
      const g = new T.ExtrudeGeometry(contorno(LETRA[L].p, .018), { depth: .22, bevelEnabled: true, bevelThickness: .022, bevelSize: .022, bevelOffset: -.022, bevelSegments: 5, curveSegments: 5 });
      g.translate(-LETRA[L].w / 2, 0, -.11);
      const u = { tF: { value: null }, tB: { value: null }, uAF: { value: 1.6 }, uAB: { value: 1.6 }, uYF: { value: .5 }, uYB: { value: .5 }, uC: { value: 0 }, uW: { value: 3 }, uLado, uLuz, uOp: { value: 1 } };
      const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: false,
        vertexShader: `varying vec3 vP,vL,vN,vV; void main(){ vP=position; vL=normal; vN=normalMatrix*normal; vec4 mv=modelViewMatrix*vec4(position,1.); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform sampler2D tF,tB; uniform float uAF,uAB,uYF,uYB,uC,uW; uniform vec3 uLado; varying vec3 vP,vL,vN,vV; ${ESTUDIO}
          vec3 foto(sampler2D t,float as,float fy,float x){ float al=uW/as; float y=(vP.y-.5)/al+mix(1.-.5/al,.5/al,fy); return texture2D(t,vec2((uC+x)/uW+.5,y)).rgb; }
          void main(){ vec3 N=normalize(vN),V=normalize(vV); vec3 L=normalize(vL); float d=max(dot(N,uLuz),0.);
            vec3 f=vL.z>0.?foto(tF,uAF,uYF,vP.x):foto(tB,uAB,uYB,-vP.x);
            float frente=clamp(dot(N,V),0.,1.);
            vec3 cara=f*(.62+.55*d)+pow(max(dot(N,normalize(uLuz+V)),0.),26.)*.10;
            vec3 lado=uLado*(.58+.92*d)+pow(max(dot(N,normalize(uLuz+V)),0.),18.)*.22;
            float k=smoothstep(.55,.93,abs(L.z)); vec3 c=mix(lado,cara,k);
            c+=caja(reflect(-V,N),.10,.9)*.16*k;
            gl_FragColor=vec4(c,1.); }` }));
      m.scale.setScalar(100); S.add(m); return { m, u, giro: 0, vgiro: 0, meta: 0, w: LETRA[L].w };
    };
    letras = { V: nueva('V'), Y: nueva('Y'), uLado, cara: 0, enCurso: false, pend: null, foto: -1, ini: 0 };
  }
  // sombras en el suelo
  const matSom = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 1 }, uCol: { value: new T.Color(.05, .13, .13) } }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uK; uniform vec3 uCol; varying vec2 vUv; void main(){ vec2 q=vUv*2.-1.; float l=length(q); float a=pow(max(1.-l,0.),2.)*.5+smoothstep(.42,0.,l)*.22; gl_FragColor=vec4(uCol,a*uK); }` });
  const sombras = op.letras ? ['v', 'o', 'y'].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), matSom()); m.renderOrder = -3; S.add(m); return m; }) : [];

  // ---------- estado ----------
  const e = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0 };
  let modo = 'guiado', v = 0, sel = op.inicio || 0, p = 0, ps = 0, w = 1, h = 1, visible = true, raf = 0, ant = 0, t0 = performance.now(), filtro = null, encima = -1, abajo = null, dedo = null, llegada = 0, entrada = 0, tocado = 0;
  const pasa = i => !filtro || filtro(D[i]);
  let A = null, B = null, cx = 0, cy = 0, RR = 100, px = 0, py = 0, pxs = 0, pys = 0;
  const fotos = new Map();
  function foto(i) {
    if (fotos.has(i)) { const f = fotos.get(i); fotos.delete(i); fotos.set(i, f); return f; }
    const f = { ok: false }; f.p = new Promise(ok => { f.t = tex(op.foto(D[i]), x => { f.ok = true; f.a = x.image.width / x.image.height; ok(f); }); });
    fotos.set(i, f); if (fotos.size > 7) { const [k, q] = fotos.entries().next().value; if (k !== letras.foto && k !== letras.antes) { q.t.dispose(); fotos.delete(k); } }
    return f;
  }
  function pintaCara(i, trasera) {
    const f = fotos.get(i); for (const L of [letras.V, letras.Y]) { L.u[trasera ? 'tB' : 'tF'].value = f.t; L.u[trasera ? 'uAB' : 'uAF'].value = f.a; L.u[trasera ? 'uYB' : 'uYF'].value = D[i].fy ?? .5; }
  }
  function cambiaLetras(i) {
    if (!letras || i === letras.foto) return;
    if (letras.enCurso) { letras.pend = i; return; }
    const f = foto(i); letras.enCurso = true;
    f.p.then(() => {
      const primera = letras.foto < 0; letras.antes = letras.foto; letras.foto = i; letras.uLado.value.set(D[i].lado || D[i].hondo).convertLinearToSRGB();
      if (primera || quieto() || p > .9) { pintaCara(i, letras.cara % 2 === 1); letras.enCurso = false; if (primera) { pintaCara(i, true); cuandoListo(() => { entrada = performance.now(); escena.classList.add('hay3d'); despierta(); }); } sigue(); }
      else {
        letras.cara++; pintaCara(i, letras.cara % 2 === 1); letras.ini = performance.now();
        letras.V.de = letras.V.giro; letras.Y.de = letras.Y.giro; letras.V.meta = letras.Y.meta = letras.cara * Math.PI;
      }
      despierta();
    });
  }
  function sigue() { if (letras.pend !== null && letras.pend !== letras.foto) { const i = letras.pend; letras.pend = null; cambiaLetras(i); } else letras.pend = null; }

  function elige(i, { avisa = true, vuela = true } = {}) {
    const cambia = i !== sel; sel = i; modo = 'guiado'; v = 0; e.vyaw = lim(e.vyaw, -6, 6);
    if (cambia || !curva) { trazaRuta(i); vuelo.t = 0; vuelo.dur = quieto() ? .001 : 1.25 + arcoAng * .62; vuelo.activo = vuela; llegada = quieto() ? 1 : 0; if (!vuela) { vuelo.t = 1; llegada = 1; } }
    cambiaLetras(i); if (avisa) alElegir(i); despierta();
  }
  // hacia dónde mira: en la portada se ven Madrid y el destino a la vez; abajo, el destino en el centro
  function mira() {
    const a = arco(MADRID, suelo[sel], arcoAng < 1.9 ? .60 : .74), la = Math.asin(a.y), lo = Math.atan2(a.x, a.z);
    const k = op.letras ? suave(.35, .9, ps) : 1, b = alto[sel], lb = Math.asin(b.y), ob = Math.atan2(b.x, b.z);
    let d = ob - lo; d -= TAU * Math.round(d / TAU);
    return { yaw: -(lo + d * k), pitch: lim(mez(la * .85, lb * .92, k), -1.1, 1.1) };
  }
  const cerca = (a, ref) => a + TAU * Math.round((ref - a) / TAU);

  function mide() {
    const c = escena.getBoundingClientRect(); w = Math.max(1, Math.round(c.width)); h = Math.max(1, Math.round(lienzo.clientHeight || c.height));
    r.setSize(w, h, false); cam.aspect = w / h; const z = h / 2 / Math.tan(13 * G); cam.position.set(0, 0, z); cam.near = z * .2; cam.far = z * 4; cam.updateProjectionMatrix();
    ({ A, B } = op.anclas(w, h)); if (!A) A = { o: B, alto: h }; colocaScroll(true); despierta();
  }
  function colocaScroll(salta) { p = op.progreso ? op.progreso() : 1; if (salta) ps = p; }

  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), M = new T.Matrix4(), Z = new T.Vector3(0, 0, 1), Yv = new T.Vector3(0, 1, 0), a3 = new T.Vector3(), b3 = new T.Vector3(), s3 = new T.Vector3(), cl = new T.Vector3(), inv = new T.Matrix4();
  function medallones(dt) {
    giro.updateWorldMatrix(true, false); inv.copy(giro.matrixWorld).invert(); cl.copy(cam.position).applyMatrix4(inv);
    const kp = op.letras ? suave(.42, .92, ps) : 1, frena = quieto(); conFotos += (fotosYa - conFotos) * (frena ? 1 : 1 - Math.exp(-dt * 7)); if (fotosYa - conFotos < .004) conFotos = fotosYa;
    for (let i = 0; i < n; i++) {
      const S0 = est[i], act = pasa(i), el = i === sel;
      const mE = el ? 1 : (i === encima ? .45 : 0), mA = act ? 1 : 0, f = frena ? 1 : 1 - Math.exp(-dt * 9);
      S0.e += (mE - S0.e) * f; S0.a += (mA - S0.a) * f;
      a3.copy(alto[i]); const c1 = 1 + .05 + .075 * S0.e; const cen = b3.copy(a3).multiplyScalar(c1);
      const haciaCam = s3.copy(cl).sub(cen).normalize(), frente = haciaCam.dot(a3);
      let tam = medR * mez(.60, 1, suave(.15, .92, frente)) * mez(1, 1.62, S0.e) * mez(.34, 1, S0.a);
      const mostrar = el ? mez(suave(.0, 1, llegada), 1, kp) : kp * suave(0, 1, lim(kp * 1.7 - (1 - frente) * .5, 0, 1));
      tam *= mostrar * conFotos; if (tam < 1e-4) tam = 1e-4;
      const eje = haciaCam.lerp(a3, .52).normalize(); q1.setFromUnitVectors(Z, eje);
      // que la foto quede derecha: se gira alrededor de su eje hasta que su norte mire arriba
      const up = new T.Vector3(0, 1, 0).applyQuaternion(q1), nor = new T.Vector3(0, 1, 0).addScaledVector(eje, -eje.y); if (nor.lengthSq() > 1e-6) { nor.normalize(); const an = Math.atan2(up.clone().cross(nor).dot(eje), up.dot(nor)); q2.setFromAxisAngle(eje, an); q1.premultiply(q2); }
      M.compose(cen, q1, new T.Vector3(tam, tam, tam)); med.setMatrixAt(i, M);
      aEst[i * 3] = S0.a; aEst[i * 3 + 1] = S0.e;
      const pie = suelo[i], palo = cen.clone().sub(pie), lp = palo.length(); q2.setFromUnitVectors(Yv, palo.normalize()); const g = .0042 * mostrar * mez(.5, 1, S0.a) * (el ? 1.5 : 1);
      M.compose(pie, q2, new T.Vector3(g, lp * mostrar, g)); palos.setMatrixAt(i, M);
      q2.setFromUnitVectors(Z, a3); const sm = tam * 1.18; M.compose(a3.clone().multiplyScalar(1.0025).addScaledVector(new T.Vector3(.35, -.5, 0).applyQuaternion(q2), .035), q2, new T.Vector3(sm, sm, sm)); somb.setMatrixAt(i, M);
      const u = cen.applyMatrix4(giro.matrixWorld).project(cam), o = pos[i]; o.x = (u.x + 1) / 2 * w; o.y = (1 - u.y) / 2 * h; o.s = tam * RR; o.f = frente; o.v = frente > .12 && mostrar > .5;
    }
    med.instanceMatrix.needsUpdate = palos.instanceMatrix.needsUpdate = somb.instanceMatrix.needsUpdate = true; estA.needsUpdate = true;
  }

  const fx = new T.Vector3(), fy = new T.Vector3(), fz = new T.Vector3();
  function cuadro(t) {
    raf = 0; if (!visible) return;
    const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; const q = quieto();
    p = op.progreso ? op.progreso() : 1; ps = q ? p : ps + (p - ps) * (1 - Math.exp(-dt * 16)); if (Math.abs(p - ps) < .0004) ps = p;
    pxs += (px - pxs) * (1 - Math.exp(-dt * 5)); pys += (py - pys) * (1 - Math.exp(-dt * 5));
    const k = suave(0, 1, ps);
    if (B && A) { cx = mez(A.o.x, B.x, k); cy = mez(A.o.y, B.y, k); RR = mez(A.o.r, B.r, k); }
    uNoche.value = op.letras ? suave(.3, .75, ps) : (op.noche ?? 1);
    // giro
    const m = mira(), ent = entrada ? lim((t - entrada) / 1900, 0, 1) : 1;
    if (modo === 'guiado') {
      const my = cerca(m.yaw, e.yaw); amortigua(e, 'yaw', my, q ? .02 : .52, dt); amortigua(e, 'pitch', m.pitch, q ? .02 : .52, dt);
    } else if (modo === 'suelto') {
      e.yaw += v * dt; v *= Math.exp(-dt * (Math.abs(v) > 3 ? .75 : 1.7)); e.pitch += (m.pitch * .25 - e.pitch) * (1 - Math.exp(-dt * 1.5));
      if (Math.abs(v) < .55) { const i = masCercano(w / 2 === cx ? cx : cx, cy); e.vyaw = v; elige(i); alGirar(false); }
    }
    const vaiven = !q && !(sinMover.matches && ps > .8) && modo !== 'arrastre' ? Math.sin(t / 2600) * .045 : 0;
    giro.rotation.set(e.pitch + (q ? 0 : pys * .05 * (1 - k)), e.yaw + vaiven + (1 - Math.pow(1 - ent, 3) - 1) * TAU, 0);
    mundo.position.set(cx - w / 2, h / 2 - cy, 0); mundo.scale.setScalar(RR); uG.value = Math.max(0, mez(1.7, 1.5, k) / RR - .003); halo.position.set(0, 0, 0);
    // letras
    if (letras) {
      const s = ps * (A.alto || h);
      if (letras.enCurso && letras.ini) {
        let fin = true; for (const [L, ret] of [[letras.V, 0], [letras.Y, 130]]) { const z = lim((t - letras.ini - ret) / 1050, 0, 1), y = z < .5 ? 4 * z * z * z : 1 - Math.pow(-2 * z + 2, 3) / 2; L.giro = mez(L.de, L.meta, y); if (z < 1) fin = false; }
        if (fin) { letras.enCurso = false; letras.ini = 0; sigue(); }
      }
      for (const [L, a, lado, ret] of [[letras.V, A.v, -1, 0], [letras.Y, A.y, 1, 160]]) {
        const z = 1 - Math.pow(1 - lim((t - entrada - ret) / 1250, 0, 1), 3), en = entrada ? z : 1;
        L.m.visible = ps < .97 && letras.foto >= 0; L.m.scale.setScalar(a.h * (1 - (a.z || 0) * RR / cam.position.z));
        L.m.position.set(a.x - w / 2 + lado * k * w * .42, h / 2 - a.y + s * .55, (a.z || 0) * RR + k * 120);
        L.m.rotation.set(q ? 0 : -pys * .10, L.giro - lado * .30 * en + (q ? 0 : pxs * .20 + Math.sin(t / 2100 + lado) * .06) + lado * k * 1.15 + (1 - en) * TAU * lado, 0);
        L.u.uC.value = a.c; L.u.uW.value = a.w;
      }
      const ks = 1 - suave(0, .4, ps), an = [[A.v, .52, .30], [A.o, 1, .34], [A.y, .52, .30]];
      sombras.forEach((o, i) => { const a = an[i][0], hh = a.h || a.r * 2, x = i === 1 ? a.x : a.x, y = i === 1 ? a.y + a.r : a.y; o.visible = ks > .01 && letras.foto >= 0; o.position.set(x - w / 2, h / 2 - y - hh * .045 + s * .5, -4); o.scale.set(hh * an[i][1] * 1.25, hh * an[i][2] * .34, 1); o.material.uniforms.uK.value = ks * (i === 1 ? .8 : 1); });
    }
    // vuelo
    if (curva) {
      if (vuelo.activo && !vuelo.espera && !espera && vuelo.t < 1 && ent > .55) vuelo.t = Math.min(1, vuelo.t + dt / vuelo.dur);
      const y = vuelo.t < .5 ? 2 * vuelo.t * vuelo.t : 1 - Math.pow(-2 * vuelo.t + 2, 2) / 2; uRuta.value = y >= 1 ? 1.01 : y;
      const enAire = vuelo.activo && vuelo.t < 1 && vuelo.t > 0; vuelo.tam += ((enAire && vuelo.t < .93 ? 1 : 0) - vuelo.tam) * (1 - Math.exp(-dt * 9));
      if (!enAire) llegada += (1 - llegada) * (1 - Math.exp(-dt * 7)); if (llegada > .995) llegada = 1;
      avion.visible = vuelo.tam > .02;
      if (avion.visible) {
        const u = lim(y, .002, .998), c = curva.getPointAt(u); fz.copy(curva.getTangentAt(u)).normalize(); fy.copy(c).normalize(); fx.crossVectors(fy, fz).normalize(); fy.crossVectors(fz, fx);
        const s = (op.avion || .24) * vuelo.tam * mez(1, .62, k); M.makeBasis(fx, fy, fz); M.scale(s3.set(s, s, s)); M.setPosition(c.addScaledVector(fy, .012)); avion.matrix.copy(M);
      }
    }
    medallones(dt);
    r.render(S, cam); op.trasPintar && op.trasPintar({ ps, k, cx, cy, r: RR, pos, sel, w, h, noche: uNoche.value });
    ritmo(dt); primero = true;
    const vivo = !q && (ps < .985 || !sinMover.matches);
    const mueve = modo !== 'guiado' || Math.abs(p - ps) > .0005 || Math.abs(cerca(m.yaw, e.yaw) - e.yaw) > .0006 || Math.abs(m.pitch - e.pitch) > .0006 || vuelo.t < 1 && vuelo.activo || llegada < 1 || conFotos < fotosYa || est.some((x, i) => Math.abs(x.e - (i === sel ? 1 : i === encima ? .45 : 0)) > .004 || Math.abs(x.a - (pasa(i) ? 1 : 0)) > .004) || t - tocado < 400 || letras && letras.enCurso || ent < 1;
    if ((vivo || mueve) && !raf) raf = requestAnimationFrame(cuadro);   // elegir destino desde aquí dentro ya lo deja pedido: sin mirar «raf» quedaban dos bucles, y uno más con cada giro
  }
  let primero = false, cuenta = 0, acum = 0, arranque = 0;
  function ritmo(dt) { // si el aparato va justo se baja un poco la nitidez, nunca por debajo de 1,5
    if (!arranque) arranque = performance.now(); if (performance.now() - arranque < 2500) return;
    cuenta++; acum += dt; if (acum < 1.2) return; const f = cuenta / acum; cuenta = acum = 0;
    const min = Math.min(devicePixelRatio || 1, 1.5); if (f < 38 && dpr > min) { dpr = Math.max(min, dpr - .25); r.setPixelRatio(dpr); r.setSize(w, h, false); }
  }
  function despierta() { if (!raf && visible) { ant = performance.now(); raf = requestAnimationFrame(cuadro); } }
  function masCercano(x, y, tope = 1e9) {
    let mejor = -1, md = tope; pos.forEach((o, i) => { if (!o.v && tope < 1e8) return; if (!pasa(i)) return; const d = Math.hypot(o.x - x, o.y - y) + (o.v ? 0 : 1e5) - (o.f || 0) * 4; if (d < md) { md = d; mejor = i; } });
    return mejor < 0 && tope > 1e8 ? sel : mejor;
  }

  // ---------- el dedo ----------
  const ag = op.agarre;
  if (ag) {
    const xy = ev => { const c = escena.getBoundingClientRect(); return [ev.clientX - c.left, ev.clientY - c.top]; };
    ag.addEventListener('pointerdown', ev => {
      if (ev.button) return; const [x, y] = xy(ev); tocado = performance.now(); op.alTocar && op.alTocar();
      if (modo === 'suelto' && Math.abs(v) > 1.4) { v = 0; e.vyaw = 0; const i = masCercano(x, y); dedo = null; elige(i); alGirar(false); return; }
      dedo = { id: ev.pointerId, x, y, yaw: e.yaw, pitch: e.pitch, mov: 0, v: 0, t: ev.timeStamp, ux: x }; try { ag.setPointerCapture(ev.pointerId); } catch (_) {}
    });
    ag.addEventListener('pointermove', ev => {
      const [x, y] = xy(ev);
      if (!dedo || ev.pointerId !== dedo.id) { if (ev.pointerType === 'mouse' && ps > .6) { const i = masCercano(x, y, 34); if (i !== encima) { encima = i; ag.style.cursor = i >= 0 ? 'pointer' : ''; op.alPasar && op.alPasar(i); despierta(); } } return; }
      const dx = x - dedo.x, dy = y - dedo.y; dedo.mov = Math.max(dedo.mov, Math.hypot(dx, dy));
      if (dedo.mov > 6 && modo !== 'arrastre') { modo = 'arrastre'; ag.classList.add('agarrado'); encima = -1; op.alPasar && op.alPasar(-1); }
      if (modo === 'arrastre') {
        const dt = Math.max(1, ev.timeStamp - dedo.t) / 1000, vi = (x - dedo.ux) / RR / dt; dedo.v = dedo.v * .6 + vi * .4; dedo.ux = x; dedo.t = ev.timeStamp;
        e.yaw = dedo.yaw + dx / RR; e.pitch = lim(dedo.pitch + dy / RR, -1.2, 1.2); e.vyaw = e.vpitch = 0; tocado = performance.now(); despierta();
      }
    });
    const suelta = ev => {
      if (!dedo || ev.pointerId !== dedo.id) return; const f = dedo; dedo = null; ag.classList.remove('agarrado');
      if (modo === 'arrastre') { v = ev.type === 'pointercancel' || ev.timeStamp - f.t > 90 ? 0 : lim(f.v, -11, 11); modo = 'suelto'; if (Math.abs(v) < .55) v = 0; despierta(); }
      else if (ev.type === 'pointerup') { const i = masCercano(f.x, f.y, 40); if (i >= 0) { elige(i); } }
    };
    ag.addEventListener('pointerup', suelta); ag.addEventListener('pointercancel', suelta);
    ag.addEventListener('pointerleave', () => { if (encima >= 0) { encima = -1; op.alPasar && op.alPasar(-1); despierta(); } });
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', ev => { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; }, { passive: true });
  lienzo.addEventListener('webglcontextlost', ev => { ev.preventDefault(); visible = false; op.sin3d && op.sin3d(); });
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) despierta(); }, { rootMargin: '60px' }).observe(escena);
  addEventListener('scroll', despierta, { passive: true });
  let anchoAnt = 0, altoAnt = 0; new ResizeObserver(() => { const c = escena.getBoundingClientRect(); if (Math.round(c.width) !== anchoAnt || Math.abs(c.height - altoAnt) > 1) { anchoAnt = Math.round(c.width); altoAnt = c.height; mide(); } }).observe(escena);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) despierta(); });

  trazaRuta(sel); vuelo.activo = !op.quietoAlEmpezar; vuelo.t = vuelo.activo && !quieto() ? 0 : 1; vuelo.dur = 1.25 + arcoAng * .62;
  mide(); { const m = mira(); e.yaw = m.yaw; e.pitch = m.pitch; }
  if (op.letras) cambiaLetras(sel); else { entrada = 0; cuandoListo(() => { escena.classList.add('hay3d'); despierta(); }); if (vuelo.t < 1) { vuelo.espera = true; new IntersectionObserver((es, o) => { if (es[es.length - 1].isIntersecting) { o.disconnect(); vuelo.espera = false; despierta(); } }, { threshold: .4 }).observe(escena); } }

  return {
    elige, mide, foto,
    paso(d) { const ok = D.map((x, i) => i).filter(pasa); if (!ok.length) return; const orden = ok.sort((a, b) => D[a].plo - D[b].plo); let k = orden.indexOf(sel); if (k < 0) k = 0; else k = (k + d + orden.length) % orden.length; elige(orden[k]); },
    gira() { modo = 'suelto'; v = -(9.5 + Math.random() * 4); alGirar(true); despierta(); },
    para() { if (modo === 'suelto') { v = 0; e.vyaw = 0; elige(masCercano(cx, cy)); alGirar(false); } },
    filtra(f) { filtro = f; if (!pasa(sel)) { const i = masCercano(cx, cy); if (i !== sel && pasa(i)) elige(i); } despierta(); },
    mes(m) { this.filtra(m ? d => d.meses.includes(m) : null); },
    get sel() { return sel; }, get girando() { return modo === 'suelto'; }, get progreso() { return p; },
    _e: e, _avion: avion, _T: T
  };
}
