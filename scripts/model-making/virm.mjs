import { at, box, ball, rod, wire, sheet, pi, steel, silver, black } from './geometry.mjs';
const yellow = '#ffbd00',
	blue = '#193c97',
	roof = '#555d65',
	glass = '#152637';
function carriage() {
	// Left hand cab, taper the windscreen into the roof.
	box([-140, 29, 0], [267, 39, 33.6], yellow, 2.4);
	box([-139, 10.5, 0], [202, 5, 31], roof, 1.3);
	box([-140, 49, 0], [265, 8, 32], roof, 3);
	box([-139, 46.8, 0], [264, 2.7, 33.4], yellow, 1);
	box([-5, 30, 0], [7, 40, 29], black, 1.8);
	const section = (x, y, w, bow) =>
		Array.from({ length: 19 }, (_, i) => {
			const a = pi * (i / 18 - 0.5);
			return [x - bow * Math.cos(a), y, w * Math.sin(a)];
		});
	const profile = [
		[-270, 8, 15, 20],
		[-270, 11, 16, 19],
		[-270, 18, 16.8, 21],
		[-270, 26, 16.8, 21],
		[-270, 30, 16.8, 20],
		[-270, 39, 16.8, 16],
		[-270, 46, 16.4, 11],
		[-270, 49, 15, 9],
		[-270, 52.7, 12, 4]
	];
	sheet(
		profile.map((s) => section(...s)),
		yellow
	);
	sheet([section(-270, 52.7, 12, 4), section(-266, 52.7, 12, 0)], roof);
	sheet(
		[
			section(-280, 27, 10, 10.8),
			section(-278, 31, 14, 12.6),
			section(-273, 45, 15, 9.5),
			section(-271, 50, 13, 7.8),
			section(-270, 53, 11, 4.4)
		],
		roof
	);
	sheet([section(-284, 34, 11.8, 5.9), section(-280, 43, 12.6, 5.6)], glass, 'lens');
	rod([-292, 30, 0], [-290, 30, 0], 1.45, '#fff2c3');
	box([-290, 17, 0], [3, 9, 13], black, 1.2);
	box([-294, 17, 0], [6, 4, 8], steel, 0.8);
	for (const x of [-249, -27]) {
		box([x, 10, 0], [35, 7, 24], black, 1);
		for (const i of [-10.2, 10.2]) {
			rod([x + i, 8, -9.5], [x + i, 8, 9.5], 5, black);
			rod([x + i, 8, -10], [x + i, 8, 10], 3.7, steel, 'metal');
		}
	}
	for (const x of [-240, -36]) {
		box([x, 53, 0], [24, 1, 24], roof, 0.4);
		for (let i = -9; i < 11; i += 2) box([x + i, 53.8, 0], [0.8, 0.65, 20], black);
	}
	for (const s of [-1, 1]) {
		for (const i of [4, 8])
			rod([-291.6, 24, i * s], [-289, 24, i * s], 1.35, i === 4 ? '#962b15' : '#f9f0c4');
		const band = (x, y, w, h, c, z = 17, r = 0.6) => box([x, y, s * z], [w, h, 1.3], c, r);
		band(-138, 21, 148, 13, blue);
		band(-111, 41, 213, 10, blue);
		band(-240, 31, 25, 11, blue);
		band(-24, 31, 36, 11, blue);
		sheet(
			[
				[
					[-228, 25.5, s * 17.6],
					[-211, 36, s * 17.6]
				],
				[
					[-228, 36.5, s * 17.6],
					[-211, 46, s * 17.6]
				]
			],
			blue
		);
		for (const x of [-241, -35, -260]) {
			const w = x === -260 ? 7 : 16;
			band(x, 26, w + 1, 28, roof, 17.2);
			band(x, 26, w, 27, yellow, 17.6);
			band(x, 30, w, 11, blue, 18);
			for (const i of w === 7 ? [0] : [-4, 4]) band(x + i, 30, 4.5, 9, glass, 18.3);
			band(x, 26, 0.42, 27, black, 18.5);
			band(x, 11, w + 2, 1.1, steel, 17.7);
		}
		for (const y of [21, 41])
			for (let i = 0; i < 6; i++) {
				const x = -193 + i * 22.2;
				band(x, y, 18, y === 21 ? 10.6 : 8, roof, 17.5);
				band(x, y, 16.8, y === 21 ? 9.6 : 7, glass, 17.9);
				band(x, y + 1.6, 16, 0.48, '#67849b', 18.15);
			}
		band(-14, 31, 12, 9, glass, 17.6);
		// NS double arrow
		for (const sign of [-1, 1])
			wire(
				[
					[-154 + 4 * sign, 31 + 2 * sign, 17 * s],
					[-154, 31 + 2 * sign, 17 * s],
					[-154 - 3 * sign, 31, 17 * s],
					[-154 + 2 * sign, 31, 17 * s],
					[-154 + 4 * sign, 31 - 2 * sign, 17 * s]
				],
				0.58,
				blue
			);
		for (const x of [-205, -71])
			for (const y of [21, 41])
				wire(
					[
						[x - 1, y + 1, 18 * s],
						[x, y + 1.5, 18 * s],
						[x + 1, y + 1, 18 * s],
						[x - 1, y - 1.6, 18 * s],
						[x + 1, y - 1.6, 18 * s]
					],
					0.24,
					'#eeeeee'
				);
		for (const x of [-249, -27]) {
			band(x, 10, 32, 5, black, 13);
			for (const d of [-10, 10]) ball([x + d, 9, s * 14], [2, 2, 1], roof);
		}
	}
}
export function train() {
	for (let i = -303; i <= 303; i += 7) box([i, 1, 0], [2.8, 2, 29], '#594337', 0, 'wood');
	for (const z of [-8.25, 8.25]) box([0, 2.6, z], [616, 1.7, 1.25], silver, 0, 'metal');
	carriage();
	at([0, 0, 0], [0, pi, 0], carriage);
	box([0, 29, 0], [8, 34, 26], black, 1);
	for (const x of [-50, 50]) {
		box([x, 54, 0], [22, 1, 15], black);
		for (const z of [-5, 5])
			wire(
				[
					[x - 9, 54, z],
					[x + 10, 57, z],
					[x - 4, 61, z]
				],
				0.6,
				steel,
				'metal'
			);
		rod([x - 4, 61, -10], [x - 4, 61, 10], 0.7, steel);
	}
}
