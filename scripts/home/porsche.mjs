// Run from the spatial-elements checkout with the supplied Sketchfab GLB.
import * as T from 'three';
import { add, rod, ring, at, pi, texture, save } from '../model-making/geometry.mjs';
import { badge } from '../workshop/graphics.mjs';
import { io, sharp, simplifyPrimitive, weldPrimitive } from './assets.mjs';
// Livery placement follows the Vaillant reception photo. Both scenes use this geometry.
const { MeshoptSimplifier } = await import(import.meta.resolve('meshoptimizer'));
await MeshoptSimplifier.ready;
const car = await io.read(process.argv[2]);
const root = car.getRoot(),
	scene = root.listScenes()[0],
	meshes = root.listMeshes();
const turquoise = '#007377',
	gold = '#df9e32',
	black = '#161619',
	silver = '#c7cbcf';
// Original scene units span 4.883 from bumper to bumper.
const mm = 4290 / 4.883;
const art = async (key, w, h, body) => {
	const s =
		'<svg xmlns="http://www.w3.org/2000/svg" width="' +
		w +
		'" height="' +
		h +
		'" font-family="Arial" font-weight="900">' +
		body +
		'</svg>';
	texture(
		key,
		await sharp(Buffer.from(s)).jpeg({ quality: 96, chromaSubsampling: '4:4:4' }).toBuffer(),
		'image/jpeg'
	);
};
const type = (x, y, label, size, ink = 'white', extra = '') =>
	'<text text-anchor="middle" x="' +
	x +
	'" y="' +
	y +
	'" font-size="' +
	size +
	'" fill="' +
	ink +
	'" ' +
	extra +
	'>' +
	label +
	'</text>';
const stripes = (path) =>
	['#ffb22e', '#ee4632', '#c72878']
		.map(
			(stroke, i) =>
				'<path d="' +
				path +
				'" stroke="' +
				stroke +
				'" fill="none" stroke-width="' +
				(60 - 19 * i) +
				'"/>'
		)
		.join('');
const hare =
	'<g fill="#ffc549" stroke="#1b2122" stroke-width="3" stroke-linejoin="round"><path d="M37 59L20 41Q9 40 14 29L22 32L26 42L47 50L60 43L70 56L59 69L55 52L57 95H34L38 71Z"/><path d="M34 91L30 116L16 122H42L45 96L51 122H73L60 113L56 90Z"/><path fill="#007677" d="M32 65H57L61 98H29Z"/><path d="M40 43C4 22 18 -15 41 21C31 -24 58 -12 51 24Q65 41 51 50L31 50Q11 36 40 43Z"/><ellipse cx="42" cy="33" rx="4" ry="6" fill="white"/><circle cx="41" cy="34" r="2"/><circle cx="29" cy="40" r="4" fill="black"/><path d="M35 44Q46 51 52 38" fill="none"/></g>';
const num = (n, x, y) =>
	'<rect x="' +
	(x - 65) +
	'" y="' +
	(y - 90) +
	'" width="130" height="180" fill="white"/>' +
	type(x, y + 64, n, 180, '#101416');
const paint = '<rect width="100%" height="100%" fill="' + turquoise + '"/>';
// Side atlas is 500 px per original unit. Mirror stripe geometry but keep sponsors readable.
for (const s of [-1, 1]) {
	const X = (z) => 1280 - s * z * 500;
	await art(
		s > 0 ? 'port' : 'starboard',
		2560,
		820,
		paint +
			'<g transform="translate(1280 0) scale(' +
			s +
			' 1)">' +
			stripes('M-570 669H173 Q258 666 287 566 A242 242 0 0 1 757 559') +
			'<path d="M-605 304H495Q725 312 586 245L378 103Q351 81 266 81H-190" fill="none" stroke="#f59b27" stroke-width="24"/><path d="M-605 302H495Q725 312 586 245L378 103Q351 81 266 81H-190" fill="none" stroke="#d92160" stroke-width="15"/></g>' +
			num(5, X(0.68), 389) +
			type(
				X(0.3),
				602,
				'Vaillant',
				157,
				'white',
				'stroke="#002932" stroke-width="6" paint-order="stroke"'
			) +
			'<g transform="translate(' +
			(X(-0.02) - 54) +
			' 327) scale(1.23)">' +
			hare +
			'</g>' +
			type(X(1.47), 365, 'Vaillant', 75, 'white', 'font-style="italic"') +
			type(X(2.16), 464, 'GOODYEAR', 25) +
			type(X(2.23), 654, 'BOSCH', 33, '#1b2b32')
	);
}
await art(
	'bonnet',
	800,
	800,
	paint +
		stripes('M54 0L93 676H707L746 0') +
		'<g transform="translate(0 26)">' +
		num(5, 400, 105) +
		'</g><rect x="227" y="239" width="346" height="242" fill="#192426"/><circle cx="400" cy="331" r="85" fill="white"/><g transform="translate(350 264) scale(1.15)">' +
		hare +
		'</g>' +
		type(400, 464, 'Vaillant', 77) +
		'<rect x="192" y="520" width="416" height="68" fill="white"/>' +
		type(400, 569, 'KREMER', 49, '#cb3a27')
);
await art(
	'windscreen',
	1024,
	768,
	'<defs><linearGradient id="glass" x2="0.5" y2="1"><stop stop-color="#647782"/><stop offset="1" stop-color="#10191c"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#glass)"/><rect width="1024" height="153" fill="#14171a"/>' +
		type(512, 124, 'VAILLANT · KREMER', 79)
);
await art(
	'number',
	720,
	164,
	'<rect width="720" height="164" fill="#151515"/><rect x="8" y="8" width="704" height="148" rx="12" fill="#ffffff"/><rect x="10" y="10" width="69" height="144" fill="#003b91"/>' +
		type(44, 134, 'D', 45) +
		type(392, 134, 'P  IA 89', 147, '#14151b')
);
const light = root.listMaterials()[6].getBaseColorTexture();
texture(
	'lamps',
	await sharp(light.getImage()).resize({ width: 768 }).jpeg({ quality: 88 }).toBuffer(),
	'image/jpeg'
);
const surfaces = new Map();
function face(key, vertices, normals, uv) {
	if (!surfaces.has(key)) surfaces.set(key, { positions: [], normals: [], uv: [] });
	const g = surfaces.get(key);
	for (const [i, p] of vertices.entries()) {
		g.positions.push(p.x * mm, (p.y - 0.095) * mm, (p.z - 0.2065) * mm);
		g.normals.push(...normals[i].toArray());
		if (uv) g.uv.push(...uv[i]);
	}
}
const finishes = {
	metal: [silver, 'alloy'],
	dark: [black, 'rubber'],
	rim: [gold, 'alloy'],
	paint: [turquoise, 'enamel'],
	glass: ['#293a44', 'enamel'],
	rubber: ['#24242a', 'rubber'],
	trim: ['#393942', 'paint']
};
const skip = new Set([
	1, 2, 3, 4, 5, 6, 7, 8, 9, 16, 25, 34, 40, 42, 43, 47, 48, 51, 62, 63, 64, 65, 72, 73, 74
]);
scene.traverse((node) => {
	const mesh = node.getMesh();
	if (!mesh) return;
	const index = meshes.indexOf(mesh);
	if (skip.has(index)) return;
	const world = new T.Matrix4().fromArray(node.getWorldMatrix());
	const normal = new T.Matrix3().getNormalMatrix(world);
	const prim = mesh.listPrimitives()[0],
		material = root.listMaterials().indexOf(prim.getMaterial());
	for (const key of prim.listSemantics())
		if (!['POSITION', 'NORMAL'].includes(key) && !(key === 'TEXCOORD_0' && material === 6))
			prim.setAttribute(key, null);
	weldPrimitive(prim);
	simplifyPrimitive(prim, {
		simplifier: MeshoptSimplifier,
		ratio: material === 9 ? 0.41 : 0.2,
		error: 0.0035,
		lockBorder: false
	});
	const pos = prim.getAttribute('POSITION'),
		norm = prim.getAttribute('NORMAL'),
		uv = prim.getAttribute('TEXCOORD_0'),
		idx = prim.getIndices().getArray();
	for (let i = 0; i < idx.length; i += 3) {
		const ids = [idx[i], idx[i + 1], idx[i + 2]];
		const points = ids.map((j) =>
			new T.Vector3().fromArray(pos.getElement(j, [])).applyMatrix4(world)
		);
		const ns = ids.map((j) =>
			new T.Vector3().fromArray(norm.getElement(j, [])).applyNormalMatrix(normal)
		);
		const { x, y, z } = points.reduce((a, b) => a.add(b), new T.Vector3()).divideScalar(3);
		let key =
			{
				1: 'dark',
				4: 'rim',
				5: 'rubber',
				6: 'lamps',
				7: 'glass',
				8: 'metal',
				9: 'paint',
				11: 'dark'
			}[material] ?? 'dark';
		let coords;
		if (
			[56, 28].includes(index) &&
			Math.abs(x) > 0.83 &&
			z > -0.84 &&
			z < 0.35 &&
			y > 0.38 &&
			y < 0.93
		)
			continue;
		if (key === 'lamps') coords = ids.map((j) => uv.getElement(j, []));
		if (key === 'paint') {
			if (z > 1.08 && Math.abs(x) < 0.675 && y > 0.58) {
				key = 'bonnet';
				coords = points.map((p) => [0.5 + p.x / 1.35, Math.min(0.995, (p.z - 1.08) / 1.44)]);
			} else if (Math.abs(x) > 0.64 && y < 1.46) {
				key = x > 0 ? 'port' : 'starboard';
				coords = points.map((p) => [
					(1280 - Math.sign(x) * p.z * 500) / 2560,
					1 - (p.y * 500) / 820
				]);
			}
		}
		if (index === 24) {
			key = 'windscreen';
			coords = points.map((p) => [0.5 + p.x / 1.32, (1.448 - p.y) / 0.588]);
		}
		face(key, points, ns, coords);
	}
});
for (const [key, g] of surfaces) {
	const geo = new T.BufferGeometry();
	geo.setAttribute('position', new T.Float32BufferAttribute(g.positions, 3));
	geo.setAttribute('normal', new T.Float32BufferAttribute(g.normals, 3));
	if (g.uv.length) geo.setAttribute('uv', new T.Float32BufferAttribute(g.uv, 2));
	add(geo, ...(finishes[key] ?? ['#ffffff', key]));
}
for (const s of [-1, 1]) {
	const front = s > 0;
	at(
		[0, ((front ? 0.386 : 0.555) - 0.095) * mm, ((front ? 2.574 : -2.145) - 0.2065) * mm],
		[0, front ? 0 : pi, 0],
		() => badge('number', 454, 108)
	);
}
// Gold cross-spoke centres and bright machined rims.
await art(
	'basket',
	512,
	512,
	'<rect width="512" height="512" fill="#241f18"/><g transform="translate(256 256)" fill="none" stroke="#e5b254" stroke-width="8">' +
		Array.from(
			{ length: 24 },
			(_, j) => '<path transform="rotate(' + j * 15 + ')" d="M-132 -214L0 -47L132 -214"/>'
		).join('') +
		'<circle r="219"/><circle r="240" stroke-width="24" stroke="silver"/><circle r="70" fill="#d79e49"/><circle r="43" fill="#877c70"/><circle r="25" fill="#e8e4de"/></g>'
);
for (const s of [-1, 1]) {
	for (const front of [true, false]) {
		// The source front wheels are steered. Turn the whole wheel on one
		// common axis so the replacement face seats inside the tyre on both sides.
		const z = front ? 1.603 : -0.982;
		const width = front ? 222 : 266;
		const lip = front ? 15 : 30;
		at([(front ? 0.989 : 1.023) * mm * s, 314, (z - 0.2065) * mm], [0, (s * pi) / 2, 0], () => {
			const revolve = (profile, color, finish) => {
				const lathe = new T.LatheGeometry(
					profile.map(([r, d]) => new T.Vector2(r, d)),
					56
				);
				add(lathe.rotateX(pi / 2), color, finish);
			};
			revolve(
				[
					[217, -width],
					[270, -width - 4],
					[301, -width + 4],
					[313, -width + 20],
					[314, -width + 38],
					[314, -38],
					[313, -20],
					[303, -5],
					[283, 3],
					[252, 5],
					[221, 0],
					[217, -8]
				],
				'#242429',
				'rubber'
			);
			revolve(
				[
					[205, -width],
					[205, -lip],
					[207, -6],
					[213, 2],
					[223, 4],
					[226, 0],
					[226, -10]
				],
				silver,
				'alloy'
			);
			add(new T.CircleGeometry(209, 56).translate(0, 0, -lip), '#ffffff', 'basket');
			add(new T.CircleGeometry(218, 56).rotateY(pi).translate(0, 0, -width), '#252629', 'metal');
			ring([0, 0, 2], 219, 4, silver, 'alloy');
			ring([0, 0, 4], 266, 2, '#303034', 'rubber');
			rod([0, 0, -lip], [0, 0, 2], 32, silver, 'metal', 16);
			rod([0, 0, 2], [0, 0, 6], 22, '#68605a', 'metal', 6);
		});
	}
	at([s * 0.726 * mm, 0.717 * mm, 2.119 * mm], [-0.36, s * 0.075, 0], () => {
		rod([0, 0, -53], [0, 0, 0], 101, turquoise, 'enamel', 36);
		ring([0, 0, 0], 96, 10, silver, 'alloy');
		rod([0, 0, -13], [0, 0, 4], 92, '#deebf2', 'alloy', 36);
		for (let i = -5; i <= 5; i++) {
			const x = i * 15,
				y = Math.sqrt(89 ** 2 - x * x);
			rod([x, -y, 5], [x, y, 5], 2, '#8e9da4', 'alloy', 6);
		}
	});
}
await save('porsche', new URL('../../static/assets/home/', import.meta.url), {
	// Keep the white lettering legible at desk scale under the window reflection.
	finishes: {
		port: [0, 0.235],
		starboard: [0, 0.235],
		bonnet: [0, 0.26],
		enamel: [0, 0.29]
	},
	credits: {
		...root.getAsset().extras,
		changes: 'Simplified geometry, new materials, racing livery, wheels, lamps and plates.'
	}
});
