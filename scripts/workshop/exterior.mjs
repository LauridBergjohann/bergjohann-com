import { box, rod, wire, ball, at, pi, silver, sheet, steel } from '../model-making/geometry.mjs';
import { graphite, rubber } from './body.mjs';
import { graphic, badge, roundText } from './graphics.mjs';

import { wheel, wheelGraphics } from './wheels.mjs';
export async function exterior() {
	await wheelGraphics();
	await graphic(
		'plate',
		1560,
		330,
		`<rect width="1560" height="330" rx="20" fill="#fbfaf4" stroke="#181a1b" stroke-width="20"/><path fill="#123d92" d="M11 13H144V317H11Z"/>` +
			Array.from(
				{ length: 12 },
				(_, i) =>
					'<circle cx="' +
					(79 + 41 * Math.sin((i * pi) / 6)) +
					'" cy="' +
					(88 + 41 * Math.cos((i * pi) / 6)) +
					'" r="6" fill="#ffdb4f"/>'
			).join('') +
			roundText('D', 78, 285, 109, 'white') +
			'<circle cx="401" cy="220" r="66" fill="#c6c1af" stroke="#544f45" stroke-width="5"/><circle cx="401" cy="220" r="49" fill="#ded4ba" stroke="#505155" stroke-width="3"/><path d="M373 198H429V238L401 256L373 238Z" fill="#b94a3f"/>' +
			roundText('D', 257, 280, 312, '#101117', 0.75) +
			roundText('IY', 616, 280, 312, '#101117', 0.88) +
			roundText('1989H', 1142, 280, 312, '#101117', 0.825)
	);
	for (const side of [-1, 1]) {
		for (const front of [true, false]) {
			const z = front ? 1103 : -1355;
			at([side * 763, 275, z], [0, (side * pi) / 2, 0], wheel);
			// Close the recess behind the raised arch and keep the camper furniture inside.
			const liner = Array.from({ length: 33 }, (_, i) => {
				const edge = front ? 0.22 : 0.12;
				const t = edge + ((pi - 2 * edge) * i) / 32;
				const y = 275 + 410 * Math.sin(t),
					s = z + 399 * Math.cos(t);
				return [
					[side * 575, y, s],
					[side * (789 + 56 * Math.sin(t)), y, s]
				];
			});
			sheet(liner, rubber, 'rubber');
			sheet(
				liner.map(([inner]) => [inner, [side * 575, front ? 343 : 315, inner[2]]]),
				rubber,
				'rubber'
			);
			rod([side * 438, 302, z], [side * 715, 275, z], 32, graphite, 'metal');
			rod([side * 580, 282, z], [side * 686, 275, z], 61, graphite, 'rubber');
			for (const offset of [-1, 1])
				rod([side * 382, 304, z + offset * 171], [side * 660, 245, z], 21, graphite);
		}
		// Upper and lower brackets of the tall van mirrors
		box([side * 849, 1254, 1495], [76, 85, 96], rubber, 12);
		ball([side * 752, 1695, 1450], [33, 27, 27], graphite);
		wire(
			[
				[side * 849, 1255, 1500],
				[side * 1034, 1266, 1429],
				[side * 1053, 1284, 1421],
				[side * 1053, 1640, 1421],
				[side * 1040, 1658, 1421],
				[side * 746, 1695, 1450]
			],
			10,
			graphite,
			'enamel'
		);
		at([side * 1050, 1441, 1449], [0, -side * 0.22, 0], () => {
			box([0, 0, 0], [173, 292, 71], graphite, 30, 'rubber');
			box([0, 0, -32], [159, 274, 12], '#a4b8ce', 6, 'metal');
		});
		// Sill backing behind the two circular jack points and the front bumper joint.
		for (const s of [-762, 648]) box([side * 795, 272, s], [20, 70, 102], rubber, 4, 'paint');
		// Recessed strips close the joints without filling the outer panel seams.
		box([side * 802, 437, 1844], [34, 244, 48], rubber, 3, 'rubber');
		box([side * 845, 434, 1848], [33, 237, 33], graphite, 8, 'enamel');
		if (side < 0)
			for (const z of [-631, 578]) {
				box([-792, 398, z], [35, 321, 36], rubber, 2, 'rubber');
				box([-821, 432, z], [30, 240, 26], rubber, 3, 'rubber');
			}
		// Insert in the rubber gasket surrounding the centre sliding glass.
		const border = [
			[1789, 1300],
			[1770, 1307],
			[1752, 1332],
			[1750, 1365],
			[1750, 1661],
			[1766, 1700],
			[1792, 1717],
			[2769, 1717],
			[2807, 1700],
			[2824, 1668],
			[2824, 1350],
			[2809, 1317],
			[2779, 1300],
			[1789, 1300]
		];
		wire(
			border.map(([s, h]) => [
				side * (848 - (h - 1300) * 0.225 - 0.000006 * (s - 2410) ** 2),
				h,
				2250 - s
			]),
			3.4,
			silver,
			'alloy'
		);
		wire(
			[
				[side * 848, 1099, 1970],
				[side * 886, 1099, 1560],
				[side * 894, 1099, 580],
				[side * 895, 1099, -630],
				[side * 880, 1099, -1540],
				[side * 849, 1099, -2146]
			],
			4,
			graphite,
			'rubber',
			true
		);
		// Droplight channel and sliding window rails.
		wire(
			[
				[side * 840, 1308, 1370],
				[side * 744, 1718, 1370]
			],
			9,
			rubber
		);
		wire(
			[
				[side * 842, 1311, -204],
				[side * 749, 1706, -204]
			],
			7,
			graphite
		);
		wire(
			[
				[side * 842, 1310, 434],
				[side * 842, 1310, -254]
			],
			6,
			silver,
			'alloy'
		);
	}
	at([0, 385, 2305], [0, 0, 0], () => badge('plate', 520, 110));
	at([0, 636, -2197], [0, pi, 0], () => badge('plate', 518, 108, (x, y) => [x, y, -y * 0.21]));
	// Cross members visible when viewing the underside.
	for (const x of [-437, 437]) box([x, 304, -118], [79, 82, 2960], '#24272b', 7);
	for (const z of [-1355, -891, -222, 420, 1103]) box([0, 302, z], [1160, 71, 94], graphite, 8);
	// Shore power and water filler
	box([898, 891, -345], [28, 158, 103], graphite, 9);
	box([912, 898, -345], [7, 141, 96], '#323339', 3);
	for (const [r, x, c] of [
		[64, 909, rubber],
		[53, 914, '#333339'],
		[44, 916, rubber],
		[8, 921, silver]
	])
		rod([882, 888, -556], [x, 888, -556], r, c, 'paint', 32);
	// Rear crossbar, two-bolt flange, bent neck, 50 mm ball and trailer socket.
	box([0, 256, -2210], [1130, 75, 92], graphite, 8, 'enamel');
	for (const x of [-490, 490]) box([x, 288, -2100], [73, 106, 300], graphite, 5);
	box([0, 245, -2258], [168, 99, 19], rubber, 4);
	for (const x of [-57, 57]) rod([x, 245, -2266], [x, 245, -2280], 14, steel, 'alloy', 6);
	wire(
		[
			[0, 245, -2267],
			[0, 245, -2360],
			[0, 255, -2396],
			[0, 278, -2412],
			[0, 314, -2412]
		],
		22,
		graphite,
		'enamel',
		true
	);
	rod([0, 302, -2412], [0, 329, -2412], 21, steel, 'metal', 28, 14);
	ball([0, 345, -2412], [25, 25, 25], silver, 'metal');
	box([157, 255, -2249], [104, 109, 14], graphite, 6);
	rod([157, 245, -2253], [157, 245, -2316], 41, rubber, 'rubber', 28);
	rod([157, 245, -2314], [157, 245, -2326], 44, graphite, 'enamel', 28);
	rod([127, 283, -2320], [187, 283, -2320], 9, steel);
	// Rear-mounted folding bike carrier, unloaded
	for (const x of [-519, 519]) {
		wire(
			[
				[x, 1850, -1920],
				[x, 1868, -1995],
				[x, 1800, -2050],
				[x, 1200, -2296],
				[x, 983, -2368],
				[x, 943, -2262]
			],
			14,
			graphite,
			'enamel',
			true
		);
		for (const [z, y] of [
			[-1960, 1852],
			[-2256, 944]
		])
			box([x, y, z], [66, 29, 98], rubber, 8);
		wire(
			[
				[x, 1090, -2331],
				[x, 1086, -2593],
				[x, 1051, -2610],
				[x, 966, -2365]
			],
			12,
			graphite,
			'enamel'
		);
	}
	for (const [y, z] of [
		[1710, -2088],
		[1195, -2300]
	])
		rod([-533, y, z], [533, y, z], 13, rubber);
	for (const z of [-2436, -2575]) {
		box([0, 1110, z], [1290, 26, 59], graphite, 10);
		box([0, 1124, z], [1278, 7, 33], steel, 3, 'alloy');
		for (const x of [-544, 544]) box([x, 1128, z], [49, 22, 70], rubber, 6);
	}
}
