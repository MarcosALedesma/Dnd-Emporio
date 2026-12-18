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
      <dl class="datos"><dt>Libro</dt><dd>${esc(LIBROS[o.f])}${o.pg?`, pág. ${o.pg}`:''}</dd><dt>Tipo</dt><dd>${esc(o.t)}</dd>${o.tb&&o.tb.length?`<dt>También en</dt><dd>${o.tb.map(([b,g])=>esc(LIBROS[b]||b)+(g?`, pág. ${g}`:'')).join('; ')}</dd>`:''}${o.alt?`<dt>En el libro</dt><dd>${esc(o.alt)}</dd>`:''}<dt>Precio</dt><dd class="precio">${precio(o)}</dd><dt>Sintonización</dt><dd>${sint}</dd>${(o.k||[]).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <h3>Descripción</h3>
      <div class="desc">${o.d||descLocal(o)?formato(o.d||descLocal(o)):o.c==='comida'||o.c==='mercancia'?`<p>Precio de la tabla del ${esc(LIBROS[o.f])}, pág. ${o.pg}.</p>`:o.f==='PHB14'&&o.pg?`<p>Los detalles están en el ${esc(LIBROS[o.f])}, pág. ${o.pg}.</p>`:o.pg?`<p>Leé el efecto en la ${esc(LIBROS[o.f])}, pág. ${o.pg}.</p>`:'<p>El SRD no trae descripción para este objeto.</p>'}</div>
      <h3>Cómo conseguirlo</h3>
      <ul class="vias">${como}</ul>
      <p class="aclara">Reglas generales de 2014 (Manual del Jugador y Guía del Dungeon Master). El DM tiene la última palabra.</p>
    </div>
    <div class="panel-pie"><button type="button" class="btn principal ancho" data-add="${o.s}">${ic('mochila')}<span>Agregar a la mochila</span></button></div>`);
  if(enfocar)$('#panel-titulo').focus({preventScroll:true});
}
