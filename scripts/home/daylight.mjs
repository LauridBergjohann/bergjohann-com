// Bake static lighting and scenery in surface space, never in camera space.
import { composeAlpine, layerUrls, panel } from '../../src/lib/alpine.ts';
import { sharp, site } from './assets.mjs';
let seed = 541;
export const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fill = (id, colors, radial = false) => {
	const tag = radial ? 'radialGradient' : 'linearGradient';
	return (
		'<' +
		tag +
		' id="' +
		id +
		'" ' +
		(radial ? '' : 'x2="0" y2="100%"') +
		'>' +
		colors
			.map(
				(c, i) =>
					'<stop offset="' +
					i / (colors.length - 1) +
					'" stop-color="' +
					c.slice(0, 7) +
					'" stop-opacity="' +
					(c.length > 7 ? c.slice(7) : 1) +
					'"/>'
			)
			.join('') +
		'</' +
		tag +
		'>'
	);
};
const rect = (x, y, w, h, c, r = 0) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const glow = (x, y, w, h, id) =>
	`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${id})"/>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const soft = (body, n) => `<g filter="url(#b${n})">${body}</g>`;
async function render(w, h, body, quality = 94) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
 ${[2, 5, 12, 25].map((n) => '<filter id="b' + n + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + n + '"/></filter>').join('')}
 ${fill('warm', ['#ffedb9', '#ffab48.82', '#fc8b2e.44', '#fa74250'], true)}
 ${fill('sun', ['#fffce9', '#ffefd7.77', '#ffdbb10'], true)}
 ${fill('ao', ['#0a0400.67', '#100800.24', '#180f080'], true)}</defs>${body}</svg>`;
	return sharp(Buffer.from(svg)).webp({ quality }).toBuffer();
}
// A matching base coat remains visible even if the browser evicts a projected SVG tile.
export async function landscape(night) {
	const [width, height] = panel;
	const { x, y, scale } = composeAlpine(width, height, 0).sky;
	const layers = layerUrls(night ? 'dark' : 'light')
		.slice(0, 5)
		.map((path) => ({ input: site + path }));
	const scene = await sharp(layers[0].input).composite(layers.slice(1)).png().toBuffer();
	return sharp(scene)
		.resize(Math.round(2400 * scale), Math.round(1200 * scale))
		.extract({ left: Math.round(-x), top: Math.round(-y), width, height })
		.webp({ quality: 86 })
		.toBuffer();
}

export async function wall(night) {
	// Back wall from -2.8 to 1.02 m. One pixel per mm around the furniture.
	seed = 317;
	let bg =
		fill(
			'wall',
			night
				? ['#212225', '#313339', '#44464b', '#292c30']
				: ['#e3d8cd', '#e4cfc0', '#ebd8c8', '#b19680']
		) + rect(0, 0, 3820, 2650, 'url(#wall)');
	const shadow = (x, y, w, h) => soft(rect(x - 15, y + 17, w, h, '#120907', 7), 12);
	if (night) {
		// Millimetres on the plaster. Round the spill around the screen, then
		// feather the edges away from the pictures and the introductory copy.
		const wash = (w, h, c, opacity) =>
			soft(
				'<g opacity="' + opacity + '">' + rect(2800 - w / 2, 1545 - h / 2, w, h, c, 64) + '</g>',
				25
			);
		bg +=
			fill('rim', ['#ffebc1', '#ffbc78.82', '#e99754.36', '#d876360'], true) +
			glow(2800, 1510, 794, 400, 'rim').replace('<ellipse', '<ellipse opacity=".47"') +
			wash(1020, 536, '#e59052', 0.24) +
			wash(878, 408, '#ffa64c', 0.67) +
			wash(784, 359, '#ffdb98', 0.78) +
			glow(2800, 1380, 496, 120, 'rim') +
			glow(2820, 1748, 430, 116, 'rim') +
			glow(2770, 1192, 675, 185, 'rim').replace('<ellipse', '<ellipse opacity=".14"') +
			fill('ledge', ['#ffbf6a.91', '#eb9049.56', '#db88470']) +
			soft(rect(3440, 1128, 405, 219, 'url(#ledge)', 22), 25) +
			soft(rect(3442, 1127, 378, 30, '#ffbe61', 10), 12);
	} else {
		bg += glow(3440, 1350, 1460, 860, 'sun') + glow(1780, 1730, 500, 700, 'sun');
		const patch = many(172, () => {
			const x = random() * 1050,
				y = 1840 - x * 0.62 + random() * 215;
			return (
				'<ellipse cx="' +
				(x + 1300) +
				'" cy="' +
				y +
				'" rx="' +
				(16 + random() * 41) +
				'" ry="' +
				(7 + random() * 16) +
				'" fill="#fffae7" transform="rotate(-36 ' +
				(1300 + x) +
				' ' +
				y +
				')"/>'
			);
		});
		bg += soft('<g opacity=".88">' + patch + '</g>', 5);
	}
	bg +=
		'<g opacity=".43">' +
		shadow(3312, 1280, 461, 476) +
		shadow(3430, 1100, 400, 55) +
		[-348, 0, 348].map((x) => shadow(2603 + x, 1123, 324, 203)).join('') +
		'</g>';
	bg +=
		glow(2650, 1800, 1270, 160, 'ao') +
		glow(2220, 1720, 190, 290, 'ao') +
		glow(3818, 1530, 86, 1150, 'ao');
	return render(3820, 2650, bg, 88);
}
export async function board(night) {
	let panel =
		fill(
			'steel',
			night
				? ['#574235', '#373338', '#34343a', '#252832']
				: ['#4f676d', '#48666c', '#3d515a', '#486167']
		) + rect(0, 0, 924, 952, 'url(#steel)');
	if (night) {
		panel +=
			fill('strip', ['#ffc26b.86', '#e58b39.54', '#d879280']) +
			soft(rect(52, 0, 792, 175, 'url(#strip)', 25), 25) +
			soft(rect(41, 354, 813, 221, 'url(#strip)', 50), 25) +
			soft(rect(105, 367, 682, 12, '#ffc471', 5), 12);
	} else panel += glow(1010, 470, 299, 910, 'sun').replace('<ellipse', '<ellipse opacity=".31"');
	panel +=
		glow(395, 347, 550, 93, 'ao') + glow(226, 739, 228, 200, 'ao') + glow(659, 687, 222, 159, 'ao');
	const edge = night ? '#896546' : '#a0b7bc';
	panel += many(26, (j) =>
		many(25, (i) => {
			const x = i * 36 + 30,
				y = j * 36 + 26;
			return (
				'<circle fill="' +
				edge +
				'" cx="' +
				x +
				'" cy="' +
				(y + 1.6) +
				'" r="6.8"/><circle fill="#11171c" cx="' +
				x +
				'" cy="' +
				y +
				'" r="6.4"/>'
			);
		})
	);
	return render(924, 952, panel, 98);
}
export async function outside(night) {
	seed = 49;
	const sky = night
		? ['#020c27', '#073577', '#3266bb', '#eb9d87', '#172c4a']
		: ['#acd8ef', '#f9fcff', '#fff8dc', '#dae5cb', '#b4c092'];
	let trees = '';
	for (let i = 0; i < 18; i++) {
		const x = random() * 1200,
			y = 540 + random() * 920;
		trees +=
			'<path d="M' +
			x +
			' 1730L' +
			(x + 52) +
			' ' +
			y +
			'" stroke="' +
			(night ? '#0c1826' : '#655a44') +
			'" stroke-width="17"/>';
		trees += many(260, () => {
			const a = random() * 6.28,
				r = Math.sqrt(random());
			const colour = (
				night
					? ['#081a32', '#0e2443', '#091b35', '#0c2036']
					: ['#7c9341', '#c4bb4e', '#ffef96', '#f6f7e4', '#567234']
			)[Math.floor(random() * (night ? 4 : 5))];
			return (
				'<circle fill="' +
				colour +
				'" cx="' +
				(x + 250 * r * Math.sin(a)) +
				'" cy="' +
				(y + 390 * r * Math.cos(a)) +
				'" r="' +
				(4 + random() * 24) +
				'"/>'
			);
		});
	}
	return render(
		1200,
		1800,
		fill('sky', sky) +
			rect(0, 0, 1200, 1800, 'url(#sky)') +
			soft(trees, 5) +
			(night ? many(90, () => glow(random() * 1200, 940 + random() * 360, 12, 15, 'warm')) : '')
	);
}
export async function oak() {
	seed = 51;
	return render(
		1536,
		256,
		rect(0, 0, 1536, 256, '#d7a773') +
			many(390, () => {
				const y = random() * 256;
				return (
					'<path fill="none" stroke="' +
					(random() > 0.5 ? '#884122' : '#ffe6b7') +
					'" opacity=".22" stroke-width="' +
					random() * 1.8 +
					'" d="M0 ' +
					y +
					'q450 ' +
					(random() * 24 - 12) +
					' 850 0T1536 ' +
					y +
					'"/>'
				);
			})
	);
}

// Cut through gently undulating growth rings. In millimetres, the pores
// follow the long edge of the desk independently of texture resolution.
function oakGrain(x, z) {
	const wave = 2.8 * Math.sin(x * 0.008 + z * 0.04) + 1.4 * Math.sin(x * 0.013 - z * 0.15);
	const across = z + wave + 7 * Math.sin(x * 0.003 + z * 0.027);
	const rings = Math.hypot(across + 74, 63 + 13 * Math.cos(x * 0.006)) * 0.83;
	const phase = rings + 0.5 * Math.sin(rings * 0.79) + 0.17 * Math.cos(0.08 * x + z);
	const pore = Math.max(0, Math.sin(phase)) ** 6;
	return (
		1 +
		0.046 * Math.sin(across * 0.33) +
		0.038 * Math.sin(across * 1.6) +
		0.035 * Math.cos(across * 0.085) -
		0.14 * pore
	);
}

// R stores daylight and G the pools of warm light at night. Keep the same
// wood pattern under both lighting conditions, including the contact shadows.
export async function desktop(path) {
	const width = 1640,
		height = 800,
		pixels = Buffer.alloc(width * height * 4);
	const gauss = (x, z, w, h) => Math.exp(-((x / w) ** 2 + (z / h) ** 2));

	for (let j = 0; j < height; j++)
		for (let i = 0; i < width; i++) {
			const x = i + 0.5 - 760,
				z = j + 0.5 - 400,
				k = 4 * (i + j * width);
			const pot = Math.hypot(x + 485, z + 227);
			const ao =
				(1 - 0.93 * Math.exp(-Math.max(0, pot - 46) / 12)) *
				(1 - 0.57 * gauss(x + 493, z + 220, 94, 83)) *
				(1 - 0.42 * gauss(x + 556, z + 197, 143, 48)) *
				(1 - 0.45 * Math.exp(-(z + 400) / 56));
			const lamp =
				1.01 * gauss(x + 12, z + 56, 491, 343) +
				0.74 * gauss(x - 589, z + 160, 320, 213) +
				0.65 * gauss(x + 475, z - 138, 202, 177) +
				0.22 * gauss(x - 235, z - 134, 433, 192);
			const grain = oakGrain(x, z);
			const daylight = 177 + 31 * gauss(x - 729, z, 510, 420);
			pixels[k] = Math.round(ao * grain * daylight);
			pixels[k + 1] = Math.min(255, Math.round(213 * ao * lamp * grain));
			pixels[k + 2] = 0;
			pixels[k + 3] = 255;
		}
	await sharp(pixels, { raw: { width, height, channels: 4 } })
		.webp({ lossless: true })
		.toFile(path);
}
