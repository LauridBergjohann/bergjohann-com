import { PlaneGeometry } from 'three';
import { add, at, box, contact, rod, silver, steel, wire } from '../model-making/geometry.mjs';
import { graphic } from './graphics.mjs';

const blue = '#1b86d2',
	edge = '#4da2db',
	dark = '#1f2932',
	safety = '#efb22f';

// The two carriages sit on their lower stops. Front and rear arms have
// different lengths and a rubber saddle on a threaded spindle.
function arm(side, end) {
	const length = end > 0 ? 1160 : 975;
	const p = [side * 1410, 112, end * 124];
	at(p, [0, side * end * 0.83, 0], () => {
		// Local +X points to the right. Extend inwards from either column.
		box([-side * 333, 0, 0], [733, 102, 150], blue, 9);
		box([-side * 705, 0, 0], [75, 111, 158], edge, 4);
		box([-side * ((length + 706) / 2), 0, 0], [length - 695, 71, 112], steel, 5, 'alloy');
		box([-side * (length - 64), 0, 0], [194, 83, 145], safety, 7);
		rod([-side * length, 0, 0], [-side * length, 68, 0], 32, silver, 'alloy', 10);
		rod([-side * length, 68, 0], [-side * length, 93, 0], 78, dark, 'rubber');
		rod([0, -66, 0], [0, 78, 0], 48, steel, 'alloy', 12);
		rod([0, 72, 0], [0, 82, 0], 31, dark, 'paint', 6);
		at([0, -112, 0], [0, 0, 0], () => contact((-side * length) / 2, 0, length + 380, 440));
	});
}
function column(side) {
	const x = side * 1665;
	contact(x, 0, 1300, 1230);
	box([x, 19, 0], [570, 38, 690], blue, 8);
	for (const dx of [-231, 231])
		for (const z of [-288, 0, 288]) {
			rod([x + dx, 35, z], [x + dx, 52, z], 27, steel, 'alloy', 6);
			rod([x + dx, 52, z], [x + dx, 63, z], 12, silver, 'alloy', 8);
		}
	box([x, 1765, 0], [240, 3470, 372], blue, 10);
	box([x, 3488, 0], [257, 48, 387], dark, 5);
	box([x, 333, 0], [265, 603, 415], blue, 5);
	box([x - side * 123, 1890, 0], [15, 3120, 232], dark);
	for (const s of [-1, 1]) {
		box([x - side * 132, 1895, s * 128], [28, 3140, 34], steel, 0, 'alloy');
		box([x + side * 94, 2025, s * 187], [18, 2860, 8], edge);
		box([x - side * 123, 363, s * 213], [270, 476, 56], blue);
		box([x - side * 193, 153, s * 192], [280, 68, 114], steel);
	}
	box([x - side * 182, 436, 0], [117, 548, 379], blue, 8);
	box([x - side * 247, 542, 0], [27, 141, 285], dark);
	for (const y of [352, 413]) box([x - side * 247, y, 0], [14, 32, 365], safety);
	// Stainless protective strip, inspection label and a vertical work light.
	box([x, 2090, 190], [155, 2700, 12], steel, 0, 'alloy');
	box([x, 2120, 197], [137, 1890, 12], dark);
	box([x, 2120, 204], [54, 1830, 5], '#b7c8ce', 0, 'lens');
	const plate = new PlaneGeometry(178, 242).translate(x, 3274, 199);
	const uv = plate.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
	add(plate, '#ffffff', 'capacity');
	for (const end of [-1, 1]) arm(side, end);
}
export async function lift() {
	await graphic(
		'capacity',
		178,
		242,
		'<rect width="178" height="242" rx="6" fill="#ecf1f3"/><path d="M10 55H168 M10 133H168" stroke="#1a4160" stroke-width="8"/><text x="12" y="41" font-size="33" fill="#15222c">MAX.</text><text x="10" y="113" font-size="47" fill="#15222c">3,5 t</text><path d="M89 146L130 224H48Z" fill="#f3b12b" stroke="#242626" stroke-width="6"/><text x="81" y="211" font-size="46">!</text>'
	);
	at([5300, 0, -8140], [0, 0.21, 0], () => {
		for (const s of [-1, 1]) column(s);
		// Low drive-over cable cover. The space above the car stays open.
		box([0, 15, 0], [2850, 30, 360], dark, 6);
		for (const s of [-1, 1]) box([0, 31, s * 150], [2790, 3, 14], safety);
		box([1846, 1430, 0], [176, 445, 312], '#c3ccd1', 9);
		box([1848, 1430, 160], [150, 413, 19], dark, 6);
		for (const [y, color] of [
			[1555, '#55bc87'],
			[1450, '#e1e6e8'],
			[1321, '#da352b']
		]) {
			rod([1848, y, 170], [1848, y, 202], 41, y === 1321 ? safety : steel);
			rod([1848, y, 202], [1848, y, 222], 31, color);
		}
		rod([1848, 655, 0], [1848, 1155, 0], 93, '#c7cdd0');
		rod([1848, 1096, 0], [1848, 1168, 0], 103, dark);
		wire(
			[
				[1895, 1220, 0],
				[1946, 1124, 0],
				[1938, 852, 0],
				[1832, 718, 0],
				[1794, 650, 0]
			],
			15,
			dark,
			'rubber',
			true
		);
		wire(
			[
				[1834, 1640, 0],
				[1840, 1846, 0],
				[1815, 1928, 0],
				[1792, 1960, 0],
				[1790, 3474, 0]
			],
			12,
			dark
		);
		// Power feed routed vertically, clear of the track and moving arms.
		rod([1790, 3460, 0], [1790, 5850, 0], 13, dark);
		rod([1790, 5850, 0], [1790, 5850, -2020], 13, dark);
	});
}
