// Run from the Spatial Elements checkout after building office.glb.
// Coordinates in mm. Keep the desk equipment a single pickable asset.
import * as T from 'three';
import { add, at, box, rod, ring, wire, save, texture } from '../model-making/geometry.mjs';
import { io, out, prune, draco } from './assets.mjs';
import { desktop, wall, outside, board, landscape, oak, random } from './daylight.mjs';

const doc = await io.read(out + 'office.glb');
for (const n of doc.getRoot().listNodes()) if (n.getExtension('KHR_lights_punctual')) n.dispose();
for (const m of doc.getRoot().listMaterials()) {
	if (m.getName() === 'light')
		m.setEmissiveFactor([0, 0, 0]).setBaseColorFactor([0.1, 0.1, 0.1, 1]);
	if (m.getName() === 'Dusk')
		m.setBaseColorTexture(null)
			.setEmissiveTexture(null)
			.setBaseColorFactor([0.01, 0.01, 0.01, 1])
			.setEmissiveFactor([0, 0, 0]);
}
await doc.transform(prune(), draco({ quantizePosition: 15 }));
await io.write(out + 'workstation.glb', doc);

const white = '#ffffff',
	ink = '#242930',
	steel = '#4e7074',
	oakEdge = '#c9996b';
const finishes = {},
	cull = [];
function plane(w, h, x, y, z) {
	const g = new T.PlaneGeometry(w, h).translate(x, y, z),
		uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
	return g;
}
// The stage can tint baked materials without rebuilding its scene. Two
// complementary half-energy layers share each face and the same depth test.
// A single opaque daytime receiver and a translucent evening light pass
// keep all silhouettes stationary, even while the user changes themes.
async function lighting(name, g, paint) {
	for (const pm of [false, true]) {
		const key = name + (pm ? 'PM' : 'AM');
		texture(key, await paint(pm), 'image/webp');
		const mesh = g.clone();
		if (pm) {
			finishes[key] = [0, 1, 0.5];
			cull.push(key);
			mesh.translate(0, 0, 0.32);
		}
		add(mesh, white, key);
	}
}
// Preserve the lighting around the desk. Stretch only the outer edges of the
// maps beyond the extreme camera angles, including the view below the sill.
const left = -6000;
function backdrop(z, columns, rows) {
	const mesh = new T.PlaneGeometry(1, 1, columns.length - 1, rows.length - 1);
	for (const [j, [y, v]] of rows.entries()) {
		for (const [i, [x, u]] of columns.entries()) {
			const vertex = j * columns.length + i;
			mesh.attributes.position.setXYZ(vertex, x, y, z);
			mesh.attributes.uv.setXY(vertex, u, v);
		}
	}
	return mesh;
}
const plaster = backdrop(
	-450,
	[
		[left, 0.0005],
		[-2800, 0.001],
		[1020, 1]
	],
	[
		[4200, 0.001],
		[1800, 0.002],
		[-850, 1]
	]
);
const view = backdrop(
	-605,
	[
		[870, 0],
		[2670, 1],
		[4000, 1]
	],
	[
		[1690, 0],
		[-350, 1],
		[-1600, 1]
	]
);
await lighting('wall', plaster, wall);
await lighting('window', view, outside);

const screen = new T.PlaneGeometry(802, 332, 96, 1);
const { position, uv } = screen.attributes;
for (let i = 0; i < position.count; i++) {
	const x = position.getX(i);
	position.setXYZ(i, x, position.getY(i) + 255, -244.8 + 0.0002905 * x * x);
	uv.setY(i, 1 - uv.getY(i));
}
await lighting('screen', screen, landscape);

const boardX = 743,
	boardY = 282;
box([boardX, boardY, -434], [466, 480, 23], steel, 9, 'steel');
const panel = plane(462, 476, boardX, boardY, -421.7);
await lighting('grid', panel, board);
box([851, 670, -259], [382, 6, 11], white, 1, 'led');
box([730, 330, -205], [364, 5, 14], white, 1, 'led');

box([1970, 2760, -652], [2060, 2330, 30], white, 0, 'ceiling');
await save('study', new URL('../../static/assets/home/', import.meta.url), {
	finishes,
	cull,
	bake(model) {
		for (const mat of model.getRoot().listMaterials()) {
			const name = mat.getName();
			// Sample the nearest edge on the room extensions, never the opposite edge.
			if (name.startsWith('wall') || name.startsWith('window'))
				mat.getBaseColorTextureInfo().setWrapS(33071).setWrapT(33071); // CLAMP_TO_EDGE
			if (name.endsWith('AM') || name.endsWith('PM')) mat.setName(name.slice(-2));
		}
	}
});

await desktop(out + 'task.webp');
// Oak window reveal and recessed graphite frame.
texture('oak', await oak(), 'image/webp');
box([1033, 1200, -438], [55, 2420, 94], ink, 3, 'trim');
box([1055, 1200, -413], [26, 2420, 60], '#4d5152', 2, 'trim');
box([1090, 20, 310], [174, 54, 1510], oakEdge, 3, 'timber');
box([1057, 68, 310], [60, 45, 1510], ink, 3, 'trim');
box([1070, -717, 300], [128, 1420, 1520], '#ede1cf', 0, 'plaster');
for (let j = 0; j < 22; j++) {
	const z = 90 * j - 400;
	box([0, -760, z], [4800, 44, 89], white, 1, 'oak');
	box([(left - 2400) / 2, -760, z], [-2400 - left, 44, 89], white, 1, 'oak');
}
box([(left + 1010) / 2, -688, -432], [1010 - left, 104, 23], '#fff4e6', 2, 'plaster');
box([851, 688, -350], [438, 32, 200], white, 4, 'oak');
for (const [x, y, w, d] of [
	[730, 348, 396, 218],
	[639, 105, 182, 134]
]) {
	const z = -421 + d / 2;
	box([x, y - 8, z], [w, 16, d], steel, 5, 'steel');
	box([x, y - 13, z + d / 2], [w - 8, 3, 3], '#303e44', 1, 'steel');
	box([x, y - 1, z + d / 2], [w - 5, 10, 5], '#6b898c', 2, 'steel');
	for (const s of [-1, 1]) {
		const u = x + s * (w / 2 - 9);
		box([u, y + 12, -414], [9, 42, 12], '#4e6669', 3, 'steel');
		rod([u, y + 26, -409], [u, y + 26, -405], 3, '#b3bfc1', 'steel');
	}
}
for (const x of [815, 882]) {
	rod([x, 175, -421], [x, 175, -365], 5, ink, 'trim');
	rod([x, 175, -365], [x, 190, -365], 6, ink, 'trim');
}
// Laminated worktop edge and splayed trestle legs.
box([60, -15, 0], [1640, 25, 800], white, 3, 'oak');
for (let i = 0; i < 9; i++)
	box([60, -4 - i * 2.7, 400], [1638, 0.68, 1], i % 2 ? '#965832' : '#f1cb9f', 0, 'timber');
for (const side of [-1, 1]) {
	for (const back of [-1, 1])
		at([60 + side * 680, -386, back * 260], [back * -0.2, 0, side * 0.117], () =>
			box([0, 0, 0], [66, 770, 68], white, 4, 'oak')
		);
	box([60 + side * 640, -60, 0], [84, 69, 662], white, 4, 'oak');
}
box([60, -68, -294], [1300, 85, 40], ink, 3, 'trim');
// Fold each leaf along its midrib. Vary pitch, curl and roll independently.
function leaf(x, y, z, size, angle, tilt) {
	const green = ['#5f8526', '#8caa37', '#3f6b16', '#789326', '#648815'][Math.floor(random() * 5)];
	at([x, y, z], [tilt, random() * 0.72 - 0.36, angle], () => {
		const vertices = [],
			indices = [],
			spine = [];
		for (let i = 0; i <= 12; i++) {
			const t = i / 12,
				w = size * (0.32 * Math.sin(Math.PI * t ** 0.59) ** 0.72 + 0.05 * (1 - t));
			const mid = [0, -size * t, size * 0.24 * Math.sin(t * 2.8)];
			spine.push(mid);
			for (let j = -2; j <= 2; j++) {
				vertices.push(
					(j * w) / 2,
					mid[1] + w * 0.26 * Math.abs(j) * (1 - 2 * t),
					mid[2] + w * (0.15 * j * j - 0.14 * Math.abs(j))
				);
				if (i && j > -2) {
					const n = i * 5 + j + 2;
					indices.push(n - 6, n - 5, n, n - 6, n, n - 1);
				}
			}
		}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
		g.setIndex(indices);
		g.computeVertexNormals();
		add(g, green, 'leaf');
		for (let i = 1; i < 12; i += 2) {
			rod(spine[i - 1], spine[i + 1], 0.5, '#adc45d', 'leaf', 4);
			if (i > 1 && i < 10)
				for (const side of [-1, 1]) {
					const point = vertices.slice((5 * i + 2 + side) * 3, (5 * i + 3 + side) * 3);
					rod(spine[i - 2], point, 0.23, '#9dac46', 'leaf', 3);
				}
		}
	});
}
function pot(x, y, z, r) {
	rod([x, y, z], [x, y + r * 1.6, z], r * 0.84, '#e1d4c3', 'ceramic', 48, r);
	rod([x, y + r * 1.59, z], [x, y + r * 1.62, z], r * 0.94, '#41362a', 'trim', 48);
	at([x, y + r * 1.6, z], [Math.PI / 2, 0, 0], () =>
		ring([0, 0, 0], r - 2, 3, '#f8e9dc', 'ceramic')
	);
}
pot(-485, 0, -227, 53);
for (let i = 0; i < 15; i++) {
	const a = i * 2.4,
		r = 17 + random() * 37,
		x = -485 + Math.sin(a) * r,
		z = -227 + Math.cos(a) * r,
		y = 191 + random() * 109;
	wire(
		[
			[-485, 80, -227],
			[-485 + (x + 485) * 0.39, y * 0.84, z],
			[x, y, z]
		],
		1.7,
		'#53652f',
		'leaf',
		true
	);
	leaf(x, y, z, 55 + random() * 31, Math.sin(a) * 1.1, -0.4 + random() * 0.5);
}
pot(819, 704, -318, 82);
for (let i = 0; i < 9; i++) {
	const pts = [[812, 840, -318]],
		x = 680 + random() * 224,
		n = 2 + Math.floor(random() * 5) + (i === 3 ? 1 : 0);
	for (let j = 0; j < n; j++) {
		const p = [x + Math.sin(j * 1.1 + i) * 24, 820 - j * 48, -225 + random() * 32];
		pts.push(p);
		leaf(...p, 41 + random() * 32, (j % 2 ? 1 : -1) * (0.24 + random() * 0.83), -0.44);
	}
	wire(pts, 1.9, '#496426', 'leaf', true);
}
await save('joinery', new URL('../../static/assets/home/', import.meta.url), {
	finishes: { steel: [0.37, 0.37], leaf: [0, 0.48], oak: [0, 0.62], ceramic: [0, 0.48] }
});
