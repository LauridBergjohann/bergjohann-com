import { box, ball, rod, wire, sheet, ring, pi, steel, silver, ivory } from './geometry.mjs';
const teal = '#26a79e',
	mahogany = '#842e16',
	deck = '#b6532d';
export function boat() {
	const span = (x) =>
		x < 0 ? 57 + (7 * x) / 195 : 57 * Math.sqrt(Math.max(0.0005, 1 - (x / 196) ** 2));
	const sheer = (x) => 69 + 10 * (x / 196) ** 2 + Math.max(x, 0) * 0.023;
	const xs = Array.from({ length: 57 }, (_, i) => 196 * Math.sin(((i - 28) * pi) / 56));
	const hull = (t, k, s) =>
		xs.map((x) => [
			x,
			16 + t * (sheer(x) - 16) + (1 - t) * 34 * (Math.max(0, x) / 196) ** 5,
			s * span(x) * k
		]);
	for (const s of [-1, 1]) {
		const h = (t, k) => hull(t, k, s);
		sheet([h(0, 0), h(0.18, 0.63), h(0.31, 0.89)], ivory);
		sheet([h(0.31, 0.89), h(0.39, 0.92)], '#006758', 'lacquer');
		sheet([h(0.39, 0.92), h(0.415, 0.93)], ivory);
		sheet([h(0.415, 0.93), h(0.68, 0.982), h(1, 1)], mahogany, 'lacquer');
		for (let i = 0; i < 5; i++) {
			const y = 0.44 + 0.1 * i;
			wire(h(y, 0.937 + i * 0.014), 0.29, i % 2 ? '#9c4127' : '#6f2814', 'lacquer');
		}
		wire(h(1, 1), 1.2, silver, 'metal');
		wire(h(0.27, 0.829), 0.75, silver, 'metal');
		for (let i = 0; i < 4; i++) {
			const x = -130 + i * 12;
			ball([x, sheer(x) - 10, s * span(x)], [3.3, 1.9, 1.7], silver, 'metal');
		}
		for (const x of [-156, 116]) {
			const z = s * (span(x) - 8);
			rod([x, sheer(x), z], [x, sheer(x) + 4, z], 1.6, silver, 'metal');
			rod([x - 5, sheer(x) + 4, z], [x + 5, sheer(x) + 4, z], 1, silver, 'metal');
		}
	}
	sheet(
		[
			[
				[-196, 79, -50],
				[-196, 79, 50]
			],
			[
				[-196, 37, -45],
				[-196, 37, 45]
			],
			[
				[-196, 16, 0],
				[-196, 16, 0]
			]
		],
		mahogany
	);
	const top = (z) => xs.map((x) => [x, sheer(x), span(x) * z]);
	sheet([top(-1), top(1)], deck, 'lacquer');
	for (let i = -9; i <= 9; i++) {
		const z = i * 5;
		wire(
			xs.filter((x) => span(x) > Math.abs(z) + 3).map((x) => [x, sheer(x) + 0.4, z]),
			0.39,
			'#fdd29a'
		);
	}
	// Upholstery, sun pad and cockpit
	box([-106, 73, 0], [129, 9, 83], ivory, 4);
	for (let i = -4; i <= 4; i++) box([-105, 78, i * 8.2], [114, 5, 8], i === 0 ? ivory : teal, 2);
	box([-7, 71, 0], [116, 6, 91], '#502819', 3);
	for (const x of [-35, 9])
		for (const s of [-1, 1]) {
			box([x, 77, s * 21], [31, 8, 36], ivory, 4);
			box([x - 15, 84, s * 21], [10, 23, 37], teal, 5);
			box([x - 12, 86, s * 21], [9, 20, 35], ivory, 4);
			for (let j = -2; j <= 2; j++) box([x - 8, 86, s * 21 + j * 6], [3, 15, 5.8], ivory, 1);
		}
	box([38, 78, 0], [13, 13, 84], mahogany, 3);
	ring([29, 86, 20], 8, 0.95, ivory);
	rod([30, 82, 20], [37, 78, 20], 2, steel);
	const wind = (k) =>
		Array.from({ length: 37 }, (_, i) => {
			const a = (i / 36 - 0.5) * pi;
			return [
				-6 + (62 - 14 * k) * Math.cos(a),
				72 + k * (3 + 30 * Math.cos(a) ** 0.46),
				Math.sin(a) * (49 - 4 * k)
			];
		});
	sheet([wind(0), wind(1)], '#abdde0', 'glass');
	for (const k of [0, 1]) wire(wind(k), 1.2, silver, 'metal');
	for (const i of [3, 18, 33]) rod(wind(0)[i], wind(1)[i], 1.1, silver, 'metal');
	for (const x of [77, 109, 175]) ball([x, sheer(x), 0], [8, 3, 5], silver, 'metal');
	rod([-183, 79, 0], [-196, 124, 0], 0.85, silver, 'metal');
	for (let i = 0; i < 3; i++)
		sheet(
			[0, 1].map((t) =>
				[i, i + 1].map((j) => [-196 + 5 * t - 10 * j, 123 - 17 * t + j, 4 * Math.sin(j)])
			),
			[teal, ivory, '#d63428'][i]
		);
	box([0, 3, 0], [274, 6, 101], '#492917', 2, 'lacquer');
	for (const x of [-100, 91])
		for (const s of [-1, 1]) rod([x, 5, 40 * s], [x, 33, 40 * s], 4, '#c7a361', 'metal');
}
