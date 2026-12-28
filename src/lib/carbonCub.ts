import {
	BufferGeometry,
	Color,
	CylinderGeometry,
	DoubleSide,
	Float32BufferAttribute,
	Group,
	Mesh,
	MeshPhongMaterial,
	SphereGeometry,
	Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
type Ring = Point[];
const yellow = 0xffb400,
	chrome = 0xc3d0dd,
	graphite = 0x182338,
	black = 0x101524;
const pearl = 0xf3f7ff,
	glass = 0x183048,
	gold = 0xffce26;

// Metres, +Z through the spinner, +X along the wing. Each station is a
// cross-section perpendicular to the long axis of the part being lofted.
export function carbonCub() {
	const parts: BufferGeometry[] = [];
	const material = new MeshPhongMaterial({
		vertexColors: true,
		side: DoubleSide,
		shininess: 42,
		specular: 0x484f5e
	});

	function paint(mesh: BufferGeometry, tint: number) {
		const color = new Color(tint);
		const colors = new Float32Array(mesh.attributes.position.count * 3);
		for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
		mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
		mesh.deleteAttribute('uv');
		parts.push(mesh);
	}
	function loft(rings: Ring[], colors: number | number[]) {
		const count = rings[0].length;
		const indices: number[] = [];
		for (let i = 0; i < rings.length - 1; i++) {
			for (let j = 0; j < count; j++) {
				const a = i * count + j,
					b = i * count + ((j + 1) % count);
				indices.push(a, b, b + count, a, b + count, a + count);
			}
		}
		// Cap each end independently of the polished side normals.
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new Float32BufferAttribute(rings.flat(2), 3));
		geometry.setIndex(indices);
		geometry.computeVertexNormals();
		const surface = geometry.toNonIndexed();
		const color = new Color();
		const rgb: number[] = [];
		for (let i = 0; i < indices.length; i++) {
			color.set(Array.isArray(colors) ? colors[Math.floor(i / 6) % count] : colors);
			rgb.push(color.r, color.g, color.b);
		}
		surface.setAttribute('color', new Float32BufferAttribute(rgb, 3));
		parts.push(surface);
		for (const ring of [rings[0], rings[rings.length - 1]]) {
			const cap = new BufferGeometry();
			const points: number[] = [];
			for (let i = 2; i < count; i++) points.push(...ring[0], ...ring[i - 1], ...ring[i]);
			cap.setAttribute('position', new Float32BufferAttribute(points, 3));
			cap.computeVertexNormals();
			paint(cap, typeof colors === 'number' ? colors : colors[colors.length >> 1]);
		}
	}
	function rod(from: Point, to: Point, radius: number, color = chrome, tip = radius) {
		const v = new Vector3(...to).sub(new Vector3(...from));
		const piece = new CylinderGeometry(tip, radius, v.length(), 8).toNonIndexed();
		// The cylinder is built on its local Y axis.
		const middle = new Vector3(...from).addScaledVector(v, 0.5);
		piece.rotateX(Math.PI / 2);
		piece.lookAt(v);
		piece.translate(...middle.toArray());
		paint(piece, color);
	}
	function oval(center: Point, radii: Point, color: number) {
		const mesh = new SphereGeometry(1, 16, 10).toNonIndexed();
		mesh.scale(...radii).translate(...center);
		paint(mesh, color);
	}
	// Tail cone, cabin sill and engine cowling. The two swept pinstripes
	// are bands of the same skin, so they cannot intersect the fuselage.
	const body = [
		// z, half width, bottom, sill, paint break
		[-4.5, 0.04, 0.22, 0.38, 0.32],
		[-4.12, 0.105, 0.15, 0.46, 0.39],
		[-3.4, 0.15, 0.06, 0.55, 0.42],
		[-2.35, 0.245, -0.13, 0.571, 0.32],
		[-1.28, 0.365, -0.31, 0.508, 0.226],
		[-0.45, 0.465, -0.43, 0.447, 0.117],
		[0.11, 0.496, -0.449, 0.45, -0.005],
		[0.48, 0.5, -0.455, 0.46, -0.103],
		[0.98, 0.477, -0.406, 0.46, -0.227],
		[1.36, 0.45, -0.365, 0.475, -0.29],
		[1.9, 0.406, -0.265, 0.46, -0.225],
		[2.25, 0.354, -0.19, 0.395, -0.16],
		[2.34, 0.274, -0.11, 0.32, -0.09]
	];
	loft(
		body.map(([z, w, b, h, k]) => {
			const band = Math.min(0.038, (k - b) * 0.19, (h - k) * 0.15);
			const half = [
				[0.56, b],
				[0.88, b + (k - b) * 0.27],
				[0.97, k - band * 2],
				[0.98, k - band * 1.35],
				[0.99, k - band],
				[1, k + band * 0.35],
				[1, k + band],
				[1, (h + k + band) * 0.5],
				[0.985, h - 0.095],
				[0.85, h - 0.018],
				[0.5, h]
			];
			return [...half, ...half.toReversed().map(([x, y]) => [-x, y])].map(([x, y]): Point => [
				x * w,
				y,
				z
			]);
		}),
		[
			chrome,
			chrome,
			yellow,
			chrome,
			black,
			chrome,
			yellow,
			yellow,
			yellow,
			yellow,
			yellow,
			yellow,
			yellow,
			yellow,
			yellow,
			chrome,
			black,
			chrome,
			yellow,
			chrome,
			chrome,
			chrome
		]
	);

	// Dark wraparound glazing including the sloped windscreen.
	const cabin = [
		[-1.42, 0.335, 0.47, 0.59],
		[-1.13, 0.39, 0.39, 0.84],
		[-0.65, 0.45, 0.37, 1],
		[0.68, 0.489, 0.38, 1.025],
		[0.91, 0.488, 0.39, 0.99],
		[1.455, 0.423, 0.418, 0.477]
	];
	loft(
		cabin.map(([z, w, b, h]) => [
			[-w, b, z],
			[w, b, z],
			[w * 0.88, h, z],
			[-w * 0.88, h, z]
		]),
		[black, glass, graphite, glass]
	);
	for (const side of [-1, 1]) {
		const x = (n: number) => side * n;
		rod([x(0.43), 0.44, 1.455], [x(0.435), 1, 0.91], 0.026, yellow);
		rod([x(0.486), 0.38, 0.8], [x(0.43), 1, 0.92], 0.031, black);
		rod([x(0.47), 0.38, -0.4], [x(0.422), 1, -0.38], 0.019, yellow);
		rod([x(0.46), 0.37, -0.59], [x(0.39), 0.93, -0.9], 0.012, graphite);
		rod([x(0.46), 0.4, -0.54], [x(0.49), 0.4, 0.8], 0.024, yellow);
		rod([x(0.22), 0.46, 1.38], [x(0.05), 1, 0.87], 0.012, black);
		oval([x(0.35), 0.107, 1.948], [0.112, 0.2, 0.365], yellow);
		oval([x(0.243), 0.15, 2.305], [0.093, 0.103, 0.057], black);
		oval([x(0.415), -0.093, 1.802], [0.028, 0.09, 0.164], graphite);
		rod([x(0.28), -0.17, 1.6], [x(0.32), -0.435, 1.53], 0.047, graphite);
	}
	oval([0, 0.462, 2], [0.123, 0.022, 0.21], black);
	// A rounded high wing with camber, dihedral, a yellow leading edge
	// and a separate control-surface seam on the trailing edge.
	const alloy = 0x8c9fb7;
	const chord = [
		[0.53, 0],
		[0.51, 0.036],
		[0.435, 0.066],
		[0.25, 0.088],
		[0.02, 0.079],
		[-0.242, 0.046],
		[-0.25, 0.045],
		[-0.48, 0.009],
		[-0.48, -0.012],
		[-0.25, -0.021],
		[-0.24, -0.021],
		[0.2, -0.038],
		[0.438, -0.031],
		[0.51, -0.02]
	];
	const span = [
		[0, 1.58],
		[0.55, 1.58],
		[4.48, 1.55],
		[4.88, 1.49],
		[5.13, 1.31],
		[5.29, 1.01],
		[5.38, 0.56],
		[5.39, 0.14]
	];
	for (const side of [-1, 1]) {
		const x = (n: number) => side * n;
		loft(
			span.map(([r, width]) =>
				chord.map(([z, y]): Point => [x(r), 1.04 + r * 0.025 + y * width, 0.55 + z * width])
			),
			[
				yellow,
				gold,
				alloy,
				alloy,
				alloy,
				graphite,
				alloy,
				yellow,
				chrome,
				graphite,
				chrome,
				chrome,
				yellow,
				yellow
			]
		);
		oval([x(5.36), 1.18, 0.86], [0.046, 0.044, 0.081], side === 1 ? 0xf74030 : 0x19bda0);
		for (const z of [0.06, 1.08]) {
			rod([x(0.455), -0.325, 0.54], [x(3.43), 1.08, z], 0.029);
			rod([x(1.95), 0.39, (z + 0.54) / 2], [x(1.95), 1.04, z], 0.014);
		}
		// Braced stabilizer and fin.
		oval([x(0.66), 0.351, -3.973], [0.995, 0.044, 0.515], chrome);
		rod([x(0.085), 1.205, -4.094], [x(1.2), 0.36, -4.04], 0.01);
		rod([x(0.08), 0.182, -4.123], [x(1.2), 0.36, -4.04], 0.01);
	}
	const fin = [
		[0.25, -4.55, -3.1],
		[0.48, -4.58, -2.98],
		[0.66, -4.56, -3.34],
		[1.12, -4.48, -3.59],
		[1.35, -4.395, -3.8],
		[1.47, -4.26, -3.988],
		[1.49, -4.18, -4.08]
	];
	loft(
		fin.map(([y, back, front]) => [
			[-0.029, y, back],
			[0.029, y, back],
			[0.047, y, front],
			[-0.047, y, front]
		]),
		chrome
	);
	rod([0, 0.415, -4.279], [0, 1.425, -4.233], 0.044, graphite);
	oval([0, 1.019, -3.95], [0.062, 0.085, 0.185], yellow);

	// Twin stepped V-bottom floats. Split the keel at the step, leaving
	// a continuous deck, spray rails, cross tubes and diagonal rigging.
	const hull = [
		// station, half beam, deck, keel
		[-2.586, 0.117, -0.938, -1.11],
		[-1.95, 0.187, -0.97, -1.196],
		[-0.42, 0.258, -0.995, -1.334],
		[0.07, 0.277, -0.997, -1.36],
		[0.076, 0.277, -0.997, -1.515],
		[1.32, 0.274, -0.99, -1.472],
		[2.125, 0.247, -0.95, -1.344],
		[2.65, 0.162, -0.874, -1.173],
		[2.93, 0.074, -0.823, -0.968],
		[3, 0.014, -0.829, -0.881]
	];
	for (const side of [-1, 1]) {
		const x = 1.054 * side;
		loft(
			hull.map(([z, w, d, k]) => [
				[x - w * 0.86, d, z],
				[x + w * 0.86, d, z],
				[x + w, d - 0.04, z],
				[x + w, d - 0.085, z],
				[x + w, (k + d) * 0.5, z],
				[x, k, z],
				[x - w, (k + d) * 0.5, z],
				[x - w, d - 0.085, z],
				[x - w, d - 0.04, z]
			]),
			[pearl, pearl, graphite, pearl, chrome, chrome, pearl, graphite, pearl]
		);
		for (const z of [-1.22, -0.52, 0.17, 0.81, 1.455]) {
			oval([x, -0.985, z], [0.108, 0.019, 0.106], 0x526279);
		}
		for (const z of [-0.8, 1.305]) {
			rod([x, -0.995, z], [side * 0.345, -0.276, z * 0.69], 0.045, pearl);
			rod([x, -0.995, z], [-side * 0.345, -0.276, z * 0.69], 0.012, chrome);
			rod([x, -0.995, z], [side * 0.376, -0.345, 0.406], 0.03, chrome);
		}
	}
	for (const z of [-0.8, 1.305]) rod([-1.052, -0.986, z], [1.052, -0.986, z], 0.042, pearl);

	rod([0, 0.113, 2.3], [0, 0.113, 2.469], 0.12, black);
	rod([0, 0.113, 2.405], [0, 0.113, 2.49], 0.16, graphite, 0.134);
	rod([0, 0.113, 2.49], [0, 0.113, 2.679], 0.134, black, 0.023);
	const aircraft = new Group();
	const join = () => {
		const mesh = new Mesh(mergeGeometries(parts), material);
		parts.length = 0;
		aircraft.add(mesh);
		return mesh;
	};
	const skin = join();
	for (const side of [-1, 1]) {
		const blade = [
			[0.1, 0.035, 0],
			[0.27, 0.082, 0.014],
			[0.72, 0.071, 0.061],
			[0.973, 0.038, 0.113],
			[1.013, 0.018, 0.112]
		];
		loft(
			blade.map(([y, w, x]) => [
				[side * (x - w), side * y, -0.019],
				[side * (x + w), side * y, -0.011],
				[side * (x + w), side * y, 0.012],
				[side * (x - w), side * y, 0.025]
			]),
			graphite
		);
		oval([side * 0.11, side * 0.978, 0], [0.038, 0.052, 0.025], gold);
	}
	const propeller = join();
	propeller.position.set(0, 0.113, 2.393);
	return {
		aircraft,
		propeller,
		dispose() {
			skin.geometry.dispose();
			propeller.geometry.dispose();
			material.dispose();
		}
	};
}
