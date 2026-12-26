import * as T from 'three';
import { add, rod, at, pi, silver, sheet, steel } from '../model-making/geometry.mjs';
import { graphite, rubber } from './body.mjs';
import { badge, graphic, roundText, relief } from './graphics.mjs';

const alloy = '#e1e3e1';
const blackwall = '#25262a';
// Wheel coordinates in mm, outer face toward +Z.
const polar = (a, r, z) => [r * Math.sin(a), r * Math.cos(a), z];
function lathe(section, colour, finish = 'alloy', n = 80) {
	sheet(
		Array.from({ length: n + 1 }, (_, i) => section.map(([r, z]) => polar((2 * pi * i) / n, r, z))),
		colour,
		finish
	);
}
const legends = new Map();
export async function wheelGraphics() {
	await graphic(
		'ronal',
		512,
		170,
		'<path fill="#141721" d="M56 35H81V50H50ZM44 57H81V76H35ZM31 83H81V104H21ZM17 111H81V135H7Z"/><text x="114" y="136" transform="skewX(-11)" font-size="118" letter-spacing="-5" font-weight="900" fill="#141721">RONAL</text>'
	);
	for (const [key, text] of [
		['terrain', 'All-Terrain T/A'],
		['bfg', 'BFGoodrich']
	]) {
		const shapes = await relief(
			[
				1536,
				168,
				'<g transform="translate(768 0) skewX(-13) translate(-747 0)" stroke="black" stroke-width="4" letter-spacing="3">' +
					roundText(text, 768, 134, 144, 'black', key === 'terrain' ? 1.44 : 1.75) +
					'</g>'
			],
			1.4
		);
		legends.set(key, shapes);
	}
}
// Unroll a tread footprint, then project its shoulder, walls and top onto the casing.
function block(angle, shape, shoulder) {
	const outer = ([u, z], depth) =>
		polar(
			angle + u / 345,
			346 -
				depth -
				Math.max(0, Math.abs(z) - 88) * 0.43 -
				(shoulder ? Math.max(0, Math.abs(z) - 106) * 1.32 : 0),
			z
		);
	const face = shape.map((p) => outer(p, 0));
	const inner = shape.map((p) => outer(p, 18));
	const points = [];
	const tri = (a, b, c) => points.push(...a, ...b, ...c);
	for (const [a, b, c] of T.ShapeUtils.triangulateShape(
		shape.map((p) => new T.Vector2(...p)),
		[]
	))
		tri(face[a], face[c], face[b]);
	for (let i = 0; i < shape.length; i++) {
		const j = (i + 1) % shape.length;
		tri(face[i], inner[i], inner[j]);
		tri(face[i], inner[j], face[j]);
	}
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
	g.computeVertexNormals();
	add(g, '#303034', 'rubber');
}
function tyre() {
	const side = [
		[187, 92],
		[191, 103],
		[201, 109],
		[208, 109],
		[212, 112],
		[220, 114],
		[239, 120],
		[252, 123],
		[271, 124],
		[286, 122],
		[303, 118],
		[314, 114],
		[322, 106],
		[328, 95],
		[331, 80],
		[331, 60]
	];
	lathe(
		[
			...side,
			...side
				.slice()
				.reverse()
				.map(([r, z]) => [r, -z])
		],
		blackwall,
		'rubber'
	);
	for (const [r, z] of [
		[214, 114],
		[226, 117],
		[289, 122],
		[296, 120]
	])
		lathe(
			[
				[r - 2, z - 2],
				[r, z + 1],
				[r + 2, z - 2]
			],
			'#37373a',
			'rubber'
		);
	for (const [key, angle, length] of [
		['terrain', 0, 480],
		['bfg', pi, 401]
	]) {
		// Raised black rubber with a small bevel to catch grazing light.
		const g = new T.ExtrudeGeometry(legends.get(key), {
			depth: 6,
			bevelSegments: 1,
			bevelSize: 1.7,
			bevelThickness: 2
		});
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = (p.getX(i) / 1536 - 0.5) * length,
				y = ((p.getY(i) + 84) * 43) / 168;
			p.setXYZ(
				i,
				...polar(angle + x / 257, 257 + y, 123.45 + 0.32 * p.getZ(i) - 0.0037 * (y - 8) ** 2)
			);
		}
		g.computeVertexNormals();
		add(g, blackwall, 'rubber');
	}
	const shoulder = [
		[-17, 67],
		[-4, 62],
		[12, 70],
		[16, 88],
		[13, 99],
		[17, 117],
		[-12, 117],
		[-18, 100],
		[-15, 82],
		[-6, 84],
		[-6, 81],
		[-16, 78]
	];
	const centre = [
		[-19, 23],
		[-4, 14],
		[14, 22],
		[12, 38],
		[18, 46],
		[9, 59],
		[-9, 55],
		[-14, 43],
		[-4, 36],
		[-6, 33],
		[-16, 38]
	];
	const zigzag = [
		[-15, -14],
		[4, -17],
		[19, -5],
		[14, 10],
		[3, 15],
		[-12, 7],
		[-19, -1]
	];
	const pitch = (2 * pi) / 52;
	for (let i = 0; i < 52; i++) {
		const a = i * pitch;
		block(a, zigzag, false);
		for (const sign of [-1, 1]) {
			const mirror = (path) => path.map(([x, z]) => [x * sign, z * sign]);
			block(a + sign * pitch * 0.25, mirror(centre), false);
			block(a + (sign > 0 ? 0 : 0.5) * pitch, mirror(shoulder), true);
		}
	}
}

function hub() {
	const outline = new T.Shape();
	const radius = (a) => 68 - 7 * Math.cos(a * 5);
	for (let i = 0; i <= 100; i++) {
		const a = (i * pi) / 50;
		outline[i ? 'lineTo' : 'moveTo'](...polar(a, radius(a), 0).slice(0, 2));
	}
	for (let i = 0; i < 5; i++) {
		const a = ((i * 2 + 1) * pi) / 5;
		const [x, y] = polar(a, 56, 0);
		const hole = new T.Path();
		hole.absarc(x, y, 13, 0, 2 * pi, true);
		outline.holes.push(hole);
		rod([x, y, 67], [x, y, 91], 12.9, rubber, 'rubber', 24);
		rod([x, y, 90], [x, y, 100], 9.5, steel, 'metal', 6);
		rod([x, y, 99], [x, y, 101], 6.5, '#4c5153', 'metal', 6);
	}
	const hub = new T.ExtrudeGeometry(outline, {
		depth: 32,
		curveSegments: 8,
		bevelThickness: 2,
		bevelSize: 1.75,
		bevelSegments: 1
	});
	add(hub.translate(0, 0, 75), alloy, 'alloy');
	lathe(
		[
			[0, 117],
			[16, 116.5],
			[30, 115],
			[34, 112],
			[34.5, 109],
			[36, 109]
		],
		silver,
		'metal'
	);
	lathe(
		[
			[34.4, 109],
			[35.5, 110],
			[36.3, 109]
		],
		graphite,
		'rubber'
	);
	badge('ronal', 62, 20, (x, y) => [x, y, 118 - 0.003 * (x * x + y * y)]);
}

function spoke() {
	// Milled shoulders and twin raised ribs on the tapered centre web.
	const rows = [
		[45, 38, 103],
		[68, 36, 105],
		[78, 34, 103],
		[146, 30, 87],
		[158, 32, 83],
		[166, 36, 81]
	].map(([r, w, z]) => [
		[-w, r, 54],
		[-w, r, z - 13],
		[8 - w, r, z - 10],
		[11 - w, r, z - 6],
		[13 - w, r, z + 1],
		[16 - w, r, z + 1],
		[18 - w, r, z - 2],
		[w - 18, r, z - 2],
		[w - 16, r, z + 1],
		[w - 13, r, z + 1],
		[w - 11, r, z - 6],
		[w - 8, r, z - 10],
		[w, r, z - 13],
		[w, r, 54],
		[-w, r, 54]
	]);
	for (let j = 1; j < rows[0].length; j++)
		sheet(
			rows.map((r) => [r[j - 1], r[j]]),
			[5, 7, 9].includes(j) ? '#f2f2ef' : silver,
			'alloy'
		);
}

export function wheel() {
	tyre();
	rod([0, 0, -94], [0, 0, 44], 163, '#34393e', 'rubber', 64);
	rod([0, 0, 44], [0, 0, 52], 133, steel, 'alloy', 64);
	rod([0, 0, 52], [0, 0, 70], 86, '#57595c', 'metal', 48);
	lathe(
		[
			[152, 39],
			[155, 71],
			[159, 80],
			[164, 84],
			[168, 85],
			[176, 101],
			[177, 108],
			[180, 111],
			[181, 111],
			[184, 106],
			[189, 107],
			[191, 111],
			[195, 112],
			[197, 109],
			[197, 103],
			[192, 94],
			[192, -97],
			[188, -99],
			[159, -99],
			[152, 39]
		],
		alloy
	);
	lathe(
		[
			[178, 109],
			[179, 112],
			[181, 112],
			[182, 109]
		],
		'#fafbff',
		'metal'
	);
	lathe(
		[
			[188, 106],
			[190, 110],
			[192, 110]
		],
		steel
	);
	for (let i = 0; i < 5; i++) at([0, 0, 0], [0, 0, (i * 2 * pi) / 5], spoke);
	hub();
	rod([0, -167, 83], [0, -171, 111], 5, graphite, 'rubber');
	rod([0, -171, 105], [0, -171, 114], 4, silver, 'metal');
}
