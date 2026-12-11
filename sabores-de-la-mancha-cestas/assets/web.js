const B=document.documentElement.dataset.b||'',$=s=>document.querySelector(s),PX={};PRODUCTOS.forEach(p=>PX[p.i]=p);
const eur=c=>(c%100?(c/100).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'}):(c/100).toLocaleString('es-ES',{useGrouping:'always'}))+' €';
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const url=p=>B+(p.u||`producto/${p.s}.html`);
if(matchMedia('(min-width:769px)').matches)document.querySelectorAll('.cesta details').forEach(d=>d.open=true);
// carrito: clave = id del producto, o id|opción
let car={};try{car=JSON.parse(localStorage.getItem('sdm-carrito'))||{}}catch(e){}
const parte=k=>{const[i,o]=k.split('|'),p=PX[i],x=p&&o!==undefined?p.o&&p.o[o]:null;return p&&!p.a&&(o===undefined||x)?{p,n:p.n+(x?', '+x.n:''),c:x?x.p:p.p,im:x&&x.i||p.i,m:p.m||1}:null};
const limpia=()=>{for(const k in car)if(!parte(k)||!(car[k]>0))delete car[k]};limpia();
addEventListener('storage',e=>{if(e.key==='sdm-carrito'){try{car=JSON.parse(e.newValue)||{}}catch(x){car={}}limpia();pinta()}});
const caja=$('#caja'),dcu=$('#dcu'),menu=$('#menu'),aviso=$('#aviso');
const total=()=>Object.keys(car).reduce((s,k)=>s+car[k]*parte(k).c,0);
const pinta=()=>{$('#num').textContent=Object.values(car).reduce((a,b)=>a+b,0)};
function guardar(){try{localStorage.setItem('sdm-carrito',JSON.stringify(car))}catch(e){}pinta()}
function mete(k,n){const m=parte(k);if(!m)return;car[k]=Math.min(500,Math.max(m.m,(car[k]||0)+n));guardar()}
let ta;function avisa(t){aviso.innerHTML=`<span>${esc(t)}</span><button data-ver>Ver carrito</button>`;aviso.classList.add('si');clearTimeout(ta);ta=setTimeout(()=>aviso.classList.remove('si'),3500)}
const titulo=t=>{$('#dt').textContent=t};
function abrir(){aviso.classList.remove('si');carrito();if(!caja.open)caja.showModal()}
function carrito(){
  titulo('Tu carrito');const ks=Object.keys(car);
  if(!ks.length){dcu.innerHTML=`<div class="vacio"><p>Todavía no has elegido nada.</p><a class="btn" href="${B}tienda.html">Ver la tienda</a><a class="btn blanco" href="${B}cestas.html">Ver las cestas de Navidad</a></div>`;return}
  dcu.innerHTML=ks.map(k=>{const m=parte(k),n=esc(m.n);return`<div class="lin"><a class="mini" href="${url(m.p)}" tabindex="-1" aria-hidden="true"><img src="${B}assets/p/${m.im}.webp" alt="" width="84" height="84"></a><div><a class="ln" href="${url(m.p)}">${n}</a><div class="cant"><button data-m="${k}" aria-label="Quitar uno de ${n}">−</button><span>${car[k]}</span><button data-p="${k}" aria-label="Añadir otro de ${n}">+</button></div></div><b>${eur(car[k]*m.c)}</b></div>`}).join('')+
  `<div class="fin"><p class="sum t"><span>Total</span><span>${eur(total())}</span></p><p class="nota">IVA incluido. El envío se calcula con tu dirección.</p><button class="btn" data-datos>Hacer el pedido</button></div>`}
function datos(){
  titulo('Tus datos');
  dcu.innerHTML=`<form class="dform" id="fd"><label>Nombre y apellidos<input name="n" autocomplete="name" required></label><div class="dos"><label>Teléfono<input name="t" type="tel" autocomplete="tel" required></label><label>Código postal<input name="cp" inputmode="numeric" pattern="[0-9]{5}" autocomplete="postal-code" title="Cinco números" required></label></div><label>Dirección<input name="d" autocomplete="street-address" required></label><label>Correo<input name="c" type="email" autocomplete="email" required></label><label>Forma de pago<select name="fp"><option>Tarjeta</option><option>Transferencia</option><option value="r">Contra reembolso (+5 %)</option></select></label><label>Notas para el pedido (opcional)<textarea name="o" rows="2"></textarea></label><p class="nota">Usamos estos datos para preparar y entregar tu pedido. <a href="${B}legal.html#privacidad">Privacidad</a> y <a href="${B}legal.html#compra">condiciones de compra</a>. El alcohol solo se vende a mayores de 18 años.</p><div class="fin"><p class="sum t"><span>Total</span><span id="tf">${eur(total())}</span></p><p class="nota">IVA incluido, envío aparte.</p><button class="btn">Pedido con obligación de pago</button></div><button type="button" class="volver" data-car>Volver al carrito</button></form>`;
  dcu.scrollTop=0;dcu.querySelector('input').focus();
  dcu.querySelector('select').onchange=e=>{$('#tf').textContent=eur(e.target.value==='r'?Math.round(total()*1.05):total())}}
function fin(){titulo('Pedido terminado');dcu.innerHTML=`<div class="vacio"><p>Aquí el cliente pagaría y recibiría la confirmación en su correo.</p><p><b>Esto es una demostración: no se ha cobrado nada ni se ha enviado ningún pedido.</b></p><button class="btn" data-vaciar>Volver a la tienda</button></div>`;dcu.scrollTop=0}
const opcion=()=>{const r=$('input[name=op]:checked');return r?'|'+r.value:''};
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const s=b.dataset;
  if(s.add){mete(s.add,1);'t'in s?avisa('Añadido: '+PX[s.add].n):abrir()}
  else if(s.ficha){mete(s.ficha+opcion(),Math.max(1,parseInt($('#q').value)||1));abrir()}
  else if(s.q){const q=$('#q');q.value=Math.min(+q.max,Math.max(+q.min,(parseInt(q.value)||+q.min)+ +s.q))}
  else if(s.p){mete(s.p,1);carrito();dcu.querySelector(`[data-p="${s.p}"]`).focus()}
  else if(s.m){if(--car[s.m]<parte(s.m).m)delete car[s.m];guardar();carrito();(dcu.querySelector(`[data-m="${s.m}"]`)||dcu.querySelector('button,a')).focus()}
  else if('datos'in s)datos();else if('car'in s)carrito();else if('ver'in s)abrir();
  else if('vaciar'in s){car={};guardar();caja.close()}
  else if('cierra'in s)b.closest('dialog').close();
  else if(b.id==='abrir')abrir();else if(b.id==='ham')menu.showModal();
  else if(b.closest('#menu'))menu.close();else if(b.closest('#dcu')&&b.tagName==='A'&&!b.target)caja.close()});
[caja,menu].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(f.id==='fd')fin();
  else if(f.classList.contains('busca')){const t=f.b.value.trim();if(window.buscar)window.buscar(t);else location.href=B+'tienda.html#buscar:'+encodeURIComponent(t)}
  else if(f.id==='calc'){mete($('#cq').value,cuantas());abrir()}});
// ficha: elegir opción cambia foto y precio
document.querySelectorAll('input[name=op]').forEach(r=>r.addEventListener('change',()=>{$('#pp').textContent=eur(+r.dataset.p);if(r.dataset.img)$('#pf').src=B+'assets/p/'+r.dataset.img+'.webp'}));
// empresas
const cuantas=()=>Math.min(500,Math.max(1,parseInt($('#cn').value)||1));
if($('#calc')){const calc=()=>{$('#ct').textContent=eur(cuantas()*PX[$('#cq').value].p)};['input','change'].forEach(v=>$('#calc').addEventListener(v,calc));calc()}
pinta();
