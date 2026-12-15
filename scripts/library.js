import {migrateIdentity} from './identity.js';
import {getImportStatus,findImported} from './import-status.js';
import {replaceWrenchVan} from './wrench-vehicle.js';
const ID='edgerunners-mission-kit',ENGINE='edgerunners-2070';
// Carpetas en el verde de la paleta Edgerunners (1.5.5); el Core conserva el rojo de RED.
const COLOR='#70b931',LEGACY_COLOR='#8f2738';
const owned=d=>d?.flags?.['mission-kit-source']?.module===ID;
let importing=false;

// Parts the GM can select in the preparation window (multiple selection).
const PARTS=[
 {id:'resumen',label:'Resúmenes y ayudas',hint:'Importa los dos journals: resumen de reglas y guía visual de Night City 2076. Ambos quedan en la subcarpeta Ayudas del sistema, con lectura para los jugadores.'},
 {id:'reglas',label:'Libro de reglas',hint:'Reglas introductorias, conversión a los años 2070, arsenal y tarjetas de referencia.'},
 {id:'manual',label:'Manual del edgerunner',hint:'Night City, jerga, cronología, biografías y glosario.'},
 {id:'pregens',label:'Personajes pregenerados',hint:'Los siete PJ con su equipo. La Humanidad inicial se aplica según el criterio elegido abajo.'},
 {id:'arsenal',label:'Arsenal y hackeos rápidos',hint:'Los 47 objetos del catálogo, listos para dar o vender a los PJ.'},
 {id:'karaoke',label:'Karaoke Night',hint:'Aventura para el DJ, sus PNJ y sus escenas.'},
 {id:'jacket',label:'The Jacket',hint:'Aventura para el DJ, sus PNJ y sus escenas. Contiene spoilers del anime: se recomienda después de Karaoke Night.',spoiler:true}
];
const DEFAULT_PARTS=['resumen','reglas','manual','pregens','arsenal','karaoke'];
const ADVENTURE_ENTRY={karaoke:'karaoke:adventure',jacket:'jacket:reference:setup'};
const WEAPON_DV_PAGE='kit:summary:visual:dv-armas';
// One world folder per adventure for scenes (MK-10); manual order inside each folder.
const SCENE_SECTION={karaoke:['Karaoke Night · Escenas',1],jacket:['The Jacket · Escenas',2],generic:['Escenas comunes',3]};

function sceneGroup(provenance){
 const src=(provenance?.source||'').toLowerCase();
 if(src.includes('/jacket/')||src.includes('individual maps/'))return 'jacket';
 if(src.includes('/karaoke/')||src.includes('karaoke-night-images/'))return 'karaoke';
 return 'generic';
}
function actorGroup(key){return key.startsWith('pc:')?'pregens':key.startsWith('karaoke:')?'karaoke':key.startsWith('jacket:')?'jacket':null;}

async function prepareLoadedWeapons(actor){
 for(const item of actor.items){
  const c=item.flags?.[ENGINE]?.capabilities?.find(c=>c.type==='multi-chamber');
  if(!c||item.flags?.[ENGINE]?.state?.chambers)continue;
  const ammo=actor.items.find(a=>a.type==='ammo'&&item.system.installedItems.list.includes(a.id));
  if(!ammo||!item.system.magazine.value)continue;
  const pick=['type','variety','overrides','ablationValue'];
  const snapshot={id:ammo.id,name:ammo.name,system:Object.fromEntries(pick.map(k=>[k,foundry.utils.deepClone(ammo.system[k])])),flags:foundry.utils.deepClone(ammo.flags?.[ENGINE]??null)};
  await item.setFlag(ENGINE,'state',{chambers:Array.from({length:c.chambers},(_,n)=>n<item.system.magazine.value?foundry.utils.deepClone(snapshot):null),activeChamber:0});
 }
}

async function resolveCreated(collection,data,options={}){
 const before=new Set(collection.map(d=>d.id)),key=data.flags['mission-kit-source'].key;
 const returned=await collection.documentClass.create(data,{keepEmbeddedIds:true,cprIsMigrating:true,...options});
 if(returned)return returned;
 for(let i=0;i<50;i++){
  const candidates=collection.filter(d=>!before.has(d.id)&&owned(d)&&d.flags['mission-kit-source'].key===key);
  if(candidates.length===1)return candidates[0];if(candidates.length>1)throw Error('Importación ambigua: '+data.name);
  await new Promise(r=>setTimeout(r,100));
 }
 throw Error('Foundry no confirmó la creación de '+data.name);
}

async function folder(type,section,parent=null,sort=0){
 const key='folder:'+type+':'+section;
 const current=game.folders.find(f=>f.type===type&&owned(f)&&f.flags['mission-kit-source'].key===key);
 if(current){if(current._source.color===LEGACY_COLOR)await current.update({color:COLOR});return current;}
 return Folder.create({name:section,type,folder:parent?.id??null,color:COLOR,sorting:'m',sort,flags:{'mission-kit-source':{module:ID,key}}});
}

export async function prepareCharacter(actor,policy){
 if(!game.user.isGM||!owned(actor)||actor.type!=='character')throw Error('Se requiere un PJ del Kit y permiso de DJ.');
 const h=actor.flags['mission-kit-source'].humanitySetup;if(!h)return;
 if(!['therapy','creation'].includes(policy))throw Error('Elige la Humanidad inicial.');
 // Creation mode is installation metadata written after import, never a runtime
 // state copied from an active character into the library definition.
 for(const i of actor.items.filter(i=>i.flags?.[ENGINE]?.capabilities?.some(c=>c.type==='neuroport')))
  await i.setFlag(ENGINE,'install',{mode:'creation',at:game.time.worldTime});
 const value=policy==='therapy'?h.maximum:h.afterMeanLoss;
 await actor.update({'system.derivedStats.humanity.max':h.maximum,'system.derivedStats.humanity.value':value,'system.stats.emp.value':Math.max(0,Math.floor(value/10)),'flags.mission-kit-source.humanityPolicy':policy});
 await actor.setMaxHumanity();
 if(actor.system.derivedStats.humanity.max!==h.maximum)throw Error('Revisar el límite de Humanidad de '+actor.name);
}

// 1.5.7 (H02): preparación de un actor recién importado. La marca preparePending se pone al crearlo y se quita al
// terminar; si la importación se interrumpe, el siguiente intento la completa. Una ficha ya preparada (sin la marca),
// aunque se haya editado en partida, no se toca.
async function finishActor(actor,humanity){
 await prepareLoadedWeapons(actor);
 if(actor.type==='character')await prepareCharacter(actor,humanity);
 await actor.update({'flags.mission-kit-source.-=preparePending':null});
}

async function appendWeaponDvPage(journal,original){
 const source=original.pages.find(page=>page.flags?.['mission-kit-source']?.key===WEAPON_DV_PAGE);
 if(!source)throw Error('Falta la página de VD de las armas en el resumen visual.');
 if(journal.pages.some(page=>page.flags?.['mission-kit-source']?.key===WEAPON_DV_PAGE||page.src===source.src))return;
 const data=source.toObject();delete data._id;delete data._stats;
 data.sort=Math.max(data.sort,...journal.pages.map(page=>page.sort+100000));
 await journal.createEmbeddedDocuments('JournalEntryPage',[data]);
}

// Accepts {parts:[...], humanity} (1.1) or the 1.0 form {adventure, includeLibrary, humanity}.
export async function importBundle(options={}){
 let parts=options.parts;const humanity=options.humanity??'creation';
 if(!parts){const adventure=options.adventure??'karaoke';parts=['pregens','arsenal',adventure,...(options.includeLibrary===false?[]:['reglas','manual'])];}
 parts=[...new Set(parts)];
 if(!game.user.isGM)throw Error('Solo el DJ puede preparar la partida.');
 if(importing)throw Error('Hay una importación en curso.');
 if(!parts.length||parts.some(p=>!PARTS.some(x=>x.id===p)))throw Error('Selecciona al menos una parte válida del Kit.');
 if(!['therapy','creation'].includes(humanity))throw Error('Selecciona la Humanidad inicial.');
 if(!game.modules.get(ENGINE)?.active)throw Error('Activa el motor Edgerunners 2070 antes de preparar las fichas.');
 const sel=new Set(parts),adventures=['karaoke','jacket'].filter(a=>sel.has(a));
 importing=true;const report={created:{},preserved:{},parts};const createdScenes=new Set();
 try{
  const specs=[];
  if(sel.has('pregens')||adventures.length)specs.push(['Actor','actores',game.actors]);
  if(sel.has('arsenal'))specs.push(['Item','objetos',game.items]);
  for(const p of ['resumen','inicio','reglas','manual','karaoke','jacket'])if(sel.has(p)||(p==='inicio'&&parts.some(part=>part!=='resumen')))specs.push(['JournalEntry',p,game.journal]);
  if(adventures.length)specs.push(['Scene','escenas',game.scenes]);
  const entries=new Map();
  for(const[type,packName,collection]of specs){
   const pack=game.packs.get(ID+'.'+packName);if(!pack)throw Error('Compendio no disponible: '+packName);
   for(const original of await pack.getDocuments()){
    const provenance=original.flags['mission-kit-source']||{},key=provenance.key;
    if(!key)throw Error('Documento sin procedencia: '+original.name);
    if(type==='Actor'&&!sel.has(actorGroup(key)))continue;
    if(type==='Scene'){const g=sceneGroup(provenance);if(g==='generic'?!adventures.length:!sel.has(g))continue;}
    const previous=findImported(collection,{key,uuid:original.uuid});
    if(previous){
     report.preserved[type]=(report.preserved[type]||0)+1;if(type==='JournalEntry')entries.set(key,previous);
     if(type==='JournalEntry'&&key==='kit:summary:visual')await appendWeaponDvPage(previous,original);
     if(type==='Actor'&&key==='pc:wrench')await replaceWrenchVan(previous,original);
     // 1.5.7 (H02): un actor creado en un intento interrumpido termina aquí su preparación pendiente.
     if(type==='Actor'&&previous.flags?.['mission-kit-source']?.preparePending){await finishActor(previous,humanity);report.completed=(report.completed||0)+1;}
     continue;
    }
    const root=await folder(type,'Edgerunners · Mission Kit');
    const group=type==='Actor'?actorGroup(key):null;
    let targetFolder;
    if(type==='Actor'){
     targetFolder=await folder(type,{pregens:'01 · Pregenerados',karaoke:'02 · Karaoke Night · PNJ',jacket:'03 · The Jacket · PNJ'}[group],root);
     // 1.5.0: dispositivos hackeables de cada aventura en su propia subcarpeta (1.5.1: sin romper la cadena de tipos).
     if(key.includes(':device:'))targetFolder=await folder(type,{karaoke:'Karaoke Night · Dispositivos',jacket:'The Jacket · Dispositivos'}[group],targetFolder);
    }
    else if(type==='Scene'){const[s,o]=SCENE_SECTION[sceneGroup(provenance)];targetFolder=await folder(type,s,root,o);}
    else if(type==='Item'){const sub=original.folder;const base=await folder(type,pack.metadata.label,root);targetFolder=sub?await folder(type,sub.name,base,sub.sort??0):base;}
    else targetFolder=await folder(type,packName==='resumen'?'Ayudas del sistema':pack.metadata.label,root);
    const data=original.toObject();delete data._id;delete data._stats;
    data.folder=targetFolder.id;data.ownership={default:packName==='resumen'?2:0};data.flags['mission-kit-source'].module=ID;data.flags['mission-kit-source'].importedFrom=original.uuid;
    // 1.4.1: las escenas se muestran en la barra de navegación (petición del director), sin activarse.
    if(type==='Scene'){data.active=false;data.navigation=true;data.ownership={default:0};}
    if(type==='Actor')data.flags['mission-kit-source'].preparePending=true;
    const result=await resolveCreated(collection,data);report.created[type]=(report.created[type]||0)+1;if(type==='Scene')createdScenes.add(result.id);
    if(type==='Actor')await finishActor(result,humanity);
    if(type==='JournalEntry')entries.set(key,result);
   }
  }
  // Link imported scenes to their adventure journal; shared scenes go to the first selected adventure.
  const entryFor=a=>entries.get(ADVENTURE_ENTRY[a])??game.journal.find(j=>owned(j)&&j.flags['mission-kit-source'].key===ADVENTURE_ENTRY[a]);
  for(const scene of game.scenes.filter(s=>createdScenes.has(s.id)&&!s.journal)){
   const g=sceneGroup(scene.flags['mission-kit-source']);const a=g==='generic'?adventures[0]:g;
   const entry=a&&sel.has(a)?entryFor(a):null;if(entry)await scene.update({journal:entry.id});
  }
  // Carpetas del Kit que conservan el rojo anterior a 1.5.5: pasan al verde (un color elegido por el DJ no se toca).
  // También la carpeta de compendios del Kit (Foundry la crea una vez desde module.json): se localiza por sus compendios.
  const packFolders=new Set(game.packs.filter(p=>p.metadata.packageName===ID).map(p=>p.folder?.id).filter(Boolean));
  const legacy=game.folders.filter(f=>(owned(f)||packFolders.has(f.id))&&f._source.color===LEGACY_COLOR);
  if(legacy.length)await Folder.updateDocuments(legacy.map(f=>({_id:f.id,color:COLOR})));
  ui.notifications.info('Mission Kit preparado. Se han conservado los documentos que ya existían.');return report;
 }finally{importing=false;}
}

class MissionKitPreparation extends FormApplication{
 static get defaultOptions(){
  return foundry.utils.mergeObject(super.defaultOptions,{id:'mission-kit-preparation',classes:['mission-kit-prep'],title:'Preparar Mission Kit',template:`modules/${ID}/templates/preparation.hbs`,width:540,height:'auto',closeOnSubmit:false,submitOnChange:false,resizable:false});
 }
 async getData(){
  const status=await getImportStatus();
  return{parts:PARTS.map(p=>({...p,...status.parts[p.id],checked:DEFAULT_PARTS.includes(p.id)&&!status.parts[p.id].complete})),showOnStart:game.settings.get(ID,'showOnStart')};
 }
 activateListeners(html){
  super.activateListeners(html);
  html.find('[data-action="all"]').on('click',()=>html.find('input[name^="parts."]').prop('checked',true));
  html.find('[data-action="none"]').on('click',()=>html.find('input[name^="parts."]').prop('checked',false));
  html.find('[data-action="later"]').on('click',async()=>{if(html.find('input[name="hideOnStart"]').prop('checked'))await game.settings.set(ID,'showOnStart',false);this.close();});
 }
 async _updateObject(_event,formData){
  const parts=PARTS.map(p=>p.id).filter(id=>formData['parts.'+id]);
  if(!parts.length){ui.notifications.warn('Marca al menos una parte del Kit para importar.');return;}
  const button=this.element.find('button[type="submit"]').prop('disabled',true).html('<i class="fas fa-spinner fa-spin"></i> Importando…');
  try{
   const report=await importBundle({parts,humanity:formData.humanity});
   await game.settings.set(ID,'showOnStart',false);
   const n=o=>Object.entries(o).map(([k,v])=>`${v} ${k}`).join(', ')||'nada';
   ui.notifications.info(`Mission Kit: creados ${n(report.created)}; conservados ${n(report.preserved)}.`);
   this.close();
  }catch(e){ui.notifications.error(e.message);console.error(ID,e);button.prop('disabled',false).html('<i class="fas fa-file-import"></i> Importar selección');}
 }
}

export function openPreparation(){
 if(!game.user.isGM)return;
 return new MissionKitPreparation().render(true);
}

// Canonical English names are required by RED's role bonuses and "Autofire".
// Translate the rendered labels only; never rename their technical documents.
function displayAliases(sheet,html){
 const document=sheet.actor??sheet.item;if(!owned(document)&&!owned(document?.parent))return;
 const aliases=new Map();
 for(const item of sheet.actor?.items??[sheet.item]){const label=item?.flags?.['mission-kit-source']?.displayName;if(label)aliases.set(item.name,label);}
 const root=html[0]??html;const walker=documentOwner(root).createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode()){if(['SCRIPT','STYLE','TEXTAREA','OPTION'].includes(node.parentElement?.tagName))continue;const text=node.nodeValue.trim();if(aliases.has(text))node.nodeValue=node.nodeValue.replace(text,aliases.get(text));}
}
function documentOwner(root){return root.ownerDocument??document;}
Hooks.on('renderActorSheet',displayAliases);Hooks.on('renderItemSheet',displayAliases);
Hooks.on('getActorSheetHeaderButtons',(sheet,buttons)=>{
 const a=sheet.actor;if(!game.user.isGM||a.pack||!owned(a)||a.type!=='character'||a.flags['mission-kit-source'].humanityPolicy)return;
 buttons.unshift({label:'Preparar PJ',class:'mission-kit-character',icon:'fas fa-user-check',onclick:()=>new Dialog({title:'Humanidad inicial · '+a.name,content:'<p>El folio no indica Humanidad. Elige la adaptación inicial antes de jugar.</p>',buttons:{therapy:{label:'Terapia previa',callback:()=>prepareCharacter(a,'therapy')},creation:{label:'Pérdidas medias',callback:()=>prepareCharacter(a,'creation')}},default:'creation'}).render(true)});
});
Hooks.on('renderSettings',(_app,html)=>{
 if(!game.user.isGM)return;const root=html[0]??html;if(root.querySelector('[data-mission-kit-prepare]'))return;
 const button=document.createElement('button');button.dataset.missionKitPrepare='true';button.innerHTML='<i class="fas fa-book-open"></i> Preparar Mission Kit';button.addEventListener('click',openPreparation);root.querySelector('#settings-game')?.append(button);
});
Hooks.once('init',()=>{
 game.settings.register(ID,'showOnStart',{name:'Mostrar el selector de importación al iniciar',hint:'Abre al DJ la ventana «Preparar Mission Kit» al cargar el mundo. Se desmarca al importar o al pedir que no vuelva a mostrarse, y se vuelve a marcar si se desactiva el módulo.',scope:'world',config:true,type:Boolean,default:true});
 // 1.4.1: marca interna del ajuste único de navegación de las escenas ya importadas (no visible).
 game.settings.register(ID,'sceneNavigation141',{scope:'world',config:false,type:Boolean,default:false});
 game.settings.registerMenu(ID,'preparation',{name:'Preparar Mission Kit',label:'Abrir el selector de importación',hint:'Elige qué partes del Kit importar al mundo: manuales, aventuras, pregenerados y arsenal. Admite varias a la vez.',icon:'fas fa-book-open',type:MissionKitPreparation,restricted:true});
});
Hooks.once('ready',async()=>{
 if(game.user.isGM&&game.user===game.users.activeGM)await migrateIdentity();
 // 1.4.1, una sola vez por mundo: las escenas del Kit ya importadas pasan a mostrarse en la barra de navegación.
 // Solo se cambia esa opción; el resto de cada escena se conserva.
 if(game.user.isGM&&game.user===game.users.activeGM&&!game.settings.get(ID,'sceneNavigation141')){
  const updates=game.scenes.filter(s=>owned(s)&&!s.navigation).map(s=>({_id:s.id,navigation:true}));
  if(updates.length)await Scene.updateDocuments(updates);
  await game.settings.set(ID,'sceneNavigation141',true);
  if(updates.length)ui.notifications.info('Mission Kit 1.4.1: '+(updates.length===1?'1 escena del Kit se muestra':updates.length+' escenas del Kit se muestran')+' ahora en la barra de navegación.');
 }
 game.modules.get(ID).api=Object.freeze({openPreparation,importBundle,prepareCharacter,parts:PARTS.map(p=>p.id),getImportStatus,migrateIdentity});
 if(game.user.isGM&&game.user===game.users.activeGM&&game.settings.get(ID,'showOnStart'))openPreparation();
});
// When the GM disables the module, ask again on the next activation.
Hooks.on('updateSetting',setting=>{
 if(setting.key!=='core.moduleConfiguration'||game.user!==game.users.activeGM)return;
 if(game.settings.get('core','moduleConfiguration')?.[ID]===false)game.settings.set(ID,'showOnStart',true);
});
// Manual drag/import from the compendium; the preparation window already does this itself.
Hooks.on('createActor',(actor,_options,userId)=>{if(!importing&&game.user.id===userId&&!actor.pack&&owned(actor))prepareLoadedWeapons(actor).catch(e=>console.error(ID,e));});
