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
