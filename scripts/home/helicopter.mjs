// A small electric RC helicopter. The boom runs along -X, and the skids
// sit on the tabletop. All dimensions use the model workshop's millimetres.
import { at, ball, box, pi, rod, save, sheet, wire } from '../model-making/geometry.mjs';

const orange = '#ff5a14',
	ivory = '#fff4db',
	carbon = '#1c212c',
	alloy = '#99a4ab';
const blue = '#093443',
	glass = '#183445';
const hub = [9, 91, 0];

// Form the canopy around an elliptical former. Separate bands wrap around
// the fuselage so the belt and cockpit follow the same compound curve.
const formers = [
	[-44, 49, 5, 6],
	[-34, 47, 13, 14],
	[-15, 46, 22, 23],
	[6, 46, 25, 28],
	[26, 46, 24, 29],
	[43, 45, 21, 26],
	[58, 42, 16, 20],
	[69, 39, 10, 12],
	[75, 38, 4, 6],
	[76, 38, 0, 0]
];
function skin(x, angle, d = 0) {
	const next = Math.max(
		1,
		formers.findIndex((f) => f[0] >= x)
	);
	const a = formers[next - 1],
		b = formers[next];
	const mix = (i) => a[i] + ((b[i] - a[i]) * (x - a[0])) / (b[0] - a[0]);
	return [x, mix(1) + (mix(3) + d) * Math.sin(angle), (mix(2) + d) * Math.cos(angle)];
}
function band(lo, hi, color) {
	sheet(
		formers.map(([x]) => Array.from({ length: 17 }, (_, i) => skin(x, lo + ((hi - lo) * i) / 16))),
		color,
		'enamel'
	);
}
band(-pi / 2, -0.46, blue);
band(-0.46, -0.21, ivory);
band(-0.21, pi + 0.21, orange);
band(pi + 0.21, pi + 0.46, ivory);
band(pi + 0.46, 1.5 * pi, blue);

for (const s of [1, -1]) {
	// Wraparound tinted canopy and the narrow frame between the doors.
	const sections = [
		[-3, 0.12, 0.66],
		[6, 0.01, 0.96],
		[26, -0.05, 1.44],
		[43, -0.09, 1.52],
		[58, -0.12, 1.52],
		[69, -0.06, 1.51],
		[73, 0.16, 1.45]
	];
	const rows = sections.map(([x, lo, hi]) =>
		Array.from({ length: 13 }, (_, i) => {
			const [u, y, z] = skin(x, lo + ((hi - lo) * i) / 12, 0.85);
			return [u, y, z * s];
		})
	);
	sheet(rows, glass, 'lens');
	wire(
		rows.map((row) => row[0]),
		0.73,
		carbon
	);
	wire(
		rows.map((row) => row.at(-1)),
		0.65,
		ivory
	);
	wire(rows[2], 1.2, carbon);
	wire(rows[0], 0.7, carbon);
	box([-12, 48, 22.9 * s], [7, 1.2, 1.1], ivory, 0.4);
	// Landing gear, bent toes and diagonal braces into the tail boom.
	wire(
		[
			[-34, 2, 23 * s],
			[47, 2, 23 * s],
			[53, 3, 23 * s],
			[60, 8, 23 * s]
		],
		2,
		carbon
	);
	for (const x of [-18, 34]) {
		rod([x, 3, 23 * s], [x, 25, 11 * s], 2.65, ivory);
		rod([x - 3, 2, 23 * s], [x + 3, 2, 23 * s], 2.45, carbon);
	}
	rod([-24, 26, 12 * s], [-92, 52, 2 * s], 0.95, alloy, 'metal');
	for (let i = 0; i < 4; i++) box([-22 + i * 3, 58, 16.9 * s], [1.3, 5, 1.25], carbon, 0.35);
}
ball([66, 31, 0], [6, 4, 5], ivory, 'lens');
rod([-37, 48, 0], [-138, 59, 0], 7, carbon, 'paint', 20, 3.8);
rod([-48, 49, 0], [-77, 52.3, 0], 6.9, orange, 'paint', 20, 6);
rod([-76, 52.3, 0], [-84, 53, 0], 6.2, ivory, 'paint', 20, 5.9);
box([-105, 56, 0], [12, 2.1, 50], orange, 1);
for (const s of [-1, 1]) box([-105, 56, 24 * s], [12, 2.2, 3], ivory, 0.6);
at([-135, 60, 0], [0, 0, 0.38], () => {
	box([0, 5, 0], [12, 53, 2.8], orange, 1.1);
	box([0, 22, 0], [12.2, 5, 3], ivory, 0.3);
	box([0, 28, 0], [12.2, 6, 3], carbon, 0.3);
});
rod([-136, 59, -5], [-136, 59, 9], 4.7, alloy, 'metal');
at([-136, 59, 10], [0, 0, -0.6], () => {
	box([0, 0, 0], [41, 5, 1.2], carbon, 0.45);
	for (const s of [-1, 1]) box([s * 19, 0, 0], [4, 5, 1.3], ivory, 0.4);
});
ball([-136, 59, 12], [3, 3, 2.5], orange);
rod([9, 70, 0], hub, 2.1, alloy, 'metal');
rod([9, 74, 0], [9, 81, 0], 7.2, carbon);
rod([9, 80, 0], [9, 82, 0], 7.7, alloy, 'metal');
for (const s of [-1, 1]) rod([9, 81, 5 * s], [9 + 6 * s, 91, 1 * s], 0.85, alloy, 'metal');
// Hold the two blades diagonally above the model, with the tips clear
// of the monitor. Painted witness marks are visible from above.
at(hub, [0, 0.69, 0], () => {
	rod([-20, 0, 0], [20, 0, 0], 2.8, carbon);
	for (const s of [-1, 1]) {
		box([s * 68, 0, 0], [106, 2, 11], carbon, 0.95);
		box([s * 114, 0, 0], [3, 2.15, 11], ivory, 0.4);
		box([s * 126, 0, 0], [11, 2, 11], orange, 0.85);
	}
});
ball([9, 94, 0], [5.3, 2.8, 5.3], orange);
await save('helicopter', new URL('../../static/assets/home/', import.meta.url));
