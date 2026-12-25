import { save } from './geometry.mjs';
import { truck } from './peterbilt.mjs';
import { train } from './virm.mjs';
import { boat } from './runabout.mjs';
import { studio, lamp } from './studio.mjs';
for (const [id, draw] of Object.entries({ truck, train, boat, studio, lamp })) {
	if (process.argv[2] && id !== process.argv[2]) continue;
	await draw();
	if (id === 'studio' || id === 'lamp') {
		await save(id, undefined, {
			unlit: ['contact'],
			cull: ['paint', 'rubber', 'wood', 'grip', 'label', 'satin', 'metal', 'bottle'],
			finishes: {
				cutting: [0, 0.95],
				satin: [0.78, 0.39],
				bottle: [0, 0.33, 0.92],
				label: [0, 0.88],
				grip: [0, 0.73],
				lacquer: [0, 0.24],
				metal: [0.82, 0.31]
			},
			emissive: { light: [1.55, 1.08, 0.56] }
		});
	} else await save(id);
}
