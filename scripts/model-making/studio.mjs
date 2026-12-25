import { box, contact, rod, wire, at, steel, silver, ivory, black } from './geometry.mjs';
const oak = '#cb915b',
	edge = '#926142',
	coal = '#293741',
	petrol = '#244956',
	yellow = '#ffc039',
	orange = '#df5435',
	mint = '#65b8ac';
function bins(cx, y, cols, rows) {
	box([cx, y, -371], [cols * 68 + 12, rows * 43 + 10, 118], coal, 3);
	for (let j = 0; j < rows; j++)
		for (let i = 0; i < cols; i++) {
			const x = cx + 68 * (i - (cols - 1) / 2),
				h = y + 43 * (j - (rows - 1) / 2);
			const z = i === 1 && j === 1 ? -276 : -309;
			box(
				[x, h, z - 40],
				[64, 39, 88],
				['#788488', '#65747c', '#8c938f', '#768089'][(j * 3 + i) % 4],
				2
			);
			box([x, h + 11, z + 6], [61, 9, 6], '#bec6c4', 1);
			box([x, h - 2, z + 5], [36, 9, 1], ivory);
			for (let k = 0; k < 8; k++)
				box([x - 13 + k * 2.6, h - 2, z + 6], [1.6, 2 + ((k + i) % 3), 0.5], coal);
		}
}
function peg(cx, y, w, h) {
	box([cx, y, -424], [w, h, 16], coal, 4);
	box([cx, y, -415], [w - 12, h - 12, 3], '#43535c', 1);
	for (let i = 18; i < w - 10; i += 19)
		for (let j = 18; j < h - 10; j += 19)
			rod(
				[cx - w / 2 + i, y - h / 2 + j, -414],
				[cx - w / 2 + i, y - h / 2 + j, -412],
				2.65,
				'#16242b',
				'rubber',
				7
			);
}
function drivers(x, y, n) {
	box([x + (n - 1) * 16, y, -385], [n * 32 + 10, 12, 39], black, 1);
	for (let j = 0; j < n; j++) {
		const u = x + j * 32,
			h = y + 55 + (j % 3) * 13,
			c = [yellow, orange, mint, yellow][j % 4];
		rod([u, y - 70 - (j % 2) * 34, -385], [u, y + 20, -385], 3, silver, 'metal');
		rod([u, y + 4, -385], [u, h, -385], 9, black, 'rubber', 16, 13);
		rod([u, y + 11, -385], [u, h - 6, -385], 10, c, 'paint', 16, 13);
		rod([u, h - 4, -385], [u, h + 4, -385], 12, black, 'rubber');
		box([u, (h + y) / 2 + 4, -374], [9, h - y - 21, 4], black, 2);
	}
}
function pliers(x, y, c) {
	for (const s of [-1, 1]) {
		wire(
			[
				[x + 14 * s, y + 45, -381],
				[x + 10 * s, y + 19, -381],
				[x, y, -381],
				[x - 17 * s, y - 30, -381],
				[x - 19 * s, y - 89, -381]
			],
			5,
			steel,
			'metal',
			true
		);
		wire(
			[
				[x - 12 * s, y - 14, -381],
				[x - 22 * s, y - 52, -381],
				[x - 19 * s, y - 98, -381]
			],
			8,
			c,
			'rubber',
			true
		);
		rod([x + 21 * s, y + 9, -414], [x + 21 * s, y + 9, -364], 2, silver, 'metal');
	}
	rod([x, y, -390], [x, y, -372], 11, hardware, 'metal');
	rod([x, y, -373], [x, y, -371], 5, coal);
}
function spool(x, y, z, c) {
	rod([x - 21, y, z], [x + 21, y, z], 26, c);
	for (let k = -18; k < 21; k += 3) rod([x + k, y, z], [x + k + 1, y, z], 26.6, c);
	for (const d of [-22, 22])
		rod([x + d - 1.6, y, z], [x + d + 1.6, y, z], 35, '#253040', 'paint', 32);
}
function solder() {
	box([-323, 34, -125], [109, 68, 95], coal, 6);
	box([-323, 61, -125], [108, 17, 94], mint, 4);
	box([-323, 37, -76], [93, 45, 6], black, 3);
	box([-339, 43, -72], [46, 17, 3], '#93bab1', 1, 'lens');
	rod([-292, 36, -74], [-292, 36, -64], 12, steel, 'metal', 22);
	rod([-309, 22, -74], [-309, 22, -70], 3, '#fdac36');
	wire(
		[
			[-339, 28, -71],
			[-351, 3, -24],
			[-436, 4, 43],
			[-384, 8, 97],
			[-277, 58, 27],
			[-222, 97, -81]
		],
		4,
		black,
		'rubber',
		true
	);
	box([-222, 6, -129], [63, 12, 116], coal, 4);
	box([-222, 18, -155], [25, 16, 24], black, 2);
	box([-222, 13, -100], [47, 4, 42], yellow, 2);
	at([-222, 17, -169], [0.83, 0, 0], () => {
		rod([0, 0, 0], [0, 46, 0], 14, black);
		for (let i = 0; i < 10; i++) rod([0, i * 5, 0], [0, i * 5 + 2, 0], 16, silver, 'metal', 24);
		rod([0, 46, 0], [0, 108, 0], 8, mint);
		rod([0, 92, 0], [0, 119, 0], 8, black);
	});
}
function glue(x, z, c) {
	rod([x, 0, z], [x, 60, z], 19, ivory, 'paint', 24);
	rod([x, 12, z], [x, 52, z], 19.5, c, 'paint', 24);
	rod([x, 60, z], [x, 70, z], 19, ivory, 'paint', 24, 10);
	rod([x, 70, z], [x, 83, z], 12, orange);
	rod([x, 83, z], [x, 116, z], 7, ivory, 'paint', 16, 1.8);
}
function mat() {
	box([132, 1, -17], [530, 2, 318], '#205965', 1);
	for (const s of [-1, 1]) {
		const rule = (i) => (i % 5 === 0 ? '#84b4aa' : '#528789');
		for (let i = 0; i < 26; i++) {
			const x = 132 + s * i * 10;
			box([x, 2.2, -17], [i % 5 === 0 ? 0.8 : 0.42, 0.2, 300], rule(i));
			box([x, 2.2, 137], [0.65, 0.2, 4], ivory);
		}
		for (let i = 1; i <= 15; i++)
			box([132, 2.2, -17 + s * i * 10], [500, 0.2, i % 5 === 0 ? 0.8 : 0.42], rule(i));
		wire(
			[
				[-118, 2.4, -17 + s * 150],
				[182, 2.4, -17 - s * 150]
			],
			0.32,
			'#70a09c'
		);
	}
	box([132, 2.2, -17], [500, 0.2, 0.9], '#84b4aa');
}
function benchTools() {
	// Steel rule with millimetre ticks and two precision drivers.
	at([-432, 1, 152], [0, -0.13, 0], () => {
		box([0, 0, 0], [214, 1.8, 24], silver, 0.7, 'metal');
		for (let i = 0; i <= 200; i++) {
			const h = i % 10 === 0 ? 10 : i % 5 === 0 ? 6 : 3;
			box([i - 102, 1, 12 - h / 2], [0.35, 0.2, h], black);
		}
		rod([100, 0, 0], [100, 1.2, 0], 3, coal);
	});
	for (let i = 0; i < 2; i++)
		at([465 + i * 32, 9, 106], [0, -1.34 + 0.16 * i, 0], () => {
			rod([-86, 0, 0], [-10, 0, 0], 2.2, silver, 'metal');
			rod([-10, 0, 0], [66, 0, 0], 8, coal, 'rubber');
			rod([-12, 0, 0], [1, 0, 0], 8, yellow);
			rod([59, 0, 0], [70, 0, 0], 9, yellow);
			for (let j = 0; j < 4; j++) rod([j * 3 + 33, 0, 0], [j * 3 + 34, 0, 0], 8.4, black);
		});
}
export function studio() {
	box([0, 450, -454], [4100, 1500, 30], '#e9dfcf', 0, 'wood');
	box([0, 17, -423], [2600, 34, 32], edge, 1);
	// Laminated shelf and triangular brackets
	box([0, 224, -317], [820, 22, 242], oak, 3, 'wood');
	for (let i = 0; i < 7; i++)
		box([0, 215 + i * 2.8, -195.8], [814, 0.75, 0.35], i % 2 ? edge : '#efc28b');
	for (const x of [-354, 354]) {
		box([x, 151, -425], [25, 137, 19], coal, 2);
		box([x, 208, -328], [25, 10, 208], coal, 1);
		wire(
			[
				[x, 94, -420],
				[x, 206, -247]
			],
			6,
			steel,
			'metal'
		);
	}
	bins(-586, 288, 5, 9);
	bins(604, 111, 5, 5);
	peg(609, 409, 378, 350);
	drivers(467, 443, 5);
	pliers(694, 437, orange);
	pliers(629, 425, mint);
	peg(0, 118, 670, 178);
	drivers(-61, 110, 5);
	for (let i = 0; i < 2; i++) pliers(147 + i * 62, 132, i ? orange : '#1e242e');
	rod([-315, 132, -372], [-92, 132, -372], 4, silver, 'metal');
	for (let i = 0; i < 4; i++) spool(-282 + i * 50, 132, -372, [orange, steel, yellow, black][i]);
	for (const x of [-310, -95]) rod([x, 132, -420], [x, 132, -372], 4, steel);
	for (let i = 0; i < 6; i++) {
		const x = -130 + i * 48;
		contact(x, -253, 68, 68);
		rod([x, 0, -253], [x, 39, -253], 19, '#efeee7');
		rod([x, 6, -253], [x, 30, -253], 19.2, [mint, orange, yellow, petrol, oak, black][i]);
		rod([x, 39, -253], [x, 51, -253], 21, coal);
	}
	mat();
	solder();
	contact(-323, -125, 209, 182);
	contact(-222, -129, 124, 201);
	contact(439, -70, 127, 127);
	contact(355, -218, 68, 68);
	contact(306, -205, 68, 68);
	benchTools();
	glue(355, -218, yellow);
	glue(306, -205, petrol);
	// Brush cup and brass ferrules
	rod([439, 0, -70], [439, 85, -70], 36, petrol, 'paint', 32, 40);
	rod([439, 84, -70], [439, 86, -70], 36, black);
	for (let i = 0; i < 8; i++) {
		const a = i * 2.4,
			b = [439 + 45 * Math.cos(a), 154 + (i % 3) * 19, -70 + 43 * Math.sin(a)];
		rod([441, 37, -68], b, 4, [oak, black, orange][i % 3]);
		rod(b, [b[0], b[1] + 16, b[2]], 5, silver, 'metal');
		rod([b[0], b[1] + 16, b[2]], [b[0], b[1] + 36, b[2]], 5, edge, 'paint', 12, 0.7);
	}
	at([-242, 5, 86], [0, 0.04, 0], () => {
		rod([-62, 0, 0], [49, 0, 0], 4, silver, 'metal');
		rod([48, 0, 0], [75, 0, 0], 4, steel, 'metal', 12, 0.2);
		for (let j = 0; j < 6; j++) rod([j * 2, 0, 0], [j * 2 + 1, 0, 0], 4.6, black);
	});
}
export function lamp() {
	rod([0, 0, 0], [0, 12, 0], 63, coal, 'paint', 36, 60);
	rod([0, 12, 0], [0, 23, 0], 59, petrol, 'paint', 36, 40);
	contact(0, 0, 180, 180);
	const hinges = [
		[0, 26, 0],
		[-45, 272, 0],
		[175, 445, 0]
	];
	for (let i = 1; i < 3; i++) {
		const a = hinges[i - 1],
			b = hinges[i];
		for (let s of [-1, 1])
			rod([a[0] + s * 11, a[1], 0], [b[0] + s * 11, b[1], 0], 5, petrol, 'metal');
		rod(a, b, 3, steel, 'metal');
	}
	for (const [x, y] of hinges) {
		rod([x, y, -15], [x, y, 15], 18, coal, 'paint', 24);
		rod([x, y, 15], [x, y, 19], 8, silver, 'metal');
	}
	at([175, 445, 0], [0, 0, 0.52], () => {
		rod([0, 12, 0], [0, -40, 0], 29, petrol, 'lacquer', 32, 32);
		rod([0, -38, 0], [0, -99, 0], 31, petrol, 'lacquer', 48, 83);
		rod([0, -99, 0], [0, -104, 0], 84, '#bd9356', 'metal', 48);
		rod([0, -104, 0], [0, -105, 0], 80, ivory, 'paint', 48);
	});
}
