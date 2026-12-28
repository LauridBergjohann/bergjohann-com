// The SVG work plane and the WebGL renderer share one camera, aircraft
// frame and 8:5 viewport. This small projection also runs during SSR.
export const cameraHeight = 4.65;
export const cameraDistance = 16;
export const fieldOfView = 24.8;
export const approachHandle = [4.5, -0.18, -4.7] as const;
const [dx, dy, dz] = approachHandle;
const yaw = Math.atan2(-dx, -dz);
const pitch = Math.asin(dy / Math.hypot(dx, dy, dz));
const distance = Math.hypot(cameraHeight, cameraDistance);
const focus = 125 / Math.tan((fieldOfView * Math.PI) / 360);

// Same YXZ rotation as the final tangent of the flight path.
export function projectPoint(x: number, y: number, z: number) {
	const rise = y * Math.cos(pitch) - z * Math.sin(pitch);
	const forward = y * Math.sin(pitch) + z * Math.cos(pitch);
	const lateral = x * Math.cos(yaw) + forward * Math.sin(yaw);
	const depth = forward * Math.cos(yaw) - x * Math.sin(yaw);
	const scale = focus / (distance - (cameraHeight * rise + cameraDistance * depth) / distance);
	return [
		200 + scale * lateral,
		125 - (scale * (cameraDistance * rise - cameraHeight * depth)) / distance
	];
}
const floor = -1.52;
const point = (x: number, z: number, y = floor) =>
	projectPoint(x, y, z)
		.map((v) => v.toFixed(2))
		.join(',');
const line = (x: number, z: number, a: number, b: number) => 'M' + point(x, z) + 'L' + point(a, b);
export const grid = Array.from({ length: 31 }, (_, i) => i - 21)
	.filter((n) => n !== 0)
	.map((n) => line(-21, n, 9, n) + line(n, -21, n, 9))
	.join('');
export const axes = [
	line(-21, 0, 9, 0),
	'M' + point(0, 0) + 'L' + point(0, 0, 5),
	line(0, -21, 0, 9)
];
