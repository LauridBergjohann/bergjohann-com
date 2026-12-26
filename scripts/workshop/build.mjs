// Run from the spatial-elements checkout with the unzipped, privately held OBJ folder:
// Include indicator.png, rear.png and westfalia.png beside the OBJ.
// node ../bergjohann-com/scripts/workshop/build.mjs /path/to/obj-folder
import { optimiseSolids } from './optimise.mjs';
import { bakePendants } from './pendants.mjs';
import { reflections } from './reflections.mjs';
import { shadows } from './shadows.mjs';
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
	// Same enamel, seals and glass on the desktop miniature and in the bay.
	await save('california', out, {
		async bake(doc) {
			await optimiseSolids(doc);
			// A slightly warmer, less reflective gelcoat than the painted metal below.
			doc
				.getRoot()
				.listMaterials()
				.find((material) => material.getName() === 'gelcoat')
				.setBaseColorFactor([0.845, 0.83, 0.78, 1]);
		},
		finishes: {
			enamel: [0, 0.13],
			gelcoat: [0, 0.46],
			trim: [0, 0.53],
			rubber: [0, 0.79],
			clear: [0, 0.095, 0.41],
			smoked: [0, 0.125, 0.88]
		}
	});
}
await reflections(out);
await floor(out);
const { spots, pendants } = await garage();
await save('garage', out, {
	spots,
	gain: 0.21,
	async bake(doc) {
		await optimiseSolids(doc, true);
		await bakePendants(pendants)(doc);
	},
	unlit: ['contact', 'pool', 'plaster', 'glazing', 'lens', 'paint', 'drawers', 'capacity'],
	cull: [
		'paint',
		'rubber',
		'wood',
		'alloy',
		'enamel',
		'lens',
		'metal',
		'light',
		'pool',
		'contact',
		'plaster',
		'glazing',
		'drawers',
		'capacity',
		'pegboard'
	]
});
cart();
await save('cart', out, {
	finishes: { enamel: [0, 0.32], metal: [0.77, 0.36], alloy: [0.58, 0.37] }
});
await chestGraphics();
chest();
await save('toolbox', out);
await shadows(out);
