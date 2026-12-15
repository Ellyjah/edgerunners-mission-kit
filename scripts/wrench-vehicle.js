const SOURCE = 'mission-kit-source';
const VEHICLE_KEY = 'pc:wrench:vehicle:nomad-v';
const GRANT_FLAG = 'nomadVehicleGranted';

function isNomadVehicle(item) {
 return item?.type === 'vehicle' && item.flags?.[SOURCE]?.key === VEHICLE_KEY;
}

export async function grantWrenchVehicle(actor, original) {
 if (actor.flags?.[SOURCE]?.[GRANT_FLAG]) return;
 const vehicle = original.items.find(isNomadVehicle);
 if (!vehicle) throw Error('El compendio de Wrench no contiene el Nomad V.');

 if (!actor.items.some(isNomadVehicle)) {
  const data = vehicle.toObject();
  delete data._id;
  delete data._stats;
  await actor.createEmbeddedDocuments('Item', [data], {cprIsMigrating: true});
 }
 await actor.update({[`flags.${SOURCE}.${GRANT_FLAG}`]: true});
}

Hooks.on('dropCanvasData', (board, data) => {
 if (!game.user.isGM || !board.scene || data.type !== 'Item' || !data.uuid) return;
 if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) return;

 const vehicle = fromUuidSync(data.uuid);
 if (!isNomadVehicle(vehicle)) return;

 const grid = board.scene.grid.size;
 const width = 2 * grid;
 const height = 4 * grid;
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
