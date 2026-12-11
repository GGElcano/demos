// listado de la tienda: #categoria, #categoria:subgrupo o #buscar:texto
const plano=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),rej=$('#rej'),NC=Object.fromEntries(CATS);
PRODUCTOS.forEach(p=>p.t=plano(p.n+' '+p.c.map(c=>NC[c]).join(' ')+' '+p.k));
const vivos=PRODUCTOS.filter(p=>p.c.length);let L=[],ver=24;
const desde=p=>p.o?Math.min(...p.o.map(o=>o.p)):p.p;
function tarjeta(p){const u=url(p),n=esc(p.n),b=p.a?'<span class="ago">Agotado</span>':p.o?`<a class="mas" href="${u}" aria-label="Elegir opción de ${n}">Elegir</a>`:p.x?`<a class="mas" href="${u}" aria-label="Ver ${n}">Ver</a>`:`<button class="mas" data-add="${p.i}" data-t aria-label="Añadir ${n} al carrito">Añadir</button>`,
  v=p.o&&new Set(p.o.map(o=>o.p)).size>1;
  return`<article class="card"><a class="im${p.x?' ent':''}" href="${u}" tabindex="-1" aria-hidden="true"><img src="assets/p/${p.i}.webp" alt="" width="560" height="560" loading="lazy"></a><h2><a href="${u}">${n}</a></h2><div class="bajo"><b class="pr">${v?'<small>Desde</small> ':''}${eur(desde(p))}</b>${b}</div></article>`}
$('#lcat').innerHTML=`<a href="#todo" data-c="">Todo</a>`+CATS.map(([k,n])=>`<a href="#${k}" data-c="${k}">${n}</a>`).join('');
function pintaL(){const o=$('#ord').value,l=[...L];
  if(o==='a')l.sort((x,y)=>desde(x)-desde(y));if(o==='z')l.sort((x,y)=>desde(y)-desde(x));if(o==='n')l.sort((x,y)=>x.n.localeCompare(y.n,'es'));
  rej.innerHTML=l.slice(0,ver).map(tarjeta).join('');$('#masp').hidden=l.length<=ver;
  $('#cuan').textContent=l.length===1?'1 producto':l.length+' productos'}
// «Todo»: uno de cada categoría por turnos, para que no salgan 30 jamones seguidos
function mezcla(){const g=CATS.map(([k])=>vivos.filter(p=>p.c[0]===k&&!p.a)),r=[];for(let i=0;g.some(x=>x.length>i);i++)g.forEach(x=>x[i]&&r.push(x[i]));return r.concat(vivos.filter(p=>p.a))}
let ult;
function ruta(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
  const[c,...s]=h.split(':'),sub=s.join(':');ver=24;$('#subs').innerHTML='';
  if(c==='buscar'){const w=plano(sub).split(/\s+/).filter(Boolean).map(x=>x.length>4?x.replace(/(es|s)$/,''):x);$('#b2').value=sub;
    const pos=p=>plano(p.n).indexOf(w[0]);L=w.length?vivos.filter(p=>w.every(x=>p.t.includes(x))).sort((a,b)=>(pos(a)<0)-(pos(b)<0)):mezcla();
    $('#tt').textContent=sub?`Resultados de “${sub}”`:'Toda la tienda';if(!sub)$('#b2').focus({preventScroll:true})}
  else{$('#b2').value='';const k=NC[c]?c:'';$('#tt').textContent=k?NC[k]:'Toda la tienda';L=k?vivos.filter(p=>p.c.includes(k)):mezcla();
    const G=[...new Set(L.map(p=>p.k).filter(Boolean))];
    if(k&&G.length>1&&['vino','conservas','miel','licor'].includes(k)){const gs=G.map(g=>[g,L.filter(p=>p.k===g).length]).filter(x=>x[1]>2);
      $('#subs').innerHTML=[['Todo','']].concat(gs.map(x=>[x[0],x[0]])).map(([n,g])=>`<a href="#${k}${g?':'+encodeURIComponent(g):''}"${g===sub?' aria-current="true"':''}>${n}</a>`).join('');
      if(sub)L=L.filter(p=>p.k===sub)}}
  document.querySelectorAll('#lcat a').forEach(a=>{const on=a.dataset.c===(NC[c]?c:'')&&c!=='buscar';on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');if(on&&innerWidth<=900)a.parentNode.scrollTo({left:a.offsetLeft-18,behavior:'smooth'})});
  document.title=$('#tt').textContent+' | Sabores de La Mancha';pintaL();
  if(!L.length)rej.innerHTML='<p class="nada">No encontramos nada con eso. Prueba con otra palabra o llámanos al <a href="tel:+34967046334">967 04 63 34</a>.</p>';
  if(ult!==undefined&&ult!==h&&c!=='buscar')scrollTo({top:0});ult=h}
window.buscar=t=>{const h='#buscar:'+encodeURIComponent(t);if(location.hash!==h)history.replaceState(null,'',t?h:'#todo');ruta()};
let tb;$('#b2').addEventListener('input',e=>{clearTimeout(tb);tb=setTimeout(()=>window.buscar(e.target.value.trim()),200)});
$('#ord').onchange=pintaL;$('#masp').onclick=()=>{const n=ver;ver+=24;pintaL();rej.children[n]?.querySelector('h2 a').focus({preventScroll:true})};
addEventListener('hashchange',ruta);ruta();
