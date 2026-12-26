// Spektrum iX12. Millimetres, upright with the screen facing +Z.
// Keep the transmitter in one shared local frame for both shelves.
import * as T from 'three';
import { add, at, box, rod, ring, wire, save, silver } from '../model-making/geometry.mjs';
import { graphic, badge } from '../workshop/graphics.mjs';

const graphite = '#343537',
	grip = '#1c1c1e',
	recess = '#101113',
	trim = '#525355';
const edge = '#8b9094';

await graphic(
	'ix',
	460,
	216,
	`
<rect width="460" height="216" rx="14" fill="#0b0c0d"/>
<path fill="#fff" d="M22 84l34-16v109H22zM64 65h40l31 33 32-33h41l-52 54 54 58h-43l-32-36-32 36H62l54-58z"/>
<path fill="#ff8818" d="M22 55h34L22 72zM200 45l39-20h35v152h-36V62l-16 8zM293 72V55Q293 25 326 25h75Q436 25 436 60v20q0 23-26 31l-80 22v10h106v34H293v-48q0-22 26-29l74-21q7-2 7-10t-9-9h-56q-6 0-6 12z"/>
`
);
await graphic(
	'telemetry',
	640,
	350,
	`
<rect width="640" height="350" fill="#e1e4e6"/>
<path fill="#25272b" d="M0 0h640v46H0zM0 194h201v100H0z"/>
<path fill="#fafafa" d="M204 48h436v40H204zM0 298h640v52H0zM204 90h200v204H204z"/>
<path stroke="#b7bec4" stroke-width="3" d="M204 190h436M211 294v56M426 294v56"/>
<rect fill="#ec7521" x="9" y="207" width="79" height="38"/>
<g fill="white" font-size="21"><text x="12" y="31">HELI 01</text><text x="257" y="31">07:42:13</text><text x="460" y="31">87%   3.9 V</text><text x="21" y="234">BIND</text><text x="97" y="234">Thr: 0</text><text x="29" y="279">iX12 Pilot</text></g>
<path stroke="#272b31" stroke-width="5" d="M19 97h163M94 97v27M86 147L17 117m4 10-9-28M79 171h95"/>
<path fill="#505862" d="M66 135l53-20 41 14 15 24H95z"/><path fill="#ed7223" d="M95 134h66l15 19h-44z"/>
<g fill="#292d31" font-size="20"><text x="223" y="116">Trim</text><text x="426" y="116">Timer 1</text><text x="426" y="220">Timer 2</text><text x="475" y="165" font-size="42">4:29</text><text x="475" y="269" font-size="42">1:32</text></g>
<path stroke="#55595d" stroke-width="5" d="M237 139v116m132 0V139M271 240h70M271 157h70"/>
<path fill="#191a1c" d="M227 187h20v18h-20zM359 187h20v18h-20zM296 148h20v18h-20zM296 231h20v18h-20z"/>
<g fill="#bf5414" font-size="21"><text x="218" y="76">Dashboard</text><text x="39" y="332">Model Adjust</text><text x="252" y="332">Model Setup</text><text x="447" y="332">System Settings</text></g>
`
);

// Moulded front and rear shells share a curved perimeter and a recessed seam.
function mould(shape, front, depth, bevel, color, material = 'paint') {
	const g = new T.ExtrudeGeometry(shape, {
		depth: depth - 2 * bevel,
		bevelSize: bevel,
		bevelThickness: bevel,
		bevelSegments: 3,
		curveSegments: 6
	});
	add(g.translate(0, 0, front - depth + bevel), color, material);
}
const outline = new T.Shape();
outline
	.moveTo(-66, 8)
	.quadraticCurveTo(-81, 7, -85, 32)
	.bezierCurveTo(-94, 95, -94, 131, -79, 148)
	.quadraticCurveTo(0, 181, 79, 148)
	.bezierCurveTo(94, 131, 94, 95, 85, 32)
	.quadraticCurveTo(81, 7, 66, 8)
	.quadraticCurveTo(0, 13, -66, 8);
mould(outline, -1, 36, 6, grip, 'rubber');
mould(outline, 3, 5, 1, recess);
mould(outline, 29, 25, 5, graphite);
wire(
	[
		[-56, 144, -23],
		[-53, 172, -29],
		[53, 172, -29],
		[56, 144, -23]
	],
	3,
	trim,
	'metal'
);
box([0, 172, -29], [82, 8, 8], grip, 3, 'rubber');
const crown = new T.Shape();
crown
	.moveTo(-35, 136)
	.lineTo(-18, 176)
	.lineTo(18, 176)
	.lineTo(35, 136)
	.quadraticCurveTo(0, 127, -35, 136);
mould(crown, 33, 45, 3, graphite);
box([0, 151, 33], [50, 24, 3], recess, 1.4);
badge('ix', 46, 21.6, (x, y) => [x, 151 + y, 34.65]);
box([0, 177, 1], [31, 16, 30], grip, 5);
rod([0, 178, 1], [0, 260, 1], 9, grip, 'rubber', 12, 3);
for (let i = 0; i < 5; i++) {
	const h = [9, 8, 10, 14, 10][i];
	box([(i - 2) * 3.6, 119 + h / 2, 29.8], [2, h, 2], '#ff8b23', 0.6, 'light');
}
rod([0, 102, 29], [0, 102, 31], 7, grip);
ring([0, 102, 31], 3.7, 0.65, edge, 'metal', 2.1, 5.2);
box([0, 105, 31], [1.3, 5, 1.2], edge);
for (const s of [-1, 1]) {
	const x = s * 53;
	box([s * 65, 5, 0], [32, 10, 56], grip, 4, 'rubber');
	at([s * 76, 45, 5], [0, 0, -s * 0.105], () => {
		box([0, 0, 0], [29, 84, 55], grip, 10, 'rubber');
		for (let i = 0; i < 4; i++) box([-s * 8, -23 + 3 * i, 32.5], [10, 1.3, 1.6], recess);
	});
	// Recesses, centre drums, calibrated edges and machined stick tips.
	rod([x, 102, 28], [x, 102, 31], 34.5, grip, 'rubber', 40);
	ring([x, 102, 31], 31, 2.4, trim);
	rod([x, 102, 31], [x, 102, 32], 29, recess, 'rubber', 40);
	rod([x - 17, 102, 28], [x + 17, 102, 28], 13, '#27292c', 'paint', 24);
	for (const sign of [-1, 1]) {
		box([x + sign * 18, 102, 33], [6, 26, 6], grip, 2);
		for (let i = -3; i <= 3; i++)
			box([x + sign * 18, 102 + 3 * i, 36], [i === 0 ? 5 : 2, 0.7, 0.7], silver);
	}
	rod([x, 102, 39], [x, 102, 48], 8, grip, 'metal', 16, 4);
	rod([x, 102, 48], [x, 102, 65], 2.55, silver, 'metal');
	rod([x, 102, 56], [x, 102, 68], 3.8, edge, 'metal', 16, 4.7);
	for (let i = 0; i < 3; i++) ring([x, 102, 59 + 3.7 * i], 4.15, 0.5, silver);
	rod([x, 102, 68], [x, 102, 68.6], 2, grip);
	for (const [a, b, w, h] of [
		[x, 65, 21, 6],
		[s * 15, 96, 6, 20]
	]) {
		box([a, b, 29.4], [w, h, 2], recess, 1);
		box([a, b, 31], [6, 6, 4], silver, 1, 'metal');
	}
	for (const v of [-1, 1])
		for (const u of [-1, 1]) {
			const a = x + u * 26,
				b = 102 + v * 26;
			rod([a, b, 29], [a, b, 31], 2.6, recess, 'metal', 10);
			rod([a, b, 31], [a, b, 31.5], 1.2, trim, 'metal', 6);
		}
	at([s * 58, 145, 27], [0, 0, -s * 0.25], () => {
		box([0, 0, 0], [49, 16, 7], recess, 3);
		for (const u of [-1, 1]) {
			const j = u * 10;
			rod([j, 0, 3], [j, 0, 6], 5.4, silver, 'metal', 8);
			rod([j, 0, 6], [j, 4, 19], 1.8, silver, 'metal', 10);
			for (let i = -1; i <= 1; i++) box([j + 7, i * 4, 4], [2, 1, 1], silver);
			rod([j, 6, -29], [j, 16, -29], 4.6, silver, 'metal', 8);
			rod([j, 16, -29], [j, 32, -26], 1.6, silver, 'metal', 8);
			rod([j, 25, -27], [j, 34, -26], 2.4, u === s ? grip : silver);
		}
	});
	rod([s * 40, 158, -6], [s * 41, 174, -6], 6, grip, 'rubber', 12);
}
box([0, 35, 29], [99, 53, 6], recess, 2.7, 'rubber');
badge('telemetry', 88, 48, (x, y) => [x, 35 + y, 32.2]);
await save('transmitter', new URL('../../static/assets/home/', import.meta.url), {
	finishes: { metal: [0.63, 0.32], paint: [0.09, 0.42] },
	emissive: { telemetry: [0.41, 0.4, 0.39], ix: [0.22, 0.19, 0.15], light: [0.86, 0.19, 0.012] }
});
