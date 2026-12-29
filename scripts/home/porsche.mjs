// Run from the spatial-elements checkout with the supplied Sketchfab GLB.
import { letteringOn } from './lettering.mjs';
import * as T from 'three';
import { add, box, rod, ring, at, pi, texture, save } from '../model-making/geometry.mjs';
import { turquoise, racingGraphics } from './porsche-livery.mjs';
import { badge } from '../workshop/graphics.mjs';
import { io, sharp, simplifyPrimitive, weldPrimitive } from './assets.mjs';
// Both scenes use the same car and the number 9 livery of the Vaillant miniature.
const { MeshoptSimplifier } = await import(import.meta.resolve('meshoptimizer'));
await MeshoptSimplifier.ready;
const car = await io.read(process.argv[2]);
const root = car.getRoot(),
	scene = root.listScenes()[0],
	meshes = root.listMeshes();
const gold = '#d69d42',
	black = '#141519',
	silver = '#d5d9de';
const mm = 4290 / 4.883;
await racingGraphics();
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
	if (key === 'banner') letteringOn(vertices, normals, uv, face);
	for (const [i, p] of vertices.entries()) {
		g.positions.push(p.x * mm, (p.y - 0.095) * mm, (p.z - 0.2065) * mm);
		g.normals.push(...normals[i].toArray());
		if (uv) g.uv.push(...uv[i]);
	}
}
const finishes = {
	letter: ['#ffffff', 'paint'],
	metal: [silver, 'alloy'],
	dark: [black, 'rubber'],
	rim: [gold, 'alloy'],
	paint: [turquoise, 'enamel'],
	glass: ['#1b2b34', 'glass'],
	rubber: ['#24242a', 'rubber'],
	trim: ['#393942', 'paint']
};
const skip = new Set([
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 16, 22, 23, 25, 34, 40, 42, 43, 47, 48, 51, 62, 63, 64, 65, 72, 73,
	74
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
		ratio: material === 9 ? 0.57 : 0.17,
		error: 0.0027,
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
		// The separate black moulding crosses the boundary of the stone guard.
		// Preserve the full strip, including its long triangles under the door.
		const moulding =
			index === 56 &&
			points.every(
				(p) => Math.abs(p.x) > 0.86 && p.y > 0.353 && p.y < 0.421 && p.z > -0.55 && p.z < 1.19
			);
		// The thin stone guard under the strip otherwise intersects the painted sill.
		if (
			index === 56 &&
			points.every(
				(p) => Math.abs(p.x) > 0.817 && p.y > 0.269 && p.y < 0.372 && p.z > -0.505 && p.z < -0.16
			)
		)
			continue;
		if (
			!moulding &&
			[56, 28].includes(index) &&
			Math.abs(x) > 0.83 &&
			z > -0.84 &&
			z < 0.35 &&
			y > 0.38 &&
			y < 0.865
		)
			continue;
		// Paint the recessed headlight surrounds and the sill return with the body.
		if (
			z > 2.12 &&
			y > 0.72 &&
			Math.abs(x) > 0.6 &&
			Math.abs(x) < 0.87 &&
			[26, 28, 56, 69].includes(index)
		)
			key = 'paint';
		if (
			!moulding &&
			y < 0.36 &&
			y > 0.234 &&
			Math.abs(x) > 0.82 &&
			z > -0.96 &&
			z < 1.03 &&
			[28, 56].includes(index)
		)
			key = 'paint';
		// Paint the wheel-arch returns and the strip above the bumper. The
		// concertina rubber below the strip and the indicator recess stay black.
		if (index === 56 && z > 1.9 && ((z < 2.09 && Math.abs(x) > 0.9) || (y > 0.598 && z > 2.26)))
			key = 'paint';
		if (key === 'lamps') coords = ids.map((j) => uv.getElement(j, []));
		// Carry the sill graphics around the stone guard as far as the rear flare.
		if (!moulding && index === 56 && Math.abs(x) > 0.83 && z > -0.6 && z < 0.22 && y < 0.38)
			key = 'paint';
		// Leave the separate mirror housings in plain enamel.
		const mirror = Math.abs(x) > 0.865 && y > 0.96 && z > 0.708 && z < 0.824;
		if (key === 'paint' && !mirror) {
			if (index === 15) {
				key = 'bonnet';
				coords = points.map((p) => {
					const v = T.MathUtils.clamp((p.z - 1.08) / 1.44, 0.001, 0.999);
					return [0.5 + p.x / 1.39, v];
				});
			} else if (y > 1.36 && z > -0.77 && z < 0.49 && Math.abs(x) < 0.68) {
				key = 'roof';
				coords = points.map((p) => [0.5 + p.x / 1.4, 0.5 + (p.z + 0.11) / 1.4]);
			} else if (Math.abs(x) > 0.47 && y < 1.22 && z < 2.49) {
				key = x > 0 ? 'port' : 'starboard';
				coords = points.map((p) => [
					(1280 - Math.sign(x) * p.z * 500) / 2560,
					// Unfold the rounded shoulders so the side markings follow the
					// wings without stretching across the top or repeating on the inside.
					1 - ((p.y + (0.9 - Math.abs(p.x)) * T.MathUtils.smoothstep(p.y, 0.52, 0.76)) * 500) / 820
				]);
			}
		}
		if (index === 24) {
			// Split triangles at the sunstrip. An opaque banner must not tint
			// the transparent area below it or bleed into the windscreen.
			const corners = points.map((p, i) => ({ p, n: ns[i], h: p.y + 0.07 * p.x * p.x - 1.366 }));
			for (const side of [1, -1]) {
				const cut = [];
				for (const [i, a] of corners.entries()) {
					const b = corners[(i + 1) % 3];
					if (side * a.h >= 0) cut.push(a);
					if (a.h * b.h < 0) {
						const t = a.h / (a.h - b.h);
						cut.push({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize() });
					}
				}
				for (let i = 2; i < cut.length; i++) {
					const tri = [cut[0], cut[i - 1], cut[i]],
						vertices = tri.map((v) => v.p);
					face(
						side > 0 ? 'banner' : 'glass',
						vertices,
						tri.map((v) => v.n),
						side > 0
							? vertices.map((p) => [
									0.5 + p.x / 1.5,
									T.MathUtils.clamp((1.486 - p.y - 0.135 * p.x * p.x) / 0.12, 0.01, 0.99)
								])
							: undefined
					);
				}
			}
			continue;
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
// Coordinates below are in millimetres. Keep all cabin pieces behind
// the original glazing and below the window sills at the belt line.
function cockpit() {
	const leather = '#212028',
		piping = '#41434a';
	box([0, 386, -246], [1450, 242, 2200], leather, 32, 'rubber');
	box([0, 705, 581], [1380, 185, 308], leather, 58, 'rubber');
	box([0, 734, -917], [1250, 186, 405], leather, 38, 'rubber');
	// Keep the parcel shelf beneath the sloping rear screen and its pillars.
	box([0, 843, -1102], [960, 125, 217], leather, 60, 'rubber');
	for (const side of [-1, 1]) {
		const cx = side * 338;
		box([side * 654, 568, -161], [110, 386, 1490], leather, 20, 'rubber');
		at([cx, 743, -371], [-0.16, 0, 0], () => {
			box([0, 0, 0], [445, 559, 130], leather, 52, 'rubber');
			box([0, 316, 5], [258, 170, 135], leather, 48, 'rubber');
			for (const s of [-1, 1]) {
				box([s * 180, 40, 65], [88, 380, 113], piping, 36, 'rubber');
				box([s * 83, 175, 71], [74, 33, 12], '#111118', 5, 'rubber');
				box([s * 83, 30, 73], [41, 260, 11], '#772b25', 5, 'rubber');
			}
		});
		rod([side * 526, 665, -956], [0, 1117, -556], 22, piping, 'alloy');
	}
	at([330, 799, 328], [0.43, 0, 0], () => {
		ring([0, 0, 0], 165, 16, black, 'rubber');
		rod([0, 0, -6], [0, 0, 190], 37, black, 'rubber');
		for (const angle of [0, pi, -pi / 2])
			rod([0, 0, 0], [161 * Math.cos(angle), 161 * Math.sin(angle), 0], 14, piping, 'metal', 8);
	});
	box([0, 1086, 288], [206, 69, 34], black, 14, 'rubber');
	rod([0, 1087, 296], [0, 1154, 251], 8, black, 'rubber');
}

// Braided gold spokes sit in a deep machined barrel, in front of the brake disc.
function wheelCentre(lip) {
	const disc = (r, d, color, finish) =>
		add(new T.CircleGeometry(r, 56).translate(0, 0, d), color, finish);
	disc(207, -lip - 57, '#151616', 'rubber');
	disc(173, -lip - 55, '#65605b', 'alloy');
	const point = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z - lip];
	for (let i = 0; i < 20; i++) {
		const a = (i * pi) / 10;
		for (const s of [-1, 1]) {
			const middle = point(117, a + s * 0.177, 2);
			rod(point(52, a, 7), middle, 6.8, gold, 'alloy', 5, 5.3);
			rod(middle, point(188, a + s * 0.47, 0), 5.3, gold, 'alloy', 5, 4.7);
		}
		rod(point(194, a, -4), point(194, a, 3), 4, silver, 'metal', 6);
	}
	ring([0, 0, -lip - 4], 195, 10, gold, 'alloy');
	ring([0, 0, -lip + 2], 181, 4, gold, 'alloy');
	rod([0, 0, -lip - 18], [0, 0, 6 - lip], 61, gold, 'alloy', 32);
	for (let i = 0; i < 5; i++) {
		const a = (i * 2 * pi) / 5;
		rod(point(44, a, 6), point(44, a, 9), 10, black, 'rubber', 10);
		rod(point(44, a, 9), point(44, a, 13), 6, silver, 'metal', 6);
	}
}

// A stepped front air dam with a continuous painted lip, black mesh
// and flared brake ducts, fitted around the centre registration plate.
function airDam() {
	const skin = (x) => 2099 - 0.000165 * x * x;
	const band = (low, high, width, color, offset) => {
		const panel = new T.PlaneGeometry(2 * width, high - low, 32, 1);
		const pos = panel.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const x = pos.getX(i);
			pos.setXYZ(i, x, pos.getY(i) + (low + high) / 2, skin(x) + offset);
		}
		panel.computeVertexNormals();
		add(panel, color, 'enamel');
	};
	// Wrap the apron and splitter around both wings, joining the stock
	// bumper at the top. Each cross-section runs continuously around the nose.
	const profile = [
		[0, 2099],
		[200, 2092.4],
		[400, 2072.6],
		[540, 2051],
		[625, 2034.55],
		[705, 2017],
		[748, 1998],
		[777, 1954],
		[794, 1890],
		[802, 1780],
		[826, 1655]
	];
	const rim = [
		...profile
			.slice(1)
			.reverse()
			.map(([x, z]) => [-x, z]),
		...profile
	];
	function fairing(rows, color) {
		const pos = [],
			indices = [];
		for (const [j, [height, inset]] of rows.entries()) {
			for (const [i, [x, z]] of rim.entries()) {
				const k = pos.length / 3;
				const turn = T.MathUtils.smoothstep(Math.abs(x), 680, 800);
				pos.push(x - Math.sign(x) * turn * inset, height, z - (1 - turn) * inset);
				if (i && j)
					indices.push(k - rim.length - 1, k - rim.length, k, k - rim.length - 1, k, k - 1);
			}
		}
		const geo = new T.BufferGeometry();
		geo.setIndex(indices);
		geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
		geo.computeVertexNormals();
		add(geo, color, 'enamel');
	}
	fairing(
		[
			[125, 0],
			[155, 4],
			[269, 4],
			[300, 0],
			[322, 6],
			[330, 67]
		],
		turquoise
	);
	fairing(
		[
			[110, 65],
			[110, -19],
			[114, -22],
			[128, -22],
			[134, -19],
			[134, 4]
		],
		turquoise
	);
	band(142, 284, 625, '#11171a', 10);
	for (let j = 0; j < 4; j++) band(153 + j * 34, 155 + j * 34, 609, '#424348', 12);
	for (let x = -600; x <= 600; x += 22)
		rod([x, 144, skin(x) + 12], [x, 282, skin(x) + 12], 1.3, '#353638', 'metal', 4);
	for (const side of [-1, 1]) {
		at([side * 350, 209, skin(350) + 9], [0, side * 0.116, 0], () => {
			box([0, 0, 0], [114, 175, 61], turquoise, 15, 'enamel');
			box([0, -14, 31], [66, 108, 5], black, 2, 'rubber');
			box([0, 36, 33], [64, 9, 6], '#924312', 1, 'paint');
		});
		// The forward-facing section of the valance curves onto the wing.
		badge('sponsors', 268, 134, (x, y) => {
			const z = 1814 - side * x;
			const end = profile.findIndex(([, depth]) => depth < z);
			const [x0, z0] = profile[end - 1],
				[x1, z1] = profile[end];
			const width = T.MathUtils.lerp(x0, x1, (z - z0) / (z1 - z0)); // follow the fairing profile
			return [side * (width - 1.6), 217 + y, z];
		});
		// Amber indicators follow the bumper's outside curve.
		at([side * 613, 390, 2048], [0, side * 0.49, 0], () => {
			box([0, 0, 0], [181, 49, 33], black, 7, 'rubber');
			box([0, 0, 24], [156, 36, 13], '#fda31b', 4, 'lens');
			for (let i = -6; i <= 6; i++) box([11 * i, 0, 31], [2, 26, 2], '#b2550e', 0, 'paint');
		});
	}
	badge('bumper', 665, 61, (x, y) => [x, y + 389, 2151 - x * x * 0.000115]);
	box([0, 208, 2103], [478, 124, 20], black, 6, 'rubber');
	badge('number', 454, 108, (x, y) => [x, 208 + y, 2114]);
	at([0, 405, -2066], [0, pi, 0], () => badge('number', 454, 108));
}

function headlamps() {
	for (const s of [-1, 1])
		at([s * 0.726 * mm, 0.717 * mm, 2.119 * mm], [-0.32, s * 0.075, 0], () => {
			rod([0, 0, -84], [0, 0, 0], 105, turquoise, 'enamel', 48);
			ring([0, 0, -3], 100, 8, turquoise, 'enamel');
			ring([0, 0, 2], 95, 5, silver, 'metal');
			ring([0, 0, 3], 89, 3, black, 'rubber');
			const lens = new T.SphereGeometry(88, 40, 16, 0, 2 * pi, 0, pi / 2)
				.scale(1, 0.23, 1)
				.rotateX(pi / 2);
			const { position, uv } = lens.attributes;
			for (let i = 0; i < position.count; i++)
				uv.setXY(i, 0.5 + position.getX(i) / 178, 0.5 - position.getY(i) / 178);
			add(lens, 'white', 'headlamp');
		});
}

cockpit();
for (const side of [-1, 1]) {
	// Underseal meets the rocker stripe at the bottom of the door.
	box([side * 736, 141, -142], [76, 38, 1514], black, 7, 'rubber');
}
airDam();
headlamps();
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
			wheelCentre(lip);
			add(new T.CircleGeometry(218, 56).rotateY(pi).translate(0, 0, -width), '#252629', 'metal');
			ring([0, 0, 2], 219, 4, silver, 'alloy');
			ring([0, 0, 4], 266, 2, '#303034', 'rubber');
			rod([0, 0, -lip], [0, 0, 2], 32, silver, 'metal', 16);
			rod([0, 0, 2], [0, 0, 6], 22, '#68605a', 'metal', 6);
		});
	}
}
await save('porsche', new URL('../../static/assets/home/', import.meta.url), {
	// Keep the white lettering legible at desk scale under the window reflection.
	finishes: {
		port: [0.04, 0.32],
		starboard: [0.04, 0.32],
		bonnet: [0, 0.41],
		roof: [0, 0.32],
		enamel: [0, 0.32],
		glass: [0.16, 0.09, 0.61],
		banner: [0, 0.59],
		headlamp: [0.06, 0.18],
		bumper: [0.03, 0.47],
		sponsors: [0, 0.24]
	},
	credits: {
		...root.getAsset().extras,
		changes: 'Simplified geometry, new materials, racing livery, wheels, lamps and plates.'
	}
});
