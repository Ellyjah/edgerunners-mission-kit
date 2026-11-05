// Legacy names occur only here so existing worlds can keep their documents.
const OLD='edgerunners-mission-kit-private',ID='edgerunners-mission-kit';
const LEGACY='private-source',SOURCE='mission-kit-source';
let pending;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const replacements=[
 [OLD,ID],['Edgerunners — Mission Kit privado','Edgerunners — Mission Kit'],
 ['Mission Kit privado','Mission Kit'],['Proyecto privado del director','Proyecto del director',true],
 ['Biblioteca privada','Biblioteca',true],['biblioteca privada','biblioteca',true],
 ['Cotejo con la página original aportada; uso privado.','Página original de referencia para la mesa.',true],
 ['Consulta original, solo uso privado.','Consulta original para la mesa.',true]
];

export function rewriteIdentity(value,inherited=false){
 if(Array.isArray(value))return value.map(v=>rewriteIdentity(v,inherited));
 if(object(value)){
  const mark=value.flags?.[LEGACY]??value.flags?.[SOURCE];
  const own=inherited||[OLD,ID].includes(mark?.module)||mark?.importedFrom?.startsWith('Compendium.'+OLD+'.')||mark?.importedFrom?.startsWith('Compendium.'+ID+'.')||(typeof value.command==='string'&&value.command.includes(OLD));
  const result={};
  for(const[k,v]of Object.entries(value))result[k===LEGACY&&own?SOURCE:k]=rewriteIdentity(v,own);
  return result;
 }
 if(typeof value==='string'){
  for(const[a,b,ownOnly]of replacements)if(!ownOnly||inherited)value=value.replaceAll(a,b);
  if(inherited)value=value.replaceAll('cpr-private-page','cpr-content-page').replaceAll("'private-source'","'mission-kit-source'").replaceAll('"private-source"','"mission-kit-source"').replaceAll('flags.private-source.','flags.mission-kit-source.');
 }
 return value;
}

function difference(before,after){
 const result={};
 for(const k of Object.keys(before))if(!(k in after))result['-='+k]=null;
 for(const[k,v]of Object.entries(after)){
  if(equal(before[k],v))continue;
  if(object(before[k])&&object(v)){const d=difference(before[k],v);if(Object.keys(d).length)result[k]=d;}
  else result[k]=foundry.utils.deepClone(v);
 }
 return result;
}

async function updateDocument(document,after,report){
 const before=document.toObject(),embedded=document.constructor.metadata.embedded??{};
 const a=foundry.utils.deepClone(before),b=foundry.utils.deepClone(after);
 for(const key of ['_id','_stats',...Object.values(embedded)]){delete a[key];delete b[key];}
 const patch=difference(a,b);
 for(const key of ['compendiumSource','duplicateSource'])if(!equal(before._stats?.[key],after._stats?.[key])){
  patch._stats??={};patch._stats[key]=after._stats[key];
 }
 if(Object.keys(patch).length){await document.update(patch,{diff:true});report.documentsUpdated++;}
 for(const[type,key]of Object.entries(embedded)){
  const collection=document.getEmbeddedCollection(type);
  for(const source of after[key]??[]){const child=collection.get(source._id);if(!child)throw Error('Documento incrustado ausente durante la migración: '+source._id);await updateDocument(child,source,report);}
 }
}

async function runMigration(){
 if(!game.user.isGM)throw Error('La migración del Mission Kit requiere permiso de DJ.');
 const report={documentsUpdated:0,settingsUpdated:0,packsUpdated:[],emptyLegacyFoldersRemoved:[],oldId:OLD,newId:ID};
 const legacyFolders=game.folders.filter(f=>f.type==='Compendium'&&f.name==='Edgerunners — Mission Kit privado');
 const collections=[game.actors,game.items,game.journal,game.scenes,game.tables,game.macros,game.cards,game.playlists,game.combats,game.folders];
 for(const collection of collections.filter(Boolean))for(const document of collection){const before=document.toObject(),after=rewriteIdentity(before);if(!equal(before,after))await updateDocument(document,after,report);}
 for(const pack of game.packs.filter(p=>p.metadata.packageType==='world'||p.metadata.packageName==='world')){
  const docs=await pack.getDocuments(),updates=docs.map(d=>[d,rewriteIdentity(d.toObject())]).filter(([d,s])=>!equal(d.toObject(),s));
  if(!updates.length)continue;const locked=pack.locked;
  await pack.configure({locked:false});try{for(const[d,source]of updates)await updateDocument(d,source,report);}finally{await pack.configure({locked});}
  report.packsUpdated.push(pack.collection);
 }
 // Setting keys have their own document ID; preserve their exact saved values.
 const settings=game.settings.storage.get('world');
 for(const setting of settings.contents.filter(s=>s.key.startsWith(OLD+'.'))){
  const key=ID+setting.key.slice(OLD.length),existing=settings.find(s=>s.key===key);
  if(existing)await setting.delete();else await setting.update({key});report.settingsUpdated++;
 }
 for(const setting of settings.contents.filter(s=>s.key!=='core.moduleConfiguration'&&!s.key.startsWith(OLD+'.'))){
  const before=setting.toObject().value,after=rewriteIdentity(before);
  if(!equal(before,after)){await setting.update({value:after});report.settingsUpdated++;}
 }
 const configuration=foundry.utils.deepClone(game.settings.get('core','moduleConfiguration'));
 if(Object.hasOwn(configuration,OLD)){
  if(!Object.hasOwn(configuration,ID))configuration[ID]=configuration[OLD];
  delete configuration[OLD];await game.settings.set('core','moduleConfiguration',configuration);report.settingsUpdated++;
 }
 // Foundry creates the replacement package folder before ready. Remove only
 // the exact legacy folder when no pack or child folder still uses it.
 for(const folder of legacyFolders){
  if(game.packs.some(p=>p.folder?.id===folder.id)||game.folders.some(f=>f.folder?.id===folder.id))continue;
  await folder.delete({deleteSubfolders:false,deleteContents:false});report.emptyLegacyFoldersRemoved.push(folder.id);
 }
 return report;
}

export function migrateIdentity(){
 if(!pending)pending=runMigration().finally(()=>{pending=null;});
 return pending;
}
