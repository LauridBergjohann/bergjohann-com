import { box, rod, ring, at, wire, ball, pi, silver, steel } from '../model-making/geometry.mjs';
import { graphite, rubber } from './body.mjs';
import { graphic, badge } from './graphics.mjs';

export async function camper() {
	const cream = '#cbc9c1',
		slate = '#343535',
		cloth = '#696868';
	for (let i = 0; i < 14; i++)
		box(
			[-747 + i * 115, 430, -130],
			[114, 18, Math.abs(-747 + i * 115) > 510 ? 1570 : 1760],
			['#675341', '#745a47', '#5e5044'][i % 3],
			2,
			'wood'
		);
	box([-498, 442, 90], [444, 5, 723], '#392e26');
	// Galley along the driver's side. Recessed fridge and push-button catches.
	// Set the plinth back at the rear wheel well.
	box([564, 976, -244], [428, 484, 1796], cream, 18);
	box([564, 590, -137], [428, 296, 1582], cream, 12);
	box([453, 590, -1036], [206, 296, 212], cream, 12);
	box([555, 1232, -244], [460, 52, 1820], slate, 21, 'enamel');
	for (const [z, y, w, h] of [
		[437, 770, 407, 591],
		[-38, 1130, 526, 132],
		[-515, 780, 385, 540],
		[-915, 771, 371, 573]
	]) {
		box([340, y, z], [28, h, w], '#dbd9d4', 9);
		rod([316, y + h / 2 - 58, z], [336, y + h / 2 - 58, z], 17, steel, 'alloy');
	}
	box([333, 758, -42], [46, 568, 521], graphite, 11);
	box([308, 770, -42], [13, 527, 478], cream, 4);
	box([295, 993, -42], [28, 49, 468], steel, 9, 'metal');
	for (const z of [-201, 119]) rod([270, 992, z], [291, 992, z], 16, graphite);
	for (const [z, w] of [
		[243, 728],
		[-353, 425]
	]) {
		box([547, 1262, z], [405, 9, w], steel, 4, 'metal');
		box([547, 1268, z], [387, 5, w - 20], rubber, 2, 'lens');
	}
	wire(
		[
			[668, 1255, -655],
			[668, 1390, -655],
			[638, 1416, -632],
			[552, 1415, -517],
			[541, 1387, -506]
		],
		10,
		silver,
		'metal',
		true
	);
	// Roll-front cabinet and rear storage
	box([525, 1257, -1534], [330, 963, 839], cream, 25);
	box([351, 1260, -1535], [30, 871, 807], '#7a7c7c', 12);
	for (let i = 0; i < 29; i++) box([332, 1260, -1915 + i * 27], [13, 860, 25], '#b3b2ae', 5);
	box([556, 1447, -1091], [264, 193, 35], graphite, 13);
	for (let i = 0; i < 3; i++)
		rod([503 + i * 47, 1312, -1090], [503 + i * 47, 1312, -1068], 13, graphite);
	// Checked back seat with stitched centre panels, piping and two buckles
	await graphic(
		'checks',
		512,
		256,
		`<defs><pattern id="t" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#787777"/><path d="M0 1H12 M1 0V12" stroke="#525457" stroke-width="2"/><path d="M0 6H12 M6 0V12" stroke="#909293"/></pattern></defs><rect width="512" height="256" fill="url(#t)"/>`
	);
	box([-212, 797, -844], [1126, 126, 496], cream, 18);
	box([-212, 589, -760], [1126, 298, 328], cream, 12);
	box([-99, 589, -1008], [900, 298, 168], cream, 12);
	box([-212, 873, -864], [1130, 113, 534], cloth, 49, 'rubber');
	at([-212, 1156, -1100], [-0.17, 0, 0], () => {
		box([0, 0, 0], [1120, 487, 112], cloth, 42);
		for (const x of [-266, 266]) {
			badge('checks', 511, 416, (u, v) => [u + x, v, 58]);
			for (const y of [-104, 0, 104]) box([x, y, 59], [510, 6, 6], '#424241', 2);
		}
	});
	for (const x of [-310, -164]) box([x, 938, -1009], [53, 44, 43], '#92251c', 9);
	// High bed and side cabinets
	box([0, 1810, -1254], [1292, 86, 896], cream, 23);
	box([0, 1880, -1254], [1210, 110, 870], cloth, 30);
	for (const side of [-1, 1]) {
		box([side * 556, 1925, -637], [184, 270, 1825], cream, 27);
		box([side * 565, 1789, -624], [227, 28, 1872], '#355d3d', 9);
		for (const z of [-203, -1055]) box([side * 469, 1902, z], [32, 20, 323], graphite, 8);
		for (const z of [-1625, -645, 617]) {
			for (let i = -3; i <= 3; i++)
				rod(
					[side * 750, 1288, z + i * 19],
					[side * 684, 1767, z + i * 25],
					21,
					'#373533',
					'rubber',
					8,
					26
				);
		}
	}
	// Small dashboard fan
	at([-252, 1404, 1722], [0, 0, 0], () => {
		box([0, -109, 0], [128, 23, 88], graphite, 9);
		rod([0, -99, 0], [0, 0, 0], 9, graphite);
		for (const r of [27, 47, 63, 76]) ring([0, 0, 0], r, 2, graphite);
		for (let i = 0; i < 12; i++)
			at([0, 0, 0], [0, 0, (i * pi) / 6], () => {
				rod([0, 0, 0], [0, 76, 0], 1.6, graphite);
				if (i % 3 === 0) ball([10, 39, -7], [17, 33, 5], graphite);
			});
		rod([0, 0, -12], [0, 0, 13], 19, graphite);
	});
}
