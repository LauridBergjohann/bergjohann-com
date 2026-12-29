// From the sibling spatial-elements checkout:
// node ../bergjohann-com/scripts/home/dualsense.mjs <folder extracted from Obj.rar>
// Never copy the purchased OBJ or source maps into the website.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
	BufferGeometry,
	Float32BufferAttribute,
	ExtrudeGeometry,
	Path,
	Vector2,
	LatheGeometry,
	Mesh,
	Raycaster,
	RingGeometry,
	Shape,
	ShapeGeometry,
	TorusGeometry,
	Vector3
} from 'three';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { add, save, texture } from '../model-making/geometry.mjs';
import { sharp, simplifyPrimitive } from './assets.mjs';

const directory = process.argv[2];
if (!directory) throw new Error('Provide the folder containing DualSense.obj and both maps.');
const source = await readFile(join(directory, 'DualSense.obj'), 'utf8');
const model = new OBJLoader().parse(source);
const body = model.getObjectByName('DualSense').geometry;
// Centimetres -> mm. Y points out of the pegboard, Z towards the handles.
body.scale(10, 10, 10);
const { position, normal, uv } = body.attributes;
const point = (i) => new Vector3().fromBufferAttribute(position, i);
const key = (i) => point(i).toArray().join(',');
for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));

// The purchased OBJ uses one material, including for the separate keys.
// Join triangle islands across UV seams by their original vertex positions.
function islands() {
	const parent = new Map();
	function root(k) {
		if (!parent.has(k)) return k;
		const r = root(parent.get(k));
		parent.set(k, r);
		return r;
	}
	for (let i = 0; i < position.count; i += 3) {
		const first = root(key(i));
		for (const j of [i + 1, i + 2]) {
			const r = root(key(j));
			if (r !== first) parent.set(r, first);
		}
	}
	const groups = new Map();
	for (let i = 0; i < position.count; i += 3) {
		const name = root(key(i));
		if (!groups.has(name)) groups.set(name, []);
		groups.get(name).push(i);
	}
	return [...groups.values()].sort((a, b) => b.length - a.length);
}
const parts = islands();
if (parts.length !== 38 || parts[0].length !== 3568 || parts[1].length !== 2004)
	throw new Error('Expected the original single-object DualSense export');
function geometry(triangles, mapped = false) {
	const result = new BufferGeometry();
	for (const attribute of mapped ? ['position', 'normal', 'uv'] : ['position', 'normal']) {
		const { array, itemSize } = body.attributes[attribute];
		const values = new Float32Array(triangles.length * 3 * itemSize);
		triangles.forEach((i, j) =>
			values.set(array.subarray(i * itemSize, (i + 3) * itemSize), 3 * j * itemSize)
		);
		result.setAttribute(attribute, new Float32BufferAttribute(values, itemSize));
	}
	return mergeVertices(result, 1e-5);
}
const gold = '#ffd21d',
	deep = '#007961',
	rubber = '#222127',
	green = '#006448';
const webMap = (suffix, size, quality) =>
	sharp(join(directory, 'DualSense_' + suffix + '.png'))
		.removeAlpha()
		.resize(size)
		.webp({ quality })
		.toBuffer();
// Retain factory polymer grain and markings only on the light outer case.
// No atlas, AO, or baked normals are used anywhere on the centre panel.
texture('shell', await webMap('D', 1024, 94), 'image/webp');
const shell = geometry(parts[0], true);
// Smooth the low-poly fan normals around the key cut-outs without
// touching the shoulder creases or the grip outline.
const { position: cp, normal: cn } = shell.attributes;
for (let i = 0; i < cp.count; i++) {
	const x = cp.getX(i),
		z = cp.getZ(i);
	if (
		Math.abs(x) < 34 ||
		Math.abs(x) > 69 ||
		z > -6 ||
		z < -41 ||
		cp.getY(i) < 37 ||
		cn.getY(i) < 0.82
	)
		continue;
	const n = new Vector3().fromBufferAttribute(cn, i);
	n.lerp(new Vector3((Math.abs(x) - 47) * Math.sign(x) * 0.006, 1, -0.085), 0.72).normalize();
	cn.setXYZ(i, n.x, n.y, n.z);
}
add(shell, '#ffffff', 'shell');

// Excise the speaker bores and the key wells. Keep the existing perimeter
// and its normals, including the raised collars where the two sticks meet.
const interior = (i) => {
	const { x, y, z } = point(i);
	return Math.abs(x) < 8.7 && y > 35.9 && z > -15.4;
};
const retained = [],
	rim = new Map(),
	lip = new Map();
for (const i of parts[1]) {
	const face = [i, i + 1, i + 2];
	// The small microphone port on the rolled lower lip has a separate
	// perimeter. Close it in its own tangent plane, preserving the roll.
	const port = face.some(
		(j) => Math.abs(position.getX(j)) < 2 && position.getY(j) > 33 && position.getY(j) < 35
	);
	if (!port && !face.some(interior)) {
		retained.push(i);
		continue;
	}
	const border = port ? lip : rim;
	for (let k = 0; k < 3; k++) {
		const a = i + k,
			b = i + ((k + 1) % 3);
		if (
			port
				? (Math.abs(position.getX(a)) < 2 && position.getY(a) > 33 && position.getY(a) < 35) ||
					(Math.abs(position.getX(b)) < 2 && position.getY(b) > 33 && position.getY(b) < 35)
				: interior(a) || interior(b)
		)
			continue;
		const id = [key(a), key(b)].sort().join(';');
		if (border.has(id)) border.delete(id);
		else border.set(id, [a, b]);
	}
}
add(geometry(retained), deep, 'inlay');
// A shallow convex section through the undisturbed plastic on either side.
function crown(z) {
	return 40.09 - 0.155 * z - 0.008 * z * z - 0.00005 * z * z * z;
}
const patch = new BufferGeometry(),
	vertices = [],
	normals = [],
	indices = [];
const steps = 12;
for (const edge of rim.values()) {
	const start = vertices.length / 3;
	for (let j = 0; j <= steps; j++) {
		const t = j / steps;
		for (const i of edge) {
			const p = point(i),
				x = p.x * (1 - t),
				z = p.z * (1 - t) - 10 * t;
			const blend = Math.max(0, 1 - t * 4) ** 2;
			vertices.push(x, crown(z) + blend * (p.y - crown(p.z)), z);
			const n = new Vector3(0, 1, 0.155 + 0.016 * z + 0.00015 * z * z).normalize();
			normals.push(
				...n.lerp(new Vector3().fromBufferAttribute(normal, i), blend).normalize().toArray()
			);
		}
		if (j === steps) break;
		const a = start + 2 * j;
		indices.push(a, a + 1, a + 2);
		if (j < steps - 1) indices.push(a + 1, a + 3, a + 2);
	}
}
for (const [a, b] of lip.values()) {
	const i = vertices.length / 3;
	vertices.push(...point(a).toArray(), ...point(b).toArray(), 0.02, 33.94, 14.67);
	normals.push(
		...new Vector3().fromBufferAttribute(normal, a).toArray(),
		...new Vector3().fromBufferAttribute(normal, b).toArray(),
		0,
		0.555,
		0.832
	);
	indices.push(i, i + 1, i + 2);
}
patch.setAttribute('position', new Float32BufferAttribute(vertices, 3));
patch.setAttribute('normal', new Float32BufferAttribute(normals, 3));
patch.setIndex(indices);
add(mergeVertices(patch), deep, 'inlay');

// Exclude the old PS glyph islands (9,17,18) and mute switch (26).
const keys = (ids, color, material) => add(geometry(ids.flatMap((i) => parts[i])), color, material);
keys([2, 3], deep, 'sticks');
keys([7, 10], rubber, 'rubber');
keys([5, 6, 15, 16, 23, 35, 36, 37], '#162724', 'rubber');
keys([4], deep, 'inlay');
keys([8], '#00d7b6', 'edge');
keys([11, 12, 13, 14, 24, 25, 27, 28, 29, 30], '#d6dde1', 'keys');
keys([19, 20, 21, 22], '#f0f3f5', 'keys');
// Use the factory positions and cap tilts. Revolve a clear rounded lip
// over the inset discs so circular keys stay round in a close view.
const tops = [];
for (const [x, y, z, tilt, roll] of [
	[49.34, 44.38, -12.18, 0.023, 0],
	[37.68, 43.2, -23.85, 0.08, 0.025],
	[49.3, 42.22, -35.58, 0.1, 0],
	[61.08, 43, -23.91, 0.103, -0.094]
]) {
	const pose = (g) => g.rotateX(-tilt).rotateZ(roll).translate(x, y, z);
	const cap = pose(
		new LatheGeometry(
			[
				[5.49, -2.62],
				[5.58, -0.87],
				[5.52, -0.37],
				[5.25, -0.11],
				[4.92, 0],
				[4, 0.04],
				[0, 0.09]
			].map((p) => new Vector2(...p)),
			40
		)
	);
	tops.push(new Mesh(cap));
	add(cap, '#f1f3f5', 'keys');
	add(
		pose(new TorusGeometry(5.18, 0.18, 6, 40).rotateX(-Math.PI / 2).translate(0, -0.04, 0)),
		'#9baca9',
		'rim'
	);
}
const sticks = [2, 3].map((id) => {
	const g = geometry(parts[id]);
	g.computeBoundingBox();
	return g.boundingBox.getCenter(new Vector3());
});
for (const p of sticks)
	add(
		new TorusGeometry(9.7, 0.45, 8, 56).rotateX(-Math.PI / 2 - 0.08).translate(p.x, 46.24, p.z),
		gold,
		'badge'
	);

// Paint directly onto the caps by projecting in local front view.
const caps = new Mesh(geometry([19, 20, 21, 22].flatMap((i) => parts[i])));
const ray = new Raycaster();
function print(g, x, z, rotation = 0) {
	g.rotateZ(rotation)
		.rotateX(-Math.PI / 2)
		.translate(x, 0, z);
	const pos = g.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		ray.set(new Vector3(pos.getX(i), 60, pos.getZ(i)), new Vector3(0, -1, 0));
		const hit = ray.intersectObjects([caps, ...tops], false)[0];
		if (!hit) throw new Error('Cap print out of bounds');
		pos.setY(i, hit.point.y + 0.125);
	}
	g.computeVertexNormals();
	add(g, green, 'ink');
}
const cross = new Shape()
	.moveTo(-0.45, -4)
	.lineTo(0.45, -4)
	.lineTo(0.45, -0.45)
	.lineTo(4, -0.45)
	.lineTo(4, 0.45)
	.lineTo(0.45, 0.45)
	.lineTo(0.45, 4)
	.lineTo(-0.45, 4)
	.lineTo(-0.45, 0.45)
	.lineTo(-4, 0.45)
	.lineTo(-4, -0.45)
	.lineTo(-0.45, -0.45)
	.closePath();
print(new ShapeGeometry(cross), 49.34, -12.18, Math.PI / 4);
print(new RingGeometry(3, 4.07, 4, 1, Math.PI / 4), 37.68, -23.85);
print(new RingGeometry(2.61, 4.14, 3, 1, Math.PI / 2), 49.3, -35.13);
print(new RingGeometry(2.56, 3.38, 32), 61.08, -23.91);
for (const [x, z, r] of [
	[-49.6, -14, Math.PI],
	[-58.6, -23.48, Math.PI / 2],
	[-49.7, -32.8, 0],
	[-40.5, -23.63, -Math.PI / 2]
])
	print(new RingGeometry(0, 1.86, 3, 1, Math.PI / 2), x, z, r);

// The studio SVG consists of cubic outlines. Read its counter and three
// separate rays without converting the mark to a font or raster label.
const svg = await readFile(new URL('./b-different.svg', import.meta.url), 'utf8');
const centre = sticks[0].clone().lerp(sticks[1], 0.5);
const contours = [...svg.matchAll(/M([^Z]+)Z/g)].map(([, path], i) => {
	const numbers = path.match(/-?[\d.]+/g).map(Number);
	const line = i === 1 ? new Path() : new Shape();
	const x = () => (numbers.shift() - 381.5) * 0.06;
	const y = () => (530 - numbers.shift()) * 0.058;
	line.moveTo(x(), y());
	while (numbers.length) line.bezierCurveTo(x(), y(), x(), y(), x(), y());
	return line.closePath();
});
const [letter, hole, ...rays] = contours;
letter.holes.push(hole);
if (rays.length !== 3) throw new Error('Invalid brand contours');
const badge = new TessellateModifier(4, 4).modify(
	new ExtrudeGeometry([letter, ...rays], {
		depth: 0.78,
		curveSegments: 4,
		bevelSize: 0.32,
		bevelThickness: 0.29,
		bevelSegments: 3
	})
);
badge.rotateX(-Math.PI / 2).translate(centre.x, 0, centre.z);
const p = badge.attributes.position;
for (let i = 0; i < p.count; i++) {
	const z = p.getZ(i);
	p.setY(i, p.getY(i) + crown(z) - 0.04);
	const n = new Vector3().fromBufferAttribute(badge.attributes.normal, i);
	n.z += n.y * (0.155 + 0.016 * z + 0.00015 * z * z);
	n.normalize();
	badge.attributes.normal.setXYZ(i, n.x, n.y, n.z);
}
add(badge, gold, 'badge');

await MeshoptSimplifier.ready;
await save('gamepad', new URL('../../static/assets/home/', import.meta.url), {
	finishes: {
		shell: [0.02, 0.52],
		inlay: [0.04, 0.44],
		rim: [0.36, 0.18],
		keys: [0.08, 0.23],
		badge: [0.09, 0.32],
		sticks: [0, 0.72],
		rubber: [0, 0.83]
	},
	cull: ['shell', 'inlay', 'edge', 'keys', 'badge', 'sticks', 'rubber', 'ink'],
	async bake(doc) {
		const primitives = doc.getRoot().listMeshes()[0].listPrimitives();
		const part = primitives.find((p) => p.getMaterial().getName() === 'shell');
		// Only reduce the large grip shells. Leave all artwork and seams intact.
		simplifyPrimitive(part, { simplifier: MeshoptSimplifier, ratio: 0.9, error: 0.002 });
		const normal = doc
			.createTexture('Grip grain')
			.setImage(await webMap('NM', 1024, 88))
			.setMimeType('image/webp');
		part.getMaterial().setNormalTexture(normal).setNormalScale(0.48);
		for (const mat of doc.getRoot().listMaterials()) {
			// A little bounced colour keeps the recessed green panel visible at night.
			if (['inlay', 'sticks'].includes(mat.getName())) mat.setEmissiveFactor([0, 0.032, 0.019]);
			if (mat.getName() === 'edge') mat.setEmissiveFactor([0, 0.33, 0.23]);
			if (mat.getName() === 'badge') mat.setEmissiveFactor([0.24, 0.14, 0]);
		}
	}
});
