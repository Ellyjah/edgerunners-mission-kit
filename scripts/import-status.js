import {rewriteIdentity} from './identity.js';
const ID='edgerunners-mission-kit';
let catalogPromise;
const normalize=value=>typeof value==='string'?rewriteIdentity(value):null;

function matches(document,source){
 const mark=document.flags?.['mission-kit-source'];
 if(mark?.module===ID&&mark.key===source.key)return true;
 return [mark?.importedFrom,document._stats?.compendiumSource,document.flags?.core?.sourceId].some(value=>normalize(value)===source.uuid);
}

export function findImported(collection,source){return collection.find(document=>matches(document,source));}

async function loadCatalog(){
 if(!catalogPromise)catalogPromise=(async()=>{
  const response=await fetch(`modules/${ID}/source/import-catalog.json`);
  if(!response.ok)throw Error('No se pudo cargar la lista de contenidos del Mission Kit.');
  const data=await response.json();
  if(data.schemaVersion!==1||data.module!==ID||data.version!==game.modules.get(ID)?.version||!Array.isArray(data.documents)||!Array.isArray(data.parts))throw Error('La lista de contenidos no corresponde a esta versión del Mission Kit. Recarga el mundo.');
  return data;
 })().catch(error=>{catalogPromise=null;throw error;});
 return catalogPromise;
}

export async function getImportStatus(){
 if(!game.user.isGM)throw Error('Solo el DJ puede consultar la preparación del Mission Kit.');
 const catalog=await loadCatalog(),collections={JournalEntry:game.journal,Actor:game.actors,Item:game.items,Scene:game.scenes};
 const documents=catalog.documents.map(source=>{
  const collection=collections[source.documentName];if(!collection)throw Error('Tipo de contenido desconocido: '+source.documentName);
  const found=collection.filter(document=>matches(document,source));
  return{source,present:found.length>0,extraCopies:Math.max(0,found.length-1)};
 });
 const parts={};
 for(const id of catalog.parts){
  const expected=documents.filter(row=>row.source.parts.includes(id)),existing=expected.filter(row=>row.present).length,total=expected.length,missing=total-existing;
  const complete=total>0&&missing===0,partial=existing>0&&!complete,extraCopies=expected.reduce((n,row)=>n+row.extraCopies,0);
  const state=complete?'Completo':partial?'Parcial':'Sin importar';
  const statusLabel=`${state} · ${existing}/${total} documentos`+(missing?` · ${missing===1?'falta 1':`faltan ${missing}`}`:'');
  parts[id]={expected:total,existing,missing,complete,partial,extraCopies,statusLabel};
 }
 return{parts,total:documents.length,existing:documents.filter(row=>row.present).length,missing:documents.filter(row=>!row.present).length,extraCopies:documents.reduce((n,row)=>n+row.extraCopies,0)};
}
