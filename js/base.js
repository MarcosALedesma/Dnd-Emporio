const RAR={mundano:['Mundano','#b3aea2'],comun:['Común','#e8e8e8'],pococomun:['Poco común','#6cc36c'],raro:['Raro','#5fa3ee'],muyraro:['Muy raro','#bd93f2'],legendario:['Legendario','#f0a03c'],artefacto:['Artefacto','#ef6a5b'],varia:['Rareza variable','#d8c48a']};
const CAT={arma:'Armas',armadura:'Armaduras',pocion:'Pociones',anillo:'Anillos',varita:'Varitas y bastones',pergamino:'Pergaminos',maravilloso:'Maravillosos',montura:'Monturas',vehiculo:'Vehículos',herramienta:'Herramientas',paquete:'Paquetes',equipo:'Equipo',comida:'Comida y posada',mercancia:'Mercancías'};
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

const descLocal=o=>(window.DESC&&DESC[o.en])||'';
