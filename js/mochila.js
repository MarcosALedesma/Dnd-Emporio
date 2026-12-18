let bolsa=leer('emporio-mochila',[]),borrada=null;
const clave=o=>o.e+'|'+o.en;
const enBolsa=b=>porClave.get(b.k);
const nombreBolsa=b=>enBolsa(b)?.n??b.n;
const datosBolsa=b=>enBolsa(b)??b;
const topeDe=o=>o.pm===undefined?o.p:o.pm;
const sinPrecio=b=>datosBolsa(b).p==null;
const importe=(b,q=b.q)=>{const o=datosBolsa(b);if(o.p==null)return precio(o);
  const t=topeDe(o);return precio({p:Math.round(o.p*q*100)/100,pm:o.pm===undefined?undefined:t==null?null:t*q})};
function totalTxt(){
  const con=bolsa.filter(b=>!sinPrecio(b)),falta=bolsa.length>con.length?' + a convenir':'';
  if(!con.length)return 'A convenir';
  const min=Math.round(con.reduce((s,b)=>s+datosBolsa(b).p*b.q,0)*100)/100;
  const abierto=con.some(b=>topeDe(datosBolsa(b))==null);
  const max=abierto?null:Math.round(con.reduce((s,b)=>s+topeDe(datosBolsa(b))*b.q,0)*100)/100;
  return precio({p:min,pm:max===min?undefined:max})+falta;
}
function contar(){
  const n=bolsa.reduce((s,b)=>s+b.q,0);
  document.querySelectorAll('[data-cuenta]').forEach(e=>e.textContent=n);
  $('#total-mini').textContent=n?totalTxt():'';
  guardar('emporio-mochila',bolsa);
}
function agregar(o){const b=bolsa.find(b=>b.k===clave(o));b?b.q++:bolsa.push({k:clave(o),n:o.n,p:o.p,pm:o.pm,q:1});borrada=null;contar()}
function verMochila(enfocar=true){
  abierto=null;vista='mochila';marcarCard();
  mostrarPanel(`${barra()}<div class="panel-cuerpo"><h2 id="panel-titulo" tabindex="-1">Tu mochila</h2>
    ${bolsa.length?`<ul class="bolsa">${bolsa.map((b,i)=>`<li><span>${b.q}× ${esc(nombreBolsa(b))}</span><em>${importe(b)}</em><button type="button" class="btn" data-quitar="${i}" aria-label="Quitar 1 ${esc(nombreBolsa(b))}">−</button></li>`).join('')}</ul><p class="suma">Total: ${totalTxt()}</p>`:'<p>Todavía está vacía. Agregá objetos desde la lista.</p>'}</div>
    <div class="panel-pie">${bolsa.length?'<button type="button" class="btn principal" data-copiar>Copiar lista para el DM</button><button type="button" class="btn" data-vaciar>Vaciar mochila</button>':''}${borrada?'<button type="button" class="btn" data-deshacer>Deshacer vaciado</button>':''}</div>`);
  if(enfocar)$('#panel-titulo').focus({preventScroll:true});
}

function cerrarPanel(){
  $('#panel').hidden=true;$('.app').classList.remove('con-panel');
  const s=abierto;abierto=null;vista=null;marcarCard();capas();
  if(location.hash.startsWith('#obj-'))history.replaceState(null,'',location.pathname+location.search);
  const destino=(s&&document.querySelector(`.card[data-s="${s}"] a`))||(volverA?.isConnected&&volverA.offsetParent?volverA:null)||$('#contenido');
  destino.focus({preventScroll:true});
}
function abrirLateral(si){
  $('#lateral').classList.toggle('abierta',si);$('#abrir-filtros').setAttribute('aria-expanded',si);capas();
  if(si)setTimeout(()=>$('#cerrar-filtros').focus(),220);else $('#abrir-filtros').focus();
}
function ir(s){
  history.replaceState(null,'','#'+s);verItem(s);
}
function limpiar(){modo='todo';for(const k in f)f[k]='';$('#q').value='';$('#att').value='';pintar()}
