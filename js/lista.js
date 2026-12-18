let cargados=leer('emporio-extras',[]),items=[],porSlug=new Map(),porClave=new Map();
function armar(){
  const propios=[...(window.EXTRAS||[]),...cargados].map(extra),ajustes=window.AJUSTES||{};
  porSlug=new Map();porClave=new Map();
  items=[...ITEMS,...propios].map(o=>{
    let s=slug(o),n=2;while(porSlug.has(s))s=slug(o)+'-'+n++;
    const it={...o,s},aj=ajustes[o.en];
    if(aj){if(Number.isFinite(aj.precio)){it.p=aj.precio;delete it.pm}it.propio={...it.propio,...aj}}
    const {v,nota}=vias(it);it.vias=v;it.notas=nota;
    it.busca=norm(it.n+' '+it.en+' '+(it.alt||''));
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
