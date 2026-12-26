import { box, rod, wire, ring, at, pi, silver, steel } from '../model-making/geometry.mjs';
import { graphite, rubber } from './body.mjs';
import { graphic, badge, roundText } from './graphics.mjs';

export const red = '#cd291d',
	yellow = '#f0a52e',
	mint = '#3dbaab',
	blue = '#31596b';
const chrome = 'alloy';

export function spanner(size) {
	rod([0, -size, 0], [0, -25, 0], 11, silver, chrome, 12, 16);
	box([0, -size * 0.52, 0], [20, size * 0.68, 23], steel, 9, chrome);
	ring([0, 0, 0], 27, 9, silver, chrome, 0.3 * pi, 1.56 * pi);
	ring([0, -size, 0], 18, 8, silver, chrome);
}
export function pliers(color) {
	for (const s of [-1, 1]) {
		wire(
			[
				[s * 6, 67, 0],
				[s * 18, 27, 0],
				[-s * 17, -23, 0],
				[-s * 36, -83, 0],
				[-s * 31, -149, 0]
			],
			10,
			steel,
			chrome,
			true
		);
		wire(
			[
				[-s * 23, -34, 0],
				[-s * 36, -83, 0],
				[-s * 31, -149, 0]
			],
			15,
			color,
			'rubber',
			true
		);
	}
	rod([0, 0, -13], [0, 0, 14], 19, silver, chrome);
	rod([0, 0, 13], [0, 0, 17], 9, steel, chrome);
}
export function screwdriver(c, length) {
	rod([0, -length, 0], [0, 0, 0], 6, silver, chrome);
	rod([0, 0, 0], [0, 116, 0], 20, graphite, 'rubber');
	rod([0, 11, 0], [0, 92, 0], 21, c, 'rubber');
	box([0, 64, 16], [15, 75, 13], rubber, 6);
}
export async function chestGraphics() {
	const inscription = (s, y, n, c = '#fff') => roundText(s, 128, y, n, c, 0.87);
	await graphic(
		'bulli',
		256,
		256,
		`<circle cx="128" cy="128" r="127" fill="#ff9022"/><path d="M66 74L128 60L190 74V175L128 203L66 175Z" stroke="white" fill="none" stroke-width="4"/>` +
			inscription('JUMP THE BUS', 51, 23) +
			inscription('BULLI', 115, 43) +
			inscription('Summer', 143, 27) +
			inscription('FESTIVAL', 171, 25)
	);
	await graphic(
		'classic',
		256,
		256,
		`<circle cx="128" cy="128" r="127" fill="#151519"/><circle cx="128" cy="128" r="91" fill="white"/><path d="M55 120L70 78Q128 59 186 78L201 120L128 169Z"/><path d="M65 116L78 85L123 79V116ZM191 116L178 85L133 79V116Z" fill="white"/><path d="M53 178H203" stroke="black" stroke-width="8"/><circle cx="81" cy="148" r="12"/><circle cx="175" cy="148" r="12"/>` +
			inscription('CLASSIC CARS', 33, 20) +
			inscription('VW', 142, 15) +
			inscription('Van One', 236, 23)
	);
	await graphic(
		'rhein',
		256,
		256,
		`<circle cx="128" cy="128" r="127" fill="white"/><path d="M37 134H77V97H90V134H109L127 39L136 134H162V111H177V134H217" fill="#ebbb65"/><path d="M35 135Q128 196 221 135Q128 165 35 135" fill="#62add9"/><circle cx="174" cy="72" r="12" fill="#f3a342"/>` +
			inscription('HEIMATHAFEN', 191, 23, '#373937') +
			inscription('DÜSSELDORF', 211, 16, '#424347')
	);
}
export function chest() {
	const c = '#e52717';
	box([0, 100, 0], [496, 200, 232], c, 6, 'enamel');
	box([0, 92, 116], [466, 155, 4], '#5b1715');
	for (const [i, d] of [0, 45, 145].entries()) {
		const h = 35 + i * 51;
		box([0, h, d], [452, 47, 226], c, 3, 'enamel');
		box([0, h + 24, d], [444, 4, 216], rubber);
		box([0, h + 13, d + 117], [450, 13, 14], silver, 2, chrome);
		for (let j = 0; j < 3; j++) box([0, h + 10 + j * 3, d + 124], [448, 1, 1], steel);
		if (i === 2) {
			for (let j = 0; j < 5; j++)
				at([-97, h + 29, d - 48 + j * 30], [-pi / 2, 0, pi / 2], () => {
					rod([-2, -35, 0], [0, 110, 0], 5, silver, chrome);
					ring([0, -37, 0], 9, 3, silver);
					ring([0, 110, 0], 10, 3, silver, chrome, 0.25 * pi, 1.5 * pi);
				});
			for (const s of [-1, 1])
				at([s > 0 ? 148 : 85, h + 29, d + s * 36], [pi / 2, 0, (s * pi) / 2], () => {
					for (const a of [-1, 1]) {
						wire(
							[
								[a * 4, -33, 0],
								[a * 6, -8, 0],
								[-a * 19, 46, 0]
							],
							6,
							steel,
							chrome
						);
						rod([-a * 13, 23, 0], [-a * 24, 93, 0], 8, yellow);
					}
				});
		}
	}
	box([0, 201, 0], [494, 3, 230], '#801512');
	box([0, 225, 0], [496, 46, 233], c, 10, 'enamel');
	for (const s of [-1, 1]) {
		box([s * 185, 201, 120], [32, 41, 9], silver, 3, chrome);
		box([s * 185, 201, 126], [17, 39, 7], steel, 3, chrome);
		box([s * 50, 251, 0], [42, 7, 32], silver, 3, chrome);
	}
	rod([0, 182, 117], [0, 182, 125], 10, silver, chrome);
	box([0, 182, 126], [3, 12, 2], rubber);
	wire(
		[
			[-59, 254, 1],
			[-69, 260, -31],
			[-47, 260, -51],
			[42, 260, -51],
			[71, 260, -31],
			[59, 254, 1]
		],
		9,
		rubber,
		'rubber',
		true
	);
	for (const [x, z, id] of [
		[-90, 66, 'bulli'],
		[104, 38, 'classic'],
		[176, -35, 'rhein']
	])
		at([x, 249, z], [-pi / 2, 0, -0.15], () => badge(id, 101, 101));
}
