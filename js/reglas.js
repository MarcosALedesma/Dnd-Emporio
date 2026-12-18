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
  if(o.c==='comida'||o.c==='mercancia'){
    v.comprar=`${o.c==='comida'?'En posadas y tabernas':'En mercados'} por ${oro(o.p)}.`;
    nota.fabricar='No aplica.';
    if(o.c==='mercancia')v.botin='Puede aparecer como parte de un tesoro, si el DM quiere.';
    else nota.botin='Es un consumo o un servicio.';
  }else if(o.r==='mundano'){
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
