// Run from the spatial-elements checkout with the unzipped, privately held OBJ folder:
// Include indicator.png, rear.png and westfalia.png beside the OBJ.
// node ../bergjohann-com/scripts/workshop/build.mjs /path/to/obj-folder
import { floor } from './floor.mjs';
import { camper } from './camper.mjs';
import { garage, cart } from './garage.mjs';
import { chest, chestGraphics } from './tools.mjs';
import { save } from '../model-making/geometry.mjs';
import { body } from './body.mjs';
import { roof } from './roof.mjs';
import { exterior } from './exterior.mjs';
const out = new URL('../../static/assets/workshop/', import.meta.url);
if (process.argv[2]) {
	await body(process.argv[2]);
	await camper();
	await roof(process.argv[2]);
	await exterior();
	await save('california', out);
}
await floor(out);
const spots = await garage();
await save('garage', out, { spots, gain: 0.21 });
cart();
await save('cart', out);
await chestGraphics();
chest();
await save('toolbox', out);
