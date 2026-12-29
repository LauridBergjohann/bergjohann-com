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
import { cubDimensions } from './cubPose.js';
import { cubMarkings } from './cubMarkings.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
type Ring = Point[];
const yellow = 0xffbf00,
	chrome = 0xb6bfcb,
	graphite = 0x242530,
	black = 0x121219;
const pearl = 0xf2f2ef,
	alloy = 0x949ba7,
	gold = 0xffcf14;

// Metres, +Z through the spinner, +X along the wing. Each station is a
// cross-section perpendicular to the long axis of the part being lofted.
export function carbonCub() {
	const parts: BufferGeometry[] = [];
	const material = new MeshPhongMaterial({
		vertexColors: true,
		side: DoubleSide,
		shininess: 65,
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
		[-4.12, 0.105, 0.15, 0.49, 0.405],
		[-3.4, 0.15, 0.036, 0.571, 0.459],
		[-2.85, 0.196, -0.07, 0.607, 0.45],
		[-2.35, 0.245, -0.135, 0.607, 0.42],
		[-1.65, 0.325, -0.25, 0.555, 0.359],
		[-1.28, 0.365, -0.31, 0.508, 0.306],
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
			const band = Math.min(0.032, (k - b) * 0.19, (h - k) * 0.225);
			const rear = z <= -1.65;
			const half = [
				[0.56, b],
				[rear ? 1 : 0.88, b + (k - b) * (rear ? 0.04 : 0.27)],
				[1, k - band * 2.45],
				[1, k - band * 1.95],
				[1, k - band],
				[1, k + band * 0.35],
				[1, k + band],
				[1, (h + k + band) * 0.5],
				[0.985, h - Math.min(0.095, (h - k) * 0.28)],
				[0.85, h - Math.min(0.018, (h - k) * 0.11)],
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

	// Transparent panes, with a separate frame, instrument coaming,
	// tandem seats and internal diagonal braces visible through the glass.
	const windows: number[] = [];
	function pane(a: Point, b: Point, c: Point, d: Point) {
		windows.push(...a, ...b, ...c, ...a, ...c, ...d);
	}
	const doorRear = 0.8 - cubDimensions.door;
	const cabin = [
		[-1.48, 0.345, 0.51, 0.56],
		[-1.29, 0.37, 0.49, 0.8],
		[-0.76, 0.443, 0.449, 1],
		[0.68, 0.489, 0.45, 1.025],
		[0.91, 0.488, 0.454, 0.995],
		[1.455, 0.424, 0.458, 0.478]
	];
	for (const side of [-1, 1]) {
		const lower = ([z, w, y]: number[]): Point => [w * side, y, z];
		const upper = ([z, w, , y]: number[]): Point => [w * 0.89 * side, y, z];
		for (let i = 1; i < cabin.length; i++) {
			const a = cabin[i - 1],
				b = cabin[i];
			pane(lower(a), lower(b), upper(b), upper(a));
			rod(lower(a), lower(b), 0.022, yellow);
			rod(upper(a), upper(b), 0.023, i > 4 ? yellow : black);
			if (side === 1) {
				const mirror = ([x, y, z]: Point): Point => [-x, y, z];
				if (i === 5) pane(upper(a), upper(b), mirror(upper(b)), mirror(upper(a)));
				else if (i < 4) {
					const roof = [upper(a), upper(b), mirror(upper(b)), mirror(upper(a))];
					loft([roof, roof.map(([x, y, z]): Point => [x, y - 0.025, z])], yellow);
				}
			}
		}
		rod(lower(cabin[0]), upper(cabin[1]), 0.019, yellow);
		rod(upper(cabin[1]), upper(cabin[2]), 0.019, yellow);
		rod([side * 0.36, 0.5, -1.29], [-side * 0.395, 0.99, -0.48], 0.012, black);
		rod([side * 0.425, 1, 0.88], [-side * 0.1, 0.49, 1.28], 0.014, black);
		rod(
			[side * 0.48, 0.18, doorRear + 0.06],
			[side * 0.48, 0.18, doorRear + 0.255],
			0.014,
			graphite
		);
	}
	for (const z of [-0.78, 0.26]) {
		oval([0, 0.6, z], [0.291, 0.255, 0.073], 0x383432);
		oval([0, 0.813, z - 0.018], [0.165, 0.098, 0.058], 0x272327);
		for (const side of [-1, 1])
			rod([side * 0.141, 0.793, z + 0.051], [side * 0.084, 0.45, z + 0.079], 0.022, 0x927453);
	}
	oval([0, 0.46, 1.08], [0.423, 0.15, 0.157], graphite);
	rod([0, 0.458, 0.61], [0, 0.663, 0.75], 0.018, black);

	const glazing = new BufferGeometry();
	glazing.setAttribute('position', new Float32BufferAttribute(windows, 3));
	glazing.computeVertexNormals();
	const glass = new MeshPhongMaterial({
		color: 0x8eacc3,
		specular: 0xffffff,
		shininess: 92,
		transparent: true,
		opacity: 0.17,
		side: DoubleSide,
		depthWrite: false
	});
	glass.forceSinglePass = true;

	for (const side of [-1, 1]) {
		const x = (n: number) => side * n;
		rod([x(0.43), 0.44, 1.455], [x(0.435), 1, 0.91], 0.026, yellow);
		rod([x(0.486), 0.38, 0.8], [x(0.43), 1, 0.92], 0.031, black);
		rod([x(0.458), 0.38, doorRear], [x(0.413), 1, doorRear + 0.018], 0.019, yellow);
		rod([x(0.445), 0.4, doorRear - 0.14], [x(0.39), 0.93, -0.9], 0.012, graphite);
		rod([x(0.45), 0.4, doorRear - 0.1], [x(0.49), 0.4, 0.8], 0.024, yellow);
		rod([x(0.22), 0.46, 1.38], [x(0.05), 1, 0.87], 0.012, black);
		oval([x(0.35), 0.107, 1.914], [0.117, 0.16, 0.382], yellow);
		oval([x(0.243), 0.15, 2.305], [0.093, 0.103, 0.057], black);
		loft(
			[0.421, 0.436].map((r) => [
				[x(r), -0.015, 1.678],
				[x(r), -0.028, 1.932],
				[x(r - 0.023), -0.18, 1.864],
				[x(r - 0.023), -0.185, 1.652]
			]),
			graphite
		);
		rod([x(0.28), -0.17, 1.6], [x(0.32), -0.435, 1.53], 0.047, graphite);
	}
	oval([0, 0.462, 2], [0.123, 0.022, 0.21], black);
	// Station widths above are fractions of the maximum cabin width.
	// Scale the complete cabin together, leaving floats and wings independent.
	const { fuselage, halfSpan, wingChord, halfTail } = cubDimensions;
	for (const part of parts) part.scale(fuselage, 1, 1);
	glazing.scale(fuselage, 1, 1);
	// A rounded high wing with camber, dihedral, a yellow leading edge
	// and a separate control-surface seam on the trailing edge.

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
		[0, wingChord / 1.01],
		[0.55, wingChord / 1.01],
		[4.48, wingChord / 1.01],
		[4.88, 1.49],
		[5.13, 1.31],
		[halfSpan - 0.125, 1.01],
		[halfSpan - 0.032, 0.56],
		[halfSpan, 0.14]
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
		oval(
			[x(halfSpan - 0.045), 1.18, 0.86],
			[0.046, 0.044, 0.081],
			side === 1 ? 0xf74030 : 0x19bda0
		);
		for (const z of [0.06, 1.08]) {
			rod([x(0.455 * fuselage), -0.325, 0.54], [x(3.43), 1.08, z], 0.029);
			rod([x(1.95), 0.39, (z + 0.54) / 2], [x(1.95), 1.04, z], 0.014);
		}
		// Aileron breaks, hinges, rib tapes and inspection fasteners.
		for (const r of [0.65, 2.52, 4.52]) {
			rod([x(r), 1.119 + r * 0.025, 0.17], [x(r), 1.056 + r * 0.025, -0.185], 0.009, graphite);
			rod([x(r), 1.009 + r * 0.025, 0.14], [x(r), 0.962 + r * 0.025, 0.14], 0.017, graphite);
		}
		for (let r = 0.62; r < 4.56; r += 0.285) {
			rod([x(r), 1.165 + r * 0.025, 0.581], [x(r), 1.111 + r * 0.025, 0.187], 0.005, chrome);
			rod([x(r), 1.178 + r * 0.025, 0.96], [x(r), 1.178 + r * 0.025, 1.005], 0.014, chrome);
		}
		if (side === 1) rod([x(0.33), 1.16, 0.81], [x(0.33), 1.39, 0.698], 0.008, graphite);
		rod([x(0.44 * fuselage), -0.324, 1.36], [x(0.455 * fuselage), 0.397, 1.36], 0.007, 0x935314);
		for (let i = 0; i < 5; i++)
			oval([x(0.453 * fuselage), 0.3 - i * 0.115, 1.371], [0.012, 0.013, 0.012], chrome);
		// Braced stabilizer and fin.
		oval([x(0.66), 0.351, -3.973], [halfTail - 0.66, 0.044, 0.515], chrome);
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
	for (const side of [-1, 1]) {
		rod([side * 0.036, 0.415, -4.279], [side * 0.039, 1.425, -4.233], 0.009, graphite);
		rod([side * 0.045, 1.061, -4.235], [side * 0.046, 1.063, -4.48], 0.008, graphite);
		rod([side * 0.18, 0.394, -4.1], [side * (halfTail - 0.095), 0.372, -4.1], 0.008, alloy);
	}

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
		// Raised rectangular anti-slip pads sit flush with the sloping deck.
		// Follow the local chine, including the upturn towards the bow.
		for (const [z, w, l, d, slope] of [
			[-1.57, 0.14, 0.31, -0.973, -0.016],
			[-0.273, 0.19, 0.38, -0.99, -0.003],
			[0.43, 0.17, 0.27, -0.99, 0.006],
			[1.775, 0.17, 0.315, -0.96, 0.05],
			[2.43, 0.12, 0.19, -0.895, 0.143]
		]) {
			loft(
				[-l / 2, l / 2].map((t) => [
					[x - w, d + slope * t, z + t],
					[x + w, d + slope * t, z + t],
					[x + w, d + slope * t + 0.009, z + t],
					[x - w, d + slope * t + 0.009, z + t]
				]),
				0x92979c
			);
		}
		const aft = x + side * 0.095;
		rod([aft, -0.93, -2.53], [aft, -1.115, -2.605], 0.021, graphite);
		oval([aft, -1.107, -2.679], [0.021, 0.151, 0.093], chrome);
		rod([x, -0.951, -1.89], [x, -0.93, -2.539], 0.011, alloy);
		rod([x, -1.287, 2.308], [x, -1.36, 2.47], 0.021, chrome);
		rod([x - 0.039, -1.36, 2.47], [x + 0.039, -1.36, 2.47], 0.093, black);
		rod([x - 0.042, -1.36, 2.47], [x + 0.042, -1.36, 2.47], 0.051, chrome);
		for (const z of [-0.8, 1.305]) {
			rod([x, -0.995, z], [side * 0.345 * fuselage, -0.276, z * 0.69], 0.036, pearl);
			rod([x, -0.995, z], [-side * 0.345 * fuselage, -0.276, z * 0.69], 0.012, chrome);
			rod([x, -0.995, z], [side * 0.376 * fuselage, -0.345, 0.406], 0.022, chrome);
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
	skin.castShadow = skin.receiveShadow = true;
	const decals = cubMarkings(body);
	decals.mesh.scale.x = fuselage;
	aircraft.add(new Mesh(glazing, glass), decals.mesh);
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
			glazing.dispose();
			glass.dispose();
			decals.dispose();
			skin.geometry.dispose();
			propeller.geometry.dispose();
			material.dispose();
		}
	};
}
