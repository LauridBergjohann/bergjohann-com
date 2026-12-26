import { pools } from './pendants.mjs';
import { plaster, glazing } from './plaster.mjs';
import { lift } from './lift.mjs';
import { PlaneGeometry, LatheGeometry, Vector2, TorusGeometry } from 'three';
import { add, box, rod, wire, at, pi, silver, steel, contact } from '../model-making/geometry.mjs';
import { graphite, rubber } from './body.mjs';
import { spanner, pliers, screwdriver, red, yellow, blue, mint } from './tools.mjs';
import { opaqueGraphic } from './graphics.mjs';
const oak = '#785239',
	pale = '#a39d8b',
	trim = '#32383b',
	petrol = '#304044';

// A metal pull can span less than one pixel in the focus buffer. Put all
// five drawers on one continuous, mipmapped front so the seams and highlights
// are filtered together. The foreground cart keeps its separate hardware.
async function cabinetTexture() {
	const bank = (x, paint) =>
		Array.from(
			{ length: 5 },
			(_, i) =>
				`<g transform="translate(${x},${i * 100})">
			<rect width="512" height="96" rx="5" fill="${paint}"/>
			<rect x="14" y="6" width="484" height="36" rx="5" fill="url(#pull)"/>
			<rect x="15" y="43" width="482" height="7" rx="3" fill="#141b20" opacity=".48"/>
		</g>`
		).join('');
	await opaqueGraphic(
		'drawers',
		1024,
		500,
		`<defs><linearGradient id="pull" x2="0" y2="1">
			<stop stop-color="#39454a"/><stop offset=".38" stop-color="#888d8f"/>
			<stop offset=".62" stop-color="#787e81"/><stop offset="1" stop-color="#30373a"/>
		</linearGradient></defs>
		<rect width="1024" height="500" fill="#1b2022"/>
		${bank(0, petrol)}${bank(512, '#852f23')}`
	);
}

function cabinetFront(x, y, z, w, h, redBank = false) {
	box([x, y, z], [w, h, 40], redBank ? '#852f23' : petrol, 6, 'enamel');
	const face = new PlaneGeometry(w - 6, h - 6, 2, 6).translate(x, y, z + 24);
	const uv = face.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setX(i, (redBank ? 0.5 : 0) + uv.getX(i) * 0.5);
	panel(face, 'drawers');
}

function drawer(x, y, z, w, h, color) {
	box([x, y, z], [w, h, 40], color, 6, 'enamel');
	box([x, y + h / 2 - 26, z + 19], [w - 35, 40, 9], graphite, 3);
	box([x, y + h / 2 - 19, z + 33], [w - 38, 17, 26], silver, 4, 'alloy');
}
export function cart() {
	for (const x of [-318, 318])
		for (const z of [-186, 186]) {
			at([x, 66, z], [0, 0.32, 0], () => {
				rod([-24, 0, 0], [24, 0, 0], 66, rubber, 'rubber', 24);
				rod([-28, 0, 0], [28, 0, 0], 42, steel, 'alloy');
				box([0, 47, 0], [68, 102, 40], trim, 8);
				rod([-37, 0, 0], [37, 0, 0], 13, silver, 'metal');
			});
		}
	box([0, 502, 0], [760, 724, 497], trim, 18, 'enamel');
	box([0, 507, 245], [681, 700, 17], rubber);
	for (const [h, y] of [
		[165, 246],
		[165, 417],
		[84, 548],
		[84, 638],
		[84, 728],
		[71, 812]
	])
		drawer(0, y, 264, 670, h, '#26333b');
	for (const s of [-1, 1]) box([s * 355, 510, 251], [46, 714, 63], petrol, 13);
	box([0, 876, 0], [800, 56, 556], graphite, 16);
	box([0, 901, 0], [760, 11, 510], '#3e4144', 4);
	wire(
		[
			[-371, 818, 197],
			[-467, 837, 197],
			[-467, 837, -195],
			[-371, 818, -195]
		],
		16,
		silver,
		'alloy'
	);
	rod([-467, 837, 141], [-467, 837, -141], 19, rubber);
	for (const z of [-152, 0, 152]) {
		rod([391, 605, z], [391, 815, z], 43, z === 0 ? red : steel);
		rod([391, 810, z], [391, 859, z], 40, graphite);
	}
	box([413, 594, 0], [77, 148, 460], petrol, 8);
}
function shelving() {
	for (let i = 0; i < 5; i++) {
		const y = 120 + i * 475;
		box([0, y, 0], [1440, 57, 515], trim, 7);
		if (i === 4) break;
		for (let j = 0; j < 3; j++) {
			const x = (j - 1) * 449;
			if (i === 2) {
				for (let f = -1; f <= 1; f++) {
					if ((2 * j + f) % 3 === 1) continue;
					rod(
						[x + f * 124, y + 30, 70],
						[x + f * 124, y + 262, 70],
						56,
						[silver, blue, red][f + 1]
					);
					rod([x + f * 124, y + 262, 70], [x + f * 124, y + 300, 70], 56, rubber);
				}
				continue;
			}
			box(
				[x, y + 191, 0],
				[413, 318, 451],
				i === 3 ? '#736153' : [trim, '#3a484f', '#523533'][(j + i) % 3],
				9
			);
			box([x, y + 327, 0], [426, 51, 463], i === 3 ? '#877967' : trim, 5);
			box([x, y + 186, 227], [146, 63, 7], pale);
			box([x, y + 261, 228], [118, 24, 7], rubber);
		}
	}
	for (const x of [-704, 704])
		for (const z of [-250, 250]) box([x, 1040, z], [46, 2080, 46], trim, 4);
}
function panel(g, key) {
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
	add(g, '#ffffff', key);
}
function bench() {
	const w = 3080;
	contact(0, 0, 5300, 1470);
	box([0, 889, 0], [w, 85, 782], oak, 9, 'wood');
	for (const x of [-1460, -765, 765, 1460]) {
		for (const z of [-319, 319]) box([x, 435, z], [69, 850, 69], trim, 4);
		box([x, 105, 0], [67, 52, 663], trim);
	}
	box([0, 796, 290], [3010, 92, 80], petrol);
	for (const x of [-1110, 1110]) {
		box([x, 466, 0], [654, 715, 632], trim, 8);
		cabinetFront(x, 460, 318, 602, 668);
	}
	box([0, 1607, -326], [2980, 1192, 61], trim, 14);
	panel(new PlaneGeometry(2934, 1142, 36, 14).translate(0, 1607, -292), 'pegboard');
	for (let i = 0; i < 10; i++)
		at([-1360 + i * 83, 2025, -248], [0, 0, 0], () => spanner(168 + i * 30));
	for (let i = 0; i < 4; i++)
		at([-1252 + i * 145, 1420, -251], [0, 0, 0.03], () => pliers([red, mint, yellow, red][i]));
	for (let i = 0; i < 9; i++)
		at([750 + i * 74, 1902, -238], [0, 0, 0], () =>
			screwdriver(i < 5 ? yellow : red, 166 + i * 12)
		);
	box([1045, 1887, -218], [716, 32, 63], silver, 5, 'alloy');
	for (let i = 0; i < 4; i++) {
		const x = -362 + i * 184;
		box([x, 1800, -214], [34, 423, 34], oak, 6);
		box([x + 14, 1993, -211], [148, 64, 80], i === 1 ? rubber : steel, 8, 'alloy');
	}
	// Socket rails, cable coil and parts bins
	for (let i = 0; i < 14; i++)
		rod([-470 + i * 58, 1310, -220], [-470 + i * 58, 1391 + i * 3, -220], 14 + i, silver, 'alloy');
	box([-92, 1303, -209], [861, 40, 105], rubber, 4);
	for (let j = 0; j < 5; j++)
		add(
			new TorusGeometry(172 + j * 3, 11, 5, 20).translate(1130 + j * 4, 1367, -205 + j * 17),
			'#cc5d28',
			'rubber'
		);
	wire(
		[
			[963, 1367, -151],
			[901, 1130, -190],
			[962, 1026, -136]
		],
		12,
		graphite
	);
	for (let i = 0; i < 3; i++) {
		const x = 460 + i * 145;
		for (let j = 0; j < 5; j++) {
			box([x, 1194 + j * 84, -208], [140, 81, 158], blue, 3);
			box([x, 1194 + j * 84, -125], [90, 27, 6], pale);
		}
	}
	// Vice with movable jaws
	box([-1160, 956, 218], [284, 45, 272], blue, 17);
	rod([-1160, 1023, 367], [-1160, 1023, 75], 69, blue);
	for (const z of [133, 337]) {
		box([-1160, 1081, z], [192, 160, 79], blue, 16);
		box([-1160, 1153, z], [195, 28, 87], steel, 4, 'alloy');
	}
	rod([-1160, 1017, 360], [-1160, 1017, 426], 27, silver, 'alloy');
	rod([-1240, 880, 409], [-1108, 1112, 409], 8, silver, 'metal');
	for (let j = 0; j < 4; j++) {
		const x = 1221 + j * 72;
		rod([x, 931, 65], [x, 1127, 65], 32, j % 2 ? silver : red);
		rod([x, 1127, 65], [x, 1162, 65], 32, graphite);
	}
	// Upper cabinets and work light
	for (const x of [-1120, -372, 372, 1120]) {
		box([x, 2426, -142], [739, 405, 381], petrol, 12, 'enamel');
		box([x, 2436, 54], [668, 318, 18], '#354848', 8);
		box([x, 2314, 74], [185, 18, 23], silver, 4, 'alloy');
	}
	box([0, 2204, -34], [2989, 48, 154], trim, 5);
	box([0, 2175, -22], [2868, 21, 111], '#fff4d8', 7, 'light');
}
function clock() {
	rod([0, 0, 0], [0, 0, 54], 255.6, graphite, 'enamel', 64);
	rod([0, 0, 54], [0, 0, 56.4], 234, '#dce4e4', 'paint', 48);
	for (let i = 0; i < 12; i++)
		at([0, 0, 57], [0, 0, (i * pi) / 6], () => box([0, 196.2, 1.2], [13.2, 45.6, 3.6], trim));
	rod([0, 0, 62.4], [-118.8, 70.2, 62.4], 12.6, graphite);
	rod([0, 0, 66.6], [111, 148.2, 66.6], 7.8, graphite);
	rod([-18, 38.4, 77.4], [70.2, -169.8, 77.4], 4.2, red);
	rod([0, 0, 71.4], [0, 0, 84], 14.4, red);
}
function pendant() {
	rod([0, 2430, 0], [0, 225, 0], 9, rubber);
	rod([0, 2420, 0], [0, 2420, -1040], 27, trim);
	rod([0, 143, 0], [0, 290, 0], 76, petrol, 'enamel', 24);
	rod([0, 0, 0], [0, 185, 0], 325, steel, 'alloy', 36, 92);
	rod([0, -19, 0], [0, 0, 0], 326, '#d58a45', 'alloy', 36);
	rod([0, -29, 0], [0, -19, 0], 307, '#ffe9b9', 'light', 36);
	rod([0, 2380, 0], [0, 2490, 0], 33, trim);
}
function tyreRack() {
	contact(0, 0, 3100, 1060);
	for (const y of [120, 878]) {
		for (const z of [-260, 260]) box([0, y, z], [2430, 68, 60], steel);
		for (let i = 0; i < 8; i++) {
			const x = (i - 3.5) * 288;
			// A single open tyre profile instead of five interpenetrating cylinders.
			const profile = [
				[195, -92],
				[257, -118],
				[308, -109],
				[328, -83],
				[328, 83],
				[308, 109],
				[257, 118],
				[195, 92],
				[195, -92]
			];
			const tyre = new LatheGeometry(
				profile.map((p) => new Vector2(...p)),
				20
			);
			add(tyre.rotateZ(pi / 2).translate(x, y + 271, 0), '#25272b', 'rubber');
		}
	}
	for (const x of [-1192, 1192])
		for (const z of [-260, 260]) box([x, 783, z], [51, 1566, 51], trim, 4);
	box([0, 1580, 0], [2450, 62, 611], trim);
}
function toolCabinet() {
	contact(0, 0, 1920, 1050);
	box([0, 554, 0], [1390, 1010, 658], '#932d21', 16, 'enamel');
	box([0, 1066, 0], [1440, 63, 701], oak, 6, 'wood');
	cabinetFront(0, 565, 331, 1310, 923, true);
	for (const x of [-485, -225, 35]) {
		box([x, 1265, 8], [235, 330, 180], x === 35 ? yellow : petrol, 19);
		rod([x - 61, 1415, 8], [x - 61, 1466, 8], 32, rubber);
		box([x, 1277, 100], [180, 132, 7], pale);
	}
}
function louvres() {
	// Flush air return with angled aluminium vanes and a recessed black grille.
	box([0, 0, 20], [1280, 502, 64], trim);
	for (const s of [-1, 1]) {
		box([0, s * 244, 76], [1294, 32, 78], steel, 0, 'alloy');
		box([s * 630, 0, 76], [32, 495, 78], steel, 0, 'alloy');
	}
	for (let i = -3; i <= 3; i++)
		at([0, 63 * i, 96], [0.44, 0, 0], () => box([0, 0, 0], [1220, 16, 75], steel));
}
function oilDrum(color) {
	contact(0, 0, 1150, 1150);
	rod([0, 8, 0], [0, 873, 0], 292, color, 'enamel', 36);
	rod([0, 319, 0], [0, 558, 0], 293, '#aaaa96', 'paint', 36);
	for (const y of [16, 285, 592, 873]) rod([0, y - 13, 0], [0, y + 13, 0], 303, trim, 'alloy', 36);
	rod([0, 873, 0], [0, 889, 0], 288, color, 'enamel', 36);
	rod([190, 888, 0], [190, 916, 0], 38, graphite);
	box([0, 430, 292], [153, 164, 5], '#383736');
	for (const y of [399, 428, 457]) box([0, y, 296], [122, 8, 4], '#a79672');
}
export async function garage() {
	await plaster();
	await glazing();
	await cabinetTexture();
	await lift();
	await opaqueGraphic(
		'pegboard',
		3000,
		1200,
		'<defs><pattern id="p" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#2e353b"/><circle cx="19" cy="19" r="6" fill="#172027"/></pattern><radialGradient id="lamp" cx=".5" cy="0" r=".72"><stop stop-color="#ffe4ae" stop-opacity=".48"/><stop offset="1" stop-color="#ce9751" stop-opacity="0"/></radialGradient></defs><rect width="3000" height="1200" fill="url(#p)"/><rect width="3000" height="1200" fill="url(#lamp)"/>'
	);

	// Keep the lowest hanging lights at the perimeter of the camera orbit.
	const spots = [];
	const hang = (position, rotation, benchLight = false) => {
		// The depth pass composites the lit surfaces directly.
		at(position, rotation, pendant);
		const [x, y, z] = position;
		spots.push({
			position: [x, y - 50, z],
			intensity: benchLight ? 94 : 315,
			angle: benchLight ? 0.54 : 0.58,
			color: '#ffca85',
			tilt: benchLight ? 0.21 : 0
		});
	};
	const radius = 10650,
		height = 11750,
		span = radius * 2;
	const windowBay = () => {
		// Insulated aluminium frames with a shallow opening light at the top.
		box([0, 0, 0], [4490, 2400, 105], trim);
		panel(new PlaneGeometry(4400, 2324).translate(0, 0, 62), 'glazing');
		for (let i = -2; i <= 2; i++) {
			const x = i * 886;
			box([x, 580, 97], [854, 6, 12], steel);
			box([x, 606, 88], [862, 32, 46], trim);
			if (i < 2) {
				box([x + 443, 0, 74], [41, 2340, 58], trim);
				box([x + 460, 0, 104], [5, 2320, 7], steel);
			}
			box([x, -1154, 84], [849, 10, 26], steel);
		}
		box([0, -1210, 60], [4600, 78, 324], '#a4abb0');
		box([0, -1258, 33], [4520, 32, 205], trim);
	};
	const wall = (gate = false) => {
		// The inward facing plaster spans the bay, including the corner overlaps.
		// Only the lower wall catches the pendant lights. Keep a single span
		// above it and across the unlit wall behind the shutter.
		const blocks = new PlaneGeometry(span + 20, height, gate ? 1 : 80, gate ? 1 : 16).translate(
			0,
			height / 2,
			4
		);
		if (!gate) {
			const { position, uv } = blocks.attributes;
			for (let i = 0; i < position.count; i++) {
				const y = uv.getY(i) === 1 ? height : uv.getY(i) * 3840;
				position.setY(i, y);
				uv.setY(i, y / height);
			}
		}
		panel(blocks, 'plaster');
		box([0, 73, 0], [span, 146, 65], trim);
		for (let i = -2; i <= 2; i++) {
			const x = i * 5100;
			box([x, height / 2, 36], [152, height, 156], '#72797c');
			box([x, height / 2, 120], [260, height, 48], trim);
			if (i === 2) continue;
			if (gate ? i === 1 || i === -2 : i !== 0 && i !== -2)
				at([x + 2550, 3770, 196], [0, 0, 0], windowBay);
			at([x + 2550, 8080, 196], [0, 0, 0], windowBay);
			box([x + 2550, 5910, 165], [5100, 203, 342], trim);
			box([x + 2550, 6100, 396], [3680, 138, 334], trim);
			box([x + 2550, 6075, 566], [3470, 97, 32], '#ffffee', 0, 'light');
		}
		// Closed conduit above the lintels.
		box([0, 5750, 155], [span, 96, 109], '#727c83');
		box([0, 5700, 187], [span, 16, 69], trim);
		for (const x of [-7620, -2520, 2520, 7620]) box([x, 5750, 158], [57, 115, 127], steel);
	};
	at([0, 0, -radius], [0, 0, 0], wall);
	for (const s of [-1, 1]) at([s * radius, 0, 0], [0, (-s * pi) / 2, 0], wall);
	at([0, 0, radius], [0, pi, 0], () => {
		wall(true);
		box([0, 1680, 170], [7760, 3360, 61], trim);
		for (const x of [-1920, 1920]) {
			for (let i = 0; i < 7; i++) {
				const y = 243 + i * 475;
				box([x, y, 183], [3700, 461, 57], '#595e62', 12);
				for (const j of [-134, 0, 134]) box([x, y + j, 212], [3660, 6, 6], '#363b40');
			}
			for (const s of [-1, 1]) {
				box([x + s * 1873, 1710, 212], [56, 3410, 98], steel, 9, 'alloy');
				box([x + s * 1640, 384, 395], [133, 768, 133], yellow, 16);
				for (const y of [277, 546]) box([x + s * 1640, y, 395], [135, 89, 135], graphite, 12);
			}
			for (let k = -2; k <= 2; k++) {
				box([x + k * 681, 2142, 228], [577, 298, 38], trim, 18);
				box([x + k * 681, 2142, 248], [537, 248, 20], '#728491', 9, 'lens');
			}
			box([x, 746, 240], [454, 42, 44], trim, 10);
		}
	});

	// Bench lights and the clock form a single bay behind the van.
	at([3970, 0, -radius + 752], [0, 0, 0], bench);
	at([1570, 0, -radius + 560], [0, 0, 0], shelving);
	at([-6790, 0, -radius + 560], [0, 0, 0], shelving);
	at([-8270, 0, -radius + 560], [0, 0, 0], shelving);
	for (const s of [-1, 1]) {
		const rotation = [0, (-s * pi) / 2, 0];
		at([s * (radius - 590), 0, -7470], rotation, shelving);
		at([s * (radius - 630), 0, 6560], rotation, tyreRack);
		at([s * (radius - 630), 0, 820], rotation, toolCabinet);
		at([s * 6800, 0, radius - 710], [0, pi, 0], shelving);
		at([s * 4600, 0, radius - 710], [0, pi, 0], toolCabinet);
		hang([s * (radius - 1220), 3370, 4950], rotation);
	}
	at([-3100, 0, -radius + 600], [0, 0, 0], tyreRack);
	at([6750, 0, -radius + 650], [0, 0, 0], toolCabinet);
	for (const [x, z, color] of [
		[-5570, 620, '#773227'],
		[-4900, 575, petrol],
		[-5490, 1270, trim],
		[7820, 735, '#813c26']
	]) {
		at([x, 0, -radius + z], [0, 0, 0], () => oilDrum(color));
	}
	for (const s of [-1, 1]) {
		const rot = [0, (-s * pi) / 2, 0];
		at([s * (radius - 645), 0, -2120], rot, () => oilDrum('#733222'));
		at([s * (radius - 880), 0, -2750], rot, () => oilDrum(petrol));
	}
	at([-7570, 3290, -radius + 88], [0, 0, 0], clock);
	for (const x of [3060, 4690, -3250, -9060]) hang([x, 3240, -radius + 1130], [0, 0, 0], x > 0);
	at([-7580, 4500, -radius + 44], [0, 0, 0], louvres);
	for (const s of [-1, 1]) at([s * (radius - 44), 4070, -7470], [0, (-s * pi) / 2, 0], louvres);
	at([3770, 0, -radius + 3530], [0, 0, 0], () => {
		// Service lines and a coiled pneumatic hose
		for (const x of [1530, 1612]) {
			rod([x, 210, -3340], [x, 3510, -3340], 21, steel, 'alloy');
			for (const y of [435, 1550, 2692]) box([x, y, -3353], [65, 24, 74], trim, 4);
		}
		box([1571, 1810, -3308], [271, 404, 138], steel, 9);
		for (let j = 0; j < 3; j++) box([1571, 1895 - j * 60, -3238], [165, 14, 9], trim);
		box([4620, 1438, -3270], [117, 150, 510], trim, 8);
		rod([4620, 1438, -3210], [4620, 1438, -2930], 245, petrol);
		for (let i = 0; i < 6; i++)
			add(
				new TorusGeometry(267 + i * 5, 14, 5, 24).translate(4620, 1438, -3084 + i * 21),
				rubber,
				'rubber'
			);
		wire(
			[
				[4908, 1438, -2955],
				[5018, 413, -2730],
				[4800, 80, -2486],
				[4198, 19, -2300],
				[3712, 18, -1601],
				[4459, 18, -964],
				[4937, 18, -1632]
			],
			14,
			graphite,
			'rubber',
			true
		);
	});
	box([0, height, 0], [span + 100, 200, span + 100], trim);
	for (let i = -2; i <= 2; i++) {
		const z = i * 4400;
		box([0, height - 520, z], [span, 950, 180], '#596466');
		box([0, height - 990, z], [span, 90, 480], steel);
		for (let j = -1; j <= 1; j++) {
			box([j * 6000, height - 1180, z], [3730, 300, 490], graphite);
			box([j * 6000, height - 1350, z], [3640, 80, 440], '#fffce9', 0, 'light');
		}
	}
	const pendants = spots.splice(0);
	pools(pendants);
	// Only the centre strip lights the models. The other two only reach the floor.
	pools(
		[-6000, 6000].map((x) => ({ position: [x, height - 1400, 0], angle: 0.295, intensity: 740 })),
		true
	);
	spots.push({
		position: [0, height - 1400, 0],
		angle: 0.42,
		intensity: 134,
		color: '#e2efff'
	});
	return { spots, pendants };
}
