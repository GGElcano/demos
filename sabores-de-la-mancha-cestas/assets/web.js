if(matchMedia('(min-width:769px)').matches)document.querySelectorAll('details').forEach(d=>d.open=true);
const $=s=>document.querySelector(s),eur=n=>n.toLocaleString('es-ES',{useGrouping:'always'})+' €';
let car={};try{car=JSON.parse(localStorage.getItem('sdm-cestas'))||{}}catch(e){}
for(const k in car)if(!CESTAS[k]||!(car[k]>0))delete car[k];
const caja=$('#caja'),dcu=$('#dcu');
const total=()=>Object.keys(car).reduce((s,k)=>s+car[k]*CESTAS[k].p,0);
function guardar(){try{localStorage.setItem('sdm-cestas',JSON.stringify(car))}catch(e){}$('#num').textContent=Object.values(car).reduce((a,b)=>a+b,0)}
function abrir(){carrito();if(!caja.open)caja.showModal()}
function titulo(t){$('#dt').textContent=t}
function carrito(){
  titulo('Tu carrito');const ks=Object.keys(CESTAS).filter(k=>car[k]);
  if(!ks.length){dcu.innerHTML='<div class="vacio"><p>Todavía no has elegido ninguna cesta.</p><button class="btn" data-x>Ver las cestas</button></div>';return}
  dcu.innerHTML=ks.map(k=>`<div class="lin"><div class="pared">${k!=='merienda'?`<img class="jamon" style="width:20%" src="assets/jamon-${k}.webp" alt="">`:''}<img class="bodegon" src="assets/cesta-${k}.webp" alt=""></div><div><b>${CESTAS[k].n}</b><div class="cant"><button data-m="${k}" aria-label="Quitar una ${CESTAS[k].n}">−</button><span>${car[k]}</span><button data-p="${k}" aria-label="Añadir otra ${CESTAS[k].n}">+</button></div></div><b>${eur(car[k]*CESTAS[k].p)}</b></div>`).join('')+
  `<div class="fin"><p class="sum t"><span>Total</span><span>${eur(total())}</span></p><p class="nota">IVA incluido. El envío se calcula con tu dirección.</p><button class="btn" data-datos>Hacer el pedido</button></div>`}
function datos(){
  titulo('¿Dónde la mandamos?');
  dcu.innerHTML=`<form class="dform" id="fd"><label>Nombre y apellidos<input name="n" autocomplete="name" required></label><div class="dos"><label>Teléfono<input name="t" type="tel" autocomplete="tel" required></label><label>Código postal<input name="cp" inputmode="numeric" pattern="[0-9]{5}" autocomplete="postal-code" title="Cinco números" required></label></div><label>Dirección<input name="d" autocomplete="street-address" required></label><label>Correo<input name="c" type="email" autocomplete="email" required></label><label>Notas para el pedido (opcional)<textarea name="o" rows="2"></textarea></label><p class="nota">Usamos estos datos para preparar y entregar tu pedido. <a href="legal.html#privacidad">Privacidad</a> y <a href="legal.html#compra">condiciones de compra</a>. Las cestas llevan alcohol: solo para mayores de 18 años.</p><div class="fin"><p class="sum t"><span>Total</span><span>${eur(total())}</span></p><p class="nota">IVA incluido, envío aparte.</p><button class="btn">Pedido con obligación de pago</button></div><button type="button" class="volver" data-car>Volver al carrito</button></form>`;
  dcu.scrollTop=0;dcu.querySelector('input').focus()}
function fin(){titulo('Pedido terminado');dcu.innerHTML=`<div class="vacio"><p>Aquí el cliente pagaría con tarjeta y recibiría la confirmación en su correo.</p><p><b>Esto es una demostración: no se ha cobrado nada ni se ha enviado ningún pedido.</b></p><button class="btn" data-vaciar>Volver a la tienda</button></div>`;dcu.scrollTop=0}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const s=b.dataset;
  if(s.add){car[s.add]=(car[s.add]||0)+1;guardar();abrir()}
  else if(s.p){car[s.p]++;guardar();carrito();dcu.querySelector(`[data-p="${s.p}"]`).focus()}
  else if(s.m){if(--car[s.m]<1)delete car[s.m];guardar();carrito();(dcu.querySelector(`[data-m="${s.m}"]`)||dcu.querySelector('button')).focus()}
  else if('datos' in s)datos();else if('car' in s)carrito();
  else if('vaciar' in s){car={};guardar();caja.close()}
  else if('x' in s||b.id==='cerrar')caja.close();
  else if(b.id==='abrir')abrir()});
caja.addEventListener('click',e=>{if(e.target===caja)caja.close()});
document.addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id==='fd')fin();
  if(e.target.id==='calc'){const k=$('#cq').value,n=cuantas();car[k]=(car[k]||0)+n;guardar();abrir()}});
const cuantas=()=>Math.min(500,Math.max(1,parseInt($('#cn').value)||1));
const calc=()=>{$('#ct').textContent=eur(cuantas()*CESTAS[$('#cq').value].p)};
['input','change'].forEach(v=>$('#calc').addEventListener(v,calc));calc();guardar();
