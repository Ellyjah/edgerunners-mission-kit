const SOURCE = 'mission-kit-source';
const VEHICLE_KEY = 'pc:wrench:vehicle:nomad-v';
const ORIGINAL_VAN_KEY = 'pc:wrench:Villefort Columbus V340-F Freight:0';
const DRAFT_VEHICLE_IMG = 'systems/cyberpunk-red-core/icons/compendium/default/Default_Vehicle.svg';

function isNomadVehicle(item) {
 return item?.type === 'vehicle' && item.flags?.[SOURCE]?.key === VEHICLE_KEY;
}

export async function replaceWrenchVan(actor, original) {
 const provenance = actor.flags?.[SOURCE];
 if (provenance?.nomadVehicleReplacedVan) return;
 const vehicle = original.items.find(isNomadVehicle);
 if (!vehicle) throw Error('El compendio de Wrench no contiene el Nomad V.');

 const existing = actor.items.find(isNomadVehicle);
 if (!existing && !provenance?.nomadVehicleGranted) {
  const data = vehicle.toObject();
  delete data._id;
  delete data._stats;
  await actor.createEmbeddedDocuments('Item', [data], {cprIsMigrating: true});
 } else if (existing?.img === DRAFT_VEHICLE_IMG) {
  await existing.update({img: vehicle.img});
 }

 const originalVans = actor.items.filter(item => item.flags?.[SOURCE]?.key === ORIGINAL_VAN_KEY);
 if (originalVans.length) {
  await actor.deleteEmbeddedDocuments('Item', originalVans.map(item => item.id));
 }
 await actor.update({[`flags.${SOURCE}.nomadVehicleReplacedVan`]: true});
}

Hooks.on('dropCanvasData', (board, data) => {
 if (!game.user.isGM || !board.scene || data.type !== 'Item' || !data.uuid) return;
 if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) return;

 const vehicle = fromUuidSync(data.uuid);
 if (!isNomadVehicle(vehicle)) return;

 const grid = board.scene.grid.size;
 const width = 3 * grid;
 const height = 6 * grid;
 const position = board.grid.getSnappedPoint(
  {x: data.x - width / 2, y: data.y - height / 2},
  {mode: CONST.GRID_SNAPPING_MODES.VERTEX},
 );
 void board.scene.createEmbeddedDocuments('Tile', [{
  x: position.x,
  y: position.y,
  width,
  height,
  texture: {src: vehicle.img},
 }]).catch(error => {
  ui.notifications.error('No se pudo colocar el Nomad V en la escena.');
  console.error(error);
 });
 return false;
});
