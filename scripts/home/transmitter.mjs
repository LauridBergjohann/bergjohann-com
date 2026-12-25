// Millimetres, upright with the screen facing +Z. One shared mesh for both desks.
import { at, box, rod, ring, wire, save, silver } from '../model-making/geometry.mjs';
import { graphic, badge } from '../workshop/graphics.mjs';

const graphite = '#26292e',
	grip = '#14181d',
	rim = '#727985',
	orange = '#f07422';
const display =
	'<rect width="440" height="164" fill="#192c33"/><g fill="#bceff1" font-family="Arial"><text x="20" y="46" font-size="34">HELI 01</text><text x="22" y="125" font-size="68">07:42</text><text x="331" y="44" font-size="30">8.1 V</text></g><path stroke="#59c6bf" stroke-width="8" d="M253 125h44l31-49h89" fill="none"/>';
await graphic('telemetry', 440, 164, display);

// Two feet and a folding steel carrying handle.
for (const s of [-1, 1]) {
	box([s * 67, 5, 0], [34, 10, 57], grip, 4, 'rubber');
	box([s * 34, 127, -22], [16, 18, 24], graphite, 3);
}
wire(
	[
		[-34, 130, -29],
		[-34, 156, -37],
		[-29, 162, -37],
		[29, 162, -37],
		[34, 156, -37],
		[34, 130, -29]
	],
	3.1,
	silver,
	'metal'
);
box([0, 162, -37], [54, 8, 8], grip, 3, 'rubber');
box([0, 71, 0], [171, 132, 48], graphite, 13);
box([0, 78, 22], [167, 121, 12], rim, 5, 'metal');
box([0, 78, 26], [163, 117, 10], graphite, 5);
box([0, 122, 29], [88, 12, 6], grip, 3);
box([0, 122, 32], [44, 1.8, 1.5], orange);
for (const s of [-1, 1]) {
	const x = s * 48;
	at([s * 81, 65, 0], [0, 0, s * 0.085], () => {
		box([0, 0, 0], [29, 112, 58], grip, 11, 'rubber');
		for (let i = 0; i < 6; i++) box([s * 10, i * 6 - 31, 10], [9, 2, 26], graphite, 0.8);
	});
	// Recessed twin gimbals with machined surrounds and knurled stick ends.
	rod([x, 84, 29], [x, 84, 34], 29.5, grip, 'rubber', 32);
	ring([x, 84, 34], 26, 2.4, silver, 'metal');
	ring([x, 84, 34], 22.5, 1.15, orange);
	rod([x, 84, 34], [x, 84, 36], 20.5, '#343c48', 'metal', 32);
	box([x, 84, 36], [14, 37, 2], grip, 1);
	rod([x, 84, 36], [x, 84, 45], 10, graphite, 'metal', 20, 6);
	rod([x, 84, 44], [x, 84, 57], 2.65, silver, 'metal');
	rod([x, 84, 54], [x, 84, 69], 4.6, '#cf5220', 'metal', 16, 6.3);
	for (let i = 0; i < 4; i++) ring([x, 84, 64 + 1.6 * i], 5.9, 0.55, silver);
	for (const [a, b, w, h] of [
		[x, 49, 22, 5],
		[s * 13, 84, 5, 24]
	]) {
		box([a, b, 31], [w, h, 3], grip, 1);
		box([a, b, 33], [8, 8, 4], rim, 1);
	}
	rod([s * 63, 28, 30], [s * 63, 28, 36], 10, rim, 'metal', 20);
	rod([s * 63, 28, 36], [s * 63, 28, 38], 8, grip, 'rubber', 20);
	for (let i = 0; i < 2; i++) {
		const t = s * (42 + 25 * i);
		rod([t, 133, 5], [t, 143, 5], 5.6, silver, 'metal', 8);
		rod([t, 143, 5], [t + s * 3, 161, 9 - 9 * i], 2.15, silver, 'metal', 8);
		rod([t + s * 2, 156, 8 - 7 * i], [t + s * 3, 164, 9 - 9 * i], 3, i ? orange : grip);
	}
}
box([0, 29, 30], [95, 42, 6], grip, 3, 'rubber');
badge('telemetry', 87, 32, (x, y) => [x, 29 + y, 33.3]);
box([0, 105, 32], [12, 7, 3], '#52d7c3', 1);
rod([0, 132, 1], [0, 164, 1], 7, grip, 'rubber');
rod([0, 158, 1], [0, 225, 1], 5, graphite, 'rubber', 14, 3.8);
await save('transmitter', new URL('../../static/assets/home/', import.meta.url), {
	finishes: { metal: [0.67, 0.31], paint: [0.09, 0.39] },
	emissive: { telemetry: [0.3, 0.42, 0.45] }
});
