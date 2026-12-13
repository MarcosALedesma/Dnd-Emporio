const RAR={mundano:['Mundano','#b3aea2'],comun:['Común','#e8e8e8'],pococomun:['Poco común','#6cc36c'],raro:['Raro','#5fa3ee'],muyraro:['Muy raro','#bd93f2'],legendario:['Legendario','#f0a03c'],artefacto:['Artefacto','#ef6a5b'],varia:['Rareza variable','#d8c48a']};
const CAT={arma:'Armas',armadura:'Armaduras',pocion:'Pociones',anillo:'Anillos',varita:'Varitas y bastones',pergamino:'Pergaminos',maravilloso:'Maravillosos',montura:'Monturas',vehiculo:'Vehículos',herramienta:'Herramientas',paquete:'Paquetes',equipo:'Equipo'};
const CLS={barbaro:'Bárbaro',bardo:'Bardo',brujo:'Brujo',clerigo:'Clérigo',druida:'Druida',explorador:'Explorador',guerrero:'Guerrero',hechicero:'Hechicero',mago:'Mago',monje:'Monje',paladin:'Paladín',picaro:'Pícaro',artifice:'Artífice'};
const LANZADORES=['bardo','brujo','clerigo','druida','explorador','hechicero','mago','paladin','artifice'];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=k=>`<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const ui=d=>`<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const num=new Intl.NumberFormat('es-AR');
const oro=p=>p==null?'A convenir':p===0?'A convenir':p>=1?num.format(p)+' po':p>=0.1?Math.round(p*10)+' pp':Math.round(p*100)+' pc';
const precio=o=>o.p==null?(o.r==='varia'?'Según la variante':'A convenir'):o.pm===undefined?oro(o.p):o.pm===null?`Desde ${oro(o.p)}`:`${num.format(o.p)} a ${oro(o.pm)}`;
const slug=o=>'obj-'+o.e+'-'+o.en.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const texto=(v,d='')=>typeof v==='string'?v:d;
const VIAS={comprar:'Comprar',fabricar:'Fabricar',botin:'Botín'};
function extra(x){
  const cls=(Array.isArray(x.clases)?x.clases:[]).filter(c=>CLS[c]);
  const c=CAT[x.categoria]?x.categoria:'equipo';
  const u=(Array.isArray(x.usan)?x.usan:[]).filter(k=>CLS[k]);
  const n=String(x.nombre||'Sin nombre');
  return {u,e:'x',n,en:String(x.nombre_en||n),r:RAR[x.rareza]?x.rareza:'varia',c,i:c,t:String(x.tipo||CAT[c]),
    f:LIBROS[x.libro]?x.libro:'CASERO',p:Number.isFinite(x.precio)?x.precio:null,d:String(x.descripcion||''),a:x.sintoniza||cls.length?{cls,txt:''}:undefined,
    propio:{comprar:x.comprar,fabricar:x.fabricar,botin:x.botin}};
}

const FAB={comun:100,pococomun:500,raro:5000,muyraro:50000,legendario:500000};
const NIVEL={comun:3,pococomun:3,raro:6,muyraro:11,legendario:17};
const dias=n=>`${num.format(n)} ${n===1?'día':'días'}`;
const o_=l=>l.join(' o ').replace(/^./,c=>c);
function vias(o){
  const v={comprar:null,fabricar:null,botin:null},nota={};
  const curacion=/^Poci(ó|o)n(es)? de curación$/.test(o.n);
  if(o.r==='mundano'){
    v.comprar=o.p==null?'En tiendas y mercados. El precio lo fija el DM.':`En tiendas y mercados por ${oro(o.p)}.`;
    if(o.c==='montura')nota.fabricar='Los animales no se fabrican.';
    else if(o.p==null)nota.fabricar='Lo decide el DM.';
    else{
      const herr=curacion?'competencia en útiles de herborista':o.h?.length?`competencia en ${o_(o.h)}`:'competencia en las herramientas que correspondan';
      v.fabricar=`Con ${herr}: ${oro(Math.floor(o.p*50)/100)} de materias primas y ${dias(Math.max(1,Math.ceil(o.p/5)))} de trabajo (5 po de valor por día).`;
    }
    v.botin='Puede aparecer entre las pertenencias de un enemigo o en un tesoro, si el DM quiere.';
  }else if(o.r==='artefacto'){
    nota.comprar='No se vende: es único.';
    nota.fabricar='No se puede fabricar.';
    v.botin='Solo como parte central de una aventura.';
  }else{
    v.comprar=`Las reglas de 2014 no dan por hecho que haya tiendas de objetos mágicos: lo decide el DM.${o.p!=null?` Valor orientativo: ${precio(o).toLowerCase()}.`:''}`;
    const t=FAB[o.r];
    v.fabricar=t?`Necesitás la fórmula, lanzar conjuros, ser de nivel ${NIVEL[o.r]} o más y tener los conjuros que produzca el objeto. Cuesta ${oro(t)} y ${dias(t/25)} de trabajo (25 po por día).`
      :'El costo, el tiempo y el nivel dependen de la rareza de cada variante.';
    v.botin='En tesoros de monstruos vencidos o en bóvedas olvidadas.';
  }
  for(const k in VIAS){
    const m=o.propio?.[k];
    if(m===false){v[k]=null;nota[k]='El DM quitó esta opción.'}
    else if(typeof m==='string')v[k]=m;
  }
  return {v,nota};
}

let cargados=leer('emporio-extras',[]),items=[],porSlug=new Map(),porClave=new Map();
function armar(){
  const propios=[...(window.EXTRAS||[]),...cargados].map(extra),ajustes=window.AJUSTES||{};
  porSlug=new Map();porClave=new Map();
  items=[...ITEMS,...propios].map(o=>{
    let s=slug(o),n=2;while(porSlug.has(s))s=slug(o)+'-'+n++;
    const it={...o,s},aj=ajustes[o.en];
    if(aj){if(Number.isFinite(aj.precio)){it.p=aj.precio;delete it.pm}it.propio={...it.propio,...aj}}
    const {v,nota}=vias(it);it.vias=v;it.notas=nota;
    it.busca=norm(it.n+' '+it.en);
    porSlug.set(s,it);porClave.set(clave(it),it);return it;
  });
}

const f={r:'',cat:'',via:'',libro:'',cls:''};
let modo='todo';
const CAMPO={r:'r',cat:'c',libro:'f'};
const exclusivo=(o,k)=>!!o.a&&(o.a.cls.includes(k)||(o.a.cls.includes('conjurador')&&LANZADORES.includes(k)));
const usaClase=(o,k)=>exclusivo(o,k)||(modo==='todo'&&!o.a?.cls.length&&!!o.u?.includes(k));
function pasa(o,sin){
  const clase=sin==='cls'?'':f.cls;
  const q=norm($('#q').value.trim()),att=$('#att').value;
  return (!q||o.busca.includes(q))
    &&Object.entries(CAMPO).every(([k,c])=>sin===k||!f[k]||o[c]===f[k])
    &&(sin==='via'||!f.via||!!o.vias[f.via])&&(!clase||usaClase(o,clase))&&(!att||(att==='si')===!!o.a);
}
function filas(cont,obj,clv,marca){
  const lista=items.filter(o=>pasa(o,clv));
  const cuenta=k=>lista.filter(o=>clv==='via'?!!o.vias[k]:o[CAMPO[clv]]===k).length;
  const foco=document.activeElement?.closest(cont)&&document.activeElement.dataset.k;
  $(cont).innerHTML=Object.entries(obj).map(([k,v])=>`<button type="button" class="fila" data-f="${clv}" data-k="${k}" aria-pressed="${f[clv]===k}">${marca(k)}<span class="nombre">${esc(Array.isArray(v)?v[0]:v)}</span><span class="n">${cuenta(k)}</span></button>`).join('');
  if(foco)$(`${cont} [data-k="${foco}"]`)?.focus();
}
function pintarClases(){
  const lista=items.filter(o=>pasa(o,'cls'));
  document.querySelectorAll('#clases button').forEach(b=>{
    const k=b.dataset.k;
    b.setAttribute('aria-pressed',k===f.cls);
    b.querySelector('.n').textContent=lista.filter(o=>usaClase(o,k)).length;
  });
  document.querySelectorAll('[data-modo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===modo));
  $('#modo-clase').hidden=!f.cls;
  if(!f.cls)return;
  const hay=items.some(o=>exclusivo(o,f.cls));
  $('#modo-nota').textContent=!hay?`${CLS[f.cls]} no tiene objetos exclusivos en los libros cargados.`
    :modo==='excl'?'Objetos que piden sintonización de esta clase.':'Exclusivos de la clase, más armas y armaduras con las que tiene competencia.';
}
function pintarLibros(){
  const hay=new Set(items.map(o=>o.f));
  if(f.libro&&!hay.has(f.libro))f.libro='';
  filas('#libros',Object.fromEntries(Object.entries(LIBROS).filter(([k])=>hay.has(k))),'libro',()=>ic('libro'));
  const faltan=Object.entries(LIBROS).filter(([k])=>!items.some(o=>o.f===k)&&k!=='CASERO').map(([,n])=>n);
  $('#faltan-titulo').textContent=`Sin cargar todavía (${faltan.length})`;
  $('#faltan').textContent=faltan.join(' · ');
}
const quienes=o=>o.a.cls.map(c=>[c,c==='conjurador'?'Lanzador de conjuros':CLS[c]]);
function marcas(o){
  if(!o.a) return '';
  const q=quienes(o);
  return `<span>Sintonización</span>${q.map(([c,n])=>`<span title="${n}">${ic(c)}<span class="sr">${n}</span></span>`).join('')}`;
}

let abierto=null,visibles=[];
const iconosVia=o=>Object.keys(VIAS).filter(k=>o.vias[k]).map(k=>`<span title="${VIAS[k]}">${ic(k)}<span class="sr">${VIAS[k]}</span></span>`).join('');
function pintar(){
  filas('#rarezas',RAR,'r',k=>`<span class="punto" style="--c:${RAR[k][1]}"></span>`);
  filas('#cats',CAT,'cat',ic);
  filas('#vias',VIAS,'via',ic);
  pintarLibros();
  pintarClases();
  const vis=items.filter(o=>pasa(o));
  const orden=Object.keys(RAR);if($('#orden').value==='desc')orden.reverse();
  const cmp=$('#dentro').value==='precio'?(a,b)=>(a.p??Infinity)-(b.p??Infinity)||a.n.localeCompare(b.n,'es'):(a,b)=>a.n.localeCompare(b.n,'es');
  const grupos=orden.map(r=>[r,vis.filter(o=>o.r===r).sort(cmp)]).filter(g=>g[1].length);
  visibles=grupos.flatMap(g=>g[1].map(o=>o.s));
  $('#lista').innerHTML=grupos.map(([r,l])=>`<section style="--c:${RAR[r][1]}" aria-label="${RAR[r][0]}"><h3>${RAR[r][0]}<small>${l.length}</small></h3><div class="grid">${l.map(o=>`<article class="card${o.s===abierto?' activa':''}" data-s="${o.s}">
    <div class="tile">${ic(o.i)}</div>
    <div><h4><a href="#${o.s}">${esc(o.n)}</a></h4><div class="ingles" lang="en" translate="no">${esc(o.en)}</div><div class="tipo">${esc(o.t)} · <span title="${esc(LIBROS[o.f])}">${o.f}</span></div><div class="marcas">${marcas(o)}</div></div>
    <div class="pie"><span class="precio">${precio(o)}</span><span class="como">${iconosVia(o)}</span><button type="button" class="btn" data-add="${o.s}" aria-label="Agregar ${esc(o.n)} a la mochila">Agregar</button></div></article>`).join('')}</div></section>`).join('');
  const activos=[['r',f.r&&RAR[f.r][0]],['cat',f.cat&&CAT[f.cat]],['via',f.via&&VIAS[f.via]],['libro',f.libro&&LIBROS[f.libro]],['cls',f.cls&&CLS[f.cls]]].filter(a=>a[1]);
  $('#activos').innerHTML=activos.map(([k,n])=>`<button type="button" class="chip" data-sacar="${k}" aria-label="Quitar filtro ${esc(n)}">${esc(n)}${ui('M6 6l12 12M18 6L6 18')}</button>`).join('');
  $('#titulo').textContent=f.cat?CAT[f.cat]:'Todos los objetos';
  $('#total').textContent=`${vis.length} objetos`;
  $('#vacio').hidden=!!vis.length;
}

const linea=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/(^|\s)_([^_]+)_(?=\W|$)/g,'$1<em>$2</em>');
function formato(txt){
  let html='',tabla=[];
  const cerrar=()=>{if(!tabla.length)return;
    const filasT=tabla.filter(l=>!/^[\s|:-]+$/.test(l)).map(l=>l.replace(/^\s*\||\|\s*$/g,'').split('|'));
    html+='<div class="tabla"><table>'+filasT.map((c,i)=>'<tr>'+c.map(x=>i?`<td>${linea(x.trim())}</td>`:`<th>${linea(x.trim())}</th>`).join('')+'</tr>').join('')+'</table></div>';tabla=[]};
  for(const l of txt.split('\n')){
    if(l.trim().startsWith('|')){tabla.push(l);continue}
    cerrar();
    const cruda=l.trim(),t=cruda.replace(/^(#+|[-•])\s*/,'');
    if(t)html+=cruda.startsWith('#')?`<h4>${linea(t)}</h4>`:`<p>${linea(t)}</p>`;
  }
  cerrar();return html||'<p>Sin descripción.</p>';
}

const angosto=matchMedia('(max-width:1199px)'),movil=matchMedia('(max-width:819px)');
let vista=null,volverA=null;
function capas(){
  const lateral=movil.matches&&$('#lateral').classList.contains('abierta');
  const panel=!$('#panel').hidden&&angosto.matches;
  $('#velo').hidden=!(lateral||(panel&&!movil.matches));
  $('#contenido').inert=lateral||panel;
  $('.barra-movil').inert=lateral||panel;
  $('#lateral').inert=panel;
  $('#panel').inert=lateral;
  document.body.style.overflow=lateral||panel?'hidden':'';
}
function mostrarPanel(html){
  $('#panel').innerHTML=html;$('#panel').hidden=false;$('.app').classList.add('con-panel');
  $('#lateral').classList.remove('abierta');$('#abrir-filtros').setAttribute('aria-expanded','false');
  capas();
}
const barra=(extraBtns='')=>`<div class="panel-barra"><div class="grupo">${extraBtns}</div><button type="button" class="btn" data-cerrar aria-label="Cerrar panel">${ui('M6 6l12 12M18 6L6 18')}</button></div>`;
function marcarCard(){
  document.querySelectorAll('.card.activa').forEach(c=>c.classList.remove('activa'));
  if(abierto)document.querySelector(`.card[data-s="${abierto}"]`)?.classList.add('activa');
}
function verItem(s,enfocar=true){
  const o=porSlug.get(s);if(!o)return;
  abierto=s;vista='item';marcarCard();
  const c=RAR[o.r][1];
  const quien=o.a&&quienes(o).length?`<div class="quien">${quienes(o).map(([k,n])=>`<span>${ic(k)}${n}</span>`).join('')}</div>`:'';
  const sint=o.a?`Requiere sintonización${o.a.txt?' por '+esc(o.a.txt):quien?' por:':''}${quien}`:'No requiere';
  const como=Object.entries(VIAS).map(([k,n])=>`<li class="${o.vias[k]?'':'no'}">${ic(k)}<div><b>${n}</b><p>${esc(o.vias[k]||o.notas[k]||'No disponible.')}</p></div></li>`).join('');
  mostrarPanel(`${barra(`<button type="button" class="btn" data-paso="-1" aria-label="Objeto anterior">${ui('M15 5l-7 7 7 7')}</button><button type="button" class="btn" data-paso="1" aria-label="Objeto siguiente">${ui('M9 5l7 7-7 7')}</button>`)}
    <div class="panel-cuerpo" style="--c:${c}">
      <div class="tile emblema">${ic(o.i)}</div>
      <h2 id="panel-titulo" tabindex="-1">${esc(o.n)}</h2>
      <p class="ingles grande">En inglés: <span lang="en" translate="no">${esc(o.en)}</span></p>
      <span class="sello">${RAR[o.r][0]}</span>
      <dl class="datos"><dt>Libro</dt><dd>${esc(LIBROS[o.f])}</dd><dt>Tipo</dt><dd>${esc(o.t)}</dd><dt>Precio</dt><dd class="precio">${precio(o)}</dd><dt>Sintonización</dt><dd>${sint}</dd>${(o.k||[]).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <h3>Descripción</h3>
      <div class="desc">${o.d?formato(o.d):'<p>El SRD no trae descripción para este objeto.</p>'}</div>
      <h3>Cómo conseguirlo</h3>
      <ul class="vias">${como}</ul>
      <p class="aclara">Reglas generales de 2014 (Manual del Jugador y Guía del Dungeon Master). El DM tiene la última palabra.</p>
    </div>
    <div class="panel-pie"><button type="button" class="btn principal ancho" data-add="${o.s}">${ic('mochila')}<span>Agregar a la mochila</span></button></div>`);
  if(enfocar)$('#panel-titulo').focus({preventScroll:true});
}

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

document.addEventListener('click',e=>{
  const a=e.target.closest('.card a');
  if(a){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();volverA=a;ir(a.hash.slice(1));return}
  if(e.target.id==='velo'){$('#lateral').classList.contains('abierta')?abrirLateral(false):cerrarPanel();return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.modo){modo=d.modo;pintar()}
  else if(d.sacar){f[d.sacar]='';pintar();$('#titulo').focus()}
  else if(d.f){f[d.f]=f[d.f]===d.k?'':d.k;pintar()}
  else if(d.add){agregar(porSlug.get(d.add));if(vista==='mochila'&&!b.closest('#panel'))verMochila(false);const t=b.querySelector('span')||b;const antes=t.textContent;if(antes!=='Agregado'){t.textContent='Agregado';setTimeout(()=>t.textContent=antes,900)}}
  else if('mochila' in d){volverA=b;verMochila()}
  else if('cerrar' in d)cerrarPanel();
  else if(d.paso){const i=visibles.indexOf(abierto),n=visibles[(i+Number(d.paso)+visibles.length)%visibles.length];if(n){ir(n);document.querySelector(`.card[data-s="${n}"]`)?.scrollIntoView({block:'nearest'});$(`[data-paso="${d.paso}"]`).focus()}}
  else if(d.quitar){const x=bolsa[d.quitar];if(--x.q<1)bolsa.splice(d.quitar,1);contar();verMochila()}
  else if('vaciar' in d){borrada=bolsa;bolsa=[];contar();verMochila()}
  else if('deshacer' in d){bolsa=borrada||[];borrada=null;contar();verMochila()}
  else if('copiar' in d){const t=bolsa.map(x=>`${x.q}× ${nombreBolsa(x)}`).join('\n')+`\nTotal: ${totalTxt()}`;
    Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>b.textContent='Lista copiada',()=>b.textContent='No se pudo copiar')}
  else if(b.id==='abrir-filtros')abrirLateral(true);
  else if(b.id==='cerrar-filtros')abrirLateral(false);
  else if(b.id==='limpiar'||'limpiar' in d)limpiar();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if($('#lateral').classList.contains('abierta'))abrirLateral(false);else if(!$('#panel').hidden)cerrarPanel();
});
['q','att','orden','dentro'].forEach(id=>$('#'+id).addEventListener('input',pintar));
[angosto,movil].forEach(m=>m.addEventListener('change',()=>{if(!movil.matches)$('#lateral').classList.remove('abierta');capas()}));
$('#archivo').onchange=async e=>{const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(!Array.isArray(data)||!data.every(x=>x&&typeof x==='object'))throw 0;
    cargados=data;guardar('emporio-extras',data);armar();pintar();$('#aviso').textContent=`Items cargados: ${data.length}`}
  catch{$('#aviso').textContent='El archivo tiene que ser una lista JSON, como la de extras.js.'}
  e.target.value=''};
$('#borrar').onclick=e=>{const b=e.currentTarget;
  if(!b.dataset.seguro){b.dataset.seguro=1;b.textContent='Tocá otra vez para quitar';setTimeout(()=>{delete b.dataset.seguro;b.textContent='Quitar lo cargado'},4000);return}
  delete b.dataset.seguro;b.textContent='Quitar lo cargado';cargados=[];guardar('emporio-extras',[]);armar();pintar();$('#aviso').textContent='Se quitaron los items cargados.'};

$('#clases').innerHTML=Object.entries(CLS).map(([k,v])=>`<button type="button" class="clase" data-f="cls" data-k="${k}" aria-pressed="false">${ic(k)}<span>${v}</span><span class="n"></span></button>`).join('');
function desdeHash(){
  const s=location.hash.slice(1);if(!s.startsWith('obj-'))return;
  const o=porSlug.get(s);if(!o)return;
  verItem(s,false);
}
armar();contar();pintar();desdeHash();
addEventListener('hashchange',desdeHash);
