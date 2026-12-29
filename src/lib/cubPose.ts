export type Point = readonly [number, number, number];
export type CubView = { eye: Point; neutral: Point };
export const preview: CubView = { eye: [0, 0, 3.8], neutral: [0, 0, 3.8] };
// The spinner and rudder set the longitudinal datum. Keep the ratios from
// the three-view drawing (inches) in both the geometry and its projection.
const inch = (2.679 + 4.58) / 280;
export const cubDimensions = {
	halfSpan: (411 * inch) / 2,
	wingChord: 63 * inch,
	halfTail: (118 * inch) / 2,
	fuselage: 29 * inch,
	door: 50 * inch
};
export const approachHandle = [5.1, -0.27, -4.32] as const;
export const bufferSpan = 1.65;

// This transform is authored once per responsive layout. Only the neutral
// eye enters it, never the moving eye. All distances are in panel widths.
export function cubRig([x, y, z]: Point) {
	const depth = 0.56,
		u = -0.197,
		v = -0.082;
	const scale = (0.133 * (z - depth)) / z;
	return {
		origin: [u + ((x - u) * depth) / z, v + ((y - v) * depth) / z, depth] as Point,
		scale,
		yaw: Math.atan2(x - u, z),
		pitch: 0.094 - Math.atan2(y - v, Math.hypot(x - u, z))
	};
}

// The transparent drawing buffer is a crop of the plane z=0. The HTML
// homography applies the rest of the world-to-screen projection.
export function intersect([x, y, z]: Point, [a, b, c]: Point) {
	return [(x * c - z * a) / (c - z), (y * c - z * b) / (c - z)] as const;
}

export function cubProjection({ eye, neutral }: CubView) {
	const rig = cubRig(neutral);
	const [a, b, c] = approachHandle;
	const yaw = Math.atan2(-a, -c),
		pitch = Math.asin(b / Math.hypot(a, b, c));
	function turn([x, y, z]: Point, ry: number, rx: number): Point {
		const f = y * Math.sin(rx) + z * Math.cos(rx);
		return [
			x * Math.cos(ry) + f * Math.sin(ry),
			y * Math.cos(rx) - z * Math.sin(rx),
			f * Math.cos(ry) - x * Math.sin(ry)
		];
	}
	function local(p: Point): Point {
		const [x, y, z] = turn(turn(p, yaw, pitch), rig.yaw, rig.pitch);
		return [
			rig.origin[0] + x * rig.scale,
			rig.origin[1] + y * rig.scale,
			rig.origin[2] + z * rig.scale
		];
	}
	const pixel = (u: number, v: number) =>
		(200 + u * 400).toFixed(2) + ',' + (125 - v * 400).toFixed(2);
	const point = (p: Point) => pixel(...intersect(local(p), eye));
	const floor = (x: number, z: number, y = -1.52) => point([x, y, z]);
	const line = (x: number, z: number, i: number, j: number) =>
		'M' + floor(x, z) + 'L' + floor(i, j);
	let grid = '';
	for (let i = -16; i <= 8; i++) if (i !== 0) grid += line(-16, i, 8, i) + line(i, -16, i, 8);
	const axes = [line(-16, 0, 8, 0), 'M' + floor(0, 0) + 'L' + floor(0, 0, 5), line(0, -16, 0, 8)];
	// Low-cost silhouettes follow the high wing, cowling, tail and stepped
	// floats. Their light projection is fixed on the receiver, their hit
	// projection changes with the observer. No GPU readback per pointer event.
	function silhouette(project: (p: Point) => string) {
		return outlines.map((points) => 'M' + points.map(project).join('L') + 'Z').join('');
	}
	const shadow = silhouette((p) => {
		const [x, y, z] = local(p);
		return pixel(x + 0.13 * z, y - 0.09 * z);
	});
	return { grid, axes, shadow, hit: silhouette(point), local };
}

const { halfSpan, halfTail, fuselage } = cubDimensions;
const outlines: Point[][] = [
	[
		[-halfSpan, 1.18, 0.85],
		[-5.15, 1.16, 1.32],
		[0, 1.04, 1.47],
		[5.15, 1.16, 1.32],
		[halfSpan, 1.18, 0.85],
		[5.21, 1.16, 0.06],
		[0, 1.04, -0.14],
		[-5.21, 1.16, 0.06]
	],
	[
		[0, 0.12, 2.7],
		[-0.42, 0.43, 2.1],
		[-fuselage / 2, 1, 0.65],
		[0, 0.35, -4.45],
		[fuselage / 2, 0.2, -0.4],
		[0.44, -0.38, 1.5],
		[0.32, -0.24, 2.2]
	],
	[
		[-halfTail, 0.36, -4],
		[0, 0.36, -3.46],
		[halfTail, 0.36, -4],
		[0, 0.36, -4.45]
	],
	[
		[0, 0.35, -3],
		[0, 1.48, -4.1],
		[0, 0.35, -4.6]
	]
];
for (const x of [-1.054, 1.054])
	outlines.push([
		[x, -0.85, 3],
		[x - 0.25, -0.98, 2.1],
		[x - 0.18, -0.95, -2.55],
		[x + 0.16, -1.13, -2.55],
		[x + 0.28, -1.51, 0.1],
		[x + 0.2, -1.34, 2]
	]);
