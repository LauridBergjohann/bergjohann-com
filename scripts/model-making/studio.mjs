import { surfaces } from './surfaces.mjs';
import * as T from 'three';
import { add, v, box, rod, wire, at, steel, silver, ivory, black } from './geometry.mjs';
const oak = '#c1966b',
	edge = '#a57750',
	coal = '#293741',
	petrol = '#244956',
	yellow = '#ffc039',
	orange = '#df5435',
	mint = '#65b8ac';
// Local occlusion in the receiver's plane. A few gradient rings around each
// footprint share one vertex-alpha material and follow the geometry at any angle.
function shade(center, width, height, spread, opacity, vertical = false, round = false) {
	const patch = new T.PlaneGeometry(1, 1, round ? 16 : 10, round ? 16 : 10);
	const { uv, position } = patch.attributes;
	const distance = (t, size) => {
		const u = 2 * t - 1;
		return (
			Math.sign(u) *
			(size * 0.5 * Math.min(1, 2 * Math.abs(u)) + spread * Math.max(0, 2 * Math.abs(u) - 1))
		);
	};
	const weights = [];
	for (let i = 0; i < position.count; i++) {
		const x = distance(uv.getX(i), width),
			y = distance(uv.getY(i), height);
		position.setXYZ(i, x, y, 0);
		const gap = round
			? Math.hypot(x, y) - width / 2
			: Math.hypot(Math.max(0, Math.abs(x) - width / 2), Math.max(0, Math.abs(y) - height / 2));
		weights.push(opacity * Math.max(0, 1 - Math.max(0, gap) / spread) ** 2);
	}
	if (!vertical) patch.rotateX(-Math.PI / 2);
	add(patch.translate(...center), 0, 'contact');
	weights.forEach((value, i) => patch.attributes.color.setW(i, value));
}

// The raised end of the soldering lead casts a wider and weaker penumbra.
function lead(points) {
	const path = new T.CatmullRomCurve3(points.map(v));
	const ribbon = new T.PlaneGeometry(1, 1, 56, 8);
	const { uv, position } = ribbon.attributes,
		weights = [];
	for (let i = 0; i < position.count; i++) {
		const t = uv.getX(i),
			k = 2 * uv.getY(i) - 1;
		const p = path.getPoint(t),
			tangent = path.getTangent(t);
		const gap = Math.max(0, p.y - 4),
			offset = k * (9 + gap * 0.65);
		position.setXYZ(i, p.x + tangent.z * offset, 0.35, p.z - tangent.x * offset);
		weights.push((0.65 * (1 - Math.abs(k)) ** 1.4) / (1 + gap / 7));
	}
	ribbon.computeVertexNormals();
	add(ribbon, 0, 'contact');
	weights.forEach((value, i) => ribbon.attributes.color.setW(i, value));
	wire(points, 4, black, 'rubber', true);
}

function bins(cx, y, cols, rows) {
	shade([cx, y, -438], cols * 68 + 12, rows * 43 + 10, 58, 0.37, true);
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
	shade([cx, y, -438], w, h, 32, 0.32, true);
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
	shade([x + (n - 1) * 16, y - 9, -413], n * 32, 25, 30, 0.38, true);
	box([x + (n - 1) * 16, y, -385], [n * 32 + 10, 12, 39], black, 1);
	for (let j = 0; j < n; j++) {
		const u = x + j * 32,
			h = y + 55 + (j % 3) * 13,
			c = ['#d39b37', '#c36345', '#5a9894', '#ce9e40'][j % 4];
		shade([u, y + 22, -413], 14, h - y, 22, 0.25, true);
		rod([u, y - 70 - (j % 2) * 34, -385], [u, y + 20, -385], 3, silver, 'metal');
		rod([u, y + 4, -385], [u, h, -385], 9, black, 'rubber', 16, 13);
		rod([u, y + 11, -385], [u, h - 6, -385], 10, c, 'paint', 16, 13);
		rod([u, h - 4, -385], [u, h + 4, -385], 12, black, 'rubber');
		box([u, (h + y) / 2 + 4, -374], [9, h - y - 21, 4], black, 2);
	}
}
function pliers(x, y, c) {
	shade([x, y - 5, -413], 30, 50, 29, 0.3, true);
	for (const s of [-1, 1]) {
		shade([x + 17 * s, y - 60, -413], 17, 72, 25, 0.26, true);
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
	rod([x, y, -390], [x, y, -372], 11, steel, 'metal');
	rod([x, y, -373], [x, y, -371], 5, coal);
}
function spool(x, y, z, c) {
	shade([x, y - 6, -413], 42, 69, 26, 0.39, true);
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
	lead([
		[-339, 28, -71],
		[-351, 5, -24],
		[-390, 4.7, 5],
		[-436, 4.8, 43],
		[-416, 5, 85],
		[-384, 8, 97],
		[-277, 58, 27],
		[-222, 97, -81]
	]);
	box([-222, 6, -129], [63, 12, 116], coal, 4);
	box([-222, 18, -155], [25, 16, 24], black, 2);
	box([-222, 13, -100], [47, 4, 42], yellow, 2);
	at([-222, 17, -169], [0.83, 0, 0], () => {
		rod([0, -20, 0], [0, 4, 0], 0.65, '#c38755', 'satin', 16, 3.8);
		rod([0, 0, 0], [0, 54, 0], 5, steel, 'satin', 20);
		rod([0, 48, 0], [0, 57, 0], 7, silver, 'satin', 20);
		for (let i = 0; i < 10; i++) rod([0, i * 5, 0], [0, i * 5 + 2, 0], 16, silver, 'metal', 24);
		rod([0, 46, 0], [0, 108, 0], 8, mint, 'grip');
		rod([0, 92, 0], [0, 119, 0], 8, black, 'grip');
	});
}
function ribs(x, y, z, r, h, c) {
	for (let j = 0; j < 28; j++) {
		const a = (j * Math.PI) / 14;
		const dx = x + (r - 0.12) * Math.sin(a),
			dz = z + (r - 0.12) * Math.cos(a);
		rod([dx, y + 1, dz], [dx, y + h - 1, dz], 0.62, c, 'grip', 5);
	}
}
function glue(x, z, c) {
	rod([x, 0, z], [x, 60, z], 19, ivory, 'bottle', 24);
	rod([x, 12, z], [x, 52, z], 19.5, c, 'label', 24);
	rod([x, 35, z], [x, 48, z], 19.65, '#f2ede0', 'label', 24);
	rod([x, 20, z], [x, 22, z], 19.65, '#f2ede0', 'label', 24);
	rod([x, 60, z], [x, 70, z], 19, ivory, 'bottle', 24, 10);
	rod([x, 70, z], [x, 83, z], 12, orange);
	ribs(x, 70, z, 12, 12, orange);
	rod([x, 83, z], [x, 116, z], 7, ivory, 'paint', 16, 1.8);
}
function benchTools() {
	// Steel rule with millimetre ticks and two precision drivers.
	at([-432, 1, 152], [0, -0.13, 0], () => {
		shade([0, -0.7, 0], 214, 24, 5, 0.51);
		box([0, 0, 0], [214, 1.8, 24], silver, 0.7, 'metal');
		for (let i = 0; i <= 200; i++) {
			const h = i % 10 === 0 ? 10 : i % 5 === 0 ? 6 : 3;
			box([i - 102, 1, 12 - h / 2], [0.35, 0.2, h], black);
		}
		rod([100, 0, 0], [100, 1.2, 0], 3, coal);
	});
	for (let i = 0; i < 2; i++)
		at([458 + i * 48, 9, 98 + 14 * i], [0, -1.45 + 0.42 * i, 0], () => {
			shade([29, -8.7, 0], 80, 10, 12, 0.56);
			shade([-48, -8.7, 0], 76, 4, 11, 0.3);
			rod([-86, 0, 0], [-10, 0, 0], 2.2, silver, 'satin');
			rod([-91, 0, 0], [-84, 0, 0], 1.45, coal, 'satin', 8, 2.1);
			rod([-17, 0, 0], [-11, 0, 0], 4, steel, 'satin', 20, 6);
			rod([-10, 0, 0], [66, 0, 0], 8, coal, 'grip');
			rod([-12, 0, 0], [1, 0, 0], 8, yellow);
			rod([59, 0, 0], [70, 0, 0], 9, yellow);
			for (let j = 0; j < 4; j++) rod([j * 3 + 33, 0, 0], [j * 3 + 34, 0, 0], 8.4, black);
		});
}
export async function studio() {
	box([0, 450, -454], [4100, 1500, 30], '#e9dfcf', 0, 'wood');
	box([0, 17, -423], [2600, 34, 32], edge, 1);
	shade([0, 214, -438], 815, 19, 64, 0.55, true);
	shade([0, 179, -412], 643, 50, 108, 0.38, true);
	shade([0, 0.31, -397], 2420, 24, 139, 0.37);
	shade([604, 0.32, -363], 343, 98, 33, 0.52);
	// Laminated shelf and triangular brackets
	box([0, 224, -317], [820, 22, 242], oak, 3, 'wood');
	for (let i = 0; i < 7; i++)
		box([0, 215 + i * 2.8, -195.8], [814, 0.75, 0.35], i % 2 ? edge : '#dfb487');
	for (const x of [-354, 354]) {
		shade([x, 151, -438], 24, 127, 23, 0.32, true);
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
	drivers(459, 432, 4);
	at([718, 464, 0], [0, 0, -0.14], () => pliers(0, 0, orange));
	at([620, 407, 0], [0, 0, 0.09], () => pliers(0, 0, mint));
	peg(0, 118, 670, 178);
	drivers(-54, 117, 4);
	pliers(161, 136, '#273b43');
	at([264, 146, 0], [0, 0, -0.17], () => pliers(0, 0, '#a6492e'));
	rod([-315, 132, -372], [-92, 132, -372], 4, silver, 'metal');
	for (let i = 0; i < 4; i++) spool(-282 + i * 50, 132, -372, [orange, steel, yellow, black][i]);
	for (const x of [-310, -95]) rod([x, 132, -420], [x, 132, -372], 4, steel);
	for (let i = 0; i < 6; i++) {
		const x = [-138, -92, -44, 8, 66, 114][i],
			z = [-248, -234, -254, -248, -271, -255][i];
		shade([x, 0.32, z], 38, 38, 19, 0.63, false, true);
		rod([x, 0, z], [x, 39, z], 19, '#efeee7', 'label', 24);
		rod([x, 6, z], [x, 30, z], 19.2, [mint, orange, yellow, petrol, oak, black][i], 'label', 24);
		rod([x, 13, z], [x, 16, z], 19.35, '#f3eddd', 'label', 24);
		rod([x, 38, z], [x, 40, z], 20, steel, 'satin', 24);
		rod([x, 40, z], [x, 51, z], 21, coal, 'grip', 28);
		rod([x, 51, z], [x, 52, z], 21, coal, 'grip', 28, 20);
		ribs(x, 40, z, 21, 11, '#35424a');
	}
	await surfaces();
	solder();
	shade([-323, 0.34, -125], 108, 95, 24, 0.62);
	shade([-222, 0.34, -129], 62, 115, 17, 0.6);
	shade([439, 0.34, -70], 71, 71, 22, 0.58, false, true);
	for (const [x, z] of [
		[355, -218],
		[306, -205]
	])
		shade([x, 0.34, z], 38, 38, 17, 0.58, false, true);
	shade([132, 0.31, -17], 529, 317, 6, 0.35);
	at([110, 2.52, -43], [0, 0.535, 0], () => {
		for (const x of [-120, 92, 138])
			for (const s of [-1, 1]) shade([x, 0, s * (x < 0 ? 39 : 33)], 11, x < 0 ? 14 : 28, 10, 0.79);
	});
	at([0, 0.35, 227], [0, -0.088, 0], () => shade([0, 0, 0], 609, 25, 9, 0.48));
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
		const collar = i % 2 ? '#c39a66' : silver;
		rod(b, [b[0], b[1] + 16, b[2]], 4.7, collar, 'satin', 16, 5.5);
		for (const dy of [2, 5, 14])
			rod([b[0], b[1] + dy, b[2]], [b[0], b[1] + dy + 1, b[2]], 5.6, collar, 'metal');
		rod([b[0], b[1] + 16, b[2]], [b[0], b[1] + 36, b[2]], 5, edge, 'paint', 12, 0.7);
	}
	at([-242, 5, 86], [0, 0.04, 0], () => {
		shade([2, -4.7, 0], 125, 6, 9, 0.48);
		rod([-62, 0, 0], [49, 0, 0], 4, silver, 'metal');
		rod([48, 0, 0], [75, 0, 0], 4, steel, 'metal', 12, 0.2);
		for (let j = 0; j < 6; j++) rod([j * 2, 0, 0], [j * 2 + 1, 0, 0], 4.6, black);
	});
}
export function lamp() {
	rod([0, 0, 0], [0, 12, 0], 63, coal, 'paint', 36, 60);
	rod([0, 12, 0], [0, 23, 0], 59, petrol, 'paint', 36, 40);
	shade([0, 0.35, 0], 124, 124, 30, 0.76, false, true);
	const hinges = [
		[0, 26, 0],
		[-45, 272, 0],
		[197, 465, 0]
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
	at([197, 465, 0], [0, -0.22, 0.92], () => {
		rod([0, 12, 0], [0, -40, 0], 29, petrol, 'lacquer', 32, 32);
		rod([0, -38, 0], [0, -99, 0], 31, petrol, 'lacquer', 48, 83);
		rod([0, -99, 0], [0, -104, 0], 84, '#bd9356', 'metal', 48);
		rod([0, -104, 0], [0, -105, 0], 80, '#ffe4ba', 'light', 48);
	});
}
