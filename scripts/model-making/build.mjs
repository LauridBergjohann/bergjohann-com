import { save } from './geometry.mjs';
import { truck } from './peterbilt.mjs';
import { train } from './virm.mjs';
import { boat } from './runabout.mjs';
import { studio, lamp } from './studio.mjs';
for (const [id, draw] of Object.entries({ truck, train, boat, studio, lamp })) {
	if (process.argv[2] && id !== process.argv[2]) continue;
	draw();
	await save(id);
}
